// LUMENFALL — app orchestration: rendering, events, timers, pack/box cinematics.
import {
  CARDS, CARD_BY_ID, RARITIES, PACKS, PACK_ORDER, BOXES, VENDORS, FREE_BUFF, levelInfo,
} from './data.js';
import {
  state, ui, loadState, saveState, resetGame, fmt, countOf,
  buyPack, rollPack, acquireCard, mergeProgression, claimBounty, marketTick, buyFromMarket,
  createListing, cancelListing, processListings, quickSellTotal, quickSellDuplicates, quickSellOne,
  makeOffer, acceptOffer, declineOffer, restockVendor, buyVendorSingle, openBox,
  claimFreeBuff, consumeBuffPack, buffStreak, claimVaultMilestone, claimableVault,
  claimQuest, claimAchievement, claimableTotal, newlyReadyAchievements, markAchievementsNotified,
} from './core.js';
import {
  icon, brandMark, packArt, boxArt, vendorAvatar, renderCard, silhouetteCard, cardBackHTML,
} from './art.js';
import {
  toast, openModal, updateModal, closeModal, modalOpen, modalLocked, trapModalFocus, initFX, confettiBurst, coinBurst,
  celebrateRarity, pulseClass, esc,
} from './fx.js';
import { Sound } from './audio.js';
import {
  renderShop, renderOpen, renderBinder, renderMarket, renderNight, renderQuests, readoutHTML, packCounts, activePackTier,
} from './views.js';
import {
  cardModal, listModal, quickSellModal, helpModal, resetModal, boxOpeningHTML, boxResultHTML,
} from './modals.js';

const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];

const TABS = [
  { id: 'shop', label: 'Shop', icon: 'bag' },
  { id: 'open', label: 'Open Packs', icon: 'cards' },
  { id: 'binder', label: 'Binder', icon: 'binder' },
  { id: 'market', label: 'Trade Market', icon: 'market' },
  { id: 'night', label: 'Night Market', icon: 'moon' },
  { id: 'quests', label: 'Quests', icon: 'quest' },
];

let view = null;
let lastCash = null, lastLevel = null;
let boxSeq = 0;
let flipAllTimer = null;
let timersStarted = false;

// ── shell ─────────────────────────────────────────────────────────────────
function buildShell() {
  const app = $('#app');
  app.innerHTML = `
    <div class="bg-scene" aria-hidden="true"><div class="bg-orb orb-a"></div><div class="bg-orb orb-b"></div><div class="bg-orb orb-c"></div><div class="bg-grid"></div><div class="bg-noise"></div></div>
    <canvas id="fx" aria-hidden="true"></canvas>
    <header class="topbar">
      <div class="topbar-inner">
        <button class="brand" data-action="tab" data-tab="shop" aria-label="Lumenfall — back to the shop">
          ${brandMark(36)}
          <span class="brand-copy"><strong>LUMENFALL</strong><small>TCG CARD HUNTER</small></span>
        </button>
        <nav class="main-nav" aria-label="Primary navigation">
          ${TABS.map(t => `<button class="nav-item" data-action="tab" data-tab="${t.id}" data-nav="${t.id}">${icon(t.icon)}<span class="nav-label">${t.label}</span><span class="nav-badge" data-badge="${t.id}"></span></button>`).join('')}
        </nav>
        <div class="hud">
          <div class="hud-cash" id="cashChip" title="Cash on hand">${icon('coin')}<strong class="js-cash">${fmt(state.cash)}</strong></div>
          <button class="hud-level" data-action="help" title="Your collector level — open the field guide">
            <span class="lvl-badge js-level">LV 1</span>
            <span class="lvl-copy"><b class="js-level-title">Novice Hunter</b><span class="xp-bar"><i class="js-xp-fill"></i></span><small class="js-xp-text">0 / 100 XP</small></span>
          </button>
          <button class="icon-btn js-sound-btn" data-action="sound-toggle" aria-label="Toggle sound effects" title="Toggle sound"></button>
          <button class="icon-btn js-help-btn" data-action="help" aria-label="How to play" title="How to play">${icon('help')}</button>
        </div>
      </div>
    </header>
    <main id="view" class="view"></main>
    <nav class="mobile-nav" aria-label="Mobile navigation">
      ${TABS.map(t => `<button class="mnav-item" data-action="tab" data-tab="${t.id}" data-nav="${t.id}">${icon(t.icon)}<span>${t.label}</span><span class="nav-badge" data-badge="${t.id}"></span></button>`).join('')}
    </nav>
    <div id="modalRoot"></div>
    <div id="toastRoot" class="toast-root" role="status" aria-live="polite"></div>`;
  view = $('#view');
}

function badgeCounts() {
  return {
    shop: 0,
    open: state.packs.length,
    binder: state.bounties.filter(b => b.achieved).length + claimableVault().length,
    market: state.offers.length,
    night: 0,
    quests: claimableTotal(),
  };
}

function updateChrome() {
  if (!view) return;
  const cashEl = $('.js-cash');
  if (cashEl) cashEl.textContent = fmt(state.cash);
  if (lastCash !== null && lastCash !== state.cash) pulseClass($('#cashChip'), 'bump', 520);
  lastCash = state.cash;

  const info = levelInfo(state.xp);
  const lvl = $('.js-level');
  if (lvl) lvl.textContent = `LV ${info.level}`;
  const title = $('.js-level-title');
  if (title) title.textContent = info.title;
  const xpFill = $('.js-xp-fill');
  if (xpFill) xpFill.style.width = `${Math.min(100, info.maxed ? 100 : (info.into / info.need) * 100)}%`;
  const xpText = $('.js-xp-text');
  if (xpText) xpText.textContent = info.maxed ? 'MAX LEVEL' : `${info.into} / ${info.need} XP`;
  if (lastLevel !== null && lastLevel !== info.level) pulseClass($('.hud-level'), 'bump', 650);
  lastLevel = info.level;

  const counts = badgeCounts();
  $$('[data-badge]').forEach(el => {
    const n = counts[el.dataset.badge] || 0;
    el.textContent = n > 99 ? '99+' : String(n);
    el.classList.toggle('has', n > 0);
  });

  const soundBtn = $('.js-sound-btn');
  if (soundBtn) {
    soundBtn.innerHTML = icon(state.sound ? 'volume' : 'mute');
    soundBtn.setAttribute('aria-pressed', state.sound ? 'true' : 'false');
    soundBtn.classList.toggle('is-muted', !state.sound);
    soundBtn.title = state.sound ? 'Mute sound' : 'Unmute sound';
  }
}

