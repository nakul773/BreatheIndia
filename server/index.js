import express from "express";
import fetch from "node-fetch";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import path from "path";
import { fileURLToPath } from "url";
import { createAqiService, RateLimitError } from "./aqiService.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from server directory first, fallback to root .env
dotenv.config({ path: path.resolve(__dirname, ".env") });
dotenv.config({ path: path.resolve(__dirname, "..", ".env") });

const app = express();

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without origin (like mobile apps, curl, server-to-server)
      if (!origin) return callback(null, true);

      // Allow localhost on any port
      if (/^http:\/\/localhost(:\d+)?$/.test(origin) || /^http:\/\/127\.0\.0\.1(:\d+)?$/.test(origin)) {
        return callback(null, true);
      }

      // Allow configured FRONTEND_ORIGIN (e.g. from Render dashboard)
      const allowedOrigin = process.env.FRONTEND_ORIGIN?.trim()?.replace(/\/+$/, "");
      if (allowedOrigin && origin.replace(/\/+$/, "") === allowedOrigin) {
        return callback(null, true);
      }

      // Allow Vercel preview and production domains (.vercel.app)
      if (/\.vercel\.app$/.test(origin)) {
        return callback(null, true);
      }

      // Fallback for public API consumers
      callback(null, true);
    },
    credentials: true,
  })
);
app.use(express.json());

// Initialize Gemini AI client
const apiKey = process.env.GEMINI_API_KEY;
let ai = null;
if (apiKey) {
  try {
    ai = new GoogleGenAI({ apiKey });
    console.log("✅ Google GenAI SDK initialized.");
  } catch (err) {
    console.warn("⚠️ Failed to initialize Google GenAI SDK:", err.message);
  }
} else {
  console.warn("⚠️ GEMINI_API_KEY not found in environment variables.");
}

const aqiService = createAqiService();

// 1. Health Endpoint
app.get("/api/health", (req, res) => {
  res.json({
    status: "online",
    service: "Urban Air Quality Assistant API - India NAQI Platform",
    defaultLocation: "New Delhi, Delhi",
    coverage: "Pan-India National Coverage (All States & UTs)",
    standard: "CPCB NAQI (India)",
    aiConfigured: !!apiKey,
    aqiCache: aqiService.getStats(),
    timestamp: new Date().toISOString(),
  });
});

