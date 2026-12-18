// Recharts view of daily request totals prepared by usageAnalytics.ts.
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatNumber, formatShortDate } from '../utils/formatters';
import type { DailyUsage } from '../types/usage';

interface UsageTrendChartProps { data: DailyUsage[] }

export function UsageTrendChart({ data }: UsageTrendChartProps) {
  return (
    <section className="panel chart-panel">
      <div className="panel-heading">
        <div><p className="eyebrow">TRAFFIC OVERVIEW</p><h2>Usage trend</h2><p className="panel-subtitle">Daily requests across the selected services</p></div>
        <span className="chart-legend"><i /> Requests</span>
      </div>
      {data.length ? (
        <div className="chart-wrap">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 12, right: 10, left: 4, bottom: 0 }}>
              <CartesianGrid stroke="#edf0f5" vertical={false} />
              <XAxis dataKey="date" tickFormatter={formatShortDate} tickLine={false} axisLine={false} tick={{ fill: '#8791a5', fontSize: 11 }} minTickGap={24} />
              {/* Compact units leave space for the plotted values on narrow screens. */}
              <YAxis tickFormatter={(value: number) => value >= 1_000_000 ? `${(value / 1_000_000).toFixed(1)}m` : `${Math.round(value / 1_000)}k`} tickLine={false} axisLine={false} tick={{ fill: '#8791a5', fontSize: 11 }} width={44} />
              <Tooltip labelFormatter={(label) => formatShortDate(String(label))} formatter={(value) => [formatNumber(Number(value)), 'Requests']} contentStyle={{ border: '1px solid #e7eaf0', borderRadius: 10, boxShadow: '0 8px 24px #18243a14' }} />
              <Line type="monotone" dataKey="requests" stroke="#5368e8" strokeWidth={2.5} dot={false} activeDot={{ r: 5, strokeWidth: 0 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      ) : <div className="inline-empty">No usage data for this selection.</div>}
    </section>
  );
}
