// src/components/AIButton.jsx
import React, { useState } from 'react';
import API_BASE from '../config/api';

export default function AIButton() {
  const [loading, setLoading] = useState(false);
  const [tip, setTip] = useState('');
  const [error, setError] = useState(null);

  const fetchTip = async () => {
    setLoading(true);
    setError(null);
    try {
      const resp = await fetch(`${API_BASE}/api/ai/tips`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          location: 'New Delhi',
          pm25: 80,
          pm10: 120,
          lifestyle: 'Student',
        }),
      });
      const json = await resp.json();
      if (!resp.ok) throw new Error(json.error || 'Failed to get tip');
      setTip(json.recommendation);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4">
      <button
        className="px-4 py-2 bg-cyan-600 text-white rounded hover:bg-cyan-500 transition"
        onClick={fetchTip}
        disabled={loading}
      >
        {loading ? 'Generating...' : 'Generate AI Tip'}
      </button>
      {error && <p className="mt-2 text-red-400">{error}</p>}
      {tip && (
        <div className="mt-4 p-4 bg-white/10 backdrop-blur-lg rounded">
          <h3 className="text-lg font-medium mb-2">AI Recommendation</h3>
          <p className="text-white">{tip}</p>
        </div>
      )}
    </div>
  );
}
