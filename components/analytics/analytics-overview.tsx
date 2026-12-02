"use client";

import { AlertTriangle, CalendarClock, Clock, UserX } from "lucide-react";
import { useAnalytics } from "@/client/queries/analytics";
import { StatCard } from "@/components/shared/stat-card";
import { LoadingState } from "@/components/shared/loading-state";
import { ErrorState } from "@/components/shared/error-state";
import { Cell, Grid } from "@/components/dashboard/grid";
import { ActivityCalendar } from "./activity-calendar";
import { AttentionPanel } from "./attention-panel";
import { DepartmentBars } from "./department-bars";
import { PlacementOverview } from "./placement-overview";
import { PlacementsEnding } from "./placements-ending";
import { QualityCard } from "./quality-card";
import { ReviewBacklog } from "./review-backlog";
import { StatusBars } from "./status-bars";
import { SupervisorTable } from "./supervisor-table";
import { WeeklyChart } from "./weekly-chart";
import { WorkloadList } from "./workload-list";

export function AnalyticsOverview({
  showSupervisor,
  onAssign,
  recentTasks,
}: {
  showSupervisor?: boolean;
  onAssign?: (attacheId: string) => void;
  recentTasks?: React.ReactNode;
}) {
  const { data, isLoading, isError, refetch } = useAnalytics();

  if (isLoading) return <LoadingState label="Loading analytics..." />;
  if (isError || !data) return <ErrorState onRetry={refetch} />;
  const { summary } = data;

  return (
    <section className="space-y-4" aria-label="Attachment analytics">
      <Grid cols={4}>
        <StatCard title="No work" value={summary.noWork} loading={false} icon={UserX} hint={`Of ${summary.attaches} attachés · no open task`} />
        <StatCard title="Gone quiet" value={summary.quiet} loading={false} icon={Clock} hint={`No activity for ${data.quietDays}+ days`} />
        <StatCard title="Overdue" value={summary.overdue} loading={false} icon={AlertTriangle} hint="Attachés past a deadline" />
        <StatCard title="Ending soon" value={data.placementsEnding.length} loading={false} icon={CalendarClock} hint="Placements ending within 14 days" />
      </Grid>

      <Grid>
        <Cell>
          <AttentionPanel
            attaches={data.attaches}
            quietDays={data.quietDays}
            showSupervisor={showSupervisor}
            onAssign={onAssign}
          />
        </Cell>
        <Cell>
          <ReviewBacklog items={data.reviewBacklog} showSupervisor={showSupervisor} />
        </Cell>
      </Grid>

      <Grid cols={3}>
        <Cell span={2}>
          <WeeklyChart
            data={data.weekly.map((w) => ({ weekStart: w.weekStart, neutral: w.assigned, accent: w.completed }))}
            title="Work per week"
            subtitle={`Tasks assigned vs tasks approved, last ${data.weekly.length} weeks`}
            accentLabel="Completed (approved)"
            neutralLabel="Assigned"
          />
        </Cell>
        <Cell>
          <StatusBars counts={data.statusCounts} />
        </Cell>
      </Grid>

      {showSupervisor && (
        <>
          <SupervisorTable supervisors={data.supervisors} />
          <Grid>
            <Cell>
              <DepartmentBars departments={data.departments} />
            </Cell>
            <Cell>
              <PlacementOverview mix={data.placementMix} perMonth={data.placementsPerMonth} />
            </Cell>
          </Grid>
        </>
      )}

      <Grid>
        <Cell>
          <QualityCard returnRate={data.returnRate} priorityMix={data.priorityMix} />
        </Cell>
        <Cell>
          <PlacementsEnding items={data.placementsEnding} showSupervisor={showSupervisor} />
        </Cell>
      </Grid>

      <Grid>
        <Cell>
          <WorkloadList attaches={data.attaches} showSupervisor={showSupervisor} />
        </Cell>
        <div className="min-w-0 space-y-4">
          <ActivityCalendar
            data={data.activity}
            title="Activity calendar"
            subtitle="Progress updates logged each day. Gaps mean nobody logged work."
            unit="updates"
          />
          {recentTasks}
        </div>
      </Grid>
    </section>
  );
}
