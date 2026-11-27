# AQI Methodology (CPCB NAQI)

**BreatheIndia** uses the official **National Air Quality Index (NAQI)** defined by the **Central Pollution Control Board (CPCB)** of India. The index consolidates multiple pollutants into a single value that reflects overall air‑quality health risk.

## Pollutants Considered
| Pollutant | Unit | Typical Sensors Used |
|-----------|------|----------------------|
| **PM2.5** | µg/m³ | Optical particle counter |
| **PM10**  | µg/m³ | Optical particle counter |
| **O₃**    | ppb  | UV absorption |
| **NO₂**   | ppb  | Chemiluminescence |
| **SO₂**   | ppb  | UV fluorescence |
| **CO**    | ppm  | Infrared absorption |

The backend currently receives **PM2.5** and **PM10** from the **Open‑Meteo** air‑quality endpoint. The other pollutants are fetched when available but are optional for the NAQI calculation.

## Break‑point Tables (CPCB)
### PM2.5 (µg/m³)
| AQI Category | Range (µg/m³) |
|--------------|---------------|
| Good | 0 – 30 |
| Satisfactory | 31 – 60 |
| Moderate | 61 – 90 |
| Poor | 91 – 120 |
| Very Poor | 121 – 250 |
| Severe | 251 – 500 |

### PM10 (µg/m³)
| AQI Category | Range (µg/m³) |
|--------------|---------------|
| Good | 0 – 50 |
| Satisfactory | 51 – 100 |
| Moderate | 101 – 250 |
| Poor | 251 – 350 |
| Very Poor | 351 – 430 |
| Severe | 431 – 1000 |

*Other pollutants have analogous tables that are currently unused because Open‑Meteo does not provide them for all stations.

## Computation Steps (implemented in `utils/cpcbNaqi.js`)
1. **Collect pollutant concentrations** for the selected station.
2. **Calculate individual sub‑indices** using the linear interpolation formula:
   ```
   subIndex = ((Ihi - Ilo) / (Chi - Clo)) * (C - Clo) + Ilo
   ```
   where `C` is the concentration, `Clo/Chi` are the breakpoint lower/upper limits, and `Ilo/Ihi` are the corresponding AQI limits.
3. **Take the maximum sub‑index** as the overall NAQI value (the worst‑pollutant principle).
4. **Determine the category** based on the NAQI value using the table below.

## NAQI Categories & Colours (used for map markers)
| Category | NAQI Range | Colour (Hex) |
|----------|------------|--------------|
| Good | 0 – 50 | `#009933` (green) |
| Satisfactory | 51 – 100 | `#FFDE33` (yellow) |
| Moderate | 101 – 200 | `#FF9933` (orange) |
| Poor | 201 – 300 | `#CC0033` (red) |
| Very Poor | 301 – 400 | `#660099` (purple) |
| Severe | 401 – 500 | `#7E0023` (maroon) |

These colours are applied to Leaflet markers and the legend displayed on the map.

## Limitations & Future Work
- **Data Gaps** – Open‑Meteo does not provide O₃, NO₂, SO₂, CO for many Indian stations; the NAQI will be based solely on PM2.5/PM10 in those cases.
- **Station Coverage** – The current static list (`utils/indiaStations.js`) includes ~500 stations; expanding it requires adding new coordinates.
- **Realtime Updates** – The backend currently pulls data on each client request; caching (e.g., 5‑minute TTL) will reduce load and improve latency.

---

*All calculations are performed client‑side‑free of proprietary libraries to keep the project fully open source.*