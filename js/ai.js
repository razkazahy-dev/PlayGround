/* ============================================================
   ASTRAL FRACTURE — AI (Herald of the Void)
   Heuristik: mainkan kartu, gunakan Link & Awaken, serang dengan trade terbaik.
   ============================================================ */
window.AstralAI = (function () {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  function allyEntities(G, state, side) { return G.boardEntities(state, side); }

  function bestAllyTarget(state, side, prefer) {
    const G = AstralGame;
    const list = G.boardEntities(state, side);
    if (!list.length) return null;
    const scored = list.map((e) => {
      const s = G.stat(e);
      let score = s.atk * 2 + G.remainingHp(e);
      if (prefer === 'atk') score = s.atk * 4 + G.remainingHp(e);
      if (prefer === 'hp') score = G.remainingHp(e) * 2 + s.atk;
      if (prefer === 'ready') score += e.ready ? 6 : 0;
      return { e, score };
    }).sort((a, b) => b.score - a.score);
    return scored[0].e;
  }

  function bestEnemyTarget(state, side, mode) {
    const G = AstralGame;
    const foeSide = G.other(side);
    const list = G.boardEntities(state, foeSide);
    if (!list.length) return null;
    if (mode === 'kill') {
      // prefer a killable target (with lance=3)
      const killable = list.filter((e) => G.remainingHp(e) <= 3);
      const pool = killable.length ? killable : list;
      return pool.slice().sort((a, b) => (G.stat(b).atk * 2 + G.remainingHp(b)) - (G.stat(a).atk * 2 + G.remainingHp(a)))[0];
    }
    return list.slice().sort((a, b) => {
      const sa = G.stat(a), sb = G.stat(b);
      return (sb.atk * 2 + G.remainingHp(b) + (b.def.rarity === 'sovereign' ? 3 : 0)) - (sa.atk * 2 + G.remainingHp(a) + (a.def.rarity === 'sovereign' ? 3 : 0));
    })[0];
  }

  function choosePlay(api) {
    const G = AstralGame;
    const state = api.state;
    const side = 'ai';
    const p = state.players[side];
    const foe = state.players[G.other(side)];
    const hand = p.hand.slice();
    const emptyLane = p.lanes.findIndex((e) => !e);
    const relicFree = !p.relics[0] || !p.relics[1];
    const can = (inst, opts) => G.canPlay(state, side, inst, opts || {}).ok;

    const has = (id) => hand.find((c) => c.defId === id && can(c, c.def.type === 'entity' ? { lane: emptyLane } : c.def.type === 'relic' ? {} : { targetUid: '' }));

    // 1) Lethal Sundering
    const sund = hand.find((c) => c.defId === 'sundering');
    if (sund && can(sund) && foe.hp <= 3 + (state.fracture >= 5 ? 6 : 0)) {
      return { uid: sund.uid, opts: {} };
    }
    // 2) Lethal Vespers (foe entities count as blockers, so only if it wipes board and... just play if strong)
    // 3) Relics first
    for (const id of ['crown', 'mirror', 'sextant']) {
      const c = hand.find((x) => x.defId === id);
      if (c && relicFree && can(c, {})) return { uid: c.uid, opts: {} };
    }
    // 4) Lethal-from-hand? nothing direct except sundering.
    // 5) Removes: unmaking
    const unmaking = hand.find((c) => c.defId === 'unmaking');
    if (unmaking) {
      const target = bestEnemyTarget(state, side, 'kill');
      if (target && can(unmaking, { targetUid: target.uid })) {
        const s = G.stat(target);
        if (s.atk >= 3 || G.remainingHp(target) >= 5 || target.def.rarity === 'sovereign') {
          return { uid: unmaking.uid, opts: { targetUid: target.uid } };
        }
      }
    }
    // 6) Lance on valuable target
    const lance = hand.find((c) => c.defId === 'lance');
    if (lance) {
      const target = bestEnemyTarget(state, side, 'kill');
      if (target && can(lance, { targetUid: target.uid })) {
        const kill = G.remainingHp(target) <= 3;
        if (kill || G.stat(target).atk >= 4) return { uid: lance.uid, opts: { targetUid: target.uid } };
      }
    }
    // 7) Vespers if 2+ enemy entities
    const vespers = hand.find((c) => c.defId === 'vespers');
    if (vespers) {
      const foes = G.boardEntities(state, G.other(side));
      if (foes.length >= 2 && can(vespers)) return { uid: vespers.uid, opts: {} };
    }
    // 8) Riftwalk bounce a threat
    const riftwalk = hand.find((c) => c.defId === 'riftwalk');
    if (riftwalk) {
      const target = bestEnemyTarget(state, side, 'kill');
      if (target && can(riftwalk, { targetUid: target.uid })) {
        const s = G.stat(target);
        const worth = s.atk >= 3 || (G.remainingHp(target) >= 5) || (target.bonusAtk + target.bonusHp >= 2);
        if (worth) return { uid: riftwalk.uid, opts: { targetUid: target.uid } };
      }
    }
    // 9) Remembers if hand small enough
    const remembers = hand.find((c) => c.defId === 'remembers');
    if (remembers && p.hand.length <= 6 && can(remembers)) return { uid: remembers.uid, opts: {} };

    // 10) Echoes on own entities
    for (const id of ['hollowChorus', 'litany', 'echoLast']) {
      const c = hand.find((x) => x.defId === id);
      if (!c) continue;
      const target = bestAllyTarget(state, side, id === 'litany' ? 'ready' : id === 'echoLast' ? 'hp' : 'atk');
      if (target && can(c, { targetUid: target.uid })) return { uid: c.uid, opts: { targetUid: target.uid } };
    }
    const whisper = hand.find((x) => x.defId === 'whisper');
    if (whisper) {
      const target = bestEnemyTarget(state, side, 'kill');
      if (target && can(whisper, { targetUid: target.uid })) return { uid: whisper.uid, opts: { targetUid: target.uid } };
    }

    // 11) Sundering if it kills something good and board is not self-destructive
    if (sund && can(sund)) {
      const foes = G.boardEntities(state, G.other(side));
      const myUnits = G.boardEntities(state, side);
      const killsFoe = foes.filter((e) => G.remainingHp(e) <= 3).length;
      const losesMine = myUnits.filter((e) => G.remainingHp(e) <= 3).length;
      if (killsFoe >= 1 && killsFoe >= losesMine) return { uid: sund.uid, opts: {} };
    }

    // 12) Entities: strongest affordable first
    if (emptyLane >= 0) {
      const ents = hand.filter((c) => c.def.type === 'entity')
        .map((c) => ({ c, cost: G.costOf(state, side, c, false) }))
        .filter(({ c, cost }) => cost <= p.aether && can(c, { lane: emptyLane }))
        .sort((a, b) => (b.cost - a.cost) || ((b.c.def.atk + b.c.def.hp) - (a.c.def.atk + a.c.def.hp)));
      if (ents.length) return { uid: ents[0].c.uid, opts: { lane: emptyLane } };
    }

    // 13) Seal something (leftover aether) — Entity or Relic with an Awaken bonus
    if (emptyLane >= 0) {
      const seals = hand.filter((c) => c.def.type === 'entity' && c.def.awaken)
        .map((c) => ({ c, cost: G.costOf(state, side, c, true) }))
        .filter(({ c, cost }) => cost <= p.aether && can(c, { seal: true, lane: emptyLane }))
        .sort((a, b) => (b.cost - a.cost) || ((b.c.def.atk + b.c.def.hp) - (a.c.def.atk + a.c.def.hp)));
      if (seals.length) return { uid: seals[0].c.uid, opts: { seal: true, lane: emptyLane } };
    }
    if (relicFree) {
      const rseals = hand.filter((c) => c.def.type === 'relic' && c.def.awaken)
        .map((c) => ({ c, cost: G.costOf(state, side, c, true) }))
        .filter(({ c, cost }) => cost <= p.aether && can(c, { seal: true }));
      if (rseals.length) return { uid: rseals[0].c.uid, opts: { seal: true } };
    }
    return null;
  }

  function chooseAttack(api) {
    const G = AstralGame;
    const state = api.state;
    const side = 'ai';
    const p = state.players[side];
    const foe = state.players[G.other(side)];
    const ready = p.lanes.filter((e) => e && !e.sealed && e.ready && G.stat(e).atk > 0);
    if (!ready.length) return null;
    const foes = G.boardEntities(state, G.other(side));

    // If no enemies: everyone attacks face
    if (!foes.length) {
      const e = ready.slice().sort((a, b) => G.stat(b).atk - G.stat(a).atk)[0];
      return { uid: e.uid, targetUid: 'face' };
    }

    // Score every (attacker, target) pair
    const wrap = foes.filter((f) => G.hasFlag(f, 'bulwark'));
    const pool = wrap.length ? wrap : foes;
    const pairs = [];
    for (const a of ready) {
      const sa = G.stat(a);
      const aHp = G.remainingHp(a);
      for (const t of pool) {
        const st = G.stat(t);
        const tHp = G.remainingHp(t);
        const kills = sa.atk >= tHp;
        const dies = st.atk >= aHp;
        let score = 0;
        if (kills) score += 8 + st.atk * 2 + tHp * 0.5 + (t.def.rarity === 'sovereign' ? 4 : 0);
        else score += sa.atk * 0.7;
        if (dies) score -= 5 + sa.atk * 2 + aHp * 0.5;
        if (tHp <= sa.atk && st.atk < aHp) score += 3; // clean kill
        if (t.defId === 'gatewarden' && !kills) score -= 1;
        pairs.push({ a, t, score });
      }
    }
    pairs.sort((x, y) => y.score - x.score);
    for (const pair of pairs) {
      const res = api.attackTargets(side, pair.a.uid);
      if (res.ok && res.uids.includes(pair.t.uid) && pair.score > -1) {
        return { uid: pair.a.uid, targetUid: pair.t.uid };
      }
    }
    return null;
  }

  async function takeTurn(api) {
    const side = 'ai';
    let guard = 0;
    await sleep(520);
    while (guard++ < 20) {
      if (api.state.over || api.state.active !== side) break;
      const act = choosePlay(api);
      if (!act) break;
      const res = api.play(side, act.uid, act.opts);
      if (!res || !res.ok) break;
      await sleep(680);
    }
    guard = 0;
    while (guard++ < 12) {
      if (api.state.over || api.state.active !== side) break;
      const atk = chooseAttack(api);
      if (!atk) break;
      const res = api.attack(side, atk.uid, atk.targetUid);
      if (!res || !res.ok) break;
      await sleep(700);
    }
    if (!api.state.over && api.state.active === side) {
      await sleep(450);
      api.endTurn(side);
    }
  }

  return { takeTurn };
})();
