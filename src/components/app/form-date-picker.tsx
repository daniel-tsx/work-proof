"use client";

import { useState } from "react";
import {
  Controller,
  type Control,
  type FieldError as RHFFieldError,
  type FieldValues,
  type Path,
} from "react-hook-form";
import { format, isValid, parse } from "date-fns";
import { CalendarDays } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

// The form/validator contract is a `YYYY-MM-DD` string; the calendar works in
// Date objects. We convert at the boundary using *local* parts (never
// toISOString, which is UTC and can shift the day).
const STORE_FORMAT = "yyyy-MM-dd";
const DISPLAY_FORMAT = "MMM d, yyyy";
const PARSE_FORMATS = [
  DISPLAY_FORMAT,
  "MMMM d, yyyy",
  STORE_FORMAT,
  "M/d/yyyy",
  "MM/dd/yyyy",
];

/** Parse a stored `YYYY-MM-DD` string into a local Date. */
function parseStored(value: string): Date | undefined {
  if (!value) return undefined;
  const d = parse(value, STORE_FORMAT, new Date());
  return isValid(d) ? d : undefined;
}

/** Try to read free-typed text as a date, accepting a few common formats. */
function parseTyped(text: string): Date | undefined {
  const trimmed = text.trim();
  if (!trimmed) return undefined;
  for (const fmt of PARSE_FORMATS) {
    const d = parse(trimmed, fmt, new Date());
    if (isValid(d)) return d;
  }
  return undefined;
}

const RANGE_START = new Date(new Date().getFullYear() - 15, 0);
const RANGE_END = new Date(new Date().getFullYear() + 5, 11);

/**
 * Controlled date field (typeable input + popover calendar) for any `value` /
 * `onChange` pair — used directly for `useState`-backed fields, and wrapped by
 * `FormDatePicker` for react-hook-form. Pass `srOnlyLabel` for compact contexts
 * (e.g. filter bars) where the label should stay accessible but visually hidden.
 */
export function DatePickerField({
  value,
  name,
  onChange,
  onBlur,
  error,
  label,
  description,
  placeholder,
  srOnlyLabel = false,
}: {
  value: string;
  name: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  error?: RHFFieldError;
  label: string;
  description?: string;
  placeholder?: string;
  srOnlyLabel?: boolean;
}) {
  const selected = parseStored(value);
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState<Date | undefined>(selected ?? new Date());
  // While editing, `draft` holds the raw typed text; otherwise the input shows
  // the committed value, formatted. Derived — no value-sync effect needed, so
  // external changes (form reset, default values, AI fill) flow through.
  const [draft, setDraft] = useState<string | null>(null);
  const displayText =
    draft ?? (selected ? format(selected, DISPLAY_FORMAT) : "");

  function handleType(next: string) {
    setDraft(next);
    const d = parseTyped(next);
    if (d) {
      onChange(format(d, STORE_FORMAT));
      setMonth(d);
    } else if (next.trim() === "") {
      onChange("");
    }
    // Invalid, non-empty input leaves the stored value untouched; Zod surfaces
    // the error on submit, and blur reverts the display to the last valid date.
  }

  function handleSelect(d: Date | undefined) {
    if (d) {
      onChange(format(d, STORE_FORMAT));
      setMonth(d);
    }
    setDraft(null);
    setOpen(false);
  }

  return (
    <Field data-invalid={!!error}>
      <FieldLabel htmlFor={name} className={srOnlyLabel ? "sr-only" : undefined}>
        {label}
      </FieldLabel>
      <div className="relative">
        <Input
          id={name}
          name={name}
          value={displayText}
          placeholder={placeholder ?? "e.g. Jun 22, 2026"}
          autoComplete="off"
          aria-invalid={!!error}
          className="pr-9"
          onChange={(e) => handleType(e.target.value)}
          onBlur={() => {
            onBlur?.();
            setDraft(null);
          }}
        />
        <Popover
          open={open}
          onOpenChange={(next) => {
            if (next) setMonth(selected ?? new Date());
            setOpen(next);
          }}
        >
          <PopoverTrigger
            render={
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Open calendar"
                className="absolute top-1/2 right-1 size-7 -translate-y-1/2 text-muted-foreground"
              >
                <CalendarDays />
              </Button>
            }
          />
          <PopoverContent className="w-auto p-0" align="end">
            <Calendar
              mode="single"
              captionLayout="dropdown"
              startMonth={RANGE_START}
              endMonth={RANGE_END}
              selected={selected}
              month={month}
              onMonthChange={setMonth}
              onSelect={handleSelect}
            />
          </PopoverContent>
        </Popover>
      </div>
      {description && <FieldDescription>{description}</FieldDescription>}
      <FieldError errors={error ? [error] : undefined} />
    </Field>
  );
}

/**
 * RHF-controlled date field: a typeable input plus a popover calendar, built on
 * the shadcn Field + Calendar + Popover primitives. The stored value stays a
 * `YYYY-MM-DD` string so validators and server actions are unchanged.
 */
export function FormDatePicker<T extends FieldValues>({
  control,
  name,
  label,
  description,
  placeholder,
}: {
  control: Control<T>;
  name: Path<T>;
  label: string;
  description?: string;
  placeholder?: string;
}) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <DatePickerField
          value={typeof field.value === "string" ? field.value : ""}
          name={field.name}
          onChange={field.onChange}
          onBlur={field.onBlur}
          error={fieldState.error}
          label={label}
          description={description}
          placeholder={placeholder}
        />
      )}
    />
  );
}
