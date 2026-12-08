import React, { useEffect, useRef, useState } from "react"
import HeadingAnchorLink from "./HeadingAnchorLink"
import "../styles/heading-anchors.css"

/** Section title + copyable #anchor (same pattern as SectionHeading, smaller). */
const HomeAnchorHeading = ({
 id,
 children,
 className = "mb-3 font-sans text-xl font-bold text-gray-900 dark:text-gray-100 sm:text-2xl",
 copiedLabel = "Copied!",
}) => {
 const [toast, setToast] = useState(null)
 const timerRef = useRef(null)

 useEffect(
  () => () => timerRef.current && window.clearTimeout(timerRef.current),
  []
 )

 const onCopied = () => {
  setToast(copiedLabel)
  if (timerRef.current) window.clearTimeout(timerRef.current)
  timerRef.current = window.setTimeout(() => setToast(null), 1500)
 }

 return (
  <>
   <h2 id={id} className={`relative scroll-mt-8 ${className}`}>
    <span className="inline-flex items-center gap-1">
     <HeadingAnchorLink
      id={id}
      onCopied={onCopied}
      className="!opacity-60 hover:!opacity-100 focus:!opacity-100"
     />
     {children}
    </span>
   </h2>
   {toast ? (
    <span
     className="fixed bottom-8 left-1/2 z-50 -translate-x-1/2 rounded-md bg-gray-900 px-3 py-2 text-sm font-normal text-white shadow-lg"
     role="status"
    >
     {toast}
    </span>
   ) : null}
  </>
 )
}

export default HomeAnchorHeading