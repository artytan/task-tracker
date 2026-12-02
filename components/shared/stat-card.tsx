import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function StatCard({
  title,
  value,
  loading,
  icon: Icon,
  hint,
}: {
  title: string;
  value: number | string | undefined;
  loading: boolean;
  icon: React.ElementType;
  hint?: string;
}) {
  return (
    <Card className="transition-shadow hover:shadow-md">
      <CardContent className="flex items-start justify-between gap-2 px-3 sm:gap-4 sm:px-4">
        <div className="min-w-0 space-y-1">
          <p className="text-xs text-muted-foreground sm:text-sm">{title}</p>
          {loading ? (
            <Skeleton className="h-9 w-16" />
          ) : (
            <p className="text-2xl font-semibold tracking-tight sm:text-3xl">
              {value ?? 0}
            </p>
          )}
          {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
        </div>
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary sm:h-11 sm:w-11">
          <Icon className="h-5 w-5" />
        </span>
      </CardContent>
    </Card>
  );
}
