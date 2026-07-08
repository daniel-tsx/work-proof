import { PageHeaderSkeleton } from "@/components/app/skeletons";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

// Guards the document editor (action row + title + tall content block) in the
// same max-w-3xl column so it doesn't inherit the list-grid segment skeleton.
export default function BragDocDetailLoading() {
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeaderSkeleton />
      <div className="mb-4">
        <Skeleton className="h-5 w-24 rounded-full" />
      </div>
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-end gap-2">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-9 w-24" />
          ))}
        </div>
        <Card>
          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Skeleton className="h-3.5 w-16" />
              <Skeleton className="h-9 w-full" />
            </div>
            <Skeleton className="h-9 w-48" />
            <Skeleton className="h-[28rem] w-full rounded-lg" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
