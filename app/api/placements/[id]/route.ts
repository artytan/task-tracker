import { route } from "@/lib/api-handler";
import { UpdatePlacementStatusSchema } from "@/schemas/placement.schema";
import { placementService } from "@/server/modules/placement";

export const PATCH = route<
  typeof UpdatePlacementStatusSchema,
  { id: string }
>(
  { access: ["ADMIN", "SUPERVISOR"], schema: UpdatePlacementStatusSchema },
  ({ user, params, body }) =>
    placementService.updateStatus(user.id, user.role, params.id, body.status),
);
