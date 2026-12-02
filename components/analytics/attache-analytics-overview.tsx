"use client";

import { CalendarCheck, Flame, Repeat2, Timer } from "lucide-react";
import { useMyAnalytics } from "@/client/queries/analytics";
import { StatCard } from "@/components/shared/stat-card";
import { LoadingState } from "@/components/shared/loading-state";
import { ErrorState } from "@/components/shared/error-state";
import { Cell, Grid } from "@/components/dashboard/grid";
import { ActivityCalendar, currentStreak } from "./activity-calendar";
import { DeadlinesCard } from "./deadlines-card";
import { FeedbackCard } from "./feedback-card";
import { PlacementProgress } from "./placement-progress";
import { WeeklyChart } from "./weekly-chart";

export function AttacheAnalyticsOverview({ recentTasks }: { recentTasks?: React.ReactNode }) {
  const { data, isLoading, isError, refetch } = useMyAnalytics();
  if (isLoading) return <LoadingState label="Loading your progress..." />;
  if (isError || !data) return <ErrorState onRetry={refetch} />;

  const { firstTime, completed } = data.firstTimeApproval;
  const activeDays = data.activity.filter((d) => d.count > 0).length;

  return (
    <section className="space-y-4" aria-label="Your progress">
      <Grid cols={4}>
        <StatCard
          title="First-time approval"
          value={completed ? `${Math.round((firstTime / completed) * 100)}%` : "—"}
          loading={false}
          icon={Repeat2}
          hint={completed ? `${firstTime} of ${completed} approved without a return` : "No approved tasks yet"}
        />
        <StatCard
          title="Average turnaround"
          value={data.avgTurnaroundDays === null ? "—" : `${data.avgTurnaroundDays} d`}
          loading={false}
          icon={Timer}
          hint="From assigned to approved"
        />
        <StatCard title="Active days" value={activeDays} loading={false} icon={CalendarCheck} hint="Last 12 weeks" />
        <StatCard title="Current streak" value={`${currentStreak(data.activity)} d`} loading={false} icon={Flame} hint="Days in a row with progress logged" />
      </Grid>

      <Grid>
        <Cell><PlacementProgress placement={data.placement} /></Cell>
        <Cell><DeadlinesCard deadlines={data.deadlines} /></Cell>
      </Grid>

      <Grid cols={3}>
        <Cell span={2}>
          <WeeklyChart
            data={data.weekly.map((w) => ({ weekStart: w.weekStart, neutral: w.updates, accent: w.approved }))}
            title="Your week by week"
            subtitle={`Progress updates logged vs tasks approved, last ${data.weekly.length} weeks`}
            accentLabel="Tasks approved"
            neutralLabel="Updates logged"
          />
        </Cell>
        <Cell><FeedbackCard feedback={data.latestFeedback} /></Cell>
      </Grid>

      <Grid>
        <Cell>
          <ActivityCalendar
            data={data.activity}
            title="Activity calendar"
            subtitle="Each square is a day. Darker means more progress updates."
            unit="updates"
          />
        </Cell>
        {recentTasks && <Cell>{recentTasks}</Cell>}
      </Grid>
    </section>
  );
}
