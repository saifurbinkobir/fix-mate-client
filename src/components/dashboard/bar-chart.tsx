"use client";

import {
  Bar,
  BarChart as RechartsBarChart,
  CartesianGrid,
  XAxis,
  YAxis,
} from "recharts";

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import type { ChartDataPoint } from "@/types";

type DashboardBarChartProps = {
  data: ChartDataPoint[];
  // Used as the tooltip name, for example "Bookings" or "Users".
  valueLabel: string;
};

// One small bar chart shared by every dashboard, so chart setup lives in one file.
export default function DashboardBarChart({
  data,
  valueLabel,
}: DashboardBarChartProps) {
  const chartConfig = {
    count: { label: valueLabel, color: "#0f766e" },
  } satisfies ChartConfig;

  return (
    <ChartContainer config={chartConfig} className="aspect-[3/2] h-64 w-full">
      <RechartsBarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey="label"
          tickLine={false}
          axisLine={false}
          interval={0}
          tick={{ fontSize: 11 }}
        />
        <YAxis
          allowDecimals={false}
          width={28}
          tickLine={false}
          axisLine={false}
          tick={{ fontSize: 11 }}
        />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Bar dataKey="count" fill="var(--color-count)" radius={6} maxBarSize={56} />
      </RechartsBarChart>
    </ChartContainer>
  );
}
