import React, { useState } from 'react';
import { Settings as SettingsIcon, Save, MapPin, Sliders, Bell, Check, Trash2 } from 'lucide-react';
import { useLocation } from '../context/LocationContext';
import DarkDropdown from '../components/DarkDropdown';

export default function Settings() {
  const {
    location,
    selectLocation,
    states,
    selectedState,
    setSelectedState,
    cities,
    allCities,
    aqiStandard,
    setAqiStandard,
    tempUnit,
    setTempUnit,
    refetch,
  } = useLocation();

  const [selectedStateChoice, setSelectedStateChoice] = useState(location.state || selectedState || 'Delhi');
  const [selectedCityChoice, setSelectedCityChoice] = useState(location.city || location.name);
  const [standard, setStandard] = useState(aqiStandard || 'CPCB');
  const [unit, setUnit] = useState(tempUnit);
  const [threshold, setThreshold] = useState(() => localStorage.getItem('vayu_threshold') || '200');
  const [savedSuccess, setSavedSuccess] = useState(false);

  const availableCities = selectedStateChoice && selectedStateChoice !== 'All India'
    ? allCities.filter((c) => c.state === selectedStateChoice)
    : allCities;

  const handleStateChange = (newState) => {
    setSelectedStateChoice(newState);
    const stateCities = allCities.filter((c) => c.state === newState);
    if (stateCities.length > 0) {
      setSelectedCityChoice(stateCities[0].city);
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    const locationChanged =
      (location.city || location.name || '').toLowerCase() !== (selectedCityChoice || '').toLowerCase();
    setSelectedState(selectedStateChoice);
    selectLocation(selectedCityChoice);
    setAqiStandard(standard);
    setTempUnit(unit);
    localStorage.setItem('vayu_threshold', threshold);
    // Only manually refetch if location did not change (LocationContext handles location-change fetches)
    if (!locationChanged) {
      refetch();
    }

    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleReset = () => {
    if (window.confirm('Reset all saved preferences to default New Delhi settings?')) {
      localStorage.clear();
      window.location.reload();
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Title */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-white/15 glass-card shadow-2xl">
        <div className="flex items-center gap-2 mb-1">
          <SettingsIcon className="text-sky" size={26} />
          <h2 className="text-2xl font-black text-white">Application Preferences & Settings</h2>
        </div>
        <p className="text-xs font-semibold text-slate-200">
          Configure default Indian state, city/station, air quality calculation standards (CPCB NAQI vs US EPA), units, and alert thresholds.
        </p>
      </div>

      {/* Main Settings Form */}
      <form onSubmit={handleSave} className="glass-card p-6 md:p-8 space-y-6 shadow-2xl">
        {/* Default State & City Grid */}
        <div className="space-y-4">
          <label className="text-sm font-extrabold text-white flex items-center gap-2">
            <MapPin size={17} className="text-eco" /> Primary Monitored Location (India-Wide)
          </label>
          <p className="text-xs font-semibold text-slate-300">
            Select your preferred State and City to be monitored across the dashboard, maps, tips, and AI guide.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-200 block mb-1">State / UT</label>
              <DarkDropdown
                options={[
                  { value: 'All India', label: '🇮🇳 All India' },
                  ...states.map((s) => ({ value: s, label: s })),
                ]}
                value={selectedStateChoice}
                onChange={handleStateChange}
                className="w-full"
                buttonClassName="w-full justify-between py-3 px-4 bg-slate-950 border-white/20 text-xs"
                menuClassName="w-full max-w-full max-h-60"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-200 block mb-1">City / Station</label>
              <DarkDropdown
                options={availableCities.map((c) => ({ value: c.city, label: `${c.city} (${c.state})` }))}
                value={selectedCityChoice}
                onChange={(val) => setSelectedCityChoice(val)}
                icon={MapPin}
                className="w-full"
                buttonClassName="w-full justify-between py-3 px-4 bg-slate-950 border-white/20 text-xs"
                menuClassName="w-full max-w-full max-h-60"
              />
            </div>
          </div>
        </div>

        {/* AQI Standard */}
        <div className="space-y-2.5 pt-3 border-t border-white/10">
          <label className="text-sm font-extrabold text-white flex items-center gap-2">
            <Sliders size={17} className="text-sky" /> AQI Calculation Standard
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <label
              className={`p-4 rounded-xl border text-xs font-semibold cursor-pointer transition flex items-start gap-3 ${
                standard === 'CPCB' || standard === 'CPCB_NAQI'
                  ? 'bg-eco/20 border-eco text-white shadow-md'
                  : 'bg-slate-950/80 border-white/15 text-slate-200 hover:text-white'
              }`}
            >
              <input
                type="radio"
                name="standard"
                value="CPCB"
                checked={standard === 'CPCB' || standard === 'CPCB_NAQI'}
                onChange={() => setStandard('CPCB')}
                className="mt-0.5 accent-emerald-400"
              />
              <div>
                <p className="font-extrabold text-white text-sm">CPCB India (National Air Quality Index)</p>
                <p className="text-xs text-slate-300 mt-1">
                  6-tier category calibrated for Indian atmospheric baselines (0-50 Good, 51-100 Satisfactory, up to 401+ Severe).
                </p>
              </div>
            </label>

            <label
              className={`p-4 rounded-xl border text-xs font-semibold cursor-pointer transition flex items-start gap-3 ${
                standard === 'US_EPA'
                  ? 'bg-eco/20 border-eco text-white shadow-md'
                  : 'bg-slate-950/80 border-white/15 text-slate-200 hover:text-white'
              }`}
            >
              <input
                type="radio"
                name="standard"
                value="US_EPA"
                checked={standard === 'US_EPA'}
                onChange={() => setStandard('US_EPA')}
                className="mt-0.5 accent-emerald-400"
              />
              <div>
                <p className="font-extrabold text-white text-sm">US EPA Standard (0-500 scale)</p>
                <p className="text-xs text-slate-300 mt-1">
                  Global benchmark standard used internationally for health risk comparison.
                </p>
              </div>
            </label>
          </div>
        </div>

        {/* High Pollution Alert Threshold */}
        <div className="space-y-2 pt-3 border-t border-white/10">
          <label className="text-sm font-extrabold text-white flex items-center gap-2">
            <Bell size={17} className="text-yellow-400" /> High Pollution Alert Threshold
          </label>
          <p className="text-xs font-semibold text-slate-300">Trigger warnings and N95 advisories when AQI exceeds:</p>
          <DarkDropdown
            options={[
              { value: '100', label: 'AQI > 100 (Moderate / Sensitive Groups)' },
              { value: '200', label: 'AQI > 200 (Poor / General Public Alert)' },
              { value: '300', label: 'AQI > 300 (Very Poor / High Smog Advisory)' },
            ]}
            value={threshold}
            onChange={(val) => setThreshold(val)}
            className="w-full"
            buttonClassName="w-full justify-between py-3 px-4 bg-slate-950 border-white/20 text-xs"
            menuClassName="w-full max-w-full"
          />
        </div>

        {/* Temperature & Metrics Units */}
        <div className="space-y-2 pt-3 border-t border-white/10">
          <label className="text-sm font-extrabold text-white block">Temperature Unit</label>
          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => setUnit('C')}
              className={`px-6 py-2.5 rounded-xl text-xs font-black transition shadow-sm ${
                unit === 'C' ? 'bg-gradient-to-r from-eco to-emerald-400 text-slate-950' : 'bg-slate-950 text-slate-200 border border-white/20 hover:text-white'
              }`}
            >
              Celsius (°C)
            </button>
            <button
              type="button"
              onClick={() => setUnit('F')}
              className={`px-6 py-2.5 rounded-xl text-xs font-black transition shadow-sm ${
                unit === 'F' ? 'bg-gradient-to-r from-eco to-emerald-400 text-slate-950' : 'bg-slate-950 text-slate-200 border border-white/20 hover:text-white'
              }`}
            >
              Fahrenheit (°F)
            </button>
          </div>
        </div>

        {/* Buttons */}
        <div className="pt-5 border-t border-white/15 flex items-center justify-between">
          <button
            type="button"
            onClick={handleReset}
            className="text-xs font-bold text-red-400 hover:text-red-300 flex items-center gap-1.5 transition"
          >
            <Trash2 size={16} />
            <span>Reset to Defaults</span>
          </button>

          <button
            type="submit"
            className="px-7 py-3 rounded-xl bg-gradient-to-r from-eco to-emerald-400 hover:from-ecoLight hover:to-emerald-300 text-slate-950 font-black text-xs flex items-center gap-2 shadow-xl transition active:scale-95"
          >
            <Save size={16} />
            <span>Save Preferences</span>
          </button>
        </div>

        {savedSuccess && (
          <div className="p-4 bg-eco/25 border border-eco/50 rounded-xl text-xs font-extrabold text-emerald-300 flex items-center gap-2 animate-in fade-in shadow-lg">
            <Check size={18} />
            <span>Preferences saved successfully and applied across all views!</span>
          </div>
        )}
      </form>
    </div>
  );
}
