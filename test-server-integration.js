import fetch from "node-fetch";

async function testBackend() {
  console.log("=== Testing Backend Server Live Integration ===");
  const base = "http://localhost:5000";

  // 1. Health
  try {
    const res = await fetch(`${base}/api/health`);
    console.log("1. /api/health:", res.status, await res.json());
  } catch (e) {
    console.log("1. /api/health failed:", e.message);
  }

  // 2. Air Quality for New Delhi, Delhi (28.6491, 77.0549)
  try {
    const res = await fetch(`${base}/api/air-quality?lat=28.6491&lon=77.0549`);
    const data = await res.json();
    console.log("2. /api/air-quality (Delhi):", res.status, {
      latitude: data.latitude,
      longitude: data.longitude,
      currentAqi: data.hourly?.us_aqi?.at(-1),
      currentPm25: data.hourly?.pm2_5?.at(-1),
      currentPm10: data.hourly?.pm10?.at(-1),
      time: data.hourly?.time?.at(-1),
    });
  } catch (e) {
    console.log("2. /api/air-quality failed:", e.message);
  }

  // 3. AI Chatbot
  try {
    const res = await fetch(`${base}/api/ai/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: "What mask should I wear in New Delhi right now?",
        aqi: 312,
        location: "New Delhi, Delhi",
      }),
    });
    console.log("3. /api/ai/chat:", res.status, await res.json());
  } catch (e) {
    console.log("3. /api/ai/chat failed:", e.message);
  }
}

testBackend();
