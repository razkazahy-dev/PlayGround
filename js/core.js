// Game state + economy rules. No DOM here.
import {
  CARDS, CARD_BY_ID, RARITIES, RARITY_ORDER, PACKS, PACK_ELIGIBLE, VENDORS, BOXES,
  JUNK_ITEMS, CONDITIONS, TRADE_NPCS, FREE_BUFF, PITY, QUESTS, ACHIEVEMENTS, VAULT_MILESTONES, levelInfo,
} from './data.js';

const defaultStats = () => ({
  packsOpened: 0, boxesOpened: 0, cardsFound: 0, bountiesClaimed: 0, tradesDone: 0, sold: 0, spent: 0, earned: 0,
  newDiscoveries: 0, dupesSold: 0, marketBought: 0, vendorBought: 0, listingsSold: 0, rarePlusFound: 0, urPlusFound: 0,
  questsClaimed: 0, vaultClaimed: 0,
});

export const SAVE_KEY = 'lumenfall_save_v3';
const VERSION = 3;

export let state = null;

// Ephemeral UI state (not persisted).
export const ui = {
  tab: 'shop',
  selectedPackTier: null,
  opening: null, // { tier, cards:[{cardId,isNew}], revealed:[], readoutIndex, best }
  ripping: false,
  packDrag: null,
  flipAllTimer: null,
  binderFilter: 'all',
  binderRarity: 'all',
  marketSub: 'market',
  marketFilter: 'missing',
  marketRarity: 'all',
  modalRefresh: null,
  justOpenedBox: null,
};

export const fmt = n => '$' + Math.round(n).toLocaleString('en-US');
export const fmtSigned = n => (n >= 0 ? '+' : '−') + fmt(Math.abs(n));
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const pick = arr => arr[Math.floor(Math.random() * arr.length)];
export const roundTo = (n, step = 5) => Math.round(n / step) * step;
const uid = prefix => prefix + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const nowMs = () => Date.now();

export const cardById = id => CARD_BY_ID[id];
export const priceOf = id => state.market[id]?.price ?? CARD_BY_ID[id].basePrice;
export const countOf = id => state.collection[id]?.count || 0;
export const seenOf = id => !!state.collection[id]?.seen;
export const execCount = () => state.packs.length;
export const totalInHand = () => CARDS.reduce((n, c) => n + countOf(c.id), 0);
export const dupCount = () => CARDS.reduce((n, c) => n + Math.max(0, countOf(c.id) - 1), 0);
export const seenCount = () => CARDS.filter(c => seenOf(c.id)).length;
export const collectionValue = () => CARDS.reduce((v, c) => v + countOf(c.id) * priceOf(c.id), 0);
export const level = () => levelInfo(state.xp);

export function addCash(amount) {
  state.cash += amount;
  if (amount > 0) state.stats.earned += amount;
}
export function spendCash(amount) {
  state.cash -= amount;
  state.stats.spent += amount;
}

// ── market ────────────────────────────────────────────────────────────────
function initMarketEntry(card) {
  const hist = [card.basePrice];
  for (let i = 0; i < 13; i++) {
    const factor = 1 + (Math.random() - 0.5) * 0.07;
    hist.unshift(Math.max(1, Math.round(hist[0] * factor)));
  }
  hist[hist.length - 1] = card.basePrice;
  return { price: card.basePrice, prev: hist[hist.length - 2] || card.basePrice, mom: 0, hist };
}

function computeIndex() {
  let numer = 0, denom = 0;
  for (const c of CARDS) {
    const w = Math.sqrt(c.basePrice);
    numer += w * (priceOf(c.id) / c.basePrice);
    denom += w;
  }
  return Math.round((numer / denom) * 1000) / 10;
}

const VOLATILITY = { common: 0.03, rare: 0.04, sr: 0.055, ur: 0.065, sh: 0.085 };

export function marketTick() {
  for (const card of CARDS) {
    const m = state.market[card.id];
    if (!m) { state.market[card.id] = initMarketEntry(card); continue; }
    const base = card.basePrice;
    const meanRevert = ((base - m.price) / base) * 0.05;
    let shock = (Math.random() * 2 - 1) * VOLATILITY[card.rarity];
    if (Math.random() < 0.045) shock += (Math.random() * 2 - 1) * 0.075;
    m.mom = clamp((m.mom || 0) * 0.5 + shock, -0.075, 0.075);
    const raw = clamp(meanRevert + m.mom, -0.12, 0.12);
    let next = Math.round(priceAt(m.price, raw));
    const lo = Math.max(1, Math.round(base * 0.45)), hi = Math.max(lo + 1, Math.round(base * 2.2));
    next = clamp(next, lo, hi);
    if (next === m.price && Math.random() < 0.45) next = clamp(m.price + (Math.random() < 0.5 ? -1 : 1), lo, hi);
    m.prev = m.price;
    m.hist.push(next);
    if (m.hist.length > 28) m.hist.shift();
    m.price = next;
  }
  state.prevIndex = state.marketIndex ?? computeIndex();
  state.marketIndex = computeIndex();
  state.marketTickCount = (state.marketTickCount || 0) + 1;
  return { index: state.marketIndex, prevIndex: state.prevIndex };
}
function priceAt(price, raw) {
  const next = price * (1 + raw);
  if (next < 10) return Math.round(next * 2) / 2;
  return Math.round(next);
}

