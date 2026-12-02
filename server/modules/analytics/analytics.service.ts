import "server-only";
import {
  addMonths,
  addWeeks,
  differenceInCalendarDays,
  differenceInHours,
  format,
  startOfMonth,
  startOfWeek,
  subDays,
  subMonths,
  subWeeks,
} from "date-fns";
import { analyticsRepository as repo } from "./analytics.repository";
import type {
  AnalyticsDTO,
  AttacheAnalyticsDTO,
  AttacheWorkloadDTO,
  AttentionFlag,
} from "@/types/api";

/** An attaché with open work but no activity for this many days is "quiet". */
export const QUIET_DAYS = 3;
const WEEKS = 8;
const ACTIVITY_DAYS = 84; // 12 weeks, shown as a calendar
const ENDING_SOON_DAYS = 14;
const WORKABLE = ["ASSIGNED", "IN_PROGRESS", "RETURNED"];
const FLAG_ORDER: Record<AttentionFlag, number> = { NO_WORK: 0, QUIET: 1, OVERDUE: 2 };

const latest = (...dates: (Date | null | undefined)[]) =>
  dates.reduce<Date | null>((a, d) => (d && (!a || d > a) ? d : a), null);

function dailyCounts(dates: Date[], now: Date) {
  const counts = new Map<string, number>();
  for (const d of dates) {
    const k = format(d, "yyyy-MM-dd");
    counts.set(k, (counts.get(k) ?? 0) + 1);
  }
  return Array.from({ length: ACTIVITY_DAYS }, (_, i) => {
    const date = format(subDays(now, ACTIVITY_DAYS - 1 - i), "yyyy-MM-dd");
    return { date, count: counts.get(date) ?? 0 };
  });
}

const inWeek = (d: Date, start: Date) => d >= start && d < addWeeks(start, 1);

