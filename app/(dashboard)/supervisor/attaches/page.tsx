"use client";

import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/shared/status-badge";
import { usePlacements } from "@/client/queries/placement";
import { TableSkeleton } from "@/components/shared/table-skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { format } from "date-fns";

export default function SupervisorAttachesPage() {
  const { data, isLoading, isError, refetch } = usePlacements();

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Attachés"
        description="Attachés assigned to you by HR."
      />

      <Card>
        <CardContent className="p-0">
          {isLoading && <TableSkeleton rows={5} cols={4} />}
          {isError && <ErrorState onRetry={refetch} />}
          {data && data.length === 0 && (
            <EmptyState
              title="No attachés assigned"
              description="HR will assign attachés to you. Check back later."
            />
          )}
          {data && data.length > 0 && (
            <Table stacked>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Period</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.map((row) => (
                  <TableRow key={row.placementId}>
                    <TableCell className="font-medium">
                      {row.attache.fullName}
                    </TableCell>
                    <TableCell label="Email" className="text-muted-foreground">
                      {row.attache.email}
                    </TableCell>
                    <TableCell label="Department">
                      <Badge variant="outline">{row.department.code}</Badge>
                    </TableCell>
                    <TableCell label="Period" className="text-xs text-muted-foreground">
                      {format(new Date(row.startDate), "MMM d")} –{" "}
                      {format(new Date(row.endDate), "MMM d, yyyy")}
                    </TableCell>
                    <TableCell label="Status">
                      <StatusBadge value={row.status} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
