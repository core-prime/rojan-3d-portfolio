// Lightweight Web Audio API synthesizer for subtle retro PC sounds
class RetroAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensureCtx() {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  tone(freq, duration = 0.06, type = 'square', gainVal = 0.035, delay = 0) {
    const ctx = this.ensureCtx();
    if (!ctx) return;

    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(gainVal, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(start);
    osc.stop(start + duration + 0.01);
  }

  click() {
    this.tone(680, 0.03, 'triangle', 0.03);
  }

  openWindow() {
    this.tone(440, 0.05, 'triangle', 0.03, 0);
    this.tone(660, 0.07, 'triangle', 0.03, 0.04);
  }

  closeWindow() {
    this.tone(520, 0.05, 'triangle', 0.025, 0);
    this.tone(340, 0.07, 'triangle', 0.025, 0.04);
  }

  bootChime() {
    this.tone(523.25, 0.14, 'sine', 0.05, 0.05);
    this.tone(659.25, 0.14, 'sine', 0.05, 0.17);
    this.tone(783.99, 0.18, 'sine', 0.05, 0.29);
    this.tone(1046.5, 0.35, 'sine', 0.05, 0.43);
  }

  score() {
    this.tone(587.33, 0.07, 'square', 0.025, 0);
    this.tone(880, 0.11, 'square', 0.025, 0.06);
  }

  gameOver() {
    this.tone(300, 0.12, 'sawtooth', 0.03, 0);
    this.tone(220, 0.2, 'sawtooth', 0.03, 0.12);
  }
}

export const retroAudio = new RetroAudio();
