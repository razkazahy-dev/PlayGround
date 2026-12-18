// Pure view templates. All interactivity is wired in app.js via data-action attributes.
import {
  CARDS, CARD_BY_ID, RARITIES, RARITY_ORDER, PACKS, PACK_ORDER, VENDORS, BOXES, BOX_ORDER,
  packSecretChance, packSrPlusChance, levelInfo, FREE_BUFF, PITY, ACHIEVEMENTS,
} from './data.js';
import {
  state, ui, fmt, priceOf, countOf, seenOf, seenCount, dupCount, totalInHand, collectionValue,
  quickSellTotal, LISTING_OPTIONS, offerValue, level, buffStreak, buffReadyIn, buffReadyAt, boostedOdds,
  questProgress, claimableQuests, achievementStatus, claimedAchievementCount, claimableTotal, pityCharge,
  vaultStatus, claimableVault,
} from './core.js';
import {
  icon, renderCard, silhouetteCard, packArt, boxArt, vendorAvatar, sparkline, cardBackHTML, elementIcon,
} from './art.js';
import { artSvg } from './art-motifs.js';
import { esc } from './fx.js';

const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
export const rchip = (rarity, extra = '') => `<span class="r-chip r-${rarity} ${extra}">${RARITIES[rarity].label}</span>`;
const timeline = () => state.market;

export function activePackTier() {
  const counts = packCounts();
  if (ui.selectedPackTier && counts[ui.selectedPackTier] > 0) return ui.selectedPackTier;
  const first = PACK_ORDER.find(t => counts[t] > 0) || null;
  ui.selectedPackTier = first;
  return first;
}
export function packCounts() {
  const counts = {};
  for (const t of PACK_ORDER) counts[t] = 0;
  for (const p of state.packs) counts[p.tier] = (counts[p.tier] || 0) + 1;
  return counts;
}

// ── SHOP ──────────────────────────────────────────────────────────────────
export function renderShop() {
  return `<section class="tab-view shop-view">
    <div class="hero">
      <div class="hero-copy">
        <div class="eyebrow"><span class="pulse-dot"></span> SERIES 01 · FIRST LIGHT</div>
        <h1>Hunt the <em>rarest light</em><br>in the dark.</h1>
        <p class="hero-sub">Rip packs, flip for Secret Holos, haggle at the Night Market, and fill a ${CARDS.length}-card binder before your bounties go cold.</p>
        <div class="hero-cta">
          <button class="btn btn-primary btn-lg" data-action="scroll-packs">${icon('cards')} Pick a pack below ${icon('arrow', 'arrow-down')}</button>
          <button class="btn btn-ghost btn-lg" data-action="help">${icon('help')} How to play</button>
        </div>
        <div class="hero-stats">
          <span><b>${seenCount()}<small>/${CARDS.length}</small></b> discovered</span>
          <span><b>${fmt(state.cash)}</b> cash on hand</span>
          <span><b>${state.stats.packsOpened}</b> packs ripped</span>
        </div>
      </div>
      <div class="hero-visual" aria-hidden="true">
        <div class="hero-glow"></div>
        <div class="hero-ring hr1"></div><div class="hero-ring hr2"></div>
        <div class="hero-card hc1">${renderCard(CARD_BY_ID['aurora-moth'])}</div>
        <div class="hero-card hc2">${renderCard(CARD_BY_ID['ouroboros-first-light'])}</div>
        <div class="hero-card hc3">${renderCard(CARD_BY_ID['solara-dawnwing'])}</div>
        <div class="hero-tag ht1"><span class="r-chip r-sh">Secret Holo</span><span>chase the rainbow</span></div>
        <div class="hero-tag ht2"><span class="r-chip r-ur">Ultra Rare</span><span>Ultra pull energy</span></div>
        <span class="hero-spark s1">✦</span><span class="hero-spark s2">✦</span><span class="hero-spark s3">✦</span>
      </div>
    </div>

    ${freeBuffCard()}
    ${pityPanel()}

    <div class="section-head shelf-head" id="packShelf">
      <div>
        <span class="eyebrow">Step 01 · Choose your pack</span>
        <h2>${PACK_ORDER.length} packs. <span class="muted-serif">One obsession.</span></h2>
      </div>
      <p class="section-note">Every pack guarantees a headline card, with boosted Rare+ odds across the board. Buy one and you'll be whisked straight to the ripping stage.</p>
    </div>
    <div class="pack-grid">
      ${PACK_ORDER.map((tier, i) => shopPack(PACKS[tier], i)).join('')}
    </div>
    <div class="shop-ticker">
      <span>${icon('sparkle')} <b>Quick-sell</b> duplicates in your Binder for 65% of live market value</span>
      <span>${icon('swap')} <b>Trade</b> with NPC collectors for cards + cash</span>
      <span>${icon('moon')} <b>Vendor exclusives</b> only surface after dark</span>
    </div>
  </section>`;
}

function waitText(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  if (s < 60) return `${s}s`;
  return `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, '0')}s`;
}
const fmtOdds = n => (Math.abs(n - Math.round(n)) < 0.05 ? String(Math.round(n)) : n.toFixed(1));

function freeBuffCard() {
  const streak = buffStreak();
  const wait = buffReadyIn();
  const ready = wait <= 0;
  return `<section class="free-buff ${streak > 0 ? 'is-active' : ''} ${ready ? 'is-ready' : 'is-cooling'}" aria-labelledby="freeBuffTitle">
    <div class="free-buff-medallion" aria-hidden="true">
      <span class="free-buff-orbit"></span>
      <span class="free-buff-star">${icon('sparkle')}</span>
      <span class="free-buff-free">FREE</span>
    </div>
    <div class="free-buff-copy">
      <span class="eyebrow">${icon('bag')} Free shop item · ${streak > 0 ? `Lucky Streak armed ×${streak}` : 'No cash needed'}</span>
      <h3 id="freeBuffTitle">${FREE_BUFF.name} <span class="free-buff-price">${fmt(0)}</span></h3>
      <p>${FREE_BUFF.description}</p>
      <div class="free-buff-pills">
        <span>${icon('sparkle')} Next ${FREE_BUFF.packs} pack rips boosted</span>
        <span>${icon('trendUp')} Rare+ odds more than doubled</span>
        <span>${icon('fire')} Each blessed rip guarantees SR+</span>
        <span>${icon('clock')} Recharges every ${Math.round(FREE_BUFF.cooldownMs / 1000)}s</span>
        ${streak > 0 ? `<span class="free-buff-live">${icon('bolt')} ${streak} blessed rip${streak === 1 ? '' : 's'} left</span>` : ''}
      </div>
    </div>
    <div class="free-buff-action">
      ${ready
        ? `<button class="btn btn-buff" data-action="claim-buff">${icon('sparkle')} ${streak > 0 ? `Claim +${FREE_BUFF.packs} more` : 'Claim free buff'}</button>
           <small>${streak > 0 ? `Stacks up to ${FREE_BUFF.maxStreak} blessed rips` : 'Always free. No catch, no fine print.'}</small>`
        : `<button class="btn btn-buff-wait" disabled>${icon('clock')} Recharging · <span data-countdown="${buffReadyAt()}">${waitText(wait)}</span></button>
           <small>${streak > 0 ? `<b>${streak}</b> blessed rip${streak === 1 ? '' : 's'} still active` : 'Next blessing is charging up'}</small>`}
    </div>
  </section>`;
}

