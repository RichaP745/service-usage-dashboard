# Service Usage Dashboard

A small full-stack dashboard for reviewing service traffic, errors, latency, and estimated cost over a 30-day period. The Express API reads the supplied JSON file; the React client displays API-backed KPIs, usage trends, service comparisons, health insights, and service/date filters.

## Requirements

- Node.js 20 or newer
- npm

## Install and run

From the repository root, install each package:

```bash
npm install
npm install --prefix backend
npm install --prefix frontend
```

Start the backend and frontend together:

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). The frontend proxies `/api` requests to the backend at `http://localhost:3000`.

## Tests and build

```bash
npm --prefix backend test
npm --prefix frontend test
npm --prefix frontend run typecheck
npm --prefix frontend run build
```

## API

All endpoints return JSON. The usage and summary endpoints accept these optional query parameters:

| Parameter | Description |
| --- | --- |
| `service` | Exact service name returned by `/api/services` |
| `startDate` | Inclusive start date in `YYYY-MM-DD` format |
| `endDate` | Inclusive end date in `YYYY-MM-DD` format |

`startDate` must be on or before `endDate`. Invalid dates, reversed ranges, and unknown services return HTTP 400 with an `error` message.

### `GET /api/usage`

Returns matching records with `date`, `service`, `region`, `requests`, `errors`, `p95_ms`, and `cost_usd` fields.

Example: `/api/usage?service=web-gateway&startDate=2026-10-19&endDate=2026-10-20`

### `GET /api/services`

Returns the sorted list of service names present in the data.

### `GET /api/summary`

Returns totals for the selected service and date range: `totalRequests`, `totalErrors`, `errorRate`, `averageP95Ms`, `totalCostUsd`, `recordsCount`, and `missingP95Count`.

The input contains daily P95 summaries, not raw latency samples. The dashboard averages daily P95 values for the selected period; it cannot calculate a combined percentile without the raw latency samples.

Example: `/api/summary?service=web-gateway&startDate=2026-10-19&endDate=2026-10-20`

Unknown paths return HTTP 404. Invalid or unreadable data returns a generic HTTP 500 response; the server logs the underlying error for diagnosis.

## Data note

`backend/data/service-usage.json` contains 30 days for eight services. I corrected two clear data issues in the supplied file: the October 19 record with 588,035 requests was labeled `Payments-API`, while its traffic profile matched the missing `web-gateway` record for that day; and an identical `payments-api` record for October 12 was duplicated. After those corrections, the data contains 240 records with one record per service per day. The original downloaded file should remain unmodified outside the repository.

## Project structure

- `backend/` — Express API, input validation, and supplied usage JSON
- `frontend/src/api/` — API requests
- `frontend/src/components/` — dashboard UI components
- `frontend/src/utils/` — formatting and usage calculations
- `frontend/src/types/` — TypeScript data types
