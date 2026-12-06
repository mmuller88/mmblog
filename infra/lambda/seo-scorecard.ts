import {
  CloudWatchClient,
  PutMetricDataCommand,
  StandardUnit,
  type MetricDatum,
} from "@aws-sdk/client-cloudwatch"
import { createSign } from "crypto"
import { wrapScheduled, errMsg } from "./adapter"
import { sendEmail } from "./lib/ses"
import {
  getSecrets,
  type GoogleServiceAccount,
} from "./lib/secrets"
import {
  aggregateBlogPages,
  blogMetricPoints,
  BLOG_WINDOWS,
  formatBlogTopSection,
  formatEmail,
  gscWindow,
  gscWindowDays,
  measureRows,
  metricPoints,
  topBlogPosts,
  type GscHit,
  type GscPageRow,
} from "./lib/seo-report"
import { SCORECARD } from "./seo-keywords"

const GSC_SITE = "sc-domain:martinmueller.dev"
const GSC_SCOPE = "https://www.googleapis.com/auth/webmasters.readonly"
const TOKEN_URL = "https://oauth2.googleapis.com/token"

const cloudwatch = new CloudWatchClient({})

const b64url = (value: Buffer | string): string =>
  Buffer.from(value)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")

const serviceAccount = (
  raw: string | GoogleServiceAccount
): GoogleServiceAccount => {
  const parsed = typeof raw === "string" ? (JSON.parse(raw) as unknown) : raw
  if (
    !parsed ||
    typeof parsed !== "object" ||
    typeof (parsed as GoogleServiceAccount).client_email !== "string" ||
    typeof (parsed as GoogleServiceAccount).private_key !== "string"
  ) {
    throw new Error("GSC_SERVICE_ACCOUNT_JSON is missing client_email or private_key")
  }
  const account = parsed as GoogleServiceAccount
  const privateKey = account.private_key.includes("\n")
    ? account.private_key
    : account.private_key.replace(/\\n/g, "\n")
  return { client_email: account.client_email, private_key: privateKey }
}

const googleAccessToken = async (
  account: GoogleServiceAccount
): Promise<string> => {
  const now = Math.floor(Date.now() / 1000)
  const header = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }))
  const payload = b64url(
    JSON.stringify({
      iss: account.client_email,
      scope: GSC_SCOPE,
      aud: TOKEN_URL,
      iat: now,
      exp: now + 3600,
    })
  )
  const unsigned = `${header}.${payload}`
  const signature = createSign("RSA-SHA256").update(unsigned).sign(account.private_key)
  const assertion = `${unsigned}.${b64url(signature)}`

  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
    signal: AbortSignal.timeout(10000),
  })
  const text = await res.text()
  if (!res.ok) throw new Error(`google token ${res.status}: ${text}`)
  const json = JSON.parse(text) as { access_token?: string }
  if (!json.access_token) throw new Error("google token response has no access_token")
  return json.access_token
}

type GscQueryResponse = {
  rows?: Array<{
    keys?: string[]
    clicks?: number
    impressions?: number
  }>
}

const GSC_PAGE_SIZE = 5000
const GSC_MAX_ROWS = 25000

type GscQueryBody = Record<string, unknown>

const fetchGscPaged = async (
  token: string,
  body: GscQueryBody
): Promise<NonNullable<GscQueryResponse["rows"]>> => {
  const site = encodeURIComponent(GSC_SITE)
  const hits: NonNullable<GscQueryResponse["rows"]> = []
  for (let startRow = 0; startRow < GSC_MAX_ROWS; startRow += GSC_PAGE_SIZE) {
    const res = await fetch(
      `https://www.googleapis.com/webmasters/v3/sites/${site}/searchAnalytics/query`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...body,
          rowLimit: GSC_PAGE_SIZE,
          startRow,
          dataState: "all",
        }),
        signal: AbortSignal.timeout(15000),
      }
    )
    const text = await res.text()
    if (!res.ok) throw new Error(`gsc ${res.status}: ${text}`)
    const json = JSON.parse(text) as GscQueryResponse
    const rows = json.rows ?? []
    hits.push(...rows)
    if (rows.length < GSC_PAGE_SIZE) return hits
  }
  throw new Error("gsc returned 25000 rows; refusing to treat the rest as zero")
}

