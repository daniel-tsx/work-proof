import { ImageResponse } from "next/og";

import { BRAND, SEAL_SVG } from "@/lib/seo";

export const alt =
  "Cookd — two minutes now, a promotion case in December. A private work memory that turns kept wins into review drafts, promotion cases, and resume bullets.";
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

        {/* Value proposition — the landing hero's year-kept hook */}
        <div style={{ display: "flex", flexDirection: "column", gap: 22, maxWidth: 1010 }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: 66,
              lineHeight: 1.08,
              color: BRAND.ink,
              letterSpacing: -2,
            }}
          >
            <div style={{ display: "flex" }}>Two minutes now.</div>
            <div style={{ display: "flex" }}>A promotion case in December.</div>
          </div>
          <div style={{ display: "flex", fontSize: 29, lineHeight: 1.4, color: "#5c554d", maxWidth: 900 }}>
            Cookd is your private work memory — wins kept when they happen,
            turned into review drafts, promotion cases, and resume bullets.
          </div>
        </div>

        {/* Footer — the year line (the landing's spine motif), then the credit */}
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ display: "flex", position: "relative", height: 42 }}>
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                bottom: 5,
                height: 1,
                backgroundColor: "rgba(176,137,76,0.5)",
                display: "flex",
              }}
            />
            {(
              [
                ["FEBRUARY", "flex-start"],
                ["JULY", "center"],
                ["DECEMBER", "flex-end"],
              ] as const
            ).map(([month, align]) => (
              <div
                key={month}
                style={{
                  display: "flex",
                  flex: 1,
                  flexDirection: "column",
                  alignItems: align,
                  gap: 9,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    fontSize: 16,
                    letterSpacing: 2.5,
                    color: "#8a8378",
                  }}
                >
                  {month}
                </div>
                <div
                  style={{
                    display: "flex",
                    width: 11,
                    height: 11,
                    borderRadius: 999,
                    border: `2px solid ${BRAND.brass}`,
                    backgroundColor: BRAND.paper,
                  }}
                />
              </div>
            ))}
          </div>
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
