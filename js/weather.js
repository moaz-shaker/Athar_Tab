/**
 * Athar TAB - Weather Module
 * Uses WeatherAPI (https://www.weatherapi.com/)
 */

import { localizedPlace } from './place.js';
import { getApiConfig } from './apiConfig.js';
import { openMeteoUrl, normalizeOpenMeteo } from './openMeteo.js';

const WEATHER_BASE_URL = 'https://api.weatherapi.com/v1/forecast.json';
const CACHE_KEY = 'athar_weather_cache';
const CACHE_DURATION_MS = 20 * 60 * 1000; // 20 minutes

class WeatherModule {
  constructor() {
    this.currentData = null;
  }

  async init(lang = 'ar') {
    return await this.getWeather(false, lang);
  }

  async getWeather(force = false, lang = 'ar') {
    if (!force) {
      try {
        const cached = await this.getCachedWeather();
        if (cached && cached.lang === lang && Array.isArray(cached.forecast)) {
          this.currentData = cached;
          return cached;
        }
      } catch (e) {
        console.warn('Athar Tab - Could not read cached weather:', e);
      }
    }

    try {
      const coords = await this.getUserCoordinates();
      const data = await this.fetchWeather(coords.latitude, coords.longitude, lang, localizedPlace(coords, lang).city);
      if (data) {
        data.lang = lang;
        this.currentData = data;
        await this.cacheWeather(data);
        return data;
      }
    } catch (err) {
      console.warn('Athar Tab - Weather fetch failed:', err);
      const stale = await this.getCachedWeather(true);
      if (stale) {
        this.currentData = stale;
        return stale;
      }
    }
    return null;
  }

  async getUserCoordinates() {
    try {
      if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
        const stored = await new Promise((r) => chrome.storage.local.get(['savedLocation'], (res) => r(res?.savedLocation)));
        if (stored && stored.latitude && stored.longitude) {
          return stored;
        }
      }
    } catch (e) {
      // ignore
    }

