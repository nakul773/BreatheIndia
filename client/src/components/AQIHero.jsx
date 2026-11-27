import React from 'react';
import { Search, ChevronRight, Snowflake, User, Leaf, AirVent, BadgeCheck, Shield, Bike, Bus, Lightbulb, TreePine } from 'lucide-react';

/**
 * A full‑width glass‑morphism hero that showcases the current AQI.
 * Props are passed directly from Dashboard so we keep the existing fetch logic there.
 */
export default function AQIHero({ aqi, status, loading, location, setLocation, fetchAqi }) {
  // Choose colour based on AQI status
  const bgClass =
    status === 'Very Poor' || status === 'Poor' ? 'bg-aqiPoor' :
    status === 'Moderate' ? 'bg-aqiModerate' :
    status === 'Good' ? 'bg-aqiGood' : 'bg-slate-800';

  return (
    <section className={`relative min-h-[400px] ${bgClass} bg-cover bg-center flex flex-col justify-center p-8 text-white`}
      style={{ backgroundImage: 'url(/assets/city-backdrop.svg)' }}
    >
      <button className="absolute top-4 right-4 rounded-full bg-slate-800 p-2">
        <User size={20} />
      </button>
      <span className="mb-4 inline-flex items-center gap-1 bg-sky/20 text-sky rounded-md px-2 py-1">
        <Snowflake size={16} /> Winter Smog Special
      </span>
      <h1 className="text-5xl font-bold">
        AQI {loading ? '—' : aqi} <span className="text-eco">{status}</span>
      </h1>
      <p className="italic text-slate-300 mt-1">Breathe Better. Live Healthier.</p>
      <div className="mt-6 flex items-center gap-3">
        <div className="relative flex items-center">
          <Search size={18} className="absolute left-3 text-slate-400" />
          <input
            type="text"
            value={location}
            onChange={e => setLocation(e.target.value)}
            className="ml-8 pl-2 pr-4 py-2 rounded-full bg-slate-800 text-white placeholder-slate-500 w-72"
          />
        </div>
        <button
          onClick={fetchAqi}
          className="bg-eco hover:bg-ecoLight text-navy font-semibold rounded-full px-6 py-2 flex items-center gap-1"
        >
          Check Air Quality <ChevronRight size={18} />
        </button>
      </div>
    </section>
  );
}
