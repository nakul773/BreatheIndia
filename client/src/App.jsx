import React, { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Tips from './pages/Tips';
import Map from './pages/Map';
import Impact from './pages/Impact';
import Eco from './pages/Eco';
import Settings from './pages/Settings';
import AIAssistantModal from './components/AIAssistantModal';
import { Bot, Sparkles } from 'lucide-react';

export default function App() {
  const [isAiOpen, setIsAiOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-[#0b1120] text-slate-200 font-sans">
      {/* Unified Left Sidebar */}
      <Sidebar onOpenAI={() => setIsAiOpen(true)} />

      {/* Main Content Area */}
      <main className="flex-1 overflow-auto p-4 md:p-8 relative">
        <Routes>
          <Route path="/" element={<Dashboard onOpenAI={() => setIsAiOpen(true)} />} />
          <Route path="/tips" element={<Tips onOpenAI={() => setIsAiOpen(true)} />} />
          <Route path="/map" element={<Map />} />
          <Route path="/impact" element={<Impact />} />
          <Route path="/eco" element={<Eco />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<Dashboard onOpenAI={() => setIsAiOpen(true)} />} />
        </Routes>

        {/* Global Floating AI Assistant Bubble */}
        <button
          onClick={() => setIsAiOpen(true)}
          className="fixed bottom-6 right-6 z-40 bg-gradient-to-r from-sky via-cyan-500 to-eco text-navy font-bold p-3.5 rounded-full shadow-2xl hover:scale-110 active:scale-95 transition-all flex items-center gap-2 border-2 border-white/20 group"
          title="Open Eco-Bot AI Assistant"
        >
          <Bot size={22} className="text-navy group-hover:rotate-12 transition-transform" />
          <span className="text-xs font-extrabold pr-1 hidden sm:inline text-navy">
            Ask Eco-Bot
          </span>
          <span className="w-2 h-2 rounded-full bg-emerald-700 animate-ping absolute -top-1 -right-1" />
        </button>

        {/* AI Assistant Modal */}
        <AIAssistantModal isOpen={isAiOpen} onClose={() => setIsAiOpen(false)} />
      </main>
    </div>
  );
}
