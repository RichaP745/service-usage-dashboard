// Express API layer: validates query parameters, delegates data work, and returns JSON.
const express = require('express');
const cors = require('cors');
const { getUsageRecords, getServices, getSummary, isValidDate } = require('./usageData');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const frontendOrigin = process.env.FRONTEND_ORIGIN || 'http://localhost:5173';

app.use(cors({ origin: frontendOrigin }));
app.use(express.json());

/** Validate an optional exact-match service query; send 400 for invalid values. */
function getServiceFilter(req, res) {
  const { service } = req.query;

  if (service === undefined) return undefined;
  if (typeof service !== 'string' || service.trim() === '') {
    res.status(400).json({ error: 'The service query parameter must be a single, non-empty service name.' });
    return null;
  }

  const normalizedService = service.trim();
  // null means a 400 response was already sent; undefined means no service filter.
  if (!getServices().includes(normalizedService)) {
    res.status(400).json({
      error: `Unknown service: ${normalizedService}`,
      availableServices: getServices(),
    });
    return null;
  }

  return normalizedService;
}

/** Validate optional inclusive date bounds before either data endpoint applies them. */
function getDateRangeFilter(req, res) {
  const { startDate, endDate } = req.query;
  for (const [field, value] of [['startDate', startDate], ['endDate', endDate]]) {
    if (value !== undefined && (typeof value !== 'string' || !isValidDate(value))) {
      res.status(400).json({ error: `The ${field} query parameter must be a valid YYYY-MM-DD date.` });
      return null;
    }
  }

  // ISO date strings sort lexically, so this also checks the range order.
  if (startDate && endDate && startDate > endDate) {
    res.status(400).json({ error: 'The startDate must be on or before the endDate.' });
    return null;
  }

  return { startDate, endDate };
}

// Return source records after applying optional service and date filters.
app.get('/api/usage', (req, res, next) => {
  try {
    const service = getServiceFilter(req, res);
    if (service === null) return;
    const dateRange = getDateRangeFilter(req, res);
    if (dateRange === null) return;

    // Apply both filters to the records before returning the API response.
    const records = getUsageRecords();
    res.status(200).json(records.filter((record) =>
      (!service || record.service === service)
      && (!dateRange.startDate || record.date >= dateRange.startDate)
      && (!dateRange.endDate || record.date <= dateRange.endDate)));
  } catch (error) {
    next(error);
  }
});

// Supply the exact service values accepted by the usage and summary filters.
app.get('/api/services', (_req, res, next) => {
  try {
    res.status(200).json(getServices());
  } catch (error) {
    next(error);
  }
});

// Serve backend-calculated totals so the client doesn't duplicate KPI logic.
app.get('/api/summary', (req, res, next) => {
  try {
    const service = getServiceFilter(req, res);
    if (service === null) return;
    const dateRange = getDateRangeFilter(req, res);
    if (dateRange === null) return;

    res.status(200).json(getSummary(service, dateRange));
  } catch (error) {
    next(error);
  }
});

app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found.' });
});

app.use((error, _req, res, _next) => {
  // Keep file paths and validation details in server logs, not in client responses.
  console.error(error.message);
  res.status(500).json({ error: 'Unable to load valid service usage data.' });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Backend listening at http://localhost:${PORT}`);
    console.log(`Allowed frontend origin: ${frontendOrigin}`);
  });
}

module.exports = app;
