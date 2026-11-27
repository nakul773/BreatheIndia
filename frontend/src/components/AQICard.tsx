import React from 'react';
import { useAirQuality } from '../hooks/useAirQuality';
import { getAqiCategory } from '../utils/aqiUtils';

interface AQICardProps {
  latitude: number;
  longitude: number;
}

export default function AQICard({ latitude, longitude }: AQICardProps) {
  // Assuming useAirQuality returns { snapshot, loading, error, isForecast }
  const { snapshot, loading, error, isForecast } = useAirQuality(latitude, longitude);

  if (loading) {
    return (
      <div className="bg-glass p-4 animate-pulse">
        <p>Loading AQ data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-glass p-4 text-red-400">
        <p>Error: {error}</p>
      </div>
    );
  }

  if (!snapshot) {
    return (
      <div className="bg-glass p-4 text-gray-400">
        <p>No data available.</p>
      </div>
    );
  }

  const { pm2_5, pm10, no2, co, o3, time } = snapshot;
  const { category, colorClass } = getAqiCategory(pm2_5);

  return (
    <div className={`bg-glass p-4 ${colorClass ? colorClass : 'bg-gray-800'} text-white`}> {/* glass style */}
      <h2 className="text-xl font-bold mb-2">Current AQI – {category}</h2>
      <p className="text-sm mb-1">Updated: {new Date(time).toLocaleString()}</p>
      {isForecast && <p className="text-xs italic mb-2">(Forecast data)</p>}
      <p className="mb-1">PM2.5: {pm2_5 ?? '—'} µg/m³</p>
      <p className="mb-1">PM10: {pm10 ?? '—'} µg/m³</p>
      <p className="mb-1">NO₂: {no2 ?? '—'} µg/m³</p>
      <p className="mb-1">CO: {co ?? '—'} µg/m³</p>
      <p className="mb-1">O₃: {o3 ?? '—'} µg/m³</p>
      <p className="text-xs mt-2 italic">(Live data – fetched from Open‑Meteo)</p>
    </div>
  );
}
