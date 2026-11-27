import { useEffect, useState } from 'react';
import { fetchAirQuality, AirQualityResponse, AirQualitySnapshot } from '../services/aqiService';
import { getAqiCategory } from '../utils/aqiUtils';

/**
 * Hook to fetch air‑quality data for a given latitude/longitude.
 * Returns snapshot of the latest hour, loading flag, error (if any) and a flag indicating whether the data is forecasted.
 */
export function useAirQuality(latitude: number, longitude: number) {
  const [snapshot, setSnapshot] = useState<AirQualitySnapshot | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isForecast, setIsForecast] = useState<boolean>(false);

  useEffect(() => {
    if (Number.isNaN(latitude) || Number.isNaN(longitude)) return;
    let abort = false;
    setLoading(true);
    setError(null);
    fetchAirQuality(latitude, longitude)
      .then((data: AirQualityResponse) => {
        if (abort) return;
        // Use the latest available hour (last index)
        const idx = data.hourly.time.length - 1;
        const time = data.hourly.time[idx];
        const now = new Date();
        const dataTime = new Date(time);
        // If the data timestamp is in the future > 1 hour, treat as forecast
        const isFuture = dataTime.getTime() > now.getTime() + 60 * 60 * 1000;
        setIsForecast(isFuture);
        const snapshot: AirQualitySnapshot = {
          time,
          pm2_5: data.hourly.pm2_5[idx] ?? null,
          pm10: data.hourly.pm10[idx] ?? null,
          no2: data.hourly.nitrogen_dioxide[idx] ?? null,
          co: data.hourly.carbon_monoxide[idx] ?? null,
          o3: data.hourly.ozone[idx] ?? null,
        };
        setSnapshot(snapshot);
      })
      .catch((e) => {
        if (abort) return;
        setError(e.message || 'Failed to fetch AQ data');
        setSnapshot(null);
      })
      .finally(() => {
        if (!abort) setLoading(false);
      });
    return () => {
      abort = true;
    };
  }, [latitude, longitude]);

  return { snapshot, loading, error, isForecast };
}
