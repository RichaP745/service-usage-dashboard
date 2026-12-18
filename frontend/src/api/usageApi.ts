// Typed fetch wrappers keep API concerns out of React presentation components.
import type { UsageRecord, UsageSummary } from '../types/usage';

/** Fetch a typed JSON response and pass API error messages to the UI. */
async function getJson<T>(url: string): Promise<T> {
  const response = await fetch(url);
  const body = await response.json();

  if (!response.ok) {
    throw new Error(body.error || 'Unable to load dashboard data.');
  }

  return body as T;
}

export interface UsageFilters {
  service?: string;
  startDate?: string;
  endDate?: string;
}

/** Build the shared query string used by usage and summary endpoints. */
function buildQuery(filters: UsageFilters): string {
  // URLSearchParams safely encodes service names and adds only selected filters.
  const params = new URLSearchParams();
  if (filters.service) params.set('service', filters.service);
  if (filters.startDate) params.set('startDate', filters.startDate);
  if (filters.endDate) params.set('endDate', filters.endDate);
  const query = params.toString();
  return query ? `?${query}` : '';
}

export const usageApi = {
  getServices: () => getJson<string[]>('/api/services'),
  getUsage: (filters: UsageFilters = {}) => getJson<UsageRecord[]>(`/api/usage${buildQuery(filters)}`),
  getSummary: (filters: UsageFilters = {}) => getJson<UsageSummary>(`/api/summary${buildQuery(filters)}`),
};
