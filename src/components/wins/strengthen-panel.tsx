"use client";

import { useState, useTransition } from "react";
import { Check, ListChecks, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { applyWinSuggestion, coachWinAction } from "@/lib/actions/wins";
import type { CoachResult } from "@/lib/ai";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export function StrengthenPanel({ winId }: { winId: string }) {
  const [coaching, setCoaching] = useState<CoachResult | null>(null);
  const [source, setSource] = useState<"ai" | "rules" | null>(null);
  const [loading, startLoading] = useTransition();
  const [applying, startApplying] = useTransition();

  function run() {
    startLoading(async () => {
      const res = await coachWinAction(winId);
      if (!res.ok) {
        toast.error(res.error ?? "Couldn't analyze this win.");
        return;
      }
      setCoaching(res.coaching);
      setSource(res.source);
    });
  }

  function apply(patch: Parameters<typeof applyWinSuggestion>[1], label: string) {
    startApplying(async () => {
      const res = await applyWinSuggestion(winId, patch);
      if (!res.ok) {
        toast.error(res.error ?? "Couldn't apply that suggestion.");
        return;
      }
      toast.success(`${label} applied.`);
    });
  }

  const star = coaching?.starRewrite;
  const hasStar = Boolean(star && (star.situation || star.action || star.result));

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-col gap-1.5">
            <CardTitle className="flex items-center gap-2 text-base">
              <Sparkles className="size-4 text-brass" />
              Strengthen this win
            </CardTitle>
            <CardDescription>
              Get grounded suggestions to sharpen the wording and spot what&rsquo;s
              missing. Nothing is invented — you choose what to apply.
            </CardDescription>
          </div>
          {source && (
            <Badge variant="secondary" className="shrink-0">
              {source === "ai" ? "AI" : "Suggestions"}
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        {!coaching ? (
          <div>
            <Button onClick={run} disabled={loading}>
              {loading ? (
                <Loader2 className="animate-spin" data-icon="inline-start" />
              ) : (
                <Sparkles data-icon="inline-start" />
              )}
              Strengthen with AI
            </Button>
          </div>
        ) : (
          <>
            {coaching.suggestedSummary && (
              <div className="flex flex-col gap-2">
                <span className="ledger-label">
                  Sharper summary
                </span>
                <p className="leading-relaxed">{coaching.suggestedSummary}</p>
                <div>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={applying}
                    onClick={() =>
                      apply({ impactSummary: coaching.suggestedSummary }, "Summary")
                    }
                  >
                    <Check data-icon="inline-start" />
                    Apply summary
                  </Button>
                </div>
              </div>
            )}

            {hasStar && star && (
              <>
                <Separator />
                <div className="flex flex-col gap-3">
                  <span className="ledger-label">
                    Tightened narrative
                  </span>
                  {star.situation && (
                    <p className="text-sm leading-relaxed">
                      <span className="text-muted-foreground">Situation: </span>
                      {star.situation}
                    </p>
                  )}
                  {star.action && (
                    <p className="text-sm leading-relaxed">
                      <span className="text-muted-foreground">Action: </span>
                      {star.action}
                    </p>
                  )}
                  {star.result && (
                    <p className="text-sm leading-relaxed">
                      <span className="text-muted-foreground">Result: </span>
                      {star.result}
                    </p>
                  )}
                  <div>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={applying}
                      onClick={() =>
                        apply(
                          {
                            situation: star.situation,
                            action: star.action,
                            result: star.result,
                          },
                          "Narrative",
                        )
                      }
                    >
                      <Check data-icon="inline-start" />
                      Apply narrative
                    </Button>
                  </div>
                </div>
              </>
            )}

            {coaching.missing.length > 0 && (
              <>
                <Separator />
                <div className="flex flex-col gap-2">
                  <span className="flex items-center gap-2 ledger-label">
                    <ListChecks className="size-4" />
                    What would make it stronger
                  </span>
                  <ul className="flex flex-col gap-1.5 text-sm">
                    {coaching.missing.map((item, i) => (
                      <li key={i} className="flex gap-2">
                        <span className="text-muted-foreground">•</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </>
            )}

            {coaching.questions.length > 0 && (
              <>
                <Separator />
                <div className="flex flex-col gap-2">
                  <span className="ledger-label">
                    Questions to answer
                  </span>
                  <ul className="flex flex-col gap-1.5 text-sm text-muted-foreground">
                    {coaching.questions.map((q, i) => (
                      <li key={i} className="flex gap-2">
                        <span>•</span>
                        <span>{q}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </>
            )}

            {!coaching.suggestedSummary &&
              !hasStar &&
              coaching.missing.length === 0 &&
              coaching.questions.length === 0 && (
                <p className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Check className="size-4 shrink-0 text-brass" />
                  This win already reads strong — nothing to sharpen right now.
                </p>
              )}

            <div>
              <Button variant="ghost" size="sm" onClick={run} disabled={loading}>
                {loading ? (
                  <Loader2 className="animate-spin" data-icon="inline-start" />
                ) : null}
                Re-run
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
