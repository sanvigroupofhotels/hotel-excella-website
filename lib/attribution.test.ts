import { describe, it } from "node:test"
import assert from "node:assert/strict"
import {
  ATTRIBUTION_WINDOW_DAYS,
  WEBSITE_ATTRIBUTION_STORAGE_KEY,
  buildTrackedBookingUrl,
  getStoredWebsiteAttribution,
  isBookingEngineUrl,
  isWebsiteAttributionExpired,
  mergeWebsiteAttribution,
  parseWebsiteAttributionFromSearch,
  saveStoredWebsiteAttribution,
} from "./attribution.ts"

describe("Website Attribution Pass-Through", () => {
  it("parses all 5 UTMs and 4 click IDs plus navigation metadata without PII or consent", () => {
    const now = new Date("2026-12-23T10:00:00.000Z")
    const parsed = parseWebsiteAttributionFromSearch(
      "?utm_source=google&utm_medium=cpc&utm_campaign=vizag_brand&utm_content=hero&utm_term=hotel_vizag&gclid=g-1&gbraid=gb-2&wbraid=wb-3&fbclid=fb-4",
      { landingPath: "/rooms", referrerHost: "www.google.com", now },
    )

    assert.ok(parsed)
    assert.equal(parsed.utm_source, "google")
    assert.equal(parsed.utm_medium, "cpc")
    assert.equal(parsed.utm_campaign, "vizag_brand")
    assert.equal(parsed.utm_content, "hero")
    assert.equal(parsed.utm_term, "hotel_vizag")
    assert.equal(parsed.gclid, "g-1")
    assert.equal(parsed.gbraid, "gb-2")
    assert.equal(parsed.wbraid, "wb-3")
    assert.equal(parsed.fbclid, "fb-4")
    assert.equal(parsed.landing_path, "/rooms")
    assert.equal(parsed.referrer_host, "www.google.com")
    assert.equal(parsed.first_touch_at, now.toISOString())
    assert.equal(parsed.last_non_direct_click_at, now.toISOString())
    assert.equal(parsed.captured_at, now.toISOString())
    assert.equal("consent_analytics" in parsed, false)
  })

  it("enforces 30-day expiry", () => {
    const captured = new Date("2026-11-01T00:00:00.000Z")
    const withinWindow = new Date("2026-11-25T00:00:00.000Z")
    const expired = new Date("2026-12-10T00:00:00.000Z")
    const attr = { utm_source: "google", gclid: "g-1", captured_at: captured.toISOString() }

    assert.equal(isWebsiteAttributionExpired(attr, ATTRIBUTION_WINDOW_DAYS, withinWindow), false)
    assert.equal(isWebsiteAttributionExpired(attr, ATTRIBUTION_WINDOW_DAYS, expired), true)
  })

  it("implements Last Non-Direct Click without overwriting on direct navigation and preserves first landing metadata", () => {
    const t1 = new Date("2026-12-20T10:00:00.000Z")
    const t2 = new Date("2026-12-21T10:00:00.000Z")
    const t3 = new Date("2026-12-22T10:00:00.000Z")

    const initial = parseWebsiteAttributionFromSearch("?utm_source=google&gclid=g-first", {
      landingPath: "/",
      referrerHost: "www.google.com",
      now: t1,
    })

    // Direct navigation to /rooms must not overwrite campaign attribution
    const direct = parseWebsiteAttributionFromSearch("", {
      landingPath: "/rooms",
      referrerHost: null,
      now: t2,
    })
    const afterDirect = mergeWebsiteAttribution(initial, direct, 30, t2)
    assert.equal(afterDirect?.utm_source, "google")
    assert.equal(afterDirect?.gclid, "g-first")
    assert.equal(afterDirect?.landing_path, "/")
    assert.equal(afterDirect?.captured_at, t1.toISOString())

    // Subsequent paid click updates campaign fields and last_non_direct_click_at while preserving first landing_path/referrer_host/first_touch_at
    const secondPaid = parseWebsiteAttributionFromSearch("?utm_source=meta&fbclid=fb-second", {
      landingPath: "/amenities",
      referrerHost: "l.instagram.com",
      now: t3,
    })
    const afterSecondPaid = mergeWebsiteAttribution(afterDirect, secondPaid, 30, t3)
    assert.equal(afterSecondPaid?.utm_source, "meta")
    assert.equal(afterSecondPaid?.fbclid, "fb-second")
    assert.equal(afterSecondPaid?.gclid, null)
    assert.equal(afterSecondPaid?.landing_path, "/")
    assert.equal(afterSecondPaid?.referrer_host, "www.google.com")
    assert.equal(afterSecondPaid?.first_touch_at, t1.toISOString())
    assert.equal(afterSecondPaid?.last_non_direct_click_at, t3.toISOString())
    assert.equal(afterSecondPaid?.captured_at, t3.toISOString())
  })

  it("keeps attribution valid for 30 days after a day-25 paid campaign visit following a day-1 direct visit", () => {
    const day1 = new Date("2026-12-01T10:00:00.000Z")
    const day25 = new Date("2026-12-26T10:00:00.000Z")
    const day40 = new Date("2027-01-10T10:00:00.000Z") // 40 days after day1, 15 days after day25
    const day56 = new Date("2027-01-26T10:00:00.000Z") // 31 days after day25

    const directLanding = parseWebsiteAttributionFromSearch("", {
      landingPath: "/rooms",
      referrerHost: "www.bing.com",
      now: day1,
    })
    const paidVisit = parseWebsiteAttributionFromSearch("?utm_source=google&gclid=g-day25", {
      landingPath: "/contact",
      referrerHost: "www.google.com",
      now: day25,
    })

    const merged = mergeWebsiteAttribution(directLanding, paidVisit, 30, day25)
    assert.equal(merged?.first_touch_at, day1.toISOString())
    assert.equal(merged?.last_non_direct_click_at, day25.toISOString())
    assert.equal(merged?.landing_path, "/rooms")
    assert.equal(merged?.referrer_host, "www.bing.com")
    assert.equal(isWebsiteAttributionExpired(merged, 30, day40), false)
    assert.equal(isWebsiteAttributionExpired(merged, 30, day56), true)
  })

  it("forwards attribution only to booking-engine URLs while preserving existing query params and fragments", () => {
    const attr = {
      utm_source: "google",
      utm_medium: "cpc",
      gclid: "g-999",
    }

    assert.equal(isBookingEngineUrl("https://book.hotelexcella.in/whatsapp-booking"), true)
    assert.equal(isBookingEngineUrl("https://wa.me/919985908131?text=Hi"), false)
    assert.equal(isBookingEngineUrl("https://maps.google.com/?q=Hotel+Excella"), false)

    const tracked = buildTrackedBookingUrl(
      "https://book.hotelexcella.in/booknow?rooms=2&utm_source=override#checkout",
      attr,
    )
    const parsed = new URL(tracked)
    assert.equal(parsed.searchParams.get("rooms"), "2")
    assert.equal(parsed.searchParams.get("utm_source"), "override")
    assert.equal(parsed.searchParams.get("utm_medium"), "cpc")
    assert.equal(parsed.searchParams.get("gclid"), "g-999")
    assert.equal(parsed.hash, "#checkout")

    const waUrl = "https://wa.me/919985908131?text=Hello"
    assert.equal(buildTrackedBookingUrl(waUrl, attr), waUrl)
  })

  it("persists and expires localStorage attribution cleanly", () => {
    const store = new Map<string, string>()
    const originalWindow = (globalThis as any).window
    ;(globalThis as any).window = {
      localStorage: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => store.set(k, v),
        removeItem: (k: string) => store.delete(k),
      },
    }
    try {
      saveStoredWebsiteAttribution({
        utm_source: "google",
        gclid: "g-store",
        captured_at: "2026-12-20T00:00:00.000Z",
      })
      const active = getStoredWebsiteAttribution(30, new Date("2026-12-23T00:00:00.000Z"))
      assert.equal(active?.gclid, "g-store")

      const expired = getStoredWebsiteAttribution(30, new Date("2027-02-01T00:00:00.000Z"))
      assert.equal(expired, null)
      assert.equal(store.has(WEBSITE_ATTRIBUTION_STORAGE_KEY), false)
    } finally {
      ;(globalThis as any).window = originalWindow
    }
  })
})
