import React, { useState, useEffect } from 'react';
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  useMap,
} from 'react-leaflet';
import { MapPin, RefreshCw, Info, Navigation, ShieldAlert, CheckCircle2, Filter, Globe } from 'lucide-react';
import { useLocation } from '../context/LocationContext';
import DarkDropdown from '../components/DarkDropdown';
import { getCpcbCategory } from '../utils/cpcbNaqi';
import API_BASE from '../config/api';

// India Default Center & Bounds
const INDIA_CENTER = [22.5937, 78.9629];
const INDIA_DEFAULT_ZOOM = 5;

function MapFlyTo({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (center && center.length === 2) {
      map.flyTo(center, zoom || 6, { duration: 1.2 });
    }
  }, [center, zoom, map]);
  return null;
}

export default function Map() {
  const {
    location,
    selectLocation,
    getLocationFromBrowser,
    states,
    selectedState,
    setSelectedState,
    stations,
    allStations,
    refetch,
    loading,
    lastUpdated,
  } = useLocation();

  const [stationAqiMap, setStationAqiMap] = useState({});
  const [fetchingStations, setFetchingStations] = useState(false);
  const [mapRateLimitMsg, setMapRateLimitMsg] = useState(null);
  const [selectedStation, setSelectedStation] = useState(allStations[0]);
  const [mapCenter, setMapCenter] = useState(location.lat ? [location.lat, location.lon] : [28.6139, 77.2090]);
  const [mapZoom, setMapZoom] = useState(11);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [geoLoading, setGeoLoading] = useState(false);

  // Sync selected location with map center
  useEffect(() => {
    if (location?.lat && location?.lon) {
      setMapCenter([location.lat, location.lon]);
      setMapZoom(11);
      const match = allStations.find(
        (s) => s.city.toLowerCase() === (location.city || '').toLowerCase()
      );
      if (match) setSelectedStation(match);
    }
  }, [location.lat, location.lon]);

  // Fetch real AQI readings for stations in the current view/state using throttled batching & 10-min client cache
  const fetchStationData = async (forceRefresh = false) => {
    const STATION_CACHE_TTL_MS = 10 * 60 * 1000;
    const now = Date.now();
    const targetStations = stations.slice(0, 20);
    const stationsToFetch = forceRefresh
      ? targetStations
      : targetStations.filter((st) => {
          const cached = stationAqiMap[st.id];
          return !cached || cached.error || now - (cached.fetchedAtClient || 0) > STATION_CACHE_TTL_MS;
        });

    if (stationsToFetch.length === 0) return;

    setFetchingStations(true);
    setMapRateLimitMsg(null);
    try {
      const res = await fetch(`${API_BASE}/api/air-quality/batch`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          stations: stationsToFetch.map((s) => ({ id: s.id, lat: s.lat, lon: s.lon })),
        }),
      });

      const batchPayload = await res.json().catch(() => ({}));
      if (res.status === 429 || batchPayload.rateLimited) {
        const waitSec = batchPayload.retryAfterSeconds;
        setMapRateLimitMsg(
          waitSec
            ? `Open-Meteo rate limit reached. Please retry in ~${waitSec}s.`
            : 'Open-Meteo rate limit reached. Showing any cached readings.'
        );
      }

      const resultsObj = batchPayload.results || {};
      const newMap = { ...stationAqiMap };
      stationsToFetch.forEach((st) => {
        const data = resultsObj[st.id];
        if (!data || data.error) {
          if (!newMap[st.id] || newMap[st.id].aqi == null) {
            newMap[st.id] = { id: st.id, error: data?.error || 'Unavailable' };
          }
          return;
        }
        const lastIndex = data.hourly?.time?.length ? data.hourly.time.length - 1 : -1;
        newMap[st.id] = {
          id: st.id,
          aqi: lastIndex >= 0 ? data.hourly?.us_aqi?.[lastIndex] : null,
          pm25: lastIndex >= 0 ? data.hourly?.pm2_5?.[lastIndex] : null,
          pm10: lastIndex >= 0 ? data.hourly?.pm10?.[lastIndex] : null,
          no2: lastIndex >= 0 ? data.hourly?.nitrogen_dioxide?.[lastIndex] : null,
          so2: lastIndex >= 0 ? data.hourly?.sulphur_dioxide?.[lastIndex] : null,
          o3: lastIndex >= 0 ? data.hourly?.ozone?.[lastIndex] : null,
          co: lastIndex >= 0 ? data.hourly?.carbon_monoxide?.[lastIndex] : null,
          time: lastIndex >= 0 ? data.hourly?.time?.[lastIndex] : null,
          cacheMeta: data._cache || null,
          fetchedAtClient: Date.now(),
        };
      });
      setStationAqiMap(newMap);
    } catch (err) {
      console.error('Failed to load Indian station data:', err);
      setMapRateLimitMsg('Unable to reach AQI server right now.');
    } finally {
      setFetchingStations(false);
    }
  };

  useEffect(() => {
    fetchStationData(false);
  }, [selectedState]);

  const handleStateChange = (stateName) => {
    setSelectedState(stateName);
    setActiveDropdown(null);
    if (stateName === 'All India') {
      setMapCenter(INDIA_CENTER);
      setMapZoom(INDIA_DEFAULT_ZOOM);
    } else {
      const firstInState = allStations.find((s) => s.state === stateName);
      if (firstInState) {
        setMapCenter([firstInState.lat, firstInState.lon]);
        setMapZoom(9);
        setSelectedStation(firstInState);
      }
    }
  };

  const handleStationSelect = (stationId) => {
    const st = allStations.find((s) => s.id === stationId);
    if (st) {
      setSelectedStation(st);
      selectLocation({
        name: `${st.city} (${st.name})`,
        city: st.city,
        state: st.state,
        lat: st.lat,
        lon: st.lon,
      });
      setMapCenter([st.lat, st.lon]);
      setMapZoom(12);
      setActiveDropdown(null);
    }
  };

  const handleFullIndiaView = () => {
    setSelectedState('All India');
    setMapCenter(INDIA_CENTER);
    setMapZoom(INDIA_DEFAULT_ZOOM);
    setActiveDropdown(null);
  };

  const handleMyCityClick = async () => {
    setActiveDropdown(null);
    setGeoLoading(true);
    try {
      const res = await getLocationFromBrowser();
      if (res?.success && res?.location?.lat && res?.location?.lon) {
        setMapCenter([res.location.lat, res.location.lon]);
        setMapZoom(12);
        const match = allStations.find(
          (s) => s.city.toLowerCase() === (res.location.city || '').toLowerCase()
        );
        if (match) setSelectedStation(match);
      } else if (location?.lat && location?.lon) {
        setMapCenter([location.lat, location.lon]);
        setMapZoom(11);
      }
    } finally {
      setGeoLoading(false);
    }
  };

  const currentData = stationAqiMap[selectedStation.id] || {};
  const currentCategory = getCpcbCategory(currentData.aqi);

  return (
    <div className="space-y-4 max-w-7xl mx-auto flex flex-col">
      {/* Top Header & Pan-India Navigation Controls */}
      <div className="rounded-2xl bg-slate-900 border border-white/15 p-4 sm:p-5 shadow-xl glass-card space-y-4 relative z-40">
        {/* Title & Status Subtitle Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl">🇮🇳</span>
              <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
                <span>National Air Quality Map</span>
              </h2>
              <span className="text-[11px] font-black px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                CPCB NAQI Standard
              </span>
            </div>
            <p className="text-xs font-semibold text-slate-300 mt-1">
              Real-time ambient monitoring stations across Indian States & Union Territories ({allStations.length} active stations)
            </p>
          </div>

          {lastUpdated && (
            <span className="text-[11px] font-medium text-slate-400 self-start sm:self-center">
              Live CPCB Data • Updated: {lastUpdated}
            </span>
          )}
        </div>

        {/* Clean, Non-Colliding Location Controls Row */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Left Group: State Filter & Station Selector Grouped Together */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1 max-w-full lg:max-w-2xl">
            {/* State/Region Filter (All India) */}
            <div className="w-full sm:w-52 flex-shrink-0">
              <DarkDropdown
                options={[{ value: 'All India', label: '🇮🇳 All India' }, ...states.map((st) => ({ value: st, label: st }))]}
                value={selectedState}
                onChange={handleStateChange}
                icon={Filter}
                className="w-full"
                buttonClassName="w-full justify-between rounded-xl px-3.5 py-2.5 bg-slate-950 border-white/20 text-xs font-bold"
                menuClassName="w-full max-h-64 z-[120]"
                placeholder="All India (Filter)"
                isOpen={activeDropdown === 'state'}
                onToggle={() => setActiveDropdown(activeDropdown === 'state' ? null : 'state')}
                onClose={() => setActiveDropdown(null)}
              />
            </div>

            {/* Location Selector (New Delhi – Connaught Place) */}
            <div className="w-full sm:flex-1 min-w-0">
              <DarkDropdown
                options={stations.map((st) => ({
                  value: st.id,
                  label: `${st.city} – ${st.name}`,
                }))}
                value={selectedStation.id}
                onChange={handleStationSelect}
                icon={MapPin}
                className="w-full"
                buttonClassName="w-full justify-between rounded-xl px-3.5 py-2.5 bg-slate-950 border-white/20 text-xs font-bold"
                menuClassName="w-full sm:w-80 max-h-64 z-[120]"
                placeholder="Select Station..."
                isOpen={activeDropdown === 'station'}
                onToggle={() => setActiveDropdown(activeDropdown === 'station' ? null : 'station')}
                onClose={() => setActiveDropdown(null)}
              />
            </div>
          </div>

          {/* Right Group: All India, My City, and Refresh Controls in a properly aligned row */}
          <div className="flex items-center gap-2.5 flex-shrink-0 flex-wrap sm:flex-nowrap">
            <button
              type="button"
              onClick={handleFullIndiaView}
              className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 active:scale-95 text-xs font-bold text-white border border-white/15 transition shadow-sm cursor-pointer"
              title="Zoom out to Full India View"
            >
              <Globe size={15} className="text-eco" />
              <span>All India</span>
            </button>

            <button
              type="button"
              onClick={handleMyCityClick}
              disabled={geoLoading}
              className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 active:scale-95 text-xs font-bold text-white border border-white/15 transition shadow-sm cursor-pointer"
              title="Center on Detected GPS City"
            >
              <Navigation size={15} className={`text-sky ${geoLoading ? 'animate-spin' : ''}`} />
              <span>{geoLoading ? 'Locating...' : 'My City'}</span>
            </button>

            <button
              type="button"
              onClick={() => fetchStationData(true)}
              disabled={loading || fetchingStations}
              title="Refresh Live National Readings"
              className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 active:scale-95 text-xs font-bold text-white border border-white/15 transition shadow-sm cursor-pointer"
            >
              <RefreshCw size={15} className={loading || fetchingStations ? 'animate-spin' : ''} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {mapRateLimitMsg && (
          <div className="px-3.5 py-2 rounded-xl bg-amber-500/15 border border-amber-400/30 text-xs font-semibold text-amber-200 flex items-center gap-2">
            <ShieldAlert size={15} className="text-amber-400 flex-shrink-0" />
            <span>{mapRateLimitMsg}</span>
          </div>
        )}
      </div>

      {/* Main Map Content Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Side: Station Details & CPCB Legend Cards (Cols 1-4) */}
        <div className="lg:col-span-4 space-y-4">
          {/* Selected Station Card */}
          {selectedStation && (
            <div className="bg-slate-900 border border-white/15 rounded-2xl p-5 shadow-2xl glass-card">
              <div className="flex items-center justify-between">
                <span className="text-[11px] uppercase font-extrabold text-slate-400 tracking-wider">
                  {selectedStation.city}, {selectedStation.state}
                </span>
                <span className="text-[10px] font-black text-eco bg-eco/20 border border-eco/30 px-2.5 py-0.5 rounded-full">
                  {currentData.aqi != null
                    ? (currentData.cacheMeta?.stale ? 'Cached (Stale)' : currentData.cacheMeta?.cached ? 'Cached' : 'Live Data')
                    : (currentData.error ? 'Unavailable' : 'Checking')}
                </span>
              </div>
              <h3 className="text-base font-extrabold text-white mt-1 leading-snug">{selectedStation.name}</h3>

              <div className="my-4 p-4 rounded-xl bg-slate-950 border border-white/10 shadow-inner flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-bold text-slate-300">CPCB NAQI Index</p>
                  <div
                    className="text-4xl font-black mt-0.5 tracking-tight"
                    style={{ color: currentCategory.color }}
                  >
                    {currentData.aqi != null ? currentData.aqi : '--'}
                  </div>
                </div>
                <span
                  className="text-xs font-black px-3 py-1.5 rounded-lg text-white shadow-sm"
                  style={{ backgroundColor: currentCategory.color }}
                >
                  {currentCategory.category}
                </span>
              </div>

              <div className="space-y-2 text-xs font-semibold text-slate-200">
                <div className="flex justify-between py-1.5 border-b border-white/10">
                  <span className="text-slate-300">PM2.5 (Fine Particles)</span>
                  <span className="font-extrabold text-white">
                    {currentData.pm25 != null ? `${currentData.pm25} µg/m³` : 'Unavailable'}
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-white/10">
                  <span className="text-slate-300">PM10 (Coarse Dust)</span>
                  <span className="font-extrabold text-white">
                    {currentData.pm10 != null ? `${currentData.pm10} µg/m³` : 'Unavailable'}
                  </span>
                </div>
                {currentData.no2 != null && (
                  <div className="flex justify-between py-1.5 border-b border-white/10">
                    <span className="text-slate-300">NO₂ (Nitrogen Dioxide)</span>
                    <span className="font-extrabold text-white">{currentData.no2} µg/m³</span>
                  </div>
                )}
                <div className="flex justify-between py-1.5 border-b border-white/10">
                  <span className="text-slate-300">Coordinates</span>
                  <span className="text-slate-200 font-mono text-[11px]">
                    {selectedStation.lat.toFixed(4)}° N, {selectedStation.lon.toFixed(4)}° E
                  </span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-950/80 border border-white/10 text-xs font-medium text-slate-100 mt-4 shadow-sm flex items-start gap-2">
                <ShieldAlert size={16} className="text-yellow-400 flex-shrink-0 mt-0.5" />
                <span className="leading-snug">{currentCategory.advice}</span>
              </div>
            </div>
          )}

          {/* CPCB Delhi / National AQI Scale Legend Card */}
          <div className="bg-slate-900 border border-white/15 rounded-2xl p-4 shadow-xl glass-card">
            <div className="flex items-center justify-between border-b border-white/10 pb-2 mb-3">
              <p className="font-extrabold text-white text-xs flex items-center gap-1.5">
                <Info size={14} className="text-eco" /> CPCB National AQI Scale (NAQI)
              </p>
              <span className="text-[10px] font-bold text-slate-400">MoEFCC India</span>
            </div>

            <div className="grid grid-cols-2 gap-x-3 gap-y-2 text-xs font-semibold text-slate-200">
              {/* Row 1 */}
              <div className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded-full bg-[#16a34a] border border-white/40 flex-shrink-0"></span>
                <span>0–50 Good</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded-full bg-[#65a30d] border border-white/40 flex-shrink-0"></span>
                <span>51–100 Satisfactory</span>
              </div>

              {/* Row 2 */}
              <div className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded-full bg-[#d97706] border border-white/40 flex-shrink-0"></span>
                <span>101–200 Moderate</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded-full bg-[#ea580c] border border-white/40 flex-shrink-0"></span>
                <span>201–300 Poor</span>
              </div>

              {/* Row 3 */}
              <div className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded-full bg-[#dc2626] border border-white/40 flex-shrink-0"></span>
                <span>301–400 Very Poor</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded-full bg-[#7e0023] border border-white/40 flex-shrink-0"></span>
                <span>401+ Severe</span>
              </div>
            </div>

            <p className="mt-3 pt-2 border-t border-white/10 text-[10px] text-slate-400 font-medium leading-tight">
              Click any station pin across India to load localized PM2.5, PM10, and health advisories.
            </p>
          </div>
        </div>

        {/* Right Side: The Interactive 2D Leaflet Map (Cols 5-12) */}
        <div className="lg:col-span-8 rounded-2xl overflow-hidden border border-white/20 shadow-2xl relative bg-slate-950 h-[600px]">
          <MapContainer
            center={mapCenter}
            zoom={mapZoom}
            scrollWheelZoom={true}
            dragging={true}
            zoomControl={true}
            className="w-full h-full"
            style={{ width: '100%', height: '100%', minHeight: '600px', background: '#0b1120' }}
          >
            <MapFlyTo center={mapCenter} zoom={mapZoom} />

            {/* Completely Free OpenStreetMap Tiles */}
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              maxZoom={19}
            />

            {/* Monitoring Station Markers */}
            {stations.map((station) => {
              const data = stationAqiMap[station.id];
              const aqiVal = data?.aqi;
              const catObj = getCpcbCategory(aqiVal);

              return (
                <CircleMarker
                  key={station.id}
                  center={[station.lat, station.lon]}
                  radius={13}
                  pathOptions={{
                    fillColor: catObj.color,
                    color: '#ffffff',
                    weight: 2,
                    opacity: 1,
                    fillOpacity: 0.9,
                  }}
                  eventHandlers={{
                    click: () => {
                      setSelectedStation(station);
                    },
                  }}
                >
                  <Popup>
                    <div style={{ fontFamily: 'inherit', padding: '6px', color: '#f8fafc', background: '#0f172a' }}>
                      <div style={{ fontSize: '11px', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 800 }}>
                        {station.city}, {station.state}
                      </div>
                      <h4 style={{ margin: '2px 0 6px 0', fontWeight: 800, fontSize: '13px', color: '#ffffff' }}>
                        {station.name}
                      </h4>
                      {aqiVal != null ? (
                        <>
                          <div style={{ margin: '4px 0', fontSize: '17px', fontWeight: 900, color: catObj.color }}>
                            AQI {aqiVal} • {catObj.category}
                          </div>
                          <div style={{ fontSize: '12px', color: '#cbd5e1', fontWeight: 600 }}>
                            <div>PM2.5: <strong style={{ color: '#ffffff' }}>{data.pm25 != null ? `${data.pm25} µg/m³` : 'N/A'}</strong></div>
                            <div>PM10: <strong style={{ color: '#ffffff' }}>{data.pm10 != null ? `${data.pm10} µg/m³` : 'N/A'}</strong></div>
                          </div>
                        </>
                      ) : (
                        <div style={{ margin: '4px 0', fontSize: '12px', fontWeight: 700, color: '#f87171' }}>
                          ⚠️ Live AQI checking...
                        </div>
                      )}
                    </div>
                  </Popup>
                </CircleMarker>
              );
            })}
          </MapContainer>
        </div>
      </div>
    </div>
  );
}
