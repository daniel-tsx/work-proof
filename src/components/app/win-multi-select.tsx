"use client";

import { useMemo, useState } from "react";

import { impactCategoryLabel } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import { Input } from "@/components/ui/input";

export type LinkableWin = {
  id: string;
  title: string;
  winDate: string;
  impactCategory: string;
};

/**
 * Controlled checkbox list for linking wins to a goal or learning entry. Keeps
 * the stored value a plain `string[]` of win ids so validators/actions are
 * unchanged. A lightweight client-side filter keeps it usable with many wins.
 */
export function WinMultiSelect({
  wins,
  value,
  onChange,
}: {
  wins: LinkableWin[];
  value: string[];
  onChange: (next: string[]) => void;
}) {
  const [query, setQuery] = useState("");
  const selected = new Set(value);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return wins;
    return wins.filter((w) => w.title.toLowerCase().includes(q));
  }, [wins, query]);

  function toggle(id: string) {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    onChange([...next]);
  }

  if (wins.length === 0) {
    return (
      <Empty className="border border-dashed py-6">
        <EmptyHeader>
          <EmptyTitle>No wins to link yet</EmptyTitle>
          <EmptyDescription>
            Capture a few wins and you can connect them here as evidence.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <Input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Filter wins…"
        aria-label="Filter wins"
      />
      <ul className="flex max-h-64 flex-col gap-1 overflow-y-auto rounded-lg border p-1">
        {visible.length === 0 ? (
          <li className="px-2.5 py-3 text-sm text-muted-foreground">
            No wins match that filter.
          </li>
        ) : (
          visible.map((win) => (
            <li key={win.id}>
              <label
                htmlFor={`link-win-${win.id}`}
                className="flex cursor-pointer items-start gap-3 rounded-lg p-2.5 transition-colors hover:bg-muted/60 has-data-checked:bg-accent/50"
              >
                <Checkbox
                  id={`link-win-${win.id}`}
                  checked={selected.has(win.id)}
                  onCheckedChange={() => toggle(win.id)}
                  className="mt-0.5"
                />
                <div className="flex flex-1 flex-col gap-1">
                  <span className="font-medium leading-snug">{win.title}</span>
                  <span className="text-xs text-muted-foreground">
                    {formatDate(win.winDate)}
                  </span>
                </div>
                <Badge variant="secondary" className="shrink-0">
                  {impactCategoryLabel(win.impactCategory)}
                </Badge>
              </label>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
