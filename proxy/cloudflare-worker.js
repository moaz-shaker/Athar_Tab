/**
 * Athar TAB - optional API proxy (Cloudflare Worker).
 *
 * Keeps the Pixabay and WeatherAPI keys on the server so that NO key is shipped
 * inside the extension package. Deploy:
 *   1. npx wrangler init athar-proxy   (paste this file as src/index.js)
 *   2. npx wrangler secret put PIXABAY_API_KEY
 *      npx wrangler secret put WEATHER_API_KEY
 *   3. npx wrangler deploy
 *   4. Put the worker URL in js/secrets.local.js as API_PROXY_BASE and add the
 *      same origin to connect-src in manifest.json.
 */
const ROUTES = {
  '/pixabay': { base: 'https://pixabay.com/api/', keyParam: 'key', secret: 'PIXABAY_API_KEY', allow: ['q', 'category', 'image_type', 'orientation', 'safesearch', 'per_page', 'min_width', 'min_height'] },
  '/weather': { base: 'https://api.weatherapi.com/v1/forecast.json', keyParam: 'key', secret: 'WEATHER_API_KEY', allow: ['q', 'lang', 'days', 'aqi', 'alerts'] }
};

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type'
};

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') return new Response(null, { headers: CORS });
    if (request.method !== 'GET') return new Response('Method not allowed', { status: 405, headers: CORS });

    const url = new URL(request.url);
    const route = ROUTES[url.pathname];
    if (!route) return new Response('Not found', { status: 404, headers: CORS });

    const target = new URL(route.base);
    for (const name of route.allow) {
      const v = url.searchParams.get(name);
      if (v !== null) target.searchParams.set(name, v.slice(0, 200));
    }
    target.searchParams.set(route.keyParam, env[route.secret]);

    const upstream = await fetch(target.toString(), { cf: { cacheTtl: 900, cacheEverything: true } });
    const headers = new Headers(CORS);
    headers.set('Content-Type', upstream.headers.get('Content-Type') || 'application/json');
    headers.set('Cache-Control', 'public, max-age=900');
    return new Response(upstream.body, { status: upstream.status, headers });
  }
};
