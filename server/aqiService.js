import fetch from "node-fetch";

export const DEFAULT_CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes
export const DEFAULT_STALE_MAX_AGE_MS = 60 * 60 * 1000; // 60 minutes
export const DEFAULT_COOLDOWN_MS = 30 * 1000; // 30 seconds default cooldown on 429
export const MAX_BACKOFF_DELAY_MS = 5 * 1000; // 5 seconds cap per retry

/**
 * Parse HTTP Retry-After header (seconds or HTTP date) into milliseconds.
 */
export function parseRetryAfterMs(retryAfterHeader, now = Date.now()) {
  if (!retryAfterHeader) return null;
  const trimmed = String(retryAfterHeader).trim();
  if (/^\d+$/.test(trimmed)) {
    const seconds = parseInt(trimmed, 10);
    return Number.isFinite(seconds) && seconds >= 0 ? seconds * 1000 : null;
  }
  const parsedDate = Date.parse(trimmed);
  if (!Number.isNaN(parsedDate)) {
    return Math.max(0, parsedDate - now);
  }
  return null;
}

export class RateLimitError extends Error {
  constructor(message, retryAfterSeconds = 30) {
    super(message);
    this.name = "RateLimitError";
    this.status = 429;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

export function createAqiService({
  fetchImpl = fetch,
  cacheTtlMs = DEFAULT_CACHE_TTL_MS,
  staleMaxAgeMs = DEFAULT_STALE_MAX_AGE_MS,
  baseBackoffMs = 500,
  maxBackoffMs = MAX_BACKOFF_DELAY_MS,
  maxRetries = 2,
  defaultCooldownMs = DEFAULT_COOLDOWN_MS,
  sleepImpl = (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  nowImpl = () => Date.now(),
  logger = console,
} = {}) {
  const cache = new Map();
  const inFlight = new Map();
  let upstreamCooldownUntil = 0;

  function buildCacheKey(lat, lon, mode = "air-quality") {
    return `${mode}:${Number(lat).toFixed(4)},${Number(lon).toFixed(4)}`;
  }

  function buildOpenMeteoUrl(lat, lon, mode = "air-quality") {
    if (mode === "dashboard") {
      return `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&hourly=pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,ozone,dust,us_aqi&timezone=Asia%2FKolkata`;
    }
    return `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone,us_aqi,european_aqi&hourly=pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone,us_aqi&timezone=Asia%2FKolkata&forecast_days=3`;
  }

  function formatResponse(entry, { cached, stale, rateLimited = false, retryAfterSeconds = null }, now) {
    return {
      ...entry.data,
      _cache: {
        cached,
        stale,
        fetchedAt: entry.fetchedAtIso,
        ageSeconds: Math.max(0, Math.round((now - entry.fetchedAt) / 1000)),
        ...(rateLimited ? { rateLimited: true, retryAfterSeconds } : {}),
      },
    };
  }

  async function fetchWithBackoff(url, key) {
    let attempt = 0;

    while (true) {
      const now = nowImpl();
      if (upstreamCooldownUntil > now) {
        const waitSec = Math.max(1, Math.ceil((upstreamCooldownUntil - now) / 1000));
        logger.warn(`[AQI Upstream] Cooldown active (${waitSec}s remaining) for ${key}`);
        throw new RateLimitError(
          `Air quality service is temporarily rate-limited. Please try again in ${waitSec} seconds.`,
          waitSec
        );
      }

      const response = await fetchImpl(url);
      logger.log(`[Open-Meteo] key=${key} status=${response.status}`);

      if (response.ok) {
        return await response.json();
      }

      if (response.status === 429) {
        const retryHeader = response.headers?.get?.("retry-after") ?? null;
        const parsedRetryMs = parseRetryAfterMs(retryHeader, nowImpl());

        // If Retry-After is large or we've exhausted retries, set cooldown and fail fast
        if ((parsedRetryMs !== null && parsedRetryMs > maxBackoffMs) || attempt >= maxRetries) {
          const cooldownMs = parsedRetryMs !== null ? Math.max(parsedRetryMs, 1000) : defaultCooldownMs;
          upstreamCooldownUntil = nowImpl() + cooldownMs;
          const retryAfterSeconds = Math.max(1, Math.ceil(cooldownMs / 1000));
          logger.warn(
            `[Open-Meteo] 429 Rate Limited for ${key}. Cooldown set for ${retryAfterSeconds}s (Retry-After=${retryHeader ?? "none"})`
          );
          throw new RateLimitError(
            `Open-Meteo rate limit reached. Please retry after ${retryAfterSeconds} seconds.`,
            retryAfterSeconds
          );
        }

        const expDelay = Math.min(maxBackoffMs, baseBackoffMs * Math.pow(2, attempt));
        const delayMs = parsedRetryMs !== null ? Math.min(maxBackoffMs, Math.max(parsedRetryMs, expDelay)) : expDelay;
        attempt += 1;
        logger.warn(`[Open-Meteo] 429 for ${key}. Backing off ${delayMs}ms (attempt ${attempt}/${maxRetries})`);
        await sleepImpl(delayMs);
        continue;
      }

      throw new Error(`Open-Meteo returned status ${response.status}`);
    }
  }

  async function getAirQuality({ lat, lon, mode = "air-quality", forceRefresh = false }) {
    const key = buildCacheKey(lat, lon, mode);
    const now = nowImpl();
    const existing = cache.get(key);

    // 1. Fresh cache hit
    if (!forceRefresh && existing && now < existing.expiresAt) {
      logger.log(`[AQI Cache HIT] ${key} (age=${Math.round((now - existing.fetchedAt) / 1000)}s)`);
      return {
        status: 200,
        cacheHeader: "HIT",
        payload: formatResponse(existing, { cached: true, stale: false }, now),
      };
    }

    // 2. In-flight deduplication
    if (inFlight.has(key)) {
      logger.log(`[AQI Dedup] Joining in-flight request for ${key}`);
      return await inFlight.get(key);
    }

    logger.log(`[AQI Cache MISS] ${key}${forceRefresh ? " (forceRefresh)" : ""}`);

    const task = (async () => {
      try {
        const url = buildOpenMeteoUrl(lat, lon, mode);
        const data = await fetchWithBackoff(url, key);
        const fetchedAt = nowImpl();
        const entry = {
          data,
          fetchedAt,
          fetchedAtIso: new Date(fetchedAt).toISOString(),
          expiresAt: fetchedAt + cacheTtlMs,
        };
        cache.set(key, entry);

        return {
          status: 200,
          cacheHeader: "MISS",
          payload: formatResponse(entry, { cached: false, stale: false }, fetchedAt),
        };
      } catch (err) {
        const currentNow = nowImpl();
        // 3. Stale cache fallback on 429 or upstream failure
        if (existing && currentNow - existing.fetchedAt <= staleMaxAgeMs) {
          logger.warn(`[AQI Cache STALE] Serving stale data for ${key} after error: ${err.message}`);
          return {
            status: 200,
            cacheHeader: "STALE",
            payload: formatResponse(
              existing,
              {
                cached: true,
                stale: true,
                rateLimited: err instanceof RateLimitError,
                retryAfterSeconds: err.retryAfterSeconds ?? null,
              },
              currentNow
            ),
          };
        }
        throw err;
      } finally {
        inFlight.delete(key);
      }
    })();

    inFlight.set(key, task);
    return await task;
  }

  function getStats() {
    return {
      cacheSize: cache.size,
      inFlightSize: inFlight.size,
      cooldownActive: upstreamCooldownUntil > nowImpl(),
      cooldownRemainingSeconds: Math.max(0, Math.ceil((upstreamCooldownUntil - nowImpl()) / 1000)),
    };
  }

  function clearCache() {
    cache.clear();
    inFlight.clear();
    upstreamCooldownUntil = 0;
  }

  return {
    getAirQuality,
    getStats,
    clearCache,
    buildCacheKey,
  };
}
