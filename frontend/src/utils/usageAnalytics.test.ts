// Unit tests for client-side aggregations and date-range labels.
import { describe, expect, it } from 'vitest';
import type { UsageRecord } from '../types/usage';
import { buildDailyUsage, buildHealthInsights, buildPerformanceRows, getDateRange } from './usageAnalytics';

const record = (overrides: Partial<UsageRecord> = {}): UsageRecord => ({
  date: '2026-10-01',
  service: 'auth-api',
  region: 'ap-south-1',
  requests: 100,
  errors: 1,
  p95_ms: 100,
  cost_usd: 2.5,
  ...overrides,
});

describe('usage analytics', () => {
  it('combines requests by day and sorts the dates', () => {
    const dailyUsage = buildDailyUsage([
      record({ date: '2026-10-02', requests: 20 }),
      record({ date: '2026-10-01', requests: 10 }),
      record({ date: '2026-10-02', requests: 5, service: 'search' }),
    ]);

    expect(dailyUsage).toEqual([
      { date: '2026-10-01', requests: 10 },
      { date: '2026-10-02', requests: 25 },
    ]);
  });

  it('aggregates service totals and ignores missing latency values', () => {
    const rows = buildPerformanceRows([
      record({ requests: 100, errors: 2, p95_ms: 120, cost_usd: 3 }),
      record({ requests: 50, errors: 1, p95_ms: null, cost_usd: 1.5 }),
    ]);

    expect(rows).toEqual([{
      service: 'auth-api',
      region: 'ap-south-1',
      requests: 150,
      errors: 3,
      errorRate: 0.02,
      p95Ms: 120,
      costUsd: 4.5,
    }]);
  });

  it('reports increasing error rate and latency from the available periods', () => {
    const records = [
      record({ date: '2026-10-01', errors: 1, p95_ms: 100 }),
      record({ date: '2026-10-02', errors: 1, p95_ms: 100 }),
      record({ date: '2026-10-03', errors: 2, p95_ms: 120 }),
      record({ date: '2026-10-04', errors: 2, p95_ms: 120 }),
    ];

    const insights = buildHealthInsights(records);
    expect(insights).toHaveLength(2);
    expect(insights).toEqual(expect.arrayContaining([
      { service: 'auth-api', metric: 'Error rate', previous: 0.01, current: 0.02, unit: 'percent' },
      { service: 'auth-api', metric: 'P95 latency', previous: 100, current: 120, unit: 'ms' },
    ]));
  });

  it('formats a selected date range for the dashboard header', () => {
    expect(getDateRange([], '2026-10-03', '2026-10-12')).toBe('Oct 3 — Oct 12, 2026');
  });
});
