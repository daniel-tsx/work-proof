import { PageHeaderSkeleton } from "@/components/app/skeletons";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";

// Mirrors the reflection tool — a single Card with a segmented-toggle header, a
// list of win rows, and a right-aligned generate action — in the same
// max-w-3xl column as the page so the swap-in is shape-stable.
export default function ReflectLoading() {
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeaderSkeleton />
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-1.5">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-4 w-64 max-w-full" />
            </div>
            <Skeleton className="h-9 w-48 rounded-lg" />
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          <div className="flex flex-col">
            {[0, 1, 2].map((i) => (
              <div key={i}>
                {i > 0 && <Separator />}
                <div className="flex items-start justify-between gap-4 py-3">
                  <div className="flex flex-col gap-1.5">
                    <Skeleton className="h-4 w-56 max-w-[60vw]" />
                    <Skeleton className="h-3 w-32" />
                  </div>
                  <Skeleton className="h-5 w-24 rounded-full" />
                </div>
              </div>
            ))}
          </div>
          <div className="flex justify-end">
            <Skeleton className="h-9 w-40" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
