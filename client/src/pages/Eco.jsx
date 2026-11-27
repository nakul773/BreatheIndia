import React, { useState } from 'react';
import { Leaf, Bike, Bus, Zap, TreePine, Calculator, Check, Sparkles } from 'lucide-react';
import { useLocation } from '../context/LocationContext';

const ECO_PLANTS = [
  {
    name: 'Snake Plant (Sansevieria)',
    nickname: "Mother-in-Law's Tongue",
    benefit: 'Releases oxygen at night; filters formaldehyde & benzene',
    water: 'Every 2-3 weeks',
    light: 'Low to indirect sunlight',
    filtrationRate: 'High PM2.5 & VOCs',
  },
  {
    name: 'Areca Palm',
    nickname: 'Butterfly Palm',
    benefit: 'Top humidifying plant; removes xylene & toluene',
    water: 'Keep soil moist',
    light: 'Bright indirect sunlight',
    filtrationRate: 'Excellent for living rooms',
  },
  {
    name: 'Spider Plant',
    nickname: 'Ribbon Plant',
    benefit: 'Fast growing, non-toxic to pets; removes carbon monoxide',
    water: 'Once a week',
    light: 'Moderate indirect light',
    filtrationRate: 'Strong CO & particulate trap',
  },
  {
    name: 'Money Plant (Golden Pothos)',
    nickname: "Devil's Ivy",
    benefit: 'Thrives in water or soil; purifies stale indoor ozone',
    water: 'Weekly or water vase',
    light: 'Low to bright light',
    filtrationRate: 'Ideal for desks & bedrooms',
  },
];

