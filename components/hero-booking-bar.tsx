"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { Calendar, Users, ArrowRight, ClipboardCheck } from "lucide-react"

function formatLocalYmd(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, "0")
  const d = String(date.getDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}

export function HeroBookingBar({ showHeroActions = false }: { showHeroActions?: boolean }) {
  const today = formatLocalYmd(new Date())
  const tomorrow = formatLocalYmd(new Date(Date.now() + 86_400_000))

  const [checkIn, setCheckIn] = useState(today)
  const [checkOut, setCheckOut] = useState(tomorrow)
  const [adults, setAdults] = useState("2")
  const [children, setChildren] = useState("0")

  const bookingHref = useMemo(() => {
    const validIn = checkIn && checkIn >= today ? checkIn : today
    let validOut = checkOut && checkOut > validIn ? checkOut : tomorrow
    if (validOut <= validIn) {
      const nextDay = new Date(`${validIn}T00:00:00`)
      nextDay.setDate(nextDay.getDate() + 1)
      validOut = formatLocalYmd(nextDay)
    }
    const parsedAdults = Math.min(60, Math.max(1, Number.parseInt(adults, 10) || 2))
    const parsedChildren = Math.min(40, Math.max(0, Number.parseInt(children, 10) || 0))
    const params = new URLSearchParams({
      check_in: validIn,
      check_out: validOut,
      adults: String(parsedAdults),
      children: String(parsedChildren),
      guests: String(parsedAdults + parsedChildren),
    })
    return `https://book.hotelexcella.in/booknow?${params.toString()}`
  }, [checkIn, checkOut, adults, children, today, tomorrow])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    window.open(bookingHref, "_blank", "noopener,noreferrer")
  }

  return (
    <div className="w-full">
      <form
        onSubmit={handleSubmit}
        className="w-full rounded-2xl border border-white/15 bg-black/65 p-3.5 sm:p-4 backdrop-blur-md shadow-xl"
      >
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 items-end text-center sm:text-left">
          <div className="min-w-0 space-y-1.5">
            <label
              htmlFor="hero-checkin"
              className="flex items-center justify-center sm:justify-start gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#f2d28f]"
            >
              <Calendar className="h-3.5 w-3.5 shrink-0" /> Check-In
            </label>
            <input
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
              className="hero-date-input w-full min-w-0 h-11 appearance-none rounded-lg border border-white/20 bg-white/10 px-3 text-center sm:text-left text-base sm:text-sm text-white focus:border-[#f2d28f] focus:outline-none"
            />
          </div>

          <div className="min-w-0 space-y-1.5">
            <label
              htmlFor="hero-checkout"
              className="flex items-center justify-center sm:justify-start gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#f2d28f]"
            >
              <Calendar className="h-3.5 w-3.5 shrink-0" /> Check-Out
            </label>
            <input
              id="hero-checkout"
              type="date"
              min={checkIn || today}
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
              className="hero-date-input w-full min-w-0 h-11 appearance-none rounded-lg border border-white/20 bg-white/10 px-3 text-center sm:text-left text-base sm:text-sm text-white focus:border-[#f2d28f] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:col-span-2">
            <div className="min-w-0 space-y-1.5">
              <label
                htmlFor="hero-adults"
                className="flex items-center justify-center sm:justify-start gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#f2d28f]"
              >
                <Users className="h-3.5 w-3.5 shrink-0" /> Adults
              </label>
              <input
                id="hero-adults"
                type="number"
                inputMode="numeric"
                min={1}
                max={60}
                value={adults}
                onChange={(e) => setAdults(e.target.value)}
                onBlur={() => {
                  const n = Math.min(60, Math.max(1, Number.parseInt(adults, 10) || 2))
                  setAdults(String(n))
                }}
                className="w-full min-w-0 h-11 rounded-lg border border-white/20 bg-white/10 px-3 text-center sm:text-left text-base sm:text-sm text-white focus:border-[#f2d28f] focus:outline-none"
              />
            </div>

            <div className="min-w-0 space-y-1.5">
              <label
                htmlFor="hero-children"
                className="flex items-center justify-center sm:justify-start gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#f2d28f]"
              >
                Children
              </label>
              <input
                id="hero-children"
                type="number"
                inputMode="numeric"
                min={0}
                max={40}
                value={children}
                onChange={(e) => setChildren(e.target.value)}
                onBlur={() => {
                  const n = Math.min(40, Math.max(0, Number.parseInt(children, 10) || 0))
                  setChildren(String(n))
                }}
                className="w-full min-w-0 h-11 rounded-lg border border-white/20 bg-white/10 px-3 text-center sm:text-left text-base sm:text-sm text-white focus:border-[#f2d28f] focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full h-11 inline-flex items-center justify-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-md hover:bg-primary/90 transition-colors"
          >
            <span>Check Rates</span>
            <ArrowRight className="h-4 w-4 shrink-0" />
          </button>
        </div>
      </form>

      {showHeroActions && (
        <div className="mt-3.5 grid grid-cols-1 min-[340px]:grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:items-center sm:justify-center">
          <a
            href={bookingHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm sm:text-base font-semibold text-primary-foreground shadow-lg shadow-black/25 transition-all duration-300 hover:bg-primary/90 sm:w-auto sm:min-w-[164px]"
          >
            <Calendar className="h-4 w-4 shrink-0" />
            <span>Book Now</span>
          </a>
          <Link
            href="/prebook"
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg border border-primary/80 bg-secondary/90 px-6 py-3 text-sm sm:text-base font-semibold text-secondary-foreground shadow-lg shadow-black/20 transition-all duration-300 hover:bg-primary/15 sm:w-auto sm:min-w-[164px]"
          >
            <ClipboardCheck className="h-4 w-4 shrink-0" />
            <span>Enquiry</span>
          </Link>
        </div>
      )}
    </div>
  )
}