function syncNav() {
  $$('[data-nav]').forEach(el => {
    const active = el.dataset.nav === ui.tab;
    el.classList.toggle('active', active);
    if (active) el.setAttribute('aria-current', 'page'); else el.removeAttribute('aria-current');
  });
}

// ── rendering ─────────────────────────────────────────────────────────────
const VIEW_RENDERERS = { shop: renderShop, open: renderOpen, binder: renderBinder, market: renderMarket, night: renderNight, quests: renderQuests };

function renderView({ scrollTop = false, keepScroll = true } = {}) {
  if (!view) return;
  const prevScroll = window.scrollY;
  if (ui.tab === 'open' && !ui.opening) activePackTier();
  view.dataset.tab = ui.tab;
  view.innerHTML = `<div class="view-inner">${VIEW_RENDERERS[ui.tab]()}</div>`;
  if (ui.tab === 'open' && !ui.opening) bindPackInteractions();
  if (scrollTop) window.scrollTo(0, 0);
  else if (keepScroll) window.scrollTo(0, prevScroll);
  syncNav();
  updateTimers();
}

function renderAll({ scrollTop = false } = {}) {
  updateChrome();
  renderView({ scrollTop });
  checkAchievementNotices();
  updateChrome();
  saveState();
}

function checkAchievementNotices() {
  const fresh = newlyReadyAchievements();
  if (!fresh.length) return;
  markAchievementsNotified(fresh.map(a => a.id));
  const names = fresh.map(a => a.name);
  setTimeout(() => {
    Sound.coin();
    toast(fresh.length === 1 ? `Achievement ready: ${names[0]}` : `${fresh.length} achievements ready!`, {
      sub: 'Claim your coin & XP rewards on the Quests tab.', type: 'gold', iconName: 'trophy', duration: 4600,
    });
  }, 420);
}

function setTab(tab, { silent = false } = {}) {
  if (!TABS.some(t => t.id === tab)) return;
  ui.tab = tab;
  if (!silent) Sound.tab();
  saveState();
  renderView({ scrollTop: true });
  updateChrome();
}

// ── notifications ─────────────────────────────────────────────────────────
function announce(prog, { delay = 0 } = {}) {
  if (!prog) return;
  if (prog.levelUps > 0) {
    const info = levelInfo(state.xp);
    setTimeout(() => {
      Sound.levelUp();
      toast(`Level ${info.level} — ${info.title}!`, { sub: `Level-up bonus +${fmt(prog.bonus || 0)} cash`, type: 'gold', iconName: 'crown', duration: 4800 });
      coinBurst({ count: 30, y: window.innerHeight * 0.3 });
    }, delay + 120);
  }
  if (prog.bountyHits && prog.bountyHits.length) {
    const names = [...new Set(prog.bountyHits.map(b => CARD_BY_ID[b.cardId]?.name).filter(Boolean))];
    setTimeout(() => {
      toast('Bounty target secured!', { sub: `${names.join(', ')} — claim your reward in the Binder.`, type: 'rare', iconName: 'crown', duration: 5200 });
    }, delay + 430);
  }
}

function errorToast(title, sub) {
  Sound.error();
  toast(title, { sub, type: 'error' });
  pulseClass($('#cashChip'), 'shake', 420);
}

// ── shop / packs ──────────────────────────────────────────────────────────
function claimBuffAction(el) {
  const rect = el?.getBoundingClientRect?.();
  const res = claimFreeBuff();
  if (!res.ok) {
    Sound.error();
    const wait = fmtWait(res.waitMs || 0);
    toast('Blessing still recharging', { sub: `The charm is ready again in ${wait}.`, type: 'info', iconName: 'clock' });
    return;
  }
  Sound.buff();
  if (rect) {
    confettiBurst({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, count: 36, colors: ['#d9ff5b', '#5fe6d0', '#b58cff', '#ffe66d', '#ffffff'], power: 14, gravity: 0.3, scalar: 0.95 });
    coinBurst({ count: 10, y: rect.top });
  }
  renderAll({ keepScroll: true });
  toast(`${FREE_BUFF.name} claimed — free!`, { sub: `Lucky Streak armed: next ${res.streak} pack rip${res.streak === 1 ? '' : 's'} roll boosted Rare+ odds and guarantee a Super Rare or better.`, type: 'rare', iconName: 'sparkle', duration: 4600 });
  pulseClass($('.free-buff'), 'bump', 700);
}

function fmtWait(ms) {
  const s = Math.ceil(ms / 1000);
  if (s < 60) return `${s}s`;
  return `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, '0')}s`;
}

function buyPackAction(tier, el) {
  const res = buyPack(tier);
  if (!res.ok) {
    if (res.reason === 'cash') errorToast('Not enough cash', `You need ${fmt(res.need)} more for the ${PACKS[tier].name}. Quick-sell duplicates or accept a trade.`);
    else errorToast('Pack unavailable', 'Try again in a moment.');
    return;
  }
  Sound.buy();
  const r = el?.getBoundingClientRect?.();
  if (r) confettiBurst({ x: r.left + r.width / 2, y: r.top + r.height / 2, count: 18, colors: [PACKS[tier].accent, PACKS[tier].accent2, '#ffffff', '#ffe66d'], power: 11, gravity: 0.32, scalar: 0.9 });
  toast(`${PACKS[tier].name} secured`, { sub: 'Whisked to the ripping table — swipe or click to tear it open.', type: 'pack', iconName: 'cards' });
  ui.opening = null;
  ui.ripping = false;
  ui.selectedPackTier = tier;
  ui.tab = 'open';
  renderAll({ scrollTop: true });
}