export const analyticsService = {
  // ======================== supervisor / admin ============================
  async get(userId: string, role: "ADMIN" | "SUPERVISOR"): Promise<AnalyticsDTO> {
    const scope = role === "SUPERVISOR" ? userId : undefined;
    const isAdmin = role === "ADMIN";
    const now = new Date();
    const firstWeek = startOfWeek(subWeeks(now, WEEKS - 1), { weekStartsOn: 1 });

    const [placements, allPlacements, tasks, reviews, updates] = await Promise.all([
      repo.activePlacements(scope),
      repo.allPlacements(scope),
      repo.tasks(scope),
      repo.reviews(scope),
      repo.updatesSince(subDays(now, ACTIVITY_DAYS), scope),
    ]);
    const lastUpdates = await repo.latestUpdates(placements.map((p) => p.attacheId));
    const lastUpdate = new Map(lastUpdates.map((u) => [u.attacheId, u._max.createdAt]));

    const tasksByAttache = new Map<string, typeof tasks>();
    for (const t of tasks) {
      const list = tasksByAttache.get(t.attacheId) ?? [];
      list.push(t);
      tasksByAttache.set(t.attacheId, list);
    }

    // ---- per-attaché workload + flags -----------------------------------
    const seen = new Set<string>();
    const attaches: (AttacheWorkloadDTO & { departmentId: string })[] = [];
    for (const p of placements) {
      if (seen.has(p.attacheId)) continue;
      seen.add(p.attacheId);

      const mine = tasksByAttache.get(p.attacheId) ?? [];
      const open = mine.filter((t) => WORKABLE.includes(t.status));
      const awaitingReview = mine.filter((t) => t.status === "SUBMITTED").length;
      const overdue = open.filter((t) => t.dueDate && t.dueDate < now).length;
      const started = p.startDate <= now;

      const lastActivity = latest(p.startDate, lastUpdate.get(p.attacheId), ...mine.map((t) => t.updatedAt));
      const lastOpenActivity = latest(lastUpdate.get(p.attacheId), ...open.map((t) => t.updatedAt));

      const flags: AttentionFlag[] = [];
      // Awaiting the supervisor's review is the supervisor's move, not idleness.
      if (started && open.length === 0 && awaitingReview === 0) flags.push("NO_WORK");
      if (started && open.length > 0 && lastOpenActivity && differenceInCalendarDays(now, lastOpenActivity) >= QUIET_DAYS) {
        flags.push("QUIET");
      }
      if (overdue > 0) flags.push("OVERDUE");

      const idleSince = flags.includes("NO_WORK") ? lastActivity : lastOpenActivity;
      attaches.push({
        attacheId: p.attacheId,
        fullName: p.attache.fullName,
        supervisorId: p.supervisor.id,
        supervisorName: p.supervisor.fullName,
        departmentId: p.department.id,
        flags,
        openTasks: open.length,
        awaitingReview,
        overdueTasks: overdue,
        completedTasks: mine.filter((t) => t.status === "COMPLETED").length,
        totalTasks: mine.length,
        idleDays:
          (flags.includes("NO_WORK") || flags.includes("QUIET")) && idleSince
            ? differenceInCalendarDays(now, idleSince)
            : null,
      });
    }
    attaches.sort((a, b) => {
      const fa = a.flags.length ? Math.min(...a.flags.map((f) => FLAG_ORDER[f])) : 9;
      const fb = b.flags.length ? Math.min(...b.flags.map((f) => FLAG_ORDER[f])) : 9;
      return fa - fb || (b.idleDays ?? 0) - (a.idleDays ?? 0) || a.fullName.localeCompare(b.fullName);
    });

    // ---- tasks by stage, weekly throughput ------------------------------
    const statusCounts = { ASSIGNED: 0, IN_PROGRESS: 0, SUBMITTED: 0, RETURNED: 0, COMPLETED: 0 } as AnalyticsDTO["statusCounts"];
    for (const t of tasks) statusCounts[t.status as keyof typeof statusCounts]++;

    const approvals = reviews.filter((r) => r.decision === "APPROVED");
    const weekly = Array.from({ length: WEEKS }, (_, i) => {
      const start = addWeeks(firstWeek, i);
      return {
        weekStart: start.toISOString(),
        assigned: tasks.filter((t) => inWeek(t.createdAt, start)).length,
        completed: approvals.filter((r) => inWeek(r.createdAt, start)).length,
      };
    });

    // ---- review backlog (supervisor accountability) ---------------------
    const reviewBacklog = tasks
      .filter((t) => t.status === "SUBMITTED")
      .map((t) => ({
        taskId: t.id,
        title: t.title,
        attacheName: t.attache.fullName,
        supervisorName: t.supervisor.fullName,
        waitingDays: differenceInCalendarDays(now, t.updatedAt),
      }))
      .sort((a, b) => b.waitingDays - a.waitingDays)
      .slice(0, 8);

    // ---- quality: return rate + priority of open work -------------------
    const priorityMix = { LOW: 0, MEDIUM: 0, HIGH: 0 };
    for (const t of tasks) {
      if (t.status !== "COMPLETED") priorityMix[t.priority as keyof typeof priorityMix]++;
    }
    const returned = reviews.filter((r) => r.decision === "RETURNED").length;

    // ---- placements ------------------------------------------------------
    const placementsEnding = placements
      .map((p) => {
        const mine = tasksByAttache.get(p.attacheId) ?? [];
        return {
          attacheName: p.attache.fullName,
          supervisorName: p.supervisor.fullName,
          endDate: p.endDate.toISOString(),
          daysLeft: differenceInCalendarDays(p.endDate, now),
          completed: mine.filter((t) => t.status === "COMPLETED").length,
          total: mine.length,
        };
      })
      .filter((p) => p.daysLeft <= ENDING_SOON_DAYS)
      .sort((a, b) => a.daysLeft - b.daysLeft);

    const placementMix = { ACTIVE: 0, COMPLETED: 0, TERMINATED: 0 };
    for (const p of allPlacements) placementMix[p.status as keyof typeof placementMix]++;
    const firstMonth = startOfMonth(subMonths(now, 5));
    const placementsPerMonth = Array.from({ length: 6 }, (_, i) => {
      const start = addMonths(firstMonth, i);
      const end = addMonths(start, 1);
      return {
        month: start.toISOString(),
        count: allPlacements.filter((p) => p.startDate >= start && p.startDate < end).length,
      };
    });

    // ---- admin-only comparisons -----------------------------------------
    const departments = isAdmin
      ? Object.values(
          attaches.reduce<Record<string, AnalyticsDTO["departments"][number]>>((acc, a) => {
            const dep = placements.find((p) => p.department.id === a.departmentId)!.department;
            const row = (acc[dep.id] ??= { id: dep.id, name: dep.name, code: dep.code, attaches: 0, tasks: 0, completed: 0 });
            row.attaches++;
            row.tasks += a.totalTasks;
            row.completed += a.completedTasks;
            return acc;
          }, {}),
        ).sort((a, b) => b.attaches - a.attaches)
      : [];

    const supervisors = isAdmin
      ? Object.values(
          attaches.reduce<Record<string, AnalyticsDTO["supervisors"][number]>>((acc, a) => {
            const row = (acc[a.supervisorId] ??= {
              id: a.supervisorId, fullName: a.supervisorName, attaches: 0, tasks: 0,
              noWork: 0, quiet: 0, overdue: 0, awaitingReview: 0, oldestWaitDays: 0, reviews: 0, returned: 0,
            });
            row.attaches++;
            row.noWork += a.flags.includes("NO_WORK") ? 1 : 0;
            row.quiet += a.flags.includes("QUIET") ? 1 : 0;
            row.overdue += a.flags.includes("OVERDUE") ? 1 : 0;
            return acc;
          }, {}),
        ).map((s) => {
          const sTasks = tasks.filter((t) => t.supervisorId === s.id);
          const waiting = sTasks.filter((t) => t.status === "SUBMITTED");
          const sReviews = reviews.filter((r) => r.supervisorId === s.id);
          return {
            ...s,
            tasks: sTasks.length,
            awaitingReview: waiting.length,
            oldestWaitDays: Math.max(0, ...waiting.map((t) => differenceInCalendarDays(now, t.updatedAt))),
            reviews: sReviews.length,
            returned: sReviews.filter((r) => r.decision === "RETURNED").length,
          };
        }).sort((a, b) => b.noWork + b.quiet - (a.noWork + a.quiet) || b.oldestWaitDays - a.oldestWaitDays)
      : [];

    const count = (f: AttentionFlag) => attaches.filter((a) => a.flags.includes(f)).length;
    return {
      summary: { attaches: attaches.length, noWork: count("NO_WORK"), quiet: count("QUIET"), overdue: count("OVERDUE") },
      quietDays: QUIET_DAYS,
      statusCounts,
      weekly,
      attaches: attaches.map(({ departmentId: _d, ...a }) => a),
      reviewBacklog,
      priorityMix,
      returnRate: { reviews: reviews.length, returned },
      placementsEnding,
      placementMix,
      placementsPerMonth,
      activity: dailyCounts(updates.map((u) => u.createdAt), now),
      departments,
      supervisors,
    };
  },

  // ============================ one attaché ===============================
  async forAttache(attacheId: string): Promise<AttacheAnalyticsDTO> {
    const now = new Date();
    const firstWeek = startOfWeek(subWeeks(now, WEEKS - 1), { weekStartsOn: 1 });

    const [placement, tasks, reviews, updates] = await Promise.all([
      repo.placementOfAttache(attacheId),
      repo.tasksOfAttache(attacheId),
      repo.reviewsOfAttache(attacheId),
      repo.updatesOfAttacheSince(attacheId, subDays(now, ACTIVITY_DAYS)),
    ]);

    const totalDays = placement ? Math.max(1, differenceInCalendarDays(placement.endDate, placement.startDate)) : 0;
    const elapsed = placement
      ? Math.min(totalDays, Math.max(0, differenceInCalendarDays(now, placement.startDate)))
      : 0;

    const deadlines = tasks
      .filter((t) => WORKABLE.includes(t.status) && t.dueDate)
      .map((t) => ({
        taskId: t.id,
        title: t.title,
        status: t.status,
        dueDate: t.dueDate!.toISOString(),
        daysUntil: differenceInCalendarDays(t.dueDate!, now),
      }))
      .filter((t) => t.daysUntil <= 7)
      .sort((a, b) => a.daysUntil - b.daysUntil);

    const completed = tasks.filter((t) => t.status === "COMPLETED");
    const returnedIds = new Set(reviews.filter((r) => r.decision === "RETURNED").map((r) => r.taskId));
    const approvalOf = (taskId: string) =>
      reviews.find((r) => r.taskId === taskId && r.decision === "APPROVED")?.createdAt;
    const turnarounds = completed.flatMap((t) => {
      const a = approvalOf(t.id);
      return a ? [differenceInHours(a, t.createdAt) / 24] : [];
    });

    const approvals = reviews.filter((r) => r.decision === "APPROVED");
    const latestReview = reviews[0];
    return {
      placement: placement && {
        startDate: placement.startDate.toISOString(),
        endDate: placement.endDate.toISOString(),
        totalDays,
        daysElapsed: elapsed,
        daysLeft: Math.max(0, differenceInCalendarDays(placement.endDate, now)),
        supervisorName: placement.supervisor.fullName,
        department: placement.department.name,
        status: placement.status,
      },
      deadlines,
      activity: dailyCounts(updates.map((u) => u.createdAt), now),
      firstTimeApproval: {
        firstTime: completed.filter((t) => !returnedIds.has(t.id)).length,
        completed: completed.length,
      },
      avgTurnaroundDays: turnarounds.length
        ? Math.round((turnarounds.reduce((a, b) => a + b, 0) / turnarounds.length) * 10) / 10
        : null,
      latestFeedback: latestReview && {
        taskId: latestReview.taskId,
        title: latestReview.task.title,
        decision: latestReview.decision,
        feedback: latestReview.feedback,
        createdAt: latestReview.createdAt.toISOString(),
      },
      weekly: Array.from({ length: WEEKS }, (_, i) => {
        const start = addWeeks(firstWeek, i);
        return {
          weekStart: start.toISOString(),
          updates: updates.filter((u) => inWeek(u.createdAt, start)).length,
          approved: approvals.filter((r) => inWeek(r.createdAt, start)).length,
        };
      }),
    };
  },
};
