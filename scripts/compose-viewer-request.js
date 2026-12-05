#!/usr/bin/env node
/**
 * Inlines blog redirect slug map into CloudFront viewer-request.js (10KB limit).
 * Reads infra/lib/blog-redirect-slugs.json from gatsby onPostBuild.
 */
const fs = require("fs")
const path = require("path")

const infraLib = path.join(__dirname, "..", "infra", "lib")
const slugsPath = path.join(infraLib, "blog-redirect-slugs.json")
const templatePath = path.join(infraLib, "viewer-request.template.js")
const outPath = path.join(infraLib, "viewer-request.js")

if (!fs.existsSync(slugsPath)) {
 console.error("[compose-viewer-request] missing", slugsPath, "— run gatsby build first")
 process.exit(1)
}

const slugs = JSON.parse(fs.readFileSync(slugsPath, "utf8"))
if (!Array.isArray(slugs)) {
 console.error("[compose-viewer-request] blog-redirect-slugs.json must be a string array")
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
fs.writeFileSync(outPath, body, "utf8")
console.log(
 `[compose-viewer-request] wrote ${outPath} (${slugs.length} blog slugs, ${body.length} bytes)`
)