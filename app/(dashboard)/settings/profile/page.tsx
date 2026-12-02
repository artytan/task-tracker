"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  UpdateCredentialsSchema,
  type UpdateCredentialsInput,
} from "@/schemas/user.schema";
import { useCurrentUser } from "@/client/queries/users";
import { useUpdateCredentials } from "@/client/mutations/users";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LoaderButton } from "@/components/ui/loader-button";

export default function ProfilePage() {
  const { user } = useCurrentUser();
  const update = useUpdateCredentials();

  const form = useForm<UpdateCredentialsInput>({
    resolver: zodResolver(UpdateCredentialsSchema),
    defaultValues: { fullName: "", email: "", password: "", currentPassword: "" },
  });
  const { errors } = form.formState;

  useEffect(() => {
    if (user) {
      form.reset({
        fullName: user.name ?? "",
        email: user.email ?? "",
        password: "",
        currentPassword: "",
      });
    }
  }, [user, form]);

  function onSubmit(values: UpdateCredentialsInput) {
    const payload: UpdateCredentialsInput = {
      fullName: values.fullName,
      email: values.email,
      ...(values.password
        ? { password: values.password, currentPassword: values.currentPassword }
        : {}),
    };
    update.mutate(payload, {
      onSuccess: () =>
        form.reset({ ...form.getValues(), password: "", currentPassword: "" }),
    });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Profile"
        description="Update your name, email or password."
      />

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Account details</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4">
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
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Change password</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4">
            <div className="space-y-2">
              <Label htmlFor="currentPassword">Current password</Label>
              <Input
                id="currentPassword"
                type="password"
                autoComplete="current-password"
                {...form.register("currentPassword")}
              />
              {errors.currentPassword && (
                <p className="text-xs text-destructive">
                  {errors.currentPassword.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">New password</Label>
              <Input
                id="password"
                type="password"
                autoComplete="new-password"
                placeholder="Leave blank to keep current"
                {...form.register("password")}
              />
              {errors.password && (
                <p className="text-xs text-destructive">
                  {errors.password.message}
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        </div>

        <LoaderButton
          type="submit"
          isLoading={update.isPending}
          loadingText="Saving..."
        >
          Save changes
        </LoaderButton>
      </form>
    </div>
  );
}