// 2. India Nationwide Locations Registry & Search
const NATIONAL_LOCATIONS = [
  // Delhi NCR
  { name: "New Delhi (Central)", city: "New Delhi", state: "Delhi", lat: 28.6315, lon: 77.2167, default: true },
  { name: "Anand Vihar", city: "Delhi", state: "Delhi", lat: 28.6469, lon: 77.3160 },
  { name: "Punjabi Bagh", city: "Delhi", state: "Delhi", lat: 28.6725, lon: 77.1264 },
  { name: "ITO", city: "Delhi", state: "Delhi", lat: 28.6289, lon: 77.2407 },
  { name: "R.K. Puram", city: "Delhi", state: "Delhi", lat: 28.5660, lon: 77.1767 },
  { name: "Noida Sector 62", city: "Noida", state: "Uttar Pradesh", lat: 28.6271, lon: 77.3653 },
  { name: "Gurugram Cyber Hub", city: "Gurugram", state: "Punjab & Haryana", lat: 28.4595, lon: 77.0266 },

  // Maharashtra
  { name: "Bandra Kurla Complex (BKC)", city: "Mumbai", state: "Maharashtra", lat: 19.0657, lon: 72.8687 },
  { name: "Colaba", city: "Mumbai", state: "Maharashtra", lat: 18.9067, lon: 72.8147 },
  { name: "Borivali East", city: "Mumbai", state: "Maharashtra", lat: 19.2288, lon: 72.8541 },
  { name: "Shivajinagar", city: "Pune", state: "Maharashtra", lat: 18.5314, lon: 73.8446 },
  { name: "Civil Lines", city: "Nagpur", state: "Maharashtra", lat: 21.1458, lon: 79.0882 },

  // Karnataka
  { name: "BTM Layout", city: "Bengaluru", state: "Karnataka", lat: 12.9166, lon: 77.6101 },
  { name: "City Railway Station", city: "Bengaluru", state: "Karnataka", lat: 12.9784, lon: 77.5694 },
  { name: "Whitefield IT Zone", city: "Bengaluru", state: "Karnataka", lat: 12.9698, lon: 77.7500 },
  { name: "Hebbal", city: "Mysuru", state: "Karnataka", lat: 12.3556, lon: 76.6025 },

  // Tamil Nadu
  { name: "Alandur Bus Depot", city: "Chennai", state: "Tamil Nadu", lat: 13.0034, lon: 80.2016 },
  { name: "Manali", city: "Chennai", state: "Tamil Nadu", lat: 13.1667, lon: 80.2667 },
  { name: "SIDCO Kurichi", city: "Coimbatore", state: "Tamil Nadu", lat: 10.9575, lon: 76.9686 },

  // Telangana
  { name: "Sanathnagar", city: "Hyderabad", state: "Telangana", lat: 17.4563, lon: 78.4439 },
  { name: "HITEC City", city: "Hyderabad", state: "Telangana", lat: 17.4474, lon: 78.3762 },

  // West Bengal
  { name: "Victoria Memorial", city: "Kolkata", state: "West Bengal", lat: 22.5448, lon: 88.3426 },
  { name: "Jadavpur", city: "Kolkata", state: "West Bengal", lat: 22.4989, lon: 88.3718 },
  { name: "Ghusuri", city: "Howrah", state: "West Bengal", lat: 22.6083, lon: 88.3512 },

  // Uttar Pradesh
  { name: "Lalbagh", city: "Lucknow", state: "Uttar Pradesh", lat: 26.8467, lon: 80.9462 },
  { name: "Nehru Nagar", city: "Kanpur", state: "Uttar Pradesh", lat: 26.4716, lon: 80.3340 },
  { name: "BHU Campus", city: "Varanasi", state: "Uttar Pradesh", lat: 25.2677, lon: 82.9913 },

  // Gujarat
  { name: "Maninagar", city: "Ahmedabad", state: "Gujarat", lat: 22.9984, lon: 72.6033 },
  { name: "Limbayat", city: "Surat", state: "Gujarat", lat: 21.1833, lon: 72.8667 },

  // Rajasthan
  { name: "Adarsh Nagar", city: "Jaipur", state: "Rajasthan", lat: 26.9038, lon: 75.8364 },
  { name: "Soorsagar", city: "Jodhpur", state: "Rajasthan", lat: 26.3117, lon: 73.0033 },

  // Other Capitals & Key Centers
  { name: "Sector 22", city: "Chandigarh", state: "Punjab & Haryana", lat: 30.7333, lon: 76.7794 },
  { name: "T.T. Nagar", city: "Bhopal", state: "Madhya Pradesh", lat: 23.2333, lon: 77.4000 },
  { name: "Chhoti Gwaltoli", city: "Indore", state: "Madhya Pradesh", lat: 22.7196, lon: 75.8577 },
  { name: "Muradpur", city: "Patna", state: "Bihar", lat: 25.6186, lon: 85.1706 },
  { name: "Vyttila Hub", city: "Kochi", state: "Kerala", lat: 9.9676, lon: 76.3197 },
  { name: "Patia IT Hub", city: "Bhubaneswar", state: "Odisha", lat: 20.3588, lon: 85.8164 },
  { name: "Panbazar", city: "Guwahati", state: "Assam", lat: 26.1862, lon: 91.7454 },
  { name: "Clock Tower", city: "Dehradun", state: "Uttarakhand", lat: 30.3256, lon: 78.0436 },
  { name: "Lal Chowk", city: "Srinagar", state: "Jammu & Kashmir", lat: 34.0725, lon: 74.8089 },
  { name: "Patto Plaza", city: "Panaji", state: "Goa", lat: 15.4909, lon: 73.8278 },
];