function pityPanel() {
  const charge = pityCharge();
  const goal = PITY.threshold - 1;
  const ready = charge >= goal;
  return `<section class="pity-panel ${ready ? 'is-ready' : ''}" aria-label="Spark meter">
    <div class="pity-copy">
      <span class="eyebrow">${icon('bolt')} Spark meter</span>
      <strong>${ready ? 'Guaranteed Super Rare+ on your next rip!' : 'Unlucky packs charge the spark meter'}</strong>
      <small>${ready ? 'The meter is full — your next pack rip is guaranteed to contain Super Rare or better.' : `Every 10th pack is blessed. A Super Rare+ pull resets the charge — ${charge} / ${goal} built up.`}</small>
    </div>
    <div class="pity-track">
      <div class="pity-pips" role="img" aria-label="${charge} of ${goal} spark charge">${Array.from({ length: goal }, (_, i) => `<i class="${i < charge ? 'on' : ''}"></i>`).join('')}</div>
      <span class="pity-label">${ready ? `${icon('sparkle')} SR+ guaranteed` : `${charge}/${goal} to guaranteed SR+`}</span>
    </div>
  </section>`;
}

function shopPack(cfg, i) {
  const afford = state.cash >= cfg.price;
  const blessed = buffStreak() > 0;
  const odds = boostedOdds(cfg.odds);
  const shownCfg = { ...cfg, odds };
  const pct = Math.round(packSecretChance(shownCfg) * 1000) / 10;
  const srPct = Math.round(packSrPlusChance(shownCfg) * 100);
  const colors = { common: '#a8b3c7', rare: '#58a6ff', sr: '#c17bff', ur: '#ffc24b', sh: '#ff7ad9' };
  return `<article class="shop-pack pack-${cfg.id} ${blessed ? 'is-blessed' : ''}" style="--accent:${cfg.accent};--accent2:${cfg.accent2};--i:${i}">
    <div class="shop-pack-main">
      <div class="shop-pack-art"><div class="pack-float">${packArt(cfg.id)}</div></div>
      <div class="shop-pack-info">
        <span class="pack-kicker">${cfg.series}${cfg.tag ? `<em class="pack-tag">${cfg.tag}</em>` : ''}</span>
        <h3>${cfg.name}</h3>
        <p>${cfg.blurb}</p>
        <div class="pack-price-row"><span class="price">${fmt(cfg.price)}</span><span class="pack-count">${cfg.cards} cards · ${fmt(Math.round(cfg.price / cfg.cards))} / card</span></div>
      </div>
    </div>
    <div class="odds-block">
      ${blessed ? `<div class="odds-blessed">${icon('sparkle')} Blessed odds active — Rare+ boosted &amp; SR+ guaranteed</div>` : ''}
      <div class="odds-bar" role="img" aria-label="Rarity odds">
        ${RARITY_ORDER.map(k => `<i style="width:${Math.max(odds[k], 0.6)}%;background:${colors[k]}" title="${RARITIES[k].label} ${fmtOdds(odds[k])}%"></i>`).join('')}
      </div>
      <div class="odds-legend">
        ${RARITY_ORDER.map(k => `<span><i style="background:${colors[k]}"></i>${RARITIES[k].short} <b>${fmtOdds(odds[k])}%</b></span>`).join('')}
      </div>
    </div>
    <ul class="pack-perks">
      ${cfg.perks.map(p => `<li>${icon('check')}${p}</li>`).join('')}
      <li>${icon('sparkle')}Secret Holo chance: <b>${pct.toFixed(1)}%</b> per pack</li>
    </ul>
    <button class="btn btn-buy" data-action="buy-pack" data-tier="${cfg.id}" ${afford ? '' : 'disabled'}>
      ${afford ? `${icon('cart')} Buy & rip · ${fmt(cfg.price)}` : `${icon('lock')} Need ${fmt(cfg.price - state.cash)} more`}
    </button>
    <div class="pack-footnote"><span>${icon('fire')} ${cfg.guaranteeLabel}</span><span>SR+ chance ${srPct}%</span></div>
  </article>`;
}

