import test from 'node:test';
import assert from 'node:assert/strict';
import { openMeteoUrl, normalizeOpenMeteo } from '../js/openMeteo.js';

const hours = Array.from({ length: 48 }, (_, i) => `2026-12-${13 + Math.floor(i / 24)}T${String(i % 24).padStart(2, '0')}:00`);
const sample = {
  current: { time: '2026-12-13T15:15', temperature_2m: 20, apparent_temperature: 19, relative_humidity_2m: 40, weather_code: 61, is_day: 1, wind_speed_10m: 10, surface_pressure: 1010 },
  hourly: { time: hours, temperature_2m: hours.map((_, i) => i), weather_code: hours.map(() => 0), is_day: hours.map(() => 0), visibility: hours.map(() => 10000), uv_index: hours.map(() => 3) },
  daily: { temperature_2m_max: [25], temperature_2m_min: [15] },
};

test('openMeteoUrl carries the coordinates', () => {
  const url = new URL(openMeteoUrl(21.4, 39.8));
  assert.equal(url.searchParams.get('latitude'), '21.4');
  assert.equal(url.searchParams.get('longitude'), '39.8');
});

test('normalizeOpenMeteo maps to the widget shape', () => {
  const data = normalizeOpenMeteo(sample, 'en', 'Cairo');
  assert.equal(data.tempC, 20);
  assert.equal(data.tempF, 68);
  assert.equal(data.conditionCode, 1183);
  assert.equal(data.cityName, 'Cairo');
  assert.equal(data.source, 'open-meteo');
  assert.deepEqual(data.forecast.map((f) => f.tempC), [15, 18, 21, 24]);
  assert.equal(normalizeOpenMeteo(sample, 'xx').conditionText, data.conditionText);
});

test('normalizeOpenMeteo rejects an empty payload', () => {
  assert.equal(normalizeOpenMeteo(null), null);
  assert.equal(normalizeOpenMeteo({}), null);
});
