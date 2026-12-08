/** Homepage feed language: `?lang=de` or default English (`eng` posts). */

export function parseHomeLang(search) {
 if (typeof search !== "string") return "en"
 const q = new URLSearchParams(search).get("lang")
 return q && q.toLowerCase() === "de" ? "de" : "en"
}

export function homeLangPostTag(homeLang) {
 return homeLang === "de" ? "de" : "eng"
}

export function readHomeLangFromWindow() {
 if (typeof window === "undefined") return "en"
 return parseHomeLang(window.location.search)
}

export function homeLangSearchParam(homeLang) {
 return homeLang === "de" ? "?lang=de" : ""
}