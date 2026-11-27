// src/hooks/useAirQuality.jsx
import { useState, useEffect } from 'react';
import { useLocation } from '../context/LocationContext';
import API_BASE from '../config/api';

export function useAirQuality() {
  const { location } = useLocation();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    async function fetchData() {
      try {
        const { lat, lon } = location;
        const resp = await fetch(`${API_BASE}/api/air-quality?lat=${lat}&lon=${lon}`, { signal: controller.signal });
        if (!resp.ok) throw new Error('Network response was not ok');
        const json = await resp.json();
        setData(json);
      } catch (e) {
        if (e.name !== 'AbortError') setError(e.message);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
    return () => controller.abort();
  }, [location]);

  return { data, loading, error };
}