function bindPackInteractions() {
  const combo = $('.pack-combo', view);
  if (!combo) return;
  const fill = $('.js-rip-fill', view);
  let drag = null;
  const setProgress = p => {
    combo.style.setProperty('--tear', String(p));
    fill.style.width = `${Math.round(p * 100)}%`;
  };
  const resetVisual = () => {
    combo.style.setProperty('--drag-x', '0px');
    combo.style.setProperty('--drag-y', '0px');
    combo.style.setProperty('--drag-rot', '0deg');
    setProgress(0);
  };
  combo.addEventListener('pointerdown', e => {
    if (ui.ripping) return;
    if (e.button !== undefined && e.button !== 0) return;
    Sound.init();
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false, done: false };
    try { combo.setPointerCapture(e.pointerId); } catch {}
    combo.classList.add('dragging');
    combo.dataset.suppressClick = '';
  });
  combo.addEventListener('pointermove', e => {
    if (!drag || ui.ripping) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 6) drag.moved = true;
    const prog = Math.min(1, dist / 96);
    combo.style.setProperty('--drag-x', `${dx * 0.32}px`);
    combo.style.setProperty('--drag-y', `${dy * 0.22}px`);
    combo.style.setProperty('--drag-rot', `${Math.max(-14, Math.min(14, dx * 0.07))}deg`);
    setProgress(prog);
    if (prog >= 0.86 && !drag.done) {
      drag.done = true;
      combo.dataset.suppressClick = '1';
      triggerRip();
    }
  });
  const finish = e => {
    if (!drag) return;
    const wasMoved = drag.moved;
    drag = null;
    combo.classList.remove('dragging');
    try { combo.releasePointerCapture(e.pointerId); } catch {}
    if (ui.ripping) return;
    if (wasMoved) {
      combo.dataset.suppressClick = '1';
      setTimeout(() => { combo.dataset.suppressClick = ''; }, 60);
      const p = parseFloat(combo.style.getPropertyValue('--tear')) || 0;
      if (p > 0.22) { triggerRip(); return; }
      resetVisual();
    }
  };
  combo.addEventListener('pointerup', finish);
  combo.addEventListener('pointercancel', () => {
    if (!drag) return;
    drag = null;
    combo.classList.remove('dragging');
    resetVisual();
  });
  combo.addEventListener('dragstart', e => e.preventDefault());
}

function resetPackVisual() {
  const combo = $('.pack-combo', view);
  if (!combo) return;
  combo.style.setProperty('--drag-x', '0px');
  combo.style.setProperty('--drag-y', '0px');
  combo.style.setProperty('--drag-rot', '0deg');
  combo.style.setProperty('--tear', '0');
  const fill = $('.js-rip-fill', view);
  if (fill) fill.style.width = '0%';
}

function triggerRip() {
  if (ui.ripping || !ui.opening && ui.tab !== 'open') return;
  const combo = $('.pack-combo', view);
  if (!combo || combo.classList.contains('ripping')) return;
  if (combo.dataset.suppressClick === '1' && !combo.classList.contains('dragging')) {
    // A drag just ended below/at threshold; if it already triggered, ripping is set.
  }
  const tier = activePackTier();
  if (!tier) return;
  ui.ripping = true;
  Sound.init();
  Sound.rip();
  combo.classList.add('ripping');
  $('.open-stage', view)?.classList.add('ripping');
  const fill = $('.js-rip-fill', view);
  if (fill) fill.style.width = '100%';
  const rect = combo.getBoundingClientRect();
  const cx = rect.left + rect.width / 2, cy = rect.top + rect.height * 0.44;
  const cfg = PACKS[tier];
  setTimeout(() => {
    confettiBurst({ x: cx, y: cy, count: 44, colors: [cfg.accent, cfg.accent2, '#ffffff', '#ffe66d'], power: 16, gravity: 0.36, spread: Math.PI * 2 });
  }, 170);
  setTimeout(() => completeRip(tier), 740);
}

function completeRip(tier) {
  const idx = state.packs.findIndex(p => p.tier === tier);
  if (idx < 0) {
    ui.ripping = false;
    renderAll();
    return;
  }
  state.packs.splice(idx, 1);
  const blessed = buffStreak() > 0;
  const ids = rollPack(tier);
  if (blessed) consumeBuffPack();
  const results = [];
  const pulls = ids.map(id => {
    const res = acquireCard(id, { xp: true });
    results.push(res);
    return { cardId: id, isNew: res.isNew };
  });
  const progress = mergeProgression(results);
  const best = pulls.reduce((acc, p) => (RARITIES[CARD_BY_ID[p.cardId].rarity].rank > RARITIES[acc].rank ? CARD_BY_ID[p.cardId].rarity : acc), 'common');
  state.stats.packsOpened += 1;
  ui.ripping = false;
  ui.opening = { tier, cards: pulls, revealed: pulls.map(() => false), readoutIndex: null, best: 'common', packBest: best, progress, blessed };
  const remainingSame = state.packs.find(p => p.tier === tier);
  ui.selectedPackTier = remainingSame ? tier : (state.packs[0]?.tier || null);
  Sound.whoosh();
  saveState();
  renderAll({ scrollTop: true });
}

