import { useQuery } from "@tanstack/react-query";
import { analyticsApi } from "@/client/api/analytics";
import type { AnalyticsDTO, AttacheAnalyticsDTO } from "@/types/api";

export const analyticsKeys = {
  all: ["analytics"] as const,
};

export function useAnalytics() {
  return useQuery<AnalyticsDTO>({
    queryKey: analyticsKeys.all,
    queryFn: analyticsApi.get,
  });
}

export function useMyAnalytics() {
  return useQuery<AttacheAnalyticsDTO>({
    queryKey: [...analyticsKeys.all, "me"],
    queryFn: analyticsApi.mine,
  });
}
