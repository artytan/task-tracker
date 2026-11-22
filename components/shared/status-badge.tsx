import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const tones: Record<string, string> = {
  ASSIGNED: "bg-slate-500/10 text-slate-600 dark:text-slate-300",
  IN_PROGRESS: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
  SUBMITTED: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  RETURNED: "bg-rose-500/10 text-rose-700 dark:text-rose-300",
  COMPLETED: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  ACTIVE: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  INACTIVE: "bg-slate-500/10 text-slate-600 dark:text-slate-300",
  TERMINATED: "bg-rose-500/10 text-rose-700 dark:text-rose-300",
  APPROVED: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  LOW: "bg-slate-500/10 text-slate-600 dark:text-slate-300",
  MEDIUM: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  HIGH: "bg-rose-500/10 text-rose-700 dark:text-rose-300",
};

export function StatusBadge({
  value,
  className,
}: {
  value: string;
  className?: string;
}) {
  return (
    <Badge
      variant="secondary"
      className={cn("h-6 px-2.5", tones[value], className)}
    >
      {value.replaceAll("_", " ")}
    </Badge>
  );
}
