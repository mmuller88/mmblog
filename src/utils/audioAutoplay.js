const STORAGE_KEY = "mmblog-autoplay-audio"

/** Call from click handler before Gatsby client-nav (preserves user gesture). */
export function markAudioAutoplayFromClick() {
 try {
  sessionStorage.setItem(STORAGE_KEY, "1")
 } catch {
  /* private mode */
 }
}

export function shouldAutoplayAudio(search) {
 if (typeof search === "string") {
  const play = new URLSearchParams(search).get("play")
  if (play === "1" || play === "true") return true
 }
 try {
  return sessionStorage.getItem(STORAGE_KEY) === "1"
 } catch {
  return false
 }
}

export function clearAudioAutoplayIntent() {
 try {
  sessionStorage.removeItem(STORAGE_KEY)
 } catch {
  /* ignore */
 }
}