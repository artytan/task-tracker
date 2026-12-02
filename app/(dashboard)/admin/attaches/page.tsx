"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, X } from "lucide-react";
import { format } from "date-fns";

import {
  AssignAttacheSchema,
  type AssignAttacheInput,
} from "@/schemas/placement.schema";
import { usePlacements } from "@/client/queries/placement";
import { useSupervisors } from "@/client/queries/users";
import { useDepartments } from "@/client/queries/departments";
import {
  useAssignAttache,
  useUpdatePlacementStatus,
} from "@/client/mutations/placement";
import { useSetUserActive } from "@/client/mutations/users";
import type { PlacementStatus } from "@/types/api";
import { PageHeader } from "@/components/shared/page-header";
import { TableSkeleton } from "@/components/shared/table-skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { SelectField } from "@/components/shared/select-field";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Label } from "@/components/ui/label";
import { LoaderButton } from "@/components/ui/loader-button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type FormValues = Omit<AssignAttacheInput, "startDate" | "endDate"> & {
  startDate: string;
  endDate: string;
};

const toIso = (d: string) => (d ? new Date(d).toISOString() : d);

export default function AdminAttachesPage() {
  const [open, setOpen] = useState(false);
  const { data, isLoading, isError, refetch } = usePlacements();
  const { data: supervisors } = useSupervisors();
  const { data: departments } = useDepartments();
  const assign = useAssignAttache();
  const updateStatus = useUpdatePlacementStatus();
  const setActive = useSetUserActive();

  const form = useForm<FormValues>({
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      departmentId: "",
      supervisorId: "",
      startDate: "",
      endDate: "",
    },
  });
  const { errors } = form.formState;

  function onSubmit(values: FormValues) {
    const payload = {
      ...values,
      startDate: toIso(values.startDate),
      endDate: toIso(values.endDate),
    };
    const parsed = AssignAttacheSchema.safeParse(payload);
    if (!parsed.success) {
      const fields = parsed.error.flatten().fieldErrors;
      (Object.keys(fields) as (keyof FormValues)[]).forEach((key) =>
        form.setError(key, { message: fields[key]?.[0] ?? "Invalid value" }),
      );
      return;
    }
    assign.mutate(parsed.data, {
      onSuccess: () => {
        form.reset();
        setOpen(false);
      },
    });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Attachés"
        description="Assign attachés to supervisors and manage their placements."
        actions={
          <Button onClick={() => setOpen((v) => !v)}>
            {open ? <X /> : <Plus />}
            {open ? "Close" : "Assign attaché"}
          </Button>
        }
      />

      {open && (
        <Card>
          <CardHeader>
            <CardTitle>Assign new attaché</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="grid grid-cols-1 gap-4 sm:grid-cols-2"
            >
              <div className="space-y-2">
                <Label htmlFor="fullName">Full name</Label>
                <Input id="fullName" {...form.register("fullName")} />
                {errors.fullName && (
                  <p className="text-xs text-destructive">
                    {errors.fullName.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" {...form.register("email")} />
                {errors.email && (
                  <p className="text-xs text-destructive">
                    {errors.email.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Temporary password</Label>
                <PasswordInput
                  id="password"
                  autoComplete="new-password"
                  {...form.register("password")}
                />
                {errors.password && (
                  <p className="text-xs text-destructive">
                    {errors.password.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="departmentId">Department</Label>
                <Controller
                  control={form.control}
                  name="departmentId"
                  render={({ field }) => (
                    <SelectField
                      id="departmentId"
                      value={field.value}
                      onChange={field.onChange}
                      placeholder="Select department"
                      options={(departments ?? []).map((d) => ({
                        value: d.id,
                        label: d.name,
                      }))}
                    />
                  )}
                />
                {errors.departmentId && (
                  <p className="text-xs text-destructive">
                    Please select a department
                  </p>
                )}
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="supervisorId">Supervisor</Label>
                <Controller
                  control={form.control}
                  name="supervisorId"
                  render={({ field }) => (
                    <SelectField
                      id="supervisorId"
                      value={field.value}
                      onChange={field.onChange}
                      placeholder="Select supervisor"
                      options={(supervisors ?? []).filter((s) => s.isActive).map((s) => ({
                        value: s.id,
                        label: s.department
                          ? `${s.fullName} · ${s.department.code}`
                          : s.fullName,
                      }))}
                    />
                  )}
                />
                {errors.supervisorId && (
                  <p className="text-xs text-destructive">
                    Please select a supervisor
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="startDate">Start date</Label>
                <Input
                  id="startDate"
                  type="date"
                  {...form.register("startDate", { required: "Required" })}
                />
                {errors.startDate && (
                  <p className="text-xs text-destructive">
                    {errors.startDate.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="endDate">End date</Label>
                <Input
                  id="endDate"
                  type="date"
                  {...form.register("endDate", { required: "Required" })}
                />
                {errors.endDate && (
                  <p className="text-xs text-destructive">
                    {errors.endDate.message}
                  </p>
                )}
              </div>
              <div className="sm:col-span-2">
                <LoaderButton
                  type="submit"
                  isLoading={assign.isPending}
                  loadingText="Assigning..."
                >
                  Assign attaché
                </LoaderButton>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="p-0">
          {isLoading && <TableSkeleton rows={5} cols={5} />}
          {isError && <ErrorState onRetry={refetch} />}
          {data && data.length === 0 && (
            <EmptyState
              title="No placements yet"
              description="Assign an attaché to a supervisor to get started."
            />
          )}
          {data && data.length > 0 && (
            <Table stacked>
              <TableHeader>
                <TableRow>
                  <TableHead>Attaché</TableHead>
                  <TableHead>Supervisor</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Period</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.map((p) => (
                  <TableRow key={p.placementId}>
                    <TableCell>
                      <div className="flex items-center gap-2 font-medium">
                        {p.attache.fullName}
                        {!p.attache.isActive && (
                          <StatusBadge value="INACTIVE" />
                        )}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {p.attache.email}
                      </div>
                    </TableCell>
                    <TableCell label="Supervisor">{p.supervisor.fullName}</TableCell>
                    <TableCell label="Department">
                      <Badge variant="outline">{p.department.code}</Badge>
                    </TableCell>
                    <TableCell label="Period" className="text-xs text-muted-foreground">
                      {format(new Date(p.startDate), "MMM d, yyyy")} –{" "}
                      {format(new Date(p.endDate), "MMM d, yyyy")}
                    </TableCell>
                    <TableCell label="Status">
                      <StatusBadge value={p.status} />
                    </TableCell>
                    <TableCell className="text-right">
                      {p.status === "ACTIVE" ? (
                        <div className="flex justify-end gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={setActive.isPending}
                            onClick={() =>
                              setActive.mutate({
                                id: p.attache.id,
                                isActive: !p.attache.isActive,
                              })
                            }
                          >
                            {p.attache.isActive ? "Deactivate" : "Activate"}
                          </Button>
                          <Button
                            size="sm"
                            variant="secondary"
                            disabled={updateStatus.isPending}
                            onClick={() =>
                              updateStatus.mutate({
                                id: p.placementId,
                                status: "COMPLETED",
                              })
                            }
                          >
                            Complete
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            disabled={updateStatus.isPending}
                            onClick={() =>
                              updateStatus.mutate({
                                id: p.placementId,
                                status: "TERMINATED",
                              })
                            }
                          >
                            Terminate
                          </Button>
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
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
