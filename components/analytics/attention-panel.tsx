import { AlertTriangle, CheckCircle2, Clock, Plus, UserX } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { AttacheWorkloadDTO, AttentionFlag } from "@/types/api";

const FLAGS: Record<
  AttentionFlag,
  { icon: React.ElementType; tone: string; label: (a: AttacheWorkloadDTO) => string }
> = {
  NO_WORK: {
    icon: UserX,
    tone: "bg-rose-500/10 text-rose-700 dark:text-rose-300",
    label: (a) => `No work${a.idleDays ? ` · ${a.idleDays}d` : ""}`,
  },
  QUIET: {
    icon: Clock,
    tone: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
    label: (a) => `Quiet${a.idleDays ? ` · ${a.idleDays}d` : ""}`,
  },
  OVERDUE: {
    icon: AlertTriangle,
    tone: "bg-orange-500/15 text-orange-700 dark:text-orange-300",
    label: (a) => `${a.overdueTasks} overdue`,
  },
};

export function AttentionPanel({
  attaches,
  quietDays,
  showSupervisor,
  onAssign,
}: {
  attaches: AttacheWorkloadDTO[];
  quietDays: number;
  showSupervisor?: boolean;
  onAssign?: (attacheId: string) => void;
}) {
  const flagged = attaches.filter((a) => a.flags.length > 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Needs attention</CardTitle>
        <p className="mt-1 text-xs text-muted-foreground">
          No open task, no activity for {quietDays}+ days, or a task past its deadline.
        </p>
      </CardHeader>
      <CardContent>
        {flagged.length === 0 ? (
          <p className="flex items-center gap-2 py-4 text-sm text-muted-foreground">
            <CheckCircle2 className="h-4 w-4 text-primary" />
            Every attaché has active work and is on track.
          </p>
        ) : (
          <ul className="divide-y">
            {flagged.map((a) => (
              <li key={a.attacheId} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="truncate font-medium">{a.fullName}</p>
                  <p className="text-xs text-muted-foreground">
                    {showSupervisor ? `Supervisor: ${a.supervisorName} · ` : ""}
                    {a.openTasks} open · {a.awaitingReview} awaiting review
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {a.flags.map((f) => {
                    const { icon: Icon, tone, label } = FLAGS[f];
                    return (
                      <Badge key={f} variant="secondary" className={cn("h-6 px-2.5", tone)}>
                        <Icon /> {label(a)}
                      </Badge>
                    );
                  })}
                  {onAssign && !a.flags.every((f) => f === "OVERDUE") && (
                    <Button size="sm" variant="outline" onClick={() => onAssign(a.attacheId)}>
                      <Plus /> Assign task
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
