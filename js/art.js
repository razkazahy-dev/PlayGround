// Card, pack, vendor and icon rendering.
import { RARITIES, PACKS, SET_NAME, SET_CODE } from './data.js';
import { artSvg } from './art-motifs.js';

const UI_PATHS = {
  bag: '<path d="M5 8h14l-1.2 12H6.2L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  cards: '<rect x="7" y="4" width="12" height="16" rx="2"/><path d="M4 7v11a2 2 0 0 0 2 2h9"/><path d="M11 9.5h4M11 13h4"/>',
  binder: '<path d="M5 4h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z"/><path d="M8 4v16M12 9h4M12 13h4"/>',
  market: '<path d="M4 7h16l-1 13H5L4 7Z"/><path d="M8 7V5a4 4 0 0 1 8 0v2"/><path d="M9 12h6M9 16h4"/>',
  moon: '<path d="M19 14.5A8 8 0 1 1 9.5 5a6.5 6.5 0 0 0 9.5 9.5Z"/>',
  coin: '<circle cx="12" cy="12" r="8.5"/><path d="M14.6 9.2c-.5-.9-1.5-1.4-2.7-1.4-1.6 0-2.7.8-2.7 2 0 2.8 5.5 1.3 5.5 4.1 0 1.2-1.2 2.1-2.8 2.1-1.3 0-2.4-.6-2.9-1.6M12 6.2v11.6"/>',
  bolt: '<path d="M13 2 5 13h6l-1 9 8-12h-6l1-8Z"/>',
  volume: '<path d="M4 9v6h4l5 4V5L8 9H4Z"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12"/>',
  mute: '<path d="M4 9v6h4l5 4V5L8 9H4Z"/><path d="m16 9 5 6M21 9l-5 6"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.2a2.6 2.6 0 1 1 4.2 2c-1 .8-1.7 1.2-1.7 2.3M12 17h.01"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  arrowLeft: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  cart: '<path d="M3 4h2.2l2.2 11.2a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 2-1.6L21 8H6"/><circle cx="9.5" cy="20" r="1.2"/><circle cx="17.5" cy="20" r="1.2"/>',
  sparkle: '<path d="m12 3 2 6.2 6.2 2-6.2 2L12 19.4l-2-6.2-6.2-2 6.2-2L12 3Z"/><path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z"/>',
  chevron: '<path d="m9 5 7 7-7 7"/>',
  refresh: '<path d="M20 7v5h-5"/><path d="M4 17v-5h5"/><path d="M6.1 8.2A7 7 0 0 1 19.6 11M4.4 13A7 7 0 0 0 17.9 15.8"/>',
  tag: '<path d="M3 12V4h8l9.5 9.5a2 2 0 0 1 0 2.8l-5.2 5.2a2 2 0 0 1-2.8 0L3 12Z"/><circle cx="7.5" cy="8.5" r="1.3"/>',
  swap: '<path d="M4 8h14l-4-4M20 16H6l4 4"/>',
  box: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.4 2"/>',
  trendUp: '<path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
  trendDown: '<path d="m3 7 6 6 4-4 8 8"/><path d="M15 17h6v-6"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>',
  lock: '<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  fire: '<path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3 0-6 1-9Z"/>',
  star: '<path d="m12 3 2.7 5.7 6.3.8-4.6 4.3 1.2 6.2-5.6-3.1-5.6 3.1 1.2-6.2L3 9.5l6.3-.8L12 3Z"/>',
  crown: '<path d="m3 8 4.5 4L12 5l4.5 7L21 8l-2 10H5L3 8Z"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  swap2: '<path d="M7 4 3 8l4 4M3 8h14a3 3 0 0 1 3 3v1M17 20l4-4-4-4M21 16H7a3 3 0 0 1-3-3v-1"/>',
  quest: '<path d="M7 4h10a2 2 0 0 1 2 2v14l-4-2.4L11 20l-4-2.4V6a2 2 0 0 1 2-2Z"/><path d="M9 9h6M9 13h4"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0V4Z"/><path d="M8 5H4v2a4 4 0 0 0 4 4M16 5h4v2a4 4 0 0 1-4 4M12 13v4M8.5 20h7M10 17h4"/>',
  gift: '<rect x="4" y="8" width="16" height="12" rx="2"/><path d="M12 8v12M4 12h16M12 8c-2 0-4-1-4-3 0-1.5 2-1.5 4 3Zm0 0c2 0 4-1 4-3 0-1.5-2-1.5-4 3Z"/>',
};

