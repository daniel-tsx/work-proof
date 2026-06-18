"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

type CounterProps = {
  value: number;
  className?: string;
  prefix?: string;
  /** e.g. " wk", "%", "+" */
  suffix?: string;
  duration?: number;
};

/**
 * A number that ticks up from zero as it scrolls into view.
 * SSR-renders the final value, then animates on the client.
 */
export function Counter({
  value,
  className,
  prefix = "",
  suffix = "",
  duration = 1.4,
}: CounterProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const node = ref.current;
      if (!node) return;
      const setText = (n: number) => {
        node.textContent = `${prefix}${Math.round(n)}${suffix}`;
      };

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const counter = { v: 0 };
        setText(0);
        gsap.to(counter, {
          v: value,
          duration,
          ease: "power2.out",
          scrollTrigger: { trigger: node, start: "top 92%" },
          onUpdate: () => setText(counter.v),
        });
      });
      mm.add("(prefers-reduced-motion: reduce)", () => setText(value));
      return () => mm.revert();
    },
    { scope: ref, dependencies: [value] },
  );

  return (
    <span ref={ref} className={className}>
      {`${prefix}${value}${suffix}`}
    </span>
  );
}