// ── xp + cards ────────────────────────────────────────────────────────────
export function addXp(amount) {
  const before = levelInfo(state.xp).level;
  state.xp += Math.max(0, Math.round(amount));
  const after = levelInfo(state.xp);
  const gained = Math.max(0, after.level - before);
  let bonus = 0;
  if (gained > 0) {
    for (let l = before + 1; l <= after.level; l++) bonus += l * 40;
    addCash(bonus);
  }
  return { xp: Math.round(amount), levelUps: gained, bonus, level: after.level, info: after };
}

export function acquireCard(cardId, { xp = true } = {}) {
  const card = CARD_BY_ID[cardId];
  const entry = state.collection[cardId] || { count: 0, seen: false };
  const wasSeen = entry.seen;
  entry.count += 1;
  entry.seen = true;
  state.collection[cardId] = entry;
  state.stats.cardsFound += 1;
  if (!wasSeen) state.stats.newDiscoveries = (state.stats.newDiscoveries || 0) + 1;
  if (RARITIES[card.rarity].rank >= 2) state.stats.rarePlusFound = (state.stats.rarePlusFound || 0) + 1;
  if (RARITIES[card.rarity].rank >= 3) state.stats.urPlusFound = (state.stats.urPlusFound || 0) + 1;
  const bountyHits = [];
  if (entry.count === 1) {
    for (const b of state.bounties) {
      if (b.cardId === cardId && !b.achieved) { b.achieved = true; bountyHits.push(b); }
    }
  }
  const xpRes = xp ? addXp(RARITIES[card.rarity].xp) : { xp: 0, levelUps: 0, bonus: 0, level: levelInfo(state.xp).level, info: levelInfo(state.xp) };
  return { card, isNew: !wasSeen, bountyHits, ...xpRes };
}

export function removeOne(cardId) {
  const entry = state.collection[cardId];
  if (!entry || entry.count < 1) return false;
  entry.count -= 1;
  return true;
}

export function mergeProgression(results) {
  const out = { levelUps: 0, bonus: 0, bountyHits: [], xp: 0 };
  for (const r of results) {
    if (!r) continue;
    out.levelUps += r.levelUps || 0;
    out.bonus += r.bonus || 0;
    out.xp += r.xp || 0;
    if (r.bountyHits) out.bountyHits.push(...r.bountyHits);
  }
  return out;
}

// ── free shop buff: Lumen Blessing ────────────────────────────────────────
export const buffStreak = () => Math.max(0, state?.buff?.streak || 0);
export const buffReadyAt = () => state?.buff?.readyAt || 0;
export const buffReadyIn = (now = nowMs()) => Math.max(0, buffReadyAt() - now);

const BLESSING_WEIGHTS = { common: 0.45, rare: 1.35, sr: 2.2, ur: 2.8, sh: 3.6 };
export function boostedOdds(odds, active = buffStreak() > 0) {
  if (!active) return { ...odds };
  const out = {};
  let total = 0;
  for (const key of RARITY_ORDER) {
    out[key] = (odds[key] || 0) * (BLESSING_WEIGHTS[key] || 1);
    total += out[key];
  }
  if (total <= 0) return { ...odds };
  for (const key of RARITY_ORDER) out[key] = (out[key] / total) * 100;
  return out;
}

export function claimFreeBuff() {
  const now = nowMs();
  if (!state.buff) state.buff = { streak: 0, readyAt: 0, claimed: 0 };
  if (now < state.buff.readyAt) return { ok: false, reason: 'cooldown', waitMs: state.buff.readyAt - now };
  state.buff.streak = Math.min(FREE_BUFF.maxStreak, (state.buff.streak || 0) + FREE_BUFF.packs);
  state.buff.readyAt = now + FREE_BUFF.cooldownMs;
  state.buff.claimed = (state.buff.claimed || 0) + 1;
  return { ok: true, streak: state.buff.streak, readyAt: state.buff.readyAt };
}

export function consumeBuffPack() {
  if (!state.buff || state.buff.streak <= 0) return false;
  state.buff.streak -= 1;
  return true;
}

// ── packs ─────────────────────────────────────────────────────────────────
function rollRarity(odds) {
  const r = Math.random() * 100;
  let acc = 0;
  for (const key of RARITY_ORDER) {
    acc += odds[key] || 0;
    if (r < acc) return key;
  }
  return 'common';
}
function randomCardOfRarity(rarity, { includeExclusive = false, exclude = [] } = {}) {
  let pool = CARDS.filter(c => c.rarity === rarity && (includeExclusive || !c.exclusive) && !exclude.includes(c.id));
  if (!pool.length) pool = PACK_ELIGIBLE.filter(c => c.rarity === rarity && !exclude.includes(c.id));
  if (!pool.length) pool = PACK_ELIGIBLE;
  return pick(pool);
}

