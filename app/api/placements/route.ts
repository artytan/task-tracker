import { route } from "@/lib/api-handler";
import { AssignAttacheSchema } from "@/schemas/placement.schema";
import { placementService } from "@/server/modules/placement";

export const GET = route({ access: ["ADMIN", "SUPERVISOR"] }, ({ user }) =>
  user.role === "ADMIN"
    ? placementService.listAll()
    : placementService.listForSupervisor(user.id),
);

export const POST = route(
  { access: ["ADMIN"], schema: AssignAttacheSchema, status: 201 },
  ({ body }) => placementService.assignAttache(body),
);
