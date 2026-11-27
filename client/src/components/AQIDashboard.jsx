import React from 'react';
import useAQIDashboard from '../hooks/useAQIDashboard';

/**
 * Simple dashboard widget that shows live hourly AQI data for Delhi.
 * It fetches from the backend endpoint `/api/aqi-dashboard` which proxies
 * Open‑Meteo.
 */
export default function AQIDashboard() {
  const { data, loading, error } = useAQIDashboard();

  if (loading) return <div className="p-4 text-gray-400">Loading AQI data…</div>;
  if (error) return <div className="p-4 text-red-500">Error: {error}</div>;

  // Data shape from Open‑Meteo: { hourly: { time: [...], pm10: [...], pm2_5: [...], ... } }
  const hourly = data?.hourly || {};
  const times = hourly.time || [];
  const pm10 = hourly.pm10 || [];
  const pm25 = hourly.pm2_5 || [];
  const co = hourly.carbon_monoxide || [];
  const no2 = hourly.nitrogen_dioxide || [];
  const ozone = hourly.ozone || [];
  const dust = hourly.dust || [];

  // Show only the most recent hour (last element)
  const lastIdx = times.length - 1;
  return (
    <div className="p-4 bg-gray-800 rounded-lg shadow-md">
      <h2 className="text-lg font-semibold mb-2 text-white">Live AQI Metrics</h2>
      <table className="w-full text-sm text-left text-gray-200">
        <thead className="border-b border-gray-600">
          <tr>
            <th className="pb-1">Metric</th>
            <th className="pb-1">Value</th>
            <th className="pb-1">Time</th>
          </tr>
        </thead>
        <tbody>
          <tr><td>PM10</td><td>{pm10[lastIdx] ?? '—'}</td><td>{times[lastIdx] ?? '—'}</td></tr>
          <tr><td>PM2.5</td><td>{pm25[lastIdx] ?? '—'}</td><td>{times[lastIdx] ?? '—'}</td></tr>
          <tr><td>CO</td><td>{co[lastIdx] ?? '—'}</td><td>{times[lastIdx] ?? '—'}</td></tr>
          <tr><td>NO₂</td><td>{no2[lastIdx] ?? '—'}</td><td>{times[lastIdx] ?? '—'}</td></tr>
          <tr><td>O₃</td><td>{ozone[lastIdx] ?? '—'}</td><td>{times[lastIdx] ?? '—'}</td></tr>
          <tr><td>Dust</td><td>{dust[lastIdx] ?? '—'}</td><td>{times[lastIdx] ?? '—'}</td></tr>
        </tbody>
      </table>
    </div>
  );
}
