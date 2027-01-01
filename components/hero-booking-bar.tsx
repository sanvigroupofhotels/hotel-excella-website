"use client"

import { useState } from "react"
import { Calendar, Users, ArrowRight } from "lucide-react"

function formatLocalYmd(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, "0")
  const d = String(date.getDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}

export function HeroBookingBar() {
  const today = formatLocalYmd(new Date())
  const tomorrow = formatLocalYmd(new Date(Date.now() + 86_400_000))

  const [checkIn, setCheckIn] = useState(today)
  const [checkOut, setCheckOut] = useState(tomorrow)
  const [guests, setGuests] = useState("2")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const validIn = checkIn && checkIn >= today ? checkIn : today
    let validOut = checkOut && checkOut > validIn ? checkOut : tomorrow
    if (validOut <= validIn) {
      const nextDay = new Date(`${validIn}T00:00:00`)
      nextDay.setDate(nextDay.getDate() + 1)
      validOut = formatLocalYmd(nextDay)
    }
    const parsedGuests = Math.min(6, Math.max(1, Number(guests) || 2))
    const params = new URLSearchParams({
      check_in: validIn,
      check_out: validOut,
      adults: String(parsedGuests),
      guests: String(parsedGuests),
    })
    window.open(
      `https://book.hotelexcella.in/booknow?${params.toString()}`,
      "_blank",
      "noopener,noreferrer",
    )
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full rounded-2xl border border-white/15 bg-black/65 p-3.5 sm:p-4 backdrop-blur-md shadow-xl"
    >
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end text-center sm:text-left">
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
            className="w-full min-w-0 h-11 appearance-none rounded-lg border border-white/20 bg-white/10 px-3 text-center sm:text-left text-base sm:text-sm text-white focus:border-[#f2d28f] focus:outline-none"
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
            className="w-full min-w-0 h-11 appearance-none rounded-lg border border-white/20 bg-white/10 px-3 text-center sm:text-left text-base sm:text-sm text-white focus:border-[#f2d28f] focus:outline-none"
          />
        </div>

        <div className="min-w-0 space-y-1.5">
          <label
            htmlFor="hero-guests"
            className="flex items-center justify-center sm:justify-start gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#f2d28f]"
          >
            <Users className="h-3.5 w-3.5 shrink-0" /> Guests
          </label>
          <select
            id="hero-guests"
            value={guests}
            onChange={(e) => setGuests(e.target.value)}
            className="w-full min-w-0 h-11 rounded-lg border border-white/20 bg-white/10 px-3 text-center sm:text-left text-base sm:text-sm text-white focus:border-[#f2d28f] focus:outline-none"
          >
            <option value="1" className="text-black">1 Guest</option>
            <option value="2" className="text-black">2 Guests</option>
            <option value="3" className="text-black">3 Guests</option>
            <option value="4" className="text-black">4 Guests</option>
          </select>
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
  )
}