function updateRevealUI() {
  const op = ui.opening;
  if (!op) return;
  const revCount = op.revealed.filter(Boolean).length;
  const allRev = revCount === op.cards.length;
  const total = op.cards.length;
  const countEl = $('.js-revealed-count', view);
  if (countEl) countEl.textContent = String(revCount);
  const fill = $('.js-reveal-fill', view);
  if (fill) fill.style.width = `${(revCount / total) * 100}%`;
  const collectBtn = $('#collectBtn', view);
  if (collectBtn) {
    collectBtn.disabled = !allRev;
    const span = collectBtn.querySelector('span');
    if (span) span.textContent = allRev ? 'Collect all' : `Reveal all cards first`;
    collectBtn.classList.toggle('is-ready', allRev);
  }
  const flipAllBtn = $('#flipAllBtn', view);
  if (flipAllBtn && allRev) flipAllBtn.remove();
  const readout = $('#revealReadout', view);
  if (readout) {
    const cur = op.readoutIndex != null ? op.cards[op.readoutIndex] : null;
    readout.className = `reveal-readout ${cur ? `has-card r-${CARD_BY_ID[cur.cardId].rarity}` : ''}`;
    readout.innerHTML = readoutHTML(cur);
  }
  const reveal = $('.reveal-view', view);
  if (reveal) {
    reveal.classList.remove('glow-common', 'glow-rare', 'glow-sr', 'glow-ur', 'glow-sh');
    reveal.classList.add(`glow-${op.best}`);
    reveal.classList.toggle('all-revealed', allRev);
  }
  const title = $('.reveal-title', view);
  if (title) title.textContent = allRev ? 'Pack complete!' : (revCount ? 'Keep flipping' : 'Flip your pulls');
}

function flipCard(index, fromAll = false) {
  const op = ui.opening;
  if (!op || op.revealed[index]) return;
  const pull = op.cards[index];
  const card = CARD_BY_ID[pull.cardId];
  const rank = RARITIES[card.rarity].rank;
  op.revealed[index] = true;
  op.readoutIndex = index;
  if (rank > RARITIES[op.best].rank) op.best = card.rarity;
  const el = $(`.flip-card[data-index="${index}"]`, view);
  if (el) {
    // Top-to-bottom swap: the card lifts off, sweeps down, and lands face-up.
    el.classList.add('is-swapping');
    setTimeout(() => el.classList.remove('is-swapping'), 760);
    el.classList.add('flipped');
    el.setAttribute('aria-label', `${card.name}, ${RARITIES[card.rarity].label}`);
    el.tabIndex = -1;
    el.classList.remove('is-lit');
    const rect = el.getBoundingClientRect();
    const x = rect.left + rect.width / 2, y = rect.top + rect.height / 2;
    setTimeout(() => {
      el.classList.add('is-lit');
      if (rank >= 1 && !fromAll) celebrateRarity(card.rarity, x, y);
      else if (rank >= 1 && fromAll) confettiBurst({ x, y, count: rank >= 3 ? 50 : 18, colors: ['#ffe66d', '#fff', ...(rank >= 2 ? ['#c17bff', '#7df9ff'] : ['#58a6ff'])], power: rank >= 3 ? 14 : 9, gravity: 0.32, scalar: 0.85, spread: Math.PI * 1.5 });
    }, fromAll ? 300 : 340);
    if (rank >= 3) el.classList.add('is-big');
  }
  Sound.flip();
  if (rank >= 1) setTimeout(() => Sound.card(card.rarity), fromAll ? 170 : 240);
  updateRevealUI();
}

function flipAll() {
  const op = ui.opening;
  if (!op || ui.flippingAll) return;
  const pending = op.revealed.map((r, i) => (r ? -1 : i)).filter(i => i >= 0);
  if (!pending.length) return;
  ui.flippingAll = true;
  Sound.click();
  const btn = $('#flipAllBtn', view);
  if (btn) { btn.disabled = true; btn.classList.add('is-busy'); }
  clearTimeout(flipAllTimer);
  pending.forEach((idx, i) => {
    setTimeout(() => {
      if (!ui.opening) return;
      flipCard(idx, true);
    }, 140 + i * 340);
  });
  setTimeout(() => {
    ui.flippingAll = false;
    updateRevealUI();
  }, 140 + pending.length * 340 + 500);
}

function collectPack() {
  const op = ui.opening;
  if (!op) return;
  if (op.revealed.some(r => !r)) { Sound.error(); return; }
  clearTimeout(flipAllTimer);
  ui.flippingAll = false;
  const prog = op.progress;
  const tier = op.tier;
  ui.opening = null;
  Sound.click();
  if (!state.packs.length) ui.selectedPackTier = null;
  renderAll({ scrollTop: true });
  const remaining = state.packs.length;
  toast(`${PACKS[tier].name} collected`, { sub: remaining ? `${remaining} pack${remaining > 1 ? 's' : ''} still in your stash.` : 'Cards saved to your binder. Time to check your bounties and hit the market.', type: 'success', iconName: 'check' });
  announce(prog, { delay: 150 });
}

// ── binder ────────────────────────────────────────────────────────────────
function setBinderFilter(filter) {
  ui.binderFilter = filter;
  Sound.click();
  renderView({ keepScroll: true });
}
function setBinderRarity(val) {
  ui.binderRarity = val;
  Sound.click();
  renderView({ keepScroll: true });
}

function claimBountyAction(id) {
  const res = claimBounty(id);
  if (!res.ok) { errorToast('Bounty not ready', res.reason === 'not-found' ? 'You still need to find this target card first.' : 'That bounty is no longer on the board.'); return; }
  Sound.claim();
  const btn = $(`[data-action="claim-bounty"][data-id="${id}"]`, view);
  const r = btn?.getBoundingClientRect?.();
  coinBurst({ x: r ? r.left + r.width / 2 : window.innerWidth / 2, y: r ? r.top : window.innerHeight * 0.4, count: 34, power: 14 });
  celebrateRarity('ur', window.innerWidth / 2, window.innerHeight * 0.38);
  toast('Bounty claimed!', { sub: `${res.card.name} · +${fmt(res.cash)} cash · +${res.xp} XP`, type: 'gold', iconName: 'crown' });
  renderAll({ keepScroll: true });
  announce(res, { delay: 150 });
}

function quickSellOpen() {
  const q = quickSellTotal();
  if (!q.count) { Sound.error(); return; }
  Sound.click();
  openModal(quickSellModal(), { size: 'sm', label: 'Quick-sell duplicates', onClose: () => { ui.modalRefresh = null; } });
}
function confirmQuickSell() {
  const res = quickSellDuplicates();
  if (!res.count) { closeModal(); return; }
  closeModal();
  Sound.claim();
  coinBurst({ count: 30, power: 13 });
  toast(`Sold ${res.count} duplicate${res.count === 1 ? '' : 's'}`, { sub: `+${fmt(res.total)} cash added to your wallet`, type: 'gold', iconName: 'coin' });
  renderAll({ keepScroll: true });
  announce(res, { delay: 150 });
}

