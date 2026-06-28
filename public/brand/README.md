# Cookd brand assets

Status: **current**. The live source of truth is `<Seal>` / `<Logo>` in
`src/components/brand.tsx` (tokens + animation). These files are static exports
for decks, READMEs, press, and email. Open `preview.html` in a browser to see
the full system, including the animation.

| File | What it is | Use for |
| --- | --- | --- |
| `logo.svg` | Horizontal lockup (mark + wordmark), light | Light backgrounds, primary |
| `logo-dark.svg` | Horizontal lockup, dark | Dark / evergreen backgrounds |
| `logo-animated.svg` | Lockup with one-time write-in + brass glint | Hero / brand moments |
| `logo-mark.svg` | Symbol only, light | Favicons, avatars, app icons |
| `logo-mark-dark.svg` | Symbol only, dark | Dark surfaces |
| `logo-mark-animated.svg` | Symbol only, animated | Loaders, splash, brand moments |
| `logo-mono.svg` | Symbol only, one color (`currentColor`) | Stamps, watermarks, print |
| `favicon-16x16.png`, `favicon-32x32.png` | Raster favicons | Legacy / email |
| `preview.html` | Full brand sheet | Visual reference |

Rasters (`favicon.ico`, app-icon PNGs) are generated from the same vector by
`pnpm gen:icons` (`scripts/generate-icons.mjs`). Rerun it after changing the mark.

**Colors** — brass `#b0894c`, evergreen `#37685b`, ink `#2a2622`, paper `#faf9f5`
(dark variants: brass `#d2ab68`, evergreen `#6cab95`). The wordmark is **Fraunces**
(medium); these SVGs fall back to a serif stack if Fraunces isn't installed.

**Do** keep the clear space ≈ the coin's radius, and never recolor the brass to a
flat fill. **Don't** animate the favicon, app icons, or any dense/repeated instance.
