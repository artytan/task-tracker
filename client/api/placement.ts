import { apiClient } from "@/lib/axios";
import type {
  AssignAttacheInput,
  PlacementStatusEnum,
} from "@/schemas/placement.schema";
import type { PlacementListItemDTO } from "@/types/api";
import { z } from "zod";

export const placementsApi = {
  async list(): Promise<PlacementListItemDTO[]> {
    const { data } = await apiClient.get("/placements");
    return data;
  },
  async assignAttache(input: AssignAttacheInput) {
    const { data } = await apiClient.post("/placements", input);
    return data;
  },
  async updateStatus(id: string, status: z.infer<typeof PlacementStatusEnum>) {
    const { data } = await apiClient.patch(`/placements/${id}`, { status });
    return data;
  },
};
