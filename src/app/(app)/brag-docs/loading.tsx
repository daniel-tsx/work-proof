import { PageHeaderSkeleton } from "@/components/app/skeletons";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

// Mirrors the brag-docs list card grid (sm:2 / lg:3) so the swap-in doesn't jump
// from the generic stacked-list fallback.
export default function BragDocsLoading() {
  return (
    <div>
      <PageHeaderSkeleton />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Card key={i}>
            <CardHeader>
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="mt-1 h-3.5 w-28" />
            </CardHeader>
            <CardContent className="mt-auto flex items-center justify-between">
              <Skeleton className="h-5 w-20 rounded-full" />
              <Skeleton className="h-3 w-12" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
