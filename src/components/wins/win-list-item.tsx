import Link from "next/link";

import type { Win } from "@/db/schema";
import { Badge } from "@/components/ui/badge";
import { impactCategoryLabel } from "@/lib/constants";
import { formatDate } from "@/lib/format";

/** Compact one-line win row used in project / review-cycle detail lists. */
export function WinListItem({
  win,
}: {
  win: Pick<Win, "id" | "title" | "winDate" | "impactCategory">;
}) {
  return (
    <Link
      href={`/wins/${win.id}`}
      className="flex items-start justify-between gap-4 py-3 transition-colors hover:text-primary"
    >
      <div className="flex flex-col gap-1">
        <span className="font-medium leading-snug">{win.title}</span>
        <span className="text-xs text-muted-foreground">
          {formatDate(win.winDate)}
        </span>
      </div>
      <Badge variant="secondary" className="shrink-0">
        {impactCategoryLabel(win.impactCategory)}
      </Badge>
    </Link>
  );
}
