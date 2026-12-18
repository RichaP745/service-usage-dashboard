// Shared locale formatting keeps metrics, tooltips, and table values consistent.
export const formatNumber = (value: number) => new Intl.NumberFormat('en-US').format(value);

export const formatMoney = (value: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(value);

// API error rates are fractions; multiply by 100 for the displayed percentage.
export const formatPercent = (value: number) => `${(value * 100).toFixed(2)}%`;

export const formatShortDate = (value: string) =>
  new Date(`${value}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
