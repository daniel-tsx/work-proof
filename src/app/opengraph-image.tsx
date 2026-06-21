import { ImageResponse } from "next/og";

import { BRAND, SEAL_SVG } from "@/lib/seo";

export const alt =
  "Cookd — keep the receipts on your best work. A private record of your work wins, turned into review drafts, promotion cases, and resume bullets.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * Social-share card (Open Graph + Twitter fall back to this). On-brand
 * "editorial archive" look: warm paper, brass hairline frame, the engraved
 * seal, and a clear value line. Uses the bundled default font for robustness —
 * no network font fetch — so the build can't fail on it.
 */
export default function OpengraphImage() {
  const seal = `data:image/svg+xml;base64,${Buffer.from(SEAL_SVG).toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: BRAND.paper,
          padding: "64px 72px",
          position: "relative",
        }}
      >
        {/* Brass hairline frame — the "official record" cue */}
        <div
          style={{
            position: "absolute",
            top: 26,
            left: 26,
            right: 26,
            bottom: 26,
            border: "1px solid rgba(176,137,76,0.35)",
            borderRadius: 18,
            display: "flex",
          }}
        />

        {/* Brand lockup */}
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img width={76} height={76} src={seal} alt="" />
          <div style={{ display: "flex", fontSize: 46, color: BRAND.ink, letterSpacing: -1 }}>
            Cookd
          </div>
        </div>

        {/* Value proposition */}
        <div style={{ display: "flex", flexDirection: "column", gap: 22, maxWidth: 1000 }}>
          <div
            style={{
              display: "flex",
              fontSize: 74,
              lineHeight: 1.04,
              color: BRAND.ink,
              letterSpacing: -2,
            }}
          >
            Keep the receipts on your best work
          </div>
          <div style={{ display: "flex", fontSize: 30, lineHeight: 1.4, color: "#5c554d", maxWidth: 880 }}>
            Capture your work wins, then turn them into review drafts, promotion
            cases, and resume bullets — with AI that only ever uses what you
            actually did.
          </div>
        </div>

        {/* Footer */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ display: "flex", height: 1, backgroundColor: "rgba(176,137,76,0.5)" }} />
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: 22,
              color: "#6b645b",
            }}
          >
            <div style={{ display: "flex" }}>An Eastbase Studio product</div>
            <div style={{ display: "flex", color: BRAND.evergreen }}>www.cookd.work</div>
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
