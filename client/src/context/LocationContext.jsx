import React, { createContext, useState, useEffect, useContext, useMemo, useRef, useCallback } from 'react';
import {
  INDIA_STATES,
  INDIA_MONITORING_STATIONS,
  INDIA_CITIES,
  DEFAULT_NATIONAL_LOCATION,
} from '../utils/indiaStations';
import { calculateCpcbAqi, getCpcbCategory } from '../utils/cpcbNaqi';
import API_BASE from '../config/api';

const CLIENT_CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes
const LOCATION_DEBOUNCE_MS = 300;

const LocationContext = createContext();

export const LocationProvider = ({ children }) => {
  // Saved location or default to New Delhi, Delhi
  const [location, setLocation] = useState(() => {
    try {
      const saved = localStorage.getItem('vayu_national_location');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.lat && parsed?.lon) return parsed;
      }
    } catch {}
    return DEFAULT_NATIONAL_LOCATION;
  });

  const [selectedState, setSelectedState] = useState(() => {
    return location.state || 'All India';
  });

  const [aqiStandard, setAqiStandard] = useState('CPCB_NAQI');
  const [tempUnit, setTempUnit] = useState(() => localStorage.getItem('vayu_temp_unit') || 'C');
  const [aqiData, setAqiData] = useState(null);
  const [cacheInfo, setCacheInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  const aqiCacheRef = useRef(new Map());
  const inFlightRef = useRef(new Map());
  const lastFetchedCoordKeyRef = useRef(null);

  const formatTimestamp = (isoString) => {
    const date = isoString ? new Date(isoString) : new Date();
    return Number.isNaN(date.getTime())
      ? new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      : date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // Fetch real AQI from backend proxy with client-side cache + in-flight deduplication
  const fetchAqiForLocation = useCallback(async (lat, lon, { forceRefresh = false } = {}) => {
    const coordKey = `${Number(lat).toFixed(4)},${Number(lon).toFixed(4)}`;
    const now = Date.now();
    const cachedEntry = aqiCacheRef.current.get(coordKey);

    if (!forceRefresh && cachedEntry && now < cachedEntry.expiresAt) {
      setAqiData(cachedEntry.data);
      setCacheInfo({ ...(cachedEntry.data._cache || {}), cached: true });
      setLastUpdated(formatTimestamp(cachedEntry.data._cache?.fetchedAt || cachedEntry.fetchedAtIso));
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      let requestPromise = !forceRefresh ? inFlightRef.current.get(coordKey) : null;

      if (!requestPromise) {
        const refreshParam = forceRefresh ? '&refresh=true' : '';
        requestPromise = (async () => {
          const res = await fetch(`${API_BASE}/api/air-quality?lat=${lat}&lon=${lon}${refreshParam}`);
          const payload = await res.json().catch(() => ({}));
          if (!res.ok) {
            const err = new Error(
              payload.error ||
                (res.status === 429
                  ? 'Air quality service is temporarily rate-limited. Please try again shortly.'
                  : `API HTTP ${res.status}`)
            );
            err.status = res.status;
            err.retryAfterSeconds = payload.retryAfterSeconds;
            throw err;
          }
          return payload;
        })();

        inFlightRef.current.set(coordKey, requestPromise);
      }

      const data = await requestPromise;
      const fetchedAtIso = data?._cache?.fetchedAt || new Date().toISOString();
      aqiCacheRef.current.set(coordKey, {
        data,
        fetchedAtIso,
        expiresAt: Date.now() + CLIENT_CACHE_TTL_MS,
      });

      setAqiData(data);
      setCacheInfo(data?._cache || { cached: false, stale: false, fetchedAt: fetchedAtIso });
      setLastUpdated(formatTimestamp(fetchedAtIso));
    } catch (err) {
      console.error('Failed to fetch AQI:', err);
      setError(err.message || 'Network error fetching air quality data');
      if (!cachedEntry) {
        setAqiData(null);
        setCacheInfo(null);
      }
    } finally {
      inFlightRef.current.delete(coordKey);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('vayu_national_location', JSON.stringify(location));
    const coordKey = `${Number(location.lat).toFixed(4)},${Number(location.lon).toFixed(4)}`;

    // Initial mount fetches immediately; subsequent location changes are debounced
    const isInitial = lastFetchedCoordKeyRef.current === null;
    if (!isInitial && lastFetchedCoordKeyRef.current === coordKey) {
      return;
    }

    const delay = isInitial ? 0 : LOCATION_DEBOUNCE_MS;
    const timer = setTimeout(() => {
      lastFetchedCoordKeyRef.current = coordKey;
      fetchAqiForLocation(location.lat, location.lon);
    }, delay);

    return () => clearTimeout(timer);
  }, [location.lat, location.lon, fetchAqiForLocation]);

  // Synchronize state selection when location changes
  useEffect(() => {
    if (location.state && selectedState !== 'All India' && selectedState !== location.state) {
      setSelectedState(location.state);
    }
  }, [location]);

  // Derived filtered stations based on selected state
  const filteredStations = useMemo(() => {
    if (!selectedState || selectedState === 'All India') {
      return INDIA_MONITORING_STATIONS;
    }
    return INDIA_MONITORING_STATIONS.filter((st) => st.state === selectedState);
  }, [selectedState]);

  // Derived filtered cities based on selected state
  const filteredCities = useMemo(() => {
    if (!selectedState || selectedState === 'All India') {
      return INDIA_CITIES;
    }
    return INDIA_CITIES.filter((c) => c.state === selectedState);
  }, [selectedState]);

  // Select location by location object or name
  const selectLocation = (loc) => {
    if (!loc) return;
    if (typeof loc === 'object' && loc.lat && loc.lon) {
      setLocation(loc);
      return;
    }

    const clean = String(loc).trim().toLowerCase();
    // Try matching station
    const stMatch = INDIA_MONITORING_STATIONS.find(
      (s) =>
        s.name.toLowerCase() === clean ||
        `${s.name}, ${s.city}`.toLowerCase() === clean ||
        s.city.toLowerCase() === clean
    );
    if (stMatch) {
      setLocation({
        name: `${stMatch.city} (${stMatch.name})`,
        city: stMatch.city,
        state: stMatch.state,
        lat: stMatch.lat,
        lon: stMatch.lon,
      });
      return;
    }

    // Try matching city
    const cityMatch = INDIA_CITIES.find(
      (c) =>
        c.city.toLowerCase() === clean ||
        c.name.toLowerCase() === clean ||
        clean.includes(c.city.toLowerCase())
    );
    if (cityMatch) {
      setLocation(cityMatch);
      return;
    }

    setLocation((prev) => ({ ...prev, name: loc }));
  };

  // Browser Geolocation Support with User Permission
  const getLocationFromBrowser = () => {
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        setLocation(DEFAULT_NATIONAL_LOCATION);
        resolve({
          success: false,
          location: DEFAULT_NATIONAL_LOCATION,
          message: 'Geolocation not supported by your browser. Defaulted to New Delhi.',
        });
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const detected = {
            name: 'Current Location (GPS Detected)',
            city: 'Local Area',
            state: 'India',
            lat: Number(pos.coords.latitude.toFixed(4)),
            lon: Number(pos.coords.longitude.toFixed(4)),
          };
          setLocation(detected);
          resolve({ success: true, location: detected });
        },
        (err) => {
          console.warn('Geolocation failed or denied, using New Delhi:', err.message);
          setLocation(DEFAULT_NATIONAL_LOCATION);
          resolve({
            success: false,
            location: DEFAULT_NATIONAL_LOCATION,
            message: 'GPS access denied or timed out. Defaulted to New Delhi.',
          });
        },
        { timeout: 8000 }
      );
    });
  };

  // Backward-compatible alias
  const useBrowserGeolocation = getLocationFromBrowser;

  // Current computed CPCB NAQI object from live data
  const currentNaqi = useMemo(() => {
    return calculateCpcbAqi(aqiData?.hourly);
  }, [aqiData]);

  return (
    <LocationContext.Provider
      value={{
        location,
        setLocation,
        defaultLocation: DEFAULT_NATIONAL_LOCATION,
        states: INDIA_STATES,
        selectedState,
        setSelectedState,
        cities: filteredCities,
        allCities: INDIA_CITIES,
        stations: filteredStations,
        allStations: INDIA_MONITORING_STATIONS,
        selectLocation,
        // Backward compatibility alias for sectors
        sectors: INDIA_CITIES,
        selectDelhiSector: selectLocation,
        getLocationFromBrowser,
        useBrowserGeolocation,
        aqiData,
        cacheInfo,
        loading,
        error,
        lastUpdated,
        refetch: () => fetchAqiForLocation(location.lat, location.lon, { forceRefresh: true }),
        currentNaqi,
        getCpcbCategory,
        aqiStandard,
        setAqiStandard,
        tempUnit,
        setTempUnit: (unit) => {
          setTempUnit(unit);
          localStorage.setItem('vayu_temp_unit', unit);
        },
      }}
    >
      {children}
    </LocationContext.Provider>
  );
};

export const useLocation = () => {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error('useLocation must be used within a LocationProvider');
  }
  return context;
};
