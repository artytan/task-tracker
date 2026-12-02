import { route } from "@/lib/api-handler";
import { UploadAttachmentSchema } from "@/schemas/attachment.schema";
import { attachmentService } from "@/server/modules/attachment";

export const POST = route<typeof UploadAttachmentSchema, { id: string }>(
  {
    access: ["ATTACHE", "SUPERVISOR"],
    schema: UploadAttachmentSchema,
    form: true,
    status: 201,
  },
  ({ user, params, body }) =>
    attachmentService.upload(params.id, user.id, user.role, body),
);
