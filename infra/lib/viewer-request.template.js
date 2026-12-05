// CloudFront Functions runtime is JS only (not TypeScript).
// Generated: npm run compose-viewer-request (after gatsby build).
var BLOG_REDIRECT_SLUG_MAP = __BLOG_REDIRECT_SLUG_MAP__

async function handler(event) {
 var request = event.request
 var host = (request.headers.host && request.headers.host.value) || ""
 var uri = request.uri
 var qs = queryString(request.querystring)

 if (host === "www.martinmueller.dev") {
  return redirect("https://martinmueller.dev" + uri + qs)
 }

 if (uri === "/agency" || uri === "/agency/") {
  return redirect("https://martinmueller.dev/one-man-agency/")
 }

 var training = trainingRedirect(uri)
 if (training) return redirect("https://martinmueller.dev" + training + qs)

 var blog = blogRedirect(uri)
 if (blog) return redirect("https://martinmueller.dev" + blog + qs)

 if (uri === "/sitemap.xml" || uri === "/sitemap.xml/") {
  request.uri = "/sitemap.xml/sitemap-index.xml"
  return request
 }

 if (uri.indexOf("/api/") === 0) {
  return request
 }

 if (uri.endsWith("/")) {
  request.uri = uri + "index.html"
 } else if (uri.indexOf(".") === -1) {
  request.uri = uri + "/index.html"
 }

 return request
}

function blogRedirect(uri) {
 if (!uri || uri.indexOf("/blog/") === 0) return ""

 var pathOnly = uri.split("?")[0]
 var segments = pathOnly.split("/").filter(Boolean)
 if (!segments.length) return ""

 // /slug/index.html is the page, not a file to keep at the root.
 if (segments[segments.length - 1] === "index.html") segments.pop()
 if (!segments.length) return ""

 var slug = segments[0]
 if (!BLOG_REDIRECT_SLUG_MAP[slug]) return ""

 // Thumbs and in-post icons still live at /<slug>/file.ext.
 for (var i = 1; i < segments.length; i++) {
  if (segments[i].indexOf(".") !== -1) return ""
 }

 return withSlash("/blog/" + segments.join("/"))
}

function queryString(qs) {
 var keys = Object.keys(qs)
 if (!keys.length) return ""
 var parts = []
 for (var i = 0; i < keys.length; i++) {
  var key = keys[i]
  var entry = qs[key]
  var values =
   entry.multiValue && entry.multiValue.length
    ? entry.multiValue.map(function (v) {
       return v.value
      })
    : [entry.value]
  for (var j = 0; j < values.length; j++) {
   parts.push(encodeURIComponent(key) + "=" + encodeURIComponent(values[j]))
  }
 }
 return "?" + parts.join("&")
}

function withSlash(path) {
 if (path.charAt(path.length - 1) === "/") return path
 return path + "/"
}

function trainingRedirect(uri) {
 if (
  uri === "/courses/waitlist-thank-you" ||
  uri === "/courses/waitlist-thank-you/"
 ) {
  return "/trainings/"
 }
 if (
  uri === "/courses-de/waitlist-thank-you" ||
  uri === "/courses-de/waitlist-thank-you/"
 ) {
  return "/trainings-de/"
 }
 if (uri === "/courses" || uri === "/courses/") return "/trainings/"
 if (uri === "/courses-de" || uri === "/courses-de/") return "/trainings-de/"
 if (uri.indexOf("/courses/") === 0 && uri.indexOf(".") === -1) {
  return withSlash("/trainings/" + uri.slice("/courses/".length))
 }
 if (uri.indexOf("/courses-de/") === 0 && uri.indexOf(".") === -1) {
  return withSlash("/trainings-de/" + uri.slice("/courses-de/".length))
 }
 return ""
}

function redirect(location) {
 return {
  statusCode: 301,
  statusDescription: "Moved Permanently",
  headers: {
   location: { value: location },
  },
 }
}
