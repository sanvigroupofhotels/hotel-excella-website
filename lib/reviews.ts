export interface FeaturedReview {
  id: string
  guestName: string
  rating: number
  reviewText: string
  observedRelativeAge: string
  dateLabel: string
  source: "google"
  category: "family" | "couple" | "business" | "cleanliness" | "location"
  isFeatured: boolean
  displayOrder: number
}

export const GOOGLE_LISTING_RATING = "4.5"
export const GOOGLE_LISTING_REVIEW_COUNT = "1,757"
export const GOOGLE_LISTING_VERIFIED_DATE = "Dec 2026"
export const GOOGLE_LISTING_SOURCE_URL = "https://maps.app.goo.gl/hmDNQ47P6V2GVUhC7"

/**
 * Snapshot of Hotel Excella's Google Maps listing (not a live API feed).
 * Verified on 2026-12-29 at https://maps.app.goo.gl/hmDNQ47P6V2GVUhC7.
 *
 * Refresh process (quarterly or after major review milestones):
 * 1. Open GOOGLE_LISTING_SOURCE_URL in a browser and read the current overall rating and review count.
 * 2. Update GOOGLE_LISTING_RATING, GOOGLE_LISTING_REVIEW_COUNT, and GOOGLE_LISTING_VERIFIED_DATE.
 * 3. Replace/add featuredReviews using verbatim guest quotes, month-level dateLabel, and observedRelativeAge.
 */
export const featuredReviews: FeaturedReview[] = [
  {
    id: "g-1",
    guestName: "Dr Manoj K Deva",
    rating: 5,
    reviewText:
      "Location is very near to beach, comfortable stay.peaceful area . Thanks to Mr Shoban  garu , the owner who is very approachable to all my calls . Thanks to Mr Mahesh the supervisor was always available to sort out the things and very helpful . The staff is courteous and helpful",
    observedRelativeAge: "2 weeks ago",
    dateLabel: "Dec 2026",
    source: "google",
    category: "location",
    isFeatured: true,
    displayOrder: 1,
  },
  {
    id: "g-2",
    guestName: "Saurabh Warad",
    rating: 5,
    reviewText:
      "Place is really clean and rooms are good. Hygiene is maintained. Staff is helpful especially shobhan",
    observedRelativeAge: "2 weeks ago",
    dateLabel: "Dec 2026",
    source: "google",
    category: "cleanliness",
    isFeatured: true,
    displayOrder: 2,
  },
  {
    id: "g-3",
    guestName: "Gopalan Iyer",
    rating: 5,
    reviewText:
      "Good service and good and helpful staff like Mr. Mahesh. A very clear and good place to stay in Vizag.",
    observedRelativeAge: "2 weeks ago",
    dateLabel: "Dec 2026",
    source: "google",
    category: "business",
    isFeatured: true,
    displayOrder: 3,
  },
  {
    id: "g-4",
    guestName: "VelmaajaY ajay",
    rating: 5,
    reviewText:
      "I recently stayed at this hotel and had a wonderful experience! The rooms were clean, comfortable, and well-maintained. The staff was very polite, helpful, and ensured a smooth check-in and check-out process. Great service and excellent hospitality overall. Highly recommended for anyone looking for a pleasant stay!",
    observedRelativeAge: "5 months ago",
    dateLabel: "Jul 2026",
    source: "google",
    category: "family",
    isFeatured: true,
    displayOrder: 4,
  },
  {
    id: "g-5",
    guestName: "Anirudh Ani",
    rating: 5,
    reviewText:
      "I had an amazing and incredibly comfortable stay at Hotel Excella. If you love the ocean, you can't beat the location, it is literally just a 100-meter walk to the beach! For a 3-star hotel, they absolutely punch above their weight. The staff members are incredibly friendly, welcoming, and always ready to help.",
    observedRelativeAge: "6 months ago",
    dateLabel: "Jun 2026",
    source: "google",
    category: "location",
    isFeatured: true,
    displayOrder: 5,
  },
]

export function getRandomReviews(count: number): FeaturedReview[] {
  return featuredReviews.slice(0, count)
}

export function getReviewsByCategory(category: FeaturedReview["category"]): FeaturedReview[] {
  return featuredReviews.filter((review) => review.category === category)
}
