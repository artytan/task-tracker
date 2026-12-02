import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { AnalyticsDTO } from "@/types/api";

export function DepartmentBars({ departments }: { departments: AnalyticsDTO["departments"] }) {
  const rows = [...departments].sort((a, b) => b.tasks - a.tasks);
  return (
    <Card>
      <CardHeader>
        <CardTitle>Departments</CardTitle>
        <p className="mt-1 text-xs text-muted-foreground">Share of tasks approved, by department</p>
      </CardHeader>
      <CardContent>
        {rows.length === 0 ? (
          <p className="text-sm text-muted-foreground">No attachés on active placements.</p>
        ) : (
          <ul className="space-y-4">
            {rows.map((d) => {
              const pct = d.tasks ? Math.round((d.completed / d.tasks) * 100) : 0;
              return (
                <li key={d.id} className="space-y-1.5">
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="min-w-0 truncate font-medium">{d.name}</span>
                    <span className="shrink-0 font-medium tabular-nums">{d.tasks ? `${pct}%` : "—"}</span>
                  </div>
                  <div
                    role="meter"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={pct}
                    aria-label={`${d.name}: ${pct}% of tasks approved`}
                    className="h-2 overflow-hidden rounded-full bg-primary/15"
                  >
                    <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
                  </div>
                  <p className="text-xs text-muted-foreground tabular-nums">
                    {d.attaches} attaché{d.attaches === 1 ? "" : "s"} · {d.completed} of {d.tasks} tasks approved
                  </p>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
