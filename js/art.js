/* ============================================================
   ASTRAL FRACTURE — Procedural Card Art (SVG)
   Setiap kartu mendapat ilustrasi unik yang dihasilkan dari id-nya.
   ============================================================ */
window.AstralArt = (function () {
  let counter = 0;

  function hash(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const n = (v) => Math.round(v * 10) / 10;

  const TYPE_TINT = { entity: '#b9a7ff', rift: '#5ff0e0', relic: '#f2cf86', echo: '#ff9ac2' };

  function stars(rand, w, h, count) {
    let s = '';
    for (let i = 0; i < count; i++) {
      const x = n(rand() * w), y = n(rand() * h * 0.8), r = n(0.3 + rand() * 1.1), o = n(0.15 + rand() * 0.7);
      s += `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity="${o}"/>`;
    }
    return s;
  }

  function silhouette(kind, rand, accent) {
    const cx = 120 + (rand() - 0.5) * 8;
    const base = 168;
    const fill = '#06040e';
    const rim = accent;
    const stroke = `stroke="${rim}" stroke-opacity=".6" stroke-width="1.3"`;
    const dim = `stroke="${rim}" stroke-opacity=".25" stroke-width="1" fill="none"`;
    let g = '';

    const eyes = (x, y, gap) =>
      `<circle cx="${n(x - gap)}" cy="${n(y)}" r="1.7" fill="${rim}" filter="url(#glow)"/>` +
      `<circle cx="${n(x + gap)}" cy="${n(y)}" r="1.7" fill="${rim}" filter="url(#glow)"/>`;

    if (kind === 'saint') {
      g += `<ellipse cx="${cx}" cy="58" rx="44" ry="13" fill="none" stroke="${rim}" stroke-opacity=".22" stroke-width="1"/>`;
      g += `<ellipse cx="${cx}" cy="58" rx="31" ry="8.5" fill="none" stroke="${rim}" stroke-opacity=".5" stroke-width="1.4" filter="url(#glow)"/>`;
      for (let i = 0; i < 7; i++) {
        const x = cx - 17 + i * 5.6;
        g += `<line x1="${n(x)}" y1="62" x2="${n(x + (rand() - 0.5) * 6)}" y2="${n(40 - rand() * 12)}" ${dim}/>`;
      }
      g += `<path d="M ${cx - 32} ${base} L ${cx - 20} 106 Q ${cx} 94 ${cx + 20} 106 L ${cx + 32} ${base} Z" fill="${fill}" ${stroke}/>`;
      g += `<path d="M ${cx - 12} 108 L ${cx - 4} ${base} M ${cx + 12} 108 L ${cx + 5} ${base}" ${dim}/>`;
      g += `<circle cx="${cx}" cy="80" r="12" fill="${fill}" ${stroke}/>`;
      g += eyes(cx, 80, 4.2);
      g += `<path d="M ${cx - 26} 118 Q ${cx - 40} 134 ${cx - 30} 152" ${dim}/>`;
      g += `<path d="M ${cx + 26} 118 Q ${cx + 40} 134 ${cx + 30} 152" ${dim}/>`;
      g += `<path d="M ${cx} 118 l7 10 -7 12 -7 -12 Z" fill="${rim}" opacity=".75" filter="url(#glow)"/>`;
      g += `<path d="M ${cx - 8} 132 l-6 34 M ${cx + 9} 138 l7 28" stroke="${rim}" stroke-opacity=".3" stroke-width="1"/>`;
    }

    if (kind === 'choir') {
      const specs = [[cx - 46, 112, 0.82], [cx + 2, 100, 1.02], [cx + 46, 118, 0.74]];
      specs.forEach(([x, top, sc], i) => {
        const w = 20 * sc;
        g += `<path d="M ${n(x - w)} ${base} L ${n(x - w * 0.55)} ${n(top)} Q ${n(x)} ${n(top - 12)} ${n(x + w * 0.55)} ${n(top)} L ${n(x + w)} ${base} Z" fill="${fill}" ${stroke}/>`;
        g += `<circle cx="${n(x)}" cy="${n(top - 8)}" r="${n(8 * sc)}" fill="${fill}" ${stroke}/>`;
        g += `<ellipse cx="${n(x)}" cy="${n(top - 1)}" rx="${n(2.2 * sc)}" ry="${n(1.3 * sc)}" fill="${rim}" opacity=".8" filter="url(#glow)"/>`;
        if (i === 1) {
          g += `<path d="M ${n(x - 26)} ${n(top + 20)} Q ${n(x)} ${n(top + 8)} ${n(x + 26)} ${n(top + 20)}" ${dim}/>`;
          g += `<path d="M ${n(x - 32)} ${n(top + 34)} Q ${n(x)} ${n(top + 20)} ${n(x + 32)} ${n(top + 34)}" ${dim}/>`;
        }
      });
    }

    if (kind === 'blade') {
      g += `<path d="M ${cx + 6} 126 L ${cx + 62} 46" stroke="${rim}" stroke-width="3.2" stroke-linecap="round" opacity=".9" filter="url(#glow)"/>`;
      g += `<path d="M ${cx + 6} 126 L ${cx + 62} 46" stroke="#fff" stroke-width=".8" opacity=".8"/>`;
      g += `<path d="M ${cx + 2} 132 L ${cx + 16} 122" stroke="${rim}" stroke-width="3" stroke-linecap="round"/>`;
      g += `<path d="M ${cx - 9} ${base} L ${cx - 5} 102 Q ${cx} 92 ${cx + 5} 102 L ${cx + 9} ${base} Z" fill="${fill}" ${stroke}/>`;
      g += `<circle cx="${cx}" cy="86" r="10" fill="${fill}" ${stroke}/>`;
      g += eyes(cx, 86, 3.4);
      g += `<path d="M ${cx - 10} 110 Q ${cx - 26} 118 ${cx - 20} 134" ${dim}/>`;
      g += `<path d="M ${cx + 8} 112 Q ${cx + 20} 118 ${cx + 18} 128" ${dim}/>`;
      g += `<path d="M ${cx - 40} 150 Q ${cx - 14} 140 ${cx + 30} 66" stroke="${rim}" stroke-opacity=".18" stroke-width="1"/>`;
      g += `<path d="M ${cx - 30} 158 Q ${cx - 4} 146 ${cx + 40} 72" stroke="${rim}" stroke-opacity=".12" stroke-width="1"/>`;
    }

    if (kind === 'warden') {
      g += `<path d="M ${cx - 46} 168 L ${cx - 46} 78 Q ${cx} 44 ${cx + 46} 78 L ${cx + 46} 168" ${dim}/>`;
      g += `<path d="M ${cx - 34} 168 L ${cx - 30} 112 L ${cx + 30} 112 L ${cx + 34} 168 Z" fill="${fill}" ${stroke}/>`;
      g += `<path d="M ${cx - 22} 112 L ${cx - 18} 90 Q ${cx} 80 ${cx + 18} 90 L ${cx + 22} 112" fill="${fill}" ${stroke}/>`;
      g += `<path d="M ${cx - 12} 92 L ${cx - 26} 74 M ${cx + 12} 92 L ${cx + 26} 74" stroke="${rim}" stroke-opacity=".7" stroke-width="2"/>`;
      g += `<rect x="${cx - 9}" y="96" width="18" height="5" rx="1" fill="${rim}" opacity=".75" filter="url(#glow)"/>`;
      g += `<ellipse cx="${cx - 30}" cy="136" rx="16" ry="22" fill="${fill}" ${stroke}/>`;
      g += `<path d="M ${cx - 30} 118 L ${cx - 30} 154 M ${cx - 42} 128 L ${cx - 18} 128" ${dim}/>`;
      g += `<path d="M ${cx + 18} 150 L ${cx + 18} 120" stroke="${rim}" stroke-opacity=".5" stroke-width="2.4"/>`;
      g += `<path d="M ${cx + 4} 100 l-4 40 M ${cx + 26} 104 l6 30" stroke="${rim}" stroke-opacity=".25"/>`;
    }

    if (kind === 'penitent') {
      g += `<path d="M ${cx - 30} ${base} Q ${cx - 26} 128 ${cx - 10} 118 Q ${cx} 112 ${cx + 6} 120 Q ${cx + 22} 132 ${cx + 26} ${base} Z" fill="${fill}" ${stroke}/>`;
      g += `<circle cx="${cx - 2}" cy="112" r="9" fill="${fill}" ${stroke}/>`;
      g += `<path d="M ${cx - 14} 104 Q ${cx - 2} 96 ${cx + 10} 104" ${dim}/>`;
      g += `<path d="M ${cx - 34} 150 Q ${cx - 10} 156 ${cx + 12} 146" stroke="${rim}" stroke-opacity=".35" stroke-width="1.2" stroke-dasharray="2 3"/>`;
      g += `<path d="M ${cx - 44} 158 q 8 -10 16 0 q 8 -10 16 0" stroke="${rim}" stroke-opacity=".25" fill="none"/>`;
      g += `<circle cx="${cx + 28}" cy="142" r="2" fill="${rim}" opacity=".8" filter="url(#glow)"/>`;
      g += `<path d="M ${cx - 6} 124 l4 26 M ${cx + 6} 128 l2 20" stroke="${rim}" stroke-opacity=".22"/>`;
    }

    if (kind === 'seraph') {
      for (let side = -1; side <= 1; side += 2) {
        for (let i = 0; i < 3; i++) {
          const len = 74 - i * 16;
          g += `<path d="M ${cx} 104 Q ${cx + side * len * 0.6} ${86 - i * 12} ${cx + side * len} ${62 + i * 22}" fill="none" stroke="${rim}" stroke-opacity="${0.18 + i * 0.12}" stroke-width="1.4"/>`;
          g += `<path d="M ${cx} 110 Q ${cx + side * len * 0.5} ${110 - i * 8} ${cx + side * (len - 8)} ${96 + i * 16}" fill="none" stroke="${rim}" stroke-opacity=".12" stroke-width="1"/>`;
        }
      }
      g += `<path d="M ${cx - 11} ${base} L ${cx - 7} 104 Q ${cx} 96 ${cx + 7} 104 L ${cx + 11} ${base} Z" fill="${fill}" ${stroke}/>`;
      g += `<circle cx="${cx}" cy="84" r="9" fill="${fill}" ${stroke}/>`;
      g += `<circle cx="${cx}" cy="66" r="18" fill="none" stroke="${rim}" stroke-opacity=".4" stroke-width="1.2" stroke-dasharray="1 4"/>`;
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2;
        g += `<line x1="${n(cx + Math.cos(a) * 18)}" y1="${n(66 + Math.sin(a) * 18)}" x2="${n(cx + Math.cos(a) * 25)}" y2="${n(66 + Math.sin(a) * 25)}" stroke="${rim}" stroke-opacity=".55"/>`;
      }
      g += `<path d="M ${cx} 92 l6 8 -6 9 -6 -9 Z" fill="${rim}" opacity=".8" filter="url(#glow)"/>`;
    }

    if (kind === 'nullith') {
      g += `<path d="M ${cx - 24} ${base} L ${cx - 18} 108 Q ${cx} 98 ${cx + 18} 108 L ${cx + 24} ${base} Z" fill="${fill}" ${stroke}/>`;
      for (let i = 0; i < 4; i++) {
        g += `<ellipse cx="${cx}" cy="${74 - i * 5}" rx="${30 - i * 4}" ry="${8 - i}" fill="none" stroke="${rim}" stroke-opacity="${0.5 - i * 0.08}" stroke-width="1.3" filter="url(#glow)"/>`;
      }
      for (let i = 0; i < 6; i++) {
        const a = rand() * Math.PI * 2, r = 24 + rand() * 30;
        g += `<rect x="${n(cx + Math.cos(a) * r)}" y="${n(76 + Math.sin(a) * r * 0.7)}" width="3" height="3" fill="${rim}" opacity=".6" transform="rotate(${n(rand() * 90)} ${n(cx + Math.cos(a) * r)} ${n(76 + Math.sin(a) * r * 0.7)})"/>`;
      }
      g += `<path d="M ${cx - 16} 122 L ${cx - 10} 158 M ${cx + 16} 122 L ${cx + 10} 158" ${dim}/>`;
      g += `<circle cx="${cx}" cy="74" r="3" fill="#fff" opacity=".9" filter="url(#glow)"/>`;
    }

    if (kind === 'bride') {
      g += `<path d="M ${cx - 38} ${base} Q ${cx - 22} 140 ${cx - 12} 106 Q ${cx} 98 ${cx + 12} 106 Q ${cx + 22} 140 ${cx + 38} ${base} Z" fill="${fill}" ${stroke}/>`;
      g += `<path d="M ${cx - 12} 104 Q ${cx - 30} 90 ${cx - 26} 60 Q ${cx - 12} 50 ${cx} 52 Q ${cx + 12} 50 ${cx + 26} 60 Q ${cx + 30} 90 ${cx + 12} 104 Z" fill="${fill}" stroke="${rim}" stroke-opacity=".4" stroke-width="1"/>`;
      g += `<circle cx="${cx}" cy="74" r="9" fill="${fill}" ${stroke}/>`;
      g += eyes(cx, 74, 3.2);
      g += `<path d="M ${cx - 26} 70 Q ${cx - 46} 92 ${cx - 40} 128 M ${cx + 26} 70 Q ${cx + 46} 92 ${cx + 40} 128" ${dim}/>`;
      g += `<path d="M ${cx - 20} 110 Q ${cx - 34} 140 ${cx - 26} 164 M ${cx + 20} 110 Q ${cx + 34} 140 ${cx + 26} 164" stroke="${rim}" stroke-opacity=".3" fill="none"/>`;
      g += `<path d="M ${cx - 10} 150 l20 0 M ${cx - 6} 158 l12 0" stroke="${rim}" stroke-opacity=".25"/>`;
      g += `<circle cx="${cx}" cy="112" r="2" fill="${rim}" opacity=".9" filter="url(#glow)"/>`;
    }

    if (kind === 'leviathan') {
      g += `<path d="M ${cx - 92} 150 C ${cx - 50} 116, ${cx - 10} 160, ${cx + 24} 128 S ${cx + 78} 96, ${cx + 96} 108" fill="none" stroke="${fill}" stroke-width="30" stroke-linecap="round"/>`;
      g += `<path d="M ${cx - 92} 150 C ${cx - 50} 116, ${cx - 10} 160, ${cx + 24} 128 S ${cx + 78} 96, ${cx + 96} 108" fill="none" stroke="${rim}" stroke-opacity=".5" stroke-width="1.3"/>`;
      g += `<path d="M ${cx - 92} 150 C ${cx - 50} 116, ${cx - 10} 160, ${cx + 24} 128 S ${cx + 78} 96, ${cx + 96} 108" fill="none" stroke="${rim}" stroke-opacity=".18" stroke-width="30"/>`;
      for (let i = 0; i < 5; i++) {
        const x = cx - 56 + i * 26, y = 138 - Math.sin(i) * 8;
        g += `<path d="M ${x} ${y} l -4 -22 l 10 14 Z" fill="${rim}" opacity=".5"/>`;
      }
      g += `<circle cx="${cx + 82}" cy="106" r="6" fill="#05030c" stroke="${rim}" stroke-width="1.4"/>`;
      g += `<circle cx="${cx + 82}" cy="106" r="2.4" fill="${rim}" filter="url(#glow)"/>`;
      g += `<circle cx="${cx - 30}" cy="128" r="1.4" fill="${rim}" opacity=".7"/><circle cx="${cx + 12}" cy="138" r="1.2" fill="${rim}" opacity=".6"/>`;
    }

    if (kind === 'rift') {
      const coreX = cx, coreY = 92;
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2 + rand() * 0.3;
        const len = 44 + rand() * 54;
        let d = `M ${coreX} ${coreY}`;
        let px = coreX, py = coreY;
        const segs = 4;
        for (let s = 1; s <= segs; s++) {
          const t = s / segs;
          const nx = coreX + Math.cos(a) * len * t + (rand() - 0.5) * 10 * (1 - t);
          const ny = coreY + Math.sin(a) * len * t * 0.8 + (rand() - 0.5) * 10 * (1 - t);
          d += ` L ${n(nx)} ${n(ny)}`;
          px = nx; py = ny;
        }
        g += `<path d="${d}" fill="none" stroke="${rim}" stroke-opacity="${0.65 - i * 0.035}" stroke-width="${n(2.2 - i * 0.12)}" filter="url(#glow)"/>`;
        g += `<path d="${d}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width=".7"/>`;
      }
      g += `<circle cx="${coreX}" cy="${coreY}" r="10" fill="${rim}" opacity=".9" filter="url(#glow)"/>`;
      g += `<circle cx="${coreX}" cy="${coreY}" r="4" fill="#fff" opacity=".95"/>`;
      g += `<ellipse cx="${coreX}" cy="${coreY}" rx="46" ry="20" fill="none" stroke="${rim}" stroke-opacity=".2" transform="rotate(-18 ${coreX} ${coreY})"/>`;
      g += `<ellipse cx="${coreX}" cy="${coreY}" rx="64" ry="28" fill="none" stroke="${rim}" stroke-opacity=".1" transform="rotate(12 ${coreX} ${coreY})"/>`;
    }

    if (kind === 'crown') {
      g += `<ellipse cx="${cx}" cy="98" rx="50" ry="16" fill="none" stroke="${rim}" stroke-opacity=".22" stroke-width="1"/>`;
      g += `<ellipse cx="${cx}" cy="98" rx="34" ry="10" fill="none" stroke="${rim}" stroke-opacity=".35" stroke-width="1" transform="rotate(-14 ${cx} 98)"/>`;
      g += `<path d="M ${cx - 30} 112 L ${cx - 26} 76 L ${cx - 10} 94 L ${cx} 64 L ${cx + 10} 94 L ${cx + 26} 76 L ${cx + 30} 112 Z" fill="${fill}" stroke="${rim}" stroke-width="1.6" filter="url(#glow)"/>`;
      g += `<path d="M ${cx - 30} 112 L ${cx + 30} 112" stroke="${rim}" stroke-width="2" opacity=".8"/>`;
      g += `<circle cx="${cx}" cy="82" r="3" fill="${rim}" filter="url(#glow)"/>`;
      g += `<circle cx="${cx - 18}" cy="94" r="2" fill="${rim}" opacity=".8"/>`;
      g += `<circle cx="${cx + 18}" cy="94" r="2" fill="${rim}" opacity=".8"/>`;
      g += `<path d="M ${cx - 40} 130 Q ${cx} 144 ${cx + 40} 130" fill="none" stroke="${rim}" stroke-opacity=".25" stroke-dasharray="2 4"/>`;
    }

    if (kind === 'sextant') {
      g += `<circle cx="${cx}" cy="104" r="42" fill="${fill}" stroke="${rim}" stroke-opacity=".6" stroke-width="1.6"/>`;
      g += `<circle cx="${cx}" cy="104" r="34" fill="none" stroke="${rim}" stroke-opacity=".3" stroke-width="1"/>`;
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        const r1 = i % 6 === 0 ? 26 : 30;
        g += `<line x1="${n(cx + Math.cos(a) * r1)}" y1="${n(104 + Math.sin(a) * r1)}" x2="${n(cx + Math.cos(a) * 34)}" y2="${n(104 + Math.sin(a) * 34)}" stroke="${rim}" stroke-opacity=".55"/>`;
      }
      g += `<path d="M ${cx} 104 L ${cx + 34} 74" stroke="${rim}" stroke-width="2" filter="url(#glow)"/>`;
      g += `<circle cx="${cx}" cy="104" r="4" fill="${rim}" filter="url(#glow)"/>`;
      g += `<path d="M ${cx} 104 L ${cx - 20} 130" stroke="${rim}" stroke-opacity=".5" stroke-width="1.4"/>`;
      g += `<path d="M ${cx - 20} 130 l -8 10 M ${cx - 20} 130 l 10 6" stroke="${rim}" stroke-opacity=".5"/>`;
      g += `<circle cx="${cx + 34}" cy="74" r="2.2" fill="#fff" opacity=".9" filter="url(#glow)"/>`;
    }

    if (kind === 'mirror') {
      g += `<ellipse cx="${cx}" cy="100" rx="38" ry="52" fill="${fill}" stroke="${rim}" stroke-opacity=".7" stroke-width="2"/>`;
      g += `<ellipse cx="${cx}" cy="100" rx="30" ry="43" fill="none" stroke="${rim}" stroke-opacity=".3" stroke-width="1"/>`;
      g += `<path d="M ${cx - 26} 100 Q ${cx - 10} 70 ${cx + 14} 84 Q ${cx + 26} 96 ${cx + 8} 112 Q ${cx - 10} 128 ${cx - 26} 112 Z" fill="${rim}" opacity=".16" filter="url(#glow)"/>`;
      g += `<path d="M ${cx - 12} 56 L ${cx - 4} 88 L ${cx + 10} 98 L ${cx + 2} 124 L ${cx + 14} 146" fill="none" stroke="${rim}" stroke-opacity=".8" stroke-width="1.2"/>`;
      g += `<path d="M ${cx - 18} 62 L ${cx - 6} 96 L ${cx + 6} 108" fill="none" stroke="${rim}" stroke-opacity=".4" stroke-width=".8"/>`;
      g += `<path d="M ${cx - 46} 152 Q ${cx} 164 ${cx + 46} 152" fill="none" stroke="${rim}" stroke-opacity=".25"/>`;
    }

    if (kind === 'echo') {
      for (let i = 0; i < 4; i++) {
        g += `<ellipse cx="${cx}" cy="${102 + i * 2}" rx="${54 - i * 11}" ry="${30 - i * 5}" fill="none" stroke="${rim}" stroke-opacity="${0.5 - i * 0.09}" stroke-width="1.2" filter="url(#glow)"/>`;
      }
      g += `<path d="M ${cx} 146 Q ${cx - 14} 120 ${cx - 6} 96 Q ${cx} 80 ${cx + 6} 96 Q ${cx + 14} 120 ${cx} 146 Z" fill="${fill}" stroke="${rim}" stroke-opacity=".6" stroke-width="1.2"/>`;
      g += `<circle cx="${cx}" cy="92" r="5" fill="${rim}" opacity=".85" filter="url(#glow)"/>`;
      for (let i = 0; i < 9; i++) {
        const a = rand() * Math.PI * 2, r = 30 + rand() * 42;
        g += `<circle cx="${n(cx + Math.cos(a) * r)}" cy="${n(100 + Math.sin(a) * r * 0.55)}" r="${n(0.6 + rand() * 1.3)}" fill="${rim}" opacity="${n(0.3 + rand() * 0.6)}"/>`;
      }
    }

    return g;
  }

  function cardArt(def) {
    const rarity = AF.RARITIES[def.rarity] || AF.RARITIES.fracture;
    const accent = rarity.color;
    const tint = TYPE_TINT[def.type] || '#b9a7ff';
    const rand = mulberry32(hash(def.id));
    const id = 'af' + (++counter) + '_' + hash(def.id).toString(36);
    const kind = def.art || 'rift';
    const w = 240, h = 170;

    let starsHtml = stars(rand, w, h, 46);
    const sx = 40 + rand() * 160, sy = 30 + rand() * 50;
    const sx2 = 40 + rand() * 160, sy2 = 30 + rand() * 50;

    return `<svg class="art-svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <radialGradient id="${id}bg" cx="50%" cy="38%" r="80%">
          <stop offset="0%" stop-color="${tint}" stop-opacity=".22"/>
          <stop offset="55%" stop-color="#120c26" stop-opacity="1"/>
          <stop offset="100%" stop-color="#05030b" stop-opacity="1"/>
        </radialGradient>
        <linearGradient id="${id}ac" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${accent}" stop-opacity=".0"/>
          <stop offset="50%" stop-color="${accent}" stop-opacity=".9"/>
          <stop offset="100%" stop-color="#ffffff" stop-opacity=".1"/>
        </linearGradient>
        <radialGradient id="${id}glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="${accent}" stop-opacity=".55"/>
          <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
        </radialGradient>
        <filter id="${id}blur" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="9"/>
        </filter>
        <filter id="${id}glowf" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="2.2" result="b"/>
          <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
        <radialGradient id="${id}vig" cx="50%" cy="50%" r="70%">
          <stop offset="55%" stop-color="#000" stop-opacity="0"/>
          <stop offset="100%" stop-color="#000" stop-opacity=".85"/>
        </radialGradient>
      </defs>
      <rect width="${w}" height="${h}" fill="url(#${id}bg)"/>
      <ellipse cx="${n(sx)}" cy="${n(sy)}" rx="${n(46 + rand() * 40)}" ry="${n(26 + rand() * 22)}" fill="${accent}" opacity=".16" filter="url(#${id}blur)"/>
      <ellipse cx="${n(sx2)}" cy="${n(sy2 + 40)}" rx="${n(40 + rand() * 30)}" ry="${n(20 + rand() * 18)}" fill="${tint}" opacity=".12" filter="url(#${id}blur)"/>
      ${starsHtml}
      <g filter="url(#${id}glowf)">${silhouette(kind, rand, accent).replace(/url\(#glow\)/g, `url(#${id}glowf)`)}</g>
      <path d="M ${n(rand() * 80)} 0 L ${n(60 + rand() * 60)} ${n(40 + rand() * 50)} L ${n(20 + rand() * 40)} ${n(100 + rand() * 50)}" fill="none" stroke="${accent}" stroke-opacity=".13" stroke-width="1"/>
      <path d="M ${n(160 + rand() * 70)} 0 L ${n(150 + rand() * 50)} ${n(60 + rand() * 40)}" fill="none" stroke="${accent}" stroke-opacity=".1" stroke-width="1"/>
      <rect width="${w}" height="${h}" fill="url(#${id}vig)"/>
    </svg>`;
  }

  function sigil(color, seed) {
    const rand = mulberry32(hash(String(seed || color)));
    const id = 'sg' + (++counter);
    let ticks = '';
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const r1 = i % 4 === 0 ? 26 : 31;
      ticks += `<line x1="${n(60 + Math.cos(a) * r1)}" y1="${n(60 + Math.sin(a) * r1)}" x2="${n(60 + Math.cos(a) * 36)}" y2="${n(60 + Math.sin(a) * 36)}" stroke="${color}" stroke-opacity=".6"/>`;
    }
    let runes = '';
    for (let i = 0; i < 5; i++) {
      const a = rand() * Math.PI * 2, r = 14 + rand() * 10;
      runes += `<circle cx="${n(60 + Math.cos(a) * r)}" cy="${n(60 + Math.sin(a) * r)}" r="${n(1 + rand() * 1.6)}" fill="${color}" opacity=".8"/>`;
    }
    return `<svg viewBox="0 0 120 120" class="sigil-svg" xmlns="http://www.w3.org/2000/svg">
      <defs><filter id="${id}g"><feGaussianBlur stdDeviation="2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      <radialGradient id="${id}r"><stop offset="0%" stop-color="${color}" stop-opacity=".35"/><stop offset="100%" stop-color="${color}" stop-opacity="0"/></radialGradient></defs>
      <circle cx="60" cy="60" r="52" fill="url(#${id}r)"/>
      <circle cx="60" cy="60" r="42" fill="none" stroke="${color}" stroke-opacity=".55" stroke-width="1.4"/>
      <circle cx="60" cy="60" r="34" fill="none" stroke="${color}" stroke-opacity=".3" stroke-width="1"/>
      ${ticks}
      <path d="M60 30 L74 60 L60 90 L46 60 Z" fill="none" stroke="${color}" stroke-opacity=".8" stroke-width="1.4" filter="url(#${id}g)"/>
      <path d="M60 42 L68 60 L60 78 L52 60 Z" fill="${color}" opacity=".55"/>
      ${runes}
    </svg>`;
  }

  return { cardArt, sigil, hash };
})();
