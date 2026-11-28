import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Bot, Sparkles, RefreshCw, AlertCircle, Trash2 } from 'lucide-react';
import { useLocation } from '../context/LocationContext';
import API_BASE from '../config/api';

export default function AIAssistantModal({ isOpen, onClose }) {
  const { location, aqiData, currentNaqi, cacheInfo, lastUpdated } = useLocation();
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: `Hello! I'm Eco-Bot, your live AI guide for ${location.name}. I can advise you on CPCB National AQI levels, N95 respirators, HEPA air purifiers, and low-emission routines. What would you like to know?`,
    },
  ]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Compute live AQI from data
  const lastIdx = aqiData?.hourly?.time?.length ? aqiData.hourly.time.length - 1 : -1;
  const currentAqi = currentNaqi?.aqi != null
    ? currentNaqi.aqi
    : (lastIdx >= 0 && aqiData?.hourly?.us_aqi?.[lastIdx] != null ? Math.round(aqiData.hourly.us_aqi[lastIdx]) : 142);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [messages, isOpen]);

  if (!isOpen) return null;

  const handleSend = async (messageText) => {
    const textToSend = (messageText || input).trim();
    if (!textToSend || loading) return;

    setErrorMsg(null);
    const userMsg = { role: 'user', text: textToSend };
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInput('');
    setLoading(true);

    try {
      const pm25 = lastIdx >= 0 ? aqiData?.hourly?.pm2_5?.[lastIdx] : null;
      const pm10 = lastIdx >= 0 ? aqiData?.hourly?.pm10?.[lastIdx] : null;
      const no2 = lastIdx >= 0 ? aqiData?.hourly?.nitrogen_dioxide?.[lastIdx] : null;
      const so2 = lastIdx >= 0 ? aqiData?.hourly?.sulphur_dioxide?.[lastIdx] : null;
      const o3 = lastIdx >= 0 ? aqiData?.hourly?.ozone?.[lastIdx] : null;
      const co = lastIdx >= 0 ? aqiData?.hourly?.carbon_monoxide?.[lastIdx] : null;

      const resp = await fetch(`${API_BASE}/api/ai/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          aqi: currentAqi,
          category: currentNaqi?.category || (currentAqi > 200 ? 'Poor' : 'Moderate'),
          location: location.name,
          station: location.name,
          pollutants: {
            pm2_5: pm25,
            pm10,
            nitrogen_dioxide: no2,
            sulphur_dioxide: so2,
            ozone: o3,
            carbon_monoxide: co,
          },
          timestamp: cacheInfo?.fetchedAt || new Date().toISOString(),
          freshness: cacheInfo?.stale ? 'stale' : cacheInfo?.cached ? 'cached' : 'live',
          dataSource: 'CPCB NAQI Standard (via Open-Meteo)',
          history: updatedMessages.map((m) => ({ role: m.role, text: m.text })),
        }),
      });

      if (!resp.ok) {
        const errJson = await resp.json().catch(() => ({}));
        throw new Error(errJson.error || `HTTP error ${resp.status}`);
      }

      const data = await resp.json();
      const botReply = data.reply || 'I am ready to assist with your air quality questions.';
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: botReply,
          source: data.source,
          station: data.station || location.name,
          freshness: data.freshness || (cacheInfo?.stale ? 'stale' : cacheInfo?.cached ? 'cached' : 'live'),
          timestamp: data.timestamp ? new Date(data.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : lastUpdated,
        },
      ]);
    } catch (err) {
      console.error('Chat error:', err);
      setErrorMsg('Could not reach the backend API server. Please ensure the server is running.');
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: `⚠️ Error communicating with AI: ${err.message}. Please verify the backend server is running and try again.`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const samplePrompts = [
    `What is the CPCB AQI in ${location.city || location.name} today?`,
    'Is it safe to run outdoors right now?',
    'Which indoor plants remove toxins & PM2.5?',
    'What respirator standard should I wear at current AQI?',
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-white/20 rounded-2xl shadow-2xl overflow-hidden flex flex-col h-[620px] max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-slate-950">
          <div className="flex items-center space-x-3">
            <div className="w-11 h-11 rounded-full bg-slate-800 border border-eco/40 flex items-center justify-center shadow-lg overflow-hidden flex-shrink-0">
              <img
                src="/assets/robot/mascot-laptop.png"
                alt="Eco Bot"
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-extrabold text-white text-base">Eco-Bot Assistant</h3>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-eco/20 text-eco border border-eco/30 flex items-center gap-1">
                  <Sparkles size={11} /> Gemini AI
                </span>
              </div>
              <p className="text-xs font-semibold text-slate-300">
                Context: <span className="text-white font-bold">{location.name}</span> • Live AQI: <span className="text-eco font-bold">{currentAqi}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() =>
                setMessages([
                  {
                    role: 'assistant',
                    text: `Hello! Conversation reset. How can I help you with air quality in ${location.name}?`,
                  },
                ])
              }
              title="Clear chat history"
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition"
            >
              <Trash2 size={16} />
            </button>
            <button
              onClick={onClose}
              aria-label="Close Eco-Bot assistant"
              className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition font-bold"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Live Station Telemetry & Data Transparency Strip */}
        <div className="px-6 py-2 bg-slate-950/90 border-b border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-300">
          <div className="flex items-center gap-2">
            <span className="font-bold text-white">📍 {location.name}</span>
            <span className="text-slate-500">•</span>
            <span className="text-slate-300">CPCB Category:</span>
            <span
              className="px-2 py-0.5 rounded font-black text-[10px] text-white"
              style={{ backgroundColor: currentNaqi?.color || '#64748b' }}
            >
              {currentNaqi?.category || 'Moderate'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider ${
                cacheInfo?.stale
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                  : cacheInfo?.cached
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
              }`}
            >
              {cacheInfo?.stale ? '● Stale Cache' : cacheInfo?.cached ? '● Cached' : '● Live'}
            </span>
            <span className="text-slate-500">•</span>
            <span className="text-slate-400">Updated: <strong className="text-slate-200">{lastUpdated || 'Just now'}</strong></span>
          </div>
        </div>

        {/* Messages Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#0a0f1d]">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex items-start gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'assistant' && (
                <div className="w-8 h-8 rounded-full bg-slate-800 text-eco flex-shrink-0 flex items-center justify-center border border-eco/30 mt-0.5 overflow-hidden">
                  <img src="/assets/chatbot/chat-head.png" alt="Bot" className="w-full h-full object-contain" />
                </div>
              )}
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-md ${
                  msg.role === 'user'
                    ? 'bg-gradient-to-r from-sky to-teal-500 text-slate-950 font-bold'
                    : 'bg-slate-800/95 border border-white/15 text-white font-normal'
                }`}
              >
                <div className="whitespace-pre-line">{msg.text}</div>
                {msg.role === 'assistant' && (msg.source || msg.station) && (
                  <div className="mt-2 pt-1.5 border-t border-white/10 flex items-center justify-between text-[10px] text-slate-400 font-medium">
                    <span>📍 {msg.station || location.name}</span>
                    <span className="text-slate-400">
                      via <span className="text-ecoLight font-semibold">{msg.source || 'gemini-3.5-flash'}</span>
                      {msg.timestamp ? ` • ${msg.timestamp}` : ''}
                    </span>
                  </div>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-eco/20 text-eco flex-shrink-0 flex items-center justify-center">
                <RefreshCw size={16} className="animate-spin" />
              </div>
              <div className="bg-slate-800 border border-white/10 rounded-2xl px-4 py-2.5 text-xs font-semibold text-slate-200 flex items-center gap-2">
                <span>Eco-Bot is consulting Gemini AI...</span>
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-500/20 border border-red-500/30 text-xs font-semibold text-red-300 flex items-center gap-2">
              <AlertCircle size={16} />
              <span>{errorMsg}</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Sample Prompts */}
        <div className="px-5 py-2.5 bg-slate-950/80 border-t border-white/10 flex gap-2 overflow-x-auto no-scrollbar">
          {samplePrompts.map((prompt, i) => (
            <button
              key={i}
              onClick={() => handleSend(prompt)}
              className="text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-white/10 px-3 py-1.5 rounded-full whitespace-nowrap transition shadow-sm"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="p-4 bg-slate-950 border-t border-white/10 flex items-center gap-2"
        >
          <input
            ref={inputRef}
            type="text"
            id="ecobot-chat-input"
            name="ecobot-chat-input"
            aria-label="Ask Eco-Bot about air quality, N95 masks, or precautions"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={`Ask Eco-Bot anything about ${location.city || location.name}'s air quality...`}
            className="chatbot-input flex-1 rounded-xl px-4 py-3 text-sm font-semibold transition border focus:outline-none shadow-inner"
          />
          <button
            type="submit"
            aria-label="Send message to Eco-Bot"
            disabled={!input.trim() || loading}
            className="p-3 rounded-xl bg-gradient-to-r from-eco to-emerald-400 text-slate-950 font-black hover:from-ecoLight hover:to-emerald-300 disabled:opacity-40 disabled:cursor-not-allowed transition flex items-center justify-center shadow-lg"
          >
            <Send size={18} />
          </button>
        </form>
      </div>
    </div>
  );
}
