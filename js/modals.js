// Modal templates. Interactivity is handled in app.js.
import { CARDS, CARD_BY_ID, RARITIES, PACKS, BOXES, PACK_ELIGIBLE, RARITY_ORDER, packSecretChance } from './data.js';
import { state, fmt, priceOf, countOf, seenOf, quickSellTotal, LISTING_OPTIONS, quickSellOneAmount } from './core.js';
import { icon, renderCard, silhouetteCard, packArt, boxArt, sparkline, vendorAvatar } from './art.js';
import { rchip } from './views.js';
import { esc } from './fx.js';

function modalHead(eyebrow, title, sub = '') {
  return `<header class="modal-head"><span class="eyebrow">${eyebrow}</span><h2>${title}</h2>${sub ? `<p>${sub}</p>` : ''}</header>`;
}

export function cardModal(cardId) {
  const card = CARD_BY_ID[cardId];
  const seen = seenOf(cardId), count = countOf(cardId), price = priceOf(cardId);
  const m = state.market[cardId];
  const diff = m.price - m.prev, pct = m.prev ? (diff / m.prev) * 100 : 0;
  const up = diff > 0, down = diff < 0;
  const r = RARITIES[card.rarity];
  const quick = quickSellOneAmount(cardId);
  const packsWith = PACK_ELIGIBLE.some(c => c.id === cardId);
  let actions = '';
  let missingInfo = '';
  if (seen) {
    actions = `
      ${count > 1 ? `<button class="btn btn-primary" data-action="open-list" data-id="${cardId}">${icon('tag')} List a duplicate for sale</button>` : ''}
      ${count > 0 ? `<button class="btn btn-sell" data-action="quick-sell-one" data-id="${cardId}">${icon('coin')} Quick-sell one copy · +${fmt(quick)}</button>` : ''}
      ${count === 0 && !card.exclusive ? `<button class="btn btn-primary" data-action="buy-npc-modal" data-id="${cardId}" ${state.cash < price ? 'disabled' : ''}>${state.cash < price ? `${icon('lock')} Need ${fmt(price - state.cash)} more` : `${icon('cart')} Buy a copy · ${fmt(price)}`}</button>` : ''}
      ${count === 0 && card.exclusive ? `<button class="btn btn-primary" data-action="goto-night">${icon('moon')} Hunt it at the Night Market</button>` : ''}`;
    missingInfo = count === 0
      ? `<div class="detail-callout">${icon('info')} You discovered this card but hold zero copies. The binder keeps the discovery; buy or pull another to trade or sell it.</div>`
      : count === 1
        ? `<div class="detail-callout">${icon('info')} You only have one copy. Listing requires a duplicate — keep it or quick-sell this copy for ${fmt(quick)}.</div>`
        : `<div class="detail-callout good">${icon('tag')} You hold ×${count}. List a spare at 90%, 100%, or 118% of live market value.</div>`;
  } else {
    if (card.exclusive) {
      missingInfo = `<div class="detail-callout rare">${icon('moon')} <div><b>Night Market exclusive.</b> ${esc(card.name)} never appears in shop packs. Find it inside mystery boxes or as an occasional ungraded stall single at the Night Market.</div></div>`;
      actions = `<button class="btn btn-primary" data-action="goto-night">${icon('moon')} Take me to the Night Market</button>`;
    } else {
      missingInfo = `<div class="detail-callout">${icon('sparkle')} <div><b>Not discovered yet.</b> Available in the Shop's packs — or buy this single directly from an NPC seller on the Trade Market.</div></div>`;
      actions = `<button class="btn btn-primary" data-action="buy-npc-modal" data-id="${cardId}" ${state.cash < price ? 'disabled' : ''}>${state.cash < price ? `${icon('lock')} Need ${fmt(price - state.cash)} more` : `${icon('cart')} Buy from Trade Market · ${fmt(price)}`}</button>`;
    }
  }
  const visual = seen ? renderCard(card) : silhouetteCard(card);
  const trendCls = up ? 'up' : down ? 'down' : 'flat';
  return `<div class="card-modal r-${card.rarity}">
    <div class="card-modal-visual">
      <div class="modal-glow"></div>
      <div class="modal-card-big">${visual}</div>
      <div class="modal-card-meta">${rchip(card.rarity)}<span>${card.num} / ${CARDS.length}</span>${card.exclusive ? '<span class="r-chip exclusive">Vendor exclusive</span>' : ''}</div>
    </div>
    <div class="card-modal-info">
      <span class="eyebrow">${seen ? `${card.element} · ${card.tribe}` : 'Undiscovered card'}</span>
      <h2>${seen ? card.name : '???'}</h2>
      <p class="modal-epithet">${seen ? `“${card.epithet}”` : `A ${r.label} card hides here. Its silhouette is all the Archive could recover.`}</p>
      ${seen ? `<div class="detail-ability"><b>${card.ability.name}.</b> ${card.ability.text}</div><p class="detail-flavor">${card.flavor}</p>` : ''}
      <div class="detail-stats">
        <div><span>Market price</span><b>${fmt(price)}</b></div>
        <div><span>This tick</span><b class="trend-text ${trendCls}">${up ? '▲' : down ? '▼' : '•'} ${Math.abs(pct).toFixed(1)}%</b></div>
        <div><span>In your hand</span><b>${count > 0 ? `×${count}` : '0'}</b></div>
        <div><span>Rarity</span><b class="rar-text r-${card.rarity}">${r.label}</b></div>
      </div>
      <div class="detail-chart">${sparkline(m.hist, { width: 320, height: 46, color: down ? '#ff7b8a' : '#73efb0' })}</div>
      ${missingInfo}
      <div class="modal-actions">${actions}</div>
      ${seen ? `<div class="detail-foot">Packs containing this card: ${packsWith ? `all ${Object.keys(PACKS).length} shop packs` : 'none — vendor exclusive'}.</div>` : ''}
    </div>
  </div>`;
}

