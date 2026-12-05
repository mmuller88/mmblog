/** Content folders that stay at site root (legal, resume), not under /blog/. */
const ROOT_CONTENT_SLUGS = new Set([
 "impressum",
 "datenschutz",
 "resume",
 "resume-de",
])

function contentFolderFromFilePath(fileAbsolutePath = "") {
 const normalized = String(fileAbsolutePath).replace(/\\/g, "/")
 const match = normalized.match(/\/content\/([^/]+)\//)
 return match ? match[1] : null
}

function isRootContentSlug(folder) {
 return folder != null && ROOT_CONTENT_SLUGS.has(folder)
}

function publicSlugForContentFolder(folder) {
 if (!folder) return "/"
 if (isRootContentSlug(folder)) return `/${folder}/`
 return `/blog/${folder}/`
}

module.exports = {
 ROOT_CONTENT_SLUGS,
 contentFolderFromFilePath,
 isRootContentSlug,
 publicSlugForContentFolder,
}