// ── card + listing modals ─────────────────────────────────────────────────
function modalOnCloseRefresh() {
  ui.modalRefresh = null;
  if (ui.tab === 'market' || ui.tab === 'binder' || ui.tab === 'night') renderView({ keepScroll: true });
}
function openCardModal(id) {
  const card = CARD_BY_ID[id];
  if (!card) return;
  ui.modalRefresh = `card:${id}`;
  Sound.click();
  openModal(cardModal(id), { size: 'lg', label: `${card.name} details`, onClose: modalOnCloseRefresh });
}
function openListModal(id) {
  const card = CARD_BY_ID[id];
  if (!card) return;
  if (countOf(id) < 2) { errorToast('No duplicate to list', 'You need at least two copies to list one on the market.'); return; }
  ui.modalRefresh = `list:${id}`;
  Sound.click();
  openModal(listModal(id), { size: 'md', label: `List ${card.name} for sale`, onClose: modalOnCloseRefresh });
}
function refreshAfterCardChange(cardId) {
  saveState();
  updateChrome();
  renderView({ keepScroll: true });
  if (ui.modalRefresh === `card:${cardId}` && modalOpen()) {
    updateModal(cardModal(cardId), { label: `${CARD_BY_ID[cardId].name} details` });
  }
}
function quickSellOneAction(cardId) {
  const res = quickSellOne(cardId);
  if (!res.ok) { errorToast('Nothing to sell', 'You do not hold a copy of this card.'); return; }
  Sound.coin();
  toast(`Sold 1× ${res.card.name}`, { sub: `+${fmt(res.amount)} cash · 65% of live market value`, type: 'gold', iconName: 'coin' });
  refreshAfterCardChange(cardId);
  pulseClass($('#cashChip'), 'bump', 500);
}
function confirmList(cardId, optKey) {
  const card = CARD_BY_ID[cardId];
  const res = createListing(cardId, optKey);
  if (!res.ok) { errorToast('Cannot list that card', 'You need at least two copies — one stays in your binder.'); return; }
  ui.modalRefresh = null;
  closeModal();
  Sound.sell();
  toast(`${card.name} listed at ${fmt(res.listing.price)}`, { sub: `${res.opt.label} · a buyer should bite within ~${Math.round((res.opt.min + res.opt.max) / 2000)}s. Track it in Your Stall.`, type: 'market', iconName: 'tag', duration: 4500 });
  ui.tab = 'market';
  ui.marketSub = 'market';
  renderAll({ scrollTop: true });
}

// ── market ────────────────────────────────────────────────────────────────
function buyNpcAction(cardId) {
  if (ui.modalRefresh === `card:${cardId}`) closeModal();
  const res = buyFromMarket(cardId);
  if (!res.ok) {
    if (res.reason === 'cash') errorToast('Not enough cash', `You need ${fmt(res.need)} more to buy ${CARD_BY_ID[cardId].name}.`);
    else if (res.reason === 'exclusive') errorToast('Night Market exclusive', 'This card is never listed by NPC sellers. Try mystery boxes or the Night Market card stall.');
    else if (res.reason === 'owned') toast('Already in your binder', { sub: 'You already hold a copy of this card. List a spare from the Binder if you have duplicates.', type: 'info' });
    return;
  }
  Sound.buy();
  setTimeout(() => Sound.coin(), 100);
  coinBurst({ count: 16, power: 11, y: window.innerHeight * 0.42 });
  const r = RARITIES[res.card.rarity];
  if (r.rank >= 2) confettiBurst({ count: r.rank >= 3 ? 70 : 40, power: 14, y: window.innerHeight * 0.4 });
  toast(`${res.card.name} secured!`, { sub: `Paid ${fmt(res.price)} · ${r.label}${res.isNew ? ' · NEW discovery' : ''} · +${res.xp} XP`, type: r.rank >= 2 ? 'rare' : 'success', iconName: 'cart', duration: 4200 });
  renderAll({ keepScroll: true });
  announce(res, { delay: 150 });
}

function cancelListingAction(id) {
  const res = cancelListing(id);
  if (!res.ok) return;
  Sound.click();
  toast('Listing cancelled', { sub: `${res.card.name} returned to your binder.`, type: 'info', iconName: 'binder' });
  renderAll({ keepScroll: true });
}

function acceptOfferAction(id) {
  const res = acceptOffer(id);
  if (!res.ok) {
    errorToast('Trade unavailable', res.reason === 'missing-card' ? 'That card is no longer in your hand.' : 'That offer has already expired.');
    renderAll({ keepScroll: true });
    return;
  }
  Sound.claim();
  setTimeout(() => Sound.coin(), 130);
  confettiBurst({ count: 42, power: 14, y: window.innerHeight * 0.36 });
  const gained = res.gained.map(g => g.card.name).join(' + ') || 'cash';
  toast('Trade accepted!', { sub: `Traded ${res.wantedCard.name} for ${gained}${res.cash > 0 ? ` + ${fmt(res.cash)} cash` : ''}`, type: 'trade', iconName: 'swap', duration: 4400 });
  renderAll({ keepScroll: true });
  announce(res, { delay: 160 });
}
function declineOfferAction(id) {
  const res = declineOffer(id);
  if (!res.ok) return;
  Sound.click();
  renderAll({ keepScroll: true });
}

