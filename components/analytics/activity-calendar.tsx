import { addDays, format, parseISO } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ActivityDayDTO } from "@/types/api";

const LEVELS = [
  "var(--muted)",
  "color-mix(in oklch, var(--primary) 28%, var(--card))",
  "color-mix(in oklch, var(--primary) 50%, var(--card))",
  "color-mix(in oklch, var(--primary) 75%, var(--card))",
  "var(--primary)",
];
const level = (n: number) => (n === 0 ? 0 : n === 1 ? 1 : n === 2 ? 2 : n <= 4 ? 3 : 4);

export function currentStreak(days: ActivityDayDTO[]) {
  let i = days.length - 1;
  if (i >= 0 && days[i].count === 0) i--; 
  let n = 0;
  for (; i >= 0 && days[i].count > 0; i--) n++;
  return n;
}

export function ActivityCalendar({
  data,
  title,
  subtitle,
  unit,
}: {
  data: ActivityDayDTO[];
  title: string;
  subtitle: string;
  unit: string;
}) {
  const first = parseISO(data[0].date);
  const offset = (first.getDay() + 6) % 7; // Monday = row 0
  const cells: (ActivityDayDTO | null)[] = [...Array(offset).fill(null), ...data];
  const active = data.filter((d) => d.count > 0).length;
  const streak = currentStreak(data);
  const total = data.reduce((n, d) => n + d.count, 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <p className="mt-1 text-xs text-muted-foreground">{subtitle}</p>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="overflow-x-auto pb-1">
          <div className="flex gap-2">
            <div className="grid grid-rows-7 gap-0.75 pt-0 text-[10px] leading-none text-muted-foreground" aria-hidden>
              {["Mon", "", "Wed", "", "Fri", "", "Sun"].map((d, i) => (
                <span key={i} className="flex h-4 items-center sm:h-5">{d}</span>
              ))}
            </div>
            <div
              role="img"
              aria-label={`Activity calendar: ${active} active days in the last ${data.length} days, ${total} ${unit} in total, current streak ${streak} days.`}
              className="grid grid-flow-col grid-rows-7 gap-0.75"
            >
              {cells.map((c, i) =>
                c ? (
                  <span
                    key={c.date}
                    title={`${format(parseISO(c.date), "EEE, MMM d")}: ${c.count} ${unit}`}
                    className="size-4 rounded-[3px] sm:size-5"
                    style={{ background: LEVELS[level(c.count)] }}
                  />
                ) : (
                  <span key={`pad-${i}`} className="size-4 sm:size-5" />
                ),
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-xs text-muted-foreground">
          <p>
            <span className="font-medium text-foreground tabular-nums">{active}</span> active days ·{" "}
            <span className="font-medium text-foreground tabular-nums">{streak}</span>-day streak ·{" "}
            <span className="font-medium text-foreground tabular-nums">{total}</span> {unit}
          </p>
          <div className="flex items-center gap-1.5" aria-hidden>
            Less
            {LEVELS.map((c, i) => (
              <span key={i} className="size-3 rounded-[3px]" style={{ background: c }} />
            ))}
            More
          </div>
        </div>
        <p className="sr-only">Last day shown: {format(addDays(first, data.length - 1), "PPP")}</p>
      </CardContent>
    </Card>
  );
}
