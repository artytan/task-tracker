"use client";

import { useRef } from "react";
import { format } from "date-fns";
import { Download, FileText, Trash2, Upload } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { LoaderButton } from "@/components/ui/loader-button";
import { useDeleteAttachment, useUploadAttachment } from "@/client/mutations/task";
import { ALLOWED_EXTENSIONS } from "@/schemas/attachment.schema";
import type { TaskDetailDTO } from "@/types/api";

const ACCEPT = ALLOWED_EXTENSIONS.map((e) => `.${e}`).join(",");

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

type Props = {
  task: TaskDetailDTO;
  currentUserId?: string;
  canUpload?: boolean;
};

export function TaskAttachmentsCard({ task, currentUserId, canUpload }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const upload = useUploadAttachment();
  const remove = useDeleteAttachment(task.id);
  const canDelete = task.status !== "SUBMITTED" && task.status !== "COMPLETED";

  function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    files.forEach((file) => upload.mutate({ id: task.id, file }));
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Documents</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {canUpload && (
          <div>
            <input
              ref={inputRef}
              type="file"
              multiple
              accept={ACCEPT}
              className="hidden"
              onChange={onPick}
            />
            <LoaderButton
              type="button"
              variant="outline"
              isLoading={upload.isPending}
              loadingText="Uploading..."
              onClick={() => inputRef.current?.click()}
            >
              <Upload className="h-4 w-4" /> Upload document
            </LoaderButton>
            <p className="mt-2 text-xs text-muted-foreground">
              PDF, Word, Excel, PowerPoint, CSV, images, ZIP. Max 10 MB each.
            </p>
          </div>
        )}

        {task.attachments.length === 0 && (
          <p className="text-sm text-muted-foreground">No documents yet.</p>
        )}

        {task.attachments.map((a) => (
          <div
            key={a.id}
            className="flex items-center gap-3 rounded-xl border bg-muted/30 p-3 text-sm"
          >
            <FileText className="h-5 w-5 shrink-0 text-muted-foreground" />
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{a.fileName}</p>
              <p className="text-xs text-muted-foreground">
                {a.uploadedBy.fullName}
                {a.uploadedBy.role === "SUPERVISOR" ? " (supervisor)" : ""} ·{" "}
                {formatSize(a.size)} · {format(new Date(a.createdAt), "PPp")}
              </p>
            </div>
            <a
              href={`/api/attachments/${a.id}`}
              download
              aria-label={`Download ${a.fileName}`}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md hover:bg-muted"
            >
              <Download className="h-4 w-4" />
            </a>
            {canDelete && currentUserId === a.uploadedBy.id && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`Remove ${a.fileName}`}
                disabled={remove.isPending}
                onClick={() => remove.mutate(a.id)}
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
