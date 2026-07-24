"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { TimelinePoint } from "@/lib/types";

export function TimelineChart({ timeline }: { timeline: TimelinePoint[] }) {
  if (timeline.length < 2) {
    return (
      <div className="flex h-56 items-center justify-center text-sm text-muted">
        Not enough history for a reputation timeline yet.
      </div>
    );
  }
  const scores = timeline.map((t) => t.score);
  const lo = Math.max(300, Math.min(...scores) - 30);
  const hi = Math.min(950, Math.max(...scores) + 30);
  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={timeline} margin={{ top: 8, right: 12, left: -14, bottom: 0 }}>
          <CartesianGrid stroke="var(--color-grid)" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fill: "var(--color-muted)", fontSize: 11 }}
            axisLine={{ stroke: "var(--color-baseline)" }}
            tickLine={false}
          />
          <YAxis
            domain={[lo, hi]}
            tick={{ fill: "var(--color-muted)", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={54}
          />
          <Tooltip
            cursor={{ stroke: "var(--color-baseline)", strokeDasharray: "3 3" }}
            contentStyle={{
              background: "var(--color-surface-2)",
              border: "1px solid var(--color-hairline)",
              borderRadius: 8,
              fontSize: 12,
            }}
            labelStyle={{ color: "var(--color-ink-2)" }}
            itemStyle={{ color: "var(--color-ink)" }}
            formatter={(value) => [String(value), "PolyScore"]}
          />
          <Line
            type="monotone"
            dataKey="score"
            stroke="var(--color-series-1)"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, stroke: "var(--color-surface)", strokeWidth: 2 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
