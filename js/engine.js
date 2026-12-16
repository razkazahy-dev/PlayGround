/* ============================================================
   ASTRAL FRACTURE — Game Engine
   Aturan lengkap: Aether, lane, combat, Fracture Gauge, Awaken, Link.
   ============================================================ */
window.AstralGame = (function () {
  const { CARDS, DECK_LIST, LINKS, FRACTURE_STEPS, RARITIES } = AF;

  const SIDE_NAME = { player: 'Kamu', ai: 'Herald of the Void' };
  const other = (s) => (s === 'player' ? 'ai' : 'player');
  const MAX_AETHER = 8;
  const HAND_LIMIT = 7;
  const START_HP = 20;
  const MAX_LANES = 3;
  const MAX_RELICS = 2;

  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  let uidCounter = 0;
  function flagsFromDef(def) {
    const flags = {};
    (def.flags || []).forEach((f) => { flags[f] = true; });
    return flags;
  }

  function makeInst(defId, owner) {
    const def = CARDS[defId];
    return {
      uid: 'u' + (++uidCounter),
      defId, def, owner,
      sealed: false, awakened: false, ready: false,
      damage: 0, bonusAtk: 0, bonusHp: 0,
      attachments: [], flags: flagsFromDef(def), dead: false,
      enteredTurn: 0,
    };
  }

  function makeStats() {
    return { played: 0, attacks: 0, seals: 0, awakened: 0, links: 0, collapsed: 0 };
  }

  function makePlayer(side) {
    return {
      side, hp: START_HP, maxHp: START_HP,
      maxAether: 1, aether: 1,
      deck: [], hand: [], discard: [],
      lanes: [null, null, null], relics: [null, null],
      fatigue: 0, seals: 0,
      stats: makeStats(),
    };
  }

  function newGame() {
    uidCounter = 0;
    const player = makePlayer('player');
    const ai = makePlayer('ai');
    const state = {
      turn: 0, active: 'player', fracture: 0, lastRaiser: null,
      triggered: { 3: false, 6: false, 9: false },
      players: { player, ai },
      links: { player: {}, ai: {} },
      over: false, winner: null,
      events: [], log: [], resolving: false,
      stats: { player: player.stats, ai: ai.stats },
      started: false,
    };
    for (const side of ['player', 'ai']) {
      const p = state.players[side];
      p.deck = shuffle(DECK_LIST.map((id) => makeInst(id, side)));
      const insts = p.deck.splice(0, 5);
      p.hand = insts;
      insts.forEach((c) => { c.enteredTurn = 0; });
    }
    state.started = true;
    beginTurn(state, 'player');
    return state;
  }

  /* ---------------- Events & log ---------------- */
  function ev(state, obj) { state.events.push(obj); }
  function logMsg(state, text, cls) {
    state.log.push({ text, cls: cls || 'info', turn: state.turn });
    if (state.log.length > 120) state.log.shift();
  }
  function clearEvents(state) { state.events = []; }
  function pushBanner(state, title, sub, cls) {
    ev(state, { type: 'banner', title, sub: sub || '', cls: cls || 'cosmic' });
  }

  /* ---------------- Stats helpers ---------------- */
  function stat(inst) {
    if (!inst || !inst.def || inst.def.atk == null) return { atk: 0, hp: 0 };
    let atk = inst.def.atk + inst.bonusAtk;
    let hp = inst.def.hp + inst.bonusHp;
    for (const a of inst.attachments) {
      if (a.def.attach) { atk += a.def.attach.atk || 0; hp += a.def.attach.hp || 0; }
    }
    return { atk: Math.max(0, atk), hp: Math.max(0, hp) };
  }
  function remainingHp(inst) { return stat(inst).hp - inst.damage; }
  function hasFlag(inst, flag) { return !!inst.flags[flag]; }

  function allEntities(state) {
    const out = [];
    for (const side of ['player', 'ai']) {
      state.players[side].lanes.forEach((e, lane) => { if (e && !e.sealed && !e.dead) out.push({ side, lane, ent: e }); });
    }
    return out;
  }
  function boardEntities(state, side) {
    const p = state.players[side];
    return p.lanes.filter((e) => e && !e.sealed && !e.dead);
  }
  function enemyEntities(state, side) { return boardEntities(state, other(side)); }

  function hasActiveRelic(state, side, defId) {
    return state.players[side].relics.some((r) => r && !r.sealed && r.defId === defId);
  }
  function hasActiveEntity(state, side, defId) {
    return state.players[side].lanes.some((e) => e && !e.sealed && e.defId === defId);
  }

  /* ---------------- Cost ---------------- */
  function costOf(state, side, inst, seal) {
    const def = inst.def;
    let c = def.cost;
    if (def.type === 'echo' && hasActiveEntity(state, side, 'nullith')) c -= 1;
    if (defId(inst) === 'leviathan') c -= Math.floor(state.fracture / 2);
    if (seal) c -= 1;
    return Math.max(0, c);
  }
  function defId(inst) { return inst.defId; }

  /* ---------------- Fracture Gauge ---------------- */
  function addFracture(state, n, side, reason) {
    if (!n || n <= 0 || state.over) return;
    const before = state.fracture;
    state.fracture = Math.min(10, state.fracture + n);
    state.lastRaiser = side || state.lastRaiser;
    ev(state, { type: 'fracture', amount: n, value: state.fracture, before, side, reason: reason || '' });
    resolveThresholds(state);
  }

  function resolveThresholds(state) {
    if (state.resolving) return;
    state.resolving = true;
    let guard = 0;
    while (guard++ < 24 && !state.over) {
      if (state.fracture >= 10) { collapse(state); continue; }
      const next = [3, 6, 9].find((t) => state.fracture >= t && !state.triggered[t]);
      if (next == null) break;
      state.triggered[next] = true;
      triggerThreshold(state, next);
    }
    state.resolving = false;
  }

  function triggerThreshold(state, at) {
    const step = FRACTURE_STEPS.find((s) => s.at === at);
    const raiser = state.lastRaiser || 'player';
    logMsg(state, `⌁ FRACTURE ${at} — ${step.name}: ${step.desc}`, 'cosmic');
    pushBanner(state, step.name, `Fracture ${at}`, 'cosmic');
    ev(state, { type: 'threshold', at, name: step.name, side: raiser });

    if (at === 3) {
      const list = allEntities(state);
      list.forEach(({ ent }) => damageEntity(state, ent, 1, null, raiser));
    } else if (at === 6) {
      for (const side of ['player', 'ai']) {
        if (state.over) break;
        drawCards(state, side, 1);
        discardRandom(state, side, 1, 'Void Tithe');
      }
    } else if (at === 9) {
      descend(state, 'player', raiser);
      if (!state.over) descend(state, 'ai', raiser);
    }
    checkWin(state);
    updateLinks(state, true);
  }

  function collapse(state) {
    const raiser = state.lastRaiser || 'player';
    const victim = other(raiser);
    state.fracture = 0;
    state.triggered = { 3: false, 6: false, 9: false };
    state.lastRaiser = null;
    state.players[raiser].stats.collapsed++;
    logMsg(state, `☄ ASTRAL COLLAPSE — langit menjerit. ${SIDE_NAME[raiser]} memegang retakan terakhir.`, 'cosmic');
    pushBanner(state, 'Astral Collapse', `6 damage ke ${SIDE_NAME[victim]}`, 'collapse');
    ev(state, { type: 'threshold', at: 10, name: 'Astral Collapse', side: raiser });
    ev(state, { type: 'collapse', side: raiser });
    const list = allEntities(state);
    list.forEach(({ ent }) => damageEntity(state, ent, 2, null, raiser));
    if (!state.over) damageWarden(state, victim, 6, null, raiser);
    checkWin(state);
  }

  function descend(state, side, credit) {
    const p = state.players[side];
    const idx = p.deck.findIndex((c) => c.def.type === 'entity');
    const emptyLanes = p.lanes.map((e, i) => (e ? -1 : i)).filter((i) => i >= 0);
    if (idx < 0) return;
    if (!emptyLanes.length) {
      boardEntities(state, side).forEach((e) => { e.bonusAtk += 2; e.bonusHp += 2; });
      logMsg(state, `Lane penuh — semua Entity ${SIDE_NAME[side]} mendapat +2/+2.`, side === 'player' ? 'good' : 'bad');
      return;
    }
    const card = p.deck.splice(idx, 1)[0];
    const lane = emptyLanes[Math.floor(Math.random() * emptyLanes.length)];
    card.enteredTurn = state.turn;
    card.ready = false;
    p.lanes[lane] = card;
    ev(state, { type: 'summon', owner: side, lane, uid: card.uid, descended: true });
    logMsg(state, `Sovereign's Descent memanggil ${card.def.name} ke lane ${lane + 1}.`, side === 'player' ? 'good' : 'bad');
    onSummon(state, side, card);
  }

  /* ---------------- Drawing & discarding ---------------- */
  function drawCards(state, side, count) {
    const p = state.players[side];
    for (let i = 0; i < count; i++) {
      if (state.over) break;
      if (!p.deck.length) {
        p.fatigue++;
        logMsg(state, `${SIDE_NAME[side]} kehabisan deck — Rift Burn 2 damage.`, side === 'player' ? 'bad' : 'good');
        ev(state, { type: 'fatigue', side, amount: 2 });
        damageWarden(state, side, 2, null, null, { noMirror: false });
        continue;
      }
      const card = p.deck.shift();
      p.hand.push(card);
      ev(state, { type: 'draw', side, uid: card.uid });
    }
  }

  function discardRandom(state, side, count, reason) {
    const p = state.players[side];
    for (let i = 0; i < count; i++) {
      if (!p.hand.length || state.over) break;
      const idx = Math.floor(Math.random() * p.hand.length);
      const card = p.hand.splice(idx, 1)[0];
      p.discard.push(card);
      ev(state, { type: 'discard', side, uid: card.uid, defId: card.defId, reason: reason || '' });
      logMsg(state, `${SIDE_NAME[side]} membuang ${card.def.name} ke Discard (${reason || 'efek'}) — Fracture +1.`, side === 'player' ? 'bad' : 'good');
      addFracture(state, 1, side, reason || 'Discard');
    }
  }

  /* ---------------- Warden damage / heal ---------------- */
  function healWarden(state, side, n) {
    const p = state.players[side];
    const before = p.hp;
    p.hp = Math.min(p.maxHp, p.hp + n);
    if (p.hp !== before) {
      ev(state, { type: 'heal', side, amount: p.hp - before });
      logMsg(state, `${SIDE_NAME[side]} memulihkan ${p.hp - before} Vitality.`, side === 'player' ? 'good' : 'bad');
    }
  }

  function damageWarden(state, side, amount, sourceInst, creditSide, opts) {
    opts = opts || {};
    if (state.over || amount <= 0) return;
    const p = state.players[side];
    p.hp = Math.max(0, p.hp - amount);
    ev(state, { type: 'wardenDamage', target: side, amount, sourceUid: sourceInst ? sourceInst.uid : null });
    logMsg(state, `Warden ${SIDE_NAME[side]} menerima ${amount} damage.`, side === 'player' ? 'bad' : 'good');

    // Veyra passive: when Veyra damages enemy Warden
    if (sourceInst && sourceInst.defId === 'veyra' && sourceInst.owner === creditSide) {
      addFracture(state, 1, creditSide, 'Veyra, the Hollow Saint');
    }
    // Mirror of the First Wound (relic of the damaged side)
    if (!opts.noMirror && hasActiveRelic(state, side, 'mirror') && !state.over) {
      logMsg(state, 'Mirror of the First Wound memantulkan luka.', side === 'player' ? 'good' : 'bad');
      addFracture(state, 1, side, 'Mirror of the First Wound');
      if (!state.over) damageWarden(state, other(side), 1, null, side, { noMirror: true });
    }
    checkWin(state);
  }

  /* ---------------- Entity damage / death ---------------- */
  function damageEntity(state, ent, amount, sourceInst, creditSide) {
    if (!ent || ent.sealed || ent.dead || amount <= 0) return;
    ent.damage += amount;
    ev(state, { type: 'damage', uid: ent.uid, owner: ent.owner, lane: state.players[ent.owner].lanes.indexOf(ent), kind: 'entity', amount, sourceUid: sourceInst ? sourceInst.uid : null });
    if (ent.damage >= stat(ent).hp) {
      killEntity(state, ent, creditSide || ent.owner);
    }
  }

  function destroyEntity(state, ent, creditSide) {
    if (!ent || ent.sealed || ent.dead) return;
    killEntity(state, ent, creditSide || ent.owner);
  }

  function killEntity(state, ent, creditSide) {
    if (ent.dead) return;
    const p = state.players[ent.owner];
    const lane = p.lanes.indexOf(ent);
    if (lane >= 0) p.lanes[lane] = null;
    ent.dead = true;
    const credit = creditSide || ent.owner;
    ev(state, { type: 'death', uid: ent.uid, owner: ent.owner, lane, defId: ent.defId });
    logMsg(state, `☠ ${ent.def.name} hancur.`, 'death');

    // detach echoes
    const atts = ent.attachments.slice();
    ent.attachments = [];
    for (const a of atts) {
      state.players[a.owner].discard.push(a);
      ev(state, { type: 'echoBreak', uid: a.uid, hostUid: ent.uid, defId: a.defId });
      if (a.defId === 'echoLast') {
        logMsg(state, 'Echo of the Last Warden bergema — Fracture +2, draw 1.', 'awaken');
        addFracture(state, 2, a.owner, 'Echo of the Last Warden');
        drawCards(state, a.owner, 1);
      } else if (a.defId === 'whisper') {
        addFracture(state, 1, a.owner, 'Whisper of the Void');
      }
    }

    p.discard.push(ent);

    // death triggers
    if (ent.defId === 'penitent') {
      logMsg(state, 'Penitent of the Ninth Hour berbisik sebelum lenyap — Fracture +1, draw 1.', 'awaken');
      addFracture(state, 1, ent.owner, 'Penitent of the Ninth Hour');
      drawCards(state, ent.owner, 1);
    }

    // Choir of the Broken Sky grows whenever any other Entity dies
    for (const s of ['player', 'ai']) {
      state.players[s].lanes.forEach((c) => {
        if (c && !c.sealed && !c.dead && c.defId === 'choir') {
          c.bonusAtk += 1; c.bonusHp += 1;
          ev(state, { type: 'buff', uid: c.uid, amount: 1 });
        }
      });
    }

    addFracture(state, 1, credit, 'Entity hancur');
    checkWin(state);
  }

  function bounceEntity(state, ent, casterSide) {
    if (!ent || ent.sealed || ent.dead) return;
    const p = state.players[ent.owner];
    const lane = p.lanes.indexOf(ent);
    if (lane >= 0) p.lanes[lane] = null;
    const atts = ent.attachments.slice();
    ent.attachments = [];
    for (const a of atts) state.players[a.owner].discard.push(a);
    // reset to a fresh card in hand
    ent.damage = 0; ent.bonusAtk = 0; ent.bonusHp = 0; ent.flags = flagsFromDef(ent.def); ent.ready = false; ent.awakened = false; ent.sealed = false;
    p.hand.push(ent);
    ev(state, { type: 'bounce', uid: ent.uid, owner: ent.owner, lane, to: ent.owner });
    logMsg(state, `Riftwalk mengembalikan ${ent.def.name} ke tangan ${SIDE_NAME[ent.owner]}.`, 'info');
    updateLinks(state, true);
  }

  /* ---------------- Play validation ---------------- */
  function canPlay(state, side, inst, opts) {
    opts = opts || {};
    if (state.over) return { ok: false, reason: 'Permainan sudah berakhir.' };
    if (!state.started) return { ok: false, reason: 'Permainan belum dimulai.' };
    if (state.active !== side) return { ok: false, reason: 'Bukan giliranmu.' };
    const p = state.players[side];
    if (p.hand.indexOf(inst) < 0) return { ok: false, reason: 'Kartu tidak ada di tangan.' };
    const def = inst.def;
    const seal = !!opts.seal;
    if (seal && def.type !== 'entity' && def.type !== 'relic') {
      return { ok: false, reason: 'Hanya Entity dan Relic yang bisa di-Seal.' };
    }
    const cost = costOf(state, side, inst, seal);
    if (p.aether < cost) return { ok: false, reason: `Aether tidak cukup (butuh ${cost}).`, cost };
    if (def.type === 'entity') {
      if (opts.lane == null || p.lanes[opts.lane]) return { ok: false, reason: 'Pilih lane kosong.', cost };
    }
    if (def.type === 'relic') {
      if (p.relics[0] && p.relics[1]) return { ok: false, reason: 'Relic Row penuh (maks 2).', cost };
    }
    if (def.type === 'echo' || (def.type === 'rift' && def.target)) {
      if (opts.targetUid) {
        const t = findEntityByUid(state, opts.targetUid);
        if (!t) return { ok: false, reason: 'Target tidak valid.', cost };
        if (def.target.side === 'ally' && t.owner !== side) return { ok: false, reason: 'Target harus Entity milikmu.', cost };
        if (def.target.side === 'enemy' && t.owner === side) return { ok: false, reason: 'Target harus Entity musuh.', cost };
      }
    }
    return { ok: true, cost };
  }

  function needsTarget(inst) {
    return !!(inst.def.target);
  }
  function relicFull(state, side) {
    const p = state.players[side];
    return !!(p.relics[0] && p.relics[1]);
  }

  function findEntityByUid(state, uid) {
    for (const side of ['player', 'ai']) {
      const p = state.players[side];
      for (let i = 0; i < p.lanes.length; i++) {
        const e = p.lanes[i];
        if (e && e.uid === uid && !e.sealed && !e.dead) return e;
      }
    }
    return null;
  }
  function findRelicByUid(state, uid) {
    for (const side of ['player', 'ai']) {
      for (const r of state.players[side].relics) if (r && r.uid === uid && !r.sealed) return r;
    }
    return null;
  }
  function locateEntity(state, uid) {
    for (const side of ['player', 'ai']) {
      const p = state.players[side];
      for (let i = 0; i < p.lanes.length; i++) {
        const e = p.lanes[i];
        if (e && e.uid === uid) return { side, lane: i, ent: e };
      }
    }
    return null;
  }

  /* ---------------- Playing cards ---------------- */
  function playCard(state, side, uid, opts) {
    opts = opts || {};
    const p = state.players[side];
    const idx = p.hand.findIndex((c) => c.uid === uid);
    if (idx < 0) return { ok: false, reason: 'Kartu tidak ditemukan.' };
    const inst = p.hand[idx];
    const def = inst.def;
    const seal = !!opts.seal;

    // pre-validate target/lane
    let target = null;
    if (needsTarget(inst) && !seal) {
      target = findEntityByUid(state, opts.targetUid);
      if (!target) return { ok: false, reason: 'Pilih target Entity terlebih dahulu.' };
    }
    let lane = opts.lane;
    if (def.type === 'entity') {
      if (lane == null || lane < 0 || lane >= MAX_LANES || p.lanes[lane]) return { ok: false, reason: 'Pilih lane kosong.' };
    }
    if (def.type === 'relic') {
      lane = p.relics.findIndex((r) => !r);
      if (lane < 0) return { ok: false, reason: 'Relic Row penuh (maks 2).' };
    }

    const check = canPlay(state, side, inst, { seal, lane, targetUid: opts.targetUid });
    if (!check.ok) return check;
    const cost = check.cost;

    // pay
    p.aether -= cost;
    p.hand.splice(idx, 1);
    p.stats.played++;
    ev(state, { type: 'spend', side, amount: cost });

    if (seal) {
      inst.sealed = true; inst.ready = false; inst.enteredTurn = state.turn;
      p.seals++; p.stats.seals++;
      if (def.type === 'entity') p.lanes[lane] = inst; else p.relics[lane] = inst;
      ev(state, { type: 'seal', owner: side, lane, uid: inst.uid, cardType: def.type });
      logMsg(state, `✦ ${SIDE_NAME[side]} menyegel ${def.name} (${cost} Aether) — akan Awaken awal giliran berikutnya.`, side === 'player' ? 'good' : 'bad');
      // The Hollow Bride
      if (hasActiveEntity(state, side, 'bride') && inst.defId !== 'bride') {
        p.aether += 1;
        ev(state, { type: 'aether', side, amount: 1 });
        logMsg(state, 'The Hollow Bride menambal janji yang batal — +1 Aether.', side === 'player' ? 'good' : 'bad');
      }
      updateLinks(state, true);
      return { ok: true, seal: true };
    }

    if (def.type === 'entity') {
      inst.enteredTurn = state.turn;
      inst.ready = hasFlag(inst, 'riftstep');
      inst.sealed = false;
      p.lanes[lane] = inst;
      ev(state, { type: 'summon', owner: side, lane, uid: inst.uid });
      logMsg(state, `${SIDE_NAME[side]} memanggil ${def.name} ke lane ${lane + 1}.`, side === 'player' ? 'good' : 'bad');
      onSummon(state, side, inst);
    } else if (def.type === 'relic') {
      inst.enteredTurn = state.turn;
      inst.sealed = false;
      p.relics[lane] = inst;
      ev(state, { type: 'relic', owner: side, slot: lane, uid: inst.uid });
      logMsg(state, `${SIDE_NAME[side]} memasang relic ${def.name}.`, side === 'player' ? 'good' : 'bad');
    } else if (def.type === 'rift') {
      ev(state, { type: 'spell', side, uid: inst.uid, defId: inst.defId });
      logMsg(state, `${SIDE_NAME[side]} merapalkan ${def.name}.`, side === 'player' ? 'good' : 'bad');
      castSpell(state, side, inst, target);
      p.discard.push(inst);
    } else if (def.type === 'echo') {
      ev(state, { type: 'echo', side, uid: inst.uid, targetUid: target.uid, defId: inst.defId });
      logMsg(state, `${SIDE_NAME[side]} menempelkan ${def.name} pada ${target.def.name}.`, side === 'player' ? 'good' : 'bad');
      attachEcho(state, side, inst, target);
    }

    updateLinks(state);
    checkWin(state);
    return { ok: true, cost };
  }

  function onSummon(state, side, ent) {
    if (ent.defId === 'seraph') {
      const foes = enemyEntities(state, side);
      if (foes.length) {
        logMsg(state, 'Thorn-Crowned Seraph menebar duri — 1 damage ke semua Entity musuh.', side === 'player' ? 'good' : 'bad');
        foes.forEach((f) => damageEntity(state, f, 1, ent, side));
      }
    }
  }

  function attachEcho(state, side, echoInst, host) {
    host.attachments.push(echoInst);
    ev(state, { type: 'attached', uid: echoInst.uid, hostUid: host.uid, defId: echoInst.defId });
    // immediate effects
    if (echoInst.defId === 'litany') {
      host.ready = true;
    }
    // curse may kill the host instantly
    if (!host.dead && host.damage >= stat(host).hp) {
      killEntity(state, host, side);
    }
    updateLinks(state, true);
  }

  function castSpell(state, side, inst, target) {
    const enemy = other(side);
    switch (inst.defId) {
      case 'lance': {
        ev(state, { type: 'impact', uid: target.uid, amount: 3, spell: 'lance', from: side });
        if (target) damageEntity(state, target, 3, inst, side);
        addFracture(state, 1, side, 'Fracture Lance');
        break;
      }
      case 'vespers': {
        const foes = enemyEntities(state, side);
        ev(state, { type: 'impact', side: enemy, amount: 2, spell: 'vespers' });
        foes.forEach((f) => damageEntity(state, f, 2, inst, side));
        addFracture(state, 1, side, 'Starfall Vespers');
        break;
      }
      case 'riftwalk': {
        if (target) bounceEntity(state, target, side);
        addFracture(state, 1, side, 'Riftwalk');
        break;
      }
      case 'remembers': {
        drawCards(state, side, 3);
        discardRandom(state, side, 1, 'The Sky Remembers');
        addFracture(state, 1, side, 'The Sky Remembers');
        break;
      }
      case 'unmaking': {
        ev(state, { type: 'impact', uid: target.uid, amount: 99, spell: 'unmaking', from: side });
        if (target) destroyEntity(state, target, side);
        addFracture(state, 2, side, 'Chorus of Unmaking');
        break;
      }
      case 'sundering': {
        ev(state, { type: 'impact', side: 'all', amount: 3, spell: 'sundering' });
        const list = allEntities(state);
        list.forEach(({ ent }) => damageEntity(state, ent, 3, inst, side));
        addFracture(state, 2, side, 'The Sundering');
        if (state.fracture >= 7 && !state.over) {
          logMsg(state, 'Langit terbuka — The Sundering menghantam Warden musuh.', 'cosmic');
          damageWarden(state, enemy, 3, null, side);
        }
        break;
      }
    }
  }

  /* ---------------- Awaken ---------------- */
  function awakenEntity(state, side, lane) {
    const p = state.players[side];
    const e = p.lanes[lane];
    if (!e || !e.sealed) return;
    e.sealed = false;
    e.awakened = true;
    e.ready = true;
    e.bonusAtk += 1; e.bonusHp += 1;
    p.stats.awakened++;
    ev(state, { type: 'awaken', owner: side, lane, uid: e.uid, defId: e.defId });
    logMsg(state, `✦ ${e.def.name} AWAKEN!`, 'awaken');
    switch (e.defId) {
      case 'veyra': e.bonusAtk += 2; e.bonusHp += 2; e.flags.bulwark = true; break;
      case 'choir': e.bonusAtk += 1; e.bonusHp += 2; e.flags.hymn = true; break;
      case 'nyx': {
        const foeLane = state.players[other(side)].lanes[lane];
        if (foeLane && !foeLane.sealed) {
          logMsg(state, 'Nyx menusuk dari celah — 2 damage ke Entity di lane seberang.', side === 'player' ? 'good' : 'bad');
          ev(state, { type: 'impact', uid: foeLane.uid, amount: 2, spell: 'nyx', from: side });
          damageEntity(state, foeLane, 2, e, side);
        }
        break;
      }
      case 'gatewarden': e.bonusAtk += 1; e.bonusHp += 2; break;
      case 'penitent': e.bonusAtk += 1; e.bonusHp += 1; break;
      case 'seraph': e.bonusAtk += 2; e.bonusHp += 2; break;
      case 'nullith': drawCards(state, side, 2); break;
      case 'bride': damageWarden(state, other(side), 2, e, side); healWarden(state, side, 2); break;
      case 'leviathan': {
        const others = allEntities(state).filter(({ ent }) => ent !== e);
        others.forEach(({ ent }) => damageEntity(state, ent, 3, e, side));
        break;
      }
    }
    addFracture(state, 1, side, 'Awaken');
    checkWin(state);
  }

  function awakenRelic(state, side, slot) {
    const p = state.players[side];
    const r = p.relics[slot];
    if (!r || !r.sealed) return;
    r.sealed = false;
    r.awakened = true;
    p.stats.awakened++;
    ev(state, { type: 'awaken', owner: side, slot, uid: r.uid, defId: r.defId, cardType: 'relic' });
    logMsg(state, `✦ ${r.def.name} AWAKEN!`, 'awaken');
    switch (r.defId) {
      case 'crown': drawCards(state, side, 2); break;
      case 'sextant': p.aether += 2; ev(state, { type: 'aether', side, amount: 2 }); break;
      case 'mirror': healWarden(state, side, 3); break;
    }
    addFracture(state, 1, side, 'Awaken');
    checkWin(state);
  }

  /* ---------------- Combat ---------------- */
  function attackTargets(state, side, attackerUid) {
    const p = state.players[side];
    const attacker = p.lanes.find((e) => e && e.uid === attackerUid);
    if (!attacker || attacker.sealed || !attacker.ready) return { ok: false, face: false, uids: [] };
    if (stat(attacker).atk <= 0) return { ok: false, face: false, uids: [] };
    const foes = enemyEntities(state, side);
    if (!foes.length) return { ok: true, face: true, uids: [] };
    const bulwarks = foes.filter((f) => hasFlag(f, 'bulwark'));
    const pool = bulwarks.length ? bulwarks : foes;
    return { ok: true, face: false, uids: pool.map((f) => f.uid) };
  }

  function attack(state, side, attackerUid, targetUid) {
    if (state.over) return { ok: false, reason: 'Permainan selesai.' };
    if (state.active !== side) return { ok: false, reason: 'Bukan giliranmu.' };
    const p = state.players[side];
    const enemySide = other(side);
    const attacker = p.lanes.find((e) => e && e.uid === attackerUid);
    if (!attacker || attacker.sealed) return { ok: false, reason: 'Entity tidak valid.' };
    if (!attacker.ready) return { ok: false, reason: 'Entity belum siap menyerang.' };
    const targets = attackTargets(state, side, attackerUid);
    if (!targets.ok) return { ok: false, reason: 'Tidak bisa menyerang.' };
    let target = null;
    if (targetUid === 'face') {
      if (!targets.face) return { ok: false, reason: 'Ada Entity musuh yang menghalangi.' };
    } else {
      if (!targets.uids.includes(targetUid)) return { ok: false, reason: 'Target tidak valid (cek Bulwark).' };
      target = findEntityByUid(state, targetUid);
      if (!target) return { ok: false, reason: 'Target hilang.' };
    }

    attacker.ready = false;
    p.stats.attacks++;
    const sa = stat(attacker);
    ev(state, { type: 'attack', side, uid: attacker.uid, targetUid: targetUid === 'face' ? 'face' : target.uid, lane: p.lanes.indexOf(attacker) });
    logMsg(state, `⚔ ${attacker.def.name} (${sa.atk}/${sa.hp}) menyerang ${target ? target.def.name : 'Warden ' + SIDE_NAME[enemySide]}.`, side === 'player' ? 'good' : 'bad');

    // The Hollow Chorus echo trigger
    for (const a of attacker.attachments.slice()) {
      if (a.defId === 'hollowChorus') {
        addFracture(state, 1, side, 'The Hollow Chorus');
        if (!state.over) damageWarden(state, enemySide, 1, null, side);
      }
    }
    if (state.over) return { ok: true };

    if (target) {
      const saNow = stat(attacker);
      const st = stat(target);
      const retaliation = st.atk;
      damageEntity(state, target, saNow.atk, attacker, side);
      // simultaneous retaliation
      if (retaliation > 0) damageEntity(state, attacker, retaliation, target, enemySide);
    } else {
      damageWarden(state, enemySide, sa.atk, attacker, side);
    }

    // Eventide Convergence link: Nyx pierces the Warden
    if (!state.over && state.links[side].eventide && attacker.defId === 'nyx' && !attacker.dead) {
      logMsg(state, 'Eventide Convergence — sisa tebasan Nyx mencapai Warden musuh (2 damage).', 'link');
      ev(state, { type: 'linkPulse', side, link: 'eventide' });
      damageWarden(state, enemySide, 2, null, side);
    }

    updateLinks(state, true);
    checkWin(state);
    return { ok: true };
  }

  /* ---------------- Links ---------------- */
  function computeLinks(state, side) {
    const p = state.players[side];
    const ids = new Set();
    p.lanes.forEach((e) => { if (e && !e.sealed && !e.dead) ids.add(e.defId); });
    p.relics.forEach((r) => { if (r && !r.sealed) ids.add(r.defId); });
    p.lanes.forEach((e) => { if (e && !e.sealed && !e.dead) e.attachments.forEach((a) => ids.add(a.defId)); });
    const active = {};
    for (const link of LINKS) {
      if (link.cards.every((id) => ids.has(id))) active[link.id] = true;
    }
    return active;
  }

  function updateLinks(state, silent) {
    for (const side of ['player', 'ai']) {
      const next = computeLinks(state, side);
      const prev = state.links[side] || {};
      for (const id of Object.keys(next)) {
        if (!prev[id]) {
          const link = LINKS.find((l) => l.id === id);
          if (link) {
            state.players[side].stats.links++;
            ev(state, { type: 'link', side, link: id, name: link.name });
            logMsg(state, `⛓ LINK AKTIF — ${link.name} (${SIDE_NAME[side]}): ${link.desc}`, 'link');
            pushBanner(state, 'LINK', link.name, 'link');
          }
        }
      }
      for (const id of Object.keys(prev)) {
        if (!next[id]) {
          const link = LINKS.find((l) => l.id === id);
          if (link) logMsg(state, `Link ${link.name} padam.`, 'info');
        }
      }
      state.links[side] = next;
    }
  }

  /* ---------------- Turn flow ---------------- */
  function beginTurn(state, side) {
    if (state.over) return;
    state.turn++;
    state.active = side;
    const p = state.players[side];
    logMsg(state, `── Giliran ${state.turn}: ${SIDE_NAME[side]} ──`, 'turn');

    // 1. Awaken sealed cards
    const sealedLanes = [];
    p.lanes.forEach((e, i) => { if (e && e.sealed) sealedLanes.push(i); });
    for (const lane of sealedLanes) { if (state.over) break; awakenEntity(state, side, lane); }
    const sealedRelics = [];
    p.relics.forEach((r, i) => { if (r && r.sealed) sealedRelics.push(i); });
    for (const slot of sealedRelics) { if (state.over) break; awakenRelic(state, side, slot); }
    updateLinks(state, true);

    if (state.over) return;

    // 2. Refresh readiness
    p.lanes.forEach((e) => { if (e && !e.sealed && !e.dead) e.ready = true; });

    // 3. Aether
    p.maxAether = Math.min(MAX_AETHER, p.maxAether + 1);
    p.aether = p.maxAether;

    // 4. Draw
    drawCards(state, side, 1);
    if (state.over) return;

    // 6. Relic start-of-turn triggers
    p.relics.forEach((r) => {
      if (!r || r.sealed || state.over) return;
      if (r.defId === 'crown') {
        logMsg(state, 'Crown of the Blind Star berdenyut — Fracture +1, +1 Aether.', side === 'player' ? 'good' : 'bad');
        ev(state, { type: 'relicPulse', side, uid: r.uid, defId: 'crown' });
        p.aether += 1;
        addFracture(state, 1, side, 'Crown of the Blind Star');
      } else if (r.defId === 'sextant') {
        if (state.fracture >= 5) {
          logMsg(state, 'Sextant of Dead Stars menemukan satu bintang yang belum padam — draw 1.', side === 'player' ? 'good' : 'bad');
          ev(state, { type: 'relicPulse', side, uid: r.uid, defId: 'sextant' });
          drawCards(state, side, 1);
        }
      }
    });
    if (state.over) return;

    // 7. Link start triggers
    if (state.links[side].lastLitany) {
      logMsg(state, 'The Last Litany bergema — heal 2, Fracture +1.', 'link');
      ev(state, { type: 'linkPulse', side, link: 'lastLitany' });
      healWarden(state, side, 2);
      addFracture(state, 1, side, 'The Last Litany');
    }
    updateLinks(state, true);
    checkWin(state);
  }

  function endTurn(state, side) {
    if (state.over) return { ok: false };
    if (state.active !== side) return { ok: false };
    const p = state.players[side];
    const enemy = other(side);

    // end-of-turn: Hymn (awakened Choir)
    for (const e of p.lanes.slice()) {
      if (!e || e.sealed || e.dead) continue;
      if (e.defId === 'choir' && hasFlag(e, 'hymn')) {
        logMsg(state, 'Choir of the Broken Sky melagukan Hymn — 1 damage ke Warden musuh.', side === 'player' ? 'good' : 'bad');
        ev(state, { type: 'hymn', side, uid: e.uid });
        damageWarden(state, enemy, 1, null, side);
      }
    }
    if (state.over) { finishTurn(state); return { ok: true }; }

    // end-of-turn: Hollow Hymn link
    if (state.links[side].hollowHymn) {
      logMsg(state, 'Hollow Hymn — 2 damage ke semua Entity musuh, heal 2.', 'link');
      ev(state, { type: 'linkPulse', side, link: 'hollowHymn' });
      enemyEntities(state, side).forEach((f) => damageEntity(state, f, 2, null, side));
      healWarden(state, side, 2);
    }
    if (state.over) { finishTurn(state); return { ok: true }; }

    // hand limit
    if (p.hand.length > HAND_LIMIT) {
      logMsg(state, `Tangan ${SIDE_NAME[side]} melebihi ${HAND_LIMIT} kartu.`, 'info');
      discardRandom(state, side, p.hand.length - HAND_LIMIT, 'Batas tangan');
    }
    if (state.over) { finishTurn(state); return { ok: true }; }
    updateLinks(state, true);
    finishTurn(state);
    return { ok: true };
  }

  function finishTurn(state) {
    checkWin(state);
    if (state.over) return;
    beginTurn(state, other(state.active));
  }

  function checkWin(state) {
    if (state.over) return;
    for (const side of ['player', 'ai']) {
      if (state.players[side].hp <= 0) {
        state.over = true;
        state.winner = other(side);
        logMsg(state, state.winner === 'player' ? '✦ Kemenangan! Warden musuh telah lenyap.' : '☠ Kekalahan. Warden-mu terurai menjadi debu bintang.', 'cosmic');
        ev(state, { type: 'win', winner: state.winner });
        return;
      }
    }
  }

  /* ---------------- Forfeit ---------------- */
  function forfeit(state, side) {
    if (state.over) return;
    state.over = true;
    state.winner = other(side);
    logMsg(state, `${SIDE_NAME[side]} menyerah.`, 'cosmic');
    ev(state, { type: 'win', winner: state.winner });
  }

  return {
    newGame, clearEvents, playCard, canPlay, attack, attackTargets, endTurn, forfeit,
    stat, remainingHp, hasFlag, costOf, needsTarget, relicFull, findEntityByUid,
    boardEntities, enemyEntities, allEntities, locateEntity, other, SIDE_NAME,
    MAX_LANES, MAX_RELICS, HAND_LIMIT, MAX_AETHER, costOf, hasActiveEntity, hasActiveRelic,
  };
})();
