"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { FileText, Target, Trophy } from "lucide-react";

import { Seal } from "@/components/brand";
import { cn } from "@/lib/utils";

gsap.registerPlugin(useGSAP);

const CHIPS = [
  { icon: Trophy, label: "24 wins captured", className: "-left-3 top-[12%] sm:-left-6" },
  { icon: Target, label: "Promotion-ready", className: "-right-2 top-[42%] sm:-right-5" },
  { icon: FileText, label: "Brag doc · PDF", className: "left-[6%] -bottom-2" },
];

/**
 * The landing-hero centrepiece: an engraved seal that "stamps" into place on
 * load, then idles with a slow engine-turned spin, a light sweep, and a ring of
 * floating proof chips. This is also the placeholder for the 3D Meshy seal.
 */
export function HeroSeal() {
  const scope = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
        tl.from(".hs-ring", {
          scale: 0.55,
          autoAlpha: 0,
          duration: 0.9,
          stagger: 0.12,
        })
          .from(
            ".hs-seal",
            {
              scale: 1.55,
              rotate: -26,
              autoAlpha: 0,
              duration: 0.9,
              ease: "back.out(1.5)",
            },
            "-=0.55",
          )
          // the stamp press
          .to(
            ".hs-seal",
            {
              scaleY: 0.93,
              scaleX: 1.04,
              duration: 0.1,
              yoyo: true,
              repeat: 1,
              ease: "power1.inOut",
            },
            "-=0.05",
          )
          .from(
            ".hs-chip",
            { y: 18, autoAlpha: 0, duration: 0.6, stagger: 0.12 },
            "-=0.15",
          );

        // idle loops
        gsap.to(".hs-spin", { rotate: 360, duration: 64, repeat: -1, ease: "none" });
        gsap.to(".hs-seal", {
          y: -10,
          duration: 4.2,
          yoyo: true,
          repeat: -1,
          ease: "sine.inOut",
        });
        gsap.to(".hs-chip", {
          y: "-=7",
          duration: 3.4,
          yoyo: true,
          repeat: -1,
          ease: "sine.inOut",
          stagger: 0.5,
        });
        gsap.fromTo(
          ".hs-sweep",
          { xPercent: -180 },
          {
            xPercent: 220,
            duration: 2.2,
            repeat: -1,
            repeatDelay: 4,
            ease: "power2.inOut",
          },
        );
      });

      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set([".hs-ring", ".hs-seal", ".hs-chip"], {
          autoAlpha: 1,
          scale: 1,
          rotate: 0,
          y: 0,
        });
      });

      return () => mm.revert();
    },
    { scope },
  );

  return (
    <div
      ref={scope}
      className="relative mx-auto aspect-square w-full max-w-[26rem]"
    >
      {/* concentric backdrop rings */}
      <div className="hs-ring absolute inset-[6%] rounded-full ring-1 ring-border" />
      <div className="hs-ring absolute inset-[19%] rounded-full ring-1 ring-border/70" />
      <div className="hs-ring hs-spin absolute inset-0 rounded-full border border-dashed border-brass/40" />

      {/* the seal */}
      <div className="hs-seal absolute inset-[27%]">
        <div className="relative grid size-full place-items-center overflow-hidden rounded-full bg-card/40 shadow-archive">
          <Seal className="size-[78%]" />
          <span
            className="hs-sweep pointer-events-none absolute inset-y-0 left-0 w-1/3 -skew-x-12 bg-white/20 mix-blend-overlay"
            aria-hidden
          />
        </div>
      </div>

      {/* floating proof chips */}
      {CHIPS.map((chip) => (
        <div
          key={chip.label}
          className={cn(
            "hs-chip absolute flex items-center gap-1.5 rounded-full border border-border bg-card/90 px-3 py-1.5 text-xs font-medium shadow-archive backdrop-blur",
            chip.className,
          )}
        >
          <chip.icon className="size-3.5 text-brass" />
          {chip.label}
        </div>
      ))}
    </div>
  );
}
