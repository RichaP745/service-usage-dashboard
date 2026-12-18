// HTTP-level tests for API data, filters, validation, and error responses.
const assert = require('node:assert/strict');
const { after, before, test } = require('node:test');
const app = require('./server');

let server;
let baseUrl;

before(async () => {
  server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(() => new Promise((resolve, reject) => {
  server.close((error) => error ? reject(error) : resolve());
}));

async function getJson(path) {
  const response = await fetch(`${baseUrl}${path}`);
  return { response, body: await response.json() };
}

test('excludes the unmatched label and serves the remaining unique records', async () => {
  const { response, body } = await getJson('/api/usage');
  assert.equal(response.status, 200);
  assert.equal(body.length, 239);
  assert.equal(new Set(body.map((record) => record.service)).size, 8);
  assert.equal(new Set(body.map((record) => `${record.service}|${record.date}|${record.region}`)).size, 239);
  assert.ok(body.every((record) => record.service !== 'Payments-API'));
});

test('omits the unmatched label from the service filter options', async () => {
  const { response, body } = await getJson('/api/services');
  assert.equal(response.status, 200);
  assert.equal(body.length, 8);
  assert.ok(!body.includes('Payments-API'));
});

test('filters usage records by service and inclusive date range', async () => {
  const query = '?service=web-gateway&startDate=2026-10-19&endDate=2026-10-20';
  const { response, body } = await getJson(`/api/usage${query}`);
  assert.equal(response.status, 200);
  assert.equal(body.length, 1);
  assert.ok(body.every((record) => record.service === 'web-gateway'));
  assert.deepEqual(body.map((record) => record.date), ['2026-10-20']);
});

test('returns summary totals for the same service and date filters', async () => {
  const query = '?service=web-gateway&startDate=2026-10-19&endDate=2026-10-20';
  const [{ body: records }, { response, body: summary }] = await Promise.all([
    getJson(`/api/usage${query}`),
    getJson(`/api/summary${query}`),
  ]);
  const expectedRequests = records.reduce((total, record) => total + record.requests, 0);
  const expectedErrors = records.reduce((total, record) => total + record.errors, 0);
  assert.equal(response.status, 200);
  assert.equal(summary.totalRequests, expectedRequests);
  assert.equal(summary.totalErrors, expectedErrors);
  assert.equal(summary.errorRate, expectedErrors / expectedRequests);
});

test('rejects invalid dates, reversed ranges, and unknown services', async () => {
  const invalidDate = await getJson('/api/usage?startDate=2026-02-30');
  const reversedRange = await getJson('/api/summary?startDate=2026-10-20&endDate=2026-10-19');
  const unknownService = await getJson('/api/usage?service=unknown');
  assert.equal(invalidDate.response.status, 400);
  assert.equal(reversedRange.response.status, 400);
  assert.equal(unknownService.response.status, 400);
});

test('returns a JSON 404 for unknown API routes', async () => {
  const { response, body } = await getJson('/api/not-a-route');
  assert.equal(response.status, 404);
  assert.equal(body.error, 'Route not found.');
});
