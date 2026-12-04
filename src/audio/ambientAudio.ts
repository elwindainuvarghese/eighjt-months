/**
 * Romantic audio controller for "Crazy For You" (/assets/crazy-for-you.mp3)
 * Designed for smooth perceived-loudness fade-in at start (quadratic ease-in),
 * silky end fade-out before track cutoff, seamless rest & restart while reading,
 * and subtle Web Audio chimes for door & seal interactions.
 */
export class RomanticAudioEngine {
  private audio: HTMLAudioElement;
  private ctx: AudioContext | null = null;
  private isPlaying = false;
  private userPaused = false;
  private isFadingOutToPause = false;
  private isRestartWaiting = false;
  private targetVolume = 0.76;
  private manualFadeStartVol = 0;
  private manualFadeTargetVol = 0;
  private manualFadeStartMs = 0;
  private manualFadeDurationMs = 0;
  private manualFadeAction: 'none' | 'fade-in' | 'fade-out-pause' = 'none';
  private timerId: number | null = null;
  private restartTimer: number | null = null;
  private onStateChange?: (playing: boolean) => void;

  private readonly startFadeSec = 3.5;
  private readonly endFadeSec = 7.0;
  private readonly endCutoffLeadSec = 0.8;
  private readonly restartPauseMs = 2500;

  constructor(onStateChange?: (playing: boolean) => void) {
    this.onStateChange = onStateChange;
    this.audio = new Audio('/assets/crazy-for-you.mp3');
    this.audio.preload = 'auto';
    this.audio.loop = false;
    this.audio.volume = 0;

    this.audio.addEventListener('ended', () => {
      this.handleTrackEnded();
    });
  }

  public getPlaying(): boolean {
    return this.isPlaying;
  }

  /**
   * Attempts gentle playback on initial load; falls back gracefully when browser
   * autoplay policy waits for the first click/tap gesture.
   */
  public async tryAutoStart(): Promise<boolean> {
    if (this.userPaused || this.isPlaying) return this.isPlaying;
    return this.start(false);
  }

  /**
   * Ensures music starts smoothly on gesture unless manually paused by the user.
   */
  public async startOnGesture(desiredVol = 0.76): Promise<void> {
    this.targetVolume = desiredVol;
    if (this.userPaused) return;
    if (!this.isPlaying && !this.isRestartWaiting) {
      await this.start(false);
    } else if (this.isPlaying && this.manualFadeAction === 'none') {
      const dur = this.audio.duration;
      if (Number.isFinite(dur) && dur - this.audio.currentTime < this.endFadeSec) return;
      // Smoothly adjust volume between outside ambience and reading warmth
      this.beginManualFade(this.audio.volume, this.targetVolume, 1800, 'fade-in');
      this.startMonitorLoop();
    }
  }

  public setSceneVolume(desiredVol: number, durationMs = 1800): void {
    this.targetVolume = desiredVol;
    const dur = this.audio.duration;
    if (Number.isFinite(dur) && dur - this.audio.currentTime < this.endFadeSec) return;
    if (this.isPlaying && !this.isFadingOutToPause) {
      this.beginManualFade(this.audio.volume, desiredVol, durationMs, 'fade-in');
      this.startMonitorLoop();
    }
  }

  public async toggle(): Promise<boolean> {
    if (this.isPlaying && !this.isFadingOutToPause) {
      this.userPaused = true;
      this.pauseSmoothly();
      return false;
    } else {
      this.userPaused = false;
      await this.start(true);
      return this.isPlaying;
    }
  }

  public async start(fromUserToggle = false): Promise<boolean> {
    if (this.restartTimer !== null) {
      window.clearTimeout(this.restartTimer);
      this.restartTimer = null;
      this.isRestartWaiting = false;
    }

    const fadeDurationMs =
      fromUserToggle && this.audio.currentTime > 1 && this.audio.currentTime < (this.audio.duration || 999) - 8
        ? 1200
        : this.startFadeSec * 1000;

    try {
      const startVol = this.isFadingOutToPause ? this.audio.volume : 0;
      this.audio.volume = startVol;
      await this.audio.play();
      this.isPlaying = true;
      this.isFadingOutToPause = false;
      this.beginManualFade(startVol, this.targetVolume, fadeDurationMs, 'fade-in');
      this.startMonitorLoop();
      this.onStateChange?.(true);
      return true;
    } catch {
      this.isPlaying = false;
      this.onStateChange?.(false);
      return false;
    }
  }

