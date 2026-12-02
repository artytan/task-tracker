import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { AttacheAnalyticsDTO } from "@/types/api";

export function PlacementProgress({ placement }: { placement: AttacheAnalyticsDTO["placement"] }) {
  if (!placement) {
    return (
      <Card>
        <CardHeader><CardTitle>Placement progress</CardTitle></CardHeader>
        <CardContent className="text-sm text-muted-foreground">No placement found for your account.</CardContent>
      </Card>
    );
  }
  const pct = Math.round((placement.daysElapsed / placement.totalDays) * 100);
  const totalWeeks = Math.ceil(placement.totalDays / 7);
  const week = Math.min(totalWeeks, Math.floor(placement.daysElapsed / 7) + 1);
  const ended = placement.status !== "ACTIVE";

  return (
    <Card>
      <CardHeader>
        <CardTitle>Placement progress</CardTitle>
        <p className="mt-1 text-xs text-muted-foreground">
          {placement.department} · Supervisor: {placement.supervisorName}
        </p>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <p className="text-2xl font-semibold tracking-tight">
            {ended ? `Placement ${placement.status.toLowerCase()}` : `Week ${week} of ${totalWeeks}`}
          </p>
          <p className="text-sm text-muted-foreground">
            {ended ? "" : placement.daysLeft === 0 ? "Ends today" : `${placement.daysLeft} day${placement.daysLeft === 1 ? "" : "s"} left`}
          </p>
        </div>
        <div
          role="meter"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pct}
          aria-label={`Placement ${pct}% elapsed`}
          className="h-2.5 overflow-hidden rounded-full bg-primary/15"
        >
          <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
        </div>
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>{format(new Date(placement.startDate), "MMM d, yyyy")}</span>
          <span>{pct}% elapsed</span>
          <span>{format(new Date(placement.endDate), "MMM d, yyyy")}</span>
        </div>
      </CardContent>
    </Card>
  );
}
