"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Hourglass } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LoaderButton } from "@/components/ui/loader-button";
import {
  useAddTaskUpdate,
  useUpdateTaskStatus,
} from "@/client/mutations/task";
import {
  CreateTaskUpdateSchema,
  type CreateTaskUpdateInput,
} from "@/schemas/task-update.schema";
import type { TaskDetailDTO } from "@/types/api";

export function TaskActionsPanel({ task }: { task: TaskDetailDTO }) {
  const updateMutation = useAddTaskUpdate();
  const statusMutation = useUpdateTaskStatus();

  const form = useForm<CreateTaskUpdateInput>({
    resolver: zodResolver(CreateTaskUpdateSchema),
    defaultValues: { progressNote: "", challengeBlocker: "" },
  });
  const { errors } = form.formState;

  function logUpdate(values: CreateTaskUpdateInput) {
    updateMutation.mutate(
      {
        id: task.id,
        input: { ...values, challengeBlocker: values.challengeBlocker || null },
      },
      { onSuccess: () => form.reset() },
    );
  }

  const setStatus = (status: "IN_PROGRESS" | "SUBMITTED") =>
    statusMutation.mutate({ id: task.id, input: { status } });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Actions</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {task.status === "ASSIGNED" && (
          <LoaderButton
            onClick={() => setStatus("IN_PROGRESS")}
            isLoading={statusMutation.isPending}
            loadingText="Starting..."
            className="w-full sm:w-auto"
          >
            Start working
          </LoaderButton>
        )}

        {task.status === "RETURNED" && (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Your supervisor returned this task. Review the feedback below,
              then resume work.
            </p>
            <LoaderButton
              onClick={() => setStatus("IN_PROGRESS")}
              isLoading={statusMutation.isPending}
              loadingText="Resuming..."
              className="w-full sm:w-auto"
            >
              Resume work
            </LoaderButton>
          </div>
        )}

        {task.status === "IN_PROGRESS" && (
          <>
            <form onSubmit={form.handleSubmit(logUpdate)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="progressNote">Progress note</Label>
                <Textarea
                  id="progressNote"
                  placeholder="What have you done?"
                  {...form.register("progressNote")}
                />
                {errors.progressNote && (
                  <p className="text-xs text-destructive">
                    {errors.progressNote.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="challengeBlocker">
                  Challenge / blocker (optional)
                </Label>
                <Input
                  id="challengeBlocker"
                  placeholder="Any blockers?"
                  {...form.register("challengeBlocker")}
                />
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <LoaderButton
                  type="submit"
                  isLoading={updateMutation.isPending}
                  loadingText="Logging..."
                  className="flex-1"
                >
                  Log progress
                </LoaderButton>
                <LoaderButton
                  type="button"
                  variant="outline"
                  onClick={() => setStatus("SUBMITTED")}
                  isLoading={statusMutation.isPending}
                  loadingText="Submitting..."
                  className="flex-1"
                >
                  Submit for review
                </LoaderButton>
              </div>
            </form>
          </>
        )}

        {task.status === "SUBMITTED" && (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Hourglass className="h-4 w-4" />
            Your work is awaiting supervisor review.
          </p>
        )}

        {task.status === "COMPLETED" && (
          <p className="flex items-center gap-2 text-sm font-medium text-primary">
            <CheckCircle2 className="h-4 w-4" />
            This task has been completed and approved.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
