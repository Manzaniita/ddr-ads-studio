/**
 * Lightweight Web Audio API engine for DDR Ads Studio preview:
 * - Modern electronic tech music pulse bed (A2 Music)
 * - Subtle transition whoosh on scene cut (A6 Transitions)
 * - Crisp tech activation chime on PiP / Night Flare (A3 SFX)
 * Zero downloads, $0 cost, <1% CPU.
 */

class StudioAudioEngine {
  private ctx: AudioContext | null = null;
  private musicTimer: number | null = null;
  private step = 0;
  private musicGain = 0.12;
  private sfxGain = 0.25;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public setLevels(musicVolume: number, sfxVolume: number): void {
    this.musicGain = Math.max(0, Math.min(0.28, musicVolume * 0.22));
    this.sfxGain = Math.max(0, Math.min(0.5, sfxVolume * 0.4));
  }

  public startMusic(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.musicTimer !== null) return;

    // 124 BPM modern minimal tech bass/pluck pulse
    const notes = [110, 110, 130.81, 110, 146.83, 110, 130.81, 98];
    const playStep = () => {
      if (!this.ctx || this.musicGain <= 0.002) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(notes[this.step % notes.length], now);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(520, now);
      filter.frequency.exponentialRampToValueAtTime(180, now + 0.18);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(this.musicGain, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.22);

      // Subtle soft hi-hat on off-beats
      if (this.step % 2 === 1) {
        this.playHat(now, this.musicGain * 0.22);
      }
      this.step += 1;
    };

    playStep();
    this.musicTimer = window.setInterval(playStep, 242);
  }

  public stopMusic(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private playHat(now: number, vol: number): void {
    if (!this.ctx) return;
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.04);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(7500, now);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
    noise.connect(hp);
    hp.connect(g);
    g.connect(this.ctx.destination);
    noise.start(now);
  }

  public playWhoosh(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.sfxGain <= 0.005) return;
    const now = ctx.currentTime;
    const bufferSize = Math.floor(ctx.sampleRate * 0.22);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(400, now);
    bp.frequency.exponentialRampToValueAtTime(2400, now + 0.14);
    bp.frequency.exponentialRampToValueAtTime(600, now + 0.22);
    bp.Q.value = 1.8;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(this.sfxGain * 0.45, now + 0.08);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

    noise.connect(bp);
    bp.connect(g);
    g.connect(ctx.destination);
    noise.start(now);
  }

  public playFeaturePing(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.sfxGain <= 0.005) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(1320, now + 0.09);
    g.gain.setValueAtTime(this.sfxGain * 0.35, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.25);
  }
}

export const studioAudio = new StudioAudioEngine();
