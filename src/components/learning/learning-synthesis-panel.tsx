"use client";

import { useState, useTransition } from "react";
import { Copy, Loader2, Sparkles, Wand2 } from "lucide-react";
import { toast } from "sonner";

import { synthesizeLearningAction } from "@/lib/actions/learning";
import type { LearningSynthesisResult } from "@/lib/ai";
import { ProUpgradeCard } from "@/components/billing/pro-upgrade-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type LinkedWin = { id: string; title: string };

export function LearningSynthesisPanel({
  entryId,
  canSynthesize,
  linkedWins,
}: {
  entryId: string;
  canSynthesize: boolean;
  linkedWins: LinkedWin[];
}) {
  const [result, setResult] = useState<LearningSynthesisResult | null>(null);
  const [source, setSource] = useState<"ai" | "rules" | null>(null);
  const [loading, startLoading] = useTransition();

  const titleById = new Map(linkedWins.map((w) => [w.id, w.title]));

  if (!canSynthesize) {
    return (
      <ProUpgradeCard
        title="Skill synthesis is Pro"
        description="Upgrade to turn your learning into a review-ready skill-growth statement, backed by the wins it produced. Logging learning stays free."
      />
    );
  }

  function run() {
    startLoading(async () => {
      const res = await synthesizeLearningAction(entryId);
      if (!res.ok) {
        toast.error(res.error ?? "Couldn't synthesize this entry.");
        return;
      }
      setResult(res.synthesis);
      setSource(res.source);
    });
  }

  async function copyStatement() {
    if (!result?.skillStatement) return;
    try {
      await navigator.clipboard.writeText(result.skillStatement);
      toast.success("Statement copied.");
    } catch {
      toast.error("Couldn't copy to clipboard.");
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Sparkles className="size-4 text-brass" />
          Skill synthesis
        </CardTitle>
        <CardDescription>
          Turn this learning into a skill-growth statement, backed by your wins —
          nothing is invented.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <div>
          <Button onClick={run} disabled={loading} variant="outline">
            {loading ? (
              <Loader2 className="animate-spin" data-icon="inline-start" />
            ) : (
              <Wand2 data-icon="inline-start" />
            )}
            Synthesize
          </Button>
        </div>

        {result && (
          <div className="flex flex-col gap-4">
            {result.skillStatement && (
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-3">
                  <span className="ledger-label">Skill statement</span>
                  <div className="flex items-center gap-2">
                    <Badge variant="brass" className="gap-1.5">
                      <Sparkles className="size-3" />
                      {source === "ai" ? "AI" : "Heuristic"}
                    </Badge>
                    <Button variant="ghost" size="sm" onClick={copyStatement}>
                      <Copy data-icon="inline-start" />
                      Copy
                    </Button>
                  </div>
                </div>
                <p className="leading-relaxed">{result.skillStatement}</p>
              </div>
            )}

            {result.themes.length > 0 && (
              <div className="flex flex-col gap-2">
                <span className="ledger-label">Themes</span>
                <div className="flex flex-wrap gap-1.5">
                  {result.themes.map((theme) => (
                    <Badge key={theme} variant="secondary">
                      {theme}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {result.evidenceWinIds.length > 0 && (
              <p className="text-sm text-muted-foreground">
                <span className="text-foreground">Proof in your wins: </span>
                {result.evidenceWinIds
                  .map((id) => titleById.get(id))
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            )}

            {result.nextSteps.length > 0 && (
              <div className="flex flex-col gap-1.5">
                <span className="ledger-label">Next steps</span>
                <ul className="flex flex-col gap-1.5 text-sm text-muted-foreground">
                  {result.nextSteps.map((step, i) => (
                    <li key={i} className="flex gap-2">
                      <span>•</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
