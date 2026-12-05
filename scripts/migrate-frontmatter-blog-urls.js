#!/usr/bin/env node
/** One-shot: prefix martinmueller.dev post URLs with /blog/ except root legal slugs. */
const fs = require("fs")
const path = require("path")
const { ROOT_CONTENT_SLUGS } = require("../src/utils/blogPaths")

const contentDir = path.join(__dirname, "..", "content")
const rootPattern = new RegExp(
 `(https://martinmueller\\.dev)(/(${[...ROOT_CONTENT_SLUGS].join("|")})(/|$))`,
 "gi"
)

function migrateUrl(url) {
 if (!url || typeof url !== "string") return url
 if (rootPattern.test(url)) return url
 return url.replace(
  /https:\/\/martinmueller\.dev\/([^/\s#"']+)/g,
  (full, slug) => {
   if (ROOT_CONTENT_SLUGS.has(slug)) return full
   return `https://martinmueller.dev/blog/${slug}`
  }
 )
}

let changed = 0
for (const dir of fs.readdirSync(contentDir)) {
 const md = path.join(contentDir, dir, "index.md")
 if (!fs.existsSync(md)) continue
 let text = fs.readFileSync(md, "utf8")
 const next = text.replace(
  /^(engUrl|gerUrl):\s*(.+)$/gm,
  (line, key, value) => {
   const raw = value.trim().replace(/^['"]|['"]$/g, "")
   const migrated = migrateUrl(raw)
   if (migrated === raw) return line
   changed++
   return `${key}: ${migrated}`
  }
 )
 if (next !== text) fs.writeFileSync(md, next, "utf8")
}
console.log(`[migrate-frontmatter-blog-urls] updated ${changed} frontmatter lines`)