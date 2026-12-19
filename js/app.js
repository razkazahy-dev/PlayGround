// ============================================================
// SECOND CHANCE — Controller aplikasi, modal & persistensi
// ============================================================
import {
  SAVE_KEY, APP_VERSION, TEMPLATE_BY_ID, CATEGORIES, HUBS, HOME_HUB, getHub,
  BUYER_TYPES, SELLER_TYPES, CONDITION_LABELS,
} from './data.js';
import * as E from './engine.js';
import * as V from './views.js';
import {
  esc, icon, fmt, fmtShort, fmtSigned, formatClock, initials, methodText, offerNet, buyerTone,
} from './format.js';

// ---------------- STATE & PERSISTENSI ----------------
const ARRAY_KEYS = ['inventory', 'transit', 'listings', 'sales', 'marketListings', 'auctions', 'specialOffers', 'ledger', 'news', 'eventsLog', 'competitors'];

function freshState() {
  return E.createInitialState();
}

function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return freshState();
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.version !== APP_VERSION || !parsed.player || !parsed.finance || !parsed.market) {
      return freshState();
    }
    for (const key of ARRAY_KEYS) if (!Array.isArray(parsed[key])) parsed[key] = [];
    if (!parsed.market.index || !parsed.market.history) return freshState();
    if (!parsed.daily) parsed.daily = E.makeEmptyDaily();
    if (!parsed.stats) parsed.stats = {};
    return parsed;
  } catch (err) {
    return freshState();
  }
}

let state = loadState();
let saveFailed = false;

function saveState() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state, (key, value) => (key.startsWith('__') ? undefined : value)));
    saveFailed = false;
  } catch (err) {
    if (!saveFailed) toast('Penyimpanan lokal tidak tersedia. Progres hanya bertahan selama tab terbuka.', 'warn');
    saveFailed = true;
  }
}

// ---------------- UI STATE ----------------
const ui = {
  page: 'dashboard',
  market: { q: '', category: 'all', hub: 'all', sort: 'recommended', only: 'all' },
  listingsTab: 'offers',
};

let modal = null;

// ---------------- TOAST ----------------
function toast(message, type = 'ok') {
  const root = document.getElementById('toast-root');
  if (!root) return;
  const el = document.createElement('div');
  el.className = `toast${type === 'error' ? ' error' : type === 'warn' ? ' warn' : ''}`;
  const ico = type === 'error' || type === 'warn' ? 'alert' : 'checkCircle';
  el.innerHTML = `${icon(ico)}<div>${esc(message)}</div>`;
  root.appendChild(el);
  while (root.children.length > 4) root.firstElementChild.remove();
  window.setTimeout(() => {
    el.classList.add('out');
    window.setTimeout(() => el.remove(), 280);
  }, type === 'error' ? 5200 : 3800);
}

function resultToast(res) {
  if (!res) return;
  toast(res.error || 'Aksi tidak dapat dilakukan.', 'error');
}

function reportAction(res) {
  if (!res || !res.ok) {
    resultToast(res);
    return false;
  }
  saveState();
  render();
  return true;
}

// ---------------- MODAL PLUMBING ----------------
function openModal(next) {
  modal = next;
  renderModal();
}

function closeModal() {
  modal = null;
  renderModal();
}

function renderModal() {
  const root = document.getElementById('modal-root');
  if (!root) return;
  if (!modal) {
    root.innerHTML = '';
    document.body.classList.remove('modal-open');
    return;
  }
  const c = buildModal(modal);
  if (!c) {
    modal = null;
    root.innerHTML = '';
    document.body.classList.remove('modal-open');
    return;
  }
  const tag = c.form ? 'form' : 'div';
  const formAttrs = c.form ? ` id="modal-form" data-form="${esc(c.form)}" novalidate` : ' id="modal-form"';
  root.innerHTML = `<div class="modal-backdrop" data-action="backdropClose">
    <div class="modal modal-${c.size || 'md'}" role="dialog" aria-modal="true" aria-label="${esc(c.title || 'Dialog')}">
      <${tag}${formAttrs}>
        <div class="modal-head">
          <div class="modal-head-main">
            ${c.kicker ? `<div class="modal-kicker">${c.kicker}</div>` : ''}
            <div class="modal-title">${c.title || ''}</div>
            ${c.sub ? `<div class="modal-sub">${c.sub}</div>` : ''}
          </div>
          <button type="button" class="modal-close" data-action="closeModal" aria-label="Tutup">${icon('x')}</button>
        </div>
        <div class="modal-body">${c.body || ''}</div>
        ${c.foot ? `<div class="modal-foot">${c.foot}</div>` : ''}
      </${tag}>
    </div>
  </div>`;
  document.body.classList.add('modal-open');
  const chat = root.querySelector('.chat');
  if (chat) chat.scrollTop = chat.scrollHeight;
  if (c.focus) {
    const field = document.getElementById(c.focus);
    if (field) {
      field.focus();
      if (field.select) field.select();
    }
  }
}

function closeBtn(label = 'Tutup') {
  return `<button type="button" class="btn btn-outline" data-action="closeModal">${esc(label)}</button>`;
}

function optCard({ group, value, active, disabled, strong, lines, meta }) {
  return `<button type="button" class="opt-card${active ? ' active' : ''}${disabled ? ' disabled' : ''}" data-action="pickOpt" data-group="${esc(group)}" data-value="${esc(value)}" ${disabled ? 'disabled' : ''}>
    <strong>${strong}</strong>
    ${lines ? lines.map((l) => `<span>${l}</span>`).join('') : ''}
    ${meta ? `<em>${meta}</em>` : ''}
  </button>`;
}

function amountInput(id, value, { min = 0, step = 1000, placeholder = '0' } = {}) {
  return `<div class="input-affix"><span>Rp</span><input class="input" id="${id}" name="amount" type="number" inputmode="numeric" min="${min}" step="${step}" placeholder="${placeholder}" value="${value === '' || value == null ? '' : esc(value)}" autocomplete="off" /></div>`;
}

function priceInput(id, name, value, { min = 10000, step = 1000 } = {}) {
  return `<div class="input-affix"><span>Rp</span><input class="input" id="${id}" name="${name}" type="number" inputmode="numeric" min="${min}" step="${step}" value="${esc(value)}" autocomplete="off" /></div>`;
}

function quickChip(label, target, value) {
  const v = Math.max(0, Math.round(Number(value) || 0));
  return `<button type="button" class="quick-chip" data-action="setAmount" data-target="${esc(target)}" data-value="${v}">${label}</button>`;
}

function quickChips(html) {
  return html ? `<div class="quick-chips">${html}</div>` : '';
}

function itemHero(templateId, title, sub, extra = '') {
  const t = TEMPLATE_BY_ID[templateId];
  return `<div class="modal-hero">
    <div class="lc-icon">${t?.icon || '📦'}</div>
    <div style="min-width:0;flex:1">
      <div class="lc-name">${esc(title || `${t?.brand || ''} ${t?.model || ''}`)}</div>
      <div class="lc-model">${esc(sub || '')}</div>
      ${extra ? `<div class="lc-tags mt-8">${extra}</div>` : ''}
    </div>
  </div>`;
}

// ---------------- PETA AKSI UI -> MODAL / ENGINE ----------------
const CLAIM_TOPICS = [
  { key: 'condition', label: 'Kondisi & minus', desc: 'Tanya apakah ada cacat atau minus yang perlu diketahui.' },
  { key: 'complete', label: 'Kelengkapan', desc: 'Tanya box, buku manual, dan aksesori yang ikut.' },
  { key: 'authentic', label: 'Keaslian', desc: 'Minta konfirmasi barang original atau tidak.' },
  { key: 'photos', label: 'Foto & kosmetik', desc: 'Minta foto terbaru dan tanya cacat kosmetik.' },
];

function claimVerdict(listing, claim) {
  if (!listing.inspected) return `<span class="tag tag-muted">Belum terverifikasi</span>`;
  const verdict = E.verifyClaim(listing, claim);
  if (verdict === true) return `<span class="tag tag-green">Sesuai temuan</span>`;
  if (verdict === false) return `<span class="tag tag-red">Tidak sesuai</span>`;
  return `<span class="tag tag-muted">—</span>`;
}

