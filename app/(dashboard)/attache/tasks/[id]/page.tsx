"use client";

import { use } from "react";
import Link from "next/link";
import { useTask } from "@/client/queries/tasks";
import { PageHeader } from "@/components/shared/page-header";
import { LoadingState } from "@/components/shared/loading-state";
import { ErrorState } from "@/components/shared/error-state";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { TaskReviewsCard, TaskUpdatesCard } from "@/components/tasks/task-history";
import { TaskDetailsCard } from "@/components/tasks/task-details-card";
import { TaskAttachmentsCard } from "@/components/tasks/task-attachments";
import { ArrowLeft } from "lucide-react";
import { TaskActionsPanel } from "@/components/attache/task-action-panel";

export default function AttacheTaskDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { data: task, isLoading, isError, refetch } = useTask(id);

  if (isLoading) return <LoadingState label="Loading task..." />;
  if (isError || !task) return <ErrorState onRetry={refetch} />;

  return (
    <div className="space-y-6">
      <Link
        href="/attache/tasks"
        className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "w-fit")}
      >
        <ArrowLeft className="h-4 w-4" /> Back to tasks
      </Link>

      <PageHeader
        title={task.title}
        description={`Supervisor: ${task.supervisor.fullName}`}
      />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="min-w-0 space-y-4 xl:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Description</CardTitle>
            </CardHeader>
            <CardContent className="whitespace-pre-wrap wrap-break-word text-sm">
              {task.description}
            </CardContent>
          </Card>
          <TaskActionsPanel task={task} />

          <TaskUpdatesCard updates={task.updates} />
        </div>

        <div className="min-w-0 space-y-4">
          <TaskDetailsCard task={task} viewer="ATTACHE" />
          <TaskAttachmentsCard
            task={task}
            currentUserId={task.attache.id}
            canUpload={task.status === "IN_PROGRESS"}
          />
          <TaskReviewsCard reviews={task.reviews} />
        </div>
      </div>
    </div>
  );
}
