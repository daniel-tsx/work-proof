# Hero 3D seal — Meshy asset

Status: **planned** — drop the generated model here to activate the 3D hero.

The landing hero (`src/components/marketing/hero-seal.tsx`) shows an animated
**SVG** seal by default. When a 3D model is present it can render that instead,
via `src/components/marketing/hero-seal-3d.tsx`.

## How to activate

1. Generate the model in [Meshy](https://www.meshy.ai) (prompt + settings below).
2. Export as **GLB** and save it here as `public/models/seal.glb`.
3. In `src/components/marketing/hero-seal-stage.tsx`, set
   `HERO_3D_ENABLED = true`.
4. Run `pnpm dev` and check the hero. Expect a quick tuning pass on
   camera/scale/lighting in `hero-seal-3d.tsx` for the specific model.

## Meshy prompt (Text-to-3D)

> A circular antique brass medallion / wax-style proof seal, viewed front-on.
> A finely notched engine-turned outer ring in polished brass, a thin inner
> keyline, and a serif capital letter "W" monogram embossed in the centre. A
> small four-point star jewel at the top. Premium, editorial, heirloom
> stationery feel. Clean studio lighting, subtle metallic reflections.

**Settings**

- Art style: **Realistic**
- Material: **PBR** (metallic brass / gold)
- Polycount: **Low–Medium** (it's a small hero element)
- Topology: Triangle or Quad — either is fine for display
- Format: **GLB** (embedded textures)
- Symmetry: **On** (it's radially symmetric)

## Notes

- Keep the file reasonably small (ideally < ~3 MB) — it loads on the marketing
  landing. Decimate in Meshy if needed.
- The loader lights the model with plain lights (no network HDR) so it works
  offline. If the brass looks flat, we can add an environment map.
- Colours should echo the design tokens: evergreen `--primary` + brass
  `--brass` (see `src/app/globals.css`).
