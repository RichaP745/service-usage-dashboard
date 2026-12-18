// Top-level dashboard composition and shared filter/loading/error state.
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Activity, CircleDollarSign, ShieldAlert } from 'lucide-react';
import { usageApi } from './api/usageApi';
import { DateRangeFilter } from './components/DateRangeFilter';
import { DashboardSidebar } from './components/DashboardSidebar';
import { DashboardState } from './components/DashboardState';
import { HealthInsights } from './components/HealthInsights';
import { MetricCard } from './components/MetricCard';
import { PageHeader } from './components/PageHeader';
import { PerformanceTable } from './components/PerformanceTable';
import { ServiceFilter } from './components/ServiceFilter';
import { UsageTrendChart } from './components/UsageTrendChart';
import type { UsageRecord, UsageSummary } from './types/usage';
import { formatMoney, formatNumber, formatPercent } from './utils/formatters';
import { buildDailyUsage, buildHealthInsights, buildPerformanceRows, getDateRange } from './utils/usageAnalytics';

function App() {
  const [services, setServices] = useState<string[]>([]);
  const [service, setService] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [records, setRecords] = useState<UsageRecord[]>([]);
  const [summary, setSummary] = useState<UsageSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [requestId, setRequestId] = useState(0);

  useEffect(() => {
    // Service names populate the filter; the active flag ignores stale effect results.
    let active = true;
    usageApi.getServices()
      .then((items) => { if (active) setServices(items); })
      .catch((cause: Error) => { if (active) setError(cause.message); });
    return () => { active = false; };
  }, [requestId]);

  const loadDashboard = useCallback(() => {
    let active = true;
    setLoading(true);
    setError('');
    const filters = {
      service: service === 'all' ? undefined : service,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
    };
    // Use matching filters and ignore stale responses if the user changes filters mid-request.
    Promise.all([usageApi.getUsage(filters), usageApi.getSummary(filters)])
      .then(([usage, totals]) => {
        if (active) { setRecords(usage); setSummary(totals); }
      })
      .catch((cause: Error) => { if (active) setError(cause.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [service, startDate, endDate, requestId]);

  useEffect(loadDashboard, [loadDashboard]);

  // These derived view models only recalculate when the API records change.
  const chartData = useMemo(() => buildDailyUsage(records), [records]);
  const performanceRows = useMemo(() => buildPerformanceRows(records), [records]);
  const healthInsights = useMemo(() => buildHealthInsights(records), [records]);

  return (
    <div className="app-shell">
      <DashboardSidebar />
      <main className="dashboard-main">
        <div className="content" id="dashboard">
          <PageHeader dateRange={getDateRange(records, startDate, endDate)} />
          <div className="section-toolbar">
            <div><strong>Key metrics</strong><span>Summary for {service === 'all' ? 'all services' : service}</span></div>
            <div className="toolbar-controls">
              <DateRangeFilter
                startDate={startDate}
                endDate={endDate}
                onStartDateChange={setStartDate}
                onEndDateChange={setEndDate}
                onClear={() => { setStartDate(''); setEndDate(''); }}
              />
              <ServiceFilter services={services} value={service} onChange={setService} />
            </div>
          </div>
          {error ? (
            <DashboardState type="error" message={error} onRetry={() => setRequestId((value) => value + 1)} />
          ) : loading ? (
            <DashboardState type="loading" />
          ) : !records.length ? (
            <DashboardState type="empty" />
          ) : (
            <>
              <section className="metrics-grid">
                <MetricCard label="Total requests" value={formatNumber(summary?.totalRequests ?? 0)} hint="Requests in selected period" icon={Activity} tone="blue" />
                <MetricCard label="Overall error rate" value={formatPercent(summary?.errorRate ?? 0)} hint={`${formatNumber(summary?.totalErrors ?? 0)} failed requests`} icon={ShieldAlert} tone="amber" />
                <MetricCard label="Total cost (USD)" value={formatMoney(summary?.totalCostUsd ?? 0)} hint="Estimated service spend" icon={CircleDollarSign} tone="green" />
              </section>
              <div className="primary-grid">
                <UsageTrendChart data={chartData} />
                <HealthInsights insights={healthInsights} service={service} />
              </div>
              <PerformanceTable rows={performanceRows} />
            </>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
