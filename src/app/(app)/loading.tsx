import { PageHeaderSkeleton } from "@/components/app/skeletons";
import { Skeleton } from "@/components/ui/skeleton";

// Generic content/list skeleton — the default for every app route. The page
// shell (sidebar, header) stays; only this body slot is replaced while data
// loads. Dashboard overrides this with its own stat-card shape.
export default function AppLoading() {
  return (
    <div>
      <PageHeaderSkeleton />
      <div className="flex flex-col gap-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-20 w-full rounded-xl" />
        ))}
      </div>
    </div>
  );
}
