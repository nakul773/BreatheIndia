import React from 'react';
import { useAirQuality } from '../hooks/useAirQuality';
import { useLocation } from '../context/LocationContext';

export default function AQICard() {
  const { data, loading, error } = useAirQuality();
  const { location } = useLocation();

  if (loading) return <div className="p-4 text-center">Loading air quality...</div>;
  if (error) return <div className="p-4 text-red-400">Error loading data</div>;

  // Determine the most recent index
  const lastIdx = data?.hourly?.time?.length ? data.hourly.time.length - 1 : -1;
  // Use US AQI if available, otherwise fallback to N/A
  const aqi = lastIdx >= 0 && data?.hourly?.us_aqi?.[lastIdx] != null ? data.hourly.us_aqi[lastIdx] : 'N/A';
  const city = location?.name ?? 'Location';

  // CPCB colour bands (example)
  const aqiColor =
    aqi > 300 ? 'bg-red-800' :
    aqi > 200 ? 'bg-red-600' :
    aqi > 150 ? 'bg-orange-600' :
    aqi > 100 ? 'bg-yellow-600' :
    aqi > 50 ? 'bg-green-600' :
    'bg-emerald-600';

  return (
    <div className="bg-white/10 backdrop-blur-lg rounded-xl p-4 text-center">
      <h2 className="text-xl font-semibold mb-2 text-white">Current AQI</h2>
      <div className={`text-5xl font-bold ${aqiColor} text-white rounded py-2 px-4 inline-block`}> {aqi} </div>
      <p className="mt-2 text-gray-300">{city}</p>
    </div>
  );
}
