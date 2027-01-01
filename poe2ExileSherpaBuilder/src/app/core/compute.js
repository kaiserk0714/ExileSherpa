// 젬 퀄리티: 직접 바꾼 값, 불러온 값, 기본값(65레벨부터 20%) 순서
let QB = 0,
  QM = {};
const gB = g => S.gq?.[g.n] ?? IM?.act.get(g.n)?.q ?? (!g.gr && !g.xs && S.lv >= 65 ? 20 : 0), // 전직·장비 스킬은 퀄리티를 못 올린다
  gQ = g => gB(g) + gX(g),
  gX = g => QB + (QM[g.n] || 0);
// 패시브와 장비가 주는 "모든 스킬의 퀄리티 +N%"
const qbUp = () => {
  const f = l => {
    const m = /^\+(\d+)% to Quality of all Skills$/i.exec(l);
    return m ? +m[1] : 0;
  };
  QB = 0;
  for (const i of nodes) for (const s of E.N.get(i)?.s || []) QB += f(D.S[s][0]);
  if (IM) for (const s of r.E) for (const l of s.im?.lines || []) QB += f(l);
  /* 보조 젬(디알라의 갈망)이 주는 퀄리티. 메타 젬에 꽂힌 젬도 같이 받는다 */ QM = {};
  const b = L =>
      (L || []).reduce(
        (a, q) => a + (q.s.s || []).reduce((x, s) => x + (s[0] === 'supported_active_skill_gem_quality_%' ? s[1] : 0), 0),
        0
      ),
    P = b(r.U.main);
  if (P) QM[r.P.g.n] = P;
  for (const z of [...r.S.use, ...r.F]) {
    const v = b(z.sup) + b(z.lin);
    if (v) for (const g of [z.g, ...kidsOf(z)]) QM[g.n] = v;
  }
};
// 지금 화면의 빌드를 만드는 조건
const genO = () => ({
  ...S,
  want: S.sv || '', // 직접 고른 생존 방식
  qp: GM ? 1 : 0,
  im: IM ? { ...IP.hand(IM.slots), ...wpHnd(), two: IP.hand(IM.slots, 1) } : undefined,
  imN: IM ? IM.nodes : undefined
});
function gen(keep) {
  if (S.nw) {
    S.nw = 0;
    NWD = 1;
    form();
  }
  if (!keep) {
    S.boost = [];
    S.ak = [];
    S.dk = [];
    S.gm = null;
    S.gs = {};
    S.mg = {};
    S.tb = null;
    S.gq = {};
    S.sg = null;
    S.syn = {};
    S.aa = null;
    S.ap = {};
    S.rn = {};
    S.iv = {};
    S.sn = {};
    S.fg = {};
    S.jw = {};
    S.ph = 0;
    RI = -1;
    riOff();
    RB = null;
    S.xu = {};
    uq = '';
    S.uw = {};
    S.gp = null;
    S.ch = null;
    S.fl = null;
    S.jx = [];
    S.sj = null;
    S.mt = {};
    S.only = null;
    S.gy = 0;
    S.hand = 0;
    S.so = null;
    if (S.uni === 2) S.uni = 1;
    stg = -1;
    gsel = null;
    uop = null;
    S.ws = { on: (S.v3 ? S.w3?.on : S.ws.on) || 0 };
    S.w3 = { on: 0 };
    S.v3 = 0;
    S.tt = {};
    asel = null;
  }
  if (!keep) dropIM();
  w3Fit();
  save();
  const o = genO();
  r = E.make(bgSoon(o) ? { ...o, fast: 1 } : o);
  if (!IM && !GM && S.lv < 66) {
    const k = gsD(S.lv),
      c = z => {
        const n = (z.lin || []).length;
        z.sup = (z.sup || []).slice(0, Math.max(0, k - n));
        if (n) z.lin = z.lin.slice(0, k);
      };
    // 그 레벨에 아직 못 구하는 스킬 젬은 빼고, 보조 젬은 구할 수 있는 단계로 낮춘다. 직접 넣은 스킬은 그대로 둔다
    const tr = [1, 2, 3, 4, 5].filter(t => supLv[t] <= S.lv).pop(),
      ok = z => gemLv(z.g) <= S.lv || (S.ak || []).includes(z.g.n),
      dn = (L, g) => {
        const F = new Set();
        return (L || [])
          .map(q => ({ ...q, s: K.lower(q.s, tr, g) }))
          .filter(q => q.s && !F.has(q.s.f || q.s.n) && F.add(q.s.f || q.s.n));
      };
    r.F = r.F.filter(ok);
    r.S.use = r.S.use.filter(z => ok(z) || ((r.S.spent -= z.c), 0));
    r.S.add = r.S.add.filter(z => z.main || ok(z));
    for (const z of [...r.F, ...r.S.use, ...r.S.add]) if (!z.main) z.sup = dn(z.sup, z.g);
    if (!S.gm) {
      const R = K.stages(r).rows,
        w = R.filter(x => x.lv <= S.lv).pop() || R[0];
      r.U.main = w ? w.g.map(q => ({ s: q.s, v: 0, pct: 0 })) : dn(r.U.main, r.P.g).slice(0, k);
      r.U.alt = dn(r.U.alt, r.P.g).filter(q => !r.U.main.some(m => m.s === q.s));
    }
    r.F.forEach(c);
    r.S.use.forEach(c);
    r.S.add.forEach(c);
  }
  if (IM) {
    IP.apply(r, IM, S.ed || {});
    r.mk = IP.slot;
    r.pk = PK;
  }
  r.gy = GM;
  r.gq = gQ;
  r.gqb = gB;
  applyAsc();
  applyOpen();
  if (S.v3 && !w3On()) w3Swap();
  applyWpU();
  for (const s of r.E)
    for (const n of new Set([...(S.xu?.[s.id] || []), ...(S.uw?.[s.id] ? [S.uw[s.id]] : [])])) {
      const u = D.U.find(q => q.n === n && !q.alt);
      if (u && canU(u, s) && !s.uni.some(z => z.u === u))
        s.uni = [...s.uni, { u, tier: 3, x: 1, pct: E.pctOf(s.use, n), n: 0, sc: 0, F: E.effects(u), hit: [], bad: 0 }];
    }
  tset = 1;
  if (!keep) {
    rv = 0;
    thOn = '';
  }
  applyHand();
  applyMt();
  applyRare();
  applyVal();
  applyForge();
  applyRune();
  applyTat();
  manual();
  applyGp();
  nodes = [...r.T.order];
  shown = nodes.length;
  part = null;
  say('');
  document.documentElement.style.setProperty('--ac', EC[r.P.mainEl]);
  sel = null;
  vw.ok = 0;
  draw1();
  if (S.tab === 'tree') {
    size();
    fit();
  }
}
const nm = n => T(n._k || n.k, n._n || n.n);
const fm = n =>
    n >= 99995e3 ? (n / 1e8).toFixed(1) + '억' : n >= 1e4 ? (n >= 1e6 ? Math.round(n / 1e4).toLocaleString('en-US') : (n / 1e4).toFixed(1)) + '만' : Math.round(n).toLocaleString(),
  pct = v => (v > 0.0005 ? '+' + (v * 100).toFixed(v < 0.0995 ? 1 : 0) + '%' : '');
