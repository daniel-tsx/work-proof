import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/seo";

/**
 * Allow the public marketing site; keep crawlers out of the private app, admin,
 * API, and the analytics/error reverse-proxies. Private app routes also carry a
 * per-route `noindex` (their layouts), so this is defense-in-depth plus crawl-
 * budget hygiene — not the sole signal.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/api/",
        "/admin",
        "/login",
        "/signup",
        "/forgot-password",
        "/reset-password",
        "/capture",
        "/dashboard",
        "/wins",
        "/goals",
        "/learning",
        "/insights",
        "/projects",
        "/review-cycles",
        "/prep",
        "/reflect",
        "/rubrics",
        "/brag-docs",
        "/settings",
        "/billing",
        "/monitoring", // Sentry tunnel
        "/ingest/", // PostHog reverse-proxy
      ],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
