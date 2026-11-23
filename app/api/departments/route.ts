import { route } from "@/lib/api-handler";
import { departmentService } from "@/server/modules/department";

export const GET = route({}, async () => {
  const departments = await departmentService.listAll();
  return departments.map((d) => ({
    id: d.id,
    name: d.name,
    code: d.code,
    userCount: d._count.users,
    placementCount: d._count.placements,
  }));
});
