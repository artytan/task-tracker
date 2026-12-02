"use client";

import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useDepartments } from "@/client/queries/departments";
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

export default function AdminDepartmentsPage() {
  const { data, isLoading, isError, refetch } = useDepartments();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Departments"
        description="The directorates of the Ministry of Lands and their workload."
      />

      <Card>
        <CardContent className="p-0">
          {isLoading && <TableSkeleton rows={7} cols={4} />}
          {isError && <ErrorState onRetry={refetch} />}
          {data && data.length === 0 && (
            <EmptyState
              title="No departments"
              description="Run the seed script to create the seven directorates."
            />
          )}
          {data && data.length > 0 && (
            <Table stacked>
              <TableHeader>
                <TableRow>
                  <TableHead>Code</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Users</TableHead>
                  <TableHead>Active Placements</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.map((dept) => (
                  <TableRow key={dept.id}>
                    <TableCell>
                      <Badge variant="outline">{dept.code}</Badge>
                    </TableCell>
                    <TableCell label="Department" className="font-medium">{dept.name}</TableCell>
                    <TableCell label="Users">{dept.userCount}</TableCell>
                    <TableCell label="Active Placements">{dept.placementCount}</TableCell>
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
