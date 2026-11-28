/**
 * First-run welcome guide: a short, skippable tour shown once after installing.
 * It can be reopened from Settings > About. Text exists in Arabic and English (other
 * interface languages fall back to English); nothing here touches the network.
 */
const STORE_KEY = 'welcomeDone';

const ICONS = {
  hello: '<path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>',
  quran: '<path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/>',
  prayer: '<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/>',
  tune: '<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>',
  done: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>'
};

const TEXT = {
  ar: {
    steps: [
      { icon: 'hello', title: 'أهلاً بك في أثر تاب', body: 'مع كل تبويب جديد تصلك آية من القرآن الكريم، ومعها مواقيت الصلاة والطقس وخلفية هادئة. سنأخذك في جولة قصيرة (أقل من دقيقة) لتتعرّف على أهم الأشياء.' },
      { icon: 'quran', title: 'الآيات والتلاوة', body: 'اضغط زر التشغيل لسماع الآية بصوت قارئك المفضل، وستتوهّج الكلمات أثناء التلاوة. اختر القارئ من الإعدادات › القارئ والتلاوة، وفعّل «آية جديدة تلقائياً» لتتغيّر الآية مع كل تبويب.' },
      { icon: 'prayer', title: 'مواقيت الصلاة والأذان', body: 'يحدد أثر تاب موقعك تلقائياً، أو اختر مدينتك يدوياً من الإعدادات › الموقع الجغرافي. ستجد عداً تنازلياً للصلاة القادمة، وتنبيهات الأذان تعمل حتى والتبويب مغلق.' },
      { icon: 'tune', title: 'اجعلها على ذوقك', body: 'من أيقونة الإعدادات اختر المظهر والخلفيات والخطوط. اضغط ❤ لتثبيت الخلفية التي أعجبتك. ومن «تخصيص الواجهة والعرض» أظهر أو أخفِ أي زر أو الشريط كاملاً — كل زر مستقل بذاته.' },
      { icon: 'done', title: 'أنت جاهز', body: 'زر «ما الجديد» يخبرك بكل تحديث، وتجد هذا الدليل دائماً في الإعدادات › حول الإضافة. نسأل الله أن يجعلها لك نوراً وأثراً طيباً.' }
    ],
    next: 'التالي', back: 'السابق', skip: 'تخطي', start: 'ابدأ الآن', settings: 'افتح الإعدادات', step: 'الخطوة', of: 'من', close: 'إغلاق'
  },
  en: {
    steps: [
      { icon: 'hello', title: 'Welcome to Athar TAB', body: 'Every new tab brings you a verse from the Quran, with prayer times, weather and a calm background. Here is a quick tour (under a minute) of the essentials.' },
      { icon: 'quran', title: 'Verses & recitation', body: 'Press play to hear the verse in your favourite reciter’s voice; words glow as they are recited. Pick a reciter in Settings › Reciter & Recitation, and turn on “New verse on every tab” to keep it fresh.' },
      { icon: 'prayer', title: 'Prayer times & Azan', body: 'Athar TAB finds your location automatically, or choose your city in Settings › Location. You get a countdown to the next prayer, and Azan alerts work even when no tab is open.' },
      { icon: 'tune', title: 'Make it yours', body: 'Use the Settings icon for themes, backgrounds and fonts. Tap ❤ to pin a background you love. Under “Display & Interface” show or hide any button, or the whole bar — each button works on its own.' },
      { icon: 'done', title: 'You’re all set', body: 'The “What’s New” button tells you about every update, and you can reopen this guide any time from Settings › About. May it bring you light and good reward.' }
    ],
    next: 'Next', back: 'Back', skip: 'Skip', start: 'Get started', settings: 'Open Settings', step: 'Step', of: 'of', close: 'Close'
  }
};

export async function shouldShowWelcome() {
  try {
    const r = await chrome.storage.local.get([STORE_KEY, 'showWelcome']);
    return Boolean(r.showWelcome) && !r[STORE_KEY];
  } catch { return false; }
}

