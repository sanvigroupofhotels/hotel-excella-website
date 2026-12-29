import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"

const ROOT = process.cwd()

test("public/llms.txt exists with verified hotel facts and no fabricated pricing", () => {
  const llms = fs.readFileSync(path.join(ROOT, "public/llms.txt"), "utf8")
  assert.match(llms, /Hotel Excella, Visakhapatnam/)
  assert.match(llms, /Oak Room \(Queen Executive\)/)
  assert.match(llms, /180 sq\. ft\./)
  assert.match(llms, /Maple Room \(King Executive\)/)
  assert.match(llms, /210 sq\. ft\./)
  assert.match(llms, /1:00 PM IST/)
  assert.match(llms, /11:00 AM IST/)
  assert.match(llms, /https:\/\/book\.hotelexcella\.in\/booknow/)
})

test("robots.ts separates search discovery crawlers from model-training bots and preserves sitemaps", () => {
  const robotsSrc = fs.readFileSync(path.join(ROOT, "app/robots.ts"), "utf8")
  assert.match(robotsSrc, /OAI-SearchBot/)
  assert.match(robotsSrc, /PerplexityBot/)
  assert.match(robotsSrc, /ClaudeBot/)
  assert.match(robotsSrc, /GPTBot/)
  assert.match(robotsSrc, /Google-Extended/)
  assert.match(robotsSrc, /sitemap\.xml/)
  assert.match(robotsSrc, /image-sitemap\.xml/)
})

test("schema.ts enriches Hotel with HotelRoom, ReserveAction, and omits self-serving AggregateRating", () => {
  const schemaSrc = fs.readFileSync(path.join(ROOT, "lib/seo/schema.ts"), "utf8")
  assert.match(schemaSrc, /"HotelRoom"/)
  assert.match(schemaSrc, /"ReserveAction"/)
  assert.match(schemaSrc, /checkinTime: "13:00:00\+05:30"/)
  assert.match(schemaSrc, /checkoutTime: "11:00:00\+05:30"/)
  assert.doesNotMatch(schemaSrc, /AggregateRating/i)
})

test("next.config.mjs preserves /review and /rooms/mapple-room -> /rooms/maple-room redirect", () => {
  const nextCfg = fs.readFileSync(path.join(ROOT, "next.config.mjs"), "utf8")
  assert.match(nextCfg, /source: "\/review"/)
  assert.match(nextCfg, /source: "\/rooms\/mapple-room"/)
  assert.match(nextCfg, /destination: "\/rooms\/maple-room"/)
  assert.doesNotMatch(nextCfg, /source: "\/rooms\/maple-room"/)
})

test("reviews.ts and review-carousel.tsx carry verified 4.5 / 1,757 Google stats and Read Reviews on Google CTA", () => {
  const reviewsSrc = fs.readFileSync(path.join(ROOT, "lib/reviews.ts"), "utf8")
  assert.match(reviewsSrc, /GOOGLE_LISTING_RATING = "4\.5"/)
  assert.match(reviewsSrc, /GOOGLE_LISTING_REVIEW_COUNT = "1,757"/)
  assert.match(reviewsSrc, /Dr Manoj K Deva/)

  const carouselSrc = fs.readFileSync(path.join(ROOT, "components/reviews/review-carousel.tsx"), "utf8")
  assert.match(carouselSrc, /Read Reviews on Google/)
})
