"use client";

import {
  useRef,
  type ComponentType,
  type ElementType,
  type ReactNode,
  type Ref,
} from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

import { cn } from "@/lib/utils";

gsap.registerPlugin(useGSAP, ScrollTrigger);

type RevealProps = {
  children: ReactNode;
  className?: string;
  /** Element to render. Defaults to a div. */
  as?: ElementType;
  /** Delay before the reveal, in seconds. */
  delay?: number;
  /** Vertical travel distance, in px. */
  y?: number;
  duration?: number;
};

/**
 * Scroll-triggered reveal — a soft rise + fade as the element enters view.
 * Respects `prefers-reduced-motion` (content stays visible, no motion).
 */
export function Reveal({
  children,
  className,
  as: asTag = "div",
  delay = 0,
  y = 18,
  duration = 0.75,
}: RevealProps) {
  const ref = useRef<HTMLElement>(null);

  // Cast the polymorphic tag to a concrete component type. This keeps the public
  // `as` API while sidestepping the global JSX augmentation that @react-three/fiber
  // adds (which otherwise resolves intrinsic children/ref props to `never`).
  const Tag = asTag as unknown as ComponentType<{
    ref?: Ref<HTMLElement>;
    className?: string;
    children?: ReactNode;
  }>;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(ref.current, {
          autoAlpha: 0,
          y,
          duration,
          delay,
          ease: "power3.out",
          scrollTrigger: { trigger: ref.current, start: "top 88%" },
        });
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref} className={cn("wp-reveal", className)}>
      {children}
    </Tag>
  );
}
