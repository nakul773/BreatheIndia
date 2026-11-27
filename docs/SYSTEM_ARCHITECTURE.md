# System Architecture

**BreatheIndia** consists of three logical layers:

1. **Frontend (React/Vite)** – renders the UI, handles user interaction, manages state via React Context, and displays the map using **react‑leaflet**.
2. **Backend (Express)** – acts as a thin proxy for external data sources, performs CPCB NAQI conversion, and forwards AI requests to Google Gemini.
3. **External Services** –
   - **Open‑Meteo** (free AQI endpoint) – provides raw pollutant measurements.
   - **Google Gemini API** – generates natural‑language explanations.
   - **OpenStreetMap** tile server – supplies map tiles.

---

### Component Diagram (Mermaid)

```mermaid
flowchart TD
    User[User Browser] -->|HTTPS| FE[React Frontend (Vite)]
    FE -->|REST API| BE[Express Backend]
    BE -->|GET https://api.open-meteo.com| OM[Open‑Meteo]
    BE -->|POST Gemini request| Gemini[Google Gemini API]
    FE -->|Tile requests| OSM[OpenStreetMap Tiles]
    style User fill:#111,stroke:#fff,color:#fff
    style FE fill:#2d3748,stroke:#fff,color:#fff
    style BE fill:#4b5563,stroke:#fff,color:#fff
    style OM fill:#6b7280,stroke:#fff,color:#fff
    style Gemini fill:#6b7280,stroke:#fff,color:#fff
    style OSM fill:#6b7280,stroke:#fff,color:#fff
```

---

### Data Flow
1. **Location selection** updates the React Context.
2. Frontend requests AQI data from `/api/air-quality?lat=...&lon=...`.
3. Backend fetches raw data from Open‑Meteo, converts pollutants to **CPCB NAQI**, and returns JSON.
4. Frontend renders markers; clicking a marker triggers an AI request to `/api/ai/aqi-insight`.
5. Backend forwards the request to Gemini and returns the generated text.

---

### Deployment Diagram (Mermaid)

```mermaid
graph LR
    subgraph Vercel
        FE[Static Frontend] --> CDN[CDN Edge]
    end
    subgraph BackendHost
        BE[Express Server] --> DB[[No DB]]
    end
    User -->|HTTPS| CDN --> FE
    User -->|HTTPS| BE
    BE -->|External API| OM[Open‑Meteo]
    BE -->|External API| Gemini[Google Gemini]
    FE -->|Tile URLs| OSM[OpenStreetMap]
```

---

*All architecture details reflect the current repository state; no undocumented services are used.*