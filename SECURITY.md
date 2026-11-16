# Security

## Reporting
Open a private security advisory on GitHub (Security tab) or email the maintainer listed in the repo profile. Please do not file public issues for vulnerabilities.

## Design
- Manifest V3, no remote code: `script-src 'self'`, `object-src 'none'`, `connect-src` limited to the exact API/CDN hosts the extension uses.
- All third-party text (Quran/tafseer API data, user-written duas, bookmarks) is HTML-escaped before it reaches `innerHTML`.
- No accounts, analytics or tracking. Settings live in `chrome.storage`; location is only used to compute prayer times.
- External links use `rel="noopener noreferrer"`.

## API keys
- No API key is stored in tracked source. `js/apiConfig.js` reads optional keys from the git-ignored `js/secrets.local.js` (template: `js/secrets.example.js`).
- The extension declares **no `host_permissions`**: every endpoint it calls is CORS-enabled, so installing it does not prompt for access to any site.
- A packaged extension can never fully hide a key it ships. For real protection route keyed calls through your own proxy (`proxy/cloudflare-worker.js`, see `proxy/README.md`) and ship the package without keys.
- Keys committed in releases up to v1.1.5 remain in git history: rotate the Pixabay and WeatherAPI keys.
