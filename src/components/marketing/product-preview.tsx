import { Sparkles, Trophy } from "lucide-react";

import { Badge } from "@/components/ui/badge";

const PREVIEW_WINS = [
  { title: "Reduced onboarding drop-off", category: "Customer impact", date: "Mar 12" },
  { title: "Unblocked a cross-team API integration", category: "Collaboration", date: "Feb 20" },
  { title: "Fixed a production performance issue", category: "Technical impact", date: "Apr 3" },
];

/** A non-interactive, stylized snapshot of the app for the landing hero. */
export function ProductPreview() {
  return (
    <div className="overflow-hidden rounded-2xl border bg-card shadow-xl shadow-black/5">
      <div className="flex items-center gap-1.5 border-b bg-muted/50 px-4 py-3">
        <span className="size-2.5 rounded-full bg-border" />
        <span className="size-2.5 rounded-full bg-border" />
        <span className="size-2.5 rounded-full bg-border" />
        <span className="ml-3 text-xs text-muted-foreground">
          WorkProof · Dashboard
        </span>
      </div>
      <div className="flex flex-col gap-4 p-5">
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "Total wins", value: "24" },
            { label: "This month", value: "5" },
            { label: "Top area", value: "Technical" },
          ].map((stat) => (
            <div key={stat.label} className="rounded-lg border bg-background p-3">
              <p className="text-xs text-muted-foreground">{stat.label}</p>
              <p className="mt-1 text-xl font-semibold tracking-tight">
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        <div className="rounded-lg border">
          <div className="flex items-center gap-2 border-b px-4 py-2.5 text-sm font-medium">
            <Trophy className="size-4 text-primary" />
            Recent wins
          </div>
          <ul className="divide-y">
            {PREVIEW_WINS.map((win) => (
              <li
                key={win.title}
                className="flex items-center justify-between gap-3 px-4 py-2.5"
              >
                <div className="flex flex-col">
                  <span className="text-sm font-medium leading-snug">
                    {win.title}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {win.date}
                  </span>
                </div>
                <Badge variant="secondary" className="shrink-0">
                  {win.category}
                </Badge>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex items-center justify-between rounded-lg bg-primary px-4 py-3 text-primary-foreground">
          <span className="flex items-center gap-2 text-sm font-medium">
            <Sparkles className="size-4" />
            Generate a brag doc
          </span>
          <span className="text-xs opacity-80">7 wins selected</span>
        </div>
      </div>
    </div>
  );
}
