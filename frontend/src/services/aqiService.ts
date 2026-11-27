export type { AirQualityResponse, AirQualitySnapshot } from '../types/airQuality';

const BASE_URL = 'https://air-quality-api.open-meteo.com/v1/air-quality';

/**
 * Build the query string for the Open‑Meteo AQI request.
 * @param latitude latitude in decimal degrees
 * @param longitude longitude in decimal degrees
 */
export function buildAqiUrl(latitude: number, longitude: number): string {
  const params = new URLSearchParams({
    latitude: latitude.toString(),
    longitude: longitude.toString(),
    hourly: 'pm10,pm2_5,nitrogen_dioxide,carbon_monoxide,ozone',
    timezone: 'auto',
    domains: 'cams_global',
    // utm_source is optional, kept for reference
  });
  return `${BASE_URL}?${params.toString()}`;
}

/**
 * Fetch raw AQI data from Open‑Meteo.
 * Returns the JSON parsed response or throws an error.
 */
export async function fetchAirQuality(latitude: number, longitude: number): Promise<AirQualityResponse> {
  const url = buildAqiUrl(latitude, longitude);
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Air‑quality request failed: ${response.status}`);
  }
  const data = (await response.json()) as AirQualityResponse;
  return data;
}