// ── OPEN PACKS ────────────────────────────────────────────────────────────
export function renderOpen() {
  if (ui.opening) return renderReveal();
  const counts = packCounts();
  if (!state.packs.length) {
    return `<section class="tab-view open-view">
      <div class="empty-stash">
        <div class="empty-art">
          <div class="empty-pack ep1">${packArt('vintage')}</div>
          <div class="empty-pack ep2">${packArt('standard')}</div>
          <div class="empty-pack ep3">${packArt('premium')}</div>
        </div>
        <span class="eyebrow">Stash empty</span>
        <h2>No packs, no glory.</h2>
        <p>Your ripping table is looking a little bare. Pick up a pack — from Spark all the way up to the Mythic and Eclipse packs — and come back ready to tear foil.</p>
        <button class="btn btn-primary btn-lg" data-action="tab" data-tab="shop">${icon('bag')} Visit the pack shop ${icon('arrow')}</button>
        <div class="empty-steps"><span><b>1</b> Buy a pack</span><span><b>2</b> Swipe to rip</span><span><b>3</b> Flip every card</span></div>
      </div>
    </section>`;
  }
  const tier = activePackTier();
  const cfg = PACKS[tier];
  const streak = buffStreak();
  return `<section class="tab-view open-view">
    <div class="open-head">
      <div>
        <span class="eyebrow">Step 02 · Rip & flip</span>
        <h2>Your pack stash</h2>
        <p>Swipe across the pack or click it to tear it open. Then flip your cards one by one — the good ones hit different.</p>
      </div>
      <button class="btn btn-ghost btn-sm" data-action="tab" data-tab="shop">${icon('bag')} Shop packs</button>
    </div>
    ${streak > 0 ? `<div class="buff-banner">${icon('sparkle')}<span><b>${FREE_BUFF.name} active</b> — your next ${streak} pack rip${streak === 1 ? '' : 's'} roll boosted Rare+ odds and guarantee a Super Rare or better.</span><button class="buff-banner-link" data-action="tab" data-tab="shop">${streak < FREE_BUFF.maxStreak ? 'Stack more in Shop' : 'Active'}</button></div>` : ''}
    <div class="open-stage tier-${tier} ${streak > 0 ? 'is-blessed' : ''}">
      <div class="stage-burst"></div>
      <div class="stage-ring sr1"></div><div class="stage-ring sr2"></div><div class="stage-ring sr3"></div>
      <div class="stage-pack-wrap">
        <div class="pack-combo stage-pack" data-action="pack-rip" tabindex="0" role="button" aria-label="Rip open ${cfg.name}">
          <div class="pack-piece pack-top">${packArt(tier)}</div>
          <div class="pack-piece pack-bottom">${packArt(tier)}</div>
          <div class="pack-seam"></div>
        </div>
        <div class="rip-flash"></div>
      </div>
      <div class="stage-rip-ui">
        <div class="rip-progress"><i class="js-rip-fill"></i></div>
        <div class="rip-hint">${icon('swap2')} <span>Swipe across the pack or click to rip it open</span></div>
        <div class="rip-legend"><span class="tier-chip">${cfg.series}</span><span>${cfg.cards} cards</span><span>${cfg.guaranteeLabel}</span><span>Secret Holo ${(packSecretChance(cfg) * 100).toFixed(1)}%</span></div>
      </div>
    </div>
    <div class="stash-rail">
      <span class="rail-label">In your stash</span>
      <div class="rail-chips">
        ${PACK_ORDER.filter(t => counts[t] > 0).map(t => `<button class="stash-chip tier-${t} ${t === tier ? 'active' : ''}" data-action="select-pack" data-tier="${t}">
            <span class="stash-pack-mini">${packArt(t)}</span>
            <span class="stash-chip-copy"><b>${PACKS[t].name}</b><small>${counts[t]} in stash · ${PACKS[t].series}</small></span>
            <span class="stash-count">×${counts[t]}</span>
          </button>`).join('')}
      </div>
      <button class="btn btn-ghost btn-sm rail-buy" data-action="tab" data-tab="shop">${icon('plus')} Buy more</button>
    </div>
  </section>`;
}

export function readoutHTML(pull) {
  if (!pull) return `<span class="readout-prompt">${icon('sparkle')} <span>Tap a card to reveal it. Rarer pulls hit harder.</span></span>`;
  const card = CARD_BY_ID[pull.cardId];
  return `<span class="readout-chip r-${card.rarity}">${RARITIES[card.rarity].label}</span>
    <strong class="readout-name">${card.name}</strong>
    <span class="readout-epithet">${card.epithet}</span>
    <span class="readout-val">${icon('coin')} ${fmt(priceOf(card.id))} market</span>
    ${pull.isNew ? '<span class="readout-new">NEW</span>' : '<span class="readout-dup">DUPLICATE</span>'}`;
}

function renderReveal() {
  const op = ui.opening;
  const cfg = PACKS[op.tier];
  const revCount = op.revealed.filter(Boolean).length;
  const allRev = revCount === op.cards.length;
  const current = op.readoutIndex != null ? op.cards[op.readoutIndex] : null;
  return `<section class="tab-view reveal-view glow-${op.best}" data-tier="${op.tier}">
    <div class="reveal-head">
      <div>
        <span class="eyebrow">${cfg.series} · ${cfg.name}${op.blessed ? ' · <b class="blessed-mark">✦ Blessed rip</b>' : ''}</span>
        <h2 class="reveal-title">${allRev ? 'Pack complete!' : 'Flip your pulls'}</h2>
      </div>
      <div class="reveal-progress">
        <span><b class="js-revealed-count">${revCount}</b> / ${op.cards.length} revealed</span>
        <div class="progress"><i class="js-reveal-fill" style="width:${(revCount / op.cards.length) * 100}%"></i></div>
      </div>
    </div>
    <div class="reveal-stage">
      <div class="reveal-glow"></div>
      <div class="reveal-hand" data-count="${op.cards.length}">
        ${op.cards.map((pull, i) => {
          const card = CARD_BY_ID[pull.cardId];
          const rev = op.revealed[i];
          return `<div class="flip-card ${rev ? 'flipped is-lit' : ''} r-${card.rarity}" data-action="flip-card" data-index="${i}" role="button" tabindex="${rev ? '-1' : '0'}" aria-label="${rev ? `${card.name}, ${RARITIES[card.rarity].label}` : `Face-down card ${i + 1}. Flip to reveal.`}">
            <div class="flip-inner">
              <div class="flip-face flip-back">${cardBackHTML()}</div>
              <div class="flip-face flip-front">${renderCard(card)}</div>
            </div>
            <span class="flip-number">${rev ? '' : `${i + 1}`}</span>
          </div>`;
        }).join('')}
      </div>
      <div class="reveal-readout ${current ? `has-card r-${CARD_BY_ID[current.cardId].rarity}` : ''}" id="revealReadout">${readoutHTML(current)}</div>
      <div class="reveal-actions">
        ${allRev ? '' : `<button class="btn btn-ghost" data-action="flip-all" id="flipAllBtn">${icon('sparkle')} Flip all</button>`}
        <button class="btn btn-primary" data-action="collect-pack" id="collectBtn" ${allRev ? '' : 'disabled'}>${icon('check')} <span>${allRev ? 'Collect all' : `Reveal all cards first`}</span></button>
      </div>
    </div>
    <p class="reveal-footnote">${icon('info')} ${op.blessed ? 'Lumen Blessing boosted this rip’s Rare+ odds and guaranteed a Super Rare or better. ' : ''}Cards are already saved to your binder. Rarer cards trigger bigger celebrations — and maybe a bounty.</p>
  </section>`;
}