export default function Eco() {
  const { location } = useLocation();
  const [distance, setDistance] = useState(14);
  const [pledges, setPledges] = useState(2145);
  const [pledgedToday, setPledgedToday] = useState(false);

  // Carbon computations
  // Average car in urban traffic: ~180g CO2/km
  // Public Metro: ~32g CO2/km
  // Cycle/Walk: 0g CO2/km
  const carEmissions = ((distance * 180) / 1000).toFixed(2);
  const metroEmissions = ((distance * 32) / 1000).toFixed(2);
  const metroSaved = (carEmissions - metroEmissions).toFixed(2);
  const cycleSaved = carEmissions;

  const handlePledge = () => {
    if (!pledgedToday) {
      setPledges((prev) => prev + 1);
      setPledgedToday(true);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Title Header */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-white/15 glass-card shadow-2xl">
        <div className="flex items-center gap-2 mb-1">
          <Leaf className="text-eco" size={26} />
          <h2 className="text-2xl font-black text-white">Eco Choices & Sustainable Alternatives</h2>
        </div>
        <p className="text-xs font-semibold text-slate-200">
          Small, everyday decisions compound into massive reductions in urban particulate smog and greenhouse emissions across India.
        </p>
      </div>

      {/* Travel Carbon & Exposure Calculator */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-6 space-y-5">
          <div className="flex items-center gap-2 text-eco font-black text-base">
            <Calculator size={22} />
            <span>{location.city || 'Urban'} Commute Carbon & Smog Calculator</span>
          </div>

          <div>
            <div className="flex justify-between text-xs font-extrabold text-white mb-2">
              <span>Daily Commute Distance ({location.city || 'City'}):</span>
              <span className="text-eco text-sm">{distance} km</span>
            </div>
            <input
              type="range"
              min="1"
              max="50"
              value={distance}
              onChange={(e) => setDistance(Number(e.target.value))}
              className="w-full accent-emerald-400 cursor-pointer h-2 bg-slate-800 rounded-lg"
            />
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-4 rounded-xl bg-red-500/15 border border-red-500/30">
              <p className="text-xs text-red-200 font-extrabold">Private Car</p>
              <p className="text-xl font-black text-red-400 mt-1">{carEmissions} kg</p>
              <p className="text-[11px] font-semibold text-slate-300">CO₂ produced</p>
            </div>

            <div className="p-4 rounded-xl bg-sky/15 border border-sky/30">
              <p className="text-xs text-sky font-extrabold">Metro / Transit</p>
              <p className="text-xl font-black text-white mt-1">{metroEmissions} kg</p>
              <p className="text-[11px] font-bold text-emerald-400">-{metroSaved} kg avoided</p>
            </div>

            <div className="p-4 rounded-xl bg-eco/15 border border-eco/30">
              <p className="text-xs text-eco font-extrabold">Cycle / Walk</p>
              <p className="text-xl font-black text-white mt-1">0.0 kg</p>
              <p className="text-[11px] font-bold text-emerald-400">-{cycleSaved} kg saved!</p>
            </div>
          </div>

          <p className="text-xs font-medium text-slate-200 leading-relaxed">
            💡 <strong>Urban Transit Fact:</strong> Air-conditioned public rapid transit coaches use high-efficiency air filters, cutting direct roadside diesel soot intake by up to 70% compared to congested open traffic.
          </p>
        </div>

        {/* Community Tree Planting Pledge Card */}
        <div className="glass-card p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-emerald-400 font-black text-base">
                <img src="/assets/plants/tree.png" alt="Tree" className="w-7 h-7 object-contain" />
                <span>National Urban Greenery Pledge</span>
              </div>
              <span className="text-xs bg-eco/25 text-eco px-3 py-1 rounded-full font-extrabold border border-eco/40">
                City Goal
              </span>
            </div>

            <div className="my-5 p-5 rounded-xl bg-slate-950 border border-eco/40 text-center shadow-inner">
              <p className="text-xs text-slate-300 uppercase tracking-wider font-extrabold">Registered Citizen Pledges</p>
              <p className="text-4xl font-black text-white mt-1.5 text-transparent bg-clip-text bg-gradient-to-r from-eco to-sky">
                {pledges.toLocaleString()} Trees & Plants
              </p>
              <p className="text-xs font-semibold text-slate-200 mt-1">
                Pledged across nationwide residential and municipal wards.
              </p>
            </div>

            <p className="text-xs font-medium text-slate-200 leading-relaxed mb-4">
              A single urban tree traps fine road dust on its foliage and absorbs up to 22 kg of atmospheric carbon dioxide annually.
            </p>
          </div>

          <button
            onClick={handlePledge}
            disabled={pledgedToday}
            className={`w-full py-3.5 rounded-xl text-xs font-black transition flex items-center justify-center gap-2 shadow-lg ${
              pledgedToday
                ? 'bg-emerald-600 text-white cursor-default'
                : 'bg-gradient-to-r from-eco to-emerald-400 hover:from-ecoLight hover:to-emerald-300 text-slate-950'
            }`}
          >
            {pledgedToday ? (
              <>
                <Check size={18} />
                <span>Pledge Registered for Today! 🌱</span>
              </>
            ) : (
              <>
                <TreePine size={18} />
                <span>Pledge to Plant or Care for a Tree Today</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Recommended Indoor Botanical Filters */}
      <div className="space-y-4">
        <h3 className="text-lg font-black text-white flex items-center gap-2">
          <Sparkles className="text-eco" size={22} />
          <span>Top NASA-Verified Air-Purifying Plants for Delhi Homes</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {ECO_PLANTS.map((plant, idx) => {
            const plantImages = [
              '/assets/plants/indoor-plant.png',
              '/assets/plants/flower-pot.png',
              '/assets/plants/tree.png',
              '/assets/environment/green-leaf.png',
            ];
            return (
              <div
                key={idx}
                className="glass-card p-5 hover:border-eco/50 transition flex flex-col justify-between shadow-lg"
              >
                <div>
                  <div className="w-full h-24 mb-3 rounded-xl bg-slate-950/70 border border-white/10 flex items-center justify-center p-2 overflow-hidden">
                    <img
                      src={plantImages[idx % plantImages.length]}
                      alt={plant.name}
                      className="h-full object-contain drop-shadow-md"
                    />
                  </div>
                  <span className="text-[11px] font-black text-eco bg-eco/20 border border-eco/30 px-2.5 py-1 rounded-full inline-block mb-2.5">
                    {plant.nickname}
                  </span>
                  <h4 className="font-extrabold text-white text-sm">{plant.name}</h4>
                  <p className="text-xs font-medium text-slate-200 mt-2 leading-relaxed">{plant.benefit}</p>
                </div>

                <div className="mt-4 pt-3.5 border-t border-white/10 space-y-1.5 text-xs font-semibold text-slate-300">
                  <div className="flex justify-between">
                    <span>Water:</span>
                    <span className="text-white font-bold">{plant.water}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Sunlight:</span>
                    <span className="text-white font-bold">{plant.light}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
