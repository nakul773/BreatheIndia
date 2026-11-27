/**
 * CPCB AQI categories based on PM2.5 concentration (µg/m³).
 * Returns an object with a human‑readable category name and a Tailwind colour class.
 */
export function getAqiCategory(pm25: number | null): { category: string; colorClass: string } {
  if (pm25 === null) return { category: 'Unknown', colorClass: 'bg-gray-500' };
  if (pm25 <= 30) return { category: 'Good', colorClass: 'bg-aqi-good' };
  if (pm25 <= 60) return { category: 'Satisfactory', colorClass: 'bg-aqi-satisfactory' };
  if (pm25 <= 90) return { category: 'Moderate', colorClass: 'bg-aqi-moderate' };
  if (pm25 <= 120) return { category: 'Poor', colorClass: 'bg-aqi-poor' };
  if (pm25 <= 250) return { category: 'Very Poor', colorClass: 'bg-aqi-very-poor' };
  return { category: 'Severe', colorClass: 'bg-aqi-severe' };
}
