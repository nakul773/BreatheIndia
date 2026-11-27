# API Documentation

This document describes the public REST API provided by the **Express** backend (`server/`). All endpoints are prefixed with `/api`.

## Base URL
```
http://localhost:3001/api
```

## Endpoints
| Method | Path | Description | Query / Body | Example Response |
|--------|------|-------------|--------------|------------------|
| **GET** | `/air-quality` | Retrieves the latest AQI data for a given latitude/longitude. | `lat` (float) – required<br>`lon` (float) – required | ```json { "location": "New Delhi", "coordinates": {"lat":28.6139,"lon":77.2090}, "aqi": 132, "category": "Moderate", "pm25": 57.2, "pm10": 82.1, "timestamp": "2025-08-01T06:00:00Z" }``` |
| **GET** | `/stations` | Returns the static list of Indian monitoring stations used by the UI. | – | ```json [{"id":"delhi-cp-1","city":"New Delhi","state":"Delhi","lat":28.6139,"lon":77.2090}, …]``` |
| **POST** | `/ai/aqi-insight` | Generates a natural‑language explanation for a given AQI payload using Google Gemini. | JSON body: `{ "aqi": 132, "category": "Moderate", "pm25": 57.2, "pm10": 82.1, "city": "New Delhi" }` | ```json { "insight": "The air quality in New Delhi is moderate today, with PM2.5 at 57 μg/m³. Sensitive groups should consider limiting prolonged outdoor exertion..." }``` |
| **GET** | `/health` | Simple health‑check endpoint used by deployment platforms. | – | ```json { "status": "ok", "uptime": 12345 }``` |

## Error Handling
- All error responses use HTTP status codes ≥400 and a JSON body:
```json
{ "error": "Message describing the problem" }
```
- Common errors:
  - **400 Bad Request** – missing or invalid query parameters.
  - **502 Bad Gateway** – external service (Open‑Meteo or Gemini) unreachable.
  - **500 Internal Server Error** – unexpected server exception.

## CORS
The server enables CORS for the origin defined in `FRONTEND_ORIGIN` (default `http://localhost:5173`). Production deployments should set this to the actual frontend URL.

---

*The API surface reflects the code in `server/src/routes/*.js`. No hidden endpoints exist.*