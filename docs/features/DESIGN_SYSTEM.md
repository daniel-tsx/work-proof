# WorkProof — Design System

Status: **current**

Where the design system actually lives and the conventions to follow for any UI,
page, or styling work. **Code is the source of truth** — `src/app/globals.css`
and `components.json` define the system; this doc summarizes it.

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
  primary (`oklch` values; primary ≈ `oklch(0.48 0.072 168)`).
- **Semantic colors:** `background`, `foreground`, `card`, `popover`, `primary`,
  `secondary`, `muted`, `accent`, `destructive`, `border`, `input`, `ring`,
  `chart-1..5`, and the `sidebar-*` set.
- **Radius:** base `--radius: 0.7rem`; scale `--radius-sm … --radius-4xl` derived
  from it.
- **Fonts:** `--font-sans` / `--font-heading` → Geist Sans, `--font-mono` → Geist
  Mono. `html` defaults to `font-sans`.
- **Dark mode:** `next-themes` + `@custom-variant dark (&:is(.dark *))`.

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