app.get("/api/locations", (req, res) => {
  const q = (req.query.q || "").toLowerCase().trim();
  const state = (req.query.state || "").toLowerCase().trim();

  let filtered = NATIONAL_LOCATIONS;
  if (state && state !== "all" && state !== "all india") {
    filtered = filtered.filter((l) => l.state.toLowerCase() === state);
  }
  if (q) {
    filtered = filtered.filter(
      (l) =>
        l.name.toLowerCase().includes(q) ||
        l.city.toLowerCase().includes(q) ||
        l.state.toLowerCase().includes(q)
    );
  }

  res.json({
    primary: NATIONAL_LOCATIONS[0],
    total: filtered.length,
    locations: filtered,
  });
});

// 3. Live Air Quality Proxy via Open-Meteo (with 10-min cache, in-flight dedup & 429 handling)
app.get("/api/air-quality", async (req, res) => {
  const lat = Number.isFinite(parseFloat(req.query.lat)) ? parseFloat(req.query.lat) : 28.6491;
  const lon = Number.isFinite(parseFloat(req.query.lon)) ? parseFloat(req.query.lon) : 77.0549;
  const forceRefresh = req.query.refresh === "true" || req.query.refresh === "1";

  try {
    const result = await aqiService.getAirQuality({
      lat,
      lon,
      mode: "air-quality",
      forceRefresh,
    });
    res.set("X-Cache", result.cacheHeader);
    if (result.payload?._cache?.fetchedAt) {
      res.set("X-Cache-Timestamp", result.payload._cache.fetchedAt);
    }
    return res.status(result.status).json(result.payload);
  } catch (err) {
    if (err instanceof RateLimitError) {
      console.warn(`[API /air-quality] Rate limited for (${lat}, ${lon}): ${err.message}`);
      res.set("Retry-After", String(err.retryAfterSeconds));
      return res.status(429).json({
        error: "Air quality data is temporarily rate-limited. Please try again shortly.",
        details: err.message,
        code: "UPSTREAM_RATE_LIMITED",
        retryAfterSeconds: err.retryAfterSeconds,
        location: req.query.location || `${lat}, ${lon}`,
      });
    }
    console.error("[API /air-quality] Proxy error:", err.message);
    return res.status(502).json({
      error: "Failed to retrieve live air quality data",
      details: err.message,
      location: req.query.location || `${lat}, ${lon}`,
    });
  }
});

// 3b. Throttled Batch Air Quality Endpoint for Map Stations
app.post("/api/air-quality/batch", async (req, res) => {
  const stations = Array.isArray(req.body?.stations) ? req.body.stations.slice(0, 20) : [];
  if (stations.length === 0) {
    return res.status(400).json({ error: "stations array is required." });
  }

  const results = {};
  let rateLimited = false;
  let retryAfterSeconds = null;
  const CONCURRENCY = 2;

  for (let i = 0; i < stations.length; i += CONCURRENCY) {
    if (rateLimited) break;
    const chunk = stations.slice(i, i + CONCURRENCY);
    await Promise.all(
      chunk.map(async (st) => {
        if (!st?.id || typeof st.lat !== "number" || typeof st.lon !== "number") return;
        try {
          const r = await aqiService.getAirQuality({
            lat: st.lat,
            lon: st.lon,
            mode: "air-quality",
            forceRefresh: false,
          });
          results[st.id] = r.payload;
        } catch (err) {
          if (err instanceof RateLimitError) {
            rateLimited = true;
            retryAfterSeconds = err.retryAfterSeconds;
            results[st.id] = {
              error: err.message,
              rateLimited: true,
              retryAfterSeconds: err.retryAfterSeconds,
            };
          } else {
            results[st.id] = { error: err.message };
          }
        }
      })
    );
  }

  return res.status(rateLimited && Object.values(results).every((v) => v?.rateLimited) ? 429 : 200).json({
    results,
    rateLimited,
    retryAfterSeconds,
  });
});

