import { route } from "@/lib/api-handler";
import { analyticsService } from "@/server/modules/analytics";

export const GET = route({ access: ["ADMIN", "SUPERVISOR"] }, ({ user }) =>
  analyticsService.get(user.id, user.role as "ADMIN" | "SUPERVISOR"),
);
