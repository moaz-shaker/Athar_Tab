# 🛡️ Chrome Web Store Privacy Practices & Justifications Guide
## دليل جاهز للنسخ واللصق: تبريرات الخصوصية والصلاحيات لمتجر جوجل كروم
### Extension: Athar Tab - القرآن الكريم (v1.1.0)

> **هام للمطور:** انسخ النصوص الإنجليزية الموجودة داخل الصناديق وضعها مباشرة في الحقول المقابلة لها في تبويب **Privacy practices** في لوحة تحكم مطوري جوجل كروم (Chrome Web Store Developer Dashboard). جميع النصوص مكتوبة بصيغة احترافية ومطابقة لسياسات جوجل (Developer Program Policies) وتحت حد الـ 1,000 حرف.

---

## 1. Single purpose (الغرض الوحيد للإضافة)
**Field:** `Single purpose description` (0 / 1,000 chars)

```text
Athar Tab provides an Islamic new tab dashboard that offers users inspirational Quranic verses with audio recitations and multi-language translations, accurate local prayer times with automated Azan notifications, daily Azkar (supplications) with an interactive counter, and customizable productivity shortcuts.
```

*(بالعربية: توفر لوحة أثر تاب واجهة تبويب إسلامية جديدة تعرض آيات قرآنية يومية مع التلاوة الصوتية والترجمات، ومواقيت صلاة دقيقة مع تنبيهات الأذان، وأذكار يومية بمسبحة تفاعلية، وروابط سريعة قابلة للتخصيص).*

---

## 2. Permission Justifications (تبريرات الصلاحيات المطلوبة)

### A. `storage` Justification
**Field:** `storage justification` (0 / 1,000 chars)

```text
Used strictly via chrome.storage.local to save user preferences locally on their device, such as selected Quran reciter, translation language, UI language, prayer calculation method, custom Azkar, bookmarked verses, and interface settings (such as dark/light mode and clock format). No user data is ever sent to any external server.
```

---

### B. `geolocation` Justification
**Field:** `geolocation justification` (0 / 1,000 chars)

```text
Used solely when the user clicks 'Auto-Detect Location' or grants permission on first launch to determine their geographical coordinates (latitude and longitude). These coordinates are required strictly on-device to calculate precise local Islamic prayer times (Fajr, Dhuhr, Asr, Maghrib, Isha) and fetch local weather conditions. Location coordinates are stored locally on the user's device and are never shared, sold, or transmitted to any third-party or developer server.
```

---

### C. `notifications` Justification
**Field:** `notifications justification` (0 / 1,000 chars)

```text
Used to display timely desktop notifications to the user for Islamic prayer times (both approaching prayer alerts 15 and 5 minutes prior, and at the exact time of Azan) and daily morning and evening Azkar reminders, ensuring users do not miss their prayers while browsing.
```

---

### D. `alarms` Justification
**Field:** `alarms justification` (0 / 1,000 chars)

```text
Used by the background service worker via chrome.alarms to schedule periodic on-device checks for daily prayer times, trigger prayer notifications accurately at their scheduled times, and manage Azkar reminder schedules even when the new tab page is not actively open.
```

---

### E. `tabs` Justification
**Field:** `tabs justification` (0 / 1,000 chars)

```text
Used exclusively for the optional 'Recent Tabs' feature within the dashboard's Quick Links widget, allowing users to quickly access and reopen their recently opened tabs. Also used to focus or navigate to relevant tabs when interacting with extension notifications. No browsing history or URL data is ever transmitted, logged, or collected.
```

---

### F. `topSites` Justification
**Field:** `topSites justification` (0 / 1,000 chars)

```text
Used exclusively for the optional 'Most Visited' shortcuts mode in the dashboard's Quick Links widget, enabling users to display quick access tiles to their frequently visited sites on their new tab. This data is queried and rendered purely on-device and is never stored, tracked, or transmitted outside the browser.
```

---

### G. `offscreen` Justification
**Field:** `offscreen justification` (0 / 1,000 chars)

```text
Required because Chrome Manifest V3 service workers lack DOM access and cannot directly play audio elements. An offscreen document (offscreen.html) is created to play the Azan audio call to prayer and recitation audio in the background when prayer time is reached.
```

---

