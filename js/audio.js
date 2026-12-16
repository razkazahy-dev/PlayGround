/* ============================================================
   ASTRAL FRACTURE — Audio (WebAudio synth, tanpa file eksternal)
   ============================================================ */
window.AstralAudio = (function () {
  let ctx = null;
  let master = null;
  let enabled = true;

  function ensure() {
    if (!enabled) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.22;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function tone(freq, dur, opts) {
    const c = ensure(); if (!c) return;
    opts = opts || {};
    const t0 = c.currentTime + (opts.delay || 0);
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = opts.type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (opts.to) osc.frequency.exponentialRampToValueAtTime(Math.max(20, opts.to), t0 + dur);
    const vol = (opts.vol == null ? 0.3 : opts.vol);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + Math.min(0.02, dur * 0.2));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    let node = osc;
    if (opts.lowpass) {
      const f = c.createBiquadFilter();
      f.type = 'lowpass'; f.frequency.value = opts.lowpass;
      osc.connect(f); node = f;
    }
    node.connect(g); g.connect(master);
    osc.start(t0); osc.stop(t0 + dur + 0.03);
  }

  function noise(dur, opts) {
    const c = ensure(); if (!c) return;
    opts = opts || {};
    const t0 = c.currentTime + (opts.delay || 0);
    const len = Math.max(1, Math.floor(c.sampleRate * dur));
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource(); src.buffer = buf;
    const f = c.createBiquadFilter(); f.type = opts.type || 'bandpass'; f.frequency.value = opts.freq || 1200; f.Q.value = opts.q || 0.9;
    const g = c.createGain(); g.gain.value = opts.vol == null ? 0.25 : opts.vol;
    src.connect(f); f.connect(g); g.connect(master);
    src.start(t0);
  }

  const sounds = {
    click() { tone(560, 0.06, { type: 'triangle', vol: 0.18, to: 360 }); },
    hover() { tone(880, 0.035, { type: 'sine', vol: 0.05 }); },
    draw() { tone(640, 0.07, { type: 'triangle', vol: 0.1, to: 820 }); },
    summon() { tone(150, 0.32, { type: 'sawtooth', vol: 0.16, to: 380, lowpass: 900 }); noise(0.25, { freq: 500, vol: 0.12 }); },
    seal() { tone(110, 0.3, { type: 'sine', vol: 0.3, to: 70 }); tone(1200, 0.25, { type: 'sine', vol: 0.07, to: 1800, delay: 0.05 }); },
    awaken() {
      tone(660, 0.5, { type: 'sine', vol: 0.2 }); tone(990, 0.5, { type: 'sine', vol: 0.14, delay: 0.06 });
      tone(1320, 0.6, { type: 'triangle', vol: 0.1, delay: 0.12 }); noise(0.5, { freq: 3200, vol: 0.08, type: 'highpass' });
    },
    attack() { noise(0.16, { freq: 1800, vol: 0.28, type: 'bandpass' }); tone(320, 0.16, { type: 'sawtooth', vol: 0.14, to: 110, lowpass: 1200 }); },
    hit() { tone(130, 0.22, { type: 'sine', vol: 0.36, to: 48 }); noise(0.12, { freq: 900, vol: 0.2 }); },
    death() { tone(300, 0.5, { type: 'sawtooth', vol: 0.16, to: 55, lowpass: 800 }); noise(0.4, { freq: 400, vol: 0.14 }); },
    spell() { tone(420, 0.3, { type: 'triangle', vol: 0.15, to: 900 }); noise(0.3, { freq: 2400, vol: 0.09, type: 'highpass' }); },
    fracture() { tone(240, 0.45, { type: 'sine', vol: 0.14, to: 900 }); tone(480, 0.45, { type: 'sine', vol: 0.08, to: 1400, delay: 0.05 }); },
    cosmic() {
      tone(70, 1.1, { type: 'sine', vol: 0.4, to: 38 }); tone(220, 0.9, { type: 'sawtooth', vol: 0.1, to: 80, lowpass: 600 });
      noise(0.9, { freq: 300, vol: 0.2, type: 'lowpass' });
    },
    link() { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.5, { type: 'triangle', vol: 0.13, delay: i * 0.07 })); },
    discard() { tone(280, 0.16, { type: 'triangle', vol: 0.12, to: 140 }); },
    heal() { tone(520, 0.3, { type: 'sine', vol: 0.12, to: 780 }); },
    endTurn() { tone(220, 0.25, { type: 'sine', vol: 0.12, to: 150 }); },
    win() { [392, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.9, { type: 'triangle', vol: 0.14, delay: i * 0.12 })); },
    lose() { [392, 329.63, 261.63, 196].forEach((f, i) => tone(f, 1.0, { type: 'sine', vol: 0.16, delay: i * 0.16 })); },
    error() { tone(180, 0.12, { type: 'square', vol: 0.08, to: 130 }); },
  };

  function play(name) {
    if (!enabled) return;
    try { if (sounds[name]) sounds[name](); } catch (e) { /* audio opsional */ }
  }
  function setEnabled(v) { enabled = !!v; if (enabled) ensure(); }
  function isEnabled() { return enabled; }
  function unlock() { ensure(); }

  return { play, setEnabled, isEnabled, unlock };
})();
