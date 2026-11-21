import { useQuery } from "@tanstack/react-query";
import { tasksApi } from "@/client/api/task";
import type { TaskListItemDTO, TaskDetailDTO } from "@/types/api";

export const taskKeys = {
  all: ["tasks"] as const,
  lists: () => [...taskKeys.all, "list"] as const,
  detail: (id: string) => [...taskKeys.all, "detail", id] as const,
};

export function useTasks() {
  return useQuery<TaskListItemDTO[]>({
    queryKey: taskKeys.lists(),
    queryFn: tasksApi.list,
  });
}

export function useTask(id: string) {
  return useQuery<TaskDetailDTO>({
    queryKey: taskKeys.detail(id),
    queryFn: () => tasksApi.detail(id),
    enabled: !!id,
  });
}
