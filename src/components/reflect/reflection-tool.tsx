"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { FileText, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { createGeneratedDoc } from "@/lib/actions/generated-docs";
import { impactCategoryLabel, type WritingTone } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import { Separator } from "@/components/ui/separator";

type ReflectWin = {
  id: string;
  title: string;
  winDate: string;
  impactCategory: string;
  projectName: string | null;
};

export function ReflectionTool({
  wins,
  sevenDaysAgo,
  thirtyDaysAgo,
  today,
  defaultTone,
}: {
  wins: ReflectWin[];
  sevenDaysAgo: string;
  thirtyDaysAgo: string;
  today: string;
  defaultTone: WritingTone;
}) {
  const router = useRouter();
  const [period, setPeriod] = useState<"7" | "30">("7");
  const [pending, startTransition] = useTransition();

  const from = period === "7" ? sevenDaysAgo : thirtyDaysAgo;
  const visible = useMemo(
    () => wins.filter((w) => w.winDate >= from),
    [wins, from],
  );

  function generate() {
    startTransition(async () => {
      const res = await createGeneratedDoc({
        origin: "reflection",
        title: `Update — ${formatDate(from)} to ${formatDate(today)}`,
        format: "status-update" as never,
        tone: defaultTone as never,
        selectedWinIds: visible.map((w) => w.id),
        dateRangeStart: from,
        dateRangeEnd: today,
      });
      if (!res.ok) {
        toast.error(res.error ?? "Could not generate the update.");
        return;
      }
      toast.success(
        res.source === "ai"
          ? "Update drafted with AI."
          : "Update drafted from your wins.",
      );
      router.push(`/brag-docs/${res.id}`);
    });
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-1.5">
            <CardTitle className="text-base">What you&rsquo;ve kept</CardTitle>
            <CardDescription>
              Review recent wins, then turn them into a manager-ready update in one
              click.
            </CardDescription>
          </div>
          <div
            role="group"
            aria-label="Reflection window"
            className="inline-flex w-fit rounded-lg border p-0.5"
          >
            <Button
              type="button"
              variant={period === "7" ? "secondary" : "ghost"}
              size="sm"
              aria-pressed={period === "7"}
              disabled={pending}
              onClick={() => setPeriod("7")}
            >
              Last 7 days
            </Button>
            <Button
              type="button"
              variant={period === "30" ? "secondary" : "ghost"}
              size="sm"
              aria-pressed={period === "30"}
              disabled={pending}
              onClick={() => setPeriod("30")}
            >
              Last 30 days
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        {visible.length === 0 ? (
          <Empty className="border-0 py-6">
            <EmptyHeader>
              <EmptyTitle>Nothing logged in this window</EmptyTitle>
              <EmptyDescription>
                Capture a win — even a small one — and it&rsquo;ll show up here.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <>
            <ul className="flex flex-col">
              {visible.map((win, i) => (
                <li key={win.id}>
                  {i > 0 && <Separator />}
                  <div className="flex items-start justify-between gap-4 py-3">
                    <div className="flex flex-col gap-1">
                      <span className="font-medium leading-snug">
                        {win.title}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {win.projectName ? `${win.projectName} · ` : ""}
                        {formatDate(win.winDate)}
                      </span>
                    </div>
                    <Badge variant="secondary" className="shrink-0">
                      {impactCategoryLabel(win.impactCategory)}
                    </Badge>
                  </div>
                </li>
              ))}
            </ul>

            <div className="flex justify-end">
              <Button onClick={generate} disabled={pending}>
                {pending ? (
                  <Loader2 className="animate-spin" data-icon="inline-start" />
                ) : (
                  <FileText data-icon="inline-start" />
                )}
                Generate update ({visible.length})
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