function buildInspect(m) {
  const { kind, id } = m.data;
  const target = kind === 'auction' ? E.findAuction(state, id) : E.findMarketListing(state, id);
  if (!target) {
    return {
      title: 'Data tidak ditemukan', sub: 'Barang mungkin sudah terjual atau hilang dari pasar.', size: 'sm',
      body: `<div class="info-box">Listing ini sudah tidak tersedia.</div>`,
      foot: closeBtn(),
    };
  }
  const t = TEMPLATE_BY_ID[target.templateId];
  const hub = getHub(target.hubId);
  const sourceLabel = kind === 'auction' ? 'Lot lelang' : 'Listing pasar';

  if (!target.inspected) {
    const q = E.inspectionQuote(state, target);
    const fs = E.financeSummary(state);
    const timeOk = E.canSpendTime(state, q.minutes);
    const fundsOk = fs.liquid >= q.totalCost;
    const ok = timeOk && fundsOk;
    const body = `
      ${itemHero(target.templateId, `${t.brand} ${t.model}`, `${t.subcat} · ${hub.short} · ${sourceLabel}`, `
        <span class="tag tag-muted">${esc(CONDITION_LABELS[target.condition] || target.condition)}</span>
        <span class="tag tag-muted">${esc(E.completenessLabel(t.category, target.completeness))}</span>
        <span class="tag tag-blue">Belum dicek</span>`)}
      <div class="modal-section">
        <div class="modal-section-title">${icon('search')}Rencana Inspeksi</div>
        <div class="info-box">
          <div class="kv"><span>Biaya inspeksi</span><strong class="mono">${fmt(q.fee)}</strong></div>
          <div class="kv"><span>Transport ke ${esc(q.destName)}</span><strong class="mono">${fmt(q.travelCost)}</strong></div>
          <div class="kv mono"><span>Total biaya</span><strong>${fmt(q.totalCost)}</strong></div>
          <div class="kv"><span>Waktu</span><strong>${E.formatMinutes(q.minutes)} <span class="muted">(termasuk perjalanan)</span></strong></div>
          <div class="kv"><span>Saldo likuid saat ini</span><strong class="mono">${fmt(fs.liquid)}</strong></div>
          <div class="kv"><span>Sisa waktu hari ini</span><strong>${E.formatMinutes(E.timeLeft(state))}</strong></div>
        </div>
      </div>
      <div class="modal-section">
        <div class="modal-section-title">${icon('eye')}Yang Akan Terungkap</div>
        <div class="checklist">
          <div class="check-item">${icon('checkCircle')}Kondisi aktual dan seluruh minus tersembunyi</div>
          <div class="check-item">${icon('checkCircle')}Keaslian barang dan kelengkapan aksesori</div>
          <div class="check-item">${icon('checkCircle')}Status dokumen serta nilai pasar aktual</div>
          <div class="check-item">${icon('checkCircle')}Klaim penjual akan diverifikasi terhadap temuan</div>
        </div>
      </div>
      ${!ok ? `<div class="modal-section"><div class="info-box red">${icon('alert')} ${!timeOk ? 'Waktu hari ini tidak cukup untuk inspeksi ini.' : 'Dana likuid tidak cukup untuk biaya inspeksi & transport.'} Coba akhiri hari atau pilih barang di lokasi yang lebih dekat.</div></div>` : ''}`;
    return {
      kicker: 'Inspeksi Langsung', title: 'Periksa Sebelum Membeli',
      sub: `${t.brand} ${t.model} · ${hub.short}`,
      size: 'md', form: 'confirmInspect', body,
      foot: `${closeBtn()}<button type="submit" class="btn btn-lime" ${ok ? '' : 'disabled'}>${icon('search')}Inspeksi · ${fmt(q.totalCost)} · ${E.formatMinutes(q.minutes)}</button>`,
    };
  }

  // Hasil inspeksi
  const defects = target.defects || [];
  const openDefects = defects.filter((d) => !d.repaired);
  const sellable = E.isSellableItem(target);
  const value = E.computeItemValue(state, {
    templateId: target.templateId, condition: target.condition, completeness: target.completeness,
    defects, authenticity: target.authenticity, legal: target.legal,
  });
  const priceRef = kind === 'auction' ? E.minNextBid(target) : E.effectiveAsking(target);

  const defectHtml = defects.length ? `<div class="defect-list">${defects.map((d) => {
    const canFix = !d.repaired && d.repairable && d.repairCost;
    const meta = d.repaired ? 'Sudah diperbaiki'
      : canFix ? `Bisa diperbaiki ±${fmt(d.repairCost)} · ${E.formatMinutes(d.timeMin)}`
        : `Tidak dapat diperbaiki · nilai ×${Number(d.penalty || 1).toFixed(2)}`;
    return `<div class="defect${d.repaired ? ' fixed' : ''}"><div class="defect-info"><strong>${esc(d.label)}</strong><span>${meta}</span></div></div>`;
  }).join('')}</div>` : `<div class="status-line pos">${icon('checkCircle')}<span>${openDefects.length ? '' : 'Tidak ada minus yang tercatat.'}</span></div>`;

  let authLine;
  if (target.authenticity === 'counterfeit') authLine = `<div class="check-item bad">${icon('alert')}<span>Terindikasi <strong>tidak autentik / replika</strong>. Barang tidak layak dijual kembali.</span></div>`;
  else if (target.authenticity === 'modified') authLine = `<div class="check-item warn">${icon('alert')}<span>Barang pernah dimodifikasi / parts aftermarket. Nilai pasar dikurangi.</span></div>`;
  else authLine = `<div class="check-item ok">${icon('checkCircle')}<span>Autentik — keaslian sesuai.</span></div>`;

  const legalLine = target.legal && target.legal.ok === false
    ? `<div class="check-item bad">${icon('alert')}<span>Dokumen bermasalah: ${esc(target.legal.note || 'tidak valid')}. Tidak layak dijual.</span></div>`
    : `<div class="check-item ok">${icon('checkCircle')}<span>${esc(target.legal?.note || 'Dokumen aman')}</span></div>`;

  let claimsHtml = '';
  if (kind === 'listing' && target.claims && Object.keys(target.claims).length) {
    claimsHtml = `<div class="modal-section">
      <div class="modal-section-title">${icon('info')}Verifikasi Klaim Penjual</div>
      ${Object.entries(target.claims).map(([topic, claim]) => {
        const lbl = CLAIM_TOPICS.find((c) => c.key === topic)?.label || topic;
        return `<div class="claim-box">
          <div><strong>${esc(lbl)}</strong><div style="color:#d3d8e0;margin-top:2px">“${esc(claim.text)}”</div><div class="who">${esc(claim.sellerName || target.seller.name)} · Hari ${claim.day}</div></div>
          <div class="verdict">${claimVerdict(target, claim)}</div>
        </div>`;
      }).join('')}
    </div>`;
  }

  let verdictBox = '';
  if (!sellable) {
    verdictBox = `<div class="info-box red mt-12"><strong>${icon('alert')} Tidak layak jual.</strong> Barang ini tidak bisa dipasang listing. Jangan dibeli untuk dijual kembali.</div>`;
  } else {
    const diff = value - priceRef;
    verdictBox = `<div class="info-box ${diff >= 0 ? 'lime' : 'orange'} mt-12">
      <div class="kv"><span>Nilai pasar aktual</span><strong class="mono">${fmt(value)}</strong></div>
      <div class="kv"><span>${kind === 'auction' ? 'Bid minimal berikutnya' : 'Harga penjual saat ini'}</span><strong class="mono">${fmt(priceRef)}</strong></div>
      <div class="kv big"><span>Potensi selisih</span><strong class="${diff >= 0 ? '' : 'neg'}">${fmtSigned(diff)}</strong></div>
    </div>`;
  }

  const footerBtns = [];
  if (kind === 'listing') {
    if (sellable) {
      footerBtns.push(`<button type="button" class="btn btn-soft" data-action="openNegotiation" data-listing-id="${target.id}">${icon('scales')}Nego</button>`);
      footerBtns.push(`<button type="button" class="btn btn-lime" data-action="openBuy" data-listing-id="${target.id}">${icon('cash')}Beli</button>`);
    }
  } else if (target.status === 'open' && target.highest !== 'player') {
    footerBtns.push(`<button type="button" class="btn btn-lime" data-action="openBid" data-auction-id="${target.id}">${icon('gavel')}Pasang Bid</button>`);
  }
  footerBtns.push(closeBtn());

  return {
    kicker: kind === 'auction' ? 'Hasil Inspeksi Lelang' : 'Hasil Inspeksi',
    title: `${t.brand} ${t.model}`,
    sub: `Diperiksa Hari ${target.inspected.day} · ${formatClock(target.inspected.clock)} · biaya ${fmt(target.inspected.totalCost)}`,
    size: 'md',
    body: `
      ${itemHero(target.templateId, `${t.brand} ${t.model}`, `${t.subcat} · ${hub.short} · ${sourceLabel}`, `
        <span class="tag tag-muted">${esc(CONDITION_LABELS[target.condition] || target.condition)}</span>
        <span class="tag tag-muted">${esc(E.completenessLabel(t.category, target.completeness))}</span>
        ${sellable ? (openDefects.length ? `<span class="tag tag-orange">${openDefects.length} minus</span>` : '<span class="tag tag-green">Lolos inspeksi</span>') : '<span class="tag tag-red">Tidak layak jual</span>'}`)}
      ${verdictBox}
      <div class="modal-section">
        <div class="modal-section-title">${icon('wrench')}Temuan Fisik</div>
        ${defectHtml}
      </div>
      <div class="modal-section">
        <div class="modal-section-title">${icon('shield')}Keaslian & Dokumen</div>
        <div class="checklist">${authLine}${legalLine}</div>
      </div>
      ${claimsHtml}`,
    foot: footerBtns.join(''),
  };
}

function buildClaims(m) {
  const listing = E.findMarketListing(state, m.data.listingId);
  if (!listing) return { title: 'Listing tidak tersedia', size: 'sm', body: '<div class="info-box">Listing sudah tidak ada di pasar.</div>', foot: closeBtn() };
  const t = TEMPLATE_BY_ID[listing.templateId];
  const st = SELLER_TYPES[listing.seller.type] || {};
  const canAsk = E.canSpendTime(state, 10);
  const rows = CLAIM_TOPICS.map((topic) => {
    const claim = listing.claims?.[topic.key];
    if (claim) {
      return `<div class="claim-box">
        <div style="min-width:0">
          <strong>${esc(topic.label)}</strong>
          <div style="color:#d3d8e0;margin-top:3px">“${esc(claim.text)}”</div>
          <div class="who">Dijawab Hari ${claim.day} · ${esc(claim.sellerName || listing.seller.name)}</div>
        </div>
        <div class="verdict">${claimVerdict(listing, claim)}</div>
      </div>`;
    }
    return `<div class="claim-box" style="align-items:center">
      <div style="min-width:0"><strong>${esc(topic.label)}</strong><div class="who" style="margin-top:3px">${esc(topic.desc)}</div></div>
      <button type="button" class="btn btn-soft btn-xs" data-action="askClaim" data-listing-id="${listing.id}" data-topic="${topic.key}" ${canAsk ? '' : 'disabled'}>${icon('info')}Tanya · 10 mnt</button>
    </div>`;
  }).join('');
  const asked = listing.claims ? Object.keys(listing.claims).length : 0;
  return {
    kicker: 'Tanya Penjual', title: esc(listing.seller.name),
    sub: `${esc(st.label || 'Penjual')} · ${esc(st.personality || '')} · ${asked}/4 pertanyaan dijawab`,
    size: 'md',
    body: `
      ${itemHero(listing.templateId, `${t.brand} ${t.model}`, `${t.subcat} · ${getHub(listing.hubId).short} · ${listing.source}`, `
        <span class="tag tag-muted">${fmt(E.effectiveAsking(listing))}</span>
        <span class="tag ${listing.inspected ? 'tag-lime' : 'tag-blue'}">${listing.inspected ? 'Sudah diinspeksi' : 'Belum diinspeksi'}</span>`)}
      <div class="modal-section">
        <div class="modal-section-title">${icon('info')}Tanyakan ke Penjual</div>
        <div class="checklist" style="margin-bottom:9px">
          <div class="check-item">${icon('clock')}Setiap pertanyaan memakan <strong>10 menit</strong>. Sisa waktu: ${E.formatMinutes(E.timeLeft(state))}.</div>
          <div class="check-item warn">${icon('alert')}Penjual bisa salah paham, lupa, atau tidak jujur. Verifikasi dengan inspeksi.</div>
        </div>
        ${rows}
      </div>`,
    foot: `${closeBtn()}${listing.inspected ? '' : `<button type="button" class="btn btn-lime" data-action="openInspect" data-kind="listing" data-id="${listing.id}">${icon('search')}Inspeksi Sekarang</button>`}`,
  };
}

function buildNegotiation(m) {
  const listing = E.findMarketListing(state, m.data.listingId);
  if (!listing) return { title: 'Listing tidak tersedia', size: 'sm', body: '<div class="info-box">Listing sudah tidak ada di pasar.</div>', foot: closeBtn() };
  const neg = listing.negotiation;
  if (!neg) return { title: 'Negosiasi belum dimulai', size: 'sm', body: '<div class="info-box">Mulai negosiasi untuk melihat obrolan dengan penjual.</div>', foot: closeBtn() };
  const t = TEMPLATE_BY_ID[listing.templateId];
  const st = SELLER_TYPES[listing.seller.type] || { label: listing.seller.type };
  const dealPrice = neg.status === 'accepted' || neg.status === 'final' ? (neg.finalPrice || neg.currentAsk) : null;
  const askShown = dealPrice || neg.currentAsk || listing.askingPrice;
  const canTalk = E.canSpendTime(state, 10);

  const msgs = (neg.history || []).map((h) => {
    const cls = h.from === 'buyer' ? 'buyer' : h.from === 'seller' ? 'seller' : 'system';
    const amt = h.from === 'buyer' && h.amount ? `<span class="amt">${fmt(h.amount)}</span>` : '';
    return `<div class="chat-msg ${cls}">${esc(h.text)}${amt}</div>`;
  }).join('');

  const patienceLeft = Math.max(0, neg.patienceLeft ?? 0);
  const patienceMax = Math.max(1, neg.patienceMax || 1);
  const dots = Array.from({ length: patienceMax }, (_, i) => `<i class="${i < patienceLeft ? '' : 'off'}"></i>`).join('');

  let verdict = '';
  if (neg.status === 'accepted') {
    verdict = `<div class="neg-verdict ok">${icon('checkCircle')}<div><strong>Deal di ${fmt(dealPrice)}.</strong> Harga ini akan dipakai saat kamu membeli barang. Stok dikunci untukmu sampai hari berganti.</div></div>`;
  } else if (neg.status === 'final') {
    verdict = `<div class="neg-verdict final">${icon('alert')}<div><strong>Harga final penjual: ${fmt(dealPrice)}.</strong> Penjual tidak akan menurunkan harga lagi. Putuskan ambil atau tinggalkan.</div></div>`;
  }

  const quickVals = [...new Set([
    Math.max(10000, Math.round(neg.currentAsk * 0.85 / 1000) * 1000),
    Math.max(10000, Math.round(neg.currentAsk * 0.92 / 1000) * 1000),
    Math.max(10000, Math.round(neg.currentAsk / 1000) * 1000),
  ].filter((v) => v > 0 && v <= listing.askingPrice))];
  const quick = quickVals.map((v) => {
    const pct = neg.currentAsk ? Math.round((1 - v / neg.currentAsk) * 100) : 0;
    const lbl = pct > 0 ? `−${pct}% · ${fmtShort(v)}` : `Penuh · ${fmtShort(v)}`;
    return quickChip(lbl, 'neg-offer', v);
  }).join('');

  const openBody = neg.status === 'open' ? `
    <div class="modal-section">
      <div class="patience">${icon('clock')}Kesabaran penjual
        <span class="patience-dots${patienceLeft <= 1 ? ' low' : ''}">${dots}</span>
        <span>· sisa ${patienceLeft}/${patienceMax}</span>
      </div>
      <div class="field mt-12" style="margin-bottom:0">
        <label for="neg-offer">Tawaranmu</label>
        ${amountInput('neg-offer', '', { min: 10000, step: 1000, placeholder: 'contoh: 4500000' })}
        ${quickChips(quick)}
        <div class="hint">Tawaran terlalu rendah bisa menghabiskan 2 poin kesabaran. Setiap tawaran memakan 10 menit. Sisa waktu: ${E.formatMinutes(E.timeLeft(state))}.</div>
      </div>
    </div>` : '';

  const footer = [];
  if (neg.status === 'accepted' || neg.status === 'final') {
    footer.push(`<button type="button" class="btn btn-lime" data-action="buyAfterNego" data-listing-id="${listing.id}">${icon('cash')}Beli di ${fmt(dealPrice)}</button>`);
    footer.push(closeBtn());
  } else {
    footer.push(closeBtn());
    footer.push(`<button type="button" class="btn btn-outline" data-action="openBuy" data-listing-id="${listing.id}">${icon('cash')}Beli di ${fmt(E.effectiveAsking(listing))}</button>`);
    footer.push(`<button type="submit" class="btn btn-lime" ${canTalk ? '' : 'disabled'}>${icon('scales')}Kirim Tawaran · 10 mnt</button>`);
  }

  return {
    kicker: 'Negosiasi Penjual',
    title: `Nego ${t.brand} ${t.model}`,
    sub: `${esc(listing.seller.name)} · ${esc(st.label || '')} · ${esc(st.personality || '')}`,
    size: 'md',
    form: 'sellerOffer',
    focus: neg.status === 'open' ? 'neg-offer' : null,
    body: `
      <div class="neg-head">
        <div class="avatar sm">${initials(listing.seller.name)}</div>
        <div style="min-width:0">
          <div class="lc-seller-name">${esc(listing.seller.name)}</div>
          <div class="lc-seller-type">Harga awal ${fmt(neg.initialAsk || listing.askingPrice)}</div>
        </div>
        <div class="neg-ask"><span>${neg.status === 'open' ? 'Minta saat ini' : 'Harga deal'}</span><strong>${fmt(askShown)}</strong></div>
      </div>
      <div class="modal-section">
        <div class="chat">${msgs}</div>
      </div>
      ${verdict}
      ${openBody}`,
    foot: footer.join(''),
  };
}

