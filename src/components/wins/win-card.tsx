import Link from "next/link";
import { Link2 } from "lucide-react";

import type { Win } from "@/db/schema";
import { StrengthDots } from "@/components/wins/strength-dots";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { impactCategoryLabel } from "@/lib/constants";
import { formatDate } from "@/lib/format";

type WinWithProject = Win & {
  project: { id: string; name: string } | null;
};

export function WinCard({ win }: { win: WinWithProject }) {
  const summary = win.impactSummary || win.result || win.situation;

  return (
    <Card className="relative transition-all hover:-translate-y-0.5 hover:shadow-lg hover:ring-brass/30">
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <CardTitle className="leading-snug">
            {/* Stretched link — the whole card navigates, matching the hover lift. */}
            <Link
              href={`/wins/${win.id}`}
              className="after:absolute after:inset-0 hover:text-primary"
            >
              {win.title}
            </Link>
          </CardTitle>
          <Badge variant="secondary" className="shrink-0">
            {impactCategoryLabel(win.impactCategory)}
          </Badge>
        </div>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
          <span>{formatDate(win.winDate)}</span>
          {win.project && (
            <>
              <span aria-hidden>·</span>
              <span>{win.project.name}</span>
            </>
          )}
          {win.strengthScore ? (
            <>
              <span aria-hidden>·</span>
              <StrengthDots value={win.strengthScore} />
            </>
          ) : null}
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {summary && (
          <p className="line-clamp-2 text-sm text-muted-foreground">{summary}</p>
        )}
        {(win.skills.length > 0 || win.evidenceLinks.length > 0) && (
          <div className="flex flex-wrap items-center gap-1.5">
            {win.skills.slice(0, 4).map((skill) => (
              <Badge key={skill} variant="outline">
                {skill}
              </Badge>
            ))}
            {win.evidenceLinks.length > 0 && (
              <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                <Link2 className="size-3" />
                {win.evidenceLinks.length} link
                {win.evidenceLinks.length === 1 ? "" : "s"}
              </span>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
