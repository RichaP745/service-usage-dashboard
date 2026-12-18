// Loads and validates the supplied JSON file, then computes API summary values.
const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, 'data', 'service-usage.json');
const REQUIRED_FIELDS = ['date', 'service', 'region', 'requests', 'errors', 'p95_ms', 'cost_usd'];
// This source label is unmatched; keep its raw row but exclude it from dashboard data.
const EXCLUDED_SERVICE_LABELS = new Set(['Payments-API']);

/** Check both the YYYY-MM-DD shape and whether the date exists on the calendar. */
function isValidDate(value) {
  // Regex checks the format; the round-trip check rejects impossible calendar dates.
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

/** Throw with a record index when a required field or value is invalid. */
function validateRecord(record, index) {
  const prefix = `Record ${index}`;
  if (!record || typeof record !== 'object' || Array.isArray(record)) {
    throw new Error(`${prefix} must be an object.`);
  }

  for (const field of REQUIRED_FIELDS) {
    if (!Object.prototype.hasOwnProperty.call(record, field)) {
      throw new Error(`${prefix} is missing required field "${field}".`);
    }
  }

  if (!isValidDate(record.date)) throw new Error(`${prefix} has an invalid date.`);
  if (typeof record.service !== 'string' || !record.service.trim()) {
    throw new Error(`${prefix} has an invalid service.`);
  }
  if (typeof record.region !== 'string' || !record.region.trim()) {
    throw new Error(`${prefix} has an invalid region.`);
  }
  if (!Number.isInteger(record.requests) || record.requests < 0) {
    throw new Error(`${prefix} has invalid requests; expected a non-negative integer.`);
  }
  if (!Number.isInteger(record.errors) || record.errors < 0 || record.errors > record.requests) {
    throw new Error(`${prefix} has invalid errors; expected an integer between zero and requests.`);
  }
  if (record.p95_ms !== null && (!Number.isFinite(record.p95_ms) || record.p95_ms < 0)) {
    throw new Error(`${prefix} has invalid p95_ms; expected a non-negative number or null.`);
  }
  if (!Number.isFinite(record.cost_usd)) {
    throw new Error(`${prefix} has invalid cost_usd; expected a finite number.`);
  }
}

/** Read and validate the source JSON for each API request. */
function getUsageRecords() {
  let parsed;
  try {
    parsed = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch (error) {
    throw new Error(`Could not read ${DATA_FILE}: ${error.message}`);
  }

  if (!Array.isArray(parsed)) throw new Error('Usage data must be a JSON array.');
  parsed.forEach(validateRecord);
  return parsed.filter((record) => !EXCLUDED_SERVICE_LABELS.has(record.service));
}

/** Return sorted service names for the dashboard's filter menu. */
function getServices() {
  return [...new Set(getUsageRecords().map((record) => record.service))].sort();
}

/** Compute KPIs after applying the same optional service/date filters as /api/usage. */
function getSummary(service, dateRange = {}) {
  const records = getUsageRecords().filter((record) =>
    (!service || record.service === service)
    && (!dateRange.startDate || record.date >= dateRange.startDate)
    && (!dateRange.endDate || record.date <= dateRange.endDate));
  // Error rate is weighted correctly by total traffic, not averaged from row rates.
  const totalRequests = records.reduce((sum, record) => sum + record.requests, 0);
  const totalErrors = records.reduce((sum, record) => sum + record.errors, 0);
  const latencyRecords = records.filter((record) => record.p95_ms !== null);
  const totalCostUsd = records.reduce((sum, record) => sum + record.cost_usd, 0);

  return {
    service: service || null,
    recordsCount: records.length,
    totalRequests,
    totalErrors,
    errorRate: totalRequests === 0 ? 0 : totalErrors / totalRequests,
    // The source has daily P95 summaries, so this is their mean, not a recomputed percentile.
    averageP95Ms: latencyRecords.length === 0
      ? null
      : Number((latencyRecords.reduce((sum, record) => sum + record.p95_ms, 0) / latencyRecords.length).toFixed(2)),
    totalCostUsd: Number(totalCostUsd.toFixed(2)),
    missingP95Count: records.length - latencyRecords.length,
  };
}

module.exports = { getUsageRecords, getServices, getSummary, isValidDate };
