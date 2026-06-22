"use client";

import { useEffect } from "react";
import * as Sentry from "@sentry/nextjs";

import { BRAND } from "@/lib/seo";

/**
 * Last-resort error boundary. Catches errors thrown in the root layout itself,
 * where the normal `(app)/error.tsx` boundary can't reach. It replaces the whole
 * document — so `globals.css` and the app fonts are gone — which is why the
 * styles here are fully self-contained (scoped `<style>` + brand hex, system
 * serif, dark-mode via media query). `Sentry.captureException` no-ops when off.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <html lang="en">
      <body style={{ margin: 0 }}>
        <style>{`
          .wp-ge{--paper:${BRAND.paper};--fg:${BRAND.ink};--muted:#7c776e;--brass:${BRAND.brass};--primary:${BRAND.evergreen};
            min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;
            gap:1.25rem;padding:2rem;text-align:center;background:var(--paper);color:var(--fg);
            font-family:ui-sans-serif,system-ui,-apple-system,Segoe UI,sans-serif;}
          @media(prefers-color-scheme:dark){.wp-ge{--paper:${BRAND.paperDark};--fg:#ECEAE3;--muted:#a8a298;--brass:#d4b377;--primary:#6fb89e}}
          .wp-ge h1{font-family:Georgia,'Times New Roman',serif;font-weight:500;font-size:1.7rem;letter-spacing:-.01em;margin:0}
          .wp-ge .eyebrow{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:.66rem;letter-spacing:.18em;text-transform:uppercase;color:var(--muted)}
          .wp-ge .lede{margin:0;max-width:26rem;font-size:.9rem;line-height:1.6;color:var(--muted)}
          .wp-ge .stamp{display:inline-block;transform:rotate(-3deg);border:2px solid var(--brass);color:var(--brass);border-radius:6px;
            font-family:ui-monospace,monospace;font-weight:600;font-size:.7rem;letter-spacing:.12em;text-transform:uppercase;padding:.3rem .55rem;box-shadow:inset 0 0 0 3px var(--paper)}
          .wp-ge button{font:inherit;font-size:.85rem;cursor:pointer;border:0;border-radius:.6rem;background:var(--primary);color:#fff;padding:.6rem 1.1rem}
        `}</style>
        <main className="wp-ge">
          <span className="stamp">Misprint</span>
          <svg width="60" height="60" viewBox="0 0 48 48" fill="none" aria-hidden="true">
            <circle cx="24" cy="24" r="22.25" stroke="var(--brass)" strokeWidth="1.25" />
            <circle cx="24" cy="24" r="19" stroke="var(--brass)" strokeWidth="2.5" strokeDasharray="0.6 2.9" opacity="0.75" />
            <circle cx="24" cy="24" r="15.5" stroke="var(--fg)" strokeOpacity="0.25" strokeWidth="1" />
            <path d="M24 7.4 L25.9 10.6 L24 13.8 L22.1 10.6 Z" fill="var(--brass)" />
            <path d="M29 18.4 A 7.9 7.9 0 1 0 29 30.4" stroke="var(--primary)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <p className="eyebrow">Error · unexpected</p>
          <h1>Something slipped out of order</h1>
          <p className="lede">
            We hit an unexpected error. Your records are safe — try again in a moment.
          </p>
          <button type="button" onClick={reset}>
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
