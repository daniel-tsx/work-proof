"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";

import { IMPACT_CATEGORIES } from "@/lib/constants";
import { DatePickerField } from "@/components/app/form-date-picker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Option = { id: string; name: string };

const FILTER_KEYS = [
  "q",
  "project",
  "cycle",
  "category",
  "skill",
  "from",
  "to",
] as const;

function FilterSelect({
  value,
  onChange,
  options,
  placeholder,
}: {
  value: string;
  onChange: (value: string | null) => void;
  options: { value: string; label: string }[];
  placeholder: string;
}) {
  return (
    <Select items={options} value={value} onValueChange={onChange}>
      <SelectTrigger className="w-full sm:w-auto">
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

export function WinsFilters({
  projects,
  cycles,
  skills,
}: {
  projects: Option[];
  cycles: Option[];
  skills: string[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [search, setSearch] = useState(searchParams.get("q") ?? "");
  const debounce = useRef<ReturnType<typeof setTimeout> | null>(null);

  const get = (key: string) => searchParams.get(key) ?? "all";

  function setParams(updates: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (!value || value === "all") params.delete(key);
      else params.set(key, value);
    }
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  // Debounce the keyword search into the URL.
  useEffect(() => {
    if (debounce.current) clearTimeout(debounce.current);
    debounce.current = setTimeout(() => {
      if ((searchParams.get("q") ?? "") !== search) {
        setParams({ q: search.trim() || null });
      }
    }, 300);
    return () => {
      if (debounce.current) clearTimeout(debounce.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const hasFilters = FILTER_KEYS.some((k) => searchParams.get(k));

  function clearAll() {
    setSearch("");
    router.replace(pathname, { scroll: false });
  }

  return (
    <div className="mb-6 flex flex-col gap-3">
      <div className="relative">
        <Search className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search your wins…"
          className="pl-8"
          aria-label="Search wins"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {projects.length > 0 && (
          <FilterSelect
            value={get("project")}
            onChange={(v) => setParams({ project: v })}
            placeholder="Project"
            options={[
              { value: "all", label: "All projects" },
              ...projects.map((p) => ({ value: p.id, label: p.name })),
            ]}
          />
        )}
        <FilterSelect
          value={get("category")}
          onChange={(v) => setParams({ category: v })}
          placeholder="Category"
          options={[
            { value: "all", label: "All categories" },
            ...IMPACT_CATEGORIES.map((c) => ({ value: c.value, label: c.label })),
          ]}
        />
        {cycles.length > 0 && (
          <FilterSelect
            value={get("cycle")}
            onChange={(v) => setParams({ cycle: v })}
            placeholder="Review cycle"
            options={[
              { value: "all", label: "All cycles" },
              ...cycles.map((c) => ({ value: c.id, label: c.name })),
            ]}
          />
        )}
        {skills.length > 0 && (
          <FilterSelect
            value={get("skill")}
            onChange={(v) => setParams({ skill: v })}
            placeholder="Skill"
            options={[
              { value: "all", label: "All skills" },
              ...skills.map((s) => ({ value: s, label: s })),
            ]}
          />
        )}

        {/* Branded date pickers (labels hidden) — no OS-native date widget. */}
        <div className="flex items-center gap-1.5">
          <div className="w-36">
            <DatePickerField
              name="from"
              label="From date"
              srOnlyLabel
              placeholder="From"
              value={searchParams.get("from") ?? ""}
              onChange={(v) => setParams({ from: v || null })}
            />
          </div>
          <span className="text-sm text-muted-foreground" aria-hidden>
            –
          </span>
          <div className="w-36">
            <DatePickerField
              name="to"
              label="To date"
              srOnlyLabel
              placeholder="To"
              value={searchParams.get("to") ?? ""}
              onChange={(v) => setParams({ to: v || null })}
            />
          </div>
        </div>

        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={clearAll}>
            <X data-icon="inline-start" />
            Clear
          </Button>
        )}
      </div>
    </div>
  );
}