// ── archive vault ─────────────────────────────────────────────────────────
function claimVaultAction(id) {
  const res = claimVaultMilestone(id);
  if (!res.ok) {
    if (res.reason === 'claimed') { errorToast('Already claimed', 'You have already collected this Vault reward.'); renderAll({ keepScroll: true }); }
    else errorToast('Milestone locked', 'Discover more cards to unlock this Vault reward.');
    return;
  }
  Sound.claim();
  setTimeout(() => Sound.coin(), 110);
  const r = document.querySelector(`[data-action="claim-vault"][data-id="${id}"]`)?.getBoundingClientRect?.();
  coinBurst({ x: r ? r.left + r.width / 2 : window.innerWidth / 2, y: r ? r.top : window.innerHeight * 0.36, count: 38, power: 15 });
  celebrateRarity('ur', window.innerWidth / 2, window.innerHeight * 0.36);
  const packs = res.packsAdded.length ? ` · ${res.packsAdded.length} sealed pack${res.packsAdded.length === 1 ? '' : 's'} added to your stash` : '';
  toast(`Vault reward: ${res.milestone.name}!`, { sub: `+${fmt(res.cash)} cash · +${res.xp} XP${packs}`, type: 'gold', iconName: 'gift', duration: 5000 });
  renderAll({ keepScroll: true });
  announce(res, { delay: 150 });
}

// ── quests & achievements ─────────────────────────────────────────────────
function claimQuestAction(id) {
  const res = claimQuest(id);
  if (!res.ok) {
    if (res.reason === 'incomplete') errorToast('Quest not finished', 'Keep going — the progress bar is not full yet.');
    else { errorToast('Quest unavailable', 'That quest has already been replaced.'); renderAll({ keepScroll: true }); }
    return;
  }
  Sound.claim();
  setTimeout(() => Sound.coin(), 100);
  coinBurst({ count: 28, power: 13, y: window.innerHeight * 0.36 });
  toast(`Quest complete: ${res.quest.title}!`, { sub: `+${fmt(res.cash)} cash · +${res.xp} XP · a fresh quest took its place`, type: 'gold', iconName: 'quest', duration: 4400 });
  renderAll({ keepScroll: true });
  announce(res, { delay: 150 });
}

function claimAchAction(id) {
  const res = claimAchievement(id);
  if (!res.ok) {
    if (res.reason === 'claimed') { errorToast('Already claimed', 'You have already collected that achievement reward.'); renderAll({ keepScroll: true }); }
    else errorToast('Achievement locked', 'Keep hunting — this milestone is still locked.');
    return;
  }
  Sound.claim();
  setTimeout(() => Sound.coin(), 100);
  celebrateRarity('ur', window.innerWidth / 2, window.innerHeight * 0.38);
  toast(`Achievement claimed: ${res.ach.name}!`, { sub: `+${fmt(res.cash)} cash${res.xp ? ` · +${res.xp} XP` : ''}`, type: 'gold', iconName: 'trophy', duration: 4600 });
  renderAll({ keepScroll: true });
  announce(res, { delay: 150 });
}

// ── night market ──────────────────────────────────────────────────────────
function buyStockAction(stockId) {
  const res = buyVendorSingle(stockId);
  if (!res.ok) {
    if (res.reason === 'cash') errorToast('Not enough cash', `You need ${fmt(res.need)} more for ${CARD_BY_ID[state.vendor.stock.find(s => s.id === stockId)?.cardId]?.name || 'that card'}.`);
    else if (res.reason === 'owned') toast('Already in your binder', { sub: 'You already hold a copy of this stall single.', type: 'info' });
    else errorToast('Sold out', 'Someone else got there first. Check the next restock.');
    renderAll({ keepScroll: true });
    return;
  }
  Sound.buy();
  setTimeout(() => Sound.coin(), 90);
  const rank = RARITIES[res.card.rarity].rank;
  if (rank >= 2) celebrateRarity(res.card.rarity, window.innerWidth / 2, window.innerHeight * 0.36);
  else coinBurst({ count: 12, power: 9 });
  toast(`${res.card.name} snagged from ${VENDORS[res.item.vendorId].stall}!`, { sub: `${fmt(res.item.price)} · ${res.item.condition} · ${res.item.label}${res.isNew ? ' · NEW discovery' : ''}`, type: rank >= 2 ? 'rare' : 'success', iconName: 'moon', duration: 4400 });
  renderAll({ keepScroll: true });
  announce(res, { delay: 160 });
}

function startBoxOpening(boxId) {
  const box = BOXES[boxId];
  if (!box) return;
  const res = openBox(boxId);
  if (!res.ok) {
    if (res.reason === 'cash') errorToast('Not enough cash', `You need ${fmt(res.need)} more for the ${box.name}.`);
    return;
  }
  Sound.buy();
  const seq = ++boxSeq;
  saveState();
  updateChrome();
  renderView({ keepScroll: true });
  openModal(boxOpeningHTML(boxId), { size: 'lg', locked: true, showClose: false, label: `Opening ${box.name}`, dismissible: false, onClose: modalOnCloseRefresh });
  Sound.boxShake();
  setTimeout(() => { if (seq === boxSeq) Sound.boxShake(); }, 440);
  setTimeout(() => {
    if (seq !== boxSeq || !modalOpen()) return;
    const rolled = res.rolled;
    const rare = rolled.kind === 'card' || rolled.kind === 'pack' || (rolled.kind === 'cash' && rolled.amount >= 200);
    Sound.boxOpen(rare);
    updateModal(boxResultHTML(res), { locked: false, showClose: true, size: 'lg', label: `${box.name} result` });
    // celebrate
    const cx = window.innerWidth / 2, cy = window.innerHeight * 0.42;
    if (rolled.kind === 'card') {
      Sound.card(res.card.rarity);
      celebrateRarity(res.card.rarity, cx, cy);
    } else if (rolled.kind === 'pack') {
      const highTier = ['vintage', 'celestial', 'mythic', 'eclipse'].includes(rolled.tier);
      const midTier = rolled.tier === 'premium';
      confettiBurst({ count: rolled.tier === 'eclipse' ? 100 : highTier ? 80 : midTier ? 55 : 30, power: 14, y: cy, colors: rolled.tier === 'eclipse' ? ['#ff4fd8', '#7c4dff', '#7df9ff', '#fff', '#ffd166'] : rolled.tier === 'mythic' ? ['#ff6fb5', '#ffd166', '#fff', '#ff9ef2'] : highTier ? ['#ffc24b', '#ffe66d', '#fff', '#ff8a3d'] : midTier ? ['#c17bff', '#ff9ef2', '#7df9ff', '#fff'] : ['#58a6ff', '#9be7ff', '#fff'] });
    } else if (rolled.kind === 'cash') {
      coinBurst({ count: rolled.amount >= 200 ? 48 : 24, power: 14, y: cy });
    } else {
      setTimeout(() => Sound.tone(330, 0.2, { type: 'triangle', gain: 0.06, slide: 0.6 }), 120);
      setTimeout(() => Sound.tone(247, 0.28, { type: 'triangle', gain: 0.06, slide: 0.6 }), 320);
    }
    announce(res, { delay: 220 });
  }, 1180);
}

