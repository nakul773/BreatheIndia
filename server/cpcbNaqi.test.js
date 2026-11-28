import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateSubIndex,
  calculateCpcbAqi,
  getCpcbCategory,
  CPCB_CATEGORIES,
} from './cpcbNaqi.js';

test('calculateSubIndex calculates correct linear CPCB values', () => {
  // PM2.5: 0-30 -> 0-50
  assert.equal(calculateSubIndex(15, 'pm2_5'), 25);
  // PM2.5: 31-60 -> 51-100
  assert.equal(calculateSubIndex(60, 'pm2_5'), 100);
  // PM2.5: 61-90 -> 101-200
  assert.equal(calculateSubIndex(90, 'pm2_5'), 200);
  // PM2.5: >350 caps at 500
  assert.equal(calculateSubIndex(400, 'pm2_5'), 500);

  // Missing or invalid returns null
  assert.equal(calculateSubIndex(null, 'pm2_5'), null);
  assert.equal(calculateSubIndex(undefined, 'pm2_5'), null);
  assert.equal(calculateSubIndex(-5, 'pm2_5'), null);
  assert.equal(calculateSubIndex(50, 'unknown_pollutant'), null);
});

test('getCpcbCategory returns deterministic CPCB categories and thresholds', () => {
  assert.equal(getCpcbCategory(0).category, 'Good');
  assert.equal(getCpcbCategory(50).category, 'Good');
  assert.equal(getCpcbCategory(51).category, 'Satisfactory');
  assert.equal(getCpcbCategory(100).category, 'Satisfactory');
  assert.equal(getCpcbCategory(101).category, 'Moderate');
  assert.equal(getCpcbCategory(200).category, 'Moderate');
  assert.equal(getCpcbCategory(201).category, 'Poor');
  assert.equal(getCpcbCategory(300).category, 'Poor');
  assert.equal(getCpcbCategory(301).category, 'Very Poor');
  assert.equal(getCpcbCategory(400).category, 'Very Poor');
  assert.equal(getCpcbCategory(401).category, 'Severe');
  assert.equal(getCpcbCategory(500).category, 'Severe');

  // Null or NaN
  assert.equal(getCpcbCategory(null).category, 'Data Unavailable');
  assert.equal(getCpcbCategory(NaN).category, 'Data Unavailable');
});

test('calculateCpcbAqi accurately computes NAQI from flat pollutants or hourly arrays', () => {
  // Flat pollutant input
  const flatResult = calculateCpcbAqi({
    pm2_5: 90, // subindex 200
    pm10: 100, // subindex 100
    nitrogen_dioxide: 40, // subindex 50
  });

  assert.equal(flatResult.aqi, 200);
  assert.equal(flatResult.category, 'Moderate');
  assert.equal(flatResult.prominentPollutant, 'pm2_5');
  assert.equal(flatResult.subIndices.pm2_5, 200);
  assert.equal(flatResult.subIndices.pm10, 100);

  // Hourly array input (Open-Meteo style)
  const hourlyData = {
    time: ['2026-11-28T10:00', '2026-11-28T11:00'],
    pm2_5: [50, 150], // lastIdx is 1: 150 falls in 121-250 -> 301-400
    pm10: [80, 200],
    nitrogen_dioxide: [30, 70],
  };
  const hourlyResult = calculateCpcbAqi(hourlyData);
  assert.ok(hourlyResult.aqi > 300);
  assert.equal(hourlyResult.category, 'Very Poor');

  // Missing data handled gracefully without inventing numbers
  const emptyResult = calculateCpcbAqi(null);
  assert.equal(emptyResult.aqi, null);
  assert.equal(emptyResult.category, 'Data Unavailable');
});