export function rollPack(tier) {
  const cfg = PACKS[tier];
  const blessed = buffStreak() > 0;
  const odds = boostedOdds(cfg.odds, blessed);
  const pityReady = (state.pity?.charge || 0) >= PITY.threshold - 1;
  let pulled = [];
  for (let i = 0; i < cfg.cards; i++) pulled.push(randomCardOfRarity(rollRarity(odds)));
  const boostedNeed = blessed ? Math.max(RARITIES[cfg.guarantee].rank, RARITIES[FREE_BUFF.guarantee].rank) : RARITIES[cfg.guarantee].rank;
  const guaranteeKey = RARITY_ORDER[Math.min(RARITY_ORDER.length - 1, boostedNeed)];
  if (!pulled.some(c => RARITIES[c.rarity].rank >= boostedNeed)) {
    let lowIdx = 0;
    for (let i = 1; i < pulled.length; i++) {
      if (RARITIES[pulled[i].rarity].rank < RARITIES[pulled[lowIdx].rarity].rank) lowIdx = i;
    }
    pulled[lowIdx] = randomCardOfRarity(guaranteeKey);
  }
  if (pityReady && !pulled.some(c => RARITIES[c.rarity].rank >= 2)) {
    let lowIdx = 0;
    for (let i = 1; i < pulled.length; i++) {
      if (RARITIES[pulled[i].rarity].rank < RARITIES[pulled[lowIdx].rarity].rank) lowIdx = i;
    }
    pulled[lowIdx] = randomCardOfRarity('sr');
  }
  // Update spark meter: any SR+ resets it, otherwise it charges by one.
  if (!state.pity) state.pity = { charge: 0 };
  const gotSrPlus = pulled.some(c => RARITIES[c.rarity].rank >= 2);
  state.pity.charge = gotSrPlus ? 0 : Math.min(PITY.threshold, (state.pity.charge || 0) + 1);
  return pulled
    .map(c => ({ id: c.id, r: RARITIES[c.rarity].rank, k: Math.random() }))
    .sort((a, b) => a.r - b.r || a.k - b.k)
    .map(c => c.id);
}

export function buyPack(tier) {
  const cfg = PACKS[tier];
  if (!cfg) return { ok: false, reason: 'unknown' };
  if (state.cash < cfg.price) return { ok: false, reason: 'cash', need: cfg.price - state.cash };
  spendCash(cfg.price);
  const pack = { uid: uid('p'), tier, from: 'shop', at: nowMs() };
  state.packs.push(pack);
  return { ok: true, pack, cfg };
}

// ── bounties ──────────────────────────────────────────────────────────────
function makeBounty() {
  const onBoard = new Set(state.bounties.map(b => b.cardId));
  let pool = CARDS.filter(c => RARITIES[c.rarity].rank >= 2 && countOf(c.id) === 0 && !onBoard.has(c.id));
  if (!pool.length) pool = CARDS.filter(c => RARITIES[c.rarity].rank >= 2 && !onBoard.has(c.id));
  if (!pool.length) pool = CARDS.filter(c => RARITIES[c.rarity].rank >= 2);
  const weighted = [];
  for (const c of pool) {
    const w = c.rarity === 'sr' ? 5 : c.rarity === 'ur' ? 3 : 2;
    for (let i = 0; i < w; i++) weighted.push(c);
  }
  const card = pick(weighted);
  const r = RARITIES[card.rarity];
  const reward = roundTo(card.basePrice * 0.36 + 30, 5);
  const xp = r.rank === 2 ? 70 : r.rank === 3 ? 140 : 260;
  return { id: uid('b'), cardId: card.id, reward, xp, achieved: countOf(card.id) > 0, createdAt: nowMs() };
}
export function ensureBounties() {
  let guard = 0;
  while (state.bounties.length < 3 && guard++ < 10) state.bounties.push(makeBounty());
}
export function claimBounty(id) {
  const idx = state.bounties.findIndex(b => b.id === id);
  if (idx < 0) return { ok: false, reason: 'missing' };
  const b = state.bounties[idx];
  if (!b.achieved) return { ok: false, reason: 'not-found' };
  state.bounties.splice(idx, 1);
  addCash(b.reward);
  const xpRes = addXp(b.xp);
  state.stats.bountiesClaimed += 1;
  ensureBounties();
  return { ok: true, card: CARD_BY_ID[b.cardId], cash: b.reward, xp: b.xp, ...xpRes };
}

// ── marketplace listings ──────────────────────────────────────────────────
export const LISTING_OPTIONS = [
  { key: 'quick', label: 'Quick sale', mult: 0.9, min: 3500, max: 5500, note: 'Priced 10% under market' },
  { key: 'market', label: 'At market', mult: 1.0, min: 8000, max: 11500, note: 'Priced at live market' },
  { key: 'premium', label: 'Premium', mult: 1.18, min: 17000, max: 24000, note: 'Priced 18% over market' },
];
export const listingOption = key => LISTING_OPTIONS.find(o => o.key === key) || LISTING_OPTIONS[1];

