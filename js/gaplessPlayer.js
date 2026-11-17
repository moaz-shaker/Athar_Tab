/**
 * Athar TAB - Zero-Latency Gapless Quran Audio Engine
 *
 * Uses Web Audio API (AudioContext + pre-decoded AudioBuffers + hardware sample-accurate
 * AudioBufferSourceNode.start(when) scheduling) to transition between consecutive Ayahs
 * with 0ms gap, eliminating decoder pipeline startup delay and MP3 encoder silence padding.
 * Includes lookahead prefetching (next 3 Ayahs) and automatic Dual-Audio fallback.
 */

const SILENCE_THRESHOLD = 0.002; // ~ -54 dBFS (strips LAME/FFmpeg encoder dead silence without clipping voice)
const LEAD_IN_MARGIN_SEC = 0.008;
const TAIL_MARGIN_SEC = 0.022;
const FADE_SEC = 0.004;
const LOOKAHEAD_SCHEDULE_SEC = 8.0; // Always schedule next Ayah well ahead of end (handles background tab timer clamping)
const LOOKAHEAD_PREFETCH_COUNT = 3;
const MAX_BUFFER_CACHE_SIZE = 12;

export class GaplessQuranPlayer {
  constructor(options = {}) {
    this.primaryAudioEl = options.primaryAudioEl || null;
    this.backupAudioEl = typeof Audio !== 'undefined' ? new Audio() : null;
    if (this.backupAudioEl) {
      this.backupAudioEl.preload = 'auto';
    }

    this.getNextTrackMeta = options.getNextTrackMeta || (() => null);
    this.getPrefetchList = options.getPrefetchList || (() => []);
    this.onTrackStart = options.onTrackStart || (() => {});
    this.onProgress = options.onProgress || (() => {});
    this.onStateChange = options.onStateChange || (() => {});
    this.onSurahComplete = options.onSurahComplete || (() => {});
    this.onError = options.onError || (() => {});

    this.ctx = null;
    this.trackCache = new Map(); // url -> Promise<TrackData>

    this.sessionId = 0;
    this.tokenCounter = 0;
    this.isPlaying = false;
    this.isPaused = false;
    this.mode = 'webaudio'; // 'webaudio' | 'htmlaudio'

    this.active = null; // Active WebAudio track descriptor
    this.nextScheduled = null; // Pre-scheduled next WebAudio track descriptor
    this.pausedState = null; // Snapshot when paused in WebAudio mode

    this.transitionTimer = null;
    this.schedulerInterval = null;
    this.progressInterval = null;

    // HTMLAudio fallback state
    this.activeHtmlEl = this.primaryAudioEl;
    this.standbyHtmlEl = this.backupAudioEl;
    this.htmlCurrentMeta = null;
  }

