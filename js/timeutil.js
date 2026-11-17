/**
 * Athar TAB - Pure time helpers shared by the new-tab page (prayer.js) and the
 * background worker (background.js). No DOM, no chrome.* APIs, so they can be unit tested
 * with plain Node (see tests/timeutil.test.mjs).
 */

/** Offset (minutes east of UTC) of an IANA timezone at a given date. */
export function tzOffsetMinutes(tzName, date = new Date()) {
  try {
    const d = new Date(date);
    const inv = new Date(d.toLocaleString('en-US', { timeZone: tzName }));
    const utc = new Date(d.toLocaleString('en-US', { timeZone: 'UTC' }));
    return Math.round((inv.getTime() - utc.getTime()) / 60000);
  } catch (_) {
    return -date.getTimezoneOffset();
  }
}

/** Shift a "HH:MM" 24h time string by a number of minutes (wraps around midnight). */
export function shiftTimeString(timeStr, shiftMinutes) {
  if (!shiftMinutes || !timeStr) return timeStr;
  const clean = String(timeStr).replace(/\s*\(.*\)/, '').trim();
  const [h, m] = clean.split(':').map(Number);
  if (isNaN(h) || isNaN(m)) return timeStr;
  let totalMin = h * 60 + m + shiftMinutes;
  totalMin = ((totalMin % 1440) + 1440) % 1440;
  const newH = Math.floor(totalMin / 60);
  const newM = totalMin % 60;
  return `${String(newH).padStart(2, '0')}:${String(newM).padStart(2, '0')}`;
}

/**
 * Turn a location-local "HH:MM" into a real instant (ms since epoch).
 * When the location is clearly in another timezone than the device (more than 75 minutes apart;
 * a 1h gap is the DST mismatch handled by shiftTimeString) the time is read in the location's
 * timezone. Returns null when the device clock should be used as before.
 * `now` and `deviceOffset` are injectable for tests.
 */
export function locationInstant(hours, minutes, tz, now = new Date(), deviceOffset = -now.getTimezoneOffset()) {
  try {
    if (!tz) return null;
    const locOff = tzOffsetMinutes(tz, now);
    if (Math.abs(locOff - deviceOffset) <= 75) return null;
    const [y, mo, d] = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' })
      .format(now).split('-').map(Number);
    return Date.UTC(y, mo - 1, d, hours, minutes, 0, 0) - locOff * 60000;
  } catch (_) {
    return null;
  }
}
