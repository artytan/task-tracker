import { z } from "zod";

export const PlacementStatusEnum = z.enum([
  "ACTIVE",
  "COMPLETED",
  "TERMINATED",
]);

export const AssignAttacheSchema = z
  .object({
    fullName: z.string().min(2).max(100),
    email: z.string().email(),
    password: z.string().min(8),
    departmentId: z.string().cuid(),
    supervisorId: z.string().cuid(),
    startDate: z.string().datetime(),
    endDate: z.string().datetime(),
  })
  .refine((d) => new Date(d.endDate) > new Date(d.startDate), {
    message: "End date must be after start date",
    path: ["endDate"],
  });
export type AssignAttacheInput = z.infer<typeof AssignAttacheSchema>;

export const UpdatePlacementStatusSchema = z.object({
  status: PlacementStatusEnum,
});
export type UpdatePlacementStatusInput = z.infer<
  typeof UpdatePlacementStatusSchema
>;
