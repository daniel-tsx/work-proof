import { format, formatDistanceToNow, parseISO } from "date-fns";

/** Formats a `YYYY-MM-DD` date string (or null) as e.g. "Jun 19, 2026". */
export function formatDate(value: string | null | undefined): string {
  if (!value) return "—";
  try {
    return format(parseISO(value), "MMM d, yyyy");
  } catch {
    return value;
  }
}

/** Formats a timestamp as a relative string, e.g. "3 days ago". */
export function formatRelative(value: Date | string | null | undefined): string {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(value) : value;
  return formatDistanceToNow(date, { addSuffix: true });
}

/** Today's date as a `YYYY-MM-DD` string (local time). */
export function today(): string {
  return format(new Date(), "yyyy-MM-dd");
}

/**
 * Splits a comma/newline-separated string into a clean string array.
 * Used for tag-style inputs (skills, people, evidence links).
 */
export function parseList(value: string | null | undefined): string[] {
  if (!value) return [];
  return value
    .split(/[\n,]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

/** Joins a string array back into a comma-separated string for form inputs. */
export function joinList(value: string[] | null | undefined): string {
  return (value ?? []).join(", ");
}

/** Trims a string and converts empty values to null (for nullable columns). */
export function emptyToNull(value: string | null | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}