function buyTotals(listing, delivery) {
  return E.buyQuote(state, listing, { delivery });
}

function buildBuy(m) {
  const listing = E.findMarketListing(state, m.data.listingId);
  if (!listing) return { title: 'Listing tidak tersedia', size: 'sm', body: '<div class="info-box">Barang sudah terjual atau ditarik dari pasar.</div>', foot: closeBtn() };
  const t = TEMPLATE_BY_ID[listing.templateId];
  const hub = getHub(listing.hubId);
  const fs = E.financeSummary(state);
  const delivery = m.data.delivery === 'pickup' ? 'pickup' : 'courier';
  const qCourier = buyTotals(listing, 'courier');
  const qPickup = buyTotals(listing, 'pickup');
  const q = delivery === 'pickup' ? qPickup : qCourier;

  let method = m.data.method === 'bank' ? 'bank' : 'cash';
  const cashOk = fs.cash >= q.total;
  const bankOk = fs.bank >= q.total;
  if (method === 'cash' && !cashOk && bankOk) method = 'bank';
  if (method === 'bank' && !bankOk && cashOk) method = 'cash';
  m.data.method = method;
  const payOk = method === 'cash' ? cashOk : bankOk;
  const canBuy = payOk && q.enoughTime;
  const sellable = E.isSellableItem(listing);
  const dealActive = listing.negotiation && (listing.negotiation.status === 'accepted' || listing.negotiation.status === 'final') && listing.negotiation.finalPrice;
  const valueHint = listing.inspected ? E.trueValueForListing(state, listing) : E.listingMarketEstimate(state, listing);

  const deliveryOpts = [
    { value: 'courier', fee: qCourier.shipping, minutes: qCourier.minutes, title: 'Kirim kurir', desc: 'Tiba besok pagi di inventaris.' },
    { value: 'pickup', fee: qPickup.shipping, minutes: qPickup.minutes, title: 'Ambil sendiri', desc: `Ambil di ${hub.short} hari ini.` },
  ].map((o) => optCard({
    group: 'delivery', value: o.value, active: delivery === o.value,
    strong: `${icon('truck')}${o.title}`,
    lines: [o.desc, `Biaya ${fmt(o.fee)} · ${E.formatMinutes(o.minutes)}`],
    meta: `Total ${fmt(o.value === 'pickup' ? qPickup.total : qCourier.total)}`,
  })).join('');

  const methodOpts = [
    { value: 'cash', ok: cashOk, title: 'Tunai', sub: `Kas ${fmtShort(fs.cash)}`, fee: `Bayar ${fmt(q.total)}` },
    { value: 'bank', ok: bankOk, title: 'Transfer bank', sub: `Bank ${fmtShort(fs.bank)}`, fee: `Transfer ${fmt(q.total)}` },
  ].map((o) => optCard({
    group: 'method', value: o.value, active: method === o.value, disabled: !o.ok,
    strong: `${icon(o.value === 'cash' ? 'cash' : 'bank')}${o.title}`,
    lines: [o.sub, o.ok ? o.fee : 'Saldo tidak cukup'],
  })).join('');

  const body = `
    ${itemHero(listing.templateId, `${t.brand} ${t.model}`, `${t.subcat} · ${hub.short} · ${listing.source}`, `
      <span class="tag tag-muted">${esc(CONDITION_LABELS[listing.condition] || listing.condition)}</span>
      <span class="tag ${listing.inspected ? (sellable ? 'tag-lime' : 'tag-red') : 'tag-blue'}">${listing.inspected ? (sellable ? 'Sudah diinspeksi' : 'Tidak layak jual') : 'Belum diinspeksi'}</span>
      ${dealActive ? '<span class="tag tag-lime">Harga deal nego</span>' : ''}`)}
    ${!listing.inspected ? `<div class="info-box orange mt-12">${icon('alert')} <strong>Belum diinspeksi.</strong> Bisa saja ada minus tersembunyi, kelengkapan kurang, atau barang tidak autentik. Estimasi tampak ${fmt(valueHint)}.</div>` : ''}
    ${!sellable ? `<div class="info-box red mt-12">${icon('alert')} <strong>Tidak layak jual.</strong> Barang ini tidak bisa dipasang listing kembali.</div>` : ''}
    <div class="modal-section">
      <div class="modal-section-title">${icon('cash')}Rincian Pembayaran</div>
      <div class="info-box">
        <div class="kv"><span>${dealActive ? 'Harga hasil negosiasi' : 'Harga penjual'}</span><strong class="mono">${fmt(q.price)}</strong></div>
        <div class="kv"><span>Fee platform${listing.online ? ' (0,5%)' : ''}</span><strong class="mono">${fmt(q.fee)}</strong></div>
        <div class="kv"><span>${delivery === 'pickup' ? 'Transport pengambilan' : 'Ongkos kirim'}</span><strong class="mono">${fmt(q.shipping)}</strong></div>
        <div class="kv"><span>Waktu transaksi</span><strong>${E.formatMinutes(q.minutes)}</strong></div>
        <div class="kv big"><span>Total dibayar</span><strong>${fmt(q.total)}</strong></div>
      </div>
      <div class="hint small muted mt-8">Modal barang akan dicatat sebesar total pembayaran (termasuk fee & ongkir).</div>
    </div>
    <div class="modal-section">
      <div class="modal-section-title">${icon('truck')}Metode Pengambilan</div>
      <div class="opt-grid">${deliveryOpts}</div>
    </div>
    <div class="modal-section">
      <div class="modal-section-title">${icon('wallet')}Sumber Dana</div>
      <div class="opt-grid">${methodOpts}</div>
    </div>
    <div class="modal-section">
      <div class="status-line">${icon('clock')}<span>Sisa waktu hari ini ${E.formatMinutes(E.timeLeft(state))} · butuh ${E.formatMinutes(q.minutes)}.</span></div>
      ${!q.enoughTime ? `<div class="info-box red mt-8">${icon('alert')} Waktu tidak cukup untuk menyelesaikan transaksi ini hari ini. Pilih kirim kurir (10 mnt) atau akhiri hari.</div>` : ''}
      ${q.enoughTime && !payOk ? `<div class="info-box red mt-8">${icon('alert')} Saldo sumber dana yang dipilih tidak cukup. Pindahkan dana di tab Keuangan atau pilih metode lain.</div>` : ''}
    </div>`;
  return {
    kicker: 'Konfirmasi Pembelian', title: 'Beli Barang Ini',
    sub: `Total ${fmt(q.total)} · ${q.arriveText || (delivery === 'courier' ? 'Dikirim kurir — tiba besok pagi' : `Diambil di ${hub.short}`)}`,
    size: 'md', form: 'confirmBuy', body,
    foot: `${closeBtn()}<button type="submit" class="btn btn-lime" ${canBuy ? '' : 'disabled'}>${icon('cash')}Bayar ${fmt(q.total)}</button>`,
  };
}

function buildPurchaseSuccess(m) {
  const d = m.data;
  const t = TEMPLATE_BY_ID[d.templateId];
  return {
    kicker: 'Transaksi Selesai', title: 'Pembelian Berhasil',
    sub: d.inTransit ? `Tiba di inventaris pagi Hari ${d.arriveDay}` : 'Barang langsung masuk inventaris',
    size: 'sm',
    body: `
      ${itemHero(d.templateId, d.itemName, `${t?.subcat || ''} · ${d.delivery === 'pickup' ? 'Diambil sendiri' : 'Dikirim kurir'}`, `
        <span class="tag tag-green">${icon('checkCircle')}Dimiliki</span>
        <span class="tag ${d.revealed ? (d.sellable ? 'tag-lime' : 'tag-red') : 'tag-blue'}">${d.revealed ? (d.sellable ? 'Sudah diperiksa' : 'Tidak layak jual') : 'Belum diperiksa'}</span>`)}
      <div class="modal-section">
        <div class="info-box">
          <div class="kv"><span>Harga</span><strong class="mono">${fmt(d.price)}</strong></div>
          <div class="kv"><span>Fee platform</span><strong class="mono">${fmt(d.fee)}</strong></div>
          <div class="kv"><span>${d.delivery === 'pickup' ? 'Transport' : 'Ongkir'}</span><strong class="mono">${fmt(d.shipping)}</strong></div>
          <div class="kv big"><span>Total modal</span><strong>${fmt(d.total)}</strong></div>
        </div>
      </div>
      ${d.inTransit ? `<div class="info-box blue mt-12">${icon('truck')} Barang sedang dalam pengiriman. Kamu bisa memeriksa & memasang listing setelah barang tiba besok pagi.</div>` : ''}
      ${!d.revealed && !d.inTransit ? `<div class="info-box blue mt-12">${icon('info')} Barang belum diperiksa. Buka di tab Inventaris untuk mengungkap kondisi aslinya.</div>` : ''}
      ${d.revealed && !d.sellable ? `<div class="info-box red mt-12">${icon('alert')} Barang ini tidak layak dijual. Pertimbangkan untuk memusnahkannya di Inventaris.</div>` : ''}
      ${d.levelUp ? `<div class="info-box lime mt-12">${icon('star')} <strong>Naik level!</strong> Sekarang Level ${d.levelUp.to}: ${esc(d.levelUp.title)}.</div>` : ''}`,
    foot: `${closeBtn()}<button type="button" class="btn btn-lime" data-action="goTab" data-page="inventory">${icon('box')}Buka Inventaris</button>`,
  };
}

function listEstimate(item, price) {
  const capsV = E.caps(state);
  const p = Math.max(0, Math.round(Number(price) || 0));
  const fee = Math.max(capsV.platformFee < 0.02 ? 5000 : 10000, E.roundTo(p * capsV.platformFee, 500));
  const packing = E.roundTo(E.shippingForTemplate(item.templateId, 'cakung') * capsV.shippingMult, 1000);
  const net = p - fee - packing;
  return { p, fee, packing, net, profit: net - item.costBasis };
}