const fetchGscKeywordsDe = async (
  token: string,
  window: { startDate: string; endDate: string }
): Promise<GscHit[]> => {
  const rows = await fetchGscPaged(token, {
    startDate: window.startDate,
    endDate: window.endDate,
    dimensions: ["page", "query"],
    dimensionFilterGroups: [
      {
        filters: [
          { dimension: "country", operator: "equals", expression: "deu" },
        ],
      },
    ],
  })
  return rows.map((row) => ({
    page: row.keys?.[0] ?? "",
    query: row.keys?.[1] ?? "",
    impressions: row.impressions ?? 0,
    clicks: row.clicks ?? 0,
  }))
}

const fetchGscPagesGlobal = async (
  token: string,
  window: { startDate: string; endDate: string }
): Promise<GscPageRow[]> => {
  const rows = await fetchGscPaged(token, {
    startDate: window.startDate,
    endDate: window.endDate,
    dimensions: ["page"],
  })
  return rows.map((row) => ({
    page: row.keys?.[0] ?? "",
    impressions: row.impressions ?? 0,
    clicks: row.clicks ?? 0,
  }))
}

const publish = async (data: MetricDatum[]): Promise<void> => {
  if (data.length === 0) return
  const chunkSize = 20
  for (let i = 0; i < data.length; i += chunkSize) {
    await cloudwatch.send(
      new PutMetricDataCommand({
        Namespace: "Mmblog/Seo",
        MetricData: data.slice(i, i + chunkSize),
      })
    )
  }
}

const toMetricData = (
  keywordPoints: ReturnType<typeof metricPoints>,
  blogPoints: ReturnType<typeof blogMetricPoints>
): MetricDatum[] => {
  const keywordMetrics: MetricDatum[] = keywordPoints.map((point) => ({
    MetricName: point.name,
    Dimensions: [{ Name: "Keyword", Value: point.keyword }],
    Value: point.value,
    Unit: StandardUnit.Count,
  }))
  const blogMetrics: MetricDatum[] = blogPoints.map((point) => ({
    MetricName: point.name,
    Dimensions: [
      { Name: "Page", Value: point.page },
      { Name: "Window", Value: point.window },
    ],
    Value: point.value,
    Unit: StandardUnit.Count,
  }))
  return [...keywordMetrics, ...blogMetrics]
}

export const seoScorecard = async (): Promise<Response> => {
  const to = process.env.SEO_EMAIL
  const dashboardUrl = process.env.DASHBOARD_URL
  if (!to || !dashboardUrl) {
    console.error("seo-scorecard: missing SEO_EMAIL or DASHBOARD_URL")
    return new Response("missing env", { status: 500 })
  }

  const fail = async (message: string): Promise<Response> => {
    console.error("seo-scorecard failed:", message)
    try {
      await sendEmail({ to, subject: "mmblog SEO failed", message })
    } catch (err) {
      console.error("seo-scorecard alert failed:", errMsg(err))
    }
    return new Response(message, { status: 502 })
  }

  try {
    const secrets = await getSecrets()
    if (!secrets.GSC_SERVICE_ACCOUNT_JSON) {
      return await fail("missing GSC_SERVICE_ACCOUNT_JSON")
    }

    const now = new Date()
    const scorecardWindow = gscWindow(now)
    const token = await googleAccessToken(serviceAccount(secrets.GSC_SERVICE_ACCOUNT_JSON))

    const keywordHits = await fetchGscKeywordsDe(token, scorecardWindow)
    const rows = measureRows(SCORECARD, keywordHits)

    const blogSections: string[] = []
    const allBlogTop = []
    for (const { id, days } of BLOG_WINDOWS) {
      const range = gscWindowDays(now, days)
      const pageRows = await fetchGscPagesGlobal(token, range)
      const aggregated = aggregateBlogPages(pageRows)
      const top = topBlogPosts(aggregated, id)
      allBlogTop.push(...top)
      blogSections.push(formatBlogTopSection(id, range, top))
    }

    const runDate = now.toISOString().slice(0, 10)
    await sendEmail({
      to,
      subject: `mmblog SEO ${runDate}`,
      message: formatEmail(
        runDate,
        scorecardWindow,
        rows,
        dashboardUrl,
        blogSections
      ),
    })
    await publish(toMetricData(metricPoints(rows), blogMetricPoints(allBlogTop)))
    console.log(
      "seo-scorecard ok",
      JSON.stringify({
        runDate,
        scorecardWindow,
        scorecardRows: rows.length,
        blogTop: allBlogTop.length,
      })
    )
    return Response.json({
      ok: true,
      runDate,
      scorecard: rows,
      blogTop: allBlogTop,
    })
  } catch (err) {
    return await fail(errMsg(err))
  }
}

export const handler = wrapScheduled(seoScorecard)
export default seoScorecard