// ── BINDER ────────────────────────────────────────────────────────────────
export function renderBinder() {
  const seen = seenCount(), total = CARDS.length, pct = Math.round((seen / total) * 100);
  const quick = quickSellTotal();
  const filter = ui.binderFilter, rarity = ui.binderRarity;
  const counts = {
    all: total,
    owned: CARDS.filter(c => seenOf(c.id)).length,
    missing: CARDS.filter(c => !seenOf(c.id)).length,
    dups: CARDS.filter(c => countOf(c.id) > 1).length,
  };
  let list = CARDS.filter(c => {
    if (rarity !== 'all' && c.rarity !== rarity) return false;
    if (filter === 'owned') return seenOf(c.id);
    if (filter === 'missing') return !seenOf(c.id);
    if (filter === 'dups') return countOf(c.id) > 1;
    return true;
  }).sort((a, b) => {
    // owned cards float to the top while browsing "all"
    if (filter === 'all') { const d = Number(seenOf(b.id)) - Number(seenOf(a.id)); if (d) return d; }
    return 0;
  });
  const filters = [['all', 'All cards'], ['owned', 'Discovered'], ['missing', 'Missing'], ['dups', 'Duplicates']];
  return `<section class="tab-view binder-view">
    <div class="page-head binder-head">
      <div class="page-title">
        <span class="eyebrow">Collection · Series 01</span>
        <h2>The Binder</h2>
        <p>${CARDS.length} cards fell with the First Light. Discover them all and the Archive owes you a very nice plaque.</p>
      </div>
      <div class="stat-row">
        <div class="stat-card stat-completion">
          <span class="stat-label">Completion</span>
          <b class="stat-big">${pct}<small>%</small></b>
          <div class="progress"><i style="width:${pct}%"></i></div>
          <small>${seen} of ${total} discovered</small>
        </div>
        <div class="stat-card">
          <span class="stat-label">Binder value</span>
          <b class="stat-mid">${fmt(collectionValue())}</b>
          <small>${totalInHand()} cards in hand · live prices</small>
        </div>
        <div class="stat-card">
          <span class="stat-label">Duplicates</span>
          <b class="stat-mid">${dupCount()}</b>
          <small>quick-sell value ${fmt(quick.total)}</small>
        </div>
      </div>
    </div>

    ${vaultPanel()}

    <section class="bounty-panel">
      <div class="bounty-head">
        <div>
          <span class="eyebrow">${icon('crown')} Card Hunting · Bounty Board</span>
          <h3>High-value targets</h3>
        </div>
        <p>Pull or buy a target to complete its bounty. Claim the reward, and a fresh target appears.</p>
      </div>
      <div class="bounty-grid">
        ${state.bounties.map((b, i) => bountyCard(b, i)).join('')}
      </div>
    </section>

    <div class="binder-toolbar">
      <div class="chip-group" role="tablist" aria-label="Binder filters">
        ${filters.map(([key, label]) => `<button class="filter-chip ${filter === key ? 'active' : ''}" data-action="binder-filter" data-filter="${key}">${label}<span>${counts[key]}</span></button>`).join('')}
      </div>
      <div class="toolbar-right">
        <label class="select-wrap">
          <span class="sr-only">Filter by rarity</span>
          <select data-change="binder-rarity" aria-label="Filter by rarity">
            <option value="all" ${rarity === 'all' ? 'selected' : ''}>All rarities</option>
            ${RARITY_ORDER.map(k => `<option value="${k}" ${rarity === k ? 'selected' : ''}>${RARITIES[k].label}</option>`).join('')}
          </select>
        </label>
        <button class="btn btn-sell" data-action="quick-sell" ${quick.count ? '' : 'disabled'} title="Sell every extra copy, keeping one of each card">
          ${icon('coin')} Quick-sell duplicates ${quick.count ? `<b>+${fmt(quick.total)}</b>` : ''}
        </button>
      </div>
    </div>
    <div class="binder-hint">${icon('info')} Quick-sell pays 65% of live market value and keeps one copy of every card. Need top dollar? List duplicates on the Trade Market or trade them to collectors.</div>

    ${list.length ? `<div class="binder-grid">
      ${list.map((card, i) => binderCell(card, i)).join('')}
    </div>` : `<div class="empty-filter">
        <div class="empty-filter-ico">${icon('binder')}</div>
        <h3>Nothing in this pocket</h3>
        <p>${filter === 'missing' && rarity === 'all' ? 'You have discovered every card in Series 01. Show-off.' : filter === 'dups' ? 'No duplicates yet. Rip a few more packs and you will have extras to sell.' : 'Try a different filter or rarity.'}</p>
        <button class="btn btn-ghost btn-sm" data-action="binder-reset">Reset filters</button>
      </div>`}
  </section>`;
}

function bountyCard(b, i) {
  const card = CARD_BY_ID[b.cardId];
  return `<article class="bounty-card ${b.achieved ? 'is-done' : ''} r-${card.rarity}" style="--i:${i}">
    <div class="bounty-thumb">${renderCard(card)}</div>
    <div class="bounty-copy">
      <div class="bounty-top"><span class="bounty-num">TARGET 0${i + 1}</span>${rchip(card.rarity)}</div>
      <strong class="bounty-name">${card.name}</strong>
      <span class="bounty-hint">${b.achieved ? 'Target secured — reward ready.' : card.exclusive ? 'Vendor exclusive · hunt it at the Night Market.' : 'Not in your binder yet. Open packs or hit the market.'}</span>
      <div class="bounty-reward">
        <span class="reward-cash">${icon('coin')} ${fmt(b.reward)}</span>
        <span class="reward-xp">${icon('bolt')} ${b.xp} XP</span>
      </div>
      ${b.achieved
        ? `<button class="btn btn-gold btn-sm bounty-claim" data-action="claim-bounty" data-id="${b.id}">${icon('sparkle')} Claim reward</button>`
        : `<span class="bounty-status">${icon('lock')} Still hunting</span>`}
    </div>
  </article>`;
}

function binderCell(card, i) {
  const count = countOf(card.id), seen = seenOf(card.id);
  const inner = seen ? renderCard(card, { cls: count === 0 ? 'is-gone' : '' }) : silhouetteCard(card);
  return `<div class="binder-cell ${seen ? 'is-seen' : 'is-missing'} ${count > 1 ? 'is-dup' : ''}" style="--i:${Math.min(i, 16)}" data-action="view-card" data-id="${card.id}" role="button" tabindex="0" aria-label="${seen ? `${card.name}, ${RARITIES[card.rarity].label}, ${count} in hand. Open details.` : `Undiscovered ${RARITIES[card.rarity].label} card ${card.num}. Open hint.`}">
    ${inner}
    ${seen ? `<span class="cell-count ${count > 1 ? 'is-dup' : ''} ${count === 0 ? 'is-zero' : ''}">${count === 0 ? '0 in hand' : `×${count}`}</span>` : ''}
    ${card.exclusive && seen ? `<span class="cell-excl">${icon('moon')} Vendor exclusive</span>` : ''}
  </div>`;
}

