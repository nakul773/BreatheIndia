import React, { useState, useEffect } from 'react';
import { ChartBar, Plus, Trophy, Award, TrendingUp, CheckCircle, Calendar, Trash2 } from 'lucide-react';
import DarkDropdown from '../components/DarkDropdown';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

const INITIAL_NATIONAL_LOGS = [
  { id: 1, action: 'Metro / Rapid Transit instead of Cab', co2Saved: 3.4, exposureReduced: 50, date: 'Today' },
  { id: 2, action: 'Indoor HEPA filtration active for 8 hours', co2Saved: 0.9, exposureReduced: 75, date: 'Yesterday' },
  { id: 3, action: 'Cycled short trip in neighborhood (3 km)', co2Saved: 1.6, exposureReduced: 30, date: '2 days ago' },
  { id: 4, action: 'Planted potted Neem sapling in balcony', co2Saved: 6.0, exposureReduced: 25, date: '3 days ago' },
];

const WEEKLY_DATA = [
  { day: 'Mon', avoided: 40, co2: 2.5 },
  { day: 'Tue', avoided: 55, co2: 3.8 },
  { day: 'Wed', avoided: 50, co2: 3.1 },
  { day: 'Thu', avoided: 70, co2: 4.9 },
  { day: 'Fri', avoided: 60, co2: 4.2 },
  { day: 'Sat', avoided: 75, co2: 5.6 },
  { day: 'Sun', avoided: 85, co2: 6.8 },
];

