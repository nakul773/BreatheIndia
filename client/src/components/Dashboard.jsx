import React, { useState } from 'react';
import {
  ChevronRight,
  Snowflake,
  User,
  Leaf,
  AirVent,
  Bike,
  Bus,
  Lightbulb,
  TreePine,
  ShieldAlert,
  Wind,
  MapPin,
  RefreshCw,
  Navigation,
  CheckCircle2,
} from 'lucide-react';
import { useLocation } from '../context/LocationContext';
import DarkDropdown from './DarkDropdown';

export default function Dashboard({ onOpenAI }) {
  const {
    location,
    states,
    selectedState,
    setSelectedState,
    cities,
    selectLocation,
    getLocationFromBrowser,
    aqiData,
    cacheInfo,
    loading,
    error,
    refetch,
    lastUpdated,
    currentNaqi,
  } = useLocation();

  const [geoStatus, setGeoStatus] = useState(null);
  const [geoLoading, setGeoLoading] = useState(false);
  const [activeAlternative, setActiveAlternative] = useState(null);

  // Extract live metrics from Open-Meteo response (never invent values when unavailable)
  const lastIdx = aqiData?.hourly?.time?.length ? aqiData.hourly.time.length - 1 : -1;
  const hasLiveOrCachedData = lastIdx >= 0 && aqiData?.hourly;
  const aqi = currentNaqi?.aqi != null
    ? currentNaqi.aqi
    : (hasLiveOrCachedData && aqiData?.hourly?.us_aqi?.[lastIdx] != null ? Math.round(aqiData.hourly.us_aqi[lastIdx]) : null);
  const pm25 = hasLiveOrCachedData && aqiData?.hourly?.pm2_5?.[lastIdx] != null ? Math.round(aqiData.hourly.pm2_5[lastIdx]) : null;
  const pm10 = hasLiveOrCachedData && aqiData?.hourly?.pm10?.[lastIdx] != null ? Math.round(aqiData.hourly.pm10[lastIdx]) : null;
  const no2 = hasLiveOrCachedData && aqiData?.hourly?.nitrogen_dioxide?.[lastIdx] != null ? Math.round(aqiData.hourly.nitrogen_dioxide[lastIdx]) : null;
  const co = hasLiveOrCachedData && aqiData?.hourly?.carbon_monoxide?.[lastIdx] != null ? Math.round(aqiData.hourly.carbon_monoxide[lastIdx]) : null;
  const ozone = hasLiveOrCachedData && aqiData?.hourly?.ozone?.[lastIdx] != null ? Math.round(aqiData.hourly.ozone[lastIdx]) : null;

  // Derive pollution category and badge from CPCB NAQI
  const status = aqi != null ? (currentNaqi?.category || 'Moderate') : 'Unavailable';
  const badgeColor = aqi != null ? (currentNaqi?.bgClass || 'bg-amber-600') : 'bg-slate-700';
  const statusAdvice = aqi != null
    ? (currentNaqi?.advice || 'Air quality data loaded.')
    : (error || 'Live air quality data is currently unavailable.');

  const handleGeoClick = async () => {
    setGeoLoading(true);
    setGeoStatus(null);
    const res = await getLocationFromBrowser();
    setGeoLoading(false);
    if (res.success) {
      setGeoStatus({ type: 'success', text: 'GPS location detected in India!' });
    } else {
      setGeoStatus({ type: 'warn', text: res.message || 'Defaulted to New Delhi, Delhi.' });
    }
    setTimeout(() => setGeoStatus(null), 4000);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Hero Section matching Reference Image */}
      <section
        className="relative min-h-[420px] rounded-2xl p-6 md:p-10 flex flex-col justify-between border border-white/20 shadow-2xl"
        style={{
          backgroundColor: '#0c1427',
          backgroundImage:
            'linear-gradient(to right, rgba(12, 20, 39, 0.95) 45%, rgba(12, 20, 39, 0.75) 85%), url(/assets/backgrounds/delhi-skyline.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'bottom right',
        }}
      >
        {/* Top Badges & User Icon */}
        <div className="flex items-center justify-between z-10">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-sky/25 border border-sky/40 text-sky text-xs font-bold backdrop-blur-md shadow-sm">
            <Snowflake size={15} />
            <span>National Clean Air • CPCB NAQI</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={refetch}
              disabled={loading}
              title="Refresh Live Air Quality Data"
              className="p-2.5 rounded-full bg-slate-800/90 hover:bg-slate-700 border border-white/20 text-white transition shadow-md"
            >
              <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            </button>
            <div className="w-9 h-9 rounded-full bg-slate-800 border border-white/20 flex items-center justify-center text-white shadow-md">
              <User size={18} />
            </div>
          </div>
        </div>

        {/* Main Content Grid inside Hero: Left Text & Controls, Right Live AQI Card & Mascot */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center my-4 z-10">
          {/* Left Column: Title, Subtitle, Location & Actions (Col 1-7) */}
          <div className="lg:col-span-7 space-y-4">
            <div className="space-y-2">
              <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight leading-none drop-shadow-sm">
                Urban Air Quality <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-sky-400 font-black">
                  Assistant
                </span>
              </h1>
              <p className="text-lg font-semibold text-slate-200 italic">
                Breathe Better. Live Healthier.
              </p>
              <p className="text-sm font-normal text-slate-200 leading-relaxed max-w-lg">
                Smart suggestions for low-emission routines, indoor air quality hacks, and sustainable
                choices — tailored for <strong className="text-white font-bold">{location.name}</strong>.
              </p>
            </div>

            {/* Location Selector (Pan-India System) & Check Air Quality Button */}
            <div className="flex flex-wrap items-center gap-2.5 pt-2 z-30 relative">
              {/* State Filter */}
              <DarkDropdown
                options={[
                  { value: 'All India', label: '🇮🇳 All India' },
                  ...states.map((s) => ({ value: s, label: s })),
                ]}
                value={selectedState}
                onChange={(val) => setSelectedState(val)}
                buttonClassName="rounded-full px-3.5 py-2.5 bg-slate-900 border-white/25 shadow-lg text-xs font-bold"
                menuClassName="z-50 max-h-60"
              />

              {/* City / Location Selector */}
              <DarkDropdown
                options={[
                  ...cities.map((c) => ({ value: c.city, label: `${c.city} (${c.state})` })),
                  ...(location.name.startsWith('Current Location')
                    ? [{ value: location.name, label: `📍 ${location.name}` }]
                    : []),
                ]}
                value={location.city || location.name}
                onChange={(val) => selectLocation(val)}
                icon={MapPin}
                buttonClassName="rounded-full px-4 py-2.5 bg-slate-900 border-white/25 shadow-lg text-sm"
                menuClassName="z-50 max-h-64"
              />

              <button
                onClick={handleGeoClick}
                disabled={geoLoading}
                className="text-xs font-semibold text-sky hover:text-white flex items-center gap-1.5 px-3 py-2 rounded-full bg-slate-900/80 border border-sky/30 hover:bg-sky/20 transition shadow-sm"
              >
                <Navigation size={13} className={geoLoading ? 'animate-spin' : ''} />
                <span>{geoLoading ? 'Locating...' : 'Use My GPS'}</span>
              </button>

              <button
                onClick={refetch}
                disabled={loading}
                className="bg-gradient-to-r from-eco to-emerald-400 hover:from-ecoLight hover:to-emerald-300 text-slate-950 font-black rounded-full px-6 py-2.5 text-sm flex items-center gap-2 shadow-xl transition active:scale-95"
              >
                <span>{loading ? 'Refreshing...' : 'Check Air Quality'}</span>
                <ChevronRight size={18} />
              </button>
            </div>

            {/* Geolocation feedback toast */}
            {geoStatus && (
              <div className="text-xs font-semibold text-slate-200 flex items-center gap-2 z-10 animate-in fade-in">
                <CheckCircle2 size={14} className={geoStatus.type === 'success' ? 'text-eco' : 'text-yellow-400'} />
                <span>{geoStatus.text}</span>
              </div>
            )}
          </div>

          {/* Right Column: Structured Live AQI Card & Eco-Bot Mascot (Col 8-12) */}
          <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col items-center lg:items-end justify-center gap-4">
            {/* Live AQI Floating Card */}
            <div className="w-full max-w-xs p-5 bg-slate-900/95 border border-white/20 rounded-2xl shadow-2xl backdrop-blur-md">
              <div className="flex items-center justify-between">
                <p className="text-xs uppercase font-extrabold text-slate-300 tracking-wider">Current AQI</p>
                <span className={`inline-block px-2.5 py-0.5 text-xs font-black text-white rounded-md ${badgeColor} shadow-md`}>
                  {status}
                </span>
              </div>

              <div className="text-5xl font-black text-white mt-2 leading-none tracking-tight">
                {loading ? '--' : (aqi != null ? aqi : '--')}
              </div>

              {/* Health recommendation separated with clear padding and background */}
              <div className="mt-3.5 p-2.5 rounded-xl bg-slate-950/80 border border-white/10 flex items-start gap-2 text-xs text-slate-200 font-medium leading-relaxed">
                <ShieldAlert size={16} className="text-red-400 flex-shrink-0 mt-0.5" />
                <span className="flex-1">{statusAdvice}</span>
              </div>

              {/* Data Transparency & Timestamp */}
              <div className="mt-2.5 pt-2 border-t border-white/10 flex flex-col gap-1 text-[11px] text-slate-400 font-medium">
                <div className="flex items-center justify-between">
                  <span className="truncate max-w-[180px]">📍 {location.name}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-black uppercase tracking-wider ${
                      cacheInfo?.stale
                        ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                        : cacheInfo?.cached
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    }`}
                  >
                    {cacheInfo?.stale
                      ? 'Cached • Stale'
                      : cacheInfo?.cached
                      ? 'Cached'
                      : 'Live Telemetry'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[10px] text-slate-400">
                  <span>📡 CPCB NAQI • Open-Meteo</span>
                  <span>{lastUpdated ? `Updated: ${lastUpdated}` : 'Connecting...'}</span>
                </div>
              </div>
            </div>

            {/* Eco-Bot Mascot Container - Clearly Positioned Below/Beside */}
            <div
              onClick={onOpenAI}
              className="flex items-center gap-3 cursor-pointer group bg-slate-950/85 hover:bg-slate-950 border border-eco/30 hover:border-eco/60 p-2.5 pr-4 rounded-2xl shadow-xl transition-all duration-200"
              title="Click to chat with Eco-Bot AI Assistant"
            >
              <img
                src="/assets/robot/mascot-hero.png"
                alt="Eco Bot"
                className="w-14 h-14 object-contain drop-shadow-md group-hover:scale-105 transition rounded-xl flex-shrink-0"
              />
              <div className="text-left">
                <div className="text-xs font-extrabold text-white flex items-center gap-1">
                  <span>Chat with Eco-Bot</span>
                  <span className="text-eco">🌱</span>
                </div>
                <p className="text-[11px] font-semibold text-slate-300 mt-0.5">
                  Let's make our city cleaner together!
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pollutant Breakdown Strip */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
        <div className="glass-card p-4">
          <p className="text-xs font-bold text-slate-300">PM2.5 (Fine Particulates)</p>
          <p className="text-xl font-black text-white mt-1">
            {pm25 ?? '--'} <span className="text-xs text-slate-300 font-normal">µg/m³</span>
          </p>
          <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2.5 overflow-hidden">
            <div className={`h-full ${(pm25 ?? 0) > 60 ? 'bg-red-500' : 'bg-emerald-400'}`} style={{ width: `${Math.min(((pm25 ?? 0) / 250) * 100, 100)}%` }}></div>
          </div>
        </div>

        <div className="glass-card p-4">
          <p className="text-xs font-bold text-slate-300">PM10 (Coarse Dust)</p>
          <p className="text-xl font-black text-white mt-1">
            {pm10 ?? '--'} <span className="text-xs text-slate-300 font-normal">µg/m³</span>
          </p>
          <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2.5 overflow-hidden">
            <div className={`h-full ${(pm10 ?? 0) > 100 ? 'bg-orange-500' : 'bg-emerald-400'}`} style={{ width: `${Math.min(((pm10 ?? 0) / 300) * 100, 100)}%` }}></div>
          </div>
        </div>

        <div className="glass-card p-4">
          <p className="text-xs font-bold text-slate-300">NO₂ (Nitrogen Dioxide)</p>
          <p className="text-xl font-black text-white mt-1">
            {no2 ?? '--'} <span className="text-xs text-slate-300 font-normal">µg/m³</span>
          </p>
          <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2.5 overflow-hidden">
            <div className="h-full bg-sky" style={{ width: `${Math.min(((no2 ?? 0) / 100) * 100, 100)}%` }}></div>
          </div>
        </div>

        <div className="glass-card p-4">
          <p className="text-xs font-bold text-slate-300">Carbon Monoxide (CO)</p>
          <p className="text-xl font-black text-white mt-1">
            {co ?? '--'} <span className="text-xs text-slate-300 font-normal">µg/m³</span>
          </p>
          <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2.5 overflow-hidden">
            <div className="h-full bg-emerald-400" style={{ width: `${Math.min(((co ?? 0) / 2000) * 100, 100)}%` }}></div>
          </div>
        </div>

        <div className="glass-card p-4">
          <p className="text-xs font-bold text-slate-300">Ozone (O₃)</p>
          <p className="text-xl font-black text-white mt-1">
            {ozone ?? '--'} <span className="text-xs text-slate-300 font-normal">µg/m³</span>
          </p>
          <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2.5 overflow-hidden">
            <div className="h-full bg-yellow-400" style={{ width: `${Math.min(((ozone ?? 0) / 100) * 100, 100)}%` }}></div>
          </div>
        </div>

        <div className="glass-card p-4 flex flex-col justify-between">
          <div>
            <p className="text-xs font-bold text-slate-300">Primary Health Risk</p>
            <p className="text-sm font-black text-eco mt-1">Fine Particulate Inhalation</p>
          </div>
          <p className="text-[11px] font-semibold text-slate-300">CPCB Category: {status}</p>
        </div>
      </section>

      {/* Main 3 Dashboard Cards Grid */}
      <section className="grid gap-6 md:grid-cols-3">
        {/* Card A: Personalized Daily Plan */}
        <div className="glass-card p-6 flex flex-col justify-between">
          <div>
            <h3 className="flex items-center gap-2 text-eco font-black text-base mb-4">
              <span className="p-1 rounded-lg bg-eco/20 text-eco">⚡</span>
              <span>Your Personalized Daily Plan</span>
            </h3>

            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 transition cursor-pointer border border-white/5">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-sky/20 flex items-center justify-center text-sky flex-shrink-0">
                    <Bus size={20} />
                  </div>
                  <span className="text-xs font-bold text-white">
                    Use {location.city ? `${location.city} Metro / Transit` : 'Public Transit'} or carpool today
                  </span>
                </div>
                <ChevronRight size={18} className="text-slate-400" />
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 transition cursor-pointer border border-white/5">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-yellow-500/20 flex items-center justify-center text-yellow-400 flex-shrink-0">
                    <AirVent size={20} />
                  </div>
                  <span className="text-xs font-bold text-white">
                    Keep windows closed during morning smog
                  </span>
                </div>
                <ChevronRight size={18} className="text-slate-400" />
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 transition cursor-pointer border border-white/5">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-red-500/20 flex items-center justify-center text-red-400 flex-shrink-0">
                    <Wind size={20} />
                  </div>
                  <span className="text-xs font-bold text-white">
                    Wear an N95 certified respirator outdoors
                  </span>
                </div>
                <ChevronRight size={18} className="text-slate-400" />
              </div>
            </div>
          </div>

          <div className="mt-5 p-4 bg-eco/15 border border-eco/30 rounded-xl flex items-center gap-3 shadow-inner">
            <Leaf size={24} className="text-eco flex-shrink-0" />
            <p className="text-xs font-medium text-slate-100">
              These actions can reduce your exposure by up to <strong className="text-eco font-extrabold">60%</strong> in {location.city || 'your area'}!
            </p>
          </div>
        </div>

        {/* Card B: Indoor Air Quality Hacks */}
        <div className="glass-card p-6 flex flex-col justify-between">
          <div>
            <h3 className="flex items-center gap-2 text-sky font-black text-base mb-4">
              <span className="p-1 rounded-lg bg-sky/20 text-sky">🏠</span>
              <span>Indoor Air Quality Hacks</span>
            </h3>

            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl overflow-hidden bg-slate-900/90 p-2 text-center border border-white/15 shadow-md">
                <img
                  src="/assets/plants/air-purifier.png"
                  alt="Purifier"
                  className="w-full h-20 object-contain rounded-lg"
                />
                <p className="text-xs font-extrabold text-white mt-2 leading-tight">
                  HEPA air purifier
                </p>
                <p className="text-[11px] font-semibold text-slate-300">Auto PM2.5 mode</p>
              </div>

              <div className="rounded-xl overflow-hidden bg-slate-900/90 p-2 text-center border border-white/15 shadow-md">
                <img
                  src="/assets/plants/indoor-plant.png"
                  alt="Snake Plant"
                  className="w-full h-20 object-contain rounded-lg"
                />
                <p className="text-xs font-extrabold text-white mt-2 leading-tight">
                  Indoor Plants
                </p>
                <p className="text-[11px] font-semibold text-slate-300">Night oxygen</p>
              </div>

              <div className="rounded-xl overflow-hidden bg-slate-900/90 p-2 text-center border border-white/15 shadow-md">
                <img
                  src="/assets/plants/flower-pot.png"
                  alt="Flowering Plant"
                  className="w-full h-20 object-contain rounded-lg"
                />
                <p className="text-xs font-extrabold text-white mt-2 leading-tight">
                  Floral Filter
                </p>
                <p className="text-[11px] font-semibold text-slate-300">Trap dust particles</p>
              </div>
            </div>
          </div>

          <button
            onClick={onOpenAI}
            className="mt-5 w-full flex items-center justify-center gap-2 text-eco text-xs font-bold border border-eco/40 rounded-xl py-3 hover:bg-eco/20 transition shadow-sm"
          >
            <span>Ask Eco-Bot for More Indoor Hacks</span>
            <ChevronRight size={16} />
          </button>
        </div>

        {/* Card C: Impact of Your Choices */}
        <div className="glass-card p-6 flex flex-col justify-between">
          <div>
            <h3 className="flex items-center gap-2 text-emerald-400 font-black text-base mb-4">
              <span className="p-1 rounded-lg bg-emerald-500/20 text-emerald-400">🌱</span>
              <span>Impact of Your Choices</span>
            </h3>

            <div className="flex items-center gap-5 my-2">
              <div className="relative w-20 h-20 flex-shrink-0 flex items-center justify-center">
                <svg viewBox="0 0 36 36" className="w-full h-full transform -rotate-90">
                  <path
                    className="text-slate-800"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3.5"
                  />
                  <path
                    className="text-eco"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3.5"
                    strokeDasharray="100"
                    strokeDashoffset="60"
                    strokeLinecap="round"
                  />
                </svg>
                <Leaf size={24} className="absolute text-eco" />
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-300">Up to</p>
                <p className="text-3xl font-black text-white">
                  40% <span className="text-sm font-bold text-eco">Less</span>
                </p>
                <p className="text-xs font-semibold text-slate-200">Pollution with Smart Choices</p>
              </div>
            </div>

            {/* Comparison Bars */}
            <div className="space-y-3 mt-4">
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-300 mb-1">
                  <span>Normal Urban Routine</span>
                  <span>100%</span>
                </div>
                <div className="w-full bg-slate-800 h-3 rounded-full overflow-hidden">
                  <div className="bg-slate-500 h-full w-full rounded-full"></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold text-eco mb-1">
                  <span>With Eco Choices</span>
                  <span>60%</span>
                </div>
                <div className="w-full bg-slate-800 h-3 rounded-full overflow-hidden">
                  <div className="bg-gradient-to-r from-eco to-emerald-400 h-full w-[60%] rounded-full shadow-lg"></div>
                </div>
              </div>
            </div>
          </div>

          <p className="text-xs font-medium text-slate-300 mt-4 text-center">
            Calculated based on Metro transit & HEPA indoor shielding.
          </p>
        </div>
      </section>

      {/* Bottom Horizontal Action Bar */}
      <section className="flex flex-col md:flex-row gap-4 pt-1">
        {/* Left Sustainable Alternatives Pill Card */}
        <div className="flex-1 glass-card p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-eco/20 text-eco flex items-center justify-center flex-shrink-0">
              <Leaf size={22} />
            </div>
            <div>
              <p className="font-extrabold text-white text-sm">Sustainable Alternatives</p>
              <p className="text-xs font-medium text-slate-200">Greener choices for a cleaner National Capital Region.</p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setActiveAlternative('cycle')}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-xs font-bold text-white transition border border-white/10"
            >
              <Bike size={15} className="text-eco" />
              <span>Cycle / Walk</span>
            </button>
            <button
              onClick={() => setActiveAlternative('metro')}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-xs font-bold text-white transition border border-white/10"
            >
              <Bus size={15} className="text-sky" />
              <span>Electric Metro</span>
            </button>
            <button
              onClick={() => setActiveAlternative('bulbs')}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-xs font-bold text-white transition border border-white/10"
            >
              <Lightbulb size={15} className="text-yellow-400" />
              <span>LED Efficiency</span>
            </button>
            <button
              onClick={() => setActiveAlternative('trees')}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-xs font-bold text-white transition border border-white/10"
            >
              <TreePine size={15} className="text-emerald-400" />
              <span>Plant Trees</span>
            </button>
          </div>
        </div>

        {/* Right CTA Banner */}
        <div className="glass-card bg-gradient-to-r from-sky/30 via-eco/20 to-emerald-400/30 p-5 rounded-2xl border border-sky/30 flex items-center justify-center text-center md:w-80 shadow-xl">
          <div>
            <p className="text-white font-extrabold text-base flex items-center justify-center gap-1.5">
              <span>Together for Cleaner</span>
              <span className="text-eco font-black">{location.name.split(',')[0]}</span>
              <span>❤️</span>
            </p>
            <p className="text-xs font-medium text-slate-200 mt-1">Every green action counts today.</p>
          </div>
        </div>
      </section>

      {/* Alternative Info Notification if clicked */}
      {activeAlternative && (
        <div className="p-4 bg-slate-900 border border-eco/40 rounded-xl text-xs font-semibold text-white flex items-center justify-between shadow-2xl animate-in fade-in">
          <span>
            {activeAlternative === 'cycle' && '🚲 Cycling for trips under 3 km eliminates ~450g CO2 per trip!'}
            {activeAlternative === 'metro' && '🚇 Taking public metro transit produces 75% less emissions per passenger than driving a car.'}
            {activeAlternative === 'bulbs' && '💡 Switching to smart LEDs saves up to 80% on electrical generation smog.'}
            {activeAlternative === 'trees' && '🌳 A mature tree absorbs up to 22 kg of carbon dioxide and filters particulate dust annually.'}
          </span>
          <button onClick={() => setActiveAlternative(null)} className="text-slate-400 hover:text-white ml-4 font-bold">✕</button>
        </div>
      )}
    </div>
  );
}
