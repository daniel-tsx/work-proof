import { cn } from "@/lib/utils";

type Item = { label: string; value: number };

/**
 * Ranked horizontal bar list — values normalized to the largest in the set.
 * `rank` prefixes a mono ordinal; `tone` switches the fill accent.
 */
export function BarList({
  items,
  formatValue,
  tone = "primary",
  rank = false,
}: {
  items: Item[];
  formatValue?: (value: number) => string;
  tone?: "primary" | "brass";
  rank?: boolean;
}) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <ul className="flex flex-col gap-2.5">
      {items.map((item, i) => (
        <li key={item.label} className="flex flex-col gap-1">
          <div className="flex items-center justify-between gap-2 text-sm">
            <span className="flex min-w-0 items-center gap-2">
              {rank && (
                <span className="font-mono text-xs tabular-nums text-muted-foreground">
                  {String(i + 1).padStart(2, "0")}
                </span>
              )}
              <span className="truncate">{item.label}</span>
            </span>
            <span className="shrink-0 tabular-nums text-muted-foreground">
              {formatValue ? formatValue(item.value) : item.value}
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-muted">
            <div
              className={cn(
                "h-full rounded-full",
                tone === "brass" ? "bg-brass" : "bg-primary",
              )}
              style={{ width: `${Math.round((item.value / max) * 100)}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

// --- Trend area -----------------------------------------------------------

const W = 720;
const H = 180;
const PAD_T = 14;

/**
 * Area + line chart for a short time series (e.g. wins per month). Pure SVG so
 * it stays server-rendered; a CSS-only overlay reveals a guide line + value
 * pill on hover (no client JS). Scales uniformly so nodes stay circular.
 */
export function TrendArea({ data }: { data: Item[] }) {
  if (data.length === 0) return null;

  const n = data.length;
  const max = Math.max(1, ...data.map((d) => d.value));
  const x = (i: number) => (n === 1 ? W / 2 : (i / (n - 1)) * W);
  const y = (v: number) => PAD_T + (1 - v / max) * (H - PAD_T);

  const line = data.map((d, i) => `${x(i)},${y(d.value)}`).join(" ");
  const area = `M ${x(0)},${H} ${data
    .map((d, i) => `L ${x(i)},${y(d.value)}`)
    .join(" ")} L ${x(n - 1)},${H} Z`;
  const grid = [0, 1, 2, 3].map((k) => PAD_T + (k / 3) * (H - PAD_T));
  const peak = data.reduce(
    (best, d, i) => (d.value > data[best].value ? i : best),
    0,
  );

  return (
    <div>
      <div className="relative">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full overflow-visible"
          role="img"
          aria-label="Wins captured per month over the last year"
        >
          {grid.map((gy, i) => (
            <line
              key={i}
              x1={0}
              x2={W}
              y1={gy}
              y2={gy}
              className="stroke-border"
              strokeWidth={1}
              strokeDasharray={i === 3 ? undefined : "2 5"}
            />
          ))}
          <path d={area} className="fill-primary/10" />
          <polyline
            points={line}
            fill="none"
            className="stroke-primary"
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {data.map((d, i) => (
            <circle
              key={i}
              cx={x(i)}
              cy={y(d.value)}
              r={i === peak && d.value > 0 ? 4.5 : 3}
              className={
                i === peak && d.value > 0
                  ? "fill-brass stroke-card"
                  : "fill-primary stroke-card"
              }
              strokeWidth={2}
            />
          ))}
        </svg>

        {/* CSS-only hover overlay: guide line + value pill per point. */}
        <div className="absolute inset-0" aria-hidden>
          {data.map((d, i) => (
            <div
              key={i}
              className="group/pt absolute inset-y-0 -translate-x-1/2"
              style={{ left: `${(x(i) / W) * 100}%`, width: `${100 / n}%` }}
            >
              <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-brass/40 opacity-0 transition-opacity group-hover/pt:opacity-100" />
              <span className="pointer-events-none absolute left-1/2 top-0 z-10 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-md border bg-popover px-2 py-1 text-xs font-medium tabular-nums text-popover-foreground opacity-0 shadow-archive transition-opacity group-hover/pt:opacity-100">
                {d.value} · {d.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-2 flex justify-between">
        {data.map((d, i) => (
          <span
            key={i}
            className="flex-1 text-center text-[10px] tabular-nums text-muted-foreground"
          >
            {d.label}
          </span>
        ))}
      </div>
    </div>
  );
}

// --- Quality gate ---------------------------------------------------------

export type StrengthCounts = {
  strong: number;
  solid: number;
  early: number;
  unrated: number;
};

const STRENGTH_SEGMENTS = [
  { key: "strong", label: "Strong (4–5)", bar: "bg-primary", dot: "bg-primary" },
  { key: "solid", label: "Solid (3)", bar: "bg-primary/55", dot: "bg-primary/55" },
  { key: "early", label: "Early (1–2)", bar: "bg-brass/70", dot: "bg-brass/70" },
  {
    key: "unrated",
    label: "Unrated",
    bar: "bg-muted-foreground/25",
    dot: "bg-muted-foreground/25",
  },
] as const;

/**
 * Evidence-strength "quality gate": the share that is review-ready (rated 3+)
 * as a headline, with a single segmented meter and a legend underneath.
 */
export function QualityGate({ counts }: { counts: StrengthCounts }) {
  const total =
    counts.strong + counts.solid + counts.early + counts.unrated || 0;
  const reviewReady = counts.strong + counts.solid;
  const pct = total > 0 ? Math.round((reviewReady / total) * 100) : 0;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="font-display text-4xl font-medium tabular-nums leading-none">
            {pct}
            <span className="text-2xl text-muted-foreground">%</span>
          </p>
          <p className="ledger-label mt-2">Review-ready</p>
        </div>
        <p className="max-w-[12rem] text-right text-xs text-muted-foreground">
          {reviewReady} of {total} {total === 1 ? "win is" : "wins are"} rated
          solid or strong.
        </p>
      </div>

      <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-muted">
        {STRENGTH_SEGMENTS.map((seg) => {
          const value = counts[seg.key];
          if (value === 0) return null;
          return (
            <div
              key={seg.key}
              className={cn("h-full first:rounded-l-full last:rounded-r-full", seg.bar)}
              style={{ width: `${(value / total) * 100}%` }}
            />
          );
        })}
      </div>

      <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5">
        {STRENGTH_SEGMENTS.map((seg) => (
          <li
            key={seg.key}
            className="flex items-center justify-between gap-2 text-xs"
          >
            <span className="flex items-center gap-1.5 text-muted-foreground">
              <span className={cn("size-2 rounded-full", seg.dot)} />
              {seg.label}
            </span>
            <span className="tabular-nums text-foreground">
              {counts[seg.key]}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// --- Sparkline ------------------------------------------------------------

/**
 * Tiny area sparkline (no axes/labels) for inline momentum on summary cards.
 */
export function Sparkline({
  data,
  className,
}: {
  data: number[];
  className?: string;
}) {
  if (data.length === 0) return null;
  const w = 120;
  const h = 32;
  const n = data.length;
  const max = Math.max(1, ...data);
  const x = (i: number) => (n === 1 ? w / 2 : (i / (n - 1)) * w);
  const y = (v: number) => 3 + (1 - v / max) * (h - 6);
  const line = data.map((v, i) => `${x(i)},${y(v)}`).join(" ");
  const area = `M ${x(0)},${h} ${data
    .map((v, i) => `L ${x(i)},${y(v)}`)
    .join(" ")} L ${x(n - 1)},${h} Z`;

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className={cn("w-full", className)}
      preserveAspectRatio="none"
      aria-hidden
    >
      <path d={area} className="fill-brass/15" />
      <polyline
        points={line}
        fill="none"
        className="stroke-brass"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
