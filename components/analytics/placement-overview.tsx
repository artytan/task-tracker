import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { AnalyticsDTO } from "@/types/api";

const STATUSES = [
  { key: "ACTIVE", label: "Active" },
  { key: "COMPLETED", label: "Completed" },
  { key: "TERMINATED", label: "Terminated" },
] as const;

export function PlacementOverview({
  mix,
  perMonth,
}: {
  mix: AnalyticsDTO["placementMix"];
  perMonth: AnalyticsDTO["placementsPerMonth"];
}) {
  const max = Math.max(1, ...STATUSES.map((s) => mix[s.key]));
  const maxMonth = Math.max(1, ...perMonth.map((m) => m.count));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Placements</CardTitle>
        <p className="mt-1 text-xs text-muted-foreground">By status, and placements started per month</p>
      </CardHeader>
      <CardContent className="space-y-6">
        <ul className="space-y-3">
          {STATUSES.map(({ key, label }) => (
            <li key={key} className="grid grid-cols-1 gap-1 sm:grid-cols-[6.5rem_1fr] sm:items-center sm:gap-3">
              <span className="text-sm text-muted-foreground">{label}</span>
              <div className="flex items-center gap-2" title={`${label}: ${mix[key]}`}>
                <div className="h-3 flex-1">
                  <div
                    className="h-full rounded-r bg-primary"
                    style={{ width: `${(mix[key] / max) * 100}%`, minWidth: mix[key] ? 4 : 0 }}
                  />
                </div>
                <span className="w-8 text-right text-sm font-medium tabular-nums">{mix[key]}</span>
              </div>
            </li>
          ))}
        </ul>

        <div>
          <p className="mb-2 text-xs font-medium text-muted-foreground">Started per month</p>
          <ul className="flex h-32 items-end gap-2" role="list">
            {perMonth.map((m) => (
              <li
                key={m.month}
                className="flex h-full flex-1 flex-col items-center justify-end gap-1"
                title={`${format(new Date(m.month), "MMMM yyyy")}: ${m.count}`}
              >
                <span className="text-xs font-medium tabular-nums">{m.count}</span>
                <div
                  className="w-full max-w-6 rounded-t bg-primary"
                  style={{ height: `${(m.count / maxMonth) * 80}px`, minHeight: m.count ? 4 : 0 }}
                />
                <span className="text-[11px] text-muted-foreground">{format(new Date(m.month), "MMM")}</span>
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
