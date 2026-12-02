import { route } from "@/lib/api-handler";
import { analyticsService } from "@/server/modules/analytics";

export const GET = route({ access: ["ATTACHE"] }, ({ user }) =>
  analyticsService.forAttache(user.id),
);
