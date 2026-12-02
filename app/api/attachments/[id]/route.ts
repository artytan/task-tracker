import { route } from "@/lib/api-handler";
import { attachmentService } from "@/server/modules/attachment";

export const GET = route<undefined, { id: string }>(
  {},
  async ({ user, params }) => {
    const { fileName, data } = await attachmentService.download(
      params.id,
      user.id,
      user.role,
    );
    const ascii = fileName.replace(/[^\x20-\x7e]|["\\]/g, "_");
    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": "application/octet-stream",
        "Content-Length": String(data.length),
        "Content-Disposition": `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(fileName)}`,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, no-store",
      },
    });
  },
);

export const DELETE = route<undefined, { id: string }>(
  { access: ["ATTACHE", "SUPERVISOR"] },
  ({ user, params }) => attachmentService.remove(params.id, user.id),
);