    return new Promise((resolve) => {
      if (typeof navigator !== 'undefined' && navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            resolve({
              latitude: pos.coords.latitude,
              longitude: pos.coords.longitude
            });
          },
          (err) => {
            console.warn('Geolocation denied/unavailable for weather:', err.message);
            resolve({ latitude: 21.4225, longitude: 39.8262 });
          },
          { timeout: 3000, maximumAge: 600000 }
        );
      } else {
        resolve({ latitude: 21.4225, longitude: 39.8262 });
      }
    });
  }

  // Release builds ship no key, so Open-Meteo is the normal source there.
  async fetchWeather(lat, lon, lang = 'ar', cityName = '') {
    const cfg = await getApiConfig();
    if (cfg.proxyBase || cfg.weatherKey) {
      try {
        return await this.fetchWeatherApi(cfg, lat, lon, lang);
      } catch (error) {
        console.warn('[WeatherModule] WeatherAPI failed, using Open-Meteo:', error.message);
      }
    }
    const response = await fetch(openMeteoUrl(lat, lon));
    if (!response.ok) {
      throw new Error(`Open-Meteo HTTP error: ${response.status}`);
    }
    return normalizeOpenMeteo(await response.json(), lang, cityName || '');
  }

  async fetchWeatherApi(cfg, lat, lon, lang) {
    const q = `${lat},${lon}`;
    const base = cfg.proxyBase ? cfg.proxyBase + '/weather' : WEATHER_BASE_URL;
    const keyParam = cfg.proxyBase ? '' : 'key=' + cfg.weatherKey + '&';
    const url = `${base}?${keyParam}q=${encodeURIComponent(q)}&lang=${lang}&days=2&aqi=no&alerts=no`;

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Weather API HTTP error: ${response.status}`);
    }

    const json = await response.json();
    return this.normalizeWeatherData(json);
  }

  normalizeWeatherData(json) {
    if (!json || !json.current) return null;

    const loc = json.location || {};
    const cur = json.current || {};
    const cond = cur.condition || {};

    let iconUrl = cond.icon || '';
    if (iconUrl.startsWith('//')) {
      iconUrl = 'https:' + iconUrl;
    }

    // Daily range + next four 3-hour slots (today and tomorrow hours, in the city's local time)
    const days = (json.forecast && json.forecast.forecastday) || [];
    const day0 = (days[0] && days[0].day) || {};
    const hours = days.flatMap((d) => d.hour || []);
    const nowEpoch = Math.floor(Date.now() / 1000);
    let start = hours.findIndex((h) => h.time_epoch >= nowEpoch - 1800);
    if (start < 0) start = Math.max(0, hours.length - 10);
    const forecast = [0, 3, 6, 9]
      .map((step) => hours[start + step])
      .filter(Boolean)
      .map((h) => ({
        time: h.time, // "YYYY-MM-DD HH:mm" local to the city
        tempC: Math.round(h.temp_c),
        tempF: Math.round(h.temp_f),
        code: (h.condition && h.condition.code) || 1000,
        isDay: h.is_day === 1
      }));

    return {
      localtime: loc.localtime || '',
      maxC: Math.round(day0.maxtemp_c ?? cur.temp_c),
      minC: Math.round(day0.mintemp_c ?? cur.temp_c),
      maxF: Math.round(day0.maxtemp_f ?? cur.temp_f),
      minF: Math.round(day0.mintemp_f ?? cur.temp_f),
      forecast,
      cityName: loc.name || '',
      region: loc.region || '',
      country: loc.country || '',
      tempC: Math.round(cur.temp_c),
      tempF: Math.round(cur.temp_f),
      feelsLikeC: Math.round(cur.feelslike_c),
      feelsLikeF: Math.round(cur.feelslike_f),
      conditionText: cond.text || '',
      conditionIcon: iconUrl,
      conditionCode: cond.code || 1000,
      isDay: cur.is_day === 1,
      humidity: cur.humidity || 0,
      windKph: Math.round(cur.wind_kph || 0),
      uv: typeof cur.uv !== 'undefined' ? cur.uv : 0,
      pressureMb: Math.round(cur.pressure_mb || 0),
      visibilityKm: Math.round(cur.vis_km || 0),
      timestamp: Date.now()
    };
  }

  /** Crisp white SVG icon for a WeatherAPI condition code. */
  iconSvg(code, isDay = true) {
    const c = Number(code) || 1000;
    const CLOUD = '<path d="M19 47h27a10 10 0 0 0 1.6-19.9A14 14 0 0 0 21 24.4 11.6 11.6 0 0 0 19 47z" fill="currentColor"/>';
    const SUN = '<circle cx="32" cy="32" r="10" fill="currentColor"/><g stroke="currentColor" stroke-width="3.4" stroke-linecap="round"><path d="M32 8v6M32 50v6M8 32h6M50 32h6M15 15l4.2 4.2M44.8 44.8L49 49M15 49l4.2-4.2M44.8 19.2L49 15"/></g>';
    const MOON = '<path d="M42 44A18 18 0 0 1 27 12a18 18 0 1 0 25 29 18 18 0 0 1-10 3z" fill="currentColor"/>';
    const BOLT = '<path d="M37 6L17 35h13l-4 23 21-31H34z" fill="currentColor"/>';
    const wrap = (inner) => '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">' + inner + '</svg>';
    const rain = '<g stroke="currentColor" stroke-width="3.4" stroke-linecap="round"><path d="M24 51l-3 7M34 51l-3 7M44 51l-3 7"/></g>';
    const snow = '<g fill="currentColor"><circle cx="24" cy="54" r="2.6"/><circle cx="34" cy="57" r="2.6"/><circle cx="44" cy="54" r="2.6"/></g>';
    const fog = '<g stroke="currentColor" stroke-width="3.4" stroke-linecap="round"><path d="M16 52h32M22 58h26"/></g>';

    if ([1087, 1273, 1276, 1279, 1282].includes(c)) return wrap('<g transform="translate(0 -4) scale(.9) translate(3 0)">' + CLOUD + '</g><g transform="translate(14 18) scale(.5)">' + BOLT + '</g>');
    if (c === 1000) return wrap(isDay ? SUN : MOON);
    if (c === 1003) return wrap((isDay ? '<g transform="translate(-8 -8) scale(.7)">' + SUN + '</g>' : '<g transform="translate(-8 -8) scale(.7)">' + MOON + '</g>') + '<g transform="translate(4 2)">' + CLOUD + '</g>');
    if ([1006, 1009].includes(c)) return wrap('<g transform="translate(0 4)">' + CLOUD + '</g>');
    if ([1030, 1135, 1147].includes(c)) return wrap('<g transform="translate(0 -6)">' + CLOUD + '</g>' + fog);
    if ([1066, 1114, 1117, 1210, 1213, 1216, 1219, 1222, 1225, 1237, 1255, 1258, 1261, 1264].includes(c)) return wrap('<g transform="translate(0 -8)">' + CLOUD + '</g>' + snow);
    if ([1069, 1072, 1168, 1171, 1204, 1207, 1249, 1252].includes(c)) return wrap('<g transform="translate(0 -8)">' + CLOUD + '</g>' + rain + snow.replace('r="2.6"', 'r="2"'));
    if ([1063, 1150, 1153, 1180, 1183, 1186, 1189, 1192, 1195, 1198, 1201, 1240, 1243, 1246].includes(c)) return wrap('<g transform="translate(0 -8)">' + CLOUD + '</g>' + rain);
    return wrap('<g transform="translate(0 4)">' + CLOUD + '</g>');
  }

  /** CSS theme class for the popover background. */
  themeClass(code, isDay = true) {
    const c = Number(code) || 1000;
    if (!isDay) return 'wx-night';
    if ([1087, 1273, 1276, 1279, 1282].includes(c)) return 'wx-storm';
    if ([1063, 1150, 1153, 1168, 1171, 1180, 1183, 1186, 1189, 1192, 1195, 1198, 1201, 1240, 1243, 1246].includes(c)) return 'wx-rain';
    if (c === 1000) return 'wx-clear';
    return 'wx-day';
  }

  async getCachedWeather(allowStale = false) {
    if (typeof chrome === 'undefined' || !chrome.storage?.local) return null;
    const res = await chrome.storage.local.get([CACHE_KEY]);
    const cached = res[CACHE_KEY];
    if (!cached) return null;

    const age = Date.now() - (cached.timestamp || 0);
    if (allowStale || age < CACHE_DURATION_MS) {
      return cached;
    }
    return null;
  }

  async cacheWeather(data) {
    if (typeof chrome === 'undefined' || !chrome.storage?.local) return;
    try {
      await chrome.storage.local.set({ [CACHE_KEY]: data });
    } catch (e) {
      console.warn('Failed to cache weather:', e);
    }
  }
}

const weatherService = new WeatherModule();
export default weatherService;