export function icon(name, cls = '') {
  const body = UI_PATHS[name] || UI_PATHS.sparkle;
  return `<svg class="ui-icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}

const ELEMENT_PATHS = {
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1"/>',
  moon: '<path d="M19 14.5A8 8 0 1 1 9.5 5a6.5 6.5 0 0 0 9.5 9.5Z"/>',
  leaf: '<path d="M5 19c0-8 5-13 14-14 0 9-4 14-12 14H5Z"/><path d="M5 19c3-4 6-6 10-8"/>',
  flame: '<path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3 0-6 1-9Z"/>',
  wave: '<path d="M2 8c3-3 5 3 8 0s5 3 8 0 4 0 4 0M2 14c3-3 5 3 8 0s5 3 8 0 4 0 4 0"/>',
  bolt: '<path d="M13 2 5 13h6l-1 9 8-12h-6l1-8Z"/>',
  star: '<path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3Z"/>',
  void: '<circle cx="12" cy="12" r="7"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/><circle cx="12" cy="12" r="2" fill="currentColor" stroke="none"/>',
};

export function elementIcon(element, cls = '') {
  const key = { Solar: 'sun', Lunar: 'moon', Verdant: 'leaf', Ember: 'flame', Tide: 'wave', Storm: 'bolt', Aether: 'star', Void: 'void' }[element] || 'star';
  return `<svg class="el-icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ELEMENT_PATHS[key]}</svg>`;
}

export function renderCard(card, { cls = '', style = '' } = {}) {
  const r = RARITIES[card.rarity];
  return `<div class="game-card r-${card.rarity} ${cls}" data-card-id="${card.id}" style="${style}">
    <div class="card-shell">
      <div class="card-inner">
        <div class="card-top">
          <span class="cost-orb" title="Cost">${card.cost}</span>
          <span class="card-title"><span class="card-name">${card.name}</span><span class="card-sub">${card.epithet}</span></span>
          <span class="power-orb" title="Power"><b>${card.power}</b><small>PWR</small></span>
        </div>
        <div class="card-art-wrap">
          ${artSvg(card)}
          <span class="art-sheen"></span>
          <span class="art-el">${elementIcon(card.element)}<span>${card.element}</span></span>
        </div>
        <div class="card-type-line"><span>${card.tribe}</span><span>${card.num}/${SET_CODE}${card.exclusive ? ' · NIGHT MARKET' : ''}</span></div>
        <div class="card-ability"><b>${card.ability.name}.</b> ${card.ability.text}</div>
        <div class="card-flavor">${card.flavor}</div>
        <div class="card-foot"><span class="card-rarity-dot"></span><span>${r.label.toUpperCase()}</span><span class="card-foot-r">${SET_NAME.toUpperCase()}</span></div>
      </div>
    </div>
  </div>`;
}

export function silhouetteCard(card, { cls = '', style = '' } = {}) {
  const r = RARITIES[card.rarity];
  return `<div class="game-card silhouette r-${card.rarity} ${cls}" data-card-id="${card.id}" style="${style}" role="img" aria-label="Undiscovered ${r.label} card">
    <div class="sil-inner">
      <div class="sil-art">${artSvg(card)}</div>
      <div class="sil-scan"></div>
      <div class="sil-q">?</div>
      <div class="sil-bottom"><span>${card.num}</span><span>${r.label}</span></div>
    </div>
  </div>`;
}

export function cardBackHTML() {
  return `<div class="card-back" aria-hidden="true">
    <div class="card-back-inner">
      <span class="back-orbit o1"></span><span class="back-orbit o2"></span>
      <svg viewBox="0 0 80 80" class="back-star"><path d="M40 6 47 30 70 22 53 40 70 58 47 50 40 74 33 50 10 58 27 40 10 22 33 30Z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><circle cx="40" cy="40" r="6" fill="currentColor"/></svg>
      <span class="back-brand">LUMENFALL</span>
      <span class="back-sub">TCG · CARD HUNTER</span>
    </div>
  </div>`;
}

