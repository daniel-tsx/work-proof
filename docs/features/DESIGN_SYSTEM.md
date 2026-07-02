# Cookd — Design System

Status: **current**

Where the design system actually lives and the conventions to follow for any UI,
page, or styling work. **Code is the source of truth** — `src/app/globals.css`
and `components.json` define the system; this doc summarizes it.

**Method vs. signature.** The studio-wide `eastbase-premium-ui` skill is the shared
*method* and house invariants (structural personality; one signature hue + a small
semantic palette; atmosphere from texture, not gradients; numerals typeset on purpose;
bespoke over stock; empty/error/loading states designed, not default; hairline
restraint; first-class theming; purposeful, reduced-motion-aware motion). **This doc is
Cookd's own signature** — its implementation of that method, derived from Cookd's own
domain, not borrowed from any reference example. Read the skill for the *method*; read
this doc + `globals.css` for Cookd's *specifics*.

## Signature — "Editorial Archive"

The product's voice is *your career, beautifully kept*. The UI leans into a
premium, editorial-archive aesthetic on the existing warm-paper + evergreen base:

- **Serif display type** (Fraunces) for headings and big numerals; clean sans
  (Geist) for body; mono (Geist Mono) for "ledger" labels.
- **Brass-gold accent** (`--brass`) used sparingly for achievement/seal moments
  (the seal, evidence-strength dots, "measured impact", AI badges, active nav).
  Never a background fill; no gradient page backgrounds.
- **Texture & motion**: subtle paper grain, letterpress headings, fine brass
  hairline rules, layered "archive" shadows, and tasteful GSAP reveals.
- **A custom "kept-ledger" seal** is the brand mark — an open ledger struck into a
  brass coin that reads as a **C** (see `docs/architecture/logo-brand-notes.md`).

## Foundations

- **Tailwind CSS v4**, imported in `src/app/globals.css` (`@import "tailwindcss"`)
  alongside `tw-animate-css` and `shadcn/tailwind.css`. No `tailwind.config` file
  — theme is defined with CSS variables via `@theme inline`.
- **shadcn/ui**, style **`base-nova`** (`components.json`). Components are built on
  **`@base-ui/react`**, so they use the **`render` prop**, *not* Radix `asChild`.
  Keep that pattern when adding/editing primitives.
- **Icons:** `lucide-react`. **Base color:** neutral. **CSS variables:** on.
- **Aliases:** `@/components`, `@/components/ui`, `@/lib`, `@/lib/utils`,
  `@/hooks` (see `components.json`).

## Tokens

Defined in `src/app/globals.css` as CSS variables for `:root` (light) and `.dark`
(dark), exposed to Tailwind through `@theme inline`. **Use these tokens; do not
hard-code colors.**

- **Palette intent:** calm, premium — warm paper background, deep evergreen
  primary (`oklch` values; primary ≈ `oklch(0.48 0.072 168)`), with a brass-gold
  accent for seal/achievement moments.
- **Semantic colors:** `background`, `foreground`, `card`, `popover`, `primary`,
  `secondary`, `muted`, `accent`, `destructive`, `border`, `input`, `ring`,
  `brass` (+ `brass-foreground`), `chart-1..5`, and the `sidebar-*` set. Brass
  utilities (`text-brass`, `bg-brass`, `stroke-brass`, …) come from the token.
- **Radius:** base `--radius: 0.7rem`; scale `--radius-sm … --radius-4xl` derived
  from it.
- **Fonts:** `--font-display` / `--font-heading` → **Fraunces** (serif display,
  via `next/font`), `--font-sans` → Geist Sans, `--font-mono` → Geist Mono.
  `html` defaults to `font-sans`; card titles use `font-heading`.
- **Dark mode:** `next-themes` + `@custom-variant dark (&:is(.dark *))`.

## Signature utilities (globals.css)

Token-driven helper classes; prefer these over re-inventing the look:

- `.ledger-label` — mono, uppercase, tracked eyebrow/label (stats, sections).
- `.wp-grain` — paper-grain overlay; drop as the first child of a `relative`
  container with `aria-hidden`.
- `.text-letterpress` — subtle embossed lift for headings.
- `.shadow-archive` — soft, warm layered shadow (the default `Card` shadow).
- `.rule-brass` — a thin brass hairline divider (`<hr>` or a positioned span).
- `.wp-shimmer` — brass sweep for skeleton placeholders (baked into `Skeleton`).
- `.wp-engine` / `.wp-sweep` — the seal's rotating notched ring and the brass
  hairline sweep used by the loader. All reduced-motion aware.
