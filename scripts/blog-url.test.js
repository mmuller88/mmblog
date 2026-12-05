const fs = require("fs")
const path = require("path")
const vm = require("vm")
const test = require("node:test")
const assert = require("node:assert/strict")
const {
 engagementPathForFolder,
 isRootContentSlug,
} = require("../src/utils/blogPaths")
const { collectBlogRedirectSlugs } = require("./blog-redirect-slugs")

function loadViewer(slugs) {
 const template = fs.readFileSync(
  path.join(__dirname, "../infra/lib/viewer-request.template.js"),
  "utf8"
 )
 const map = {}
 for (const slug of slugs) map[slug] = 1
 const src = template.replace("__BLOG_REDIRECT_SLUG_MAP__", JSON.stringify(map))
 const sandbox = { module: { exports: {} }, exports: {} }
 vm.runInNewContext(
  `${src}\nmodule.exports = { blogRedirect, handler }`,
  sandbox
 )
 return sandbox.module.exports
}

const { blogRedirect, handler } = loadViewer([
 "aws-reinvent-2026-first-time",
 "opennext-cdk",
])

function event(uri, query = {}) {
 const querystring = {}
 for (const [key, value] of Object.entries(query)) {
  querystring[key] = { value }
 }
 return {
  request: {
   headers: { host: { value: "martinmueller.dev" } },
   uri,
   querystring,
  },
 }
}

test("post pages redirect to /blog/<slug>/", () => {
 assert.equal(
  blogRedirect("/aws-reinvent-2026-first-time"),
  "/blog/aws-reinvent-2026-first-time/"
 )
 assert.equal(
  blogRedirect("/aws-reinvent-2026-first-time/"),
  "/blog/aws-reinvent-2026-first-time/"
 )
 assert.equal(
  blogRedirect("/opennext-cdk/index.html"),
  "/blog/opennext-cdk/"
 )
 assert.equal(
  blogRedirect("/opennext-cdk/index.html/"),
  "/blog/opennext-cdk/"
 )
})

test("static files under a post prefix stay put", () => {
 assert.equal(
  blogRedirect("/aws-reinvent-2026-first-time/booth-floor.jpg"),
  ""
 )
 assert.equal(
  blogRedirect("/aws-reinvent-2026-first-time/booth-floor.jpg/"),
  ""
 )
 assert.equal(blogRedirect("/opennext-cdk/icons/cdk.svg"), "")
 assert.equal(blogRedirect("/opennext-cdk/icons/cdk.svg?v=1"), "")
})

test("paths that are not legacy posts are left alone", () => {
 assert.equal(blogRedirect("/blog/opennext-cdk/"), "")
 assert.equal(blogRedirect("/blog/opennext-cdk/icons/cdk.svg"), "")
 assert.equal(blogRedirect("/talks/foo/"), "")
 assert.equal(blogRedirect("/"), "")
})

test("handler keeps asset query strings and canonicalizes index.html", async () => {
 const asset = await handler(
  event("/aws-reinvent-2026-first-time/booth-floor.jpg", { v: "3" })
 )
 assert.equal(asset.statusCode, undefined)
 assert.equal(asset.uri, "/aws-reinvent-2026-first-time/booth-floor.jpg")

 const page = await handler(event("/opennext-cdk/index.html"))
 assert.equal(page.statusCode, 301)
 assert.equal(
  page.headers.location.value,
  "https://martinmueller.dev/blog/opennext-cdk/"
 )
})

test("engagement ids stay on the pre-/blog/ path", () => {
 const slugKey = (slug) =>
  slug.replace(/^\/+|\/+$/g, "").replace(/[^a-z0-9_-]/gi, "_") || "root"
 assert.equal(engagementPathForFolder("cdk-lambda"), "/cdk-lambda/")
 assert.equal(slugKey(engagementPathForFolder("cdk-lambda")), "cdk-lambda")
 assert.equal(slugKey("/blog/cdk-lambda/"), "blog_cdk-lambda")
 assert.equal(engagementPathForFolder(""), "")
 assert.equal(isRootContentSlug("impressum"), true)
 const slugs = collectBlogRedirectSlugs()
 assert.ok(slugs.includes("cdk-lambda"))
 assert.equal(slugs.includes("impressum"), false)
 assert.equal(slugs.includes("resume"), false)
})
