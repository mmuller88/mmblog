import assert from "node:assert/strict"
import { describe, it } from "node:test"
import {
  aggregateBlogPages,
  isBlogPostPath,
  measureRows,
  topBlogPosts,
} from "./seo-report"
import { SCORECARD } from "../seo-keywords"

describe("isBlogPostPath", () => {
  it("accepts /blog/slug/", () => {
    assert.equal(isBlogPostPath("/blog/opennext-cdk-de/"), true)
  })
  it("rejects root and non-blog", () => {
    assert.equal(isBlogPostPath("/"), false)
    assert.equal(isBlogPostPath("/one-man-agency/"), false)
    assert.equal(isBlogPostPath("/blog/"), false)
  })
})

describe("aggregateBlogPages", () => {
  it("sums only /blog/ paths", () => {
    const rows = aggregateBlogPages([
      { page: "https://martinmueller.dev/blog/a/", clicks: 2, impressions: 10 },
      { page: "https://martinmueller.dev/blog/a/", clicks: 1, impressions: 5 },
      { page: "https://martinmueller.dev/one-man-agency/", clicks: 99, impressions: 99 },
      { page: "https://martinmueller.dev/blog/b/", clicks: 5, impressions: 1 },
    ])
    assert.equal(rows.length, 2)
    const a = rows.find((r) => r.page === "/blog/a/")
    assert.ok(a)
    assert.equal(a.clicks, 3)
    assert.equal(a.impressions, 15)
  })
})

describe("topBlogPosts", () => {
  it("ranks by clicks then impressions", () => {
    const top = topBlogPosts(
      [
        { page: "/blog/low/", clicks: 1, impressions: 100 },
        { page: "/blog/high/", clicks: 10, impressions: 1 },
        { page: "/blog/mid/", clicks: 10, impressions: 50 },
      ],
      "7d",
      2
    )
    assert.equal(top.length, 2)
    assert.equal(top[0].path, "/blog/mid/")
    assert.equal(top[0].rank, 1)
    assert.equal(top[1].path, "/blog/high/")
  })
})

describe("measureRows blog path fallback", () => {
  it("matches /blog/ URL when scorecard path has /blog/", () => {
    const rows = measureRows(
      SCORECARD.filter((r) => r.keyword === "opennext"),
      [
        {
          page: "https://martinmueller.dev/blog/opennext-cdk-de/",
          query: "opennext",
          clicks: 4,
          impressions: 40,
        },
      ]
    )
    assert.equal(rows[0]?.clicks, 4)
  })

  it("matches legacy root URL when scorecard path has /blog/", () => {
    const rows = measureRows(
      [{ tag: "p2", keyword: "opennext", path: "/blog/opennext-cdk-de/" }],
      [
        {
          page: "https://martinmueller.dev/opennext-cdk-de/",
          query: "opennext",
          clicks: 3,
          impressions: 30,
        },
      ]
    )
    assert.equal(rows[0]?.clicks, 3)
    assert.equal(rows[0]?.impressions, 30)
  })

  it("sums canonical and legacy during migration", () => {
    const rows = measureRows(
      [{ tag: "p2", keyword: "opennext", path: "/blog/opennext-cdk-de/" }],
      [
        {
          page: "https://martinmueller.dev/blog/opennext-cdk-de/",
          query: "opennext",
          clicks: 2,
          impressions: 20,
        },
        {
          page: "https://martinmueller.dev/opennext-cdk-de/",
          query: "opennext",
          clicks: 1,
          impressions: 10,
        },
      ]
    )
    assert.equal(rows[0]?.clicks, 3)
    assert.equal(rows[0]?.impressions, 30)
  })
})