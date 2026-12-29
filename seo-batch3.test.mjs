import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import test from "node:test"
import nextConfig from "./next.config.mjs"

const ROOT = process.cwd()
const NEXT_APP_DIR = path.join(ROOT, ".next/server/app")

function extractJsonLdBlocks(html) {
  const matches = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
  return matches.map((m) => JSON.parse(m[1]))
}

test("public/llms.txt exists with verified hotel facts and no fabricated pricing", () => {
  const llms = fs.readFileSync(path.join(ROOT, "public/llms.txt"), "utf8")
  assert.match(llms, /Hotel Excella, Visakhapatnam/)
  assert.match(llms, /Oak Room \(Queen Executive\)/)
  assert.match(llms, /180 sq\. ft\./)
  assert.match(llms, /Maple Room \(King Executive\)/)
  assert.match(llms, /210 sq\. ft\./)
  assert.match(llms, /1:00 PM IST/)
  assert.match(llms, /11:00 AM IST/)
  assert.match(llms, /7:00 AM\s*[–-]\s*10:25 PM IST/)
  assert.match(llms, /https:\/\/book\.hotelexcella\.in\/booknow/)
  assert.doesNotMatch(llms, /₹\s*\d/)
})

test("rendered robots.txt separates search discovery crawlers from model-training bots and preserves sitemaps", () => {
  const robotsPath = path.join(NEXT_APP_DIR, "robots.txt.body")
  assert.ok(fs.existsSync(robotsPath), "Expected .next/server/app/robots.txt.body to exist after build")
  const robots = fs.readFileSync(robotsPath, "utf8")

  assert.match(robots, /User-Agent: OAI-SearchBot[\s\S]*?Allow: \//)
  assert.match(robots, /User-Agent: PerplexityBot[\s\S]*?Allow: \//)
  assert.match(robots, /User-Agent: ClaudeBot[\s\S]*?Allow: \//)
  assert.match(robots, /User-Agent: GPTBot[\s\S]*?Disallow: \//)
  assert.match(robots, /User-Agent: Google-Extended[\s\S]*?Disallow: \//)
  assert.match(robots, /Sitemap: https:\/\/hotelexcella\.in\/sitemap\.xml/)
  assert.match(robots, /Sitemap: https:\/\/hotelexcella\.in\/image-sitemap\.xml/)
})

test("rendered sitemap.xml includes canonical rooms and excludes misspelled or non-indexable paths", () => {
  const sitemapPath = path.join(NEXT_APP_DIR, "sitemap.xml.body")
  assert.ok(fs.existsSync(sitemapPath), "Expected .next/server/app/sitemap.xml.body to exist after build")
  const sitemap = fs.readFileSync(sitemapPath, "utf8")

  assert.match(sitemap, /<loc>https:\/\/hotelexcella\.in<\/loc>/)
  assert.match(sitemap, /<loc>https:\/\/hotelexcella\.in\/rooms\/oak-room<\/loc>/)
  assert.match(sitemap, /<loc>https:\/\/hotelexcella\.in\/rooms\/maple-room<\/loc>/)
  assert.doesNotMatch(sitemap, /\/rooms\/mapple-room/)
  assert.doesNotMatch(sitemap, /\/review<\/loc>/)
})

test("rendered homepage HTML has canonical URL, unified JSON-LD entity graph, and zero AggregateRating/Review schema", () => {
  const indexPath = path.join(NEXT_APP_DIR, "index.html")
  assert.ok(fs.existsSync(indexPath), "Expected .next/server/app/index.html to exist after build")
  const html = fs.readFileSync(indexPath, "utf8")

  assert.match(html, /<link rel="canonical" href="https:\/\/hotelexcella\.in\/?"/)

  const blocks = extractJsonLdBlocks(html)
  const nodes = blocks.flatMap((entry) => (Array.isArray(entry) ? entry : [entry]))
  assert.equal(nodes.length, 3, "Homepage should emit exactly Organization, Hotel, and FAQPage JSON-LD nodes")

  const ids = nodes.map((n) => n["@id"]).filter(Boolean)
  assert.deepEqual(ids, ["https://hotelexcella.in/#organization", "https://hotelexcella.in/#hotel"])
  assert.equal(new Set(ids).size, ids.length, "All top-level @id values must be unique")

  const hotel = nodes.find((n) => n["@id"] === "https://hotelexcella.in/#hotel")
  assert.ok(hotel)
  assert.deepEqual(hotel["@type"], ["Hotel", "LocalBusiness"])
  assert.equal(hotel.checkinTime, "13:00:00+05:30")
  assert.equal(hotel.checkoutTime, "11:00:00+05:30")
  assert.equal(hotel.potentialAction?.["@type"], "ReserveAction")
  assert.equal(
    hotel.potentialAction?.target?.urlTemplate,
    "https://book.hotelexcella.in/booknow?check_in={check_in}&check_out={check_out}&adults={adults}",
  )
  assert.equal(hotel.containsPlace?.length, 2)
  assert.deepEqual(
    hotel.containsPlace.map((r) => r["@id"]),
    ["https://hotelexcella.in/rooms/oak-room#room", "https://hotelexcella.in/rooms/maple-room#room"],
  )

  const faq = nodes.find((n) => n["@type"] === "FAQPage")
  assert.ok(faq)
  assert.equal(faq.mainEntity.length, 11)

  const serialized = JSON.stringify(nodes)
  assert.doesNotMatch(serialized, /AggregateRating/i)
  assert.doesNotMatch(serialized, /#localbusiness/i)
})

test("next.config.mjs redirects preserve /review and /rooms/mapple-room -> /rooms/maple-room", async () => {
  const redirects = await nextConfig.redirects()
  const reviewRedirect = redirects.find((r) => r.source === "/review")
  const misspelledMapleRedirect = redirects.find((r) => r.source === "/rooms/mapple-room")
  const canonicalMapleRedirect = redirects.find((r) => r.source === "/rooms/maple-room")

  assert.ok(reviewRedirect)
  assert.equal(reviewRedirect.destination, "https://guest.hotelexcella.in/review?property=hotel-excella")
  assert.equal(reviewRedirect.permanent, false)

  assert.ok(misspelledMapleRedirect)
  assert.equal(misspelledMapleRedirect.destination, "/rooms/maple-room")
  assert.equal(misspelledMapleRedirect.permanent, true)
  assert.equal(canonicalMapleRedirect, undefined)
})

test("reviews.ts and review-carousel.tsx carry verified 4.5 / 1,757 Google stats, non-synthetic dates, and Read Reviews CTA", () => {
  const reviewsSrc = fs.readFileSync(path.join(ROOT, "lib/reviews.ts"), "utf8")
  assert.match(reviewsSrc, /GOOGLE_LISTING_RATING = "4\.5"/)
  assert.match(reviewsSrc, /GOOGLE_LISTING_REVIEW_COUNT = "1,757"/)
  assert.match(reviewsSrc, /GOOGLE_LISTING_VERIFIED_DATE = "Dec 2026"/)
  assert.match(reviewsSrc, /Refresh process/)
  assert.match(reviewsSrc, /Dr Manoj K Deva/)
  assert.match(reviewsSrc, /Saurabh Warad/)
  assert.match(reviewsSrc, /Gopalan Iyer/)
  assert.match(reviewsSrc, /VelmaajaY ajay/)
  assert.match(reviewsSrc, /Anirudh Ani/)
  assert.doesNotMatch(reviewsSrc, /reviewDate:\s*"\d{4}-\d{2}-\d{2}"/)

  const carouselSrc = fs.readFileSync(path.join(ROOT, "components/reviews/review-carousel.tsx"), "utf8")
  assert.match(carouselSrc, /Read Reviews on Google/)
})