const spc = v => (Math.abs(v) < 0.005 ? '변화 없음' : (v > 0 ? '+' : '−') + Math.abs(v * 100).toFixed(Math.abs(v) < 0.0995 ? 1 : 0) + '%');
// 고유 추천: 고정 효과가 맞물리는지와 희귀 대비 DPS로 정한다(1 핵심, 2 시너지, 3 선택)
const TN = ['', '핵심', '시너지', '선택'],
  sc = x => K.mix(x.a.dps, x.b.dps, 0.4);
function recs() {
  const o = { boss: S.boss, q: S.q, part },
    b0 = K.calc(r, { ...o, uni: 0 }, nodes);
  REC = {};
  const used = new Set();
  for (const s of r.E) {
    const L = s.uni
      .filter(z => (GM && S.hand ? S.uw?.[s.id] === z.u.n : lvOk(z.u.l) || S.uw?.[s.id] === z.u.n))
      .filter(z => s.id !== 'Ring 2' || !used.has(z.u.n) || z.x || (s.im && s.im.u === z.u) || S.uw?.[s.id] === z.u.n)
      .map(z => ({
        ...z,
        s,
        d: b0 && s.name !== '보조 무기' ? sc(K.calc(r, { ...o, uni: { [s.id]: z.u } }, nodes)) / Math.max(1, sc(b0)) - 1 : null
      }));
    for (const z of L)
      if (!z.x) {
        const m = z.tier === 2;
        z.tier = z.d < -0.4 ? 0 : z.d >= 0.1 || (m && z.d >= 0.02) ? 1 : m ? 2 : z.d > 0.01 ? 3 : 0;
      }
    L.sort((p, q) => (p.x || 0) - (q.x || 0) || (p.tier || 9) - (q.tier || 9) || (q.d || 0) - (p.d || 0));
    {
      const kp = z => z.x || (s.im && s.im.u === z.u) || S.uw?.[s.id] === z.u.n,
        M = L.filter(z => z.tier || kp(z));
      for (const z of M) z.tier = z.tier || 3;
      REC[s.id] = M.filter((z, i) => i < 5 || kp(z));
    }
    if (/^Ring|Weapon 1/.test(s.id)) L.forEach(z => used.add(z.u.n));
  }
  REC.Swap = r.E.swap.uni.filter(z => !(GM && S.hand) && lvOk(z.u.l)).map(z => ({ ...z, s: r.E.swap, d: null }));
}
const worn0 = () => {
  const o = {};
  if (S.uni === 2)
    for (const s of r.E) {
      const u = S.uw[s.id] && D.U.find(q => q.n === S.uw[s.id] && !q.alt);
      if (u) o[s.id] = u;
    }
  return o;
};
const worn = () => {
  const o = {};
  if (S.uni === 1 && !IM) {
    // 엔진이 고른 고유가 있으면 그것을 쓴다 (gear-fill.js)
    if (r.uq) return { ...r.uq.uni };
    const L = r.E.filter(s => s.name !== '보조 무기')
      .map(s => [s.id, (REC[s.id] || []).find(z => z.tier === 1 && z.d >= 0.05)])
      .filter(z => z[1])
      .sort((a, b) => b[1].d - a[1].d)
      .slice(0, 3);
    for (const [k, z] of L) o[k] = z.u;
  }
  for (const s of r.E)
    if (S.uni === 2 && S.uw[s.id]) {
      const z = REC[s.id].find(z => z.u.n === S.uw[s.id]);
      if (z) o[s.id] = z.u;
    }
  return o;
};
let NG = {},
  WU = {},
  WS = null,
  NG2 = {},
  tset = 1,
  IM = null,
  IP = null,
  ZZ = null,
  RO_ = null,
  AV = null,
  SPR = null,
  RSV = null,
  RR0 = null,
  GF = null;