function vaultPanel() {
  const milestones = vaultStatus();
  const seen = seenCount();
  const pct = Math.round((seen / CARDS.length) * 100);
  const ready = milestones.filter(m => m.ready).length;
  const claimed = milestones.filter(m => m.claimed).length;
  return `<section class="vault-panel ${ready ? 'has-ready' : ''}">
    <div class="vault-head">
      <div>
        <span class="eyebrow">${icon('crown')} Archive Vault · Milestone rewards</span>
        <h3>Discovery Vault</h3>
      </div>
      <div class="vault-head-side">
        <p>Fill your binder to unlock one-time rewards — cash, XP, and sealed packs up to a pair of Eclipse Packs.</p>
        <span class="vault-summary">${claimed}/${milestones.length} claimed${ready ? ` · <b>${ready} ready!</b>` : ''}</span>
      </div>
    </div>
    <div class="vault-progress-row">
      <div class="vault-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${CARDS.length}" aria-valuenow="${seen}" aria-label="Binder discovery progress"><i style="width:${pct}%"></i></div>
      <span><b>${seen}</b> / ${CARDS.length} cards discovered · ${pct}%</span>
    </div>
    <div class="vault-track">
      ${milestones.map((m, i) => vaultNode(m, i, seen)).join('')}
    </div>
  </section>`;
}

function vaultNode(m, i, seen) {
  const packLabels = (m.packs || []).map(p => `${p.n > 1 ? `${p.n}× ` : ''}${PACKS[p.tier].name.replace(' Pack', '')} Pack`).join(' · ');
  return `<article class="vault-node ${m.claimed ? 'is-claimed' : m.ready ? 'is-ready' : 'is-locked'}" style="--i:${Math.min(i, 8)}">
    <div class="vault-node-top">
      <span class="vault-tier">${m.all ? 'FULL SET' : `${m.count} CARDS`}</span>
      ${m.claimed ? `<span class="vault-check">${icon('check')}</span>` : ''}
    </div>
    <b class="vault-name">${m.name}</b>
    <span class="vault-thresh">${m.claimed ? 'Reward collected' : m.ready ? 'Milestone reached!' : `${Math.min(seen, m.count)} / ${m.count} discovered`}</span>
    <div class="vault-rewards">
      <span class="reward-cash">${icon('coin')} ${fmt(m.cash)}</span>
      <span class="reward-xp">${icon('bolt')} ${m.xp} XP</span>
      ${packLabels ? `<span class="vault-pack">${icon('cards')} ${packLabels}</span>` : ''}
    </div>
    ${m.claimed
      ? `<span class="vault-status claimed">${icon('check')} Collected</span>`
      : m.ready
        ? `<button class="btn btn-gold btn-sm vault-claim" data-action="claim-vault" data-id="${m.id}">${icon('gift')} Claim reward</button>`
        : `<span class="vault-status locked">${icon('lock')} ${m.count - seen} card${m.count - seen === 1 ? '' : 's'} to go</span>`}
  </article>`;
}

// ── TRADE MARKET ──────────────────────────────────────────────────────────
export function renderMarket() {
  const sub = ui.marketSub;
  const idxChange = ((state.marketIndex - state.prevIndex) / state.prevIndex) * 100;
  const trend = idxChange > 0.001 ? 'up' : idxChange < -0.001 ? 'down' : 'flat';
  const indexHist = CARDS.map(c => state.market[c.id]).filter(Boolean);
  // synthetic index history from weighted averages per step
  const steps = 28;
  const hist = [];
  for (let s = 0; s < steps; s++) {
    let numer = 0, denom = 0;
    for (const c of CARDS) {
      const m = state.market[c.id];
      const w = Math.sqrt(c.basePrice);
      const offset = steps - s;
      const val = m.hist[Math.max(0, m.hist.length - offset)] ?? m.price;
      numer += w * (val / c.basePrice); denom += w;
    }
    hist.push(Math.round((numer / denom) * 1000) / 10);
  }
  return `<section class="tab-view market-view">
    <div class="page-head market-head">
      <div class="page-title">
        <span class="eyebrow">Live economy · prices tick every 3s</span>
        <h2>Trade Market <span class="live-badge"><i></i>LIVE</span></h2>
        <p>Buy missing singles from NPC sellers, list your duplicates for sale, and field offers from collectors who have been snooping in your binder.</p>
      </div>
      <div class="index-card">
        <div class="index-top"><span class="stat-label">Lumen Index</span><span class="trend-chip ${trend}">${trend === 'up' ? '▲' : trend === 'down' ? '▼' : '•'} ${Math.abs(idxChange).toFixed(2)}%</span></div>
        <div class="index-mid"><b>${state.marketIndex.toFixed(1)}</b>${sparkline(hist, { width: 138, height: 38, color: trend === 'down' ? '#ff7b8a' : '#73efb0' })}</div>
        <small>Weighted value of all ${CARDS.length} cards · tick #${state.marketTickCount}</small>
      </div>
    </div>
    <div class="sub-tabs" role="tablist" aria-label="Trade market sections">
      <button class="sub-tab ${sub === 'market' ? 'active' : ''}" data-action="market-sub" data-sub="market">${icon('market')} Live Market</button>
      <button class="sub-tab ${sub === 'trades' ? 'active' : ''}" data-action="market-sub" data-sub="trades">${icon('swap')} Trade Requests <span class="pill-count ${state.offers.length ? 'has' : ''}">${state.offers.length}</span></button>
    </div>
    ${sub === 'market' ? marketMain() : tradesMain()}
  </section>`;
}

function marketMain() {
  const filter = ui.marketFilter, rarity = ui.marketRarity;
  let pool = CARDS.filter(c => (rarity === 'all' || c.rarity === rarity) && (filter === 'all' || countOf(c.id) === 0));
  return `
    ${state.listings.length ? `<div class="stall-panel">
      <div class="stall-head"><div><span class="eyebrow">${icon('tag')} Your stall</span><h3>${state.listings.length} active listing${state.listings.length > 1 ? 's' : ''}</h3></div><span class="stall-note">${icon('clock')} Buyers move fast. Listings sell automatically when the interest bar fills.</span></div>
      <div class="listing-grid">
        ${state.listings.map(l => listingCard(l)).join('')}
      </div>
    </div>` : ''}
    <div class="market-toolbar">
      <div class="toolbar-left">
        <div class="seg-control" role="group" aria-label="Market filter">
          <button class="seg ${filter === 'missing' ? 'active' : ''}" data-action="market-filter" data-value="missing">Missing singles</button>
          <button class="seg ${filter === 'all' ? 'active' : ''}" data-action="market-filter" data-value="all">All cards</button>
        </div>
        <label class="select-wrap">
          <span class="sr-only">Filter by rarity</span>
          <select data-change="market-rarity" aria-label="Filter market by rarity">
            <option value="all" ${rarity === 'all' ? 'selected' : ''}>All rarities</option>
            ${RARITY_ORDER.map(k => `<option value="${k}" ${rarity === k ? 'selected' : ''}>${RARITIES[k].label}</option>`).join('')}
          </select>
        </label>
      </div>
      <div class="toolbar-note">${icon('info')} NPC singles are unlimited. Vendor exclusives only surface at the Night Market.</div>
    </div>
    ${pool.length ? `<div class="market-grid">
      ${pool.map((c, i) => marketItem(c, i)).join('')}
    </div>` : `<div class="empty-filter">
        <div class="empty-filter-ico">${icon('market')}</div>
        <h3>${filter === 'missing' && state.listings.length === 0 ? 'Nothing matches those filters' : 'No missing cards here'}</h3>
        <p>Try “All cards”, another rarity, or check back after prices tick.</p>
        <button class="btn btn-ghost btn-sm" data-action="market-reset">Show all cards</button>
      </div>`}`;
}

