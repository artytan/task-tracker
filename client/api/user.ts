import { apiClient } from "@/lib/axios";
import type {
  RegisterSupervisorInput,
  UpdateCredentialsInput,
} from "@/schemas/user.schema";
import type { UserResponse } from "@/schemas/user.schema";
import type { SupervisorListItemDTO } from "@/types/api";

export const usersApi = {
  async updateCredentials(
    input: UpdateCredentialsInput,
  ): Promise<UserResponse> {
    const { data } = await apiClient.patch("/users/me", input);
    return data;
  },
  async listSupervisors(): Promise<SupervisorListItemDTO[]> {
    const { data } = await apiClient.get("/users/supervisors");
    return data;
  },
  async setActive(id: string, isActive: boolean) {
    const { data } = await apiClient.patch(`/users/${id}/status`, { isActive });
    return data as { id: string; isActive: boolean };
  },
  async registerSupervisor(input: RegisterSupervisorInput) {
    const { data } = await apiClient.post("/users/supervisors", input);
    return data;
  },
};
