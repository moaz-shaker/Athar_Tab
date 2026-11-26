# Privacy Policy for Athar Tab (أثر تاب)

**Last Updated:** November 2026

Athar Tab ("we", "our", or "the extension") is a free, privacy-first Islamic new tab extension dedicated to providing daily Quranic verses, prayer times, Azkar, and productivity tools. We respect your privacy and are committed to protecting it.

---

## 1. Information Collection and Use

Athar Tab does **not** collect, sell, or transmit any personally identifiable information (PII) to our own or third-party tracking servers. All core features run entirely locally inside your browser.

### A. Geolocation Data
- **How it is used:** Only when you explicitly permit or click "Auto-Detect Location", your device's geographical coordinates (latitude and longitude) are accessed via the browser's standard Geolocation API.
- **Purpose:** Used strictly on-device to calculate astronomical prayer times (Fajr, Dhuhr, Asr, Maghrib, Isha) and fetch local weather conditions.
- **Storage:** Stored locally in your browser via `chrome.storage.local`. Coordinates are never transmitted to our servers or sold to any third parties.

### B. User Preferences and Settings
- All your settings (selected reciter, translation language, prayer calculation method, custom Azkar, bookmarked verses, and theme preferences) are stored strictly on your local machine using Chrome's local storage API (`chrome.storage.local`).

### C. Recent Tabs & Top Sites
- When using the optional Quick Links widget features ("Recent Tabs" or "Top Sites"), your browser retrieves your opened tabs or top visited shortcuts purely on-device. Athar Tab does **not** track, record, or transmit your browsing history.

---

## 2. Permissions Justification

- **`storage`**: Saves your local preferences (such as reciter, translation, dark/light theme).
- **`geolocation`**: Calculates accurate prayer times for your coordinates.
- **`notifications`**: Displays reminders for approaching prayer times and daily Azkar.
- **`alarms`**: Schedules background timers for prayer time notifications.
- **`tabs`**: Allows viewing recent tabs in the optional Quick Links section.
- **`topSites`**: Displays most visited bookmarks in the optional Quick Links section.
- **`offscreen`**: Plays the Azan call to prayer and recitation previews via Manifest V3 offscreen audio.
- **`clipboardWrite`**: Allows you to copy Quranic verses and share links when you click the copy button.

---

## 3. Third-Party Services and APIs

Athar Tab communicates with vetted, public APIs solely to deliver Quranic content, prayer calculations, and visual media:
- **Aladhan API & Islamic Network**: For prayer calculation schedules, Hijri dates, and audio streams.
- **Al-Quran Cloud, EveryAyah & MP3Quran**: For Quranic text, translations, audio recitations and ayah timings.
- **Tarteel / QUL**: For verse commentary (Tafseer) and word meanings.
- **WeatherAPI**: For local temperature and weather status.
- **Pixabay**: For high-definition Islamic architecture and nature backgrounds.

No personal data, user identifiers, or cookies are shared with these services.

---

**Update check:** at most once every 12 hours the extension downloads a small public file (`version.json`) from the official GitHub repository to see whether a newer version exists. The request carries no personal data and no identifiers; if you are offline it is silently skipped.

## 4. Data Security

Because we do not collect or store your personal data on external servers, your data remains safely on your own personal device under your control.

---

## 5. Contact & Support

If you have any questions or feedback regarding this Privacy Policy, please contact:
- **Developer:** Moaz Shaker
- **Email:** support@athartab.com (or via GitHub Issues)
- **Repository:** Athar Tab Open Source Project
