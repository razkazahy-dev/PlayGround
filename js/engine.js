// ============================================================
// SECOND CHANCE — Engine simulasi (murni, tanpa DOM)
// ============================================================
import {
  APP_VERSION, START_DATE, DAY_NAMES, MONTH_NAMES, DAY_START, DAY_END, CATEGORIES, CATEGORY_KEYS,
  CONDITION_ORDER, CONDITION_FACTOR, CONDITION_LABELS, SEASONAL, HUBS, HOME_HUB, getHub,
  TEMPLATES, TEMPLATE_BY_ID, DEFECTS, DEFECT_IDS_BY_CATEGORY, SELLER_TYPES, SELLER_FIRST, SELLER_LAST,
  BUYER_TYPES, BUYER_NAMES, LEVELS, UPGRADES, UPGRADE_ORDER, COMPETITOR_DEFS, COMPLETENESS_LABELS, SHIPPING_COST,
  HUNT_METHODS, CHANNEL_SOURCES, SOURCE_CHANNEL, INSPECTION_TIERS, INSPECTION_TIER_ORDER,
  INVENTORY_STATUSES, PLATFORMS, PLATFORM_ORDER, LISTING_DISCLOSURES, EXPANSIONS, EXPANSION_ORDER,
  EMPLOYEE_ROLES, EMPLOYEE_ROLE_ORDER, MESSAGE_ROLES, NOTIFICATION_TYPES, HUNT_TIME, CHANNEL_ORDER,
} from './data.js';

// ---------------- UTIL ----------------
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const rand = (a = 0, b = 1) => a + Math.random() * (b - a);
const randInt = (a, b) => Math.floor(rand(a, b + 1));
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
export const roundTo = (n, step = 1000) => Math.max(0, Math.round(n / step) * step);
export const uid = (prefix = 'id') => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
const sum = arr => arr.reduce((a, b) => a + b, 0);
const clone = obj => JSON.parse(JSON.stringify(obj));

function weightedPick(items, weightFn) {
  const weights = items.map(weightFn);
  const total = sum(weights);
  if (total <= 0) return pick(items);
  let r = Math.random() * total;
  for (let i = 0; i < items.length; i++) {
    r -= weights[i];
    if (r <= 0) return items[i];
  }
  return items[items.length - 1];
}

function priceStep(price) {
  if (price < 500000) return 5000;
  if (price < 2000000) return 10000;
  if (price < 10000000) return 50000;
  if (price < 100000000) return 250000;
  return 1000000;
}

// ---------------- WAKTU & TANGGAL ----------------
export function getDateInfo(state) {
  const start = new Date(Date.UTC(2026, 11, 19)); // 19 Des 2026
  const d = new Date(start.getTime() + (state.day - 1) * 86400000);
  const dow = d.getUTCDay();
  const date = d.getUTCDate();
  const month = d.getUTCMonth();
  const year = d.getUTCFullYear();
  const dayName = DAY_NAMES[dow], monthName = MONTH_NAMES[month];
  return {
    dow, date, month, year, dayName, monthName,
    short: `${dayName.slice(0, 3)}, ${date} ${monthName.slice(0, 3)} ${year}`,
    long: `${dayName}, ${date} ${monthName} ${year}`,
    iso: `${year}-${String(month + 1).padStart(2, '0')}-${String(date).padStart(2, '0')}`,
  };
}

