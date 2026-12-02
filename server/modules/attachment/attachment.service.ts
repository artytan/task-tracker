import "server-only";
import { attachmentRepository } from "./attachment.repository";
import { taskRepository } from "@/server/modules/task/task.repository";
import { badRequest, forbidden, notFound } from "@/lib/errors";
import { deleteStoredFile, readStoredFile, saveFile } from "@/lib/storage";
import { extensionOf, type UploadAttachmentInput } from "@/schemas/attachment.schema";

type Role = "ADMIN" | "SUPERVISOR" | "ATTACHE";

export const attachmentService = {
  async upload(
    taskId: string,
    userId: string,
    role: Role,
    { file }: UploadAttachmentInput,
  ) {
    const task = await taskRepository.findById(taskId);
    if (!task) throw notFound();

    if (role === "ATTACHE") {
      if (task.attacheId !== userId) throw forbidden();
      if (task.status !== "IN_PROGRESS") {
        throw badRequest("Documents can only be uploaded while the task is in progress");
      }
    } else if (role === "SUPERVISOR") {
      if (task.supervisorId !== userId) throw forbidden();
      if (task.status === "COMPLETED") throw badRequest("Task is already completed");
    } else {
      throw forbidden();
    }

    const storageKey = await saveFile(
      Buffer.from(await file.arrayBuffer()),
      extensionOf(file.name),
    );
    try {
      return await attachmentRepository.create({
        taskId,
        uploadedById: userId,
        fileName: file.name.slice(0, 200),
        mimeType: file.type || "application/octet-stream",
        size: file.size,
        storageKey,
      });
    } catch (e) {
      await deleteStoredFile(storageKey);
      throw e;
    }
  },

  async download(id: string, userId: string, role: Role) {
    const att = await attachmentRepository.findById(id);
    if (!att) throw notFound();
    if (role === "ATTACHE" && att.task.attacheId !== userId) throw forbidden();
    if (role === "SUPERVISOR" && att.task.supervisorId !== userId) throw forbidden();
    return { fileName: att.fileName, data: await readStoredFile(att.storageKey) };
  },

  async remove(id: string, userId: string) {
    const att = await attachmentRepository.findById(id);
    if (!att) throw notFound();
    if (att.uploadedById !== userId) throw forbidden("You can only delete your own files");
    if (att.task.status === "COMPLETED" || att.task.status === "SUBMITTED") {
      throw badRequest("Files can't be removed while awaiting review or after completion");
    }
    await attachmentRepository.delete(id);
    await deleteStoredFile(att.storageKey);
    return { ok: true };
  },
};