function listingPreviewHtml(item, price) {
  const e = listEstimate(item, price);
  return `
    <div class="kv"><span>Fee platform ${(E.caps(state).platformFee * 100).toFixed(0)}%</span><strong class="mono">−${fmt(e.fee)}</strong></div>
    <div class="kv"><span>Estimasi packing / kirim</span><strong class="mono">−${fmt(e.packing)}</strong></div>
    <div class="kv"><span>Estimasi diterima (bank)</span><strong class="mono">${fmt(e.net)}</strong></div>
    <div class="kv big"><span>Estimasi laba bersih</span><strong class="${e.profit >= 0 ? '' : 'neg'}">${fmtSigned(e.profit)}</strong></div>`;
}

function buildListItem(m) {
  const item = E.getItem(state, m.data.itemUid);
  if (!item) return { title: 'Barang tidak ditemukan', size: 'sm', body: '<div class="info-box">Barang tidak ada di inventaris.</div>', foot: closeBtn() };
  const t = TEMPLATE_BY_ID[item.templateId];
  const value = E.computeItemValue(state, item);
  const capsV = E.caps(state);
  const activeCount = E.activeListings(state).length;
  const slotsFull = activeCount >= capsV.listingSlots;
  const price = m.data.price ?? Math.max(10000, Math.round(value / 1000) * 1000);
  m.data.price = price;
  const canList = item.revealed && E.isSellableItem(item) && !state.listings.some((l) => l.itemUid === item.uid && l.status === 'active') && !slotsFull;
  const chips = [0.9, 0.95, 1, 1.05, 1.1].map((f) => quickChip(`${Math.round(f * 100)}% · ${fmtShort(value * f)}`, 'list-price', E.roundTo(value * f, 1000))).join('');
  return {
    kicker: 'Pasang Listing', title: `Jual ${item.name}`,
    sub: `${esc(CATEGORIES[item.category].short)} · ${esc(CONDITION_LABELS[item.condition] || item.condition)} · nilai pasar ${fmt(value)}`,
    size: 'md', form: 'createListing', focus: 'list-price',
    body: `
      ${itemHero(item.templateId, item.name, `Modal total ${fmt(item.costBasis)} · ${E.completenessLabel(item.category, item.completeness)}`, `
        <span class="tag tag-muted">${CATEGORIES[item.category].icon} ${esc(CATEGORIES[item.category].short)}</span>
        <span class="tag ${value >= item.costBasis ? 'tag-green' : 'tag-orange'}">Potensi ${fmtSigned(value - item.costBasis)}</span>`)}
      ${!canList ? `<div class="info-box red mt-12">${icon('alert')} ${slotsFull ? `Slot listing penuh (${activeCount}/${capsV.listingSlots}). Tarik listing lain atau tingkatkan kapasitas bisnis.` : 'Barang ini tidak dapat dipasang listing.'}</div>` : ''}
      <div class="modal-section">
        <div class="field">
          <label for="list-price">Harga jual</label>
          ${priceInput('list-price', 'price', price, { min: 10000, step: 1000 })}
          ${quickChips(chips)}
          <div class="hint">Pembeli membandingkan harga dengan nilai pasar. Harga di bawah nilai mempercepat tawaran masuk, tetapi margin lebih tipis. Minimal Rp10.000.</div>
        </div>
      </div>
      <div class="modal-section">
        <div class="modal-section-title">${icon('wallet')}Estimasi Hasil Penjualan</div>
        <div class="info-box" id="list-preview">${listingPreviewHtml(item, price)}</div>
      </div>
      <div class="modal-section">
        <label class="check-row">
          <input type="checkbox" name="promo" />
          <div><strong>Promosi listing · Rp50.000</strong><span>Jangkauan pembeli naik selama 2 hari dan biaya dicatat sebagai beban operasional. Menambah 5 menit pengerjaan.</span></div>
        </label>
      </div>
      <div class="modal-section">
        <div class="status-line">${icon('clock')}<span>Butuh 15 menit (20 menit dengan promo) · sisa waktu ${E.formatMinutes(E.timeLeft(state))} · slot ${activeCount}/${capsV.listingSlots}.</span></div>
      </div>`,
    foot: `${closeBtn()}<button type="submit" class="btn btn-lime" ${canList ? '' : 'disabled'}>${icon('tag')}Pasang Listing</button>`,
  };
}

function buildPriceListing(m) {
  const listing = state.listings.find((l) => l.id === m.data.listingId);
  if (!listing) return { title: 'Listing tidak ditemukan', size: 'sm', body: '<div class="info-box">Listing aktif tidak ada.</div>', foot: closeBtn() };
  const item = E.getItem(state, listing.itemUid);
  const value = item ? E.computeItemValue(state, item) : 0;
  const chips = [0.95, 1, 1.05].map((f) => quickChip(`${Math.round(f * 100)}% nilai · ${fmtShort(value * f)}`, 'price-edit', E.roundTo(value * f, 1000))).join('');
  return {
    kicker: 'Ubah Harga Listing', title: esc(listing.itemName),
    sub: `Harga sekarang ${fmt(listing.price)} · nilai pasar ${fmt(value)} · ${listing.views || 0} dilihat`,
    size: 'sm', form: 'updatePrice', focus: 'price-edit',
    body: `
      <div class="field">
        <label for="price-edit">Harga jual baru</label>
        ${priceInput('price-edit', 'price', listing.price, { min: 10000, step: 1000 })}
        ${quickChips(chips)}
        <div class="hint">Harga hanya bisa diubah sekali per hari dan memakan 5 menit. Harga di bawah nilai pasar meningkatkan peluang pembeli menawar.</div>
      </div>
      <div class="info-box">${icon('info')} Sisa waktu hari ini: ${E.formatMinutes(E.timeLeft(state))}.</div>`,
    foot: `${closeBtn()}<button type="submit" class="btn btn-lime" ${E.canSpendTime(state, 5) ? '' : 'disabled'}>${icon('check')}Simpan Harga</button>`,
  };
}

function buildCounter(m) {
  const listing = state.listings.find((l) => l.id === m.data.listingId);
  const offer = listing?.offers?.find((o) => o.id === m.data.offerId);
  if (!listing || !offer || offer.status !== 'pending') {
    return { title: 'Penawaran tidak tersedia', size: 'sm', body: '<div class="info-box">Penawaran ini sudah diproses, ditolak, atau kedaluwarsa.</div>', foot: closeBtn() };
  }
  const item = E.getItem(state, listing.itemUid);
  const value = item ? E.computeItemValue(state, item) : 0;
  const def = BUYER_TYPES[offer.type] || { label: offer.type, desc: '' };
  const gap = Math.max(1000, listing.price - offer.amount);
  const suggested = Math.min(listing.price, Math.max(offer.amount + 1000, E.roundTo(offer.amount + gap * 0.5, 1000)));
  const vals = [...new Set([
    Math.min(listing.price, Math.max(offer.amount + 1000, E.roundTo(offer.amount + gap * 0.25, 1000))),
    suggested,
    listing.price,
  ].filter((v) => v > offer.amount && v <= listing.price))];
  const chips = vals.map((v) => quickChip(`${fmtShort(v)}`, 'counter-amount', v)).join('');
  const net = offerNet(state, listing, offer);
  return {
    kicker: 'Counter Penawaran', title: `Balas ${esc(offer.buyer.name)}`,
    sub: `${esc(offer.buyer.label || def.label)} · ${esc(def.desc || '')}`,
    size: 'sm', form: 'submitCounter', focus: 'counter-amount',
    body: `
      ${itemHero(listing.templateId, listing.itemName, `Harga listing ${fmt(listing.price)} · nilai pasar ${fmt(value)}`, `
        <span class="tag ${buyerTone(offer.type)}">${esc(offer.buyer.label || def.label)}</span>
        <span class="tag tag-muted">${offer.fulfillment === 'pickup' ? 'Ambil sendiri' : 'Kirim kurir'}</span>`)}
      <div class="info-box mt-12">
        <div class="kv"><span>Tawaran pembeli</span><strong class="mono">${fmt(offer.amount)}</strong></div>
        ${net ? `<div class="kv"><span>Bersih jika diterima</span><strong class="mono">${fmt(net.net)}</strong></div>
        <div class="kv"><span>Laba jika diterima</span><strong class="mono ${net.profit >= 0 ? 'pos' : 'neg'}">${fmtSigned(net.profit)}</strong></div>` : ''}
        <div class="kv"><span>Harga listing</span><strong class="mono">${fmt(listing.price)}</strong></div>
      </div>
      <div class="offer-msg mt-12">“${esc(offer.message)}”</div>
      <div class="field mt-12" style="margin-bottom:0">
        <label for="counter-amount">Harga counter kamu</label>
        ${amountInput('counter-amount', suggested, { min: Math.min(listing.price, offer.amount + 1000), step: 1000 })}
        ${quickChips(chips)}
        <div class="hint">Counter harus di atas ${fmt(offer.amount)} dan tidak akan melebihi harga listing ${fmt(listing.price)}. Memakan 5 menit. Pembeli bisa menerima, menaikkan tawaran, atau mundur.</div>
      </div>`,
    foot: `${closeBtn()}<button type="submit" class="btn btn-lime" ${E.canSpendTime(state, 5) ? '' : 'disabled'}>${icon('scales')}Kirim Counter · 5 mnt</button>`,
  };
}

function buildSaleSuccess(m) {
  const d = m.data;
  const t = TEMPLATE_BY_ID[d.templateId];
  return {
    kicker: 'Penjualan Ditutup', title: 'Penawaran Diterima',
    sub: `${esc(d.buyerName)} membayar ${fmt(d.price)} · dana bersih masuk rekening bank`,
    size: 'sm',
    body: `
      ${itemHero(d.templateId, d.itemName, `${esc(BUYER_TYPES[d.buyerType]?.label || d.buyerType || 'Pembeli')} · ${d.fulfillment === 'pickup' ? 'Ambil sendiri' : 'Kirim kurir'}`, `
        <span class="tag tag-green">${icon('checkCircle')}Terjual</span>`)}
      <div class="modal-section">
        <div class="info-box">
          <div class="kv"><span>Harga jual bruto</span><strong class="mono">${fmt(d.price)}</strong></div>
          <div class="kv"><span>Fee platform</span><strong class="mono">−${fmt(d.fee)}</strong></div>
          <div class="kv"><span>Packing / kirim</span><strong class="mono">−${fmt(d.packing)}</strong></div>
          <div class="kv"><span>Modal barang</span><strong class="mono">−${fmt(d.cogs)}</strong></div>
          <div class="kv"><span>Masuk ke bank</span><strong class="mono">${fmt(d.net)}</strong></div>
          <div class="kv big"><span>Laba bersih</span><strong class="${d.profit >= 0 ? '' : 'neg'}">${fmtSigned(d.profit)}</strong></div>
        </div>
      </div>
      ${d.levelUp ? `<div class="info-box lime mt-12">${icon('star')} <strong>Naik level!</strong> Sekarang Level ${d.levelUp.to}: ${esc(d.levelUp.title)}.</div>` : ''}`,
    foot: `${closeBtn()}<button type="button" class="btn btn-lime" data-action="goTab" data-page="market">${icon('store')}Cari Barang Lagi</button>`,
  };
}