export function createListing(cardId, optKey) {
  if (countOf(cardId) < 2) return { ok: false, reason: 'not-duplicate' };
  const opt = listingOption(optKey);
  const price = Math.max(1, Math.round(priceOf(cardId) * opt.mult));
  const at = nowMs();
  const delay = opt.min + Math.random() * (opt.max - opt.min);
  removeOne(cardId);
  const listing = { id: uid('l'), cardId, price, optKey: opt.key, listedAt: at, sellAt: at + delay, marketAtList: priceOf(cardId) };
  state.listings.push(listing);
  return { ok: true, listing, opt };
}
export function cancelListing(id) {
  const idx = state.listings.findIndex(l => l.id === id);
  if (idx < 0) return { ok: false };
  const listing = state.listings.splice(idx, 1)[0];
  const entry = state.collection[listing.cardId] || { count: 0, seen: true };
  entry.count += 1; entry.seen = true;
  state.collection[listing.cardId] = entry;
  return { ok: true, listing, card: CARD_BY_ID[listing.cardId] };
}
export function processListings() {
  const now = nowMs();
  const sold = [];
  for (let i = state.listings.length - 1; i >= 0; i--) {
    const l = state.listings[i];
    if (now >= l.sellAt) {
      state.listings.splice(i, 1);
      addCash(l.price);
      state.stats.sold += 1;
      state.stats.listingsSold = (state.stats.listingsSold || 0) + 1;
      const xpRes = addXp(8);
      sold.push({ listing: l, card: CARD_BY_ID[l.cardId], ...xpRes });
    }
  }
  return sold;
}
export function quickSellTotal() {
  let total = 0, count = 0;
  for (const c of CARDS) {
    const extra = Math.max(0, countOf(c.id) - 1);
    if (extra > 0) { total += extra * Math.floor(priceOf(c.id) * 0.65); count += extra; }
  }
  return { total, count };
}
export function quickSellDuplicates() {
  let total = 0, count = 0;
  for (const c of CARDS) {
    const extra = Math.max(0, countOf(c.id) - 1);
    if (extra > 0) {
      state.collection[c.id].count -= extra;
      total += extra * Math.floor(priceOf(c.id) * 0.65);
      count += extra;
    }
  }
  let xpRes = { xp: 0, levelUps: 0, bonus: 0 };
  if (count) { addCash(total); state.stats.sold += count; state.stats.dupesSold = (state.stats.dupesSold || 0) + count; xpRes = addXp(count * 2); }
  return { count, total, ...xpRes };
}
export const quickSellOneAmount = cardId => Math.floor(priceOf(cardId) * 0.65);
export function quickSellOne(cardId) {
  if (countOf(cardId) < 1) return { ok: false, reason: 'empty' };
  const amount = quickSellOneAmount(cardId);
  removeOne(cardId);
  addCash(amount);
  state.stats.sold += 1;
  state.stats.dupesSold = (state.stats.dupesSold || 0) + 1;
  return { ok: true, amount, card: CARD_BY_ID[cardId] };
}
export function buyFromMarket(cardId) {
  const card = CARD_BY_ID[cardId];
  if (!card) return { ok: false, reason: 'unknown' };
  if (card.exclusive) return { ok: false, reason: 'exclusive' };
  if (countOf(cardId) > 0) return { ok: false, reason: 'owned' };
  const price = priceOf(cardId);
  if (state.cash < price) return { ok: false, reason: 'cash', need: price - state.cash };
  spendCash(price);
  state.stats.marketBought = (state.stats.marketBought || 0) + 1;
  const acq = acquireCard(cardId, { xp: true });
  const tradeXp = addXp(8);
  return { ok: true, card, price, ...acq, levelUps: acq.levelUps + tradeXp.levelUps, bonus: acq.bonus + tradeXp.bonus };
}

// ── trade offers ──────────────────────────────────────────────────────────
export function makeOffer(now = nowMs()) {
  let owned = CARDS.filter(c => countOf(c.id) > 0 && !state.offers.some(o => o.wantCardId === c.id));
  let pool = owned.filter(c => RARITIES[c.rarity].rank >= 1);
  if (!pool.length) pool = owned;
  if (!pool.length) return null;
  const wanted = weightedPick(pool, c => Math.sqrt(c.basePrice));
  const wantedPrice = priceOf(wanted.id);
  const npc = pick(TRADE_NPCS);
  const unowned = CARDS.filter(c => !c.exclusive && c.id !== wanted.id && countOf(c.id) === 0 && RARITIES[c.rarity].rank >= 1);
  const r = Math.random();
  let give = { cards: [], cash: 0 };
  let kind = 'cash';

  const targetTotal = wantedPrice * (0.97 + Math.random() * 0.18);
  if (r < 0.45 && unowned.length >= 2) {
    const sorted = [...unowned].sort((a, b) => Math.abs(priceOf(a.id) - targetTotal * 0.42) - Math.abs(priceOf(b.id) - targetTotal * 0.42));
    const topPool = sorted.slice(0, Math.max(2, Math.ceil(sorted.length * 0.6)));
    const a = pick(topPool);
    let others = topPool.filter(c => c.id !== a.id && priceOf(c.id) + priceOf(a.id) <= targetTotal * 1.35);
    if (!others.length) others = unowned.filter(c => c.id !== a.id);
    const b = pick(others);
    const cardsValue = priceOf(a.id) + priceOf(b.id);
    if (cardsValue <= targetTotal * 1.3) {
      give.cards = [a.id, b.id];
      give.cash = roundTo(Math.max(0, targetTotal - cardsValue), 5);
      if (give.cash === 0 && cardsValue < targetTotal * 0.88) give.cash = roundTo((targetTotal - cardsValue) * 0.6, 5);
      kind = give.cash > 0 ? 'cards-cash' : 'cards';
    }
  } else if (r < 0.68 && unowned.length >= 1) {
    const affordable = unowned.filter(c => priceOf(c.id) <= targetTotal * 0.6);
    if (affordable.length) {
      const c = weightedPick(affordable, x => 1 / (1 + Math.abs(priceOf(x.id) - targetTotal * 0.38) / Math.max(1, targetTotal)));
      give.cards = [c.id];
      give.cash = roundTo(Math.max(0, targetTotal - priceOf(c.id)), 5);
      kind = 'card-cash';
    }
  }
  if (!give.cards.length && kind === 'cash') {
    give.cash = roundTo(Math.max(5, wantedPrice * (0.94 + Math.random() * 0.3)), 5);
  }
  if (kind !== 'cash' && kind !== 'cards' && kind !== 'cards-cash' && kind !== 'card-cash') kind = 'cash';
  return {
    id: uid('o'), npc, wantCardId: wanted.id, give, kind,
    createdAt: now, expiresAt: now + 75000 + Math.random() * 30000,
  };
}
function weightedPick(arr, weightFn) {
  const weights = arr.map(weightFn);
  const total = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < arr.length; i++) { r -= weights[i]; if (r <= 0) return arr[i]; }
  return arr[arr.length - 1];
}
export function offerValue(offer) {
  return offer.give.cash + offer.give.cards.reduce((v, id) => v + priceOf(id), 0);
}
export function ensureOffers(count = 2) {
  let guard = 0;
  while (state.offers.length < count && guard++ < 6) {
    const o = makeOffer();
    if (!o) break;
    state.offers.push(o);
  }
  state.nextOfferAt = nowMs() + 20000;
}
export function acceptOffer(id) {
  const idx = state.offers.findIndex(o => o.id === id);
  if (idx < 0) return { ok: false, reason: 'missing' };
  const offer = state.offers[idx];
  if (countOf(offer.wantCardId) < 1) { state.offers.splice(idx, 1); return { ok: false, reason: 'missing-card' }; }
  state.offers.splice(idx, 1);
  removeOne(offer.wantCardId);
  const results = [];
  for (const cid of offer.give.cards) results.push(acquireCard(cid, { xp: true }));
  if (offer.give.cash > 0) addCash(offer.give.cash);
  const tradeXp = addXp(15);
  state.stats.tradesDone += 1;
  const prog = mergeProgression([...results, tradeXp]);
  return {
    ok: true, offer, wantedCard: CARD_BY_ID[offer.wantCardId], cash: offer.give.cash,
    gained: results.map(r => ({ card: r.card, isNew: r.isNew })), ...prog,
  };
}
export function declineOffer(id) {
  const idx = state.offers.findIndex(o => o.id === id);
  if (idx < 0) return { ok: false };
  const [offer] = state.offers.splice(idx, 1);
  return { ok: true, offer };
}