export function listModal(cardId) {
  const card = CARD_BY_ID[cardId], market = priceOf(cardId), have = countOf(cardId);
  return `<div class="list-modal">
    ${modalHead(`${icon('tag')} Your stall`, 'List a duplicate', `You hold ×${have} of ${esc(card.name)}. Listing reserves one copy until it sells or you cancel.`)}
    <div class="list-card-row">
      <div class="list-mini">${renderCard(card)}</div>
      <div class="list-current"><span>Live market price</span><b>${fmt(market)}</b><small class="trend-text ${market >= state.market[cardId].prev ? 'up' : 'down'}">Last tick ${market >= state.market[cardId].prev ? '▲' : '▼'} ${fmt(Math.abs(market - state.market[cardId].prev))}</small><small>Prices keep moving while your listing waits. Your sale price is locked in.</small></div>
    </div>
    <div class="list-options">
      ${LISTING_OPTIONS.map((opt, i) => {
        const price = Math.max(1, Math.round(market * opt.mult));
        const eta = Math.round(((opt.min + opt.max) / 2) / 1000);
        const multLabel = opt.mult === 1 ? 'Market rate' : `${opt.mult < 1 ? '−' : '+'}${Math.round(Math.abs(opt.mult - 1) * 100)}%`;
        return `<button class="list-option ${i === 1 ? 'recommended' : ''}" data-action="confirm-list" data-id="${cardId}" data-opt="${opt.key}">
          ${i === 1 ? '<span class="rec-tag">Most popular</span>' : ''}
          <span class="list-opt-top"><b>${opt.label}</b><span class="mult-tag">${multLabel}</span></span>
          <span class="list-opt-price">${fmt(price)}</span>
          <span class="list-opt-meta">${icon('clock')} sells in ~${eta}s · ${opt.note}</span>
          <span class="list-opt-cta">List at this price ${icon('arrow')}</span>
        </button>`;
      }).join('')}
    </div>
    <div class="modal-foot-row"><span class="modal-foot-note">${icon('info')} No listing fees. If you cancel before a buyer bites, the card returns to your hand.</span><button class="btn btn-ghost btn-sm" data-action="view-card" data-id="${cardId}">${icon('arrowLeft')} Back to card</button></div>
  </div>`;
}

export function quickSellModal() {
  const { total, count } = quickSellTotal();
  return `<div class="confirm-modal">
    <div class="confirm-ico">${icon('coin')}</div>
    ${modalHead('Binder cleanup', `Quick-sell ${count} duplicate${count === 1 ? '' : 's'}?`, 'You keep one copy of every card. Extras are sold at 65% of live market value — no waiting for buyers.')}
    <div class="confirm-total"><span>You'll receive</span><b>${fmt(total)}</b><small>${count} duplicate${count === 1 ? '' : 's'} · prices are live</small></div>
    <div class="confirm-note">${icon('info')} You can get more by listing duplicates on the Trade Market or trading them to collectors.</div>
    <div class="modal-actions center">
      <button class="btn btn-ghost" data-action="modal-close">Cancel</button>
      <button class="btn btn-sell btn-lg" data-action="confirm-quicksell">${icon('coin')} Sell ${count} for ${fmt(total)}</button>
    </div>
  </div>`;
}

