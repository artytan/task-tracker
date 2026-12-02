import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { AnalyticsDTO, TaskStatus } from "@/types/api";

const STAGES: { key: TaskStatus; label: string }[] = [
  { key: "ASSIGNED", label: "Assigned" },
  { key: "IN_PROGRESS", label: "In progress" },
  { key: "SUBMITTED", label: "Awaiting review" },
  { key: "RETURNED", label: "Returned" },
  { key: "COMPLETED", label: "Completed" },
];

export function StatusBars({ counts }: { counts: AnalyticsDTO["statusCounts"] }) {
  const max = Math.max(1, ...STAGES.map((s) => counts[s.key]));
  const total = STAGES.reduce((n, s) => n + counts[s.key], 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Tasks by stage</CardTitle>
        <p className="mt-1 text-xs text-muted-foreground">{total} tasks in total</p>
      </CardHeader>
      <CardContent>
        <ul className="space-y-3">
          {STAGES.map(({ key, label }) => (
            <li key={key} className="grid grid-cols-1 gap-1 sm:grid-cols-[7.5rem_1fr] sm:items-center sm:gap-3">
              <span className="text-sm text-muted-foreground">{label}</span>
              <div className="flex items-center gap-2" title={`${label}: ${counts[key]}`}>
                <div className="h-3 flex-1">
                  <div
                    className="h-full rounded-r bg-primary"
                    style={{ width: `${(counts[key] / max) * 100}%`, minWidth: counts[key] ? 4 : 0 }}
                  />
                </div>
                <span className="w-8 text-right text-sm font-medium tabular-nums">{counts[key]}</span>
              </div>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