// ── sound / help / reset ──────────────────────────────────────────────────
function toggleSound() {
  state.sound = !state.sound;
  Sound.setEnabled(state.sound);
  if (state.sound) Sound.click();
  updateChrome();
  saveState();
  toast(state.sound ? 'Sound on' : 'Sound muted', { sub: state.sound ? 'Clicks, chimes, and foil rips are back.' : 'Silence is golden. Tap the speaker to unmute.', type: 'info', iconName: state.sound ? 'volume' : 'mute', duration: 2400 });
}

function resetEverything() {
  resetGame();
  ui.tab = 'shop';
  ui.selectedPackTier = null;
  ui.opening = null;
  ui.ripping = false;
  ui.flippingAll = false;
  ui.binderFilter = 'all';
  ui.binderRarity = 'all';
  ui.marketSub = 'market';
  ui.marketFilter = 'missing';
  ui.marketRarity = 'all';
  ui.modalRefresh = null;
  clearTimeout(flipAllTimer);
  boxSeq++;
  lastCash = null; lastLevel = null;
  Sound.setEnabled(state.sound);
  closeModal();
  renderAll({ scrollTop: true });
  Sound.tab();
  toast('Fresh start', { sub: 'Welcome back, Curator. $500 cash and an empty binder await.', type: 'success', iconName: 'sparkle', duration: 4200 });
}

// ── action dispatch ───────────────────────────────────────────────────────
function handleAction(action, el, e) {
  switch (action) {
    case 'tab': {
      const tab = el.dataset.tab;
      if (el.closest('.modal')) closeModal();
      if (ui.tab !== tab) setTab(tab); else if (!el.closest('.modal')) { Sound.click(); }
      break;
    }
    case 'modal-close': closeModal(); break;
    case 'help':
      Sound.click();
      ui.modalRefresh = null;
      openModal(helpModal(), { size: 'lg', label: 'How to play', onClose: () => { ui.modalRefresh = null; } });
      break;
    case 'scroll-packs':
      Sound.click();
      $('#packShelf')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      break;
    case 'buy-pack': buyPackAction(el.dataset.tier, el); break;
    case 'claim-buff': claimBuffAction(el); break;
    case 'select-pack':
      ui.selectedPackTier = el.dataset.tier;
      Sound.click();
      resetPackVisual();
      renderView({ keepScroll: true });
      break;
    case 'pack-rip': {
      const combo = $('.pack-combo', view);
      if (combo?.dataset.suppressClick === '1') { combo.dataset.suppressClick = ''; break; }
      triggerRip();
      break;
    }
    case 'flip-card': flipCard(Number(el.dataset.index)); break;
    case 'flip-all': flipAll(); break;
    case 'collect-pack': collectPack(); break;
    case 'binder-filter': setBinderFilter(el.dataset.filter); break;
    case 'binder-reset': ui.binderFilter = 'all'; ui.binderRarity = 'all'; Sound.click(); renderView({ keepScroll: true }); break;
    case 'quick-sell': quickSellOpen(); break;
    case 'confirm-quicksell': confirmQuickSell(); break;
    case 'claim-bounty': claimBountyAction(el.dataset.id); break;
    case 'view-card': openCardModal(el.dataset.id); break;
    case 'open-list': openListModal(el.dataset.id); break;
    case 'confirm-list': confirmList(el.dataset.id, el.dataset.opt); break;
    case 'quick-sell-one': quickSellOneAction(el.dataset.id); break;
    case 'buy-npc': buyNpcAction(el.dataset.id); break;
    case 'buy-npc-modal': buyNpcAction(el.dataset.id); break;
    case 'goto-night': closeModal(); if (ui.tab !== 'night') setTab('night'); break;
    case 'market-sub':
      ui.marketSub = el.dataset.sub;
      Sound.tab();
      renderView({ keepScroll: true });
      break;
    case 'market-filter': ui.marketFilter = el.dataset.value; Sound.click(); renderView({ keepScroll: true }); break;
    case 'market-reset': ui.marketFilter = 'all'; ui.marketRarity = 'all'; Sound.click(); renderView({ keepScroll: true }); break;
    case 'cancel-listing': cancelListingAction(el.dataset.id); break;
    case 'accept-offer': acceptOfferAction(el.dataset.id); break;
    case 'decline-offer': declineOfferAction(el.dataset.id); break;
    case 'claim-vault': claimVaultAction(el.dataset.id); break;
    case 'claim-quest': claimQuestAction(el.dataset.id); break;
    case 'claim-achievement': claimAchAction(el.dataset.id); break;
    case 'buy-stock': buyStockAction(el.dataset.id); break;
    case 'buy-box': startBoxOpening(el.dataset.box); break;
    case 'buy-box-again': {
      const boxId = el.dataset.box;
      if (state.cash < BOXES[boxId].price) { errorToast('Not enough cash', `You need ${fmt(BOXES[boxId].price - state.cash)} more for another ${BOXES[boxId].name}.`); break; }
      startBoxOpening(boxId);
      break;
    }
    case 'rip-pack-from-modal': {
      const tier = el.dataset.tier;
      ui.modalRefresh = null;
      closeModal();
      ui.selectedPackTier = tier;
      ui.opening = null;
      setTab('open');
      break;
    }
    case 'reset-ask': Sound.click(); openModal(resetModal(), { size: 'sm', label: 'Reset progress' }); break;
    case 'reset-confirm': resetEverything(); break;
    case 'sound-toggle': toggleSound(); break;
    default: break;
  }
}

