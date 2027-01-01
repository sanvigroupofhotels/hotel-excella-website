"use client"

import { useEffect, useState } from "react"
import { ChevronLeft, ChevronRight, ExternalLink, Star } from "lucide-react"
import { ReviewCard } from "./review-card"
import {
  GOOGLE_LISTING_RATING,
  GOOGLE_LISTING_REVIEW_COUNT,
  GOOGLE_LISTING_VERIFIED_DATE,
  type FeaturedReview,
} from "@/lib/reviews"
import { site } from "@/lib/seo/constants"

interface ReviewCarouselProps {
  reviews: FeaturedReview[]
  title?: string
  subtitle?: string
  showCTA?: boolean
  itemsPerPage?: number
}

export function ReviewCarousel({
  reviews,
  title = "What Our Guests Say",
  subtitle,
  showCTA = true,
  itemsPerPage = 3,
}: ReviewCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [visibleCount, setVisibleCount] = useState(itemsPerPage)

  // Handle responsive sizing
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 640) {
        setVisibleCount(1)
      } else if (window.innerWidth < 1024) {
        setVisibleCount(2)
      } else {
        setVisibleCount(itemsPerPage)
      }
    }

    handleResize()
    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [itemsPerPage])

  // Auto-rotate carousel
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % Math.max(1, reviews.length - visibleCount + 1))
    }, 6000)
    return () => clearInterval(timer)
  }, [reviews.length, visibleCount])

  const goToPrevious = () => {
    setCurrentIndex((prev) => (prev - 1 + Math.max(1, reviews.length - visibleCount + 1)) % Math.max(1, reviews.length - visibleCount + 1))
  }

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % Math.max(1, reviews.length - visibleCount + 1))
  }

  const visibleReviews = reviews.slice(currentIndex, currentIndex + visibleCount)

  return (
    <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 overflow-x-clip">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8 sm:mb-10 space-y-2.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/35 bg-primary/10 px-3.5 py-1 text-xs font-semibold text-primary">
            <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
            <span>
              {GOOGLE_LISTING_RATING} ★ on Google · {GOOGLE_LISTING_REVIEW_COUNT} Reviews · Verified {GOOGLE_LISTING_VERIFIED_DATE}
            </span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-foreground">
            {title}
          </h2>
          {subtitle && (
            <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto">
              {subtitle}
            </p>
          )}
        </div>

        {/* Carousel */}
        <div className="relative">
          {/* Reviews Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 items-stretch">
            {visibleReviews.map((review, idx) => (
              <div key={review.id}>
                <ReviewCard review={review} index={idx} />
              </div>
            ))}
          </div>

          {/* Navigation Arrows (kept inside viewport on all widths) */}
          {reviews.length > visibleCount && (
            <div className="mt-6 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={goToPrevious}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-foreground hover:bg-secondary transition-colors"
                aria-label="Previous reviews"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <div className="flex items-center gap-2">
                {Array.from({
                  length: Math.max(1, reviews.length - visibleCount + 1),
                }).map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    className={`h-2 rounded-full transition-all ${
                      idx === currentIndex
                        ? "bg-primary w-8"
                        : "bg-border w-2 hover:bg-muted-foreground"
                    }`}
                    aria-label={`Go to slide ${idx + 1}`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={goToNext}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-foreground hover:bg-secondary transition-colors"
                aria-label="Next reviews"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          )}
        </div>

        {/* CTA */}
        {showCTA && (
          <div className="mt-8 grid grid-cols-1 min-[380px]:grid-cols-2 sm:flex sm:flex-wrap sm:items-center sm:justify-center gap-3">
            <a
              href={site.googleReviewsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 px-6 py-2.5 bg-primary text-primary-foreground rounded-lg font-semibold shadow-sm hover:bg-primary/90 transition-colors sm:w-auto"
            >
              Read Reviews on Google
              <ExternalLink className="h-4 w-4 shrink-0" />
            </a>
            <a
              href="https://guest.hotelexcella.in/review?property=hotel-excella"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 px-5 py-2.5 border border-border bg-card text-foreground rounded-lg text-sm font-medium hover:border-primary/50 transition-colors sm:w-auto"
            >
              Leave a Review
              <ChevronRight className="h-4 w-4 shrink-0" />
            </a>
          </div>
        )}
      </div>
    </section>
  )
}
