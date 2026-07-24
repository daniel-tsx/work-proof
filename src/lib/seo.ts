/**
 * Single source of truth for SEO / social-sharing values. Imported by the root
 * metadata, the marketing pages, robots/sitemap/manifest, and the social
 * preview + app icons. Keep product copy here so it's edited in one place.
 *
 * Production domain: www.cookd.work (live on Vercel). Override locally or on
 * preview deploys with NEXT_PUBLIC_SITE_URL.
 */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") || "https://www.cookd.work";

export const SITE_NAME = "Cookd";

export const SITE_TAGLINE = "A year of your work, kept";

/** ~155 chars — fits a meta description without truncation. */
export const SITE_DESCRIPTION =
  "Your private work memory: save wins, goals, and learning, then turn them into review drafts, promotion cases, and resume bullets — grounded only in your work.";

/** Punchier line for social cards (X / LinkedIn / Reddit / Product Hunt). */
export const OG_TITLE = "Cookd — your private work memory for career evidence";

export const OG_IMAGE_PATH = "/marketing/social/cookd-open-graph-1200x630.png";
export const OG_IMAGE_URL = new URL(OG_IMAGE_PATH, SITE_URL).toString();
export const OG_IMAGE_ALT =
  "Cookd — turn work wins into career evidence. A private work memory with a year-kept dashboard and performance review draft.";

export const EASTBASE_URL = "https://eastbase.studio";
export const EASTBASE_NAME = "Eastbase Studio";

/** Honest category terms — not stuffed; metadata `keywords` is low-weight. */
export const SEO_KEYWORDS = [
  "work memory",
  "career evidence",
  "brag document",
  "performance review prep",
  "promotion prep",
  "goal tracker",
  "OKR tracker",
  "learning and skill growth log",
  "resume bullet points",
  "self review",
];

/**
 * Brand palette as sRGB hex — approximations of the OKLCH design tokens in
 * globals.css. Image routes (OG / icons) run through satori/resvg, which don't
 * read CSS variables or OKLCH, so they need literal colors.
 */
export const BRAND = {
  paper: "#faf9f5",
  paperDark: "#211e1b",
  ink: "#2a2622",
  evergreen: "#37685b",
  brass: "#b0894c",
} as const;

/**
 * The Cookd seal as a standalone SVG string (literal colors, no CSS vars) so it
 * can be reused by the static favicon and the apple icon.
 * Mirrors <Seal> in components/brand.tsx — a "kept ledger" struck into a brass
 * coin: a header rule that's kept (brass), an evergreen spine + base, and two
 * ragged logged entries, reading together as a C.
 */
export const SEAL_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" fill="none">
  <circle cx="24" cy="24" r="21.5" stroke="${BRAND.brass}" stroke-width="1.5"/>
  <circle cx="24" cy="24" r="18" stroke="${BRAND.ink}" stroke-opacity="0.13" stroke-width="0.75"/>
  <path d="M17.6 16 H30.6" stroke="${BRAND.brass}" stroke-width="2.8" stroke-linecap="round"/>
  <path d="M17.6 16 V32" stroke="${BRAND.evergreen}" stroke-width="2.8" stroke-linecap="round"/>
  <path d="M17.6 32 H29.8" stroke="${BRAND.evergreen}" stroke-width="2.8" stroke-linecap="round"/>
  <path d="M21 21.4 H29.2" stroke="${BRAND.evergreen}" stroke-width="1.9" stroke-linecap="round" opacity="0.5"/>
  <path d="M21 25.8 H25.6" stroke="${BRAND.evergreen}" stroke-width="1.9" stroke-linecap="round" opacity="0.4"/>
</svg>`;
