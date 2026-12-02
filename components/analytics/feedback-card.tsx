import Link from "next/link";
import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/status-badge";
import type { AttacheAnalyticsDTO } from "@/types/api";

export function FeedbackCard({ feedback }: { feedback: AttacheAnalyticsDTO["latestFeedback"] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Latest supervisor feedback</CardTitle>
      </CardHeader>
      <CardContent>
        {!feedback ? (
          <p className="text-sm text-muted-foreground">No reviews yet. Feedback appears here once a supervisor reviews your work.</p>
        ) : (
          <div className="space-y-2 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge value={feedback.decision} />
              <Link href={`/attache/tasks/${feedback.taskId}`} className="min-w-0 truncate font-medium hover:text-primary">
                {feedback.title}
              </Link>
            </div>
            <p className="wrap-break-word text-muted-foreground">
              {feedback.feedback || "No written feedback."}
            </p>
            <p className="text-xs text-muted-foreground">{format(new Date(feedback.createdAt), "PPp")}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
