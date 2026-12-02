import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import type { AnalyticsDTO } from "@/types/api";

const warn = (on: boolean) => (on ? "font-semibold text-rose-700 dark:text-rose-300" : "text-muted-foreground");

export function SupervisorTable({ supervisors }: { supervisors: AnalyticsDTO["supervisors"] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Supervisor accountability</CardTitle>
        <p className="mt-1 text-xs text-muted-foreground">
          Which supervisors have idle attachés or slow reviews. Most in need of attention first.
        </p>
      </CardHeader>
      <CardContent className="p-0">
        {supervisors.length === 0 ? (
          <p className="px-4 pb-4 text-sm text-muted-foreground">No supervisors with active attachés.</p>
        ) : (
          <Table stacked>
            <TableHeader>
              <TableRow>
                <TableHead>Supervisor</TableHead>
                <TableHead>Attachés</TableHead>
                <TableHead>Tasks given</TableHead>
                <TableHead>No work</TableHead>
                <TableHead>Quiet</TableHead>
                <TableHead>Overdue</TableHead>
                <TableHead>Awaiting review</TableHead>
                <TableHead>Return rate</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {supervisors.map((s) => (
                <TableRow key={s.id}>
                  <TableCell className="font-medium">{s.fullName}</TableCell>
                  <TableCell label="Attachés" className="tabular-nums">{s.attaches}</TableCell>
                  <TableCell label="Tasks given" className={cn("tabular-nums", warn(s.tasks === 0))}>{s.tasks}</TableCell>
                  <TableCell label="No work" className={cn("tabular-nums", warn(s.noWork > 0))}>{s.noWork}</TableCell>
                  <TableCell label="Quiet" className={cn("tabular-nums", warn(s.quiet > 0))}>{s.quiet}</TableCell>
                  <TableCell label="Overdue" className={cn("tabular-nums", warn(s.overdue > 0))}>{s.overdue}</TableCell>
                  <TableCell label="Awaiting review" className={cn("tabular-nums", warn(s.oldestWaitDays >= 7))}>
                    {s.awaitingReview}
                    {s.awaitingReview > 0 && ` (oldest ${s.oldestWaitDays}d)`}
                  </TableCell>
                  <TableCell label="Return rate" className="tabular-nums text-muted-foreground">
                    {s.reviews ? `${Math.round((s.returned / s.reviews) * 100)}%` : "—"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
