// Shared API and view-model types used by the client, charts, and analytics helpers.
export interface UsageRecord {
  date: string;
  service: string;
  region: string;
  requests: number;
  errors: number;
  /** Daily P95 summary; null means this record has no latency sample. */
  p95_ms: number | null;
  cost_usd: number;
}

export interface UsageSummary {
  service: string | null;
  recordsCount: number;
  totalRequests: number;
  totalErrors: number;
  errorRate: number;
  averageP95Ms: number | null;
  totalCostUsd: number;
  missingP95Count: number;
}

export interface DailyUsage {
  date: string;
  requests: number;
}

export interface ServicePerformance {
  service: string;
  region: string;
  requests: number;
  errors: number;
  errorRate: number;
  p95Ms: number | null;
  costUsd: number;
}

export interface HealthInsight {
  service: string;
  metric: 'Error rate' | 'P95 latency';
  previous: number;
  current: number;
  unit: 'percent' | 'ms';
}
