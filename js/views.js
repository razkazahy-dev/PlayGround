// ============================================================
// SECOND CHANCE — Render halaman & kartu UI
// ============================================================
import {
  CATEGORIES, CATEGORY_KEYS, HUBS, HOME_HUB, getHub, TEMPLATE_BY_ID, CONDITION_LABELS,
  SELLER_TYPES, BUYER_TYPES, UPGRADES, UPGRADE_ORDER, STORAGE_QUOTES, DAY_START, DAY_END,
  HUNT_METHODS, CHANNEL_ORDER, HUNT_TIME, INSPECTION_TIERS, INVENTORY_STATUSES, PLATFORMS,
  LISTING_DISCLOSURES, EXPANSIONS, EXPANSION_ORDER, EMPLOYEE_ROLES, EMPLOYEE_ROLE_ORDER,
  MESSAGE_ROLES, NOTIFICATION_TYPES,
} from './data.js';
import * as E from './engine.js';
import {
  esc, icon, fmt, fmtShort, fmtSigned, formatClock, initials, expiryLabel, methodText, LEDGER_META,
  NEWS_TYPE_LABEL, trendTag, sparkline, categoryTag, buyerTone, offerNet, listingDeal,
} from './format.js';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Ringkasan', short: 'Ringkasan', icon: 'dashboard', section: 'Operasional' },
  { id: 'market', label: 'Pasar & HUNT', short: 'Pasar', icon: 'store' },
  { id: 'market-trends', label: 'Market Trends', short: 'Tren', icon: 'chart' },
  { id: 'inventory', label: 'Inventaris', short: 'Stok', icon: 'box' },
  { id: 'garage', label: 'Garage', short: 'Garage', icon: 'truck' },
  { id: 'workshop', label: 'Workshop', short: 'Bengkel', icon: 'wrench' },
  { id: 'listings', label: 'Listing & Penawaran', short: 'Listing', icon: 'tag', badge: 'offers' },
  { id: 'auctions', label: 'Lelang', short: 'Lelang', icon: 'gavel', badge: 'auctions', section: 'Pertumbuhan' },
  { id: 'finance', label: 'Keuangan', short: 'Keuangan', icon: 'wallet' },
  { id: 'business', label: 'Bisnis & Ekspansi', short: 'Bisnis', icon: 'building' },
  { id: 'rivals', label: 'Intel Rival', short: 'Rival', icon: 'users' },
  { id: 'messages', label: 'Pesan', short: 'Pesan', icon: 'mail', badge: 'messages', section: 'Komunikasi' },
  { id: 'notifications', label: 'Notifikasi', short: 'Notif', icon: 'bell', badge: 'notifications' },
];

const PAGE_META = {
  dashboard: ['Ringkasan', 'Hari ini di Second Chance'],
  market: ['Pasar & HUNT', 'Berburu barang di bawah harga pasar lewat 7 kanal'],
  'market-trends': ['Market Trends', 'Indeks dan pergerakan harga setiap kategori'],
  inventory: ['Inventaris', 'Stok, perbaikan, dan kesiapan jual'],
  garage: ['Garage', 'Fokus kendaraan, dokumen, dan kesiapan pajang'],
  workshop: ['Workshop', 'Antrian perbaikan dan biaya restorasi barang'],
  listings: ['Listing & Penawaran', 'Tutup penjualan dengan margin sehat'],
  auctions: ['Lelang', 'Lot langka dari Balai Lelang SCBD'],
  finance: ['Keuangan', 'Arus kas, laba rugi, laporan, dan buku besar'],
  business: ['Bisnis & Ekspansi', 'Level, ekspansi, karyawan, dan upgrade'],
  rivals: ['Intel Rival', 'Pantau pergerakan dan ancaman kompetitor'],
  messages: ['Pesan', 'Komunikasi dengan penjual, pembeli, supplier & tim'],
  notifications: ['Notifikasi', 'Semua kejadian penting dan peluang terbaru'],
};

export function pageTitle(page) { return PAGE_META[page]?.[0] || 'Second Chance'; }

function badges(state, ui) {
  const pending = E.pendingOffers(state).length;
  const openAuctions = state.auctions.filter((a) => a.status === 'open').length;
  const messages = E.unreadMessages(state);
  const notifications = E.unreadNotifications(state).length;
  return { offers: pending, auctions: openAuctions, messages, notifications };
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
      <div class="side-day-actions">
        <button class="btn btn-outline btn-sm" data-action="openMenu">${icon('menu')}Menu</button>
        <button class="btn btn-lime btn-sm" data-action="endDayPrompt">${icon('moon')}Akhiri Hari</button>
      </div>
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
  const b = badges(state, ui);
  const [title, sub] = PAGE_META[ui.page] || PAGE_META.dashboard;
  return `<header class="topbar">
    <div class="topbar-title">${icon(NAV_ITEMS.find((n) => n.id === ui.page)?.icon || 'dashboard')}${title}<span>/ ${sub}</span></div>
    <div class="topbar-chips">
      <div class="chip">${icon('clock')}<strong>${clock.label}</strong> ${E.phaseName(state.clock)}</div>
      <div class="chip">${icon('home')}${esc(getHub(state.player.locationId).short)}</div>
      <div class="chip chip-cash">${icon('cash')}Tunai <strong title="${fmt(fs.cash)}">${fmtShort(fs.cash)}</strong></div>
      <div class="chip">${icon('bank')}Bank <strong title="${fmt(fs.bank)}">${fmtShort(fs.bank)}</strong></div>
      <div class="chip">${icon('trendUp')}Kekayaan <strong title="${fmt(fs.netWorth)}">${fmtShort(fs.netWorth)}</strong></div>
      <button class="icon-btn" data-action="goTab" data-page="listings" title="Penawaran menunggu (${pending})" aria-label="Penawaran menunggu">${icon('tag')}${pending > 0 ? `<span class="dot-badge">${pending}</span>` : ''}</button>
      <button class="icon-btn" data-action="goTab" data-page="messages" title="Pesan belum dibaca" aria-label="Pesan">${icon('mail')}${b.messages > 0 ? `<span class="dot-badge">${b.messages}</span>` : ''}</button>
      <button class="icon-btn" data-action="goTab" data-page="notifications" title="Notifikasi" aria-label="Notifikasi">${icon('bell')}${b.notifications > 0 ? `<span class="dot-badge">${b.notifications}</span>` : ''}</button>
      <button class="icon-btn" data-action="openMenu" title="Menu & Save" aria-label="Menu">${icon('menu')}</button>
    </div>
  </header>`;
}

