# BreatheIndia – AI‑Powered National Air Quality Assistant

**BreatheIndia** (formerly *Urban Air Quality Assistant – Challenge 6*) is a full‑stack web application that provides real‑time air‑quality information across India. It combines AI‑driven insights (via Google Gemini), a public AQI data source (Open‑Meteo) processed with the official CPCB NAQI methodology, and an interactive map built with **React‑Leaflet** and **OpenStreetMap**.

### Project Overview
Air pollution is one of the most pressing health challenges in India, affecting millions daily. Existing services either rely on paid APIs, provide limited geographic coverage, or lack an intuitive visual interface. **BreatheIndia** addresses these gaps by delivering a **nation‑wide, free, and open‑source** solution that visualises real‑time AQI data, offers AI‑generated health advice, and presents the information on a responsive dark‑theme map. The platform is designed for anyone—from casual citizens to policy makers—to quickly understand air quality conditions across any Indian state or city, without needing any proprietary services or API keys.

---

## Table of Contents
- [Project Overview](docs/PROJECT_OVERVIEW.md)
- [System Architecture](docs/SYSTEM_ARCHITECTURE.md)
- [Technology Stack](#technology-stack)
- [Features](#features)
- [Installation & Setup](#installation--setup)
- [Usage](#usage)
- [API Documentation](docs/API_DOCUMENTATION.md)
- [AQI Methodology](docs/AQI_METHODOLOGY.md)
- [Testing Report](docs/TESTING_REPORT.md)
- [Development Roadmap](docs/DEVELOPMENT_ROADMAP.md)
- [Error History & Solutions](docs/ERROR_HISTORY_AND_SOLUTIONS.md)
- [Deployment Guide](docs/DEPLOYMENT_GUIDE.md)
- [Security Considerations](docs/SECURITY.md)
- [Contributing](CONTRIBUTING.md)
- [Future Roadmap](docs/FUTURE_ROADMAP.md)
- [Hack2Skill Submission](docs/HACK2SKILL_SUBMISSION.md)
- [LinkedIn Announcement](docs/LINKEDIN_POST.md)

---

## Technology Stack
| Layer | Technology | Reason |
|-------|------------|--------|
| Front‑end | **React 18** (Vite) + **TailwindCSS** | Fast hot‑module reloading, utility‑first styling, dark‑theme support |
| Map | **react‑leaflet** + **leaflet** (v1.9) + **OpenStreetMap** tiles | Free, fully open source, no API key required |
| State Management | React Context + custom hooks | Simple shared state for location & AQI data |
| Backend | **Node.js (ESM)** + **Express** | Lightweight REST API proxy, easy to deploy |
| AI Integration | **Google Gemini SDK** (via `/api/ai/*`) | Provides natural‑language explanations of AQI trends |
| AQI Data Source | **Open‑Meteo** (air‑quality endpoint) | Public, no auth, provides PM2.5/PM10 etc. |
| AQI Classification | **CPCB NAQI** (implemented in `utils/cpcbNaqi.js`) | Aligns with official Indian standards |
| CI / Deployment | Vercel (frontend) + Vercel/Heroku/Render for backend | Server‑less static hosting, easy env‑var handling |

---

## Features
- **Nation‑wide AQI map** with colour‑coded markers per CPCB NAQI categories.
- Interactive controls: state/region filter, city selector, “All India” / “My City” shortcuts.
- Real‑time AQI data (PM2.5, PM10, O₃, NO₂, SO₂, CO) with tool‑tips.
- AI‑generated insights and health advice via Gemini.
- Dark‑glassmorphism UI consistent across dashboard, dropdowns, and chatbot.
- Responsive design – works on desktop, tablet, and mobile.
- Fully client‑side localisation of map tiles (OpenStreetMap) – no Google Maps keys.
- Comprehensive unit and integration tests for API routes and map rendering.

---

## Installation & Setup
1. **Prerequisites** – Node.js (>=18) and npm (or pnpm).
2. Clone the repository:
   ```bash
   git clone <repo‑url>
   cd "c:\Users\Acer\Desktop\hack 2 projects\challenge 6"
   ```
3. Install dependencies (frontend & backend share the same `node_modules`):
   ```bash
   npm install
   ```
4. Create a `.env` file from the example:
   ```bash
   cp .env.example .env
   ```
   Fill in the required values (see `.env.example`).
5. Run the development servers:
   ```bash
   # Front‑end (Vite)
   npm --prefix client run dev
   # Backend (Express)
   npm --prefix server run dev
   ```
   The UI will be reachable at `http://localhost:5173` and the API at `http://localhost:3001`.

---

## Usage
- Open the application in a browser.
- Use the **location dropdown** to select a state/region or a specific monitoring station.
- Click any marker on the map to view detailed AQI, PM2.5, PM10 values and an AI‑generated health recommendation.
- Toggle **“My City”** to automatically centre the map on the user’s geolocation (browser permission required).
- Switch between **All India** and individual states using the filter buttons.

---

## License
This project is released under the **MIT License**.

---

## Contact
- **Author**: *[Your Name]*
- **GitHub**: https://github.com/your‑username/breatheindia
- **Email**: your.email@example.com
