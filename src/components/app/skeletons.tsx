import { Skeleton } from "@/components/ui/skeleton";

/**
 * Placeholder that mirrors <PageHeader> (eyebrow + title + description + actions)
 * so route-level `loading.tsx` files share one consistent header shape.
 */
export function PageHeaderSkeleton() {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex flex-col gap-2.5">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-8 w-64 max-w-full" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      <div className="flex shrink-0 flex-wrap gap-2">
        <Skeleton className="h-9 w-28" />
        <Skeleton className="h-9 w-28" />
      </div>
    </div>
  );
}
