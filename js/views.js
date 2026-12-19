// ============================================================
// SECOND CHANCE — Render halaman & kartu UI
// ============================================================
import {
  CATEGORIES, CATEGORY_KEYS, HUBS, HOME_HUB, getHub, TEMPLATE_BY_ID, CONDITION_LABELS,
  SELLER_TYPES, BUYER_TYPES, UPGRADES, UPGRADE_ORDER, STORAGE_QUOTES, DAY_START, DAY_END,
} from './data.js';
import * as E from './engine.js';
import {
  esc, icon, fmt, fmtShort, fmtSigned, formatClock, initials, expiryLabel, methodText, LEDGER_META,
  NEWS_TYPE_LABEL, trendTag, sparkline, categoryTag, buyerTone, offerNet, listingDeal,
} from './format.js';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Ringkasan', short: 'Ringkasan', icon: 'dashboard', section: 'Operasional' },
  { id: 'market', label: 'Pasar', short: 'Pasar', icon: 'store' },
  { id: 'inventory', label: 'Inventaris', short: 'Stok', icon: 'box' },
  { id: 'listings', label: 'Listing & Penawaran', short: 'Listing', icon: 'tag', badge: 'offers' },
  { id: 'auctions', label: 'Lelang', short: 'Lelang', icon: 'gavel', badge: 'auctions', section: 'Pertumbuhan' },
  { id: 'finance', label: 'Keuangan', short: 'Keuangan', icon: 'wallet' },
  { id: 'business', label: 'Bisnis', short: 'Bisnis', icon: 'building' },
  { id: 'rivals', label: 'Rival', short: 'Rival', icon: 'users' },
];

const PAGE_META = {
  dashboard: ['Ringkasan', 'Hari ini di Second Chance'],
  market: ['Pasar', 'Cari barang di bawah harga pasar'],
  inventory: ['Inventaris', 'Stok, perbaikan, dan kesiapan jual'],
  listings: ['Listing & Penawaran', 'Tutup penjualan dengan margin sehat'],
  auctions: ['Lelang', 'Lot langka dari Balai Lelang SCBD'],
  finance: ['Keuangan', 'Arus kas, laba rugi, dan buku besar'],
  business: ['Bisnis', 'Naik level, kapasitas, dan upgrade'],
  rivals: ['Rival', 'Pantau pergerakan kompetitor'],
};

export function pageTitle(page) { return PAGE_META[page]?.[0] || 'Second Chance'; }

function badges(state, ui) {
  const pending = E.pendingOffers(state).length;
  const openAuctions = state.auctions.filter((a) => a.status === 'open').length;
  return { offers: pending, auctions: openAuctions };
}

function pageHead(eyebrow, title, sub, actions = '') {
  return `<div class="page-head">
    <div>
      <div class="eyebrow">${eyebrow}</div>
      <h1 class="page-title">${title}</h1>
      <div class="page-sub">${sub}</div>
    </div>
    ${actions ? `<div class="head-actions">${actions}</div>` : ''}
  </div>`;
}

function emptyState(ico, title, text, btn = '') {
  return `<div class="empty">
    <div class="empty-ico">${icon(ico)}</div>
    <div class="empty-title">${title}</div>
    <div class="empty-text">${text}</div>
    ${btn}
  </div>`;
}

export function navItems() { return NAV_ITEMS; }

export function renderSidebar(state, ui) {
  const b = badges(state, ui);
  const date = E.getDateInfo(state);
  const clock = E.clockParts(state);
  const timePct = Math.max(0, Math.min(100, ((state.clock - DAY_START) / (DAY_END - DAY_START)) * 100));
  let nav = '';
  let lastSection = '';
  for (const item of NAV_ITEMS) {
    const section = item.section || lastSection;
    if (item.section && item.section !== lastSection) nav += `<div class="nav-label">${item.section}</div>`;
    lastSection = section;
    const count = item.badge ? b[item.badge] : 0;
    nav += `<button class="nav-item ${ui.page === item.id ? 'active' : ''}" data-action="goTab" data-page="${item.id}">
      <span class="nav-ico">${icon(item.icon)}</span><span>${item.label}</span>
      ${count > 0 ? `<span class="nav-badge">${count}</span>` : ''}
    </button>`;
  }
  const info = E.levelInfo(state.player.level);
  return `<aside class="sidebar">
    <div class="brand">
      <div class="brand-mark">SC</div>
      <div><div class="brand-name">SECOND<br><em>CHANCE</em></div><div class="brand-sub">Resale Simulator</div></div>
    </div>
    <nav class="side-nav">${nav}</nav>
    <div class="side-spacer"></div>
    <div class="side-day">
      <div class="side-day-top">
        <div>
          <div class="side-day-label">Hari ke-${state.day}</div>
          <div class="side-day-num">${date.dayName}</div>
          <div class="side-day-date">${date.date} ${date.monthName.slice(0, 3)} ${date.year}</div>
        </div>
        <div class="side-clock">
          <div class="side-clock-time">${clock.label}</div>
          <div class="side-clock-phase">${E.phaseName(state.clock)}</div>
        </div>
      </div>
      <div class="time-bar"><div class="time-fill" style="width:${timePct}%"></div></div>
      <button class="btn btn-lime btn-sm" data-action="endDayPrompt">${icon('moon')}Akhiri Hari</button>
    </div>
    <div class="side-profile">
      <div class="avatar">R</div>
      <div style="flex:1;min-width:0">
        <div class="side-profile-name">${esc(state.player.name)}</div>
        <div class="side-profile-sub">Lv ${state.player.level} · ${esc(info.title)}</div>
      </div>
      <button class="icon-btn" style="width:32px;height:32px" data-action="resetPrompt" title="Mulai ulang permainan" aria-label="Mulai ulang permainan">${icon('reset')}</button>
    </div>
  </aside>`;
}

export function renderMobileNav(state, ui) {
  const b = badges(state, ui);
  return `<nav class="mobile-nav">${NAV_ITEMS.map((item) => {
    const count = item.badge ? b[item.badge] : 0;
    return `<button class="mnav-item ${ui.page === item.id ? 'active' : ''}" data-action="goTab" data-page="${item.id}">
      ${icon(item.icon)}<span>${item.short}</span>${count > 0 ? `<span class="mnav-badge">${count}</span>` : ''}
    </button>`;
  }).join('')}</nav>`;
}

export function renderTopbar(state, ui) {
  const fs = E.financeSummary(state);
  const clock = E.clockParts(state);
  const pending = E.pendingOffers(state).length;
  const [title, sub] = PAGE_META[ui.page] || PAGE_META.dashboard;
  return `<header class="topbar">
    <div class="topbar-title">${icon(NAV_ITEMS.find((n) => n.id === ui.page)?.icon || 'dashboard')}${title}<span>/ ${sub}</span></div>
    <div class="topbar-chips">
      <div class="chip">${icon('clock')}<strong>${clock.label}</strong> ${E.phaseName(state.clock)}</div>
      <div class="chip">${icon('home')}${esc(getHub(state.player.locationId).short)}</div>
      <div class="chip chip-cash">${icon('cash')}Tunai <strong title="${fmt(fs.cash)}">${fmtShort(fs.cash)}</strong></div>
      <div class="chip">${icon('bank')}Bank <strong title="${fmt(fs.bank)}">${fmtShort(fs.bank)}</strong></div>
      <div class="chip">${icon('trendUp')}Kekayaan <strong title="${fmt(fs.netWorth)}">${fmtShort(fs.netWorth)}</strong></div>
      <button class="icon-btn" data-action="goTab" data-page="listings" title="Penawaran menunggu" aria-label="Penawaran menunggu">${icon('bell')}${pending > 0 ? `<span class="dot-badge">${pending}</span>` : ''}</button>
    </div>
  </header>`;
}

export function renderMobileTop(state) {
  const fs = E.financeSummary(state);
  const pending = E.pendingOffers(state).length;
  return `<div class="mobile-top">
    <div class="mobile-brand">
      <div class="brand-mark">SC</div>
      <div><div class="mobile-brand-name">SECOND <em>CHANCE</em></div><div class="mobile-brand-sub">Resale Simulator</div></div>
    </div>
    <div class="mobile-top-right">
      <div class="mobile-cash"><span>Kas likuid</span><strong>${fmtShort(fs.liquid)}</strong></div>
      <button class="icon-btn" data-action="goTab" data-page="listings" aria-label="Penawaran">${icon('bell')}${pending > 0 ? `<span class="dot-badge">${pending}</span>` : ''}</button>
    </div>
  </div>`;
}

export function renderMobileDaybar(state, ui) {
  const date = E.getDateInfo(state);
  const clock = E.clockParts(state);
  const timePct = Math.max(0, Math.min(100, ((state.clock - DAY_START) / (DAY_END - DAY_START)) * 100));
  return `<div class="mobile-daybar">
    <div class="day-info"><strong>Hari ${state.day} · ${date.dayName}</strong><span>${clock.label} · ${E.phaseName(state.clock)}</span></div>
    <div class="time-bar"><div class="time-fill" style="width:${timePct}%"></div></div>
    <button class="btn btn-lime btn-sm" data-action="endDayPrompt">${icon('moon')}Akhiri</button>
  </div>`;
}

export function renderPage(state, ui) {
  let body = '';
  switch (ui.page) {
    case 'market': body = renderMarket(state, ui); break;
    case 'inventory': body = renderInventory(state, ui); break;
    case 'listings': body = renderListings(state, ui); break;
    case 'auctions': body = renderAuctions(state, ui); break;
    case 'finance': body = renderFinance(state, ui); break;
    case 'business': body = renderBusiness(state, ui); break;
    case 'rivals': body = renderRivals(state, ui); break;
    default: body = renderDashboard(state, ui);
  }
  return renderMobileDaybar(state, ui) + body;
}

// ============================================================
// DASHBOARD
// ============================================================
function dealTagFor(state, listing) {
  const inspected = !!listing.inspected;
  const { price, estimate, diff } = listingDeal(state, listing);
  if (inspected && !E.isSellableItem(listing)) return `<span class="tag tag-red">Risiko tinggi</span>`;
  const belowPct = estimate > 0 ? (diff / estimate) * 100 : 0;
  if (belowPct >= 12) return `<span class="tag tag-lime">${Math.round(belowPct)}% di bawah estimasi</span>`;
  if (belowPct >= 4) return `<span class="tag tag-green">Potensi ${fmtShort(diff)}</span>`;
  if (belowPct >= -3) return `<span class="tag tag-muted">Harga wajar</span>`;
  return `<span class="tag tag-orange">${Math.round(-belowPct)}% di atas estimasi</span>`;
}

