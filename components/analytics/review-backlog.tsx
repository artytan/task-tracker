import { CheckCircle2, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { AnalyticsDTO } from "@/types/api";

export function ReviewBacklog({
  items,
  showSupervisor,
}: {
  items: AnalyticsDTO["reviewBacklog"];
  showSupervisor?: boolean;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Waiting for review</CardTitle>
        <p className="mt-1 text-xs text-muted-foreground">Submitted work, longest wait first</p>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <p className="flex items-center gap-2 py-2 text-sm text-muted-foreground">
            <CheckCircle2 className="h-4 w-4 text-primary" /> No submissions are waiting.
          </p>
        ) : (
          <ul className="divide-y">
            {items.map((i) => (
              <li key={i.taskId} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{i.title}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {i.attacheName}
                    {showSupervisor ? ` · waiting on ${i.supervisorName}` : ""}
                  </p>
                </div>
                <Badge
                  variant="secondary"
                  className={cn(
                    "h-6 shrink-0 px-2.5",
                    i.waitingDays >= 7
                      ? "bg-rose-500/10 text-rose-700 dark:text-rose-300"
                      : i.waitingDays >= 3
                        ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                        : "bg-secondary text-secondary-foreground",
                  )}
                >
                  <Clock /> {i.waitingDays === 0 ? "Today" : `${i.waitingDays}d waiting`}
                </Badge>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