function buildTransfer(m) {
  const fs = E.financeSummary(state);
  const direction = m.data.direction === 'toCash' ? 'toCash' : 'toBank';
  const source = direction === 'toBank' ? fs.cash : fs.bank;
  const chips = [0.25, 0.5, 1].map((f) => {
    const v = Math.floor(source * f / 1000) * 1000;
    if (v <= 0) return '';
    const lbl = f === 1 ? 'Semua' : `${Math.round(f * 100)}%`;
    return quickChip(`${lbl} · ${fmtShort(v)}`, 'transfer-amount', v);
  }).join('');
  return {
    kicker: 'Transfer Dana Internal', title: direction === 'toBank' ? 'Pindahkan Tunai ke Bank' : 'Tarik Bank ke Tunai',
    sub: 'Transfer internal tidak mengubah laba/rugi, hanya memindahkan saldo.',
    size: 'sm', form: 'transfer', focus: 'transfer-amount',
    body: `
      <div class="opt-grid mb-12">
        ${optCard({ group: 'direction', value: 'toBank', active: direction === 'toBank', disabled: fs.cash <= 0, strong: `${icon('bank')}Tunai → Bank`, lines: ['Aman untuk belanja online / transfer'], meta: `Tunai ${fmtShort(fs.cash)}` })}
        ${optCard({ group: 'direction', value: 'toCash', active: direction === 'toCash', disabled: fs.bank <= 0, strong: `${icon('cash')}Bank → Tunai`, lines: ['Perlu uang fisik untuk transaksi tunai'], meta: `Bank ${fmtShort(fs.bank)}` })}
      </div>
      <div class="field">
        <label for="transfer-amount">Nominal transfer</label>
        ${amountInput('transfer-amount', m.data.amount ?? '', { min: 1000, step: 1000, placeholder: '0' })}
        ${quickChips(chips)}
        <div class="hint">Saldo sumber tersedia: ${fmt(source)}. Saldo tidak boleh negatif.</div>
      </div>
      <div class="info-box">${icon('bank')} Tunai saat ini ${fmt(fs.cash)} · Bank ${fmt(fs.bank)}</div>`,
    foot: `${closeBtn()}<button type="submit" class="btn btn-lime" ${source > 0 ? '' : 'disabled'}>${icon('check')}Transfer</button>`,
  };
}

function buildBorrow(m) {
  const capsV = E.caps(state);
  const fs = E.financeSummary(state);
  const remaining = Math.max(0, capsV.loanLimit - fs.loan);
  const quickVals = [1000000, 5000000, 10000000, remaining].filter((v, i, a) => v > 0 && v <= remaining && a.indexOf(v) === i);
  const chips = quickVals.map((v) => quickChip(v === remaining ? `Maks · ${fmtShort(v)}` : fmtShort(v), 'borrow-amount', v)).join('');
  const defaultVal = Math.min(remaining, Math.max(100000, Math.round(remaining * 0.5 / 10000) * 10000));
  return {
    kicker: 'Pinjaman Usaha', title: 'Pinjam Modal Tambahan',
    sub: `Batas pinjaman Level ${state.player.level}: ${fmt(capsV.loanLimit)} · sisa ruang ${fmt(remaining)}`,
    size: 'sm', form: 'borrow', focus: 'borrow-amount',
    body: `
      <div class="field">
        <label for="borrow-amount">Nominal pinjaman</label>
        ${amountInput('borrow-amount', defaultVal, { min: 10000, step: 10000 })}
        ${quickChips(chips)}
        <div class="hint">Pinjaman masuk ke kas tunai. Bunga 0,1% per hari dari pokok ditambahkan ke pinjaman saat pergantian hari. Bayar kapan saja lewat menu Bayar Utang.</div>
      </div>
      <div class="info-box">
        <div class="kv"><span>Pinjaman saat ini</span><strong class="mono">${fmt(fs.loan)}</strong></div>
        <div class="kv"><span>Batas pinjaman</span><strong class="mono">${fmt(capsV.loanLimit)}</strong></div>
        <div class="kv"><span>Kas tunai sekarang</span><strong class="mono">${fmt(fs.cash)}</strong></div>
      </div>`,
    foot: `${closeBtn()}<button type="submit" class="btn btn-lime" ${remaining > 0 ? '' : 'disabled'}>${icon('plus')}Terima Pinjaman</button>`,
  };
}

function buildRepay(m) {
  const fs = E.financeSummary(state);
  const debt = fs.loan + fs.unpaid;
  const maxPay = Math.min(debt, fs.liquid);
  const vals = [...new Set([Math.floor(debt * 0.5 / 1000) * 1000, maxPay].filter((v) => v > 0 && v <= debt))];
  const chips = vals.map((v) => quickChip(v === maxPay ? `Maks · ${fmtShort(v)}` : fmtShort(v), 'repay-amount', v)).join('');
  return {
    kicker: 'Bayar Kewajiban', title: 'Bayar Utang',
    sub: `Total utang ${fmt(debt)} · dana likuid ${fmt(fs.liquid)}`,
    size: 'sm', form: 'repay', focus: 'repay-amount',
    body: `
      <div class="field">
        <label for="repay-amount">Nominal pembayaran</label>
        ${amountInput('repay-amount', Math.min(debt, fs.liquid), { min: 1000, step: 1000 })}
        ${quickChips(chips)}
        <div class="hint">Pembayaran memakai tunai terlebih dahulu lalu bank. Utang dibayar berurutan: pokok pinjaman, lalu biaya belum terbayar.</div>
      </div>
      <div class="info-box">
        <div class="kv"><span>Pokok pinjaman</span><strong class="mono">${fmt(fs.loan)}</strong></div>
        <div class="kv"><span>Biaya belum terbayar</span><strong class="mono">${fmt(fs.unpaid)}</strong></div>
        <div class="kv"><span>Tersedia (tunai + bank)</span><strong class="mono">${fmt(fs.liquid)}</strong></div>
        <div class="kv big"><span>Total utang</span><strong>${fmt(debt)}</strong></div>
      </div>`,
    foot: `${closeBtn()}<button type="submit" class="btn btn-lime" ${maxPay > 0 ? '' : 'disabled'}>${icon('wallet')}Bayar Utang</button>`,
  };
}

function buildSpecial(m) {
  const offer = state.specialOffers.find((o) => o.id === m.data.offerId);
  if (!offer || offer.status !== 'open') return { title: 'Penawaran tidak tersedia', size: 'sm', body: '<div class="info-box">Paket supplier ini sudah dibeli atau kedaluwarsa.</div>', foot: closeBtn() };
  const t = TEMPLATE_BY_ID[offer.templateId];
  const fs = E.financeSummary(state);
  let method = m.data.method === 'bank' ? 'bank' : 'cash';
  if (method === 'cash' && fs.cash < offer.total && fs.bank >= offer.total) method = 'bank';
  m.data.method = method;
  const cashOk = fs.cash >= offer.total;
  const bankOk = fs.bank >= offer.total;
  const canPay = method === 'cash' ? cashOk : bankOk;
  const savings = (offer.estimatedValue || 0) - offer.total;
  return {
    kicker: 'Penawaran Supplier', title: offer.title,
    sub: `${esc(offer.seller)} · ${esc(getHub(offer.hubId).short)} · berakhir ${offer.expiresDay <= state.day ? 'hari ini' : `Hari ${offer.expiresDay}`}`,
    size: 'md', form: 'buySpecial',
    body: `
      ${itemHero(offer.templateId, `${t.brand} ${t.model}`, `${offer.qty} unit · ${t.subcat} · ${esc(t.category ? CATEGORIES[t.category].short : '')}`, `
        <span class="tag tag-lime">${icon('box')}Paket grosir</span>
        <span class="tag tag-muted">${offer.qty} unit</span>`)}
      <div class="info-box mt-12"><div style="font-size:12px;line-height:1.55;color:#cdd3dd">${esc(offer.desc)}</div></div>
      <div class="modal-section">
        <div class="modal-section-title">${icon('cash')}Rincian Paket</div>
        <div class="info-box">
          <div class="kv"><span>Harga grosir (${offer.qty} unit)</span><strong class="mono">${fmt(offer.price)}</strong></div>
          <div class="kv"><span>Ongkos kirim</span><strong class="mono">${fmt(offer.shipping)}</strong></div>
          <div class="kv"><span>Estimasi nilai pasar</span><strong class="mono">${fmt(offer.estimatedValue)}</strong></div>
          ${savings > 0 ? `<div class="kv"><span>Potensi selisih</span><strong class="mono pos">${fmtSigned(savings)}</strong></div>` : ''}
          <div class="kv big"><span>Total bayar</span><strong>${fmt(offer.total)}</strong></div>
        </div>
        <div class="hint small muted mt-8">Semua unit autentik, sudah dicek gudang, dan dibungkus sebagai stok siap jual. Paket dikirim kurir dan tiba besok pagi di inventaris.</div>
      </div>
      <div class="modal-section">
        <div class="modal-section-title">${icon('wallet')}Sumber Dana</div>
        <div class="opt-grid">
          ${optCard({ group: 'method', value: 'cash', active: method === 'cash', disabled: !cashOk, strong: `${icon('cash')}Tunai`, lines: [`Kas ${fmtShort(fs.cash)}`], meta: cashOk ? `Bayar ${fmt(offer.total)}` : 'Saldo tidak cukup' })}
          ${optCard({ group: 'method', value: 'bank', active: method === 'bank', disabled: !bankOk, strong: `${icon('bank')}Transfer bank`, lines: [`Bank ${fmtShort(fs.bank)}`], meta: bankOk ? `Bayar ${fmt(offer.total)}` : 'Saldo tidak cukup' })}
        </div>
      </div>
      ${!canPay ? `<div class="info-box red mt-12">${icon('alert')} Total dana likuid belum cukup untuk paket ini. Butuh ${fmt(offer.total)}, tersedia ${fmt(fs.liquid)}.</div>` : ''}`,
    foot: `${closeBtn()}<button type="submit" class="btn btn-lime" ${canPay ? '' : 'disabled'}>${icon('cash')}Ambil Paket · ${fmt(offer.total)}</button>`,
  };
}

function bidPreviewHtml(a, amount) {
  const amt = Math.max(0, Math.round(Number(amount) || 0));
  const premium = amt * a.buyerPremium;
  const due = Math.ceil((amt + premium) / 1000) * 1000;
  const fs = E.financeSummary(state);
  return `
    <div class="kv"><span>Bid kamu</span><strong class="mono">${fmt(amt)}</strong></div>
    <div class="kv"><span>Premium pembeli 5%</span><strong class="mono">${fmt(Math.round(premium))}</strong></div>
    <div class="kv big"><span>Total jika menang</span><strong class="${fs.liquid >= due ? '' : 'neg'}">${fmt(due)}</strong></div>
    <div class="kv"><span>Dana likuid kamu</span><strong class="mono">${fmt(fs.liquid)}</strong></div>`;
}

function buildBid(m) {
  const a = E.findAuction(state, m.data.auctionId);
  if (!a || a.status !== 'open') return { title: 'Lelang sudah ditutup', size: 'sm', body: '<div class="info-box">Lot lelang ini sudah tidak menerima penawaran.</div>', foot: closeBtn() };
  if (a.highest === 'player') return { title: 'Kamu sudah tertinggi', size: 'sm', body: '<div class="info-box lime">Kamu memegang penawaran tertinggi. Tunggu penawar lain atau penutupan lelang.</div>', foot: closeBtn() };
  const t = TEMPLATE_BY_ID[a.templateId];
  const minBid = E.minNextBid(a);
  const amount = m.data.amount || minBid;
  const increment = a.minIncrement || 10000;
  const vals = [...new Set([
    minBid,
    minBid + increment,
    Math.max(minBid, Math.ceil(minBid * 1.1 / increment) * increment),
  ])].filter((v) => v > 0);
  const chips = vals.map((v) => quickChip(v === minBid ? `Minimal · ${fmtShort(v)}` : fmtShort(v), 'bid-amount', v)).join('');
  const maxBidByFunds = E.financeSummary(state).liquid / (1 + a.buyerPremium);
  const recommendedMax = Math.floor(maxBidByFunds / 10000) * 10000;
  return {
    kicker: 'Balai Lelang SCBD', title: `Bid ${t.brand} ${t.model}`,
    sub: `${esc(CONDITION_LABELS[a.condition] || a.condition)} · ${esc(E.completenessLabel(t.category, a.completeness))} · ${esc(E.auctionEndsLabel(state, a))}`,
    size: 'sm', form: 'placeBid', focus: 'bid-amount',
    body: `
      ${itemHero(a.templateId, `${t.brand} ${t.model}`, `${t.subcat} · ${a.inspected ? 'sudah diinspeksi' : 'belum diinspeksi'} · ${a.highest === 'none' ? 'belum ada bid' : `tertinggi ${fmt(a.currentBid)}`}`, `
        <span class="tag tag-purple">${icon('gavel')}Lelang</span>
        <span class="tag ${a.inspected ? 'tag-lime' : 'tag-blue'}">${a.inspected ? 'Sudah dicek' : 'Belum dicek'}</span>`)}
      ${!a.inspected ? `<div class="info-box orange mt-12">${icon('alert')} Lot belum diinspeksi. Kondisi asli, minus, dan keaslian bisa berbeda dari perkiraan.</div>` : ''}
      <div class="modal-section">
        <div class="field">
          <label for="bid-amount">Nominal bid</label>
          ${amountInput('bid-amount', amount, { min: minBid, step: increment })}
          ${quickChips(chips)}
          <div class="hint">Minimal ${fmt(minBid)}, kelipatan ${fmt(increment)}. Bid memakan 10 menit. Jika kamu tertinggi saat lelang ditutup, kamu wajib membayar bid + premium 5%.</div>
        </div>
      </div>
      <div class="modal-section">
        <div class="modal-section-title">${icon('wallet')}Perkiraan Pembayaran</div>
        <div class="info-box" id="bid-preview">${bidPreviewHtml(a, amount)}</div>
        ${recommendedMax >= minBid ? `<div class="hint small muted mt-8">Dengan dana likuid saat ini, bid maksimal yang aman sekitar ${fmt(recommendedMax)}.</div>` : `<div class="info-box red mt-8">${icon('alert')} Dana likuid belum cukup untuk bid minimal + premium.</div>`}
      </div>
      <div class="modal-section"><div class="status-line">${icon('clock')}<span>Sisa waktu hari ini ${E.formatMinutes(E.timeLeft(state))} · lelang ${E.auctionEndsLabel(state, a).toLowerCase()}.</span></div></div>`,
    foot: `${closeBtn()}<button type="submit" class="btn btn-lime" ${E.canSpendTime(state, 10) ? '' : 'disabled'}>${icon('gavel')}Pasang Bid</button>`,
  };
}

