import { PageHeader } from "@/components/app/page-header";

/**
 * The Insights header is the same on every render — no user data in it. Shared
 * by `page.tsx` and `loading.tsx` so the destination is recognizable the
 * instant the route opens, and so the two can't drift apart.
 */
export function InsightsPageHeader() {
  return (
    <PageHeader
      eyebrow="Analysis"
      title="Insights"
      description="Patterns in your impact — themes, cadence, and where your evidence is strong or thin."
    />
  );
}
