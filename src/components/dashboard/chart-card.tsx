import DashboardBarChart from "@/components/dashboard/bar-chart";
import type { ChartDataPoint } from "@/types";

type ChartCardProps = {
  title: string;
  description: string;
  data: ChartDataPoint[];
  // Shown in the tooltip, for example "Bookings".
  valueLabel: string;
};

// A titled card around a bar chart. It also handles the "nothing to show" case
// and gives screen readers the same numbers the chart draws.
export default function ChartCard({
  title,
  description,
  data = [],
  valueLabel,
}: ChartCardProps) {
  const hasData = data.some((point) => point.count > 0);

  return (
    <article className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <h2 className="text-base font-semibold text-slate-900">{title}</h2>
      <p className="mt-1 text-sm text-slate-600">{description}</p>

      {hasData ? (
        <div className="mt-4">
          <DashboardBarChart data={data} valueLabel={valueLabel} />
        </div>
      ) : (
        <p className="mt-5 flex-1 rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
          No data yet
        </p>
      )}

      {/* Screen readers cannot read the bars, so list the values as text too. */}
      <ul className="sr-only">
        {data.map((point) => (
          <li key={point.label}>
            {point.label}: {point.count}
          </li>
        ))}
      </ul>
    </article>
  );
}