// 4. Live AQI Dashboard Proxy (cached & deduplicated)
app.get("/api/aqi-dashboard", async (req, res) => {
  const lat = Number.isFinite(parseFloat(req.query.lat)) ? parseFloat(req.query.lat) : 28.6491;
  const lon = Number.isFinite(parseFloat(req.query.lon)) ? parseFloat(req.query.lon) : 77.0549;
  const forceRefresh = req.query.refresh === "true" || req.query.refresh === "1";

  try {
    const result = await aqiService.getAirQuality({
      lat,
      lon,
      mode: "dashboard",
      forceRefresh,
    });
    res.set("X-Cache", result.cacheHeader);
    if (result.payload?._cache?.fetchedAt) {
      res.set("X-Cache-Timestamp", result.payload._cache.fetchedAt);
    }
    return res.status(result.status).json(result.payload);
  } catch (err) {
    if (err instanceof RateLimitError) {
      console.warn(`[API /aqi-dashboard] Rate limited for (${lat}, ${lon}): ${err.message}`);
      res.set("Retry-After", String(err.retryAfterSeconds));
      return res.status(429).json({
        error: "Air quality dashboard data is temporarily rate-limited. Please try again shortly.",
        details: err.message,
        code: "UPSTREAM_RATE_LIMITED",
        retryAfterSeconds: err.retryAfterSeconds,
      });
    }
    console.error("[API /aqi-dashboard] Proxy error:", err.message);
    return res.status(502).json({ error: "Failed to retrieve AQI dashboard data", details: err.message });
  }
});

// Helper for calling Gemini with reliable model fallback chain
const GEMINI_MODELS = [
  "gemini-flash-lite-latest",
  "gemini-3.1-flash-lite",
  "gemini-3.5-flash",
  "gemini-3.8-flash",
  "gemini-flash-latest",
];

async function generateGeminiContent(promptText) {
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured.");
  }

  let lastError = null;

  for (const model of GEMINI_MODELS) {
    // 1. Try SDK if available
    if (ai?.models) {
      try {
        const result = await ai.models.generateContent({
          model,
          contents: promptText,
        });
        if (result?.text) return result.text;
      } catch (sdkErr) {
        // Continue to REST or next model
      }
    }

    // 2. Direct REST call
    try {
      const restUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
      const resp = await fetch(restUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: promptText }] }],
        }),
      });

      if (resp.ok) {
        const data = await resp.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) return text;
      } else {
        const errBody = await resp.json().catch(() => ({}));
        lastError = new Error(errBody.error?.message || `Model ${model} returned ${resp.status}`);
      }
    } catch (fetchErr) {
      lastError = fetchErr;
    }
  }

  throw lastError || new Error("All Gemini models were unavailable.");
}

// 5. AI Tips Endpoint
app.post("/api/ai/tips", async (req, res) => {
  const { location = "New Delhi, Delhi", pm25 = 180, aqi = 260, category = "Poor", lifestyle = "General" } = req.body;

  try {
    const prompt = `You are Eco-Bot, the expert National Air Quality Assistant for India.
The user is located in: "${location}".
Their routine/lifestyle: "${lifestyle}".
Current CPCB NAQI for ${location}: AQI is ${aqi} (${category}), PM2.5 is ${pm25} µg/m³.
Provide 3 highly practical, bulleted air quality recommendations tailored specifically to ${location}'s context:
1. Outdoor exposure, masking timing, and morning/evening precautions
2. Indoor HEPA filtration, ventilation, and window management
3. Sustainable low-emission transit choices relevant to ${location} (e.g. Metro, cycling, local trains, EVs)
Keep it direct, actionable, under 140 words using India's CPCB NAQI guidelines.`;

    const recommendation = await generateGeminiContent(prompt);
    res.json({ recommendation, source: "gemini-3.5-flash", aqi, location });
  } catch (err) {
    console.error("AI Tips Error:", err.message);
    const fallback = `• For AQI ${aqi} (${category}) in ${location}, wear an N95 respirator during peak traffic and morning smog hours.\n• Run indoor HEPA air purifiers in bedrooms and keep windows closed during high-pollution hours.\n• Choose electrified public transit (metro, local train, or electric bus) to curb roadside emissions.`;
    res.json({ recommendation: fallback, source: "eco-bot-rule-engine", warning: err.message, aqi, location });
  }
});