- `.wp-spine-progress` — the marketing year-spine's evergreen progress line;
  draws with scroll where `animation-timeline: scroll()` is supported and
  renders as a full thread everywhere else (used by
  `src/components/marketing/timeline.tsx`).

## Data visualization

Charts are **bespoke, token-driven SVG** in `src/components/insights/charts.tsx`
— there is intentionally **no charting library** (recharts/visx/etc.). Hand-built
SVG keeps the editorial-archive look (brass peak markers, paper-friendly fills,
mono labels), stays server-rendered, and adds no bundle weight. Prefer extending
these before reaching for a dependency:

- `TrendArea` — area + line time series with gridlines, a brass peak node, and a
  CSS-only hover guide/value pill (no client JS).
- `QualityGate` — a segmented "review-ready %" meter for evidence strength.
- `BarList` — ranked, tone-aware (`primary` / `brass`) horizontal bars.
- `Sparkline` — tiny inline area for momentum on summary cards.

Summary screens (dashboard, insights) open with a **ledger band**: a featured
serif numeral + `LedgerStat` (`src/components/app/ledger-stat.tsx`) secondary
metrics divided by hairlines, rather than a row of identical stat cards.

## Loading & error states

Two loading techniques, split by whether there's a layout to preserve:

- **Skeleton** (`Skeleton` + `PageHeaderSkeleton` in `components/app/skeletons.tsx`)
  for content pages — the default `(app)/loading.tsx` is a generic list shape;
  `(app)/dashboard/loading.tsx` overrides with the stat-card shape.
- **`<SealLoader>`** (`components/app/seal-loader.tsx`) — the animated seal for
  full-page moments with no content shape (e.g. `(auth)/loading.tsx`).

Error surfaces share **`<ArchiveState>`** (`components/app/archive-state.tsx`):
a faint seal watermark, a brass rubber-stamp, mono eyebrow, and serif headline.
Used by `(app)/error.tsx` and the root `not-found.tsx`. `global-error.tsx`
mirrors the look with fully inline styles, since it replaces the document and
can't load `globals.css`.

## Motion

- **GSAP** (`gsap` + `@gsap/react`) drives marketing/landing motion. Reusable
  primitives live in `src/components/motion/`:
  - `<Reveal>` — scroll-triggered rise + fade (respects reduced-motion).
  - `<Counter>` — number that ticks up on scroll-in (used on stat cards).
- The landing set-piece is the **"A Year, Kept" timeline**: `Spine` +
  `MonthMarker` (`src/components/marketing/timeline.tsx`) thread the page as a
  working year, with `CaptureCard` (paste→kept artifact) and
  `ReviewDraftPreview` (the December payoff) as the product moments.
- All motion is `prefers-reduced-motion`-aware.

## Brand seal

- `Seal` / `Logo` (`src/components/brand.tsx`) render the "kept-ledger" seal — an
  open ledger (brass header rule + evergreen spine, base, and two logged entries)
  struck into a brass coin, reading as a **C**. `Seal` takes `tone`
  (`"default" | "onPrimary"`, so it reads on the evergreen auth panel) plus
  `animated` (a one-time write-in + faint brass glint) and `idle` (a slow breathe).
  Animation is pure CSS, reduced-motion-aware, and degrades to the finished mark.
  Use `animated` only on the navbar and loader; keep it static everywhere
  dense or repeated. Full rationale + the asset map: `docs/architecture/logo-brand-notes.md`.
- The old hero seal set-piece and its flag-gated **3D** variant
  (React-Three-Fiber + `public/models/seal.glb`) were removed with the
  "A Year, Kept" landing redesign (2026-07-02) — the GLB was never generated.
  Recover from git history if a 3D brand moment ever returns.

## Conventions

- Compose UI from existing primitives in `src/components/ui/**`; feature
  components live in `src/components/<feature>/**`, shared shell/helpers in
  `src/components/app/**`.
- Reference colors via design-system tokens (e.g. `bg-primary`,
  `text-muted-foreground`), never ad-hoc hex/rgb values.
- **No linear-gradient backgrounds** unless explicitly requested or truly
  necessary.
- Merge class names with `cn()` from `@/lib/utils`.
- Add new shadcn components with the shadcn CLI so they match `base-nova` and land
  in `@/components/ui`.

## Verify

Tokens/usage are correct if `pnpm build` and `pnpm lint` pass and the UI renders
consistently in light and dark mode (`pnpm dev`). There is no separate visual or
design lint.
