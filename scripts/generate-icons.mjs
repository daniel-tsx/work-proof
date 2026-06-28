// Regenerates Cookd's raster icons from the ledger-seal mark.
// Vector source is inlined here (literal colors) so it stays in lock-step with
// <Seal> in src/components/brand.tsx and SEAL_SVG in src/lib/seo.ts. After
// changing the mark, rerun: `pnpm gen:icons`.
//
// Outputs:
//   src/app/favicon.ico            16 / 32 / 48, transparent (browser tab)
//   public/brand/favicon-16x16.png transparent export
//   public/brand/favicon-32x32.png transparent export
//   public/icon-192.png            paper tile, maskable-safe (PWA / Android)
//   public/icon-512.png            paper tile (PWA / Android)

import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const BRASS = "#b0894c";
const EVERGREEN = "#37685b";
const INK = "#2a2622";
const PAPER = "#faf9f5";

// The mark, drawn into a 48-unit box. `cx`,`cy` let it be re-centred for tiles.
const mark = (s, cx = 24, cy = 24) => `
  <g transform="translate(${cx - 24} ${cy - 24})">
    <circle cx="24" cy="24" r="21.5" fill="none" stroke="${BRASS}" stroke-width="1.5"/>
    <circle cx="24" cy="24" r="18" fill="none" stroke="${INK}" stroke-opacity="0.13" stroke-width="0.75"/>
    <path d="M17.6 16 H30.6" fill="none" stroke="${BRASS}" stroke-width="2.8" stroke-linecap="round"/>
    <path d="M17.6 16 V32" fill="none" stroke="${EVERGREEN}" stroke-width="2.8" stroke-linecap="round"/>
    <path d="M17.6 32 H29.8" fill="none" stroke="${EVERGREEN}" stroke-width="2.8" stroke-linecap="round"/>
    <path d="M21 21.4 H29.2" fill="none" stroke="${EVERGREEN}" stroke-width="1.9" stroke-linecap="round" opacity="0.5"/>
    <path d="M21 25.8 H25.6" fill="none" stroke="${EVERGREEN}" stroke-width="1.9" stroke-linecap="round" opacity="0.4"/>
  </g>`;

// Transparent favicon: the coin fills the frame.
const faviconSvg = (size) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 48 48">${mark(48)}</svg>`;

// App tile: full-bleed paper, mark held inside the maskable safe zone (~64%).
const tileSvg = (size) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 100 100">
     <rect width="100" height="100" rx="22" fill="${PAPER}"/>
     <g transform="translate(20 20) scale(1.25)">${mark(48)}</g>
   </svg>`;

const png = (svg) => sharp(Buffer.from(svg)).png().toBuffer();

// PNG-embedded .ico container (one ICONDIRENTRY + PNG body per size).
function buildIco(entries) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(entries.length, 4);
  const dir = Buffer.alloc(16 * entries.length);
  let offset = 6 + 16 * entries.length;
  entries.forEach((e, i) => {
    const o = i * 16;
    dir.writeUInt8(e.size >= 256 ? 0 : e.size, o);
    dir.writeUInt8(e.size >= 256 ? 0 : e.size, o + 1);
    dir.writeUInt16LE(1, o + 4);
    dir.writeUInt16LE(32, o + 6);
    dir.writeUInt32LE(e.buffer.length, o + 8);
    dir.writeUInt32LE(offset, o + 12);
    offset += e.buffer.length;
  });
  return Buffer.concat([header, dir, ...entries.map((e) => e.buffer)]);
}

async function main() {
  await mkdir(join(root, "public/brand"), { recursive: true });

  const ico = buildIco(
    await Promise.all(
      [16, 32, 48].map(async (size) => ({ size, buffer: await png(faviconSvg(size)) })),
    ),
  );
  await writeFile(join(root, "src/app/favicon.ico"), ico);

  await writeFile(join(root, "public/brand/favicon-16x16.png"), await png(faviconSvg(16)));
  await writeFile(join(root, "public/brand/favicon-32x32.png"), await png(faviconSvg(32)));
  await writeFile(join(root, "public/icon-192.png"), await png(tileSvg(192)));
  await writeFile(join(root, "public/icon-512.png"), await png(tileSvg(512)));

  console.log("icons written: favicon.ico, favicon-16/32, icon-192/512");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
