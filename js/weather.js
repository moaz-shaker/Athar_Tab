/**
 * Athar TAB - Weather Module
 * Uses WeatherAPI (https://www.weatherapi.com/)
 * API Key: 4a6e3cdf671142729a8170023260911
 */

const WEATHER_API_KEY = '4a6e3cdf671142729a8170023260911';
const WEATHER_BASE_URL = 'https://api.weatherapi.com/v1/current.json';
const CACHE_KEY = 'athar_weather_cache';
const CACHE_DURATION_MS = 20 * 60 * 1000; // 20 minutes

class WeatherModule {
  constructor() {
    this.currentData = null;
    this.apiKey = WEATHER_API_KEY;
  }

  async init(lang = 'ar') {
    return await this.getWeather(false, lang);
  }

  async getWeather(force = false, lang = 'ar') {
    if (!force) {
      try {
        const cached = await this.getCachedWeather();
        if (cached && cached.lang === lang) {
          this.currentData = cached;
          return cached;
        }
      } catch (e) {
        console.warn('Athar Tab - Could not read cached weather:', e);
      }
    }

    try {
      const coords = await this.getUserCoordinates();
      const data = await this.fetchWeather(coords.latitude, coords.longitude, lang);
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

  async fetchWeather(lat, lon, lang = 'ar') {
    const q = `${lat},${lon}`;
    const url = `${WEATHER_BASE_URL}?key=${this.apiKey}&q=${encodeURIComponent(q)}&lang=${lang}&aqi=no`;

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

    return {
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
