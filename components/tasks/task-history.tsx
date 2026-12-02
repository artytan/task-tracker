import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/status-badge";
import type { TaskDetailDTO } from "@/types/api";

export function TaskUpdatesCard({ updates }: { updates: TaskDetailDTO["updates"] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Progress Updates</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {updates.length === 0 && (
          <p className="text-sm text-muted-foreground">No updates yet.</p>
        )}
        {updates.map((u) => (
          <div key={u.id} className="rounded-xl border bg-muted/30 p-4 text-sm">
            <p className="wrap-break-word">{u.progressNote}</p>
            {u.challengeBlocker && (
              <p className="mt-1 wrap-break-word text-xs text-destructive">
                Blocker: {u.challengeBlocker}
              </p>
            )}
            <p className="mt-2 text-xs text-muted-foreground">
              {format(new Date(u.createdAt), "PPp")}
            </p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

export function TaskReviewsCard({ reviews }: { reviews: TaskDetailDTO["reviews"] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Review History</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {reviews.length === 0 && (
          <p className="text-sm text-muted-foreground">No reviews yet.</p>
        )}
        {reviews.map((r) => (
          <div key={r.id} className="rounded-xl border bg-muted/30 p-4 text-sm">
            <StatusBadge value={r.decision} />
            {r.feedback && <p className="mt-2 wrap-break-word">{r.feedback}</p>}
            <p className="mt-2 text-xs text-muted-foreground">
              {format(new Date(r.createdAt), "PPp")}
            </p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
