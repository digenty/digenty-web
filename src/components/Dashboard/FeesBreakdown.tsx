"use client";

import { ErrorComponent } from "../Error/ErrorComponent";
import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";
import { Skeleton } from "../ui/skeleton";

type FeesBreakdownProps = {
  collected: number;
  outstanding: number;
  expenses: number;
  loading?: boolean;
  error?: boolean;
};

const formatNaira = (value: number) => `₦${value.toLocaleString()}`;
const compact = (value: number) => new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(value);

export const FeesBreakdown = ({ collected, outstanding, expenses, loading, error }: FeesBreakdownProps) => {
  const segments = [
    { name: "Collected", value: collected, color: "#FFD166" },
    { name: "Outstanding", value: outstanding, color: "#FFA3B1" },
  ];
  const total = segments.reduce((sum, s) => sum + s.value, 0);
  // An all-zero ring still needs something to draw.
  const chartData = total > 0 ? segments : [{ name: "None", value: 1, color: "var(--color-bg-input-soft)" }];

  if (error) {
    return (
      <div className="border-border-default bg-bg-default shadow-light rounded-2xl border p-5">
        <h3 className="text-text-default mb-4 text-base font-medium">Fees Breakdown</h3>
        <ErrorComponent title="Couldn't load" description="We couldn't load the fees breakdown." buttonText="Retry" retryFailed />
      </div>
    );
  }

  // While loading, no amounts at all: a ₦0 would read as a real figure.
  const amount = (value: number) => (loading ? "…" : formatNaira(value));

  return (
    <div className="border-border-default bg-bg-default shadow-light rounded-2xl border p-5">
      <h3 className="text-text-default text-base font-medium">Fees Breakdown</h3>

      <div className="relative mx-auto mt-4 h-48 w-48">
        {loading ? (
          <Skeleton className="bg-bg-input-soft size-full rounded-full" />
        ) : (
          <>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="value"
                  innerRadius="68%"
                  outerRadius="100%"
                  startAngle={90}
                  endAngle={-270}
                  paddingAngle={total > 0 ? 3 : 0}
                  cornerRadius={12}
                  stroke="none"
                  isAnimationActive={false}
                >
                  {chartData.map(s => (
                    <Cell key={s.name} fill={s.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-text-default text-2xl font-semibold">₦{compact(total)}</span>
              <span className="text-text-muted text-xs">Total fees</span>
            </div>
          </>
        )}
      </div>

      <ul className="mt-5 space-y-3">
        {segments.map(s => (
          <li key={s.name} className="flex items-center gap-3 text-sm">
            <span className="size-4 shrink-0 rounded-md" style={{ backgroundColor: s.color }} />
            <span className="text-text-default flex-1">{s.name}</span>
            <span className="text-text-subtle">{amount(s.value)}</span>
            <span className="text-text-muted w-10 text-right text-xs font-medium">
              {loading ? "" : total > 0 ? `${Math.round((s.value / total) * 100)}%` : "0%"}
            </span>
          </li>
        ))}
      </ul>

      {/* Money the school spent, not fees, so it stays out of the total above. */}
      <div className="border-border-default mt-4 flex items-center gap-3 border-t pt-4 text-sm">
        <span className="text-text-default flex-1">Expenses</span>
        <span className="text-text-subtle">{amount(expenses)}</span>
      </div>
    </div>
  );
};
