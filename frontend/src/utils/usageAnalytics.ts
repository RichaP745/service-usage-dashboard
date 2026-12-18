// Converts API records into chart/table/insight data models for the UI.
import type { DailyUsage, HealthInsight, ServicePerformance, UsageRecord } from '../types/usage';

export function buildDailyUsage(records: UsageRecord[]): DailyUsage[] {
  // Multiple services can have a row per day; sum them for the daily chart point.
  const totals = new Map<string, number>();
  records.forEach(({ date, requests }) => totals.set(date, (totals.get(date) ?? 0) + requests));
  return [...totals].sort(([first], [second]) => first.localeCompare(second))
    .map(([date, requests]) => ({ date, requests }));
}

export function buildPerformanceRows(records: UsageRecord[]): ServicePerformance[] {
  // Group by service and region to build one table row for the selected period.
  const grouped = new Map<string, UsageRecord[]>();
  records.forEach((record) => {
    const key = `${record.service}|${record.region}`;
    grouped.set(key, [...(grouped.get(key) ?? []), record]);
  });

  return [...grouped.values()].map((rows) => {
    const requests = rows.reduce((total, row) => total + row.requests, 0);
    const errors = rows.reduce((total, row) => total + row.errors, 0);
    const latencyRows = rows.filter((row) => row.p95_ms !== null);
    return {
      service: rows[0].service,
      region: rows[0].region,
      requests,
      errors,
      // Derive the aggregate error rate from totals so high-traffic days weigh more.
      errorRate: requests ? errors / requests : 0,
      // Daily P95 summaries can only be averaged; raw samples are not in this dataset.
      p95Ms: latencyRows.length
        ? latencyRows.reduce((total, row) => total + (row.p95_ms ?? 0), 0) / latencyRows.length
        : null,
      costUsd: rows.reduce((total, row) => total + row.cost_usd, 0),
    };
  }).sort((first, second) => second.requests - first.requests);
}

export function buildHealthInsights(records: UsageRecord[]): HealthInsight[] {
  // Compare the earlier and later halves of the selected dates using real records.
  const dates = [...new Set(records.map(({ date }) => date))].sort();
  if (dates.length < 2) return [];

  const splitIndex = Math.ceil(dates.length / 2);
  const previousDates = new Set(dates.slice(0, splitIndex));
  const recentDates = new Set(dates.slice(splitIndex));
  const services = [...new Set(records.map(({ service }) => service))];
  const insights: HealthInsight[] = [];

  services.forEach((service) => {
    const serviceRecords = records.filter((record) => record.service === service);
    const aggregate = (period: Set<string>) => {
      const rows = serviceRecords.filter(({ date }) => period.has(date));
      const requests = rows.reduce((total, row) => total + row.requests, 0);
      const errors = rows.reduce((total, row) => total + row.errors, 0);
      const latencyRows = rows.filter((row) => row.p95_ms !== null);
      return {
        errorRate: requests ? errors / requests : 0,
        p95Ms: latencyRows.length
          ? latencyRows.reduce((total, row) => total + (row.p95_ms ?? 0), 0) / latencyRows.length
          : null,
      };
    };

    const previous = aggregate(previousDates);
    const current = aggregate(recentDates);
    if (current.errorRate > previous.errorRate) {
      insights.push({ service, metric: 'Error rate', previous: previous.errorRate, current: current.errorRate, unit: 'percent' });
    }
    if (previous.p95Ms !== null && current.p95Ms !== null && current.p95Ms > previous.p95Ms) {
      insights.push({ service, metric: 'P95 latency', previous: previous.p95Ms, current: current.p95Ms, unit: 'ms' });
    }
  });

  return insights.sort((first, second) => {
    const firstIncrease = first.current - first.previous;
    const secondIncrease = second.current - second.previous;
    return secondIncrease - firstIncrease;
  });
}

export function getDateRange(records: UsageRecord[], startDate = '', endDate = ''): string {
  // Show selected bounds where present; otherwise show the date coverage in the records.
  const formatDate = (date: string) => new Date(`${date}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  if (!records.length) {
    if (startDate && endDate) return `${formatDate(startDate)} — ${formatDate(endDate)}, ${endDate.slice(0, 4)}`;
    if (startDate) return `From ${formatDate(startDate)}`;
    if (endDate) return `Through ${formatDate(endDate)}`;
    return 'Date range unavailable';
  }
  const dates = records.map(({ date }) => date).sort();
  const firstDate = startDate || dates[0];
  const lastDate = endDate || dates[dates.length - 1];
  const first = new Date(`${firstDate}T00:00:00`);
  const last = new Date(`${lastDate}T00:00:00`);
  const dateFormat: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };
  const firstText = first.toLocaleDateString('en-US', dateFormat);
  const lastText = last.toLocaleDateString('en-US', dateFormat);
  const year = last.toLocaleDateString('en-US', { year: 'numeric' });
  return `${firstText} — ${lastText}, ${year}`;
}
