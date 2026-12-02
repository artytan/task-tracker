import { CalendarClock, CheckCircle2 } from "lucide-react";
import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { AnalyticsDTO } from "@/types/api";

export function PlacementsEnding({
  items,
  showSupervisor,
}: {
  items: AnalyticsDTO["placementsEnding"];
  showSupervisor?: boolean;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Placements ending soon</CardTitle>
        <p className="mt-1 text-xs text-muted-foreground">Ending within 14 days, or past their end date but still active</p>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <p className="flex items-center gap-2 py-2 text-sm text-muted-foreground">
            <CheckCircle2 className="h-4 w-4 text-primary" /> No placements ending in the next 14 days.
          </p>
        ) : (
          <ul className="divide-y">
            {items.map((p, i) => (
              <li key={i} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{p.attacheName}</p>
                  <p className="truncate text-xs text-muted-foreground tabular-nums">
                    {showSupervisor ? `${p.supervisorName} · ` : ""}
                    {p.completed} of {p.total} tasks approved · ends {format(new Date(p.endDate), "MMM d")}
                  </p>
                </div>
                <Badge
                  variant="secondary"
                  className={cn(
                    "h-6 shrink-0 px-2.5",
                    p.daysLeft < 0
                      ? "bg-rose-500/10 text-rose-700 dark:text-rose-300"
                      : "bg-amber-500/15 text-amber-700 dark:text-amber-300",
                  )}
                >
                  <CalendarClock />
                  {p.daysLeft < 0 ? `Ended ${-p.daysLeft}d ago` : p.daysLeft === 0 ? "Ends today" : `${p.daysLeft}d left`}
                </Badge>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