function moveRow(m) {
  const cat = CATEGORIES[m.category];
  const pct = Number(m.changePct || 0);
  const cls = pct > 0 ? 'pos' : pct < 0 ? 'neg' : 'muted';
  return `<div class="move-row"><span class="cat"><i style="background:${cat?.color || '#999'}"></i>${esc(m.label || m.category)}</span>
    <span class="mono small">${Number(m.from || 0).toFixed(3)} → ${Number(m.to || 0).toFixed(3)} <strong class="${cls}">${pct >= 0 ? '+' : ''}${pct.toFixed(2)}%</strong></span></div>`;
}

function buildReport() {
  const r = state.lastReport;
  if (!r) return { title: 'Belum ada laporan', size: 'sm', body: '<div class="info-box">Laporan muncul setelah hari ditutup.</div>', foot: closeBtn() };
  const d = r.daily || {};
  const fin = r.financeAtClose || E.financeSummary(state);
  const dailyProfit = (d.revenue || 0) - (d.cogs || 0) - (d.opex || 0);
  const sections = [];

  if ((r.events || []).length) {
    sections.push(`<div class="modal-section">
      <div class="modal-section-title">${icon('sparkles')}Kejadian Hari Ini</div>
      ${r.events.map((ev) => `<div class="event-card ${esc(ev.tone || '')}">
        <div class="event-ico">${icon(ev.tone === 'good' ? 'checkCircle' : ev.tone === 'info' ? 'info' : 'alert')}</div>
        <div><div class="event-title">${esc(ev.title || '')}</div><div class="event-text">${esc(ev.text || '')}</div>${ev.effect ? `<div class="event-effect">${esc(ev.effect)}</div>` : ''}</div>
      </div>`).join('')}
    </div>`);
  }

  if ((r.offersReceived || []).length) {
    sections.push(`<div class="modal-section">
      <div class="modal-section-title">${icon('bell')}Penawaran Pembeli Baru · ${r.offersReceived.length}</div>
      ${r.offersReceived.map((o) => `<div class="report-offer">
        <div style="min-width:0"><strong>${esc(o.buyerName || 'Pembeli')}</strong> <span class="muted">· ${esc(o.itemName || '')}</span><div class="xs muted">Harga listing ${fmt(o.listingPrice)}</div></div>
        <strong>${fmt(o.amount)}</strong>
      </div>`).join('')}
    </div>`);
  }

  if ((r.auctionResults || []).length) {
    sections.push(`<div class="modal-section">
      <div class="modal-section-title">${icon('gavel')}Hasil Lelang</div>
      ${r.auctionResults.map((a) => `<div class="report-list-item">${a.won ? `<strong class="pos">Menang!</strong> ${esc(a.name)} di ${fmt(a.bid)} + premium ${fmt((a.total || 0) - (a.bid || 0))}. Barang dikirim.` : a.forfeited ? `<strong class="neg">Gugur:</strong> ${esc(a.name)} — ${esc(a.reason || 'dana tidak cukup')}.` : a.passed ? `${esc(a.name)} tidak terjual (tidak ada penawaran).` : `${esc(a.name)} dimenangkan ${esc(a.winner || 'pesaing')} di ${fmt(a.price)}.`}</div>`).join('')}
    </div>`);
  }

  if ((r.deliveryArrivals || []).length) {
    sections.push(`<div class="modal-section">
      <div class="modal-section-title">${icon('truck')}Barang Tiba di Inventaris</div>
      ${r.deliveryArrivals.map((x) => `<div class="report-list-item">${icon('checkCircle')} ${esc(x.name)} <span class="muted">· dari ${esc(x.from || 'penjual')}</span></div>`).join('')}
    </div>`);
  }

  if ((d.sales || []).length) {
    const totalProfit = d.sales.reduce((a, s) => a + (s.profit || 0), 0);
    sections.push(`<div class="modal-section">
      <div class="modal-section-title">${icon('tag')}Penjualan Hari Ini · Laba ${fmtSigned(totalProfit)}</div>
      ${d.sales.map((s) => `<div class="report-offer"><div style="min-width:0"><strong>${esc(s.itemName)}</strong><div class="xs muted">${esc(s.buyerName || '')} · ${esc(BUYER_TYPES[s.buyerType]?.label || s.buyerType || '')}</div></div><strong class="${s.profit >= 0 ? '' : 'neg'}">${fmtSigned(s.profit)}</strong></div>`).join('')}
    </div>`);
  }

  if ((r.opexCharged || []).length) {
    sections.push(`<div class="modal-section">
      <div class="modal-section-title">${icon('wallet')}Biaya & Kewajiban Harian</div>
      ${r.opexCharged.map((x) => `<div class="kv mono"><span>${esc(x.label || 'Beban')}</span><strong>−${fmt(x.amount)}</strong></div>`).join('')}
    </div>`);
  }

  if ((r.marketMoves || []).length) {
    sections.push(`<div class="modal-section">
      <div class="modal-section-title">${icon('trendUp')}Pergerakan Indeks Pasar</div>
      <div>${r.marketMoves.map(moveRow).join('')}</div>
    </div>`);
  }

  if ((r.newListings || []).length) {
    sections.push(`<div class="modal-section">
      <div class="modal-section-title">${icon('store')}Listing Baru di Pasar · ${r.newListings.length}</div>
      ${r.newListings.slice(0, 10).map((l) => `<div class="report-list-item">${l.rare ? '<span class="tag tag-lime">Langka</span> ' : ''}<strong>${esc(l.name)}</strong> <span class="muted">· ${esc(getHub(l.hubId).short)} · ${fmt(l.askingPrice)}</span></div>`).join('')}
    </div>`);
  }

  if ((r.competitorMoves || []).length) {
    sections.push(`<div class="modal-section">
      <div class="modal-section-title">${icon('users')}Pergerakan Rival</div>
      ${r.competitorMoves.map((x) => `<div class="report-list-item"><strong>${esc(x.competitor)}</strong> <span class="muted">— ${esc(x.text)}</span></div>`).join('')}
    </div>`);
  }

  if ((r.expirations || []).length) {
    sections.push(`<div class="modal-section">
      <div class="modal-section-title">${icon('clock')}Kedaluwarsa</div>
      ${r.expirations.map((x) => `<div class="report-list-item">${esc(x.itemName || '')} — ${esc(x.reason || 'kedaluwarsa')}</div>`).join('')}
    </div>`);
  }

  const tips = (r.tips || []).length ? `<div class="tips-box"><strong>Tips untuk Hari ${r.newDay}:</strong> ${r.tips.map((t) => esc(t)).join(' ')}</div>` : '';

  const body = `
    <div class="report-hero">
      <div>
        <div class="modal-kicker">Laporan Hari ${r.day}</div>
        <div class="report-hero-title">Selamat pagi, Hari ${r.newDay}!</div>
        <div class="report-hero-sub">${esc(r.newDate || E.getDateInfo(state).long)} · Semua transaksi & kejadian sudah dicatat.</div>
      </div>
      <span class="tag tag-lime">${icon('calendar')}Hari ${r.newDay}</span>
    </div>
    <div class="report-grid">
      <div class="report-stat"><span>Kas Tunai</span><strong>${fmt(fin.cash)}</strong></div>
      <div class="report-stat"><span>Saldo Bank</span><strong>${fmt(fin.bank)}</strong></div>
      <div class="report-stat"><span>Kekayaan Bersih</span><strong>${fmt(fin.netWorth)}</strong></div>
      <div class="report-stat"><span>Laba Hari Ini</span><strong class="${dailyProfit >= 0 ? 'pos' : 'neg'}">${fmtSigned(dailyProfit)}</strong></div>
      <div class="report-stat"><span>Omzet</span><strong>${fmt(d.revenue || 0)}</strong></div>
      <div class="report-stat"><span>HPP</span><strong>${fmt(d.cogs || 0)}</strong></div>
      <div class="report-stat"><span>Beban</span><strong>${fmt(d.opex || 0)}</strong></div>
      <div class="report-stat"><span>Penjualan</span><strong>${(d.sales || []).length} transaksi</strong></div>
    </div>
    ${sections.join('')}
    ${tips}`;

  return {
    kicker: `Tutup Buku · Hari ${r.day}`, title: 'Laporan Akhir Hari',
    sub: `Hari ${r.day} selesai · sekarang Hari ${r.newDay}`, size: 'lg', body,
    foot: `${(r.offersReceived || []).length || E.pendingOffers(state).length ? `<button type="button" class="btn btn-soft" data-action="goOffers">${icon('bell')}Lihat Penawaran</button>` : ''}<button type="button" class="btn btn-lime" data-action="closeModal">${icon('calendar')}Mulai Hari ${r.newDay}</button>`,
  };
}

function buildConfirm(m) {
  const d = m.data;
  return {
    kicker: d.kicker || 'Konfirmasi', title: d.title || 'Yakin?', sub: d.sub || '',
    size: 'sm',
    body: d.body || '',
    foot: `${closeBtn('Batal')}<button type="button" class="btn ${d.danger ? 'btn-danger' : 'btn-lime'}" data-action="confirmYes">${esc(d.confirmLabel || 'Lanjutkan')}</button>`,
  };
}

function buildModal(m) {
  switch (m.type) {
    case 'inspect': return buildInspect(m);
    case 'claims': return buildClaims(m);
    case 'negotiation': return buildNegotiation(m);
    case 'buy': return buildBuy(m);
    case 'purchaseSuccess': return buildPurchaseSuccess(m);
    case 'listItem': return buildListItem(m);
    case 'priceListing': return buildPriceListing(m);
    case 'counter': return buildCounter(m);
    case 'saleSuccess': return buildSaleSuccess(m);
    case 'transfer': return buildTransfer(m);
    case 'borrow': return buildBorrow(m);
    case 'repay': return buildRepay(m);
    case 'special': return buildSpecial(m);
    case 'bid': return buildBid(m);
    case 'report': return buildReport(m);
    case 'confirm': return buildConfirm(m);
    default: return { title: 'Dialog', body: '', foot: closeBtn() };
  }
}

// ---------------- MODAL PEMBUKA ----------------
function openInspectModal(kind, id) {
  openModal({ type: 'inspect', data: { kind, id } });
}

