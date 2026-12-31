import type React from 'react';

export interface AdminChartItem {
  label: string;
  value: number;
}

const chartColors = ['#65a30d', '#10b981', '#0d9488', '#f59e0b', '#f43f5e', '#94a3b8'];
const chartColorClasses = ['bg-lime-600', 'bg-emerald-500', 'bg-teal-500', 'bg-amber-400', 'bg-rose-500', 'bg-slate-400'];

const safeValue = (value: number) => (Number.isFinite(value) && value > 0 ? value : 0);

export const AdminBarChart: React.FC<{
  title: string;
  subtitle: string;
  items: AdminChartItem[];
  formatValue?: (value: number) => string;
  emptyMessage?: string;
}> = ({ title, subtitle, items, formatValue = (value) => value.toLocaleString(), emptyMessage = 'No chart data available yet.' }) => {
  const maxValue = Math.max(0, ...items.map((item) => safeValue(item.value)));

  return (
    <section className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
      <div className="mb-5">
        <h2 className="text-sm font-extrabold text-slate-900">{title}</h2>
        <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
      </div>
      {maxValue === 0 ? (
        <p className="rounded-xl bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">{emptyMessage}</p>
      ) : (
        <div className="space-y-4">
          {items.map((item) => {
            const value = safeValue(item.value);
            const width = maxValue > 0 ? (value / maxValue) * 100 : 0;
            return (
              <div key={item.label}>
                <div className="mb-1.5 flex items-center justify-between gap-3 text-xs">
                  <span className="min-w-0 truncate font-semibold text-slate-700">{item.label}</span>
                  <span className="shrink-0 font-bold tabular-nums text-slate-900">{formatValue(value)}</span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-lime-500 to-emerald-600 transition-[width] duration-500"
                    style={{ width: `${width}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};

export const AdminDonutChart: React.FC<{
  title: string;
  subtitle: string;
  items: AdminChartItem[];
  emptyMessage?: string;
}> = ({ title, subtitle, items, emptyMessage = 'No activity data available yet.' }) => {
  const positiveItems = items
    .map((item) => ({ ...item, value: safeValue(item.value) }))
    .filter((item) => item.value > 0);
  const total = positiveItems.reduce((sum, item) => sum + item.value, 0);
  const gradient = positiveItems.map((item, index) => {
    const offset = positiveItems
      .slice(0, index)
      .reduce((sum, previous) => sum + previous.value, 0);
    const start = (offset / total) * 100;
    const end = ((offset + item.value) / total) * 100;
    return `${chartColors[index % chartColors.length]} ${start}% ${end}%`;
  });

  return (
    <section className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
      <div className="mb-5">
        <h2 className="text-sm font-extrabold text-slate-900">{title}</h2>
        <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
      </div>
      {total === 0 ? (
        <p className="rounded-xl bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">{emptyMessage}</p>
      ) : (
        <div className="flex flex-wrap items-center justify-center gap-6 sm:justify-between">
          <div
            role="img"
            aria-label={`${total} total records across ${positiveItems.length} groups`}
            className="relative h-36 w-36 shrink-0 rounded-full"
            style={{ background: `conic-gradient(${gradient.join(', ')})` }}
          >
            <div className="absolute inset-[22px] flex flex-col items-center justify-center rounded-full bg-white">
              <span className="text-2xl font-black tabular-nums text-slate-900">{total.toLocaleString()}</span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Records</span>
            </div>
          </div>
          <div className="grid min-w-[150px] flex-1 gap-2.5">
            {positiveItems.map((item, index) => (
              <div key={item.label} className="flex items-center justify-between gap-3 text-xs">
                <span className="flex min-w-0 items-center gap-2 text-slate-600">
                  <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${chartColorClasses[index % chartColorClasses.length]}`} />
                  <span className="truncate">{item.label}</span>
                </span>
                <strong className="shrink-0 tabular-nums text-slate-900">{item.value.toLocaleString()}</strong>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
