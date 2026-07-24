# Cookd — logo & brand mark

Status: **current** · Supersedes the original engraved-"C" coin seal.

## Chosen direction — "The kept ledger"

The Cookd mark is an **open ledger struck into a brass coin**. Inside a single
fine brass rim sits a glyph that reads two ways at once:

- a **C** (the brand initial) — a bold evergreen spine with a top and base rule, and
- an **open ledger / receipt** — a brass *header rule* (the line that's **kept**),
  with two ragged evergreen **entries** below (the wins you've logged).

It encodes what Cookd *is* — *"keep the receipts on your best work"*, a private,
kept record of your impact — rather than just decorating the letter C. The brass
coin carries the "official record" cue; the brass header rule is the one
achievement accent, given a *meaning* (the ruled-off, kept line) instead of being
ornament.

### Why it fits

- **Domain-true.** A ledger is the product: a kept, structured record. The mark is
  the product's metaphor made legible, per the studio method.
- **Keeps equity, fixes the flaws.** The old mark was three thin concentric rings +
  an empty arc "C": it muddied at 16px and said nothing about the product. The new
  mark keeps the coin/brass/evergreen family (so the favicon, OG image, auth panel,
  loader, and error states stay coherent) but replaces the noise with one
  confident, meaningful silhouette that survives downscaling.
- **Scales.** One rim + a bold bracket. At 16px the faint entries fall away and the
  C-bracket-in-a-coin still reads.

### Alternatives explored

1. **The struck seal** — the old coin evolved so the C's tail kicks up into a
   checkmark (proof the work is *done*). Strong and ownable; not chosen.
2. **The kept ledger (chosen)** — the most literal take on "keep the receipts",
   the most editorial, and the most distinct from a generic verified-badge.
3. **The wax proof** — a bold serif checkmark struck in a coin. The most legible at
   tiny sizes, but "a check in a circle" is a common, less ownable shape.

(The three were compared on paper, at favicon size, and on dark surfaces before
the choice.)

## Animation — "write-in, then a faint glint"

The mark can come alive without being busy:

- **One-time write-in.** On first paint the rim draws, then the ledger fills line by
  line (`stroke-dashoffset`, ~0.6s, staggered). It reads as *a record being kept*.
- **Faint recurring glint.** The brass "kept" rule eases its opacity every ~7s — a
  slow catch of light, never a spin or pulse.
- **Gentle breathe** (`idle`) — a ~2.5% scale every ~6.5s, reserved for the loader /
  high-visibility spots.

Why it's safe and cheap: pure CSS (no JS, no library, no layout shift); the **hidden
state lives inside the keyframe**, so a mark that never animates (reduced-motion,
unsupported, or a frozen renderer) still renders fully drawn — content is never
hidden by a missing animation. All of it is gated behind
`@media (prefers-reduced-motion: no-preference)`.

## Files

### Live (source of truth)
- `src/components/brand.tsx` — `<Seal>` (tokened mark, `tone` / `animated` / `idle`)
  and `<Logo>` (wordmark lockup). **Edit the mark here first.**
- `src/app/globals.css` — the `wp-seal--animated` / `wp-seal--idle` keyframes
  (`wp-ink-in`, `wp-glint`, `wp-breathe`) + reduced-motion handling.
- `src/app/icon.svg` — static favicon (auto-served by Next).
- `src/lib/seo.ts` `SEAL_SVG` — literal-color mark string used by the Apple touch
  icon (`src/app/apple-icon.tsx`); the static OG card uses the exported
  dark-surface lockup from `public/brand/logo-dark.svg`.
- `src/app/manifest.ts` — PWA icons (SVG + 192/512 PNG tiles).

### Static exports — `public/brand/`
`logo.svg`, `logo-dark.svg`, `logo-animated.svg`, `logo-mark.svg`,
`logo-mark-dark.svg`, `logo-mark-animated.svg`, `logo-mono.svg`,
`favicon-16x16.png`, `favicon-32x32.png`, `preview.html`, `README.md`.

### Generated rasters
- `scripts/generate-icons.mjs` (`pnpm gen:icons`, uses `sharp`) →
  `src/app/favicon.ico` (16/32/48), `public/brand/favicon-16x16.png`,
  `public/brand/favicon-32x32.png`, `public/icon-192.png`, `public/icon-512.png`.
  **Rerun after any change to the mark geometry/colors.**

## Usage

| Surface | Version |
| --- | --- |
| Marketing header / navbar | **Animated** lockup (`<Logo animated />`) |
| Landing final CTA | **Static** mark (the hero is typographic since the "A Year, Kept" redesign) |
| Branded loader (`SealLoader`) | **Animated + idle** mark |
| Favicon, app icons, OG image, Apple icon | **Static** only — never animated |
| Sidebar, auth panel, footer, error/404 watermark | **Static** |
| Decks / README / press | `public/brand/*` exports |

Rule of thumb: animate only where it's **large, singular, and worth noticing**;
everywhere dense, repeated, or small stays static.

## Color & background

- One signature hue (evergreen) + one accent (brass). Brass is the rim and the
  "kept" rule only — never a flat fill, never a gradient.
- Light/paper uses `#b0894c` / `#37685b`; dark uses `#d2ab68` / `#6cab95`
  (these track the `--brass` / `--primary` tokens). The in-app `<Seal>` reads tokens,
  so dark mode is automatic; the static exports ship explicit light and dark files.
- Keep clear space ≈ the coin's radius. Don't place the mark on a busy photo without
  a paper/evergreen chip behind it.

## Performance & accessibility

- No layout shift (animation is paint-only: `stroke-dashoffset`, `opacity`, a tiny
  `scale`). No runtime cost beyond CSS.
- `<Seal>` carries `role="img"` + `aria-label`; decorative instances (auth
  watermark, error watermark) are wrapped `aria-hidden`.
- Reduced-motion verified: with motion off, every surface shows the finished mark.

## Future ideas

- A seasonal "stamped" variant (a faint debossed date) for year-in-review exports.

(The optional 3D hero seal and its `public/models` pipeline were removed with
the "A Year, Kept" landing redesign, 2026-07-02 — recover from git history if a
3D brand moment ever returns.)
