import React, { createContext, useState, useEffect, useContext, useMemo } from 'react';
import {
  INDIA_STATES,
  INDIA_MONITORING_STATIONS,
  INDIA_CITIES,
  DEFAULT_NATIONAL_LOCATION,
} from '../utils/indiaStations';
import { calculateCpcbAqi, getCpcbCategory } from '../utils/cpcbNaqi';
import API_BASE from '../config/api';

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
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  // Fetch real AQI from backend proxy
  const fetchAqiForLocation = async (lat, lon) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/api/air-quality?lat=${lat}&lon=${lon}`);
      if (!res.ok) throw new Error(`API HTTP ${res.status}`);
      const data = await res.json();
      setAqiData(data);
      setLastUpdated(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    } catch (err) {
      console.error('Failed to fetch AQI:', err);
      setError(err.message || 'Network error fetching air quality data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    localStorage.setItem('vayu_national_location', JSON.stringify(location));
    fetchAqiForLocation(location.lat, location.lon);
  }, [location.lat, location.lon]);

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
  const useBrowserGeolocation = () => {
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
        useBrowserGeolocation,
        aqiData,
        loading,
        error,
        lastUpdated,
        refetch: () => fetchAqiForLocation(location.lat, location.lon),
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
