"use client"

import { useEffect } from "react"
import { usePathname, useSearchParams } from "next/navigation"
import {
  buildTrackedBookingUrl,
  getStoredWebsiteAttribution,
  isBookingEngineUrl,
  mergeWebsiteAttribution,
  parseWebsiteAttributionFromSearch,
  saveStoredWebsiteAttribution,
} from "@/lib/attribution"

export function AttributionTracker() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const searchKey = searchParams?.toString() ?? ""

  useEffect(() => {
    if (typeof window === "undefined") return
    const referrerHost = (() => {
      try {
        return document.referrer ? new URL(document.referrer).hostname : null
      } catch {
        return null
      }
    })()

    const stored = getStoredWebsiteAttribution()
    const incoming = parseWebsiteAttributionFromSearch(window.location.search, {
      landingPath: window.location.pathname,
      referrerHost,
    })
    const merged = mergeWebsiteAttribution(stored, incoming)
    if (merged) {
      saveStoredWebsiteAttribution(merged)
    }
  }, [pathname, searchKey])

  useEffect(() => {
    if (typeof document === "undefined") return

    const augmentAnchorIfBooking = (target: EventTarget | null) => {
      const el = target instanceof Element ? target.closest("a[href]") : null
      if (!(el instanceof HTMLAnchorElement)) return
      const rawHref = el.getAttribute("href")
      if (!isBookingEngineUrl(rawHref)) return
      const attr = getStoredWebsiteAttribution()
      if (!attr) return
      const tracked = buildTrackedBookingUrl(el.href, attr)
      if (tracked !== el.href) {
        el.href = tracked
      }
    }

    const onClick = (e: MouseEvent) => augmentAnchorIfBooking(e.target)
    const onAuxClick = (e: MouseEvent) => {
      if (e.button === 1) augmentAnchorIfBooking(e.target)
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter") augmentAnchorIfBooking(e.target)
    }

    document.addEventListener("click", onClick, { capture: true })
    document.addEventListener("auxclick", onAuxClick, { capture: true })
    document.addEventListener("keydown", onKeyDown, { capture: true })
    return () => {
      document.removeEventListener("click", onClick, { capture: true })
      document.removeEventListener("auxclick", onAuxClick, { capture: true })
      document.removeEventListener("keydown", onKeyDown, { capture: true })
    }
  }, [])

  return null
}