function listingCard(l) {
  const card = CARD_BY_ID[l.cardId], opt = LISTING_OPTIONS.find(o => o.key === l.optKey) || LISTING_OPTIONS[1];
  const now = Date.now();
  const total = Math.max(1, l.sellAt - l.listedAt);
  const pct = Math.max(0, Math.min(100, ((now - l.listedAt) / total) * 100));
  return `<div class="listing-card" data-listing="${l.id}">
    <div class="mini-art r-${card.rarity}">${artSvg(card)}</div>
    <div class="listing-copy">
      <strong>${card.name}</strong>
      <small>${opt.label} · listed at <b>${fmt(l.price)}</b> <span class="listing-delta">(${l.price >= l.marketAtList ? '+' : ''}${fmt(l.price - l.marketAtList)} vs listing-day market)</span></small>
      <div class="listing-progress"><i class="js-listing-fill" style="width:${pct}%"></i></div>
      <small class="js-listing-eta" data-eta="${l.sellAt}">Buyer interest building…</small>
    </div>
    <button class="btn btn-ghost btn-xs" data-action="cancel-listing" data-id="${l.id}">Cancel</button>
  </div>`;
}

function marketItem(card, i) {
  const m = state.market[card.id];
  const diff = m.price - m.prev;
  const pct = m.prev ? (diff / m.prev) * 100 : 0;
  const trend = diff > 0 ? 'up' : diff < 0 ? 'down' : 'flat';
  const count = countOf(card.id);
  const owned = count > 0;
  const afford = state.cash >= m.price;
  let action;
  if (owned) action = `<span class="owned-tag">${icon('check')} In binder${count > 1 ? ` · ×${count}` : ''}</span>`;
  else if (card.exclusive) action = `<span class="market-locked">${icon('moon')} Night Market only</span>`;
  else if (!afford) action = `<button class="btn btn-buy-single" disabled>${icon('lock')} Need ${fmt(m.price - state.cash)} more</button>`;
  else action = `<button class="btn btn-buy-single" data-action="buy-npc" data-id="${card.id}">${icon('cart')} Buy now</button>`;
  return `<article class="market-item trend-${trend} ${owned ? 'is-owned' : ''} ${card.exclusive ? 'is-exclusive' : ''}" style="--i:${Math.min(i, 14)}" data-card="${card.id}">
    <button class="market-art-btn" data-action="view-card" data-id="${card.id}" aria-label="Inspect ${card.name}">
      <div class="mini-art r-${card.rarity}">${artSvg(card)}</div>
    </button>
    <div class="market-main">
      <div class="market-chips">${rchip(card.rarity)}${card.exclusive ? `<span class="r-chip exclusive">${icon('moon')} Exclusive</span>` : ''}</div>
      <strong class="market-name">${card.name}</strong>
      <span class="market-sub">${card.num} · ${card.element} ${card.tribe}</span>
      ${count > 1 ? `<span class="market-own-note">You hold ×${count} — list a spare from your Binder.</span>` : ''}
    </div>
    <div class="market-chart">
      <span class="trend-chip ${trend}">${trend === 'up' ? '▲' : trend === 'down' ? '▼' : '•'} ${Math.abs(pct).toFixed(1)}%</span>
      ${sparkline(m.hist, { width: 96, height: 32, color: trend === 'down' ? '#ff7b8a' : trend === 'up' ? '#73efb0' : '#9aa6bd' })}
    </div>
    <div class="market-buy">
      <div class="market-price">${fmt(m.price)}<small>${diff === 0 ? 'no change' : `${diff > 0 ? '+' : '−'}${fmt(Math.abs(diff))} this tick`}</small></div>
      ${action}
    </div>
  </article>`;
}

function tradesMain() {
  const boardFull = state.offers.length >= 4;
  return `<div class="trades-wrap">
    <div class="trades-banner">
      <div class="trades-banner-copy"><span class="eyebrow">${icon('swap')} Collector offers</span><h3>They've seen your binder. They want a card.</h3><p>Offers arrive every ~25 seconds and expire on their own. You can trade away your last copy — the binder keeps the discovery, but the card leaves your hand.</p></div>
      <div class="trades-arrival">${boardFull ? `<span class="arrival-dot"></span><div><b>Board full</b><small>Accept or decline an offer to free a slot</small></div>` : `<span class="arrival-dot"></span><div><b>Next collector in <span data-countdown="${state.nextOfferAt}">…</span></b><small>Up to 4 offers at once</small></div>`}</div>
    </div>
    ${state.offers.length ? `<div class="offer-grid">${state.offers.map(offerCard).join('')}</div>` : `<div class="empty-filter">
      <div class="empty-filter-ico">${icon('swap')}</div>
      <h3>No offers on the table</h3>
      <p>${CARDS.some(c => countOf(c.id) > 0) ? 'The collectors are counting their coins. Another one will knock shortly.' : 'Collectors only offer trades for cards in your binder. Rip a pack first, then come back.'}</p>
      <button class="btn btn-ghost btn-sm" data-action="tab" data-tab="${CARDS.some(c => countOf(c.id) > 0) ? 'market' : 'shop'}">${CARDS.some(c => countOf(c.id) > 0) ? `${icon('market')} Back to Live Market` : `${icon('bag')} Visit the shop`}</button>
    </div>`}
  </div>`;
}

