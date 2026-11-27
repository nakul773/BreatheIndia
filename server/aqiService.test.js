import test from "node:test";
import assert from "node:assert/strict";
import { createAqiService, parseRetryAfterMs, RateLimitError } from "./aqiService.js";

const silentLogger = {
  log: () => {},
  warn: () => {},
  error: () => {},
};

function makeOkResponse(payload) {
  return {
    ok: true,
    status: 200,
    headers: new Map(),
    json: async () => payload,
  };
}

function make429Response(retryAfter = null) {
  const headers = new Map();
  if (retryAfter !== null) {
    headers.set("retry-after", String(retryAfter));
  }
  return {
    ok: false,
    status: 429,
    headers,
    json: async () => ({ error: "Too many requests" }),
  };
}

test("parseRetryAfterMs parses integer seconds and HTTP dates", () => {
  assert.equal(parseRetryAfterMs("30"), 30000);
  assert.equal(parseRetryAfterMs("0"), 0);
  assert.equal(parseRetryAfterMs(null), null);

  const now = Date.UTC(2026, 10, 27, 15, 0, 0);
  const futureDate = new Date(now + 45000).toUTCString();
  assert.equal(parseRetryAfterMs(futureDate, now), 45000);
});

test("caches AQI response for 10 minutes and preserves original timestamp", async () => {
  let fetchCalls = 0;
  let fakeNow = 1_700_000_000_000;

  const service = createAqiService({
    nowImpl: () => fakeNow,
    logger: silentLogger,
    fetchImpl: async () => {
      fetchCalls += 1;
      return makeOkResponse({ hourly: { pm2_5: [88] } });
    },
  });

  const first = await service.getAirQuality({ lat: 28.6315, lon: 77.2167 });
  assert.equal(fetchCalls, 1);
  assert.equal(first.cacheHeader, "MISS");
  assert.equal(first.payload._cache.cached, false);
  assert.equal(first.payload._cache.stale, false);
  const originalTimestamp = first.payload._cache.fetchedAt;

  // Advance 5 minutes -> should hit cache
  fakeNow += 5 * 60 * 1000;
  const second = await service.getAirQuality({ lat: 28.6315, lon: 77.2167 });
  assert.equal(fetchCalls, 1);
  assert.equal(second.cacheHeader, "HIT");
  assert.equal(second.payload._cache.cached, true);
  assert.equal(second.payload._cache.stale, false);
  assert.equal(second.payload._cache.fetchedAt, originalTimestamp);
  assert.equal(second.payload._cache.ageSeconds, 300);

  // Advance past 10 minutes -> should miss and re-fetch
  fakeNow += 6 * 60 * 1000;
  const third = await service.getAirQuality({ lat: 28.6315, lon: 77.2167 });
  assert.equal(fetchCalls, 2);
  assert.equal(third.cacheHeader, "MISS");
  assert.equal(third.payload._cache.cached, false);
});

test("deduplicates simultaneous in-flight requests for the same coordinates", async () => {
  let fetchCalls = 0;
  let resolveUpstream;
  const upstreamPromise = new Promise((resolve) => {
    resolveUpstream = resolve;
  });

  const service = createAqiService({
    logger: silentLogger,
    fetchImpl: async () => {
      fetchCalls += 1;
      return await upstreamPromise;
    },
  });

  const pending = Array.from({ length: 10 }, () =>
    service.getAirQuality({ lat: 28.6315, lon: 77.2167 })
  );

  // Only 1 upstream request should be in flight
  assert.equal(fetchCalls, 1);
  assert.equal(service.getStats().inFlightSize, 1);

  resolveUpstream(makeOkResponse({ hourly: { pm2_5: [72] } }));
  const results = await Promise.all(pending);

  assert.equal(fetchCalls, 1);
  assert.equal(service.getStats().inFlightSize, 0);
  for (const res of results) {
    assert.deepEqual(res.payload.hourly, { pm2_5: [72] });
  }
});

test("retries with exponential backoff on transient 429 and succeeds", async () => {
  let fetchCalls = 0;
  const sleepDurations = [];

  const service = createAqiService({
    baseBackoffMs: 200,
    maxBackoffMs: 2000,
    maxRetries: 2,
    logger: silentLogger,
    sleepImpl: async (ms) => {
      sleepDurations.push(ms);
    },
    fetchImpl: async () => {
      fetchCalls += 1;
      if (fetchCalls < 3) {
        return make429Response("1");
      }
      return makeOkResponse({ hourly: { pm2_5: [55] } });
    },
  });

  const res = await service.getAirQuality({ lat: 19.0657, lon: 72.8687 });
  assert.equal(fetchCalls, 3);
  assert.deepEqual(sleepDurations, [1000, 1000]);
  assert.deepEqual(res.payload.hourly, { pm2_5: [55] });
});

test("respects large Retry-After cooldown and avoids aggressive retry loops", async () => {
  let fetchCalls = 0;
  let fakeNow = 1_700_000_000_000;

  const service = createAqiService({
    nowImpl: () => fakeNow,
    maxBackoffMs: 5000,
    maxRetries: 2,
    logger: silentLogger,
    sleepImpl: async () => {},
    fetchImpl: async () => {
      fetchCalls += 1;
      return make429Response("45");
    },
  });

  await assert.rejects(
    () => service.getAirQuality({ lat: 12.9166, lon: 77.6101 }),
    (err) => err instanceof RateLimitError && err.status === 429 && err.retryAfterSeconds === 45
  );
  assert.equal(fetchCalls, 1);

  // Subsequent request for another location during cooldown fails fast without calling fetch
  await assert.rejects(
    () => service.getAirQuality({ lat: 22.5448, lon: 88.3426 }),
    (err) => err instanceof RateLimitError && err.status === 429
  );
  assert.equal(fetchCalls, 1);
});

test("serves stale cached data with original timestamp when 429 occurs after TTL expiry", async () => {
  let fetchCalls = 0;
  let fakeNow = 1_700_000_000_000;

  const service = createAqiService({
    nowImpl: () => fakeNow,
    cacheTtlMs: 10 * 60 * 1000,
    staleMaxAgeMs: 60 * 60 * 1000,
    maxRetries: 0,
    logger: silentLogger,
    fetchImpl: async () => {
      fetchCalls += 1;
      if (fetchCalls === 1) {
        return makeOkResponse({ hourly: { pm2_5: [91] } });
      }
      return make429Response("60");
    },
  });

  const initial = await service.getAirQuality({ lat: 28.6315, lon: 77.2167 });
  const originalTimestamp = initial.payload._cache.fetchedAt;

  // Expire cache (15 minutes later), upstream returns 429
  fakeNow += 15 * 60 * 1000;
  const staleRes = await service.getAirQuality({ lat: 28.6315, lon: 77.2167 });

  assert.equal(staleRes.cacheHeader, "STALE");
  assert.equal(staleRes.payload._cache.cached, true);
  assert.equal(staleRes.payload._cache.stale, true);
  assert.equal(staleRes.payload._cache.rateLimited, true);
  assert.equal(staleRes.payload._cache.fetchedAt, originalTimestamp);
  assert.deepEqual(staleRes.payload.hourly, { pm2_5: [91] });
});
