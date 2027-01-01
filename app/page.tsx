import Image from "next/image"
import Link from "next/link"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { StickyCTA } from "@/components/sticky-cta"
import { HeroBookingBar } from "@/components/hero-booking-bar"
import { ReviewCarousel } from "@/components/reviews/review-carousel"
import { JsonLd } from "@/components/seo/json-ld"
import { faqSchema, hotelSchema, organizationSchema } from "@/lib/seo/schema"
import { featuredReviews } from "@/lib/reviews"
import { motion } from "framer-motion"
import {
  MapPin,
  Shield,
  Users,
  Calendar,
  Wifi,
  Clock,
  Sparkles,
  Home,
  MessageCircle,
  ArrowRight,
  ClipboardCheck,
} from "lucide-react"

const bookingUrl = "https://book.hotelexcella.in/booknow"

const valueCards = [
  {
    icon: MapPin,
    title: "Prime Vizag Location",
    description: "Near beach and city hotspots",
  },
  {
    icon: Shield,
    title: "Hygienic Stays",
    description: "Sanitized rooms, cleaned daily",
  },
  {
    icon: Users,
    title: "Family Friendly",
    description: "Comfortable for couples and families",
  },
  {
    icon: Calendar,
    title: "Direct Booking",
    description: "Fast confirmations",
  },
  {
    icon: Wifi,
    title: "High-Speed Wi-Fi",
    description: "Reliable internet",
  },
  {
    icon: Clock,
    title: "24x7 Reception",
    description: "Front desk anytime",
  },
  { icon: Sparkles, title: "Spotless Interiors", description: "Clean, bright, and modern" },
  { icon: Home, title: "Daily Housekeeping", description: "Fresh linens and tidy rooms" },
  { icon: ClipboardCheck, title: "Easy Enquiry", description: "Quick support before your stay" },
]

const rooms = [
  {
    name: "Oak Room (Queen Executive)",
    bookingParam: "Oak Room",
    slug: "oak-room",
    specs: "180 sq. ft. · Queen Bed · Up to 3 Adults + 2 Children",
    description:
      "Comfortable queen bed room with a clean modern layout designed for couples, solo guests and families seeking a premium stay experience.",
    image:
      "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/room1-gwtPWoLoADzaldmYrRdj4539Sv4Zli.jpg",
    highlights: ["Queen Size Bed", "Family Friendly", "Air Conditioned"],
  },
  {
    name: "Maple Room (King Executive)",
    bookingParam: "Maple Room",
    slug: "maple-room",
    specs: "210 sq. ft. · King Bed · Up to 3 Adults + 2 Children",
    description:
      "Spacious king bed room offering elevated comfort, stylish interiors and a relaxing premium stay for couples, families and business travellers.",
    image:
      "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/room2-UfQMHpyryUBdNLST83IpWIvfh3PizR.jpg",
    highlights: ["King Size Bed", "Spacious Layout", "Premium Comfort"],
  },
]

const galleryImages = [
  {
    src: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/exterior-nVoa2Cga1MFRzoV6YEywjt23i2QKvv.png",
    alt: "Hotel Excella Exterior",
  },
  {
    src: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/room1-gwtPWoLoADzaldmYrRdj4539Sv4Zli.jpg",
    alt: "Oak Room (Queen Executive)",
  },
  {
    src: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/room2-UfQMHpyryUBdNLST83IpWIvfh3PizR.jpg",
    alt: "Maple Room (King Executive)",
  },
  {
    src: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/dining-cjkV0vqP1I6CQ10QQEYvazUmhUKlTX.jpg",
    alt: "Dining Area",
  },
]