  getAudioContext() {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      this.ctx = new Ctx();
    }
    return this.ctx;
  }

  async ensureContextRunning() {
    const ctx = this.getAudioContext();
    if (!ctx) return null;
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
    return ctx;
  }

  /**
   * Scan decoded PCM buffer to locate leading & trailing pure digital encoder silence.
   * Preserves natural consonant attack and breath decay margins.
   */
  computeTrimBounds(buffer) {
    const { sampleRate, length, numberOfChannels, duration } = buffer;
    if (!length || !sampleRate || duration < 0.15) {
      return { trimStart: 0, trimEnd: duration, playDuration: duration };
    }

    const step = Math.max(1, Math.floor(sampleRate * 0.001)); // 1ms scan step
    const channels = [];
    for (let c = 0; c < numberOfChannels; c++) {
      channels.push(buffer.getChannelData(c));
    }

    let firstAudible = -1;
    outerStart: for (let i = 0; i < length; i += step) {
      for (let c = 0; c < numberOfChannels; c++) {
        if (Math.abs(channels[c][i]) > SILENCE_THRESHOLD) {
          firstAudible = i;
          break outerStart;
        }
      }
    }

    if (firstAudible === -1) {
      return { trimStart: 0, trimEnd: duration, playDuration: duration };
    }

    let lastAudible = length - 1;
    outerEnd: for (let i = length - 1; i >= firstAudible; i -= step) {
      for (let c = 0; c < numberOfChannels; c++) {
        if (Math.abs(channels[c][i]) > SILENCE_THRESHOLD) {
          lastAudible = i;
          break outerEnd;
        }
      }
    }

    const trimStart = Math.max(0, firstAudible / sampleRate - LEAD_IN_MARGIN_SEC);
    const trimEnd = Math.min(duration, lastAudible / sampleRate + TAIL_MARGIN_SEC);
    const playDuration = trimEnd - trimStart;

    if (playDuration < 0.12) {
      return { trimStart: 0, trimEnd: duration, playDuration: duration };
    }
    return { trimStart, trimEnd, playDuration };
  }

  /**
   * Fetch & decode a single URL, caching the in-flight Promise with LRU eviction.
   */
  loadUrlDecoded(url) {
    if (!url) return Promise.reject(new Error('Missing audio URL'));

    if (this.trackCache.has(url)) {
      const existing = this.trackCache.get(url);
      this.trackCache.delete(url);
      this.trackCache.set(url, existing);
      return existing;
    }

    const promise = (async () => {
      const ctx = this.getAudioContext();
      if (!ctx) throw new Error('AudioContext unavailable');

      const res = await fetch(url, { mode: 'cors', cache: 'force-cache' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const arrayBuf = await res.arrayBuffer();
      const audioBuffer = await ctx.decodeAudioData(arrayBuf);
      const { trimStart, trimEnd, playDuration } = this.computeTrimBounds(audioBuffer);
      return { url, buffer: audioBuffer, trimStart, trimEnd, playDuration };
    })().catch((err) => {
      // Never retain failed promises in cache
      if (this.trackCache.get(url) === promise) {
        this.trackCache.delete(url);
      }
      throw err;
    });

    this.trackCache.set(url, promise);
    while (this.trackCache.size > MAX_BUFFER_CACHE_SIZE) {
      const oldestKey = this.trackCache.keys().next().value;
      if (oldestKey === undefined) break;
      this.trackCache.delete(oldestKey);
    }

    return promise;
  }

  /**
   * Load primary track data, falling back cleanly if primary fails.
   */
  async loadTrackData(primaryUrl, fallbackUrl) {
    try {
      return await this.loadUrlDecoded(primaryUrl);
    } catch (primaryErr) {
      if (fallbackUrl && fallbackUrl !== primaryUrl) {
        return await this.loadUrlDecoded(fallbackUrl);
      }
      throw primaryErr;
    }
  }

  /**
   * Warm cache in advance (safe to call on verse render before Play is pressed).
   */
  prefetchUrls(urlList = []) {
    if (!Array.isArray(urlList)) return;
    const ctx = this.getAudioContext();
    if (!ctx) return;

    for (const item of urlList) {
      const primary = typeof item === 'string' ? item : item?.primary;
      const fallback = typeof item === 'string' ? null : item?.fallback;
      if (!primary) continue;

      this.loadUrlDecoded(primary).catch(() => {
        if (fallback) this.loadUrlDecoded(fallback).catch(() => {});
      });

      // Also warm standby HTMLAudio element if playing in HTMLAudio fallback mode
      if (this.mode === 'htmlaudio' && this.standbyHtmlEl && this.standbyHtmlEl.src !== primary) {
        this.standbyHtmlEl.preload = 'auto';
        this.standbyHtmlEl.src = primary;
      }
    }
  }

  prefetchLookahead(surah, ayah) {
    const items = this.getPrefetchList(surah, ayah, LOOKAHEAD_PREFETCH_COUNT) || [];
    this.prefetchUrls(items);
  }

  /**
   * Clear any running timers and audio nodes from both WebAudio and HTMLAudio engines.
   */
  clearScheduledNext() {
    this._schedulingToken = ++this.tokenCounter;
    if (this.transitionTimer) {
      clearTimeout(this.transitionTimer);
      this.transitionTimer = null;
    }
    if (this.nextScheduled) {
      try {
        this.nextScheduled.source.onended = null;
        this.nextScheduled.source.stop();
        this.nextScheduled.source.disconnect();
        this.nextScheduled.gain.disconnect();
      } catch (_) {}
      this.nextScheduled = null;
    }
  }

  clearActiveWebAudio() {
    this.clearScheduledNext();
    if (this.active) {
      try {
        this.active.source.onended = null;
        this.active.source.stop();
        this.active.source.disconnect();
        this.active.gain.disconnect();
      } catch (_) {}
      this.active = null;
    }
    if (this.schedulerInterval) {
      clearInterval(this.schedulerInterval);
      this.schedulerInterval = null;
    }
    if (this.progressInterval) {
      clearInterval(this.progressInterval);
      this.progressInterval = null;
    }
  }

  clearHtmlAudio() {
    [this.primaryAudioEl, this.backupAudioEl].forEach((el) => {
      if (!el) return;
      el.onended = null;
      el.ontimeupdate = null;
      el.onerror = null;
      try {
        el.pause();
        el.currentTime = 0;
      } catch (_) {}
    });
  }

  stop() {
    this.sessionId++;
    this.isPlaying = false;
    this.isPaused = false;
    this.pausedState = null;
    this.clearActiveWebAudio();
    this.clearHtmlAudio();
    this.onProgress(0, 0);
    this.onStateChange('idle');
  }

  /**
   * Build and schedule an AudioBufferSourceNode with micro-fades.
   */
  createScheduledNode(ctx, trackData, whenCtxTime, startOffsetSec = 0) {
    const source = ctx.createBufferSource();
    source.buffer = trackData.buffer;

    const gain = ctx.createGain();
    source.connect(gain);
    gain.connect(ctx.destination);

    const safeOffset = Math.max(0, Math.min(startOffsetSec, Math.max(0, trackData.playDuration - 0.03)));
    const remainingDur = Math.max(0.03, trackData.playDuration - safeOffset);
    const bufferOffset = trackData.trimStart + safeOffset;
    const endCtxTime = whenCtxTime + remainingDur;

    const fadeDur = Math.min(FADE_SEC, remainingDur * 0.25);
    gain.gain.setValueAtTime(0.001, whenCtxTime);
    gain.gain.linearRampToValueAtTime(1.0, whenCtxTime + fadeDur);
    gain.gain.setValueAtTime(1.0, Math.max(whenCtxTime + fadeDur, endCtxTime - fadeDur));
    gain.gain.linearRampToValueAtTime(0.001, endCtxTime);

    source.start(whenCtxTime, bufferOffset, remainingDur);

    return {
      source,
      gain,
      startCtxTime: whenCtxTime - safeOffset,
      endCtxTime
    };
  }

  /**
   * Start playing a specific Ayah from scratch (cancels previous session cleanly).
   */
  async play(meta) {
    const sid = ++this.sessionId;
    this.isPaused = false;
    this.pausedState = null;
    this.clearActiveWebAudio();
    this.clearHtmlAudio();
    this.onStateChange('loading');

    try {
      const ctx = await this.ensureContextRunning();
      if (!ctx) throw new Error('AudioContext unavailable');

      const trackData = await this.loadTrackData(meta.primaryUrl, meta.fallbackUrl);
      if (sid !== this.sessionId) return;

      this.mode = 'webaudio';
      this.startWebAudioTrack(ctx, sid, {
        ...meta,
        trackData,
        repeatIndex: meta.repeatIndex || 0
      }, 0);
    } catch (err) {
      if (sid !== this.sessionId) return;
      console.warn('Gapless WebAudio unavailable for track, switching to Dual-HTMLAudio fallback:', err);
      this.mode = 'htmlaudio';
      await this.playHtmlAudioTrack(sid, meta);
    }
  }

  startWebAudioTrack(ctx, sid, item, startOffsetSec = 0) {
    const startAt = ctx.currentTime + 0.01;
    const node = this.createScheduledNode(ctx, item.trackData, startAt, startOffsetSec);

    this.active = {
      sessionId: sid,
      source: node.source,
      gain: node.gain,
      trackData: item.trackData,
      surah: item.surah,
      ayah: item.ayah,
      globalVerse: item.globalVerse,
      primaryUrl: item.primaryUrl,
      fallbackUrl: item.fallbackUrl,
      repeatIndex: item.repeatIndex || 0,
      startCtxTime: node.startCtxTime,
      endCtxTime: node.endCtxTime
    };

    this.isPlaying = true;
    this.isPaused = false;
    this.onStateChange('playing');

    this.active.source.onended = () => this.handleSourceEnded(this.active?.source === node.source ? node.source : null, sid);

    this.startProgressLoop();
    this.startSchedulerLoop(sid);
    this.prefetchLookahead(item.surah, item.ayah);
    this.scheduleNextIfNeeded(sid);
  }

  async pause() {
    if (!this.isPlaying) return;

    if (this.mode === 'htmlaudio') {
      if (this.activeHtmlEl) this.activeHtmlEl.pause();
      this.isPlaying = false;
      this.isPaused = true;
      this.onStateChange('paused');
      return;
    }

    const ctx = this.ctx;
    if (ctx && this.active) {
      const elapsed = Math.max(
        0,
        Math.min(ctx.currentTime - this.active.startCtxTime, Math.max(0, this.active.trackData.playDuration - 0.04))
      );
      this.pausedState = {
        surah: this.active.surah,
        ayah: this.active.ayah,
        globalVerse: this.active.globalVerse,
        primaryUrl: this.active.primaryUrl,
        fallbackUrl: this.active.fallbackUrl,
        repeatIndex: this.active.repeatIndex,
        trackData: this.active.trackData,
        pausedOffset: elapsed
      };
    }

    this.sessionId++;
    this.isPlaying = false;
    this.isPaused = true;
    this.clearActiveWebAudio();
    this.onStateChange('paused');
  }

  async resume() {
    if (!this.isPaused) return false;

    if (this.mode === 'htmlaudio' && this.activeHtmlEl?.src && !this.activeHtmlEl.ended) {
      try {
        await this.activeHtmlEl.play();
        this.isPlaying = true;
        this.isPaused = false;
        this.onStateChange('playing');
        return true;
      } catch (_) {
        return false;
      }
    }

    if (this.mode === 'webaudio' && this.pausedState) {
      const snapshot = this.pausedState;
      this.pausedState = null;
      const sid = ++this.sessionId;
      const ctx = await this.ensureContextRunning();
      if (!ctx || sid !== this.sessionId) return false;

      this.startWebAudioTrack(ctx, sid, snapshot, snapshot.pausedOffset);
      return true;
    }

    return false;
  }

  async seekToFraction(fraction) {
    const pct = Math.max(0, Math.min(1, fraction));

    if (this.mode === 'htmlaudio') {
      if (this.activeHtmlEl && this.activeHtmlEl.duration) {
        this.activeHtmlEl.currentTime = pct * this.activeHtmlEl.duration;
      }
      return;
    }

    if (this.mode === 'webaudio' && this.active) {
      const targetOffset = pct * this.active.trackData.playDuration;
      const snapshot = {
        surah: this.active.surah,
        ayah: this.active.ayah,
        globalVerse: this.active.globalVerse,
        primaryUrl: this.active.primaryUrl,
        fallbackUrl: this.active.fallbackUrl,
        repeatIndex: this.active.repeatIndex,
        trackData: this.active.trackData
      };
      const sid = ++this.sessionId;
      this.clearActiveWebAudio();
      const ctx = await this.ensureContextRunning();
      if (!ctx || sid !== this.sessionId) return;
      this.startWebAudioTrack(ctx, sid, snapshot, targetOffset);
      return;
    }

    if (this.mode === 'webaudio' && this.pausedState) {
      this.pausedState.pausedOffset = pct * this.pausedState.trackData.playDuration;
      this.onProgress(this.pausedState.pausedOffset, this.pausedState.trackData.playDuration);
    }
  }

  /**
   * Re-evaluate upcoming Ayah (e.g. user toggled Continuous Play or Repeat mid-ayah).
   */
  rescheduleNext() {
    if (this.mode !== 'webaudio' || !this.isPlaying || !this.active) return;
    this.clearScheduledNext();
    this.prefetchLookahead(this.active.surah, this.active.ayah);
    this.scheduleNextIfNeeded(this.active.sessionId);
  }

  startProgressLoop() {
    if (this.progressInterval) clearInterval(this.progressInterval);
    const tick = () => {
      if (!this.isPlaying || !this.active || !this.ctx) return;
      const dur = this.active.trackData.playDuration;
      const cur = Math.max(0, Math.min(dur, this.ctx.currentTime - this.active.startCtxTime));
      this.onProgress(cur, dur);
    };
    tick();
    this.progressInterval = setInterval(tick, 60);
  }

  startSchedulerLoop(sid) {
    if (this.schedulerInterval) clearInterval(this.schedulerInterval);
    this.schedulerInterval = setInterval(() => {
      if (this.sessionId !== sid || !this.isPlaying || this.mode !== 'webaudio') return;
      this.scheduleNextIfNeeded(sid);
    }, 150);
  }

  /**
   * Core gapless scheduler: attaches next Ayah directly onto active.endCtxTime
   * well before active Ayah ends so AudioContext outputs back-to-back PCM samples.
   */
  scheduleNextIfNeeded(sid) {
    if (sid !== this.sessionId || !this.isPlaying || !this.active || !this.ctx) return;
    if (this.nextScheduled && this.nextScheduled.sessionId === sid) return;

    const currentActive = this.active;
    const remaining = currentActive.endCtxTime - this.ctx.currentTime;
    if (remaining > LOOKAHEAD_SCHEDULE_SEC) return;
    if (Date.now() < (this._nextFailUntil || 0)) return; // back off after a failed pre-load

    const nextMeta = this.getNextTrackMeta(currentActive.surah, currentActive.ayah, currentActive.repeatIndex);
    if (!nextMeta) return;

    const token = ++this.tokenCounter;
    // Mark in-flight lock so concurrent ticks don't schedule duplicates
    this._schedulingToken = token;

    this.loadTrackData(nextMeta.primaryUrl, nextMeta.fallbackUrl)
      .then((nextTrackData) => {
        if (this.sessionId !== sid || !this.isPlaying || this.isPaused) return;
        if (this.active !== currentActive || this.nextScheduled) return;
        if (this._schedulingToken !== token) return;

        // If hardware clock already passed or is right at boundary, start cleanly NOW;
        // otherwise bind at EXACT endCtxTime for 0.000ms gapless transition!
        const startCtxTime = Math.max(this.ctx.currentTime + 0.002, currentActive.endCtxTime);
        const scheduledNode = this.createScheduledNode(this.ctx, nextTrackData, startCtxTime, 0);

        this.nextScheduled = {
          token,
          sessionId: sid,
          source: scheduledNode.source,
          gain: scheduledNode.gain,
          trackData: nextTrackData,
          surah: nextMeta.surah,
          ayah: nextMeta.ayah,
          globalVerse: nextMeta.globalVerse,
          primaryUrl: nextMeta.primaryUrl,
          fallbackUrl: nextMeta.fallbackUrl,
          repeatIndex: nextMeta.repeatIndex || 0,
          repeated: Boolean(nextMeta.repeated),
          startCtxTime: scheduledNode.startCtxTime,
          endCtxTime: scheduledNode.endCtxTime
        };

        const waitMs = Math.max(0, (startCtxTime - this.ctx.currentTime) * 1000) + 2;
        if (this.transitionTimer) clearTimeout(this.transitionTimer);
        this.transitionTimer = setTimeout(() => {
          this.promoteScheduledNext(token);
        }, waitMs);
      })
      .catch((err) => {
        this._nextFailUntil = Date.now() + 3000;
        console.warn('Lookahead pre-decode deferred to boundary:', err);
      });
  }

  /**
   * Atomically promotes the pre-scheduled AudioBufferSourceNode to activeTrack
   * once its scheduled start time arrives (called by transitionTimer or source.onended).
   */
  promoteScheduledNext(expectedToken) {
    if (!this.isPlaying || this.isPaused || !this.nextScheduled) return false;
    if (expectedToken && this.nextScheduled.token !== expectedToken) return false;

    if (this.transitionTimer) {
      clearTimeout(this.transitionTimer);
      this.transitionTimer = null;
    }

    const oldSource = this.active?.source;
    if (oldSource) oldSource.onended = null;

    const promoted = this.nextScheduled;
    this.nextScheduled = null;

    this.active = {
      sessionId: promoted.sessionId,
      source: promoted.source,
      gain: promoted.gain,
      trackData: promoted.trackData,
      surah: promoted.surah,
      ayah: promoted.ayah,
      globalVerse: promoted.globalVerse,
      primaryUrl: promoted.primaryUrl,
      fallbackUrl: promoted.fallbackUrl,
      repeatIndex: promoted.repeatIndex,
      startCtxTime: promoted.startCtxTime,
      endCtxTime: promoted.endCtxTime
    };

    const sid = promoted.sessionId;
    this.active.source.onended = () => {
      this.handleSourceEnded(this.active?.source === promoted.source ? promoted.source : null, sid);
    };

    this.onTrackStart({
      surah: promoted.surah,
      ayah: promoted.ayah,
      globalVerse: promoted.globalVerse,
      repeated: promoted.repeated,
      repeatIndex: promoted.repeatIndex
    });
    this.onProgress(0, promoted.trackData.playDuration);

    this.prefetchLookahead(promoted.surah, promoted.ayah);
    this.scheduleNextIfNeeded(sid);
    return true;
  }

  async handleSourceEnded(endedSource, sid) {
    if (!endedSource || sid !== this.sessionId || !this.isPlaying || this.isPaused) return;
    if (!this.active || this.active.source !== endedSource) return;

    // If next Ayah is already scheduled on hardware graph, promote immediately
    if (this.nextScheduled && this.nextScheduled.sessionId === sid) {
      this.promoteScheduledNext(this.nextScheduled.token);
      return;
    }

    const { surah, ayah, repeatIndex } = this.active;
    const nextMeta = this.getNextTrackMeta(surah, ayah, repeatIndex);
    if (!nextMeta) {
      const completedSurah = surah;
      this.stop();
      this.onSurahComplete(completedSurah);
      return;
    }

    // Network fallback: next Ayah was still downloading when active Ayah ended
    this.onStateChange('loading');
    try {
      const trackData = await this.loadTrackData(nextMeta.primaryUrl, nextMeta.fallbackUrl);
      if (sid !== this.sessionId || this.isPaused) return;

      const ctx = await this.ensureContextRunning();
      if (!ctx || sid !== this.sessionId) return;

      this.onTrackStart({
        surah: nextMeta.surah,
        ayah: nextMeta.ayah,
        globalVerse: nextMeta.globalVerse,
        repeated: Boolean(nextMeta.repeated),
        repeatIndex: nextMeta.repeatIndex || 0
      });

      this.startWebAudioTrack(ctx, sid, {
        ...nextMeta,
        trackData
      }, 0);
    } catch (err) {
      if (sid !== this.sessionId) return;
      this.stop();
      this.onError(err);
    }
  }

  // ─── Dual Ping-Pong HTMLAudio Fallback ──────────────────────────────────────

  async playHtmlAudioTrack(sid, meta) {
    const el = this.activeHtmlEl;
    if (!el) {
      this.onError(new Error('No audio element available'));
      return;
    }

    this.htmlCurrentMeta = { ...meta, repeatIndex: meta.repeatIndex || 0 };
    el.preload = 'auto';
    el.src = meta.primaryUrl;

    const preloadStandby = () => {
      const next = this.getNextTrackMeta(
        this.htmlCurrentMeta.surah,
        this.htmlCurrentMeta.ayah,
        this.htmlCurrentMeta.repeatIndex
      );
      if (next && this.standbyHtmlEl && this.standbyHtmlEl.src !== next.primaryUrl) {
        this.standbyHtmlEl.preload = 'auto';
        this.standbyHtmlEl.src = next.primaryUrl;
        this.standbyHtmlEl.load();
      }
    };

    const bindHandlers = (targetEl) => {
      targetEl.ontimeupdate = () => {
        if (sid !== this.sessionId) return;
        this.onProgress(targetEl.currentTime || 0, targetEl.duration || 0);
      };

      targetEl.onerror = () => {
        if (sid !== this.sessionId) return;
        const cur = this.htmlCurrentMeta;
        if (cur?.fallbackUrl && targetEl.src !== cur.fallbackUrl) {
          targetEl.src = cur.fallbackUrl;
          targetEl.play().catch((err) => {
            this.stop();
            this.onError(err);
          });
        } else {
          this.stop();
          this.onError(new Error('Audio element error'));
        }
      };

      targetEl.onended = () => {
        if (sid !== this.sessionId || !this.isPlaying || this.isPaused) return;
        const cur = this.htmlCurrentMeta;
        const nextMeta = this.getNextTrackMeta(cur.surah, cur.ayah, cur.repeatIndex);
        if (!nextMeta) {
          const completedSurah = cur.surah;
          this.stop();
          this.onSurahComplete(completedSurah);
          return;
        }

        if (nextMeta.repeated && nextMeta.primaryUrl === cur.primaryUrl) {
          this.htmlCurrentMeta = { ...nextMeta };
          this.onTrackStart({ ...nextMeta });
          targetEl.currentTime = 0;
          targetEl.play().catch((err) => {
            this.stop();
            this.onError(err);
          });
          return;
        }

        // Swap preloaded standby <audio> element directly into active role
        const nextEl = this.standbyHtmlEl || targetEl;
        if (nextEl !== targetEl) {
          targetEl.ontimeupdate = null;
          targetEl.onended = null;
          targetEl.onerror = null;
          this.standbyHtmlEl = targetEl;
          this.activeHtmlEl = nextEl;
        }

        this.htmlCurrentMeta = { ...nextMeta, repeatIndex: nextMeta.repeatIndex || 0 };
        if (nextEl.src !== nextMeta.primaryUrl) {
          nextEl.preload = 'auto';
          nextEl.src = nextMeta.primaryUrl;
        }

        this.onTrackStart({ ...nextMeta });
        bindHandlers(nextEl);
        nextEl.play().then(preloadStandby).catch((err) => {
          this.stop();
          this.onError(err);
        });
      };
    };

    bindHandlers(el);
    try {
      await el.play();
      if (sid !== this.sessionId) return;
      this.isPlaying = true;
      this.isPaused = false;
      this.onStateChange('playing');
      preloadStandby();
    } catch (err) {
      if (sid !== this.sessionId) return;
      if (meta.fallbackUrl && el.src !== meta.fallbackUrl) {
        try {
          el.src = meta.fallbackUrl;
          await el.play();
          this.isPlaying = true;
          this.isPaused = false;
          this.onStateChange('playing');
          preloadStandby();
          return;
        } catch (err2) {
          this.stop();
          this.onError(err2);
          return;
        }
      }
      this.stop();
      this.onError(err);
    }
  }
}