// ── night market ──────────────────────────────────────────────────────────
const EXCLUSIVE_IDS = CARDS.filter(c => c.exclusive).map(c => c.id);
export const EXCLUSIVES_BY_VENDOR = CARDS.filter(c => c.exclusive).reduce((acc, c) => {
  (acc[c.exclusive] ||= []).push(c.id);
  return acc;
}, {});
export const EXCLUSIVE_BY_VENDOR = Object.fromEntries(
  Object.entries(EXCLUSIVES_BY_VENDOR).map(([vendor, ids]) => [vendor, ids[ids.length - 1]]),
);
function exclusiveForVendor(vendor) {
  const ids = EXCLUSIVES_BY_VENDOR[vendor] || [];
  if (!ids.length) return null;
  const pool = ids.map(id => CARD_BY_ID[id]);
  return weightedPick(pool, c => Math.sqrt(c.basePrice)).id;
}

function makeStockItem(now, used = [], forceCard = null) {
  let card = forceCard;
  if (!card) {
    const pool = CARDS.filter(c => !c.exclusive && !used.includes(c.id));
    card = pick(pool.length ? pool : PACK_ELIGIBLE.filter(c => !used.includes(c.id)));
  }
  let factor;
  if (card.exclusive) {
    factor = 0.95 + Math.random() * 0.27;
  } else {
    factor = pick([0.8, 0.86, 0.92, 0.98, 1.03, 1.1, 1.2, 1.28]) + (Math.random() - 0.5) * 0.04;
  }
  const price = Math.max(1, Math.round(priceOf(card.id) * factor));
  const label = factor <= 0.93 ? 'Steal' : factor <= 1.08 ? 'Fair' : 'Steep';
  const vendorId = card.exclusive || pick(Object.keys(VENDORS));
  return {
    id: uid('s'), cardId: card.id, vendorId, price, factor, label,
    condition: card.exclusive ? 'Ungraded · Mysterious' : pick(CONDITIONS), createdAt: now,
  };
}

export function restockVendor(initial = false) {
  const now = nowMs();
  const used = [];
  const stock = [];
  const exCard = CARD_BY_ID[pick(EXCLUSIVE_IDS)];
  const exItem = makeStockItem(now, used, exCard);
  used.push(exItem.cardId);
  stock.push(exItem);
  let guard = 0;
  while (stock.length < 6 && guard++ < 40) {
    const item = makeStockItem(now, used);
    if (used.includes(item.cardId)) continue;
    used.push(item.cardId);
    stock.push(item);
  }
  stock.sort((a, b) => (a.factor - b.factor));
  state.vendor.stock = stock;
  state.vendor.restockAt = now + 75000;
  return { stock, initial };
}

export function buyVendorSingle(stockId) {
  const idx = state.vendor.stock.findIndex(s => s.id === stockId);
  if (idx < 0) return { ok: false, reason: 'sold' };
  const item = state.vendor.stock[idx];
  const card = CARD_BY_ID[item.cardId];
  if (countOf(item.cardId) > 0) return { ok: false, reason: 'owned' };
  if (state.cash < item.price) return { ok: false, reason: 'cash', need: item.price - state.cash };
  spendCash(item.price);
  state.stats.vendorBought = (state.stats.vendorBought || 0) + 1;
  state.vendor.stock.splice(idx, 1);
  const acq = acquireCard(item.cardId, { xp: true });
  return { ok: true, item, card, ...acq };
}

