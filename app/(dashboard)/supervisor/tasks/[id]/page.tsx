"use client";

import { use } from "react";
import Link from "next/link";
import { useTask } from "@/client/queries/tasks";
import { PageHeader } from "@/components/shared/page-header";
import { LoadingState } from "@/components/shared/loading-state";
import { ErrorState } from "@/components/shared/error-state";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { TaskReviewsCard, TaskUpdatesCard } from "@/components/tasks/task-history";
import { ArrowLeft } from "lucide-react";
import { format } from "date-fns";
import { ReviewTaskForm } from "@/components/tasks/review-task-form";

export default function SupervisorTaskDetailPage({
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
        href="/supervisor/tasks"
        className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "w-fit")}
      >
        <ArrowLeft className="h-4 w-4" /> Back to tasks
      </Link>

      <PageHeader
        title={task.title}
        description={`Attaché: ${task.attache.fullName}`}
      />

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Priority</CardTitle>
          </CardHeader>
          <CardContent>
            <StatusBadge value={task.priority} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Status</CardTitle>
          </CardHeader>
          <CardContent>
            <StatusBadge value={task.status} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Due Date</CardTitle>
          </CardHeader>
          <CardContent>
            {task.dueDate ? format(new Date(task.dueDate), "PPp") : "—"}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Description</CardTitle>
        </CardHeader>
        <CardContent className="whitespace-pre-wrap text-sm">
          {task.description}
        </CardContent>
      </Card>

      <TaskUpdatesCard updates={task.updates} />

      {task.status === "SUBMITTED" && (
        <Card>
          <CardHeader>
            <CardTitle>Review Submission</CardTitle>
          </CardHeader>
          <CardContent>
            <ReviewTaskForm taskId={task.id} />
          </CardContent>
        </Card>
      )}

      <TaskReviewsCard reviews={task.reviews} />
    </div>
  );
}
