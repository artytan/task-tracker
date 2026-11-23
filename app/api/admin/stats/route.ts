import { route } from "@/lib/api-handler";
import { adminService } from "@/server/modules/admin";

export const GET = route({ access: ["ADMIN"] }, () => adminService.getStats());
