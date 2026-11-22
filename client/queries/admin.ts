import { useQuery } from "@tanstack/react-query";
import { adminApi } from "@/client/api/admin";
import type { AdminStatsDTO } from "@/types/api";

export const adminKeys = {
  stats: ["admin", "stats"] as const,
};

export function useAdminStats() {
  return useQuery<AdminStatsDTO>({
    queryKey: adminKeys.stats,
    queryFn: adminApi.stats,
  });
}
