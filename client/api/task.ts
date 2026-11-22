import { apiClient } from "@/lib/axios";
import type {
  CreateTaskInput,
  ReviewTaskInput,
  UpdateTaskStatusInput,
} from "@/schemas/task.schema";
import type { CreateTaskUpdateInput } from "@/schemas/task-update.schema";
import type { TaskListItemDTO, TaskDetailDTO } from "@/types/api";

export const tasksApi = {
  async list(): Promise<TaskListItemDTO[]> {
    const { data } = await apiClient.get("/tasks");
    return data;
  },

  async detail(id: string): Promise<TaskDetailDTO> {
    const { data } = await apiClient.get(`/tasks/${id}`);
    return data;
  },

  async create(input: CreateTaskInput) {
    const { data } = await apiClient.post("/tasks", input);
    return data;
  },

  async updateStatus(id: string, input: UpdateTaskStatusInput) {
    const { data } = await apiClient.patch(`/tasks/${id}`, input);
    return data;
  },

  async addUpdate(id: string, input: CreateTaskUpdateInput) {
    const { data } = await apiClient.post(`/tasks/${id}/updates`, input);
    return data;
  },

  async review(id: string, input: ReviewTaskInput) {
    const { data } = await apiClient.post(`/tasks/${id}/reviews`, input);
    return data;
  },
};
