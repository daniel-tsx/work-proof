"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { ArrowRight, Loader2, Sparkles, Wand2 } from "lucide-react";
import { toast } from "sonner";

import { draftWin } from "@/lib/actions/wins";
import type { WinInput } from "@/lib/validators/win";
import { WinForm } from "@/components/wins/win-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";

type Option = { id: string; name: string };

export function QuickCapture({
  projects,
  cycles,
}: {
  projects: Option[];
  cycles: Option[];
}) {
  const [text, setText] = useState("");
  const [draft, setDraft] = useState<Partial<WinInput> | null>(null);
  const [source, setSource] = useState<"ai" | "heuristic" | null>(null);
  const [pending, startTransition] = useTransition();

  function handleDraft() {
    startTransition(async () => {
      const res = await draftWin({ text });
      if (!res.ok) {
        toast.error(
          res.error ?? "Couldn't draft from that. Try editing the text.",
        );
        return;
      }
      setDraft(res.draft);
      setSource(res.source);
      toast.success(
        res.source === "ai"
          ? "Drafted with AI — review every field before saving."
          : "Drafted from your note — fill in the details and save.",
      );
    });
  }

  if (draft) {
    return (
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <Badge variant="brass" className="gap-1.5">
            <Sparkles className="size-3.5" />
            {source === "ai" ? "Drafted with AI" : "Drafted from your note"}
          </Badge>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setDraft(null);
              setSource(null);
            }}
          >
            Start over
          </Button>
        </div>
        <WinForm projects={projects} cycles={cycles} draft={draft} />
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">
          What did you cook? Paste the note.
        </CardTitle>
        <CardDescription>
          Drop in a Slack message, a standup line, a PR description, or a quick
          brain-dump. We&rsquo;ll turn it into a draft you can review and edit —
          nothing is invented, and nothing is saved until you say so.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <Field>
          <FieldLabel htmlFor="capture">Your note</FieldLabel>
          <Textarea
            id="capture"
            rows={8}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="e.g. Spent two days pairing with on-call to track down the checkout timeout — turned out to be a connection-pool leak. Shipped a fix, latency back to normal, and wrote a runbook so the next person isn't stuck."
          />
          <FieldDescription>
            The more context you give, the better the draft.
          </FieldDescription>
        </Field>
        <div className="flex justify-end">
          <Button
            onClick={handleDraft}
            disabled={pending || text.trim().length === 0}
          >
            {pending ? (
              <Loader2 className="animate-spin" data-icon="inline-start" />
            ) : (
              <Wand2 data-icon="inline-start" />
            )}
            Draft win
          </Button>
        </div>
        <Link
          href="/wins/backfill"
          className="inline-flex items-center gap-1 self-center text-sm text-muted-foreground underline-offset-4 hover:text-primary hover:underline"
        >
          Have a lot to add? Catch up your archive
          <ArrowRight className="size-3.5" />
        </Link>
      </CardContent>
    </Card>
  );
}
