/* ============================================================
   ASTRAL FRACTURE — UI Layer
   Render kartu, papan, gauge, animasi, input pemain, Codex.
   ============================================================ */
(function () {
  const G = AstralGame;
  const A = AstralAudio;
  const Art = AstralArt;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const ui = {
    selectedUid: null, mode: null, pending: null, attack: null,
    busy: false, seen: new Set(), logLen: 0, started: false,
    codexTab: 'lore', bannerQueue: [], bannerBusy: false, resultTimer: null,
    session: 0, hoverCapable: false, previewTimer: null, resultShown: false,
  };
  let state = null;

  /* ============================================================
     HELPERS
     ============================================================ */
  const KW_RE = /\b(Fracture|Awaken|Seal|Discard|discard|Draw|draw|damage|heal|Bulwark|Riftstep|Hymn|Link|Aether|Vitality|Rift Burn)\b/g;
  function rich(text) {
    return esc(text).replace(KW_RE, '<span class="kw">$1</span>');
  }
  function other(side) { return side === 'player' ? 'ai' : 'player'; }
  function selectedHand() {
    if (!ui.selectedUid) return null;
    return state.players.player.hand.find((c) => c.uid === ui.selectedUid) || null;
  }
  function sideLabel(side) { return side === 'player' ? 'Kamu' : 'Herald'; }

  let toastTimer = null;
  function toast(msg) {
    let el = $('#toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'toast';
      el.className = 'toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  }

  /* ============================================================
     CARD MARKUP
     ============================================================ */
  function cardFaceHTML(inst, opts) {
    opts = opts || {};
    const d = inst.def;
    const compact = opts.context === 'compact';
    const r = AF.RARITIES[d.rarity];
    const t = AF.TYPES[d.type];
    const costShown = opts.costOverride != null ? opts.costOverride : d.cost;
    let statsHTML = '';
    if (d.type === 'entity') {
      const s = G.stat(inst), rem = G.remainingHp(inst);
      const atkCls = s.atk > d.atk ? ' buffed' : s.atk < d.atk ? ' debuffed' : '';
      const hpCls = s.hp > d.hp ? ' buffed' : s.hp < d.hp ? ' debuffed' : '';
      statsHTML = `<div class="card-stats"><div class="stat atk${atkCls}" title="Attack">${s.atk}</div><div class="stat hp${hpCls}" title="Vitality tersisa / maksimum">${rem}</div></div>`;
    }
    const awakenHTML = d.awaken
      ? `<div class="card-awaken"><span class="aw-label">✦ Awaken</span>${rich(d.awaken)}</div>` : '';
    const flavorHTML = ((opts.context === 'preview' || opts.context === 'codex') && d.flavor) ? `<div class="card-flavor">“${esc(d.flavor)}”</div>` : '';
    const bodyExtra = (d.type === 'entity') ? ' has-stats' : '';
    return `<article class="card rarity-${d.rarity} type-${d.type}${compact ? ' compact' : ''}${opts.extraClass ? ' ' + opts.extraClass : ''}" data-uid="${inst.uid}"${opts.style ? ` style="${opts.style}"` : ''}>
      <div class="card-art">${Art.cardArt(d)}</div>
      <div class="cost" title="Biaya Aether">${costShown}</div>
      <div class="type-glyph" title="${esc(t.name)} — ${esc(t.desc)}">${t.glyph}</div>
      <h3 class="card-name">${esc(d.name)}</h3>
      <div class="card-meta">${esc(d.rarity === 'sovereign' ? 'Astral Sovereign' : r.name)} · ${t.name}</div>
      <div class="card-body${bodyExtra}">
        <p class="card-text">${rich(d.text)}</p>
        ${flavorHTML}
        ${awakenHTML}
      </div>
      ${statsHTML}
      <div class="card-inner"></div>
      <div class="holo"></div>
      ${inst.attachments && inst.attachments.length ? `<span class="attached-flag" hidden>${inst.attachments.map((a) => a.defId).join(',')}</span>` : ''}
    </article>`;
  }

  function backHTML(inst) {
    const sig = Art.sigil('#f2cf86', 'seal-' + inst.defId);
    return `<article class="card back" data-uid="${inst.uid}">
      <div class="card-inner">
        <div class="back-sigil">${sig}</div>
        <div class="back-label">SEALED</div>
        <div class="back-sub">${esc(inst.def.name)}<br>Awaken giliran berikutnya</div>
      </div>
      <div class="holo"></div>
    </article>`;
  }

  function echoGlyph(defId) {
    return { echoLast: '✦', whisper: '☾', litany: '≡', hollowChorus: '∿' }[defId] || '≈';
  }
  function echoName(defId) { return AF.CARDS[defId] ? AF.CARDS[defId].name : defId; }

  function boardSlotInner(side, lane) {
    const ent = state.players[side].lanes[lane];
    if (!ent) return '';
    if (ent.sealed) return `<div class="board-entity">${backHTML(ent)}</div>`;
    const echoes = ent.attachments.map((a) =>
      `<span class="echo-badge${a.def.curse ? ' curse' : ''}" title="${esc(echoName(a.defId))}">${echoGlyph(a.defId)}</span>`).join('');
    let status = '';
    if (G.hasFlag(ent, 'bulwark')) status += `<span class="status-badge bulwark" title="Bulwark: musuh harus menyerangnya lebih dulu">BULWARK</span>`;
    if (state.active === ent.owner && ent.ready && !state.over) status += `<span class="status-badge ready">SIAP</span>`;
    else if (state.active === ent.owner && !ent.ready && !state.over) status += `<span class="status-badge stunned">TIDUR</span>`;
    return `<div class="board-entity">
      ${cardFaceHTML(ent, { context: 'compact' })}
      ${echoes ? `<div class="echo-badges">${echoes}</div>` : ''}
      ${status ? `<div class="status-badges">${status}</div>` : ''}
    </div>`;
  }

  /* ============================================================
     RENDER: TOPBAR / GAUGE
     ============================================================ */
  const SEG_COLORS = [
    ['#a9f1ff', '#4f8cff', 'rgba(79,140,255,.6)'],
    ['#8fe9ff', '#5a7bff', 'rgba(90,123,255,.6)'],
    ['#7fb9ff', '#7a5cff', 'rgba(122,92,255,.6)'],
    ['#8fa8ff', '#8b5cf6', 'rgba(139,92,246,.6)'],
    ['#c9a2ff', '#8b5cf6', 'rgba(160,110,255,.65)'],
    ['#ffa8c8', '#ff4f8f', 'rgba(255,79,143,.65)'],
    ['#ff9ab8', '#ff3d7a', 'rgba(255,61,122,.65)'],
    ['#ffb36b', '#ff6a4f', 'rgba(255,106,79,.65)'],
    ['#ffe7a3', '#ffb347', 'rgba(255,179,71,.7)'],
    ['#fff0c2', '#ff4d6d', 'rgba(255,77,109,.8)'],
  ];
  const STEP_AT = [3, 6, 9];

  function renderGauge() {
    const f = state.fracture;
    const g = $('#gauge');
    $('#gaugeVal').textContent = `${f} / 10`;
    const track = $('#gaugeTrack');
    let html = '';
    for (let i = 0; i < 10; i++) {
      const at = i + 1;
      const on = f >= at;
      const isTh = STEP_AT.includes(at);
      const col = SEG_COLORS[i];
      const mark = (isTh || at === 10) ? `<span class="seg-mark">${at}</span>` : '';
      const cls = `gauge-seg${on ? ' on' : ''}${isTh ? ' th' : ''}${at === 10 ? ' th10' : ''}${on ? ' passed' : ''}`;
      const style = on ? ` style="--seg-a:${col[0]};--seg-b:${col[1]};--seg-glow:${col[2]}"` : '';
      html += `<div class="${cls}"${style} title="${at}${isTh ? ' — ambang kosmik' : ''}">${mark}</div>`;
    }
    track.innerHTML = html;
    g.classList.toggle('hot', f >= 7 && f < 9);
    g.classList.toggle('danger', f >= 9);
    g.style.setProperty('--gauge-glow', Math.min(1, 0.2 + f * 0.08));
    const next = AF.FRACTURE_STEPS.find((s) => f < s.at);
    $('#gaugeNext').textContent = next
      ? `Berikutnya: ${next.name} (${next.at}) — ${next.desc}`
      : 'Langit tenang… untuk sekarang.';
    const herald = $('#gaugeHerald');
    if (state.fracture > 0 && state.lastRaiser) herald.textContent = `⚑ ${sideLabel(state.lastRaiser)} memegang retakan`;
    else herald.textContent = '';
  }

  /* ============================================================
     RENDER: WARDENS & RELICS
     ============================================================ */
  function wardenHTML(side) {
    const p = state.players[side];
    const isEnemy = side === 'ai';
    const pct = Math.max(0, Math.min(100, (p.hp / p.maxHp) * 100));
    const pipCount = Math.max(8, p.aether, p.maxAether);
    let pips = '';
    for (let i = 0; i < pipCount; i++) {
      const cls = i < p.aether ? (i >= p.maxAether ? ' over' : ' full') : '';
      pips += `<span class="aether-pip${cls}"></span>`;
    }
    const sig = isEnemy ? Art.sigil('#ff5f8f', 'herald') : Art.sigil('#63f0e0', 'warden');
    return `<div class="avatar">${sig}</div>
      <div class="warden-info">
        <div class="warden-name">${isEnemy ? 'Herald of the Void' : 'Warden Terakhir'}</div>
        <div class="warden-role">${isEnemy ? 'Musuh · Penjaga Retakan' : 'Kamu · 20 Vitality'}</div>
        <div class="hp-bar" title="${p.hp} / ${p.maxHp} Vitality">
          <div class="hp-fill" style="width:${pct}%"></div>
          <div class="hp-text">${p.hp} / ${p.maxHp}</div>
        </div>
        <div class="aether-row" title="Aether: ${p.aether} tersedia dari ${p.maxAether} maksimum">${pips}<span class="aether-label">${p.aether}/${p.maxAether}</span></div>
        <div class="warden-counts">
          <span>Deck <b>${p.deck.length}</b></span>
          <span>Discard <b>${p.discard.length}</b></span>
          ${isEnemy ? `<span>Tangan <b>${p.hand.length}</b></span>` : `<span>Burn <b>${p.fatigue}</b></span>`}
        </div>
      </div>`;
  }

  function renderWardens() {
    const ep = $('#enemyPanel');
    ep.className = 'warden-panel enemy' + (ui.mode === 'attack' && ui.attack && ui.attack.face ? ' face-target' : '');
    ep.innerHTML = wardenHTML('ai');
    const pp = $('#playerPanel');
    pp.className = 'warden-panel player compact';
    pp.innerHTML = wardenHTML('player');
  }

  function relicHTML(side, slot) {
    const r = state.players[side].relics[slot];
    if (!r) {
      return `<div class="relic-slot" data-owner="${side}" data-slot="${slot}" data-rune="◇">Kosong</div>`;
    }
    const rar = AF.RARITIES[r.def.rarity];
    if (r.sealed) {
      return `<div class="relic-slot filled sealed" data-owner="${side}" data-slot="${slot}" style="--rarity:${rar.color}" title="Sealed — akan Awaken di awal giliran berikutnya">
        <span class="relic-glyph">✦</span><span class="relic-name">SEALED<br>${esc(r.def.name)}</span></div>`;
    }
    return `<div class="relic-slot filled inspect" data-owner="${side}" data-slot="${slot}" style="--rarity:${rar.color}" title="${esc(r.def.name)}: ${esc(r.def.text)}">
      <span class="relic-glyph">${AF.TYPES.relic.glyph}</span><span class="relic-name">${esc(r.def.name)}</span></div>`;
  }

  function renderRelics() {
    for (const side of ['player', 'ai']) {
      const el = $(side === 'player' ? '#playerRelics' : '#enemyRelics');
      el.innerHTML = relicHTML(side, 0) + relicHTML(side, 1);
    }
  }

  /* ============================================================
     RENDER: LANES
     ============================================================ */
  function slotClass(side, lane) {
    const ent = state.players[side].lanes[lane];
    let cls = `slot ${side === 'ai' ? 'enemy-slot' : 'player-slot'}`;
    if (!ent) cls += ' empty';
    return cls;
  }
  function runeFor(side, lane) {
    return side === 'ai' ? ['✶', '◈', '✶'][lane] : ['✧', '◇', '✧'][lane];
  }

  function renderLanes() {
    const lanesEl = $('#lanes');
    const nums = ['I', 'II', 'III'];
    let html = '';
    for (let i = 0; i < 3; i++) {
      html += `<div class="lane" data-lane="${i}">
        <div class="lane-head">LANE ${nums[i]}</div>
        <div class="${slotClass('ai', i)}" data-owner="ai" data-lane="${i}" data-rune="${runeFor('ai', i)}">${boardSlotInner('ai', i)}</div>
        <div class="lane-rift"><span></span></div>
        <div class="${slotClass('player', i)}" data-owner="player" data-lane="${i}" data-rune="${runeFor('player', i)}">${boardSlotInner('player', i)}</div>
      </div>`;
    }
    lanesEl.innerHTML = html;
  }

  function validTargetSlots(spec) {
    const set = new Set();
    for (const side of ['player', 'ai']) {
      state.players[side].lanes.forEach((ent, lane) => {
        if (!ent || ent.sealed) return;
        if (spec.side === 'ally' && ent.owner !== 'player') return;
        if (spec.side === 'enemy' && ent.owner !== 'ai') return;
        set.add(`${ent.owner}:${lane}`);
      });
    }
    return set;
  }

  function applyHighlights() {
    $$('#lanes .slot').forEach((el) => {
      el.classList.remove('selectable', 'targetable', 'ally', 'dimmed');
    });
    $$('.relic-slot').forEach((el) => el.classList.remove('selectable'));
    const ep = $('#enemyPanel');
    ep.classList.remove('face-target');

    if (ui.mode === 'lane' && ui.pending) {
      const inst = state.players.player.hand.find((c) => c.uid === ui.pending.uid);
      if (!inst) return;
      if (inst.def.type === 'entity') {
        $$('#lanes .slot.player-slot.empty').forEach((el) => el.classList.add('selectable'));
      } else if (inst.def.type === 'relic') {
        $$('.relic-slot[data-owner="player"]').forEach((el) => {
          if (!state.players.player.relics[+el.dataset.slot]) el.classList.add('selectable');
        });
      }
    } else if (ui.mode === 'target' && ui.pending && ui.pending.spec) {
      const valid = validTargetSlots(ui.pending.spec);
      $$('#lanes .slot').forEach((el) => {
        const ent = state.players[el.dataset.owner].lanes[+el.dataset.lane];
        if (ent && !ent.sealed) {
          if (valid.has(`${el.dataset.owner}:${el.dataset.lane}`)) {
            el.classList.add('targetable');
            if (el.dataset.owner === 'player') el.classList.add('ally');
          } else el.classList.add('dimmed');
        } else if (!ent) el.classList.add('dimmed');
      });
    } else if (ui.mode === 'attack' && ui.attack) {
      $$('#lanes .slot.enemy-slot').forEach((el) => {
        const ent = state.players.ai.lanes[+el.dataset.lane];
        if (ent && !ent.sealed && ui.attack.targets.includes(ent.uid)) el.classList.add('targetable');
        else if (ent) el.classList.add('dimmed');
      });
      if (ui.attack.face) ep.classList.add('face-target');
    }
  }

  /* ============================================================
     RENDER: HAND & ACTION BAR
     ============================================================ */
  function renderHand() {
    const p = state.players.player;
    const handEl = $('#hand');
    const n = p.hand.length;
    handEl.dataset.count = String(n);
    const fresh = ui.freshUids || new Set();
    let html = '';
    p.hand.forEach((inst, i) => {
      const playCost = G.costOf(state, 'player', inst, false);
      const sealable = inst.def.type === 'entity' || inst.def.type === 'relic';
      const sealCost = G.costOf(state, 'player', inst, true);
      const canPayAny = p.aether >= playCost || (sealable && p.aether >= sealCost);
      const canAct = state.active === 'player' && !state.over && !ui.busy && canPayAny;
      const mid = (n - 1) / 2;
      const off = i - mid;
      const rot = Math.max(-7.5, Math.min(7.5, off * 2.2));
      const dip = Math.pow(Math.abs(off), 1.7) * 2.6;
      let extra = '';
      if (!canAct) extra += ' unaffordable';
      if (ui.selectedUid === inst.uid) extra += ' selected';
      if (fresh.has(inst.uid)) extra += ' dealt';
      const style = `--i:${i};--rot:${rot}deg;--dip:${dip};z-index:${i + 1};` + (fresh.has(inst.uid) ? `animation-delay:${i * 45}ms;` : '');
      html += cardFaceHTML(inst, { costOverride: playCost, context: 'hand', extraClass: extra, style });
      ui.seen.add(inst.uid);
    });
    handEl.innerHTML = html;
    ui.freshUids = new Set();
    $('#handCount').textContent = `Tangan ${n} / ${G.HAND_LIMIT} · Deck ${p.deck.length} · Discard ${p.discard.length}`;
  }

  function renderActionBar() {
    const bar = $('#actionBar');
    if (ui.mode || !ui.selectedUid) { bar.hidden = true; bar.innerHTML = ''; return; }
    const inst = selectedHand();
    if (!inst) { bar.hidden = true; return; }
    const p = state.players.player;
    const canAct = state.active === 'player' && !state.over && !ui.busy;
    const d = inst.def;
    const playCost = G.costOf(state, 'player', inst, false);
    const sealCost = G.costOf(state, 'player', inst, true);
    const sealable = d.type === 'entity' || d.type === 'relic';
    const laneFree = p.lanes.some((l) => !l);
    const relicFree = !G.relicFull(state, 'player');
    const boardOk = (d.type !== 'entity' || laneFree) && (d.type !== 'relic' || relicFree);
    const targetOk = !d.target || ['player', 'ai'].some((side) =>
      state.players[side].lanes.some((e) => {
        if (!e || e.sealed || e.dead) return false;
        if (d.target.side === 'ally') return side === 'player';
        if (d.target.side === 'enemy') return side === 'ai';
        return true;
      }));
    const noTargetTip = !targetOk ? ' title="Tidak ada Entity yang bisa ditarget"' : '';
    const canPlay = canAct && p.aether >= playCost && boardOk && targetOk;
    const canSeal = canAct && sealable && p.aether >= sealCost && boardOk;
    bar.innerHTML = `<span class="action-name">${esc(d.name)}</span>
      <div class="action-btns">
        <button class="btn sm play" data-act="play" ${canPlay ? '' : 'disabled'}${noTargetTip}>Play <small>· ${playCost}✦</small></button>
        ${sealable ? `<button class="btn sm seal" data-act="seal" ${canSeal ? '' : 'disabled'}>Seal <small>· ${sealCost}✦</small></button>` : ''}
        <button class="btn sm ghost" data-act="cancel">Batal</button>
      </div>`;
    bar.hidden = false;
  }

  function renderTargetHint() {
    const hint = $('#targetHint');
    const txt = $('#targetHintText');
    if (!ui.mode) { hint.hidden = true; return; }
    hint.hidden = false;
    if (ui.mode === 'lane' && ui.pending) {
      const inst = state.players.player.hand.find((c) => c.uid === ui.pending.uid);
      const name = inst ? inst.def.name : 'kartu';
      txt.textContent = ui.pending.seal
        ? `Pilih ${inst && inst.def.type === 'relic' ? 'slot Relic' : 'lane kosong'} untuk menyegel ${name}`
        : `Pilih ${inst && inst.def.type === 'relic' ? 'slot Relic' : 'lane kosong'} untuk memanggil ${name}`;
    } else if (ui.mode === 'target' && ui.pending) {
      const inst = state.players.player.hand.find((c) => c.uid === ui.pending.uid);
      const name = inst ? inst.def.name : 'kartu';
      const spec = ui.pending.spec;
      const what = spec.side === 'ally' ? 'Entity milikmu' : spec.side === 'enemy' ? 'Entity musuh' : 'Entity mana pun';
      txt.textContent = `${name} → pilih ${what}`;
    } else if (ui.mode === 'attack') {
      txt.textContent = ui.attack && ui.attack.face
        ? 'Tidak ada penghalang — klik Warden musuh untuk menyerang langsung.'
        : 'Pilih Entity musuh sebagai sasaran (Bulwark wajib dihancurkan dulu).';
    }
  }

  /* ============================================================
     RENDER: LOG, TURN
     ============================================================ */
  function renderLog() {
    const el = $('#log');
    if (state.log.length < ui.logLen) { el.innerHTML = ''; ui.logLen = 0; }
    for (let i = ui.logLen; i < state.log.length; i++) {
      const l = state.log[i];
      const div = document.createElement('div');
      div.className = `log-line ${l.cls || 'info'}`;
      div.textContent = l.text;
      el.appendChild(div);
    }
    ui.logLen = state.log.length;
    el.scrollTop = el.scrollHeight;
  }

  function renderTurn() {
    const app = $('#app');
    const myTurn = state.active === 'player' && !state.over;
    app.dataset.turn = state.active;
    $('#arena').classList.toggle('enemy-turn', state.active === 'ai' && !state.over);
    $('#arena').classList.toggle('player-turn', myTurn);
    const badge = $('#turnBadge');
    badge.classList.toggle('enemy', state.active === 'ai');
    $('#turnBadgeText').textContent = state.over ? 'Duel berakhir' : state.active === 'player' ? `Giliranmu · Turn ${state.turn}` : `Giliran Herald…`;
    const btn = $('#btnEndTurn');
    const wait = !myTurn || ui.busy;
    btn.disabled = wait;
    btn.classList.toggle('waiting', wait);
    btn.classList.toggle('pulse', myTurn && !ui.busy && !ui.attack && !ui.selectedUid);
    btn.querySelector('.endturn-label').textContent = state.over ? 'Duel Selesai' : state.active === 'player' ? 'Akhiri Giliran' : 'Herald Bertindak';
    const logPanel = $('.logpanel');
    if (logPanel) logPanel.classList.toggle('enemy-turn', state.active === 'ai');
  }

  function renderAll() {
    if (!state) return;
    renderGauge();
    renderWardens();
    renderRelics();
    renderLanes();
    renderHand();
    renderActionBar();
    renderTargetHint();
    renderLog();
    renderTurn();
    applyHighlights();
  }

  /* ============================================================
     FX
     ============================================================ */
  function snapshotBoard() {
    const rects = {}, html = {};
    $$('#lanes .slot .card[data-uid]').forEach((el) => {
      const uid = el.dataset.uid;
      const r = el.getBoundingClientRect();
      rects[uid] = { x: r.left + r.width / 2, y: r.top + r.height / 2, top: r.top, left: r.left, width: r.width, height: r.height };
      html[uid] = el.outerHTML;
    });
    return { rects, html };
  }

  function slotElFor(uid) {
    const c = document.querySelector(`#lanes .card[data-uid="${uid}"]`);
    return c ? c.closest('.slot') : null;
  }
  function slotRect(owner, lane) {
    const el = document.querySelector(`#lanes .slot[data-owner="${owner}"][data-lane="${lane}"]`);
    return el ? el.getBoundingClientRect() : null;
  }
  function wardenRect(side) {
    const el = side === 'player' ? $('#playerPanel') : $('#enemyPanel');
    return el ? el.getBoundingClientRect() : null;
  }
  function gaugeRect() { return $('#gauge').getBoundingClientRect(); }

  function floater(text, x, y, cls) {
    const fx = $('#fx');
    const d = document.createElement('div');
    d.className = `floater ${cls || 'dmg'}`;
    d.textContent = text;
    d.style.left = (x + (Math.random() * 26 - 13)) + 'px';
    d.style.top = (y + (Math.random() * 16 - 8)) + 'px';
    fx.appendChild(d);
    setTimeout(() => d.remove(), 1150);
  }
  function rectCenter(r) { return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }

  let flashTimer = null;
  function screenFlash(cls) {
    let el = $('#screenFlash');
    if (!el) {
      el = document.createElement('div');
      el.id = 'screenFlash';
      el.className = 'screen-flash';
      document.body.appendChild(el);
    }
    el.className = 'screen-flash';
    void el.offsetWidth;
    el.classList.add(cls);
    clearTimeout(flashTimer);
    flashTimer = setTimeout(() => { el.className = 'screen-flash'; }, 900);
  }
  let shakeTimer = null;
  function shakeApp(big) {
    const app = $('#app');
    app.classList.remove('shake');
    void app.offsetWidth;
    app.classList.add('shake');
    clearTimeout(shakeTimer);
    shakeTimer = setTimeout(() => app.classList.remove('shake'), 560);
    const g = $('#gauge');
    if (g) {
      g.classList.remove('shake'); void g.offsetWidth; g.classList.add('shake');
      setTimeout(() => g.classList.remove('shake'), 560);
    }
  }

  function queueBanner(title, sub, cls) {
    ui.bannerQueue.push({ title, sub, cls });
    if (!ui.bannerBusy) nextBanner();
  }
  function nextBanner() {
    const b = $('#banner');
    const item = ui.bannerQueue.shift();
    if (!item) { ui.bannerBusy = false; b.classList.remove('show'); return; }
    ui.bannerBusy = true;
    b.className = `banner ${item.cls || 'cosmic'}`;
    b.innerHTML = `<div class="banner-title">${esc(item.title)}</div>${item.sub ? `<div class="banner-sub">${esc(item.sub)}</div>` : ''}`;
    void b.offsetWidth;
    b.classList.add('show');
    setTimeout(() => {
      b.classList.remove('show');
      setTimeout(nextBanner, 160);
    }, 1900);
  }

  function preFx(events, snap) {
    const played = {};
    const once = (name) => { if (played[name]) return false; played[name] = true; return true; };
    let deaths = 0;
    for (const e of events) {
      switch (e.type) {
        case 'banner': queueBanner(e.title, e.sub, e.cls); break;
        case 'attack': if (once('attack')) A.play('attack'); break;
        case 'damage': if ((played.hit = (played.hit || 0) + 1) <= 2) A.play('hit'); break;
        case 'wardenDamage': {
          if ((played.hit = (played.hit || 0) + 1) <= 2) A.play('hit');
          screenFlash('flash-hit');
          if (e.amount >= 4) shakeApp();
          break;
        }
        case 'death': {
          deaths++;
          if (deaths <= 2) A.play('death');
          const r = snap.rects[e.uid];
          const h = snap.html[e.uid];
          if (r && h) {
            const ghost = document.createElement('div');
            ghost.className = 'ghost-card';
            ghost.style.left = (r.left + r.width / 2) + 'px';
            ghost.style.top = (r.top + r.height / 2) + 'px';
            ghost.style.width = r.width + 'px';
            ghost.style.height = r.height + 'px';
            ghost.innerHTML = h;
            $('#fx').appendChild(ghost);
            setTimeout(() => ghost.remove(), 560);
          }
          break;
        }
        case 'summon': if (once('summon')) A.play('summon'); break;
        case 'seal': A.play('seal'); break;
        case 'awaken': A.play('awaken'); break;
        case 'discard': A.play('discard'); break;
        case 'heal': A.play('heal'); break;
        case 'draw': if (e.side === 'player' && (played.draw = (played.draw || 0) + 1) <= 2) A.play('draw'); break;
        case 'spell': A.play('spell'); break;
        case 'echo': A.play('spell'); break;
        case 'fracture': if (e.amount > 0 && once('fracture')) A.play('fracture'); break;
        case 'threshold':
          A.play('cosmic');
          screenFlash('flash-cosmic');
          if (e.at === 10) { shakeApp(); A.play('cosmic'); }
          break;
        case 'discardBanner': break;
        case 'link': A.play('link'); screenFlash('flash-link'); break;
        case 'win':
          A.play(e.winner === 'player' ? 'win' : 'lose');
          const session = ui.session;
          clearTimeout(ui.resultTimer);
          ui.resultTimer = setTimeout(() => { if (session === ui.session) showResult(); }, 1500);
          break;
      }
    }
  }

  function postFx(events) {
    let dmgCount = 0;
    for (const e of events) {
      switch (e.type) {
        case 'damage': {
          let r = null;
          const slot = slotElFor(e.uid);
          if (slot) r = slot.getBoundingClientRect();
          else if (e.owner != null && e.lane != null) r = slotRect(e.owner, e.lane);
          if (r) {
            const c = rectCenter(r);
            floater(`-${e.amount}`, c.x, c.y, 'dmg');
            if (slot && dmgCount < 3) {
              dmgCount++;
              setTimeout(() => { slot.classList.add('hit'); setTimeout(() => slot.classList.remove('hit'), 420); }, 90);
            }
          }
          break;
        }
        case 'wardenDamage': {
          const r = wardenRect(e.target);
          if (r) {
            const c = rectCenter(r);
            floater(`-${e.amount}`, c.x, c.y - 6, 'dmg warden');
          }
          const p = e.target === 'player' ? $('#playerPanel') : $('#enemyPanel');
          if (p) { p.classList.add('hit'); setTimeout(() => p.classList.remove('hit'), 450); }
          break;
        }
        case 'heal': {
          const r = wardenRect(e.side);
          if (r) { const c = rectCenter(r); floater(`+${e.amount}`, c.x, c.y - 6, 'heal warden'); }
          break;
        }
        case 'buff': {
          const slot = slotElFor(e.uid);
          if (slot) { const c = rectCenter(slot.getBoundingClientRect()); floater('+1/+1', c.x, c.y - 20, 'buff'); }
          break;
        }
        case 'aether': {
          const r = wardenRect(e.side);
          if (r) { const c = rectCenter(r); floater(`+${e.amount} ✦`, c.x + 20, c.y + 18, 'fracture'); }
          break;
        }
        case 'fracture': {
          if (e.amount > 0 && e.value !== e.before) {
            const r = gaugeRect();
            floater(`+${e.amount} Fracture`, r.left + r.width / 2, r.bottom + 2, 'fracture');
          }
          break;
        }
        case 'attack': {
          const slot = slotElFor(e.uid);
          if (slot) { slot.classList.add('attacking'); setTimeout(() => slot.classList.remove('attacking'), 450); }
          break;
        }
        case 'summon': {
          if (e.uid) {
            const slot = slotElFor(e.uid);
            if (slot) { slot.classList.add('entering'); setTimeout(() => slot.classList.remove('entering'), 520); }
          }
          break;
        }
        case 'awaken': {
          const slot = e.cardType === 'relic' ? document.querySelector(`.relic-slot[data-owner="${e.owner}"][data-slot="${e.slot}"]`) : slotElFor(e.uid);
          if (slot) {
            slot.classList.add('awakening');
            setTimeout(() => slot.classList.remove('awakening'), 760);
          }
          const r = slot ? slot.getBoundingClientRect() : null;
          if (r) { const c = rectCenter(r); floater('AWAKEN', c.x, c.y - 30, 'buff'); }
          break;
        }
      }
    }
  }

  function performAction(fn) {
    const snap = snapshotBoard();
    G.clearEvents(state);
    const res = fn();
    const events = state.events.slice();
    if (res && res.ok === false) {
      toast(res.reason || 'Aksi tidak bisa dilakukan.');
      A.play('error');
      renderAll();
      return res;
    }
    for (const e of events) {
      if (e.type === 'draw' && e.side === 'player') { if (!ui.freshUids) ui.freshUids = new Set(); ui.freshUids.add(e.uid); }
    }
    preFx(events, snap);
    renderAll();
    postFx(events);
    return res;
  }

  /* ============================================================
     INPUT: SELECTION, PLAY, ATTACK
     ============================================================ */
  function clearSelectionState() {
    ui.selectedUid = null; ui.mode = null; ui.pending = null; ui.attack = null;
    hidePreview();
  }
  function clearSelection(render) {
    clearSelectionState();
    if (render !== false) renderAll();
  }

  function onHandClick(uid) {
    if (!ui.started || state.over) return;
    if (ui.busy) return;
    if (state.active !== 'player') {
      toast('Bukan giliranmu — tunggu Herald of the Void.');
      A.play('error');
      const el = document.querySelector(`#hand .card[data-uid="${uid}"]`);
      if (el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
      return;
    }
    hidePreview();
    if (ui.mode === 'attack' || ui.mode === 'lane' || ui.mode === 'target') {
      clearSelectionState();
    }
    if (ui.selectedUid === uid) {
      clearSelectionState();
      A.play('click');
      renderAll();
      return;
    }
    ui.selectedUid = uid; ui.mode = null; ui.pending = null; ui.attack = null;
    A.play('click');
    renderAll();
  }

  function startPlay(mode) {
    const inst = selectedHand();
    if (!inst || state.active !== 'player' || ui.busy) return;
    const p = state.players.player;
    const d = inst.def;
    const cost = G.costOf(state, 'player', inst, mode === 'seal');
    if (p.aether < cost) { toast(`Aether tidak cukup (butuh ${cost}).`); A.play('error'); return; }
    if (d.type === 'entity') {
      if (!p.lanes.some((l) => !l)) { toast('Semua lane sudah terisi.'); A.play('error'); return; }
      ui.pending = { uid: inst.uid, seal: mode === 'seal' };
      ui.mode = 'lane';
      A.play('click');
      renderAll();
      return;
    }
    if (d.type === 'relic') {
      if (G.relicFull(state, 'player')) { toast('Relic Row penuh (maks 2).'); A.play('error'); return; }
      playSelected({ seal: mode === 'seal' });
      return;
    }
    if (d.target) {
      ui.pending = { uid: inst.uid, seal: false, spec: d.target };
      ui.mode = 'target';
      A.play('click');
      renderAll();
      return;
    }
    playSelected({});
  }

  function playSelected(opts) {
    const inst = selectedHand();
    if (!inst) return;
    const uid = inst.uid;
    clearSelectionState();
    performAction(() => G.playCard(state, 'player', uid, opts));
  }

  function enterAttack(uid) {
    const res = G.attackTargets(state, 'player', uid);
    if (!res.ok) {
      const p = state.players.player;
      const ent = p.lanes.find((e) => e && e.uid === uid);
      if (ent && !ent.sealed) toast(`${ent.def.name} belum bisa menyerang (TIDUR).`);
      return;
    }
    ui.selectedUid = null; ui.pending = null; ui.mode = 'attack';
    ui.attack = { uid, targets: res.uids, face: res.face };
    A.play('click');
    renderAll();
  }

  function performAttack(attackerUid, targetUid) {
    clearSelectionState();
    performAction(() => G.attack(state, 'player', attackerUid, targetUid));
  }

  function handleSlotClick(el) {
    if (!ui.started || ui.busy || state.over) return;
    const owner = el.dataset.owner;
    const lane = +el.dataset.lane;
    const ent = state.players[owner].lanes[lane];

    if (ui.mode === 'lane') {
      if (el.classList.contains('selectable')) playSelected({ lane, seal: ui.pending.seal });
      return;
    }
    if (ui.mode === 'target') {
      if (el.classList.contains('targetable') && ent) playSelected({ targetUid: ent.uid });
      return;
    }
    if (ui.mode === 'attack') {
      if (el.classList.contains('targetable') && ent) { performAttack(ui.attack.uid, ent.uid); return; }
      if (owner === 'player' && ent && !ent.sealed && ent.ready && ent.uid !== ui.attack.uid) { enterAttack(ent.uid); return; }
      return;
    }
    // idle mode
    if (owner === 'player' && ent && !ent.sealed && ent.ready && state.active === 'player' && !ent.__blocked) {
      clearSelectionState();
      enterAttack(ent.uid);
      return;
    }
    if (ent && !ent.sealed) {
      const r = el.getBoundingClientRect();
      showPreviewEl(ent, r, true);
    } else if (ent && ent.sealed) {
      toast('Kartu tersegel — akan Awaken di awal giliran berikutnya.');
    }
  }

  function handleRelicClick(el) {
    if (ui.busy || state.over) return;
    const owner = el.dataset.owner, slot = +el.dataset.slot;
    if (ui.mode === 'lane' && ui.pending && owner === 'player' && el.classList.contains('selectable')) {
      playSelected({ seal: ui.pending.seal });
      return;
    }
    const r = state.players[owner].relics[slot];
    if (!r) return;
    if (r.sealed) { toast('Relic tersegel — akan Awaken di awal giliran berikutnya.'); return; }
    showPreviewEl(r, el.getBoundingClientRect(), true);
  }

  /* ---------- Preview ---------- */
  function showPreviewEl(inst, rect, pinned) {
    const prev = $('#cardPreview');
    prev.innerHTML = cardFaceHTML(inst, { context: 'preview', costOverride: state && inst.owner === 'player' && state.players.player.hand.includes(inst) ? G.costOf(state, 'player', inst, false) : inst.def.cost });
    prev.hidden = false;
    const w = 210, h = 296;
    let left = rect.right + 14;
    if (left + w > window.innerWidth - 8) left = rect.left - w - 14;
    if (left < 8) left = Math.max(8, Math.min(window.innerWidth - w - 8, rect.left));
    let top = rect.top + rect.height / 2 - h / 2;
    top = Math.max(8, Math.min(window.innerHeight - h - 8, top));
    prev.style.left = left + 'px';
    prev.style.top = top + 'px';
    clearTimeout(ui.previewTimer);
    if (pinned) ui.previewTimer = setTimeout(hidePreview, 3200);
  }
  function hidePreview() {
    const prev = $('#cardPreview');
    if (prev) prev.hidden = true;
    clearTimeout(ui.previewTimer);
  }

  /* ============================================================
     TURN FLOW
     ============================================================ */
  async function endPlayerTurn() {
    if (ui.busy || state.over || state.active !== 'player' || !ui.started) return;
    clearSelectionState();
    hidePreview();
    ui.busy = true;
    A.play('endTurn');
    renderAll();
    const session = ui.session;
    await sleep(120);
    const snap = snapshotBoard();
    G.clearEvents(state);
    G.endTurn(state, 'player');
    const evs = state.events.slice();
    preFx(evs, snap);
    renderAll();
    postFx(evs);
    if (state.over || session !== ui.session) { if (session === ui.session) { ui.busy = false; renderAll(); } return; }
    await sleep(420);
    await AstralAI.takeTurn({
      get state() { return state; },
      play(side, uid, opts) {
        if (session !== ui.session) return { ok: false };
        return performAction(() => G.playCard(state, side, uid, opts));
      },
      attack(side, uid, targetUid) {
        if (session !== ui.session) return { ok: false };
        return performAction(() => G.attack(state, side, uid, targetUid));
      },
      attackTargets(side, uid) { return G.attackTargets(state, side, uid); },
      endTurn(side) {
        if (session !== ui.session) return;
        performAction(() => G.endTurn(state, side));
        if (session === ui.session) {
          ui.busy = false;
          renderAll();
        }
      },
    });
    if (session === ui.session) {
      ui.busy = false;
      renderAll();
    }
  }

  /* ============================================================
     RESULT
     ============================================================ */
  function showResult() {
    if (!state.over || ui.resultShown) return;
    ui.resultShown = true;
    const win = state.winner === 'player';
    const panel = $('#resultPanel');
    panel.classList.toggle('lose', !win);
    $('#resultKicker').textContent = win ? 'DUEL BERAKHIR · KEMENANGAN' : 'DUEL BERAKHIR · KEKALAHAN';
    $('#resultTitle').textContent = win ? 'Langit Milikmu' : 'Terurai Menjadi Debu';
    $('#resultText').textContent = win
      ? 'Warden musuh lenyap ditelan retakan. Untuk sesaat, langit diam — dan kau tahu diam itu tidak akan bertahan lama.'
      : 'Retakan menutup di atasmu, dan Astral menarik napas. Coba lagi — kali ini, jadilah yang memegang retakan terakhir.';
    const sp = state.stats.player, sa = state.stats.ai;
    const items = [
      ['Giliran', state.turn],
      ['Kartu dimainkan', sp.played],
      ['Serangan', sp.attacks],
      ['Awaken', sp.awakened],
      ['Link aktif', sp.links],
      ['Collapse', sp.collapsed],
      ['Kartu musuh dimainkan', sa.played],
      ['Vitality tersisa', state.players.player.hp],
    ];
    $('#resultStats').innerHTML = items.map(([k, v]) => `<div class="result-stat"><b>${v}</b><span>${esc(k)}</span></div>`).join('');
    $('#result').hidden = false;
  }

  /* ============================================================
     NEW GAME
     ============================================================ */
  function newGame() {
    ui.session++;
    clearTimeout(ui.resultTimer);
    state = G.newGame();
    ui.selectedUid = null; ui.mode = null; ui.pending = null; ui.attack = null;
    ui.busy = false; ui.logLen = 0; ui.resultShown = false;
    ui.seen = new Set();
    ui.freshUids = new Set(state.players.player.hand.map((c) => c.uid));
    ui.bannerQueue = []; ui.bannerBusy = false;
    $('#banner').classList.remove('show');
    $('#log').innerHTML = '';
    $('#fx').innerHTML = '';
    $('#result').hidden = true;
    $('#cardPreview').hidden = true;
    // opening log lines
    state.log.unshift({ text: 'Retakan terbuka. Langit menunggu.', cls: 'cosmic', turn: 0 });
    renderAll();
  }

  /* ============================================================
     CODEX
     ============================================================ */
  const PALETTE = [
    ['Void Black', '#04030A', 'Latar utama & bayangan terdalam'],
    ['Deep Indigo', '#0C0820', 'Panel kaca & badan kartu'],
    ['Astral Violet', '#9B8CFF', 'Energi astral, Riftborn, Link'],
    ['Fracture Cyan', '#63F0E0', 'Aether, Vitality, aksi pemain'],
    ['Warden Gold', '#F2CF86', 'Astral Sovereign, Awaken, teks suci'],
    ['Void Rose', '#FF5F8F', 'Voidmarked, damage, ancaman'],
    ['Bone White', '#E9E5F8', 'Teks utama, bintang'],
    ['Riftborn Blue', '#4F63C9', 'Segmen awal Fracture Gauge'],
  ];

  function linkCardHTML(link) {
    const parts = link.cards.map((id) => `<span class="link-chip">${esc(AF.CARDS[id].name)}</span>`).join('<span class="link-plus">+</span>');
    return `<div class="link-card" style="--lc:${link.color}">
      <div class="link-parts">${parts}</div>
      <div class="link-info">
        <h4>⛓ ${esc(link.name)}</h4>
        <p>${rich(link.desc)}</p>
        <p class="link-lore">“${esc(link.lore)}”</p>
      </div>
    </div>`;
  }

  function codexTabHTML(tab) {
    if (tab === 'lore') {
      return `
        <p class="lead">Langit bukan lagi atap. Ia luka yang menganga — dan sesuatu di baliknya mulai membuka mata.</p>
        <h3>Lore Dunia</h3>
        <p class="lore-drop">Dahulu langit adalah atap yang utuh. Kini ia retakan raksasa yang membentang dari ufuk ke ufuk — <b>the Fracture</b> — dan dari celah-celahnya, sesuatu yang jauh lebih tua dari dunia ini menunduk untuk melihat. Mereka adalah <b>Astral</b>: makhluk tanpa tubuh, tanpa nama yang bisa diucapkan manusia, yang memandang realitas kita sebagai kaca yang menarik untuk dipecahkan. Kota-kota tumbang bukan oleh perang, melainkan oleh kebenaran: bintang-bintang di langit sudah lama mati, dan yang bersinar di antara mereka hanyalah gigi-gigi sesuatu yang sedang terbangun.</p>
        <p>Ketika retakan pertama terbuka, realitas di sekitarnya pecah menjadi serpihan-serpihan kecil yang masing-masing menyimpan satu hukum alam. Para penyintas menyebut serpihan itu <b>Kartu</b>: pecahan realitas yang bisa dipanggil, diadu, dan diperebutkan. Setiap kartu adalah makhluk, mantra, artefak, atau gema dari dunia yang lebih tinggi — dan memanggilnya berarti menanam sepotong langit asing ke dalam bumi. Semakin sering sebuah kartu dipanggil, dibuang, atau dihancurkan, semakin lebar retakan yang menghubungkannya ke sisi astral.</p>
        <p>Di antara reruntuhan, tersisa sekelompok kecil orang yang menolak menyerah: para <b>Warden</b>. Mereka mengikat jiwa pada <b>Aether</b> — getaran halus yang merembes dari retakan — dan bertarung dalam duel di depan gerbang kota yang runtuh. Seorang Warden tahu harga dari setiap kemenangan: semakin dalam ia menarik kekuatan Astral, semakin dekat Astral menjawab. Dalam duel, taruhan itu diukur oleh <b>Fracture Gauge</b>. Pada angka sepuluh, langit menjerit, dan Warden yang memegang retakan terakhir akan menuai kehancuran bagi lawannya.</p>
        <div class="codex-quote">“Langit tidak runtuh. Langit dibuka.” — Prasasti Gerbang Kesembilan</div>
        <h3>Tiga Hukum Retakan</h3>
        <div class="grid-2">
          <div class="info-card"><span class="ic-glyph">◈</span><h4>Pecahan Realitas</h4><p>Setiap kartu adalah sepotong hukum alam yang membeku menjadi wujud. Entity bernapas, Rift meledak, Relic berdenyut, Echo berbisik.</p></div>
          <div class="info-card"><span class="ic-glyph">⌁</span><h4>Harga Sebuah Keajaiban</h4><p>Tidak ada kekuatan yang gratis. Setiap kali kau membuang, menghancurkan, atau membangkitkan kartu, retakan melebar. Fracture Gauge mencatatnya untuk kedua pemain.</p></div>
          <div class="info-card"><span class="ic-glyph">🜂</span><h4>Warden &amp; Aether</h4><p>Warden adalah manusia yang mengikat jiwanya pada retakan. Aether adalah bahan bakar; Vitalitas 20 adalah nyawa. Jika Warden jatuh, duel berakhir.</p></div>
          <div class="info-card"><span class="ic-glyph">✦</span><h4>Yang Terbangun</h4><p>Astral tidak memihak. Ia hanya menunggu retakan cukup lebar untuk masuk — dan memihak pada siapa pun yang membukanya paling akhir.</p></div>
        </div>`;
    }
    if (tab === 'types') {
      const types = ['entity', 'rift', 'relic', 'echo'].map((k) => {
        const t = AF.TYPES[k];
        return `<div class="info-card"><span class="ic-glyph">${t.glyph}</span><h4>${t.name}</h4><p>${esc(t.desc)}</p></div>`;
      }).join('');
      const rar = ['fracture', 'riftborn', 'voidmarked', 'sovereign'].map((k) => {
        const r = AF.RARITIES[k];
        return `<div class="rarity-card" style="--rc:${r.color}"><div class="rc-name">${esc(r.name)}</div><div class="rc-tier">${r.tier}</div><p>${{
          fracture: 'Fondasi setiap deck. Efek lugas dan efisien; muncul paling sering di setiap booster (≈ 60%).',
          riftborn: 'Kartu taktis dengan efek menengah dan sinergi Awaken yang kuat (≈ 25%).',
          voidmarked: 'Kekuatan langka yang mengubah arah duel; punya holo foil yang bergerak (≈ 12%).',
          sovereign: 'Legenda hidup. Satu kartu per deck, holo emas berlapis, dan efek yang mendefinisikan arketipe (≈ 3%).',
        }[k]}</p></div>`;
      }).join('');
      return `
        <h3>Empat Tipe Kartu Utama</h3>
        <div class="grid-4">${types}</div>
        <h3>Empat Tingkat Rarity</h3>
        <div class="grid-4">${rar}</div>
        <h3>Komposisi Set Awal (22 kartu unik)</h3>
        <p>Set awal <b>Astral Fracture: Duel of the Shattered Sky</b> berisi 22 kartu unik: 9 Entity, 6 Rift, 3 Relic, 4 Echo — terdiri dari 5 Fracture, 7 Riftborn, 7 Voidmarked, dan 3 Astral Sovereign. Deck duel menggunakan 28 kartu dengan duplikat terbatas pada Fracture dan Riftborn ringan.</p>`;
    }
    if (tab === 'mechanics') {
      const steps = AF.FRACTURE_STEPS.map((s) => `<div class="step-card"><div class="step-num">${s.at}</div><div><h4>${esc(s.name)}</h4><p>${rich(s.desc)}</p></div></div>`).join('');
      const segs = Array.from({ length: 10 }, (_, i) => {
        const at = i + 1;
        const mark = at === 3 ? 'Starfall' : at === 6 ? 'Tithe' : at === 9 ? 'Descent' : at === 10 ? 'Collapse' : '';
        return `<div class="gd-seg gd-${at}">${mark ? at : ''}${mark ? `<small>${mark}</small>` : ''}</div>`;
      }).join('');
      return `
        <h3>1 · Fracture Gauge (0–10)</h3>
        <p>Meter bersama yang mengukur seberapa lebar langit telah retak. Gauge naik setiap kali <b>kartu dibuang (discard)</b>, <b>Entity hancur</b>, <b>Rift dirapalkan</b>, <b>kartu Awaken</b>, atau efek tertentu seperti Crown of the Blind Star. Siapa pun yang menaikkan terakhir tercatat sebagai <b>pemegang retakan</b>. Saat menembus ambang 3, 6, 9, dan 10, efek kosmik meledak dan memengaruhi kedua pemain.</p>
        <div class="gauge-diagram">${segs}</div>
        <div class="grid-2" style="margin-top:26px">${steps}</div>
        <h3>2 · Awaken</h3>
        <p>Setiap Entity dan Relic dapat dimainkan dengan dua cara: <b>Play</b> (efek langsung) atau <b>Seal</b> (biaya 1 lebih murah). Kartu tersegel diletakkan tertutup di lane atau Relic Row, tidak bisa ditarget, tidak bisa diserang, dan tidak dihitung untuk Link. Di awal giliran berikutnya kartu itu <b>Awaken</b>: dibalik, Entity mendapat <b>+1/+1</b>, teks <span class="kw">Awaken</span>-nya terpicu, ia langsung siap menyerang, dan Fracture +1. Membaca kapan harus Seal adalah inti dari bluff dan tempo.</p>
        <div class="grid-2">
          <div class="info-card"><span class="ic-glyph">✦</span><h4>Contoh Awaken</h4><p><b>Veyra, the Hollow Saint</b> 4/5 → Awaken menjadi 7/8 dengan <b>Bulwark</b>. <b>Nyx</b> menusuk Entity di lane seberang saat terbangun. <b>Crown of the Blind Star</b> menarik 2 kartu.</p></div>
          <div class="info-card"><span class="ic-glyph">⌛</span><h4>Aturan Segel</h4><p>Hanya Entity dan Relic yang bisa di-Seal. Rift dan Echo harus dirapalkan langsung. Kartu tersegel tetap memakan slot lane/Relic Row dan tidak dihitung untuk efek Link.</p></div>
        </div>
        <h3>3 · Link</h3>
        <p>Kombinasi 2–3 kartu tertentu yang berada bersama di papan (lane, Relic Row, atau Echo yang menempel) membentuk <b>Link</b> — efek baru yang otomatis aktif selama semua komponennya bertahan. Link ditampilkan dengan banner, garis cahaya, dan entri catatan khusus.</p>
        <div class="grid-2">${AF.LINKS.map(linkCardHTML).join('')}</div>
        <h3>4 · Keyword Lain</h3>
        <div class="grid-4">
          <div class="info-card"><span class="ic-glyph">◈</span><h4>Bulwark</h4><p>Selama Entity dengan Bulwark ada di papan musuh, semua serangan wajib menyasar salah satu Bulwark.</p></div>
          <div class="info-card"><span class="ic-glyph">⌁</span><h4>Riftstep</h4><p>Entity dapat menyerang pada giliran yang sama saat ia dipanggil.</p></div>
          <div class="info-card"><span class="ic-glyph">✦</span><h4>Aether</h4><p>Bertambah +1 setiap awal giliran (maks 8) dan penuh kembali. Efek seperti Crown dapat melampaui batas.</p></div>
          <div class="info-card"><span class="ic-glyph">☠</span><h4>Rift Burn</h4><p>Deck kosong = 2 damage ke Warden sendiri setiap kali harus draw.</p></div>
        </div>`;
    }
    if (tab === 'cards') {
      const groups = [['entity', 'Entity'], ['rift', 'Rift'], ['relic', 'Relic'], ['echo', 'Echo']];
      let html = '<p class="lead">Dua puluh dua kartu unik set <b>Duel of the Shattered Sky</b>. Enam kartu bertanda <span class="featured-tag">Contoh Utama</span> adalah kartu andalan pada dokumen desain.</p>';
      for (const [type, label] of groups) {
        const list = Object.values(AF.CARDS).filter((d) => d.type === type).sort((a, b) => a.cost - b.cost || a.name.localeCompare(b.name));
        html += `<h3>${AF.TYPES[type].glyph} ${label} <span style="font-size:11px;color:var(--muted);letter-spacing:.08em">· ${list.length} kartu</span></h3><div class="card-grid">`;
        for (const d of list) {
          const fake = { uid: 'codex-' + d.id, def: d, defId: d.id, owner: 'player', attachments: [], bonusAtk: 0, bonusHp: 0, damage: 0, sealed: false, flags: {} };
          html += `<div style="position:relative">${cardFaceHTML(fake, { context: 'codex' })}${d.featured ? '<span class="featured-tag" style="position:absolute;top:-9px;left:50%;transform:translateX(-50%);background:#0d0a1e;z-index:9">Contoh Utama</span>' : ''}</div>`;
        }
        html += '</div>';
      }
      return html;
    }
    if (tab === 'links') {
      return `<p class="lead">Link adalah bahasa rahasia langit: ketika kartu-kartu yang bergema satu sama lain berdiri berdampingan, realitas memberi hadiah.</p>
        ${AF.LINKS.map(linkCardHTML).join('<div style="height:12px"></div>')}
        <h3>Cara Membentuk Link</h3>
        <ul>
          <li><b>Hollow Hymn</b> — tempatkan Veyra, the Hollow Saint dan Choir of the Broken Sky di lane mana pun milikmu (keduanya tidak boleh tersegel).</li>
          <li><b>Eventide Convergence</b> — pasang Crown of the Blind Star di Relic Row sambil memiliki Nyx, the Riftborn Blade di lane.</li>
          <li><b>The Last Litany</b> — miliki Thorn-Crowned Seraph dan The Hollow Bride di lane, serta Echo of the Last Warden yang menempel pada Entity mana pun milikmu.</li>
        </ul>
        <p>Link langsung padam jika salah satu komponennya hancur, tersegel, atau dikembalikan ke tangan.</p>`;
    }
    if (tab === 'rules') {
      return `<h3>Cara Bermain</h3>
        <div class="grid-2">
          <div class="step-card"><div class="step-num">I</div><div><h4>Persiapan</h4><p>Masing-masing Warden mulai dengan <b>20 Vitality</b>, deck 28 kartu, dan tangan 5 kartu. Pemain pertama draw 1 dan mulai dengan 2 Aether. Aether maksimum naik +1 tiap giliran hingga 8.</p></div></div>
          <div class="step-card"><div class="step-num">II</div><div><h4>Awal Giliran</h4><p>Urutan: <b>Awaken</b> kartu tersegel → Entity siap kembali → Aether diisi penuh → draw 1 → efek Relic &amp; Link awal giliran.</p></div></div>
          <div class="step-card"><div class="step-num">III</div><div><h4>Fase Utama</h4><p>Mainkan kartu dengan membayar Aether: Entity ke lane kosong (maks 3), Relic ke Relic Row (maks 2), Rift sekali pakai, Echo ditempel ke Entity. Lalu serang dengan Entity yang siap.</p></div></div>
          <div class="step-card"><div class="step-num">IV</div><div><h4>Pertempuran</h4><p>Entity menyerang Entity musuh mana pun (kecuali dihalangi Bulwark) atau langsung ke Warden bila tidak ada Entity musuh. Damage bersifat simultan: penyerang dan target saling memukul. Satu Entity satu serangan per giliran.</p></div></div>
          <div class="step-card"><div class="step-num">V</div><div><h4>Akhir Giliran</h4><p>Efek akhir giliran (Hymn, Hollow Hymn) terpicu. Jika tangan melebihi 7 kartu, kelebihannya dibuang acak dan masing-masing menaikkan Fracture +1.</p></div></div>
          <div class="step-card"><div class="step-num">VI</div><div><h4>Kemenangan</h4><p>Hancurkan Warden musuh hingga Vitality 0. Perhatikan Fracture Gauge: di angka 10, Astral Collapse memberi 6 damage ke Warden lawan dari pemain terakhir yang menaikkan gauge.</p></div></div>
        </div>
        <h3>Alur Satu Giliran</h3>
        <ul>
          <li><b>Awaken</b> (otomatis) → <b>Aether +1 &amp; draw 1</b> → <b>Play / Seal</b> → <b>Serang</b> → <b>Akhiri Giliran</b>.</li>
          <li>Kartu di tangan dapat diklik untuk memilih mode Play atau Seal. Pilih lane/target dengan menyentuh slot yang menyala.</li>
          <li>Klik Entity-mu yang bersinar (SIAP) untuk memilih penyerang, lalu klik target.</li>
        </ul>`;
    }
    if (tab === 'visual') {
      const sw = PALETTE.map(([name, hex, use]) => `<div class="swatch"><div class="swatch-color" style="background:${hex}"></div><div class="swatch-meta"><b>${esc(name)}</b><span>${hex} · ${esc(use)}</span></div></div>`).join('');
      return `<h3>Palet Warna</h3><div class="swatches">${sw}</div>
        <h3>Prinsip Visual Kartu</h3>
        <div class="grid-2">
          <div class="info-card"><span class="ic-glyph">▣</span><h4>Border per Rarity</h4><p><b>Fracture</b> — bingkai perak-sian tipis, kilau rendah. <b>Riftborn</b> — ungu astral dengan garis dalam ganda. <b>Voidmarked</b> — mawar void dengan glow tepi dan retak halus. <b>Astral Sovereign</b> — emas putih berlapis, ukiran rune di sudut, dan pendaran luar.</p></div>
          <div class="info-card"><span class="ic-glyph">✧</span><h4>Hologram / Foil</h4><p>Lapisan <b>conic-gradient</b> berputar pelan dengan blend <i>color-dodge</i>, plus garis mikro diagonal. Rarity rendah: hanya berkilau saat hover. Voidmarked: shimmer samar terus-menerus. Astral Sovereign: foil emas-prismatik yang bergerak dan menyala saat didekatkan.</p></div>
          <div class="info-card"><span class="ic-glyph">☾</span><h4>Mood &amp; Cahaya</h4><p>Dark fantasy bertemu cosmic horror: ruang kosong gelap, kabut nebula, siluet arsitektur gotik yang terlalu tinggi, dan cahaya yang tampak seperti luka. Ilustrasi tidak pernah menampilkan wajah utuh — Astral selalu tampak setengah dikenali.</p></div>
          <div class="info-card"><span class="ic-glyph">✒</span><h4>Tipografi &amp; Komposisi</h4><p>Judul memakai <b>Cinzel</b> (serif romawi berhuruf kapital kecil) untuk nuansa kitab kuno; teks aturan memakai <b>Inter</b> agar tetap terbaca di layar kecil. Nama di atas, art di sepertiga atas, teks di tengah, blok Awaken beraksen emas, dan ATK/Vitality di sudut kanan bawah.</p></div>
        </div>
        <h3>Efek &amp; Motion</h3>
        <ul>
          <li><b>Fracture Gauge</b> — segmen miring menyala dari sian ke ungu, mawar, lalu emas; bergetar saat ambang kosmik tercapai.</li>
          <li><b>Fracture Gauge</b> — saat Astral Collapse, layar bergetar, kilat merah-emas, dan banner raksasa "ASTRAL COLLAPSE".</li>
          <li><b>Awaken</b> — kartu tersegel berdenyut emas; saat terbuka ia berputar 3D dengan kilatan cahaya dan floater "AWAKEN".</li>
          <li><b>Link</b> — banner ungu, kilatan layar, dan entri catatan bergaya khusus; panah/denyut pada komponen Link di papan.</li>
          <li><b>Kartu hancur</b> — salinan kartu melayang, memudar, dan terblur di posisi terakhirnya.</li>
        </ul>`;
    }
    return '';
  }

  function renderCodexTab() {
    $$('#codexTabs .tab').forEach((t) => t.classList.toggle('active', t.dataset.tab === ui.codexTab));
    $('#codexBody').innerHTML = codexTabHTML(ui.codexTab);
    $('#codexBody').scrollTop = 0;
  }
  function openCodex(tab) {
    if (tab) ui.codexTab = tab;
    renderCodexTab();
    $('#codex').hidden = false;
    hidePreview();
  }
  function closeCodex() { $('#codex').hidden = true; }

  /* ============================================================
     INIT & EVENT BINDINGS
     ============================================================ */
  function bind() {
    ui.hoverCapable = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    // hand click
    $('#hand').addEventListener('click', (e) => {
      const card = e.target.closest('.card');
      if (!card) return;
      onHandClick(card.dataset.uid);
    });

    // action bar
    $('#actionBar').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-act]');
      if (!b) return;
      const act = b.dataset.act;
      if (act === 'play' || act === 'seal') startPlay(act);
      else if (act === 'cancel') { clearSelectionState(); A.play('click'); renderAll(); }
    });

    // lanes
    $('#lanes').addEventListener('click', (e) => {
      const slot = e.target.closest('.slot');
      if (slot) { hidePreview(); handleSlotClick(slot); }
    });

    // enemy panel (face attack)
    $('#enemyPanel').addEventListener('click', () => {
      if (ui.mode === 'attack' && ui.attack && ui.attack.face) performAttack(ui.attack.uid, 'face');
    });

    // relics
    $('#enemyRelics').addEventListener('click', (e) => { const el = e.target.closest('.relic-slot'); if (el) handleRelicClick(el); });
    $('#playerRelics').addEventListener('click', (e) => { const el = e.target.closest('.relic-slot'); if (el) handleRelicClick(el); });

    // cancel target
    $('#btnCancelTarget').addEventListener('click', () => { clearSelectionState(); A.play('click'); renderAll(); });

    // hover preview on board
    document.addEventListener('mouseover', (e) => {
      if (!ui.hoverCapable || ui.mode) return;
      const card = e.target.closest('#lanes .slot .card');
      if (!card) return;
      const uid = card.dataset.uid;
      const loc = G.locateEntity(state, uid);
      if (loc && loc.ent && !loc.ent.sealed) {
        const slot = card.closest('.slot');
        showPreviewEl(loc.ent, slot.getBoundingClientRect(), false);
      }
    });
    document.addEventListener('mouseout', (e) => {
      if (!ui.hoverCapable) return;
      const card = e.target.closest && e.target.closest('#lanes .slot .card');
      if (card && !(e.relatedTarget && card.contains(e.relatedTarget))) hidePreview();
    });
    $('#lanes').addEventListener('mouseleave', () => { if (ui.hoverCapable) hidePreview(); });

    // top buttons
    $('#btnEndTurn').addEventListener('click', endPlayerTurn);
    $('#btnHelp').addEventListener('click', () => { $('#help').hidden = false; hidePreview(); });
    $('#btnCloseHelp').addEventListener('click', () => { $('#help').hidden = true; });
    $('#btnCodex').addEventListener('click', () => openCodex());
    $('#btnCodexStart').addEventListener('click', () => openCodex('lore'));
    $('#btnCloseCodex').addEventListener('click', closeCodex);
    $('#btnResultCodex').addEventListener('click', () => openCodex('cards'));
    $('#btnNew').addEventListener('click', () => { newGame(); toast('Duel baru dimulai. Retakan terbuka lagi.'); });
    $('#btnAgain').addEventListener('click', () => { newGame(); });
    $('#btnSound').addEventListener('click', () => {
      const on = !A.isEnabled();
      A.setEnabled(on);
      $('#btnSound').classList.toggle('active', on);
      $('#btnSound').textContent = on ? '♪' : '✕';
      if (on) A.play('click');
    });
    $$('#codexTabs .tab').forEach((t) => t.addEventListener('click', () => { ui.codexTab = t.dataset.tab; A.play('click'); renderCodexTab(); }));
    $('#logToggle').addEventListener('click', () => { $('.logpanel').classList.toggle('open'); });
    $('#btnLog').addEventListener('click', () => { $('.logpanel').classList.toggle('open'); });

    // close overlays on backdrop click
    for (const id of ['codex', 'help']) {
      $('#' + id).addEventListener('click', (e) => { if (e.target.id === id) $('#' + id).hidden = true; });
    }

    // start
    $('#btnStart').addEventListener('click', () => {
      A.unlock();
      A.play('link');
      $('#startScreen').hidden = true;
      ui.started = true;
      renderAll();
    });

    // keyboard
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!$('#codex').hidden) { closeCodex(); return; }
        if (!$('#help').hidden) { $('#help').hidden = true; return; }
        if (ui.mode || ui.selectedUid) { clearSelectionState(); renderAll(); }
      }
      if (e.key === ' ' && ui.started && !state.over && state.active === 'player' && !ui.busy && $('#codex').hidden && $('#help').hidden) {
        e.preventDefault();
        endPlayerTurn();
      }
    });

    // close preview on scroll of hand
    $('#hand').addEventListener('scroll', hidePreview, { passive: true });
  }

  function init() {
    $('#brandMark').innerHTML = Art.sigil('#f2cf86', 'brand');
    bind();
    newGame();
  }

  document.addEventListener('DOMContentLoaded', init);

  // expose a tiny debug API for automated checks
  window.AstralUI = {
    get state() { return state; },
    newGame, renderAll,
    debugStart() { $('#startScreen').hidden = true; ui.started = true; renderAll(); },
    _ui: ui, _G: G,
  };
})();
