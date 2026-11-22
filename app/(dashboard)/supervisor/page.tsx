"use client";

import Link from "next/link";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/components/shared/stat-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { Users, ClipboardList, Clock, CheckCircle2 } from "lucide-react";
import { usePlacements } from "@/client/queries/placement";
import { useTasks } from "@/client/queries/tasks";
import { useCurrentUser } from "@/client/queries/users";

export default function SupervisorDashboard() {
  const { user } = useCurrentUser();
  const { data: placements, isLoading: loadingPlacements } = usePlacements();
  const { data: tasks, isLoading: loadingTasks } = useTasks();

  const pending = tasks?.filter((t) => t.status === "SUBMITTED").length ?? 0;
  const inProgress =
    tasks?.filter((t) => t.status === "IN_PROGRESS").length ?? 0;
  const completed = tasks?.filter((t) => t.status === "COMPLETED").length ?? 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome, ${user?.name ?? "Supervisor"}`}
        description="Your attachment supervision overview"
      />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="My Attachés"
          value={placements?.length}
          loading={loadingPlacements}
          icon={Users}
          hint="Assigned to you"
        />

        <StatCard
          title="Awaiting Review"
          value={pending}
          loading={loadingTasks}
          icon={Clock}
          hint="Submitted by attachés"
        />

        <StatCard
          title="In Progress"
          value={inProgress}
          loading={loadingTasks}
          icon={ClipboardList}
          hint="Being worked on"
        />

        <StatCard
          title="Completed"
          value={completed}
          loading={loadingTasks}
          icon={CheckCircle2}
          hint="Reviewed & approved"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Tasks</CardTitle>
        </CardHeader>
        <CardContent>
          {!tasks || tasks.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No tasks created yet.
            </p>
          ) : (
            <ul className="divide-y">
              {tasks.slice(0, 5).map((t) => (
                <li
                  key={t.id}
                  className="flex items-center justify-between py-3 text-sm"
                >
                  <Link
                    href={`/supervisor/tasks/${t.id}`}
                    className="font-medium hover:text-primary"
                  >
                    {t.title}
                  </Link>
                  <StatusBadge value={t.status} />
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
