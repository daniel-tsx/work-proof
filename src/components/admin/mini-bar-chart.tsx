import type { TimePoint } from "@/lib/admin/queries";
import { formatDate } from "@/lib/format";

/**
 * A compact, dependency-free bar chart for short daily series. Renders as a
 * server component — values are already aggregated upstream.
 */
export function MiniBarChart({ data }: { data: TimePoint[] }) {
  const max = Math.max(...data.map((d) => d.value), 1);

  return (
    <div className="flex h-24 items-stretch gap-1 border-b border-border">
      {data.map((point) => (
        <div
          key={point.date}
          className="flex flex-1 flex-col justify-end"
          title={`${formatDate(point.date)}: ${point.value}`}
        >
          <div
            className="rounded-t-sm bg-brass/70 transition-colors hover:bg-brass"
            style={{ height: `${(point.value / max) * 100}%` }}
            aria-hidden
          />
        </div>
      ))}
    </div>
  );
}