### H. `clipboardWrite` Justification
**Field:** `clipboardWrite justification` (0 / 1,000 chars)

```text
Used only when the user explicitly clicks the 'Copy Verse' or 'Copy Link' buttons on the Quran card and share dialog, allowing them to copy the Quranic text, translation, and attribution to their system clipboard for easy sharing. It does not read from the clipboard.
```

---

### I. `Host permission` Justification
**Field:** `Host permission justification` (0 / 1,000 chars)

```text
Required to fetch essential public content and Islamic resources directly from vetted public APIs and CDNs:
1. api.alquran.cloud, cdn.islamic.network, everyayah.com, www.mp3quran.net, cdn.mp3quran.net: Quranic verses, translations, audio recitations and ayah timings.
2. api.aladhan.com, cdn.aladhan.com: Astronomical prayer calculation times, Hijri calendar, and Azan audio.
3. qul.tarteel.ai: Tafseer and linguistic word explanations.
4. api.weatherapi.com, cdn.weatherapi.com: Real-time weather data for the user's city.
5. pixabay.com: Curated high-resolution background imagery (nature and Islamic landmarks).
6. cdn.jsdelivr.net, raw.githubusercontent.com: Open-source font assets.
No user identifiers, telemetry, or personal data are ever transmitted to any of these hosts.
```

---

## 3. Data Usage Section (قسم استخدام البيانات)

في السؤال:
**"What user data do you plan to collect from users now or in the future?"**

| فئة البيانات (Category) | الاختيار (Selection) | التوضيح إذا طُلب (Reason) |
|---|---|---|
| **Personally identifiable info** | ❌ **غير محدد (Unchecked)** | لا نجمع أسماء أو إيميلات أو هويات. |
| **Health information** | ❌ **غير محدد (Unchecked)** | لا ينطبق. |
| **Financial & payment info** | ❌ **غير محدد (Unchecked)** | لا نجمع بيانات دفع. |
| **Authentication info** | ❌ **غير محدد (Unchecked)** | لا توجد كلمات سر أو تسجيل دخول. |
| **Personal communications** | ❌ **غير محدد (Unchecked)** | لا نقرأ رسائل أو إيميلات. |
| **Location** | ✅ **مُحدد (CHECKED)** | اختر هذا الخيار لأن الإضافة تطلب `geolocation`. |
| **Web history** | ❌ **غير محدد (Unchecked)** | لا نقوم بجمع أو تسجيل سجل التصفح، الميزة محلية في المتصفح فقط. |
| **User activity** | ❌ **غير محدد (Unchecked)** | لا نراقب النقرات أو مدة الاستخدام. |
| **Website content** | ❌ **غير محدد (Unchecked)** | لا نقرأ محتوى المواقع الخارجية. |

> **ملاحظة خاصة بحقل Location عند تحديده:**
> إذا ظهرت لك خانات تطلب تحديد سبب جمع الموقع وطريقة استخدامه:
> 1. ضع علامة صح أمام: **App functionality** (وظائف التطبيق).
> 2. ضع علامة صح أمام: **The data is not used for purposes unrelated to the core function**.
> 3. في صندوق التبرير اكتب:
> ```text
> Location is used strictly on-device to calculate local prayer times and retrieve local weather. It is never transmitted to any server or used for tracking.
> ```

---

## 4. Certification Checkboxes (الإقرارات الإلزامية)

في أسفل الصفحة، ضع علامة صح أمام الإقرارات الثلاثة:

- [x] **I do not sell or transfer user data to third parties, outside of the approved use cases**
- [x] **I do not use or transfer user data for purposes that are unrelated to my item's single purpose**
- [x] **I do not use or transfer user data to determine creditworthiness or for lending purposes**

---

## 5. رابط سياسة الخصوصية (Privacy Policy URL)
إذا طُلب منك رابط سياسة خصوصية عام (Privacy Policy URL)، يمكنك استخدام رابط لصفحة مجانية على GitHub Pages أو Notion أو Google Sites، أو استخدام الرابط المباشر لمستودع المشروع بعد نشره:
`https://github.com/<your-username>/Athar_Tab/blob/main/PRIVACY_POLICY.md`

*(تم إعداد ملف `PRIVACY_POLICY.md` جاهز أيضاً في مجلد المشروع إذا أردت رفعه مباشرة).*
