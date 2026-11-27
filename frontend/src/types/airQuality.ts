export interface AirQualityResponse {
  latitude: number;
  longitude: number;
  generationtime_ms: number;
  hourly: {
    time: string[]; // ISO timestamps
    pm2_5: (number | null)[];
    pm10: (number | null)[];
    nitrogen_dioxide: (number | null)[];
    carbon_monoxide: (number | null)[];
    ozone: (number | null)[];
  };
}

/** Simplified current snapshot (last available hour) */
export interface AirQualitySnapshot {
  time: string;
  pm2_5: number | null;
  pm10: number | null;
  no2: number | null;
  co: number | null;
  o3: number | null;
}