const PACK_EMBLEM = {
  spark: `<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M64 8 36 64h20l-8 48 36-64H64l8-40Z" fill="currentColor"/><g fill="currentColor" opacity=".75"><circle cx="26" cy="30" r="3"/><circle cx="96" cy="38" r="2.4"/><circle cx="92" cy="92" r="3.2"/><circle cx="22" cy="86" r="2.2"/></g><circle cx="60" cy="60" r="44" fill="none" stroke="currentColor" stroke-width="1.2" stroke-dasharray="2 6" opacity=".55"/></svg>`,
  standard: `<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="34" fill="none" stroke="currentColor" stroke-width="1.5" opacity=".5"/><circle cx="60" cy="60" r="25" fill="none" stroke="currentColor" stroke-width="1" opacity=".35" stroke-dasharray="2 5"/><path d="M60 26 69 51 94 60 69 67 60 94 51 67 26 60 51 51Z" fill="currentColor"/><path d="M60 38 64 55 81 60 64 64 60 82 56 64 39 60 55 55Z" fill="var(--pack-deep)"/><circle cx="60" cy="60" r="4" fill="currentColor"/></svg>`,
  premium: `<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M60 14 98 42 84 94H36L22 42Z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M60 14 52 42 22 42M60 14l8 28 30 0M52 42 60 94l8-52M36 94l16-52M84 94 68 42" fill="none" stroke="currentColor" stroke-width="1.3" opacity=".65"/><circle cx="60" cy="58" r="13" fill="currentColor"/><circle cx="60" cy="58" r="6" fill="var(--pack-deep)"/><path d="M60 6v10M12 60h10M98 60h10M60 104v10" stroke="currentColor" stroke-width="1.6" opacity=".6"/></svg>`,
  vintage: `<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="22" fill="currentColor"/><g stroke="currentColor" stroke-width="3.2" stroke-linecap="round"><path d="M60 12v14M60 94v14M12 60h14M94 60h14M26 26l10 10M84 84l10 10M94 26 84 36M36 84 26 94"/></g><circle cx="60" cy="60" r="34" fill="none" stroke="currentColor" stroke-width="1.2" stroke-dasharray="1 6" opacity=".8"/><circle cx="60" cy="60" r="8" fill="var(--pack-deep)"/><path d="M40 102h40" stroke="currentColor" stroke-width="2"/></svg>`,
  celestial: `<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="36" fill="none" stroke="currentColor" stroke-width="1.4" opacity=".55"/><ellipse cx="60" cy="60" rx="48" ry="18" fill="none" stroke="currentColor" stroke-width="1.2" transform="rotate(-28 60 60)" opacity=".6"/><path d="M60 20 68 46 94 54 72 66 66 94 54 70 26 62 48 50Z" fill="currentColor"/><path d="M60 36 64 52 80 58 66 64 60 82 54 64 40 58 54 52Z" fill="var(--pack-deep)"/><g fill="currentColor"><circle cx="98" cy="26" r="2.6"/><circle cx="22" cy="34" r="2"/><circle cx="96" cy="98" r="2.2"/><circle cx="18" cy="92" r="2.6"/></g></svg>`,
  mythic: `<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M60 10 88 34 100 76 60 108 20 76 32 34Z" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M60 24 78 40 86 68 60 90 34 68 42 40Z" fill="currentColor" opacity=".92"/><path d="M60 38 70 50 58 74 46 58 52 44Z" fill="var(--pack-deep)"/><path d="M60 4 66 16 60 28 54 16Z" fill="currentColor"/><g fill="currentColor"><circle cx="16" cy="58" r="2.4"/><circle cx="104" cy="58" r="2.4"/><circle cx="28" cy="98" r="2"/><circle cx="92" cy="98" r="2"/></g></svg>`,
  eclipse: `<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="40" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="60" cy="60" r="28" fill="currentColor"/><path d="M60 24 A36 36 0 0 1 60 96 A18 30 0 0 0 60 24Z" fill="var(--pack-deep)"/><path d="M60 42 65 54 78 58 67 65 64 78 56 68 43 65 53 58Z" fill="currentColor"/><g stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M60 8v12M60 100v12M8 60h12M100 60h12M23 23l8 8M97 97l-8-8M97 23l-8 8M23 97l8-8"/></g></svg>`,
};

