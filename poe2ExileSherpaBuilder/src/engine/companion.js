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

  // ── 플레이어가 챙긴 반려수 효과: 패시브, 전직, 장비, 주얼의 "반려수·소환수·접근한 아군" 문구를 반려수 자신의 문구로 바꾼다 ──
  // 반려수는 소환수의 한 종류라서 소환수 문구도 받는다 (용어 Companions: "a type of Reviving Minion")
  // 사이트 종자 DPS, 시뮬레이션, 젬 자동 구성이 모두 이 함수 하나를 쓴다
  const ALLY = /^(?:Your )?(?:Minions|Companions|Allies in your Presence)(?: in your Presence)? (.+)$/i;
  // 피해와 관련된 문구인지 (못 읽으면 unread에 남긴다). 나머지는 생명력·저항·이동 속도처럼 DPS와 상관없는 것
  const DMG = /damage|attack speed|attack and cast speed|critical|onslaught|poison|wither|accuracy|\brage\b|unholy might/i;
  const NODMG = /resistance|damage reduction|damage taken|recoup|regenerate|take \d|explode on death|reviv|share charges|glory|leech|flask|movement speed/i;
  // 피해 문구지만 아직 계산하지 못하는 것 (숫자는 #)
  const KNOWN_UNREAD = [
    "Minions deal #% increased Damage with Command Skills",
    "Minions deal #% increased Damage with Command Skills for each different type of Persistent Minion in your Presence",
    "Companions in your Presence have Onslaught while you are Shapeshifted",
    "Allies in your Presence gain added Attack Damage equal",
    "Companions gain added Attack damage equal to #% of your main hand Weapon's damage",
    "Companions deal #% increased damage per Idol in your Equipment",
    "Minions have Unholy Might",
    "Minions in your Presence have Onslaught while you are on Low Runic Ward",
    "Companions deal #% more Damage for each different type of dead Companion you have",
    "Companions in your Presence gain # Rage on hit",
    "Companions in your Presence Gain #% of Damage as Extra Damage of a random Element",
    "Companions gain Onslaught for # seconds on Hitting your Marked targets"
  ];
  function toOwn(t) {
    let m;
    if ((m = /^(?:deal )?(\S+ to \S+) added Attack (\w+) Damage$/i.exec(t))) return `Adds ${m[1]} ${m[2]} Damage`;
    if ((m = /^gain ([\d.]+)% (?:of )?(?:their )?(?:(Physical|Elemental) )?Damage as (?:Extra )?(Fire|Cold|Lightning|Chaos|Physical) Damage$/i.exec(t))) return `Gain ${m[1]}% of ${m[2] ? m[2] + ' ' : ''}Damage as Extra ${m[3]} Damage`;
    return t.replace(/^(?:have|has|deal|cause|gain) (?:a (?=\d))?/i, '');
  }
  function playerLines(ctx, r, uni) {
    const { D, E } = ctx, L = [], an = E.AN[r.o.asc], im = typeof imOf === 'function' ? imOf : s => s.im;
    for (const i of r.T.order) for (const s of E.N.get(i)?.s || []) L.push(D.S[s]?.[0]);
    for (const i of r.A.order) {
      const n = an?.get(i), p = n && r.A.pick ? r.A.pick(i) : null;
      for (const s of (n && (p !== null && p !== undefined && n.e?.o?.[p] ? n.e.o[p][1] : n.s)) || []) L.push(D.S[s]?.[0]);
    }
    for (const s of r.E || []) {
      const u = uni && uni[s.id], q = im(s, u);
      L.push(...(q ? q.lines || [] : u ? u.m.map(i => D.S[i][0]) : (s.mods || []).map(m => m[0])));
    }
    for (const q of r.J || []) L.push(...(q.lines || []));
    // 수치 범위 "(20-30)"는 가운데 값으로 본다
    return L.filter(Boolean).flatMap(t => String(t).replace(/\((-?[\d.]+)-(-?[\d.]+)\)/g, (m, a, b) => String((+a + +b) / 2)).split('\n'));
  }
  // 결과: { lines 반려수 문구로 바꾼 것, from 원래 문구, str 내 힘을 얻는지, level 소환수 스킬 레벨, unread 피해 문구인데 못 읽은 것 }
  const PROF = new Map();
  function allies(ctx, r, o = {}) {
    const { D, E, K } = ctx, out = { lines: [], from: [], str: 0, level: 0, unread: [] };
    let P = PROF.get(D);
    if (!P) PROF.set(D, (P = E.profile({ ...r.o, lv: 90, main: D.G.findIndex(g => g.n === 'Boneshatter'), weapon: 'mace2', imN: null, keys: null })));
    for (const t of o.lines || playerLines(ctx, r, o.uni)) {
      let m;
      if ((m = /^\+(\d+) to Level of all Minion Skills$/i.exec(t))) { out.level += +m[1]; out.from.push(t); continue; }
      if (!(m = ALLY.exec(t))) continue;
      if (/^gain your Strength$/i.test(m[1])) { out.str = 1; out.from.push(t); continue; }
      const own = toOwn(m[1]);
      // 명령 스킬, 플레이어 상태에 달린 것은 반려수 공격에 그대로 붙일 수 없다
      const read = !/Command Skills|per Idol|while you are|dead Companion|random Element|main hand Weapon|if you have/i.test(own) && K.parse(own, P).length > 0;
      if (read) { out.lines.push(own); out.from.push(t); }
      else if (DMG.test(own) && !NODMG.test(own)) out.unread.push(t);
    }
    return out;
  }

  // 반려수 레벨과 능력치: 소환 젬 레벨 표 + 퀄리티 + 꽂은 젬(단일 능력치 젬은 2배) + 반려수 장비 + 내 힘
  // gems: 꽂은 젬 이름, gear: 반려수 장비의 문구 (칸마다 배열)
  function stat(ctx, r, o = {}) {
    const { D } = ctx, Q = D.SQ, me = r.o.lv || 90, al = o.al || allies(ctx, r, o), lv = Math.max(1, me - Q.lvOff);
    const glv = Math.min(Q.lv.length, Math.min(Q.maxLv, Math.max(1, Q.lv.filter(x => x[0] <= me).length)) + al.level);
    const a = [0, 1, 2].map(() => Q.lv[glv - 1][1] + (me >= 65 ? 20 : 0)), res = [Q.res, Q.res, Q.res];
    for (const n of o.gems || []) {
      const g = D.G.find(z => z.n === n), s = !g && D.P.find(z => z.n === n);
      if (g) { const used = g.r.filter(Boolean).length; g.r.forEach((v, i) => v && (a[i] += used === 1 ? Q.per * 2 : Q.per)); }
      else if (s && s.c >= 1 && s.c <= 3) a[s.c - 1] += Q.per * 2;
    }
    for (const t of (o.gear || []).flat()) {
      let m;
      if ((m = t.match(/^\+([\d.]+) to (Strength|Dexterity|Intelligence|all Attributes)$/i))) [0, 1, 2].forEach(i => (/all/i.test(m[2]) || 'SDI'[i] === m[2][0].toUpperCase()) && (a[i] += +m[1]));
      if ((m = t.match(/^\+([\d.]+)% to (Fire|Cold|Lightning|all Elemental) Resistances?$/i))) [0, 1, 2].forEach(i => (/all/i.test(m[2]) || 'FCL'[i] === m[2][0].toUpperCase()) && (res[i] += +m[1]));
    }
    if (al.str) a[0] += Math.round(r.at3?.str || 0);
    return { lv, a, res };
  }

  // 반려수 공격 하나의 계산: 반려수의 장비·젬·능력치와, 플레이어가 챙긴 반려수 효과만 넣는다 (플레이어 자신의 패시브·장비는 안 들어감)
  // o: { g 공격, weapon 무기 종류, slots 반려수 장비, uni, du, sups 보조젬, gems 꽂은 젬 이름 전부, helpers 함성·징표, al, gear, opt 적 설정 }
  function attack(ctx, r, o) {
    const { D, E, K } = ctx, al = o.al || allies(ctx, r), lv = Math.max(1, (r.o.lv || 90) - D.SQ.lvOff);
    const oo = { ...r.o, lv, main: D.G.indexOf(o.g), weapon: o.weapon, im: { du: !!o.du, sh: false }, imN: null, keys: null }, P = E.profile(oo);
    const at = stat(ctx, r, { gems: o.gems, gear: o.gear, al });
    const q = {
      ...r, o: oo, P, E: o.slots || E.gear(P, oo).filter(s => s.id === 'Weapon 1'), J: [], fx: [], bl: al.lines.length ? al.lines : null,
      U: { main: (o.sups || []).map(s => ({ s, v: 0, pct: 0 })), alt: [], lin: [] }, T: { ...r.T, order: [] }, S: { ...r.S, use: [], add: [] },
      F: (o.helpers || []).map(g => ({ g, sup: [], lin: [] })), A: { order: [], pick: () => null, hide: [] }, cnt: [0, 0, 0], at: {},
      at3: { str: at.a[0], dex: at.a[1], int: at.a[2], life: 0, mana: 0 }, IM: null, pk: null, cry: null, gl: 0, nch: 0
    };
    return { q, x: K.calc(q, { boss: 1, q: 0.75, uni: {}, ...o.opt, ...(o.uni ? { uni: o.uni } : {}) }, []), stat: at };
  }
  // 서로 다른 스킬 수에 따른 증폭 (툴팁 "20% more Damage for each different Skill … past 8 seconds")
  const moreOf = (rule, n) => (rule?.morePerSkill ? 1 + (rule.morePerSkill.pct / 100) * n : 1);

  // 반려수가 쓸 공격 후보: 메카닉 규칙으로 꽂을 수 있고, 근접 무도 무기로 쓸 수 있는 공격
  function candidates(ctx, comp, cls, asc, lv) {
    const { D, E, K } = ctx, M = ctx.M || E.M, cn = D.C[cls].n;
    const gl = g => K.GL[Math.max(1, g.T || 1) - 1] || 1;
    const W = new Set(SELF.meleeWeapons);
    return D.G0.filter(g => E.isMain(g) && gl(g) <= lv && M.canSocketMeta(comp.meta, g.n, g.st).ok && E.weaponsFor(g, cn, asc).some(w => W.has(w)));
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
    const al = o.al || allies(ctx, r, o);
    const key = [comp.meta, cn, asc, lv, slots, al.level, al.str ? Math.round(r.at3?.str || 0) : 0, [...al.lines].sort().join(';')].join('|');
    if (PLAN.has(key)) return PLAN.get(key);
    const W = new Set(SELF.meleeWeapons);
    const dps = (g, w, sup, skills = [g]) => attack(ctx, r, { g, weapon: w, sups: sup, gems: [...skills, ...sup].map(z => z.n), al }).x?.a.dps || 0;
    const all = [];
    for (const g of candidates(ctx, comp, r.o.cls, asc, lv))
      for (const w of E.weaponsFor(g, cn, asc)) if (W.has(w)) { const v = dps(g, w, []); if (v > 0) all.push({ g, w, v }); }
    all.sort((a, b) => b.v - a.v);
    const tier = [1, 2, 3, 4, 5].filter(t => SELF.supLv[t] <= lv).pop(), more = n => moreOf(rule, n);
    let best = null;
    for (const c of all.slice(0, 3)) {
      const sup = [];
      for (const z of K.pickSup(attack(ctx, r, { g: c.g, weapon: c.w, gems: [c.g.n], al }).q)?.main || []) {
        const s = z.s.T <= tier ? z.s : K.lower(z.s, tier, c.g);
        if (s && !sup.includes(s) && !M.typeClash(sup.map(q => q.n), s.n)) sup.push(s);
      }
      const other = all.filter(z => z.w === c.w && z.g !== c.g).map(z => z.g);
      for (let n = 1; n <= Math.min(SELF.planSkills, slots, other.length + 1); n++) {
        const S = sup.slice(0, slots - n);
        if (S.length + n < slots) continue;
        const v = dps(c.g, c.w, S, [c.g, ...other.slice(0, n - 1)]) * more(n);
        if (!best || v > best.dps) best = { main: c.g.n, weapon: c.w, skills: [c.g, ...other.slice(0, n - 1)].map(g => g.n), sups: S.map(s => s.n), dps: v };
      }
    }
    const out = best && { meta: comp.meta, ...best, lv, src: [...comp.src, ...(rule.src || [])], selfRules: { meleeWeapons: SELF.meleeWeapons, sockets: slots, weapon: '그 레벨의 추천 무기를 낀 것으로 봄' } };
    PLAN.set(key, out);
    return out;
  }

  // 반려수 피해: 자동 구성(plan)의 주 공격을 적 설정 opt로 계산한다. 반려수가 없으면 null
  function companionDps(ctx, r, gear, o = {}) {
    if (gear) r = { ...r, E: gear };
    const al = allies(ctx, r, o), p = plan(ctx, r, { ...o, al });
    if (!p) return companionOf(ctx, r) ? { meta: companionOf(ctx, r).meta, dps: 0, why: '꽂을 수 있는 공격이 없음', src: [] } : null;
    const { D } = ctx, g = D.G0.find(z => z.n === p.main), sups = p.sups.map(n => D.P.find(s => s.n === n));
    const { x } = attack(ctx, r, { g, weapon: p.weapon, sups, gems: [...p.skills, ...p.sups], al, opt: { boss: 0, q: 0, ...o.opt } });
    const none = attack(ctx, r, { g, weapon: p.weapon, sups, gems: [...p.skills, ...p.sups], al: { lines: [], from: [], str: 0, level: 0, unread: [] }, opt: { boss: 0, q: 0, ...o.opt } }).x;
    const more = moreOf(companionOf(ctx, r).rule, p.skills.length), d = x ? x.a.dps : 0, d0 = none ? none.a.dps : 0;
    return {
      meta: p.meta, skill: p.main, skillKo: g.k, weapon: p.weapon, sup: p.sups, skills: p.skills, skillsUsed: p.skills.length,
      base: d0, mult: d0 > 0 ? d / d0 : 1, more, dps: d * more, by: { ...(x?.a.by || {}) }, lines: al.from, unread: al.unread, lv: p.lv, src: p.src, selfRules: p.selfRules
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

  const api = { SELF, KNOWN_UNREAD, companionOf, allies, stat, attack, moreOf, candidates, plan, companionDps, merge };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Companion = api;
})(typeof window !== 'undefined' ? window : globalThis);
