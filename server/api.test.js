import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import net from "node:net";
import { app } from "./index.js";

// Helper to simulate an Express request using genuine Node.js http IncomingMessage & ServerResponse
function mockRequest(app, { method = "GET", url = "/", body = null, headers = {} } = {}) {
  return new Promise((resolve) => {
    const jsonStr = body ? JSON.stringify(body) : "";
    const reqHeaders = {
      host: "localhost",
      "content-type": "application/json",
      ...headers,
    };
    if (body) {
      reqHeaders["content-length"] = Buffer.byteLength(jsonStr);
    }

    const socket = new net.Socket();
    socket._writeGeneric = (_writev, _data, _encoding, cb) => {
      if (typeof cb === "function") cb();
    };
    socket._write = (_chunk, _encoding, cb) => {
      if (typeof cb === "function") cb();
    };
    socket.destroy = () => socket;

    const req = new http.IncomingMessage(socket);
    req.method = method;
    req.url = url;
    req.headers = reqHeaders;

    const res = new http.ServerResponse(req);
    res.assignSocket(socket);

    let responseBody = "";

    const originalWrite = res.write;
    res.write = function (chunk, ...args) {
      if (chunk) responseBody += chunk.toString();
      return originalWrite.apply(res, [chunk, ...args]);
    };

    const originalEnd = res.end;
    res.end = function (chunk, ...args) {
      if (chunk) responseBody += chunk.toString();
      let parsed = null;
      try {
        parsed = JSON.parse(responseBody);
      } catch {
        parsed = responseBody;
      }
      resolve({
        status: res.statusCode,
        headers: res.getHeaders(),
        body: parsed,
        text: responseBody,
      });
      return originalEnd.apply(res, [chunk, ...args]);
    };

    app.handle(req, res);

    if (body) {
      req.push(Buffer.from(jsonStr));
    }
    req.push(null);
  });
}

test("GET /api/health returns 200 with online status and NAQI standard", async () => {
  const res = await mockRequest(app, { method: "GET", url: "/api/health" });
  assert.equal(res.status, 200);
  assert.equal(res.body.status, "online");
  assert.equal(res.body.standard, "CPCB NAQI (India)");
  assert.ok(res.body.aqiCache, "Health check should report cache stats");
});

test("GET /api/locations returns filtered and searched Indian monitoring locations", async () => {
  const allRes = await mockRequest(app, { method: "GET", url: "/api/locations" });
  assert.equal(allRes.status, 200);
  assert.ok(allRes.body.total > 20, "Should contain comprehensive Indian locations");

  // Filter by state
  const mhRes = await mockRequest(app, { method: "GET", url: "/api/locations?state=Maharashtra" });
  assert.equal(mhRes.status, 200);
  assert.ok(mhRes.body.locations.every((l) => l.state.toLowerCase() === "maharashtra"));

  // Search query
  const qRes = await mockRequest(app, { method: "GET", url: "/api/locations?q=bengaluru" });
  assert.equal(qRes.status, 200);
  assert.ok(qRes.body.total >= 1);
});

test("POST /api/ai/tips provides structured location-specific clean air advice", async () => {
  const res = await mockRequest(app, {
    method: "POST",
    url: "/api/ai/tips",
    body: {
      location: "Connaught Place, New Delhi",
      pm25: 180,
      aqi: 260,
      category: "Poor",
      lifestyle: "Morning Runner",
    },
  });
  assert.equal(res.status, 200);
  assert.ok(res.body.recommendation, "Must return actionable recommendations");
  assert.equal(res.body.location, "Connaught Place, New Delhi");
});

test("POST /api/ai/chat handles conversational queries and rejects empty message", async () => {
  // 1. Validation test
  const badRes = await mockRequest(app, {
    method: "POST",
    url: "/api/ai/chat",
    body: { message: "" },
  });
  assert.equal(badRes.status, 400);

  // 2. Chat response test (rule fallback engine works without external API key)
  const chatRes = await mockRequest(app, {
    method: "POST",
    url: "/api/ai/chat",
    body: {
      message: "What mask should I wear?",
      aqi: 240,
      location: "Mumbai",
    },
  });
  assert.equal(chatRes.status, 200);
  assert.ok(chatRes.body.reply, "Chatbot must return a reply");
  assert.match(chatRes.body.reply, /N95|mask|respirator/i);
});

test("POST /api/air-quality/batch validates input and requires stations array", async () => {
  const res = await mockRequest(app, {
    method: "POST",
    url: "/api/air-quality/batch",
    body: {},
  });
  assert.equal(res.status, 400);
});