export default function Impact() {
  const [logs, setLogs] = useState(() => {
    try {
      const saved = localStorage.getItem('vayu_national_impact_logs') || localStorage.getItem('vayu_delhi_impact_logs');
      return saved ? JSON.parse(saved) : INITIAL_NATIONAL_LOGS;
    } catch {
      return INITIAL_NATIONAL_LOGS;
    }
  });

  const [newAction, setNewAction] = useState('Public Transit Commute');
  const [units, setUnits] = useState(8);

  useEffect(() => {
    localStorage.setItem('vayu_national_impact_logs', JSON.stringify(logs));
  }, [logs]);

  const totalCO2 = logs.reduce((acc, curr) => acc + curr.co2Saved, 0).toFixed(1);
  const avgExposure = Math.round(
    logs.reduce((acc, curr) => acc + curr.exposureReduced, 0) / (logs.length || 1)
  );

  const handleLogActivity = (e) => {
    e.preventDefault();
    let co2 = 1.5;
    let exp = 45;

    if (newAction === 'Public Transit Commute' || newAction === 'Delhi Metro Commute') {
      co2 = Number((units * 0.22).toFixed(1));
      exp = 55;
    } else if (newAction === 'Bicycle / Walk') {
      co2 = Number((units * 0.18).toFixed(1));
      exp = 30;
    } else if (newAction === 'HEPA Air Purifier') {
      co2 = 0.6;
      exp = 80;
    } else if (newAction === 'Planted Tree') {
      co2 = 9.0;
      exp = 25;
    }

    const item = {
      id: Date.now(),
      action: `${newAction} (${units} km/hrs)`,
      co2Saved: co2,
      exposureReduced: exp,
      date: 'Just now',
    };

    setLogs([item, ...logs]);
  };

  const handleDelete = (id) => {
    setLogs(logs.filter((l) => l.id !== id));
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Title Banner */}
      <div className="p-6 rounded-2xl bg-slate-900 border border-white/15 glass-card shadow-2xl">
        <div className="flex items-center gap-2 mb-1">
          <ChartBar className="text-eco" size={26} />
          <h2 className="text-2xl font-black text-white">Environmental Impact Tracker</h2>
        </div>
        <p className="text-xs font-semibold text-slate-200">
          Quantify how your low-emission commute, indoor air quality hacks, and sustainable actions reduce personal pollution exposure and urban emissions.
        </p>
      </div>

      {/* Stats Counter Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-card p-6 flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-eco/20 text-eco flex items-center justify-center border border-eco/30 shadow-lg flex-shrink-0">
            <Trophy size={28} />
          </div>
          <div>
            <p className="text-xs font-extrabold text-slate-300 uppercase tracking-wider">Total CO₂ Prevented</p>
            <p className="text-3xl font-black text-white mt-0.5">
              {totalCO2} <span className="text-sm font-bold text-eco">kg</span>
            </p>
            <p className="text-xs font-semibold text-slate-300">Equivalent to ~{Math.round(totalCO2 * 1.6)} car km saved</p>
          </div>
        </div>

        <div className="glass-card p-6 flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-sky/20 text-sky flex items-center justify-center border border-sky/30 shadow-lg flex-shrink-0">
            <TrendingUp size={28} />
          </div>
          <div>
            <p className="text-xs font-extrabold text-slate-300 uppercase tracking-wider">Avg. Smog Shielding</p>
            <p className="text-3xl font-black text-white mt-0.5">{avgExposure}%</p>
            <p className="text-xs font-semibold text-slate-300">Less PM2.5 particulates inhaled</p>
          </div>
        </div>

        <div className="glass-card p-6 flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-yellow-500/20 text-yellow-400 flex items-center justify-center border border-yellow-500/30 shadow-lg flex-shrink-0">
            <Award size={28} />
          </div>
          <div>
            <p className="text-xs font-extrabold text-slate-300 uppercase tracking-wider">Citizen Eco Score</p>
            <p className="text-3xl font-black text-white mt-0.5">
              91 <span className="text-sm font-bold text-yellow-400">/ 100</span>
            </p>
            <p className="text-xs font-semibold text-slate-300">Top 8% in your local municipal ward</p>
          </div>
        </div>
      </div>

      {/* Interactive Activity Logger & Chart Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Form: Log Green Action */}
        <div className="glass-card p-6 flex flex-col justify-between">
          <div>
            <h3 className="font-extrabold text-white text-base mb-1 flex items-center gap-2">
              <Plus size={20} className="text-eco" /> Log a Green Action
            </h3>
            <p className="text-xs font-semibold text-slate-300 mb-4">Record your choices to update metrics:</p>

            <form onSubmit={handleLogActivity} className="space-y-3.5">
              <div>
                <label className="text-xs font-bold text-slate-200 block mb-1">Select Action</label>
                <DarkDropdown
                  options={[
                    { value: 'Public Transit Commute', label: 'Public Transit / Metro Commute' },
                    { value: 'Bicycle / Walk', label: 'Bicycle / Walking Trip' },
                    { value: 'HEPA Air Purifier', label: 'HEPA Air Purifier (8 hrs)' },
                    { value: 'Planted Tree', label: 'Planted Indoor / Balcony Plant' },
                  ]}
                  value={newAction}
                  onChange={(val) => setNewAction(val)}
                  className="w-full"
                  buttonClassName="w-full justify-between py-2.5 px-3.5 bg-slate-950 border-white/20 text-xs"
                  menuClassName="w-full max-w-full"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-200 block mb-1">Distance (km) or Duration (hrs)</label>
                <input
                  type="number"
                  min="1"
                  max="60"
                  value={units}
                  onChange={(e) => setUnits(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-white/20 rounded-xl p-3 text-xs font-semibold text-white focus:outline-none focus:border-eco"
                />
              </div>

              <button
                type="submit"
                className="w-full mt-2 bg-gradient-to-r from-eco to-emerald-400 text-slate-950 font-black py-3 rounded-xl text-xs hover:from-ecoLight hover:to-emerald-300 transition shadow-lg"
              >
                + Record Impact
              </button>
            </form>
          </div>

          <div className="mt-4 p-3.5 rounded-xl bg-slate-950 border border-white/10 text-xs font-semibold text-slate-300">
            🌳 Logging verified activities helps compute your clean air contribution to Delhi.
          </div>
        </div>

        {/* Right 2 Columns: Recharts Visualizations */}
        <div className="lg:col-span-2 glass-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-white text-base">Weekly Smog Exposure Reduction</h3>
            <span className="text-xs font-extrabold text-eco">% Exposure Avoided</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={WEEKLY_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorAvoided" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4ade80" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#4ade80" stopOpacity={0.08} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff15" />
                <XAxis dataKey="day" stroke="#cbd5e1" fontSize={12} fontWeight={600} />
                <YAxis stroke="#cbd5e1" fontSize={12} fontWeight={600} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#091122', borderColor: '#ffffff25', borderRadius: '12px', fontSize: '12px', fontWeight: 'bold' }}
                />
                <Area type="monotone" dataKey="avoided" stroke="#4ade80" strokeWidth={3} fillOpacity={1} fill="url(#colorAvoided)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Activity History Table */}
      <div className="glass-card p-6">
        <h3 className="font-extrabold text-white text-base mb-4">Recent Logged Activities in Delhi</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="border-b border-white/15 text-slate-300 uppercase text-[11px] font-extrabold">
              <tr>
                <th className="pb-3">Action</th>
                <th className="pb-3">CO₂ Prevented</th>
                <th className="pb-3">Exposure Cut</th>
                <th className="pb-3">Time</th>
                <th className="pb-3 text-right">Delete</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 font-semibold text-slate-100">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-800/40 transition">
                  <td className="py-3 font-bold text-white flex items-center gap-2">
                    <CheckCircle size={15} className="text-eco flex-shrink-0" />
                    <span>{log.action}</span>
                  </td>
                  <td className="py-3 text-emerald-400 font-extrabold text-sm">{log.co2Saved} kg</td>
                  <td className="py-3 text-sky font-bold text-sm">{log.exposureReduced}%</td>
                  <td className="py-3 text-slate-300">{log.date}</td>
                  <td className="py-3 text-right">
                    <button
                      onClick={() => handleDelete(log.id)}
                      className="text-slate-400 hover:text-red-400 transition font-bold"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
