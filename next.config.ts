import type { NextConfig } from "next";

/**
 * Baseline security headers applied to every route. Kept conservative on
 * purpose — no Content-Security-Policy here, since the app uses inline styles,
 * theming, and (flag-gated) WebGL that a strict CSP would need careful tuning
 * for. These four are safe in every environment.
 */
const securityHeaders = [
  // Don't let browsers MIME-sniff responses into a different content type.
  { key: "X-Content-Type-Options", value: "nosniff" },
  // This is a private, single-user app — it should never be framed (clickjacking).
  { key: "X-Frame-Options", value: "DENY" },
  // Send the origin, not the full path, to other sites.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Disable powerful browser features the app doesn't use.
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

const nextConfig: NextConfig = {
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
