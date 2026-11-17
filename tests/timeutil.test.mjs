// Run with: node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { tzOffsetMinutes, shiftTimeString, locationInstant } from '../js/timeutil.js';

const WINTER = new Date('2026-01-15T12:00:00Z'); // Cairo UTC+2, Tokyo UTC+9, New York UTC-5
const SUMMER = new Date('2026-07-15T12:00:00Z'); // Cairo UTC+3 (DST), New York UTC-4

test('tzOffsetMinutes knows fixed and DST zones', () => {
  assert.equal(tzOffsetMinutes('Asia/Tokyo', WINTER), 540);
  assert.equal(tzOffsetMinutes('America/New_York', WINTER), -300);
  assert.equal(tzOffsetMinutes('America/New_York', SUMMER), -240);
  assert.equal(tzOffsetMinutes('Asia/Riyadh', WINTER), 180);
});

test('shiftTimeString shifts and wraps around midnight', () => {
  assert.equal(shiftTimeString('05:10', 60), '06:10');
  assert.equal(shiftTimeString('23:30', 60), '00:30');
  assert.equal(shiftTimeString('00:20', -60), '23:20');
  assert.equal(shiftTimeString('05:10 (EET)', 0), '05:10 (EET)');
  assert.equal(shiftTimeString('bad', 60), 'bad');
});

test('locationInstant returns null when the zone matches the device', () => {
  // device in Cairo winter (UTC+2) viewing Cairo, or Riyadh (+3 is within 75 min)
  assert.equal(locationInstant(5, 0, 'Africa/Cairo', WINTER, 120), null);
  assert.equal(locationInstant(5, 0, 'Asia/Riyadh', WINTER, 120), null);
});

test('locationInstant returns null for a missing timezone', () => {
  assert.equal(locationInstant(5, 0, undefined, WINTER, 120), null);
});

test('locationInstant converts a Tokyo time for a device in Cairo', () => {
  // 05:00 on Tokyo's calendar date at WINTER (2026-01-15 21:00 JST => date is 15th... 12:00Z = 21:00 JST)
  const at = locationInstant(5, 0, 'Asia/Tokyo', WINTER, 120);
  assert.equal(new Date(at).toISOString(), '2026-01-14T20:00:00.000Z'); // 05:00 JST on 15th
});

test('locationInstant converts a New York time (west of UTC)', () => {
  const at = locationInstant(5, 0, 'America/New_York', WINTER, 120);
  assert.equal(new Date(at).toISOString(), '2026-01-15T10:00:00.000Z'); // 05:00 EST on 15th
});

test('locationInstant uses the location calendar date, not the device date', () => {
  // 23:30Z on Jan 15: Tokyo is already Jan 16 08:30
  const late = new Date('2026-01-15T23:30:00Z');
  const at = locationInstant(5, 0, 'Asia/Tokyo', late, 120);
  assert.equal(new Date(at).toISOString(), '2026-01-15T20:00:00.000Z'); // 05:00 JST on Jan 16
});
