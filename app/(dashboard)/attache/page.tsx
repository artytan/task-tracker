"use client";

import Link from "next/link";
import { Grid } from "@/components/dashboard/grid";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/components/shared/stat-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { ClipboardList, Clock, CheckCircle2, AlertCircle } from "lucide-react";
import { useTasks } from "@/client/queries/tasks";
import { useCurrentUser } from "@/client/queries/users";
import { AttacheAnalyticsOverview } from "@/components/analytics/attache-analytics-overview";

export default function AttacheDashboard() {
  const { user } = useCurrentUser();
  const { data: tasks, isLoading } = useTasks();

  const assigned = tasks?.filter((t) => t.status === "ASSIGNED").length ?? 0;
  const inProgress =
    tasks?.filter((t) => t.status === "IN_PROGRESS").length ?? 0;
  const submitted = tasks?.filter((t) => t.status === "SUBMITTED").length ?? 0;
  const completed = tasks?.filter((t) => t.status === "COMPLETED").length ?? 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome, ${user?.name ?? "Attaché"}`}
        description="Your attachment tasks overview"
      />

      <Grid cols={4}>
        <StatCard
          title="Assigned"
          value={assigned}
          loading={isLoading}
          icon={ClipboardList}
          hint="New tasks"
        />

        <StatCard
          title="In Progress"
          value={inProgress}
          loading={isLoading}
          icon={Clock}
          hint="Being worked on"
        />

        <StatCard
          title="Awaiting Review"
          value={submitted}
          loading={isLoading}
          icon={AlertCircle}
          hint="Sent to supervisor"
        />

        <StatCard
          title="Completed"
          value={completed}
          loading={isLoading}
          icon={CheckCircle2}
          hint="Approved by supervisor"
        />
      </Grid>

      <AttacheAnalyticsOverview recentTasks={(
        <Card>
          <CardHeader>
            <CardTitle>Recent Tasks</CardTitle>
          </CardHeader>
          <CardContent>
            {!tasks || tasks.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No tasks assigned yet.
              </p>
            ) : (
              <ul className="divide-y">
                {tasks.slice(0, 5).map((t) => (
                  <li
                    key={t.id}
                    className="flex items-center justify-between py-3 text-sm"
                  >
                    <Link
                      href={`/attache/tasks/${t.id}`}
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
      )} />

    </div>
  );
}
