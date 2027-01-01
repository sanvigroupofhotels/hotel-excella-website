"use client"

import Link from "next/link"
import { useMemo, useRef, useState } from "react"
import { Calendar, Users, ArrowRight, ChevronDown, Minus, Plus } from "lucide-react"

function formatLocalYmd(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, "0")
  const d = String(date.getDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}

function formatDisplayDate(ymd: string, includeWeekday: boolean): string {
  const parsed = new Date(`${ymd}T00:00:00`)
  if (Number.isNaN(parsed.getTime())) return ymd
  const parts = new Intl.DateTimeFormat("en-GB", {
    weekday: includeWeekday ? "short" : undefined,
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).formatToParts(parsed)
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? ""
  const dateStr = `${get("day")} ${get("month")} ${get("year")}`.trim()
  return includeWeekday && get("weekday") ? `${get("weekday")}, ${dateStr}` : dateStr
}

function diffNights(checkIn: string, checkOut: string): number {
  const a = new Date(`${checkIn}T00:00:00`).getTime()
  const b = new Date(`${checkOut}T00:00:00`).getTime()
  if (!Number.isFinite(a) || !Number.isFinite(b) || b <= a) return 1
  return Math.max(1, Math.round((b - a) / 86_400_000))
}

export function HeroBookingBar({ showHeroActions: _showHeroActions = false }: { showHeroActions?: boolean }) {
  const today = formatLocalYmd(new Date())
  const tomorrow = formatLocalYmd(new Date(Date.now() + 86_400_000))

  const [checkIn, setCheckIn] = useState(today)
  const [checkOut, setCheckOut] = useState(tomorrow)
  const [adults, setAdults] = useState(2)
  const [children, setChildren] = useState(0)

  const checkInRef = useRef<HTMLInputElement | null>(null)
  const checkOutRef = useRef<HTMLInputElement | null>(null)

  const nights = useMemo(() => diffNights(checkIn, checkOut), [checkIn, checkOut])

  const bookingHref = useMemo(() => {
    const validIn = checkIn && checkIn >= today ? checkIn : today
    let validOut = checkOut && checkOut > validIn ? checkOut : tomorrow
    if (validOut <= validIn) {
      const nextDay = new Date(`${validIn}T00:00:00`)
      nextDay.setDate(nextDay.getDate() + 1)
      validOut = formatLocalYmd(nextDay)
    }
    const params = new URLSearchParams({
      check_in: validIn,
      check_out: validOut,
      adults: String(adults),
      children: String(children),
      guests: String(adults + children),
    })
    return `https://book.hotelexcella.in/booknow?${params.toString()}`
  }, [checkIn, checkOut, adults, children, today, tomorrow])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    window.open(bookingHref, "_blank", "noopener,noreferrer")
  }

  const openPicker = (input: HTMLInputElement | null) => {
    if (!input) return
    try {
      if (typeof input.showPicker === "function") {
        input.showPicker()
        return
      }
    } catch {
      // Fallback to focus/click below
    }
    input.focus()
    input.click()
  }

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="w-full rounded-2xl border border-white/15 bg-black/75 p-4 sm:p-5 backdrop-blur-md shadow-2xl">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-left">
          {/* Check-In */}
          <div className="min-w-0 space-y-1.5">
            <label
              htmlFor="hero-checkin"
              className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#f2d28f]"
            >
              <Calendar className="h-3.5 w-3.5 shrink-0 hidden sm:inline" />
              <span>Check-In</span>
            </label>
            <div className="relative">
              <button
                type="button"
                onClick={() => openPicker(checkInRef.current)}
                className="flex h-11 w-full items-center justify-between gap-2 rounded-lg border border-white/15 bg-white/10 px-3 text-xs sm:text-sm font-medium text-white transition hover:border-[#f2d28f]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f2d28f]"
                aria-label={`Check-in date: ${formatDisplayDate(checkIn, true)}`}
              >
                <span className="truncate sm:hidden">{formatDisplayDate(checkIn, false)}</span>
                <span className="hidden truncate sm:inline">{formatDisplayDate(checkIn, true)}</span>
                <ChevronDown className="h-3.5 w-3.5 shrink-0 text-white/70" />
              </button>
              <input
                ref={checkInRef}
                id="hero-checkin"
                type="date"
                min={today}
                value={checkIn}
                onChange={(e) => {
                  const nextIn = e.target.value
                  setCheckIn(nextIn)
                  if (nextIn && checkOut <= nextIn) {
                    const nextDay = new Date(`${nextIn}T00:00:00`)
                    nextDay.setDate(nextDay.getDate() + 1)
                    setCheckOut(formatLocalYmd(nextDay))
                  }
                }}
                tabIndex={-1}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full opacity-0"
              />
            </div>
          </div>

          {/* Check-Out */}
          <div className="min-w-0 space-y-1.5">
            <div className="flex items-center justify-between gap-1.5">
              <label
                htmlFor="hero-checkout"
                className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#f2d28f]"
              >
                <Calendar className="h-3.5 w-3.5 shrink-0 hidden sm:inline" />
                <span>Check-Out</span>
              </label>
              <span className="rounded bg-[#f2d28f]/15 px-1.5 py-0.5 text-[10px] font-semibold text-[#f2d28f] shrink-0">
                <span className="sm:hidden">{nights}N</span>
                <span className="hidden sm:inline">
                  {nights} {nights === 1 ? "night" : "nights"}
                </span>
              </span>
            </div>
            <div className="relative">
              <button
                type="button"
                onClick={() => openPicker(checkOutRef.current)}
                className="flex h-11 w-full items-center justify-between gap-2 rounded-lg border border-white/15 bg-white/10 px-3 text-xs sm:text-sm font-medium text-white transition hover:border-[#f2d28f]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f2d28f]"
                aria-label={`Check-out date: ${formatDisplayDate(checkOut, true)}`}
              >
                <span className="truncate sm:hidden">{formatDisplayDate(checkOut, false)}</span>
                <span className="hidden truncate sm:inline">{formatDisplayDate(checkOut, true)}</span>
                <ChevronDown className="h-3.5 w-3.5 shrink-0 text-white/70" />
              </button>
              <input
                ref={checkOutRef}
                id="hero-checkout"
                type="date"
                min={checkIn || today}
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
                tabIndex={-1}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full opacity-0"
              />
            </div>
          </div>

          {/* Adults (1-3) */}
          <div className="min-w-0 space-y-1.5">
            <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#f2d28f]">
              <Users className="h-3.5 w-3.5 shrink-0 hidden sm:inline" />
              <span>Adults (1–3)</span>
            </span>
            <div className="flex h-11 w-full items-center justify-between rounded-lg border border-white/15 bg-white/10 px-1.5">
              <button
                type="button"
                onClick={() => setAdults((a) => Math.max(1, a - 1))}
                disabled={adults <= 1}
                aria-label="Decrease adults"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-white/85 transition hover:bg-white/10 disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f2d28f]"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="text-sm font-semibold text-white tabular-nums" aria-live="polite">
                {adults}
              </span>
              <button
                type="button"
                onClick={() => setAdults((a) => Math.min(3, a + 1))}
                disabled={adults >= 3}
                aria-label="Increase adults"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-white/85 transition hover:bg-white/10 disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f2d28f]"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Children (0-2) */}
          <div className="min-w-0 space-y-1.5">
            <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#f2d28f]">
              <span>Children (0–2)</span>
            </span>
            <div className="flex h-11 w-full items-center justify-between rounded-lg border border-white/15 bg-white/10 px-1.5">
              <button
                type="button"
                onClick={() => setChildren((c) => Math.max(0, c - 1))}
                disabled={children <= 0}
                aria-label="Decrease children"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-white/85 transition hover:bg-white/10 disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f2d28f]"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="text-sm font-semibold text-white tabular-nums" aria-live="polite">
                {children}
              </span>
              <button
                type="button"
                onClick={() => setChildren((c) => Math.min(2, c + 1))}
                disabled={children >= 2}
                aria-label="Increase children"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-white/85 transition hover:bg-white/10 disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f2d28f]"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Bottom row: policy/group enquiry + Check Availability */}
        <div className="mt-4 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 pt-1">
          <p className="text-center sm:text-left text-xs text-white/75">
            <span className="sm:hidden">Max 3 Adults + 2 Children · </span>
            <span className="hidden sm:inline">Max 3 Adults + 2 Children per room · </span>
            <Link
              href="/prebook"
              className="font-medium text-white underline underline-offset-4 hover:text-[#f2d28f] transition-colors"
            >
              <span className="sm:hidden">Group enquiry?</span>
              <span className="hidden sm:inline">Need multiple rooms or group enquiry?</span>
            </Link>
          </p>

          <button
            type="submit"
            className="inline-flex min-h-[46px] w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground shadow-md transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f2d28f]"
          >
            <span>Check Availability</span>
            <ArrowRight className="h-4 w-4 shrink-0" />
          </button>
        </div>
      </div>
    </form>
  )
}
