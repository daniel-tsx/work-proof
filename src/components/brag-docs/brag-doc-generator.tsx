"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { createGeneratedDoc } from "@/lib/actions/generated-docs";
import {
  DOC_FORMATS,
  IMPACT_CATEGORIES,
  WRITING_TONES,
  docFormatLabel,
  impactCategoryLabel,
  type WritingTone,
} from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { DatePickerField } from "@/components/app/form-date-picker";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type CandidateWin = {
  id: string;
  title: string;
  winDate: string;
  impactCategory: string;
  projectId: string | null;
  projectName: string | null;
};

type Option = { value: string; label: string };

function PlainSelect({
  value,
  onValueChange,
  options,
  placeholder,
}: {
  value: string;
  onValueChange: (v: string | null) => void;
  options: readonly Option[];
  placeholder?: string;
}) {
  return (
    <Select items={options as Option[]} value={value} onValueChange={onValueChange}>
      <SelectTrigger className="w-full">
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}

export function BragDocGenerator({
  wins,
  projects,
  defaultTone,
  preselected,
}: {
  wins: CandidateWin[];
  projects: { id: string; name: string }[];
  defaultTone: WritingTone;
  preselected: string[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const [format, setFormat] = useState<string>(DOC_FORMATS[0].value);
  const [tone, setTone] = useState<string>(defaultTone);
  const [title, setTitle] = useState<string>(
    `${docFormatLabel(DOC_FORMATS[0].value)} — ${formatDate(
      new Date().toISOString().slice(0, 10),
    )}`,
  );
  const [projectFilter, setProjectFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [selected, setSelected] = useState<Set<string>>(
    new Set(preselected.filter((id) => wins.some((w) => w.id === id))),
  );

  const visible = useMemo(
    () =>
      wins.filter(
        (w) =>
          (projectFilter === "all" || w.projectId === projectFilter) &&
          (categoryFilter === "all" || w.impactCategory === categoryFilter) &&
          (!from || w.winDate >= from) &&
          (!to || w.winDate <= to),
      ),
    [wins, projectFilter, categoryFilter, from, to],
  );

  // Selected wins the current filters hide — the button count can exceed the
  // checked boxes in view, so surface the gap.
  const hiddenSelectedCount =
    selected.size - visible.filter((w) => selected.has(w.id)).length;

  const allVisibleSelected =
    visible.length > 0 && visible.every((w) => selected.has(w.id));

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleAllVisible() {
    setSelected((prev) => {
      const next = new Set(prev);
      if (allVisibleSelected) visible.forEach((w) => next.delete(w.id));
      else visible.forEach((w) => next.add(w.id));
      return next;
    });
  }

  function handleGenerate() {
    startTransition(async () => {
      const res = await createGeneratedDoc({
        origin: "brag-doc",
        title: title.trim() || docFormatLabel(format),
        format: format as never,
        tone: tone as never,
        selectedWinIds: [...selected],
        dateRangeStart: from,
        dateRangeEnd: to,
      });
      if (!res.ok) {
        toast.error(res.error ?? "Could not generate the document.");
        return;
      }
      toast.success(
        res.source === "ai"
          ? "Draft generated with AI."
          : "Draft generated from your wins.",
      );
      router.push(`/brag-docs/${res.id}`);
    });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[20rem_1fr]">
      <div className="flex flex-col gap-6 lg:sticky lg:top-20 lg:self-start">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Document settings</CardTitle>
            <CardDescription>Choose a format and tone.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <Field>
              <FieldLabel>Format</FieldLabel>
              <PlainSelect
                value={format}
                onValueChange={(v) => setFormat(v ?? DOC_FORMATS[0].value)}
                options={DOC_FORMATS.map((f) => ({
                  value: f.value,
                  label: f.label,
                }))}
              />
              <FieldDescription>
                {DOC_FORMATS.find((f) => f.value === format)?.description}
              </FieldDescription>
            </Field>

            <Field>
              <FieldLabel>Tone</FieldLabel>
              <PlainSelect
                value={tone}
                onValueChange={(v) => setTone(v ?? defaultTone)}
                options={WRITING_TONES.map((t) => ({
                  value: t.value,
                  label: t.label,
                }))}
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="docTitle">Title</FieldLabel>
              <Input
                id="docTitle"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </Field>

            <div className="grid grid-cols-2 gap-3">
              <DatePickerField
                name="from"
                label="From"
                value={from}
                onChange={setFrom}
              />
              <DatePickerField
                name="to"
                label="To"
                value={to}
                onChange={setTo}
              />
            </div>
          </CardContent>
        </Card>

        <Button
          size="lg"
          onClick={handleGenerate}
          disabled={pending || selected.size === 0}
        >
          {pending ? (
            <Loader2 className="animate-spin" data-icon="inline-start" />
          ) : (
            <Sparkles data-icon="inline-start" />
          )}
          {pending ? "Generating…" : `Generate draft (${selected.size})`}
        </Button>
        {hiddenSelectedCount > 0 && (
          <p className="ledger-label text-center text-muted-foreground">
            {hiddenSelectedCount} selected{" "}
            {hiddenSelectedCount === 1 ? "win" : "wins"} hidden by filters
          </p>
        )}
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-1.5">
              <CardTitle className="text-base">Choose wins</CardTitle>
              <CardDescription>
                Pick the wins to include. Only your selected wins are used —
                nothing is invented.
              </CardDescription>
            </div>
            {visible.length > 0 && (
              <Button variant="outline" size="sm" onClick={toggleAllVisible}>
                {allVisibleSelected ? "Clear visible" : "Select visible"}
              </Button>
            )}
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {projects.length > 0 && (
              <PlainSelect
                value={projectFilter}
                onValueChange={(v) => setProjectFilter(v ?? "all")}
                options={[
                  { value: "all", label: "All projects" },
                  ...projects.map((p) => ({ value: p.id, label: p.name })),
                ]}
              />
            )}
            <PlainSelect
              value={categoryFilter}
              onValueChange={(v) => setCategoryFilter(v ?? "all")}
              options={[
                { value: "all", label: "All categories" },
                ...IMPACT_CATEGORIES.map((c) => ({
                  value: c.value,
                  label: c.label,
                })),
              ]}
            />
          </div>
        </CardHeader>
        <CardContent>
          {visible.length === 0 ? (
            <Empty className="border-0 py-6">
              <EmptyHeader>
                <EmptyTitle>No wins to show</EmptyTitle>
                <EmptyDescription>
                  Adjust the filters above, or capture more wins first.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <ul className="flex flex-col gap-1">
              {visible.map((win) => {
                const isSelected = selected.has(win.id);
                return (
                  <li key={win.id}>
                    <label
                      className="flex cursor-pointer items-start gap-3 rounded-lg p-2.5 transition-colors hover:bg-muted/60 has-data-checked:bg-accent/50"
                      htmlFor={`win-${win.id}`}
                    >
                      <Checkbox
                        id={`win-${win.id}`}
                        checked={isSelected}
                        onCheckedChange={() => toggle(win.id)}
                        className="mt-0.5"
                      />
                      <div className="flex flex-1 flex-col gap-1">
                        <span className="font-medium leading-snug">
                          {win.title}
                        </span>
                        <span className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
                          {formatDate(win.winDate)}
                          {win.projectName ? ` · ${win.projectName}` : ""}
                        </span>
                      </div>
                      <Badge variant="secondary" className="shrink-0">
                        {impactCategoryLabel(win.impactCategory)}
                      </Badge>
                    </label>
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
