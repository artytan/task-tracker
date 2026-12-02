import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { AnalyticsDTO } from "@/types/api";

const PARTS = [
  { key: "HIGH", label: "High", bg: "var(--primary)", fg: "var(--primary-foreground)" },
  { key: "MEDIUM", label: "Medium", bg: "color-mix(in oklch, var(--primary) 55%, var(--card))", fg: "var(--foreground)" },
  { key: "LOW", label: "Low", bg: "color-mix(in oklch, var(--primary) 25%, var(--card))", fg: "var(--foreground)" },
] as const;

export function QualityCard({
  returnRate,
  priorityMix,
}: {
  returnRate: AnalyticsDTO["returnRate"];
  priorityMix: AnalyticsDTO["priorityMix"];
}) {
  const pct = returnRate.reviews ? Math.round((returnRate.returned / returnRate.reviews) * 100) : 0;
  const open = PARTS.reduce((n, p) => n + priorityMix[p.key], 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Quality &amp; priorities</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-sm text-muted-foreground">Return rate</p>
            <p className="text-2xl font-semibold tracking-tight tabular-nums">{returnRate.reviews ? `${pct}%` : "—"}</p>
          </div>
          <div
            role="meter"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={pct}
            aria-label={`${pct}% of reviews sent work back`}
            className="h-2 overflow-hidden rounded-full bg-primary/15"
          >
            <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
          </div>
          <p className="text-xs text-muted-foreground tabular-nums">
            {returnRate.returned} of {returnRate.reviews} reviews sent work back for rework
          </p>
        </div>

        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">Open tasks by priority</p>
          {open === 0 ? (
            <p className="text-sm text-muted-foreground">No open tasks.</p>
          ) : (
            <>
              <div
                role="img"
                aria-label={PARTS.map((p) => `${priorityMix[p.key]} ${p.label.toLowerCase()}`).join(", ") + " priority"}
                className="flex h-7 gap-0.5 overflow-hidden rounded-lg"
              >
                {PARTS.filter((p) => priorityMix[p.key] > 0).map((p) => {
                  const share = (priorityMix[p.key] / open) * 100;
                  return (
                    <div
                      key={p.key}
                      className="flex items-center rounded px-2 text-xs font-medium tabular-nums"
                      style={{ width: `${share}%`, background: p.bg, color: p.fg }}
                      title={`${p.label}: ${priorityMix[p.key]} (${Math.round(share)}%)`}
                    >
                      {share >= 14 ? `${Math.round(share)}%` : ""}
                    </div>
                  );
                })}
              </div>
              <ul className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground">
                {PARTS.map((p) => (
                  <li key={p.key} className="flex items-center gap-1.5">
                    <span className="size-2.5 rounded-sm" style={{ background: p.bg }} />
                    {p.label} <span className="tabular-nums">{priorityMix[p.key]}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
