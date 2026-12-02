"use client";

import { useEffect, useRef, useState } from "react";
import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const H = 220;
const M = { top: 12, right: 26, bottom: 28, left: 34 };
const ACCENT = "var(--primary)";
const NEUTRAL = "var(--muted-foreground)";

function useWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const next = Math.round(e.contentRect.width);
      if (next > 0) setW(next);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

export type WeekPoint = { weekStart: string; neutral: number; accent: number };

export function WeeklyChart({
  data,
  title,
  subtitle,
  accentLabel,
  neutralLabel,
}: {
  data: WeekPoint[];
  title: string;
  subtitle: string;
  accentLabel: string;
  neutralLabel: string;
}) {
  const [ref, width] = useWidth();
  const [active, setActive] = useState<number | null>(null);
  const [asTable, setAsTable] = useState(false);

  const max = Math.max(0, ...data.flatMap((d) => [d.neutral, d.accent]));
  const top = Math.max(4, Math.ceil(max / 4) * 4);
  const ticks = [0, 1, 2, 3, 4].map((i) => (top / 4) * i);
  const pw = Math.max(0, width - M.left - M.right);
  const ph = H - M.top - M.bottom;
  const x = (i: number) => M.left + (data.length === 1 ? pw / 2 : (pw * i) / (data.length - 1));
  const y = (v: number) => M.top + ph - (v / top) * ph;
  const path = (key: "neutral" | "accent") =>
    data.map((d, i) => `${i ? "L" : "M"}${x(i)},${y(d[key])}`).join(" ");
  const labelEvery = pw / data.length < 52 ? 2 : 1;
  const last = data.length - 1;
  const a = active !== null ? data[active] : null;

  function onMove(e: React.PointerEvent<SVGSVGElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - box.left - M.left;
    const i = Math.round((px / pw) * (data.length - 1));
    setActive(Math.min(last, Math.max(0, i)));
  }
  function onKey(e: React.KeyboardEvent) {
    if (e.key === "ArrowRight") setActive((i) => Math.min(last, (i ?? -1) + 1));
    else if (e.key === "ArrowLeft") setActive((i) => Math.max(0, (i ?? 1) - 1));
    else if (e.key === "Escape") setActive(null);
    else return;
    e.preventDefault();
  }

  return (
    <Card>
      <CardHeader className="flex items-start justify-between gap-2">
        <div>
          <CardTitle>{title}</CardTitle>
          <p className="mt-1 text-xs text-muted-foreground">
            {subtitle}
          </p>
        </div>
        <Button variant="ghost" size="sm" onClick={() => setAsTable((v) => !v)}>
          {asTable ? "Show chart" : "Show table"}
        </Button>
      </CardHeader>
      <CardContent className="space-y-3">
        <ul className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground">
          <li className="flex items-center gap-2">
            <span className="h-0.5 w-4 rounded" style={{ background: ACCENT }} />
            {accentLabel}
          </li>
          <li className="flex items-center gap-2">
            <span className="h-0.5 w-4 rounded" style={{ background: NEUTRAL }} />
            {neutralLabel}
          </li>
        </ul>

        {asTable ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-muted-foreground">
                  <th className="py-2 pr-4 font-medium">Week of</th>
                  <th className="py-2 pr-4 font-medium">{neutralLabel}</th>
                  <th className="py-2 font-medium">{accentLabel}</th>
                </tr>
              </thead>
              <tbody className="tabular-nums">
                {data.map((d) => (
                  <tr key={d.weekStart} className="border-b last:border-0">
                    <td className="py-2 pr-4">{format(new Date(d.weekStart), "MMM d")}</td>
                    <td className="py-2 pr-4">{d.neutral}</td>
                    <td className="py-2">{d.accent}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : max === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            Nothing to show for the last {data.length} weeks yet.
          </p>
        ) : (
          <div ref={ref} className="relative w-full">
            {width > 0 && (
              <svg
                width={width}
                height={H}
                role="img"
                tabIndex={0}
                aria-label={`Line chart of ${neutralLabel} and ${accentLabel} per week. Use left and right arrow keys to read each week, or switch to the table.`}
                onPointerMove={onMove}
                onPointerDown={onMove}
                onPointerLeave={() => setActive(null)}
                onKeyDown={onKey}
                onBlur={() => setActive(null)}
                className="touch-pan-y rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {ticks.map((t) => (
                  <g key={t}>
                    <line x1={M.left} x2={width - M.right} y1={y(t)} y2={y(t)} stroke="var(--border)" strokeWidth={1} />
                    <text x={M.left - 8} y={y(t)} dy="0.32em" textAnchor="end" fontSize={11} fill="var(--muted-foreground)" className="tabular-nums">
                      {t}
                    </text>
                  </g>
                ))}
                {data.map((d, i) =>
                  i % labelEvery === 0 ? (
                    <text key={d.weekStart} x={x(i)} y={H - 8} textAnchor="middle" fontSize={11} fill="var(--muted-foreground)">
                      {format(new Date(d.weekStart), "MMM d")}
                    </text>
                  ) : null,
                )}

                {a && active !== null && (
                  <line x1={x(active)} x2={x(active)} y1={M.top} y2={M.top + ph} stroke="var(--muted-foreground)" strokeWidth={1} opacity={0.5} />
                )}

                <path d={path("neutral")} fill="none" stroke={NEUTRAL} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
                <path d={path("accent")} fill="none" stroke={ACCENT} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />

                {(["neutral", "accent"] as const).map((k) => {
                  const i = active ?? last;
                  return (
                    <circle key={k} cx={x(i)} cy={y(data[i][k])} r={4} fill={k === "accent" ? ACCENT : NEUTRAL} stroke="var(--card)" strokeWidth={2} />
                  );
                })}
              </svg>
            )}

            {a && active !== null && (
              <div
                className="pointer-events-none absolute top-2 z-10 min-w-36 rounded-lg border bg-popover p-2.5 text-xs text-popover-foreground shadow-md"
                style={{
                  left: Math.min(Math.max(x(active) - 72, 0), Math.max(0, width - 148)),
                }}
              >
                <p className="mb-1.5 font-medium">Week of {format(new Date(a.weekStart), "MMM d")}</p>
                <p className="flex items-center justify-between gap-4">
                  <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ background: ACCENT }} />{accentLabel}</span>
                  <span className="tabular-nums font-medium">{a.accent}</span>
                </p>
                <p className="flex items-center justify-between gap-4">
                  <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ background: NEUTRAL }} />{neutralLabel}</span>
                  <span className="tabular-nums font-medium">{a.neutral}</span>
                </p>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
