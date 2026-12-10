/**
 * Athar TAB - API configuration.
 *
 * No third-party API key lives in tracked source code. Keys come from an
 * optional, git-ignored file (js/secrets.local.js). The package build strips
 * the keys from it and keeps only API_PROXY_BASE, so in a release every keyed
 * request goes through your own proxy (see proxy/README.md) and no key is
 * shipped inside the extension at all.
 *
 *   // js/secrets.local.js   (never committed)
 *   export const PIXABAY_API_KEY = '...';
 *   export const WEATHER_API_KEY = '...';
 *   export const API_PROXY_BASE  = 'https://your-proxy.example.workers.dev'; // optional
 *
 * NOTE: deliberately no top-level await - it would delay app start-up.
 * Callers do `const cfg = await getApiConfig()` right before a keyed request.
 */
const config = { pixabayKey: '', weatherKey: '', proxyBase: '' };

const ready = import('./secrets.local.js')
  .then((m) => {
    config.pixabayKey = m.PIXABAY_API_KEY || '';
    config.weatherKey = m.WEATHER_API_KEY || '';
    config.proxyBase = String(m.API_PROXY_BASE || '').replace(/\/+$/, '');
  })
  .catch(() => {
    // File is optional: without it the keyed features degrade gracefully.
  });

export async function getApiConfig() {
  await ready;
  return config;
}
