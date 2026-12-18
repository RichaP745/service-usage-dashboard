// Responsive service/region table; aggregation happens before rows reach this component.
import { Layers3 } from 'lucide-react';
import type { ServicePerformance } from '../types/usage';
import { formatMoney, formatNumber, formatPercent } from '../utils/formatters';

interface PerformanceTableProps { rows: ServicePerformance[] }

export function PerformanceTable({ rows }: PerformanceTableProps) {
  return (
    <section className="panel table-panel">
      <div className="panel-heading">
        <div><p className="eyebrow">BREAKDOWN</p><h2>Service performance</h2><p className="panel-subtitle">Aggregated across the selected date range</p></div>
        <span className="row-count"><Layers3 size={14} /> {rows.length} services</span>
      </div>
      <div className="table-scroll"><table>
        <thead><tr><th>Service</th><th>Region</th><th className="numeric">Requests</th><th className="numeric">Errors</th><th className="numeric">Error rate</th><th className="numeric">Avg. daily P95</th><th className="numeric">Cost</th></tr></thead>
        <tbody>{rows.map((row) => (
          <tr key={`${row.service}-${row.region}`}>
            <td><span className="service-name"><i />{row.service}</span></td><td className="region">{row.region}</td>
            <td className="numeric">{formatNumber(row.requests)}</td><td className="numeric">{formatNumber(row.errors)}</td>
            <td className="numeric"><span className="rate">{formatPercent(row.errorRate)}</span></td>
            <td className="numeric">{row.p95Ms === null ? '—' : `${row.p95Ms.toFixed(0)} ms`}</td><td className="numeric cost-cell">{formatMoney(row.costUsd)}</td>
          </tr>
        ))}</tbody>
      </table>{!rows.length && <div className="inline-empty">No services found for this selection.</div>}</div>
    </section>
  );
}