// ── mystery boxes ─────────────────────────────────────────────────────────
const BOX_TABLES = {
  bronze: [
    { w: 34, kind: 'junk' }, { w: 28, kind: 'cash', min: 20, max: 95 }, { w: 20, kind: 'card', pool: 'bronze' },
    { w: 14, kind: 'pack', tier: 'standard' }, { w: 4, kind: 'cash', amount: 120 },
  ],
  gold: [
    { w: 12, kind: 'junk' }, { w: 26, kind: 'cash', min: 70, max: 360 }, { w: 24, kind: 'card', pool: 'gold' },
    { w: 21, kind: 'pack', tier: 'premium' }, { w: 9, kind: 'pack', tier: 'vintage' },
    { w: 8, kind: 'cash', min: 380, max: 560 },
  ],
  black: [
    { w: 14, kind: 'junk' }, { w: 22, kind: 'cash', min: 300, max: 900 }, { w: 22, kind: 'exclusive' },
    { w: 16, kind: 'pack', tier: 'vintage' }, { w: 16, kind: 'card', pool: 'black' }, { w: 10, kind: 'pack', tier: 'premium' },
  ],
  opal: [
    { w: 8, kind: 'junk' }, { w: 20, kind: 'cash', min: 450, max: 1250 }, { w: 20, kind: 'card', pool: 'opal' },
    { w: 14, kind: 'pack', tier: 'mythic' }, { w: 14, kind: 'pack', tier: 'vintage' },
    { w: 12, kind: 'exclusive' }, { w: 12, kind: 'cash', min: 1300, max: 2100 },
  ],
  platinum: [
    { w: 6, kind: 'junk' }, { w: 20, kind: 'cash', min: 650, max: 1800 }, { w: 22, kind: 'card', pool: 'platinum' },
    { w: 20, kind: 'pack', tier: 'mythic' }, { w: 8, kind: 'pack', tier: 'celestial' },
    { w: 12, kind: 'exclusive' }, { w: 12, kind: 'cash', min: 1900, max: 3000 },
  ],
  eclipse: [
    { w: 4, kind: 'junk' }, { w: 18, kind: 'cash', min: 1200, max: 3500 },
    { w: 16, kind: 'pack', tier: 'eclipse' }, { w: 16, kind: 'pack', tier: 'mythic' },
    { w: 18, kind: 'exclusive' }, { w: 12, kind: 'card', pool: 'eclipse' },
    { w: 16, kind: 'cash', min: 3800, max: 6000 },
  ],
};
const BOX_CARD_POOLS = {
  bronze: [['common', 55], ['rare', 33], ['sr', 10], ['ex:mags', 2]],
  gold: [['rare', 45], ['sr', 38], ['ur', 9], ['ex:zolt', 5], ['ex:mags', 3]],
  black: [['sr', 50], ['ur', 40], ['ex:mags', 4], ['ex:zolt', 6]],
  opal: [['sr', 52], ['ur', 36], ['sh', 4], ['ex:mags', 8]],
  platinum: [['sr', 38], ['ur', 46], ['sh', 7], ['ex:zolt', 9]],
  eclipse: [['ur', 50], ['sh', 36], ['ex:nyx', 14]],
};
const BOX_EXCLUSIVE_WEIGHTS = [['mags', 40], ['zolt', 35], ['nyx', 25]];

function weighted(table) {
  const total = table.reduce((s, x) => s + x[1], 0);
  let r = Math.random() * total;
  for (const [key, w] of table) { r -= w; if (r <= 0) return key; }
  return table[table.length - 1][0];
}
function cardFromBoxPool(pool) {
  const key = weighted(BOX_CARD_POOLS[pool]);
  if (key.startsWith('ex:')) {
    const cardId = exclusiveForVendor(key.slice(3)) || pick(EXCLUSIVE_IDS);
    return { cardId, exclusive: true };
  }
  const card = randomCardOfRarity(key);
  return { cardId: card.id, exclusive: false };
}
export function rollBox(boxId) {
  const table = BOX_TABLES[boxId];
  const total = table.reduce((s, x) => s + x.w, 0);
  let r = Math.random() * total, roll = table[table.length - 1];
  for (const row of table) { r -= row.w; if (r <= 0) { roll = row; break; } }
  if (roll.kind === 'junk') return { kind: 'junk', name: pick(JUNK_ITEMS[boxId]) };
  if (roll.kind === 'cash') {
    const amount = roll.amount ?? roundTo(roll.min + Math.random() * (roll.max - roll.min), 5);
    return { kind: 'cash', amount };
  }
  if (roll.kind === 'pack') return { kind: 'pack', tier: roll.tier };
  if (roll.kind === 'card') {
    const c = cardFromBoxPool(roll.pool);
    return { kind: 'card', cardId: c.cardId, exclusive: c.exclusive };
  }
  if (roll.kind === 'exclusive') {
    const vendor = weighted(BOX_EXCLUSIVE_WEIGHTS);
    return { kind: 'card', cardId: exclusiveForVendor(vendor) || EXCLUSIVE_BY_VENDOR[vendor], exclusive: true };
  }
  return { kind: 'junk', name: pick(JUNK_ITEMS[boxId]) };
}

export function openBox(boxId) {
  const box = BOXES[boxId];
  if (!box) return { ok: false, reason: 'unknown' };
  if (state.cash < box.price) return { ok: false, reason: 'cash', need: box.price - state.cash };
  spendCash(box.price);
  state.stats.boxesOpened += 1;
  const rolled = rollBox(boxId);
  const out = { ok: true, box, rolled, levelUps: 0, bonus: 0, bountyHits: [], xp: 0 };
  if (rolled.kind === 'cash') { addCash(rolled.amount); }
  if (rolled.kind === 'junk') { state.junk.push({ name: rolled.name, boxId, at: nowMs() }); }
  if (rolled.kind === 'pack') {
    const pack = { uid: uid('p'), tier: rolled.tier, from: 'box', at: nowMs() };
    state.packs.push(pack);
    out.pack = pack;
  }
  if (rolled.kind === 'card') {
    const acq = acquireCard(rolled.cardId, { xp: true });
    Object.assign(out, { card: acq.card, isNew: acq.isNew, levelUps: acq.levelUps, bonus: acq.bonus, bountyHits: acq.bountyHits, xp: acq.xp });
  }
  return out;
}