  public pauseSmoothly(): void {
    if (this.restartTimer !== null) {
      window.clearTimeout(this.restartTimer);
      this.restartTimer = null;
      this.isRestartWaiting = false;
    }
    this.isPlaying = false;
    this.isFadingOutToPause = true;
    this.onStateChange?.(false);
    this.beginManualFade(this.audio.volume, 0, 900, 'fade-out-pause');
    this.startMonitorLoop();
  }

  private beginManualFade(
    from: number,
    to: number,
    durationMs: number,
    action: 'fade-in' | 'fade-out-pause'
  ): void {
    this.manualFadeStartVol = from;
    this.manualFadeTargetVol = to;
    this.manualFadeStartMs = performance.now();
    this.manualFadeDurationMs = Math.max(durationMs, 16);
    this.manualFadeAction = action;
  }

  private startMonitorLoop(): void {
    if (this.timerId !== null) return;
    // 50ms interval remains reliable even while scrolling or rendering heavy frames
    this.timerId = window.setInterval(() => {
      this.updateAudioEnvelope();
      if (!this.isPlaying && this.manualFadeAction === 'none') {
        if (this.timerId !== null) {
          window.clearInterval(this.timerId);
          this.timerId = null;
        }
      }
    }, 50);
  }

  private updateAudioEnvelope(): void {
    const now = performance.now();

    if (this.manualFadeAction !== 'none') {
      const t = Math.min(1, (now - this.manualFadeStartMs) / this.manualFadeDurationMs);
      // Quadratic ease-in for gentle perceived-loudness fade-in; smooth fade-out
      const eased =
        this.manualFadeAction === 'fade-in'
          ? t * t
          : 1 - (1 - t) * (1 - t);
      const v = this.manualFadeStartVol + (this.manualFadeTargetVol - this.manualFadeStartVol) * eased;
      this.audio.volume = Math.max(0, Math.min(1, v));

      if (t >= 1) {
        if (this.manualFadeAction === 'fade-out-pause') {
          this.audio.pause();
          this.isFadingOutToPause = false;
        }
        this.manualFadeAction = 'none';
      }
      return;
    }

    if (!this.isPlaying) return;

    const dur = this.audio.duration;
    const cur = this.audio.currentTime;
    if (!Number.isFinite(dur) || dur <= 0) return;

    const remaining = dur - cur;
    if (remaining <= this.endCutoffLeadSec) {
      this.audio.volume = 0;
      this.audio.pause();
      this.handleTrackEnded();
      return;
    }

    if (remaining < this.endFadeSec) {
      // Smooth squared-sine taper down to complete silence before track end
      const p = Math.max(
        0,
        Math.min(1, (remaining - this.endCutoffLeadSec) / (this.endFadeSec - this.endCutoffLeadSec))
      );
      const envelope = p * p;
      this.audio.volume = Math.max(0, Math.min(1, this.targetVolume * envelope));
    } else {
      this.audio.volume = this.targetVolume;
    }
  }

  private handleTrackEnded(): void {
    if (this.isRestartWaiting) return;
    this.isPlaying = false;
    this.manualFadeAction = 'none';
    this.audio.volume = 0;
    this.audio.currentTime = 0;

    if (this.userPaused) {
      this.onStateChange?.(false);
      return;
    }

    this.isRestartWaiting = true;
    this.restartTimer = window.setTimeout(() => {
      this.isRestartWaiting = false;
      this.restartTimer = null;
      if (!this.userPaused) {
        void this.start(false);
      }
    }, this.restartPauseMs);
  }

  public playChime(freq = 659.25): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.playOneShotBell(freq, 0, 0.045, 1.5, ctx);
  }

  public playDoorChime(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.playOneShotBell(523.25, 0, 0.05, 1.5, ctx);
    this.playOneShotBell(659.25, 0.16, 0.05, 1.9, ctx);
  }

  public playSealSparkle(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playOneShotBell(n, idx * 0.07, 0.04, 1.6, ctx);
    });
  }

  private ensureContext(): AudioContext | null {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private playOneShotBell(
    freq: number,
    delay: number,
    volume: number,
    duration: number,
    ctx: AudioContext
  ): void {
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();
    const overtoneGain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, start);
    overtoneGain.gain.setValueAtTime(0.16, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(gain);
    overtone.connect(overtoneGain);
    overtoneGain.connect(gain);
    gain.connect(ctx.destination);

    osc.start(start);
    overtone.start(start);
    osc.stop(start + duration + 0.05);
    overtone.stop(start + duration + 0.05);
  }
}
