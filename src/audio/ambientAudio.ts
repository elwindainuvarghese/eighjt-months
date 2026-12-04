/**
 * Romantic audio controller for "Crazy For You" (/assets/crazy-for-you.mp3)
 * with smooth ease-out fade-in at start, gentle S-curve fade-out at track end,
 * graceful pause/resume fades, and subtle Web Audio chimes for door & seal moments.
 */
export class RomanticAudioEngine {
  private audio: HTMLAudioElement;
  private ctx: AudioContext | null = null;
  private isPlaying = false;
  private userPaused = false;
  private isFadingOutToPause = false;
  private isRestartWaiting = false;
  private targetVolume = 0.78;
  private manualFadeStartVol = 0;
  private manualFadeTargetVol = 0;
  private manualFadeStartMs = 0;
  private manualFadeDurationMs = 0;
  private manualFadeAction: 'none' | 'fade-in' | 'fade-out-pause' = 'none';
  private rafId: number | null = null;
  private restartTimer: number | null = null;
  private onStateChange?: (playing: boolean) => void;

  private readonly startFadeSec = 2.4;
  private readonly endFadeSec = 5.0;
  private readonly endCutoffLeadSec = 0.25;
  private readonly restartPauseMs = 2200;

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

  public getUserPaused(): boolean {
    return this.userPaused;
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
   * Called on first user interaction (e.g. clicking the door or anywhere on screen)
   * if autoplay was initially blocked and user hasn't paused manually.
   */
  public async startOnGesture(): Promise<void> {
    if (this.userPaused || this.isPlaying || this.isRestartWaiting) return;
    await this.start(false);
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
      fromUserToggle && this.audio.currentTime > 1 && this.audio.currentTime < (this.audio.duration || 999) - 6
        ? 1000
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
    this.beginManualFade(this.audio.volume, 0, 650, 'fade-out-pause');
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
    if (this.rafId !== null) return;
    const tick = () => {
      this.updateAudioEnvelope();
      if (this.isPlaying || this.manualFadeAction !== 'none') {
        this.rafId = requestAnimationFrame(tick);
      } else {
        this.rafId = null;
      }
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private updateAudioEnvelope(): void {
    const now = performance.now();

    // 1. Handle smooth manual fade-in or fade-out-to-pause
    if (this.manualFadeAction !== 'none') {
      const t = Math.min(1, (now - this.manualFadeStartMs) / this.manualFadeDurationMs);
      const eased =
        this.manualFadeAction === 'fade-in'
          ? 1 - Math.pow(1 - t, 3)
          : t * t;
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

    // 2. Smoothly shape the natural intro & outro envelope of the track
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

    let envelope = 1;
    if (remaining < this.endFadeSec) {
      // Raised-cosine S-curve fade-out into complete stillness before track cutoff
      const p = Math.max(0, Math.min(1, (remaining - this.endCutoffLeadSec) / (this.endFadeSec - this.endCutoffLeadSec)));
      envelope = 0.5 * (1 - Math.cos(Math.PI * p));
    }

    this.audio.volume = Math.max(0, Math.min(1, this.targetVolume * envelope));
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

    // Brief peaceful breath after the outro fades out, then softly swell back in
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
    this.playOneShotBell(523.25, 0, 0.055, 1.5, ctx);
    this.playOneShotBell(659.25, 0.16, 0.055, 1.9, ctx);
  }

  public playSealSparkle(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playOneShotBell(n, idx * 0.07, 0.042, 1.6, ctx);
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