function renderDashboard(state, ui) {
  const fs = E.financeSummary(state);
  const date = E.getDateInfo(state);
  const capsV = E.caps(state);
  const pending = E.pendingOffers(state);
  const active = E.activeListings(state);
  const level = state.player.level;
  const quote = STORAGE_QUOTES[(state.day + 2) % STORAGE_QUOTES.length];
  const info = E.levelInfo(level);

  let heroTitle, heroText;
  if (state.day === 1 && state.stats.purchases === 0) {
    heroTitle = `Mulai dari <em>Rp10 juta.</em><br><span class="outline">Kuasi pasar loak.</span>`;
    heroText = 'Beli di bawah harga pasar, inspeksi sebelum percaya, nego tajam, lalu jual lagi dengan margin sehat. Pasar bergerak setiap hari — kompetitor juga tidak tidur.';
  } else if (pending.length > 0) {
    heroTitle = `Ada <em>${pending.length} tawaran</em><br>menunggu jawaban.`;
    heroText = 'Pembeli bisa berubah pikiran. Terima kalau marginnya sehat, counter kalau masih ada ruang, atau tolak dengan tenang.';
  } else {
    heroTitle = `Hari ke-${state.day}.<br><em>Jaga arus kas</em> tetap tajam.`;
    heroText = quote;
  }

  const radar = state.marketListings
    .filter((l) => !(l.inspected && !E.isSellableItem(l)))
    .map((l) => {
      const d = listingDeal(state, l);
      const score = (d.diff / Math.max(d.price, 1)) + (l.inspected ? 0.08 : -0.02) + (d.price <= fs.liquid ? 0.05 : -0.12);
      return { l, d, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  const plan = [
    ['Inspeksi listing di pasar', 'Cek kondisi, minus, dan keaslian sebelum beli.', state.stats.inspections > 0],
    ['Beli barang pertama', 'Cari harga di bawah nilai pasar.', state.stats.purchases > 0],
    ['Buka & periksa barang', 'Barang belum dicek harus dibuka dulu di inventaris.', state.inventory.some((i) => i.revealed) || state.stats.completedSales > 0],
    ['Pasang listing penjualan', 'Tentukan harga jual yang kompetitif.', state.listings.length > 0],
    ['Tutup penjualan pertama', 'Terima atau counter penawaran pembeli.', state.stats.completedSales > 0],
    ['Naik ke Level 2', 'Capai syarat kekayaan, transaksi, dan reputasi.', level >= 2],
  ];

  const pulse = CATEGORY_KEYS.map((cat) => {
    const c = CATEGORIES[cat];
    const idx = state.market.index[cat] ?? 1;
    return `<div class="pulse-cat">
      <div class="pulse-name"><i style="background:${c.color}"></i>${esc(c.short)}</div>
      ${sparkline(state.market.history[cat], c.color)}
      <div class="pulse-val"><div class="pulse-idx">${idx.toFixed(3)}</div>${trendTag(state.market.trend[cat])}</div>
    </div>`;
  }).join('');

  const news = state.news.slice(0, 5).map((n) => {
    const tone = ['good', 'bad', 'warning', 'info'].includes(n.tone) ? n.tone : '';
    const ico = { event: 'sparkles', level: 'trendUp', auction: 'gavel', competitor: 'users', business: 'building' }[n.type] || 'info';
    return `<div class="news-item">
      <div class="news-ico ${tone}">${icon(ico)}</div>
      <div class="news-body">
        <div class="news-title">${esc(n.title)}</div>
        <div class="news-text">${esc(n.text)}</div>
        ${n.effect ? `<div class="news-text" style="color:#d6ddc4">${esc(n.effect)}</div>` : ''}
        <div class="news-meta">Hari ${n.day} · ${esc(NEWS_TYPE_LABEL[n.type] || 'Info')}</div>
      </div>
    </div>`;
  }).join('');

  const transitHtml = state.transit.length ? `<div class="panel panel-pad mt-16">
    <div class="panel-head"><div><div class="panel-title">Dalam Pengiriman</div><div class="panel-sub">${state.transit.length} barang tiba saat pergantian hari</div></div>
    <span class="tag tag-blue">${icon('truck')}Kurir</span></div>
    <div class="stack">${state.transit.map((t) => {
      const tpl = TEMPLATE_BY_ID[t.item.templateId];
      return `<div class="row between">
        <div class="row"><div class="lc-icon" style="width:36px;height:36px;font-size:18px;border-radius:10px">${tpl?.icon || '📦'}</div>
        <div><div class="lw-name">${esc(t.item.name)}</div><div class="xs muted">dari ${esc(t.sellerName || 'penjual')} · tiba Hari ${t.arriveDay} pagi</div></div></div>
        <span class="tag tag-muted">${fmtShort(t.item.costBasis)}</span>
      </div>`;
    }).join('')}</div>
  </div>` : '';

  return `${pageHead('Hari ' + state.day + ' · ' + date.long, 'Ringkasan Bisnis', 'Semua angka mengikuti simulasi lokal yang tersimpan otomatis di browser ini.', `<button class="btn btn-outline btn-sm" data-action="goTab" data-page="finance">${icon('wallet')}Laporan Keuangan</button>`)}
  <section class="hero">
    <div class="hero-copy">
      <div class="eyebrow">${esc(info.title)} · Level ${level}</div>
      <h1 class="hero-title">${heroTitle}</h1>
      <p class="hero-text">${esc(heroText)}</p>
      <div class="hero-cta">
        <button class="btn btn-lime btn-lg" data-action="goTab" data-page="market">${icon('store')}Cari Barang di Pasar</button>
        <button class="btn btn-outline btn-lg" data-action="goTab" data-page="listings">${icon('tag')}Kelola Listing</button>
      </div>
    </div>
    <div class="hero-ticket">
      <div class="ticket-top"><span>Kas & Bank Likuid</span><span>Level ${level}</span></div>
      <div class="ticket-main">
        <div><div class="ticket-label">Total likuid</div><div class="ticket-amount">${fmt(fs.liquid)}</div></div>
        <div class="ticket-stamp">SC</div>
      </div>
      <div class="ticket-grid">
        <div class="ticket-cell"><span>Nilai stok</span><strong>${fmtShort(fs.inventoryValue)}</strong></div>
        <div class="ticket-cell"><span>Utang</span><strong>${fmtShort(fs.liabilities)}</strong></div>
        <div class="ticket-cell"><span>Kekayaan</span><strong>${fmtShort(fs.netWorth)}</strong></div>
      </div>
    </div>
  </section>

  <div class="kpi-grid">
    <div class="kpi lime">
      <div class="kpi-label">${icon('trendUp')}Kekayaan Bersih</div>
      <div class="kpi-icon">${icon('trendUp')}</div>
      <div class="kpi-value" title="${fmt(fs.netWorth)}">${fmt(fs.netWorth)}</div>
      <div class="kpi-foot">Aset ${fmtShort(fs.totalAssets)} · Utang ${fmtShort(fs.liabilities)}</div>
    </div>
    <div class="kpi">
      <div class="kpi-label">${icon('cash')}Laba Bersih</div>
      <div class="kpi-icon">${icon('wallet')}</div>
      <div class="kpi-value ${fs.netProfit >= 0 ? 'pos' : 'neg'}" title="${fmt(fs.netProfit)}">${fmt(fs.netProfit)}</div>
      <div class="kpi-foot">Omzet ${fmtShort(fs.revenue)} · Beban ${fmtShort(fs.opex)}</div>
    </div>
    <div class="kpi">
      <div class="kpi-label">${icon('box')}Nilai Inventaris</div>
      <div class="kpi-icon">${icon('box')}</div>
      <div class="kpi-value" title="${fmt(fs.inventoryValue)}">${fmt(fs.inventoryValue)}</div>
      <div class="kpi-foot">${state.inventory.length} barang · ${state.transit.length} dalam pengiriman</div>
    </div>
    <div class="kpi">
      <div class="kpi-label">${icon('tag')}Kapasitas Listing</div>
      <div class="kpi-icon">${icon('tag')}</div>
      <div class="kpi-value">${active.length} / ${capsV.listingSlots}</div>
      <div class="kpi-foot">Peluang pembeli ×${capsV.offerMult.toFixed(2)} · Fee ${(capsV.platformFee * 100).toFixed(0)}%</div>
    </div>
  </div>

  ${pending.length ? `<div class="info-box lime mt-16"><div class="row between wrap">
    <div class="row">${icon('bell')}<strong>${pending.length} penawaran pembeli menunggu jawaban.</strong></div>
    <button class="btn btn-lime btn-sm" data-action="goTab" data-page="listings">Lihat Penawaran ${icon('arrowRight')}</button>
  </div></div>` : ''}

  <div class="dash-grid section">
    <div class="stack">
      <div class="panel panel-pad">
        <div class="panel-head">
          <div><div class="panel-title">Radar Peluang</div><div class="panel-sub">Listing dengan selisih estimasi harga terbaik hari ini</div></div>
          <button class="link-btn" data-action="goTab" data-page="market">Lihat semua ${icon('arrowRight')}</button>
        </div>
        ${radar.length ? `<div class="radar-list">${radar.map(({ l }) => {
          const t = TEMPLATE_BY_ID[l.templateId];
          const hub = getHub(l.hubId);
          const price = E.effectiveAsking(l);
          return `<button class="radar-item" data-action="radarGo" data-listing-id="${l.id}">
            <div class="radar-ico">${t.icon}</div>
            <div class="radar-main">
              <div class="radar-name">${esc(t.brand)} ${esc(t.model)}</div>
              <div class="radar-meta">${esc(hub.short)} · ${esc(l.condition)} · ${l.inspected ? 'Sudah dicek' : 'Belum dicek'} · ${esc(l.seller.name)}</div>
            </div>
            <div class="radar-right"><div class="radar-price">${fmt(price)}</div><div class="radar-tag">${dealTagFor(state, l)}</div></div>
          </button>`;
        }).join('')}</div>` : emptyState('store', 'Pasar sedang sepi', 'Tidak ada listing yang cocok hari ini. Akhiri hari untuk melihat barang baru besok.', `<button class="btn btn-lime btn-sm" data-action="endDayPrompt">${icon('moon')}Akhiri Hari</button>`)}
      </div>

      <div class="panel panel-pad">
        <div class="panel-head">
          <div><div class="panel-title">Langkah Berikutnya</div><div class="panel-sub">Panduan bermain dari modal awal sampai naik level</div></div>
          <span class="tag tag-lime">${plan.filter((p) => p[2]).length}/${plan.length} selesai</span>
        </div>
        <div class="plan-steps">${plan.map((p, i) => `<div class="plan-step ${p[2] ? 'done' : ''}">
          <div class="plan-num">${p[2] ? icon('check') : i + 1}</div>
          <div><div class="plan-title">${esc(p[0])}</div><div class="plan-desc">${esc(p[1])}</div></div>
        </div>`).join('')}</div>
      </div>

      ${transitHtml}
    </div>

    <div class="stack">
      <div class="panel panel-pad">
        <div class="panel-head">
          <div><div class="panel-title">Denyut Pasar</div><div class="panel-sub">Indeks harga kategori · ekonomi ${esc(state.market.economy)} · sentimen ${Number(state.market.sentiment || 0).toFixed(0)}</div></div>
        </div>
        ${pulse}
        <div class="market-note"><strong>Catatan pasar:</strong> ${esc(quote)}</div>
      </div>

      <div class="panel panel-pad">
        <div class="panel-head">
          <div><div class="panel-title">Kabar Pasar</div><div class="panel-sub">Berita, event, dan pergerakan rival</div></div>
        </div>
        ${news ? `<div class="news-list">${news}</div>` : '<div class="muted small">Belum ada kabar.</div>'}
      </div>
    </div>
  </div>`;
}

// ============================================================
// KARTU PASAR & LELANG
// ============================================================
export function renderHubCard(state, hub) {
  const current = state.player.locationId === hub.id;
  const q = E.travelEstimate(state.player.locationId, hub.id);
  const isHome = hub.id === 'home';
  return `<div class="hub-card ${current ? 'active' : ''}" style="--hub-color:${hub.color}">
    <div class="hub-card-top">
      <div><div class="hub-name">${esc(hub.short)}</div><div class="hub-area">${esc(hub.area)}</div></div>
      <span class="tag tag-muted">${isHome ? 'Basis' : esc(hub.accent)}</span>
    </div>
    <div class="hub-tagline">${esc(hub.tagline)}</div>
    <div class="hub-meta">
      <span>${icon('clock')}${current ? 'Di sini' : E.formatMinutes(q.minutes)}</span>
      ${!current && q.cost > 0 ? `<span>${icon('cash')}${fmtShort(q.cost)}</span>` : ''}
    </div>
    ${current
      ? `<button class="btn btn-outline btn-sm" disabled>${icon('home')}Lokasi Saat Ini</button>`
      : `<button class="btn ${isHome ? 'btn-outline' : 'btn-soft'} btn-sm" data-action="travel" data-hub="${hub.id}">${icon('arrowRight')}${isHome ? 'Pulang ke Rumah' : 'Kunjungi'}</button>`}
  </div>`;
}

export function renderAuctionCard(state, a) {
  const t = TEMPLATE_BY_ID[a.templateId];
  const open = a.status === 'open';
  const inspected = !!a.inspected;
  const sellable = E.isSellableItem(a);
  const defects = inspected ? (a.defects || []).filter((d) => !d.repaired) : [];
  const value = inspected
    ? E.computeItemValue(state, { templateId: a.templateId, condition: a.condition, completeness: a.completeness, defects: a.defects, authenticity: a.authenticity, legal: a.legal })
    : E.apparentValue(state, { templateId: a.templateId, condition: a.condition, completeness: a.completeness });
  const highestText = a.highest === 'player' ? 'Kamu (Razz)' : a.highest === 'none' ? 'Belum ada penawaran' : a.leaderName;
  const resultTag = a.status === 'won' ? '<span class="tag tag-lime">Dimiliki Razz</span>'
    : a.status === 'lost' ? `<span class="tag tag-muted">${a.winner === 'Dibatalkan' ? 'Bid gugur' : 'Selesai'}</span>`
    : a.status === 'passed' ? '<span class="tag tag-muted">Tidak terjual</span>'
    : a.highest === 'player' ? '<span class="tag tag-lime">Kamu tertinggi</span>' : '<span class="tag tag-purple">Lelang</span>';
  const tags = [
    `<span class="tag tag-muted">${esc(CONDITION_LABELS[a.condition] || a.condition)}</span>`,
    `<span class="tag tag-muted">${esc(E.completenessLabel(t.category, a.completeness))}</span>`,
  ];
  if (inspected) {
    if (!sellable) tags.push('<span class="tag tag-red">Tidak layak jual</span>');
    else if (defects.length) tags.push(`<span class="tag tag-orange">${defects.length} minus</span>`);
    else tags.push('<span class="tag tag-green">Lolos inspeksi</span>');
  } else tags.push('<span class="tag tag-blue">Belum dicek</span>');

  let insight = '';
  if (inspected && !sellable) {
    insight = `<div class="lc-report">${icon('alert')}<span>${a.authenticity === 'counterfeit' ? 'Terindikasi replika / tidak autentik.' : esc(a.legal?.note || 'Dokumen bermasalah.')}</span></div>`;
  } else if (inspected && defects.length) {
    insight = `<div class="lc-report">${icon('wrench')}<span>Minus: ${defects.map((d) => `<strong>${esc(d.short)}</strong>`).join(', ')}</span></div>`;
  } else if (inspected) {
    insight = `<div class="status-line pos">${icon('checkCircle')}<span>Kondisi & dokumen sesuai · nilai aktual ${fmt(value)}</span></div>`;
  }

  return `<div class="auction-card ${a.status === 'won' ? 'won' : ''}" id="auction-${a.id}">
    <div class="ac-top">
      <div style="min-width:0">
        <div class="ac-name">${t.icon} ${esc(t.brand)} ${esc(t.model)}</div>
        <div class="ac-sub">${esc(t.subcat)} · Balai Lelang SCBD · ${esc(E.auctionEndsLabel(state, a))}</div>
      </div>
      ${resultTag}
    </div>
    <div class="lc-tags">${tags.join('')}</div>
    ${insight}
    <div class="ac-bid-row">
      <div><div class="ac-bid-label">${a.highest === 'none' ? 'Harga pembuka' : a.status === 'open' ? 'Penawaran tertinggi' : 'Harga akhir'}</div><div class="ac-bid">${fmt(a.currentBid)}</div></div>
      <div class="ac-leader right">Tertinggi:<br><strong>${esc(highestText)}</strong></div>
    </div>
    <div class="ac-sub">Min. naik ${fmt(a.minIncrement)} · Premium pembeli 5% · ${a.highest === 'none' && open ? `Nilai estimasi ${fmt(value)}` : `Nilai aktual ${inspected ? fmt(value) : '?'}`}</div>
    ${open ? `<div class="ac-actions">
      <button class="btn ${inspected ? 'btn-outline' : 'btn-soft'} btn-sm" data-action="openInspect" data-kind="auction" data-id="${a.id}">${icon(inspected ? 'eye' : 'search')}${inspected ? 'Hasil Cek' : 'Inspeksi'}</button>
      <button class="btn btn-lime btn-sm" data-action="openBid" data-auction-id="${a.id}" ${a.highest === 'player' ? 'disabled' : ''}>${icon('gavel')}${a.highest === 'player' ? 'Tertinggi' : 'Pasang Bid'}</button>
    </div>` : `<div class="ac-sub">${a.status === 'won' ? `Dimenangkan ${fmt(a.finalPrice || a.currentBid)} + premium. Tiba di inventaris.` : a.status === 'lost' ? `Dimenangkan ${esc(a.winner || '-')} di ${fmt(a.finalPrice || a.currentBid)}.` : 'Tidak ada penawaran yang memenuhi.'}</div>`}
  </div>`;
}

export function renderSpecialCard(state, o) {
  const t = TEMPLATE_BY_ID[o.templateId];
  const left = o.expiresDay - state.day;
  const savings = (o.estimatedValue || 0) - o.total;
  return `<div class="special-card">
    <div class="row between">
      <span class="tag tag-lime">${icon('box')}Paket supplier</span>
      <span class="tag ${left <= 0 ? 'tag-red' : left <= 1 ? 'tag-orange' : 'tag-muted'}">${left <= 0 ? 'Berakhir hari ini' : left === 1 ? 'Berakhir besok' : `${left} hari lagi`}</span>
    </div>
    <div><div class="ac-name">${esc(o.title)}</div><div class="ac-sub">${esc(o.seller)} · ${esc(getHub(o.hubId).short)}</div></div>
    <div class="sc-items">
      <span>${o.qty} unit ${t.icon} ${esc(t.brand)} ${esc(t.model)} · kondisi dicek gudang</span>
      <span>Estimasi nilai pasar ${fmt(o.estimatedValue)} ${savings > 0 ? `· <span class="pos">potensi hemat ${fmtShort(savings)}</span>` : ''}</span>
    </div>
    <div class="row between">
      <div><div class="ac-bid-label">Total + ongkir</div><div class="sc-price">${fmt(o.total)}</div></div>
      <div class="right"><div class="ac-bid-label">Harga grosir</div><div class="mono small">${fmt(o.price)} + kirim ${fmtShort(o.shipping)}</div></div>
    </div>
    <div class="ac-actions"><button class="btn btn-lime btn-sm" data-action="openSpecial" data-offer-id="${o.id}">${icon('cash')}Beli Paket</button></div>
  </div>`;
}

export function renderMarketCard(state, l) {
  const t = TEMPLATE_BY_ID[l.templateId];
  const hub = getHub(l.hubId);
  const inspected = !!l.inspected;
  const sellable = E.isSellableItem(l);
  const unsellable = inspected && !sellable;
  const price = E.effectiveAsking(l);
  const estimate = E.listingMarketEstimate(state, l);
  const diff = estimate - price;
  const defectsOpen = inspected ? (l.defects || []).filter((d) => !d.repaired) : [];
  const claimsCount = l.claims ? Object.keys(l.claims).length : 0;
  const dealActive = !!(l.negotiation && (l.negotiation.status === 'accepted' || l.negotiation.status === 'final') && l.negotiation.finalPrice);
  const left = l.expiresDay - state.day;
  const st = SELLER_TYPES[l.seller.type] || SELLER_TYPES.market_aware;
  const highlight = state.__highlight === l.id;

  const tags = [
    categoryTag(l.templateId),
    `<span class="tag tag-muted">${esc(E.completenessLabel(t.category, l.completeness))}</span>`,
  ];
  if (left <= 0) tags.push('<span class="tag tag-red">Berakhir hari ini</span>');
  else if (left === 1) tags.push('<span class="tag tag-orange">Besok terakhir</span>');
  if (inspected) {
    if (unsellable) tags.push('<span class="tag tag-red">Tidak layak jual</span>');
    else if (diff > 0) tags.push(`<span class="tag tag-green">Potensi ${fmtShort(diff)}</span>`);
    else if (diff < 0) tags.push(`<span class="tag tag-orange">Di atas nilai ${fmtShort(-diff)}</span>`);
    if (defectsOpen.length) tags.push(`<span class="tag tag-orange">${defectsOpen.length} minus</span>`);
  } else if (l.communityReport) {
    tags.push('<span class="tag tag-blue">Ada laporan komunitas</span>');
  }
  if (dealActive) tags.push('<span class="tag tag-lime">Harga deal nego</span>');
  if (l.negotiation && l.negotiation.status === 'open') tags.push('<span class="tag tag-blue">Sedang nego</span>');

  let insight = '';
  if (unsellable) {
    insight += `<div class="lc-report">${icon('alert')}<span>${l.authenticity === 'counterfeit' ? 'Terindikasi tidak autentik / replika. Jangan dibeli untuk dijual kembali.' : esc(l.legal?.note || 'Dokumen tidak valid / bermasalah.')}</span></div>`;
  } else if (inspected && defectsOpen.length) {
    insight += `<div class="lc-report">${icon('wrench')}<span>Temuan: ${defectsOpen.map((d) => `<strong>${esc(d.short)}</strong>`).join(', ')}</span></div>`;
  } else if (inspected) {
    insight += `<div class="status-line pos">${icon('checkCircle')}<span>Lolos inspeksi · autentik & tidak ada minus berarti</span></div>`;
  }
  if (!inspected && l.communityReport) {
    insight += `<div class="lc-report">${icon('alert')}<span>${esc(l.communityReport.text)}</span></div>`;
  }
  if (claimsCount) insight += `<div class="status-line">${icon('info')}<span>${claimsCount}/4 pertanyaan ke penjual sudah dijawab</span></div>`;

  const ribbon = inspected
    ? (unsellable ? '<div class="lc-ribbon red">Tidak layak</div>' : '<div class="lc-ribbon">Sudah dicek</div>')
    : (l.communityReport ? '<div class="lc-ribbon blue">Laporan</div>' : '');

  return `<article class="listing-card ${inspected ? 'inspected' : ''} ${unsellable ? 'unsellable' : ''}" id="listing-${l.id}"${highlight ? ' style="box-shadow:0 0 0 2px rgba(217,255,91,.65)"' : ''}>
    ${ribbon}
    <div class="lc-top">
      <div class="lc-icon">${t.icon}</div>
      <div class="lc-head">
        <div class="lc-source"><span class="src">${esc(l.source)}</span>${l.online ? '<span class="tag tag-blue">Online</span>' : ''}<span class="tag tag-muted">${esc(hub.short)}</span></div>
        <div class="lc-name">${esc(t.brand)} ${esc(t.model)}</div>
        <div class="lc-model">${esc(t.subcat)} · ${t.year} · ${esc(CONDITION_LABELS[l.condition] || l.condition)}</div>
      </div>
    </div>
    <div class="lc-tags">${tags.join('')}</div>
    <div class="lc-price-row">
      <div>
        <div class="lc-ask-label">${dealActive ? 'Harga deal nego' : 'Harga penjual'}</div>
        <div class="lc-ask">${fmt(price)}</div>
        ${l.askingPrice !== price ? `<div class="xs muted"><s>${fmt(l.askingPrice)}</s></div>` : ''}
      </div>
      <div class="lc-est">
        <div class="lc-est-val">${unsellable ? '<span class="neg">Tidak layak jual</span>' : fmt(estimate)}</div>
        <div class="lc-est-label">${inspected ? 'Nilai pasar aktual' : 'Estimasi nilai tampak'}</div>
      </div>
    </div>
    ${insight}
    <div class="lc-seller">
      <div class="avatar sm">${initials(l.seller.name)}</div>
      <div class="lc-seller-info">
        <div class="lc-seller-name">${esc(l.seller.name)}</div>
        <div class="lc-seller-type" title="${esc(st.personality || '')}">${esc(st.label)} · ${esc(st.personality || '')}</div>
      </div>
      <span class="tag tag-muted">${fmtShort(E.buyQuote(state, l, { delivery: 'courier' }).shipping)} kirim</span>
    </div>
    <div class="lc-actions">
      <button class="btn ${inspected ? 'btn-outline' : 'btn-soft'} btn-sm" data-action="openInspect" data-kind="listing" data-id="${l.id}">${icon(inspected ? 'eye' : 'search')}${inspected ? 'Hasil Cek' : 'Inspeksi'}</button>
      <button class="btn btn-outline btn-sm" data-action="openClaims" data-listing-id="${l.id}">${icon('info')}Tanya</button>
      <button class="btn btn-outline btn-sm" data-action="openNegotiation" data-listing-id="${l.id}">${icon('scales')}${l.negotiation ? (dealActive ? 'Lihat Deal' : 'Lanjut Nego') : 'Nego'}</button>
      ${unsellable
        ? `<button class="btn btn-lime btn-sm disabled" disabled title="Barang tidak layak jual">${icon('cash')}Beli</button>`
        : `<button class="btn btn-lime btn-sm" data-action="openBuy" data-listing-id="${l.id}">${icon('cash')}Beli</button>`}
    </div>
  </article>`;
}

function filteredMarket(state, ui) {
  const m = ui.market;
  let arr = state.marketListings.slice();
  if (m.hub !== 'all') arr = arr.filter((l) => l.hubId === m.hub);
  if (m.category !== 'all') arr = arr.filter((l) => TEMPLATE_BY_ID[l.templateId].category === m.category);
  if (m.only === 'inspected') arr = arr.filter((l) => !!l.inspected);
  else if (m.only === 'uninspected') arr = arr.filter((l) => !l.inspected);
  else if (m.only === 'deals') arr = arr.filter((l) => listingDeal(state, l).diffPct >= 8);
  const q = (m.q || '').trim().toLowerCase();
  if (q) {
    arr = arr.filter((l) => {
      const t = TEMPLATE_BY_ID[l.templateId];
      const text = [t.brand, t.model, t.subcat, t.category, CATEGORIES[t.category].label, l.seller.name, l.source, getHub(l.hubId).short].join(' ').toLowerCase();
      return text.includes(q);
    });
  }
  const score = (l) => listingDeal(state, l).diffPct + (l.inspected ? 6 : 0);
  switch (m.sort) {
    case 'priceAsc': arr.sort((a, b) => E.effectiveAsking(a) - E.effectiveAsking(b)); break;
    case 'priceDesc': arr.sort((a, b) => E.effectiveAsking(b) - E.effectiveAsking(a)); break;
    case 'newest': arr.sort((a, b) => b.listedDay - a.listedDay); break;
    case 'ending': arr.sort((a, b) => a.expiresDay - b.expiresDay || b.listedDay - a.listedDay); break;
    case 'value': arr.sort((a, b) => E.listingMarketEstimate(state, b) - E.listingMarketEstimate(state, a)); break;
    default: arr.sort((a, b) => score(b) - score(a));
  }
  return arr;
}

function renderMarket(state, ui) {
  const m = ui.market;
  const loc = getHub(state.player.locationId);
  const qHome = E.travelEstimate(state.player.locationId, 'home');
  const openAuctions = state.auctions.filter((a) => a.status === 'open');
  const specials = state.specialOffers.filter((o) => o.status === 'open');
  const filtered = filteredMarket(state, ui);
  const total = state.marketListings.length;
  const dealsCount = state.marketListings.filter((l) => listingDeal(state, l).diffPct >= 8).length;
  const inspectedCount = state.marketListings.filter((l) => l.inspected).length;

  const chip = (key, label, count) => `<button class="chip-filter ${m.only === key ? 'active' : ''}" data-action="setMarketOnly" data-only="${key}">${label}<span class="count">${count}</span></button>`;

  const actions = `<span class="chip">${icon('home')}${esc(loc.short)}</span>
    ${state.player.locationId !== 'home' ? `<button class="btn btn-outline btn-sm" data-action="travel" data-hub="home">${icon('home')}Pulang · ${E.formatMinutes(qHome.minutes)} · ${fmtShort(qHome.cost)}</button>` : ''}`;

  return `${pageHead('Pasar & Lokasi', 'Pasar Barang Bekas', 'Harga, kondisi, dan cerita penjual berbeda-beda. Inspeksi dulu sebelum membayar — atau ambil risiko dengan mata tertutup.', actions)}

  <div class="hub-strip">
    ${renderHubCard(state, HOME_HUB)}
    ${HUBS.map((h) => renderHubCard(state, h)).join('')}
  </div>

  ${openAuctions.length ? `<div class="section">
    <div class="row between wrap"><div class="strip-title">${icon('gavel')}Lelang Berjalan</div><button class="link-btn" data-action="goTab" data-page="auctions">Semua lelang ${icon('arrowRight')}</button></div>
    <div class="auction-strip">${openAuctions.slice(0, 4).map((a) => renderAuctionCard(state, a)).join('')}</div>
  </div>` : ''}

  ${specials.length ? `<div class="strip-title">${icon('box')}Penawaran Supplier</div>
  <div class="special-strip">${specials.map((o) => renderSpecialCard(state, o)).join('')}</div>` : ''}

  <div class="toolbar">
    <div class="search-box">${icon('search')}<input id="market-search" type="search" placeholder="Cari barang, merek, penjual..." value="${esc(m.q)}" autocomplete="off" /></div>
    <select class="select" id="market-category" aria-label="Filter kategori">
      <option value="all"${m.category === 'all' ? ' selected' : ''}>Semua Kategori</option>
      ${CATEGORY_KEYS.map((k) => `<option value="${k}"${m.category === k ? ' selected' : ''}>${CATEGORIES[k].icon} ${esc(CATEGORIES[k].label)}</option>`).join('')}
    </select>
    <select class="select" id="market-hub" aria-label="Filter lokasi">
      <option value="all"${m.hub === 'all' ? ' selected' : ''}>Semua Lokasi</option>
      ${HUBS.map((h) => `<option value="${h.id}"${m.hub === h.id ? ' selected' : ''}>${esc(h.short)}</option>`).join('')}
    </select>
    <select class="select" id="market-sort" aria-label="Urutkan">
      <option value="recommended"${m.sort === 'recommended' ? ' selected' : ''}>Rekomendasi</option>
      <option value="priceAsc"${m.sort === 'priceAsc' ? ' selected' : ''}>Harga termurah</option>
      <option value="priceDesc"${m.sort === 'priceDesc' ? ' selected' : ''}>Harga tertinggi</option>
      <option value="value"${m.sort === 'value' ? ' selected' : ''}>Nilai pasar tertinggi</option>
      <option value="newest"${m.sort === 'newest' ? ' selected' : ''}>Listing terbaru</option>
      <option value="ending"${m.sort === 'ending' ? ' selected' : ''}>Segera berakhir</option>
    </select>
  </div>
  <div class="row between wrap mb-16">
    <div class="chips">
      ${chip('all', 'Semua', total)}
      ${chip('deals', 'Potensi margin', dealsCount)}
      ${chip('inspected', 'Sudah dicek', inspectedCount)}
      ${chip('uninspected', 'Belum dicek', total - inspectedCount)}
    </div>
    <div class="status-line">${icon('search')}<span>${filtered.length} dari ${total} listing ditampilkan</span>${(m.q || m.category !== 'all' || m.hub !== 'all' || m.only !== 'all') ? `<button class="link-btn" data-action="resetMarketFilters">Reset filter</button>` : ''}</div>
  </div>

  ${filtered.length ? `<div class="listing-grid">${filtered.map((l) => renderMarketCard(state, l)).join('')}</div>`
    : emptyState('search', 'Tidak ada listing yang cocok', 'Coba ubah kata kunci atau reset filter untuk melihat semua barang yang tersedia.', `<button class="btn btn-outline btn-sm" data-action="resetMarketFilters">${icon('reset')}Reset Filter</button>`)}`;
}

// ============================================================
// INVENTARIS
// ============================================================
function renderInventoryCard(state, item) {
  const t = TEMPLATE_BY_ID[item.templateId];
  const active = state.listings.find((l) => l.itemUid === item.uid && l.status === 'active') || null;
  const revealed = !!item.revealed;
  const value = E.computeItemValue(state, item);
  const sellable = E.isSellableItem(item);
  const profit = value - item.costBasis;
  const defects = item.defects || [];

  if (!revealed) {
    return `<div class="inv-card">
      <div class="inv-head">
        <div class="lc-icon">${t.icon}</div>
        <div class="inv-info">
          <div class="inv-name">${esc(item.name)}</div>
          <div class="inv-sub">${esc(CATEGORIES[item.category].short)} · ${esc(CONDITION_LABELS[item.condition] || item.condition)} · belum diperiksa</div>
          <div class="lc-tags mt-8"><span class="tag tag-blue">Belum dibuka</span><span class="tag tag-muted">Modal ${fmtShort(item.costBasis)}</span></div>
        </div>
      </div>
      <div class="inv-note">${icon('info')}<span>Barang belum diperiksa. Buka dulu untuk mengetahui minus tersembunyi, keaslian, dan apakah layak dijual kembali.</span></div>
      <div class="lc-actions" style="padding-top:0">
        <button class="btn btn-lime btn-sm" data-action="revealItem" data-item-uid="${item.uid}">${icon('search')}Buka & Periksa · 30 mnt</button>
      </div>
    </div>`;
  }

  const defectRows = defects.length ? `<div class="defect-list">${defects.map((d) => {
    const canFix = !d.repaired && d.repairable && d.repairCost;
    const meta = d.repaired
      ? 'Sudah diperbaiki · nilai pulih'
      : canFix
        ? `Perbaikan ${fmt(d.repairCost)} · ${E.formatMinutes(d.timeMin)}${d.cosmetic ? ' · kosmetik' : ''}`
        : `Tidak bisa diperbaiki · nilai ×${Number(d.penalty || 1).toFixed(2)}`;
    return `<div class="defect ${d.repaired ? 'fixed' : ''}">
      <div class="defect-info"><strong>${esc(d.label)}</strong><span>${meta}</span></div>
      ${canFix ? `<button class="btn btn-outline btn-xs" data-action="repairDefect" data-item-uid="${item.uid}" data-defect-id="${d.id}" ${active ? 'disabled title="Tarik listing dulu"' : ''}>${icon('wrench')}Perbaiki</button>` : ''}
    </div>`;
  }).join('')}</div>` : `<div class="status-line pos">${icon('checkCircle')}<span>Tidak ada minus yang tercatat.</span></div>`;

  let note;
  if (!sellable) {
    note = `<div class="inv-note bad">${icon('alert')}<span><strong>Tidak layak jual.</strong> ${esc(item.authenticity === 'counterfeit' ? 'Barang terindikasi tidak autentik / replika.' : (item.legal?.note || 'Dokumen bermasalah.'))} Barang ini tidak bisa dipasang listing; pertimbangkan untuk dimusnahkan.</span></div>`;
  } else if (active) {
    note = `<div class="inv-note">${icon('tag')}<span>Barang sedang tayang di listing seharga <strong>${fmt(active.price)}</strong> dengan ${(active.offers || []).filter((o) => o.status === 'pending').length} penawaran pending.</span></div>`;
  } else {
    note = `<div class="inv-note ok">${icon('shield')}<span>Autentik & layak jual · ${esc(item.legal?.note || 'Dokumen aman')}</span></div>`;
  }

  const actions = [];
  if (active) {
    actions.push(`<button class="btn btn-outline btn-sm" data-action="goTab" data-page="listings">${icon('tag')}Lihat Listing</button>`);
  } else if (sellable) {
    actions.push(`<button class="btn btn-lime btn-sm" data-action="openListModal" data-item-uid="${item.uid}">${icon('tag')}Pasang Listing</button>`);
  } else {
    actions.push(`<button class="btn btn-danger btn-sm" data-action="discardPrompt" data-item-uid="${item.uid}">${icon('alert')}Musnahkan</button>`);
  }

  return `<div class="inv-card ${active ? 'listed' : ''} ${!sellable ? 'bad' : ''}">
    <div class="inv-head">
      <div class="lc-icon">${t.icon}</div>
      <div class="inv-info">
        <div class="inv-name">${esc(item.name)}</div>
        <div class="inv-sub">${esc(CATEGORIES[item.category].short)} · ${esc(CONDITION_LABELS[item.condition] || item.condition)} · ${esc(E.completenessLabel(item.category, item.completeness))}</div>
        <div class="lc-tags mt-8">${categoryTag(item.templateId)}<span class="tag tag-muted">Dibeli Hari ${item.acquiredDay}</span>${active ? '<span class="tag tag-blue">Tayang</span>' : ''}${!sellable ? '<span class="tag tag-red">Tidak layak jual</span>' : ''}</div>
      </div>
    </div>
    <div class="cost-grid">
      <div class="cost-cell"><span>Modal total</span><strong title="${fmt(item.costBasis)}">${fmt(item.costBasis)}</strong></div>
      <div class="cost-cell"><span>Nilai pasar</span><strong title="${fmt(value)}">${fmt(value)}</strong></div>
      <div class="cost-cell"><span>Potensi laba</span><strong class="${profit >= 0 ? 'pos' : 'neg'}" title="${fmt(profit)}">${fmtSigned(profit)}</strong></div>
    </div>
    ${defectRows}
    ${note}
    <div class="lc-actions" style="padding-top:0">${actions.join('')}</div>
  </div>`;
}

function renderInventory(state, ui) {
  const fs = E.financeSummary(state);
  const actions = `<span class="chip">${icon('box')}${state.inventory.length} barang · ${fmtShort(fs.inventoryValue)}</span>
    <button class="btn btn-lime btn-sm" data-action="goTab" data-page="market">${icon('store')}Cari Barang</button>`;
  const transit = state.transit.length ? `<div class="section">
    <div class="strip-title">${icon('truck')}Dalam Pengiriman · ${state.transit.length}</div>
    <div class="inv-grid">${state.transit.map((tr) => {
      const tpl = TEMPLATE_BY_ID[tr.item.templateId];
      return `<div class="inv-card listed">
        <div class="inv-head">
          <div class="lc-icon">${tpl?.icon || '📦'}</div>
          <div class="inv-info">
            <div class="inv-name">${esc(tr.item.name)}</div>
            <div class="inv-sub">Dari ${esc(tr.sellerName || 'penjual')} · ${tr.item.revealed ? 'sudah diperiksa' : 'belum diperiksa'}</div>
            <div class="lc-tags mt-8"><span class="tag tag-blue">${icon('truck')}Kurir</span><span class="tag tag-muted">Tiba Hari ${tr.arriveDay}</span></div>
          </div>
        </div>
        <div class="inv-note">${icon('info')}<span>Barang tiba di inventaris saat kamu memulai Hari ${tr.arriveDay}. Modal tercatat ${fmt(tr.item.costBasis)}.</span></div>
      </div>`;
    }).join('')}</div>
  </div>` : '';

  return `${pageHead('Stok & Perawatan', 'Inventaris', 'Barang yang sudah kamu beli. Buka kemasannya, perbaiki minus yang layak, lalu pasang listing dengan harga yang tepat.', actions)}
  ${transit}
  ${state.inventory.length ? `<div class="inv-grid">${state.inventory.map((it) => renderInventoryCard(state, it)).join('')}</div>`
    : emptyState('box', 'Belum ada barang di inventaris', 'Belanja barang di bawah harga pasar, inspeksi kondisinya, lalu jual kembali dengan margin sehat.', `<button class="btn btn-lime" data-action="goTab" data-page="market">${icon('store')}Buka Pasar</button>`)}`;
}

// ============================================================
// LISTING & PENAWARAN
// ============================================================
function renderOfferCard(state, listing, offer) {
  const net = offerNet(state, listing, offer);
  const def = BUYER_TYPES[offer.type] || { label: offer.type, desc: '' };
  const disc = listing.price > 0 ? Math.round(((listing.price - offer.amount) / listing.price) * 100) : 0;
  const expired = offer.expiresDay < state.day || (offer.expiresDay === state.day && state.clock >= DAY_END);
  const expires = offer.expiresDay <= state.day ? (expired ? 'Kedaluwarsa' : 'Berlaku sampai malam ini') : `Berlaku sampai Hari ${offer.expiresDay}`;
  return `<div class="offer-card ${offer.vip ? 'vip' : ''}">
    <div class="offer-top">
      <div class="avatar sm">${initials(offer.buyer.name)}</div>
      <div class="offer-main">
        <div class="offer-buyer">${esc(offer.buyer.name)} <span class="tag ${buyerTone(offer.type)}">${esc(offer.buyer.label || def.label)}</span>${offer.vip ? '<span class="tag tag-lime">VIP</span>' : ''}${offer.round > 1 ? `<span class="tag tag-muted">Ronde ${offer.round}</span>` : ''}</div>
        <div class="offer-item">${esc(listing.itemName)} · Harga listing ${fmt(listing.price)}</div>
      </div>
      <div class="offer-amount"><strong>${fmt(offer.amount)}</strong><span>${disc > 0 ? `−${disc}% dari listing` : 'Sesuai harga listing'}</span></div>
    </div>
    <div class="offer-msg">“${esc(offer.message)}”</div>
    <div class="offer-meta">
      <span class="tag tag-muted">${icon('truck')}${offer.fulfillment === 'pickup' ? 'Ambil sendiri' : 'Kirim kurir'}</span>
      <span class="tag ${expired ? 'tag-red' : offer.expiresDay <= state.day ? 'tag-orange' : 'tag-muted'}">${icon('clock')}${expires}</span>
      ${net ? `<span>Bersih est. <strong class="mono">${fmt(net.net)}</strong></span><span>Laba est. <strong class="mono ${net.profit >= 0 ? 'pos' : 'neg'}">${fmtSigned(net.profit)}</strong></span>` : ''}
    </div>
    <div class="offer-actions">
      <button class="btn btn-lime btn-sm" data-action="acceptOffer" data-listing-id="${listing.id}" data-offer-id="${offer.id}" ${expired ? 'disabled' : ''}>${icon('check')}Terima</button>
      <button class="btn btn-outline btn-sm" data-action="openCounter" data-listing-id="${listing.id}" data-offer-id="${offer.id}" ${expired ? 'disabled' : ''}>${icon('scales')}Counter</button>
      <button class="btn btn-danger btn-sm" data-action="rejectOfferPrompt" data-listing-id="${listing.id}" data-offer-id="${offer.id}">${icon('x')}Tolak</button>
    </div>
  </div>`;
}

function renderActiveListing(state, l) {
  const t = TEMPLATE_BY_ID[l.templateId];
  const item = E.getItem(state, l.itemUid);
  const value = item ? E.computeItemValue(state, item) : 0;
  const pending = (l.offers || []).filter((o) => o.status === 'pending');
  const pressure = (l.pressureUntilDay || 0) >= state.day ? (l.pressure || 0) : 0;
  const left = l.expiresDay - state.day;
  const priceChangedToday = l.lastPriceChangeDay === state.day;
  const views = Math.round(l.views || 0);
  return `<div class="listing-wide">
    <div class="lw-main">
      <div class="lc-icon">${t.icon}</div>
      <div class="lw-info">
        <div class="lw-name">${esc(l.itemName)}</div>
        <div class="lw-sub">${esc(CATEGORIES[l.category].short)} · dipasang Hari ${l.createdDay} · ${left <= 0 ? 'berakhir hari ini' : `${left} hari lagi`}</div>
      </div>
      <div class="lw-price"><strong>${fmt(l.price)}</strong><span>nilai ${fmt(value)}</span></div>
    </div>
    <div class="lw-stats">
      <span class="tag tag-muted">${icon('eye')}${views} dilihat</span>
      <span class="tag ${pending.length ? 'tag-lime' : 'tag-muted'}">${icon('bell')}${pending.length} penawaran</span>
      ${l.price < value ? `<span class="tag tag-green">Di bawah nilai ${fmtShort(value - l.price)}</span>` : l.price > value ? `<span class="tag tag-orange">${fmtShort(l.price - value)} di atas nilai</span>` : '<span class="tag tag-muted">Sesuai nilai</span>'}
      ${l.promo && (l.promoUntilDay || 0) >= state.day ? '<span class="tag tag-orange">Promo aktif</span>' : ''}
      ${(l.boostedUntilDay || 0) >= state.day ? '<span class="tag tag-lime">Sedang ramai</span>' : ''}
      ${priceChangedToday ? '<span class="tag tag-muted">Harga diubah hari ini</span>' : ''}
    </div>
    ${pressure > 0 ? `<div class="pressure-note">${icon('alert')}<span>Tekanan kompetitor: peluang pembeli turun sekitar ${Math.round(Math.min(0.06, pressure * 0.5) * 100)}% sampai Hari ${l.pressureUntilDay}.</span></div>` : ''}
    <div class="lw-actions">
      <button class="btn btn-outline btn-sm" data-action="openPriceListing" data-listing-id="${l.id}" ${priceChangedToday ? 'disabled title="Sudah diubah hari ini"' : ''}>${icon('tag')}Ubah Harga</button>
      <button class="btn btn-outline btn-sm" data-action="promoteListing" data-listing-id="${l.id}" ${l.promo ? 'disabled' : ''}>${icon('sparkles')}${l.promo ? 'Sudah Promo' : 'Promosi · Rp50 rb'}</button>
      ${pending.length ? `<button class="btn btn-soft btn-sm" data-action="switchTab" data-tab="offers">${icon('bell')}Lihat Penawaran</button>` : ''}
      <button class="btn btn-danger btn-sm" data-action="delistPrompt" data-listing-id="${l.id}">${icon('x')}Tarik</button>
    </div>
  </div>`;
}

function renderListings(state, ui) {
  const pending = E.pendingOffers(state).sort((a, b) => b.offer.amount - a.offer.amount);
  const active = E.activeListings(state).sort((a, b) => b.createdDay - a.createdDay);
  const sales = state.sales || [];
  const tab = ui.listingsTab;

  const tabs = `<div class="tabs">
    <button class="tab-btn ${tab === 'offers' ? 'active' : ''}" data-action="switchTab" data-tab="offers">${icon('bell')}Penawaran Masuk<span class="n">${pending.length}</span></button>
    <button class="tab-btn ${tab === 'active' ? 'active' : ''}" data-action="switchTab" data-tab="active">${icon('tag')}Listing Aktif<span class="n">${active.length}</span></button>
    <button class="tab-btn ${tab === 'sales' ? 'active' : ''}" data-action="switchTab" data-tab="sales">${icon('list')}Riwayat Penjualan<span class="n">${sales.length}</span></button>
  </div>`;

  let content = '';
  if (tab === 'offers') {
    content = pending.length
      ? `<div class="grid-2">${pending.map(({ listing, offer }) => renderOfferCard(state, listing, offer)).join('')}</div>`
      : emptyState('bell', 'Belum ada penawaran masuk', 'Listing aktif akan mulai menerima tawaran pembeli setiap pergantian hari. Harga yang kompetitif dan promo mempercepat datangnya pembeli.', `<button class="btn btn-outline btn-sm" data-action="switchTab" data-tab="active">${icon('tag')}Lihat Listing Aktif</button>`);
  } else if (tab === 'active') {
    content = active.length
      ? `<div class="stack">${active.map((l) => renderActiveListing(state, l)).join('')}</div>`
      : emptyState('tag', 'Belum ada listing aktif', 'Barang di inventaris tidak akan terjual sendiri. Pasang listing dengan harga yang kompetitif agar pembeli mulai menawar.', `<button class="btn btn-lime btn-sm" data-action="goTab" data-page="inventory">${icon('box')}Buka Inventaris</button>`);
  } else {
    if (!sales.length) {
      content = emptyState('list', 'Belum ada penjualan', 'Setiap penjualan tercatat di sini lengkap dengan harga bruto, fee, modal, dan laba bersih. Tutup penawaran pertamamu untuk memulai.', `<button class="btn btn-outline btn-sm" data-action="switchTab" data-tab="offers">${icon('bell')}Lihat Penawaran</button>`);
    } else {
      const totalProfit = sales.reduce((a, s) => a + (s.profit || 0), 0);
      content = `<div class="row between wrap mb-16">
        <div class="mini-stats">
          <div class="mini-stat"><span>Total penjualan</span><strong>${sales.length}</strong></div>
          <div class="mini-stat"><span>Total bruto</span><strong>${fmt(sales.reduce((a, s) => a + s.price, 0))}</strong></div>
          <div class="mini-stat"><span>Total laba</span><strong class="${totalProfit >= 0 ? 'pos' : 'neg'}">${fmt(totalProfit)}</strong></div>
        </div>
        <button class="link-btn" data-action="goTab" data-page="market">Cari barang lagi ${icon('arrowRight')}</button>
      </div>
      <div class="table-wrap"><table class="data">
        <thead><tr><th>Hari</th><th>Barang</th><th>Pembeli</th><th class="num">Bruto</th><th class="num">Biaya</th><th class="num">Modal</th><th class="num">Laba</th><th class="num">Lama</th></tr></thead>
        <tbody>${sales.map((s) => `<tr>
          <td class="num">H${s.day}</td>
          <td><div class="tx-type">${TEMPLATE_BY_ID[s.templateId]?.icon || '📦'} ${esc(s.itemName)}</div><div class="ledger-note">${esc(BUYER_TYPES[s.buyerType]?.label || s.buyerType || 'Pembeli')}</div></td>
          <td>${esc(s.buyerName)}</td>
          <td class="num">${fmt(s.price)}</td>
          <td class="num">${fmt((s.fee || 0) + (s.packing || 0))}</td>
          <td class="num">${fmt(s.cogs)}</td>
          <td class="num ${s.profit >= 0 ? 'pos' : 'neg'}">${fmtSigned(s.profit)}</td>
          <td class="num">${s.daysToSell} hari</td>
        </tr>`).join('')}</tbody>
      </table></div>`;
    }
  }

  return `${pageHead('Penjualan', 'Listing & Penawaran', 'Pembeli bisa menawar, menunda, atau pergi. Penawaran memiliki batas waktu dan setiap counter memakan 5 menit.', `<button class="btn btn-lime btn-sm" data-action="goTab" data-page="inventory">${icon('tag')}Pasang dari Inventaris</button>`)}
  ${tabs}
  ${content}`;
}

// ============================================================
// LELANG
// ============================================================
function renderAuctions(state, ui) {
  const open = state.auctions.filter((a) => a.status === 'open');
  const closed = state.auctions.filter((a) => a.status !== 'open');
  return `${pageHead('Balai Lelang SCBD', 'Lelang Barang Langka', 'Menang lelang berarti membayar harga bid ditambah premium pembeli 5%. Barang dikirim dan tiba besok pagi. Inspeksi lot sebelum menawar.', `<button class="btn btn-outline btn-sm" data-action="goTab" data-page="market">${icon('store')}Kembali ke Pasar</button>`)}
  <div class="strip-title">${icon('gavel')}Lot Aktif · ${open.length}</div>
  ${open.length ? `<div class="auction-strip">${open.map((a) => renderAuctionCard(state, a)).join('')}</div>`
    : emptyState('gavel', 'Tidak ada lelang aktif', 'Lelang baru dibuka lewat event pasar atau saat kamu maju ke level bisnis berikutnya.', `<button class="btn btn-outline btn-sm" data-action="endDayPrompt">${icon('moon')}Akhiri Hari</button>`)}
  ${closed.length ? `<div class="section">
    <div class="strip-title">${icon('list')}Hasil Lelang Terakhir</div>
    <div class="auction-strip">${closed.slice(0, 8).map((a) => renderAuctionCard(state, a)).join('')}</div>
  </div>` : ''}`;
}

// ============================================================
// KEUANGAN
// ============================================================
function renderFinance(state, ui) {
  const fs = E.financeSummary(state);
  const capsV = E.caps(state);
  const totalAssets = Math.max(0, fs.totalAssets);
  const pct = (v) => totalAssets > 0 ? Math.max(0, Math.min(100, (v / totalAssets) * 100)) : 0;
  const ledger = state.ledger || [];
  const debt = fs.loan + fs.unpaid;

  return `${pageHead('Arus Kas & Buku Besar', 'Keuangan', 'Semua transaksi tercatat otomatis: pembelian, perbaikan, penjualan, biaya, transfer, pinjaman, dan bunga harian.', `<button class="btn btn-outline btn-sm" data-action="openTransfer" data-direction="toBank">${icon('bank')}Transfer Dana</button>`)}
  <div class="fin-top">
    <div class="kpi lime"><div class="kpi-label">${icon('cash')}Kas Tunai</div><div class="kpi-value" title="${fmt(fs.cash)}">${fmt(fs.cash)}</div><div class="kpi-foot">Uang fisik untuk transaksi tunai & inspeksi</div></div>
    <div class="kpi"><div class="kpi-label">${icon('bank')}Saldo Bank</div><div class="kpi-value" title="${fmt(fs.bank)}">${fmt(fs.bank)}</div><div class="kpi-foot">Hasil penjualan masuk ke bank</div></div>
    <div class="kpi"><div class="kpi-label">${icon('box')}Nilai Inventaris</div><div class="kpi-value" title="${fmt(fs.inventoryValue)}">${fmt(fs.inventoryValue)}</div><div class="kpi-foot">Modal tercatat ${fmtShort(fs.inventoryCost)}</div></div>
    <div class="kpi"><div class="kpi-label">${icon('trendUp')}Kekayaan Bersih</div><div class="kpi-value" title="${fmt(fs.netWorth)}">${fmt(fs.netWorth)}</div><div class="kpi-foot">Aset ${fmtShort(fs.totalAssets)} − Utang ${fmtShort(fs.liabilities)}</div></div>
  </div>

  <div class="grid-2 section">
    <div class="panel panel-pad panel-dark">
      <div class="panel-head"><div><div class="panel-title">Laporan Laba Rugi</div><div class="panel-sub">Kumulatif sejak Hari 1</div></div><span class="tag ${fs.netProfit >= 0 ? 'tag-green' : 'tag-red'}">${fs.netProfit >= 0 ? 'Profit' : 'Rugi'}</span></div>
      <div class="pl-row"><span>${icon('cash')}Omzet penjualan</span><strong>${fmt(fs.revenue)}</strong></div>
      <div class="pl-row"><span>${icon('box')}Harga pokok terjual (modal)</span><strong>−${fmt(fs.cogs)}</strong></div>
      <div class="pl-row"><span>${icon('scales')}Laba kotor</span><strong class="${fs.grossProfit >= 0 ? 'pos' : 'neg'}">${fmt(fs.grossProfit)}</strong></div>
      <div class="pl-row"><span>${icon('wallet')}Beban operasional, fee & bunga</span><strong>−${fmt(fs.opex)}</strong></div>
      <div class="pl-row total"><span>Laba bersih</span><strong class="${fs.netProfit >= 0 ? 'pos' : 'neg'}">${fmt(fs.netProfit)}</strong></div>
      <div class="hint small muted mt-12">Laba kotor = omzet − modal barang terjual. Laba bersih = laba kotor − seluruh beban (termasuk fee platform, packing, transport, operasional, dan bunga).</div>
    </div>

    <div class="stack">
      <div class="panel panel-pad">
        <div class="panel-head"><div><div class="panel-title">Komposisi Aset</div><div class="panel-sub">Total aset ${fmt(fs.totalAssets)}</div></div></div>
        <div class="bar-stack">
          <i style="width:${pct(fs.cash)}%;background:var(--lime)"></i>
          <i style="width:${pct(fs.bank)}%;background:var(--blue)"></i>
          <i style="width:${pct(fs.inventoryValue)}%;background:var(--purple)"></i>
        </div>
        <div class="legend">
          <span><i style="background:var(--lime)"></i>Tunai ${fmtShort(fs.cash)}</span>
          <span><i style="background:var(--blue)"></i>Bank ${fmtShort(fs.bank)}</span>
          <span><i style="background:var(--purple)"></i>Stok ${fmtShort(fs.inventoryValue)}</span>
        </div>
        <div class="quick-fin">
          <button class="btn btn-outline btn-sm" data-action="openTransfer" data-direction="toBank">${icon('bank')}Ke Bank</button>
          <button class="btn btn-outline btn-sm" data-action="openTransfer" data-direction="toCash">${icon('cash')}Ke Tunai</button>
          <button class="btn btn-outline btn-sm" data-action="openBorrow" ${capsV.loanLimit <= 0 || fs.loan >= capsV.loanLimit ? 'disabled title="Pinjaman belum tersedia / limit penuh"' : ''}>${icon('plus')}Pinjam</button>
        </div>
      </div>
      <div class="debt-box">
        <div class="row between wrap">
          <div><div class="kpi-label">${icon('alert')}Utang & Kewajiban</div>
            <div class="kpi-value" style="font-size:20px;margin-top:4px" title="${fmt(debt)}">${fmt(debt)}</div>
            <div class="kpi-foot">Pinjaman ${fmtShort(fs.loan)} · Belum terbayar ${fmtShort(fs.unpaid)} · Limit pinjaman ${capsV.loanLimit ? fmtShort(capsV.loanLimit) : 'terkunci'}</div>
          </div>
          <button class="btn ${debt > 0 ? 'btn-orange' : 'btn-outline'} btn-sm" data-action="openRepay" ${debt <= 0 ? 'disabled' : ''}>${icon('wallet')}Bayar Utang</button>
        </div>
        ${capsV.loanLimit <= 0 ? `<div class="hint small muted mt-8">Pinjaman usaha terbuka di Level 2 (Professional Reseller).</div>` : `<div class="hint small muted mt-8">Bunga 0,1% per hari dari pokok pinjaman ditambahkan otomatis saat pergantian hari.</div>`}
      </div>
    </div>
  </div>

  <div class="section">
    <div class="panel-head">
      <div><div class="panel-title">Buku Besar Transaksi</div><div class="panel-sub">${ledger.length} transaksi tercatat · terbaru di atas</div></div>
      <span class="tag tag-muted">${icon('shield')}Saldo selalu sinkron</span>
    </div>
    <div class="table-wrap"><table class="data">
      <thead><tr><th>Waktu</th><th>Transaksi</th><th>Metode</th><th class="num">Tunai</th><th class="num">Bank</th></tr></thead>
      <tbody>${ledger.slice(0, 150).map((r) => {
        const meta = LEDGER_META[r.type] || [r.type, 'muted'];
        return `<tr>
          <td class="num">H${r.day} · ${formatClock(r.clock)}</td>
          <td><div class="tx-type"><i class="dot ${meta[1] === 'muted' ? '' : meta[1]}"></i><strong>${esc(r.label)}</strong> <span class="tag tag-muted">${esc(meta[0])}</span></div><div class="ledger-note">${esc(r.note || '')}</div></td>
          <td>${esc(methodText(r.method))}</td>
          <td class="num ${r.cashDelta > 0 ? 'pos' : r.cashDelta < 0 ? 'neg' : 'muted'}">${r.cashDelta ? fmtSigned(r.cashDelta) : '—'}</td>
          <td class="num ${r.bankDelta > 0 ? 'pos' : r.bankDelta < 0 ? 'neg' : 'muted'}">${r.bankDelta ? fmtSigned(r.bankDelta) : '—'}</td>
        </tr>`;
      }).join('')}</tbody>
    </table></div>
    ${ledger.length > 150 ? `<div class="hint small muted mt-8">Menampilkan 150 transaksi terakhir dari ${ledger.length}.</div>` : ''}
  </div>`;
}

// ============================================================
// BISNIS
// ============================================================
function reqFormat(key, v) {
  if (key === 'netWorth' || key === 'revenue') return fmtShort(v);
  if (key === 'reputation') return `${Number(v || 0).toFixed(1)}`;
  return String(Math.round(Number(v) || 0));
}

function renderBusiness(state, ui) {
  const fs = E.financeSummary(state);
  const info = E.levelInfo(state.player.level);
  const lp = E.levelProgress(state);
  const capsV = E.caps(state);
  const activeCount = E.activeListings(state).length;
  const pct = Math.round((lp.progress || 0) * 100);

  const reqs = lp.next ? lp.checks.map((c) => {
    const ok = c.now >= c.target;
    return `<div class="req-row"><span class="${ok ? 'ok' : ''}">${ok ? icon('checkCircle') + ' ' : ''}${esc(c.label)}</span><span class="vals">${reqFormat(c.key, c.now)} / ${reqFormat(c.key, c.target)}</span></div>`;
  }).join('') : '';

  const upgradeCards = UPGRADE_ORDER.map((key) => {
    const def = UPGRADES[key];
    const isStaff = key === 'staff';
    const owned = isStaff ? false : !!state.upgrades[key];
    const locked = state.player.level < def.minLevel;
    const canAfford = fs.liquid >= def.setup;
    const staffCount = state.staff || 0;
    const staffMaxed = isStaff && staffCount >= capsV.maxStaff;
    const statusTag = isStaff
      ? (locked ? `<span class="tag tag-muted">Butuh Level ${def.minLevel}</span>` : `<span class="tag tag-blue">${staffCount}/${capsV.maxStaff} staf</span>`)
      : owned ? '<span class="tag tag-lime">Dimiliki</span>' : locked ? `<span class="tag tag-muted">Butuh Level ${def.minLevel}</span>` : '<span class="tag tag-green">Tersedia</span>';
    let actions = '';
    if (isStaff) {
      const disabled = locked || staffMaxed || !canAfford;
      const label = locked ? `Butuh Level ${def.minLevel}` : staffMaxed ? 'Staf Penuh' : `Rekrut Staf · ${fmtShort(def.setup)}`;
      actions += `<button class="btn btn-lime btn-sm" data-action="hireStaff" ${disabled ? 'disabled' : ''}>${icon('plus')}${label}</button>`;
      if (staffCount > 0) actions += `<button class="btn btn-danger btn-sm" data-action="fireStaffPrompt">${icon('x')}Berhentikan</button>`;
    } else if (owned) {
      actions += `<button class="btn btn-outline btn-sm" disabled>${icon('check')}Sudah Dimiliki</button>`;
    } else {
      const disabled = locked || !canAfford;
      actions += `<button class="btn btn-lime btn-sm" data-action="buyUpgrade" data-key="${key}" ${disabled ? 'disabled' : ''}>${icon('plus')}${locked ? `Butuh Level ${def.minLevel}` : `Beli · ${fmtShort(def.setup)}`}</button>`;
    }
    return `<div class="upgrade-card ${owned || (isStaff && staffCount > 0) ? 'owned' : ''} ${locked ? 'locked' : ''}">
      <div class="ug-head">
        <div class="ug-icon">${def.icon}</div>
        <div style="min-width:0;flex:1">
          <div class="ug-name">${esc(def.name)}${isStaff && staffCount > 0 ? ` · ${staffCount} orang` : ''}</div>
          <div class="mt-4">${statusTag}</div>
        </div>
      </div>
      <div class="ug-desc">${esc(def.desc)}</div>
      <div class="ug-effect">${esc(def.effect)}</div>
      <div class="ug-costs"><span>Setup <strong>${fmt(def.setup)}</strong></span><span>Harian <strong>${fmt(def.daily)}</strong></span></div>
      <div class="ug-actions">${actions}</div>
    </div>`;
  }).join('');

  return `${pageHead('Level & Kapasitas', 'Bisnis', 'Naikkan level untuk membuka kapasitas, upgrade, staf, dan akses pendanaan yang lebih besar.', `<span class="chip">${icon('building')}Level ${state.player.level} · ${esc(info.title)}</span>`)}
  <div class="level-hero">
    <div>
      <div class="level-badge">${icon('star')}Level ${state.player.level}</div>
      <div class="level-title">${esc(info.title)}</div>
      <div class="level-tag">${esc(info.tagline)}</div>
      <div class="level-unlocks">${info.unlocks.map((u) => `<div class="level-unlock">${icon('checkCircle')}<span>${esc(u)}</span></div>`).join('')}</div>
    </div>
    <div class="level-progress-box">
      ${lp.next ? `
        <div class="lp-next">Menuju Level ${lp.next.level}</div>
        <div class="lp-next-name">${esc(lp.next.title)}</div>
        <div class="progress"><div class="progress-bar" style="width:${pct}%"></div></div>
        ${reqs}
        <div class="hint small muted mt-8">Progres level mengikuti syarat paling lambat. Level dicek ulang saat pergantian hari dan transaksi selesai.</div>
      ` : `<div class="lp-next">Level Tertinggi</div><div class="lp-next-name">Resale Company</div><div class="hint small muted mt-8">Kamu sudah mencapai level maksimal. Fokus pada profit, ekspansi, dan mengalahkan rival.</div>`}
    </div>
  </div>

  <div class="panel panel-pad section">
    <div class="panel-head"><div><div class="panel-title">Kapabilitas Saat Ini</div><div class="panel-sub">Angka aktual yang dipakai engine simulasi</div></div></div>
    <div class="cap-grid">
      <div class="cap"><span>Slot listing</span><strong>${activeCount} / ${capsV.listingSlots}</strong></div>
      <div class="cap"><span>Peluang pembeli</span><strong>×${capsV.offerMult.toFixed(2)}</strong></div>
      <div class="cap"><span>Harga jual rata-rata</span><strong>×${capsV.priceMult.toFixed(2)}</strong></div>
      <div class="cap"><span>Fee platform</span><strong>${(capsV.platformFee * 100).toFixed(0)}%</strong></div>
      <div class="cap"><span>Ongkos kirim / packing</span><strong>×${capsV.shippingMult.toFixed(2)}</strong></div>
      <div class="cap"><span>Biaya harian tetap</span><strong>${fmt(capsV.dailyFixed)}</strong></div>
      <div class="cap"><span>Batas pinjaman</span><strong>${capsV.loanLimit ? fmtShort(capsV.loanLimit) : 'Terkunci'}</strong></div>
      <div class="cap"><span>Staf</span><strong>${state.staff || 0} / ${capsV.maxStaff}</strong></div>
    </div>
  </div>

  <div class="section">
    <div class="panel-head"><div><div class="panel-title">Upgrade Bisnis</div><div class="panel-sub">Biaya setup dibayar sekali; biaya harian ditagih setiap pergantian hari.</div></div></div>
    <div class="upgrade-grid">${upgradeCards}</div>
  </div>`;
}

// ============================================================
// RIVAL
// ============================================================
function renderRivals(state, ui) {
  const fs = E.financeSummary(state);
  const me = {
    id: 'razz', me: true, name: state.player.name, business: 'Second Chance', style: 'Reseller milikmu',
    initials: 'R', color: '#d9ff5b', netWorth: fs.netWorth, rep: state.player.rep.business, cash: fs.liquid,
    itemsFlipped: state.stats.completedSales,
  };
  const all = [me, ...state.competitors].sort((a, b) => b.netWorth - a.netWorth);
  const myRank = all.findIndex((r) => r.me) + 1;

  const ranking = all.map((r, i) => `<div class="rank-row ${r.me ? 'me' : ''}">
    <div class="rank-num">${i + 1}</div>
    <div class="avatar sm" style="${r.me ? '' : `background:${r.color || '#6fb7ff'};color:#0d1015`}">${esc(r.initials)}</div>
    <div>
      <div class="rank-name">${esc(r.name)}${r.me ? ' (Kamu)' : ''}</div>
      <div class="rank-sub">${esc(r.business)} · ${esc(r.style || 'Kompetitor')}</div>
    </div>
    <div class="rank-val">${fmt(r.netWorth)}<span>Reputasi ${Number(r.rep || 0).toFixed(1)}</span></div>
  </div>`).join('');

  const rivalCards = state.competitors.map((c) => {
    const hub = getHub(c.baseHub);
    const focus = c.strategy === 'general' ? 'Multi-kategori' : (CATEGORIES[c.strategy]?.label || c.strategy);
    return `<div class="rival-card">
      <div class="rival-head">
        <div class="rival-avatar" style="background:${c.color}">${esc(c.initials)}</div>
        <div style="flex:1;min-width:0">
          <div class="rival-name">${esc(c.name)}</div>
          <div class="rival-biz">${esc(c.business)} · ${c.age} thn · ${esc(hub.short)}</div>
        </div>
        <span class="tag tag-muted">${esc(focus)}</span>
      </div>
      <div class="rival-bio">${esc(c.bio)}</div>
      <div class="rival-stats">
        <div class="rival-stat"><span>Kekayaan bersih</span><strong title="${fmt(c.netWorth)}">${fmtShort(c.netWorth)}</strong></div>
        <div class="rival-stat"><span>Kas</span><strong title="${fmt(c.cash)}">${fmtShort(c.cash)}</strong></div>
        <div class="rival-stat"><span>Reputasi</span><strong>${Number(c.rep || 0).toFixed(1)}</strong></div>
      </div>
      <div class="rival-stats">
        <div class="rival-stat"><span>Barang di-flip</span><strong>${c.itemsFlipped || 0}</strong></div>
        <div class="rival-stat"><span>Gaya</span><strong title="${esc(c.style)}">${esc(c.style)}</strong></div>
        <div class="rival-stat"><span>Profit terakhir</span><strong>${c.lastProfit ? fmtShort(c.lastProfit) : '—'}</strong></div>
      </div>
      <div class="rival-last"><span>Aksi terakhir · Hari ${c.lastActionDay || 1}</span>${esc(c.lastMove || 'Mengamati pasar.')}</div>
    </div>`;
  }).join('');

  return `${pageHead('Kompetisi Pasar', 'Rival & Peringkat', 'Kompetitor membeli listing yang kamu abaikan, ikut menawar di lelang, dan menekan harga listing-mu. Pantau mereka, jangan lengah.', `<span class="chip">${icon('star')}Peringkatmu #${myRank} dari ${all.length}</span>`)}
  <div class="dash-grid">
    <div class="stack">
      <div class="strip-title">${icon('users')}Pemain Utama Pasar</div>
      <div class="rival-grid">${rivalCards}</div>
    </div>
    <div class="stack">
      <div class="panel panel-pad">
        <div class="panel-head"><div><div class="panel-title">Papan Peringkat</div><div class="panel-sub">Berdasarkan kekayaan bersih terkini</div></div></div>
        ${ranking}
      </div>
      <div class="market-note"><strong>Tips:</strong> Listing yang dibiarkan terlalu lama tanpa inspeksi atau negosiasi bisa diserobot rival. Fokus kategori rival juga membuat mereka lebih agresif membeli peluang di kategori itu.</div>
    </div>
  </div>`;
}
