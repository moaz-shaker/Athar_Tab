/**
 * Athar TAB - Surah Stream Player
 * Plays reciters that publish ONE mp3 per surah (mp3quran.net) and follows the recitation
 * ayah-by-ayah using published ayah timings. It implements the same interface as
 * GaplessQuranPlayer so the app can use either transparently.
 */

const TIMING_API = 'https://www.mp3quran.net/api/v3/ayat_timing';
const TIMING_CACHE_PREFIX = 'athar_timing_';
const TICK_MS = 120;
const LOAD_TIMEOUT_MS = 30000;
// estimated Bismillah lead-in (limited reciters): relative weight and clamp, in ms
const BASMALAH_WEIGHT = 10.5;
const BASMALAH_MIN_MS = 2500;
const BASMALAH_MAX_MS = 8000;

export class SurahStreamPlayer {
  constructor(options = {}) {
    this.getStreamConfig = options.getStreamConfig || (() => null);
    this.getNextTrackMeta = options.getNextTrackMeta || (() => null);
    this.onTrackStart = options.onTrackStart || (() => {});
    this.onProgress = options.onProgress || (() => {});
    this.onStateChange = options.onStateChange || (() => {});
    this.onSurahComplete = options.onSurahComplete || (() => {});
    this.onError = options.onError || (() => {});
    // limited reciters: per-ayah text weights (letters) used to estimate ayah positions
    this.getAyahWeights = options.getAyahWeights || (async () => []);
    // fired when the recited Bismillah (lead-in of ayah 1) starts / ends
    this.onBasmalahPhase = options.onBasmalahPhase || (() => {});
    this.inBasmalah = false;

    this.audio = new Audio();
    this.audio.preload = 'metadata'; // surah files can be 80MB+: stream on demand
    this.loadedUrl = null;
    this.session = 0;
    this.cur = null;
    this.isPlaying = false;
    this.isPaused = false;
    this.timer = null;
    this.timingMemory = new Map();

    this.audio.addEventListener('playing', () => {
      if (!this.cur || this.isPaused) return;
      this.isPlaying = true;
      this.onStateChange('playing');
      this.startTicking();
    });
    this.audio.addEventListener('waiting', () => {
      if (this.cur && this.isPlaying && !this.isPaused) this.onStateChange('loading');
    });
    this.audio.addEventListener('ended', () => {
      if (!this.cur) return;
      const info = this.cur;
      if (info.ayah >= info.timings[info.timings.length - 1].ayah) this.onSurahComplete(info.surah);
      this.finish();
    });
    this.audio.addEventListener('error', () => {
      if (!this.cur) return;
      this.finish();
      this.onError(new Error('Stream audio failed'));
    });
  }

  // ─── Timings ────────────────────────────────────────────────────────────

