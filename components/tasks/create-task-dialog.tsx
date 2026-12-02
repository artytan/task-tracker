"use client";

import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { LoaderButton } from "@/components/ui/loader-button";
import { SelectField } from "@/components/shared/select-field";
import { useCreateTask } from "@/client/mutations/task";
import { usePlacements } from "@/client/queries/placement";
import { CreateTaskSchema, type CreateTaskInput } from "@/schemas/task.schema";

type FormValues = z.input<typeof CreateTaskSchema>;

const PRIORITIES = [
  { value: "LOW", label: "Low" },
  { value: "MEDIUM", label: "Medium" },
  { value: "HIGH", label: "High" },
];

export function CreateTaskDialog({
  open,
  onOpenChange,
  defaultAttacheId,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Preselects the attaché (e.g. from the "needs attention" list). */
  defaultAttacheId?: string;
}) {
  const mutation = useCreateTask();
  const { data: placements } = usePlacements();

  const form = useForm<FormValues, unknown, CreateTaskInput>({
    resolver: zodResolver(CreateTaskSchema),
    defaultValues: {
      attacheId: "",
      title: "",
      description: "",
      priority: "MEDIUM",
      dueDate: null,
    },
  });
  const { errors } = form.formState;

  useEffect(() => {
    if (open) form.setValue("attacheId", defaultAttacheId ?? "");
  }, [open, defaultAttacheId, form]);

  function onSubmit(values: CreateTaskInput) {
    mutation.mutate(values, {
      onSuccess: () => {
        form.reset();
        onOpenChange(false);
      },
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-130">
        <DialogHeader>
          <DialogTitle>Create task</DialogTitle>
          <DialogDescription>
            Assign a new task to one of your attachés.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="attacheId">Attaché</Label>
            <Controller
              control={form.control}
              name="attacheId"
              render={({ field }) => (
                <SelectField
                  id="attacheId"
                  value={field.value}
                  onChange={field.onChange}
                  placeholder="Select attaché"
                  options={(placements ?? []).map((p) => ({
                    value: p.attache.id,
                    label: p.attache.fullName,
                  }))}
                />
              )}
            />
            {errors.attacheId && (
              <p className="text-xs text-destructive">
                Please select an attaché
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input id="title" placeholder="Task title" {...form.register("title")} />
            {errors.title && (
              <p className="text-xs text-destructive">{errors.title.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Describe the task..."
              {...form.register("description")}
            />
            {errors.description && (
              <p className="text-xs text-destructive">
                {errors.description.message}
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="priority">Priority</Label>
              <Controller
                control={form.control}
                name="priority"
                render={({ field }) => (
                  <SelectField
                    id="priority"
                    value={field.value}
                    onChange={field.onChange}
                    options={PRIORITIES}
                  />
                )}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="dueDate">Due date (optional)</Label>
              <Input
                id="dueDate"
                type="datetime-local"
                onChange={(e) => {
                  const v = e.target.value;
                  form.setValue("dueDate", v ? new Date(v).toISOString() : null);
                }}
              />
              {errors.dueDate && (
                <p className="text-xs text-destructive">Invalid date</p>
              )}
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <LoaderButton
              type="submit"
              isLoading={mutation.isPending}
              loadingText="Creating..."
            >
              Create task
            </LoaderButton>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
