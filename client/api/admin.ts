import { apiClient } from "@/lib/axios";
import type { AdminStatsDTO } from "@/types/api";

export const adminApi = {
  async stats(): Promise<AdminStatsDTO> {
    const { data } = await apiClient.get("/admin/stats");
    return data;
  },
};
