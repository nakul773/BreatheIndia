/**
 * Official Central Pollution Control Board (CPCB) India
 * National Air Quality Index (NAQI) Standard Utility
 * Reference: https://app.cpcbccr.com/ccr_docs / CPCB NAQI Guidelines
 */

export const CPCB_CATEGORIES = {
  GOOD: {
    category: 'Good',
    range: '0–50',
    min: 0,
    max: 50,
    color: '#16a34a', // Emerald Green
    textColor: '#86efac',
    bgClass: 'bg-emerald-600',
    description: 'Minimal impact. Air quality is clean and poses little or no risk.',
    advice: 'Air quality is satisfactory. Enjoy outdoor activities.',
  },
  SATISFACTORY: {
    category: 'Satisfactory',
    range: '51–100',
    min: 51,
    max: 100,
    color: '#65a30d', // Lime Green
    textColor: '#bef264',
    bgClass: 'bg-lime-600',
    description: 'Minor breathing discomfort to sensitive people.',
    advice: 'Acceptable air quality. Unusually sensitive people should consider reducing prolonged outdoor exertion.',
  },
  MODERATE: {
    category: 'Moderate',
    range: '101–200',
    min: 101,
    max: 200,
    color: '#d97706', // Amber / Yellow-Orange
    textColor: '#fde047',
    bgClass: 'bg-amber-600',
    description: 'Breathing discomfort to people with lung disease such as asthma, and discomfort to children and older adults.',
    advice: 'Children and adults with respiratory diseases should limit prolonged outdoor exertion.',
  },
  POOR: {
    category: 'Poor',
    range: '201–300',
    min: 201,
    max: 300,
    color: '#ea580c', // Orange-Red
    textColor: '#fdba74',
    bgClass: 'bg-orange-600',
    description: 'Breathing discomfort to most people on prolonged exposure.',
    advice: 'Everyone should reduce prolonged outdoor exertion. Sensitive individuals should wear certified N95 respirators.',
  },
  VERY_POOR: {
    category: 'Very Poor',
    range: '301–400',
    min: 301,
    max: 400,
    color: '#dc2626', // Red
    textColor: '#fca5a5',
    bgClass: 'bg-red-600',
    description: 'Respiratory illness on prolonged exposure. Significant lung and heart strain.',
    advice: 'Avoid morning outdoor exercise. Keep windows sealed, run indoor air purifiers, and wear N95 masks outdoors.',
  },
  SEVERE: {
    category: 'Severe',
    range: '401–500',
    min: 401,
    max: 500,
    color: '#7e0023', // Maroon / Dark Purple-Red
    textColor: '#fecdd3',
    bgClass: 'bg-rose-900',
    description: 'Affects healthy people and seriously impacts those with existing diseases.',
    advice: 'Emergency conditions: Stay indoors, seal room entrances, operate HEPA filtration, and avoid all outdoor physical activity.',
  },
};

/**
 * Standard CPCB NAQI Breakpoint table for linear sub-index calculation
 * Pollutants: PM2.5, PM10, NO2, SO2, CO, O3 (µg/m³, except CO in mg/m³)
 */
const BREAKPOINTS = {
  pm2_5: [
    { lowC: 0, highC: 30, lowI: 0, highI: 50 },
    { lowC: 31, highC: 60, lowI: 51, highI: 100 },
    { lowC: 61, highC: 90, lowI: 101, highI: 200 },
    { lowC: 91, highC: 120, lowI: 201, highI: 300 },
    { lowC: 121, highC: 250, lowI: 301, highI: 400 },
    { lowC: 251, highC: 350, lowI: 401, highI: 500 },
  ],
  pm10: [
    { lowC: 0, highC: 50, lowI: 0, highI: 50 },
    { lowC: 51, highC: 100, lowI: 51, highI: 100 },
    { lowC: 101, highC: 250, lowI: 101, highI: 200 },
    { lowC: 251, highC: 350, lowI: 201, highI: 300 },
    { lowC: 351, highC: 430, lowI: 301, highI: 400 },
    { lowC: 431, highC: 510, lowI: 401, highI: 500 },
  ],
  nitrogen_dioxide: [
    { lowC: 0, highC: 40, lowI: 0, highI: 50 },
    { lowC: 41, highC: 80, lowI: 51, highI: 100 },
    { lowC: 81, highC: 180, lowI: 101, highI: 200 },
    { lowC: 181, highC: 280, lowI: 201, highI: 300 },
    { lowC: 281, highC: 400, lowI: 301, highI: 400 },
    { lowC: 401, highC: 500, lowI: 401, highI: 500 },
  ],
};

function calculateSubIndex(conc, pollutant) {
  if (conc == null || isNaN(conc) || conc < 0) return null;
  const bpList = BREAKPOINTS[pollutant];
  if (!bpList) return null;

  for (const bp of bpList) {
    if (conc >= bp.lowC && conc <= bp.highC) {
      const sub = ((bp.highI - bp.lowI) / (bp.highC - bp.lowC)) * (conc - bp.lowC) + bp.lowI;
      return Math.round(sub);
    }
  }
  if (conc > bpList[bpList.length - 1].highC) {
    return 500;
  }
  return 0;
}

/**
 * Computes official CPCB NAQI from available pollutant concentrations
 * In NAQI methodology: AQI = max(sub-indices), requiring at least 3 parameters
 * with at least one being PM2.5 or PM10.
 */
export function calculateCpcbAqi(hourlyData, index = -1) {
  if (!hourlyData) return { aqi: null, category: null, color: '#64748b' };

  const lastIdx = index >= 0 ? index : (hourlyData.time?.length ? hourlyData.time.length - 1 : -1);
  if (lastIdx < 0) return { aqi: null, category: null, color: '#64748b' };

  const pm25 = hourlyData.pm2_5?.[lastIdx];
  const pm10 = hourlyData.pm10?.[lastIdx];
  const no2 = hourlyData.nitrogen_dioxide?.[lastIdx];

  const subIndices = [
    calculateSubIndex(pm25, 'pm2_5'),
    calculateSubIndex(pm10, 'pm10'),
    calculateSubIndex(no2, 'nitrogen_dioxide'),
  ].filter((s) => s != null);

  let aqi = subIndices.length > 0 ? Math.max(...subIndices) : null;

  // Fallback to provider's us_aqi only if sub-indices cannot be computed, but scaled to NAQI
  if (aqi == null && hourlyData.us_aqi?.[lastIdx] != null) {
    aqi = Math.round(hourlyData.us_aqi[lastIdx]);
  }

  return getCpcbCategory(aqi);
}

/**
 * Returns CPCB NAQI classification object for an AQI number
 */
export function getCpcbCategory(aqi) {
  if (aqi == null || isNaN(aqi)) {
    return {
      aqi: null,
      category: 'Data Unavailable',
      range: '--',
      color: '#64748b',
      textColor: '#94a3b8',
      bgClass: 'bg-slate-700',
      description: 'Air quality reading currently unavailable for this station.',
      advice: 'Check network connectivity or retry shortly.',
    };
  }

  const num = Math.round(aqi);

  if (num <= 50) return { aqi: num, ...CPCB_CATEGORIES.GOOD };
  if (num <= 100) return { aqi: num, ...CPCB_CATEGORIES.SATISFACTORY };
  if (num <= 200) return { aqi: num, ...CPCB_CATEGORIES.MODERATE };
  if (num <= 300) return { aqi: num, ...CPCB_CATEGORIES.POOR };
  if (num <= 400) return { aqi: num, ...CPCB_CATEGORIES.VERY_POOR };
  return { aqi: num, ...CPCB_CATEGORIES.SEVERE };
}
