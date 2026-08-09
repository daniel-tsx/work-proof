import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs";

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
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // Proxy only matches Better Auth. Keep its cloned request bodies small;
    // src/proxy.ts returns 413 above the same public-auth payload boundary.
    proxyClientMaxBodySize: "64kb",
    // TypeScript 7 ships no JS compiler API yet, so typescript-eslint still
    // needs TypeScript 6. package.json follows Microsoft's aliasing guidance:
    // `tsc` is TypeScript 7 (`pnpm typecheck`), while `require("typescript")`
    // resolves to @typescript/typescript6 for ESLint and editors. That package
    // exposes its CLI as `tsc6`, so Next's default CLI checker finds no `tsc`
    // bin and tries to reinstall `typescript`. Point the build back at the
    // compiler API instead — TypeScript 6 still ships it. Remove this and the
    // TS 6 alias once typescript-eslint supports the TypeScript 7.1 API.
    // See docs/operations/TYPESCRIPT.md.
    useTypeScriptCli: false,
  },
  compiler: {
    // Drops Sentry's internal debug logging from the bundle. This lives here
    // rather than in `withSentryConfig`'s `webpack.treeshake` because that
    // option is only read on the webpack build path
    // (@sentry/nextjs/build/cjs/config/webpack.js) and this project builds with
    // Turbopack — Sentry documents tree-shaking as unsupported there. Defining
    // the flag folds `DEBUG_BUILD` to false inside @sentry/*, so the guarded
    // branches drop out. Verified: 8 `__SENTRY_DEBUG__` references and the
    // "Sentry Logger" prefix disappear from .next/static/chunks.
    // Note: this also applies in dev, so `Sentry.init({ debug: true })` is
    // inert until you comment this out.
    define: { __SENTRY_DEBUG__: false },
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  // Reverse-proxy PostHog through our own domain so tracking blockers (which
  // filter by destination host) don't drop analytics. The browser only ever
  // sees same-origin `/ingest/*` requests. Hosts are PostHog Cloud US — for EU
  // Cloud, swap to eu-assets.i.posthog.com / eu.i.posthog.com.
  async rewrites() {
    return [
      {
        source: "/ingest/static/:path*",
        destination: "https://us-assets.i.posthog.com/static/:path*",
      },
      {
        source: "/ingest/:path*",
        destination: "https://us.i.posthog.com/:path*",
      },
    ];
  },
  // Required so PostHog's trailing-slash API requests survive the proxy.
  skipTrailingSlashRedirect: true,
};

// Wrap with Sentry's build plugin. Source-map upload only runs when
// SENTRY_AUTH_TOKEN (+ org/project) are set — typically CI — so local builds
// are unaffected. `tunnelRoute` proxies browser error reports through our own
// domain so ad-blockers don't drop them.
export default withSentryConfig(nextConfig, {
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  silent: !process.env.CI,
  widenClientFileUpload: true,
  tunnelRoute: "/monitoring",
});
