# Security

## Reporting
Open a private security advisory on GitHub (Security tab) or email the maintainer listed in the repo profile. Please do not file public issues for vulnerabilities.

## Design
- Manifest V3, no remote code: `script-src 'self'`, `object-src 'none'`, `connect-src` limited to the exact API/CDN hosts the extension uses.
- All third-party text (Quran/tafseer API data, user-written duas, bookmarks) is HTML-escaped before it reaches `innerHTML`.
- No accounts, analytics or tracking. Settings live in `chrome.storage`; location is only used to compute prayer times.
- External links use `rel="noopener noreferrer"`.

## Known limitation: public API keys
Pixabay and WeatherAPI keys are embedded in the client (an extension cannot keep secrets). They are free-tier, read-only keys. If they are abused, rotate them in `js/pixabay.js` / `js/weather.js` and publish an update. Never commit paid or write-capable keys.
