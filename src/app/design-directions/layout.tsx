import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "Design directions",
    template: "%s · Design directions · Cookd",
  },
  // Internal design prototypes — never index, never surface in search.
  robots: { index: false, follow: false },
};

/**
 * Isolated stage for landing-page design-direction prototypes. Deliberately
 * outside the (marketing) group so prototypes don't inherit the production
 * header/footer — each direction ships its own chrome.
 */
export default function DesignDirectionsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="min-h-svh bg-background">{children}</div>;
}
