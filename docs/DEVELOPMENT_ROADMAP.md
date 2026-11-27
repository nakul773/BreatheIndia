# Development Roadmap

The roadmap outlines past milestones and future work for **BreatheIndia**. It is organised into short‑term (completed), medium‑term, and long‑term phases.

## Completed Milestones (Sept 2024 – Mar 2025)
| Phase | Goal | Outcome |
|-------|------|---------|
| 1️⃣ Initial Scaffold | Set up React Vite + Tailwind, create dark‑theme UI. | Basic dashboard, static pages.
| 2️⃣ Delhi‑Only AQI | Integrate Open‑Meteo, display PM2.5/PM10 for Delhi. | Map shows markers, simple tooltip.
| 3️⃣ UI Polish | Dark glass‑morphism dropdowns, chatbot, responsive layout. | All UI components pass visual QA.
| 4️⃣ India‑Wide Upgrade | Expand location data, add state filter, all‑India view. | `LocationContext` now holds ~500 stations.
| 5️⃣ AI Insights | Add Gemini‑powered AQI explanation endpoint. | AI text shown in marker pop‑up.
| 6️⃣ Final Polish | Fix dropdown clipping, map freeze, accessibility. | Stable release for Hack2Skill.

## Medium‑Term Goals (Q2 2025 – Q4 2025)
- **Performance Optimisation** – cache Open‑Meteo responses (5‑min TTL) using `node-cache`.
- **Server‑less Backend** – migrate Express API to Vercel Serverless Functions.
- **Unit & E2E Tests** – increase coverage to 80 % (Cypress + Jest).
- **Internationalisation (i18n)** – add Hindi and English language support.
- **Accessibility Audit** – WCAG 2.1 compliance, screen‑reader labels.
- **Additional Pollutants** – include PM1, BC, UV index where available.

## Long‑Term Vision (2026+)
- **Real‑time Push** – WebSocket updates for live AQI streams.
- **Community Contributions** – allow users to submit new monitoring stations.
- **Mobile App** – React Native wrapper for iOS/Android.
- **Public API** – expose a read‑only NAQI API for third‑party developers.
- **Analytics Dashboard** – visualise trends over weeks/months.

---

### Roadmap Timeline (Mermaid)
```mermaid
gantt
    title BreatheIndia Development Timeline
    dateFormat  YYYY-MM-DD
    section Completed
    Scaffold               :done,    scaffold, 2024-09-01, 2024-09-15
    Delhi‑Only AQI        :done,    delhi,   2024-10-01, 2024-11-15
    UI Polish              :done,    ui,      2024-12-01, 2025-01-15
    India‑Wide Upgrade     :done,    india,   2025-02-01, 2025-03-15
    AI Insights            :done,    ai,      2025-04-01, 2025-05-15
    Final Polish           :done,    final,   2025-06-01, 2025-06-30
    
    section Future
    Performance Cache      :active,  cache,   2025-07-01, 2025-09-30
    Serverless Migration   :        serverless, after cache, 2025-10-01, 2025-12-31
    Test Coverage          :        tests, after serverless, 2026-01-01, 2026-03-31
    i18n & Accessibility  :        i18n, after tests, 2026-04-01, 2026-06-30
    Real‑time Push         :        ws, after i18n, 2026-07-01, 2026-12-31
```

---

*The roadmap is a living document; dates are indicative and may shift based on contributor availability.*