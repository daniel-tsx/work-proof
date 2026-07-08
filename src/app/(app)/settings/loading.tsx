import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

// Mirrors the settings form (fielded card + Save) and the section cards below.
// The header has no action buttons, matching the real PageHeader — so the
// swap-in is shape-stable instead of the generic list-row fallback.
export default function SettingsLoading() {
  return (
    <div className="mx-auto max-w-2xl">
      {/* Header — eyebrow/title/description only, no actions. */}
      <div className="mb-8 flex flex-col gap-2.5">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-8 w-64 max-w-full" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>

      {/* Profile form. */}
      <Card>
        <CardContent className="flex flex-col gap-5">
          <div className="flex flex-col gap-1.5">
            <Skeleton className="h-3.5 w-16" />
            <Skeleton className="h-9 w-full" />
          </div>
          <div className="flex flex-col gap-1.5">
            <Skeleton className="h-3.5 w-14" />
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-3 w-56 max-w-full" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {[0, 1].map((i) => (
              <div key={i} className="flex flex-col gap-1.5">
                <Skeleton className="h-3.5 w-28" />
                <Skeleton className="h-9 w-full" />
              </div>
            ))}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {[0, 1].map((i) => (
              <div key={i} className="flex flex-col gap-1.5">
                <Skeleton className="h-3.5 w-32" />
                <Skeleton className="h-9 w-full" />
              </div>
            ))}
          </div>
          <div className="flex flex-col gap-1.5">
            <Skeleton className="h-3.5 w-32" />
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-3 w-72 max-w-full" />
          </div>
        </CardContent>
      </Card>

      <div className="mt-6 flex justify-end">
        <Skeleton className="h-9 w-28" />
      </div>

      {/* Section cards (password / data-privacy). */}
      {[0, 1].map((i) => (
        <Card key={i} className="mt-6">
          <CardHeader>
            <Skeleton className="h-5 w-40" />
            <Skeleton className="mt-1 h-4 w-48" />
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            <Skeleton className="h-3.5 w-full" />
            <Skeleton className="h-3.5 w-4/5" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