async function markDone() {
  try { await chrome.storage.local.set({ [STORE_KEY]: true }); await chrome.storage.local.remove('showWelcome'); } catch { /* ignore */ }
}

/** @param {{lang?: string, onOpenSettings?: () => void}} opts */
export function showWelcomeGuide({ lang = 'ar', onOpenSettings } = {}) {
  if (document.getElementById('welcome-guide')) return;
  const t = TEXT[lang] || TEXT.en;
  const rtl = lang === 'ar' || lang === 'ur';
  const total = t.steps.length;
  let i = 0;
  const prevFocus = document.activeElement;

  const root = document.createElement('div');
  root.id = 'welcome-guide';
  root.className = 'wg-backdrop';
  root.dir = rtl ? 'rtl' : 'ltr';
  root.innerHTML = `
    <div class="wg-card" role="dialog" aria-modal="true" aria-labelledby="wg-title">
      <button type="button" class="wg-x" aria-label="${t.close}">&times;</button>
      <div class="wg-art" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"></svg></div>
      <div class="wg-count"></div>
      <h2 class="wg-title" id="wg-title"></h2>
      <p class="wg-body"></p>
      <div class="wg-dots" role="presentation"></div>
      <div class="wg-actions">
        <button type="button" class="wg-skip"></button>
        <span class="wg-spacer"></span>
        <button type="button" class="wg-back"></button>
        <button type="button" class="wg-next"></button>
      </div>
    </div>`;

  const $ = (sel) => root.querySelector(sel);
  const dots = $('.wg-dots');
  for (let k = 0; k < total; k++) dots.appendChild(document.createElement('i'));

  const finish = async (openSettings) => {
    document.removeEventListener('keydown', onKey, true);
    root.classList.add('wg-out');
    await markDone();
    setTimeout(() => { root.remove(); try { prevFocus?.focus?.(); } catch { /* ignore */ } }, 220);
    if (openSettings && typeof onOpenSettings === 'function') onOpenSettings();
  };

  const render = () => {
    const s = t.steps[i];
    $('.wg-art svg').innerHTML = ICONS[s.icon] || '';
    $('.wg-count').textContent = `${t.step} ${i + 1} ${t.of} ${total}`;
    $('.wg-title').textContent = s.title;
    $('.wg-body').textContent = s.body;
    [...dots.children].forEach((d, k) => d.classList.toggle('on', k === i));
    const last = i === total - 1;
    $('.wg-skip').textContent = t.skip;
    $('.wg-skip').style.visibility = last ? 'hidden' : 'visible';
    $('.wg-back').textContent = t.back;
    $('.wg-back').style.display = i === 0 ? 'none' : '';
    $('.wg-next').textContent = last ? t.start : t.next;
    let more = $('.wg-more');
    if (last && !more) {
      more = document.createElement('button');
      more.type = 'button';
      more.className = 'wg-more';
      more.textContent = t.settings;
      more.addEventListener('click', () => finish(true));
      $('.wg-actions').insertBefore(more, $('.wg-back'));
    } else if (!last && more) more.remove();
    const body = $('.wg-card');
    body.classList.remove('wg-swap'); void body.offsetWidth; body.classList.add('wg-swap');
  };

  const go = (d) => {
    if (d > 0 && i === total - 1) { finish(false); return; }
    i = Math.max(0, Math.min(total - 1, i + d));
    render();
  };

  function onKey(e) {
    if (e.key === 'Escape') { e.stopPropagation(); finish(false); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); go(rtl ? -1 : 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); go(rtl ? 1 : -1); }
    else if (e.key === 'Enter' && document.activeElement?.tagName !== 'BUTTON') { go(1); }
  }

  $('.wg-next').addEventListener('click', () => go(1));
  $('.wg-back').addEventListener('click', () => go(-1));
  $('.wg-skip').addEventListener('click', () => finish(false));
  $('.wg-x').addEventListener('click', () => finish(false));
  document.addEventListener('keydown', onKey, true);
  document.body.appendChild(root);
  render();
  $('.wg-next').focus();
}
