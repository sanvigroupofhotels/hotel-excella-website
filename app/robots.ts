import type { MetadataRoute } from "next"
import { site } from "@/lib/seo/constants"

const PRIVATE_PATHS = [
  "/api/",
  "/guest",
  "/review",
  "/orderfood",
  "/dashboard",
  "/quotes",
  "/followups",
  "/admin",
]

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      // Search & AI-Search discovery crawlers: allow all public hotel pages
      {
        userAgent: [
          "Googlebot",
          "Bingbot",
          "OAI-SearchBot",
          "ChatGPT-User",
          "PerplexityBot",
          "ClaudeBot",
        ],
        allow: "/",
        disallow: PRIVATE_PATHS,
      },
      // Model-training crawlers kept separate from search indexing policy
      {
        userAgent: ["GPTBot", "Google-Extended"],
        disallow: "/",
      },
      {
        userAgent: "*",
        allow: "/",
        disallow: PRIVATE_PATHS,
      },
    ],
    sitemap: [`${site.url}/sitemap.xml`, `${site.url}/image-sitemap.xml`],
    host: site.url,
  }
}