function initials(name) {
  return name.replace(/["“”]/g, '').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
}

function offerCard(o) {
  const want = CARD_BY_ID[o.wantCardId];
  const val = offerValue(o), wantPrice = priceOf(want.id);
  const delta = val - wantPrice;
  const npc = state.market ? o.npc : o.npc;
  const have = countOf(want.id);
  const giveCards = o.give.cards.map(id => CARD_BY_ID[id]);
  const kindLine = o.kind === 'cards' ? `${giveCards.length} card${giveCards.length > 1 ? 's' : ''}` : o.kind === 'cash' ? 'Straight cash' : `${giveCards.length} card${giveCards.length > 1 ? 's' : ''} + cash`;
  return `<article class="offer-card" data-offer="${o.id}" style="--npc:${npc.color}">
    <div class="offer-head">
      <span class="npc-avatar">${initials(npc.name)}</span>
      <div class="offer-npc"><b>${npc.name}</b><small>${npc.role} · ${kindLine}</small></div>
      <span class="offer-timer">${icon('clock')} <span data-countdown="${o.expiresAt}">…</span></span>
    </div>
    <div class="offer-body">
      <div class="offer-side offer-want">
        <span class="side-label">THEY WANT YOUR</span>
        <div class="offer-mini">${renderCard(want)}</div>
        <div class="offer-side-copy"><b>${want.name}</b><small>You hold ×${have} · market ${fmt(wantPrice)}</small></div>
      </div>
      <div class="offer-swap">
        <span class="swap-ico">${icon('swap')}</span>
        <span class="value-delta ${delta >= 0 ? 'good' : 'bad'}">${delta >= 0 ? '+' : '−'}${fmt(Math.abs(delta))} ${delta >= 0 ? 'in your favour' : 'on the table'}</span>
      </div>
      <div class="offer-side offer-give">
        <span class="side-label">THEY OFFER</span>
        <div class="offer-give-row">
          ${giveCards.length ? `<div class="offer-give-cards">${giveCards.map(c => `<div class="offer-mini">${renderCard(c)}</div>`).join('')}</div>` : ''}
          ${o.give.cash > 0 ? `<span class="cash-chip">${icon('coin')} ${fmt(o.give.cash)}</span>` : ''}
        </div>
        <small class="offer-give-note">${giveCards.map(c => RARITIES[c.rarity].label).join(' + ') || 'Cash'}${giveCards.length && o.give.cash > 0 ? ' + ' : ''}${o.give.cash > 0 ? 'cash' : ''} · total value ${fmt(val)}</small>
      </div>
    </div>
    <div class="offer-foot">
      <span class="offer-foot-note">${icon('info')} ${have <= 1 ? 'Last copy — trading it empties this slot.' : `You have ${have} copies.`}</span>
      <div class="offer-actions">
        <button class="btn btn-ghost btn-sm" data-action="decline-offer" data-id="${o.id}">Decline</button>
        <button class="btn btn-primary btn-sm" data-action="accept-offer" data-id="${o.id}">${icon('check')} Accept trade</button>
      </div>
    </div>
  </article>`;
}

// ── NIGHT MARKET ──────────────────────────────────────────────────────────
export function renderNight() {
  const stock = state.vendor.stock;
  return `<section class="tab-view night-view">
    <div class="page-head night-head">
      <div class="page-title">
        <span class="eyebrow">${icon('moon')} After dark · open late</span>
        <h2>The Night Market</h2>
        <p>Lantern-lit stalls, questionable maths, and boxes that hum. Everything here is ungraded and nothing is refundable.</p>
      </div>
      <div class="night-meta">
        <div class="junk-jar">
          <span class="junk-ico">${icon('box')}</span>
          <div><span class="stat-label">Cabinet of Regrets</span><b>${state.junk.length} curio${state.junk.length === 1 ? '' : 's'}</b><small>Certified junk · sentimental value only</small></div>
        </div>
      </div>
    </div>
    <div class="vendor-grid">
      ${BOX_ORDER.map((id, i) => vendorCard(id, i)).join('')}
    </div>
    <div class="section-head stall-head">
      <div>
        <span class="eyebrow">Flea market singles</span>
        <h3>Ungraded Card Stall</h3>
        <p class="section-note">Six loose cards from the three stalls. One is always a vendor exclusive. Steals vanish when the stalls restock.</p>
      </div>
      <div class="restock-tag">${icon('refresh')} Stalls restock in <b data-countdown="${state.vendor.restockAt}">…</b></div>
    </div>
    ${stock.length ? `<div class="stalls-grid">${stock.map(stockCard).join('')}</div>` : `<div class="empty-filter"><div class="empty-filter-ico">${icon('moon')}</div><h3>The stalls are sold out</h3><p>Even night markets run dry. New stock arrives at the next restock bell.</p></div>`}
    <details class="night-fineprint">
      <summary>Night Market rules & fine print</summary>
      <div class="fineprint-body">
        <p><b>Mystery boxes are gambles.</b> Each box can hold junk, cash, sealed packs, or cards. Vendor-exclusive cards never appear in shop packs — only in boxes and the occasional stall single.</p>
        <p><b>Stall singles</b> are priced against the live market: <span class="stock-label steal">Steal</span> is at least 7% under market, <span class="stock-label fair">Fair</span> is within 8%, and <span class="stock-label steep">Steep</span> is more than 8% over. You can only buy a stall single if it isn't already in your hand.</p>
        <p><b>No refunds, no exchanges, no witnesses.</b> Madame Nyx insisted we include that last part.</p>
      </div>
    </details>
  </section>`;
}

function vendorCard(boxId, i) {
  const box = BOXES[boxId], vendor = VENDORS[box.vendor];
  const afford = state.cash >= box.price;
  return `<article class="vendor-card vendor-${vendor.id}" style="--vcolor:${vendor.color};--vcolor2:${vendor.color2};--i:${i}">
    <div class="vendor-head">
      <div class="vendor-avatar">${vendorAvatar(vendor.id)}</div>
      <div class="vendor-id"><span class="stall-name">${vendor.stall}</span><b>${vendor.name}</b><small>${vendor.species} · “${vendor.quote}”</small></div>
    </div>
    <div class="vendor-box-stage">
      ${boxArt(boxId)}
      <span class="box-tier">BOX ${box.tier}</span>
    </div>
    <div class="vendor-box-info">
      <h3>${box.name}</h3>
      <p class="vendor-tagline">“${box.tagline}”</p>
      <p class="vendor-blurb">${box.blurb}</p>
      <div class="box-highlights">${box.highlights.map(h => `<span>${icon('sparkle')}${h}</span>`).join('')}</div>
      <details class="odds-details">
        <summary>Peek at the odds</summary>
        <ul>${box.odds.map(([label, pct]) => `<li><span>${label}</span><b>${pct}%</b></li>`).join('')}</ul>
      </details>
      <button class="btn btn-box" data-action="buy-box" data-box="${boxId}" ${afford ? '' : 'disabled'}>
        ${afford ? `${icon('box')} Buy & open · ${fmt(box.price)}` : `${icon('lock')} Need ${fmt(box.price - state.cash)} more`}
      </button>
    </div>
  </article>`;
}

function stockCard(item) {
  const card = CARD_BY_ID[item.cardId], vendor = VENDORS[item.vendorId];
  const owned = countOf(card.id) > 0;
  const afford = state.cash >= item.price;
  const diff = ((item.price - priceOf(card.id)) / priceOf(card.id)) * 100;
  return `<article class="stock-card" style="--vcolor:${vendor.color}">
    <div class="stock-art">
      <div class="mini-art r-${card.rarity}">${artSvg(card)}</div>
      <span class="stock-label ${item.label.toLowerCase()}">${item.label}</span>
      ${card.exclusive ? `<span class="stock-excl">EXCLUSIVE</span>` : ''}
    </div>
    <div class="stock-info">
      <span class="stock-vendor">${vendor.stall}</span>
      <b class="stock-name">${card.name}</b>
      <div class="stock-tags">${rchip(card.rarity)}<span class="stock-cond">${item.condition}</span></div>
      <div class="stock-price-row">
        <div class="stock-price"><b>${fmt(item.price)}</b><small>market ${fmt(priceOf(card.id))} (${diff >= 0 ? '+' : '−'}${Math.abs(Math.round(diff))}%)</small></div>
        ${owned ? `<span class="owned-tag">${icon('check')} In binder</span>` : `<button class="btn btn-primary btn-sm" data-action="buy-stock" data-id="${item.id}" ${afford ? '' : 'disabled'}>${afford ? `${icon('cart')} Buy` : `Need ${fmt(item.price - state.cash)}`}</button>`}
      </div>
    </div>
  </article>`;
}

// ── QUESTS & ACHIEVEMENTS ─────────────────────────────────────────────────
export function renderQuests() {
  const quests = state.quests.map(questProgress).filter(Boolean);
  const achs = ACHIEVEMENTS.map(achievementStatus);
  const readyAch = achs.filter(a => a.ready);
  const claimedAch = achs.filter(a => a.claimed);
  const lockedAch = achs.filter(a => !a.ready && !a.claimed);
  const readyQuests = claimableQuests();
  const claimableCash = readyQuests.reduce((n, q) => n + q.reward, 0) + readyAch.reduce((n, a) => n + a.def.cash, 0);
  const ordered = [...readyAch, ...lockedAch, ...claimedAch];
  const totalClaimable = claimableTotal();
  return `<section class="tab-view quests-view">
    <div class="page-head quests-head">
      <div class="page-title">
        <span class="eyebrow">${icon('quest')} Journey · Quests & Achievements</span>
        <h2>Quests & <span class="muted-serif">Achievements</span></h2>
        <p>Finish rotating quests and hit permanent milestones to earn coin and XP. Claim rewards right here — every completed quest is replaced by a fresh one.</p>
      </div>
      <div class="stat-row quests-stats">
        <div class="stat-card quests-claim-card ${totalClaimable ? 'has-ready' : ''}">
          <span class="stat-label">Ready to claim</span>
          <b class="stat-mid">${totalClaimable}</b>
          <small>${fmt(claimableCash)} waiting in rewards</small>
        </div>
        <div class="stat-card">
          <span class="stat-label">Achievements</span>
          <b class="stat-mid">${claimedAchievementCount()}<small>/${ACHIEVEMENTS.length}</small></b>
          <small>${readyAch.length} ready · ${lockedAch.length} to unlock</small>
        </div>
        <div class="stat-card">
          <span class="stat-label">Quests completed</span>
          <b class="stat-mid">${state.stats.questsClaimed || 0}</b>
          <small>Unlimited rotating quests</small>
        </div>
      </div>
    </div>

    <section class="quest-panel">
      <div class="section-head quest-section-head">
        <div>
          <span class="eyebrow">${icon('bolt')} Rotating quests</span>
          <h3>Active quests</h3>
        </div>
        <p class="section-note">Three quests at a time. Claim a reward the moment its bar fills — a new quest takes its slot immediately.</p>
      </div>
      <div class="quest-grid">
        ${quests.map((q, i) => questCard(q, i)).join('')}
      </div>
    </section>

    <section class="ach-panel">
      <div class="section-head quest-section-head">
        <div>
          <span class="eyebrow">${icon('trophy')} Permanent milestones</span>
          <h3>Achievements</h3>
        </div>
        <p class="section-note">${claimedAchievementCount()} of ${ACHIEVEMENTS.length} claimed. Unlocked achievements wait here until you collect their coin reward.</p>
      </div>
      <div class="ach-grid">
        ${ordered.map((a, i) => achCard(a, i)).join('')}
      </div>
    </section>
  </section>`;
}

function questCard(p, i) {
  return `<article class="quest-card ${p.done ? 'is-done' : ''}" style="--i:${i}">
    <div class="quest-top">
      <span class="quest-ico">${icon(p.def.icon)}</span>
      <div class="quest-copy"><strong>${p.def.title}</strong><small>${p.def.desc}</small></div>
      <span class="quest-progress-num">${p.current}<small>/${p.target}</small></span>
    </div>
    <div class="quest-bar"><i style="width:${p.pct}%"></i></div>
    <div class="quest-foot">
      <div class="quest-rewards"><span class="reward-cash">${icon('coin')} ${fmt(p.reward)}</span><span class="reward-xp">${icon('bolt')} ${p.xp} XP</span></div>
      ${p.done
        ? `<button class="btn btn-gold btn-sm quest-claim" data-action="claim-quest" data-id="${p.quest.id}">${icon('sparkle')} Claim reward</button>`
        : `<span class="quest-status">${icon('clock')} In progress</span>`}
    </div>
  </article>`;
}

function achCard(a, i) {
  const { def, claimed, ready } = a;
  return `<article class="ach-card ${claimed ? 'is-claimed' : ready ? 'is-ready' : 'is-locked'}" style="--i:${Math.min(i, 12)}">
    <div class="ach-top">
      <span class="ach-ico">${claimed ? icon('check') : icon(def.icon)}</span>
      <div class="ach-copy"><strong>${def.name}</strong><small>${def.desc}</small></div>
    </div>
    <div class="ach-foot">
      <div class="quest-rewards"><span class="reward-cash">${icon('coin')} ${fmt(def.cash)}</span>${def.xp ? `<span class="reward-xp">${icon('bolt')} ${def.xp} XP</span>` : ''}</div>
      ${claimed
        ? `<span class="ach-status claimed">${icon('check')} Claimed</span>`
        : ready
          ? `<button class="btn btn-gold btn-xs ach-claim" data-action="claim-achievement" data-id="${def.id}">${icon('gift')} Claim</button>`
          : `<span class="ach-status locked">${icon('lock')} Locked</span>`}
    </div>
  </article>`;
}
