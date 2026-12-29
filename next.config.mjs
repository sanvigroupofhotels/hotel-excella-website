/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "hebbkx1anhila5yf.public.blob.vercel-storage.com",
      },
    ],
  },
  async redirects() {
    return [
      {
        source: "/orderfood",
        destination: "https://guest.hotelexcella.in/order-food?property=hotel-excella",
        permanent: false,
      },
      {
        source: "/review",
        destination: "https://guest.hotelexcella.in/review?property=hotel-excella",
        permanent: false,
      },
      {
        source: "/rooms/mapple-room",
        destination: "/rooms/maple-room",
        permanent: true,
      },
      {
        source: "/rooms/maple-room",
        destination: "/rooms/mapple-room",
        permanent: true,
      },
    ]
  },
}

export default nextConfig
