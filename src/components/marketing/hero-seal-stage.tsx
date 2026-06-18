"use client";

import dynamic from "next/dynamic";
import { useState } from "react";

import { Seal } from "@/components/brand";
import { cn } from "@/lib/utils";
import { SealErrorBoundary } from "./seal-error-boundary";

/**
 * Flip to `true` once `public/models/seal.glb` exists (see
 * public/models/README.md). Until then the polished SVG seal renders with zero
 * 3D overhead. When enabled, the 3D model fades in over the SVG once loaded,
 * and any failure leaves the SVG in place.
 */
const HERO_3D_ENABLED = false;

const HeroSeal3D = dynamic(() => import("./hero-seal-3d"), { ssr: false });

function SvgSeal() {
  return (
    <div className="relative grid size-full place-items-center overflow-hidden rounded-full bg-card/40 shadow-archive">
      <Seal className="size-[78%]" />
      <span
        className="hs-sweep pointer-events-none absolute inset-y-0 left-0 w-1/3 -skew-x-12 bg-white/20 mix-blend-overlay"
        aria-hidden
      />
    </div>
  );
}

export function HeroSealStage() {
  const [ready, setReady] = useState(false);

  if (!HERO_3D_ENABLED) return <SvgSeal />;

  return (
    <div className="relative size-full">
      {!ready && <SvgSeal />}
      <div className={cn("absolute inset-0", !ready && "pointer-events-none opacity-0")}>
        <SealErrorBoundary fallback={null}>
          <HeroSeal3D onReady={() => setReady(true)} />
        </SealErrorBoundary>
      </div>
    </div>
  );
}
