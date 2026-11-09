/**
 * Athar TAB - Main Application Controller
 * Orchestrates Clock, Quran, Prayer Times, Azkar, Bookmarks, and Settings.
 */

import SettingsModule, { BG_GRADIENTS, THEMES } from './settings.js';
import PrayerModule, { PRAYER_NAMES_AR } from './prayer.js';
import QuranModule from './quran.js';
import AzkarModule from './azkar.js';

// Eastern Arabic numerals mapping
const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

function toArabicNumerals(num) {
  if (num === null || num === undefined) return '';
  return String(num).replace(/[0-9]/g, (d) => ARABIC_DIGITS[d]);
}

/**
 * Toast Notification System
 */
function showToast(message, type = 'info', duration = 3000) {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;

  const iconSvg = type === 'success'
    ? '<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>'
    : type === 'error'
    ? '<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>'
    : '<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>';

  toast.innerHTML = `${iconSvg}<span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('toast-out');
    toast.addEventListener('animationend', () => toast.remove());
  }, duration);
}

/**
 * Main Athar App Class
 */
class AtharApp {
  constructor() {
    this.currentVerse = null;
    this.prayerTimings = null;
    this.activeAudio = null;
    this.isPlaying = false;
    this.activePanel = null;
  }

  async init() {
    try {
      // 1. Initialize settings
      await SettingsModule.initSettings();
      this.applyThemeAndBackground();

      // 2. Initialize Prayer Module
      const prayerData = await PrayerModule.initPrayer();
      this.prayerTimings = prayerData.prayerTimes;
      this.updateHijriDate(prayerData.hijriDate);
      this.updatePrayerTimesDisplay();

      // 3. Initialize Quran Module
      await this.loadQuranVerse();

      // 4. Initialize Azkar Module
      this.initAzkarSection();

      // 5. Setup Clock & Countdown timers
      this.startClock();
      this.startPrayerCountdown();

      // 6. Bind UI event listeners
      this.bindEvents();
      this.bindSettingsEvents();
      this.loadBookmarks();

      // 7. Hide loading screen
      setTimeout(() => {
        const loading = document.getElementById('loading-screen');
        if (loading) loading.classList.add('hidden');
      }, 350);

    } catch (err) {
      console.error('Athar TAB initialization error:', err);
      const loading = document.getElementById('loading-screen');
      if (loading) loading.classList.add('hidden');
      showToast('تم تحميل أثر تاب في وضع عدم الاتصال', 'info');
    }
  }

  // ─── CLOCK & DATES ───────────────────────────────────────────────────────────

  startClock() {
    const update = () => {
      const now = new Date();
      const timeFormat = SettingsModule.getSetting('timeFormat') || '12';
      const showSeconds = SettingsModule.getSetting('showSeconds') !== false;

      let hours = now.getHours();
      let ampm = '';

      if (timeFormat === '12') {
        ampm = hours >= 12 ? 'م' : 'ص';
        hours = hours % 12 || 12;
      }

      const hStr = String(hours).padStart(2, '0');
      const mStr = String(now.getMinutes()).padStart(2, '0');
      const sStr = String(now.getSeconds()).padStart(2, '0');

      const elH = document.getElementById('clock-hours');
      const elM = document.getElementById('clock-minutes');
      const elS = document.getElementById('clock-seconds');
      const elAmpm = document.getElementById('clock-ampm');

      if (elH) elH.textContent = toArabicNumerals(hStr);
      if (elM) elM.textContent = toArabicNumerals(mStr);
      if (elAmpm) {
        elAmpm.textContent = ampm;
        elAmpm.style.display = timeFormat === '12' ? 'inline-block' : 'none';
      }
      if (elS) {
        elS.textContent = toArabicNumerals(sStr);
        elS.style.display = showSeconds ? 'block' : 'none';
      }

      // Update Gregorian date
      this.updateGregorianDate(now);
    };

    update();
    setInterval(update, 1000);
  }

  updateGregorianDate(date) {
    const el = document.getElementById('gregorian-date-text');
    if (!el) return;

    const daysAr = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
    const monthsAr = [
      'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
      'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
    ];

    const dayName = daysAr[date.getDay()];
    const day = toArabicNumerals(date.getDate());
    const month = monthsAr[date.getMonth()];
    const year = toArabicNumerals(date.getFullYear());

    el.textContent = `${dayName}، ${day} ${month} ${year}`;
  }

  updateHijriDate(hijriStr) {
    const el = document.getElementById('hijri-date-text');
    if (el && hijriStr) {
      el.textContent = hijriStr;
    }
  }

  // ─── PRAYER TIMES & COUNTDOWN ────────────────────────────────────────────────

  startPrayerCountdown() {
    const updateCountdown = () => {
      const next = PrayerModule.getNextPrayer();
      if (!next) return;

      const nameEl = document.getElementById('next-prayer-name');
      const hEl = document.getElementById('countdown-hours');
      const mEl = document.getElementById('countdown-minutes');
      const sEl = document.getElementById('countdown-seconds');

      if (nameEl) nameEl.textContent = next.nameAr || next.name;

      const totalSec = Math.max(0, next.secondsRemaining);
      const hours = Math.floor(totalSec / 3600);
      const minutes = Math.floor((totalSec % 3600) / 60);
      const seconds = totalSec % 60;

      if (hEl) hEl.textContent = toArabicNumerals(String(hours).padStart(2, '0'));
      if (mEl) mEl.textContent = toArabicNumerals(String(minutes).padStart(2, '0'));
      if (sEl) sEl.textContent = toArabicNumerals(String(seconds).padStart(2, '0'));

      // Highlight active prayer card
      this.highlightCurrentPrayer(next.name);
    };

    updateCountdown();
    setInterval(updateCountdown, 1000);
  }

  updatePrayerTimesDisplay() {
    const times = PrayerModule.getPrayerTimes();
    if (!times) return;

    const mapping = {
      fajr: 'fajr-time',
      dhuhr: 'dhuhr-time',
      asr: 'asr-time',
      maghrib: 'maghrib-time',
      isha: 'isha-time'
    };

    const timeFormat = SettingsModule.getSetting('timeFormat') || '12';

    for (const [prayer, elemId] of Object.entries(mapping)) {
      const el = document.getElementById(elemId);
      const prayerCap = prayer.charAt(0).toUpperCase() + prayer.slice(1);
      const timeStr = times[prayerCap];

      if (el && timeStr) {
        if (timeFormat === '12') {
          const [h, m] = timeStr.split(':').map(Number);
          const ampm = h >= 12 ? ' م' : ' ص';
          const h12 = h % 12 || 12;
          el.textContent = toArabicNumerals(`${h12}:${String(m).padStart(2, '0')}`) + ampm;
        } else {
          el.textContent = toArabicNumerals(timeStr);
        }
      }
    }
  }

  highlightCurrentPrayer(nextPrayerName) {
    const cards = document.querySelectorAll('.prayer-time-card');
    cards.forEach((card) => {
      const prayer = card.getAttribute('data-prayer');
      if (prayer && prayer.toLowerCase() === nextPrayerName.toLowerCase()) {
        card.classList.add('active');
      } else {
        card.classList.remove('active');
      }
    });
  }

  // ─── QURAN VERSE ─────────────────────────────────────────────────────────────

  async loadQuranVerse() {
    try {
      const verse = await QuranModule.initQuran();
      if (verse) {
        this.currentVerse = verse;
        this.renderVerse(verse);
      }
    } catch (e) {
      console.error('Error loading Quran verse:', e);
    }
  }

  renderVerse(verse) {
    if (!verse) return;

    const arabicEl = document.getElementById('quran-arabic-text');
    const translationEl = document.getElementById('quran-translation-text');
    const surahNameEl = document.getElementById('surah-name-display');
    const verseNumEl = document.getElementById('verse-number-display');
    const revelationEl = document.getElementById('surah-revelation');
    const bismillahEl = document.getElementById('quran-bismillah');
    const drawer = document.getElementById('quran-tafseer-card');
    const btnTafseer = document.getElementById('btn-tafseer');

    if (drawer) drawer.style.display = 'none';
    if (btnTafseer) btnTafseer.classList.remove('active');

    if (arabicEl) arabicEl.textContent = verse.text || '';

    // Translation
    const lang = SettingsModule.getSetting('language');
    if (translationEl) {
      if (lang === 'ar' || !verse.translation) {
        translationEl.style.display = 'none';
      } else {
        translationEl.style.display = 'block';
        translationEl.textContent = verse.translation;
      }
    }

    // Reference & Metadata
    if (surahNameEl) {
      surahNameEl.textContent = verse.surah ? (verse.surah.name || verse.surah.englishName) : '';
    }
    if (verseNumEl) {
      const ayahNum = verse.numberInSurah || verse.number;
      verseNumEl.textContent = `الآية ${toArabicNumerals(ayahNum)}`;
    }
    if (revelationEl) {
      revelationEl.textContent = verse.revelationPlace || 'مكية';
    }

    // Bismillah display
    const showBismillah = SettingsModule.getSetting('showBismillah') !== false;
    if (bismillahEl) {
      // Don't show Bismillah if verse itself is from Surah At-Tawbah (9) or verse already includes it
      const isTawbah = verse.surah && verse.surah.number === 9;
      bismillahEl.style.display = (showBismillah && !isTawbah) ? 'block' : 'none';
    }

    // Bookmark state
    this.updateBookmarkButtonState(verse);
  }

  async toggleTafseer() {
    const drawer = document.getElementById('quran-tafseer-card');
    const bodyText = document.getElementById('tafseer-body-text');
    const btnTafseer = document.getElementById('btn-tafseer');
    if (!drawer) return;

    if (drawer.style.display !== 'none') {
      drawer.style.display = 'none';
      if (btnTafseer) btnTafseer.classList.remove('active');
      return;
    }

    drawer.style.display = 'block';
    if (btnTafseer) btnTafseer.classList.add('active');

    if (this.currentVerse && this.currentVerse.tafseer) {
      bodyText.textContent = this.currentVerse.tafseer;
    } else if (this.currentVerse) {
      bodyText.textContent = 'جارٍ جلب التفسير من مكتبة QUL...';
      const surahNum = this.currentVerse.surah?.number || 1;
      const ayahNum = this.currentVerse.numberInSurah || 1;
      const taf = await QuranModule.getTafseer(surahNum, ayahNum);
      if (taf) {
        this.currentVerse.tafseer = taf;
        bodyText.textContent = taf;
      } else {
        bodyText.textContent = 'التفسير غير متوفر لهذه الآية حالياً.';
      }
    }
  }

  async updateBookmarkButtonState(verse) {
    const btnBookmark = document.getElementById('btn-bookmark');
    if (!btnBookmark || !verse) return;

    try {
      const isBookmarked = await QuranModule.isBookmarked(verse.number);
      if (isBookmarked) {
        btnBookmark.classList.add('bookmarked', 'active');
      } else {
        btnBookmark.classList.remove('bookmarked', 'active');
      }
    } catch {}
  }

  async fetchNextVerse() {
    const nextBtn = document.getElementById('btn-next-verse');
    if (nextBtn) nextBtn.classList.add('spinning');

    try {
      this.stopAudio();
      const verse = await QuranModule.getRandomVerse();
      if (verse) {
        this.currentVerse = verse;
        this.renderVerse(verse);
      }
    } catch (err) {
      showToast('تعذر جلب آية جديدة حالياً', 'error');
    } finally {
      if (nextBtn) nextBtn.classList.remove('spinning');
    }
  }

  // ─── AUDIO RECITATION ────────────────────────────────────────────────────────

  async toggleAudio() {
    if (this.isPlaying) {
      this.stopAudio();
      return;
    }

    if (!this.currentVerse) return;

    const audioEl = document.getElementById('quran-audio');
    const playerPanel = document.getElementById('audio-player');
    const playIcon = document.getElementById('audio-icon-play');
    const pauseIcon = document.getElementById('audio-icon-pause');
    const btnAudio = document.getElementById('btn-audio');

    // Get reciter audio prefix
    const reciterId = SettingsModule.getSetting('reciter') || 'ar.alafasy';
    const reciters = QuranModule.getReciters();
    const reciter = reciters.find((r) => r.id === reciterId || r.id.includes(reciterId)) || reciters[0];

    const audioUrl = `${reciter.audioPrefix}${this.currentVerse.number}.mp3`;

    audioEl.src = audioUrl;
    audioEl.load();

    try {
      await audioEl.play();
      this.isPlaying = true;
      if (playerPanel) playerPanel.style.display = 'block';
      if (playIcon) playIcon.style.display = 'none';
      if (pauseIcon) pauseIcon.style.display = 'block';
      if (btnAudio) btnAudio.classList.add('active');

      this.setupAudioProgress(audioEl);
    } catch (e) {
      console.error('Audio play error:', e);
      showToast('تعذر تشغيل التلاوة الصوتية', 'error');
    }
  }

  stopAudio() {
    const audioEl = document.getElementById('quran-audio');
    const playerPanel = document.getElementById('audio-player');
    const playIcon = document.getElementById('audio-icon-play');
    const pauseIcon = document.getElementById('audio-icon-pause');
    const btnAudio = document.getElementById('btn-audio');

    if (audioEl) {
      audioEl.pause();
      audioEl.currentTime = 0;
    }

    this.isPlaying = false;
    if (playerPanel) playerPanel.style.display = 'none';
    if (playIcon) playIcon.style.display = 'block';
    if (pauseIcon) pauseIcon.style.display = 'none';
    if (btnAudio) btnAudio.classList.remove('active');
  }

  setupAudioProgress(audioEl) {
    const fill = document.getElementById('audio-progress-fill');
    const curTimeEl = document.getElementById('audio-current-time');
    const totalTimeEl = document.getElementById('audio-total-time');

    const formatSec = (sec) => {
      if (isNaN(sec)) return '0:00';
      const m = Math.floor(sec / 60);
      const s = Math.floor(sec % 60);
      return `${m}:${String(s).padStart(2, '0')}`;
    };

    audioEl.ontimeupdate = () => {
      if (audioEl.duration) {
        const pct = (audioEl.currentTime / audioEl.duration) * 100;
        if (fill) fill.style.width = `${pct}%`;
        if (curTimeEl) curTimeEl.textContent = formatSec(audioEl.currentTime);
        if (totalTimeEl) totalTimeEl.textContent = formatSec(audioEl.duration);
      }
    };

    audioEl.onended = () => {
      this.stopAudio();
    };
  }

  // ─── BOOKMARKS ───────────────────────────────────────────────────────────────

  async toggleCurrentBookmark() {
    if (!this.currentVerse) return;

    try {
      const added = await QuranModule.toggleBookmark(this.currentVerse);
      const btnBookmark = document.getElementById('btn-bookmark');

      if (added) {
        if (btnBookmark) btnBookmark.classList.add('bookmarked', 'active');
        showToast('تمت إضافة الآية إلى المحفوظات', 'success');
      } else {
        if (btnBookmark) btnBookmark.classList.remove('bookmarked', 'active');
        showToast('تمت إزالة الآية من المحفوظات', 'info');
      }

      this.loadBookmarks();
    } catch (e) {
      console.error('Error toggling bookmark:', e);
    }
  }

  async loadBookmarks() {
    const listEl = document.getElementById('bookmarks-list');
    const emptyEl = document.getElementById('bookmarks-empty');
    if (!listEl) return;

    const bookmarks = await QuranModule.getBookmarks();

    if (!bookmarks || bookmarks.length === 0) {
      if (emptyEl) emptyEl.style.display = 'flex';
      listEl.innerHTML = '';
      return;
    }

    if (emptyEl) emptyEl.style.display = 'none';
    listEl.innerHTML = '';

    bookmarks.forEach((item) => {
      const card = document.createElement('div');
      card.className = 'bookmark-item';

      const surahName = item.surah ? (item.surah.name || item.surah.englishName) : '';
      const ayahNum = item.numberInSurah || item.number;

      card.innerHTML = `
        <div class="bookmark-verse">${item.text}</div>
        <div class="bookmark-meta">
          <span class="bookmark-reference">${surahName} • الآية ${toArabicNumerals(ayahNum)}</span>
          <div class="bookmark-actions">
            <button class="btn-bookmark-action btn-copy-bkmk" title="نسخ">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
            </button>
            <button class="btn-bookmark-action btn-delete-bkmk" title="حذف">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
            </button>
          </div>
        </div>
      `;

      // Copy
      card.querySelector('.btn-copy-bkmk').onclick = () => {
        navigator.clipboard.writeText(`${item.text}\n[${surahName}: ${ayahNum}]`);
        showToast('تم نسخ الآية', 'success');
      };

      // Delete
      card.querySelector('.btn-delete-bkmk').onclick = async () => {
        await QuranModule.toggleBookmark(item);
        this.loadBookmarks();
        if (this.currentVerse && this.currentVerse.number === item.number) {
          this.updateBookmarkButtonState(this.currentVerse);
        }
        showToast('تم حذف الآية من المحفوظات', 'info');
      };

      listEl.appendChild(card);
    });
  }

  shareVerse() {
    if (!this.currentVerse) return;

    const surahName = this.currentVerse.surah ? (this.currentVerse.surah.name || '') : '';
    const num = this.currentVerse.numberInSurah || this.currentVerse.number;
    const text = `﴿ ${this.currentVerse.text} ﴾\n[${surahName}: ${num}]\n\n- أثر تاب | Athar TAB`;

    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(() => {
        showToast('تم نسخ الآية لمشاركتها', 'success');
      }).catch(() => {
        showToast('تعذر النسخ إلى الحافظة', 'error');
      });
    }
  }

  // ─── AZKAR MODULE & TRACKER ──────────────────────────────────────────────────

  async initAzkarSection() {
    const tabs = document.querySelectorAll('.azkar-tab');
    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        tabs.forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');

        const cat = tab.getAttribute('data-tab');
        const lists = document.querySelectorAll('.azkar-list');
        lists.forEach((list) => {
          if (list.getAttribute('data-content') === cat) {
            list.classList.add('active');
          } else {
            list.classList.remove('active');
          }
        });
      });
    });

    // Populate interactive counters
    this.setupAzkarCounters();
    this.updateAzkarProgress();
  }

  playClickSound() {
    try {
      if (!this.audioCtx) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (AudioContextClass) this.audioCtx = new AudioContextClass();
      }
      if (this.audioCtx && this.audioCtx.state === 'suspended') {
        this.audioCtx.resume();
      }
      if (this.audioCtx) {
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(640, this.audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(320, this.audioCtx.currentTime + 0.04);
        gain.gain.setValueAtTime(0.06, this.audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + 0.04);
        osc.connect(gain);
        gain.connect(this.audioCtx.destination);
        osc.start();
        osc.stop(this.audioCtx.currentTime + 0.04);
      }
    } catch {}
  }

  setupAzkarCounters() {
    const btns = document.querySelectorAll('.azkar-counter-btn');
    btns.forEach((btn, index) => {
      const initialCount = parseInt(btn.getAttribute('data-count'), 10) || 1;
      let remaining = initialCount;
      const numSpan = btn.querySelector('.azkar-counter-num') || btn;

      btn.addEventListener('click', () => {
        if (remaining > 0) {
          remaining--;
          numSpan.textContent = remaining;
          this.playClickSound();

          if (remaining === 0) {
            btn.classList.add('done');
            btn.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>';
            const item = btn.closest('.azkar-item');
            if (item) item.classList.add('completed');
          }

          this.updateAzkarProgress();
        }
      });
    });
  }

  updateAzkarProgress() {
    const totalItems = document.querySelectorAll('.azkar-counter-btn').length;
    const completedItems = document.querySelectorAll('.azkar-counter-btn.done').length;

    const countEl = document.getElementById('azkar-progress-count');
    const fillEl = document.getElementById('azkar-progress-fill');

    if (countEl) {
      countEl.textContent = `${toArabicNumerals(completedItems)} / ${toArabicNumerals(totalItems)}`;
    }

    if (fillEl && totalItems > 0) {
      const pct = Math.round((completedItems / totalItems) * 100);
      fillEl.style.width = `${pct}%`;
    }
  }

  // ─── PANELS & OVERLAY ────────────────────────────────────────────────────────

  openPanel(panelId) {
    this.closeAllPanels();

    const panel = document.getElementById(panelId);
    const overlay = document.getElementById('panel-overlay');

    if (panel) {
      panel.classList.add('active');
      this.activePanel = panel;
    }
    if (overlay) {
      overlay.classList.add('active');
    }
  }

  closeAllPanels() {
    const panels = document.querySelectorAll('.side-panel');
    panels.forEach((p) => p.classList.remove('active'));

    const overlay = document.getElementById('panel-overlay');
    if (overlay) overlay.classList.remove('active');

    this.activePanel = null;
  }

  // ─── THEME & BACKGROUND ──────────────────────────────────────────────────────

  applyThemeAndBackground() {
    const bgPreset = SettingsModule.getSetting('bgPreset') || 'royal_gold';
    const theme = THEMES[bgPreset] || THEMES.royal_gold;

    const bgLayer = document.getElementById('background-layer');
    if (bgLayer) {
      bgLayer.style.background = theme.gradient;
    }

    // Apply dynamic theme accents to CSS variables
    const root = document.documentElement;
    if (theme.accent) {
      root.style.setProperty('--color-accent', theme.accent);
      root.style.setProperty('--color-accent-hover', theme.accentHover);
      root.style.setProperty('--theme-glow', theme.glow);
      root.style.setProperty('--glass-bg', theme.bgCard);
    }
  }

  // ─── EVENT BINDINGS ──────────────────────────────────────────────────────────

  bindEvents() {
    // Panel triggers
    document.getElementById('btn-azkar')?.addEventListener('click', () => this.openPanel('azkar-panel'));
    document.getElementById('btn-bookmarks')?.addEventListener('click', () => this.openPanel('bookmarks-panel'));
    document.getElementById('btn-settings')?.addEventListener('click', () => this.openPanel('settings-panel'));
    document.getElementById('btn-settings-bottom')?.addEventListener('click', () => this.openPanel('settings-panel'));

    // Panel close buttons
    document.getElementById('azkar-close')?.addEventListener('click', () => this.closeAllPanels());
    document.getElementById('bookmarks-close')?.addEventListener('click', () => this.closeAllPanels());
    document.getElementById('settings-close')?.addEventListener('click', () => this.closeAllPanels());
    document.getElementById('panel-overlay')?.addEventListener('click', () => this.closeAllPanels());

    // Quran Action buttons
    document.getElementById('btn-audio')?.addEventListener('click', () => this.toggleAudio());
    document.getElementById('btn-tafseer')?.addEventListener('click', () => this.toggleTafseer());
    document.getElementById('btn-tafseer-close')?.addEventListener('click', () => {
      const drawer = document.getElementById('quran-tafseer-card');
      if (drawer) drawer.style.display = 'none';
      document.getElementById('btn-tafseer')?.classList.remove('active');
    });
    document.getElementById('btn-bookmark')?.addEventListener('click', () => this.toggleCurrentBookmark());
    document.getElementById('btn-share')?.addEventListener('click', () => this.shareVerse());
    document.getElementById('btn-next-verse')?.addEventListener('click', () => this.fetchNextVerse());

    // Audio Player buttons
    document.getElementById('audio-play-pause')?.addEventListener('click', () => {
      const audioEl = document.getElementById('quran-audio');
      if (audioEl.paused) {
        audioEl.play();
        this.isPlaying = true;
        document.getElementById('audio-icon-play').style.display = 'none';
        document.getElementById('audio-icon-pause').style.display = 'block';
      } else {
        audioEl.pause();
        this.isPlaying = false;
        document.getElementById('audio-icon-play').style.display = 'block';
        document.getElementById('audio-icon-pause').style.display = 'none';
      }
    });

    document.getElementById('audio-close')?.addEventListener('click', () => this.stopAudio());

    // Progress bar seeking
    document.getElementById('audio-progress-bar')?.addEventListener('click', (e) => {
      const bar = e.currentTarget;
      const audioEl = document.getElementById('quran-audio');
      if (audioEl && audioEl.duration) {
        const rect = bar.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const pct = clickX / rect.width;
        audioEl.currentTime = pct * audioEl.duration;
      }
    });

    // Keyboard Shortcuts
    document.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;

      if (e.key === 'Escape') {
        this.closeAllPanels();
        this.stopAudio();
      } else if (e.code === 'Space') {
        e.preventDefault();
        this.toggleAudio();
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        this.fetchNextVerse();
      }
    });
  }

  // ─── SETTINGS UI BINDINGS ────────────────────────────────────────────────────

  bindSettingsEvents() {
    // Language
    const langSelect = document.getElementById('setting-language');
    if (langSelect) {
      langSelect.value = SettingsModule.getSetting('language') || 'ar';
      langSelect.addEventListener('change', async (e) => {
        const lang = e.target.value;
        await SettingsModule.setSetting('language', lang);

        // Map language to fawazahmed0 translation editions
        const editionMap = {
          ar: null,
          en: 'eng-abdelhaleem',
          fr: 'fra-hamidullah',
          ur: 'urd-jalandhry',
          tr: 'tur-diyanetisleri',
          id: 'ind-indonesianminis'
        };
        const edition = editionMap[lang];
        if (edition) {
          QuranModule.setTranslation(edition);
        }
        await this.loadQuranVerse();
        showToast('تم حفظ اللغة المفضلة', 'success');
      });
    }

    // Reciter
    const reciterSelect = document.getElementById('setting-reciter');
    if (reciterSelect) {
      const reciterId = SettingsModule.getSetting('reciter') || 'ar.alafasy';
      // Map back to value
      reciterSelect.value = reciterId.replace('ar.', '');
      reciterSelect.addEventListener('change', async (e) => {
        const map = {
          mishari: 'ar.alafasy',
          sudais: 'ar.abdurrahmaansudais',
          shuraim: 'ar.saoodshuraym',
          abdulbasit: 'ar.abdulbasit',
          husary: 'ar.hudhaify',
          minshawi: 'ar.minshawi',
          ajamy: 'ar.alafasy',
          maher: 'ar.alafasy'
        };
        const mappedId = map[e.target.value] || 'ar.alafasy';
        await SettingsModule.setSetting('reciter', mappedId);
        QuranModule.setReciter(mappedId);
        showToast('تم تغيير القارئ', 'success');
      });
    }

    // Calculation Method
    const calcSelect = document.getElementById('setting-calc-method');
    if (calcSelect) {
      calcSelect.addEventListener('change', async (e) => {
        const methodMap = {
          umm_al_qura: 4,
          isna: 2,
          mwl: 3,
          egyptian: 5,
          karachi: 1,
          tehran: 7
        };
        const methodId = methodMap[e.target.value] || 4;
        await SettingsModule.setSetting('calcMethod', methodId);
        PrayerModule.setCalculationMethod(methodId);
        const data = await PrayerModule.initPrayer();
        this.prayerTimings = data.prayerTimes;
        this.updatePrayerTimesDisplay();
        showToast('تم تحديث طريقة حساب المواقيت', 'success');
      });
    }

    // Time Format 12h / 24h
    const btn12 = document.getElementById('toggle-12h');
    const btn24 = document.getElementById('toggle-24h');
    const curFormat = SettingsModule.getSetting('timeFormat') || '12';

    if (curFormat === '24') {
      btn24?.classList.add('active');
      btn12?.classList.remove('active');
    } else {
      btn12?.classList.add('active');
      btn24?.classList.remove('active');
    }

    btn12?.addEventListener('click', async () => {
      btn12.classList.add('active');
      btn24.classList.remove('active');
      await SettingsModule.setSetting('timeFormat', '12');
      this.updatePrayerTimesDisplay();
    });

    btn24?.addEventListener('click', async () => {
      btn24.classList.add('active');
      btn12.classList.remove('active');
      await SettingsModule.setSetting('timeFormat', '24');
      this.updatePrayerTimesDisplay();
    });

    // Show Seconds toggle
    const toggleSeconds = document.getElementById('setting-show-seconds');
    if (toggleSeconds) {
      toggleSeconds.checked = SettingsModule.getSetting('showSeconds') !== false;
      toggleSeconds.addEventListener('change', async (e) => {
        await SettingsModule.setSetting('showSeconds', e.target.checked);
      });
    }

    // Show Bismillah toggle
    const toggleBismillah = document.getElementById('setting-show-bismillah');
    if (toggleBismillah) {
      toggleBismillah.checked = SettingsModule.getSetting('showBismillah') !== false;
      toggleBismillah.addEventListener('change', async (e) => {
        await SettingsModule.setSetting('showBismillah', e.target.checked);
        const bismEl = document.getElementById('quran-bismillah');
        if (bismEl) bismEl.style.display = e.target.checked ? 'block' : 'none';
      });
    }

    // Background Preset selector
    const presets = document.querySelectorAll('.bg-preset');
    const savedPreset = SettingsModule.getSetting('bgPreset') || 'royal_gold';
    presets.forEach((preset) => {
      const bgKey = preset.getAttribute('data-bg');
      if (bgKey === savedPreset || (savedPreset === 'default' && bgKey === 'royal_gold')) {
        preset.classList.add('active');
      } else {
        preset.classList.remove('active');
      }

      preset.addEventListener('click', async () => {
        presets.forEach((p) => p.classList.remove('active'));
        preset.classList.add('active');

        const key = preset.getAttribute('data-bg');
        await SettingsModule.setSetting('bgPreset', key);
        this.applyThemeAndBackground();
      });
    });

    // Geolocation detection button
    const detectBtn = document.getElementById('btn-detect-location');
    const locText = document.getElementById('current-location');
    if (detectBtn) {
      detectBtn.addEventListener('click', () => {
        if (!navigator.geolocation) {
          showToast('تحديد الموقع الجغرافي غير مدعوم في هذا المتصفح', 'error');
          return;
        }

        locText.textContent = 'جارٍ التحديد...';

        navigator.geolocation.getCurrentPosition(
          async (pos) => {
            const { latitude, longitude } = pos.coords;
            await SettingsModule.updateSettings({
              latitude,
              longitude,
              locationName: 'تم التحديد بنجاح'
            });

            locText.textContent = 'تم تحديد موقعك بدقة';
            const data = await PrayerModule.initPrayer();
            this.prayerTimings = data.prayerTimes;
            this.updatePrayerTimesDisplay();
            showToast('تم تحديث مواقيت الصلاة لموقعك', 'success');
          },
          (err) => {
            console.error('Geo error:', err);
            locText.textContent = 'مكة المكرمة (افتراضي)';
            showToast('تعذر الوصول للموقع، تم استخدام موقع مكة المكرمة', 'info');
          },
          { timeout: 10000, enableHighAccuracy: true }
        );
      });
    }

    // Notifications toggle
    const toggleNotif = document.getElementById('setting-prayer-notification');
    if (toggleNotif) {
      toggleNotif.checked = SettingsModule.getSetting('prayerNotification') !== false;
      toggleNotif.addEventListener('change', async (e) => {
        await SettingsModule.setSetting('prayerNotification', e.target.checked);
        if (chrome && chrome.runtime && chrome.runtime.sendMessage) {
          chrome.runtime.sendMessage({ action: 'refreshPrayerAlarms' });
        }
        showToast(e.target.checked ? 'تم تفعيل إشعارات الصلاة' : 'تم تعطيل إشعارات الصلاة', 'info');
      });
    }
  }
}

// Instantiate and start app on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  const app = new AtharApp();
  app.init();
});
