import React from "react"
import { Link } from "gatsby"
import { markAudioAutoplayFromClick } from "../utils/audioAutoplay"
import HomeAnchorHeading from "./HomeAnchorHeading"

const COPY = {
 en: {
  title: "90-second intro",
  teaser:
   "Audio + text: who I am, startups & SMBs, services — and the AI assistant on this site.",
  cta: "Listen & read intro",
  href: "/blog/site-intro/",
  langLabel: "Language",
  deSwitch: "Deutsch",
  copiedToast: "Copied!",
 },
 de: {
  title: "90-Sekunden-Intro",
  teaser:
   "Audio + Text: wer ich bin, Startups & KMUs, Leistungen — und der KI-Assistent auf dieser Site.",
  cta: "Intro anhören & lesen",
  href: "/blog/site-intro-de/",
  langLabel: "Sprache",
  deSwitch: "Deutsch",
  copiedToast: "Kopiert!",
 },
}

const HomeSiteIntro = ({ homeLang, onLangChange }) => {
 const copy = homeLang === "de" ? COPY.de : COPY.en
 const isDe = homeLang === "de"

 return (
  <section
   aria-labelledby="home-intro"
   className="mb-8 scroll-mt-8 rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-slate-600 dark:bg-slate-800/80 sm:p-5"
   data-testid="home-site-intro"
  >
   <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
    <HomeAnchorHeading
     id="home-intro"
     className="mb-0 font-sans text-xl font-bold text-gray-900 dark:text-gray-100 sm:text-2xl"
     copiedLabel={copy.copiedToast}
    >
     {copy.title}
    </HomeAnchorHeading>
    <div
     className="flex items-center gap-2 text-sm"
     role="group"
     aria-label={copy.langLabel}
    >
      <button
       type="button"
       onClick={() => onLangChange("en")}
       className={`rounded-md px-3 py-1 font-semibold transition-colors ${
        !isDe
         ? "bg-brand-solid text-white dark:bg-white dark:text-slate-900"
         : "bg-white text-gray-700 ring-1 ring-gray-200 hover:bg-gray-100 dark:bg-slate-700 dark:text-gray-200 dark:ring-slate-500 dark:hover:bg-slate-600"
       }`}
       data-testid="home-lang-en"
      >
       English
      </button>
      <button
       type="button"
       onClick={() => onLangChange("de")}
       className={`rounded-md px-3 py-1 font-semibold transition-colors ${
        isDe
         ? "bg-brand-solid text-white dark:bg-white dark:text-slate-900"
         : "bg-white text-gray-700 ring-1 ring-gray-200 hover:bg-gray-100 dark:bg-slate-700 dark:text-gray-200 dark:ring-slate-500 dark:hover:bg-slate-600"
       }`}
       data-testid="home-lang-de"
      >
       {copy.deSwitch}
      </button>
     </div>
   </div>
   <p className="mb-4 text-gray-700 dark:text-gray-300">{copy.teaser}</p>
   <Link
    to={`${copy.href}?play=1`}
    onClick={markAudioAutoplayFromClick}
    className="inline-flex items-center justify-center rounded-lg bg-brand-solid px-5 py-2.5 text-sm font-semibold text-white no-underline shadow-md transition-all duration-200 hover:bg-brand-solidHover hover:text-white hover:no-underline dark:bg-white dark:text-slate-900 dark:hover:bg-gray-100"
    data-testid="home-intro-cta"
   >
    {copy.cta}
   </Link>
  </section>
 )
}

export default HomeSiteIntro