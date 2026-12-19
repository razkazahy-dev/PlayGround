// ============================================================
// SECOND CHANCE — Helper format, ikon, dan potongan UI kecil
// ============================================================
import { CATEGORIES, TEMPLATE_BY_ID } from './data.js';
import * as E from './engine.js';

const ESC_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ESC_MAP[c]);

const ICON_PATHS = {
  dashboard: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  store: '<path d="M3 9l1.6-5h14.8L21 9"/><path d="M4 9v11h16V9"/><path d="M9 20v-6h6v6"/>',
  box: '<path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/>',
  tag: '<path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
  gavel: '<path d="M14 4l6 6"/><path d="M10 8l6 6"/><path d="M4 20l8-8"/><path d="M13 5l6 6"/><path d="M11 7l6 6"/>',
  wallet: '<path d="M3 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v1"/><rect x="3" y="7" width="18" height="12" rx="2"/><path d="M16 13h2"/>',
  building: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 8h1M14 8h1M9 12h1M14 12h1M9 16h1M14 16h1"/>',
  users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  cash: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>',
  bank: '<path d="M3 10l9-6 9 6"/><path d="M5 10v8M9 10v8M15 10v8M19 10v8"/><path d="M3 20h18"/>',
  trendUp: '<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>',
  trendDown: '<polyline points="22 17 13.5 8.5 8.5 13.5 2 7"/><polyline points="16 17 22 17 22 11"/>',
  flat: '<path d="M5 12h14"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/>',
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/>',
  reset: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  checkCircle: '<circle cx="12" cy="12" r="9"/><path d="m8.5 12.5 2.5 2.5 4.5-5"/>',
  alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  arrowRight: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  wrench: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-2.4 2.6-2.6z"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
  scales: '<path d="M12 3v18M5 7h14M5 7l-3 7h6L5 7zM19 7l-3 7h6l-3-7zM8 21h8"/>',
  star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2 7.5 14 3 9.6l6.2-.9L12 3z"/>',
  home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  truck: '<path d="M1 3h15v13H1z"/><path d="M16 8h4l3 3v5h-7V8z"/><circle cx="5.5" cy="18.5" r="2"/><circle cx="18.5" cy="18.5" r="2"/>',
  user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
  sparkles: '<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
  percent: '<path d="M19 5 5 19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>',
  dot: '<circle cx="12" cy="12" r="4"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  bookmark: '<path d="M6 4h12v17l-6-4-6 4V4z"/>',
  send: '<path d="m22 2-7 20-4-9-9-4 20-7z"/>',
  users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
};