export function helpModal() {
  const steps = [
    ['bag', 'Buy packs', `Seven pack tiers — from the budget Spark Pack up to the 10-card Mythic Pack and the 12-card Eclipse Pack, both with a guaranteed Ultra Rare+ and huge Secret Holo odds. Buy & rip takes you straight to the tearing table.`],
    ['cards', 'Rip & flip', 'Swipe across a pack (or click it) to tear it open, then flip each card — revealed cards swipe down from top to bottom as they turn face-up. Rarer cards bring bigger confetti and payouts.'],
    ['binder', 'Fill the binder', 'Undiscovered cards show as silhouettes. Claim three rotating bounties and one-time Discovery Vault milestones as your collection grows.'],
    ['quest', 'Complete quests & achievements', 'Rotating quests and permanent achievements pay out coin and XP on the Quests tab. Claim rewards whenever they are ready.'],
    ['market', 'Work the market', 'Prices tick every few seconds. Buy missing singles, list duplicates at your price, and accept or decline NPC collector offers.'],
    ['moon', 'Risk the Night Market', 'Six mystery boxes hold junk, cash, packs, or cards — the Opal, Platinum and Eclipse boxes carry the biggest prizes. Vendor-exclusive cards only show up after dark.'],
  ];
  return `<div class="help-modal">
    ${modalHead('Field guide', 'How to hunt', 'Start with $500. Everything else is instinct, nerve, and a little luck.')}
    <div class="help-steps">
      ${steps.map(([ico, title, text], i) => `<div class="help-step"><span class="help-num">0${i + 1}</span><span class="help-ico">${icon(ico)}</span><div><b>${title}</b><p>${text}</p></div></div>`).join('')}
    </div>
    <div class="help-rules">
      <span>${icon('coin')} Quick-sell pays <b>65%</b> of live market value</span>
      <span>${icon('bolt')} Level-ups grant <b>bonus cash</b></span>
      <span>${icon('sparkle')} Your progress <b>saves automatically</b> in this browser</span>
      <span>${icon('lock')} Bounties never target cards you already hold</span>
      <span>${icon('sparkle')} Free <b>Lumen Blessing</b> more than doubles Rare+ odds and guarantees SR+ on blessed rips; the <b>Spark meter</b> guarantees SR+ on a full charge</span>
      <span>${icon('gift')} <b>Discovery Vault</b> milestones pay cash, XP and sealed packs as your binder fills</span>
      <span>${icon('quest')} Quests & achievements pay <b>extra coin</b> — check the Quests tab</span>
    </div>
    <div class="modal-foot-row">
      <button class="btn btn-danger-ghost btn-sm" data-action="reset-ask">${icon('trash')} Reset progress</button>
      <button class="btn btn-primary" data-action="modal-close">${icon('check')} Got it — let's hunt</button>
    </div>
  </div>`;
}

export function resetModal() {
  return `<div class="confirm-modal">
    <div class="confirm-ico danger">${icon('trash')}</div>
    ${modalHead('Start over', 'Wipe your save?', 'This erases your cash, cards, binder discoveries, quests, achievements, bounties, listings and Night Market curios. There is no undo.')}
    <div class="confirm-note danger">${icon('info')} You will restart with <b>$500</b> and an empty binder.</div>
    <div class="modal-actions center">
      <button class="btn btn-ghost" data-action="modal-close">Keep my binder</button>
      <button class="btn btn-danger" data-action="reset-confirm">${icon('trash')} Yes, reset everything</button>
    </div>
  </div>`;
}

export function boxOpeningHTML(boxId) {
  const box = BOXES[boxId];
  return `<div class="box-reveal-modal opening" data-box-modal="${boxId}">
    <div class="box-reveal-stage">
      <div class="box-stage-rings"></div>
      <div class="box-open-anim">${boxArt(boxId)}</div>
      <span class="eyebrow">${VENDOR_STALL(box.vendor)}</span>
      <h2 class="box-reveal-title">Shaking the box…</h2>
      <p class="box-reveal-sub">Something inside is definitely moving. Probably.</p>
    </div>
  </div>`;
}
function VENDOR_STALL(id) {
  return { mags: "Mags' Copper Cart", zolt: "Zolt's Golden Emporium", nyx: "Nyx's Veiled Bazaar" }[id] || 'Night Market';
}

