import test from "node:test";
import assert from "node:assert/strict";
import { calculateCpcbAqi, getCpcbCategory } from "./cpcbNaqi.js";
import {
  INDIA_STATES,
  INDIA_MONITORING_STATIONS,
  INDIA_CITIES,
  DEFAULT_NATIONAL_LOCATION,
} from "./indiaStations.js";

test("calculateCpcbAqi accurately computes CPCB NAQI and category", () => {
  // Test case 1: Good range
  const hourlyGood = {
    time: ["2026-11-28T00:00"],
    pm2_5: [20], // Good (0-30 -> 0-50)
    pm10: [40],  // Good (0-50 -> 0-50)
  };
  const resultGood = calculateCpcbAqi(hourlyGood);
  assert.ok(resultGood.aqi !== null);
  assert.ok(resultGood.aqi <= 50, "Should be in Good range");
  assert.equal(resultGood.category, "Good");

  // Test case 2: Very Poor range (e.g. typical severe smog episode)
  const hourlyPoor = {
    time: ["2026-11-28T00:00"],
    pm2_5: [160], // Very Poor (121-250 -> 301-400)
    pm10: [280],  // Poor (251-350 -> 201-300)
  };
  const resultPoor = calculateCpcbAqi(hourlyPoor);
  assert.ok(resultPoor.aqi >= 301 && resultPoor.aqi <= 400, "Should be Very Poor based on worst pollutant PM2.5");
  assert.equal(resultPoor.category, "Very Poor");

  // Test case 3: Handles missing / null readings gracefully without generating fake data
  const emptyResult = calculateCpcbAqi(null);
  assert.equal(emptyResult.aqi, null);
  assert.equal(emptyResult.category, null);

  const noDataResult = calculateCpcbAqi({ time: [] });
  assert.equal(noDataResult.aqi, null);
  assert.equal(noDataResult.category, null);
});

test("getCpcbCategory maps AQI numbers to correct official CPCB classifications", () => {
  const good = getCpcbCategory(35);
  assert.equal(good.category, "Good");
  assert.equal(good.color, "#16a34a");

  const satisfactory = getCpcbCategory(85);
  assert.equal(satisfactory.category, "Satisfactory");

  const moderate = getCpcbCategory(150);
  assert.equal(moderate.category, "Moderate");

  const poor = getCpcbCategory(250);
  assert.equal(poor.category, "Poor");

  const veryPoor = getCpcbCategory(350);
  assert.equal(veryPoor.category, "Very Poor");

  const severe = getCpcbCategory(450);
  assert.equal(severe.category, "Severe");

  const unavailable = getCpcbCategory(null);
  assert.equal(unavailable.category, "Data Unavailable");
});

test("indiaStations registry provides Pan-India coverage with valid coordinates", () => {
  assert.ok(INDIA_STATES.length >= 18, "Should cover major Indian States and UTs");
  assert.ok(INDIA_MONITORING_STATIONS.length >= 40, "Should have dozens of monitoring stations");
  assert.ok(INDIA_CITIES.length >= 25, "Should have major urban centers");

  // Verify coordinates sanity (India bounding box roughly lat: 8-38, lon: 68-98)
  for (const st of INDIA_MONITORING_STATIONS) {
    assert.ok(typeof st.id === "string" && st.id.length > 0);
    assert.ok(typeof st.name === "string" && st.name.length > 0);
    assert.ok(typeof st.city === "string" && st.city.length > 0);
    assert.ok(typeof st.state === "string" && st.state.length > 0);
    assert.ok(st.lat >= 8 && st.lat <= 38, `Station ${st.name} lat ${st.lat} outside India bounds`);
    assert.ok(st.lon >= 68 && st.lon <= 98, `Station ${st.name} lon ${st.lon} outside India bounds`);
  }

  // Verify default national location
  assert.equal(DEFAULT_NATIONAL_LOCATION.city, "New Delhi");
  assert.ok(DEFAULT_NATIONAL_LOCATION.lat && DEFAULT_NATIONAL_LOCATION.lon);
});
