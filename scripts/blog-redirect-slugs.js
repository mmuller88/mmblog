#!/usr/bin/env node
/**
 * Blog redirect slugs are the content folder names that 301 to /blog/<folder>/.
 * Derived from content/ so CDK can compose the viewer function without a Gatsby build.
 */
const fs = require("fs")
const path = require("path")
const { isRootContentSlug } = require("../src/utils/blogPaths")

function collectBlogRedirectSlugs(rootDir = path.join(__dirname, "..")) {
 const contentDir = path.join(rootDir, "content")
 if (!fs.existsSync(contentDir)) return null

 const slugs = []
 for (const entry of fs.readdirSync(contentDir, { withFileTypes: true })) {
  if (!entry.isDirectory()) continue
  const folder = entry.name
  if (isRootContentSlug(folder)) continue
  if (!fs.existsSync(path.join(contentDir, folder, "index.md"))) continue
  slugs.push(folder)
 }
 slugs.sort()
 return slugs
}

function writeBlogRedirectSlugs(rootDir = path.join(__dirname, "..")) {
 const slugs = collectBlogRedirectSlugs(rootDir)
 if (!slugs) return null
 const outPath = path.join(rootDir, "infra", "lib", "blog-redirect-slugs.json")
 fs.writeFileSync(outPath, `${JSON.stringify(slugs, null, 2)}\n`, "utf8")
 return slugs
}

module.exports = { collectBlogRedirectSlugs, writeBlogRedirectSlugs }

if (require.main === module) {
 const slugs = writeBlogRedirectSlugs()
 if (!slugs) {
  console.error("[blog-redirect-slugs] content/ missing")
  process.exit(1)
 }
 console.log(`[blog-redirect-slugs] wrote ${slugs.length} slugs`)
}
