import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Sun, MapPin, ChartBar, Leaf, Settings, Bot, Sparkles } from 'lucide-react';

const navItems = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/tips', label: 'Personalized Tips', icon: Sun },
  { to: '/map', label: 'Air Quality Map', icon: MapPin },
  { to: '/impact', label: 'Impact Tracker', icon: ChartBar },
  { to: '/eco', label: 'Eco Choices', icon: Leaf },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ onOpenAI }) {
  return (
    <aside className="w-64 bg-[#091122] border-r border-white/15 min-h-screen p-5 flex flex-col justify-between flex-shrink-0 select-none">
      <div>
        {/* Brand Header */}
        <div className="flex items-center space-x-3 mb-8 px-2">
          <img src="/assets/logo.svg" alt="Logo" className="h-10 w-10 rounded-xl shadow-lg border border-white/10" />
          <div>
            <h1 className="text-base font-extrabold text-white tracking-tight leading-snug">
              Urban Air Quality
            </h1>
            <span className="text-xs text-eco font-bold tracking-wide">National AQI • India</span>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `flex items-center px-4 py-3 rounded-xl text-sm font-bold transition-all duration-150 ${
                    isActive
                      ? 'bg-gradient-to-r from-sky/25 via-teal-500/20 to-eco/25 border border-eco/40 text-white shadow-md'
                      : 'text-slate-200 hover:text-white hover:bg-slate-800/80'
                  }`
                }
              >
                <Icon className="mr-3 h-5 w-5 flex-shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* AI Quick Trigger in Sidebar */}
        <div className="mt-6 px-1">
          <button
            onClick={onOpenAI}
            className="w-full bg-slate-800/90 hover:bg-slate-750 border border-sky/35 hover:border-sky/60 rounded-xl p-3 text-left transition flex items-center justify-between group shadow-lg"
          >
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-lg bg-eco/20 border border-eco/40 flex items-center justify-center text-eco group-hover:scale-105 transition">
                <Bot size={20} />
              </div>
              <div>
                <p className="text-xs font-extrabold text-white flex items-center gap-1.5">
                  Ask Eco-Bot <Sparkles size={12} className="text-eco" />
                </p>
                <p className="text-[11px] font-semibold text-slate-300">National Clean Air AI</p>
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* Promotional Card */}
      <div className="mt-6 p-4 rounded-xl bg-slate-900 border border-white/15 text-center shadow-xl">
        <img src="/assets/environment/cleaner-delhi-badge.png" alt="Cleaner Delhi" className="mx-auto mb-2 h-14 object-contain rounded-xl" />
        <p className="text-xs font-extrabold text-white">Cleaner Air. Healthier Tomorrow.</p>
        <p className="text-xs font-semibold text-slate-300 mt-1 leading-snug">
          Smart choices reduce your daily exposure by up to 60%.
        </p>
      </div>
    </aside>
  );
}
