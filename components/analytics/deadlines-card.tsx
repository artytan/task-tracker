import Link from "next/link";
import { format } from "date-fns";
import { AlertTriangle, CalendarClock, CheckCircle2, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { AttacheAnalyticsDTO } from "@/types/api";

function due(days: number) {
  if (days < 0) return { icon: AlertTriangle, label: `Overdue ${-days}d`, tone: "bg-rose-500/10 text-rose-700 dark:text-rose-300" };
  if (days === 0) return { icon: Clock, label: "Due today", tone: "bg-amber-500/15 text-amber-700 dark:text-amber-300" };
  return { icon: CalendarClock, label: `In ${days}d`, tone: "bg-secondary text-secondary-foreground" };
}

export function DeadlinesCard({ deadlines }: { deadlines: AttacheAnalyticsDTO["deadlines"] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Upcoming deadlines</CardTitle>
        <p className="mt-1 text-xs text-muted-foreground">Overdue and due in the next 7 days</p>
      </CardHeader>
      <CardContent>
        {deadlines.length === 0 ? (
          <p className="flex items-center gap-2 py-2 text-sm text-muted-foreground">
            <CheckCircle2 className="h-4 w-4 text-primary" /> Nothing due this week.
          </p>
        ) : (
          <ul className="divide-y">
            {deadlines.map((d) => {
              const { icon: Icon, label, tone } = due(d.daysUntil);
              return (
                <li key={d.taskId} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <Link href={`/attache/tasks/${d.taskId}`} className="block truncate text-sm font-medium hover:text-primary">
                      {d.title}
                    </Link>
                    <p className="text-xs text-muted-foreground">{format(new Date(d.dueDate), "EEE, MMM d · p")}</p>
                  </div>
                  <Badge variant="secondary" className={cn("h-6 shrink-0 px-2.5", tone)}>
                    <Icon /> {label}
                  </Badge>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
