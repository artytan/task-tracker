import { apiClient } from "@/lib/axios";
import type { DepartmentListDTO } from "@/types/api";

export const departmentsApi = {
  async list(): Promise<DepartmentListDTO[]> {
    const { data } = await apiClient.get("/departments");
    return data;
  },
};
