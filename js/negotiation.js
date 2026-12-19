// ============================================================
// SECOND CHANCE — Negotiation Engine 3.0
// Modul murni untuk obrolan bebas, kepribadian NPC, memori,
// bluf, walk-away, dan kesepakatan sebelum konfirmasi transaksi.
// ============================================================
import {
  SELLER_TYPES, BUYER_TYPES, SELLER_PERSONALITIES, BUYER_PERSONALITIES, RELATIONSHIP_STAGES,
  CONDITION_LABELS, DAY_END, TEMPLATE_BY_ID, getHub,
} from './data.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const roundTo = (n, step = 1000) => Math.max(0, Math.round((Number(n) || 0) / step) * step);
function uid(prefix = 'id') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
function slug(v) {
  return String(v || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'x';
}
function fmtIDR(n) {
  return 'Rp' + Math.round(Number(n) || 0).toLocaleString('id-ID');
}
function priceStep(price) {
  if (price < 500000) return 5000;
  if (price < 2000000) return 10000;
  if (price < 10000000) return 50000;
  if (price < 100000000) return 250000;
  return 1000000;
}
function normalizeText(t) {
  return ' ' + String(t || '').toLowerCase().replace(/[^\p{L}\p{N}.,\s?%-]/gu, ' ').replace(/\s+/g, ' ').trim() + ' ';
}
function itemNameForListing(listing) {
  const t = TEMPLATE_BY_ID[listing.templateId];
  return t ? `${t.brand} ${t.model}` : (listing.itemName || 'Barang');
}
function listingExpiredForOffer(state, offer) {
  return offer.expiresDay < state.day || (offer.expiresDay === state.day && state.clock >= DAY_END);
}
function findMarketListing(state, id) {
  return (state.marketListings || []).find((l) => l.id === id)
    || (state.listings || []).find((l) => l.id === id) || null;
}
function pushMsg(history, msg) {
  if (!Array.isArray(history)) history = [];
  history.push(msg);
  if (history.length > 140) history.splice(0, history.length - 140);
  return history;
}

// ---------------- ANGKA & INTENSI PESAN ----------------
export function parseOfferAmount(text) {
  const s = String(text || '').toLowerCase().replace(/rp\.?\s*/g, ' ').replace(/\u00a0/g, ' ');
  const cands = [];
  const unitRe = /(\d+(?:[.,]\d+)?)\s*(juta|jt|miliar|milyar|ribu|rb|k)\b/g;
  let m;
  while ((m = unitRe.exec(s))) {
    let num = m[1];
    if (num.includes(',') && !num.includes('.')) num = num.replace(',', '.');
    const val = Number.parseFloat(num);
    if (!Number.isFinite(val)) continue;
    const unit = m[2];
    const mult = (unit === 'juta' || unit === 'jt') ? 1000000
      : (unit === 'miliar' || unit === 'milyar') ? 1000000000 : 1000;
    const amount = roundTo(val * mult, 1000);
    if (amount >= 10000) {
      cands.push({
        amount, index: m.index, raw: m[0],
        before: s.slice(Math.max(0, m.index - 26), m.index),
        after: s.slice(unitRe.lastIndex, unitRe.lastIndex + 20),
      });
    }
  }
  const plainRe = /(?:^|[^\d])(\d{1,3}(?:[.,]\d{3})+|\d{4,})(?!\d)/g;
  while ((m = plainRe.exec(s))) {
    const raw = m[1];
    const digits = raw.replace(/[.,]/g, '');
    const amount = roundTo(Number(digits), 1000);
    if (amount >= 10000) {
      const start = m.index + (m[0].length - raw.length);
      cands.push({
        amount, index: start, raw,
        before: s.slice(Math.max(0, start - 26), start),
        after: s.slice(start + raw.length, start + raw.length + 20),
      });
    }
  }
  if (!cands.length) return null;
  const scored = cands.map((c) => {
    let score = 0;
    if (/(tawar|menawar|nawar|bisa|jadi|ambil|bayar|kasih|deh|nego|penawaran|offer|harga|rp)\s*$/.test(c.before)) score += 3;
    if (/^\s*(ya|deh|dong|kah|bisa|gak|nggak|ga|kan|\?)/.test(c.after)) score += 2;
    if (/(pasaran|pasar|toko lain|tempat lain|di sana|awal|semula|asli|baru|retail|lainnya|bandingkan|sebelumnya)\b/.test(c.before + ' ' + c.after)) score -= 3;
    if (/^(ya|deh|dong|kan)\b/.test(c.after.trim())) score += 1;
    return { ...c, score: score + c.index * 0.001 };
  }).sort((a, b) => b.score - a.score);
  return scored[0].amount;
}

function classifyMessage(text) {
  const t = normalizeText(text);
  const has = (re) => re.test(t);
  const negAccept = has(/\b(tidak setuju|gak setuju|nggak setuju|ga setuju|belum setuju|jangan|batal|tidak jadi|gak jadi|nggak jadi|ga jadi|mundur)\b/);
  const askBest = has(/\b(harga terbaik|harga paling murah|harga pas|bisa turun|diskon|nego|nawar|kurang|potong|turunin|turun|harga final|fix harga|harga fix|terakhir)\b/);
  const isQuestion = /\?\s*$/.test(String(text || '').trim())
    || has(/\b(berapa|gimana|bagaimana|apakah|kah|bisa nggak|boleh nggak|gak sih|nggak sih)\b/);
  const strongAccept = has(/\b(deal|sepakat|setuju|oke|ok|okey|baiklah|sip|gas|mantap|fix|beres|lanjut)\b/);
  return {
    amount: parseOfferAmount(text),
    accept: !negAccept && !isQuestion && (strongAccept || (!askBest && has(/\b(saya )?(ambil|terima|boleh|iya|langsung|jadi)\b/))),
    walk: has(/\b(batal|tidak jadi|gak jadi|nggak jadi|ga jadi|mundur|skip|tinggalkan|bye|dadah|sudah tidak|tidak minat|gak minat|ga minat|cari yang lain|cari lain|pembatalan|ga usah|gak usah|nggak usah|tidak usah)\b/),
    bluff: has(/\b(toko lain|tempat lain|penjual lain|marketplace lain|lebih murah di|ada yang (jual|nawar|minat)|banyak yang (jual|minat|nawar|cari)|sudah cek|sudah bandingkan|bandingkan|harga pasaran|harga pasar|di sana lebih murah|pembeli lain|sebelah|kompetitor)\b/),
    sellerBluff: has(/\b(ada pembeli lain|sudah ada yang (nawar|minat|lihat)|banyak yang (minat|nawar|cari)|besok (harga )?naik|harga (akan |bakal )?naik|jangan sampai kehabisan|barang laku|peminat banyak|langka|susah dicari|mumpung)\b/),
    praise: has(/\b(bagus|keren|suka|cocok|langka|orisinil|original|mulus|terawat|koleksi|menarik|apresiasi|paham|ngerti|sayang|respect|salut|rajin|rapi)\b/),
    insult: has(/\b(mahal banget|kemahalan|ngawur|gila|gak masuk akal|tidak masuk akal|parah|murahan|bohong|tipu|penipu|jelek banget|ampas|ogah|ngaco|kebangetan)\b/),
    urgency: has(/\b(cepat|hari ini|sekarang|langsung|tunai|cash|segera|buru|buru-buru|malam ini|pagi ini)\b/),
    conditionQ: has(/\b(kondisi|minus|lecet|rusak|ori|asli|autentik|lengkap|box|dus|dokumen|pajak|stnk|garansi|servis|bekas|pemakaian|kualitas|fungsi|normal)\b/),
    availableQ: has(/\b(masih ada|masih tersedia|tersedia|ready|masih jual|masih dijual|stok)\b/),
    shippingQ: has(/\b(kirim|ongkir|ambil sendiri|pickup|ketemu|cod|ketemuan|alamat)\b/),
    askBest,
    greeting: has(/\b(halo|hai|hi|pagi|siang|sore|malam|assalam|permisi|bro|bang|pak|bu|mas|mbak|kak)\b/),
    value: has(/\b(harga pasaran|nilai pasar|harga toko|retail|modal|untung|rugi|margin|harga segini|murah|mahal)\b/),
  };
}

// ---------------- MEMORI NPC & RELASI ----------------
export function ensureMemoryStore(state) {
  if (!state.npcMemory || typeof state.npcMemory !== 'object' || Array.isArray(state.npcMemory)) state.npcMemory = {};
  return state.npcMemory;
}

function memoryKeyFor(mem) { return `${mem.kind}:${mem.id}`; }

function ensureMemory(state, { kind, id, name, typeKey, personalityKey }) {
  const store = ensureMemoryStore(state);
  const key = `${kind}:${id}`;
  let mem = store[key];
  if (!mem) {
    mem = store[key] = {
      id, kind, name: name || '', typeKey: typeKey || '', personalityKey: personalityKey || '',
      trust: kind === 'seller' ? 38 : 42,
      interactions: 0, deals: 0, walkaways: 0,
      lastDay: 0, lastOutcome: null, history: [], notes: [],
    };
  }
  if (name) mem.name = name;
  if (typeKey) mem.typeKey = typeKey;
  if (personalityKey) mem.personalityKey = personalityKey;
  if (!Array.isArray(mem.history)) mem.history = [];
  if (!Array.isArray(mem.notes)) mem.notes = [];
  mem.trust = clamp(Number(mem.trust) || 0, 0, 100);
  mem.interactions = Number(mem.interactions) || 0;
  mem.deals = Number(mem.deals) || 0;
  mem.walkaways = Number(mem.walkaways) || 0;
  return mem;
}

export function relationshipStageFor(mem) {
  const stages = RELATIONSHIP_STAGES || [];
  let stage = stages[0] || { key: 'first_contact', label: 'First Contact', labelId: 'Kontak Pertama', minDeals: 0, minTrust: 0, minInteractions: 0 };
  if (!mem) return stage;
  for (const st of stages) {
    if ((mem.deals || 0) >= (st.minDeals || 0)
      && (mem.trust || 0) >= (st.minTrust || 0)
      && (mem.interactions || 0) >= (st.minInteractions || 0)) stage = st;
  }
  return stage;
}

function stageIndex(stage) {
  return Math.max(0, (RELATIONSHIP_STAGES || []).findIndex((s) => s.key === stage.key));
}

export function relationshipInfo(state, { kind, id }) {
  const store = ensureMemoryStore(state);
  const mem = id ? store[`${kind}:${id}`] : null;
  const stage = relationshipStageFor(mem);
  return {
    stageKey: stage.key, label: stage.label, labelId: stage.labelId,
    trust: mem ? mem.trust : 0, deals: mem ? mem.deals : 0, interactions: mem ? mem.interactions : 0,
  };
}

function touchMemory(state, mem, { trust = 0, interaction = false, outcome = null, listingId = null, itemName = '', price = null, deal = false, walkaway = false } = {}) {
  if (interaction) mem.interactions = (mem.interactions || 0) + 1;
  if (trust) mem.trust = clamp((mem.trust || 0) + trust, 0, 100);
  if (deal) mem.deals = (mem.deals || 0) + 1;
  if (walkaway) mem.walkaways = (mem.walkaways || 0) + 1;
  if (outcome) {
    mem.lastOutcome = outcome;
    mem.lastDay = state.day;
    mem.history.unshift({
      day: state.day, outcome, listingId, itemName, price,
      dayLabel: `Hari ${state.day}`,
    });
    if (mem.history.length > 15) mem.history.length = 15;
  }
  return mem;
}

// ---------------- PROFIL KEPRIBADIAN ----------------
function sellerProfile(seller) {
  const typeDef = SELLER_TYPES[seller?.type] || SELLER_TYPES.market_aware;
  const key = typeDef.personalityKey || 'firm';
  const def = SELLER_PERSONALITIES[key] || SELLER_PERSONALITIES.firm;
  return { key, def, typeDef };
}
function buyerProfile(offer) {
  const typeDef = BUYER_TYPES[offer?.type] || BUYER_TYPES.retail;
  const key = offer?.personalityKey || typeDef.personalityKey || 'casual_shopper';
  const def = BUYER_PERSONALITIES[key] || BUYER_PERSONALITIES.casual_shopper;
  return { key, def, typeDef };
}
export function sellerPersonalityInfo(seller) {
  const p = sellerProfile(seller);
  return { key: p.key, label: p.def.label, desc: p.def.desc, typeLabel: p.typeDef.label };
}
export function buyerPersonalityInfo(offer) {
  const p = buyerProfile(offer);
  return { key: p.key, label: p.def.label, desc: p.def.desc, typeLabel: p.typeDef.label };
}
export function offerPersonalityKey(offer) {
  return buyerProfile(offer).key;
}

function personalityLine(profile, history, speaker) {
  const lines = profile?.def?.lines || [];
  if (!lines.length) return '';
  const count = (history || []).filter((h) => h.from === speaker && h.kind !== 'system' && h.kind !== 'offer').length;
  return lines[count % lines.length];
}

// ============================================================
// SISI PEMBELI: NEGOSIASI DENGAN PENJUAL (listing.negotiation)
// ============================================================
function computeSellerReservation(state, listing) {
  const seller = listing.seller || {};
  const min = Number(seller.minAccept) || Math.max(1000, roundTo((listing.askingPrice || 0) * 0.85, priceStep(listing.askingPrice || 10000)));
  const step = priceStep(min);
  let floor = min;
  if ((state.player?.level || 1) >= 2) floor = Math.min(floor, min * 0.975);
  const repDiscount = clamp(((state.player?.rep?.business || 0) / 100) * 0.02, 0, 0.02);
  floor = Math.min(floor, min * (1 - repDiscount));
  const rounded = roundTo(floor, step);
  return Math.max(step, rounded <= min ? rounded : Math.floor(floor / step) * step);
}

export function upgradeSellerNegotiation(state, listing) {
  const neg = listing.negotiation;
  if (!neg) return null;
  const seller = listing.seller || {};
  if (!seller.id) seller.id = uid('npc');
  const profile = sellerProfile(seller);
  const mem = ensureMemory(state, {
    kind: 'seller', id: seller.id, name: seller.name || 'Penjual',
    typeKey: seller.type, personalityKey: profile.key,
  });
  if (neg.engine !== 3) {
    neg.engine = 3;
    neg.side = 'buy';
    neg.npcKey = seller.id;
    neg.memoryKey = memoryKeyFor(mem);
    neg.personalityKey = profile.key;
    neg.reservation = Number(neg.reservation) || computeSellerReservation(state, listing);
    neg.initialAsk = Number(neg.initialAsk) || listing.askingPrice;
    neg.currentAsk = Number(neg.currentAsk) || listing.askingPrice;
    const fallbackPatience = clamp((profile.typeDef.patience || 3) + (profile.def.patienceMod || 0) + (mem.deals >= 2 ? 1 : 0), 2, 8);
    neg.patienceMax = Number(neg.patienceMax) || fallbackPatience;
    neg.patienceLeft = Number.isFinite(Number(neg.patienceLeft)) ? Number(neg.patienceLeft) : neg.patienceMax;
    neg.trust = Number.isFinite(Number(neg.trust)) ? Number(neg.trust) : mem.trust;
    neg.mood = neg.mood || 'neutral';
    neg.bluffAttempts = Number(neg.bluffAttempts) || 0;
    neg.bluffCaught = Number(neg.bluffCaught) || 0;
    neg.insultCount = Number(neg.insultCount) || 0;
    neg.holdStreak = Number(neg.holdStreak) || 0;
    neg.round = Number(neg.round) || 0;
    neg.lastOffer = neg.lastOffer ?? null;
    neg.agreedPrice = neg.agreedPrice ?? (neg.status === 'accepted' ? neg.finalPrice : null);
    if (!Array.isArray(neg.history) || !neg.history.length) {
      neg.history = [{
        from: 'seller', kind: 'chat', amount: listing.askingPrice,
        text: `Halo, ini ${seller.name}. Barangnya masih ada, harga ${fmtIDR(listing.askingPrice)}.`,
        day: state.day, clock: state.clock,
      }];
    } else {
      for (const h of neg.history) {
        if (!h.from) h.from = 'seller';
        if (!h.kind) h.kind = h.from === 'system' ? 'system' : (h.amount ? 'offer' : 'chat');
      }
    }
  } else {
    neg.npcKey = neg.npcKey || seller.id;
    neg.memoryKey = neg.memoryKey || memoryKeyFor(mem);
    neg.personalityKey = neg.personalityKey || profile.key;
    if (!neg.reservation) neg.reservation = computeSellerReservation(state, listing);
    if (!Array.isArray(neg.history)) neg.history = [];
  }
  return { neg, mem, profile };
}

export function openSellerNegotiation(state, listingId) {
  const listing = findMarketListing(state, listingId);
  if (!listing) return { ok: false, error: 'Listing tidak ditemukan.' };
  if (listing.negotiation) {
    upgradeSellerNegotiation(state, listing);
    const neg = listing.negotiation;
    if (neg.status === 'left') {
      neg.status = 'open';
      neg.patienceLeft = Math.max(1, neg.patienceMax || 2);
      pushMsg(neg.history, {
        from: 'system', kind: 'system',
        text: 'Negosiasi dibuka lagi. Penjual kembali bersedia mendengar tawaran.',
        day: state.day, clock: state.clock,
      });
    }
    return { ok: true, negotiation: neg };
  }
  const seller = listing.seller || {};
  if (!seller.id) seller.id = uid('npc');
  const profile = sellerProfile(seller);
  const mem = ensureMemory(state, {
    kind: 'seller', id: seller.id, name: seller.name || 'Penjual',
    typeKey: seller.type, personalityKey: profile.key,
  });
  const stage = relationshipStageFor(mem);
  const patienceMax = clamp((profile.typeDef.patience || 3) + (profile.def.patienceMod || 0) + (mem.deals >= 2 ? 1 : 0), 2, 8);
  const reservation = computeSellerReservation(state, listing);
  const itemName = itemNameForListing(listing);
  const hub = getHub(listing.hubId);
  const firstLine = personalityLine(profile, [], 'seller');
  let greeting = `Halo, ini ${seller.name}. ${itemName} masih ada di ${hub.short}, harga ${fmtIDR(listing.askingPrice)}. ${firstLine}`;
  if ((mem.interactions || 0) > 0) {
    greeting += mem.deals > 0
      ? ` Kita sudah pernah transaksi (${stage.labelId}); kamu pelanggan yang saya kenal, jadi mari kita cari angka yang enak.`
      : ` Kita pernah ngobrol sebelumnya (${stage.labelId}); saya masih ingat.`;
  }
  const history = [
    { from: 'seller', kind: 'chat', text: greeting, day: state.day, clock: state.clock },
    {
      from: 'system', kind: 'system',
      text: 'Ketik pesan bebas atau sebutkan harga. Kesepakatan harga belum mengubah uang atau stok sampai kamu konfirmasi pembelian.',
      day: state.day, clock: state.clock,
    },
  ];
  listing.negotiation = {
    engine: 3, side: 'buy', status: 'open',
    npcKey: seller.id, memoryKey: memoryKeyFor(mem), personalityKey: profile.key,
    round: 0, initialAsk: listing.askingPrice, currentAsk: listing.askingPrice,
    reservation,
    patienceLeft: patienceMax, patienceMax,
    trust: mem.trust, mood: 'neutral',
    bluffAttempts: 0, bluffCaught: 0, insultCount: 0, holdStreak: 0,
    lastOffer: null, agreedPrice: null, finalPrice: null,
    history,
    createdAt: { day: state.day, clock: state.clock },
  };
  return { ok: true, negotiation: listing.negotiation };
}

function sellerReplyInto(history, state, from, text, extra = {}) {
  const msg = { from, text, day: state.day, clock: state.clock, kind: 'chat', ...extra };
  pushMsg(history, msg);
  return msg;
}

function ensureSellerTime(state, minutes) {
  if (state.clock + minutes > DAY_END) return false;
  state.clock = Math.min(DAY_END, state.clock + minutes);
  return true;
}

function sellerContextReply(listing, profile, intents) {
  const t = TEMPLATE_BY_ID[listing.templateId];
  const cond = CONDITION_LABELS[listing.condition] || listing.condition || 'apa adanya';
  const hub = getHub(listing.hubId);
  const completeness = listing.completeness >= 0.8 ? 'lengkap' : listing.completeness >= 0.5 ? 'cukup lengkap' : 'apa adanya';
  const authentic = listing.authenticity === 'counterfeit' ? 'saya jual apa adanya' : listing.authenticity === 'modified' ? 'pernah dimodifikasi' : 'asli';
  if (intents.availableQ) return `Masih ada kok. ${t ? `${t.brand} ${t.model}` : itemNameForListing(listing)} siap dilihat atau dikirim dari ${hub.short}.`;
  if (intents.shippingQ) return `Bisa kirim kurir atau ambil sendiri di ${hub.short}. Ongkir dan pilihan pengambilan dihitung saat konfirmasi pembelian.`;
  if (intents.conditionQ) {
    return `Kondisinya ${cond}, kelengkapan ${completeness}, dan statusnya ${authentic}. Kalau mau lebih yakin, silakan inspeksi dulu sebelum bayar.`;
  }
  if (intents.value && !intents.askBest) {
    return `Harga ${fmtIDR(listing.negotiation?.currentAsk || listing.askingPrice)} sudah saya pasang dengan mempertimbangkan kondisi dan pasaran. Kalau serius, ajukan angka yang masuk.`;
  }
  if (intents.askBest) {
    return `Harga sekarang ${fmtIDR(listing.negotiation?.currentAsk || listing.askingPrice)}. Saya belum bisa bilang harga terbawah sebelum lihat penawaranmu; sebut saja angkanya.`;
  }
  if (intents.praise) {
    return profile.def.emotional > 0.6
      ? 'Terima kasih, saya memang sayang barang ini. Kalau kamu paham nilainya, kita bisa bicara harga yang pantas.'
      : 'Terima kasih apresiasinya. Kalau cocok, kita bisa bicarakan harga yang masuk akal.';
  }
  if (intents.urgency) {
    return profile.def.need > 0.6
      ? 'Saya juga ingin cepat selesai kalau harganya masuk. Sebutkan penawaran terbaikmu.'
      : 'Waktu bukan masalah buat saya. Harga tetap harus masuk.';
  }
  if (intents.greeting) return `Halo juga. Silakan tanya kondisi barangnya atau ajukan harga yang kamu pikir wajar.`;
  return `Baik, saya dengar. Kalau ada angka yang mau diajukan, sebutkan saja; kalau cuma tanya, saya bantu jawab soal barangnya.`;
}

function finishSellerAgreement(state, listing, neg, mem, price, reply) {
  neg.status = 'accepted';
  neg.agreedPrice = price;
  neg.finalPrice = price;
  neg.currentAsk = price;
  neg.mood = 'warm';
  sellerReplyInto(neg.history, state, 'seller', reply, { kind: 'offer', amount: price });
  sellerReplyInto(neg.history, state, 'system', `Kesepakatan harga ${fmtIDR(price)}. Uang dan stok belum berubah; konfirmasi pembelian untuk menyelesaikan transaksi.`, { kind: 'system' });
  touchMemory(state, mem, { trust: 2, outcome: 'agreed', listingId: listing.id, itemName: itemNameForListing(listing), price });
  neg.trust = mem.trust;
}

function finishSellerFinal(state, listing, neg, mem, price, reply) {
  neg.status = 'final';
  neg.finalPrice = price;
  neg.currentAsk = price;
  neg.mood = 'firm';
  sellerReplyInto(neg.history, state, 'seller', reply, { kind: 'offer', amount: price });
  sellerReplyInto(neg.history, state, 'system', `Harga final penjual ${fmtIDR(price)}. Tidak ada penurunan lagi; putuskan beli atau tinggalkan.`, { kind: 'system' });
  touchMemory(state, mem, { outcome: 'final', listingId: listing.id, itemName: itemNameForListing(listing), price });
}

function finishSellerWalked(state, listing, neg, mem, reply) {
  neg.status = 'walked';
  neg.mood = 'angry';
  sellerReplyInto(neg.history, state, 'seller', reply, { kind: 'chat' });
  sellerReplyInto(neg.history, state, 'system', 'Penjual mundur dari negosiasi. Listing tetap ada di pasar dengan harga awal; tidak ada transaksi yang tercatat.', { kind: 'system' });
  touchMemory(state, mem, { trust: -4, outcome: 'walked', walkaway: true, listingId: listing.id, itemName: itemNameForListing(listing) });
  neg.trust = mem.trust;
}

export function makeSellerOffer(state, listingId, rawAmount) {
  return processSellerMessage(state, listingId, `Saya tawar ${fmtIDR(rawAmount)}.`, {
    structuredAmount: rawAmount, isStructured: true, minutes: 10,
  });
}

export function sellerChat(state, listingId, text) {
  return processSellerMessage(state, listingId, text, { minutes: 5 });
}

function processSellerMessage(state, listingId, text, opts = {}) {
  const listing = findMarketListing(state, listingId);
  if (!listing) return { ok: false, error: 'Listing tidak ditemukan.' };
  if (!listing.negotiation) {
    const opened = openSellerNegotiation(state, listingId);
    if (!opened.ok) return opened;
  }
  const upgraded = upgradeSellerNegotiation(state, listing);
  const { neg, mem, profile } = upgraded;
  const pdef = profile.def;
  const cleanText = String(opts.isStructured ? '' : (text || '')).trim();
  if (!opts.isStructured && !cleanText) return { ok: false, error: 'Tulis pesan terlebih dahulu.' };
  if (cleanText.length > 600) return { ok: false, error: 'Pesan maksimal 600 karakter.' };
  if (['walked', 'left', 'completed'].includes(neg.status)) {
    if (neg.status === 'left') {
      // Buka lagi percakapan yang ditutup pembeli.
      neg.status = 'open';
      neg.patienceLeft = Math.max(1, neg.patienceLeft || 1);
    } else {
      return { ok: false, error: neg.status === 'walked' ? 'Penjual sudah mundur dari negosiasi ini.' : 'Negosiasi ini sudah selesai.' };
    }
  }
  if (neg.status === 'accepted') {
    return { ok: false, error: 'Deal harga sudah tercapai. Lanjutkan ke konfirmasi pembelian untuk menyelesaikan transaksi.' };
  }
  const minutes = opts.minutes || (opts.isStructured ? 10 : 5);
  if (!ensureSellerTime(state, minutes)) return { ok: false, error: `Waktu tidak cukup untuk negosiasi lagi hari ini (butuh ${minutes} menit).` };

  const intents = classifyMessage(cleanText || `Saya tawar ${fmtIDR(opts.structuredAmount)}.`);
  let amount = opts.isStructured ? roundTo(Number(opts.structuredAmount) || 0, 1000) : intents.amount;
  if (opts.isStructured) {
    if (amount < 10000) return { ok: false, error: 'Penawaran minimal Rp10.000.' };
  } else if (amount != null) {
    amount = Math.max(1000, roundTo(amount, 1000));
  }
  if (amount != null && amount < 10000) {
    return { ok: false, error: 'Sebutkan nominal tawaran minimal Rp10.000.' };
  }

  // Pemain masuk ke riwayat lebih dulu.
  const playerText = opts.isStructured ? `Saya tawar ${fmtIDR(amount)}.` : cleanText;
  sellerReplyInto(neg.history, state, 'buyer', playerText, {
    kind: amount != null ? 'offer' : 'chat', amount: amount != null ? amount : undefined,
  });
  touchMemory(state, mem, { interaction: true });
  let trustDelta = 0;
  let patienceCost = 0;
  let caughtBluff = false;
  const itemName = itemNameForListing(listing);
  const firstLine = personalityLine(profile, neg.history, 'seller');

  // Pemain pamit/mundur.
  if (intents.walk) {
    neg.status = 'left';
    sellerReplyInto(neg.history, state, 'seller', `Baik, kalau memang belum cocok saya tidak paksa. ${firstLine}`, { kind: 'chat' });
    sellerReplyInto(neg.history, state, 'system', 'Kamu menutup negosiasi. Tidak ada transaksi yang tercatat.', { kind: 'system' });
    touchMemory(state, mem, { outcome: 'left', listingId: listing.id, itemName });
    return { ok: true, result: 'left', negotiation: neg, message: 'Negosiasi ditutup.' };
  }

  // Harga final: tidak ada penurunan lagi.
  if (neg.status === 'final') {
    const finalPrice = Number(neg.finalPrice) || Number(neg.currentAsk) || listing.askingPrice;
    if ((intents.accept && amount == null) || (amount != null && amount >= finalPrice)) {
      finishSellerAgreement(state, listing, neg, mem, finalPrice, `Oke, sepakat di harga final ${fmtIDR(finalPrice)}. Saya kunci barangnya untukmu.`);
      return { ok: true, result: 'accepted', negotiation: neg, message: `Penjual setuju di ${fmtIDR(finalPrice)}.`, finalPrice };
    }
    if (amount != null && amount < finalPrice) {
      if (intents.insult || amount < finalPrice * 0.7) {
        touchMemory(state, mem, { trust: -3 });
        neg.trust = mem.trust;
      }
      const reply = `Harga sudah final di ${fmtIDR(finalPrice)}, tidak bisa turun lagi ke ${fmtIDR(amount)}. Mau ambil di harga itu atau tidak?`;
      sellerReplyInto(neg.history, state, 'seller', reply, { kind: 'offer', amount: finalPrice });
      return { ok: true, result: 'final', negotiation: neg, message: reply, finalPrice };
    }
    const reply = sellerContextReply(listing, profile, intents);
    sellerReplyInto(neg.history, state, 'seller', reply, { kind: 'chat' });
    return { ok: true, result: 'chat', negotiation: neg, message: reply };
  }

  // Ada tawaran angka.
  if (amount != null) {
    const currentAsk = Number(neg.currentAsk) || listing.askingPrice;
    const reservation = Number(neg.reservation) || currentAsk;
    neg.lastOffer = amount;
    neg.round = (neg.round || 0) + 1;

    if (amount >= currentAsk) {
      const deal = currentAsk;
      const reply = `Oke, deal di ${fmtIDR(deal)}. ${pdef.chase > 0.4 ? 'Saya kunci barangnya untukmu, jangan lama-lama ya.' : 'Barang saya kunci untukmu.'}`;
      finishSellerAgreement(state, listing, neg, mem, deal, reply);
      return { ok: true, result: 'accepted', negotiation: neg, message: `Penjual setuju di ${fmtIDR(deal)}.`, finalPrice: deal };
    }

    if (amount >= reservation) {
      const reply = `Masuk. Saya lepas di ${fmtIDR(amount)}. ${firstLine}`;
      finishSellerAgreement(state, listing, neg, mem, amount, reply);
      return { ok: true, result: 'accepted', negotiation: neg, message: `Penjual setuju di ${fmtIDR(amount)}.`, finalPrice: amount };
    }

    // Di bawah harga minimum: reaksi dipengaruhi kepribadian, trust, dan bluf.
    const lowball = amount < reservation * (pdef.lowball || 0.7);
    const rude = intents.insult;
    if (lowball) {
      patienceCost += 2;
      trustDelta -= 4;
      neg.insultCount = (neg.insultCount || 0) + 1;
    } else {
      patienceCost += 1;
    }
    if (rude) {
      patienceCost += 1;
      trustDelta -= 3;
      neg.insultCount = (neg.insultCount || 0) + 1;
    }
    if (intents.praise) trustDelta += 2;
    if (intents.urgency && pdef.need > 0.6) trustDelta += 1;

    if (intents.bluff) {
      neg.bluffAttempts = (neg.bluffAttempts || 0) + 1;
      const stage = relationshipStageFor(mem);
      const caughtChance = clamp(0.18 + (pdef.skill || 0.4) * 0.62 + (100 - mem.trust) / 320 - stageIndex(stage) * 0.035, 0.12, 0.9);
      caughtBluff = Math.random() < caughtChance;
      if (caughtBluff) {
        neg.bluffCaught = (neg.bluffCaught || 0) + 1;
        trustDelta -= 7;
        patienceCost += 1;
      }
    }

    neg.patienceLeft = Math.max(0, (Number(neg.patienceLeft) || 0) - patienceCost);
    touchMemory(state, mem, { trust: trustDelta });
    neg.trust = mem.trust;

    // Penjual mundur kalau dipermalukan atau kepercayaan habis.
    if (neg.trust <= 15 || (neg.insultCount >= 2 && lowball) || (neg.bluffCaught >= 2 && neg.trust < 30)) {
      const walkLines = {
        desperate: 'Sudah, saya nggak enak dilanjut. Saya cari pembeli lain yang lebih serius.',
        firm: 'Cukup. Kalau harganya dianggap nggak masuk akal, silakan cari di tempat lain.',
        professional: 'Sepertinya obrolan ini nggak mengarah ke deal. Saya tutup negosiasinya.',
        emotional: 'Saya nggak suka cara negosiasinya. Barang ini saya simpan saja.',
        opportunistic: 'Kalau begitu saya tunggu pembeli lain. Terima kasih waktunya.',
        uninformed: 'Waduh, saya jadi bingung dan nggak nyaman. Saya batalkan saja dulu.',
        indecisive: 'Saya jadi ragu dan nggak enak hati. Sebaiknya saya pikirkan ulang sendiri dulu.',
      };
      const reply = (`${walkLines[profile.key] || 'Saya rasa kita nggak cocok. Saya tutup negosiasi ini.'} ${firstLine}`).trim();
      finishSellerWalked(state, listing, neg, mem, reply);
      return { ok: true, result: 'walked', negotiation: neg, message: 'Penjual mundur dari negosiasi.', walked: true };
    }

    if (neg.patienceLeft <= 0) {
      const finalPrice = Math.max(reservation, Math.min(currentAsk, roundTo(currentAsk - (currentAsk - reservation) * clamp((pdef.concession || 0.3) * 0.5, 0.08, 0.35), priceStep(currentAsk))));
      const price = Math.max(reservation, Math.min(currentAsk, finalPrice));
      const reply = lowball || rude
        ? `Ini sudah batas saya. Harga final ${fmtIDR(price)}; kalau nggak cocok silakan tinggalkan. ${firstLine}`
        : `Saya nggak bisa turun lebih jauh. Harga final ${fmtIDR(price)}, mau ambil atau tidak? ${firstLine}`;
      finishSellerFinal(state, listing, neg, mem, price, reply);
      return { ok: true, result: 'final', negotiation: neg, message: reply, finalPrice: price };
    }

    // Penjual tidak selalu langsung menurunkan harga.
    const stage = relationshipStageFor(mem);
    let counter = currentAsk;
    let held = false;
    if (caughtBluff) {
      held = true;
      counter = currentAsk;
    } else {
      const holdChance = clamp(
        0.34 - (pdef.concession || 0.25) * 0.3 + (lowball ? 0.24 : 0)
        - mem.trust / 320 + Math.max(0, 0.06 - stageIndex(stage) * 0.015)
        + (rude ? 0.12 : 0),
        0.03, 0.68,
      );
      if ((neg.holdStreak || 0) < 1 && Math.random() < holdChance) {
        held = true;
        counter = currentAsk;
      } else {
        const gap = Math.max(0, currentAsk - reservation);
        let factor = clamp(
          (pdef.concession || 0.3) * (0.72 + mem.trust / 150) * (1 + stageIndex(stage) * 0.04)
          + (intents.praise ? 0.03 : 0),
          0.08, 0.72,
        );
        if (lowball) factor *= 0.55;
        if (rude) factor *= 0.72;
        if (intents.urgency && pdef.need > 0.6) factor *= 1.12;
        counter = roundTo(currentAsk - gap * factor, priceStep(currentAsk));
        if (counter >= currentAsk) counter = Math.max(reservation, currentAsk - priceStep(currentAsk));
        if (counter <= amount) counter = Math.min(currentAsk, Math.max(reservation, amount + priceStep(currentAsk)));
        if (counter < reservation) counter = reservation;
        counter = Math.min(currentAsk, Math.max(reservation, counter));
        neg.holdStreak = 0;
      }
      if (held) neg.holdStreak = (neg.holdStreak || 0) + 1;
    }
    neg.currentAsk = counter;
    neg.mood = held || rude ? 'guarded' : 'neutral';

    let reply;
    if (caughtBluff) {
      reply = `Kalau memang ada yang lebih murah, silakan ambil di sana. Di sini harga saya tetap ${fmtIDR(counter)}. ${firstLine}`;
    } else if (held) {
      reply = lowball
        ? `Nawaran ${fmtIDR(amount)} terlalu jauh. Harga saya masih ${fmtIDR(counter)}. ${firstLine}`
        : `Belum bisa di ${fmtIDR(amount)}. Harga saya tetap ${fmtIDR(counter)}. ${firstLine}`;
    } else if (rude) {
      reply = `Nggak perlu kasar. Kalau mau serius, saya bisa di ${fmtIDR(counter)}. ${firstLine}`;
    } else {
      reply = `Belum bisa di ${fmtIDR(amount)}. Saya bisa di ${fmtIDR(counter)}. ${firstLine}`;
    }
    sellerReplyInto(neg.history, state, 'seller', reply, { kind: 'offer', amount: counter });
    return {
      ok: true, result: 'counter', negotiation: neg, counter, held,
      message: `Penjual menanggapi: ${fmtIDR(counter)}.`,
    };
  }

  // Tidak ada angka: obrolan biasa / tanya jawab.
  if (intents.bluff) {
    neg.bluffAttempts = (neg.bluffAttempts || 0) + 1;
    const stage = relationshipStageFor(mem);
    const caughtChance = clamp(0.18 + (pdef.skill || 0.4) * 0.62 + (100 - mem.trust) / 320 - stageIndex(stage) * 0.035, 0.12, 0.9);
    if (Math.random() < caughtChance) {
      neg.bluffCaught = (neg.bluffCaught || 0) + 1;
      touchMemory(state, mem, { trust: -5 });
      neg.patienceLeft = Math.max(0, (Number(neg.patienceLeft) || 0) - 1);
      neg.trust = mem.trust;
      if (neg.trust <= 15 || (neg.bluffCaught >= 2 && neg.trust < 30)) {
        finishSellerWalked(state, listing, neg, mem, `Sudah cukup gertakannya. Kalau di tempat lain lebih murah, silakan ke sana. ${firstLine}`);
        return { ok: true, result: 'walked', negotiation: neg, message: 'Penjual mundur dari negosiasi.', walked: true };
      }
      const reply = `Jangan main gertak ya. Saya tahu harga barang ini; harga saya tetap ${fmtIDR(neg.currentAsk)}. ${firstLine}`;
      sellerReplyInto(neg.history, state, 'seller', reply, { kind: 'chat' });
      return { ok: true, result: 'chat', negotiation: neg, message: reply };
    }
    const reply = `Kalau memang ada opsi lebih murah, silakan dipertimbangkan. Tapi untuk barang ini, harga saya ${fmtIDR(neg.currentAsk)}. ${firstLine}`;
    sellerReplyInto(neg.history, state, 'seller', reply, { kind: 'chat' });
    return { ok: true, result: 'chat', negotiation: neg, message: reply };
  }

  if (intents.accept) {
    const price = Number(neg.currentAsk) || listing.askingPrice;
    const reply = `Oke, sepakat di ${fmtIDR(price)}. Saya kunci barangnya untukmu.`;
    finishSellerAgreement(state, listing, neg, mem, price, reply);
    return { ok: true, result: 'accepted', negotiation: neg, message: `Penjual setuju di ${fmtIDR(price)}.`, finalPrice: price };
  }

  if (intents.insult) {
    touchMemory(state, mem, { trust: -3 });
    neg.trust = mem.trust;
    neg.patienceLeft = Math.max(0, (Number(neg.patienceLeft) || 0) - 1);
    if (neg.patienceLeft <= 0 || neg.trust <= 15) {
      const price = Math.max(Number(neg.reservation) || 0, Number(neg.currentAsk) || listing.askingPrice);
      finishSellerFinal(state, listing, neg, mem, price, `Kalau mau menawar, ajukan angka yang wajar. Harga final saya ${fmtIDR(price)}.`);
      return { ok: true, result: 'final', negotiation: neg, message: `Harga final ${fmtIDR(price)}.`, finalPrice: price };
    }
  } else if (intents.praise) {
    touchMemory(state, mem, { trust: 2 });
    neg.trust = mem.trust;
  }

  const reply = sellerContextReply(listing, profile, intents);
  sellerReplyInto(neg.history, state, 'seller', reply, { kind: 'chat' });
  return { ok: true, result: 'chat', negotiation: neg, message: reply };
}

export function recordSellerPurchase(state, listing, price) {
  if (!listing || !listing.seller) return;
  const seller = listing.seller;
  const profile = sellerProfile(seller);
  const mem = ensureMemory(state, {
    kind: 'seller', id: seller.id || `seller-${slug(seller.name)}`,
    name: seller.name, typeKey: seller.type, personalityKey: profile.key,
  });
  touchMemory(state, mem, {
    deal: true, trust: 5, outcome: 'deal', listingId: listing.id,
    itemName: itemNameForListing(listing), price,
  });
  if (listing.negotiation && listing.negotiation.engine === 3) {
    listing.negotiation.trust = mem.trust;
    listing.negotiation.status = 'completed';
  }
}

// ============================================================
// SISI PENJUAL: NEGOSIASI DENGAN PEMBELI (offer.negotiation)
// ============================================================
function buyerIdFor(offer) {
  const b = offer.buyer = offer.buyer || { name: 'Pembeli' };
  if (!b.id) b.id = `buyer-${slug(b.name || 'tamu')}`;
  return b.id;
}
function buyerNameFor(offer) { return offer.buyer?.name || 'Pembeli'; }
function itemNameForOffer(listing, offer) {
  return listing.itemName || offer.itemName || itemNameForListing(listing);
}

function buyerMemFor(state, offer, profile) {
  return ensureMemory(state, {
    kind: 'buyer', id: buyerIdFor(offer), name: buyerNameFor(offer),
    typeKey: offer.type, personalityKey: profile.key,
  });
}

export function attachBuyerNegotiation(state, listing, offer) {
  if (!offer) return null;
  const buyerId = buyerIdFor(offer);
  const profile = buyerProfile(offer);
  offer.personalityKey = profile.key;
  const mem = buyerMemFor(state, offer, profile);
  if (offer.negotiation && offer.negotiation.engine === 3) {
    const neg = offer.negotiation;
    neg.npcKey = neg.npcKey || buyerId;
    neg.memoryKey = neg.memoryKey || memoryKeyFor(mem);
    neg.personalityKey = neg.personalityKey || profile.key;
    if (!neg.reservation) neg.reservation = Number(offer.maxPay) || Number(offer.amount) || 0;
    if (!neg.currentOffer) neg.currentOffer = Number(offer.amount) || 0;
    if (!Array.isArray(neg.history)) neg.history = [];
    return neg;
  }
  const patienceMax = clamp((profile.typeDef.patience || 2) + (profile.def.patienceMod || 0) + (mem.deals >= 2 ? 1 : 0), 1, 6);
  const rawHistory = offer.negotiation?.history || offer.history || [];
  const history = rawHistory.map((h) => ({
    from: h.from === 'seller' ? 'seller' : h.from === 'system' ? 'system' : 'buyer',
    kind: h.kind || (h.amount ? 'offer' : (h.from === 'system' ? 'system' : 'chat')),
    text: h.text || '', amount: h.amount, day: h.day ?? offer.day ?? state.day, clock: h.clock ?? state.clock,
  }));
  if (!history.length) {
    history.push({
      from: 'buyer', kind: 'offer', amount: Number(offer.amount) || 0,
      text: offer.message || 'Saya tertarik dengan barang ini, bisa dibicarakan harganya?',
      day: offer.day ?? state.day, clock: state.clock,
    });
  }
  const mapped = offer.status === 'pending' ? 'open'
    : offer.status === 'accepted' ? 'completed'
      : offer.status === 'rejected' ? (offer.walked ? 'walked' : 'rejected')
        : offer.status;
  const neg = offer.negotiation = {
    engine: 3, side: 'sell', status: mapped,
    npcKey: buyerId, memoryKey: memoryKeyFor(mem), personalityKey: profile.key,
    listingId: listing.id, itemName: itemNameForOffer(listing, offer),
    initialAsk: Number(listing.price) || 0, currentAsk: Number(listing.price) || 0,
    initialOffer: Number(offer.amount) || 0, currentOffer: Number(offer.amount) || 0,
    reservation: Number(offer.maxPay) || Number(offer.amount) || 0,
    patienceLeft: patienceMax, patienceMax,
    trust: mem.trust, mood: 'neutral',
    bluffAttempts: 0, bluffCaught: 0, insultCount: 0, holdStreak: 0,
    lastSellerCounter: null, dealPrice: offer.dealPrice ?? (offer.status === 'accepted' ? offer.amount : null),
    round: 0, history,
    createdAt: { day: state.day, clock: state.clock },
  };
  if ((mem.interactions || 0) > 0 && mem.deals > 0) {
    history.unshift({
      from: 'system', kind: 'system',
      text: `Kamu sudah pernah bertransaksi dengan ${buyerNameFor(offer)} (${relationshipStageFor(mem).labelId}).`,
      day: state.day, clock: state.clock,
    });
  }
  return neg;
}

export function upgradeBuyerNegotiation(state, listingId, offerId) {
  const listing = (state.listings || []).find((l) => l.id === listingId);
  if (!listing) return { ok: false, error: 'Listing aktif tidak ditemukan.' };
  const offer = (listing.offers || []).find((o) => o.id === offerId);
  if (!offer) return { ok: false, error: 'Penawaran pembeli tidak ditemukan.' };
  const neg = attachBuyerNegotiation(state, listing, offer);
  return { ok: true, listing, offer, negotiation: neg };
}

function pushBuyerMsg(offer, neg, state, from, text, extra = {}) {
  const msg = { from, kind: 'chat', day: state.day, clock: state.clock, text: String(text || ''), ...extra };
  pushMsg(neg.history, msg);
  if (!Array.isArray(offer.history)) offer.history = [];
  offer.history.push({ from: msg.from, kind: msg.kind, text: msg.text, amount: msg.amount, day: msg.day, clock: msg.clock });
  if (offer.history.length > 90) offer.history.splice(0, offer.history.length - 90);
  if (from === 'buyer' && msg.kind !== 'system') offer.message = msg.text;
  return msg;
}

function buyerSys(offer, neg, state, text) {
  return pushBuyerMsg(offer, neg, state, 'system', text, { kind: 'system' });
}

function syncBuyerTrust(neg, mem) {
  neg.trust = Number(mem.trust) || 0;
  if (neg.trust <= 0) neg.trust = 1;
}

function buyerLine(profile, neg, offer) {
  const line = personalityLine(profile, neg.history, 'buyer');
  if (line) return line;
  const fallback = profile.def.lines || [];
  if (!fallback.length) return '';
  const count = (offer.negotiation?.round || 0) + (neg.history || []).length;
  return fallback[count % fallback.length];
}

function buyerContextReply(listing, profile, offer, neg, intents) {
  const line = buyerLine(profile, neg, offer);
  const name = itemNameForOffer(listing, offer);
  if (intents.conditionQ) return `Saya sudah baca deskripsi ${name}, tapi saya perlu yakin kondisinya sesuai sebelum bayar.`;
  if (intents.shippingQ) return `Pengiriman atau ambil sendiri sama-sama bisa dibicarakan. Yang penting harga akhirnya cocok dulu.`;
  if (intents.availableQ) return `Saya lihat listing ${name} masih aktif, makanya saya kirim tawaran.`;
  if (intents.askBest) return `Penawaran saya sekarang ${fmtIDR(neg.currentOffer)}. Kalau harganya bisa masuk, saya siap lanjut.`;
  if (intents.value) {
    if (profile.key === 'professional_reseller') return 'Saya hitung ulang margin setelah fee dan biaya. Angka sekarang belum memberi ruang yang cukup buat saya.';
    return `Saya mempertimbangkan harga pasaran dan kondisi ${name}. Penawaran saya tetap ${fmtIDR(neg.currentOffer)}.`;
  }
  if (intents.praise) {
    return profile.def.emotional > 0.6
      ? `Terima kasih, saya memang suka ${name} ini. Kalau kita sama-sama cocok, saya senang lanjut. ${line}`.trim()
      : `Terima kasih. Saya memang cari ${name} yang sesuai kebutuhan. ${line}`.trim();
  }
  if (intents.urgency) {
    return profile.def.need > 0.6
      ? `Saya ingin cepat selesai kalau harganya pas. Tawaran saya ${fmtIDR(neg.currentOffer)}. ${line}`.trim()
      : `Saya nggak buru-buru. Harga harus masuk dulu sebelum saya lanjut. ${line}`.trim();
  }
  if (intents.greeting) return `Halo juga, terima kasih sudah membalas. Saya masih minat di ${name} dengan tawaran ${fmtIDR(neg.currentOffer)}. ${line}`.trim();
  return `Baik, saya dengar. Untuk ${name}, tawaran saya ${fmtIDR(neg.currentOffer)}. Kalau ada angka yang lebih pas, silakan sebutkan. ${line}`.trim();
}

function finishBuyerAgreed(state, listing, offer, neg, mem, price, reply) {
  neg.status = 'agreed';
  neg.currentOffer = price;
  neg.dealPrice = price;
  neg.mood = 'warm';
  offer.status = 'agreed';
  offer.amount = price;
  offer.dealPrice = price;
  pushBuyerMsg(offer, neg, state, 'buyer', reply, { kind: 'offer', amount: price });
  buyerSys(offer, neg, state, `Kesepakatan harga ${fmtIDR(price)}. Saldo, stok, dan biaya belum berubah; konfirmasi penjualan untuk menyelesaikan transaksi.`);
  touchMemory(state, mem, {
    trust: 2, outcome: 'agreed', listingId: listing.id,
    itemName: itemNameForOffer(listing, offer), price,
  });
  syncBuyerTrust(neg, mem);
  return {
    ok: true, result: 'agreed', agreed: true, offer, listing, negotiation: neg, price, finalPrice: price,
    message: `Pembeli setuju di ${fmtIDR(price)}. Konfirmasi penjualan untuk menyelesaikan transaksi.`,
  };
}

function buyerWalksAway(state, listing, offer, neg, mem, reply) {
  neg.status = 'walked';
  neg.mood = 'angry';
  offer.status = 'rejected';
  offer.walked = true;
  offer.closedDay = state.day;
  pushBuyerMsg(offer, neg, state, 'buyer', reply, { kind: 'chat' });
  buyerSys(offer, neg, state, 'Pembeli mundur dari negosiasi. Tidak ada uang atau stok yang berubah.');
  touchMemory(state, mem, {
    trust: -3, walkaway: true, outcome: 'walked', listingId: listing.id,
    itemName: itemNameForOffer(listing, offer),
  });
  state.stats.offersRejected++;
  state.daily.offersRejected = (state.daily.offersRejected || 0) + 1;
  syncBuyerTrust(neg, mem);
  return {
    ok: true, result: 'walked', walked: true, offer, listing, negotiation: neg,
    message: `${buyerNameFor(offer)} mundur dari negosiasi.`,
  };
}

function parseBuyerCounter(state, listing, offer, neg, mem, profile, counter, intents, bluffBoost = 0) {
  const pdef = profile.def || {};
  const stage = relationshipStageFor(mem);
  const current = Math.max(1000, Number(neg.currentOffer) || Number(offer.amount) || 0);
  const maxPay = Math.max(current, Number(neg.reservation) || Number(offer.maxPay) || current);
  const line = () => buyerLine(profile, neg, offer);
  const insult = !!intents.insult;
  const praise = !!intents.praise;
  if (insult) {
    neg.insultCount = (neg.insultCount || 0) + 1;
    touchMemory(state, mem, { trust: -4 });
  } else if (praise) {
    touchMemory(state, mem, { trust: 1 });
  }
  const patienceCost = (counter > maxPay * 1.25 ? 2 : 1) + (insult ? 1 : 0);
  neg.patienceLeft = Math.max(0, (Number(neg.patienceLeft) || 0) - patienceCost);
  neg.lastSellerCounter = counter;
  neg.round = (neg.round || 0) + 1;
  syncBuyerTrust(neg, mem);

  // Harga counter di bawah atau sama dengan tawaran pembeli: penjual menerima tawaran pembeli yang lebih tinggi.
  if (counter <= current) {
    return finishBuyerAgreed(state, listing, offer, neg, mem, current, `Setuju, saya ambil di ${fmtIDR(current)}. ${line()}`.trim());
  }

  const canAfford = counter <= maxPay;
  if (canAfford) {
    const headroom = Math.max(1, maxPay - current);
    const ratio = clamp((counter - current) / headroom, 0, 1.25);
    let acceptChance = 0.26 + (pdef.chase || 0.4) * 0.26 + (pdef.need || 0.4) * 0.2
      + (mem.trust / 100) * 0.16 + stageIndex(stage) * 0.025 - ratio * 0.3
      + bluffBoost + (praise ? 0.05 : 0) - (insult ? 0.24 : 0) + (intents.accept ? 0.12 : 0);
    if (counter <= current * 1.04) acceptChance += 0.28;
    if (ratio <= 0.35) acceptChance += 0.12;
    if (neg.patienceLeft <= 0) acceptChance -= 0.08;
    acceptChance = clamp(acceptChance, 0.06, 0.9);
    if (Math.random() < acceptChance) {
      const replies = {
        professional_reseller: `Masih tipis, tapi saya bisa terima di ${fmtIDR(counter)} asal cepat diproses.`,
        collector: `Baik, saya setuju di ${fmtIDR(counter)}. Pastikan barangnya sesuai deskripsi ya.`,
        luxury_buyer: `Oke, sepakat di ${fmtIDR(counter)}. Saya harap keaslian dan kondisinya benar-benar sesuai.`,
        budget_conscious: `Waduh, mepet banget, tapi saya usahakan di ${fmtIDR(counter)}.`,
        impulse_buyer: `Sip, saya suka barangnya! Deal di ${fmtIDR(counter)} ya.`,
        hard_negotiator: `Hmm, belum harga terbaikku, tapi oke saya ambil di ${fmtIDR(counter)}.`,
        casual_shopper: `Boleh juga, saya setuju di ${fmtIDR(counter)}.`,
      };
      const reply = `${replies[profile.key] || `Oke, saya setuju di ${fmtIDR(counter)}.`} ${line()}`.trim();
      return finishBuyerAgreed(state, listing, offer, neg, mem, counter, reply);
    }

    // Masih mau nego: naikkan penawaran tapi tetap di bawah counter dan di bawah plafon.
    const gap = maxPay - current;
    const factor = clamp((pdef.concession || 0.3) * (0.48 + mem.trust / 190) + (pdef.flexibility || 0.35) * 0.3 + bluffBoost, 0.08, 0.8);
    let nextOffer = roundTo(current + gap * factor, 1000);
    if (nextOffer <= current) nextOffer = Math.min(maxPay, current + 1000);
    if (nextOffer >= counter) nextOffer = Math.max(current + 1000, counter - priceStep(counter));
    if (nextOffer > maxPay) nextOffer = maxPay;
    if (nextOffer > current && nextOffer < counter) {
      offer.amount = nextOffer;
      neg.currentOffer = nextOffer;
      neg.mood = 'negotiating';
      const reply = nextOffer >= maxPay
        ? `Ini batas atas saya: ${fmtIDR(nextOffer)}. Kalau belum bisa, sayang banget. ${line()}`.trim()
        : `Saya naik ke ${fmtIDR(nextOffer)} ya. Itu masih belum bisa sampai ${fmtIDR(counter)}. ${line()}`.trim();
      pushBuyerMsg(offer, neg, state, 'buyer', reply, { kind: 'offer', amount: nextOffer });
      touchMemory(state, mem, { outcome: 'counter', listingId: listing.id, itemName: itemNameForOffer(listing, offer), price: nextOffer });
      return {
        ok: true, result: 'countered', offer, listing, negotiation: neg, counter: nextOffer,
        message: `Pembeli menaikkan tawaran ke ${fmtIDR(nextOffer)}.`,
      };
    }
    if (neg.patienceLeft <= 0 || mem.trust <= 18) {
      return buyerWalksAway(state, listing, offer, neg, mem, `Penawaran saya sudah mentok di ${fmtIDR(current)}. Kalau masih di ${fmtIDR(counter)}, saya cari yang lain dulu.`);
    }
    neg.mood = 'guarded';
    const reply = `Belum bisa naik ke ${fmtIDR(counter)}. Tawaran saya tetap ${fmtIDR(current)}. ${line()}`.trim();
    pushBuyerMsg(offer, neg, state, 'buyer', reply, { kind: 'offer', amount: current });
    return { ok: true, result: 'held', held: true, offer, listing, negotiation: neg, message: reply };
  }

  // Counter di atas plafon pembeli.
  const overshoot = counter / Math.max(1, maxPay);
  const canRaise = maxPay > current + 999;
  if (canRaise && neg.patienceLeft > 0 && overshoot <= 1.35 && mem.trust >= 24 && !insult) {
    const factor = clamp((pdef.concession || 0.3) * (0.58 + mem.trust / 175) + 0.16 + bluffBoost, 0.18, 0.92);
    let nextOffer = roundTo(current + (maxPay - current) * factor, 1000);
    nextOffer = Math.min(maxPay, Math.max(current + 1000, nextOffer));
    if (nextOffer > current) {
      offer.amount = nextOffer;
      neg.currentOffer = nextOffer;
      neg.mood = 'negotiating';
      const atCap = nextOffer >= maxPay;
      const reply = atCap
        ? `Saya naik sampai ${fmtIDR(nextOffer)}. Itu benar-benar batas saya; kalau masih kurang, saya nggak bisa lanjut. ${line()}`.trim()
        : `Saya naik ke ${fmtIDR(nextOffer)}. Harga ${fmtIDR(counter)} masih di atas kemampuan saya. ${line()}`.trim();
      pushBuyerMsg(offer, neg, state, 'buyer', reply, { kind: 'offer', amount: nextOffer });
      touchMemory(state, mem, { outcome: 'counter', listingId: listing.id, itemName: itemNameForOffer(listing, offer), price: nextOffer });
      return {
        ok: true, result: 'countered', offer, listing, negotiation: neg, counter: nextOffer,
        message: `Pembeli menaikkan tawaran ke ${fmtIDR(nextOffer)}.`,
      };
    }
  }

  const walkChance = clamp((pdef.walkRisk || 0.3) + (overshoot - 1) * 0.5 + (insult ? 0.22 : 0) + (mem.trust < 35 ? 0.15 : 0), 0.12, 0.96);
  if (neg.patienceLeft <= 0 || overshoot > 1.35 || neg.bluffCaught >= 2 || Math.random() < walkChance) {
    const forced = neg.patienceLeft <= 0 ? 'Kesabaran saya sudah habis.' : 'Harga itu terlalu jauh dari kemampuan saya.';
    return buyerWalksAway(state, listing, offer, neg, mem, `${forced} Maaf, saya mundur dari negosiasi ${fmtIDR(counter)}. ${line()}`.trim());
  }
  neg.mood = 'guarded';
  const reply = `Harga ${fmtIDR(counter)} masih di atas plafon saya. Tawaran saya tetap ${fmtIDR(current)}. ${line()}`.trim();
  pushBuyerMsg(offer, neg, state, 'buyer', reply, { kind: 'offer', amount: current });
  return { ok: true, result: 'held', held: true, offer, listing, negotiation: neg, message: reply };
}

function processBuyerMessage(state, listingId, offerId, text, opts = {}) {
  const listing = (state.listings || []).find((l) => l.id === listingId);
  if (!listing || listing.status !== 'active') return { ok: false, error: 'Listing aktif tidak ditemukan.' };
  const offer = (listing.offers || []).find((o) => o.id === offerId);
  if (!offer) return { ok: false, error: 'Penawaran pembeli tidak ditemukan.' };
  if (offer.status === 'agreed') return { ok: false, error: 'Harga sudah disepakati. Konfirmasi penjualan untuk menyelesaikan transaksi.' };
  if (offer.status !== 'pending') return { ok: false, error: 'Penawaran ini sudah tidak berlaku.' };
  if (listingExpiredForOffer(state, offer)) {
    offer.status = 'expired';
    if (offer.negotiation && offer.negotiation.engine === 3) offer.negotiation.status = 'expired';
    return { ok: false, error: 'Penawaran pembeli sudah kedaluwarsa.' };
  }
  const neg = attachBuyerNegotiation(state, listing, offer);
  if (neg.status !== 'open') return { ok: false, error: 'Negosiasi dengan pembeli ini sudah ditutup.' };
  const profile = buyerProfile(offer);
  const mem = buyerMemFor(state, offer, profile);
  const cleanText = String(text || '').trim();
  if (!opts.isStructured && !cleanText) return { ok: false, error: 'Tulis pesan terlebih dahulu.' };
  if (cleanText.length > 600) return { ok: false, error: 'Pesan maksimal 600 karakter.' };
  const structuredAmount = opts.isStructured ? roundTo(Number(opts.structuredAmount) || 0, 1000) : null;
  if (opts.isStructured && structuredAmount < 10000) return { ok: false, error: 'Counter minimal Rp10.000.' };
  const minutes = opts.minutes ?? 5;
  if (!ensureSellerTime(state, minutes)) return { ok: false, error: `Waktu tidak cukup untuk membalas pembeli (butuh ${minutes} menit).` };

  const intents = classifyMessage(opts.isStructured ? `Saya bisa di ${fmtIDR(structuredAmount)}.` : cleanText);
  let amount = opts.isStructured ? structuredAmount : intents.amount;
  if (amount != null) {
    amount = roundTo(amount, 1000);
    if (amount < 10000) return { ok: false, error: 'Sebutkan nominal minimal Rp10.000.' };
  }
  const playerText = opts.isStructured ? `Saya bisa di ${fmtIDR(amount)}.` : cleanText;
  pushBuyerMsg(offer, neg, state, 'seller', playerText, {
    kind: amount != null ? 'offer' : 'chat', amount: amount != null ? amount : undefined,
  });
  touchMemory(state, mem, { interaction: true });
  neg.trust = mem.trust;

  if (intents.walk) {
    neg.status = 'left';
    offer.status = 'rejected';
    offer.walked = true;
    offer.closedDay = state.day;
    pushBuyerMsg(offer, neg, state, 'buyer', `Baik, kalau memang belum cocok saya tidak paksa. ${buyerLine(profile, neg, offer)}`.trim(), { kind: 'chat' });
    buyerSys(offer, neg, state, 'Kamu menutup negosiasi. Penawaran pembeli tidak dilanjutkan dan tidak ada transaksi yang terjadi.');
    touchMemory(state, mem, { trust: -1, outcome: 'left', listingId: listing.id, itemName: itemNameForOffer(listing, offer) });
    state.stats.offersRejected++;
    state.daily.offersRejected = (state.daily.offersRejected || 0) + 1;
    syncBuyerTrust(neg, mem);
    return { ok: true, result: 'left', offer, listing, negotiation: neg, message: 'Negosiasi ditutup.' };
  }

  // Bluff / gertakan penjual: "ada pembeli lain", "harga bakal naik", dll.
  const bluffClaim = !!(intents.sellerBluff || intents.bluff);
  let bluffBoost = 0;
  if (bluffClaim) {
    neg.bluffAttempts = (neg.bluffAttempts || 0) + 1;
    const stage = relationshipStageFor(mem);
    const caughtChance = clamp(0.16 + (profile.def.skill || 0.4) * 0.66 + (100 - mem.trust) / 330 - stageIndex(stage) * 0.03, 0.1, 0.92);
    if (Math.random() < caughtChance) {
      neg.bluffCaught = (neg.bluffCaught || 0) + 1;
      touchMemory(state, mem, { trust: -5 });
      neg.patienceLeft = Math.max(0, (neg.patienceLeft || 0) - 1);
      syncBuyerTrust(neg, mem);
      if (neg.trust <= 15 || (neg.bluffCaught >= 2 && neg.trust < 30)
        || (neg.patienceLeft <= 0 && ((profile.def.walkRisk || 0.3) > 0.28 || mem.trust < 35))) {
        return buyerWalksAway(state, listing, offer, neg, mem, `Sudah cukup gertakannya. Kalau memang ada pembeli lain di harga itu, silakan ambil. Saya mundur. ${buyerLine(profile, neg, offer)}`.trim());
      }
      const reply = `Jangan main gertak ya. Saya bisa cek sendiri pasaran dan kondisi barangnya. Penawaran saya tetap ${fmtIDR(neg.currentOffer)}. ${buyerLine(profile, neg, offer)}`.trim();
      pushBuyerMsg(offer, neg, state, 'buyer', reply, { kind: 'chat' });
      return { ok: true, result: 'held', held: true, offer, listing, negotiation: neg, message: reply };
    }
    bluffBoost = clamp((profile.def.need || 0.4) * 0.05 + (profile.def.urgency || 0.35) * 0.035 + (profile.def.chase || 0.4) * 0.025, 0.01, 0.12);
  }

  if (amount != null) {
    const current = Math.max(1000, Number(neg.currentOffer) || Number(offer.amount) || 0);
    if (amount <= current) {
      return finishBuyerAgreed(state, listing, offer, neg, mem, current, `Oke, sepakat di ${fmtIDR(current)}. Saya siap lanjut. ${buyerLine(profile, neg, offer)}`.trim());
    }
    return parseBuyerCounter(state, listing, offer, neg, mem, profile, amount, intents, bluffBoost);
  }

  if (intents.accept) {
    const price = Math.max(1000, Number(neg.currentOffer) || Number(offer.amount) || 0);
    return finishBuyerAgreed(state, listing, offer, neg, mem, price, `Oke, sepakat di ${fmtIDR(price)}. Saya siap lanjut. ${buyerLine(profile, neg, offer)}`.trim());
  }

  if (intents.insult) {
    neg.insultCount = (neg.insultCount || 0) + 1;
    touchMemory(state, mem, { trust: -3 });
    neg.patienceLeft = Math.max(0, (neg.patienceLeft || 0) - 1);
    syncBuyerTrust(neg, mem);
    if (neg.patienceLeft <= 0 || neg.trust <= 15 || neg.insultCount >= 2) {
      return buyerWalksAway(state, listing, offer, neg, mem, `Saya nggak nyaman diajak bicara seperti itu. Saya mundur dari negosiasi. ${buyerLine(profile, neg, offer)}`.trim());
    }
  } else if (intents.praise) {
    touchMemory(state, mem, { trust: 2 });
    syncBuyerTrust(neg, mem);
  }

  const reply = buyerContextReply(listing, profile, offer, neg, intents);
  pushBuyerMsg(offer, neg, state, 'buyer', reply, { kind: 'chat' });
  return { ok: true, result: 'chat', offer, listing, negotiation: neg, message: reply };
}

export function buyerChat(state, listingId, offerId, text) {
  return processBuyerMessage(state, listingId, offerId, text, { minutes: 5 });
}

export function buyerCounter(state, listingId, offerId, rawAmount) {
  return processBuyerMessage(state, listingId, offerId, null, { structuredAmount: rawAmount, isStructured: true, minutes: 5 });
}

export function rejectBuyerOffer(state, listingId, offerId) {
  const listing = (state.listings || []).find((l) => l.id === listingId);
  if (!listing) return { ok: false, error: 'Listing tidak ditemukan.' };
  const offer = (listing.offers || []).find((o) => o.id === offerId);
  if (!offer || (offer.status !== 'pending' && offer.status !== 'agreed')) return { ok: false, error: 'Penawaran sudah tidak berlaku.' };
  const neg = attachBuyerNegotiation(state, listing, offer);
  const profile = buyerProfile(offer);
  const mem = buyerMemFor(state, offer, profile);
  neg.status = 'rejected';
  neg.mood = 'guarded';
  offer.status = 'rejected';
  offer.closedDay = state.day;
  const isAgreed = neg.dealPrice != null || offer.dealPrice != null;
  pushBuyerMsg(offer, neg, state, 'seller', isAgreed ? 'Maaf, kesepakatan harga ini batal saya lanjutkan.' : 'Maaf, harga belum bisa turun ke sana.', { kind: 'chat' });
  buyerSys(offer, neg, state, 'Penawaran ditolak. Tidak ada transaksi yang terjadi.');
  touchMemory(state, mem, { trust: isAgreed ? -3 : -1, outcome: 'rejected', listingId: listing.id, itemName: itemNameForOffer(listing, offer) });
  syncBuyerTrust(neg, mem);
  state.stats.offersRejected++;
  state.daily.offersRejected = (state.daily.offersRejected || 0) + 1;
  return { ok: true, offer, negotiation: neg };
}

export function recordBuyerDeal(state, listing, offer, price) {
  if (!offer) return;
  const profile = buyerProfile(offer);
  const mem = buyerMemFor(state, offer, profile);
  touchMemory(state, mem, {
    deal: true, trust: 4, outcome: 'deal', listingId: listing?.id,
    itemName: listing?.itemName || itemNameForOffer(listing || {}, offer), price,
  });
  if (offer.negotiation && offer.negotiation.engine === 3) {
    offer.negotiation.trust = mem.trust;
    offer.negotiation.status = 'completed';
    offer.negotiation.dealPrice = price;
  }
}


// ============================================================
// MIGRASI SAVE v1/v2 -> NEGOTIATION ENGINE 3.0
// Mempertahankan memori, reputasi, kesepakatan, dan riwayat yang ada.
// ============================================================
export function migrateNegotiationState(state) {
  if (!state || typeof state !== 'object') return state;
  const store = ensureMemoryStore(state);
  for (const [key, raw] of Object.entries(store)) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) { delete store[key]; continue; }
    const sep = key.indexOf(':');
    const kind = sep >= 0 ? key.slice(0, sep) : (raw.kind || 'seller');
    const id = raw.id || (sep >= 0 ? key.slice(sep + 1) : key);
    const mem = raw;
    mem.id = id;
    mem.kind = kind;
    mem.name = mem.name || '';
    mem.typeKey = mem.typeKey || '';
    mem.personalityKey = mem.personalityKey || '';
    mem.trust = clamp(Number(mem.trust) || (kind === 'seller' ? 38 : 42), 0, 100);
    mem.interactions = Number(mem.interactions) || 0;
    mem.deals = Number(mem.deals) || 0;
    mem.walkaways = Number(mem.walkaways) || 0;
    if (!Array.isArray(mem.history)) mem.history = [];
    if (!Array.isArray(mem.notes)) mem.notes = [];
  }

  // Neogisasi penjual (listing pasar) dari engine lama.
  for (const listing of state.marketListings || []) {
    if (!listing || !listing.negotiation) continue;
    try {
      upgradeSellerNegotiation(state, listing);
      const neg = listing.negotiation;
      if (neg.status === 'accepted' && !neg.agreedPrice) neg.agreedPrice = neg.finalPrice ?? neg.currentAsk ?? null;
    } catch (err) {
      listing.negotiation = null;
    }
  }

  // Negosiasi pembeli (listing pemain) yang sudah pernah tersimpan.
  for (const listing of state.listings || []) {
    for (const offer of listing.offers || []) {
      if (!offer || !offer.negotiation) continue;
      try {
        attachBuyerNegotiation(state, listing, offer);
      } catch (err) {
        offer.negotiation = null;
      }
    }
  }
  return state;
}
