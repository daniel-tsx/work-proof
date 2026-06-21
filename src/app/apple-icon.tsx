import { ImageResponse } from "next/og";

import { BRAND, SEAL_SVG } from "@/lib/seo";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Apple touch icon — the seal on the warm paper background. iOS rounds it. */
export default function AppleIcon() {
  const seal = `data:image/svg+xml;base64,${Buffer.from(SEAL_SVG).toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: BRAND.paper,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img width={132} height={132} src={seal} alt="" />
      </div>
    ),
    { ...size },
  );
}