export function boxResultHTML(res) {
  const { box, rolled } = res;
  const canAgain = state.cash >= box.price;
  let body = '';
  let title = '';
  let sub = '';
  let primary = '';
  let ghost = '';
  if (rolled.kind === 'card') {
    const card = res.card;
    const rarity = card.rarity;
    title = res.isNew ? 'A new discovery!' : 'Another one for the pile!';
    sub = `${RARITIES[rarity].label}${card.exclusive ? ' · Vendor exclusive' : ''} · market value ${fmt(priceOf(card.id))}`;
    body = `<div class="box-result-card-wrap glow-${rarity}">
      <div class="result-sparks">${icon('sparkle')}${icon('sparkle')}${icon('sparkle')}</div>
      <div class="result-card-big">${renderCard(card)}</div>
      <div class="result-tags">${rchip(rarity)}${card.exclusive ? '<span class="r-chip exclusive">Vendor exclusive</span>' : ''}${res.isNew ? '<span class="new-badge">NEW</span>' : '<span class="dup-badge">DUPLICATE</span>'}</div>
      <b class="result-name">${card.name}</b>
    </div>`;
    primary = `<button class="btn btn-primary" data-action="modal-close">${icon('check')} Add to binder</button>`;
    ghost = canAgain ? `<button class="btn btn-ghost" data-action="buy-box-again" data-box="${box.id}">${icon('box')} Open another · ${fmt(box.price)}</button>` : `<button class="btn btn-ghost" data-action="modal-close">Close</button>`;
  } else if (rolled.kind === 'pack') {
    const cfg = PACKS[rolled.tier];
    const glow = rolled.tier === 'eclipse' ? 'sh' : ['mythic', 'celestial', 'vintage'].includes(rolled.tier) ? 'ur' : rolled.tier === 'premium' ? 'sr' : 'rare';
    title = 'A sealed pack!';
    sub = `${cfg.name} · ${cfg.series} · added to your stash`;
    body = `<div class="box-result-pack-wrap glow-${glow}">
      <div class="result-pack-big">${packArt(rolled.tier)}</div>
      <div class="result-tags"><span class="tier-chip">${cfg.series}</span><span class="new-badge">SEALED</span></div>
      <b class="result-name">${cfg.name}</b>
      <p class="result-desc">${cfg.cards} cards · ${cfg.guaranteeLabel} · Secret Holo chance ${(packSecretChance(cfg) * 100).toFixed(1)}%</p>
    </div>`;
    primary = `<button class="btn btn-primary" data-action="rip-pack-from-modal" data-tier="${rolled.tier}">${icon('cards')} Rip it now</button>`;
    ghost = `<button class="btn btn-ghost" data-action="modal-close">Later — back to the market</button>`;
  } else if (rolled.kind === 'cash') {
    title = 'Cold, hard cash!';
    sub = `${box.name} pays out ${fmt(rolled.amount)}`;
    body = `<div class="box-result-cash">
      <div class="cash-fan"><span>${icon('coin')}</span><span>${icon('coin')}</span><span>${icon('coin')}</span><span>${icon('coin')}</span><span>${icon('coin')}</span></div>
      <b class="cash-big">+${fmt(rolled.amount)}</b>
      <p class="result-desc">Already added to your wallet. No sock, no catch.</p>
    </div>`;
    primary = canAgain ? `<button class="btn btn-primary" data-action="buy-box-again" data-box="${box.id}">${icon('box')} Open another · ${fmt(box.price)}</button>` : `<button class="btn btn-primary" data-action="modal-close">${icon('check')} Nice</button>`;
    ghost = `<button class="btn btn-ghost" data-action="modal-close">Close</button>`;
  } else {
    title = 'Certified junk.';
    sub = `${box.name} delivers disappointment with style`;
    body = `<div class="box-result-junk">
      <div class="junk-art"><span class="junk-q">?</span><span class="junk-stamp">CERTIFIED JUNK</span></div>
      <b class="junk-name">${esc(rolled.name)}</b>
      <p class="result-desc">Worth $0. Added to your Cabinet of Regrets, where it will be loved unconditionally.</p>
    </div>`;
    primary = canAgain ? `<button class="btn btn-ghost" data-action="buy-box-again" data-box="${box.id}">${icon('box')} Try another · ${fmt(box.price)}</button>` : `<button class="btn btn-primary" data-action="modal-close">${icon('check')} Ah well</button>`;
    ghost = canAgain ? `<button class="btn btn-primary" data-action="modal-close">Close</button>` : `<button class="btn btn-ghost" data-action="modal-close">Close</button>`;
  }
  return `<div class="box-reveal-modal result kind-${rolled.kind}" data-box-modal="${box.id}">
    <div class="box-reveal-stage">
      <span class="eyebrow">${VENDOR_STALL(box.vendor)} · ${box.name}</span>
      <h2 class="box-reveal-title">${title}</h2>
      <p class="box-reveal-sub">${sub}</p>
      <div class="box-result-body">${body}</div>
      <div class="box-result-actions">${ghost}${primary}</div>
    </div>
  </div>`;
}
