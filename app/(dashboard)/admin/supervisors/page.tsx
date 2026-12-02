"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, X } from "lucide-react";
import { format } from "date-fns";

import {
  RegisterSupervisorSchema,
  type RegisterSupervisorInput,
} from "@/schemas/user.schema";
import { useSupervisors } from "@/client/queries/users";
import { useDepartments } from "@/client/queries/departments";
import {
  useRegisterSupervisor,
  useSetUserActive,
} from "@/client/mutations/users";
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

export default function AdminSupervisorsPage() {
  const [open, setOpen] = useState(false);
  const { data, isLoading, isError, refetch } = useSupervisors();
  const { data: departments } = useDepartments();
  const register = useRegisterSupervisor();
  const setActive = useSetUserActive();

  const form = useForm<RegisterSupervisorInput>({
    resolver: zodResolver(RegisterSupervisorSchema),
    defaultValues: { fullName: "", email: "", password: "", departmentId: "" },
  });
  const { errors } = form.formState;

  function onSubmit(values: RegisterSupervisorInput) {
    register.mutate(values, {
      onSuccess: () => {
        form.reset();
        setOpen(false);
      },
    });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Supervisors"
        description="Register supervisors and see which department they belong to."
        actions={
          <Button onClick={() => setOpen((v) => !v)}>
            {open ? <X /> : <Plus />}
            {open ? "Close" : "Add supervisor"}
          </Button>
        }
      />

      {open && (
        <Card>
          <CardHeader>
            <CardTitle>Register supervisor</CardTitle>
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
                <Input
                  id="email"
                  type="email"
                  placeholder="name@lands.go.ke"
                  {...form.register("email")}
                />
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
              <div className="sm:col-span-2">
                <LoaderButton
                  type="submit"
                  isLoading={register.isPending}
                  loadingText="Registering..."
                >
                  Register supervisor
                </LoaderButton>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="p-0">
          {isLoading && <TableSkeleton rows={5} cols={4} />}
          {isError && <ErrorState onRetry={refetch} />}
          {data && data.length === 0 && (
            <EmptyState
              title="No supervisors yet"
              description="Add the first supervisor to start assigning attachés."
            />
          )}
          {data && data.length > 0 && (
            <Table stacked>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Registered</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.map((s) => (
                  <TableRow key={s.id}>
                    <TableCell className="font-medium">{s.fullName}</TableCell>
                    <TableCell label="Email" className="text-muted-foreground">
                      {s.email}
                    </TableCell>
                    <TableCell label="Department">
                      {s.department ? (
                        <Badge variant="outline">{s.department.code}</Badge>
                      ) : (
                        "—"
                      )}
                    </TableCell>
                    <TableCell label="Registered" className="text-xs text-muted-foreground">
                      {format(new Date(s.createdAt), "MMM d, yyyy")}
                    </TableCell>
                    <TableCell label="Status">
                      <StatusBadge value={s.isActive ? "ACTIVE" : "INACTIVE"} />
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        size="sm"
                        variant={s.isActive ? "destructive" : "secondary"}
                        disabled={setActive.isPending}
                        onClick={() =>
                          setActive.mutate({ id: s.id, isActive: !s.isActive })
                        }
                      >
                        {s.isActive ? "Deactivate" : "Activate"}
                      </Button>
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
