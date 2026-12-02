import { apiClient } from "@/lib/axios";
import type { AnalyticsDTO, AttacheAnalyticsDTO } from "@/types/api";

export const analyticsApi = {
  async get(): Promise<AnalyticsDTO> {
    const { data } = await apiClient.get("/analytics");
    return data;
  },

  async mine(): Promise<AttacheAnalyticsDTO> {
    const { data } = await apiClient.get("/analytics/me");
    return data;
  },
};