// ── quests & achievements ─────────────────────────────────────────────────
export const pityCharge = () => Math.max(0, Math.min(PITY.threshold, state?.pity?.charge || 0));

export const questStat = metric => {
  if (metric === 'seen') return seenCount();
  return Number(state.stats?.[metric]) || 0;
};
export const questDef = defId => QUESTS.find(q => q.id === defId);
export function ensureQuests(avoidDefIds = []) {
  if (!Array.isArray(state.quests)) state.quests = [];
  state.quests = state.quests.filter(q => q && questDef(q.defId));
  let guard = 0;
  while (state.quests.length < 3 && guard++ < 20) {
    const active = state.quests.map(q => q.defId);
    let pool = QUESTS.filter(q => !active.includes(q.id) && !avoidDefIds.includes(q.id));
    if (!pool.length) pool = QUESTS.filter(q => !active.includes(q.id));
    if (!pool.length) pool = QUESTS;
    const def = pick(pool);
    state.quests.push({ id: uid('q'), defId: def.id, baseline: questStat(def.metric), createdAt: nowMs() });
  }
}
export function questProgress(q) {
  const def = questDef(q.defId);
  if (!def) return null;
  const current = Math.min(def.target, Math.max(0, questStat(def.metric) - (q.baseline || 0)));
  return {
    quest: q, def, current, target: def.target, done: current >= def.target,
    pct: Math.min(100, (current / def.target) * 100), reward: def.cash, xp: def.xp,
  };
}
export function claimQuest(id) {
  const idx = state.quests.findIndex(q => q.id === id);
  if (idx < 0) return { ok: false, reason: 'missing' };
  const prog = questProgress(state.quests[idx]);
  if (!prog) return { ok: false, reason: 'missing' };
  if (!prog.done) return { ok: false, reason: 'incomplete' };
  state.quests.splice(idx, 1);
  addCash(prog.def.cash);
  const xpRes = addXp(prog.def.xp);
  state.stats.questsClaimed = (state.stats.questsClaimed || 0) + 1;
  ensureQuests([prog.def.id]);
  return { ok: true, quest: prog.def, cash: prog.def.cash, xp: prog.def.xp, ...xpRes };
}
export const claimableQuests = () => (state.quests || []).map(questProgress).filter(p => p && p.done);

export function achievementClaimed(id) { return !!state.achievements?.[id]?.claimedAt; }
export function achievementDone(def) { try { return !!def.check(state); } catch { return false; } }
export function achievementStatus(def) {
  const claimed = achievementClaimed(def.id);
  const done = achievementDone(def);
  return { def, claimed, done, ready: done && !claimed };
}
export function claimAchievement(id) {
  const def = ACHIEVEMENTS.find(a => a.id === id);
  if (!def) return { ok: false, reason: 'missing' };
  if (!state.achievements) state.achievements = {};
  if (achievementClaimed(id)) return { ok: false, reason: 'claimed' };
  if (!achievementDone(def)) return { ok: false, reason: 'locked' };
  state.achievements[id] = { claimedAt: nowMs() };
  addCash(def.cash);
  const xpRes = def.xp
    ? addXp(def.xp)
    : { xp: 0, levelUps: 0, bonus: 0, level: levelInfo(state.xp).level, info: levelInfo(state.xp) };
  return { ok: true, ach: def, cash: def.cash, xp: def.xp, ...xpRes };
}
export function claimableAchievements() {
  return ACHIEVEMENTS.filter(a => !achievementClaimed(a.id) && achievementDone(a));
}
export function newlyReadyAchievements() {
  if (!Array.isArray(state.achNotified)) state.achNotified = [];
  return ACHIEVEMENTS.filter(a => !achievementClaimed(a.id) && achievementDone(a) && !state.achNotified.includes(a.id));
}
export function markAchievementsNotified(ids) {
  if (!Array.isArray(state.achNotified)) state.achNotified = [];
  for (const id of ids) if (!state.achNotified.includes(id)) state.achNotified.push(id);
}
export const claimableTotal = () => claimableQuests().length + claimableAchievements().length;
export const claimedAchievementCount = () => ACHIEVEMENTS.filter(a => achievementClaimed(a.id)).length;

// ── archive vault milestones ───────────────────────────────────────────────
export function vaultStatus() {
  const seen = seenCount();
  const claimed = new Set(Array.isArray(state.vaultClaimed) ? state.vaultClaimed : []);
  return VAULT_MILESTONES.map(m => {
    const done = seen >= m.count;
    return { ...m, seen, done, claimed: claimed.has(m.id), ready: done && !claimed.has(m.id) };
  });
}
export const claimableVault = () => vaultStatus().filter(v => v.ready);

export function claimVaultMilestone(id) {
  const ms = VAULT_MILESTONES.find(m => m.id === id);
  if (!ms) return { ok: false, reason: 'missing' };
  if (!Array.isArray(state.vaultClaimed)) state.vaultClaimed = [];
  if (state.vaultClaimed.includes(id)) return { ok: false, reason: 'claimed' };
  if (seenCount() < ms.count) return { ok: false, reason: 'locked' };
  state.vaultClaimed.push(id);
  state.stats.vaultClaimed = (state.stats.vaultClaimed || 0) + 1;
  addCash(ms.cash);
  const xpRes = addXp(ms.xp);
  const packsAdded = [];
  for (const p of ms.packs || []) {
    for (let i = 0; i < (p.n || 1); i++) {
      const pack = { uid: uid('p'), tier: p.tier, from: 'vault', at: nowMs() };
      state.packs.push(pack);
      packsAdded.push(pack);
    }
  }
  return { ok: true, milestone: ms, cash: ms.cash, xp: ms.xp, packs: ms.packs || [], packsAdded, ...xpRes };
}

