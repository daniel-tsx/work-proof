import { PageHeaderSkeleton } from "@/components/app/skeletons";
import { Skeleton } from "@/components/ui/skeleton";

// Dashboard-specific skeleton: the overview ledger band over the content grid,
// matching the real page so the swap-in is shape-free.
export default function DashboardLoading() {
  return (
    <div>
      <PageHeaderSkeleton />
      <Skeleton className="h-40 rounded-xl" />
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Skeleton className="h-80 rounded-xl lg:col-span-2" />
        <div className="flex flex-col gap-6">
          <Skeleton className="h-40 rounded-xl" />
          <Skeleton className="h-40 rounded-xl" />
        </div>
      </div>
    </div>
  );
}
