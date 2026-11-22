"use client";

import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/status-badge";
import { StatCard } from "@/components/shared/stat-card";
import { Users, UserCog, ClipboardList, Briefcase } from "lucide-react";
import { useAdminStats } from "@/client/queries/admin";
import { useCurrentUser } from "@/client/queries/users";
import { useTasks } from "@/client/queries/tasks";

export default function AdminDashboard() {
  const { user } = useCurrentUser();
  const { data: stats, isLoading } = useAdminStats();
  const { data: tasks } = useTasks();

  const recentTasks = (tasks ?? []).slice(0, 5);

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome, ${user?.name ?? "HR"}`}
        description="Ministry of Lands Attachment Programme Overview"
      />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Supervisors"
          value={stats?.supervisors}
          loading={isLoading}
          icon={UserCog}
          hint="Registered in the system"
        />
        <StatCard
          title="Attachés"
          value={stats?.attaches}
          loading={isLoading}
          icon={Users}
          hint="On attachment"
        />
        <StatCard
          title="Active Tasks"
          value={stats?.activeTasks}
          loading={isLoading}
          icon={ClipboardList}
          hint="Across all departments"
        />
        <StatCard
          title="Active Placements"
          value={stats?.placements}
          loading={isLoading}
          icon={Briefcase}
          hint="Currently running"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Tasks</CardTitle>
        </CardHeader>
        <CardContent>
          {recentTasks.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No tasks have been created yet.
            </p>
          ) : (
            <ul className="divide-y">
              {recentTasks.map((t) => (
                <li
                  key={t.id}
                  className="flex items-center justify-between py-3 text-sm"
                >
                  <span className="font-medium">{t.title}</span>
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