export function packArt(tier) {
  const cfg = PACKS[tier];
  return `<div class="pack-art pack-${tier}">
    <div class="pack-crimp pack-crimp-top"></div>
    <div class="pack-crimp pack-crimp-bottom"></div>
    <div class="pack-noise"></div>
    <div class="pack-topline"><span>LUMENFALL</span><span>TCG</span></div>
    <div class="pack-emblem">${PACK_EMBLEM[tier] || PACK_EMBLEM.standard}</div>
    <div class="pack-wordmark"><span class="pack-super">${cfg.artSuper || cfg.series}</span><span class="pack-big">${cfg.artBig || cfg.name.replace(' Pack', '')}</span><span class="pack-pack">BOOSTER PACK</span></div>
    <div class="pack-bottomline"><span>${cfg.cards} CARDS</span><span>${cfg.guaranteeLabel.toUpperCase()}</span></div>
    <div class="pack-hologram"></div>
  </div>`;
}

const BOX_EMBLEMS = {
  bronze: `<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M30 6 48 18 42 48 18 48 12 18Z" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M30 16 37 26 33 38H27L23 26Z" fill="currentColor"/><circle cx="30" cy="14" r="2.5" fill="currentColor"/></svg>`,
  gold: `<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M30 4 36 22 54 18 40 30 54 42 36 38 30 56 24 38 6 42 20 30 6 18 24 22Z" fill="currentColor"/><circle cx="30" cy="30" r="7" fill="var(--box-deep)"/></svg>`,
  black: `<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M30 4 50 30 30 56 10 30Z" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M30 14 38 30 30 28 22 30Z" fill="currentColor"/><path d="M30 46 22 38 30 42 38 38Z" fill="currentColor" opacity=".75"/><circle cx="30" cy="33" r="2.6" fill="currentColor"/></svg>`,
  opal: `<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M30 5 48 19 42 45 30 56 18 45 12 19Z" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M30 13 40 22 36 40 30 47 24 40 20 22Z" fill="currentColor" opacity=".9"/><path d="M30 20 35 26 32 37 28 37 25 26Z" fill="var(--box-deep)"/><g fill="currentColor"><circle cx="12" cy="10" r="2"/><circle cx="49" cy="12" r="2.4"/><circle cx="52" cy="48" r="1.8"/></g></svg>`,
  platinum: `<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M10 20 18 42H42L50 20 39 30 30 12 21 30Z" fill="currentColor"/><path d="M18 46H42V52H18Z" fill="currentColor" opacity=".8"/><circle cx="30" cy="24" r="4" fill="var(--box-deep)"/><circle cx="19" cy="19" r="2.2" fill="var(--box-deep)"/><circle cx="41" cy="19" r="2.2" fill="var(--box-deep)"/></svg>`,
  eclipse: `<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="23" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="30" cy="30" r="14" fill="currentColor"/><path d="M30 12 A18 18 0 0 1 30 48 A9 15 0 0 0 30 12Z" fill="var(--box-deep)"/><path d="M30 22 33 28 39 30 34 33 32 39 28 35 22 33 27 29Z" fill="currentColor"/><g fill="currentColor"><circle cx="30" cy="5" r="1.8"/><circle cx="30" cy="55" r="1.8"/><circle cx="5" cy="30" r="1.8"/><circle cx="55" cy="30" r="1.8"/></g></svg>`,
};

export function boxArt(id) {
  return `<div class="mystery-box box-${id}" aria-hidden="true">
    <div class="box-aura"></div>
    <div class="box-shadow"></div>
    <div class="box-lid"><span class="box-lid-mark">LUMENFALL</span><span class="box-tape"></span></div>
    <div class="box-body">
      <div class="box-emblem">${BOX_EMBLEMS[id]}</div>
      <div class="box-type">MYSTERY<span>BOX</span></div>
      <div class="box-vendor-mark">NIGHT MARKET</div>
    </div>
    <div class="box-shine"></div>
  </div>`;
}

