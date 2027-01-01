// 반려수 메타 젬(종자 소환 등) 계산: 반려수를 플레이어와 따로 계산해 피해에 더한다
// 규칙은 전부 메카닉 자료에서 읽는다 (cowork/rule.md 최우선 규칙)
//   - 어떤 노드가 반려수 메타 젬을 주는지: M.grantSources (passive-nodes "Grants Skill", catalog 전직 출처)
//   - 메타·반려수 여부: M.isMeta, M.isCompanion (tag-links → term-candidates, PoB tagString)
//   - 꽂을 수 있는 스킬: M.canSocketMeta (툴팁 "Can only use …", "Cannot use Skills granted by Equipment")
//   - 무기: M.metaRule().weapon (툴팁 "Can only use Non-Talisman Melee Martial Weapons")
//   - 레벨: M.metaRule().levelOffset (툴팁 "is one level lower than you")
//   - 스킬 수 증폭: M.metaRule().morePerSkill (툴팁 "deals 20% more Damage for each different Skill … past 8 seconds")
// 자료에 없어서 자체 규칙으로 둔 것은 SELF에 모아 결과에 같이 돌려준다
(function (root) {
  // 자체 규칙: 메카닉 자료에 없는 값 (결과의 selfRules로 표시)
  const SELF = {
    // 무기 종류 이름은 엔진 무기 키를 쓴다. 근접 무도 무기 = 활·석궁·부적을 뺀 무도 무기 (부적은 툴팁 Non-Talisman으로 뺌)
    meleeWeapons: ['quarterstaff', 'mace2', 'mace1', 'sword2', 'sword1', 'spear', 'dagger'],
    // 젬 칸 수: 메카닉 자료에 고정값이 없다(젬마다 다름). 기본값은 사이트 종자 자료(D.SQ.sockets), 없으면 5
    socketsDefault: 5,
    // 자동 구성에서 꽂아 볼 서로 다른 스킬 수의 한도
    planSkills: 3,
    // 보조젬 단계(I~V)를 구할 수 있는 레벨 (app/core/compute.js와 같음)
    supLv: [1, 1, 16, 33, 45, 55]
  };

  // 빌드가 반려수 메타 젬을 쓸 수 있는지: 찍은 전직 노드 중 메카닉 자료상 반려수 메타 젬을 주는 노드
  function companionOf(ctx, r) {
    const { E } = ctx, M = ctx.M || E.M;
    const an = E.AN[r.o.asc];
    if (!an) return null;
    for (const i of r.A.order) {
      const n = an.get(i);
      if (!n) continue;
      for (const g of M.granted()) {
        if (!g.from.some(f => f.type === 'ascendancy_node' && (f.name === n.n || f.id === `passive-node:${n.id}`))) continue;
        if (M.isMeta(g.name) && M.isCompanion(g.name)) return { meta: g.name, node: n.n, rule: M.metaRule(g.name), src: g.from.map(f => f.src) };
      }
    }
    return null;
  }

  // 플레이어 패시브·전직·장비에서 반려수에게 가는 피해 배수 (문구 그대로 읽음)
  const NUM = t => +(t.match(/(\d+(?:\.\d+)?)%/) || [0, 0])[1];
  function allyMult(ctx, r, gear) {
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

  // 반려수가 쓸 공격 후보: 메카닉 규칙으로 꽂을 수 있고, 근접 무도 무기로 쓸 수 있는 공격
  const CACHE = new Map();
  function candidates(ctx, comp, cls, asc, lv) {
    const { D, E, K } = ctx, M = ctx.M || E.M, cn = D.C[cls].n;
    const gl = g => K.GL[Math.max(1, g.T || 1) - 1] || 1;
    const W = new Set(SELF.meleeWeapons);
    return D.G0.filter(g => E.isMain(g) && gl(g) <= lv && M.canSocketMeta(comp.meta, g.n, g.st).ok && E.weaponsFor(g, cn, asc).some(w => W.has(w)));
  }
  function bestAttack(ctx, comp, cls, asc, lv) {
    const key = `${comp.meta}|${cls}|${asc}|${lv}`;
    if (CACHE.has(key)) return CACHE.get(key);
    const { D, E, K } = ctx, cn = D.C[cls].n;
    const W = new Set(SELF.meleeWeapons);
    let best = null;
    for (const g of candidates(ctx, comp, cls, asc, lv)) {
      try {
        const w = E.weaponsFor(g, cn, asc).filter(x => W.has(x))[0];
        const r = E.generate({ cls, asc, main: D.G.indexOf(g), lv, style: 'bal', weapon: w, boost: [], uni: 1, qp: 1 });
        const x = K.calc(r, { boss: 0, q: 0, uni: {} }, []);
        const dps = x ? x.a.dps : 0;
        if (!best || dps > best.dps) best = { g, weapon: r.P.weapon, dps, by: { ...(x?.a.by || {}) }, sup: (r.U.main || []).map(q => q.s.n), tags: g.st };
      } catch (e) { /* 계산 못 하는 후보는 넘긴다 */ }
    }
    CACHE.set(key, best);
    return best;
  }

  // 반려수 젬 자동 구성: 꽂을 수 있는 공격을 무기마다 가볍게 계산해 주 공격을 정하고, 남은 칸을 보조젬과 다른 스킬 가운데
  // 피해가 커지는 쪽으로 채운다. 반려수 장비는 정해져 있지 않으므로 그 레벨의 추천 무기 하나를 낀 것으로 본다(자체 규칙)
  // 결과: { meta, main, weapon, skills, sups, dps, lv, src, selfRules }. 반려수가 없으면 null
  const PLAN = new Map();
  function plan(ctx, r, o = {}) {
    const { D, E, K } = ctx, M = ctx.M || E.M, comp = companionOf(ctx, r);
    if (!comp) return null;
    const rule = comp.rule || {}, cn = D.C[r.o.cls].n, asc = r.o.asc;
    const lv = Math.max(1, (r.o.lv || 90) + (rule.levelOffset ?? 0)), slots = o.sockets || D.SQ?.sockets || SELF.socketsDefault;
    const key = [comp.meta, cn, asc, lv, slots].join('|');
    if (PLAN.has(key)) return PLAN.get(key);
    const W = new Set(SELF.meleeWeapons), co = { boss: 1, q: 0.75, uni: {} };
    const build = (g, w, sup) => {
      const oo = { ...r.o, lv, main: D.G.indexOf(g), weapon: w, im: { du: false, sh: false }, imN: null, keys: null }, P = E.profile(oo);
      return {
        ...r, o: oo, P, E: E.gear(P, oo).filter(s => s.id === 'Weapon 1'), J: [], fx: [], bl: null, U: { main: sup.map(s => ({ s, v: 0, pct: 0 })), alt: [], lin: [] },
        T: { ...r.T, order: [] }, S: { ...r.S, use: [], add: [] }, F: [], A: { order: [], pick: () => null, hide: [] }, cnt: [0, 0, 0], at: {}, at3: null, IM: null, pk: null, cry: null, gl: 0, nch: 0
      };
    };
    const dps = (g, w, sup) => { const x = K.calc(build(g, w, sup), co, []); return x ? x.a.dps : 0; };
    const all = [];
    for (const g of candidates(ctx, comp, r.o.cls, asc, lv))
      for (const w of E.weaponsFor(g, cn, asc)) if (W.has(w)) { const v = dps(g, w, []); if (v > 0) all.push({ g, w, v }); }
    all.sort((a, b) => b.v - a.v);
    const tier = [1, 2, 3, 4, 5].filter(t => SELF.supLv[t] <= lv).pop(), more = n => (rule.morePerSkill ? 1 + (rule.morePerSkill.pct / 100) * n : 1);
    let best = null;
    for (const c of all.slice(0, 3)) {
      const sup = [];
      for (const z of K.pickSup(build(c.g, c.w, []))?.main || []) {
        const s = z.s.T <= tier ? z.s : K.lower(z.s, tier, c.g);
        if (s && !sup.includes(s) && !M.typeClash(sup.map(q => q.n), s.n)) sup.push(s);
      }
      const other = all.filter(z => z.w === c.w && z.g !== c.g).map(z => z.g);
      for (let n = 1; n <= Math.min(SELF.planSkills, slots, other.length + 1); n++) {
        const S = sup.slice(0, slots - n);
        if (S.length + n < slots) continue;
        const v = dps(c.g, c.w, S) * more(n);
        if (!best || v > best.dps) best = { main: c.g.n, weapon: c.w, skills: [c.g, ...other.slice(0, n - 1)].map(g => g.n), sups: S.map(s => s.n), dps: v };
      }
    }
    const out = best && { meta: comp.meta, ...best, lv, src: [...comp.src, ...(rule.src || [])], selfRules: { meleeWeapons: SELF.meleeWeapons, sockets: slots, weapon: '그 레벨의 추천 무기를 낀 것으로 봄' } };
    PLAN.set(key, out);
    return out;
  }

  // 반려수 계산 결과: 없으면 null. skillsUsed: 반려수에 꽂은 서로 다른 스킬 수(빌드 값). 없으면 공격 1개로 봄
  function companionDps(ctx, r, gear, o = {}) {
    const comp = companionOf(ctx, r);
    if (!comp) return null;
    const rule = comp.rule || {};
    const lv = Math.max(1, (r.o.lv || 90) + (rule.levelOffset ?? 0));
    const b = bestAttack(ctx, comp, r.o.cls, r.o.asc, lv);
    if (!b) return { meta: comp.meta, node: comp.node, dps: 0, why: '꽂을 수 있는 공격이 없음', src: comp.src };
    const am = allyMult(ctx, r, gear);
    const used = Math.max(1, o.skillsUsed || 1);
    const more = rule.morePerSkill ? 1 + (rule.morePerSkill.pct / 100) * used : 1;
    return {
      meta: comp.meta, node: comp.node, skill: b.g.n, skillKo: b.g.k, weapon: b.weapon, sup: b.sup, base: b.dps, mult: am.mult, more, skillsUsed: used,
      dps: b.dps * am.mult * more, by: b.by, lines: am.lines, lv,
      src: [...comp.src, ...(rule.src || [])],
      selfRules: { meleeWeapons: SELF.meleeWeapons, sockets: o.sockets || SELF.socketsDefault }
    };
  }

  // 플레이어 계산 결과(x)에 반려수 피해를 더한다. 속성별 비율도 피해량 기준으로 합친다
  function merge(x, c) {
    if (!x || !c || !(c.dps > 0)) return x;
    const norm = (by, dps) => { const t = Object.values(by || {}).reduce((a, v) => a + v, 0); return t > 0 ? Object.fromEntries(Object.entries(by).map(([k, v]) => [k, (v / t) * dps])) : {}; };
    const a = norm(x.a.by, x.a.dps), b = norm(c.by, c.dps), by = { ...a };
    for (const [k, v] of Object.entries(b)) by[k] = (by[k] || 0) + v;
    return { ...x, a: { ...x.a, dps: x.a.dps + c.dps, by, companion: c.dps, own: x.a.dps } };
  }

  const api = { SELF, companionOf, allyMult, candidates, bestAttack, plan, companionDps, merge };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Companion = api;
})(typeof window !== 'undefined' ? window : globalThis);
