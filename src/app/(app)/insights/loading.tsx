import { InsightsPageHeader } from "@/components/insights/page-header";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

// Mirrors the Insights layout — the summary ledger band, the full-width trend
// card, and the 2-col chart grid — so the swap-in doesn't jump from a generic
// stacked list. The header is the real one, not a placeholder: none of it
// depends on user data, so the destination is legible before the charts land.
// /insights has no child routes, so this boundary only ever covers this page.
export default function InsightsLoading() {
  return (
    <div>
      <InsightsPageHeader />

      {/* Summary ledger band. */}
      <Card className="overflow-hidden">
        <CardContent className="grid gap-6 px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:items-center">
          <div className="flex flex-col gap-2.5">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-12 w-24" />
            <Skeleton className="h-4 w-56 max-w-full" />
          </div>
          <div className="grid grid-cols-1 gap-4 border-t pt-5 sm:grid-cols-3 sm:divide-x sm:divide-border sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex flex-col gap-2">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-6 w-12" />
                <Skeleton className="h-3 w-24" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Trend chart. */}
      <Card className="mt-6">
        <CardHeader className="flex-row items-start justify-between gap-3">
          <div className="flex flex-col gap-1.5">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-4 w-56 max-w-full" />
          </div>
          <Skeleton className="h-6 w-32 rounded-full" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-40 w-full rounded-lg" />
          <div className="mt-2 flex justify-between">
            {Array.from({ length: 12 }).map((_, i) => (
              <Skeleton key={i} className="h-2.5 w-5" />
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Chart grid: Evidence strength + Impact by category. */}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {[0, 1].map((i) => (
          <Card key={i}>
            <CardHeader className="flex flex-col gap-1.5">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-4 w-48 max-w-full" />
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-4/5" />
              <Skeleton className="h-4 w-3/5" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