function calcAll() {
  cnSync();
  gbSync();
  r.at3 = DFN(r, nodes, {}, null);
  fxUp();
  recs();
  WU = worn();
  fxUp();
  r.at3 = DFN(r, nodes, WU, null);
  r.foe = K.FOE[S.boss]; // PoB로 내보낼 전투 대상
  r.fpen = r.foe?.pen; // 적의 원소 관통(생존 계산)
  r.dex = K.dfn ? K.dfn(r, nodes, WU, null).dex : undefined; // 명중 계산용 실제 민첩
  X = K.calc(r, { boss: S.boss, q: S.q, uni: WU, part }, nodes);
  if (GM && S.nm) X = null;
  svmUp();
  NG = {};
  if (X) for (const i of nodes) if ([1, 2].includes(E.N.get(i).t)) NG[i] = X.gain(s => s.n === '패시브' && s.id === i);
}
function draw1() {
  qbUp();
  if (S.sg != null) r.sg = S.sg;
  else delete r.sg;
  r.fbf = S.fbf || 0;
  applyJw();
  jFill();
  r.ws = S.ws;
  if (IM) {
    WU = worn0();
    IM.sgs = sgLn();
  }
  {
    const s2 = n => !!(IM && S.ws.on && S.ws.im && IM.pw !== 2 && !((S.ws.set?.[n] || S.ws.sp?.[n] || 3) & 1));
    for (const z of r.S.use) z.off = s2(z.g.n);
    for (const z of r.F) if (inPar(z)) z.off = s2(z.par);
  }
  plTune();
  calcAll();
  {
    const n0 = r.S.main?.n;
    SPR.apply(r, nodes, WU);
    const f = !IM && !GM && SPR.fill(r, S.dk || []);
    if (f) SPR.apply(r, nodes, WU);
    if (f || r.S.main?.n !== n0) calcAll();
  }
  r.wmax = GM && !IM ? lvW(S.lv) : undefined;
  r.mk2 = mk2S;
  wsFix();
  WS = S.ws.on ? ZZ.build(r, nodes, S.ws, WU, { boss: S.boss, q: S.q }) : null;
  if (WS && S.ws.my && !(S.ws.sk2 && wsArm(S.ws))) WS.x = null;
  {
    const c =
      WS && WS.ut && /^(Infernal|Seismic) Cry$/.test(WS.c.g.n) && ZZ.setOf(WS.c.g, r, WS, S.ws) === 2
        ? { g: WS.c.g.n, nodes: WS.L, E: WS.q.E, uni: WS.uni }
        : null;
    if (c || r.cry) {
      r.cry = c;
      calcAll();
    }
  }
  RSV = RR0.solve(r, [{ nodes, slots: r.E, uni: WU }, ...(WS ? [{ nodes: WS.L, slots: WS.q.E, uni: WS.uni }] : [])]);
  NG2 = {};
  if (WS && WS.x) for (const i of WS.L) if ([1, 2].includes(E.N.get(i).t)) NG2[i] = WS.x.gain(s => s.n === '패시브' && s.id === i);
  ucUp();
  head();
  dps();
  asc();
  gems();
  gear();
  sets();
  info();
  advise();
}
const foeN = i => {
  const f = K.FOE[i];
  return !f.g && S.lv < 65 ? `레벨 ${S.lv} 지역 ${i ? '보스' : '일반 몬스터'}` : T(f.k, f.e);
};