// 6. AI Interactive Chat Assistant
app.post("/api/ai/chat", async (req, res) => {
  const { message, aqi = 260, location = "New Delhi, Delhi", history = [] } = req.body;

  if (!message || typeof message !== "string") {
    return res.status(400).json({ error: "Message is required." });
  }

  const systemContext = `You are "Eco-Bot", the authoritative, friendly National Air Quality AI Assistant for India.
You provide real-time guidance across all Indian states, cities, and union territories (e.g., Delhi NCR, Mumbai, Bengaluru, Chennai, Kolkata, Hyderabad, Pune, Ahmedabad, Lucknow, Jaipur, etc.).
Current selected location: ${location}. Live CPCB NAQI reading: ${aqi}.
Use the official Indian CPCB National Air Quality Index (NAQI) categories (Good: 0-50, Satisfactory: 51-100, Moderate: 101-200, Poor: 201-300, Very Poor: 301-400, Severe: 401-500).
Provide concise, clear, and scientifically sound responses. Use bullet points where appropriate.`;

  try {
    let conversationPrompt = systemContext + "\n\n";
    if (Array.isArray(history) && history.length > 0) {
      history.slice(-6).forEach((h) => {
        conversationPrompt += `${h.role === "user" ? "User" : "Eco-Bot"}: ${h.text}\n`;
      });
    }
    conversationPrompt += `User: ${message}\nEco-Bot:`;

    const reply = await generateGeminiContent(conversationPrompt);
    res.json({ reply, source: "gemini-3.5-flash", aqi, location });
  } catch (err) {
    console.error("AI Chat Error:", err.message);
    let fallbackReply = `In ${location} at current CPCB AQI ${aqi}: Ensure you wear an N95 mask outside, keep windows sealed during peak smog, and run indoor HEPA purifiers.`;
    const q = message.toLowerCase();
    if (q.includes("mask") || q.includes("n95")) {
      fallbackReply = `At CPCB AQI ${aqi} in ${location}, cloth masks cannot trap fine PM2.5. Wear a certified N95, KN95, or FFP2 respirator with a tight nose seal for outdoor transit.`;
    } else if (q.includes("mumbai") || q.includes("bengaluru") || q.includes("chennai") || q.includes("kolkata")) {
      fallbackReply = `Across Indian coastal and inland cities like Mumbai, Bengaluru, and Kolkata, humidity and coastal breezes modulate air quality, but vehicular soot and construction dust require N95 protection when AQI exceeds 200.`;
    } else if (q.includes("run") || q.includes("exercise") || q.includes("jog")) {
      fallbackReply = aqi > 150
        ? `⚠️ At AQI ${aqi} in ${location}, outdoor running or vigorous cardio is discouraged. Deep breathing pulls fine particles into lung alveoli. Switch to indoor exercise.`
        : `Outdoor exercise is acceptable right now in ${location}, but sensitive individuals should monitor respiratory symptoms.`;
    } else if (q.includes("plant") || q.includes("indoor")) {
      fallbackReply = `Top indoor air-purifying plants for Indian homes: 1) Snake Plant (releases night oxygen), 2) Areca Palm (humidifies & traps VOCs), and 3) Spider Plant. Combine with a HEPA air purifier for fine particulate filtration.`;
    } else if (q.includes("pm2.5") || q.includes("what is")) {
      fallbackReply = `PM2.5 represents microscopic combustion particles under 2.5 micrometers. In Indian urban corridors, vehicular exhaust, road dust, and biomass burning are major sources.`;
    }

    res.json({ reply: fallbackReply, source: "eco-bot-fallback", warning: err.message, aqi, location });
  }
});

const PORT = process.env.PORT || 5000;
const isTestEnv = process.env.NODE_ENV === "test" || process.env.npm_lifecycle_event === "test" || process.argv.includes("--test");
if (!isTestEnv) {
  app.listen(PORT, () => {
    console.log(`🚀 Urban Air Quality Assistant Server listening on http://localhost:${PORT}`);
    console.log(`📍 Primary Location: New Delhi, Delhi (28.6491° N, 77.0549° E)`);
  });
}

export default app;
export { app, aqiService };
