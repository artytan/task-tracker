import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { tasksApi } from "@/client/api/task";
import { taskKeys } from "@/client/queries/tasks";
import type {
  CreateTaskInput,
  ReviewTaskInput,
  UpdateTaskStatusInput,
} from "@/schemas/task.schema";
import type { CreateTaskUpdateInput } from "@/schemas/task-update.schema";
import { adminKeys } from "@/client/queries/admin";
import { ApiError } from "@/lib/axios";

export function useCreateTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateTaskInput) => tasksApi.create(input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: taskKeys.lists() });
      qc.invalidateQueries({ queryKey: adminKeys.stats });
      toast.success("Task assigned");
    },
    onError: (err: unknown) => {
      toast.error(
        err instanceof ApiError ? err.message : "Could not create task",
      );
    },
  });
}

export function useUpdateTaskStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateTaskStatusInput }) =>
      tasksApi.updateStatus(id, input),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: taskKeys.lists() });
      qc.invalidateQueries({ queryKey: adminKeys.stats });
      qc.invalidateQueries({ queryKey: taskKeys.detail(vars.id) });
      toast.success("Status updated");
    },
    onError: (err: unknown) => {
      toast.error(
        err instanceof ApiError ? err.message : "Status update failed",
      );
    },
  });
}

export function useAddTaskUpdate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: CreateTaskUpdateInput }) =>
      tasksApi.addUpdate(id, input),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: taskKeys.detail(vars.id) });
      toast.success("Progress logged");
    },
    onError: (err: unknown) => {
      toast.error(
        err instanceof ApiError ? err.message : "Could not log progress",
      );
    },
  });
}

export function useReviewTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: ReviewTaskInput }) =>
      tasksApi.review(id, input),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: taskKeys.lists() });
      qc.invalidateQueries({ queryKey: adminKeys.stats });
      qc.invalidateQueries({ queryKey: taskKeys.detail(vars.id) });
      toast.success("Review submitted");
    },
    onError: (err: unknown) => {
      toast.error(err instanceof ApiError ? err.message : "Review failed");
    },
  });
}
