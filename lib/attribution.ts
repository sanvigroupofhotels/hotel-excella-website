/**
 * Non-PII Website Attribution Capture & Booking-Engine Forwarding.
 *
 * Storage behaviour & expiry:
 * - Stored in `localStorage` under `heos_web_attr_v1` for 30 days.
 * - Stores ONLY campaign identifiers (`utm_*`, `gclid`, `gbraid`, `wbraid`, `fbclid`)
 *   and non-PII navigation metadata (`landing_path`, `referrer_host`, `captured_at`).
 * - Never stores guest PII (name, phone, email) and never grants `consent_analytics`.
 * - Precedence: 30-day Last Non-Direct Click; direct navigation never overwrites
 *   unexpired campaign attribution, and first `landing_path`, `referrer_host`, and
 *   `captured_at` are preserved across the window.
 */

export const WEBSITE_ATTRIBUTION_STORAGE_KEY = "heos_web_attr_v1"
export const ATTRIBUTION_WINDOW_DAYS = 30

const BOOKING_ENGINE_HOSTS = new Set(["book.hotelexcella.in", "book.hotelexcella.com"])

export const ATTRIBUTION_QUERY_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  "gclid",
  "gbraid",
  "wbraid",
  "fbclid",
] as const

export interface WebsiteAttribution {
  utm_source?: string | null
  utm_medium?: string | null
  utm_campaign?: string | null
  utm_content?: string | null
  utm_term?: string | null
  gclid?: string | null
  gbraid?: string | null
  wbraid?: string | null
  fbclid?: string | null
  landing_path?: string | null
  referrer_host?: string | null
  first_touch_at?: string | null
  last_non_direct_click_at?: string | null
  captured_at?: string | null
}

function cleanStr(v: unknown, max = 160): string | null {
  if (typeof v !== "string") return null
  const trimmed = v.trim()
  return trimmed ? trimmed.slice(0, max) : null
}

export function sanitizeWebsiteAttribution(
  raw: Partial<WebsiteAttribution> | null | undefined,
): WebsiteAttribution | null {
  if (!raw || typeof raw !== "object") return null
  return {
    utm_source: cleanStr(raw.utm_source, 120),
    utm_medium: cleanStr(raw.utm_medium, 120),
    utm_campaign: cleanStr(raw.utm_campaign, 160),
    utm_content: cleanStr(raw.utm_content, 160),
    utm_term: cleanStr(raw.utm_term, 160),
    gclid: cleanStr(raw.gclid, 200),
    gbraid: cleanStr(raw.gbraid, 200),
    wbraid: cleanStr(raw.wbraid, 200),
    fbclid: cleanStr(raw.fbclid, 200),
    landing_path: cleanStr(raw.landing_path, 200),
    referrer_host: cleanStr(raw.referrer_host, 120),
    first_touch_at: cleanStr(raw.first_touch_at, 40),
    last_non_direct_click_at: cleanStr(raw.last_non_direct_click_at, 40),
    captured_at: cleanStr(raw.captured_at, 40),
  }
}

export function hasCampaignAttributionSignal(
  attr: WebsiteAttribution | null | undefined,
): boolean {
  if (!attr) return false
  return ATTRIBUTION_QUERY_KEYS.some((key) => Boolean(attr[key]))
}

export function isWebsiteAttributionExpired(
  attr: WebsiteAttribution | null | undefined,
  windowDays = ATTRIBUTION_WINDOW_DAYS,
  now: Date = new Date(),
): boolean {
  const refTimestamp = attr?.last_non_direct_click_at ?? attr?.captured_at ?? attr?.first_touch_at
  if (!refTimestamp) return false
  const capturedMs = new Date(refTimestamp).getTime()
  if (Number.isNaN(capturedMs)) return true
  const maxAgeMs = Math.max(1, windowDays) * 86_400_000
  return now.getTime() - capturedMs > maxAgeMs
}

export function parseWebsiteAttributionFromSearch(
  search: string,
  opts?: {
    landingPath?: string | null
    referrerHost?: string | null
    now?: Date
  },
): WebsiteAttribution | null {
  const qs = new URLSearchParams(search.startsWith("?") ? search : `?${search}`)
  const nowIso = (opts?.now ?? new Date()).toISOString()
  const candidate = sanitizeWebsiteAttribution({
    utm_source: qs.get("utm_source"),
    utm_medium: qs.get("utm_medium"),
    utm_campaign: qs.get("utm_campaign"),
    utm_content: qs.get("utm_content"),
    utm_term: qs.get("utm_term"),
    gclid: qs.get("gclid"),
    gbraid: qs.get("gbraid"),
    wbraid: qs.get("wbraid"),
    fbclid: qs.get("fbclid"),
    landing_path: opts?.landingPath ?? null,
    referrer_host: opts?.referrerHost ?? null,
    first_touch_at: nowIso,
    last_non_direct_click_at: null,
    captured_at: nowIso,
  })
  if (!candidate) return null
  if (hasCampaignAttributionSignal(candidate)) {
    candidate.last_non_direct_click_at = nowIso
    return candidate
  }
  if (!candidate.landing_path && !candidate.referrer_host) {
    return null
  }
  return candidate
}

