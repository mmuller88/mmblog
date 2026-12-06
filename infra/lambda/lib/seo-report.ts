import type { ScorecardKeyword } from "../seo-keywords"

export type GscHit = {
  page: string
  query: string
  impressions: number
  clicks: number
}

export type GscPageRow = {
  page: string
  impressions: number
  clicks: number
}

export type MeasuredRow = {
  tag: string
  keyword: string
  path: string
  impressions: number
  clicks: number
}

export type MetricPoint = {
  name: "Impressions" | "Clicks"
  keyword: string
  value: number
}

export type BlogWindowId = "7d" | "28d" | "365d"

export type BlogTopRow = {
  path: string
  impressions: number
  clicks: number
  window: BlogWindowId
  rank: number
}

export type BlogMetricPoint = {
  name: "BlogImpressions" | "BlogClicks"
  page: string
  window: BlogWindowId
  value: number
}

export const BLOG_TOP_N = 10

export const BLOG_WINDOWS: { id: BlogWindowId; days: number }[] = [
  { id: "7d", days: 7 },
  { id: "28d", days: 28 },
  { id: "365d", days: 365 },
]

const isoDate = (date: Date): string => date.toISOString().slice(0, 10)

export const gscWindow = (
  now: Date
): { startDate: string; endDate: string } => gscWindowDays(now, 28)

export const gscWindowDays = (
  now: Date,
  days: number
): { startDate: string; endDate: string } => {
  const span = Math.max(1, Math.floor(days))
  const end = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  )
  end.setUTCDate(end.getUTCDate() - 1)
  const start = new Date(end)
  start.setUTCDate(start.getUTCDate() - (span - 1))
  return { startDate: isoDate(start), endDate: isoDate(end) }
}

export const pagePath = (raw: string): string => {
  try {
    const path = new URL(raw).pathname || "/"
    if (path.length > 1 && !path.endsWith("/")) return `${path}/`
    return path
  } catch {
    return raw
  }
}

export const isBlogPostPath = (rawPath: string): boolean => {
  const path = pagePath(rawPath)
  return path.startsWith("/blog/") && path.length > "/blog/".length
}

const hitKey = (path: string, query: string): string =>
  `${path}\n${query.trim().toLowerCase()}`

const pathsForScorecard = (path: string): string[] => {
  if (path === "/") return [path]
  if (path.startsWith("/blog/")) {
    const legacy = path.slice("/blog".length)
    if (legacy.length > 1) return [path, legacy]
    return [path]
  }
  return [path, `/blog${path}`]
}

export const measureRows = (
  keywords: ScorecardKeyword[],
  hits: GscHit[]
): MeasuredRow[] => {
  const totals = new Map<string, { impressions: number; clicks: number }>()
  for (const hit of hits) {
    const key = hitKey(pagePath(hit.page), hit.query)
    const prev = totals.get(key) ?? { impressions: 0, clicks: 0 }
    prev.impressions += hit.impressions
    prev.clicks += hit.clicks
    totals.set(key, prev)
  }

  return keywords.map((row) => {
    let impressions = 0
    let clicks = 0
    for (const path of pathsForScorecard(row.path)) {
      const totalsForRow = totals.get(hitKey(path, row.keyword))
      if (totalsForRow) {
        impressions += totalsForRow.impressions
        clicks += totalsForRow.clicks
      }
    }
    return {
      tag: row.tag,
      keyword: row.keyword,
      path: row.path,
      impressions,
      clicks,
    }
  })
}

export const aggregateBlogPages = (rows: GscPageRow[]): GscPageRow[] => {
  const totals = new Map<string, { impressions: number; clicks: number }>()
  for (const row of rows) {
    const path = pagePath(row.page)
    if (!isBlogPostPath(path)) continue
    const prev = totals.get(path) ?? { impressions: 0, clicks: 0 }
    prev.impressions += row.impressions
    prev.clicks += row.clicks
    totals.set(path, prev)
  }
  return [...totals.entries()].map(([page, stats]) => ({
    page,
    impressions: stats.impressions,
    clicks: stats.clicks,
  }))
}

export const topBlogPosts = (
  pages: GscPageRow[],
  window: BlogWindowId,
  limit = BLOG_TOP_N
): BlogTopRow[] => {
  const sorted = [...pages].sort((a, b) => {
    if (b.clicks !== a.clicks) return b.clicks - a.clicks
    return b.impressions - a.impressions
  })
  return sorted.slice(0, limit).map((row, index) => ({
    path: pagePath(row.page),
    impressions: row.impressions,
    clicks: row.clicks,
    window,
    rank: index + 1,
  }))
}

export const metricPoints = (rows: MeasuredRow[]): MetricPoint[] => {
  const points: MetricPoint[] = []
  for (const row of rows) {
    points.push(
      { name: "Impressions", keyword: row.keyword, value: row.impressions },
      { name: "Clicks", keyword: row.keyword, value: row.clicks }
    )
  }
  return points
}

export const blogMetricPoints = (rows: BlogTopRow[]): BlogMetricPoint[] => {
  const points: BlogMetricPoint[] = []
  for (const row of rows) {
    points.push(
      {
        name: "BlogImpressions",
        page: row.path,
        window: row.window,
        value: row.impressions,
      },
      {
        name: "BlogClicks",
        page: row.path,
        window: row.window,
        value: row.clicks,
      }
    )
  }
  return points
}

const pad = (value: string, width: number): string => value.padEnd(width)

const formatTable = (header: string[], body: string[][]): string => {
  const widths = header.map((label, index) =>
    Math.max(label.length, ...body.map((cells) => cells[index].length))
  )
  const line = (cells: string[]) =>
    cells.map((cell, index) => pad(cell, widths[index])).join("  ")
  return [line(header), ...body.map(line)].join("\n")
}

export const formatBlogTopSection = (
  window: BlogWindowId,
  range: { startDate: string; endDate: string },
  rows: BlogTopRow[]
): string => {
  const header = ["#", "URL", "Clicks", "Impressions"]
  const body =
    rows.length === 0
      ? [["—", "(no /blog/ traffic)", "0", "0"]]
      : rows.map((row) => [
          String(row.rank),
          row.path,
          String(row.clicks),
          String(row.impressions),
        ])
  return [
    `Top blog posts (${window}, global GSC ${range.startDate}..${range.endDate})`,
    formatTable(header, body),
  ].join("\n")
}

export const formatEmail = (
  runDate: string,
  window: { startDate: string; endDate: string },
  rows: MeasuredRow[],
  dashboardUrl: string,
  blogSections: string[]
): string => {
  const header = ["Tag", "Keyword", "URL", "Impressions", "Clicks"]
  const body = rows.map((row) => [
    row.tag,
    row.keyword,
    row.path,
    String(row.impressions),
    String(row.clicks),
  ])

  return [
    `mmblog SEO ${runDate}`,
    `Scorecard GSC ${window.startDate}..${window.endDate}, country DE, 28 days. Newest days can still change.`,
    dashboardUrl,
    "",
    "=== DACH scorecard (DE) ===",
    formatTable(header, body),
    "",
    "=== Blog rankings (global, /blog/*) ===",
    ...blogSections.flatMap((section) => ["", section]),
  ].join("\n")
}