// ── misc ──────────────────────────────────────────────────────────────────
export function ensureSolvent() {
  if (state.cash < 25 && state.packs.length === 0 && totalInHand() === 0) {
    addCash(30);
    return 30;
  }
  return 0;
}

export function freshState() {
  const now = nowMs();
  const s = {
    version: VERSION, cash: 500, xp: 0, packs: [], collection: {}, market: {},
    marketIndex: 0, prevIndex: 0, marketTickCount: 0,
    bounties: [], offers: [], nextOfferAt: now + 20000, listings: [],
    vendor: { stock: [], restockAt: now + 75000 }, junk: [],
    stats: defaultStats(),
    buff: { streak: 0, readyAt: 0, claimed: 0 },
    pity: { charge: 0 },
    quests: [], achievements: {}, achNotified: [], vaultClaimed: [],
    sound: true, createdAt: now,
  };
  state = s;
  for (const c of CARDS) s.market[c.id] = initMarketEntry(c);
  s.marketIndex = computeIndex();
  s.prevIndex = s.marketIndex;
  ensureBounties();
  ensureOffers(2);
  restockVendor(true);
  ensureQuests();
  return s;
}

export function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return freshState();
    const saved = JSON.parse(raw);
    if (!saved || saved.version !== VERSION) return freshState();
    const base = {
      version: VERSION, cash: 500, xp: 0, packs: [], collection: {}, market: {}, marketIndex: 0, prevIndex: 0,
      marketTickCount: 0, bounties: [], offers: [], nextOfferAt: nowMs() + 15000, listings: [],
      vendor: { stock: [], restockAt: nowMs() + 60000 }, junk: [],
      stats: defaultStats(),
      buff: { streak: 0, readyAt: 0, claimed: 0 },
      pity: { charge: 0 },
      quests: [], achievements: {}, achNotified: [], vaultClaimed: [],
      sound: true, createdAt: nowMs(),
    };
    state = {
      ...base, ...saved,
      vendor: { ...base.vendor, ...(saved.vendor || {}) },
      stats: { ...base.stats, ...(saved.stats || {}) },
      buff: { ...base.buff, ...(saved.buff || {}) },
      pity: { ...base.pity, ...(saved.pity || {}) },
      quests: Array.isArray(saved.quests) ? saved.quests : [],
      achievements: saved.achievements && typeof saved.achievements === 'object' ? saved.achievements : {},
      achNotified: Array.isArray(saved.achNotified) ? saved.achNotified : [],
      vaultClaimed: Array.isArray(saved.vaultClaimed)
        ? saved.vaultClaimed.filter(id => VAULT_MILESTONES.some(m => m.id === id))
        : [],
      collection: saved.collection || {}, market: saved.market || {},
    };
    state.buff.streak = Math.max(0, Math.min(FREE_BUFF.maxStreak, Number(state.buff.streak) || 0));
    state.buff.readyAt = Number(state.buff.readyAt) || 0;
    state.buff.claimed = Number(state.buff.claimed) || 0;
    state.pity.charge = Math.max(0, Math.min(PITY.threshold, Number(state.pity.charge) || 0));
    if (!Array.isArray(state.packs)) state.packs = [];
    if (!Array.isArray(state.bounties)) state.bounties = [];
    if (!Array.isArray(state.offers)) state.offers = [];
    if (!Array.isArray(state.listings)) state.listings = [];
    if (!Array.isArray(state.junk)) state.junk = [];
    if (!Array.isArray(state.vendor.stock)) state.vendor.stock = [];
    for (const key of Object.keys(defaultStats())) {
      state.stats[key] = Number(state.stats[key]) || 0;
    }
    for (const c of CARDS) {
      if (!state.market[c.id] || typeof state.market[c.id].price !== 'number') state.market[c.id] = initMarketEntry(c);
      const m = state.market[c.id];
      if (!Array.isArray(m.hist) || m.hist.length < 2) m.hist = [c.basePrice, m.price || c.basePrice];
      if (typeof m.mom !== 'number') m.mom = 0;
      if (typeof m.prev !== 'number') m.prev = m.hist[m.hist.length - 2] || m.price;
    }
    const now = nowMs();
    if (!state.marketIndex) state.marketIndex = computeIndex();
    if (!state.prevIndex) state.prevIndex = state.marketIndex;
    // drop stale/unknown offers & listings
    state.offers = state.offers.filter(o => o && CARD_BY_ID[o.wantCardId] && o.expiresAt > now);
    state.listings = state.listings.filter(l => l && CARD_BY_ID[l.cardId]);
    state.vendor.stock = state.vendor.stock.filter(s => s && CARD_BY_ID[s.cardId]);
    ensureBounties();
    ensureQuests();
    if (state.offers.length === 0) ensureOffers(2);
    if (!state.vendor.stock.length || now >= state.vendor.restockAt) restockVendor(true);
    return state;
  } catch {
    return freshState();
  }
}

export function saveState() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    return true;
  } catch { return false; }
}

export function resetGame() {
  try { localStorage.removeItem(SAVE_KEY); } catch {}
  return freshState();
}