export function icon(name, cls = '') {
  const p = ICON_PATHS[name] || ICON_PATHS.dot;
  return `<svg${cls ? ` class="${cls}"` : ''} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
}

export function fmt(n) {
  const v = Math.round(Number(n) || 0);
  return `${v < 0 ? '−' : ''}Rp${Math.abs(v).toLocaleString('id-ID')}`;
}

function trimNum(v) {
  if (v >= 100) return String(Math.round(v));
  if (v >= 10) return String(Math.round(v * 10) / 10).replace('.', ',');
  return String(Math.round(v * 100) / 100).replace('.', ',');
}

export function fmtShort(n) {
  const num = Number(n) || 0;
  const s = num < 0 ? '−' : '';
  const v = Math.abs(num);
  if (v >= 1e12) return `${s}Rp${trimNum(v / 1e12)} T`;
  if (v >= 1e9) return `${s}Rp${trimNum(v / 1e9)} M`;
  if (v >= 1e6) return `${s}Rp${trimNum(v / 1e6)} jt`;
  if (v >= 1e3) return `${s}Rp${trimNum(v / 1e3)} rb`;
  return `${s}Rp${Math.round(v)}`;
}

export function fmtSigned(n) {
  const v = Math.round(Number(n) || 0);
  if (!v) return 'Rp0';
  return `${v > 0 ? '+' : '−'}Rp${Math.abs(v).toLocaleString('id-ID')}`;
}

export function formatClock(minutes) {
  const m = Math.max(0, Math.round(Number(minutes) || 0));
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}

export function initials(name) {
  const parts = String(name || '?').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  return parts.slice(0, 2).map((p) => p[0]).join('').toUpperCase();
}

export function expiryLabel(state, day) {
  const left = day - state.day;
  if (left < 0) return 'Kedaluwarsa';
  if (left === 0) return 'Berakhir hari ini';
  if (left === 1) return 'Berakhir besok';
  return `${left} hari lagi`;
}

export function methodText(m) {
  return ({
    cash: 'Tunai', bank: 'Transfer bank', mixed: 'Tunai + Bank', unpaid: 'Belum terbayar',
    'non-cash': 'Non-tunai', transfer: 'Transfer internal', accrued: 'Bunga akrual',
  })[m] || m || '—';
}

export const LEDGER_META = {
  capital: ['Modal', 'lime'], purchase: ['Pembelian', 'blue'], sale: ['Penjualan', 'green'],
  expense: ['Beban', 'orange'], repair: ['Perbaikan', 'purple'], transfer: ['Transfer', 'muted'],
  loan: ['Pinjaman', 'orange'], repayment: ['Bayar Utang', 'green'], writeoff: ['Hapus Buku', 'red'],
};

export const NEWS_TYPE_LABEL = {
  info: 'Info', event: 'Kejadian', level: 'Level', auction: 'Lelang', competitor: 'Rival', business: 'Bisnis',
};

export function trendTag(trend) {
  if (trend === 'up') return `<span class="trend up">${icon('trendUp')}naik</span>`;
  if (trend === 'down') return `<span class="trend down">${icon('trendDown')}turun</span>`;
  return `<span class="trend flat">${icon('flat')}stabil</span>`;
}

export function sparkline(hist, color) {
  const pts = (hist || []).slice(-12);
  if (pts.length < 2) return '';
  const vals = pts.map((p) => Number(p.index) || 1);
  const min = Math.min(...vals), max = Math.max(...vals);
  const span = (max - min) || 0.01;
  const coords = pts.map((p, i) => {
    const x = (i / (pts.length - 1)) * 100;
    const y = 30 - ((Number(p.index) - min) / span) * 24;
    return [x, y];
  });
  const line = coords.map((c) => `${c[0].toFixed(1)},${c[1].toFixed(1)}`).join(' ');
  return `<svg class="spark" viewBox="0 0 100 34" preserveAspectRatio="none" aria-hidden="true"><polygon class="spark-area" points="0,34 ${line} 100,34" fill="${color}"/><polyline points="${line}" stroke="${color}"/></svg>`;
}

export function categoryTag(templateId) {
  const t = TEMPLATE_BY_ID[templateId];
  const c = CATEGORIES[t.category];
  return `<span class="tag" style="color:${c.color}">${c.icon} ${esc(c.short)}</span>`;
}

export function buyerTone(type) {
  if (type === 'vip') return 'tag-lime';
  if (type === 'luxury' || type === 'collector') return 'tag-purple';
  if (type === 'enthusiast') return 'tag-blue';
  if (type === 'bargain' || type === 'budget') return 'tag-orange';
  if (type === 'reseller') return 'tag-muted';
  return 'tag-green';
}

export function offerNet(state, listing, offer) {
  const item = E.getItem(state, listing.itemUid);
  if (!item) return null;
  const capsV = E.caps(state);
  const price = offer.amount;
  const fee = Math.max(capsV.platformFee < 0.02 ? 5000 : 10000, E.roundTo(price * capsV.platformFee, 500));
  const packing = offer.fulfillment === 'pickup' ? 0 : E.roundTo(E.shippingForTemplate(item.templateId, 'cakung') * capsV.shippingMult, 1000);
  const net = price - fee - packing;
  return { fee, packing, net, profit: net - item.costBasis };
}

export function listingDeal(state, listing) {
  const price = E.effectiveAsking(listing);
  const estimate = E.listingMarketEstimate(state, listing);
  const diff = estimate - price;
  return { price, estimate, diff, diffPct: price > 0 ? (diff / price) * 100 : 0 };
}

export function safeArr(v) { return Array.isArray(v) ? v : []; }