const AVATARS = {
  raccoon: `<svg viewBox="0 0 120 120" class="vendor-avatar-svg" role="img" aria-label="Mags Copperpot, a raccoon magnate">
    <circle cx="60" cy="62" r="50" fill="#183b3a"/>
    <path d="M84 96 C110 92 114 66 100 54 C94 68 86 72 78 74Z" fill="#7d8d92"/><path d="M92 94 C104 88 106 76 102 68" fill="none" stroke="#2a333b" stroke-width="7" stroke-linecap="round"/>
    <path d="M26 42 20 16 44 30Z" fill="#8b979b"/><path d="M94 42 100 16 76 30Z" fill="#8b979b"/>
    <path d="M29 38 26 24 38 31Z" fill="#e7a27a"/><path d="M91 38 94 24 82 31Z" fill="#e7a27a"/>
    <ellipse cx="60" cy="64" rx="38" ry="34" fill="#929fa3"/>
    <path d="M24 54 C34 44 48 44 58 54 C52 66 34 68 24 54Z" fill="#232c34"/><path d="M96 54 C86 44 72 44 62 54 C68 66 86 68 96 54Z" fill="#232c34"/>
    <circle cx="41" cy="56" r="8" fill="#f4c95d" stroke="#1d2329" stroke-width="3"/><circle cx="79" cy="56" r="8" fill="#f4c95d" stroke="#1d2329" stroke-width="3"/>
    <path d="M48 55 Q60 50 72 55" fill="none" stroke="#1d2329" stroke-width="3"/><circle cx="42" cy="56" r="2.6" fill="#1d2329"/><circle cx="78" cy="56" r="2.6" fill="#1d2329"/>
    <ellipse cx="60" cy="76" rx="22" ry="15" fill="#e9eef0"/>
    <ellipse cx="60" cy="69" rx="8" ry="6" fill="#1d2329"/>
    <path d="M60 75v6M60 81q-7 5-12 0M60 81q7 5 12 0" fill="none" stroke="#1d2329" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M34 94 C42 102 78 102 86 94 L92 112H28Z" fill="#c96f4a"/><circle cx="60" cy="102" r="6" fill="#f4c95d"/>
  </svg>`,
  frog: `<svg viewBox="0 0 120 120" class="vendor-avatar-svg" role="img" aria-label="Zolt Goldwhisker, a frog of leisure">
    <circle cx="60" cy="63" r="50" fill="#242c18"/>
    <path d="M28 34 60 38 92 34 86 60 34 60Z" fill="#141a0e"/><path d="M32 38H88V46H32Z" fill="#f4c95d"/>
    <ellipse cx="60" cy="70" rx="40" ry="32" fill="#78bb5c"/>
    <ellipse cx="60" cy="84" rx="27" ry="16" fill="#b6de86"/>
    <circle cx="38" cy="46" r="15" fill="#78bb5c"/><circle cx="82" cy="46" r="15" fill="#78bb5c"/>
    <circle cx="38" cy="46" r="10" fill="#fff8dc"/><circle cx="82" cy="46" r="10" fill="#fff8dc"/>
    <circle cx="41" cy="47" r="4.5" fill="#1b2112"/><circle cx="79" cy="47" r="4.5" fill="#1b2112"/>
    <circle cx="43" cy="45" r="1.6" fill="#fff"/><circle cx="81" cy="45" r="1.6" fill="#fff"/>
    <circle cx="82" cy="46" r="14" fill="none" stroke="#f4c95d" stroke-width="3"/><path d="M92 56 Q100 64 94 74" fill="none" stroke="#f4c95d" stroke-width="2.2"/>
    <path d="M30 76 Q60 98 90 76" fill="none" stroke="#28481f" stroke-width="3.4" stroke-linecap="round"/>
    <circle cx="48" cy="78" r="4" fill="#e6965c" opacity=".55"/><circle cx="72" cy="78" r="4" fill="#e6965c" opacity=".55"/>
    <path d="M38 100 C44 112 76 112 82 100 L88 116H32Z" fill="#3d2a4f"/><path d="M52 104 60 116 68 104Z" fill="#f4c95d"/>
    <circle cx="102" cy="36" r="2.5" fill="#f4c95d"/><circle cx="20" cy="84" r="2" fill="#f4c95d"/>
  </svg>`,
  cat: `<svg viewBox="0 0 120 120" class="vendor-avatar-svg" role="img" aria-label="Madame Nyx, a cat oracle">
    <circle cx="60" cy="64" r="50" fill="#1d1033"/>
    <circle cx="88" cy="28" r="14" fill="#5ff2ff" opacity=".22"/><circle cx="88" cy="28" r="9" fill="none" stroke="#5ff2ff" stroke-width="1.5" opacity=".7"/>
    <path d="M28 52 24 18 48 36Z" fill="#2a1a45" stroke="#cf8bff" stroke-width="2"/><path d="M92 52 96 18 72 36Z" fill="#2a1a45" stroke="#cf8bff" stroke-width="2"/>
    <path d="M30 46 28 28 40 37Z" fill="#cf8bff" opacity=".6"/><path d="M90 46 92 28 80 37Z" fill="#cf8bff" opacity=".6"/>
    <ellipse cx="60" cy="68" rx="37" ry="33" fill="#33204f"/>
    <path d="M23 48 C36 28 84 28 97 48 L94 64 C82 50 70 48 60 48 C50 48 38 50 26 64Z" fill="#cf8bff" opacity=".75"/>
    <path d="M26 60 C36 52 46 54 52 62 C44 68 32 68 26 60Z" fill="#0c0817"/><path d="M94 60 C84 52 74 54 68 62 C76 68 88 68 94 60Z" fill="#0c0817"/>
    <ellipse cx="40" cy="61" rx="6" ry="4.5" fill="#5ff2ff"/><ellipse cx="80" cy="61" rx="6" ry="4.5" fill="#5ff2ff"/>
    <ellipse cx="40" cy="61" rx="1.6" ry="4.2" fill="#0c0817"/><ellipse cx="80" cy="61" rx="1.6" ry="4.2" fill="#0c0817"/>
    <path d="M56 72 60 70 64 72 60 76Z" fill="#ff9ad8"/>
    <path d="M60 76q-5 6-11 3M60 76q5 6 11 3" fill="none" stroke="#e8d9ff" stroke-width="2" stroke-linecap="round"/>
    <path d="M24 74 Q12 84 24 92 M96 74 Q108 84 96 92 M34 70 14 62 M86 70 106 62" fill="none" stroke="#f4c95d" stroke-width="1.8" stroke-linecap="round"/>
    <g fill="#5ff2ff"><circle cx="26" cy="80" r="2.6"/><circle cx="94" cy="80" r="2.6"/></g>
    <path d="M40 96 C46 106 74 106 80 96 L90 116H30Z" fill="#4b1d7a"/>
    <path d="M60 36 l5 5 -5 5 -5 -5z" fill="#5ff2ff"/><circle cx="60" cy="41" r="2.2" fill="#0c0817"/>
  </svg>`,
};

