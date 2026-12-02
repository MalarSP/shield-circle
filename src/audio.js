window.ShieldCircle = window.ShieldCircle || {};

class SoundFX {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensureContext() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  playTone({ freq = 440, endFreq = null, type = "sine", duration = 0.12, gain = 0.14, delay = 0 }) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.exponentialRampToValueAtTime(gain, now + 0.012);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(amp);
    amp.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  block(perfect = false) {
    if (perfect) {
      this.playTone({ freq: 620, endFreq: 980, type: "triangle", duration: 0.12, gain: 0.16 });
      this.playTone({ freq: 930, endFreq: 1240, type: "sine", duration: 0.14, gain: 0.1, delay: 0.03 });
    } else {
      this.playTone({ freq: 440, endFreq: 660, type: "triangle", duration: 0.09, gain: 0.13 });
    }
  }

  bounce() {
    this.playTone({ freq: 310, endFreq: 520, type: "sine", duration: 0.08, gain: 0.08 });
  }

  targetHit() {
    this.playTone({ freq: 520, endFreq: 240, type: "sawtooth", duration: 0.16, gain: 0.12 });
    this.playTone({ freq: 780, endFreq: 1040, type: "triangle", duration: 0.14, gain: 0.11, delay: 0.04 });
  }

  coreHit() {
    this.playTone({ freq: 180, endFreq: 58, type: "sawtooth", duration: 0.24, gain: 0.2 });
  }

  stepClear() {
    this.playTone({ freq: 523.25, type: "triangle", duration: 0.12, gain: 0.14, delay: 0 });
    this.playTone({ freq: 659.25, type: "triangle", duration: 0.12, gain: 0.14, delay: 0.09 });
    this.playTone({ freq: 783.99, type: "triangle", duration: 0.22, gain: 0.16, delay: 0.18 });
  }

  win() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      this.playTone({ freq, type: "triangle", duration: 0.2, gain: 0.15, delay: i * 0.09 });
    });
  }

  lose() {
    const notes = [330, 261.63, 196];
    notes.forEach((freq, i) => {
      this.playTone({ freq, type: "sawtooth", duration: 0.22, gain: 0.13, delay: i * 0.12 });
    });
  }
}

window.ShieldCircle.sfx = new SoundFX();