// ── timers ────────────────────────────────────────────────────────────────
function fmtCountdown(ms) {
  if (ms <= 0) return '0s';
  const s = Math.ceil(ms / 1000);
  if (s < 60) return `${s}s`;
  return `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, '0')}s`;
}

function updateTimers() {
  const now = Date.now();
  $$('[data-countdown]').forEach(el => {
    const t = Number(el.dataset.countdown);
    if (Number.isFinite(t)) el.textContent = fmtCountdown(t - now);
  });
  $$('.listing-card[data-listing]', view).forEach(cardEl => {
    const l = state.listings.find(x => x.id === cardEl.dataset.listing);
    if (!l) return;
    const total = Math.max(1, l.sellAt - l.listedAt);
    const pct = Math.max(0, Math.min(100, ((now - l.listedAt) / total) * 100));
    const fill = $('.js-listing-fill', cardEl);
    if (fill) fill.style.width = `${pct}%`;
    const eta = $('.js-listing-eta', cardEl);
    if (eta) eta.textContent = pct >= 96 ? 'Buyer is reaching for their wallet…' : `Buyer interest ${Math.round(pct)}% · sold in ~${Math.max(1, Math.ceil((l.sellAt - now) / 1000))}s`;
  });
}

function tickSecond() {
  const now = Date.now();
  let dirty = false, chromeDirty = false;

  // expire offers
  const beforeOffers = state.offers.length;
  state.offers = state.offers.filter(o => o.expiresAt > now);
  if (state.offers.length !== beforeOffers) {
    chromeDirty = true;
    if (ui.tab === 'market' && ui.marketSub === 'trades') dirty = true;
  }
  // free buff recharge finishes -> refresh shop button
  if (state.buff && state.buff.readyAt && now >= state.buff.readyAt) {
    state.buff.readyAt = 0;
    chromeDirty = true;
    if (!modalOpen() && ui.tab === 'shop') dirty = true;
  }
  // spawn new offer
  if (now >= state.nextOfferAt) {
    if (state.offers.length < 4) {
      const o = makeOffer(now);
      if (o) {
        state.offers.push(o);
        chromeDirty = true;
        if (ui.tab === 'market' && ui.marketSub === 'trades') dirty = true;
      }
      state.nextOfferAt = now + 22000 + Math.random() * 10000;
    } else {
      state.nextOfferAt = now + 6000;
    }
  }
  // listings sell
  const sold = processListings();
  if (sold.length) {
    chromeDirty = true;
    for (const s of sold) {
      toast(`${s.card.name} sold!`, { sub: `+${fmt(s.listing.price)} cash · your ${s.listing.optKey} listing found a buyer`, type: 'gold', iconName: 'tag', duration: 4200 });
    }
    Sound.coin();
    coinBurst({ count: 18 + sold.length * 8, power: 11 });
    announce({ levelUps: sold.reduce((n, s) => n + (s.levelUps || 0), 0), bonus: sold.reduce((n, s) => n + (s.bonus || 0), 0), bountyHits: [] });
    if (ui.tab === 'market' && ui.marketSub === 'market') dirty = true;
    if (ui.tab === 'quests' && !modalOpen()) dirty = true;
  }
  // vendor restock
  if (now >= state.vendor.restockAt) {
    restockVendor();
    chromeDirty = true;
    toast('Night Market stalls restocked', { sub: 'Fresh ungraded singles, including a new vendor exclusive, are on the table.', type: 'info', iconName: 'moon', duration: 3600 });
    if (ui.tab === 'night') dirty = true;
  }

  updateTimers();
  if (dirty && !modalOpen()) renderView({ keepScroll: true });
  if (dirty || chromeDirty) {
    updateChrome();
    saveState();
  }
}

function tickMarket() {
  marketTick();
  saveState();
  if (ui.tab === 'market' && ui.marketSub === 'market' && !modalOpen()) renderView({ keepScroll: true });
}

// ── events ────────────────────────────────────────────────────────────────
function bindGlobalEvents() {
  document.addEventListener('pointerdown', () => Sound.init(), { passive: true });

  document.addEventListener('click', e => {
    const el = e.target.closest('[data-action]');
    if (!el) return;
    if (el.matches(':disabled, [aria-disabled="true"]')) return;
    handleAction(el.dataset.action, el, e);
  });

  document.addEventListener('change', e => {
    const el = e.target.closest('[data-change]');
    if (!el) return;
    const kind = el.dataset.change;
    if (kind === 'binder-rarity') { setBinderRarity(el.value); saveState(); }
    if (kind === 'market-rarity') { ui.marketRarity = el.value; Sound.click(); renderView({ keepScroll: true }); }
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (modalOpen()) { e.preventDefault(); closeModal(); }
      return;
    }
    if (modalOpen()) { trapModalFocus(e); return; }
    const active = document.activeElement;
    if (active && active.matches?.('[data-action][role="button"]') && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      active.click();
    }
  });

  window.addEventListener('beforeunload', saveState);
}

// ── boot ──────────────────────────────────────────────────────────────────
function boot() {
  loadState();
  Sound.setEnabled(state.sound);
  buildShell();
  initFX();
  bindGlobalEvents();
  lastCash = state.cash;
  lastLevel = levelInfo(state.xp).level;
  renderView({ scrollTop: true });
  updateChrome();
  updateTimers();
  if (!timersStarted) {
    timersStarted = true;
    setInterval(tickSecond, 1000);
    setInterval(tickMarket, 3200);
  }
  saveState();
  // QA / power-user hook (harmless in a single-player sim).
  window.__lumenfall = {
    get state() { return state; }, ui, setTab, renderAll, tickMarket, tickSecond,
    grantAll() {
      for (const c of CARDS) {
        const n = ['common', 'rare'].includes(c.rarity) ? 2 : c.rarity === 'sr' ? 2 : 1;
        for (let i = 0; i < n; i++) acquireCard(c.id, { xp: false });
      }
      saveState(); renderAll({ keepScroll: true });
    },
  };
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
