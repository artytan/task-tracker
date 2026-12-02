import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/status-badge";
import type { AppRole } from "@/types/ui";
import type { TaskDetailDTO } from "@/types/api";

export function TaskDetailsCard({ task, viewer }: { task: TaskDetailDTO; viewer: AppRole }) {
  const overdue =
    task.dueDate && task.status !== "COMPLETED" && new Date(task.dueDate) < new Date();

  const rows: [string, React.ReactNode][] = [
    ["Status", <StatusBadge key="s" value={task.status} />],
    ["Priority", <StatusBadge key="p" value={task.priority} />],
    [
      "Due",
      task.dueDate ? (
        <span className={overdue ? "font-medium text-destructive" : undefined}>
          {format(new Date(task.dueDate), "PPp")}
          {overdue && " · overdue"}
        </span>
      ) : (
        "No deadline"
      ),
    ],
  ];
  if (viewer !== "SUPERVISOR") rows.push(["Assigned by", task.supervisor.fullName]);
  if (viewer !== "ATTACHE") rows.push(["Assigned to", task.attache.fullName]);
  rows.push(["Created", format(new Date(task.createdAt), "PP")]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Details</CardTitle>
      </CardHeader>
      <CardContent>
        <dl className="grid grid-cols-[auto_1fr] items-center gap-x-6 gap-y-3 text-sm">
          {rows.map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="min-w-0 text-right wrap-break-word">{value}</dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
}
