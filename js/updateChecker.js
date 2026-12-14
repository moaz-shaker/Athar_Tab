/**
 * In-app update checker.
 * On startup (at most once every 12 hours) it reads a tiny public version.json from the official
 * repository and, when a newer version exists, shows a dialog with the version number, the release
 * notes and a download button. Any failure (offline, bad JSON, blocked) is ignored silently.
 */
const VERSION_URL = 'https://raw.githubusercontent.com/moaz-shaker/Athar_Tab/master/version.json';
const STORE_KEY = 'athar_update_check';
const CHECK_EVERY_MS = 12 * 60 * 60 * 1000;
const FETCH_TIMEOUT_MS = 6000;
const ALLOWED_HOSTS = new Set(['github.com', 'raw.githubusercontent.com', 'chromewebstore.google.com', 'chrome.google.com', 'microsoftedge.microsoft.com']);

const TEXT = {
  ar: { title: 'تحديث جديد متاح', current: 'الإصدار الحالي', latest: 'الإصدار الجديد', notes: 'ما الجديد', download: 'تحميل التحديث', later: 'لاحقاً', skip: 'تجاهل هذا الإصدار' },
  en: { title: 'A new version is available', current: 'Current version', latest: 'New version', notes: 'What’s new', download: 'Download update', later: 'Later', skip: 'Skip this version' },
  fr: { title: 'Nouvelle version disponible', current: 'Version actuelle', latest: 'Nouvelle version', notes: 'Nouveautés', download: 'Télécharger la mise à jour', later: 'Plus tard', skip: 'Ignorer cette version' },
  tr: { title: 'Yeni bir sürüm mevcut', current: 'Mevcut sürüm', latest: 'Yeni sürüm', notes: 'Yenilikler', download: 'Güncellemeyi indir', later: 'Sonra', skip: 'Bu sürümü atla' },
  ur: { title: 'نیا ورژن دستیاب ہے', current: 'موجودہ ورژن', latest: 'نیا ورژن', notes: 'نیا کیا ہے', download: 'اپ ڈیٹ ڈاؤن لوڈ کریں', later: 'بعد میں', skip: 'یہ ورژن چھوڑ دیں' },
  hi: { title: 'नया संस्करण उपलब्ध है', current: 'मौजूदा संस्करण', latest: 'नया संस्करण', notes: 'नया क्या है', download: 'अपडेट डाउनलोड करें', later: 'बाद में', skip: 'यह संस्करण छोड़ें' },
  id: { title: 'Versi baru tersedia', current: 'Versi saat ini', latest: 'Versi baru', notes: 'Yang baru', download: 'Unduh pembaruan', later: 'Nanti', skip: 'Lewati versi ini' },
  es: { title: 'Hay una nueva versión', current: 'Versión actual', latest: 'Nueva versión', notes: 'Novedades', download: 'Descargar actualización', later: 'Más tarde', skip: 'Omitir esta versión' },
  de: { title: 'Neue Version verfügbar', current: 'Aktuelle Version', latest: 'Neue Version', notes: 'Neuigkeiten', download: 'Update herunterladen', later: 'Später', skip: 'Diese Version überspringen' },
  ru: { title: 'Доступна новая версия', current: 'Текущая версия', latest: 'Новая версия', notes: 'Что нового', download: 'Скачать обновление', later: 'Позже', skip: 'Пропустить эту версию' }
};

/** Compare dotted numeric versions: 1 if a > b, -1 if a < b, 0 if equal. */
export function compareVersions(a, b) {
  const pa = String(a).split('.').map((n) => parseInt(n, 10) || 0);
  const pb = String(b).split('.').map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] || 0) - (pb[i] || 0);
    if (d) return d > 0 ? 1 : -1;
  }
  return 0;
}

function safeUrl(raw) {
  try {
    const u = new URL(raw);
    return u.protocol === 'https:' && ALLOWED_HOSTS.has(u.hostname) ? u.href : null;
  } catch { return null; }
}

async function fetchManifest() {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(VERSION_URL, { cache: 'no-store', signal: ctrl.signal, credentials: 'omit' });
    if (!res.ok) return null;
    const data = await res.json();
    return data && typeof data.latest_version === 'string' ? data : null;
  } finally {
    clearTimeout(timer);
  }
}

