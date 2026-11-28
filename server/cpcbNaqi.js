/**
 * Official Central Pollution Control Board (CPCB) India
 * National Air Quality Index (NAQI) Standard Utility (Server-side)
 * Reference: https://app.cpcbccr.com/ccr_docs / CPCB NAQI Guidelines
 *
 * Implements deterministic CPCB NAQI sub-index calculations and classifications.
 */

export const CPCB_CATEGORIES = {
  GOOD: {
    category: 'Good',
    range: '0–50',
    min: 0,
    max: 50,
    color: '#16a34a',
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
    color: '#65a30d',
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
    color: '#d97706',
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
    color: '#ea580c',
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
    color: '#dc2626',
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
    color: '#7e0023',
    textColor: '#fecdd3',
    bgClass: 'bg-rose-900',
    description: 'Affects healthy people and seriously impacts those with existing diseases.',
    advice: 'Emergency conditions: Stay indoors, seal room entrances, operate HEPA filtration, and avoid all outdoor physical activity.',
  },
};

/**
 * Standard CPCB NAQI Breakpoint table for linear sub-index calculation
 * Units: PM2.5 (µg/m³), PM10 (µg/m³), NO2 (µg/m³), SO2 (µg/m³), CO (mg/m³), O3 (µg/m³)
 */
export const BREAKPOINTS = {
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
  sulphur_dioxide: [
    { lowC: 0, highC: 40, lowI: 0, highI: 50 },
    { lowC: 41, highC: 80, lowI: 51, highI: 100 },
    { lowC: 81, highC: 380, lowI: 101, highI: 200 },
    { lowC: 381, highC: 800, lowI: 201, highI: 300 },
    { lowC: 801, highC: 1600, lowI: 301, highI: 400 },
    { lowC: 1601, highC: 2100, lowI: 401, highI: 500 },
  ],
  ozone: [
    { lowC: 0, highC: 50, lowI: 0, highI: 50 },
    { lowC: 51, highC: 100, lowI: 51, highI: 100 },
    { lowC: 101, highC: 168, lowI: 101, highI: 200 },
    { lowC: 169, highC: 208, lowI: 201, highI: 300 },
    { lowC: 209, highC: 748, lowI: 301, highI: 400 },
    { lowC: 749, highC: 1000, lowI: 401, highI: 500 },
  ],
  carbon_monoxide: [
    { lowC: 0, highC: 1.0, lowI: 0, highI: 50 },
    { lowC: 1.1, highC: 2.0, lowI: 51, highI: 100 },
    { lowC: 2.1, highC: 10.0, lowI: 101, highI: 200 },
    { lowC: 10.1, highC: 17.0, lowI: 201, highI: 300 },
    { lowC: 17.1, highC: 34.0, lowI: 301, highI: 400 },
    { lowC: 34.1, highC: 50.0, lowI: 401, highI: 500 },
  ],
};

/**
 * Calculates a single pollutant's sub-index using CPCB formula:
 * I = ((I_hi - I_lo) / (B_hi - B_lo)) * (C - B_lo) + I_lo
 */
export function calculateSubIndex(conc, pollutant) {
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

/**
 * Computes official CPCB NAQI from available pollutant concentrations.
 * Supports:
 * - hourlyData object with time arrays (e.g. from Open-Meteo)
 * - flat pollutant map: { pm2_5, pm10, nitrogen_dioxide, sulphur_dioxide, ozone, carbon_monoxide }
 */
export function calculateCpcbAqi(data, index = -1) {
  if (!data) return { aqi: null, category: 'Data Unavailable', color: '#64748b' };

  let pm25 = null;
  let pm10 = null;
  let no2 = null;
  let so2 = null;
  let o3 = null;
  let co = null;
  let fallbackAqi = null;

  // Case 1: hourlyData structure (with arrays)
  if (Array.isArray(data.time)) {
    const lastIdx = index >= 0 ? index : (data.time.length ? data.time.length - 1 : -1);
    if (lastIdx < 0) return { aqi: null, category: 'Data Unavailable', color: '#64748b' };

    pm25 = data.pm2_5?.[lastIdx];
    pm10 = data.pm10?.[lastIdx];
    no2 = data.nitrogen_dioxide?.[lastIdx];
    so2 = data.sulphur_dioxide?.[lastIdx];
    o3 = data.ozone?.[lastIdx];
    co = data.carbon_monoxide?.[lastIdx];
    fallbackAqi = data.us_aqi?.[lastIdx];
  } else {
    // Case 2: flat dictionary of current values
    pm25 = data.pm2_5 ?? data.pm25;
    pm10 = data.pm10;
    no2 = data.nitrogen_dioxide ?? data.no2;
    so2 = data.sulphur_dioxide ?? data.so2;
    o3 = data.ozone ?? data.o3;
    co = data.carbon_monoxide ?? data.co;
    fallbackAqi = data.us_aqi ?? data.aqi;
  }

  const subMap = {
    pm2_5: calculateSubIndex(pm25, 'pm2_5'),
    pm10: calculateSubIndex(pm10, 'pm10'),
    nitrogen_dioxide: calculateSubIndex(no2, 'nitrogen_dioxide'),
    sulphur_dioxide: calculateSubIndex(so2, 'sulphur_dioxide'),
    ozone: calculateSubIndex(o3, 'ozone'),
    carbon_monoxide: calculateSubIndex(co, 'carbon_monoxide'),
  };

  const validEntries = Object.entries(subMap).filter(([, val]) => val != null);

  let prominentPollutant = null;
  let aqi = null;

  if (validEntries.length > 0) {
    validEntries.sort((a, b) => b[1] - a[1]);
    prominentPollutant = validEntries[0][0];
    aqi = validEntries[0][1];
  } else if (fallbackAqi != null && !isNaN(fallbackAqi)) {
    aqi = Math.round(fallbackAqi);
  }

  const categoryResult = getCpcbCategory(aqi);

  return {
    ...categoryResult,
    prominentPollutant,
    subIndices: subMap,
    pollutants: {
      pm2_5: pm25 != null ? Number(pm25.toFixed?.(1) ?? pm25) : null,
      pm10: pm10 != null ? Number(pm10.toFixed?.(1) ?? pm10) : null,
      nitrogen_dioxide: no2 != null ? Number(no2.toFixed?.(1) ?? no2) : null,
      sulphur_dioxide: so2 != null ? Number(so2.toFixed?.(1) ?? so2) : null,
      ozone: o3 != null ? Number(o3.toFixed?.(1) ?? o3) : null,
      carbon_monoxide: co != null ? Number(co.toFixed?.(1) ?? co) : null,
    },
  };
}
