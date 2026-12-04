/**
 * Pure Web Audio API romantic music-box / warm pad generator.
 * Produces soft, dreamy piano-like bell chords in F major / D minor (warm sentimental progression)
 * plus a gentle warm hearth crackle/ambience without any external audio asset dependencies.
 */
export class RomanticAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private isPlaying = false;
  private loopTimer: number | null = null;
  private noiseNode: AudioNode | null = null;
  private step = 0;

  // Warm romantic arpeggio chord progression: Fmaj7 -> Dm9 -> Bbmaj7 -> C6
  private readonly chords: number[][] = [
    [349.23, 440.0, 523.25, 659.25, 880.0], // Fmaj7
    [293.66, 349.23, 440.0, 523.25, 659.25], // Dm9
    [233.08, 349.23, 440.0, 587.33, 698.46], // Bbmaj7
    [261.63, 329.63, 392.0, 440.0, 523.25],  // C6
  ];

  public toggle(): boolean {
    if (this.isPlaying) {
      this.stop();
      return false;
    } else {
      this.start();
      return true;
    }
  }

  public getPlaying(): boolean {
    return this.isPlaying;
  }

  public start(): void {
    if (this.isPlaying) return;

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.001, this.ctx.currentTime);
    this.masterGain.gain.exponentialRampToValueAtTime(0.32, this.ctx.currentTime + 1.4);
    this.masterGain.connect(this.ctx.destination);

    this.isPlaying = true;
    this.startWarmHearth();
    this.scheduleNextNote();
  }

  public stop(): void {
    this.isPlaying = false;
    if (this.loopTimer !== null) {
      window.clearTimeout(this.loopTimer);
      this.loopTimer = null;
    }
    if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.001), now);
      this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);
    }
    if (this.noiseNode) {
      try {
        (this.noiseNode as AudioBufferSourceNode).stop();
      } catch {
        // already stopped
      }
      this.noiseNode = null;
    }
  }

  public playChime(freq = 659.25): void {
    if (!this.ctx || !this.masterGain || !this.isPlaying) return;
    this.triggerBellNote(freq, 0.12, 2.2);
    this.triggerBellNote(freq * 1.5, 0.06, 1.8);
  }

  public playDoorChime(): void {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    const target = this.masterGain ?? this.ctx.destination;
    // Soft warm two-note home chime
    this.playOneShotBell(523.25, 0, 0.09, 1.6, target);
    this.playOneShotBell(659.25, 0.16, 0.09, 2.0, target);
  }

  public playSealSparkle(): void {
    if (!this.ctx) return;
    const target = this.masterGain ?? this.ctx.destination;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playOneShotBell(n, idx * 0.07, 0.06, 1.8, target);
    });
  }

  private playOneShotBell(
    freq: number,
    delay: number,
    volume: number,
    duration: number,
    destination: AudioNode
  ): void {
    if (!this.ctx) return;
    const start = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, start);

    const overtoneGain = this.ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.18, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(gain);
    overtone.connect(overtoneGain);
    overtoneGain.connect(gain);
    gain.connect(destination);

    osc.start(start);
    overtone.start(start);
    osc.stop(start + duration + 0.05);
    overtone.stop(start + duration + 0.05);
  }

  private triggerBellNote(freq: number, volume: number, duration: number): void {
    if (!this.ctx || !this.masterGain) return;
    this.playOneShotBell(freq, 0, volume, duration, this.masterGain);
  }

  private scheduleNextNote(): void {
    if (!this.isPlaying || !this.ctx) return;
    const chordIdx = Math.floor(this.step / 6) % this.chords.length;
    const noteIdx = this.step % 6;
    const chord = this.chords[chordIdx];

    if (noteIdx === 0) {
      // Soft bass warmth on chord root
      this.triggerBellNote(chord[0] * 0.5, 0.075, 4.2);
    }

    const pattern = [0, 1, 2, 3, 4, 2];
    const freq = chord[pattern[noteIdx]];
    const velocity = noteIdx === 4 ? 0.11 : 0.075;
    this.triggerBellNote(freq, velocity, 2.8);

    this.step++;
    const intervalMs = noteIdx === 5 ? 920 : 540;
    this.loopTimer = window.setTimeout(() => this.scheduleNextNote(), intervalMs);
  }

  private startWarmHearth(): void {
    if (!this.ctx || !this.masterGain) return;
    // Gentle filtered brown-ish noise for cozy warm room atmosphere
    const bufferSize = this.ctx.sampleRate * 3;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.02 * white) / 1.02;
      data[i] = lastOut * 2.2;
      // Rare tiny soft hearth pop
      if (Math.random() < 0.00018) {
        data[i] += (Math.random() - 0.5) * 0.35;
      }
    }

    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;

    const hearthGain = this.ctx.createGain();
    hearthGain.gain.value = 0.08;

    src.connect(filter);
    filter.connect(hearthGain);
    hearthGain.connect(this.masterGain);
    src.start();
    this.noiseNode = src;
  }
}