function showDialog(info, current, lang) {
  const t = TEXT[lang] || TEXT.en;
  const notesSrc = (lang === 'ar' ? info.release_notes_ar : info.release_notes_en) || info.release_notes_en || info.release_notes_ar || '';
  const notes = (Array.isArray(notesSrc) ? notesSrc : String(notesSrc).split('\n')).map((s) => String(s).replace(/^[-•\s]+/, '').trim()).filter(Boolean).slice(0, 8);
  const url = safeUrl(info.download_url);

  const backdrop = document.createElement('div');
  backdrop.className = 'custom-modal-backdrop update-modal';
  const card = document.createElement('div');
  card.className = 'custom-modal-card update-card';
  card.setAttribute('role', 'dialog');
  card.setAttribute('aria-modal', 'true');
  card.setAttribute('aria-labelledby', 'update-title');
  const rtl = lang === 'ar' || lang === 'ur';
  card.dir = rtl ? 'rtl' : 'ltr';

  const head = document.createElement('div');
  head.className = 'update-head';
  const h = document.createElement('h3');
  h.id = 'update-title';
  h.textContent = t.title;
  const ver = document.createElement('div');
  ver.className = 'update-versions';
  ver.textContent = `${t.current}: v${current}  ${rtl ? '←' : '→'}  ${t.latest}: v${info.latest_version}`;
  head.append(h, ver);

  const body = document.createElement('div');
  body.className = 'update-body';
  if (notes.length) {
    const label = document.createElement('div');
    label.className = 'update-notes-label';
    label.textContent = t.notes;
    const ul = document.createElement('ul');
    notes.forEach((n) => { const li = document.createElement('li'); li.textContent = n; ul.appendChild(li); });
    body.append(label, ul);
  }

  const foot = document.createElement('div');
  foot.className = 'update-foot';
  const close = () => backdrop.remove();
  const mk = (cls, text, fn) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = cls; b.textContent = text; b.addEventListener('click', fn);
    return b;
  };
  if (url) {
    foot.appendChild(mk('btn-modal-primary update-go', t.download, () => {
      try { chrome.tabs.create({ url }); } catch { window.open(url, '_blank', 'noopener'); }
      close();
    }));
  }
  foot.appendChild(mk('update-later', t.later, close));
  foot.appendChild(mk('update-skip', t.skip, async () => {
    try { await chrome.storage.local.set({ [STORE_KEY]: { ts: Date.now(), skipped: info.latest_version } }); } catch { /* ignore */ }
    close();
  }));

  card.append(head, body, foot);
  backdrop.appendChild(card);
  backdrop.addEventListener('mousedown', (e) => { if (e.target === backdrop) close(); });
  document.addEventListener('keydown', function onKey(e) {
    if (e.key === 'Escape') { close(); document.removeEventListener('keydown', onKey); }
  });
  document.body.appendChild(backdrop);
  foot.querySelector('button')?.focus();
}

const LATEST_KEY = 'athar_latest_info';
const STATUS_MAX_AGE_MS = 60 * 60 * 1000;

/**
 * Current update state for the What's New dialog and the red dot.
 * Returns { state: 'available' | 'uptodate' | 'unknown', version, url, pending }.
 * "pending" means Chrome already downloaded it, so a reload applies it.
 */
export async function getUpdateStatus() {
  try {
    const cur = chrome.runtime.getManifest().version;
    const stored = await chrome.storage.local.get(['pendingUpdate', LATEST_KEY]);
    if (stored.pendingUpdate && compareVersions(stored.pendingUpdate, cur) > 0) {
      return { state: 'available', version: stored.pendingUpdate, pending: true, url: null };
    }
    let cache = stored[LATEST_KEY];
    if (!cache || !cache.ts || Date.now() - cache.ts > STATUS_MAX_AGE_MS) {
      try {
        const info = await fetchManifest();
        if (info) {
          cache = { ts: Date.now(), latest_version: info.latest_version, download_url: info.download_url };
          await chrome.storage.local.set({ [LATEST_KEY]: cache });
        }
      } catch { /* keep any older cache */ }
    }
    if (!cache) return { state: 'unknown', version: cur, url: null };
    if (compareVersions(cache.latest_version, cur) > 0) {
      return { state: 'available', version: cache.latest_version, pending: false, url: safeUrl(cache.download_url) };
    }
    return { state: 'uptodate', version: cur, url: null };
  } catch {
    return { state: 'unknown', version: '', url: null };
  }
}

/** Apply a pending update, or open the download page. */
export function applyUpdate(status) {
  if (status.pending) { chrome.runtime.reload(); return; }
  if (!status.url) return;
  try { chrome.tabs.create({ url: status.url }); } catch { window.open(status.url, '_blank', 'noopener'); }
}

/**
 * @param {{lang?: string, current?: string}} opts
 */
export async function checkForUpdate({ lang = 'ar', current } = {}) {
  try {
    const cur = current || chrome.runtime.getManifest().version;
    const stored = (await chrome.storage.local.get([STORE_KEY, 'pendingUpdate']));
    if (stored.pendingUpdate) return; // Chrome already has the update; the update banner handles it
    const state = stored[STORE_KEY] || {};
    if (state.ts && Date.now() - state.ts < CHECK_EVERY_MS) return;
    await chrome.storage.local.set({ [STORE_KEY]: { ...state, ts: Date.now() } });

    const info = await fetchManifest();
    if (!info || compareVersions(info.latest_version, cur) <= 0) return;
    if (state.skipped && compareVersions(info.latest_version, state.skipped) <= 0) return;
    showDialog(info, cur, lang);
  } catch {
    /* offline or blocked: stay silent */
  }
}
