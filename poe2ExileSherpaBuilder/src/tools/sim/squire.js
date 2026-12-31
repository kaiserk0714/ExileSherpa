// 종자(나이트 '존경받는 스승'의 종자 소환) 계산 1차 판: 종자를 플레이어와 따로 계산해 맵 시뮬레이션 피해에 더한다
// Squire (Knight 'Esteemed Mentor' Summon Squire) first version: computed apart from the player and added to the map simulation damage.
//
// 종자 규칙(게임 자료 skills.json '종자 소환'):
//   플레이어보다 1레벨 낮음 · 부적이 아닌 근접 무도 무기만 · 근접 공격, 함성, 징표만 · 장비가 주는 스킬은 못 씀
//   8초 안에 쓴 서로 다른 스킬 하나당 피해 20% 증폭 · 받는 피해 80% 감폭 · 소환수 원소 저항 +30%
// 계산 방법:
//   1. 종자가 쓸 근접 공격 후보마다 엔진으로 종자 레벨의 빌드를 만들고, 패시브 없이(종자는 패시브가 없다) 피해를 계산해 가장 센 것을 고른다
//      (보조 젬·장비는 엔진이 그 공격에 맞춰 고른다. 종자 장비 칸은 무기·투구·갑옷·장갑·장화)
//   2. 플레이어의 패시브·장비에서 동료·소환수·범위 안 아군에게 주는 피해·공격 속도·추가 피해 줄을 모아 곱한다
//   3. 서로 다른 스킬 수(가정값 ASSUME.skills)만큼 20%씩 증폭
// 가정값: 종자가 번갈아 쓰는 서로 다른 스킬 수 2(공격 1 + 함성·종 등 1). poe.ninja 95~98레벨 나이트 10명 중 8명이 2종 이상
(function (root) {
  const ASSUME = { skills: 2, perSkill: 0.2 };
  const SQ_W = new Set(['quarterstaff', 'mace2', 'mace1', 'sword2', 'sword1', 'spear', 'axe1', 'axe2', 'dagger', 'flail', 'claw']);
  const SQ_NODE = /^Grants Skill: (?:Level \(?[\d-]+\)? )?Summon Squire$/;

  // 찍은 전직 노드가 종자 소환을 주는지
  function hasSquire(ctx, r) {
    const an = ctx.E.AN[r.o.asc];
    return !!an && r.A.order.some(i => (an.get(i)?.s || []).some(s => SQ_NODE.test(ctx.D.S[s]?.[0] || '')));
  }

  // 플레이어 패시브·장비에서 종자에게 가는 피해 배수
  const NUM = t => +(t.match(/(\d+(?:\.\d+)?)%/) || [0, 0])[1];
  function companionMult(ctx, r, gear) {
    const { D, E } = ctx, lines = [];
    for (const i of r.T.order) for (const s of E.N.get(i)?.s || []) lines.push(D.S[s]?.[0] || '');
    const an = E.AN[r.o.asc];
    for (const i of r.A.order) for (const s of an?.get(i)?.s || []) lines.push(D.S[s]?.[0] || '');
    for (const e of gear || r.E || []) for (const m of e.mods || []) lines.push(m[0]);
    let inc = 0, extra = 0, spd = 0;
    const got = [];
    for (const t of lines) {
      if (/^(Companions|Minions) deal \d+% increased Damage$/.test(t) || /^Allies in your Presence deal \d+% increased Damage$/.test(t)) { inc += NUM(t); got.push(t); }
      else if (/^(Companions|Minions) gain \d+% of (Physical )?Damage as Extra \w+ Damage$/.test(t) || /^(Companions|Minions) gain \d+% Damage as Extra \w+ Damage$/.test(t)) { extra += NUM(t); got.push(t); }
      else if (/^(Companions|Minions) have \d+% increased (Attack|Attack and Cast) Speed$/.test(t)) { spd += NUM(t); got.push(t); }
    }
    return { mult: (1 + inc / 100) * (1 + extra / 100) * (1 + spd / 100), inc, extra, spd, lines: got };
  }

  // 종자 레벨에서 가장 센 근접 공격(레벨·전직마다 한 번만 계산해 둔다)
  const CACHE = new Map();
  function bestAttack(ctx, cls, asc, lv) {
    const key = `${cls}|${asc}|${lv}`;
    if (CACHE.has(key)) return CACHE.get(key);
    const { D, E, K } = ctx, cn = D.C[cls].n;
    const gl = g => K.GL[Math.max(1, g.T || 1) - 1] || 1;
    const C = D.G0.filter(g => E.isMain(g) && g.st.includes('Attack') && g.st.includes('Melee') && gl(g) <= lv && E.weaponsFor(g, cn, asc).some(w => SQ_W.has(w)));
    let best = null;
    for (const g of C) {
      try {
        const w = E.weaponsFor(g, cn, asc).filter(x => SQ_W.has(x))[0];
        const r = E.generate({ cls, asc, main: D.G.indexOf(g), lv, style: 'bal', weapon: w, boost: [], uni: 1, qp: 1 });
        const x = K.calc(r, { boss: 0, q: 0, uni: {} }, []);
        const dps = x ? x.a.dps : 0;
        if (!best || dps > best.dps) best = { g, weapon: r.P.weapon, dps, by: { ...(x?.a.by || {}) }, sup: (r.U.main || []).map(q => q.s.n), tags: g.st };
      } catch (e) { /* 계산 못 하는 후보는 넘긴다 */ }
    }
    CACHE.set(key, best);
    return best;
  }

  // 종자 계산 결과: 없으면 null
  function squireOf(ctx, r, gear) {
    if (!hasSquire(ctx, r)) return null;
    const lv = Math.max(1, (r.o.lv || 90) - 1);
    const b = bestAttack(ctx, r.o.cls, r.o.asc, lv);
    if (!b) return null;
    const cm = companionMult(ctx, r, gear);
    const more = 1 + ASSUME.perSkill * ASSUME.skills;
    return { skill: b.g.n, skillKo: b.g.k, weapon: b.weapon, sup: b.sup, base: b.dps, mult: cm.mult, more, dps: b.dps * cm.mult * more, by: b.by, lines: cm.lines, lv };
  }

  // 플레이어 계산 결과(x)에 종자 피해를 더한다. 속성별 비율도 피해량 기준으로 합친다
  function merge(x, sq) {
    if (!x || !sq || !(sq.dps > 0)) return x;
    const norm = (by, dps) => { const t = Object.values(by || {}).reduce((a, v) => a + v, 0); return t > 0 ? Object.fromEntries(Object.entries(by).map(([k, v]) => [k, (v / t) * dps])) : {}; };
    const a = norm(x.a.by, x.a.dps), b = norm(sq.by, sq.dps), by = { ...a };
    for (const [k, v] of Object.entries(b)) by[k] = (by[k] || 0) + v;
    return { ...x, a: { ...x.a, dps: x.a.dps + sq.dps, by, squire: sq.dps, own: x.a.dps } };
  }

  const api = { ASSUME, hasSquire, companionMult, bestAttack, squireOf, merge };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.SquireSim = api;
})(typeof window !== 'undefined' ? window : globalThis);