export function clockParts(state) {
  const total = state.clock;
  const h = Math.floor(total / 60);
  const m = total % 60;
  return { h, m, label: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}` };
}

export function phaseOf(clock) {
  if (clock < 11 * 60) return 0;      // Pagi
  if (clock < 16 * 60) return 1;      // Siang
  if (clock < 19 * 60) return 2;      // Sore
  return 3;                           // Malam
}
export function phaseName(clock) {
  return ['Pagi', 'Siang', 'Sore', 'Malam'][phaseOf(clock)];
}

export function timeLeft(state) {
  return Math.max(0, DAY_END - state.clock);
}
export function canSpendTime(state, minutes) {
  return state.clock + minutes <= DAY_END;
}
function spendTime(state, minutes) {
  state.clock = Math.min(DAY_END, state.clock + minutes);
}

// ---------------- LOKASI & PERJALANAN ----------------
export function travelEstimate(fromId, toId) {
  if (!fromId || !toId || fromId === toId) return { minutes: 0, cost: 0, km: 0 };
  const a = getHub(fromId), b = getHub(toId);
  const dx = (a.x ?? 0) - (b.x ?? 0), dy = (a.y ?? 0) - (b.y ?? 0);
  const km = Math.sqrt(dx * dx + dy * dy) * 1.45;
  const minutes = Math.max(10, Math.round((10 + km * 2.1) / 5) * 5);
  const cost = roundTo(4000 + km * 2800, 1000);
  return { minutes, cost, km };
}

// ---------------- NILAI & HARGA ----------------
export function completenessFactor(category, c) {
  const x = clamp(Number(c ?? 0.6), 0, 1);
  if (category === 'watches') return 0.82 + 0.22 * x;
  if (category === 'collectibles') return 0.8 + 0.25 * x;
  if (category === 'fashion') return 0.86 + 0.16 * x;
  if (category === 'vehicles') return 0.92 + 0.08 * x;
  return 0.9 + 0.1 * x;
}

export function completenessLabel(category, c) {
  const rows = COMPLETENESS_LABELS[category] || COMPLETENESS_LABELS.electronics;
  for (const [label, min] of rows) if (c >= min) return label;
  return rows[rows.length - 1][0];
}

export function seasonFactor(category, month) {
  const arr = SEASONAL[category] || SEASONAL.electronics;
  return arr[clamp(month, 0, 11)];
}

export function marketBaseValue(state, template) {
  const idx = state.market.index[template.category] ?? 1;
  let shock = 1;
  for (const s of (state.market.templateShocks || [])) {
    if (s.templateId === template.id && s.untilDay >= state.day) shock *= s.factor;
  }
  return template.base * idx * shock;
}

export function apparentValue(state, { templateId, condition, completeness }) {
  const t = TEMPLATE_BY_ID[templateId];
  return marketBaseValue(state, t) * (CONDITION_FACTOR[condition] ?? 0.7) * completenessFactor(t.category, completeness);
}

export function computeItemValue(state, item) {
  const t = TEMPLATE_BY_ID[item.templateId];
  if (!t) return 0;
  if (item.authenticity === 'counterfeit') return 0;
  if (item.legal && item.legal.ok === false) return 0;
  let v = marketBaseValue(state, t);
  v *= CONDITION_FACTOR[item.condition] ?? 0.65;
  v *= completenessFactor(t.category, item.completeness ?? 0.6);
  if (item.authenticity === 'modified') v *= 0.86;
  for (const d of (item.defects || [])) if (!d.repaired) v *= d.penalty;
  return Math.max(0, roundTo(v, 1000));
}

export function trueValueForListing(state, listing) {
  return computeItemValue(state, {
    templateId: listing.templateId, condition: listing.condition, completeness: listing.completeness,
    defects: listing.defects || [], authenticity: listing.authenticity, legal: listing.legal,
  });
}

export function listingMarketEstimate(state, listing) {
  if (listing.inspected) return trueValueForListing(state, listing);
  return roundTo(apparentValue(state, listing), 1000);
}

export function isSellableItem(item) {
  return item.authenticity !== 'counterfeit' && (!item.legal || item.legal.ok !== false);
}

export function shippingForTemplate(templateId, originHubId) {
  const t = TEMPLATE_BY_ID[templateId];
  let cost = SHIPPING_COST[t.size] || 45000;
  if (t.size === 'vehicle') {
    // kendaraan dari hub dekat lebih murah
    cost = originHubId === 'kemayoran' ? 350000 : 500000;
  }
  return cost;
}

// ---------------- SELLER & DEFECT HELPER ----------------
export function makeSeller(typeKey, name) {
  const t = SELLER_TYPES[typeKey] || SELLER_TYPES.market_aware;
  const nm = name || `${pick(SELLER_FIRST)} ${pick(SELLER_LAST)}`;
  const repBase = t.honesty * 100;
  return {
    id: uid('npc'),
    name: nm, type: typeKey, label: t.label, personality: t.personality,
    knowledge: t.knowledge, honesty: t.honesty, patienceMax: t.patience,
    reputation: Math.round(clamp(repBase + rand(-18, 12), 18, 98)),
    deals: randInt(2, 48),
  };
}

export function resolveDefect(templateId, defectId) {
  const t = TEMPLATE_BY_ID[templateId];
  const d = DEFECTS[defectId];
  if (!d) return null;
  const repairable = d.repair !== null && d.repair !== undefined && d.repair > 0;
  const repairCost = repairable ? Math.max(d.minRepair || 0, roundTo(t.base * d.repair, 1000)) : null;
  const timeMin = repairable ? Math.round((d.minHours || 1) * 60) : 0;
  return {
    id: defectId, label: d.label, short: d.short, repairCost, repairable, timeMin,
    penalty: d.penalty, conditionUp: d.conditionUp || 0, cosmetic: !!d.cosmetic, repaired: false,
  };
}

function fakeChance(t) {
  if (t.category === 'fashion') {
    if (t.subcat === 'Luxury') return 0.2;
    if (t.subcat === 'Sneakers' && t.rarity >= 4) return 0.18;
    if (t.subcat === 'Streetwear') return 0.08;
    return 0.04;
  }
  if (t.category === 'watches') {
    if (t.luxury) return t.base > 30000000 ? 0.16 : 0.2;
    return 0.03;
  }
  if (t.category === 'collectibles') return t.rarity >= 4 ? 0.13 : 0.04;
  if (t.category === 'electronics') return 0.02;
  if (t.category === 'furniture') return t.brand === 'Herman Miller' ? 0.15 : 0.02;
  return 0;
}

function rollDefects(template, condition) {
  const t = template;
  const pMap = { 'Brand New': 0.02, 'Like New': 0.12, 'Excellent': 0.25, 'Good': 0.52, 'Fair': 0.84, 'Poor': 0.97, 'Parts Only': 1 };
  const p = pMap[condition] ?? 0.4;
  if (Math.random() > p) return [];
  let count = 1;
  if (Math.random() < (condition === 'Fair' || condition === 'Poor' ? 0.5 : 0.25)) count = 2;
  const pool = [...(DEFECT_IDS_BY_CATEGORY[t.category] || [])];
  const out = [];
  for (let i = 0; i < count && pool.length; i++) {
    // utamakan minus yang relevan dengan subkategori
    let candidates = pool;
    if (t.category === 'electronics' && t.subcat === 'Console') candidates = pool.filter(x => ['el_fan', 'el_joycon', 'el_body', 'el_screen'].includes(x));
    if (t.category === 'electronics' && t.subcat === 'Kamera') candidates = pool.filter(x => ['el_sensor', 'el_screen', 'el_body', 'el_camera', 'el_battery'].includes(x));
    if (t.category === 'electronics' && ['Laptop', 'PC'].includes(t.subcat)) candidates = pool.filter(x => ['el_battery', 'el_screen', 'el_fan', 'el_body', 'el_water'].includes(x));
    if (t.category === 'vehicles' && t.subcat !== 'Scooters' && t.subcat !== 'Sport Motorcycles') candidates = pool.filter(x => x !== 'vh_cvt');
    if (!candidates || !candidates.length) candidates = pool;
    const id = pick(candidates);
    if (!out.find(d => d.id === id)) out.push(resolveDefect(t.id, id));
    pool.splice(pool.indexOf(id), 1);
  }
  return out;
}

function rollHidden(template, hub, opts = {}) {
  const t = template;
  let condition = opts.condition;
  if (!condition) {
    const r = Math.random();
    if (r < 0.03) condition = 'Brand New';
    else if (r < 0.16) condition = 'Like New';
    else if (r < 0.3) condition = 'Excellent';
    else if (r < 0.7) condition = 'Good';
    else if (r < 0.93) condition = 'Fair';
    else condition = 'Poor';
  }
  let defects;
  if (opts.defects) defects = opts.defects.map(id => (typeof id === 'string' ? resolveDefect(t.id, id) : id)).filter(Boolean);
  else if (opts.defects === null) defects = [];
  else defects = rollDefects(t, condition);

  const completeness = clamp(opts.completeness ?? (t.completeness + rand(-0.22, 0.18)), 0.1, 1);

  let authenticity = opts.authenticity;
  if (!authenticity) authenticity = Math.random() < fakeChance(t) * (hub && hub.askingBias > 1 ? 1.15 : 1) ? 'counterfeit' : 'genuine';
  // barang counterfeit cenderung kondisi luar tetap terlihat meyakinkan; kurangi defect acak berlebih
  if (authenticity === 'counterfeit' && defects.length > 1) defects = defects.slice(0, 1);

  let legal = opts.legal;
  if (!legal) {
    if (t.category === 'vehicles' && Math.random() < 0.12) legal = { ok: false, note: 'Pajak mati > 2 tahun & STNK masih atas nama pemilik lama' };
    else if (t.category === 'electronics' && Math.random() < 0.015) legal = { ok: false, note: 'IMEI terblokir / tidak terdaftar di CEIR' };
    else legal = { ok: true, note: 'Dokumen aman dan bisa diverifikasi' };
  }
  const authenticityNote = authenticity === 'counterfeit'
    ? 'Terindikasi tidak autentik (replika / kw) — tidak boleh diperjualbelikan sebagai barang asli.'
    : 'Autentik — lolos pemeriksaan fisik dan detail.';
  return { condition, completeness, defects, authenticity, authenticityNote, legal };
}

// ---------------- LISTING ----------------
function boostCondition(cond) {
  const i = CONDITION_ORDER.indexOf(cond);
  return i > 0 ? CONDITION_ORDER[i - 1] : cond;
}

function makeItemHistory(t, seller, source) {
  const out = [];
  if (t.year <= new Date().getFullYear() - 4 && Math.random() < 0.45) out.push(`Dipakai sejak sekitar ${t.year}; riwayat pemakaian wajar.`);
  if (source === 'Dealer Jam' || source === 'Dealer Kendaraan') out.push('Masuk stok dealer dari tukar tambah pelanggan.');
  else if (source === 'Titipan Kolektor') out.push('Dititipkan kolektor untuk dijual melalui komunitas.');
  else if (source === 'Garage Sale' || source === 'Pemilik butuh uang cepat') out.push('Milik pribadi penjual, dijual karena kebutuhan mendesak.');
  else if (source === 'Thrift Shop' || source === 'Thrift Shop') out.push('Stok thrift kurasi, baru masuk dari bal balan.');
  else if (Math.random() < 0.5) out.push('Pernah dibeli penjual dari marketplace, dijual kembali.');
  if (seller && seller.reputation >= 75 && Math.random() < 0.5) out.push('Penjual memiliki reputasi baik dan riwayat transaksi tercatat.');
  return out;
}

function listingFromSpec(state, spec) {
  const t = TEMPLATE_BY_ID[spec.templateId];
  const hub = spec.hubId === 'home' ? HOME_HUB : getHub(spec.hubId);
  const hidden = rollHidden(t, hub, spec);
  const source = spec.source || 'Marketplace Online';
  const online = spec.online ?? (source === 'Marketplace Online');
  const channel = spec.channel || SOURCE_CHANNEL[source] || (online ? 'online' : 'local');
  const sellerRaw = makeSeller(spec.sellerType || 'market_aware', spec.sellerName);
  const seller = {
    ...sellerRaw, id: spec.sellerId || sellerRaw.id, reputation: spec.sellerReputation ?? sellerRaw.reputation,
    deals: spec.sellerDeals ?? sellerRaw.deals,
  };
  const st = SELLER_TYPES[seller.type];
  let asking = spec.askingPrice;
  if (!asking) {
    const av = apparentValue(state, { templateId: t.id, condition: hidden.condition, completeness: hidden.completeness });
    const typeAsk = rand(st.ask[0], st.ask[1]);
    asking = roundTo(av * hub.askingBias * typeAsk, priceStep(av));
    asking = Math.max(priceStep(av) * 4, asking);
  }
  const step = priceStep(asking);
  let floorRatio = spec.floorRatio ?? rand(st.floor[0], st.floor[1]);
  let minAccept = roundTo(asking * floorRatio, step);
  if (minAccept >= asking) minAccept = Math.max(step, asking - step * 2);
  if (minAccept < asking * 0.45) minAccept = roundTo(asking * 0.45, step);

  // Kondisi yang DIKETAHUI pembeli dari listing (bisa berbeda dari kondisi aktual).
  let knownCondition = spec.knownCondition || spec.listedCondition || spec.condition || hidden.condition;
  if (!spec.knownCondition && !spec.listedCondition && !spec.condition) {
    if (seller.honesty < 0.86 && Math.random() < 0.36) knownCondition = boostCondition(hidden.condition);
  }

  const listedDay = spec.listedDay ?? state.day;
  return {
    id: spec.id || uid('mkt'),
    kind: 'market',
    templateId: t.id,
    hubId: spec.hubId,
    source,
    channel,
    online: online || channel === 'online',
    seller: { ...seller, minAccept },
    condition: hidden.condition,
    knownCondition,
    listedConditionText: spec.listedConditionText || '',
    completeness: hidden.completeness,
    defects: hidden.defects,
    authenticity: hidden.authenticity,
    authenticityNote: hidden.authenticityNote,
    legal: hidden.legal,
    askingPrice: asking,
    initialAsk: asking,
    listedDay,
    expiresDay: spec.expiresDay ?? listedDay + (spec.maxAge ?? 4),
    inspected: spec.inspected ? { day: listedDay, clock: DAY_START, revealed: true, tier: 'detailed', revealedFields: [...INSPECTION_TIERS.detailed.reveals] } : null,
    claims: {},
    negotiation: null,
    report: null,
    promo: false,
    notes: [],
    history: spec.history || makeItemHistory(t, seller, source),
    sellerReputation: seller.reputation,
    sellerDeals: seller.deals,
  };
}

const SOURCE_BY_HUB = {
  senen: ['Pasar Loak', 'Toko Barang Bekas', 'Pemilik butuh uang cepat', 'Garage Sale', 'Marketplace Online'],
  glodok: ['Marketplace Online', 'Distributor', 'Toko Barang Bekas', 'Clearance Sale', 'Garage Sale'],
  thrift: ['Thrift Shop', 'Garage Sale', 'Kolektor Pribadi', 'Marketplace Online', 'Thrift Shop'],
  pik: ['Kolektor Pribadi', 'Marketplace Online', 'Dealer Jam', 'Titipan Kolektor'],
  kemayoran: ['Dealer Kendaraan', 'Pemilik butuh uang cepat', 'Marketplace Online', 'Dealer Kendaraan'],
  scbd: ['Kolektor Pribadi', 'Marketplace Online', 'Garage Sale', 'Titipan Kolektor'],
  cakung: ['Clearance Sale', 'Distributor', 'Supplier', 'Garage Sale'],
  kalimalang: ['Toko Barang Bekas', 'Pemilik butuh uang cepat', 'Clearance Sale', 'Garage Sale'],
  collectors: ['Kolektor Pribadi', 'Garage Sale', 'Marketplace Online', 'Titipan Kolektor'],
};

const SELLER_BY_SOURCE = {
  'Marketplace Online': ['market_aware', 'urgent', 'unhurried', 'clueless', 'dealer', 'stubborn', 'distressed'],
  'Pemilik butuh uang cepat': ['urgent', 'distressed', 'urgent', 'clueless'],
  'Garage Sale': ['clueless', 'estate', 'unhurried', 'stubborn'],
  'Thrift Shop': ['thrift', 'thrift', 'clueless', 'market_aware'],
  'Toko Barang Bekas': ['thrift', 'dealer', 'market_aware', 'stubborn'],
  'Distributor': ['dealer', 'dealer', 'market_aware'],
  'Supplier': ['dealer', 'dealer', 'market_aware'],
  'Dealer Kendaraan': ['dealer', 'market_aware', 'dealer', 'stubborn'],
  'Kolektor Pribadi': ['sentimental', 'market_aware', 'unhurried', 'sentimental'],
  'Titipan Kolektor': ['sentimental', 'market_aware', 'dealer'],
  'Clearance Sale': ['dealer', 'urgent', 'clueless'],
  'Pasar Loak': ['thrift', 'clueless', 'stubborn', 'estate'],
  'Dealer Jam': ['dealer', 'market_aware', 'dealer'],
};

const SELLER_PREFIX = ['Pak', 'Bu', 'Mas', 'Mbak', 'Koh', 'Bang'];

function randomSellerName(typeKey, usedNames = []) {
  const used = new Set(usedNames);
  for (let i = 0; i < 14; i++) {
    let name;
    if (typeKey === 'dealer') name = pick(['Toko', 'Gallery', 'House of', 'Prima', 'CV', 'Kios']) + ' ' + pick(['Sinar', 'Maju', 'Jaya', 'Karya', 'Nusantara', 'Second', 'Rejeki', 'Mandiri', 'Abadi', 'Sentosa', 'Pratama']);
    else {
      const full = `${pick(SELLER_FIRST)} ${pick(SELLER_LAST)}`;
      name = Math.random() < 0.38 ? `${pick(SELLER_PREFIX)} ${full.split(' ')[0]}` : full;
    }
    if (!used.has(name)) return name;
  }
  return (typeKey === 'dealer' ? 'Toko ' : '') + `${pick(SELLER_FIRST)} ${pick(SELLER_LAST)} ${randInt(2, 9)}`;
}

export function generateRandomListing(state, opts = {}) {
  const liquid = state.finance.cash + state.finance.bank;
  const level = state.player.level;
  const maxComfort = Math.max(6000000, liquid * (level >= 3 ? 3.2 : 2.1) + 1500000);

  let hubId = opts.hubId;
  if (!hubId) {
    const hubs = HUBS.filter(h => !opts.hubFilter || opts.hubFilter.includes(h.id));
    hubId = weightedPick(hubs, h => {
      let w = 1;
      if (h.id === 'pik' || h.id === 'scbd' || h.id === 'kemayoran') w = level >= 2 ? 0.85 : 0.55;
      if (h.id === 'kalimalang') w = 0.7;
      return w * (opts.hubWeights?.[h.id] ?? 1);
    }).id;
  }
  const hub = getHub(hubId);

  const recent = state.market?.recentTemplates || [];
  let template = opts.templateId ? TEMPLATE_BY_ID[opts.templateId] : null;
  if (!template) {
    let pool = TEMPLATES.slice();
    if (opts.category) pool = pool.filter(t => t.category === opts.category);
    if (opts.rareOnly) pool = pool.filter(t => t.rarity >= 4);
    if (opts.maxBase) pool = pool.filter(t => t.base <= opts.maxBase);
    if (!pool.length) pool = TEMPLATES.slice();
    // Anti-repetisi: barang yang baru muncul diberi bobot sangat kecil,
    // tetapi tetap boleh kembali dengan ID & harga baru yang konsisten.
    const freshPool = pool.filter(t => !recent.slice(0, 7).includes(t.id));
    if (freshPool.length >= Math.min(3, pool.length)) pool = freshPool;
    template = weightedPick(pool, t => {
      const supply = hub.supply[t.category] ?? 0.5;
      let w = supply;
      if (t.base > maxComfort) w *= opts.allowExpensive ? 0.35 : 0.035;
      if (t.rarity >= 4 && (hubId === 'pik' || hubId === 'scbd' || hubId === 'collectors' || hubId === 'thrift')) w *= 1.25;
      if (t.category === 'vehicles' && hubId !== 'kemayoran' && hubId !== 'senen' && hubId !== 'cakung') w *= 0.25;
      // kategori yang sedang tren lebih sering muncul
      w *= 0.8 + (state.market.index[t.category] ?? 1) * 0.2;
      const recentIdx = recent.indexOf(t.id);
      if (recentIdx >= 0) w *= 0.12 + recentIdx * 0.03;
      return Math.max(0.01, w);
    });
  }

  // Pilih kanal HUNT (opsional) lalu sumber yang konsisten dengan kanal tersebut.
  const channelOpt = opts.channel && CHANNEL_SOURCES[opts.channel] ? opts.channel : null;
  let source = opts.source;
  if (!source) {
    if (channelOpt) source = pick(CHANNEL_SOURCES[channelOpt]);
    else {
      const list = SOURCE_BY_HUB[hubId] || ['Marketplace Online', 'Garage Sale'];
      source = pick(list);
      // produk high-end tidak realistis muncul di garage sale sembarangan
      if (template.base > 30000000 && !['pik', 'scbd', 'kemayoran'].includes(hubId)) source = pick(['Kolektor Pribadi', 'Marketplace Online']);
      if (hubId === 'pik' && template.category !== 'watches' && template.category !== 'fashion') source = pick(['Kolektor Pribadi', 'Marketplace Online']);
    }
  }
  const channel = channelOpt || SOURCE_CHANNEL[source] || 'local';
  const sellerType = opts.sellerType || pick(SELLER_BY_SOURCE[source] || Object.keys(SELLER_TYPES));
  const usedNames = state.marketListings.map(l => l.seller?.name).filter(Boolean);
  const spec = {
    templateId: template.id, hubId, source, channel, sellerType,
    sellerName: opts.sellerName || randomSellerName(sellerType, usedNames),
    condition: opts.condition, completeness: opts.completeness, defects: opts.defects,
    authenticity: opts.authenticity, legal: opts.legal,
    askingPrice: opts.askingPrice, floorRatio: opts.floorRatio, listedDay: state.day,
    expiresDay: state.day + (opts.maxAge ?? 4), online: opts.online ?? (channel === 'online'),
    knownCondition: opts.knownCondition, listedConditionText: opts.listedConditionText,
    sellerReputation: opts.sellerReputation, history: opts.history,
  };
  const listing = listingFromSpec(state, spec);
  if (opts.defectIds) {
    listing.defects = opts.defectIds.map(id => resolveDefect(template.id, id)).filter(Boolean);
  }
  if (state.market) {
    state.market.recentTemplates = [template.id, ...(state.market.recentTemplates || []).filter(id => id !== template.id)].slice(0, 24);
  }
  return listing;
}

// Listing awal Hari 1 — dikurasi agar bervariasi, tidak semuanya menguntungkan.
const INITIAL_SPECS = [
  {
    templateId: 'ELC-001', hubId: 'senen', source: 'Marketplace Online', online: true,
    sellerName: 'Bagas Pratama', sellerType: 'urgent', condition: 'Good', completeness: 0.7,
    defects: ['el_battery'], authenticity: 'genuine', askingPrice: 5400000, floorRatio: 0.84, id: 'mkt-init-01',
  },
  {
    templateId: 'ELC-011', hubId: 'glodok', source: 'Clearance Sale',
    sellerName: 'Toko Sinar Gadget', sellerType: 'dealer', condition: 'Like New', completeness: 0.6,
    defects: [], authenticity: 'genuine', askingPrice: 2750000, floorRatio: 0.9, id: 'mkt-init-02',
  },
  {
    templateId: 'FSN-001', hubId: 'thrift', source: 'Garage Sale',
    sellerName: 'Pak Darto', sellerType: 'clueless', condition: 'Excellent', completeness: 0.8,
    defects: [], authenticity: 'counterfeit', askingPrice: 2900000, floorRatio: 0.75, id: 'mkt-init-03',
  },
  {
    templateId: 'WTC-001', hubId: 'senen', source: 'Toko Barang Bekas',
    sellerName: 'Mas Yanto', sellerType: 'thrift', condition: 'Good', completeness: 0.5,
    defects: ['wt_service'], authenticity: 'genuine', askingPrice: 1150000, floorRatio: 0.86, id: 'mkt-init-04',
  },
  {
    templateId: 'ELC-008', hubId: 'glodok', source: 'Distributor',
    sellerName: 'Glodok Gamers', sellerType: 'dealer', condition: 'Good', completeness: 0.8,
    defects: [], authenticity: 'genuine', askingPrice: 6300000, floorRatio: 0.88, id: 'mkt-init-05',
  },
  {
    templateId: 'VHC-001', hubId: 'kemayoran', source: 'Pemilik butuh uang cepat',
    sellerName: 'Bang Ucok', sellerType: 'urgent', condition: 'Good', completeness: 0.75,
    defects: ['vh_cvt'], authenticity: 'genuine', legal: { ok: true, note: 'STNK & BPKB lengkap, pajak hidup' },
    askingPrice: 6600000, floorRatio: 0.85, id: 'mkt-init-06',
  },
  {
    templateId: 'COL-001', hubId: 'collectors', source: 'Garage Sale',
    sellerName: 'Bu Ratna', sellerType: 'estate', condition: 'Like New', completeness: 1,
    defects: ['cl_box'], authenticity: 'genuine', askingPrice: 850000, floorRatio: 0.85, id: 'mkt-init-07',
  },
  {
    templateId: 'WTC-008', hubId: 'pik', source: 'Dealer Jam',
    sellerName: 'Michael Tan', sellerType: 'dealer', condition: 'Excellent', completeness: 1,
    defects: [], authenticity: 'genuine', askingPrice: 96000000, floorRatio: 0.9, id: 'mkt-init-08',
  },
  {
    templateId: 'FSN-007', hubId: 'thrift', source: 'Thrift Shop',
    sellerName: 'Kak Dewi', sellerType: 'thrift', condition: 'Good', completeness: 0.4,
    defects: ['fs_stain'], authenticity: 'genuine', askingPrice: 850000, floorRatio: 0.82, id: 'mkt-init-09',
  },
  {
    templateId: 'FSN-003', hubId: 'thrift', source: 'Kolektor Pribadi',
    sellerName: 'Reza Maulana', sellerType: 'market_aware', condition: 'Good', completeness: 0.75,
    defects: [], authenticity: 'genuine', askingPrice: 1550000, floorRatio: 0.92, id: 'mkt-init-10',
  },
  {
    templateId: 'ELC-004', hubId: 'glodok', source: 'Marketplace Online', online: true,
    sellerName: 'Tio Hidayat', sellerType: 'market_aware', condition: 'Fair', completeness: 0.7,
    defects: ['el_fan', 'el_screen'], authenticity: 'genuine', askingPrice: 6900000, floorRatio: 0.9, id: 'mkt-init-11',
  },
  {
    templateId: 'FUR-003', hubId: 'cakung', source: 'Clearance Sale',
    sellerName: 'Cakung Clearance', sellerType: 'dealer', condition: 'Good', completeness: 0.6,
    defects: ['fn_surface'], authenticity: 'genuine', askingPrice: 5200000, floorRatio: 0.86, id: 'mkt-init-12',
  },
];

function createAuctionLot(state, opts = {}) {
  let template = opts.templateId ? TEMPLATE_BY_ID[opts.templateId] : null;
  if (!template) {
    const pool = TEMPLATES.filter(t => t.rarity >= 3 && t.base <= Math.max(25000000, (state.finance.cash + state.finance.bank) * 4));
    template = weightedPick(pool.length ? pool : TEMPLATES.filter(t => t.rarity >= 3), t => (t.rarity >= 4 ? 2 : 1) * (t.category === 'collectibles' || t.category === 'watches' ? 1.3 : 0.8));
  }
  const condition = opts.condition || pick(['Excellent', 'Good', 'Good', 'Fair', 'Like New']);
  const hidden = rollHidden(template, getHub('scbd'), {
    condition, defects: opts.defects, completeness: opts.completeness, authenticity: opts.authenticity, legal: opts.legal,
  });
  const tv = computeItemValue(state, {
    templateId: template.id, condition: hidden.condition, completeness: hidden.completeness,
    defects: hidden.defects, authenticity: hidden.authenticity, legal: hidden.legal,
  });
  const start = opts.startPrice ?? roundTo(Math.max(250000, tv * rand(0.5, 0.68)), priceStep(Math.max(250000, tv * 0.5)));
  const increment = opts.increment ?? Math.max(25000, roundTo(start * 0.05, 25000));
  const endsDay = opts.endsDay ?? state.day + 2;
  return {
    id: opts.id || uid('auc'), kind: 'auction', templateId: template.id, hubId: 'scbd', source: 'Lelang',
    seller: makeSeller('dealer', 'Balai Lelang Nusantara'),
    condition: hidden.condition, completeness: hidden.completeness, defects: hidden.defects,
    authenticity: hidden.authenticity, authenticityNote: hidden.authenticityNote, legal: hidden.legal,
    startPrice: start, currentBid: start, minIncrement: increment,
    highest: 'none', leaderName: 'Belum ada penawaran', playerBid: 0,
    endsDay, listedDay: state.day, inspected: null, status: 'open', buyerPremium: 0.05,
    openedAt: state.day,
  };
}

function initMarketHistory(indexObj) {
  const history = {};
  for (const cat of CATEGORY_KEYS) {
    const end = indexObj[cat];
    const arr = [];
    let v = end;
    const pts = [];
    for (let i = 0; i < 12; i++) {
      pts.unshift({ day: -i, index: Number(v.toFixed(4)) });
      v = v + rand(-0.012, 0.012) + (1 - v) * 0.05;
      v = clamp(v, 0.85, 1.2);
    }
    arr.push(...pts);
    arr[arr.length - 1].index = Number(end.toFixed(4));
    history[cat] = arr;
  }
  return history;
}

function createInitialCompetitors() {
  return COMPETITOR_DEFS.map(d => ({
    ...d, cash: d.cash, netWorth: d.netWorth, itemsFlipped: randInt(3, 14), lastMove: 'Mengamati pasar pagi ini.',
    lastActionDay: 1, history: [],
  }));
}


// ============================================================
// SECOND CHANCE 2.0 — MIGRASI, NOTIFIKASI, PESAN, EKSPANSI, STAF
// ============================================================
export function defaultMacro() {
  return { inflation: 2.8, interestRate: 6.5, consumerConfidence: 58 };
}

function initialMessages(state) {
  const day = state.day || 1;
  const now = state.clock || DAY_START;
  return [
    {
      id: uid('msg'), threadId: 'thr-mentor', role: 'partner', name: 'Konsultan Bisnis SC',
      subject: 'Selamat datang di Second Chance 2.0', direction: 'in', day, clock: now, read: false,
      text: 'Halo Razz! Mulai versi 2.0, kamu bisa berburu barang lewat kanal HUNT, memilih tier inspeksi, memakai platform jual berbeda, merekrut karyawan, dan membuka ekspansi bisnis. Mulai dari langkah kecil: beli di bawah pasar, inspeksi, lalu jual dengan margin sehat.',
    },
    {
      id: uid('msg'), threadId: 'thr-mentor', role: 'partner', name: 'Konsultan Bisnis SC',
      subject: 'Selamat datang di Second Chance 2.0', direction: 'in', day, clock: now, read: false,
      text: 'Semua data di sini adalah simulasi lokal yang tersimpan di browser. Cek Menu untuk simpan, muat, dan ekspor progres kapan saja.',
    },
    {
      id: uid('msg'), threadId: 'thr-auction', role: 'auction', name: 'Balai Lelang SCBD',
      subject: 'Lot baru tersedia', direction: 'in', day, clock: now, read: false,
      text: 'Lot lelang baru sudah dibuka. Inspeksi lot sebelum menawar dan ingat premium pembeli 5%. Semoga beruntung!',
    },
  ];
}

export function migrateState(raw) {
  if (!raw || typeof raw !== 'object' || !raw.player || !raw.finance || !raw.market) return null;
  if (!raw.market.index || !raw.market.history) return null;
  const s = raw;
  const wasV2 = Number(raw.version) >= 2;
  s.version = APP_VERSION;

  const arrayKeys = ['inventory', 'transit', 'listings', 'sales', 'marketListings', 'auctions', 'specialOffers', 'ledger', 'news', 'eventsLog', 'competitors', 'messages', 'notifications', 'employees'];
  for (const key of arrayKeys) if (!Array.isArray(s[key])) s[key] = [];

  s.player.name = s.player.name || 'Razz';
  s.player.locationId = s.player.locationId || 'home';
  s.player.level = Math.max(1, Number(s.player.level) || 1);
  if (!s.player.rep) s.player.rep = { seller: 0, buyerTrust: 0, business: 0 };
  for (const k of ['seller', 'buyerTrust', 'business']) s.player.rep[k] = Number(s.player.rep[k]) || 0;
  if (!Array.isArray(s.player.titles)) s.player.titles = [];

  s.finance = {
    cash: 0, bank: 0, loan: 0, unpaid: 0, revenue: 0, cogs: 0, opex: 0, ...s.finance,
  };
  for (const k of ['cash', 'bank', 'loan', 'unpaid', 'revenue', 'cogs', 'opex']) s.finance[k] = Number(s.finance[k]) || 0;

  const upgradeDefaults = { warehouse: false, shop: false, website: false, appraisal: false, secondStore: false, division: false, national: false };
  s.upgrades = { ...upgradeDefaults, ...(s.upgrades || {}) };
  s.staff = Math.max(0, Number(s.staff) || 0);

  s.expansions = { workspace: true, ...(s.expansions || {}) };
  for (const key of EXPANSION_ORDER) {
    if (key === 'workspace') s.expansions[key] = true;
    else s.expansions[key] = !!s.expansions[key];
  }

  s.stats = {
    purchases: 0, completedSales: 0, inspections: 0, totalOffers: 0, offersAccepted: 0, offersRejected: 0,
    daysPlayed: s.day || 1, totalRepairCapital: 0, auctionsWon: 0, ...(s.stats || {}),
  };

  const baseDaily = makeEmptyDaily();
  s.daily = { ...baseDaily, ...(s.daily || {}) };
  for (const key of ['sales', 'purchases', 'levelUps']) if (!Array.isArray(s.daily[key])) s.daily[key] = [];
  if (!Array.isArray(s.daily.events)) s.daily.events = [];

  s.market = {
    watchlist: [], recentTemplates: [], templateShocks: [], supplyShock: null, vipDemand: null,
    economy: 'Stabil', sentiment: 58, trend: {},
    ...s.market,
  };
  if (!Array.isArray(s.market.watchlist)) s.market.watchlist = [];
  if (!Array.isArray(s.market.recentTemplates)) s.market.recentTemplates = [];
  if (!Array.isArray(s.market.templateShocks)) s.market.templateShocks = [];
  s.market.macro = { ...defaultMacro(), ...(s.market.macro || {}) };
  if (!s.market.initialIndex) s.market.initialIndex = { ...s.market.index };
  for (const cat of CATEGORY_KEYS) {
    if (!Array.isArray(s.market.history[cat])) s.market.history[cat] = [{ day: s.day || 1, index: s.market.index[cat] ?? 1 }];
    if (!s.market.trend[cat]) s.market.trend[cat] = trendFromHistory(s.market.history[cat]);
  }

  // Normalisasi listing pasar dari save v1
  for (const l of s.marketListings) {
    if (!l.claims) l.claims = {};
    if (!Array.isArray(l.defects)) l.defects = [];
    if (l.negotiation === undefined) l.negotiation = null;
    if (!l.channel) l.channel = SOURCE_CHANNEL[l.source] || (l.online ? 'online' : 'local');
    if (l.inspected && !l.inspected.tier) {
      l.inspected = { ...l.inspected, tier: 'detailed', revealedFields: [...INSPECTION_TIERS.detailed.reveals] };
    }
    if (!Array.isArray(l.defects)) l.defects = [];
  }
  // Normalisasi listing pemain
  for (const l of s.listings) {
    if (!Array.isArray(l.offers)) l.offers = [];
    if (!Array.isArray(l.priceHistory)) l.priceHistory = [{ day: l.createdDay || 1, price: l.price || 0 }];
    if (l.platform === undefined) l.platform = null;
    if (!l.disclosure) l.disclosure = 'honest';
  }
  for (const item of s.inventory) {
    if (!Array.isArray(item.defects)) item.defects = [];
    if (!item.legal) item.legal = { ok: true, note: 'Dokumen aman' };
    if (!item.status) item.status = 'in_storage';
  }
  for (const tr of s.transit) {
    if (tr.item && !Array.isArray(tr.item.defects)) tr.item.defects = [];
    if (tr.item && !tr.item.status) tr.item.status = 'in_storage';
  }
  for (const it of s.specialOffers) {
    if (!it.status) it.status = 'open';
  }
  for (const a of s.auctions) {
    if (!Array.isArray(a.defects)) a.defects = [];
    if (a.inspected && !a.inspected.tier) a.inspected = { ...a.inspected, tier: 'detailed', revealedFields: [...INSPECTION_TIERS.detailed.reveals] };
  }
  for (const c of s.competitors) {
    if (!Array.isArray(c.history)) c.history = [];
    if (c.lastActionDay == null) c.lastActionDay = 1;
  }

  // Karyawan 2.0: validasi role & id
  s.employees = s.employees.filter(e => e && EMPLOYEE_ROLES[e.role]).map(e => ({
    id: e.id || uid('emp'), role: e.role, name: e.name || EMPLOYEE_ROLES[e.role].label,
    salary: Number(e.salary) || EMPLOYEE_ROLES[e.role].salary,
    hireFee: Number(e.hireFee) || EMPLOYEE_ROLES[e.role].hireFee,
    hiredDay: e.hiredDay || 1,
  }));

  for (const n of s.notifications) {
    if (!NOTIFICATION_TYPES[n.type]) n.type = 'system';
    if (typeof n.read !== 'boolean') n.read = false;
  }
  for (const m of s.messages) {
    if (!MESSAGE_ROLES[m.role]) m.role = 'system';
    if (typeof m.read !== 'boolean') m.read = false;
    if (!m.threadId) m.threadId = uid('thr');
    if (!m.direction) m.direction = 'in';
  }

  if (!wasV2) {
    // Save v1 dipertahankan apa adanya; tambahkan data 2.0 yang belum ada.
    if (!s.messages.length) s.messages = initialMessages(s);
    if (!s.notifications.length) {
      s.notifications = [{
        id: uid('ntf'), type: 'business', title: 'Second Chance 2.0 aktif',
        text: 'Save v1 kamu berhasil dimigrasikan. Saldo, stok, listing, relasi, dan keputusanmu tetap utuh.',
        day: s.day || 1, clock: s.clock || DAY_START, read: false, createdAt: Date.now(),
      }];
    }
  } else if (!s.messages.length || !s.notifications.length) {
    if (!s.messages.length) s.messages = initialMessages(s);
  }
  if (s.notifications.length > 120) s.notifications.length = 120;
  if (s.messages.length > 300) s.messages = s.messages.slice(-300);
  return s;
}

// ---------------- NOTIFIKASI ----------------
export function pushNotification(state, { type = 'system', title = 'Notifikasi', text = '', related = null, tone = null } = {}) {
  if (!Array.isArray(state.notifications)) state.notifications = [];
  const def = NOTIFICATION_TYPES[type] || NOTIFICATION_TYPES.system;
  const item = {
    id: uid('ntf'), type: NOTIFICATION_TYPES[type] ? type : 'system', title, text,
    tone: tone || def.tone || 'muted', related, day: state.day, clock: state.clock,
    read: false, createdAt: Date.now(),
  };
  state.notifications.unshift(item);
  if (state.notifications.length > 120) state.notifications.length = 120;
  return item;
}

export function unreadNotifications(state) {
  return (state.notifications || []).filter(n => !n.read);
}

export function markNotificationRead(state, id) {
  const n = (state.notifications || []).find(x => x.id === id);
  if (!n) return { ok: false, error: 'Notifikasi tidak ditemukan.' };
  n.read = true;
  return { ok: true, notification: n };
}

export function markAllNotificationsRead(state) {
  let count = 0;
  for (const n of (state.notifications || [])) if (!n.read) { n.read = true; count++; }
  return { ok: true, count };
}

// ---------------- PESAN & THREAD ----------------
export function getMessageThreads(state) {
  const byThread = new Map();
  const arr = state.messages || [];
  arr.forEach((m, idx) => {
    if (!m.threadId) m.threadId = uid('thr');
    let t = byThread.get(m.threadId);
    if (!t) {
      t = { id: m.threadId, role: m.role, name: m.name, subject: m.subject || 'Percakapan', messages: [], unread: 0, lastIndex: idx, last: null };
      byThread.set(m.threadId, t);
    }
    t.messages.push(m);
    t.lastIndex = idx;
    t.last = m;
    if (m.direction === 'in' && !m.read) t.unread++;
    if (m.role) t.role = m.role;
    if (m.name) t.name = m.name;
    if (m.subject) t.subject = m.subject;
  });
  return [...byThread.values()].sort((a, b) => b.lastIndex - a.lastIndex);
}

export function unreadMessages(state) {
  return (state.messages || []).filter(m => m.direction === 'in' && !m.read).length;
}

export function markThreadRead(state, threadId) {
  for (const m of (state.messages || [])) if (m.threadId === threadId && !m.read) m.read = true;
  return { ok: true };
}

export function createMessageThread(state, { role = 'partner', name, subject = 'Percakapan baru' } = {}) {
  const def = MESSAGE_ROLES[role] || MESSAGE_ROLES.partner;
  const threadId = uid('thr');
  const now = Date.now();
  const nm = name || (role === 'supplier' ? 'Supplier Lokal' : role === 'buyer' ? 'Pembeli Potensial' : role === 'seller' ? 'Penjual Pasar' : role === 'auction' ? 'Balai Lelang SCBD' : def.label);
  state.messages.push({
    id: uid('msg'), threadId, role, name: nm, subject,
    direction: 'in', text: `Halo Razz, ini ${nm}. Ada yang bisa kami bantu terkait ${subject.toLowerCase()}?`,
    day: state.day, clock: state.clock, read: true, createdAt: now,
  });
  return { threadId, role, name: nm, subject };
}

function autoReplyText(role, text) {
  const t = text.toLowerCase();
  if (role === 'supplier') {
    if (/harga|diskon|grosir|stok/.test(t)) return 'Untuk stok grosir, harga terbaik tergantung jumlah. Saya bisa kirim penawaran supplier di pasar besok.';
    return 'Baik, saya catat. Stok dan harga grosir bisa berubah mengikuti pasar.';
  }
  if (role === 'auction') {
    return 'Terima kasih. Jadwal dan lot lelang bisa berubah setiap hari; cek tab Lelang untuk lot terbaru.';
  }
  if (role === 'seller') {
    if (/nego|harga|turun|murah/.test(t)) return 'Saya lihat dulu penawarannya ya. Harga terbaik bisa dibahas langsung di menu Nego.';
    return 'Siap, informasinya saya terima. Barang masih tersedia selama listing belum ditarik.';
  }
  if (role === 'buyer') {
    if (/harga|nego|turun/.test(t)) return 'Bisa pertimbangkan, tapi saya perlu lihat kondisi barangnya dulu. Kirim detail atau foto terbaru ya.';
    return 'Baik, terima kasih infonya. Saya akan cek listing dan kabari lagi.';
  }
  if (role === 'employee') {
    return 'Siap bos, laporan dan pekerjaan operasional akan saya rapikan.';
  }
  return 'Terima kasih pesannya. Saya akan menindaklanjuti dan menghubungi kamu lewat menu Pesan.';
}

export function sendMessage(state, { threadId = null, role = 'partner', name = '', subject = '', text = '' } = {}) {
  const body = String(text || '').trim();
  if (!body) return { ok: false, error: 'Pesan tidak boleh kosong.' };
  if (body.length > 600) return { ok: false, error: 'Pesan terlalu panjang (maks 600 karakter).' };
  let thread = threadId ? getMessageThreads(state).find(t => t.id === threadId) : null;
  if (!thread) {
    const created = createMessageThread(state, { role, name, subject: subject || 'Percakapan baru' });
    thread = { id: created.threadId, role: created.role, name: created.name, subject: created.subject };
  }
  const out = {
    id: uid('msg'), threadId: thread.id, role: thread.role, name: thread.name || name,
    subject: thread.subject, direction: 'out', text: body, day: state.day, clock: state.clock,
    read: true, createdAt: Date.now(),
  };
  state.messages.push(out);
  const replyName = thread.name || name || MESSAGE_ROLES[thread.role]?.label || 'Kontak';
  state.messages.push({
    id: uid('msg'), threadId: thread.id, role: thread.role, name: replyName, subject: thread.subject,
    direction: 'in', text: autoReplyText(thread.role, body), day: state.day, clock: state.clock,
    read: false, createdAt: Date.now() + 1,
  });
  if (state.messages.length > 300) state.messages = state.messages.slice(-300);
  return { ok: true, threadId: thread.id, reply: state.messages[state.messages.length - 1] };
}

// ---------------- KARYAWAN & EKSPANSI HELPERS ----------------
export function employeesByRole(state) {
  const counts = {};
  for (const role of EMPLOYEE_ROLE_ORDER) counts[role] = 0;
  for (const e of (state.employees || [])) if (counts[e.role] !== undefined) counts[e.role] += 1;
  return counts;
}

export function expansionBonus(state) {
  const expanded = state.expansions || {};
  let slots = 0, capacity = 12, staffSlots = 1, offerAdd = 0, priceAdd = 0, shippingDisc = 0, daily = 0;
  const owned = [];
  for (const key of EXPANSION_ORDER) {
    if (!expanded[key]) continue;
    const def = EXPANSIONS[key];
    owned.push(key);
    if (key === 'workspace') { capacity = Math.max(capacity, def.capacity); staffSlots = Math.max(staffSlots, def.staffSlots); continue; }
    slots += def.slots || 0;
    capacity += def.capacity || 0;
    staffSlots += def.staffSlots || 0;
    daily += def.daily || 0;
    if (key === 'physical_store') { offerAdd += 0.2; priceAdd += 0.02; }
    if (key === 'online_store') { offerAdd += 0.12; }
    if (key === 'multiple_branches') { offerAdd += 0.25; priceAdd += 0.02; }
    if (key === 'national_company') { offerAdd += 0.3; priceAdd += 0.03; }
    if (key === 'small_storage') shippingDisc += 0.1;
    if (key === 'warehouse') shippingDisc += 0.25;
  }
  if (!expanded.workspace) { capacity = 12; staffSlots = 1; }
  return { owned, slots, capacity, staffSlots, offerAdd, priceAdd, shippingDisc: clamp(shippingDisc, 0, 0.4), daily };
}

// ============================================================
// STATE AWAL
// ============================================================
export function createInitialState() {
  const index = { electronics: 1.03, fashion: 1.06, watches: 1.02, vehicles: 0.98, collectibles: 1.05, furniture: 0.97 };
  const state = {
    version: APP_VERSION,
    seed: Math.floor(Math.random() * 1e9),
    day: 1,
    clock: DAY_START,
    createdAt: Date.now(),
    player: {
      name: 'Razz', locationId: 'home', level: 1,
      rep: { seller: 0, buyerTrust: 0, business: 0 },
      titles: [],
    },
    finance: { cash: 10000000, bank: 0, loan: 0, unpaid: 0, revenue: 0, cogs: 0, opex: 0 },
    ledger: [{
      id: uid('led'), day: 1, clock: DAY_START, type: 'capital', label: 'Modal awal Razz',
      amount: 10000000, method: 'cash', cashDelta: 10000000, bankDelta: 0,
      note: 'Saldo awal permainan', meta: {},
    }],
    inventory: [],
    transit: [],
    listings: [],
    sales: [],
    marketListings: [],
    auctions: [],
    specialOffers: [],
    market: {
      index, history: initMarketHistory(index), trend: {},
      templateShocks: [], supplyShock: null, vipDemand: null, economy: 'Stabil', sentiment: 58,
      initialIndex: { ...index }, macro: defaultMacro(), watchlist: [], recentTemplates: [],
    },
    competitors: createInitialCompetitors(),
    news: [
      { id: uid('nws'), day: 1, type: 'info', tone: 'good', title: 'Musim belanja akhir tahun', text: 'Permintaan elektronik, fashion, dan kolektibel naik menjelang pergantian tahun. Harga barang bekas ikut menguat tipis.' },
      { id: uid('nws'), day: 1, type: 'info', tone: 'neutral', title: 'Pasar masih sepi pagi ini', text: 'Beberapa penjual baru memasang barang. Kompetitor mulai bergerak setelah matahari tinggi.' },
    ],
    eventsLog: [],
    upgrades: { warehouse: false, shop: false, website: false, appraisal: false, secondStore: false, division: false, national: false },
    staff: 0,
    expansions: { workspace: true, small_storage: false, warehouse: false, physical_store: false, online_store: false, multiple_branches: false, national_company: false },
    employees: [],
    messages: [],
    notifications: [],
    stats: { purchases: 0, completedSales: 0, inspections: 0, totalOffers: 0, offersAccepted: 0, offersRejected: 0, daysPlayed: 1, totalRepairCapital: 0, auctionsWon: 0 },
    daily: makeEmptyDaily(),
    lastReport: null,
  };
  for (const cat of CATEGORY_KEYS) state.market.trend[cat] = trendFromHistory(state.market.history[cat]);
  state.messages = initialMessages(state);
  state.notifications = [{
    id: uid('ntf'), type: 'system', title: 'Selamat datang di Second Chance 2.0',
    text: 'Fitur HUNT, inspeksi bertingkat, platform jual, karyawan, ekspansi, pesan, dan laporan keuangan sudah aktif. Semua data adalah simulasi lokal.',
    day: 1, clock: state.clock, read: false, createdAt: Date.now(),
  }];

  // Listing awal
  for (const spec of INITIAL_SPECS) {
    state.marketListings.push(listingFromSpec(state, { ...spec, listedDay: 1, maxAge: 4 }));
  }
  // Lelang pembuka
  state.auctions.push(createAuctionLot(state, {
    id: 'auc-init-01', templateId: 'WTC-005', condition: 'Excellent', completeness: 0.75,
    defects: [], authenticity: 'genuine', startPrice: 4200000, increment: 250000, endsDay: 3, listedDay: 1,
  }));
  return state;
}

export function makeEmptyDaily() {
  return {
    revenue: 0, cogs: 0, opex: 0, net: 0, sales: [], purchases: [], repairCapital: 0,
    offersReceived: 0, offersAccepted: 0, events: [], levelUps: [],
  };
}

export function trendFromHistory(hist) {
  if (!hist || hist.length < 2) return 'flat';
  const a = hist[hist.length - 2].index, b = hist[hist.length - 1].index;
  const ch = (b - a) / a;
  if (ch > 0.006) return 'up';
  if (ch < -0.006) return 'down';
  return 'flat';
}

// ---------------- RINGKASAN & KAPABILITAS ----------------
export function financeSummary(state) {
  const f = state.finance;
  const inventoryValue = sum(state.inventory.map(i => computeItemValue(state, i))) + sum((state.transit || []).map(t => computeItemValue(state, t.item)));
  const inventoryCost = sum(state.inventory.map(i => i.costBasis)) + sum((state.transit || []).map(t => t.item.costBasis));
  const grossProfit = f.revenue - f.cogs;
  const netProfit = grossProfit - f.opex;
  const liabilities = f.loan + f.unpaid;
  const totalAssets = f.cash + f.bank + inventoryValue;
  const netWorth = totalAssets - liabilities;
  return { cash: f.cash, bank: f.bank, liquid: f.cash + f.bank, inventoryValue, inventoryCost, totalAssets, liabilities, loan: f.loan, unpaid: f.unpaid, netWorth, revenue: f.revenue, cogs: f.cogs, grossProfit, opex: f.opex, netProfit };
}

export function caps(state) {
  const u = state.upgrades || {};
  const lvl = state.player.level;
  const staff = state.staff || 0;
  const exp = expansionBonus(state);
  const emp = employeesByRole(state);
  const appraisers = emp.appraiser || 0;
  const technicians = emp.technician || 0;
  const salespeople = emp.salesperson || 0;
  const warehouseStaff = emp.warehouse_staff || 0;
  const accountants = emp.accountant || 0;
  const managers = emp.store_manager || 0;

  const baseSlots = 6 + (lvl >= 2 ? 6 : 0) + (u.warehouse ? 4 : 0) + (u.shop ? 3 : 0) + (u.website ? 4 : 0) + (u.secondStore ? 5 : 0) + (u.division ? 4 : 0) + (u.national ? 15 : 0) + staff * 2;
  const slots = baseSlots + exp.slots + warehouseStaff * 2;

  let offerMult = 1 + staff * 0.06 + (u.shop ? 0.2 : 0) + (u.website ? 0.15 : 0) + (u.secondStore ? 0.25 : 0) + (u.national ? 0.3 : 0)
    + exp.offerAdd + salespeople * 0.08 + managers * 0.1;
  let priceMult = 1 + (u.shop ? 0.02 : 0) + (u.secondStore ? 0.02 : 0) + (u.national ? 0.03 : 0)
    + exp.priceAdd + salespeople * 0.01 + managers * 0.025;

  const shippingMult = clamp(1 - (u.warehouse ? 0.2 : 0) - staff * 0.07 - exp.shippingDisc - warehouseStaff * 0.05, 0.35, 1);
  const platformFee = u.website ? 0.01 : 0.03;

  const employeeSalaries = sum((state.employees || []).map(e => Number(e.salary) || 0));
  let dailyFixed = (u.warehouse ? 120000 : 0) + (u.shop ? 300000 : 0) + (u.website ? 80000 : 0) + (u.appraisal ? 350000 : 0) + (u.secondStore ? 550000 : 0) + (u.division ? 900000 : 0) + (u.national ? 1500000 : 0) + staff * 180000 + exp.daily + employeeSalaries;
  if (accountants > 0) dailyFixed = Math.round(dailyFixed * Math.max(0.6, 1 - accountants * 0.06) / 1000) * 1000;

  const maxStaff = lvl >= 5 ? 5 : lvl >= 3 ? 3 : 0;
  const maxEmployees = Math.max(1, exp.staffSlots || 1);
  const totalEmployees = (state.employees || []).length;

  return {
    listingSlots: slots, offerMult, priceMult, shippingMult, platformFee, dailyFixed, maxStaff,
    maxEmployees, totalEmployees, capacity: exp.capacity, expansionsOwned: exp.owned,
    employeeCounts: emp,
    inspectionFeeMult: (u.appraisal ? 0 : 1) * Math.pow(0.9, appraisers),
    inspectionTimeMult: (u.appraisal ? 0.75 : 1) * Math.pow(0.92, appraisers),
    repairCostMult: Math.pow(0.9, technicians),
    repairTimeMult: Math.pow(0.92, technicians),
    loanLimit: LEVELS.find(l => l.level === lvl)?.loanLimit ?? 0,
    luxuryPriceMult: u.division ? 1.05 : 1,
  };
}

export function activeListings(state) { return state.listings.filter(l => l.status === 'active'); }
export function pendingOffers(state) {
  const out = [];
  for (const l of state.listings) {
    if (l.status !== 'active') continue;
    for (const o of (l.offers || [])) if (o.status === 'pending') out.push({ offer: o, listing: l });
  }
  return out;
}
export function findMarketListing(state, id) { return state.marketListings.find(l => l.id === id) || state.listings.find(l => l.id === id) || null; }
export function findAuction(state, id) { return state.auctions.find(a => a.id === id) || null; }
export function getItem(state, itemUid) { return state.inventory.find(i => i.uid === itemUid) || null; }

export function levelProgress(state) {
  const fs = financeSummary(state);
  const next = LEVELS.find(l => l.level === state.player.level + 1);
  if (!next) return { next: null, progress: 1, items: [] };
  const rep = state.player.rep.business;
  const checks = [
    { key: 'netWorth', label: 'Kekayaan bersih', now: fs.netWorth, target: next.requirements.netWorth },
    { key: 'completedSales', label: 'Transaksi selesai', now: state.stats.completedSales, target: next.requirements.completedSales },
    { key: 'revenue', label: 'Total omzet', now: fs.revenue, target: next.requirements.revenue || 0 },
    { key: 'reputation', label: 'Reputasi bisnis', now: rep, target: next.requirements.reputation },
  ];
  const ratios = checks.map(c => c.target > 0 ? clamp(c.now / c.target, 0, 1) : 1);
  return { next, checks, progress: Math.min(...ratios) };
}

export function computeLevel(state) {
  const fs = financeSummary(state);
  const stats = state.stats;
  const rep = state.player.rep.business;
  let lvl = 1;
  for (const l of LEVELS) {
    if (l.level === 1) continue;
    const r = l.requirements;
    if (fs.netWorth >= r.netWorth && stats.completedSales >= r.completedSales && fs.revenue >= (r.revenue || 0) && rep >= r.reputation) lvl = l.level;
  }
  return lvl;
}

export function checkLevelUp(state) {
  const computed = computeLevel(state);
  if (computed > state.player.level) {
    const from = state.player.level;
    state.player.level = computed;
    const info = levelInfo(computed);
    state.daily.levelUps.push({ from, to: computed, title: info.title });
    state.news.unshift({ id: uid('nws'), day: state.day, type: 'level', tone: 'good', title: `Naik level: ${info.title}`, text: `Bisnis Razz sekarang di Level ${computed}. ${info.unlocks.join(', ')}.` });
    return { leveled: true, from, to: computed, title: info.title };
  }
  return { leveled: false };
}

export function levelInfo(level) {
  return LEVELS.find(l => l.level === level) || LEVELS[0];
}

export function effectiveAsking(listing) {
  if (listing.negotiation && (listing.negotiation.status === 'accepted' || listing.negotiation.status === 'final') && listing.negotiation.finalPrice) return listing.negotiation.finalPrice;
  return listing.askingPrice;
}

export function addNews(state, item) {
  state.news.unshift({ id: uid('nws'), day: state.day, ...item });
  if (state.news.length > 80) state.news.length = 80;
}

export function addLedger(state, entry) {
  const row = { id: uid('led'), day: state.day, clock: state.clock, ...entry };
  state.ledger.unshift(row);
  if (state.ledger.length > 400) state.ledger.length = 400;
  return row;
}

// ---------------- PEMBAYARAN ----------------
export function payExact(state, amount, method) {
  if (amount <= 0) return { ok: true, cashDelta: 0, bankDelta: 0, method };
  if (method === 'bank') {
    if (state.finance.bank < amount) return { ok: false, error: 'Saldo bank tidak cukup.' };
    state.finance.bank -= amount;
    return { ok: true, cashDelta: 0, bankDelta: -amount, method: 'bank' };
  }
  if (state.finance.cash < amount) return { ok: false, error: 'Uang tunai tidak cukup.' };
  state.finance.cash -= amount;
  return { ok: true, cashDelta: -amount, bankDelta: 0, method: 'cash' };
}

// Bayar dari tunai dulu, lalu bank. Mengembalikan null jika dana kurang.
export function payFlexible(state, amount) {
  if (amount <= 0) return { cashDelta: 0, bankDelta: 0, method: 'cash' };
  const liquid = state.finance.cash + state.finance.bank;
  if (liquid < amount) return null;
  const fromCash = Math.min(state.finance.cash, amount);
  const fromBank = amount - fromCash;
  state.finance.cash -= fromCash;
  state.finance.bank -= fromBank;
  return { cashDelta: -fromCash, bankDelta: -fromBank, method: fromBank > 0 ? (fromCash > 0 ? 'mixed' : 'bank') : 'cash' };
}

function methodLabel(m) {
  return m === 'bank' ? 'Transfer bank' : m === 'mixed' ? 'Tunai + Bank' : 'Tunai';
}

export function addOpex(state, amount, label, note = '', meta = {}) {
  if (amount <= 0) return null;
  const pay = payFlexible(state, amount);
  state.finance.opex += amount;
  state.daily.opex += amount;
  return addLedger(state, {
    type: 'expense', label, amount: -amount, method: pay?.method || 'unpaid',
    cashDelta: pay?.cashDelta || 0, bankDelta: pay?.bankDelta || 0,
    note: note || 'Biaya operasional', meta,
  });
}

// ---------------- PERJALANAN ----------------
export function travelTo(state, hubId) {
  const dest = getHub(hubId);
  if (hubId === state.player.locationId) return { ok: false, error: `Kamu sudah berada di ${dest.short}.` };
  if (!['home', ...HUBS.map(h => h.id)].includes(hubId)) return { ok: false, error: 'Lokasi tidak dikenal.' };
  const q = travelEstimate(state.player.locationId, hubId);
  if (!canSpendTime(state, q.minutes)) return { ok: false, error: 'Waktu tidak cukup untuk bepergian ke sana hari ini.' };
  if (state.finance.cash + state.finance.bank < q.cost) return { ok: false, error: 'Uang tidak cukup untuk ongkos.' };
  const pay = payFlexible(state, q.cost);
  spendTime(state, q.minutes);
  state.player.locationId = hubId;
  state.finance.opex += q.cost;
  state.daily.opex += q.cost;
  addLedger(state, {
    type: 'expense', label: `Transport ke ${dest.short}`, amount: -q.cost, method: pay.method,
    cashDelta: pay.cashDelta, bankDelta: pay.bankDelta, note: `Perjalanan ±${q.minutes} menit`, meta: { hubId },
  });
  return { ok: true, minutes: q.minutes, cost: q.cost, hub: dest };
}

// ---------------- TANYA PENJUAL ----------------
const CLAIM_TOPICS = ['condition', 'complete', 'authentic', 'photos'];

export function askSeller(state, listingId, topic) {
  const listing = findMarketListing(state, listingId);
  if (!listing) return { ok: false, error: 'Listing tidak ditemukan.' };
  if (!CLAIM_TOPICS.includes(topic)) return { ok: false, error: 'Pertanyaan tidak dikenal.' };
  if (listing.claims && listing.claims[topic]) return { ok: true, claim: listing.claims[topic], cached: true };
  if (!canSpendTime(state, 10)) return { ok: false, error: 'Waktu tidak cukup. Sudah terlalu malam untuk menghubungi penjual.' };

  const s = listing.seller;
  const hasDefects = (listing.defects || []).some(d => !d.repaired);
  const knows = Math.random() < s.knowledge;
  const honest = Math.random() < s.honesty;
  const cosmetic = (listing.defects || []).find(d => d.cosmetic && !d.repaired);
  const t = TEMPLATE_BY_ID[listing.templateId];
  let text = '', expected = '', claimedAuthentic = null;

  if (topic === 'condition') {
    if (hasDefects && knows && honest) {
      const d = listing.defects.find(x => !x.repaired);
      text = `Jujur ya, ada minus: ${d.label}. Sisanya normal.`;
      expected = 'defect';
    } else if (hasDefects && !(knows && honest)) {
      text = knows ? 'Aman kok, pemakaian wajar, nggak ada minus berarti.' : 'Setahu saya aman dipakai, belum pernah saya bongkar detail.';
      expected = 'clean';
    } else {
      text = 'Kondisinya normal, aman dipakai, nggak ada minus berarti.';
      expected = 'clean';
    }
  } else if (topic === 'complete') {
    if (listing.completeness >= 0.82) { text = 'Lengkap semua, box dan aksesori masih ada.'; expected = 'complete'; }
    else if (listing.completeness >= 0.5) { text = 'Box sudah nggak ada, tapi unit dan aksesori utamanya lengkap.'; expected = 'partial'; }
    else if (listing.completeness >= 0.28) { text = 'Unitnya saja, aksesori tinggal sedikit.'; expected = 'minimal'; }
    else { text = 'Unit saja, aksesori sudah nggak lengkap lagi.'; expected = 'minimal'; }
  } else if (topic === 'authentic') {
    if (listing.authenticity === 'genuine') {
      text = 'Original, bisa dicek langsung barangnya.';
      expected = 'genuine'; claimedAuthentic = true;
    } else if (honest) {
      text = knows ? 'Saya kurang yakin keasliannya, sepertinya ini bukan original.' : 'Kurang paham saya, kata teman sepertinya original.';
      expected = 'suspect'; claimedAuthentic = false;
    } else {
      text = '100% original, aman. Kalau nggak original uang kembali.';
      expected = 'genuine'; claimedAuthentic = true;
    }
  } else {
    if (cosmetic) { text = `Barusan saya foto ulang: kelihatan ${cosmetic.label.toLowerCase()}.`; expected = 'cosmetic'; }
    else { text = 'Fotonya sudah sesuai deskripsi, mulus. Nanti saya kirim yang lebih jelas.'; expected = 'clean'; }
  }

  const claim = {
    topic, text, day: state.day, expected, claimedAuthentic,
    sellerName: s.name,
  };
  listing.claims[topic] = claim;
  spendTime(state, 10);
  return { ok: true, claim };
}

export function verifyClaim(listing, claim) {
  if (!claim || !listing.inspected) return null;
  const hasDefects = (listing.defects || []).some(d => !d.repaired);
  const cosmetic = (listing.defects || []).some(d => d.cosmetic && !d.repaired);
  if (claim.topic === 'condition') return (claim.expected === 'defect') === hasDefects;
  if (claim.topic === 'complete') {
    const c = listing.completeness;
    const actual = c >= 0.82 ? 'complete' : c >= 0.5 ? 'partial' : 'minimal';
    return claim.expected === actual;
  }
  if (claim.topic === 'authentic') return claim.expected === (listing.authenticity === 'counterfeit' ? 'suspect' : 'genuine');
  if (claim.topic === 'photos') return (claim.expected === 'cosmetic') === cosmetic;
  return null;
}

// ---------------- INSPEKSI ----------------
export function inspectionTier(tierKey) {
  return INSPECTION_TIERS[tierKey] || INSPECTION_TIERS.detailed;
}

export function inspectionReveals(target, field) {
  if (!target || !target.inspected) return false;
  const fields = target.inspected.revealedFields || INSPECTION_TIERS[target.inspected.tier || 'detailed']?.reveals || [];
  return fields.includes(field);
}

export function inspectionQuote(state, target, tierKey = 'detailed') {
  const t = TEMPLATE_BY_ID[target.templateId];
  const hub = getHub(target.hubId);
  const capsV = caps(state);
  const tier = inspectionTier(tierKey);
  const baseTime = { electronics: 25, fashion: 20, watches: 30, vehicles: 50, collectibles: 20, furniture: 30 }[t.category] || 25;
  const travel = travelEstimate(state.player.locationId, target.hubId);
  const rawFee = (hub.inspectBase || 30000) * tier.feeMult * capsV.inspectionFeeMult;
  const fee = rawFee <= 0 ? 0 : Math.max(tier.minFee, roundTo(rawFee, 1000));
  const minutes = travel.minutes + Math.max(10, Math.round((baseTime * tier.timeMult * capsV.inspectionTimeMult) / 5) * 5);
  const travelCost = travel.cost;
  return {
    tier: tier.key, tierLabel: tier.label,
    fee, travelCost, totalCost: fee + travelCost, minutes, travelMinutes: travel.minutes,
    baseMinutes: baseTime, destName: hub.short, sameHub: state.player.locationId === target.hubId,
    reveals: tier.reveals,
  };
}

export function inspectTarget(state, target, id, kind, tierKey = 'detailed') {
  if (target.inspected) return { ok: true, already: true, target };
  const tier = inspectionTier(tierKey);
  const q = inspectionQuote(state, target, tier.key);
  if (!canSpendTime(state, q.minutes)) return { ok: false, error: 'Waktu tidak cukup untuk inspeksi hari ini. Coba akhiri hari atau inspeksi barang yang lebih dekat.' };
  if (state.finance.cash + state.finance.bank < q.totalCost) return { ok: false, error: 'Dana tidak cukup untuk biaya inspeksi & transport.' };
  const pay = payFlexible(state, q.totalCost);
  spendTime(state, q.minutes);
  state.player.locationId = target.hubId;
  target.inspected = {
    day: state.day, clock: state.clock, fee: q.fee, travelCost: q.travelCost, totalCost: q.totalCost,
    tier: tier.key, revealedFields: [...tier.reveals],
  };
  state.finance.opex += q.totalCost;
  state.daily.opex += q.totalCost;
  state.stats.inspections++;
  const t = TEMPLATE_BY_ID[target.templateId];
  addLedger(state, {
    type: 'expense', label: `Inspeksi ${tier.short} ${t.brand} ${t.model}`, amount: -q.totalCost, method: pay.method,
    cashDelta: pay.cashDelta, bankDelta: pay.bankDelta,
    note: `${tier.label} di ${q.destName}${q.fee === 0 ? ' (gratis oleh tim appraisal)' : ''} · mengungkap: ${tier.reveals.join(', ')}`, meta: { [kind]: id, tier: tier.key },
  });
  return { ok: true, quote: q, target, already: false, tier };
}

export function inspectListing(state, listingId, tierKey = 'detailed') {
  const listing = findMarketListing(state, listingId);
  if (!listing) return { ok: false, error: 'Listing tidak ditemukan.' };
  return inspectTarget(state, listing, listingId, 'listingId', tierKey);
}

export function inspectAuction(state, auctionId, tierKey = 'detailed') {
  const a = findAuction(state, auctionId);
  if (!a) return { ok: false, error: 'Lot lelang tidak ditemukan.' };
  if (a.status !== 'open') return { ok: false, error: 'Lelang sudah ditutup.' };
  return inspectTarget(state, a, auctionId, 'auctionId', tierKey);
}

// ---------------- NEGOSIASI PENJUAL ----------------
function effectiveFloor(state, listing) {
  const s = listing.seller;
  const step = priceStep(s.minAccept);
  let floor = s.minAccept;
  if (state.player.level >= 2) floor = Math.min(floor, s.minAccept * 0.975);
  // Reputasi bisnis yang baik membuat penjual lebih percaya dan luwes
  const repDiscount = clamp((state.player.rep.business || 0) / 100 * 0.02, 0, 0.02);
  floor = Math.min(floor, s.minAccept * (1 - repDiscount));
  return Math.max(step, roundTo(floor, step) <= s.minAccept ? roundTo(floor, step) : Math.floor(floor / step) * step);
}

export function openNegotiation(state, listingId) {
  const listing = findMarketListing(state, listingId);
  if (!listing) return { ok: false, error: 'Listing tidak ditemukan.' };
  if (listing.negotiation) return { ok: true, negotiation: listing.negotiation };
  const st = SELLER_TYPES[listing.seller.type] || SELLER_TYPES.market_aware;
  listing.negotiation = {
    status: 'open', round: 0, currentAsk: listing.askingPrice, initialAsk: listing.askingPrice,
    patienceLeft: st.patience, patienceMax: st.patience, lastOffer: null, agreedPrice: null, finalPrice: null,
    history: [{
      from: 'seller', amount: listing.askingPrice, day: state.day, clock: state.clock,
      text: `Halo, ini ${listing.seller.name}. Barangnya masih ada, harga ${formatShortIDR(listing.askingPrice)}. ${pick(st.lines)}`,
    }],
  };
  return { ok: true, negotiation: listing.negotiation };
}

export function formatShortIDR(n) {
  return 'Rp' + Math.round(n).toLocaleString('id-ID');
}

export function makeSellerOffer(state, listingId, rawAmount) {
  const listing = findMarketListing(state, listingId);
  if (!listing) return { ok: false, error: 'Listing tidak ditemukan.' };
  if (!listing.negotiation) openNegotiation(state, listingId);
  const neg = listing.negotiation;
  if (neg.status === 'accepted') return { ok: false, error: 'Kamu sudah deal dengan penjual. Lanjutkan ke pembelian.' };
  if (neg.status === 'final') return { ok: false, error: 'Penjual sudah memberi harga final. Tinggal putuskan beli atau tidak.' };
  const step = 1000;
  let amount = roundTo(Number(rawAmount) || 0, step);
  if (amount < 10000) return { ok: false, error: 'Penawaran terlalu rendah.' };
  if (!canSpendTime(state, 10)) return { ok: false, error: 'Waktu tidak cukup untuk negosiasi lagi hari ini.' };
  spendTime(state, 10);

  const st = SELLER_TYPES[listing.seller.type] || SELLER_TYPES.market_aware;
  const floor = effectiveFloor(state, listing);
  const clock = state.clock;
  if (amount >= neg.currentAsk) {
    // Tidak perlu membayar lebih dari permintaan penjual saat ini
    const deal = neg.currentAsk;
    neg.history.push({ from: 'buyer', amount, day: state.day, clock, text: `Saya ambil di ${formatShortIDR(deal)}.` });
    neg.history.push({ from: 'seller', amount: deal, day: state.day, clock, text: `Siap, deal di ${formatShortIDR(deal)}. Barang saya kunci untuk Anda.` });
    neg.status = 'accepted'; neg.agreedPrice = deal; neg.finalPrice = deal; neg.currentAsk = deal; neg.lastOffer = amount;
    neg.round += 1;
    return { ok: true, result: 'accepted', negotiation: neg, message: `Penjual setuju di ${formatShortIDR(deal)}.`, finalPrice: deal };
  }

  neg.round += 1;
  neg.lastOffer = amount;
  neg.history.push({ from: 'buyer', amount, day: state.day, clock, text: `Saya tawar ${formatShortIDR(amount)}.` });

  if (amount >= floor) {
    neg.status = 'accepted'; neg.agreedPrice = amount; neg.finalPrice = amount; neg.currentAsk = amount;
    const msg = pick([
      `Wah, pas di batas saya. Oke, deal ${formatShortIDR(amount)}.`,
      `Boleh, ${formatShortIDR(amount)} saya lepas. Cepat diambil ya.`,
      `Sepakat di ${formatShortIDR(amount)}. Jangan disesali nanti, barangnya bagus.`,
    ]);
    neg.history.push({ from: 'seller', amount, day: state.day, clock, text: msg });
    return { ok: true, result: 'accepted', negotiation: neg, message: msg, finalPrice: amount };
  }

  // Di bawah harga minimum penjual
  const insult = amount < floor * st.lowball;
  neg.patienceLeft -= insult ? 2 : 1;
  const cStep = priceStep(Math.max(neg.currentAsk, 10000));
  let counter = neg.currentAsk - (neg.currentAsk - floor) * st.counterStep;
  counter = roundTo(counter, cStep);
  if (counter >= neg.currentAsk) counter = Math.max(floor, neg.currentAsk - cStep);
  if (counter < floor) counter = floor;

  if (neg.patienceLeft <= 0) {
    const finalPrice = Math.min(neg.currentAsk, Math.max(floor, counter <= floor ? floor : counter));
    neg.status = 'final'; neg.finalPrice = finalPrice; neg.currentAsk = finalPrice; neg.patienceLeft = 0;
    const msg = insult
      ? `Nawaran segitu keterlaluan. Harga final saya ${formatShortIDR(finalPrice)}, ambil atau tinggalkan.`
      : `Sudah nggak bisa turun lagi. Harga final ${formatShortIDR(finalPrice)}, mau ambil atau tidak?`;
    neg.history.push({ from: 'seller', amount: finalPrice, day: state.day, clock, text: msg });
    return { ok: true, result: 'final', negotiation: neg, message: msg, finalPrice };
  }

  neg.currentAsk = counter;
  let msg;
  if (insult) msg = `Waduh, ${formatShortIDR(amount)} jauh banget. ${pick(st.lines)}`;
  else if (amount > floor * 1.2) msg = `Belum bisa di ${formatShortIDR(amount)}. ${pick(st.lines)}`;
  else msg = `Nambah dikit ya. Saya bisa di ${formatShortIDR(counter)}.`;
  neg.history.push({ from: 'seller', amount: counter, day: state.day, clock, text: msg });
  return { ok: true, result: 'counter', negotiation: neg, message: msg, counter };
}

// ---------------- PEMBELIAN ----------------
export function buyQuote(state, listing, { delivery = 'courier' } = {}) {
  const price = effectiveAsking(listing);
  const fee = listing.online ? Math.max(2500, roundTo(price * 0.005, 500)) : 0;
  const travel = travelEstimate(state.player.locationId, listing.hubId);
  const shipping = delivery === 'pickup' ? travel.cost : shippingForTemplate(listing.templateId, listing.hubId);
  const minutes = delivery === 'pickup' ? travel.minutes + 20 : 10;
  const total = price + fee + shipping;
  return {
    price, fee, shipping, total, minutes, delivery, platformFeeRate: listing.online ? 0.005 : 0,
    canCash: state.finance.cash >= total, canBank: state.finance.bank >= total,
    enoughTime: state.clock + minutes <= DAY_END,
    arriveText: delivery === 'courier' ? 'Dikirim kurir — tiba besok pagi' : `Diambil sendiri di ${getHub(listing.hubId).short}`,
  };
}

export function makeItemFromHidden(state, templateId, hidden, costBasis, extra = {}) {
  const t = TEMPLATE_BY_ID[templateId];
  return {
    uid: extra.uid || uid('itm'), templateId, name: `${t.brand} ${t.model}`, brand: t.brand, model: t.model,
    category: t.category, subcat: t.subcat,
    condition: hidden.condition, completeness: hidden.completeness,
    defects: clone(hidden.defects || []), authenticity: hidden.authenticity, authenticityNote: hidden.authenticityNote || '',
    legal: hidden.legal ? clone(hidden.legal) : { ok: true, note: 'Dokumen aman' },
    costBasis: Math.round(costBasis), acquiredDay: state.day, hubId: extra.hubId || null,
    source: extra.source || '', sellerName: extra.sellerName || '',
    revealed: !!extra.revealed, origin: extra.origin || 'market',
  };
}

export function buyListing(state, listingId, { method = 'cash', delivery = 'courier' } = {}) {
  const idx = state.marketListings.findIndex(l => l.id === listingId);
  const listing = idx >= 0 ? state.marketListings[idx] : null;
  if (!listing) return { ok: false, error: 'Listing sudah tidak tersedia.' };
  if (listing.negotiation && listing.negotiation.status === 'open') {
    // Boleh beli di harga asking kapan pun; negosiasi terbuka tidak menghalangi.
  }
  const q = buyQuote(state, listing, { delivery });
  if (!q.enoughTime) return { ok: false, error: 'Waktu tidak cukup untuk menyelesaikan transaksi hari ini. Pilih kirim kurir (10 mnt) atau akhiri hari.' };
  if (method === 'bank' && state.finance.bank < q.total) return { ok: false, error: 'Saldo bank tidak cukup.' };
  if (method !== 'bank' && state.finance.cash < q.total) return { ok: false, error: 'Uang tunai tidak cukup. Coba bayar via bank atau nego harga.' };
  const pay = payExact(state, q.total, method);
  if (!pay.ok) return { ok: false, error: pay.error };
  const t = TEMPLATE_BY_ID[listing.templateId];
  const costBasis = q.total; // harga + fee platform + ongkir/ongkos ambil = modal awal
  const inspected = !!listing.inspected;
  const item = makeItemFromHidden(state, listing.templateId, {
    condition: listing.condition, completeness: listing.completeness, defects: listing.defects,
    authenticity: listing.authenticity, authenticityNote: listing.authenticityNote, legal: listing.legal,
  }, costBasis, {
    hubId: listing.hubId, source: listing.source, sellerName: listing.seller.name, revealed: inspected, origin: 'market',
  });
  state.marketListings.splice(idx, 1);
  state.stats.purchases++;
  spendTime(state, q.minutes);
  let inTransit = false;
  if (delivery === 'pickup') {
    state.inventory.push(item);
    state.player.locationId = listing.hubId;
  } else {
    state.transit.push({ id: uid('trn'), item, arriveDay: state.day + 1, fromHubId: listing.hubId, sellerName: listing.seller.name });
    inTransit = true;
  }
  addLedger(state, {
    type: 'purchase', label: `Beli ${t.brand} ${t.model}`, amount: -q.total, method,
    cashDelta: pay.cashDelta, bankDelta: pay.bankDelta,
    note: `${delivery === 'pickup' ? 'Diambil sendiri' : 'Dikirim kurir, tiba besok'} · harga ${formatShortIDR(q.price)}${q.fee ? ` + fee ${formatShortIDR(q.fee)}` : ''} + ${delivery === 'pickup' ? 'transport' : 'ongkir'} ${formatShortIDR(q.shipping)} · masuk inventaris`,
    meta: { listingId, price: q.price, fee: q.fee, shipping: q.shipping, costBasis, delivery, hubId: listing.hubId },
  });
  state.daily.purchases.push({ label: `${t.brand} ${t.model}`, total: q.total, day: state.day, delivery });
  pushNotification(state, {
    type: 'shipment', title: `Pembelian: ${t.brand} ${t.model}`,
    text: inTransit ? `Dibayar ${formatShortIDR(q.total)}. Barang dikirim dan tiba Hari ${state.day + 1} pagi.` : `Dibayar ${formatShortIDR(q.total)}. Barang masuk inventaris di ${getHub(listing.hubId).short}.`,
    related: { kind: 'item', id: item.uid },
  });
  const lvl = checkLevelUp(state);
  return { ok: true, item, inTransit, quote: q, pay, levelUp: lvl.leveled ? lvl : null };
}

// ---------------- AKSI INVENTARIS ----------------
function activeListingForItem(state, itemUid) {
  return state.listings.find(l => l.itemUid === itemUid && l.status === 'active') || null;
}

export function revealItem(state, itemUid) {
  const item = getItem(state, itemUid);
  if (!item) return { ok: false, error: 'Barang tidak ditemukan di inventaris.' };
  if (item.revealed) return { ok: true, already: true, item };
  if (!canSpendTime(state, 30)) return { ok: false, error: 'Waktu tidak cukup untuk memeriksa barang hari ini.' };
  spendTime(state, 30);
  item.revealed = true;
  return { ok: true, item, sellable: isSellableItem(item) };
}

export function repairQuote(state, defect) {
  const capsV = caps(state);
  const cost = Math.max(1000, roundTo((defect.repairCost || 0) * capsV.repairCostMult, 1000));
  const minutes = Math.max(5, Math.round(((defect.timeMin || 0) * capsV.repairTimeMult) / 5) * 5);
  return { cost, minutes };
}

export function repairDefect(state, itemUid, defectId) {
  const item = getItem(state, itemUid);
  if (!item) return { ok: false, error: 'Barang tidak ditemukan di inventaris.' };
  if (activeListingForItem(state, itemUid)) return { ok: false, error: 'Barang sedang tayang di listing. Tarik listing terlebih dahulu sebelum memperbaiki.' };
  const defect = (item.defects || []).find(d => d.id === defectId);
  if (!defect) return { ok: false, error: 'Temuan tidak ditemukan.' };
  if (defect.repaired) return { ok: false, error: 'Temuan ini sudah diperbaiki.' };
  if (!defect.repairable || !defect.repairCost) return { ok: false, error: 'Temuan ini tidak bisa diperbaiki (hanya bisa dijual apa adanya).' };
  const rq = repairQuote(state, defect);
  if (!canSpendTime(state, rq.minutes)) return { ok: false, error: `Waktu tidak cukup. Perbaikan butuh ±${formatMinutes(rq.minutes)}.` };
  if (state.finance.cash + state.finance.bank < rq.cost) return { ok: false, error: 'Dana tidak cukup untuk biaya perbaikan.' };
  const pay = payFlexible(state, rq.cost);
  spendTime(state, rq.minutes);
  item.costBasis += rq.cost;
  defect.repaired = true;
  item.revealed = true;
  if (defect.conditionUp > 0) {
    const idx = CONDITION_ORDER.indexOf(item.condition);
    if (idx > 0) item.condition = CONDITION_ORDER[Math.max(0, idx - defect.conditionUp)];
  }
  state.stats.totalRepairCapital += rq.cost;
  state.daily.repairCapital += rq.cost;
  addLedger(state, {
    type: 'repair', label: `Perbaikan ${item.name}: ${defect.short}`, amount: -rq.cost, method: pay.method,
    cashDelta: pay.cashDelta, bankDelta: pay.bankDelta,
    note: 'Ditambahkan ke modal barang (bukan beban operasional)', meta: { itemUid, defectId },
  });
  pushNotification(state, { type: 'repair', title: 'Perbaikan selesai', text: `${item.name}: ${defect.label} telah diperbaiki (${formatShortIDR(rq.cost)}).`, related: { kind: 'item', id: itemUid } });
  return { ok: true, item, defect, cost: rq.cost, minutes: rq.minutes, valueAfter: computeItemValue(state, item) };
}

export function formatMinutes(minutes) {
  const m = Math.max(0, Math.round(minutes));
  if (m < 60) return `${m} mnt`;
  const h = Math.floor(m / 60), r = m % 60;
  return r ? `${h} jam ${r} mnt` : `${h} jam`;
}

export function discardItem(state, itemUid) {
  const item = getItem(state, itemUid);
  if (!item) return { ok: false, error: 'Barang tidak ditemukan.' };
  if (activeListingForItem(state, itemUid)) return { ok: false, error: 'Tarik listing terlebih dahulu.' };
  if (isSellableItem(item) && item.revealed) return { ok: false, error: 'Barang ini masih layak jual. Hanya barang tidak autentik / bermasalah yang bisa dimusnahkan.' };
  const idx = state.inventory.findIndex(i => i.uid === itemUid);
  state.inventory.splice(idx, 1);
  const loss = item.costBasis;
  state.finance.opex += loss;
  state.daily.opex += loss;
  item.revealed = true;
  addLedger(state, {
    type: 'writeoff', label: `Musnahkan ${item.name}`, amount: 0, method: 'non-cash', cashDelta: 0, bankDelta: 0,
    note: `Barang tidak layak jual. Modal Rp${formatShortIDR(loss).slice(2)} dihapusbukukan sebagai kerugian.`, meta: { itemUid, loss },
  });
  return { ok: true, item, loss };
}

// ---------------- LISTING PENJUALAN ----------------
export function platformAvailable(state, platformKey) {
  const p = PLATFORMS[platformKey];
  if (!p) return false;
  if (!p.requires) return true;
  if (p.requires === 'online_store') return !!(state.expansions?.online_store || state.upgrades?.website);
  return !!state.expansions?.[p.requires];
}

export function createPlayerListing(state, itemUid, { price, promo = false, platform = 'online_marketplace', disclosure = 'honest' } = {}) {
  const item = getItem(state, itemUid);
  if (!item) return { ok: false, error: 'Barang tidak ditemukan di inventaris.' };
  if (activeListingForItem(state, itemUid)) return { ok: false, error: 'Barang ini sudah punya listing aktif.' };
  const capsV = caps(state);
  if (activeListings(state).length >= capsV.listingSlots) return { ok: false, error: `Slot listing penuh (${capsV.listingSlots}). Tarik listing lain atau naikkan kapasitas bisnis.` };
  if (!PLATFORMS[platform] || !platformAvailable(state, platform)) return { ok: false, error: 'Platform jual tidak tersedia. Buka ekspansi Online Store terlebih dahulu.' };
  if (!LISTING_DISCLOSURES.some(d => d.value === disclosure)) disclosure = 'honest';
  const p = Math.round(Number(price) || 0);
  if (p < 10000) return { ok: false, error: 'Harga listing minimal Rp10.000.' };
  if (p > 5000000000) return { ok: false, error: 'Harga terlalu tinggi.' };
  const needTime = promo ? 20 : 15;
  if (!canSpendTime(state, needTime)) return { ok: false, error: 'Waktu tidak cukup untuk memasang listing hari ini.' };
  if (promo && state.finance.cash + state.finance.bank < 50000) return { ok: false, error: 'Dana tidak cukup untuk promosi Rp50.000.' };

  let newlyRevealed = false;
  if (!item.revealed) { item.revealed = true; newlyRevealed = true; }
  if (!isSellableItem(item)) {
    const reason = item.authenticity === 'counterfeit'
      ? 'Barang terindikasi tidak autentik / replika dan tidak boleh diperjualbelikan.'
      : (item.legal?.note || 'Dokumen barang bermasalah.');
    return {
      ok: false, blocked: true, item, reason,
      error: `Listing ditolak: ${reason} Barang sudah diperiksa dan tidak bisa dijual.`,
    };
  }

  spendTime(state, needTime);
  const id = uid('lst');
  const listing = {
    id, itemUid, itemName: item.name, templateId: item.templateId, category: item.category,
    price: p, status: 'active', createdDay: state.day, createdClock: state.clock,
    platform, disclosure,
    expiresDay: state.day + 14, views: randInt(8, 22), offers: [], lastPriceChangeDay: -1,
    promo: !!promo, promoUntilDay: promo ? state.day + 2 : 0,
    pressure: 0, pressureUntilDay: 0,
    priceHistory: [{ day: state.day, price: p }],
    boostViews: 0, soldDay: null, soldPrice: null, soldProfit: null, soldOfferId: null,
  };
  state.listings.unshift(listing);
  if (promo) {
    // biaya promosi dicatat sebagai beban operasional
    const before = listing.id;
    addOpex(state, 50000, `Promosi listing ${item.name}`, 'Boost jangkauan pembeli selama 2 hari', { listingId: before });
  }
  return { ok: true, listing, newlyRevealed, item, timeSpent: needTime };
}

export function updateListingPrice(state, listingId, rawPrice) {
  const listing = state.listings.find(l => l.id === listingId);
  if (!listing || listing.status !== 'active') return { ok: false, error: 'Listing aktif tidak ditemukan.' };
  if (listing.lastPriceChangeDay === state.day) return { ok: false, error: 'Harga listing hanya bisa diubah sekali per hari.' };
  const p = Math.round(Number(rawPrice) || 0);
  if (p < 10000) return { ok: false, error: 'Harga listing minimal Rp10.000.' };
  if (!canSpendTime(state, 5)) return { ok: false, error: 'Waktu tidak cukup.' };
  spendTime(state, 5);
  listing.price = p;
  listing.lastPriceChangeDay = state.day;
  listing.priceHistory.push({ day: state.day, price: p });
  return { ok: true, listing };
}

export function promoteListing(state, listingId) {
  const listing = state.listings.find(l => l.id === listingId);
  if (!listing || listing.status !== 'active') return { ok: false, error: 'Listing aktif tidak ditemukan.' };
  if (listing.promo) return { ok: false, error: 'Listing ini sudah dipromosikan.' };
  if (!canSpendTime(state, 5)) return { ok: false, error: 'Waktu tidak cukup.' };
  if (state.finance.cash + state.finance.bank < 50000) return { ok: false, error: 'Dana tidak cukup untuk promosi Rp50.000.' };
  spendTime(state, 5);
  listing.promo = true; listing.promoUntilDay = state.day + 2;
  addOpex(state, 50000, `Promosi listing ${listing.itemName}`, 'Boost jangkauan pembeli selama 2 hari', { listingId });
  return { ok: true, listing };
}

export function delistListing(state, listingId) {
  const listing = state.listings.find(l => l.id === listingId);
  if (!listing || listing.status !== 'active') return { ok: false, error: 'Listing aktif tidak ditemukan.' };
  listing.status = 'delisted'; listing.closedDay = state.day;
  for (const o of listing.offers) if (o.status === 'pending') o.status = 'lost';
  return { ok: true, listing };
}

// ---------------- PEMBELI & PENAWARAN ----------------
function pickBuyerType(state, item, listing) {
  const t = TEMPLATE_BY_ID[item.templateId];
  const value = computeItemValue(state, item);
  const weights = {};
  for (const [key, def] of Object.entries(BUYER_TYPES)) {
    if (key === 'vip') continue;
    if (def.categories && !def.categories.includes(item.category)) continue;
    let w = 1;
    if (key === 'luxury') { if (!(t.luxury || value >= 8000000) || !['watches', 'fashion', 'vehicles'].includes(item.category)) w = 0; else w = 2.6; }
    if (key === 'collector') w = t.rarity >= 4 ? 2.8 : (['collectibles', 'watches', 'fashion'].includes(item.category) ? 1.5 : 0.35);
    if (key === 'enthusiast') w = ['electronics', 'vehicles', 'collectibles', 'watches'].includes(item.category) ? 1.7 : 0.5;
    if (key === 'retail') w = ['electronics', 'furniture', 'fashion'].includes(item.category) ? 1.8 : 1.2;
    if (key === 'bargain') w = 1.4;
    if (key === 'budget') w = value > 4000000 ? 0.45 : 1.5;
    if (key === 'reseller') w = value > 25000000 ? 0.3 : (t.difficulty >= 4 ? 0.4 : 1.0);
    weights[key] = Math.max(0, w);
  }
  const keys = Object.keys(weights).filter(k => weights[k] > 0);
  return weightedPick(keys, k => weights[k]);
}

export function buyerOfferForListing(state, listing, opts = {}) {
  const item = getItem(state, listing.itemUid);
  if (!item) return null;
  const t = TEMPLATE_BY_ID[item.templateId];
  const value = Math.max(1000, computeItemValue(state, item));
  const typeKey = opts.type || pickBuyerType(state, item, listing);
  const def = BUYER_TYPES[typeKey];
  const capsV = caps(state);
  let willingness = opts.willingness ?? rand(def.willingness[0], def.willingness[1]);
  const pressure = (listing.pressureUntilDay || 0) >= state.day ? (listing.pressure || 0) : 0;
  let maxPay = value * willingness * capsV.priceMult * (value >= 20000000 ? capsV.luxuryPriceMult : 1);
  if (pressure > 0) maxPay *= (1 - clamp(pressure * 0.5, 0, 0.06));
  if (opts.maxPay) maxPay = opts.maxPay;
  maxPay = Math.ceil(maxPay / 1000) * 1000;

  let amount;
  if (opts.forcedAmount) amount = opts.forcedAmount;
  else if (Math.random() < (opts.directChance ?? def.directChance) && listing.price <= maxPay) amount = listing.price;
  else {
    const disc = rand(def.discount[0], def.discount[1]);
    amount = Math.min(maxPay, listing.price * (1 - disc));
  }
  amount = Math.max(5000, roundTo(Math.min(amount, listing.price), 1000));
  if (amount > maxPay) { maxPay = Math.ceil(amount / 1000) * 1000; }
  if (amount < Math.round(value * 0.35)) amount = Math.max(5000, roundTo(Math.min(maxPay, value * 0.35), 1000));
  if (listing.price <= maxPay && amount >= listing.price) amount = listing.price;

  const fulfillment = opts.fulfillment || (Math.random() < 0.22 ? 'pickup' : 'courier');
  const messages = {
    retail: ['Saya mau pakai sendiri, kalau harganya cocok saya ambil.', 'Barangnya masih ada? Saya butuh untuk dipakai harian.', 'Bisa kirim? Saya sudah bandingkan dengan beberapa listing lain.'],
    enthusiast: ['Kondisinya oke, saya paham barang ini. Bisa di harga segitu?', 'Saya sudah lama cari model ini, asal kondisinya sesuai saya ambil.', 'Minusnya sudah sesuai deskripsi kan? Saya tawar dikit ya.'],
    collector: ['Saya koleksi model ini. Kelengkapannya sesuai foto?', 'Barang langka, tapi harga saya tawar wajar ya.', 'Kalau masih original dan lengkap, saya serius ambil.'],
    luxury: ['Saya hanya mau barang original dan mulus. Bisa dipastikan?', 'Untuk barang premium, saya butuh kepastian keaslian.', 'Harga boleh nego, asal dokumen dan kelengkapannya jelas.'],
    bargain: ['Bisa turun lagi? Saya dapat harga lebih murah di tempat lain.', 'Nego dikit ya, saya bayar cash hari ini.', 'Harga terbaiknya berapa? Saya siap ambil kalau pas.'],
    budget: ['Bajet saya mepet, bisa kurang dikit?', 'Saya suka barangnya, tapi dananya terbatas.', 'Bisa di bawah harga saya? Nanti saya ambil sendiri.'],
    reseller: ['Saya ambil untuk dijual lagi, butuh margin. Harga segini belum masuk.', 'Saya reseller, bisa kasih harga grosir?', 'Kalau harganya bisa lebih rendah, saya ambil sekarang.'],
    vip: ['Saya sudah lama mencari barang ini. Kalau kondisinya sesuai, saya ambil.', 'Saya kolektor serius. Harga bisa dibicarakan, yang penting barangnya benar.', 'Tolong kunci untuk saya, saya bayar cepat.'],
  };
  const nm = opts.buyerName || pick(BUYER_NAMES);
  const offer = {
    id: uid('ofr'), type: typeKey, buyer: { name: nm, type: typeKey, label: def.label, desc: def.desc },
    amount, maxPay, listingPrice: listing.price,
    message: opts.message || pick(messages[typeKey]),
    day: opts.day ?? state.day, expiresDay: opts.expiresDay ?? (opts.day ?? state.day) + 1,
    round: 1, maxRounds: 3, status: 'pending', fulfillment,
    createdAt: Date.now(),
    history: [{ from: 'buyer', amount, text: opts.message || pick(messages[typeKey]), day: opts.day ?? state.day }],
    vip: typeKey === 'vip',
  };
  return offer;
}

function bumpRep(state, seller, trust, business) {
  const r = state.player.rep;
  r.seller = clamp(Number((r.seller + seller).toFixed(2)), 0, 100);
  r.buyerTrust = clamp(Number((r.buyerTrust + trust).toFixed(2)), 0, 100);
  r.business = clamp(Number((r.business + business).toFixed(2)), 0, 100);
}

function settleSale(state, listing, offer, price) {
  const itemIdx = state.inventory.findIndex(i => i.uid === listing.itemUid);
  const item = itemIdx >= 0 ? state.inventory[itemIdx] : null;
  if (!item) return { ok: false, error: 'Barang sudah tidak ada di inventaris.' };
  const capsV = caps(state);
  const platformDef = listing.platform && PLATFORMS[listing.platform] ? PLATFORMS[listing.platform] : null;
  const feeRate = platformDef ? platformDef.fee : capsV.platformFee;
  const fee = Math.max(feeRate < 0.02 ? 5000 : 10000, roundTo(price * feeRate, 500));
  const packing = offer.fulfillment === 'pickup' ? 0 : roundTo(shippingForTemplate(item.templateId, 'cakung') * capsV.shippingMult, 1000);
  const net = price - fee - packing;
  const cogs = item.costBasis;
  const profit = price - fee - packing - cogs;

  state.finance.bank += net;
  state.finance.revenue += price;
  state.finance.cogs += cogs;
  state.finance.opex += fee + packing;
  state.daily.revenue += price;
  state.daily.cogs += cogs;
  state.daily.opex += fee + packing;
  state.daily.offersAccepted++;
  state.stats.offersAccepted++;
  state.stats.completedSales++;

  state.inventory.splice(itemIdx, 1);
  listing.status = 'sold'; listing.soldDay = state.day; listing.soldPrice = price; listing.soldProfit = profit;
  listing.soldOfferId = offer.id; listing.closedDay = state.day;
  offer.status = 'accepted'; offer.amount = price;
  offer.history.push({ from: 'seller', amount: price, text: 'Deal, saya proses ya. Terima kasih!', day: state.day });
  for (const o of listing.offers) if (o.id !== offer.id && o.status === 'pending') { o.status = 'lost'; o.history.push({ from: 'system', text: 'Barang sudah terjual ke pembeli lain.', day: state.day }); }

  addLedger(state, {
    type: 'sale', label: `Penjualan ${item.name}`, amount: net, method: 'bank', cashDelta: 0, bankDelta: net,
    note: `Bruto ${formatShortIDR(price)} − fee ${formatShortIDR(fee)} − packing ${formatShortIDR(packing)} − modal ${formatShortIDR(cogs)} = laba ${formatShortIDR(profit)}`,
    meta: { listingId: listing.id, offerId: offer.id, itemUid: item.uid, price, fee, packing, cogs, profit, buyer: offer.buyer.name, buyerType: offer.type },
  });
  state.daily.sales.push({
    itemName: item.name, price, fee, packing, cogs, profit, buyerName: offer.buyer.name,
    buyerType: offer.type, listingId: listing.id, offerId: offer.id, time: clockParts(state).label,
  });
  state.sales.unshift({
    id: uid('sal'), day: state.day, itemName: item.name, templateId: item.templateId, category: item.category,
    price, fee, packing, cogs, profit, buyerName: offer.buyer.name, buyerType: offer.type,
    daysToSell: Math.max(0, state.day - listing.createdDay), listingId: listing.id,
    costBasis: cogs, icon: TEMPLATE_BY_ID[item.templateId].icon,
  });
  if (state.sales.length > 200) state.sales.length = 200;
  bumpRep(state, 3, 2, 2.5);
  pushNotification(state, {
    type: 'sold', title: `Terjual: ${item.name}`,
    text: `${offer.buyer?.name || 'Pembeli'} membeli di ${formatShortIDR(price)}. Laba bersih ${formatShortIDR(profit)}.`,
    related: { kind: 'listing', id: listing.id },
  });
  const lvl = checkLevelUp(state);
  return { ok: true, listing, offer, item, price, fee, packing, net, cogs, profit, levelUp: lvl.leveled ? lvl : null };
}

export function acceptOffer(state, listingId, offerId) {
  const listing = state.listings.find(l => l.id === listingId);
  if (!listing || listing.status !== 'active') return { ok: false, error: 'Listing aktif tidak ditemukan.' };
  const offer = listing.offers.find(o => o.id === offerId);
  if (!offer || offer.status !== 'pending') return { ok: false, error: 'Penawaran ini sudah tidak berlaku.' };
  if (offer.expiresDay < state.day || (offer.expiresDay === state.day && state.clock >= DAY_END)) {
    offer.status = 'expired'; return { ok: false, error: 'Penawaran pembeli sudah kedaluwarsa.' };
  }
  return settleSale(state, listing, offer, offer.amount);
}

export function counterOffer(state, listingId, offerId, rawAmount) {
  const listing = state.listings.find(l => l.id === listingId);
  if (!listing || listing.status !== 'active') return { ok: false, error: 'Listing aktif tidak ditemukan.' };
  const offer = listing.offers.find(o => o.id === offerId);
  if (!offer || offer.status !== 'pending') return { ok: false, error: 'Penawaran ini sudah tidak berlaku.' };
  if (offer.expiresDay < state.day || (offer.expiresDay === state.day && state.clock >= DAY_END)) { offer.status = 'expired'; return { ok: false, error: 'Penawaran pembeli sudah kedaluwarsa.' }; }
  const counter = Math.min(listing.price, roundTo(Number(rawAmount) || 0, 1000));
  if (counter <= offer.amount) return { ok: false, error: `Counter harus di atas penawaran pembeli (${formatShortIDR(offer.amount)}).` };
  if (!canSpendTime(state, 5)) return { ok: false, error: 'Waktu tidak cukup untuk membalas pembeli.' };
  spendTime(state, 5);
  offer.history.push({ from: 'seller', amount: counter, text: `Saya bisa di ${formatShortIDR(counter)}. Bagaimana?`, day: state.day });

  if (counter <= offer.maxPay) {
    return settleSale(state, listing, offer, counter);
  }
  if (offer.round < offer.maxRounds && counter <= offer.maxPay * 1.15) {
    offer.round++;
    const raised = Math.min(listing.price, Math.max(offer.maxPay, offer.amount + 1000));
    offer.amount = roundTo(raised, 1000);
    if (offer.amount > offer.maxPay) offer.maxPay = Math.ceil(offer.amount / 1000) * 1000;
    offer.history.push({ from: 'buyer', amount: offer.amount, text: `Naik dikit ya, budget saya mentok di ${formatShortIDR(offer.maxPay)}. Segitu sudah harga terbaik saya.`, day: state.day });
    return { ok: true, result: 'countered', offer, listing, message: `Pembeli menaikkan tawaran ke ${formatShortIDR(offer.amount)} (budget maksimal ${formatShortIDR(offer.maxPay)}).` };
  }
  offer.status = 'rejected'; offer.closedDay = state.day;
  offer.history.push({ from: 'buyer', amount: 0, text: `Maaf, budget saya tidak sampai ${formatShortIDR(counter)}. Saya cari yang lain dulu ya.`, day: state.day });
  state.stats.offersRejected++; state.daily.offersRejected = (state.daily.offersRejected || 0) + 1;
  return { ok: true, result: 'rejected', offer, listing, message: `Pembeli mundur. Harga counter ${formatShortIDR(counter)} di atas budget maksimalnya (${formatShortIDR(offer.maxPay)}).` };
}

export function rejectOffer(state, listingId, offerId) {
  const listing = state.listings.find(l => l.id === listingId);
  if (!listing) return { ok: false, error: 'Listing tidak ditemukan.' };
  const offer = listing.offers.find(o => o.id === offerId);
  if (!offer || offer.status !== 'pending') return { ok: false, error: 'Penawaran sudah tidak berlaku.' };
  offer.status = 'rejected'; offer.closedDay = state.day;
  offer.history.push({ from: 'seller', text: 'Maaf, harga belum bisa turun ke sana.', day: state.day });
  state.stats.offersRejected++; state.daily.offersRejected = (state.daily.offersRejected || 0) + 1;
  return { ok: true, offer };
}

// ---------------- KEUANGAN ----------------
export function transferFunds(state, direction, rawAmount) {
  const amount = Math.round(Number(rawAmount) || 0);
  if (amount <= 0) return { ok: false, error: 'Nominal tidak valid.' };
  if (direction === 'toBank') {
    if (state.finance.cash < amount) return { ok: false, error: 'Uang tunai tidak cukup.' };
    state.finance.cash -= amount; state.finance.bank += amount;
    addLedger(state, { type: 'transfer', label: 'Pindah tunai ke bank', amount: 0, method: 'transfer', cashDelta: -amount, bankDelta: amount, note: 'Transfer internal, bukan pendapatan/beban', meta: {} });
    return { ok: true };
  }
  if (direction === 'toCash') {
    if (state.finance.bank < amount) return { ok: false, error: 'Saldo bank tidak cukup.' };
    state.finance.bank -= amount; state.finance.cash += amount;
    addLedger(state, { type: 'transfer', label: 'Tarik bank ke tunai', amount: 0, method: 'transfer', cashDelta: amount, bankDelta: -amount, note: 'Transfer internal, bukan pendapatan/beban', meta: {} });
    return { ok: true };
  }
  return { ok: false, error: 'Arah transfer tidak dikenal.' };
}

export function borrowLoan(state, rawAmount) {
  const capsV = caps(state);
  const amount = roundTo(Number(rawAmount) || 0, 10000);
  if (capsV.loanLimit <= 0) return { ok: false, error: 'Pinjaman usaha baru terbuka di Level 2 (Professional Reseller).' };
  if (amount <= 0) return { ok: false, error: 'Nominal pinjaman tidak valid.' };
  if (state.finance.loan + amount > capsV.loanLimit) return { ok: false, error: `Batas pinjaman kamu Rp${formatShortIDR(capsV.loanLimit).slice(2)}. Sisa ruang: Rp${formatShortIDR(Math.max(0, capsV.loanLimit - state.finance.loan)).slice(2)}.` };
  state.finance.loan += amount;
  state.finance.cash += amount;
  state.finance.unpaid = state.finance.unpaid || 0;
  addLedger(state, { type: 'loan', label: 'Pinjaman usaha diterima', amount, method: 'cash', cashDelta: amount, bankDelta: 0, note: `Bunga 0,1%/hari dari sisa pokok. Batas pinjaman Rp${formatShortIDR(capsV.loanLimit).slice(2)}.`, meta: {} });
  return { ok: true, amount, loan: state.finance.loan };
}

export function repayDebt(state, rawAmount) {
  const amount = Math.round(Number(rawAmount) || 0);
  const f = state.finance;
  const totalDebt = f.loan + (f.unpaid || 0);
  if (amount <= 0) return { ok: false, error: 'Nominal tidak valid.' };
  if (totalDebt <= 0) return { ok: false, error: 'Tidak ada utang yang perlu dibayar.' };
  const payAmount = Math.min(amount, totalDebt);
  if (f.cash + f.bank < payAmount) return { ok: false, error: 'Dana tidak cukup untuk membayar utang sebesar itu.' };
  const pay = payFlexible(state, payAmount);
  const toLoan = Math.min(f.loan, payAmount);
  f.loan -= toLoan;
  const toUnpaid = payAmount - toLoan;
  f.unpaid = Math.max(0, (f.unpaid || 0) - toUnpaid);
  addLedger(state, { type: 'repayment', label: 'Bayar utang', amount: -payAmount, method: pay.method, cashDelta: pay.cashDelta, bankDelta: pay.bankDelta, note: `Pokok pinjaman Rp${formatShortIDR(toLoan).slice(2)}${toUnpaid ? `, biaya belum terbayar Rp${formatShortIDR(toUnpaid).slice(2)}` : ''}`, meta: {} });
  return { ok: true, paid: payAmount };
}

// ---------------- UPGRADE BISNIS ----------------
export function buyUpgrade(state, key) {
  if (key === 'staff') return hireStaff(state);
  const def = UPGRADES[key];
  if (!def) return { ok: false, error: 'Upgrade tidak dikenal.' };
  if (state.upgrades[key]) return { ok: false, error: 'Upgrade ini sudah dimiliki.' };
  if (state.player.level < def.minLevel) return { ok: false, error: `Baru tersedia di Level ${def.minLevel}.` };
  if (state.finance.cash + state.finance.bank < def.setup) return { ok: false, error: `Dana kurang. Butuh ${formatShortIDR(def.setup)} untuk setup.` };
  const pay = payFlexible(state, def.setup);
  state.upgrades[key] = true;
  state.finance.opex += def.setup;
  state.daily.opex += def.setup;
  addLedger(state, { type: 'expense', label: `Setup ${def.name}`, amount: -def.setup, method: pay.method, cashDelta: pay.cashDelta, bankDelta: pay.bankDelta, note: `Biaya operasional setup. Biaya harian ${formatShortIDR(def.daily)} ditagih setiap pergantian hari.`, meta: { upgrade: key } });
  addNews(state, { type: 'business', tone: 'good', title: `Bisnis naik kelas: ${def.name}`, text: `${def.effect} Biaya harian ${formatShortIDR(def.daily)} akan masuk laporan keuangan.` });
  return { ok: true, key, upgrade: def };
}

export function hireStaff(state) {
  const def = UPGRADES.staff;
  const capsV = caps(state);
  if (state.player.level < def.minLevel) return { ok: false, error: `Staf baru bisa direkrut di Level ${def.minLevel}.` };
  if ((state.staff || 0) >= capsV.maxStaff) return { ok: false, error: `Kapasitas staf maksimal (${capsV.maxStaff}) sudah penuh.` };
  if (state.finance.cash + state.finance.bank < def.setup) return { ok: false, error: `Dana kurang. Butuh ${formatShortIDR(def.setup)} untuk rekrutmen.` };
  const pay = payFlexible(state, def.setup);
  state.staff = (state.staff || 0) + 1;
  state.finance.opex += def.setup;
  state.daily.opex += def.setup;
  addLedger(state, { type: 'expense', label: 'Rekrutmen staf operasional', amount: -def.setup, method: pay.method, cashDelta: pay.cashDelta, bankDelta: pay.bankDelta, note: `Gaji Rp${formatShortIDR(def.daily).slice(2)}/hari per staf. Total staf: ${state.staff}.`, meta: { staff: true } });
  return { ok: true, staff: state.staff };
}

export function fireStaff(state) {
  if ((state.staff || 0) <= 0) return { ok: false, error: 'Tidak ada staf yang bisa diberhentikan.' };
  state.staff -= 1;
  return { ok: true, staff: state.staff };
}

// ---------------- PENAWARAN KHUSUS (SUPPLIER / CLEARANCE) ----------------
export function generateSupplierOffer(state) {
  const liquid = state.finance.cash + state.finance.bank;
  const maxUnitValue = Math.max(1200000, liquid * 0.55);
  const pool = TEMPLATES.filter(t => t.base <= maxUnitValue && t.category !== 'vehicles' && t.category !== 'furniture');
  if (!pool.length) return null;
  const template = weightedPick(pool, t => 1 + (5 - t.difficulty) * 0.15);
  const qty = randInt(2, 3);
  const items = [];
  for (let i = 0; i < qty; i++) {
    const hidden = rollHidden(template, getHub('cakung'), {
      condition: Math.random() < 0.55 ? 'Good' : (Math.random() < 0.6 ? 'Like New' : 'Excellent'),
      completeness: clamp(template.completeness + rand(-0.15, 0.1), 0.3, 0.95),
      defects: Math.random() < 0.35 ? undefined : null,
      authenticity: 'genuine', legal: { ok: true, note: 'Stok supplier resmi, bergaransi toko' },
    });
    items.push({ templateId: template.id, hidden });
  }
  const trueTotal = sum(items.map(it => computeItemValue(state, {
    templateId: it.templateId, condition: it.hidden.condition, completeness: it.hidden.completeness,
    defects: it.hidden.defects, authenticity: it.hidden.authenticity, legal: it.hidden.legal,
  })));
  const factor = rand(0.7, 0.8);
  const price = roundTo(Math.max(200000, trueTotal * factor), priceStep(trueTotal));
  const shipping = roundTo(Math.max(30000, trueTotal * 0.015), 1000);
  const offer = {
    id: uid('sup'), type: 'supplier', title: `Stok borongan ${template.brand} ${template.model}`,
    desc: `Supplier melepas ${qty} unit sekaligus dengan harga grosir. Semua unit autentik, kondisi sudah dicek gudang. Cocok untuk stok jualan beberapa hari ke depan.`,
    seller: pick(['PT Sinar Distribusi', 'CV Maju Bersama', 'Gudang Rejeki Abadi', 'Nusantara Supply Co.']),
    hubId: 'cakung', templateId: template.id, qty, items,
    price, shipping, total: price + shipping, estimatedValue: trueTotal,
    expiresDay: state.day + 2, createdAtDay: state.day, status: 'open',
  };
  state.specialOffers.unshift(offer);
  return offer;
}

export function buySpecialOffer(state, offerId, method = 'cash') {
  const offer = state.specialOffers.find(o => o.id === offerId);
  if (!offer || offer.status !== 'open') return { ok: false, error: 'Penawaran sudah tidak tersedia.' };
  if (offer.expiresDay <= state.day) { offer.status = 'expired'; return { ok: false, error: 'Penawaran sudah kedaluwarsa.' }; }
  if (state.finance.cash + state.finance.bank < offer.total) return { ok: false, error: 'Dana tidak cukup untuk mengambil paket ini.' };
  if (method === 'bank' && state.finance.bank < offer.total) return { ok: false, error: 'Saldo bank tidak cukup.' };
  if (method !== 'bank' && state.finance.cash < offer.total) return { ok: false, error: 'Uang tunai tidak cukup. Pilih bayar via bank.' };
  const pay = payExact(state, offer.total, method);
  if (!pay.ok) return { ok: false, error: pay.error };
  offer.status = 'bought'; offer.boughtDay = state.day;
  const totalValue = Math.max(1, sum(offer.items.map(it => computeItemValue(state, { templateId: it.templateId, ...it.hidden }))));
  let allocated = 0;
  const created = [];
  offer.items.forEach((it, i) => {
    const share = i === offer.items.length - 1 ? (offer.price - allocated) : Math.floor(offer.price * (computeItemValue(state, { templateId: it.templateId, ...it.hidden }) / totalValue) / 1000) * 1000;
    allocated += share;
    const costBasis = share + (i === 0 ? offer.shipping : 0);
    const item = makeItemFromHidden(state, it.templateId, it.hidden, costBasis, {
      hubId: 'cakung', source: 'Supplier', sellerName: offer.seller, revealed: true, origin: 'supplier',
    });
    state.transit.push({ id: uid('trn'), item, arriveDay: state.day + 1, fromHubId: 'cakung', sellerName: offer.seller });
    state.stats.purchases++;
    created.push(item);
  });
  addLedger(state, {
    type: 'purchase', label: `Beli paket ${offer.title}`, amount: -offer.total, method,
    cashDelta: pay.cashDelta, bankDelta: pay.bankDelta,
    note: `${offer.qty} unit masuk pengiriman, tiba besok. Modal dialokasikan ke masing-masing unit.`,
    meta: { offerId, price: offer.price, shipping: offer.shipping },
  });
  state.daily.purchases.push({ label: offer.title, total: offer.total, day: state.day, delivery: 'courier' });
  pushNotification(state, { type: 'supplier', title: `Paket supplier dibeli`, text: `${offer.title} · ${offer.qty} unit tiba Hari ${state.day + 1} pagi.`, related: { kind: 'special', id: offer.id } });
  return { ok: true, offer, items: created, total: offer.total };
}

// ---------------- LELANG ----------------
export function minNextBid(a) {
  if (a.highest === 'none') return a.startPrice;
  return a.currentBid + a.minIncrement;
}

export function placeBid(state, auctionId, rawAmount) {
  const a = findAuction(state, auctionId);
  if (!a) return { ok: false, error: 'Lot lelang tidak ditemukan.' };
  if (a.status !== 'open' || a.endsDay < state.day) return { ok: false, error: 'Lelang sudah ditutup.' };
  if (a.highest === 'player') return { ok: false, error: 'Kamu sudah memegang penawaran tertinggi. Tunggu penawar lain atau penutupan lelang.' };
  const amount = roundTo(Number(rawAmount) || 0, 10000);
  if (amount < minNextBid(a)) return { ok: false, error: `Penawaran minimal ${formatShortIDR(minNextBid(a))}.` };
  const due = amount * (1 + a.buyerPremium);
  if (state.finance.cash + state.finance.bank < due) return { ok: false, error: `Dana tidak cukup. Jika menang, total yang dibayar ${formatShortIDR(Math.ceil(due / 1000) * 1000)} (termasuk premium 5%).` };
  if (!canSpendTime(state, 10)) return { ok: false, error: 'Waktu tidak cukup untuk mengikuti lelang hari ini.' };
  spendTime(state, 10);
  a.currentBid = amount; a.highest = 'player'; a.leaderName = 'Razz (Anda)'; a.playerBid = amount;
  a.bidHistory = a.bidHistory || [];
  a.bidHistory.push({ day: state.day, bidder: 'Razz', amount });
  return { ok: true, auction: a, amount };
}

export function auctionEndsLabel(state, a) {
  const left = a.endsDay - state.day;
  if (a.status !== 'open') return a.status === 'won' ? 'Dimiliki Razz' : 'Selesai';
  if (left <= 0) return 'Ditutup malam ini';
  if (left === 1) return 'Ditutup besok malam';
  return `Ditutup ${left} hari lagi`;
}

// ---------------- HUNT, WATCHLIST, EKONOMI, INTEL, LAPORAN, EKSPANSI, KARYAWAN ----------------
export function huntMarket(state, channel = 'all', { hubId = null } = {}) {
  const ch = channel === 'all' || CHANNEL_ORDER.includes(channel) ? channel : 'all';
  const minutes = HUNT_TIME[ch] || 20;
  if (!canSpendTime(state, minutes)) return { ok: false, error: `Waktu tidak cukup untuk berburu (${formatMinutes(minutes)}). Coba akhiri hari.` };
  if (ch !== 'all' && !HUNT_METHODS[ch]) return { ok: false, error: 'Kanal berburu tidak dikenal.' };
  spendTime(state, minutes);

  const found = [];
  const newAuctions = [];
  let offer = null;

  if (ch === 'auctions') {
    const open = state.auctions.filter(a => a.status === 'open').length;
    const count = Math.min(2, Math.max(1, 4 - open));
    for (let i = 0; i < count; i++) {
      const a = createAuctionLot(state, { endsDay: state.day + randInt(1, 3), listedDay: state.day });
      state.auctions.unshift(a);
      newAuctions.push(a);
    }
  } else {
    const count = ch === 'all' ? 3 : 2 + (Math.random() < 0.45 ? 1 : 0);
    for (let i = 0; i < count; i++) {
      const l = generateRandomListing(state, {
        channel: ch === 'all' ? undefined : ch,
        hubId: hubId || undefined,
        maxAge: 4,
      });
      l.listedDay = state.day;
      l.expiresDay = state.day + 4;
      state.marketListings.unshift(l);
      found.push(l);
    }
    if (ch === 'supplier' && state.specialOffers.filter(o => o.status === 'open').length < 2 && Math.random() < 0.7) {
      offer = generateSupplierOffer(state);
      if (offer) offer.expiresDay = state.day + 2;
    }
    if (ch === 'all' && Math.random() < 0.25 && state.specialOffers.filter(o => o.status === 'open').length < 2) {
      offer = generateSupplierOffer(state);
    }
  }
  state.market.lastHunt = { day: state.day, clock: state.clock, channel: ch, found: found.length, auctions: newAuctions.length };
  // Anti-repetisi & performa: batasi listing pasar yang menumpuk.
  if (state.marketListings.length > 70) {
    const keep = new Set(found.map(l => l.id));
    const watch = new Set(state.market.watchlist || []);
    const pruned = [];
    for (const l of state.marketListings) {
      if (keep.has(l.id) || watch.has(l.id) || pruned.length < 60) pruned.push(l);
    }
    state.marketListings = pruned;
  }
  const parts = [];
  if (found.length) parts.push(`${found.length} listing baru`);
  if (newAuctions.length) parts.push(`${newAuctions.length} lot lelang`);
  if (offer) parts.push('penawaran supplier');
  pushNotification(state, {
    type: ch === 'auctions' ? 'auction' : offer ? 'supplier' : 'market',
    title: `HUNT ${HUNT_METHODS[ch]?.short || ch}: hasil ditemukan`,
    text: `Berburu selama ${formatMinutes(minutes)} menemukan ${parts.join(', ') || 'tidak ada peluang baru'}.`,
    related: found[0] ? { kind: 'listing', id: found[0].id } : newAuctions[0] ? { kind: 'auction', id: newAuctions[0].id } : null,
  });
  return { ok: true, channel: ch, minutes, listings: found, auctions: newAuctions, offer };
}

export function toggleWatchlist(state, listingId) {
  if (!state.market.watchlist) state.market.watchlist = [];
  const idx = state.market.watchlist.indexOf(listingId);
  if (idx >= 0) state.market.watchlist.splice(idx, 1);
  else state.market.watchlist.push(listingId);
  return { ok: true, watching: idx < 0 };
}

export function getEconomySummary(state) {
  const macro = { ...defaultMacro(), ...(state.market.macro || {}) };
  const idxVals = CATEGORY_KEYS.map(c => state.market.index[c] ?? 1);
  const avgIndex = idxVals.length ? idxVals.reduce((a, b) => a + b, 0) / idxVals.length : 1;
  const prevDay = (state.market.history[CATEGORY_KEYS[0]] || []).slice(-2);
  const avgTrend = prevDay.length === 2 ? ((prevDay[1].index - prevDay[0].index) / prevDay[0].index) * 100 : 0;
  return {
    ...macro, economy: state.market.economy || 'Stabil', sentiment: Number(state.market.sentiment || 58),
    avgIndex, avgTrend,
    supplyShock: state.market.supplyShock || null,
    vipDemand: state.market.vipDemand || null,
    activeShocks: (state.market.templateShocks || []).filter(s => s.untilDay >= state.day).length,
  };
}

export function getCompetitorIntel(state) {
  const fs = financeSummary(state);
  const playerSales = state.stats.completedSales || 0;
  const list = (state.competitors || []).map(c => {
    const focus = c.strategy === 'general' ? 'Semua kategori' : (CATEGORIES[c.strategy]?.label || c.strategy);
    const wealthRatio = fs.netWorth > 0 ? c.netWorth / fs.netWorth : 2;
    const aggression = Number(c.aggression || 0.5);
    let score = 28 + Math.min(35, wealthRatio * 10) + aggression * 24 + Math.max(0, ((c.rep || 50) - 50) * 0.25);
    if (c.lastActionDay >= state.day) score += 6;
    const threat = clamp(Math.round(score), 10, 96);
    const level = threat >= 72 ? 'Tinggi' : threat >= 50 ? 'Sedang' : 'Rendah';
    const daysIdle = Math.max(0, state.day - (c.lastActionDay || 1));
    let advice;
    if (c.strategy !== 'general' && CATEGORIES[c.strategy]) advice = `Hati-hati saat membeli/menjual ${CATEGORIES[c.strategy].label}; rival ini fokus di sana dan bisa menekan harga.`;
    else if (threat >= 72) advice = 'Rival kuat. Hindari perang harga langsung, fokus pada margin dan kecepatan closing.';
    else if (daysIdle >= 2) advice = 'Rival tampak pasif beberapa hari. Peluang untuk mengambil listing bagus lebih dulu.';
    else advice = 'Pantau pergerakannya; jangan biarkan listing potensial menganggur tanpa inspeksi.';
    return { ...c, focus, threat, threatLevel: level, wealthRatio, daysIdle, advice, fasterThanPlayer: (c.itemsFlipped || 0) > playerSales };
  }).sort((a, b) => b.threat - a.threat);
  return list;
}

export function getFinanceReport(state, periodDays = 7) {
  const days = Number(periodDays) || 0;
  const fromDay = days > 0 ? Math.max(1, state.day - days + 1) : 1;
  const ledger = (state.ledger || []).filter(r => r.day >= fromDay && r.day <= state.day);
  const sales = (state.sales || []).filter(s => s.day >= fromDay && s.day <= state.day);
  let revenue = 0, cogs = 0, feeTotal = 0, packingTotal = 0, opex = 0, purchases = 0, repairs = 0, otherIncome = 0, debtPayments = 0, loans = 0;
  for (const r of ledger) {
    if (r.type === 'sale') {
      revenue += Number(r.meta?.price) || 0;
      cogs += Number(r.meta?.cogs) || 0;
      feeTotal += Number(r.meta?.fee) || 0;
      packingTotal += Number(r.meta?.packing) || 0;
    } else if (r.type === 'expense') {
      opex += Math.abs(Number(r.amount) || 0);
    } else if (r.type === 'purchase') {
      purchases += Math.abs(Number(r.amount) || 0);
    } else if (r.type === 'repair') {
      repairs += Math.abs(Number(r.amount) || 0);
    } else if (r.type === 'loan') {
      loans += Math.abs(Number(r.amount) || 0);
    } else if (r.type === 'repayment') {
      debtPayments += Math.abs(Number(r.amount) || 0);
    } else if (r.type === 'writeoff') {
      // kerugian sudah tercatat via beban pada saat discard
    } else if (r.type === 'capital') {
      otherIncome += Math.abs(Number(r.amount) || 0);
    }
  }
  const inflow = ledger.reduce((a, r) => a + Math.max(0, Number(r.cashDelta) || 0) + Math.max(0, Number(r.bankDelta) || 0), 0);
  const outflow = ledger.reduce((a, r) => a + Math.max(0, -(Number(r.cashDelta) || 0)) + Math.max(0, -(Number(r.bankDelta) || 0)), 0);
  const salesRevenue = sales.reduce((a, s) => a + (Number(s.price) || 0), 0);
  const salesProfit = sales.reduce((a, s) => a + (Number(s.profit) || 0), 0);
  const grossProfit = revenue - cogs;
  const tradingFees = feeTotal + packingTotal;
  const netProfit = grossProfit - tradingFees - opex;
  const byCategory = {};
  for (const cat of CATEGORY_KEYS) byCategory[cat] = { count: 0, revenue: 0, profit: 0 };
  for (const s of sales) {
    if (!byCategory[s.category]) byCategory[s.category] = { count: 0, revenue: 0, profit: 0 };
    byCategory[s.category].count++;
    byCategory[s.category].revenue += Number(s.price) || 0;
    byCategory[s.category].profit += Number(s.profit) || 0;
  }
  const byDay = {};
  for (let d = fromDay; d <= state.day; d++) byDay[d] = { day: d, revenue: 0, cogs: 0, opex: 0, profit: 0, sales: 0 };
  for (const r of ledger) {
    if (!byDay[r.day]) byDay[r.day] = { day: r.day, revenue: 0, cogs: 0, opex: 0, profit: 0, sales: 0 };
    const row = byDay[r.day];
    if (r.type === 'sale') {
      row.revenue += Number(r.meta?.price) || 0;
      row.cogs += Number(r.meta?.cogs) || 0;
      row.profit += Number(r.meta?.profit) || 0;
      row.sales++;
    } else if (r.type === 'expense') {
      row.opex += Math.abs(Number(r.amount) || 0);
    }
  }
  const dailyRows = Object.values(byDay).sort((a, b) => b.day - a.day).map(r => ({ ...r, netProfit: r.revenue - r.cogs - r.opex }));
  const marginPct = revenue > 0 ? (netProfit / revenue) * 100 : 0;
  return {
    days, fromDay, toDay: state.day, ledgerCount: ledger.length, salesCount: sales.length,
    revenue, cogs, grossProfit, fees: tradingFees, feeTotal, packingTotal, opex, netProfit, marginPct,
    purchases, repairs, loans, debtPayments, capital: otherIncome, cashIn: inflow, cashOut: outflow,
    sales, byCategory, byDay: dailyRows,
  };
}

export function buyExpansion(state, key) {
  const def = EXPANSIONS[key];
  if (!def) return { ok: false, error: 'Ekspansi tidak dikenal.' };
  if (!state.expansions) state.expansions = { workspace: true };
  if (state.expansions[key]) return { ok: false, error: 'Ekspansi ini sudah dimiliki.' };
  if (state.player.level < def.minLevel) return { ok: false, error: `Ekspansi ini butuh Level ${def.minLevel}.` };
  if (state.finance.cash + state.finance.bank < def.setup) return { ok: false, error: `Dana kurang. Butuh ${formatShortIDR(def.setup)} untuk setup.` };
  const pay = payFlexible(state, def.setup);
  state.expansions[key] = true;
  state.finance.opex += def.setup;
  state.daily.opex += def.setup;
  addLedger(state, {
    type: 'expense', label: `Ekspansi ${def.name}`, amount: -def.setup, method: pay.method,
    cashDelta: pay.cashDelta, bankDelta: pay.bankDelta,
    note: `Setup ekspansi. Biaya harian ${formatShortIDR(def.daily)} ditagih setiap pergantian hari.`, meta: { expansion: key },
  });
  addNews(state, { type: 'business', tone: 'good', title: `Ekspansi dibuka: ${def.name}`, text: `${def.effect}` });
  pushNotification(state, { type: 'business', title: `Ekspansi aktif: ${def.name}`, text: def.effect });
  return { ok: true, key, expansion: def };
}

const EMPLOYEE_FIRST = ['Andi', 'Budi', 'Citra', 'Dewi', 'Eko', 'Fajar', 'Gita', 'Hendra', 'Indra', 'Joko', 'Kartika', 'Lestari', 'Maya', 'Nanda', 'Oki', 'Putri', 'Rina', 'Sari', 'Taufik', 'Yuni'];

function randomEmployeeName(roleKey, used = []) {
  const usedSet = new Set(used);
  for (let i = 0; i < 12; i++) {
    const nm = `${pick(EMPLOYEE_FIRST)} ${pick(SELLER_LAST)}`;
    if (!usedSet.has(nm)) return nm;
  }
  return `${pick(EMPLOYEE_FIRST)} ${pick(SELLER_LAST)} ${randInt(2, 9)}`;
}

export function hireEmployee(state, roleKey) {
  const def = EMPLOYEE_ROLES[roleKey];
  if (!def) return { ok: false, error: 'Posisi karyawan tidak dikenal.' };
  const capsV = caps(state);
  if ((state.employees || []).length >= capsV.maxEmployees) return { ok: false, error: `Kapasitas karyawan penuh (${capsV.maxEmployees}). Buka ekspansi dengan slot staf lebih banyak.` };
  if (state.finance.cash + state.finance.bank < def.hireFee) return { ok: false, error: `Dana kurang. Butuh ${formatShortIDR(def.hireFee)} untuk rekrutmen.` };
  const pay = payFlexible(state, def.hireFee);
  const used = (state.employees || []).map(e => e.name);
  const emp = {
    id: uid('emp'), role: roleKey, name: randomEmployeeName(roleKey, used),
    salary: def.salary, hireFee: def.hireFee, hiredDay: state.day,
  };
  state.employees.push(emp);
  state.finance.opex += def.hireFee;
  state.daily.opex += def.hireFee;
  addLedger(state, {
    type: 'expense', label: `Rekrutmen ${def.label}: ${emp.name}`, amount: -def.hireFee, method: pay.method,
    cashDelta: pay.cashDelta, bankDelta: pay.bankDelta,
    note: `Gaji ${formatShortIDR(def.salary)}/hari ditagih di biaya operasional harian. ${def.effect}`, meta: { employeeId: emp.id, role: roleKey },
  });
  pushNotification(state, { type: 'employee', title: `Karyawan baru: ${emp.name}`, text: `${def.label} bergabung. ${def.effect}`, related: { kind: 'employee', id: emp.id } });
  addNews(state, { type: 'business', tone: 'good', title: `${emp.name} bergabung sebagai ${def.label}`, text: def.effect });
  return { ok: true, employee: emp, role: def };
}

export function fireEmployee(state, employeeId) {
  const idx = (state.employees || []).findIndex(e => e.id === employeeId);
  if (idx < 0) return { ok: false, error: 'Karyawan tidak ditemukan.' };
  const [emp] = state.employees.splice(idx, 1);
  pushNotification(state, { type: 'employee', title: `${emp.name} diberhentikan`, text: `Posisi ${EMPLOYEE_ROLES[emp.role]?.label || emp.role} kini kosong. Efek karyawan ini berhenti.` });
  return { ok: true, employee: emp };
}

// ============================================================
// AKHIR HARI, PASAR HARIAN, EVENT, KOMPETITOR
// ============================================================
function payPartial(state, amount) {
  const fromCash = Math.min(state.finance.cash, amount);
  const fromBank = Math.min(state.finance.bank, amount - fromCash);
  state.finance.cash -= fromCash;
  state.finance.bank -= fromBank;
  return { paid: fromCash + fromBank, cashDelta: -fromCash, bankDelta: -fromBank, method: fromBank > 0 ? (fromCash > 0 ? 'mixed' : 'bank') : fromCash > 0 ? 'cash' : 'unpaid' };
}

function settleDailyObligations(state, report) {
  const capsV = caps(state);
  const fixed = capsV.dailyFixed;
  if (fixed > 0) {
    const pay = payPartial(state, fixed);
    const short = fixed - pay.paid;
    state.finance.opex += fixed;
    state.daily.opex += fixed;
    if (short > 0) state.finance.unpaid = (state.finance.unpaid || 0) + short;
    addLedger(state, {
      type: 'expense', label: 'Biaya operasional harian', amount: -fixed, method: pay.method,
      cashDelta: pay.cashDelta, bankDelta: pay.bankDelta,
      note: `Sewa, gaji, utilitas & langganan${short > 0 ? `. Kurang Rp${formatShortIDR(short).slice(2)} dicatat sebagai kewajiban belum terbayar.` : ''}`,
      meta: { fixed, cashPaid: pay.paid, unpaid: short },
    });
    report.opexCharged.push({ label: 'Biaya operasional harian (sewa, gaji, utilitas)', amount: fixed });
  }
  if (state.finance.loan > 0) {
    const interest = Math.max(100, roundTo(state.finance.loan * 0.001, 100));
    state.finance.loan += interest;
    state.finance.opex += interest;
    state.daily.opex += interest;
    addLedger(state, {
      type: 'expense', label: 'Bunga pinjaman harian', amount: 0, method: 'accrued', cashDelta: 0, bankDelta: 0,
      note: `Bunga 0,1%/hari sebesar Rp${formatShortIDR(interest).slice(2)} ditambahkan ke pokok pinjaman.`, meta: { interest },
    });
    report.opexCharged.push({ label: 'Bunga pinjaman (0,1%/hari)', amount: interest });
  }
}

function applyIndexDelta(state, cat, delta) {
  const prev = state.market.index[cat];
  const next = Number(clamp(prev * (1 + delta), 0.78, 1.32).toFixed(4));
  state.market.index[cat] = next;
  const hist = state.market.history[cat];
  if (hist.length && hist[hist.length - 1].day === state.day) hist[hist.length - 1].index = next;
  else hist.push({ day: state.day, index: next });
  state.market.trend[cat] = trendFromHistory(hist);
  return next;
}

function tickMarketBase(state, report) {
  const info = getDateInfo(state);
  const month = info.month;
  for (const cat of CATEGORY_KEYS) {
    const prev = state.market.index[cat];
    const seasonalTarget = 1 + (SEASONAL[cat][month] - 1) * 0.65;
    let drift = (seasonalTarget - prev) * 0.08 + (1 - prev) * 0.015 + rand(-0.012, 0.012);
    if (state.market.supplyShock && state.market.supplyShock.category === cat && state.market.supplyShock.untilDay >= state.day) drift += 0.012;
    if (state.market.vipDemand && state.market.vipDemand.category === cat && state.market.vipDemand.untilDay >= state.day) drift += 0.008;
    const next = Number(clamp(prev * (1 + drift), 0.78, 1.32).toFixed(4));
    state.market.index[cat] = next;
    const hist = state.market.history[cat];
    hist.push({ day: state.day, index: next });
    if (hist.length > 45) hist.shift();
    state.market.trend[cat] = trendFromHistory(hist);
    report.marketMoves.push({
      category: cat, label: CATEGORIES[cat].label, from: prev, to: next,
      changePct: ((next - prev) / prev) * 100, trend: state.market.trend[cat],
    });
  }
  const sent = clamp((state.market.sentiment || 58) + rand(-4, 4) + (report.events.length ? 0 : 0), 22, 88);
  state.market.sentiment = Number(sent.toFixed(1));
  state.market.economy = sent >= 68 ? 'Menguat' : sent <= 44 ? 'Melambat' : 'Stabil';
  const macro = { ...defaultMacro(), ...(state.market.macro || {}) };
  macro.inflation = Number(clamp(macro.inflation + rand(-0.04, 0.05), -1, 12).toFixed(2));
  macro.interestRate = Number(clamp(macro.interestRate + rand(-0.03, 0.03), 2, 18).toFixed(2));
  macro.consumerConfidence = Math.round(clamp(macro.consumerConfidence + (sent - macro.consumerConfidence) * 0.25, 15, 95));
  state.market.macro = macro;
  report.macro = { ...macro };
}

// ---------------- EVENT HANDLERS ----------------
const EVENT_HANDLERS = {
  price_drop(state, report) {
    const cat = pick(CATEGORY_KEYS);
    const pct = -rand(0.025, 0.045);
    applyIndexDelta(state, cat, pct);
    const reasons = {
      electronics: 'Rilis generasi terbaru menekan harga bekas flagship. Stok lama mulai dibanting.',
      fashion: 'Setelah musim liburan, tren berganti dan stok menumpuk di toko.',
      watches: 'Pasar jam second sedang sepi, dealer menyesuaikan ekspektasi harga.',
      vehicles: 'Promo akhir tahun dealer menekan harga kendaraan bekas.',
      collectibles: 'Aksi ambil untung kolektor membuat harga kolektibel koreksi.',
      furniture: 'Permintaan furnitur bekas lesu setelah musim pindahan.',
    };
    return {
      type: 'price_drop', tone: 'bad', title: `Harga ${CATEGORIES[cat].label} turun ${Math.abs(pct * 100).toFixed(1)}%`,
      text: reasons[cat], effect: `Indeks ${CATEGORIES[cat].label} turun ${Math.abs(pct * 100).toFixed(1)}%. Nilai stok & listing kategori ini ikut turun.`,
    };
  },
  rare_listing(state, report) {
    const hubId = pick(['senen', 'thrift', 'collectors', 'cakung', 'glodok', 'kalimalang']);
    const listing = generateRandomListing(state, {
      rareOnly: true, hubId, sellerType: pick(['estate', 'clueless', 'thrift', 'distressed']),
      defects: null, authenticity: 'genuine', legal: { ok: true, note: 'Dokumen aman dan bisa diverifikasi' },
    });
    listing.listedDay = state.day; listing.expiresDay = state.day + 4;
    state.marketListings.push(listing);
    const t = TEMPLATE_BY_ID[listing.templateId];
    report.newListings.push({ id: listing.id, name: `${t.brand} ${t.model}`, askingPrice: listing.askingPrice, hubId: listing.hubId, rare: true });
    return {
      type: 'rare_listing', tone: 'good', title: 'Barang langka muncul di pasar',
      text: `${t.brand} ${t.model} kondisi ${listing.condition} muncul di ${getHub(hubId).short} dengan harga ${formatShortIDR(listing.askingPrice)}. Penjual ${listing.seller.name} tampak tidak paham nilainya.`,
      effect: 'Listing langka sudah masuk ke Pasar. Inspeksi cepat sebelum diserobot rival.',
      listingId: listing.id,
    };
  },
  supplier_bulk(state, report) {
    if (state.player.level < 2) return null;
    if (state.specialOffers.filter(o => o.status === 'open').length >= 2) return null;
    const offer = generateSupplierOffer(state);
    if (!offer) return null;
    const t = TEMPLATE_BY_ID[offer.templateId];
    return {
      type: 'supplier_bulk', tone: 'good', title: 'Supplier menawarkan stok borongan',
      text: `${offer.seller} menawarkan ${offer.qty} unit ${t.brand} ${t.model} dengan harga paket ${formatShortIDR(offer.price)} (di bawah nilai pasar).`,
      effect: `Penawaran tersedia 2 hari di tab Pasar. Total dengan ongkir ${formatShortIDR(offer.total)}.`,
      offerId: offer.id,
    };
  },
  price_war(state, report) {
    const cat = pick(CATEGORY_KEYS);
    const pct = -rand(0.015, 0.03);
    applyIndexDelta(state, cat, pct);
    const comp = pick(state.competitors);
    const active = state.listings.filter(l => l.status === 'active' && l.category === cat);
    let pressured = 0;
    for (const l of active) {
      l.pressure = Math.max(l.pressure || 0, 0.08);
      l.pressureUntilDay = Math.max(l.pressureUntilDay || 0, state.day + 1);
      pressured++;
    }
    comp.lastMove = `Perang harga ${CATEGORIES[cat].label}: menurunkan harga jual untuk merebut pembeli.`;
    comp.history = [{ day: state.day, text: comp.lastMove }, ...(comp.history || [])].slice(0, 10);
    return {
      type: 'price_war', tone: 'warning', title: `Perang harga di ${CATEGORIES[cat].label}`,
      text: `${comp.business} (${comp.name}) menurunkan harga jual ${CATEGORIES[cat].label} untuk merebut pembeli. Indeks kategori turun ${Math.abs(pct * 100).toFixed(1)}%.`,
      effect: pressured ? `${pressured} listing kamu di kategori ini mendapat tekanan harga: peluang pembeli & tawaran turun 2 hari ke depan.` : 'Tidak ada listing kamu di kategori ini, tapi harga pasar ikut tertekan.',
    };
  },
  vip_buyer(state, report) {
    const active = state.listings.filter(l => l.status === 'active');
    let category;
    if (active.length) {
      const weighted = weightedPick(active, l => TEMPLATE_BY_ID[l.templateId].rarity >= 3 ? 2 : 1);
      category = weighted.category;
    } else {
      category = pick(['watches', 'collectibles', 'electronics', 'fashion']);
    }
    const targets = active.filter(l => l.category === category);
    if (targets.length) {
      const listing = pick(targets);
      const offer = buyerOfferForListing(state, listing, {
        type: 'vip', forcedAmount: listing.price, fulfillment: 'pickup', day: state.day, expiresDay: state.day + 1,
        message: 'Saya sudah lama mencari barang ini. Kalau kondisinya sesuai, saya ambil di harga listing. Saya bisa ambil sendiri.',
      });
      if (offer) {
        listing.offers.unshift(offer);
        listing.views += randInt(25, 50);
        state.stats.totalOffers++;
        state.daily.offersReceived++;
        report.offersReceived.push({ listingId: listing.id, itemName: listing.itemName, buyerName: offer.buyer.name, amount: offer.amount, listingPrice: listing.price, type: 'vip' });
        return {
          type: 'vip_buyer', tone: 'good', title: 'Pembeli VIP menghubungi listing kamu',
          text: `${offer.buyer.name} (VIP buyer) langsung menawar ${listing.itemName} di harga listing ${formatShortIDR(listing.price)} dan siap ambil sendiri.`,
          effect: 'Tawaran berlaku hari ini. Terima atau counter sebelum kedaluwarsa.',
          listingId: listing.id, offerId: offer.id,
        };
      }
    }
    state.market.vipDemand = { category, untilDay: state.day + 1 };
    return {
      type: 'vip_buyer', tone: 'good', title: 'Pembeli VIP sedang mencari barang',
      text: `Seorang kolektor VIP sedang mencari ${CATEGORIES[category].label} berkualitas. Ia menghubungi komunitas dan siap bayar mahal untuk barang yang cocok.`,
      effect: `Peluang pembeli & harga tawaran ${CATEGORIES[category].label} naik besok. Pasang listing kategori ini kalau punya stok.`,
    };
  },
  repair_needed(state, report) {
    const candidates = state.inventory.filter(it => it.revealed && isSellableItem(it) && !state.listings.find(l => l.itemUid === it.uid && l.status === 'active'));
    if (!candidates.length) return null;
    const item = pick(candidates);
    if ((item.defects || []).some(d => d.id === 'gen_dent' && !d.repaired)) return null;
    const defect = resolveDefect(item.templateId, 'gen_dent');
    item.defects = [...(item.defects || []), defect];
    return {
      type: 'repair_needed', tone: 'warning', title: 'Barang butuh perbaikan',
      text: `Saat dicek ulang, ${item.name} mengalami ${defect.label.toLowerCase()}. Nilai jualnya turun sampai diperbaiki.`,
      effect: defect.repairable ? `Perbaikan Rp${formatShortIDR(defect.repairCost).slice(2)} (±${formatMinutes(defect.timeMin)}). Bisa juga dijual apa adanya.` : 'Tidak bisa diperbaiki, nilai jual mengikuti kondisi.',
      itemUid: item.uid,
    };
  },
  not_as_described(state, report) {
    const pool = state.marketListings.filter(l => !l.inspected && !l.negotiation && ((l.defects || []).some(d => !d.repaired) || l.authenticity === 'counterfeit' || (l.legal && l.legal.ok === false)));
    if (!pool.length) return null;
    const l = pick(pool);
    const t = TEMPLATE_BY_ID[l.templateId];
    let hint;
    if (l.authenticity === 'counterfeit') hint = 'Laporan komunitas: beberapa pembeli curiga barang ini replika. Minta bukti keaslian sebelum membayar.';
    else if (l.legal && l.legal.ok === false) hint = `Laporan komunitas: dokumen dilaporkan bermasalah (${l.legal.note.toLowerCase()}). Hati-hati.`;
    else { const d = l.defects.find(x => !x.repaired); hint = `Laporan komunitas: pembeli lain menemukan ${d.label.toLowerCase()} yang tidak disebut di deskripsi.`; }
    l.communityReport = { day: state.day, text: hint };
    return {
      type: 'not_as_described', tone: 'warning', title: 'Barang tidak sesuai deskripsi?',
      text: `Listing ${t.brand} ${t.model} (${formatShortIDR(l.askingPrice)}) di ${getHub(l.hubId).short} mendapat laporan komunitas.`,
      effect: hint, listingId: l.id,
    };
  },
  demand_spike(state, report) {
    const active = state.listings.filter(l => l.status === 'active');
    if (!active.length) return null;
    const listing = weightedPick(active, l => (l.offers || []).filter(o => o.status === 'pending').length === 0 ? 2 : 1);
    listing.views += randInt(35, 80);
    listing.boostedUntilDay = state.day + 1;
    const typeKey = pick(['enthusiast', 'retail', 'collector', 'bargain']);
    const offer = buyerOfferForListing(state, listing, { type: typeKey, day: state.day, expiresDay: state.day + 1 });
    if (!offer) return null;
    listing.offers.unshift(offer);
    state.stats.totalOffers++;
    state.daily.offersReceived++;
    report.offersReceived.push({ listingId: listing.id, itemName: listing.itemName, buyerName: offer.buyer.name, amount: offer.amount, listingPrice: listing.price, type: typeKey });
    return {
      type: 'demand_spike', tone: 'good', title: 'Listing kebanjiran peminat',
      text: `Listing ${listing.itemName} ramai dilihat setelah dibagikan di grup komunitas. ${offer.buyer.name} (${offer.buyer.label}) langsung mengirim penawaran ${formatShortIDR(offer.amount)}.`,
      effect: 'Peluang pembeli naik besok. Manfaatkan momentum untuk closing.',
      listingId: listing.id, offerId: offer.id,
    };
  },
  trend_shift(state, report) {
    const cat = pick(CATEGORY_KEYS);
    const up = Math.random() < 0.56;
    const pct = (up ? 1 : -1) * rand(0.02, 0.038);
    applyIndexDelta(state, cat, pct);
    return {
      type: 'trend_shift', tone: up ? 'good' : 'warning', title: `Tren berubah: ${CATEGORIES[cat].label} ${up ? 'naik' : 'turun'}`,
      text: up
        ? `Konten kreator dan komunitas sedang ramai membahas ${CATEGORIES[cat].label}. Permintaan naik dan harga ikut terdorong.`
        : `Antusiasme pasar terhadap ${CATEGORIES[cat].label} mengendur. Pembeli lebih selektif dan menawar lebih keras.`,
      effect: `Indeks ${CATEGORIES[cat].label} ${up ? 'naik' : 'turun'} ${Math.abs(pct * 100).toFixed(1)}%.`,
    };
  },
  supplier_out(state, report) {
    const cat = pick(['electronics', 'furniture', 'collectibles', 'fashion']);
    state.market.supplyShock = { category: cat, untilDay: state.day + 1 };
    applyIndexDelta(state, cat, rand(0.01, 0.02));
    return {
      type: 'supplier_out', tone: 'warning', title: `Supplier kehabisan stok ${CATEGORIES[cat].label}`,
      text: `Gudang distributor utama kehabisan stok ${CATEGORIES[cat].label} menjelang permintaan naik. Barang baru di pasar berkurang.`,
      effect: `Listing baru kategori ${CATEGORIES[cat].label} lebih sedikit besok, harga cenderung naik tipis.`,
    };
  },
  auction_invite(state, report) {
    const open = state.auctions.filter(a => a.status === 'open');
    if (open.length >= 3) return null;
    const a = createAuctionLot(state, { endsDay: state.day + 2, listedDay: state.day });
    if (state.player.level >= 4 && Math.random() < 0.5) {
      // level tinggi kadang mendapat lot premium
      const premium = createAuctionLot(state, { templateId: pick(['WTC-007', 'WTC-006', 'COL-004', 'FSN-009']), endsDay: state.day + 2, listedDay: state.day });
      Object.assign(a, premium, { id: a.id });
    }
    state.auctions.unshift(a);
    const t = TEMPLATE_BY_ID[a.templateId];
    return {
      type: 'auction_invite', tone: 'info', title: 'Undangan lelang: ' + t.brand + ' ' + t.model,
      text: `Balai Lelang SCBD membuka lot ${t.brand} ${t.model} kondisi ${a.condition}. Harga pembuka ${formatShortIDR(a.startPrice)}, kelipatan minimal ${formatShortIDR(a.minIncrement)}.`,
      effect: `Lelang ditutup akhir Hari ${a.endsDay}. Inspeksi lot sebelum menawar.`,
      auctionId: a.id,
    };
  },
  depreciation(state, report) {
    const owned = state.inventory.map(i => i.templateId);
    const active = state.listings.filter(l => l.status === 'active').map(l => l.templateId);
    const pool = [...new Set([...owned, ...active])].filter(id => TEMPLATE_BY_ID[id].category !== 'furniture');
    const id = pool.length && Math.random() < 0.75 ? pick(pool) : pick(TEMPLATES.filter(t => t.category === 'electronics' || t.category === 'vehicles')).id;
    const t = TEMPLATE_BY_ID[id];
    const factor = rand(0.89, 0.95);
    const untilDay = state.day + randInt(3, 5);
    state.market.templateShocks = (state.market.templateShocks || []).filter(s => s.templateId !== id);
    state.market.templateShocks.push({ templateId: id, factor, untilDay, day: state.day });
    return {
      type: 'depreciation', tone: 'warning', title: `Depresiasi ${t.brand} ${t.model}`,
      text: `Rilis penerus dan banyaknya stok bekas membuat harga ${t.brand} ${t.model} tertekan ${Math.round((1 - factor) * 100)}% untuk sementara.`,
      effect: `Nilai pasar model ini turun ${Math.round((1 - factor) * 100)}% sampai sekitar Hari ${untilDay}.`,
    };
  },
};

function runDailyEvents(state, report) {
  const lastTypes = state.eventsLog[0]?.types || [];
  let keys = Object.keys(EVENT_HANDLERS).filter(k => !lastTypes.includes(k));
  // acak urutan
  for (let i = keys.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [keys[i], keys[j]] = [keys[j], keys[i]]; }
  const targetCount = 1 + (Math.random() < 0.4 ? 1 : 0);
  const fired = [];
  for (const key of keys) {
    if (fired.length >= targetCount) break;
    const before = state.news.length;
    const ev = EVENT_HANDLERS[key](state, report);
    if (!ev) continue;
    ev.id = uid('evt');
    fired.push({ ...ev, key });
    report.events.push(ev);
    state.news.unshift({ id: uid('nws'), day: state.day, type: 'event', tone: ev.tone, title: ev.title, text: ev.text, effect: ev.effect });
  }
  if (!fired.length) {
    const ev = EVENT_HANDLERS.trend_shift(state, report);
    ev.id = uid('evt'); ev.key = 'trend_shift';
    fired.push(ev); report.events.push(ev);
    state.news.unshift({ id: uid('nws'), day: state.day, type: 'event', tone: ev.tone, title: ev.title, text: ev.text, effect: ev.effect });
  }
  state.eventsLog.unshift({ day: state.day, types: fired.map(e => e.key), titles: fired.map(e => e.title) });
  if (state.eventsLog.length > 60) state.eventsLog.length = 60;
  if (state.news.length > 100) state.news.length = 100;
}

// ---------------- KOMPETITOR ----------------
function compFocus(comp, itemCategory) {
  return comp.strategy === 'general' || comp.strategy === itemCategory;
}

function addCompHistory(comp, day, text) {
  comp.history = [{ day, text }, ...(comp.history || [])].slice(0, 12);
  comp.lastMove = text;
  comp.lastActionDay = day;
}

function competitorAuctionPass(state, endingOnly, report) {
  for (const a of state.auctions) {
    if (a.status !== 'open') continue;
    const endingNow = a.endsDay <= state.day;
    if (endingOnly !== endingNow) continue;
    // hanya lelang yang sudah pernah dilihat publik minimal 1 hari atau hari terakhir
    if (!endingNow && a.listedDay >= state.day) continue;
    const item = { templateId: a.templateId, condition: a.condition, completeness: a.completeness, defects: a.defects, authenticity: a.authenticity, legal: a.legal };
    const value = computeItemValue(state, item);
    for (const comp of state.competitors) {
      if (a.highest === comp.id) continue;
      const cat = TEMPLATE_BY_ID[a.templateId].category;
      if (!compFocus(comp, cat)) continue;
      const maxBid = value * comp.bidFactor;
      const minBid = minNextBid(a);
      if (minBid > maxBid) continue;
      let chance = endingNow ? 0.58 : 0.16;
      if (a.highest === 'player') chance += 0.18;
      if (a.highest === 'none') chance = endingNow ? 0.5 : 0.2;
      if (Math.random() > chance) continue;
      const span = Math.max(0, maxBid - minBid);
      let bid = minBid + Math.floor(rand(0, 0.45) * span / a.minIncrement) * a.minIncrement;
      bid = Math.max(minBid, Math.floor(bid / 10000) * 10000);
      if (bid > maxBid) bid = Math.floor(maxBid / 10000) * 10000;
      if (bid < minBid) continue;
      const prev = a.highest;
      a.currentBid = bid; a.highest = comp.id; a.leaderName = comp.name;
      a.bidHistory = a.bidHistory || [];
      a.bidHistory.push({ day: state.day, bidder: comp.name, amount: bid });
      if (prev === 'player') {
        addCompHistory(comp, state.day, `Meng-outbid penawaran Razz di lelang ${TEMPLATE_BY_ID[a.templateId].brand} ${TEMPLATE_BY_ID[a.templateId].model} menjadi ${formatShortIDR(bid)}.`);
        report.competitorMoves.push({ competitor: comp.name, text: comp.lastMove });
        addNews(state, { type: 'auction', tone: 'warning', title: 'Kamu di-outbid di lelang', text: `${comp.name} menaikkan penawaran ${TEMPLATE_BY_ID[a.templateId].brand} ${TEMPLATE_BY_ID[a.templateId].model} menjadi ${formatShortIDR(bid)}.` });
      }
    }
  }
}

function resolveAuctions(state, report) {
  for (const a of state.auctions) {
    if (a.status !== 'open' || a.endsDay > state.day) continue;
    const t = TEMPLATE_BY_ID[a.templateId];
    a.closedDay = state.day;
    if (a.highest === 'player') {
      const premium = Math.max(1000, roundTo(a.currentBid * a.buyerPremium, 1000));
      const total = a.currentBid + premium;
      if (state.finance.cash + state.finance.bank >= total) {
        const pay = payFlexible(state, total);
        a.status = 'won'; a.winner = 'Razz'; a.finalPrice = a.currentBid; a.premiumPaid = premium;
        const item = makeItemFromHidden(state, a.templateId, {
          condition: a.condition, completeness: a.completeness, defects: a.defects,
          authenticity: a.authenticity, authenticityNote: a.authenticityNote, legal: a.legal,
        }, total, { hubId: 'scbd', source: 'Lelang', sellerName: 'Balai Lelang Nusantara', revealed: !!a.inspected, origin: 'auction' });
        state.transit.push({ id: uid('trn'), item, arriveDay: state.day + 1, fromHubId: 'scbd', sellerName: 'Balai Lelang Nusantara' });
        state.stats.purchases++; state.stats.auctionsWon++;
        addLedger(state, {
          type: 'purchase', label: `Menangkan lelang ${t.brand} ${t.model}`, amount: -total, method: pay.method,
          cashDelta: pay.cashDelta, bankDelta: pay.bankDelta,
          note: `Bid ${formatShortIDR(a.currentBid)} + premium pembeli 5% ${formatShortIDR(premium)}. Barang dikirim, tiba besok.`,
          meta: { auctionId: a.id, bid: a.currentBid, premium, total },
        });
        state.daily.purchases.push({ label: `Lelang ${t.brand} ${t.model}`, total, day: state.day, delivery: 'courier' });
        report.auctionResults.push({ won: true, auctionId: a.id, name: `${t.brand} ${t.model}`, total, bid: a.currentBid, itemUid: item.uid });
        addNews(state, { type: 'auction', tone: 'good', title: 'Menangkan lelang!', text: `${t.brand} ${t.model} berhasil dimenangkan di ${formatShortIDR(a.currentBid)} + premium 5%. Barang tiba besok pagi.` });
      } else {
        a.status = 'lost'; a.winner = 'Dibatalkan'; a.finalPrice = a.currentBid;
        report.auctionResults.push({ won: false, forfeited: true, auctionId: a.id, name: `${t.brand} ${t.model}`, reason: 'Dana tidak cukup saat lelang ditutup' });
        addNews(state, { type: 'auction', tone: 'bad', title: 'Bid lelang gugur', text: `Dana Razz tidak cukup saat lelang ${t.brand} ${t.model} ditutup. Barang tidak dapat diklaim.` });
      }
    } else if (a.highest !== 'none') {
      a.status = 'lost'; a.winner = a.leaderName; a.finalPrice = a.currentBid;
      report.auctionResults.push({ won: false, auctionId: a.id, name: `${t.brand} ${t.model}`, winner: a.leaderName, price: a.currentBid });
      addNews(state, { type: 'auction', tone: 'neutral', title: 'Lelang ditutup', text: `${t.brand} ${t.model} dimenangkan ${a.leaderName} di ${formatShortIDR(a.currentBid)}.` });
    } else {
      a.status = 'passed'; a.winner = 'Tidak terjual';
      report.auctionResults.push({ won: false, passed: true, auctionId: a.id, name: `${t.brand} ${t.model}` });
    }
  }
}

function competitorMarketMoves(state, report, newDay) {
  // 1) bid di lelang yang masih terbuka
  competitorAuctionPass(state, false, report);

  for (const comp of state.competitors) {
    // 2) beli listing lama yang belum disentuh pemain
    const candidates = state.marketListings.filter(l => {
      if (l.listedDay >= newDay) return false;
      if (l.inspected || l.negotiation || (l.claims && Object.keys(l.claims).length) || l.communityReport) return false;
      if (!compFocus(comp, TEMPLATE_BY_ID[l.templateId].category)) return false;
      if (comp.cash < l.askingPrice) return false;
      const tv = trueValueForListing(state, l);
      return tv - l.askingPrice > Math.max(150000, tv * 0.1);
    });
    const chanceBuy = 0.34 + comp.aggression * 0.28;
    if (candidates.length && Math.random() < chanceBuy) {
      const l = weightedPick(candidates, x => Math.max(1, trueValueForListing(state, x) - x.askingPrice));
      const t = TEMPLATE_BY_ID[l.templateId];
      const tv = trueValueForListing(state, l);
      const margin = tv - l.askingPrice;
      comp.cash -= l.askingPrice;
      comp.netWorth += Math.max(0, margin);
      comp.itemsFlipped += 1;
      comp.rep = Number(clamp((comp.rep || 50) + 0.15, 0, 100).toFixed(1));
      const hub = getHub(l.hubId).short;
      const text = `Membeli ${t.brand} ${t.model} di ${hub} seharga ${formatShortIDR(l.askingPrice)} — di bawah nilai pasar.`;
      addCompHistory(comp, newDay, text);
      state.marketListings = state.marketListings.filter(x => x.id !== l.id);
      report.competitorMoves.push({ competitor: comp.name, text });
      addNews(state, { type: 'competitor', tone: 'neutral', title: `${comp.name} menyerobot peluang`, text: `${text} Listing tersebut sudah tidak tersedia.` });
    }

    // 3) penjualan rutin kompetitor (bisnis jalan terus)
    const profit = roundTo(Math.max(30000, comp.netWorth * rand(0.004, 0.0085) * (0.8 + comp.aggression * 0.4)), 10000);
    comp.cash += profit;
    comp.netWorth += profit;
    comp.itemsFlipped += 1;
    comp.lastProfit = profit;

    // 4) tekanan harga ke listing pemain di kategori fokus
    const targets = state.listings.filter(l => l.status === 'active' && compFocus(comp, l.category) && (l.pressureUntilDay || 0) < newDay && (l.offers || []).filter(o => o.status === 'pending').length <= 1);
    if (targets.length && Math.random() < 0.2 + comp.aggression * 0.22) {
      const l = pick(targets);
      l.pressure = Math.max(l.pressure || 0, roundTo(0.06 + comp.aggression * 0.035, 0.001));
      l.pressureUntilDay = newDay + 1;
      const t = TEMPLATE_BY_ID[l.templateId];
      const cut = Math.round(l.pressure * 100);
      const text = `Menurunkan harga ${t.brand} ${t.model} ${cut}% lebih murah untuk menekan listing Razz.`;
      addCompHistory(comp, newDay, text);
      report.competitorMoves.push({ competitor: comp.name, text });
      addNews(state, { type: 'competitor', tone: 'warning', title: `${comp.name} menekan harga`, text: `${text} Peluang pembeli listing kamu turun 2 hari.` });
    }
  }
}

// ---------------- PEMBELI HARIAN ----------------
function generateOffersForActive(state, report) {
  const capsV = caps(state);
  for (const listing of state.listings) {
    if (listing.status !== 'active') continue;
    if (state.day > listing.expiresDay) {
      listing.status = 'expired'; listing.closedDay = state.day;
      for (const o of listing.offers) if (o.status === 'pending') { o.status = 'expired'; }
      report.expirations.push({ listingId: listing.id, itemName: listing.itemName, reason: 'Masa tayang 14 hari habis' });
      continue;
    }
    const item = getItem(state, listing.itemUid);
    if (!item) continue;
    const t = TEMPLATE_BY_ID[item.templateId];
    const value = Math.max(1000, computeItemValue(state, item));
    const r = listing.price / value;

    listing.views += randInt(6, 18) + (listing.promo && listing.promoUntilDay >= state.day ? randInt(25, 55) : 0) + ((listing.boostedUntilDay || 0) >= state.day ? randInt(25, 45) : 0);

    let base = 0.02;
    if (r <= 0.82) base = 0.86; else if (r <= 0.92) base = 0.76; else if (r <= 1.0) base = 0.62;
    else if (r <= 1.08) base = 0.46; else if (r <= 1.18) base = 0.27; else if (r <= 1.3) base = 0.13; else if (r <= 1.45) base = 0.055;

    const demandF = 0.65 + t.demand * 0.1;
    const diffF = clamp(1.18 - (t.difficulty - 1) * 0.13, 0.55, 1.18);
    const ageDays = Math.max(0, state.day - listing.createdDay);
    const ageF = ageDays === 0 ? 0.75 : ageDays === 1 ? 1.0 : ageDays === 2 ? 1.1 : 1.05;
    const hub = getHub(item.hubId || 'home');
    const hubSell = hub.sellBoost[item.category] ?? 1;
    const pressure = (listing.pressureUntilDay || 0) >= state.day ? (listing.pressure || 0) : 0;
    const pressureF = 1 - clamp(pressure * 4.0, 0, 0.45);
    const promoF = listing.promo && listing.promoUntilDay >= state.day ? 1.5 : 1;
    const boostF = (listing.boostedUntilDay || 0) >= state.day ? 1.4 : 1;
    const vipF = state.market.vipDemand && state.market.vipDemand.category === item.category && state.market.vipDemand.untilDay >= state.day ? 1.25 : 1;
    const pending = (listing.offers || []).filter(o => o.status === 'pending').length;
    const pendingF = pending >= 2 ? 0.22 : pending === 1 ? 0.55 : 1;
    const platformReach = listing.platform && PLATFORMS[listing.platform] ? PLATFORMS[listing.platform].reach : 1;
    const disclosureF = listing.disclosure === 'honest' ? 1.04 : listing.disclosure === 'as_is' ? 0.94 : 1;
    const p = clamp(base * demandF * diffF * ageF * hubSell * pressureF * promoF * boostF * vipF * capsV.offerMult * pendingF * platformReach * disclosureF, 0.01, 0.94);

    if (Math.random() < p) {
      const offer = buyerOfferForListing(state, listing, { day: state.day, expiresDay: state.day + 1 });
      if (offer) {
        listing.offers.unshift(offer);
        state.stats.totalOffers++;
        state.daily.offersReceived++;
        report.offersReceived.push({ listingId: listing.id, itemName: listing.itemName, buyerName: offer.buyer.name, amount: offer.amount, listingPrice: listing.price, type: offer.type });
      }
    }
  }
}

function generateDailyListings(state, report) {
  let count = 4 + randInt(0, 2) + (state.player.level >= 2 ? 1 : 0) + (state.player.level >= 4 ? 1 : 0);
  const shock = state.market.supplyShock && state.market.supplyShock.untilDay >= state.day ? state.market.supplyShock.category : null;
  for (let i = 0; i < count; i++) {
    const l = generateRandomListing(state, {});
    if (shock && l.category === shock && Math.random() < 0.6) continue;
    state.marketListings.push(l);
  }
  // pastikan selalu ada setidaknya 3 listing baru
  let guard = 0;
  while (state.marketListings.filter(l => l.listedDay === state.day).length < 3 && guard < 6) {
    state.marketListings.push(generateRandomListing(state, {})); guard++;
  }
  // pastikan ada peluang yang terjangkau di Level 1
  const liquid = state.finance.cash + state.finance.bank;
  if (state.player.level === 1) {
    const cheap = state.marketListings.some(l => l.listedDay === state.day && l.askingPrice <= Math.max(1500000, liquid * 0.9));
    if (!cheap) {
      const l = generateRandomListing(state, { maxBase: Math.max(3000000, liquid * 0.7) });
      state.marketListings.push(l);
    }
  }
  const fresh = state.marketListings.filter(l => l.listedDay === state.day);
  for (const l of fresh) {
    const t = TEMPLATE_BY_ID[l.templateId];
    report.newListings.push({ id: l.id, name: `${t.brand} ${t.model}`, askingPrice: l.askingPrice, hubId: l.hubId, condition: l.condition, source: l.source });
  }
}

function deliverTransit(state, report) {
  const arrived = (state.transit || []).filter(t => t.arriveDay <= state.day);
  state.transit = (state.transit || []).filter(t => t.arriveDay > state.day);
  for (const t of arrived) {
    state.inventory.push(t.item);
    report.deliveryArrivals.push({ name: t.item.name, uid: t.item.uid, from: t.sellerName });
  }
}

function expireSpecialOffers(state, report) {
  for (const o of state.specialOffers) {
    if (o.status === 'open' && o.expiresDay <= state.day) {
      o.status = 'expired';
      report.expirations.push({ offerId: o.id, itemName: o.title, reason: 'Penawaran supplier kedaluwarsa' });
    }
  }
}

export function endDay(state) {
  const summaryDay = state.day;
  const report = {
    day: summaryDay, date: getDateInfo(state).long, newDay: summaryDay + 1, newDate: '',
    daily: null, opexCharged: [], interest: 0, auctionResults: [], offersReceived: [], marketMoves: [],
    events: [], newListings: [], competitorMoves: [], expirations: [], deliveryArrivals: [],
    tips: [], financeAtClose: null, newDayOffers: 0,
  };

  // 1) Penawaran pembeli yang kedaluwarsa hari ini
  for (const l of state.listings) {
    if (l.status !== 'active') continue;
    for (const o of l.offers || []) {
      if (o.status === 'pending' && o.expiresDay <= state.day) {
        o.status = 'expired';
        o.history.push({ from: 'system', text: 'Penawaran kedaluwarsa karena tidak direspons tepat waktu.', day: state.day });
      }
    }
  }

  // 2) Lelang yang ditutup malam ini
  competitorAuctionPass(state, true, report);
  resolveAuctions(state, report);

  // 3) Kewajiban harian (sewa, gaji, bunga)
  settleDailyObligations(state, report);

  report.daily = JSON.parse(JSON.stringify(state.daily));
  const fsClose = financeSummary(state);
  report.financeAtClose = { cash: fsClose.cash, bank: fsClose.bank, netWorth: fsClose.netWorth, totalAssets: fsClose.totalAssets, liabilities: fsClose.liabilities };

  // 4) Ganti hari
  state.day = summaryDay + 1;
  state.clock = DAY_START;
  state.stats.daysPlayed = state.day;
  state.daily = makeEmptyDaily();
  report.newDate = getDateInfo(state).long;
  report.newDay = state.day;

  // 5) Pasar bergerak
  tickMarketBase(state, report);

  // 6) Listing kedaluwarsa
  state.marketListings = state.marketListings.filter(l => l.expiresDay > state.day);

  // 7) Event acak
  runDailyEvents(state, report);

  // 8) Listing baru
  generateDailyListings(state, report);

  // 9) Kompetitor bergerak
  competitorMarketMoves(state, report, state.day);

  // 10) Pembeli meninjau listing pemain
  generateOffersForActive(state, report);
  report.newDayOffers = report.offersReceived.length;

  // 11) Pengiriman tiba
  deliverTransit(state, report);

  // 12) Penawaran kedaluwarsa
  expireSpecialOffers(state, report);

  // 13) Rapikan state
  state.market.templateShocks = (state.market.templateShocks || []).filter(s => s.untilDay >= state.day);
  if (state.market.supplyShock && state.market.supplyShock.untilDay < state.day) state.market.supplyShock = null;
  if (state.market.vipDemand && state.market.vipDemand.untilDay < state.day) state.market.vipDemand = null;
  state.auctions = state.auctions.filter(a => a.status === 'open' || (a.closedDay || 0) >= state.day - 2).slice(0, 12);

  const lvl = checkLevelUp(state);
  if (lvl.leveled) report.events.push({ type: 'level_up', tone: 'good', title: `Naik level: ${lvl.title}`, text: `Bisnis Razz naik ke Level ${lvl.to}.`, effect: 'Fitur dan kapasitas baru terbuka di tab Bisnis.' });

  // 14) Tips harian
  const fsAfter = financeSummary(state);
  if (fsAfter.cash + fsAfter.bank < 500000) report.tips.push('Kas tipis. Pertimbangkan menjual stok atau menarik harga agar lebih cepat laku.');
  const pendingCnt = pendingOffers(state).length;
  if (pendingCnt > 0) report.tips.push(`Ada ${pendingCnt} penawaran pembeli menunggu jawabanmu di tab Listing.`);
  if (state.player.level >= 1 && activeListings(state).length === 0) report.tips.push('Belum ada listing aktif. Barang di inventaris tidak akan terjual sendiri.');
  if (report.events.some(e => e.type === 'price_drop' || e.type === 'depreciation')) report.tips.push('Ada barang yang nilainya turun. Cek ulang harga listing sebelum terlambat.');
  if (state.stats.daysPlayed === 1) report.tips.push('Hari pertama selesai. Perhatikan bahwa pembeli bisa menawar, menunda, atau pergi.');
  if (!report.tips.length) report.tips.push('Pasar bergerak setiap hari. Periksa tab Pasar untuk peluang baru sebelum diserobot kompetitor.');

  // 15) Notifikasi & ringkasan 2.0
  const notifTypeByEvent = {
    price_drop: 'market', rare_listing: 'market', supplier_bulk: 'supplier', price_war: 'competitor',
    vip_buyer: 'offer', demand_spike: 'inquiry', repair_needed: 'repair', not_as_described: 'inquiry',
    trend_shift: 'market', supplier_out: 'market', auction_invite: 'auction', depreciation: 'market', level_up: 'business',
  };
  for (const ev of (report.events || []).slice(0, 4)) {
    pushNotification(state, {
      type: notifTypeByEvent[ev.type] || 'system', title: ev.title || 'Kejadian pasar', text: ev.text || ev.effect || '',
      related: ev.listingId ? { kind: 'listing', id: ev.listingId } : ev.offerId ? { kind: 'special', id: ev.offerId } : ev.auctionId ? { kind: 'auction', id: ev.auctionId } : ev.itemUid ? { kind: 'item', id: ev.itemUid } : null,
    });
  }
  if ((report.offersReceived || []).length) {
    const totalOffers = report.offersReceived.length;
    const top = report.offersReceived[0];
    pushNotification(state, {
      type: 'offer', title: `${totalOffers} penawaran pembeli baru`,
      text: `${top.buyerName || 'Pembeli'} menawar ${top.itemName || 'barang'} sebesar ${formatShortIDR(top.amount)}${totalOffers > 1 ? `, plus ${totalOffers - 1} tawaran lain.` : '.'}`,
      related: top.listingId ? { kind: 'listing', id: top.listingId } : null,
    });
  }
  if ((report.deliveryArrivals || []).length) {
    pushNotification(state, { type: 'shipment', title: `${report.deliveryArrivals.length} barang tiba di inventaris`, text: report.deliveryArrivals.map(d => d.name).slice(0, 3).join(', ') + (report.deliveryArrivals.length > 3 ? ', ...' : ''), related: report.deliveryArrivals[0]?.uid ? { kind: 'item', id: report.deliveryArrivals[0].uid } : null });
  }
  for (const a of (report.auctionResults || [])) {
    if (a.won) pushNotification(state, { type: 'auction', title: 'Menangkan lelang', text: `${a.name} dimenangkan di ${formatShortIDR(a.bid || 0)} + premium. Barang dikirim besok.`, related: { kind: 'auction', id: a.auctionId } });
    else if (a.forfeited) pushNotification(state, { type: 'auction', title: 'Bid lelang gugur', text: `${a.name}: ${a.reason || 'dana tidak cukup saat lelang ditutup'}.`, related: { kind: 'auction', id: a.auctionId } });
  }
  for (const mv of (report.competitorMoves || []).slice(0, 3)) {
    pushNotification(state, { type: 'competitor', title: `Rival bergerak: ${mv.competitor}`, text: mv.text || '' });
  }
  for (const mv of (report.marketMoves || [])) {
    if (Math.abs(Number(mv.changePct) || 0) >= 1.8) {
      pushNotification(state, { type: 'market', title: `Harga ${mv.label} ${mv.changePct >= 0 ? 'naik' : 'turun'} ${Math.abs(mv.changePct).toFixed(1)}%`, text: `Indeks ${mv.label}: ${Number(mv.from).toFixed(3)} → ${Number(mv.to).toFixed(3)}.` });
    }
  }
  if (report.macro && Math.abs((report.macro?.inflation ?? 0) - (state.market.macro?.inflation ?? 0)) > 0) {
    // macro sudah diupdate di tickMarketBase
  }

  state.lastReport = report;
  return report;
}
