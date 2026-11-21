import { useQuery } from "@tanstack/react-query";
import { placementsApi } from "@/client/api/placement";
import type { PlacementListItemDTO } from "@/types/api";

export const placementKeys = {
  all: ["placements"] as const,
  lists: () => [...placementKeys.all, "list"] as const,
};

export function usePlacements() {
  return useQuery<PlacementListItemDTO[]>({
    queryKey: placementKeys.lists(),
    queryFn: placementsApi.list,
  });
}