  async loadTimings(surah, read) {
    const key = `${read}:${surah}`;
    if (this.timingMemory.has(key)) return this.timingMemory.get(key);

    try {
      const cached = localStorage.getItem(TIMING_CACHE_PREFIX + key);
      if (cached) {
        const parsed = JSON.parse(cached);
        this.timingMemory.set(key, parsed);
        return parsed;
      }
    } catch (_) { /* storage unavailable */ }

    // Retry once: a transient network hiccup must not break playback
    let raw;
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await fetch(`${TIMING_API}?surah=${surah}&read=${read}`);
        if (!res.ok) throw new Error(`Timing API HTTP ${res.status}`);
        raw = await res.json();
        break;
      } catch (err) {
        if (attempt === 1) throw err;
        await new Promise((r) => setTimeout(r, 1200));
      }
    }
    const timings = (Array.isArray(raw) ? raw : [])
      .filter((x) => Number(x.ayah) >= 1)
      .map((x) => ({ ayah: Number(x.ayah), start: Number(x.start_time), end: Number(x.end_time) }))
      .sort((a, b) => a.ayah - b.ayah);
    if (!timings.length) throw new Error('No ayah timings for this surah');

    this.timingMemory.set(key, timings);
    try { localStorage.setItem(TIMING_CACHE_PREFIX + key, JSON.stringify(timings)); } catch (_) { /* quota */ }
    return timings;
  }

  /** Estimated ayah windows for a whole-surah file with no timing data: duration split by text length. */
  async estimateTimings(surah) {
    const key = `est:${surah}:${this.loadedUrl}`;
    if (this.timingMemory.has(key)) return this.timingMemory.get(key);
    const total = Math.max(1, Math.round((this.audio.duration || 0) * 1000));
    let weights = [];
    try { weights = await this.getAyahWeights(surah); } catch (_) { /* fall back to equal parts */ }
    if (!weights.length) throw new Error('No ayah data for timing estimate');
    const sum = weights.reduce((a, b) => a + b, 0) || 1;
    // The recording opens with the Bismillah (except Al-Fatihah, where it is ayah 1, and At-Tawbah):
    // reserve its time first so the text does not run ahead of the voice.
    let lead = 0;
    if (surah !== 1 && surah !== 9) {
      lead = Math.round(total * BASMALAH_WEIGHT / (BASMALAH_WEIGHT + sum));
      lead = Math.min(BASMALAH_MAX_MS, Math.max(BASMALAH_MIN_MS, lead));
    }
    const body = Math.max(1, total - lead);
    let acc = 0;
    const timings = weights.map((w, i) => {
      const start = lead + Math.round((acc / sum) * body);
      acc += w;
      return { ayah: i + 1, start: i === 0 ? 0 : start, end: lead + Math.round((acc / sum) * body) };
    });
    timings[timings.length - 1].end = total;
    if (lead) timings[0].lead = lead;
    this.timingMemory.set(key, timings);
    return timings;
  }

  // ─── Audio helpers ──────────────────────────────────────────────────────

  async attachSource(url) {
    if (this.loadedUrl === url && this.audio.readyState >= 1) return;
    this.loadedUrl = url;
    this.audio.src = url;
    this.audio.load();
    await new Promise((resolve, reject) => {
      const t = setTimeout(() => cleanup(new Error('Stream load timeout')), LOAD_TIMEOUT_MS);
      const ok = () => cleanup();
      const bad = () => cleanup(new Error('Stream load error'));
      const cleanup = (err) => {
        clearTimeout(t);
        this.audio.removeEventListener('loadedmetadata', ok);
        this.audio.removeEventListener('error', bad);
        err ? reject(err) : resolve();
      };
      this.audio.addEventListener('loadedmetadata', ok);
      this.audio.addEventListener('error', bad);
    });
  }

  startTicking() {
    this.stopTicking();
    this.timer = setInterval(() => this.tick(), TICK_MS);
  }

  stopTicking() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  tick() {
    if (!this.cur || !this.isPlaying) return;
    const nowMs = this.audio.currentTime * 1000;
    const { start, end, lead } = this.cur;
    if (nowMs >= end - 30) {
      this.setBasmalahPhase(false);
      this.advance();
      return;
    }
    this.setBasmalahPhase(Boolean(lead) && nowMs < start + lead);
    this.onProgress(Math.max(0, (nowMs - start) / 1000), (end - start) / 1000);
  }

  setBasmalahPhase(on) {
    if (on === this.inBasmalah) return;
    this.inBasmalah = on;
    this.onBasmalahPhase(on);
  }

  /** Current ayah finished: repeat it, move to the next one, or stop. */
  advance() {
    const info = this.cur;
    if (!info) return;

    const next = this.getNextTrackMeta(info.surah, info.ayah, info.repeatIndex);
    const lastAyah = info.timings[info.timings.length - 1].ayah;

    if (!next) {
      if (info.ayah >= lastAyah) this.onSurahComplete(info.surah);
      this.finish();
      return;
    }

    if (next.repeated) {
      this.cur = { ...info, repeatIndex: next.repeatIndex };
      this.audio.currentTime = info.start / 1000;
      this.onTrackStart({
        surah: info.surah, ayah: info.ayah, globalVerse: next.globalVerse ?? info.globalVerse,
        repeated: true, repeatIndex: next.repeatIndex
      });
      return;
    }

    const t = info.timings.find((x) => x.ayah === next.ayah);
    if (!t) {
      this.finish();
      return;
    }
    this.cur = { ...info, ayah: next.ayah, globalVerse: next.globalVerse, repeatIndex: 0, start: t.start, end: t.end, lead: t.lead || 0 };
    // Recitation is continuous; only seek if the file position drifted from the ayah start
    if (Math.abs(this.audio.currentTime * 1000 - t.start) > 450) this.audio.currentTime = t.start / 1000;
    this.onTrackStart({
      surah: info.surah, ayah: next.ayah, globalVerse: next.globalVerse, repeated: false, repeatIndex: 0
    });
  }

  finish() {
    this.setBasmalahPhase(false);
    this.session++;
    this.stopTicking();
    this.audio.pause();
    this.cur = null;
    this.isPlaying = false;
    this.isPaused = false;
    this.onProgress(0, 0);
    this.onStateChange('idle');
  }

  // ─── Public API (same shape as GaplessQuranPlayer) ──────────────────────

  async play(meta) {
    const sid = ++this.session;
    this.stopTicking();
    this.setBasmalahPhase(false);
    this.isPaused = false;
    this.isPlaying = false;
    this.onStateChange('loading');

    try {
      const cfg = this.getStreamConfig();
      if (!cfg) throw new Error('Not a streamed reciter');

      let timings;
      if (cfg.limited) {
        // no published timings: attach the file first, then estimate from its duration
        const limitedUrl = cfg.surahs[meta.surah];
        if (!limitedUrl) throw new Error('Surah not available for this reciter');
        await this.attachSource(limitedUrl);
        if (sid !== this.session) return;
        timings = await this.estimateTimings(meta.surah);
      } else {
        timings = await this.loadTimings(meta.surah, cfg.read);
        if (sid !== this.session) return;
        const url = `${cfg.server}${String(meta.surah).padStart(3, '0')}.mp3`;
        await this.attachSource(url);
      }
      if (sid !== this.session) return;
      const t = timings.find((x) => x.ayah === meta.ayah);
      if (!t) throw new Error('Ayah timing missing');

      this.cur = {
        surah: meta.surah, ayah: meta.ayah, globalVerse: meta.globalVerse,
        repeatIndex: meta.repeatIndex || 0, timings, start: t.start, end: t.end, lead: t.lead || 0
      };
      this.audio.currentTime = t.start / 1000;
      await this.audio.play();
      if (sid !== this.session) return;
      this.isPlaying = true;
      this.onStateChange('playing');
      this.startTicking();
    } catch (err) {
      if (sid !== this.session) return;
      console.warn('Athar TAB: stream playback failed:', err);
      this.finish();
      this.onError(err);
    }
  }

  async pause() {
    if (!this.isPlaying) return;
    this.audio.pause();
    this.stopTicking();
    this.isPlaying = false;
    this.isPaused = true;
    this.onStateChange('paused');
  }

  async resume() {
    if (!this.isPaused || !this.cur) return false;
    try {
      await this.audio.play();
      this.isPaused = false;
      this.isPlaying = true;
      this.onStateChange('playing');
      this.startTicking();
      return true;
    } catch (_) {
      return false;
    }
  }

  stop() {
    this.setBasmalahPhase(false);
    this.session++;
    this.stopTicking();
    this.audio.pause();
    // Drop the connection to the (large) surah file
    this.audio.removeAttribute('src');
    this.audio.load();
    this.loadedUrl = null;
    this.cur = null;
    this.isPlaying = false;
    this.isPaused = false;
    this.onProgress(0, 0);
    this.onStateChange('idle');
  }

  async seekToFraction(fraction) {
    if (!this.cur) return;
    const pct = Math.max(0, Math.min(1, fraction));
    const { start, end } = this.cur;
    this.audio.currentTime = (start + pct * (end - start)) / 1000;
    this.onProgress(pct * (end - start) / 1000, (end - start) / 1000);
  }

  /** Warm ayah timings for the surah(s) about to be played (urls are the per-surah mp3 links). */
  prefetchUrls(list = []) {
    const cfg = this.getStreamConfig();
    if (!cfg || cfg.limited) return;
    const surahs = new Set(list
      .map((u) => parseInt(String((u && u.primary) || '').match(/(\d{3})\.mp3/)?.[1], 10))
      .filter(Boolean));
    surahs.forEach((s) => this.loadTimings(s, cfg.read).catch(() => {}));
  }

  // Not needed for a continuous file, kept for interface compatibility
  rescheduleNext() {}
}
