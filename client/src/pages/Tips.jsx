import React, { useState } from 'react';
import { Sun, Shield, Home, Bike, Users, HeartPulse, Sparkles, Send, RefreshCw, CheckCircle } from 'lucide-react';
import { useLocation } from '../context/LocationContext';
import API_BASE from '../config/api';

const DEFAULT_NATIONAL_TIPS = [
  {
    id: 1,
    category: 'outdoor',
    title: 'Avoid Morning Smog & Dust Hours',
    level: 'High Priority',
    desc: 'During early mornings and stagnant weather, vehicular particulates and dust remain trapped near ground level. Reschedule outdoor jogging or brisk exercise to late afternoons (2 PM - 5 PM) when atmospheric mixing is highest.',
    impact: 'Reduces PM2.5 inhalation by up to 55%',
    icon: Bike,
  },
  {
    id: 2,
    category: 'indoor',
    title: 'Run True HEPA Filtration in Sleeping Areas',
    level: 'Essential',
    desc: 'Run air purifiers on high auto-speed where you sleep. Ensure doors and window frames are sealed with adhesive foam weather-stripping to prevent fine soot infiltration.',
    impact: 'Cuts indoor particulate exposure by up to 88%',
    icon: Home,
  },
  {
    id: 3,
    category: 'vulnerable',
    title: 'Special Precautions for Children & Seniors',
    level: 'Critical',
    desc: 'Children breathe faster and absorb more particulate matter per kg of body weight. Restrict outdoor playground games during "Poor" and "Very Poor" AQI hours and keep emergency inhalers accessible.',
    impact: 'Prevents acute pediatric bronchial triggers',
    icon: Users,
  },
  {
    id: 4,
    category: 'commute',
    title: 'Switch Vehicle Ventilation to Internal Recirculation',
    level: 'High Priority',
    desc: 'When traversing arterial ring roads, flyovers, or urban traffic bottlenecks, keep car AC strictly on internal recirculation to block direct exhaust soot and nitrogen dioxide from entering your cabin.',
    impact: 'Lowers in-cabin toxic gas concentrations by 70%',
    icon: Shield,
  },
  {
    id: 5,
    category: 'health',
    title: 'Antioxidant & Anti-Inflammatory Nutrition',
    level: 'Recommended',
    desc: 'Consume jaggery (gur), Vitamin C rich citrus, and tulsi-ginger decoctions to reinforce pulmonary mucosa and neutralize oxidative stress caused by fine dust.',
    impact: 'Protects alveolar cellular lining',
    icon: HeartPulse,
  },
  {
    id: 6,
    category: 'indoor',
    title: 'Air-Purifying Botanical Traps',
    level: 'Supplemental',
    desc: 'Place Snake Plants in bedrooms (they release oxygen at night) and Areca Palms in living spaces to absorb airborne formaldehyde, benzene, and maintain optimal humidity.',
    impact: 'Improves night oxygenation and humidity',
    icon: Home,
  },
];

