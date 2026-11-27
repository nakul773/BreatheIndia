import React, { useState } from 'react';

interface LocationSelectorProps {
  /**
   * Callback with latitude and longitude when the user selects a location.
   * Passes numbers (decimal degrees).
   */
  onSelect: (lat: number, lon: number) => void;
}

export default function LocationSelector({ onSelect }: LocationSelectorProps) {
  const [lat, setLat] = useState<string>('');
  const [lon, setLon] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedLat = parseFloat(lat);
    const parsedLon = parseFloat(lon);
    if (Number.isNaN(parsedLat) || Number.isNaN(parsedLon)) {
      setError('Please enter valid numeric latitude and longitude.');
      return;
    }
    setError(null);
    onSelect(parsedLat, parsedLon);
  };

  const handleUseGeolocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation API not supported in this browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setError(null);
        onSelect(pos.coords.latitude, pos.coords.longitude);
      },
      (err) => {
        setError('Failed to retrieve location: ' + err.message);
      }
    );
  };

  return (
    <div className="bg-glass p-4 max-w-md mx-auto">
      <h3 className="text-lg font-semibold mb-2 text-color-text-light">Select Location</h3>
      <form onSubmit={handleManualSubmit} className="space-y-2">
        <div className="flex space-x-2">
          <input
            type="text"
            placeholder="Latitude"
            value={lat}
            onChange={(e) => setLat(e.target.value)}
            className="flex-1 rounded border border-gray-300 p-2 focus:outline-none focus:ring-2 focus:ring-emerald"
          />
          <input
            type="text"
            placeholder="Longitude"
            value={lon}
            onChange={(e) => setLon(e.target.value)}
            className="flex-1 rounded border border-gray-300 p-2 focus:outline-none focus:ring-2 focus:ring-emerald"
          />
        </div>
        <button
          type="submit"
          className="w-full bg-emerald text-white py-1 rounded hover:bg-emerald/80 transition"
        >
          Check Air Quality
        </button>
      </form>
      <div className="my-2 text-center">
        <button
          onClick={handleUseGeolocation}
          className="text-cyan underline"
        >
          Use My Current Location
        </button>
      </div>
      {error && <p className="text-red-400 mt-2 text-sm">{error}</p>}
    </div>
  );
}
