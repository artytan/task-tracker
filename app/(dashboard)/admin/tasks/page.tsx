"use client";

import Link from "next/link";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useTasks } from "@/client/queries/tasks";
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

export default function AdminTasksPage() {
  const { data, isLoading, isError, refetch } = useTasks();

  return (
    <div className="space-y-6">
      <PageHeader
        title="All Tasks"
        description="A read-only view of every task across all supervisors."
      />

      <Card>
        <CardContent className="p-0">
          {isLoading && <TableSkeleton rows={5} cols={5} />}
          {isError && <ErrorState onRetry={refetch} />}
          {data && data.length === 0 && (
            <EmptyState
              title="No tasks yet"
              description="Tasks created by supervisors will appear here."
            />
          )}
          {data && data.length > 0 && (
            <Table stacked>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Attaché</TableHead>
                  <TableHead>Supervisor</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Due</TableHead>
                  <TableHead className="text-right">View</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.map((task) => (
                  <TableRow key={task.id}>
                    <TableCell className="font-medium">{task.title}</TableCell>
                    <TableCell label="Attaché">{task.attache?.fullName ?? "—"}</TableCell>
                    <TableCell label="Supervisor">{task.supervisor?.fullName ?? "—"}</TableCell>
                    <TableCell label="Priority">
                      <StatusBadge value={task.priority} />
                    </TableCell>
                    <TableCell label="Status">
                      <StatusBadge value={task.status} />
                    </TableCell>
                    <TableCell label="Due" className="text-xs text-muted-foreground">
                      {task.dueDate
                        ? format(new Date(task.dueDate), "MMM d, yyyy")
                        : "—"}
                    </TableCell>
                    <TableCell className="text-right">
                      <Link
                        href={`/admin/tasks/${task.id}`}
                        className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
                      >
                        View
                      </Link>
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
