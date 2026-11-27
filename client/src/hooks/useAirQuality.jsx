// src/hooks/useAirQuality.jsx
import { useLocation } from '../context/LocationContext';

/**
 * Reuses the centralized LocationContext AQI state instead of firing duplicate requests.
 */
export function useAirQuality() {
  const { aqiData, loading, error, cacheInfo, refetch } = useLocation();
  return { data: aqiData, loading, error, cacheInfo, refetch };
}
