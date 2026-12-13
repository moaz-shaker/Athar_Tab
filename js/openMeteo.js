// Keyless weather source (Open-Meteo), used when WeatherAPI has no key/proxy or fails.
// Output matches WeatherModule.normalizeWeatherData, with WeatherAPI condition codes so icons work unchanged.

// WMO weather_code -> [WeatherAPI code, text key]
const WMO = {
  0: [1000, 'clear'], 1: [1003, 'partly'], 2: [1003, 'partly'], 3: [1009, 'cloudy'],
  45: [1135, 'fog'], 48: [1135, 'fog'],
  51: [1153, 'drizzle'], 53: [1153, 'drizzle'], 55: [1153, 'drizzle'], 56: [1168, 'sleet'], 57: [1171, 'sleet'],
  61: [1183, 'rain'], 63: [1189, 'rain'], 65: [1195, 'rain'], 66: [1204, 'sleet'], 67: [1207, 'sleet'],
  71: [1213, 'snow'], 73: [1219, 'snow'], 75: [1225, 'snow'], 77: [1213, 'snow'],
  80: [1240, 'rain'], 81: [1243, 'rain'], 82: [1246, 'rain'], 85: [1255, 'snow'], 86: [1258, 'snow'],
  95: [1087, 'thunder'], 96: [1276, 'thunder'], 99: [1276, 'thunder']
};

const LANGS = ['ar', 'en', 'fr', 'tr', 'ur', 'hi', 'id', 'es', 'de', 'ru'];
const TEXT = {
  clear: ['صافٍ', 'Clear', 'Dégagé', 'Açık', 'صاف', 'साफ़', 'Cerah', 'Despejado', 'Klar', 'Ясно'],
  partly: ['غائم جزئيًا', 'Partly cloudy', 'Partiellement nuageux', 'Parçalı bulutlu', 'جزوی ابر آلود', 'आंशिक बादल', 'Berawan sebagian', 'Parcialmente nublado', 'Teilweise bewölkt', 'Переменная облачность'],
  cloudy: ['غائم', 'Cloudy', 'Nuageux', 'Bulutlu', 'ابر آلود', 'बादल', 'Berawan', 'Nublado', 'Bewölkt', 'Облачно'],
  fog: ['ضباب', 'Fog', 'Brouillard', 'Sisli', 'دھند', 'कोहरा', 'Berkabut', 'Niebla', 'Nebel', 'Туман'],
  drizzle: ['رذاذ', 'Drizzle', 'Bruine', 'Çisenti', 'پھوار', 'फुहार', 'Gerimis', 'Llovizna', 'Nieselregen', 'Морось'],
  rain: ['ممطر', 'Rain', 'Pluie', 'Yağmurlu', 'بارش', 'बारिश', 'Hujan', 'Lluvia', 'Regen', 'Дождь'],
  sleet: ['مطر متجمّد', 'Freezing rain', 'Pluie verglaçante', 'Dondurucu yağmur', 'برفیلی بارش', 'बर्फ़ीली बारिश', 'Hujan beku', 'Lluvia helada', 'Gefrierender Regen', 'Ледяной дождь'],
  snow: ['ثلوج', 'Snow', 'Neige', 'Karlı', 'برفباری', 'बर्फ़बारी', 'Salju', 'Nieve', 'Schnee', 'Снег'],
  thunder: ['عواصف رعدية', 'Thunderstorm', 'Orage', 'Gök gürültülü', 'گرج چمک', 'आंधी-तूफ़ान', 'Badai petir', 'Tormenta', 'Gewitter', 'Гроза']
};

export function openMeteoUrl(lat, lon) {
  return 'https://api.open-meteo.com/v1/forecast'
    + `?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lon)}`
    + '&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,is_day,wind_speed_10m,surface_pressure'
    + '&hourly=temperature_2m,weather_code,is_day,visibility,uv_index'
    + '&daily=temperature_2m_max,temperature_2m_min'
    + '&timezone=auto&forecast_days=2';
}

const toF = (c) => Math.round(c * 9 / 5 + 32);
const wmo = (code) => WMO[code] || [1009, 'cloudy'];

export function normalizeOpenMeteo(json, lang = 'ar', cityName = '') {
  const cur = json?.current;
  if (!cur) return null;
  const hourly = json.hourly || {};
  const times = hourly.time || [];
  // Times are ISO strings local to the location, so string order is time order.
  const now = Math.max(0, times.findIndex((t) => t >= cur.time.slice(0, 13)));
  const max = json.daily?.temperature_2m_max?.[0] ?? cur.temperature_2m;
  const min = json.daily?.temperature_2m_min?.[0] ?? cur.temperature_2m;
  const [code, textKey] = wmo(cur.weather_code);
  const langIndex = LANGS.indexOf(lang);

  return {
    localtime: cur.time.replace('T', ' '),
    maxC: Math.round(max),
    minC: Math.round(min),
    maxF: toF(max),
    minF: toF(min),
    forecast: [0, 3, 6, 9]
      .map((step) => now + step)
      .filter((i) => i < times.length)
      .map((i) => ({
        time: times[i].replace('T', ' '),
        tempC: Math.round(hourly.temperature_2m[i]),
        tempF: toF(hourly.temperature_2m[i]),
        code: wmo(hourly.weather_code[i])[0],
        isDay: hourly.is_day[i] === 1
      })),
    cityName,
    region: '',
    country: '',
    tempC: Math.round(cur.temperature_2m),
    tempF: toF(cur.temperature_2m),
    feelsLikeC: Math.round(cur.apparent_temperature),
    feelsLikeF: toF(cur.apparent_temperature),
    conditionText: TEXT[textKey][langIndex < 0 ? 1 : langIndex],
    conditionIcon: '',
    conditionCode: code,
    isDay: cur.is_day === 1,
    humidity: cur.relative_humidity_2m || 0,
    windKph: Math.round(cur.wind_speed_10m || 0),
    uv: hourly.uv_index?.[now] ?? 0,
    pressureMb: Math.round(cur.surface_pressure || 0),
    visibilityKm: Math.round((hourly.visibility?.[now] || 0) / 1000),
    timestamp: Date.now(),
    source: 'open-meteo'
  };
}