const homepageFaqs = [
  {
    question: "What time is check-in?",
    answer: "Standard check-in at Hotel Excella is 1:00 PM IST.",
  },
  {
    question: "What time is check-out?",
    answer: "Standard check-out is 11:00 AM IST.",
  },
  {
    question: "Where is Hotel Excella located?",
    answer:
      "Hotel Excella is located at 386 Revenue Employees Co-operative Society Colony, Vishalakshi Nagar, Visakhapatnam, Andhra Pradesh 530043.",
  },
  {
    question: "How far is the hotel from Beach Road?",
    answer:
      "Hotel Excella sits near the Beach Road coastal corridor in Vishalakshi Nagar, with Tenneti Park and beach viewpoints approximately 1.2 km away.",
  },
  {
    question: "How far is the hotel from Kailasagiri?",
    answer:
      "Kailasagiri is approximately 1.8 km from Hotel Excella, typically a 6–9 minute drive.",
  },
  {
    question: "What room types are available?",
    answer:
      "Hotel Excella offers two room categories: the Oak Room (Queen Executive, 180 sq. ft., 1 Queen Bed) and the Maple Room (King Executive, 210 sq. ft., 1 King Bed).",
  },
  {
    question: "Are rooms suitable for families?",
    answer:
      "Yes. Both Oak and Maple rooms are family-friendly and accommodate up to 3 adults and 2 children.",
  },
  {
    question: "Is early check-in available?",
    answer:
      "Early check-in is subject to room availability and prior confirmation with Reception (additional charges may apply depending on timing). Please contact +91 9985908131 before arrival.",
  },
  {
    question: "What facilities are available?",
    answer:
      "Guests have free high-speed Wi-Fi, split air conditioning, Smart TV, daily housekeeping, 24/7 Reception support, and in-room dining between 7:00 AM and 10:25 PM IST.",
  },
  {
    question: "How can guests book directly?",
    answer:
      "Use the Check Rates search bar or any Book Now button on this website to visit https://book.hotelexcella.in/booknow for live room availability and instant confirmation.",
  },
  {
    question: "How can guests contact the hotel?",
    answer:
      "Call or WhatsApp Reception 24/7 at +91 9985908131, or email hotelexcellavizag@gmail.com.",
  },
]

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background overflow-x-clip">
      <JsonLd data={[organizationSchema(), hotelSchema(), faqSchema(homepageFaqs)]} />
      <Header />

      <main>
        <section className="relative flex min-h-[82vh] items-center pt-20 sm:pt-24">
          <div className="absolute inset-0 z-0">
            <Image
              src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/exterior-nVoa2Cga1MFRzoV6YEywjt23i2QKvv.png"
              alt="Hotel Excella Exterior - Premium Hotel in Vizag"
              fill
              className="object-cover object-center"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/65 to-black/85 lg:bg-gradient-to-r lg:from-black/85 lg:via-black/65 lg:to-black/40" />
          </div>

          <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8 lg:py-24">
            <div className="mx-auto max-w-2xl text-center lg:mx-0 lg:max-w-3xl lg:text-left">
              <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.22em] text-[#f2d28f]">
                Premium Boutique Stay
              </p>
              <h1 className="mt-3 font-serif text-[2.05rem] leading-[1.08] font-semibold tracking-tight text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.65)] sm:text-[2.7rem] lg:text-[3.35rem]">
                Welcome to <span className="text-[#f2d28f]">Hotel Excella</span>
              </h1>
              <p className="mx-auto mt-3.5 max-w-xl text-[0.95rem] leading-relaxed text-white/90 sm:mt-4 sm:text-[1.1rem] lg:mx-0 lg:max-w-2xl">
                Premium comfort in the heart of Vizag with elegant rooms, warm service, and a seamless booking experience.
              </p>

              <div className="mx-auto mt-6 w-full max-w-2xl lg:mx-0">
                <HeroBookingBar />

                <div className="mt-3.5 grid grid-cols-1 min-[340px]:grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:items-center sm:justify-center lg:justify-start">
                  <a
                    href={bookingUrl}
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
              </div>
            </div>
          </div>
        </section>

        <section className="py-12 sm:py-14 lg:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <h2 className="font-serif text-3xl font-bold text-foreground lg:text-4xl">
                Why Choose <span className="text-primary">Hotel Excella</span>
              </h2>
              <p className="mx-auto mt-3 max-w-2xl text-sm sm:text-base text-muted-foreground lg:text-lg">
                Thoughtfully designed features and hospitality that make every stay exceptional.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 min-[340px]:grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
              {valueCards.map((card, idx) => (
                <div
                  key={card.title}
                  className={`group rounded-xl border border-border bg-card p-3.5 text-center shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-md sm:p-4 lg:rounded-2xl lg:p-5 ${
                    idx === valueCards.length - 1 ? "min-[340px]:col-span-2 sm:col-span-1" : ""
                  }`}
                >
                  <div className="mx-auto flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary transition-all duration-300 group-hover:bg-primary group-hover:text-primary-foreground sm:h-9 sm:w-9">
                    <card.icon className="h-4 w-4 sm:h-5 sm:w-5" />
                  </div>
                  <h3 className="mt-2.5 text-xs sm:text-sm lg:text-base leading-snug font-semibold text-foreground">
                    {card.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground lg:text-sm">
                    {card.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-card py-12 sm:py-14 lg:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <h2 className="font-serif text-3xl font-bold text-foreground lg:text-4xl">
                Our <span className="text-primary">Rooms</span>
              </h2>
              <p className="mt-4 text-lg text-muted-foreground">Comfortable spaces designed for your perfect stay.</p>
            </div>

            <div className="mt-8 grid gap-8 lg:mt-10 lg:grid-cols-2">
              {rooms.map((room) => (
                <div
                  key={room.name}
                  className="group overflow-hidden rounded-2xl border border-border bg-background shadow-sm transition-all duration-300 hover:border-primary/50 hover:shadow-lg"
                >
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <Image src={room.image} alt={room.name} fill className="object-cover transition-transform duration-500 group-hover:scale-105" />
                  </div>
                  <div className="p-6">
                    <h3 className="font-serif text-2xl font-bold text-foreground">{room.name}</h3>
                    <p className="mt-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
                      {room.specs}
                    </p>
                    <p className="mt-2 text-muted-foreground">{room.description}</p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {room.highlights.map((highlight) => (
                        <span
                          key={highlight}
                          className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary"
                        >
                          {highlight}
                        </span>
                      ))}
                    </div>
                    <div className="mt-6 grid grid-cols-1 min-[340px]:grid-cols-2 gap-3 sm:flex sm:flex-wrap">
                      <Link
                        href={`/rooms/${room.slug}`}
                        className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-primary px-5 py-2.5 text-sm font-semibold text-primary transition-all duration-300 hover:bg-primary/10 sm:w-auto"
                      >
                        View Room
                        <ArrowRight className="h-4 w-4 shrink-0" />
                      </Link>
                      <a
                        href={`${bookingUrl}?room=${encodeURIComponent(room.bookingParam)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition-all duration-300 hover:bg-primary/90 sm:w-auto"
                      >
                        <Calendar className="h-4 w-4 shrink-0" />
                        Book Now
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-12 sm:py-14 lg:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="font-serif text-3xl font-bold text-foreground lg:text-4xl">
              Experience <span className="text-primary">Hotel Excella</span>
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">Take a glimpse of our premium facilities and warm hospitality.</p>
            <div className="mt-8 grid grid-cols-2 gap-4 lg:mt-10 lg:grid-cols-4">
              {galleryImages.map((image) => (
                <div
                  key={image.alt}
                  className="group relative aspect-square overflow-hidden rounded-2xl"
                >
                  <Image
                    src={image.src}
                    alt={image.alt}
                    fill
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                </div>
              ))}
            </div>

            <div className="mt-10 text-center lg:mt-12">
              <Link
                href="/gallery"
                className="inline-flex items-center gap-2 text-lg font-medium text-primary transition-colors hover:text-primary/80"
              >
                View Full Gallery
                <ArrowRight className="h-5 w-5" />
              </Link>
            </div>
          </div>
        </section>

        <ReviewCarousel
          reviews={featuredReviews}
          showCTA={true}
        />

        <section className="px-4 py-12 lg:py-16 border-t border-border/60" aria-labelledby="homepage-faq-heading">
          <div className="mx-auto max-w-4xl">
            <div className="text-center mb-8">
              <h2 id="homepage-faq-heading" className="font-serif text-3xl font-bold text-foreground lg:text-4xl">
                Frequently Asked <span className="text-primary">Questions</span>
              </h2>
              <p className="mt-3 text-base text-muted-foreground">
                Quick answers on check-in timings, rooms, location, and direct booking at Hotel Excella, Vizag.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {homepageFaqs.map((faq) => (
                <div
                  key={faq.question}
                  className="rounded-xl border border-border bg-card p-5 text-left"
                >
                  <h3 className="text-sm font-semibold text-foreground">{faq.question}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{faq.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-card pt-8 pb-12 lg:pt-10 lg:pb-16">
          <div className="mx-auto max-w-4xl px-4 text-center">
            <h2 className="text-balance font-serif text-3xl font-bold text-foreground lg:text-4xl">
              Ready for a <span className="text-primary">Premium Stay</span> in Vizag?
            </h2>
            <p className="mt-4 text-pretty text-lg text-muted-foreground">
              Book directly with us for direct communication, faster confirmation support, and trusted assistance.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link
                href="/prebook"
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-primary px-8 py-4 text-lg font-semibold text-primary transition-all duration-300 hover:bg-primary/10 sm:w-auto"
              >
                <ClipboardCheck className="h-5 w-5" />
                Enquiry
              </Link>
              <a
                href={bookingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-8 py-4 text-lg font-semibold text-primary-foreground shadow-lg transition-all duration-300 hover:bg-primary/90 sm:w-auto"
              >
                <Calendar className="h-5 w-5" />
                Book Now
              </a>
              <a
                href="https://wa.me/919985908131"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-green-600 px-8 py-4 text-lg font-semibold text-white shadow-lg transition-all duration-300 hover:bg-green-700 sm:w-auto"
              >
                <MessageCircle className="h-5 w-5" />
                WhatsApp
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer />
      <StickyCTA />

      <div className="h-16 lg:hidden" />
    </div>
  )
}
