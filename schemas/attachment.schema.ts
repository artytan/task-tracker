import { z } from "zod";

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

export const ALLOWED_EXTENSIONS = [
  "pdf", "doc", "docx", "xls", "xlsx", "csv", "ppt", "pptx",
  "txt", "rtf", "odt", "ods", "png", "jpg", "jpeg", "zip",
] as const;

export const extensionOf = (name: string) =>
  name.includes(".") ? name.split(".").pop()!.toLowerCase() : "";

export const UploadAttachmentSchema = z.object({
  file: z
    .instanceof(File, { message: "No file provided" })
    .refine((f) => f.size > 0, "File is empty")
    .refine(
      (f) => f.size <= MAX_UPLOAD_BYTES,
      `File exceeds ${MAX_UPLOAD_BYTES / 1024 / 1024} MB limit`,
    )
    .refine(
      (f) => (ALLOWED_EXTENSIONS as readonly string[]).includes(extensionOf(f.name)),
      "This file type is not allowed",
    ),
});
export type UploadAttachmentInput = z.infer<typeof UploadAttachmentSchema>;
