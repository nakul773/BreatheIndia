import React, { useEffect } from 'react';

/**
 * Simple client‑side fetch of Open‑Meteo air‑quality data.
 * Updates two DOM elements (dust and first PM2.5 forecast).
 */
export default function ClientAirQuality() {
  useEffect(() => {
    async function getAirQuality() {
      const url =
        'https://air-quality-api.open-meteo.com/v1/air-quality' +
        '?latitude=28.6491' +
        '&longitude=77.0549' +
        '&hourly=pm10,pm2_5,carbon_monoxide,carbon_dioxide,nitrogen_dioxide,ozone' +
        '&current=dust' +
        '&timezone=auto';

      const response = await fetch(url);
      const data = await response.json();
      console.log(data);

      const dustEl = document.getElementById('dust');
      const pm25El = document.getElementById('pm25');

      if (dustEl && data.current?.dust != null) {
        dustEl.textContent = `Current dust: ${data.current.dust} ${data.current_units?.dust ?? ''}`;
      }
      if (pm25El && data.hourly?.pm2_5?.[0] != null) {
        pm25El.textContent = `First PM2.5 forecast: ${data.hourly.pm2_5[0]} ${data.hourly_units?.pm2_5 ?? ''}`;
      }
    }
    getAirQuality();
  }, []);

  return (
    <div className="bg-glass p-4 text-color-text-light">
      <h3 className="text-lg font-semibold mb-2">Air Quality (Client)</h3>
      <p id="dust">Loading dust…</p>
      <p id="pm25">Loading PM2.5…</p>
    </div>
  );
}