export function vendorAvatar(id) {
  return AVATARS[id] || AVATARS.raccoon;
}

export function sparkline(hist, { width = 96, height = 28, color = 'currentColor' } = {}) {
  if (!hist || hist.length < 2) return '';
  const min = Math.min(...hist), max = Math.max(...hist), span = max - min || 1;
  const pts = hist.map((v, i) => `${((i / (hist.length - 1)) * (width - 2) + 1).toFixed(1)},${(height - 3 - ((v - min) / span) * (height - 6)).toFixed(1)}`).join(' ');
  return `<svg class="spark" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

export function brandMark(size = 34) {
  return `<svg viewBox="0 0 48 48" width="${size}" height="${size}" aria-hidden="true"><defs><linearGradient id="bm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9ff7a"/><stop offset=".55" stop-color="#59e6d0"/><stop offset="1" stop-color="#ff8a5c"/></linearGradient></defs><rect x="3" y="3" width="42" height="42" rx="13" fill="#0d1220" stroke="rgba(255,255,255,.14)" stroke-width="1.5"/><path d="M24 8 29 19 40 24 29 29 24 40 19 29 8 24 19 19Z" fill="url(#bm)"/><path d="M24 16 26.6 21.4 32 24 26.6 26.6 24 32 21.4 26.6 16 24 21.4 21.4Z" fill="#0d1220"/><circle cx="24" cy="24" r="2.4" fill="#fff"/></svg>`;
}
