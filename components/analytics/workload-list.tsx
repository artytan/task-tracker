import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { AttacheWorkloadDTO } from "@/types/api";

export function WorkloadList({
  attaches,
  showSupervisor,
}: {
  attaches: AttacheWorkloadDTO[];
  showSupervisor?: boolean;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Attaché progress</CardTitle>
        <p className="mt-1 text-xs text-muted-foreground">Tasks approved out of all tasks assigned</p>
      </CardHeader>
      <CardContent>
        {attaches.length === 0 ? (
          <p className="text-sm text-muted-foreground">No attachés on active placements.</p>
        ) : (
          <ul className="space-y-4">
            {attaches.map((a) => {
              const pct = a.totalTasks ? Math.round((a.completedTasks / a.totalTasks) * 100) : 0;
              return (
                <li key={a.attacheId} className="grid grid-cols-1 gap-1.5 sm:grid-cols-[minmax(0,12rem)_1fr] sm:items-center sm:gap-4">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{a.fullName}</p>
                    {showSupervisor && (
                      <p className="truncate text-xs text-muted-foreground">{a.supervisorName}</p>
                    )}
                  </div>
                  <div className="space-y-1">
                    <div
                      role="meter"
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={pct}
                      aria-label={`${a.fullName}: ${a.completedTasks} of ${a.totalTasks} tasks approved`}
                      className="h-2 overflow-hidden rounded-full bg-primary/15"
                    >
                      <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
                    </div>
                    <p className="text-xs text-muted-foreground tabular-nums">
                      {a.totalTasks === 0
                        ? "No tasks yet"
                        : `${a.completedTasks} of ${a.totalTasks} approved · ${a.openTasks} open`}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