export function renderMobileTop(state) {
  const fs = E.financeSummary(state);
  const pending = E.pendingOffers(state).length;
  const notif = E.unreadNotifications(state).length;
  const unreadMsg = E.unreadMessages(state);
  return `<div class="mobile-top">
    <div class="mobile-brand">
      <div class="brand-mark">SC</div>
      <div><div class="mobile-brand-name">SECOND <em>CHANCE</em></div><div class="mobile-brand-sub">Resale Simulator</div></div>
    </div>
    <div class="mobile-top-right">
      <div class="mobile-cash"><span>Kas likuid</span><strong>${fmtShort(fs.liquid)}</strong></div>
      <button class="icon-btn" data-action="goTab" data-page="messages" aria-label="Pesan">${icon('mail')}${unreadMsg > 0 ? `<span class="dot-badge">${unreadMsg}</span>` : ''}</button>
      <button class="icon-btn" data-action="goTab" data-page="notifications" aria-label="Notifikasi">${icon('bell')}${notif > 0 ? `<span class="dot-badge">${notif}</span>` : ''}</button>
      <button class="icon-btn" data-action="openMenu" aria-label="Menu">${icon('menu')}</button>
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
    case 'market-trends': body = renderMarketTrends(state, ui); break;
    case 'inventory': body = renderInventory(state, ui); break;
    case 'garage': body = renderGarage(state, ui); break;
    case 'workshop': body = renderWorkshop(state, ui); break;
    case 'listings': body = renderListings(state, ui); break;
    case 'auctions': body = renderAuctions(state, ui); break;
    case 'finance': body = renderFinance(state, ui); break;
    case 'business': body = renderBusiness(state, ui); break;
    case 'rivals': body = renderRivals(state, ui); break;
    case 'messages': body = renderMessages(state, ui); break;
    case 'notifications': body = renderNotifications(state, ui); break;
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
  const fields = inspected ? (l.inspected.revealedFields || INSPECTION_TIERS[l.inspected.tier || 'detailed']?.reveals || []) : [];
  const has = (f) => inspected && fields.includes(f);
  const sellable = E.isSellableItem(l);
  const canJudgeSellable = has('authenticity') || has('legal');
  const unsellable = inspected && canJudgeSellable && !sellable;
  const price = E.effectiveAsking(l);
  const estimate = has('value') ? E.trueValueForListing(state, l) : E.listingMarketEstimate(state, l);
  const diff = estimate - price;
  const defectsOpen = has('defects') ? (l.defects || []).filter((d) => !d.repaired) : [];
  const claimsCount = l.claims ? Object.keys(l.claims).length : 0;
  const dealActive = !!(l.negotiation && (l.negotiation.status === 'accepted' || l.negotiation.status === 'final') && l.negotiation.finalPrice);
  const negLabel = dealActive ? (l.negotiation.status === 'accepted' ? 'Lihat Deal' : 'Lihat Harga Final')
    : l.negotiation?.status === 'walked' ? 'Riwayat Nego'
      : l.negotiation?.status === 'left' ? 'Buka Nego' : l.negotiation ? 'Lanjut Nego' : 'Nego';
  const left = l.expiresDay - state.day;
  const st = SELLER_TYPES[l.seller.type] || SELLER_TYPES.market_aware;
  const highlight = state.__highlight === l.id;
  const watching = (state.market?.watchlist || []).includes(l.id);
  const shownCond = inspected && has('condition') ? l.condition : (l.knownCondition || l.condition);

  const tags = [
    categoryTag(l.templateId),
    `<span class="tag tag-muted">${esc(inspected && has('condition') ? (CONDITION_LABELS[l.condition] || l.condition) : (CONDITION_LABELS[shownCond] || shownCond))}</span>`,
    has('completeness')
      ? `<span class="tag tag-muted">${esc(E.completenessLabel(t.category, l.completeness))}</span>`
      : '<span class="tag tag-muted">Kelengkapan ?</span>',
  ];
  if (left <= 0) tags.push('<span class="tag tag-red">Berakhir hari ini</span>');
  else if (left === 1) tags.push('<span class="tag tag-orange">Besok terakhir</span>');
  if (inspected) {
    if (unsellable) tags.push('<span class="tag tag-red">Tidak layak jual</span>');
    if (has('defects') && defectsOpen.length) tags.push(`<span class="tag tag-orange">${defectsOpen.length} minus</span>`);
    if (has('value')) {
      if (diff > 0) tags.push(`<span class="tag tag-green">Potensi ${fmtShort(diff)}</span>`);
      else if (diff < 0) tags.push(`<span class="tag tag-orange">Di atas nilai ${fmtShort(-diff)}</span>`);
    }
  } else if (l.communityReport) {
    tags.push('<span class="tag tag-blue">Ada laporan komunitas</span>');
  }
  if (dealActive) tags.push('<span class="tag tag-lime">Harga deal nego</span>');
  if (l.negotiation && l.negotiation.status === 'open') tags.push('<span class="tag tag-blue">Sedang nego</span>');
  if (watching) tags.push('<span class="tag tag-lime">Dipantau</span>');

  let insight = '';
  if (unsellable) {
    insight += `<div class="lc-report">${icon('alert')}<span>${l.authenticity === 'counterfeit' ? 'Terindikasi tidak autentik / replika. Jangan dibeli untuk dijual kembali.' : esc(l.legal?.note || 'Dokumen tidak valid / bermasalah.')}</span></div>`;
  } else if (inspected && has('defects') && defectsOpen.length) {
    insight += `<div class="lc-report">${icon('wrench')}<span>Temuan: ${defectsOpen.map((d) => `<strong>${esc(d.short)}</strong>`).join(', ')}</span></div>`;
  } else if (inspected && has('defects') && has('value')) {
    insight += `<div class="status-line pos">${icon('checkCircle')}<span>Lolos inspeksi · nilai aktual ${fmt(estimate)}</span></div>`;
  } else if (inspected) {
    const tier = E.inspectionTier(l.inspected.tier || 'detailed');
    const hiddenBits = [];
    if (!has('defects')) hiddenBits.push('minus tersembunyi');
    if (!has('completeness')) hiddenBits.push('kelengkapan');
    if (!has('authenticity')) hiddenBits.push('keaslian');
    if (!has('legal')) hiddenBits.push('dokumen');
    insight += `<div class="status-line">${icon('info')}<span>Dicek tier <strong>${esc(tier.short)}</strong>${hiddenBits.length ? ` · belum diungkap: ${hiddenBits.join(', ')}` : ''}</span></div>`;
  }
  if (!inspected && l.communityReport) {
    insight += `<div class="lc-report">${icon('alert')}<span>${esc(l.communityReport.text)}</span></div>`;
  }
  if (claimsCount) insight += `<div class="status-line">${icon('info')}<span>${claimsCount}/4 pertanyaan ke penjual sudah dijawab</span></div>`;

  const ribbon = inspected
    ? (unsellable ? '<div class="lc-ribbon red">Tidak layak</div>' : `<div class="lc-ribbon">${has('value') ? 'Sudah dicek' : 'Dicek sebagian'}</div>`)
    : (l.communityReport ? '<div class="lc-ribbon blue">Laporan</div>' : '');

  return `<article class="listing-card ${inspected ? 'inspected' : ''} ${unsellable ? 'unsellable' : ''}" id="listing-${l.id}"${highlight ? ' style="box-shadow:0 0 0 2px rgba(217,255,91,.65)"' : ''}>
    ${ribbon}
    <div class="lc-top">
      <div class="lc-icon">${t.icon}</div>
      <div class="lc-head">
        <div class="lc-source"><span class="src">${esc(l.source)}</span>${l.online ? '<span class="tag tag-blue">Online</span>' : ''}<span class="tag tag-muted">${esc(hub.short)}</span></div>
        <div class="lc-name">${esc(t.brand)} ${esc(t.model)}</div>
        <div class="lc-model">${esc(t.subcat)} · ${t.year} · ${esc(CONDITION_LABELS[shownCond] || shownCond)}</div>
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
        <div class="lc-est-label">${has('value') ? 'Nilai pasar aktual' : inspected && has('completeness') ? 'Estimasi nilai' : 'Estimasi nilai tampak'}</div>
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
      <button class="btn btn-outline btn-sm" data-action="openNegotiation" data-listing-id="${l.id}">${icon('scales')}${negLabel}</button>
      <button class="btn btn-outline btn-sm" data-action="toggleWatchlist" data-listing-id="${l.id}">${icon('bookmark')}${watching ? 'Dipantau' : 'Pantau'}</button>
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
  else if (m.only === 'watchlist') arr = arr.filter((l) => (state.market?.watchlist || []).includes(l.id));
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

function renderHuntPanel(state, ui) {
  const ch = HUNT_METHODS[ui.market.channel] ? ui.market.channel : 'all';
  const minutes = HUNT_TIME[ch] || 20;
  const can = E.canSpendTime(state, minutes);
  const loc = getHub(state.player.locationId);
  const last = state.market.lastHunt;
  const chips = [{ key: 'all', def: HUNT_METHODS.all }, ...CHANNEL_ORDER.map(k => ({ key: k, def: HUNT_METHODS[k] }))].map(({ key, def }) => {
    const active = ch === key;
    const mins = HUNT_TIME[key] || 20;
    return `<button class="hunt-chip ${active ? 'active' : ''}" data-action="setHuntChannel" data-channel="${key}">
      <span class="hunt-chip-ico">${icon(def.icon)}</span>
      <span><strong>${esc(def.label)}</strong><em>${key === 'all' ? def.desc : `${E.formatMinutes(mins)} · ${def.desc}`}</em></span>
    </button>`;
  }).join('');
  return `<div class="panel panel-pad hunt-panel section">
    <div class="panel-head">
      <div>
        <div class="panel-title">${icon('search')}HUNT — Berburu Barang (Advanced Hunting)</div>
        <div class="panel-sub">7 kanal pencarian + gabungan. Setiap pencarian memakai waktu simulasi dan hasilnya persisten di pasar sampai kedaluwarsa.</div>
      </div>
      <span class="tag ${can ? 'tag-lime' : 'tag-orange'}">${icon('clock')}Sisa ${E.formatMinutes(E.timeLeft(state))}</span>
    </div>
    <div class="hunt-chips">${chips}</div>
    <div class="hunt-foot">
      <div class="hunt-meta">
        <span class="tag tag-muted">${icon('home')}Lokasi ${esc(loc.short)}</span>
        <span class="tag tag-blue">Kanal aktif: ${esc(HUNT_METHODS[ch].short)}</span>
        <span class="tag tag-muted">±${E.formatMinutes(minutes)}</span>
        ${last ? `<span class="tag tag-muted">Terakhir: ${esc(HUNT_METHODS[last.channel]?.short || last.channel)} · Hari ${last.day} · ${formatClock(last.clock)}</span>` : ''}
      </div>
      <button class="btn btn-lime btn-sm" data-action="hunt" data-channel="${ch}" ${can ? '' : 'disabled'}>${icon('search')}HUNT ${esc(HUNT_METHODS[ch].short)} · ${E.formatMinutes(minutes)}</button>
    </div>
    <div class="hint small muted mt-8">Kanal Auctions membuka lot lelang baru; Supplier berpeluang memberi penawaran grosir. Semua hasil adalah simulasi internal, bukan data real-time.</div>
  </div>`;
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
  const watchCount = state.marketListings.filter((l) => (state.market?.watchlist || []).includes(l.id)).length;

  const chip = (key, label, count) => `<button class="chip-filter ${m.only === key ? 'active' : ''}" data-action="setMarketOnly" data-only="${key}">${label}<span class="count">${count}</span></button>`;

  const actions = `<span class="chip">${icon('home')}${esc(loc.short)}</span>
    ${state.player.locationId !== 'home' ? `<button class="btn btn-outline btn-sm" data-action="travel" data-hub="home">${icon('home')}Pulang · ${E.formatMinutes(qHome.minutes)} · ${fmtShort(qHome.cost)}</button>` : ''}`;

  return `${pageHead('Pasar & Lokasi', 'Pasar Barang Bekas', 'Harga, kondisi, dan cerita penjual berbeda-beda. Chat penjual, ajukan tawaran, inspeksi dulu sebelum membayar — atau ambil risiko dengan mata tertutup. Kesepakatan harga baru menjadi transaksi setelah kamu konfirmasi.', actions)}

  <div class="hub-strip">
    ${renderHubCard(state, HOME_HUB)}
    ${HUBS.map((h) => renderHubCard(state, h)).join('')}
  </div>

  ${renderHuntPanel(state, ui)}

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
      ${chip('watchlist', '★ Dipantau', watchCount)}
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
    const rq = canFix ? E.repairQuote(state, d) : null;
    const meta = d.repaired
      ? 'Sudah diperbaiki · nilai pulih'
      : canFix
        ? `Perbaikan ${fmt(rq.cost)} · ${E.formatMinutes(rq.minutes)}${d.cosmetic ? ' · kosmetik' : ''}`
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
    note = `<div class="inv-note">${icon('tag')}<span>Barang sedang tayang di listing seharga <strong>${fmt(active.price)}</strong> dengan ${(active.offers || []).filter((o) => o.status === 'pending' || o.status === 'agreed').length} penawaran aktif.</span></div>`;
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
        <div class="lc-tags mt-8">${categoryTag(item.templateId)}<span class="tag tag-muted">Dibeli Hari ${item.acquiredDay}</span>${active ? `<span class="tag tag-lime">${esc(INVENTORY_STATUSES.listed.label)}</span>` : `<span class="tag tag-muted">${esc((INVENTORY_STATUSES[item.status] || INVENTORY_STATUSES.in_storage).label)}</span>`}${!sellable ? '<span class="tag tag-red">Tidak layak jual</span>' : ''}</div>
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
// GARAGE, WORKSHOP & MARKET TRENDS
// ============================================================
function renderGarage(state, ui) {
  const vehicles = state.inventory.filter((item) => item.category === 'vehicles');
  const transit = state.transit.filter((tr) => tr.item?.category === 'vehicles');
  const actions = `<span class="chip">${icon('truck')}${vehicles.length} kendaraan · ${transit.length} dalam perjalanan</span>
    <button class="btn btn-lime btn-sm" data-action="goTab" data-page="market">${icon('store')}Cari Kendaraan</button>`;

  const inGarage = vehicles.length
    ? `<div class="inv-grid">${vehicles.map((item) => renderInventoryCard(state, item)).join('')}</div>`
    : emptyState('truck', 'Garage masih kosong', 'HUNT kendaraan atau beli dari pasar, lalu kendaraan akan muncul di sini.', `<button class="btn btn-lime" data-action="goTab" data-page="market">${icon('store')}Buka Pasar</button>`);

  const onWay = transit.length ? `<div class="section"><div class="strip-title">${icon('truck')}Dalam Perjalanan</div><div class="inv-grid">${transit.map((tr) => {
    const tpl = TEMPLATE_BY_ID[tr.item.templateId];
    return `<div class="inv-card listed"><div class="inv-head"><div class="lc-icon">${tpl?.icon || '🚗'}</div><div class="inv-info"><div class="inv-name">${esc(tr.item.name)}</div><div class="inv-sub">Tiba Hari ${tr.arriveDay} · ${tr.item.revealed ? 'sudah diperiksa' : 'belum diperiksa'}</div></div></div></div>`;
  }).join('')}</div></div>` : '';

  return `${pageHead('Kendaraan', 'Garage', 'Inventaris kendaraan, inspeksi, perbaikan, dan kesiapan jual.', actions)}${onWay}${inGarage}`;
}

function renderWorkshop(state, ui) {
  const repairable = [];
  for (const item of state.inventory) {
    for (const defect of (item.defects || [])) {
      if (!defect.repaired && defect.repairable && defect.repairCost) repairable.push({ item, defect });
    }
  }
  const completed = state.inventory.reduce((n, item) => n + (item.defects || []).filter((d) => d.repaired).length, 0);
  const active = state.listings.filter((l) => l.status === 'active').length;
  const actions = `<span class="chip">${icon('wrench')}${repairable.length} minus dapat diperbaiki</span><span class="chip">${completed} perbaikan selesai</span>`;

  const queue = repairable.length ? `<div class="inv-grid">${repairable.map(({ item, defect }) => {
    const tpl = TEMPLATE_BY_ID[item.templateId];
    const quote = E.repairQuote(state, defect);
    const listed = state.listings.some((l) => l.itemUid === item.uid && l.status === 'active');
    return `<div class="inv-card"><div class="inv-head"><div class="lc-icon">${tpl?.icon || '📦'}</div><div class="inv-info"><div class="inv-name">${esc(item.name)}</div><div class="inv-sub">${esc(defect.label)} · estimasi ${fmt(quote.cost)} · ${E.formatMinutes(quote.minutes)}</div></div></div><div class="lc-actions">${listed ? '<span class="tag tag-muted">Tarik listing dulu</span>' : `<button class="btn btn-lime btn-sm" data-action="repairDefect" data-item-uid="${item.uid}" data-defect-id="${defect.id}">${icon('wrench')}Perbaiki</button>`}</div></div>`;
  }).join('')}</div>` : emptyState('wrench', 'Tidak ada pekerjaan', 'Semua minus yang tercatat sudah selesai atau barang belum diperiksa.', `<button class="btn btn-outline" data-action="goTab" data-page="inventory">${icon('box')}Lihat Inventaris</button>`);

  return `${pageHead('Perawatan & Restorasi', 'Workshop', 'Gunakan workshop untuk memperbaiki minus sebelum memasang atau menjual kembali barang.', actions)}<div class="hint small muted mb-16">${active ? `${active} listing saat ini terkunci dari perbaikan sampai listing ditarik.` : 'Tidak ada listing aktif yang mengunci perbaikan.'}</div>${queue}`;
}

function renderMarketTrends(state, ui) {
  const moves = CATEGORY_KEYS.map((cat) => {
    const def = CATEGORIES[cat];
    const index = Number(state.market.index[cat] ?? 1);
    const history = state.market.history?.[cat] || [];
    const trend = state.market.trend?.[cat]
      || (index >= 1.08 ? 'Naik kuat' : index >= 1.01 ? 'Naik' : index <= 0.92 ? 'Turun kuat' : index < 1 ? 'Turun' : 'Stabil');
    const first = history.length ? Number(history[0].index || index) : index;
    const change = first ? ((index - first) / first) * 100 : 0;
    return `<div class="inv-card"><div class="inv-head"><div class="lc-icon">${def.icon}</div><div class="inv-info"><div class="inv-name">${esc(def.label)}</div><div class="inv-sub">Indeks pasar ${(index * 100).toFixed(1)} · ${esc(trend)}</div></div></div><div class="cost-grid"><div class="cost-cell"><span>Awal</span><strong>${(first * 100).toFixed(1)}</strong></div><div class="cost-cell"><span>Hari ini</span><strong>${(index * 100).toFixed(1)}</strong></div><div class="cost-cell"><span>Pergerakan</span><strong class="${change >= 0 ? 'pos' : 'neg'}">${change >= 0 ? '+' : ''}${change.toFixed(1)}%</strong></div></div></div>`;
  }).join('');
  const listingCount = state.marketListings.length;
  const watched = (state.market.watchlist || []).length;
  const actions = `<span class="chip">${icon('store')}${listingCount} listing pasar</span><span class="chip">★ ${watched} dipantau</span>`;
  return `${pageHead('Analisis Pasar', 'Market Trends', 'Pantau indeks kategori, tren harian, dan momentum permintaan.', actions)}<div class="inv-grid">${moves}</div>`;
}

// ============================================================
// LISTING & PENAWARAN
// ============================================================
function renderOfferCard(state, listing, offer) {
  const net = offerNet(state, listing, offer);
  const def = BUYER_TYPES[offer.type] || { label: offer.type, desc: '' };
  const neg = offer.negotiation || null;
  const agreed = offer.status === 'agreed' || neg?.status === 'agreed';
  const price = agreed ? Number(offer.dealPrice ?? neg?.dealPrice ?? offer.amount) : offer.amount;
  const disc = listing.price > 0 ? Math.round(((listing.price - price) / listing.price) * 100) : 0;
  const expired = offer.expiresDay < state.day || (offer.expiresDay === state.day && state.clock >= DAY_END);
  const expires = offer.expiresDay <= state.day ? (expired ? 'Kedaluwarsa' : 'Berlaku sampai malam ini') : `Berlaku sampai Hari ${offer.expiresDay}`;
  const hist = neg?.history || offer.history || [];
  const lastMsg = [...hist].reverse().find((h) => h.from !== 'system');
  const profile = E.buyerProfileInfo(offer);
  const patienceLeft = Math.max(0, neg?.patienceLeft ?? 0);
  const patienceMax = Math.max(1, neg?.patienceMax || 1);
  const dots = Array.from({ length: patienceMax }, (_, i) => `<i class="${i < patienceLeft ? '' : 'off'}"></i>`).join('');
  return `<div class="offer-card ${offer.vip ? 'vip' : ''}">
    <div class="offer-top">
      <div class="avatar sm">${initials(offer.buyer.name)}</div>
      <div class="offer-main">
        <div class="offer-buyer">${esc(offer.buyer.name)} <span class="tag ${buyerTone(offer.type)}">${esc(offer.buyer.label || def.label)}</span>${offer.vip ? '<span class="tag tag-lime">VIP</span>' : ''}${offer.round > 1 ? `<span class="tag tag-muted">Ronde ${offer.round}</span>` : ''}</div>
        <div class="offer-item">${esc(listing.itemName)} · Harga listing ${fmt(listing.price)} · ${esc(profile.label)}</div>
      </div>
      <div class="offer-amount"><strong>${fmt(price)}</strong><span>${disc > 0 ? `−${disc}% dari listing` : 'Sesuai harga listing'}</span></div>
    </div>
    <div class="offer-msg">“${esc(lastMsg?.text || offer.message)}”</div>
    <div class="offer-meta">
      ${agreed ? `<span class="tag tag-lime">${icon('checkCircle')}Harga disepakati · belum dikonfirmasi</span>` : `<span class="tag tag-blue">${icon('scales')}Nego terbuka</span>`}
      <span class="tag tag-muted">${icon('truck')}${offer.fulfillment === 'pickup' ? 'Ambil sendiri' : 'Kirim kurir'}</span>
      <span class="tag ${expired ? 'tag-red' : offer.expiresDay <= state.day ? 'tag-orange' : 'tag-muted'}">${icon('clock')}${expires}</span>
      ${neg ? `<span class="patience" title="Kesabaran pembeli"><span class="patience-dots${patienceLeft <= 1 ? ' low' : ''}">${dots}</span>${patienceLeft}/${patienceMax}</span>` : ''}
      ${net ? `<span>Bersih est. <strong class="mono">${fmt(net.net)}</strong></span><span>Laba est. <strong class="mono ${net.profit >= 0 ? 'pos' : 'neg'}">${fmtSigned(net.profit)}</strong></span>` : ''}
    </div>
    <div class="offer-actions">
      <button class="btn btn-lime btn-sm" data-action="acceptOffer" data-listing-id="${listing.id}" data-offer-id="${offer.id}" ${expired ? 'disabled' : ''}>${icon('check')}${agreed ? 'Konfirmasi Jual' : 'Terima'}</button>
      <button class="btn btn-outline btn-sm" data-action="openBuyerNegotiation" data-listing-id="${listing.id}" data-offer-id="${offer.id}">${icon('scales')}${agreed ? 'Lihat Chat' : 'Nego / Chat'}</button>
      <button class="btn btn-danger btn-sm" data-action="rejectOfferPrompt" data-listing-id="${listing.id}" data-offer-id="${offer.id}">${icon('x')}${agreed ? 'Batalkan' : 'Tolak'}</button>
    </div>
  </div>`;
}

function renderActiveListing(state, l) {
  const t = TEMPLATE_BY_ID[l.templateId];
  const item = E.getItem(state, l.itemUid);
  const value = item ? E.computeItemValue(state, item) : 0;
  const waiting = (l.offers || []).filter((o) => o.status === 'pending' || o.status === 'agreed');
  const agreedCount = waiting.filter((o) => o.status === 'agreed').length;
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
      ${l.platform && PLATFORMS[l.platform] ? `<span class="tag tag-blue">${icon('store')}${esc(PLATFORMS[l.platform].label)} · fee ${(PLATFORMS[l.platform].fee * 100).toFixed(0)}%</span>` : ''}
      ${l.disclosure ? `<span class="tag tag-muted">${icon('info')}${esc(LISTING_DISCLOSURES.find(d => d.value === l.disclosure)?.label || l.disclosure)}</span>` : ''}
      <span class="tag tag-muted">${icon('eye')}${views} dilihat</span>
      <span class="tag ${waiting.length ? 'tag-lime' : 'tag-muted'}">${icon('bell')}${waiting.length} penawaran</span>
      ${agreedCount ? `<span class="tag tag-lime">${icon('checkCircle')}${agreedCount} siap dikonfirmasi</span>` : ''}
      ${l.price < value ? `<span class="tag tag-green">Di bawah nilai ${fmtShort(value - l.price)}</span>` : l.price > value ? `<span class="tag tag-orange">${fmtShort(l.price - value)} di atas nilai</span>` : '<span class="tag tag-muted">Sesuai nilai</span>'}
      ${l.promo && (l.promoUntilDay || 0) >= state.day ? '<span class="tag tag-orange">Promo aktif</span>' : ''}
      ${(l.boostedUntilDay || 0) >= state.day ? '<span class="tag tag-lime">Sedang ramai</span>' : ''}
      ${priceChangedToday ? '<span class="tag tag-muted">Harga diubah hari ini</span>' : ''}
    </div>
    ${pressure > 0 ? `<div class="pressure-note">${icon('alert')}<span>Tekanan kompetitor: peluang pembeli turun sekitar ${Math.round(Math.min(0.06, pressure * 0.5) * 100)}% sampai Hari ${l.pressureUntilDay}.</span></div>` : ''}
    <div class="lw-actions">
      <button class="btn btn-outline btn-sm" data-action="openPriceListing" data-listing-id="${l.id}" ${priceChangedToday ? 'disabled title="Sudah diubah hari ini"' : ''}>${icon('tag')}Ubah Harga</button>
      <button class="btn btn-outline btn-sm" data-action="promoteListing" data-listing-id="${l.id}" ${l.promo ? 'disabled' : ''}>${icon('sparkles')}${l.promo ? 'Sudah Promo' : 'Promosi · Rp50 rb'}</button>
      ${waiting.length ? `<button class="btn btn-soft btn-sm" data-action="switchTab" data-tab="offers">${icon('bell')}Lihat Penawaran</button>` : ''}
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

  return `${pageHead('Penjualan', 'Listing & Penawaran', 'Pembeli bisa chat, menawar, menunda, atau pergi. Kesepakatan harga belum mengubah uang atau stok sampai kamu konfirmasi penjualan.', `<button class="btn btn-lime btn-sm" data-action="goTab" data-page="inventory">${icon('tag')}Pasang dari Inventaris</button>`)}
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
function renderFinanceReport(state, ui) {
  const rawPeriod = ui.financePeriod === undefined ? 7 : Number(ui.financePeriod);
  const period = [0, 1, 7, 30].includes(rawPeriod) ? rawPeriod : 7;
  const r = E.getFinanceReport(state, period);
  const eco = E.getEconomySummary(state);
  const periods = [[1, 'Hari ini'], [7, '7 hari'], [30, '30 hari'], [0, 'Semua']].map(([d, label]) =>
    `<button class="chip-filter ${period === d ? 'active' : ''}" data-action="setFinancePeriod" data-days="${d}">${label}</button>`).join('');
  const categories = Object.entries(r.byCategory).filter(([, v]) => v.count > 0);
  const maxCatRev = Math.max(1, ...categories.map(([, v]) => v.revenue));
  const catHtml = categories.length ? categories.sort((a, b) => b[1].revenue - a[1].revenue).map(([cat, v]) => {
    const c = CATEGORIES[cat] || { label: cat, color: '#888', icon: '📦' };
    return `<div class="fin-cat">
      <div class="fin-cat-top"><span>${c.icon} ${esc(c.label)} <em>${v.count} unit</em></span><strong>${fmt(v.revenue)} <span class="${v.profit >= 0 ? 'pos' : 'neg'}">(${fmtSigned(v.profit)})</span></strong></div>
      <div class="fin-bar"><i style="width:${Math.max(4, (v.revenue / maxCatRev) * 100)}%;background:${c.color}"></i></div>
    </div>`;
  }).join('') : '<div class="muted small">Belum ada penjualan pada periode ini.</div>';
  const dayRows = r.byDay.slice(0, 14).map((d) => `<tr>
    <td class="num">H${d.day}</td><td class="num">${d.sales}</td><td class="num">${fmt(d.revenue)}</td>
    <td class="num">${fmt(d.cogs)}</td><td class="num">${fmt(d.opex)}</td>
    <td class="num ${d.netProfit >= 0 ? 'pos' : 'neg'}">${fmtSigned(d.netProfit)}</td>
  </tr>`).join('');
  return `<div class="section">
    <div class="panel-head">
      <div><div class="panel-title">${icon('list')}Laporan Keuangan & Ekonomi</div><div class="panel-sub">Periode Hari ${r.fromDay}–${r.toDay} · ${r.salesCount} penjualan · ${r.ledgerCount} transaksi buku besar</div></div>
      <div class="row wrap" style="gap:6px">
        <div class="chips">${periods}</div>
        <button class="btn btn-outline btn-sm" data-action="exportFinanceCsv">${icon('box')}Unduh CSV</button>
      </div>
    </div>
    <div class="kpi-grid fin-kpi">
      <div class="kpi lime"><div class="kpi-label">${icon('trendUp')}Laba Bersih Periode</div><div class="kpi-value ${r.netProfit >= 0 ? 'pos' : 'neg'}" title="${fmt(r.netProfit)}">${fmt(r.netProfit)}</div><div class="kpi-foot">Margin ${r.marginPct.toFixed(1)}% · laba kotor ${fmtShort(r.grossProfit)}</div></div>
      <div class="kpi"><div class="kpi-label">${icon('cash')}Omzet</div><div class="kpi-value" title="${fmt(r.revenue)}">${fmtShort(r.revenue)}</div><div class="kpi-foot">HPP ${fmtShort(r.cogs)} · fee+packing ${fmtShort(r.fees)}</div></div>
      <div class="kpi"><div class="kpi-label">${icon('wallet')}Beban Operasional</div><div class="kpi-value" title="${fmt(r.opex)}">${fmtShort(r.opex)}</div><div class="kpi-foot">Belanja stok ${fmtShort(r.purchases)} · servis ${fmtShort(r.repairs)}</div></div>
      <div class="kpi"><div class="kpi-label">${icon('bank')}Arus Kas</div><div class="kpi-value" title="Masuk ${fmt(r.cashIn)} · Keluar ${fmt(r.cashOut)}">${fmtShort(r.cashIn - r.cashOut)}</div><div class="kpi-foot">Masuk ${fmtShort(r.cashIn)} · keluar ${fmtShort(r.cashOut)}</div></div>
    </div>
    <div class="grid-2 mt-16">
      <div class="panel panel-pad">
        <div class="panel-head"><div><div class="panel-title">Laba per Kategori</div><div class="panel-sub">Berdasarkan transaksi selesai pada periode</div></div></div>
        ${catHtml}
      </div>
      <div class="panel panel-pad">
        <div class="panel-head"><div><div class="panel-title">${icon('trendUp')}Simulasi Ekonomi</div><div class="panel-sub">Indikator makro simulasi internal · bukan data real-time</div></div><span class="tag ${eco.economy === 'Menguat' ? 'tag-lime' : eco.economy === 'Melambat' ? 'tag-orange' : 'tag-muted'}">${esc(eco.economy)}</span></div>
        <div class="cap-grid">
          <div class="cap"><span>Sentimen konsumen</span><strong>${eco.sentiment.toFixed(0)} / 100</strong></div>
          <div class="cap"><span>Keyakinan konsumen</span><strong>${eco.consumerConfidence}</strong></div>
          <div class="cap"><span>Inflasi simulasi</span><strong>${eco.inflation.toFixed(1)}%</strong></div>
          <div class="cap"><span>Bunga acuan</span><strong>${eco.interestRate.toFixed(1)}%</strong></div>
          <div class="cap"><span>Indeks pasar rata-rata</span><strong>${eco.avgIndex.toFixed(3)}</strong></div>
          <div class="cap"><span>Guncangan aktif</span><strong>${eco.activeShocks} model</strong></div>
        </div>
        ${eco.supplyShock ? `<div class="hint small muted mt-8">Pasokan ${esc(CATEGORIES[eco.supplyShock.category]?.label || '')} terganggu hingga Hari ${eco.supplyShock.untilDay}.</div>` : ''}
        ${eco.vipDemand ? `<div class="hint small muted mt-4">Permintaan VIP ${esc(CATEGORIES[eco.vipDemand.category]?.label || '')} naik hingga Hari ${eco.vipDemand.untilDay}.</div>` : ''}
      </div>
    </div>
    ${r.byDay.length ? `<div class="table-wrap mt-16"><table class="data">
      <thead><tr><th>Hari</th><th class="num">Transaksi</th><th class="num">Omzet</th><th class="num">HPP</th><th class="num">Beban</th><th class="num">Laba Bersih</th></tr></thead>
      <tbody>${dayRows}</tbody>
    </table></div>` : ''}
  </div>`;
}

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

  ${renderFinanceReport(state, ui)}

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
// PESAN & NOTIFIKASI (2.0)
// ============================================================
function renderMessages(state, ui) {
  const threads = E.getMessageThreads(state);
  const unreadTotal = E.unreadMessages(state);
  const activeId = threads.some((t) => t.id === ui.messageThread) ? ui.messageThread : (threads[0]?.id || null);
  const active = threads.find((t) => t.id === activeId) || null;

  const threadList = threads.length ? threads.map((t) => {
    const roleDef = MESSAGE_ROLES[t.role] || MESSAGE_ROLES.partner;
    const last = t.last || {};
    const snippet = last.text ? (last.text.length > 78 ? `${last.text.slice(0, 78)}…` : last.text) : '';
    return `<button class="thread-item ${t.id === activeId ? 'active' : ''}" data-action="openThread" data-thread-id="${esc(t.id)}">
      <div class="avatar sm">${initials(t.name || '?')}</div>
      <div class="thread-main">
        <div class="thread-top"><strong>${esc(t.name || roleDef.label)}</strong>${t.unread > 0 ? `<span class="nav-badge">${t.unread}</span>` : ''}</div>
        <div class="thread-sub">${icon(roleDef.icon)}${esc(roleDef.label)} · ${esc(t.subject)}</div>
        <div class="thread-snippet">${esc(snippet)}</div>
      </div>
    </button>`;
  }).join('') : emptyState('mail', 'Belum ada percakapan', 'Mulai percakapan dengan penjual, pembeli, supplier, atau tim bisnismu.', `<button class="btn btn-lime btn-sm" data-action="openNewMessage">${icon('plus')}Pesan Baru</button>`);

  const chatBody = active ? `
    <div class="panel panel-pad msg-chat-panel">
      <div class="panel-head">
        <div class="row" style="gap:10px;min-width:0">
          <div class="avatar sm">${initials(active.name || '?')}</div>
          <div style="min-width:0">
            <div class="panel-title">${esc(active.name || MESSAGE_ROLES[active.role]?.label || 'Kontak')}</div>
            <div class="panel-sub">${esc(MESSAGE_ROLES[active.role]?.label || active.role)} · ${esc(active.subject)}</div>
          </div>
        </div>
        <button class="btn btn-outline btn-xs" data-action="markThreadRead" data-thread-id="${esc(active.id)}">${icon('check')}Tandai Dibaca</button>
      </div>
      <div class="msg-chat chat">
        ${active.messages.map((msg) => {
          const out = msg.direction === 'out';
          const cls = out ? 'buyer' : 'seller';
          return `<div class="chat-msg ${cls}">${esc(msg.text)}<span class="msg-meta">${out ? 'Kamu' : esc(msg.name || active.name || 'Kontak')} · H${msg.day || state.day} ${formatClock(msg.clock || 0)}</span></div>`;
        }).join('')}
      </div>
      <form class="msg-composer" data-form="sendMessage">
        <input type="hidden" name="threadId" value="${esc(active.id)}" />
        <textarea class="input textarea" name="text" rows="2" maxlength="600" placeholder="Tulis balasan untuk ${esc(active.name || 'kontak')}..." aria-label="Balas pesan" required></textarea>
        <button type="submit" class="btn btn-lime">${icon('send')}Kirim</button>
      </form>
      <div class="hint small muted mt-8">Balasan bersifat simulasi lokal dan tidak dikirim ke pihak eksternal. Maksimal 600 karakter per pesan.</div>
    </div>` : '';

  return `${pageHead('Komunikasi', 'Pesan', 'Percakapan dengan penjual, pembeli, supplier, balai lelang, mitra, dan karyawan. Semua pesan adalah simulasi internal.', `<button class="btn btn-outline btn-sm" data-action="markAllMessagesRead">${icon('check')}Tandai Semua Dibaca</button><button class="btn btn-lime btn-sm" data-action="openNewMessage">${icon('plus')}Pesan Baru</button>`)}
  <div class="mini-stats mb-16">
    <div class="mini-stat"><span>Total thread</span><strong>${threads.length}</strong></div>
    <div class="mini-stat"><span>Belum dibaca</span><strong class="${unreadTotal ? 'neg' : ''}">${unreadTotal}</strong></div>
    <div class="mini-stat"><span>Total pesan</span><strong>${(state.messages || []).length}</strong></div>
  </div>
  <div class="msg-layout">
    <div class="panel panel-pad msg-thread-panel">
      <div class="panel-head"><div><div class="panel-title">${icon('mail')}Daftar Percakapan</div><div class="panel-sub">${threads.length} thread · ${unreadTotal} belum dibaca</div></div></div>
      <div class="thread-list">${threadList}</div>
    </div>
    <div class="stack">${chatBody}</div>
  </div>`;
}

function renderNotifications(state, ui) {
  const all = state.notifications || [];
  const unread = all.filter((n) => !n.read);
  const items = all.map((n) => {
    const def = NOTIFICATION_TYPES[n.type] || NOTIFICATION_TYPES.system;
    const tone = ['lime', 'blue', 'green', 'orange', 'purple', 'red', 'muted'].includes(def.tone) ? def.tone : 'muted';
    const related = n.related && n.related.id;
    return `<div class="notif-item ${n.read ? '' : 'unread'}">
      <div class="notif-ico tag-${tone}">${icon(def.icon)}</div>
      <div class="notif-main">
        <div class="notif-top">
          <strong>${esc(n.title || 'Notifikasi')}</strong>
          ${!n.read ? '<span class="tag tag-lime">Baru</span>' : '<span class="tag tag-muted">Dibaca</span>'}
          <span class="tag tag-muted">${esc(def.label)}</span>
        </div>
        <div class="notif-text">${esc(n.text || '')}</div>
        <div class="notif-meta">${icon('clock')}Hari ${n.day || state.day} · ${formatClock(n.clock || 0)}</div>
      </div>
      <div class="notif-actions">
        ${related ? `<button class="btn btn-lime btn-xs" data-action="openNotification" data-notification-id="${esc(n.id)}">${icon('arrowRight')}Buka Terkait</button>` : ''}
        ${!n.read ? `<button class="btn btn-outline btn-xs" data-action="markNotificationRead" data-notification-id="${esc(n.id)}">${icon('check')}Tandai Dibaca</button>` : ''}
      </div>
    </div>`;
  }).join('');

  return `${pageHead('Pusat Informasi', 'Notifikasi', 'Semua kejadian penting, peluang, dan peringatan dari simulasi pasar lokal.', `<button class="btn btn-lime btn-sm" data-action="markAllRead" ${unread.length ? '' : 'disabled'}>${icon('check')}Tandai Semua Dibaca</button>`)}
  <div class="mini-stats mb-16">
    <div class="mini-stat"><span>Total notifikasi</span><strong>${all.length}</strong></div>
    <div class="mini-stat"><span>Belum dibaca</span><strong class="${unread.length ? 'neg' : ''}">${unread.length}</strong></div>
    <div class="mini-stat"><span>Tersimpan lokal</span><strong>Maks 120</strong></div>
  </div>
  ${all.length ? `<div class="notif-list">${items}</div>` : emptyState('bell', 'Belum ada notifikasi', 'Notifikasi akan muncul saat pasar bergerak, penawaran masuk, barang tiba, atau bisnis berkembang.', `<button class="btn btn-outline btn-sm" data-action="goTab" data-page="dashboard">${icon('dashboard')}Ke Ringkasan</button>`)}`;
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
  const intel = E.getCompetitorIntel(state);
  const intelById = new Map(intel.map((c) => [c.id, c]));
  const me = {
    id: 'razz', me: true, name: state.player.name, business: 'Second Chance', style: 'Reseller milikmu',
    initials: 'R', color: '#d9ff5b', netWorth: fs.netWorth, rep: state.player.rep.business, cash: fs.liquid,
    itemsFlipped: state.stats.completedSales,
  };
  const all = [me, ...state.competitors].sort((a, b) => b.netWorth - a.netWorth);
  const myRank = all.findIndex((r) => r.me) + 1;
  const avgThreat = intel.length ? Math.round(intel.reduce((a, c) => a + c.threat, 0) / intel.length) : 0;
  const topThreat = intel[0];

  const ranking = all.map((r, i) => `<div class="rank-row ${r.me ? 'me' : ''}">
    <div class="rank-num">${i + 1}</div>
    <div class="avatar sm" style="${r.me ? '' : `background:${r.color || '#6fb7ff'};color:#0d1015`}">${esc(r.initials)}</div>
    <div>
      <div class="rank-name">${esc(r.name)}${r.me ? ' (Kamu)' : ''}</div>
      <div class="rank-sub">${esc(r.business)} · ${esc(r.style || 'Kompetitor')}</div>
    </div>
    <div class="rank-val">${fmt(r.netWorth)}<span>Reputasi ${Number(r.rep || 0).toFixed(1)}</span></div>
  </div>`).join('');

  const rivalCards = intel.map((c) => {
    const hub = getHub(c.baseHub);
    const threatCls = c.threat >= 72 ? 'high' : c.threat >= 50 ? 'mid' : 'low';
    const history = (c.history || []).slice(0, 2);
    return `<div class="rival-card intel-${threatCls}">
      <div class="rival-head">
        <div class="rival-avatar" style="background:${c.color}">${esc(c.initials)}</div>
        <div style="flex:1;min-width:0">
          <div class="rival-name">${esc(c.name)} <span class="tag ${c.threat >= 72 ? 'tag-red' : c.threat >= 50 ? 'tag-orange' : 'tag-green'}">Ancaman ${c.threat}%</span></div>
          <div class="rival-biz">${esc(c.business)} · ${c.age} thn · ${esc(hub.short)}</div>
        </div>
        <span class="tag tag-muted">${esc(c.focus)}</span>
      </div>
      <div class="threat-meter" aria-label="Tingkat ancaman ${c.threat}%"><i class="${threatCls}" style="width:${c.threat}%"></i></div>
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
      <div class="rival-intel-box">
        <div class="rival-intel-title">${icon('eye')}Intel & Rekomendasi</div>
        <div>${esc(c.advice)}</div>
        <div class="rival-intel-meta">Level ancaman <strong>${esc(c.threatLevel)}</strong> · ${c.daysIdle === 0 ? 'aktif hari ini' : `pasif ${c.daysIdle} hari`}${c.fasterThanPlayer ? ' · ritme flip lebih cepat darimu' : ''} · rasio kekayaan ×${c.wealthRatio.toFixed(2)}</div>
      </div>
      <div class="rival-last"><span>Aksi terakhir · Hari ${c.lastActionDay || 1}</span>${esc(c.lastMove || 'Mengamati pasar.')}</div>
      ${history.length ? `<div class="rival-history">${history.map((h) => `<div>${icon('clock')}<span>H${h.day}: ${esc(h.text)}</span></div>`).join('')}</div>` : ''}
    </div>`;
  }).join('');

  return `${pageHead('Intel Kompetisi Pasar', 'Intel Rival', 'Kompetitor membeli listing yang kamu abaikan, ikut menawar di lelang, dan menekan harga listing-mu. Skor ancaman dihitung dari kekayaan, agresivitas, reputasi, dan aktivitas terbaru.', `<span class="chip">${icon('star')}Peringkatmu #${myRank} dari ${all.length}</span>`)}
  <div class="kpi-grid">
    <div class="kpi"><div class="kpi-label">${icon('users')}Rival Dipantau</div><div class="kpi-value">${intel.length}</div><div class="kpi-foot">Semua data adalah simulasi internal</div></div>
    <div class="kpi"><div class="kpi-label">${icon('alert')}Rata-rata Ancaman</div><div class="kpi-value">${avgThreat}%</div><div class="kpi-foot">Skala 0–100 dari intel pasar</div></div>
    <div class="kpi"><div class="kpi-label">${icon('trendUp')}Rival Terkuat</div><div class="kpi-value" style="font-size:18px">${topThreat ? esc(topThreat.name) : '—'}</div><div class="kpi-foot">${topThreat ? `${topThreat.threat}% · ${esc(topThreat.focus)}` : 'Belum ada data'}</div></div>
    <div class="kpi"><div class="kpi-label">${icon('star')}Posisi Kamu</div><div class="kpi-value">#${myRank}</div><div class="kpi-foot">Kekayaan ${fmtShort(fs.netWorth)}</div></div>
  </div>
  <div class="dash-grid section">
    <div class="stack">
      <div class="strip-title">${icon('users')}Profil & Ancaman Rival</div>
      <div class="rival-grid">${rivalCards}</div>
    </div>
    <div class="stack">
      <div class="panel panel-pad">
        <div class="panel-head"><div><div class="panel-title">Papan Peringkat</div><div class="panel-sub">Berdasarkan kekayaan bersih terkini</div></div></div>
        ${ranking}
      </div>
      <div class="market-note"><strong>Tips intel:</strong> Listing yang dibiarkan terlalu lama tanpa inspeksi atau negosiasi bisa diserobot rival. Fokus kategori rival membuat mereka lebih agresif membeli peluang di kategori itu; jangan bertarung harga langsung bila skor ancamannya tinggi.</div>
    </div>
  </div>`;
}
