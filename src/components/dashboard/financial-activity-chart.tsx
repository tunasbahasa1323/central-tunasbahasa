"use client";

import { useMemo } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const monthlyData = [
  { month: "Jan 25", coreOperations: 12800 },
  { month: "Feb 25", coreOperations: 13400 },
  { month: "Mar 25", coreOperations: 14100 },
  { month: "Apr 25", coreOperations: 13800 },
  { month: "Mei 25", coreOperations: 14900 },
  { month: "Jun 25", coreOperations: 15300 },
  { month: "Jul 25", coreOperations: 15800 },
  { month: "Aug 25", coreOperations: 16100 },
  { month: "Sep 25", coreOperations: 16800 },
  { month: "Okt 25", coreOperations: 17100 },
  { month: "Nov 25", coreOperations: 17800 },
  { month: "Des 25", coreOperations: 18500 },
  { month: "Des", coreOperations: 16200 },
  { month: "Jan", coreOperations: 17400 },
  { month: "Feb", coreOperations: 18100 },
  { month: "Mar", coreOperations: 17600 },
  { month: "Apr", coreOperations: 19200 },
  { month: "Mei", coreOperations: 18500 },
  { month: "Jun", coreOperations: 21000 },
  { month: "Jul", coreOperations: 19800 },
  { month: "Aug", coreOperations: 24300 },
  { month: "Sep", coreOperations: 27100 },
  { month: "Okt", coreOperations: 29800 },
  { month: "Nov", coreOperations: 32400 },
];

const lines = [
  { dataKey: "coreOperations", name: "Operasional", color: "#3b82f6" },
];

function formatCurrency(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value * 1000);
}

function formatFullCurrency(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value * 1000);
}

function CustomTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?: string;
}) {
  if (!active || !payload) return null;

  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2.5 shadow-lg">
      <p className="mb-1.5 text-xs font-medium text-muted-foreground">
        {label} 2026
      </p>
      {payload.map((entry) => (
        <div key={entry.name} className="flex items-center gap-2 text-sm">
          <span
            className="inline-block h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: entry.color }}
          />
          <span className="text-foreground">{entry.name}</span>
          <span className="ml-auto font-semibold text-foreground">
            {formatCurrency(entry.value)}
          </span>
        </div>
      ))}
    </div>
  );
}

export function FinancialActivityChart({ range }: { range: string }) {
  const visibleData = useMemo(() => {
    const count = Number(range);
    return monthlyData.slice(-count);
  }, [range]);
  const totals = useMemo(
    () =>
      lines.map((line) => ({
        ...line,
        total: visibleData.reduce(
          (sum, item) => sum + Number(item[line.dataKey as keyof typeof item]),
          0
        ),
      })),
    [visibleData]
  );
  const totalRevenue = totals.reduce((sum, item) => sum + item.total, 0);

  return (
    <div className="grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)] lg:items-start">
      <div className="space-y-4 lg:pt-2">
        <div>
          <p className="text-xs font-medium text-muted-foreground">Total revenue</p>
          <p className="mt-1 text-2xl font-bold tracking-tight text-foreground">
            {formatFullCurrency(totalRevenue)}
          </p>
          <p className="mt-1 text-xs text-emerald-600">+12,8% dari periode sebelumnya</p>
        </div>
        <div className="space-y-3">
          {totals.map((sector) => (
            <div key={sector.dataKey} className="border-t border-border pt-3">
              <div className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: sector.color }}
                />
                <span className="text-xs font-medium text-muted-foreground">
                  {sector.name}
                </span>
              </div>
              <p className="mt-1 text-sm font-semibold text-foreground">
                {formatFullCurrency(sector.total)}
              </p>
              <p className="text-[9px] text-muted-foreground">
                {Math.round((sector.total / totalRevenue) * 100)}% dari total
              </p>
            </div>
          ))}
        </div>
      </div>
      <ResponsiveContainer width="100%" height={320}>
      <LineChart
        data={visibleData}
        margin={{ top: 8, right: 8, left: -8, bottom: 0 }}
      >
        <CartesianGrid
          strokeDasharray="3 3"
          stroke="var(--color-border)"
          vertical={false}
        />
        <XAxis
          dataKey="month"
          tick={{ fill: "var(--color-muted-foreground)", fontSize: 12 }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fill: "var(--color-muted-foreground)", fontSize: 12 }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v: number) => formatCurrency(v)}
        />
        <Tooltip content={<CustomTooltip />} />
        <Legend
          iconType="circle"
          iconSize={8}
          wrapperStyle={{ fontSize: 12, paddingTop: 12 }}
        />
        {lines.map((line) => (
          <Line
            key={line.dataKey}
            type="monotone"
            dataKey={line.dataKey}
            name={line.name}
            stroke={line.color}
            strokeWidth={2.5}
            dot={{ r: 4, fill: line.color, strokeWidth: 2, stroke: "#fff" }}
            activeDot={{ r: 6, fill: line.color, strokeWidth: 2, stroke: "#fff" }}
          />
        ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
