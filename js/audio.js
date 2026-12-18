// Tiny Web Audio synth — no assets, all sounds generated on the fly.
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.enabled = true;
  }

  init() {
    if (!this.enabled) return false;
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return false;
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.5;
        this.master.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return true;
    } catch {
      return false;
    }
  }

  setEnabled(v) {
    this.enabled = !!v;
    if (this.enabled) this.init();
  }

  _ok() {
    if (!this.enabled) return false;
    if (!this.ctx) return this.init();
    try { if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {}); } catch {}
    return true;
  }

  tone(freq, dur, { type = 'sine', gain = 0.12, when = 0, slide = 0, attack = 0.008 } = {}) {
    if (!this._ok()) return;
    try {
      const t = this.ctx.currentTime + when;
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, t);
      if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq * slide), t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(gain, t + attack);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(this.master);
      o.start(t); o.stop(t + dur + 0.04);
    } catch {}
  }

  noise(dur, { gain = 0.12, when = 0, freq = 1400, q = 0.8, type = 'bandpass', slide = 0 } = {}) {
    if (!this._ok()) return;
    try {
      const t = this.ctx.currentTime + when;
      const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      const src = this.ctx.createBufferSource(); src.buffer = buf;
      const f = this.ctx.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
      if (slide) f.frequency.exponentialRampToValueAtTime(Math.max(40, freq * slide), t + dur);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(gain, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(f); f.connect(g); g.connect(this.master);
      src.start(t); src.stop(t + dur + 0.03);
    } catch {}
  }

  click() {
    this.tone(720, 0.055, { type: 'triangle', gain: 0.075, slide: 0.7 });
    this.noise(0.035, { gain: 0.035, freq: 2600, q: 2 });
  }

  hover() { this.tone(1100, 0.025, { type: 'sine', gain: 0.022 }); }

  tab() {
    this.tone(420, 0.06, { type: 'triangle', gain: 0.065, slide: 1.4 });
    this.tone(840, 0.07, { type: 'sine', gain: 0.04, when: 0.03 });
  }

  buy() {
    [660, 880, 1175].forEach((f, i) => this.tone(f, 0.16, { type: 'triangle', gain: 0.095, when: i * 0.065 }));
    this.noise(0.12, { gain: 0.045, freq: 3200, q: 1.2, when: 0.12 });
  }

  coin() {
    this.tone(1568, 0.09, { type: 'triangle', gain: 0.08, when: 0 });
    this.tone(2093, 0.22, { type: 'triangle', gain: 0.085, when: 0.07 });
    this.noise(0.06, { gain: 0.03, freq: 5200, q: 2, when: 0.02 });
  }

  sell() {
    [1175, 988, 1318].forEach((f, i) => this.tone(f, 0.11, { type: 'triangle', gain: 0.07, when: i * 0.055 }));
  }

  error() {
    this.tone(170, 0.16, { type: 'sawtooth', gain: 0.055, slide: 0.65 });
    this.tone(150, 0.18, { type: 'sawtooth', gain: 0.045, slide: 0.65, when: 0.11 });
  }

  whoosh() {
    this.noise(0.3, { gain: 0.11, freq: 500, q: 0.7, type: 'bandpass', slide: 4 });
  }

  rip() {
    this.noise(0.12, { gain: 0.2, freq: 2400, q: 0.7, when: 0 });
    this.noise(0.5, { gain: 0.15, freq: 900, q: 0.5, when: 0.06, slide: 0.35 });
    this.tone(240, 0.35, { type: 'sawtooth', gain: 0.04, when: 0.05, slide: 0.4 });
    for (let i = 0; i < 5; i++) this.tone(900 + Math.random() * 900, 0.035, { type: 'square', gain: 0.022, when: 0.04 + i * 0.055 });
  }

  flip() {
    this.noise(0.085, { gain: 0.075, freq: 2800, q: 0.8, when: 0, slide: 0.5 });
    this.tone(520, 0.09, { type: 'triangle', gain: 0.055, slide: 1.7 });
  }

  card(rarity) {
    const seq = {
      common: [523, 659], rare: [523, 784, 1046], sr: [523, 659, 784, 1046, 1318],
      ur: [523, 659, 784, 1046, 1318, 1568, 2093], sh: [392, 523, 659, 784, 1046, 1318, 1568, 2093, 2637],
    }[rarity] || [523, 659];
    seq.forEach((f, i) => {
      const when = i * (rarity === 'common' ? 0.06 : 0.075);
      this.tone(f, rarity === 'sh' ? 0.5 : 0.3, { type: 'triangle', gain: rarity === 'common' ? 0.06 : 0.085, when });
      if (rarity !== 'common') this.tone(f * 2, 0.35, { type: 'sine', gain: 0.03, when: when + 0.01 });
    });
    if (rarity === 'sr' || rarity === 'ur' || rarity === 'sh') {
      const rounds = rarity === 'sh' ? 12 : rarity === 'ur' ? 8 : 4;
      for (let i = 0; i < rounds; i++) this.tone(2200 + Math.random() * 2400, 0.16, { type: 'sine', gain: 0.028, when: 0.25 + i * 0.075 });
      this.noise(rarity === 'sh' ? 0.9 : 0.5, { gain: 0.045, freq: 5200, q: 0.7, when: 0.12, slide: 0.6 });
    }
    if (rarity === 'sh') {
      [130.8, 196, 261.6].forEach(f => this.tone(f, 1.2, { type: 'sawtooth', gain: 0.028, when: 0.05, attack: 0.25 }));
    }
  }

  claim() {
    [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.28, { type: 'triangle', gain: 0.09, when: i * 0.085 }));
    this.coin();
    this.coin();
  }

  buff() {
    [587, 740, 880, 1175].forEach((f, i) => this.tone(f, 0.32, { type: 'sine', gain: 0.085, when: i * 0.075 }));
    this.noise(0.55, { gain: 0.045, freq: 3200, q: 1.2, when: 0.04 });
    this.tone(1760, 0.5, { type: 'triangle', gain: 0.04, when: 0.3 });
  }

  levelUp() {
    [392, 523, 659, 784, 1046, 1318].forEach((f, i) => this.tone(f, 0.36, { type: 'triangle', gain: 0.1, when: i * 0.085 }));
  }

  boxShake() {
    for (let i = 0; i < 4; i++) {
      this.tone(90 + i * 8, 0.12, { type: 'triangle', gain: 0.11, when: i * 0.17, slide: 0.75 });
      this.noise(0.08, { gain: 0.07, freq: 380 + i * 60, q: 0.6, when: i * 0.17 });
    }
  }

  boxOpen(rare = false) {
    this.noise(0.45, { gain: 0.13, freq: 300, q: 0.6, type: 'lowpass', slide: 5 });
    const seq = rare ? [392, 523, 659, 784, 1046, 1318] : [392, 523, 659, 784];
    seq.forEach((f, i) => this.tone(f, 0.32, { type: 'triangle', gain: 0.09, when: 0.2 + i * 0.075 }));
  }
}

export const Sound = new SoundEngine();
