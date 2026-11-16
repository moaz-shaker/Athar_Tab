# Optional API proxy

The extension itself contains **no API keys in tracked source**. Keys are read from `js/secrets.local.js`
(git-ignored). A client-side extension can never fully hide a key that it ships, so for real protection use
this proxy: the keys stay in Cloudflare secrets and the packaged extension contains none.

1. Deploy `cloudflare-worker.js` (see the header comment of that file).
2. In `js/secrets.local.js` set `API_PROXY_BASE` to the worker URL and leave the two keys empty.
3. Add the worker origin to `connect-src` in `manifest.json` (extension_pages CSP).
4. Rebuild the package with `scripts/build_package.ps1`.

> The keys that were committed in earlier versions remain in git history. Rotate both keys
> (Pixabay + WeatherAPI dashboards) once the proxy is live.