function openBuyModal(listingId) {
  const listing = E.findMarketListing(state, listingId);
  if (!listing) {
    toast('Listing sudah tidak tersedia.', 'error');
    return;
  }
  const fs = E.financeSummary(state);
  const q = E.buyQuote(state, listing, { delivery: 'courier' });
  const method = fs.cash >= q.total ? 'cash' : 'bank';
  openModal({ type: 'buy', data: { listingId, delivery: 'courier', method } });
}

function confirmDialog({ kicker, title, sub, body, confirmLabel, danger = false, onConfirm }) {
  openModal({ type: 'confirm', data: { kicker, title, sub, body, confirmLabel, danger, onConfirm } });
}

// ---------------- RENDER UTAMA ----------------
function render(opts = {}) {
  const app = document.getElementById('app');
  if (!app) return;
  const active = document.activeElement;
  let focusId = null, selStart = null, selEnd = null;
  if (opts.preserveFocus && active && active.id) {
    focusId = active.id;
    if (typeof active.selectionStart === 'number') {
      selStart = active.selectionStart;
      selEnd = active.selectionEnd;
    }
  }

  app.innerHTML = `<div class="app-shell">
    ${V.renderSidebar(state, ui)}
    <div class="main">
      ${V.renderMobileTop(state)}
      ${V.renderMobileNav(state, ui)}
      ${V.renderTopbar(state, ui)}
      <div class="page">${V.renderPage(state, ui)}</div>
    </div>
  </div>`;
  document.title = `${V.pageTitle(ui.page)} · Second Chance`;

  if (focusId) {
    const el = document.getElementById(focusId);
    if (el) {
      el.focus();
      if (selStart != null && typeof el.setSelectionRange === 'function') {
        try { el.setSelectionRange(selStart, selEnd); } catch (err) { /* noop */ }
      }
    }
  }
  renderModal();
}

// ---------------- INPUT DINAMIS ----------------
function updatePreviews() {
  if (!modal) return;
  if (modal.type === 'listItem') {
    const priceEl = document.getElementById('list-price');
    const box = document.getElementById('list-preview');
    const item = E.getItem(state, modal.data.itemUid);
    if (priceEl && box && item) box.innerHTML = listingPreviewHtml(item, priceEl.value);
  } else if (modal.type === 'bid') {
    const amountEl = document.getElementById('bid-amount');
    const box = document.getElementById('bid-preview');
    const a = E.findAuction(state, modal.data.auctionId);
    if (amountEl && box && a) box.innerHTML = bidPreviewHtml(a, amountEl.value);
  }
}