/**
 * 30-day Last Non-Direct Click merge:
 * - Expired existing attribution is discarded (checked against `last_non_direct_click_at`).
 * - Incoming campaign/click signals overwrite campaign/click fields, refresh
 *   `last_non_direct_click_at` (and `captured_at`), and preserve the first
 *   `landing_path`, `referrer_host`, and `first_touch_at`.
 * - Direct navigation (no campaign/click signal) never overwrites existing attribution.
 */
export function mergeWebsiteAttribution(
  existing: WebsiteAttribution | null | undefined,
  incoming: WebsiteAttribution | null | undefined,
  windowDays = ATTRIBUTION_WINDOW_DAYS,
  now: Date = new Date(),
): WebsiteAttribution | null {
  const cleanExisting =
    existing && !isWebsiteAttributionExpired(existing, windowDays, now)
      ? sanitizeWebsiteAttribution(existing)
      : null
  const cleanIncoming = sanitizeWebsiteAttribution(incoming)

  if (cleanIncoming && hasCampaignAttributionSignal(cleanIncoming)) {
    const clickTs =
      cleanIncoming.last_non_direct_click_at ?? cleanIncoming.captured_at ?? now.toISOString()
    return {
      ...cleanIncoming,
      landing_path: cleanExisting?.landing_path ?? cleanIncoming.landing_path ?? null,
      referrer_host: cleanExisting?.referrer_host ?? cleanIncoming.referrer_host ?? null,
      first_touch_at:
        cleanExisting?.first_touch_at ??
        cleanExisting?.captured_at ??
        cleanIncoming.first_touch_at ??
        now.toISOString(),
      last_non_direct_click_at: clickTs,
      captured_at: clickTs,
    }
  }

  if (cleanExisting) {
    return cleanExisting
  }

  return cleanIncoming
}

export function isBookingEngineUrl(rawUrl: string | null | undefined): boolean {
  if (!rawUrl || typeof rawUrl !== "string") return false
  try {
    const parsed = new URL(rawUrl, "https://hotelexcella.in")
    return BOOKING_ENGINE_HOSTS.has(parsed.hostname.toLowerCase())
  } catch {
    return false
  }
}

/**
 * Appends non-empty UTMs and click IDs to booking-engine URLs while preserving
 * existing query parameters and URL fragments (`#hash`). Unrelated links are returned unchanged.
 */
export function buildTrackedBookingUrl(
  rawUrl: string,
  attr: WebsiteAttribution | null | undefined,
): string {
  if (!isBookingEngineUrl(rawUrl) || !attr) return rawUrl
  try {
    const url = new URL(rawUrl)
    for (const key of ATTRIBUTION_QUERY_KEYS) {
      const val = cleanStr(attr[key], 200)
      if (val && !url.searchParams.has(key)) {
        url.searchParams.set(key, val)
      }
    }
    return url.toString()
  } catch {
    return rawUrl
  }
}

export function getStoredWebsiteAttribution(
  windowDays = ATTRIBUTION_WINDOW_DAYS,
  now: Date = new Date(),
): WebsiteAttribution | null {
  if (typeof window === "undefined") return null
  try {
    const raw = window.localStorage?.getItem(WEBSITE_ATTRIBUTION_STORAGE_KEY)
    if (!raw) return null
    const parsed = sanitizeWebsiteAttribution(JSON.parse(raw))
    if (!parsed || isWebsiteAttributionExpired(parsed, windowDays, now)) {
      window.localStorage?.removeItem(WEBSITE_ATTRIBUTION_STORAGE_KEY)
      return null
    }
    return parsed
  } catch {
    return null
  }
}

export function saveStoredWebsiteAttribution(attr: WebsiteAttribution | null): void {
  if (typeof window === "undefined") return
  try {
    if (!attr) {
      window.localStorage?.removeItem(WEBSITE_ATTRIBUTION_STORAGE_KEY)
      return
    }
    window.localStorage?.setItem(WEBSITE_ATTRIBUTION_STORAGE_KEY, JSON.stringify(attr))
  } catch {
    // Ignore storage quota/privacy mode errors
  }
}
