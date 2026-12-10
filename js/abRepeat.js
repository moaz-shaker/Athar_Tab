/**
 * A-B repeat for memorization: loop the part of the current ayah between two points (in seconds).
 * Works with both players through their shared seekToFraction() and onProgress(cur, total) contract.
 */
const END_MARGIN = 0.4;      // seconds kept before the ayah end, where the player auto-advances
const TICK_TOLERANCE = 0.12; // about one progress tick

export class ABRepeat {
  /**
   * @param {{getPlayer: () => any, getKey: () => string, onChange?: () => void}} opts
   */
  constructor({ getPlayer, getKey, onChange }) {
    this.getPlayer = getPlayer;
    this.getKey = getKey;
    this.onChange = onChange || (() => {});
    this.a = null;
    this.b = null;
    this.count = 3; // number of plays of the A-B part, or Infinity
    this.remaining = 0;
    this.enabled = false;
    this.key = null;
    this.cur = 0;
    this.total = 0;
    this.guardUntil = 0;
  }

  get ready() { return this.a !== null && this.b !== null && this.b - this.a >= 0.3; }

  /** Called on every playback tick. */
  feed(cur, total) {
    this.cur = cur || 0;
    this.total = total || 0;
    if (this.key !== null && this.getKey() !== this.key) { this.clear(); return; }
    if (!this.enabled || !this.ready || !this.total) return;
    if (performance.now() < this.guardUntil) return;
    // Loop a little before B: progress ticks are 60-250 ms apart and the players move to the next ayah
    // just before its end, so an exact "cur >= b" check missed a B near the end and the loop never fired.
    const endB = Math.max(this.a + 0.3, Math.min(this.b, this.total - END_MARGIN));
    if (this.cur < endB - TICK_TOLERANCE) return;
    if (this.remaining > 1) {
      if (this.remaining !== Infinity) this.remaining -= 1;
      this.guardUntil = performance.now() + 400;
      this.seekTo(this.a);
      this.onChange();
    } else {
      // last pass finished: let the recitation carry on normally
      this.enabled = false;
      this.onChange();
    }
  }

  seekTo(sec) {
    if (!this.total) return;
    const p = this.getPlayer();
    if (p && p.seekToFraction) Promise.resolve(p.seekToFraction(Math.max(0, sec) / this.total)).catch(() => {});
  }

  clampSec(sec) {
    return Math.max(0, Math.min(Math.max(0, this.total - 0.1), Math.round(sec * 10) / 10));
  }

  /** Marks belong to one ayah: starting a mark on another ayah drops the old pair. */
  adoptKey() {
    const k = this.getKey();
    if (this.key !== null && this.key !== k) { this.a = null; this.b = null; this.enabled = false; }
    this.key = k;
  }

  setA(sec = this.cur) {
    this.adoptKey();
    this.a = this.clampSec(sec);
    if (this.b !== null && this.b <= this.a) this.b = null;
    this.onChange();
  }

  setB(sec = this.cur) {
    this.adoptKey();
    const v = this.clampSec(sec);
    if (this.a !== null && v <= this.a) return;
    this.b = v;
    this.onChange();
  }

  /** Fine tuning: shift a point by delta seconds (±1). Moving A also jumps there so it can be heard. */
  nudge(which, delta) {
    if (which === 'a') {
      if (this.a === null) return;
      this.a = this.clampSec(this.b !== null ? Math.min(this.a + delta, this.b - 0.3) : this.a + delta);
      this.seekTo(this.a);
    } else {
      if (this.b === null) return;
      this.b = this.clampSec(Math.max(this.b + delta, (this.a ?? 0) + 0.3));
    }
    this.onChange();
  }

  setCount(n) {
    this.count = n === 'infinite' ? Infinity : (parseInt(n, 10) || 1);
    if (this.enabled) this.remaining = this.count;
    this.onChange();
  }

  start() {
    if (!this.ready) return false;
    this.enabled = true;
    this.remaining = this.count;
    this.guardUntil = 0;
    this.seekTo(this.a);
    this.onChange();
    return true;
  }

  stop() { this.enabled = false; this.onChange(); }

  clear() {
    this.a = null; this.b = null; this.enabled = false; this.key = null; this.remaining = 0;
    this.onChange();
  }
}
