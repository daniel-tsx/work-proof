import { PageHeaderSkeleton } from "@/components/app/skeletons";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

// Mirrors the /wins body — the filter bar, a month-section header with its
// brass stop + rule, and the responsive card grid — so the swap-in is
// shape-stable instead of the generic stacked-list fallback.
export default function WinsLoading() {
  return (
    <div>
      <PageHeaderSkeleton />

      {/* Filter bar: search + select row + date range. */}
      <div className="mb-6 flex flex-col gap-3">
        <Skeleton className="h-9 w-full rounded-md" />
        <div className="flex flex-wrap gap-2">
          <Skeleton className="h-9 w-32" />
          <Skeleton className="h-9 w-32" />
          <Skeleton className="h-9 w-32" />
          <Skeleton className="h-9 w-36" />
          <Skeleton className="h-9 w-36" />
        </div>
      </div>

      {/* One month section: brass-stop header + rule, then the card grid. */}
      <section>
        <div className="mb-4 flex items-center gap-4">
          <div className="flex shrink-0 items-center gap-3">
            <span
              className="size-2.5 shrink-0 rounded-full border-2 border-brass bg-background"
              aria-hidden
            />
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-3 w-16" />
          </div>
          <span className="rule-brass flex-1" aria-hidden />
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i}>
              <CardHeader>
                <div className="flex items-start justify-between gap-3">
                  <Skeleton className="h-5 w-3/5" />
                  <Skeleton className="h-5 w-16 rounded-full" />
                </div>
                <Skeleton className="mt-1 h-3 w-2/5" />
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-4/5" />
                <div className="flex gap-1.5">
                  <Skeleton className="h-5 w-14 rounded-full" />
                  <Skeleton className="h-5 w-14 rounded-full" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
