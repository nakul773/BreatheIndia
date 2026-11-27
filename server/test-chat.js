import dotenv from "dotenv";
import path from "path";
import fetch from "node-fetch";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, "..", ".env") });

const apiKey = process.env.GEMINI_API_KEY;

async function testChat() {
  const restUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key=${apiKey}`;
  const promptText = `You are Eco-Bot, air quality assistant for New Delhi, Delhi. Current AQI is 312. Answer in 2 sentences: What mask is best?`;
  
  console.log("Sending prompt to Gemini REST API...");
  const resp = await fetch(restUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: promptText }] }],
    }),
  });

  console.log("Status:", resp.status);
  const data = await resp.json();
  console.log("Data:", data.candidates?.[0]?.content?.parts?.[0]?.text);
}

testChat();
