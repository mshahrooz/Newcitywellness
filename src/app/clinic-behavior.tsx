"use client"

import Script from "next/script"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"

declare global {
  interface Window {
    enableStudioPageBehavior?: (doc: Document) => () => void
  }
}

// Rebind to the new page on Next navigation, including back/forward.
// Static Studio exports run the same script directly without React.
export function ClinicBehavior() {
  const pathname = usePathname()
  const [ready, setReady] = useState(false)
  useEffect(() => {
    if (ready && document.querySelector(".ncw")) return window.enableStudioPageBehavior?.(document)
  }, [pathname, ready])

  return <Script
    src={`${process.env.BASE_PATH || ""}/homepage-studio/page-runtime.js?v=clinic10`}
    strategy="afterInteractive"
    data-next-runtime="true"
    onReady={() => setReady(true)}
  />
}
