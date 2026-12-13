import React, { useCallback, useState } from "react"
import { Link } from "gatsby"
import { homeNewsItems } from "../data/homeNews"
import ImageLightbox from "./ImageLightbox"
import HomeAnchorHeading from "./HomeAnchorHeading"

const langs = ["en", "de"]

const NewsCard = ({ item, lang, setLang, onZoom }) => {
 const copy = item[lang]
 const headingId = `home-news-heading-${item.id}`
 const zoomLabel =
  lang === "de"
   ? `${copy.imageAlt}. Bild vergrößern`
   : `${copy.imageAlt}. View full-size image`

 return (
  <details className="group overflow-hidden rounded-2xl border-2 border-violet-400/80 bg-gradient-to-br from-violet-950 via-violet-900 to-fuchsia-900 shadow-xl ring-4 ring-violet-500/25 dark:border-violet-500/60 dark:ring-violet-400/20">
   <summary
    className="cursor-pointer list-none [&::-webkit-details-marker]:hidden"
    aria-labelledby={headingId}
   >
    <div className="flex items-start gap-4 p-4 sm:gap-6 sm:p-6">
     <button
      type="button"
      aria-label={zoomLabel}
      className="!m-0 shrink-0 cursor-zoom-in !appearance-none !border-0 !bg-transparent !p-0"
      onClick={(event) => {
       event.preventDefault()
       event.stopPropagation()
       onZoom({ src: item.thumbUrl, alt: copy.imageAlt })
      }}
     >
      <img
       src={item.thumbUrl}
       alt=""
       width={80}
       height={80}
       className={`h-16 w-16 rounded-lg object-cover sm:h-20 sm:w-20 ${
        item.thumbUrl?.split("?")[0].endsWith(".svg")
         ? "bg-white/95 object-contain p-2"
         : ""
       }`}
      />
     </button>
     <div className="min-w-0 flex-1 text-left">
      <div className="mb-1 flex items-center gap-2">
       <p className="!mb-0 inline-flex rounded-full bg-teal-400/20 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-teal-200 ring-1 ring-teal-300/40">
        {copy.badge}
       </p>
       <div className="ml-auto flex items-center gap-2">
        <div
         className="flex rounded-lg bg-white/10 p-0.5"
         role="group"
         aria-label={lang === "de" ? "Sprache" : "Language"}
        >
         {langs.map((code) => (
          <button
           key={code}
           type="button"
           aria-pressed={lang === code}
           className={
            lang === code
             ? "rounded-md !appearance-none !border-0 !bg-white px-2 py-1 text-xs font-bold uppercase !text-violet-950"
             : "rounded-md !appearance-none !border-0 !bg-transparent px-2 py-1 text-xs font-bold uppercase !text-white hover:!text-teal-200"
           }
           onClick={(event) => {
            event.preventDefault()
            event.stopPropagation()
            setLang(code)
           }}
          >
           {code}
          </button>
         ))}
        </div>
        <span
         className="text-violet-200 transition group-open:rotate-180"
         aria-hidden="true"
        >
         ▼
        </span>
       </div>
      </div>
      <h2
       id={headingId}
       className="!mb-0 !font-sans !text-lg !font-bold !leading-snug !text-white sm:!text-xl"
      >
       {copy.title}
      </h2>
      <p className="!mb-0 mt-1 text-sm text-violet-200/90 group-open:hidden">
       {copy.summaryHint}
      </p>
     </div>
    </div>
   </summary>
   <div className="border-t border-white/10 p-4 sm:p-6">
    <div className="grid grid-cols-1 items-start gap-5 md:grid-cols-2 md:gap-6">
     <div className="min-w-0 md:max-w-none">
      {item.video ? (
       <video
        key={`${item.id}-${lang}`}
        controls
        playsInline
        preload="metadata"
        poster={item.video.poster}
        aria-label={copy.videoTitle}
        className="mb-0 aspect-video w-full max-h-[min(50vh,280px)] rounded-xl bg-violet-950 object-contain md:max-h-none"
       >
        <source src={item.video.src} type="video/mp4" />
       </video>
      ) : (
       <button
        type="button"
        aria-label={zoomLabel}
        className="!m-0 block w-full cursor-zoom-in !appearance-none !border-0 !bg-transparent !p-0"
        onClick={() => onZoom({ src: item.thumbUrl, alt: copy.imageAlt })}
       >
        <img
         src={item.thumbUrl}
         alt={copy.imageAlt}
         className="mb-0 max-h-48 w-full rounded-xl bg-white/95 object-contain p-2 sm:max-h-56 md:max-h-[min(42vh,320px)] md:min-h-[200px]"
        />
       </button>
      )}
     </div>
     <div className="min-w-0 text-left">
      <p className="mb-3 text-lg font-semibold text-violet-200">
       {copy.subtitle}
      </p>
      <p className="mb-5 text-base leading-relaxed text-violet-100/95">
       {copy.body}
      </p>
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
       {copy.deckUrl ? (
        <a
         href={copy.deckUrl}
         className="inline-flex items-center justify-center rounded-lg bg-teal-400 px-5 py-3 text-center font-semibold text-violet-950 no-underline shadow-md transition hover:bg-teal-300 hover:text-violet-950 hover:no-underline"
        >
         {copy.slidesLabel}
        </a>
       ) : (
        <a
         href={copy.eventUrl}
         className="inline-flex items-center justify-center rounded-lg bg-teal-400 px-5 py-3 text-center font-semibold text-violet-950 no-underline shadow-md transition hover:bg-teal-300 hover:text-violet-950 hover:no-underline"
        >
         {copy.eventLabel}
        </a>
       )}
       <Link
        to={copy.postPath}
        className="inline-flex items-center justify-center rounded-lg border-2 border-white/70 bg-white/10 px-5 py-3 font-semibold text-white no-underline backdrop-blur-sm transition hover:border-white hover:bg-white/20 hover:text-white hover:no-underline"
       >
        {copy.postLabel}
       </Link>
       {copy.deckUrl ? (
        <a
         href={copy.eventUrl}
         className="inline-flex items-center justify-center px-2 py-3 text-sm font-medium text-violet-200 underline-offset-4 hover:text-white hover:underline"
        >
         {copy.eventLabel}
        </a>
       ) : copy.linkedinUrl ? (
        <a
         href={copy.linkedinUrl}
         className="inline-flex items-center justify-center px-2 py-3 text-sm font-medium text-violet-200 underline-offset-4 hover:text-white hover:underline"
        >
         {copy.linkedinLabel || "LinkedIn"}
        </a>
       ) : null}
      </div>
     </div>
    </div>
   </div>
  </details>
 )
}

const HomeNewsBanner = () => {
 const [lang, setLang] = useState("en")
 const [zoom, setZoom] = useState(null)
 const closeZoom = useCallback(() => setZoom(null), [])
 const items = homeNewsItems.filter((item) => item.enabled)
 if (!items.length) return null

 const newsTitle = lang === "de" ? "Aktuelles" : "News"
 const copiedToast = lang === "de" ? "Kopiert!" : "Copied!"

 return (
  <section
   aria-labelledby="home-news"
   className="mb-10"
   data-testid="home-news"
  >
   <HomeAnchorHeading id="home-news" copiedLabel={copiedToast}>
    {newsTitle}
   </HomeAnchorHeading>
   <div className="flex flex-col gap-4">
   {items.map((item) => (
    <NewsCard
     key={item.id}
     item={item}
     lang={lang}
     setLang={setLang}
     onZoom={setZoom}
    />
   ))}
   <ImageLightbox
    src={zoom?.src}
    alt={zoom?.alt || ""}
    isDe={lang === "de"}
    onClose={closeZoom}
   />
   </div>
  </section>
 )
}

export default HomeNewsBanner