// ---------------- HANDLER AKSI ----------------
function handleAction(action, btn) {
  const d = btn.dataset;
  switch (action) {
    case 'goTab': {
      if (!V.navItems().some((n) => n.id === d.page)) return;
      ui.page = d.page;
      closeModal();
      window.scrollTo({ top: 0, behavior: 'auto' });
      render();
      return;
    }
    case 'switchTab': {
      ui.page = 'listings';
      ui.listingsTab = d.tab || 'offers';
      closeModal();
      render();
      return;
    }
    case 'goOffers': {
      ui.page = 'listings';
      ui.listingsTab = 'offers';
      closeModal();
      window.scrollTo({ top: 0, behavior: 'auto' });
      render();
      return;
    }
    case 'radarGo': {
      const id = d.listingId;
      if (!E.findMarketListing(state, id) || !state.marketListings.some((l) => l.id === id)) {
        toast('Listing ini sudah tidak tersedia di pasar.', 'info');
        return;
      }
      ui.page = 'market';
      ui.market = { q: '', category: 'all', hub: 'all', sort: 'recommended', only: 'all' };
      state.__highlight = id;
      render();
      delete state.__highlight;
      window.requestAnimationFrame(() => {
        const el = document.getElementById(`listing-${id}`);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
      return;
    }
    case 'setMarketOnly': {
      ui.market.only = d.only || 'all';
      render();
      return;
    }
    case 'resetMarketFilters': {
      ui.market = { q: '', category: 'all', hub: 'all', sort: 'recommended', only: 'all' };
      render();
      return;
    }
    case 'travel': {
      const res = E.travelTo(state, d.hub);
      if (!res.ok) { resultToast(res); return; }
      saveState();
      toast(`Sampai di ${res.hub.short} · ${E.formatMinutes(res.minutes)} · ongkos ${fmt(res.cost)}`, 'ok');
      render();
      return;
    }
    case 'openInspect': {
      openInspectModal(d.kind === 'auction' ? 'auction' : 'listing', d.id);
      return;
    }
    case 'openClaims': {
      openModal({ type: 'claims', data: { listingId: d.listingId } });
      return;
    }
    case 'askClaim': {
      const res = E.askSeller(state, d.listingId, d.topic);
      if (!res.ok) { resultToast(res); return; }
      saveState();
      render();
      return;
    }
    case 'openNegotiation': {
      const res = E.openNegotiation(state, d.listingId);
      if (!res.ok) { resultToast(res); return; }
      saveState();
      openModal({ type: 'negotiation', data: { listingId: d.listingId } });
      render();
      return;
    }
    case 'buyAfterNego': {
      const listing = E.findMarketListing(state, d.listingId);
      if (!listing) { toast('Listing sudah tidak tersedia.', 'error'); return; }
      openBuyModal(d.listingId);
      renderModal();
      return;
    }
    case 'openBuy': {
      openBuyModal(d.listingId);
      renderModal();
      return;
    }
    case 'pickOpt': {
      if (!modal) return;
      modal.data[d.group] = d.value;
      if (d.group === 'direction') modal.data.amount = '';
      renderModal();
      return;
    }
    case 'setAmount': {
      const target = document.getElementById(d.target);
      if (!target) return;
      target.value = d.value || '';
      updatePreviews();
      return;
    }
    case 'revealItem': {
      const res = E.revealItem(state, d.itemUid);
      if (!res.ok) { resultToast(res); return; }
      saveState();
      if (res.already) toast('Barang ini sudah diperiksa sebelumnya.', 'info');
      else if (!res.sellable) toast('Barang sudah dibuka, tetapi TIDAK LAYAK JUAL. Lihat detail di kartu inventaris.', 'warn');
      else toast('Barang berhasil dibuka & diperiksa. Sekarang bisa dipasang listing.', 'ok');
      render();
      return;
    }
    case 'repairDefect': {
      const res = E.repairDefect(state, d.itemUid, d.defectId);
      if (!res.ok) { resultToast(res); return; }
      saveState();
      toast(`Perbaikan selesai · biaya ${fmt(res.cost)} · ${E.formatMinutes(res.minutes)} · nilai kini ${fmt(res.valueAfter)}`, 'ok');
      render();
      return;
    }
    case 'openListModal': {
      const item = E.getItem(state, d.itemUid);
      if (!item) { toast('Barang tidak ditemukan.', 'error'); return; }
      if (!item.revealed) { toast('Buka & periksa barang dulu sebelum memasang listing.', 'warn'); return; }
      if (!E.isSellableItem(item)) { toast('Barang tidak layak jual dan tidak bisa dipasang listing.', 'error'); return; }
      if (state.listings.some((l) => l.itemUid === item.uid && l.status === 'active')) { toast('Barang ini sudah punya listing aktif.', 'info'); return; }
      const value = E.computeItemValue(state, item);
      const price = Math.max(10000, Math.round(value / 1000) * 1000);
      openModal({ type: 'listItem', data: { itemUid: item.uid, price } });
      return;
    }
    case 'openPriceListing': {
      openModal({ type: 'priceListing', data: { listingId: d.listingId } });
      return;
    }
    case 'promoteListing': {
      const res = E.promoteListing(state, d.listingId);
      if (!res.ok) { resultToast(res); return; }
      saveState();
      toast('Promosi aktif selama 2 hari. Jangkauan pembeli meningkat.', 'ok');
      render();
      return;
    }
    case 'delistPrompt': {
      const listing = state.listings.find((l) => l.id === d.listingId);
      if (!listing) return;
      confirmDialog({
        kicker: 'Tarik Listing', title: 'Tarik listing dari pasar?',
        sub: listing.itemName,
        body: `<div class="info-box orange">${icon('alert')} Listing akan ditutup dan semua penawaran pending dibatalkan. Barang kembali siap dijual di inventaris.</div>`,
        confirmLabel: 'Tarik Listing', danger: true,
        onConfirm: () => {
          const res = E.delistListing(state, listing.id);
          if (!res.ok) { closeModal(); resultToast(res); return; }
          saveState();
          closeModal();
          toast('Listing ditarik. Barang kembali ke inventaris.', 'info');
          render();
        },
      });
      return;
    }
    case 'discardPrompt': {
      const item = E.getItem(state, d.itemUid);
      if (!item) return;
      confirmDialog({
        kicker: 'Musnahkan Barang', title: 'Musnahkan barang ini?',
        sub: item.name,
        body: `<div class="info-box red">${icon('alert')} Barang tidak layak jual. Modal sebesar <strong>${fmt(item.costBasis)}</strong> akan dihapusbukukan sebagai kerugian dan tidak bisa dikembalikan.</div>`,
        confirmLabel: 'Ya, Musnahkan', danger: true,
        onConfirm: () => {
          const res = E.discardItem(state, item.uid);
          if (!res.ok) { closeModal(); resultToast(res); return; }
          saveState();
          closeModal();
          toast(`Barang dimusnahkan. Kerugian ${fmt(res.loss)} tercatat di buku besar.`, 'warn');
          render();
        },
      });
      return;
    }
    case 'acceptOffer': {
      const res = E.acceptOffer(state, d.listingId, d.offerId);
      if (!res.ok) { saveState(); resultToast(res); render(); return; }
      saveState();
      const sale = res;
      modal = {
        type: 'saleSuccess',
        data: {
          itemName: sale.item.name, templateId: sale.item.templateId, price: sale.price, fee: sale.fee,
          packing: sale.packing, net: sale.net, cogs: sale.cogs, profit: sale.profit,
          buyerName: sale.offer.buyer.name, buyerType: sale.offer.type, fulfillment: sale.offer.fulfillment,
          levelUp: sale.levelUp,
        },
      };
      if (ui.page === 'listings') ui.listingsTab = 'offers';
      render();
      return;
    }
    case 'openCounter': {
      openModal({ type: 'counter', data: { listingId: d.listingId, offerId: d.offerId } });
      return;
    }
    case 'rejectOfferPrompt': {
      const listing = state.listings.find((l) => l.id === d.listingId);
      const offer = listing?.offers?.find((o) => o.id === d.offerId);
      if (!listing || !offer) return;
      confirmDialog({
        kicker: 'Tolak Penawaran', title: 'Tolak tawaran pembeli?',
        sub: `${offer.buyer.name} · ${fmt(offer.amount)}`,
        body: `<div class="info-box">Penawaran ${esc(offer.buyer.name)} untuk ${esc(listing.itemName)} akan ditolak dan tidak bisa dibuka kembali.</div>`,
        confirmLabel: 'Tolak Penawaran', danger: true,
        onConfirm: () => {
          const res = E.rejectOffer(state, listing.id, offer.id);
          if (!res.ok) { closeModal(); resultToast(res); return; }
          saveState();
          closeModal();
          toast('Penawaran ditolak.', 'info');
          render();
        },
      });
      return;
    }
    case 'openTransfer': {
      openModal({ type: 'transfer', data: { direction: d.direction === 'toCash' ? 'toCash' : 'toBank', amount: '' } });
      return;
    }
    case 'openBorrow': {
      openModal({ type: 'borrow', data: {} });
      return;
    }
    case 'openRepay': {
      openModal({ type: 'repay', data: {} });
      return;
    }
    case 'buyUpgrade': {
      const res = E.buyUpgrade(state, d.key);
      if (!res.ok) { resultToast(res); return; }
      saveState();
      toast(`${res.upgrade.name} aktif! ${res.upgrade.effect}`, 'ok');
      render();
      return;
    }
    case 'hireStaff': {
      const res = E.hireStaff(state);
      if (!res.ok) { resultToast(res); return; }
      saveState();
      toast(`Staf berhasil direkrut. Total staf: ${res.staff}.`, 'ok');
      render();
      return;
    }
    case 'fireStaffPrompt': {
      confirmDialog({
        kicker: 'Staf', title: 'Berhentikan satu staf?',
        sub: `Staf saat ini: ${state.staff || 0}`,
        body: `<div class="info-box orange">${icon('alert')} Jumlah staf berkurang 1. Kapasitas listing, peluang pembeli, dan potongan ongkir ikut turun mulai sekarang.</div>`,
        confirmLabel: 'Berhentikan', danger: true,
        onConfirm: () => {
          const res = E.fireStaff(state);
          if (!res.ok) { closeModal(); resultToast(res); return; }
          saveState();
          closeModal();
          toast(`Satu staf diberhentikan. Sisa staf: ${res.staff}.`, 'info');
          render();
        },
      });
      return;
    }
    case 'openSpecial': {
      openModal({ type: 'special', data: { offerId: d.offerId, method: 'cash' } });
      return;
    }
    case 'openBid': {
      const a = E.findAuction(state, d.auctionId);
      if (!a) { toast('Lot lelang tidak ditemukan.', 'error'); return; }
      if (a.status !== 'open' || a.endsDay < state.day) { toast('Lelang sudah ditutup.', 'info'); return; }
      if (a.highest === 'player') { toast('Kamu sudah memegang penawaran tertinggi.', 'info'); return; }
      const minBid = E.minNextBid(a);
      openModal({ type: 'bid', data: { auctionId: a.id, amount: minBid } });
      return;
    }
    case 'endDayPrompt': {
      const pending = E.pendingOffers(state).length;
      const expiring = state.listings.reduce((acc, l) => l.status === 'active' ? acc + (l.offers || []).filter((o) => o.status === 'pending' && o.expiresDay <= state.day).length : acc, 0);
      const warnings = [];
      if (pending) warnings.push(`${pending} penawaran pembeli masih menunggu jawaban${expiring ? `, ${expiring} di antaranya kedaluwarsa malam ini` : ''}.`);
      if (state.auctions.some((a) => a.status === 'open' && a.endsDay <= state.day)) warnings.push('Ada lelang yang ditutup malam ini.');
      if (E.timeLeft(state) > 0) warnings.push(`Masih ada sisa waktu ${E.formatMinutes(E.timeLeft(state))} hari ini yang akan hangus.`);
      confirmDialog({
        kicker: 'Akhiri Hari', title: `Tutup Hari ${state.day}?`,
        sub: 'Biaya harian, bunga, lelang, pasar baru, dan pembeli diproses otomatis.',
        body: `<div class="info-box ${warnings.length ? 'orange' : 'lime'}">${icon(warnings.length ? 'alert' : 'info')}<div>${warnings.length ? warnings.map((w) => `<div style="margin-bottom:4px">• ${esc(w)}</div>`).join('') : 'Semua pekerjaan hari ini sudah beres. Siap menyambut pasar besok.'}</div></div>
          <div class="hint small muted mt-12">Pastikan barang yang dikirim kurir / menang lelang sudah dicek dan listing sudah dipasang. Pengiriman tiba besok pagi.</div>`,
        confirmLabel: `Akhiri Hari ${state.day}`,
        onConfirm: () => {
          const report = E.endDay(state);
          saveState();
          modal = { type: 'report', data: {} };
          window.scrollTo({ top: 0, behavior: 'auto' });
          render();
          if (report.newDayOffers > 0) toast(`${report.newDayOffers} penawaran pembeli baru masuk!`, 'ok');
        },
      });
      return;
    }
    case 'resetPrompt': {
      confirmDialog({
        kicker: 'Mulai Ulang', title: 'Reset seluruh permainan?',
        sub: 'Semua progres akan dihapus permanen dari browser ini.',
        body: `<div class="info-box red">${icon('alert')} Saldo kembali ke <strong>Rp10.000.000 tunai</strong>, inventaris dikosongkan, utang dihapus, dan pasar dibuat ulang dari Hari 1.</div>`,
        confirmLabel: 'Ya, Mulai Ulang', danger: true,
        onConfirm: () => {
          state = freshState();
          saveState();
          ui.page = 'dashboard';
          ui.market = { q: '', category: 'all', hub: 'all', sort: 'recommended', only: 'all' };
          ui.listingsTab = 'offers';
          closeModal();
          window.scrollTo({ top: 0, behavior: 'auto' });
          render();
          toast('Permainan dimulai ulang. Modal awal Rp10.000.000 siap dipakai.', 'ok');
        },
      });
      return;
    }
    case 'confirmYes': {
      const fn = modal?.data?.onConfirm;
      if (typeof fn === 'function') fn();
      return;
    }
    case 'closeModal': closeModal(); return;
    default: return;
  }
}

// ---------------- HANDLER FORM MODAL ----------------
function handleForm(formName, fd) {
  const num = (key) => Number(String(fd.get(key) ?? '').replace(/[^\d.-]/g, '')) || 0;
  switch (formName) {
    case 'confirmInspect': {
      if (!modal || modal.type !== 'inspect') return;
      const { kind, id } = modal.data;
      const res = kind === 'auction' ? E.inspectAuction(state, id) : E.inspectListing(state, id);
      if (!res.ok) { resultToast(res); return; }
      saveState();
      toast(res.already ? 'Barang ini sudah pernah diinspeksi.' : `Inspeksi selesai · biaya ${fmt(res.quote?.totalCost || 0)} · ${E.formatMinutes(res.quote?.minutes || 0)}`, 'ok');
      render();
      return;
    }
    case 'sellerOffer': {
      if (!modal || modal.type !== 'negotiation') return;
      const amount = num('amount');
      if (!amount) { toast('Masukkan nominal tawaran terlebih dahulu.', 'warn'); return; }
      const res = E.makeSellerOffer(state, modal.data.listingId, amount);
      if (!res.ok) { resultToast(res); return; }
      saveState();
      if (res.result === 'accepted') toast(res.message, 'ok');
      else if (res.result === 'final') toast(res.message, 'warn');
      else toast(res.message, 'info');
      render();
      return;
    }
    case 'confirmBuy': {
      if (!modal || modal.type !== 'buy') return;
      const { listingId, method, delivery } = modal.data;
      const res = E.buyListing(state, listingId, { method, delivery });
      if (!res.ok) { resultToast(res); return; }
      saveState();
      const q = res.quote;
      modal = {
        type: 'purchaseSuccess',
        data: {
          itemName: res.item.name, templateId: res.item.templateId, itemUid: res.item.uid,
          price: q.price, fee: q.fee, shipping: q.shipping, total: q.total, delivery: q.delivery,
          inTransit: res.inTransit, arriveDay: state.day + 1, revealed: res.item.revealed,
          sellable: E.isSellableItem(res.item), levelUp: res.levelUp,
        },
      };
      toast(res.inTransit ? 'Pembelian berhasil. Barang dikirim dan tiba besok pagi.' : 'Pembelian berhasil. Barang masuk inventaris.', 'ok');
      render();
      return;
    }
    case 'createListing': {
      if (!modal || modal.type !== 'listItem') return;
      const price = num('price');
      const promo = fd.get('promo') === 'on';
      const itemUid = modal.data.itemUid;
      const res = E.createPlayerListing(state, itemUid, { price, promo });
      if (!res.ok) {
        if (res.blocked || res.item) saveState();
        if (res.blocked) {
          closeModal();
          render();
          toast(res.error, 'error');
        } else {
          resultToast(res);
        }
        return;
      }
      saveState();
      closeModal();
      if (ui.page === 'inventory' || ui.page === 'listings') ui.page = 'inventory';
      render();
      toast(`Listing tayang di ${fmt(price)}${res.newlyRevealed ? ' · barang langsung diperiksa' : ''}. Pembeli akan datang saat pergantian hari.`, 'ok');
      return;
    }
    case 'updatePrice': {
      if (!modal || modal.type !== 'priceListing') return;
      const res = E.updateListingPrice(state, modal.data.listingId, num('price'));
      if (!res.ok) { resultToast(res); return; }
      saveState();
      closeModal();
      render();
      toast(`Harga listing diperbarui menjadi ${fmt(res.listing.price)}.`, 'ok');
      return;
    }
    case 'submitCounter': {
      if (!modal || modal.type !== 'counter') return;
      const { listingId, offerId } = modal.data;
      const res = E.counterOffer(state, listingId, offerId, num('amount'));
      if (!res.ok) { saveState(); closeModal(); resultToast(res); render(); return; }
      if (res.price !== undefined && res.profit !== undefined) {
        saveState();
        modal = {
          type: 'saleSuccess',
          data: {
            itemName: res.item.name, templateId: res.item.templateId, price: res.price, fee: res.fee,
            packing: res.packing, net: res.net, cogs: res.cogs, profit: res.profit,
            buyerName: res.offer.buyer.name, buyerType: res.offer.type, fulfillment: res.offer.fulfillment,
            levelUp: res.levelUp,
          },
        };
        if (ui.page === 'listings') ui.listingsTab = 'offers';
        render();
        return;
      }
      saveState();
      closeModal();
      ui.page = 'listings';
      ui.listingsTab = 'offers';
      render();
      toast(res.message || (res.result === 'rejected' ? 'Pembeli menolak counter.' : 'Pembeli merespons counter.'), res.result === 'rejected' ? 'warn' : 'info');
      return;
    }
    case 'transfer': {
      if (!modal || modal.type !== 'transfer') return;
      const res = E.transferFunds(state, modal.data.direction, num('amount'));
      if (!res.ok) { resultToast(res); return; }
      saveState();
      const dir = modal.data.direction;
      closeModal();
      render();
      toast(dir === 'toBank' ? 'Dana tunai berhasil dipindahkan ke bank.' : 'Dana bank berhasil ditarik ke tunai.', 'ok');
      return;
    }
    case 'borrow': {
      const res = E.borrowLoan(state, num('amount'));
      if (!res.ok) { resultToast(res); return; }
      saveState();
      closeModal();
      render();
      toast(`Pinjaman ${fmt(res.amount)} diterima di kas tunai.`, 'ok');
      return;
    }
    case 'repay': {
      const res = E.repayDebt(state, num('amount'));
      if (!res.ok) { resultToast(res); return; }
      saveState();
      closeModal();
      render();
      toast(`Utang dibayar sebesar ${fmt(res.paid)}.`, 'ok');
      return;
    }
    case 'buySpecial': {
      if (!modal || modal.type !== 'special') return;
      const res = E.buySpecialOffer(state, modal.data.offerId, modal.data.method);
      if (!res.ok) { saveState(); resultToast(res); render(); return; }
      saveState();
      closeModal();
      render();
      toast(`Paket ${res.items.length} unit dibeli. Barang dikirim dan tiba besok pagi.`, 'ok');
      return;
    }
    case 'placeBid': {
      if (!modal || modal.type !== 'bid') return;
      const res = E.placeBid(state, modal.data.auctionId, num('amount'));
      if (!res.ok) { resultToast(res); return; }
      saveState();
      closeModal();
      render();
      toast(`Bid ${fmt(res.amount)} tercatat. Kamu sekarang penawar tertinggi.`, 'ok');
      return;
    }
    default: return;
  }
}

// ---------------- EVENT LISTENERS ----------------
document.addEventListener('click', (e) => {
  const target = e.target.closest('[data-action]');
  if (!target) return;
  const action = target.dataset.action;
  if (action === 'backdropClose') {
    if (e.target === target) closeModal();
    return;
  }
  if (target.disabled) return;
  e.preventDefault();
  handleAction(action, target);
});

document.addEventListener('submit', (e) => {
  const form = e.target.closest('form[data-form]');
  if (!form) return;
  e.preventDefault();
  if (form.dataset.form) handleForm(form.dataset.form, new FormData(form));
});

document.addEventListener('input', (e) => {
  const t = e.target;
  if (t.id === 'market-search') {
    ui.market.q = t.value;
    render({ preserveFocus: true });
    return;
  }
  if (t.id === 'list-price' || t.id === 'bid-amount') updatePreviews();
});

document.addEventListener('change', (e) => {
  const t = e.target;
  if (t.id === 'market-category') { ui.market.category = t.value; render(); return; }
  if (t.id === 'market-hub') { ui.market.hub = t.value; render(); return; }
  if (t.id === 'market-sort') { ui.market.sort = t.value; render(); return; }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && modal) closeModal();
});

// ---------------- BOOT ----------------
saveState();
render();
