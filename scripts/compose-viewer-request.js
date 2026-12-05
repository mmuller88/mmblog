#!/usr/bin/env node
/**
 * Refresh blog redirect slugs from content/, then inline them into
 * CloudFront viewer-request.js (10KB limit). Safe without a Gatsby build.
 */
const fs = require("fs")
const path = require("path")
const { writeBlogRedirectSlugs } = require("./blog-redirect-slugs")

const rootDir = path.join(__dirname, "..")
const infraLib = path.join(rootDir, "infra", "lib")
const templatePath = path.join(infraLib, "viewer-request.template.js")
const outPath = path.join(infraLib, "viewer-request.js")

const slugs = writeBlogRedirectSlugs(rootDir)
if (!slugs) {
 console.error("[compose-viewer-request] content/ missing")
 process.exit(1)
}

const map = {}
for (const slug of slugs) {
 if (typeof slug === "string" && slug) map[slug] = 1
}

const template = fs.readFileSync(templatePath, "utf8")
const placeholder = "__BLOG_REDIRECT_SLUG_MAP__"
if (!template.includes(placeholder)) {
 console.error("[compose-viewer-request] template missing placeholder")
 process.exit(1)
}

const body = template.replace(placeholder, JSON.stringify(map))
if (Buffer.byteLength(body) > 10240) {
 console.error(
  `[compose-viewer-request] ${outPath} is ${Buffer.byteLength(body)} bytes; CloudFront limit is 10240`
 )
 process.exit(1)
}
fs.writeFileSync(outPath, body, "utf8")
console.log(
 `[compose-viewer-request] wrote ${outPath} (${slugs.length} blog slugs, ${Buffer.byteLength(body)} bytes)`
)