export default function Tips({ onOpenAI: _onOpenAI }) {
  const { location, aqiData, currentNaqi, cacheInfo, lastUpdated } = useLocation();
  const [activeCategory, setActiveCategory] = useState('all');
  const [userRoutine, setUserRoutine] = useState('');
  const [customAiAdvice, setCustomAiAdvice] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);

  const lastIdx = aqiData?.hourly?.time?.length ? aqiData.hourly.time.length - 1 : -1;
  const aqi = currentNaqi?.aqi != null
    ? currentNaqi.aqi
    : (lastIdx >= 0 && aqiData?.hourly?.us_aqi?.[lastIdx] != null ? Math.round(aqiData.hourly.us_aqi[lastIdx]) : 142);

  const categories = [
    { id: 'all', label: 'All Tips' },
    { id: 'outdoor', label: '🏃 Outdoor Cardio' },
    { id: 'indoor', label: '🏠 Indoor Hacks' },
    { id: 'commute', label: '🚇 Commuting' },
    { id: 'vulnerable', label: '👶 Kids & Seniors' },
    { id: 'health', label: '🥗 Health & Nutrition' },
  ];

  const filteredTips = activeCategory === 'all'
    ? DEFAULT_NATIONAL_TIPS
    : DEFAULT_NATIONAL_TIPS.filter((t) => t.category === activeCategory);

  const handleGetAiAdvice = async (e) => {
    e.preventDefault();
    if (!userRoutine.trim() || aiLoading) return;

    setAiLoading(true);
    setCustomAiAdvice(null);
    try {
      const pm25 = lastIdx >= 0 ? aqiData?.hourly?.pm2_5?.[lastIdx] : null;
      const pm10 = lastIdx >= 0 ? aqiData?.hourly?.pm10?.[lastIdx] : null;
      const no2 = lastIdx >= 0 ? aqiData?.hourly?.nitrogen_dioxide?.[lastIdx] : null;
      const so2 = lastIdx >= 0 ? aqiData?.hourly?.sulphur_dioxide?.[lastIdx] : null;
      const o3 = lastIdx >= 0 ? aqiData?.hourly?.ozone?.[lastIdx] : null;
      const co = lastIdx >= 0 ? aqiData?.hourly?.carbon_monoxide?.[lastIdx] : null;

      const resp = await fetch(`${API_BASE}/api/ai/tips`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          location: location.name,
          station: location.name,
          aqi,
          category: currentNaqi?.category || (aqi > 200 ? 'Poor' : 'Moderate'),
          pm25,
          pollutants: {
            pm2_5: pm25,
            pm10,
            nitrogen_dioxide: no2,
            sulphur_dioxide: so2,
            ozone: o3,
            carbon_monoxide: co,
          },
          lifestyle: userRoutine,
          timestamp: cacheInfo?.fetchedAt || new Date().toISOString(),
          freshness: cacheInfo?.stale ? 'stale' : cacheInfo?.cached ? 'cached' : 'live',
          dataSource: 'CPCB NAQI Standard (via Open-Meteo)',
        }),
      });
      const data = await resp.json();
      setCustomAiAdvice({
        recommendation: data.recommendation,
        source: data.source,
        station: data.station || location.name,
        dataSource: data.dataSource || 'CPCB NAQI • Open-Meteo',
        timestamp: data.timestamp ? new Date(data.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : (lastUpdated || 'Just now'),
        freshness: data.freshness || (cacheInfo?.stale ? 'stale' : cacheInfo?.cached ? 'cached' : 'live'),
        aqi: data.aqi ?? aqi,
        category: data.category ?? (currentNaqi?.category || 'Moderate'),
      });
    } catch (_err) {
      setCustomAiAdvice({
        recommendation: 'Could not connect to AI service. Please verify the backend server is running.',
        source: 'local-error',
        station: location.name,
        dataSource: 'CPCB NAQI • Open-Meteo',
        timestamp: lastUpdated || 'Offline',
        freshness: 'unavailable',
        aqi,
        category: currentNaqi?.category || 'Unavailable',
      });
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Title & Live Status Banner */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-6 rounded-2xl bg-slate-900 border border-white/15 glass-card shadow-2xl">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Sun className="text-yellow-400" size={26} />
            <h2 className="text-2xl font-black text-white">Personalized Clean Air Tips</h2>
          </div>
          <p className="text-xs font-semibold text-slate-200">
            Tailored medical, home, and transit safeguards for <strong className="text-white font-bold">{location.name}</strong> based on live AQI of <span className="text-eco font-black">{aqi}</span>.
          </p>
        </div>

        <div className="px-5 py-3 rounded-xl bg-slate-950 border border-white/20 flex items-center gap-3 shadow-inner">
          <img src="/assets/health/warning-alert.png" alt="Alert" className="w-8 h-8 object-contain flex-shrink-0" />
          <div className="text-xs">
            <p className="font-extrabold text-white">{location.city || location.name} Daily Advisory</p>
            <p className="font-semibold text-slate-300">
              {currentNaqi?.advice || (aqi > 200 ? 'Smog Alert: Certified N95 respirator recommended outdoors' : 'Moderate conditions: Sensitive groups stay cautious')}
            </p>
          </div>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex gap-2.5 overflow-x-auto pb-1 no-scrollbar">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all shadow-sm ${
              activeCategory === cat.id
                ? 'bg-gradient-to-r from-eco to-emerald-400 text-slate-950 shadow-md font-extrabold scale-102'
                : 'bg-slate-900 hover:bg-slate-800 text-slate-200 border border-white/10 hover:text-white'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Tip Cards Grid */}
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {filteredTips.map((tip) => {
          const Icon = tip.icon;
          return (
            <div
              key={tip.id}
              className="glass-card p-6 flex flex-col justify-between hover:border-eco/50 transition-all duration-200 shadow-xl"
            >
              <div>
                <div className="flex items-center justify-between mb-3.5">
                  <div className="w-11 h-11 rounded-xl bg-eco/20 border border-eco/30 flex items-center justify-center text-eco shadow-md">
                    <Icon size={22} />
                  </div>
                  <span
                    className={`text-xs font-black px-3 py-1 rounded-full ${
                      tip.level === 'Critical'
                        ? 'bg-red-500/25 text-red-300 border border-red-500/40'
                        : tip.level === 'High Priority'
                        ? 'bg-orange-500/25 text-orange-300 border border-orange-500/40'
                        : 'bg-eco/25 text-emerald-300 border border-eco/40'
                    }`}
                  >
                    {tip.level}
                  </span>
                </div>

                <h3 className="font-extrabold text-white text-base mb-2 leading-snug">{tip.title}</h3>
                <p className="text-xs font-medium text-slate-200 leading-relaxed">{tip.desc}</p>
              </div>

              <div className="mt-5 pt-3.5 border-t border-white/10 flex items-center gap-2 text-xs text-emerald-400 font-bold">
                <CheckCircle size={15} className="flex-shrink-0" />
                <span>{tip.impact}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Ask AI for Custom Routine Advice */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-eco/40 glass-card shadow-2xl space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-eco/20 text-eco flex items-center justify-center border border-eco/40 shadow-md">
            <Sparkles size={20} />
          </div>
          <div>
            <h3 className="font-extrabold text-white text-base">Ask Eco-Bot for Custom Protection Advice</h3>
            <p className="text-xs font-semibold text-slate-300">
              Tell us your Delhi commute, health condition, or schedule for tailored advice:
            </p>
          </div>
        </div>

        <form onSubmit={handleGetAiAdvice} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={userRoutine}
            onChange={(e) => setUserRoutine(e.target.value)}
            placeholder="e.g. I commute on a scooter from Rohini to CP at 8:30 AM and have asthma. What precautions should I take?"
            className="flex-1 bg-slate-950 border border-white/20 rounded-xl px-4 py-3 text-xs font-medium text-white placeholder-slate-400 focus:outline-none focus:border-eco"
          />
          <button
            type="submit"
            disabled={!userRoutine.trim() || aiLoading}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-eco to-emerald-400 text-slate-950 font-black text-xs hover:from-ecoLight hover:to-emerald-300 transition flex items-center justify-center gap-2 disabled:opacity-40 shadow-lg"
          >
            {aiLoading ? <RefreshCw size={15} className="animate-spin" /> : <Send size={15} />}
            <span>{aiLoading ? 'Consulting Gemini...' : 'Generate Plan'}</span>
          </button>
        </form>

        {customAiAdvice && (
          <div className="p-5 rounded-xl bg-slate-950 border border-eco/30 text-xs font-medium text-slate-100 leading-relaxed shadow-inner animate-in fade-in space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
              <div className="flex items-center gap-2 font-black text-eco text-sm">
                <Sparkles size={16} />
                <span>Deterministic AI Guidance • {customAiAdvice.station}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-slate-800 text-slate-300 border border-white/10">
                  AQI {customAiAdvice.aqi} ({customAiAdvice.category})
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded text-[11px] font-black uppercase tracking-wider ${
                    customAiAdvice.freshness === 'live'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : customAiAdvice.freshness === 'cached'
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                      : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                  }`}
                >
                  {customAiAdvice.freshness === 'live'
                    ? '● Live Telemetry'
                    : customAiAdvice.freshness === 'cached'
                    ? '● Cached Data'
                    : '● Stale Data'}
                </span>
              </div>
            </div>

            <div className="whitespace-pre-line text-slate-200 leading-relaxed font-normal">
              {typeof customAiAdvice === 'string' ? customAiAdvice : customAiAdvice.recommendation}
            </div>

            {/* Data Transparency Footer */}
            <div className="pt-2.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400 font-medium">
              <div className="flex items-center gap-3">
                <span>📍 Station: <strong className="text-white font-semibold">{customAiAdvice.station}</strong></span>
                <span>•</span>
                <span>📡 Source: <strong className="text-slate-300">{customAiAdvice.dataSource}</strong></span>
              </div>
              <div className="flex items-center gap-3">
                <span>🕒 Updated: <strong className="text-slate-300">{customAiAdvice.timestamp}</strong></span>
                <span>•</span>
                <span className="text-slate-400">Engine: <span className="text-ecoLight">{customAiAdvice.source || 'gemini-3.5-flash'}</span></span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
