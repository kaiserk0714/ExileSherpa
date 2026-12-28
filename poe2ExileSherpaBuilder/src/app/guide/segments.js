// 앞 구간에서 찍거나 뺀 전직, 패시브를 직접 작성한 뒤 구간들에도 똑같이 반영한다. 뒤 구간에서 따로 고친 것은 건드리지 않는다
function gyFlow(i, o, n) {
  if (o && o.c && o.c !== n.c) return;
  const df = k => {
      const a = o?.[k] || [],
        b = n[k],
        A = new Set(a),
        B = new Set(b);
      return [b.filter(x => !A.has(x)), new Set(a.filter(x => !B.has(x)))];
    },
    D9 = { as: df('as'), ps: df('ps'), a: df('a'), b: df('b') },
    at = o && !o.at ? [] : Object.keys(n.at).filter(k => (o?.at || {})[k] !== n.at[k]),
    PL = plOn(),
    ap = o && !o.ap ? [] : Object.keys(n.ap).filter(k => (o?.ap || {})[k] !== n.ap[k]);
  if (PL) {
    D9.ps = D9.a = D9.b = [[], new Set()];
    at.length = 0;
  }
  if (!Object.values(D9).some(z => z[0].length || z[1].size) && !at.length && !ap.length) return;
  const mg = (L, [add, del], od) => {
    const s = new Set([...L.filter(x => !del.has(x)), ...add]),
      h = od.filter(x => s.has(x)),
      H = new Set(h);
    return [...h, ...[...s].filter(x => !H.has(x))];
  };
  for (const s of gyG().sg.slice(i + 1)) {
    const st = s.st;
    if (!st || !st.hand || st.cls !== S.cls) continue;
    const m = s.sm || (s.sm = { as: [], ps: [], a: [], b: [], sk: [], gr: {}, v: 0 });
    if (!PL) {
      let ps = mg(m.ps, D9.ps, n.ps),
        a = mg(m.a, D9.a, n.a),
        b = mg(m.b, D9.b, n.b);
      const ex = new Set(ps);
      a = a.filter(x => ex.has(x));
      const A = new Set(a),
        C = ps.filter(x => !A.has(x)),
        Cs = new Set(C);
      b = b.filter(x => !Cs.has(x));
      {
        const k = gpReach(C, r.T.start),
          k1 = gpReach([...C, ...a], r.T.start),
          k2 = gpReach([...C, ...b], r.T.start);
        ps = ps.filter(x => (A.has(x) ? k1.has(x) : k.has(x)));
        a = a.filter(x => k1.has(x));
        b = b.filter(x => k2.has(x));
      }
      {
        const mx = lvP(st.lv),
          keep = new Set(n.ps);
        while (ps.length > mx) {
          const x = ps.findLast(x => !keep.has(x));
          if (x === undefined) break;
          ps = ps.filter(q => q !== x);
          a = a.filter(q => q !== x);
          const k1 = gpReach(ps, r.T.start);
          ps = ps.filter(q => k1.has(q));
          a = a.filter(q => k1.has(q));
        }
      }
      st.gp = { ...st.gp, n: ps, at: { ...st.gp?.at, ...Object.fromEntries(at.map(k => [k, n.at[k]])) } };
      Object.assign(m, { ps, a, b, at: { ...m.at, ...st.gp.at } });
      if (a.length || b.length || st.ws?.gw) st.ws = { ...(st.ws?.on ? st.ws : gyClone(S.ws)), gw: [a, b] };
    }
    if (st.asc === S.asc) {
      let L = aLink(mg(m.as, D9.as, n.as));
      while (L.length && aCost(L) > aMaxL(st.lv)) L = aLink(L.slice(0, -1));
      st.aa = m.as = L;
      st.ap = { ...st.ap, ...Object.fromEntries(ap.map(k => [k, n.ap[k]])) };
      m.c = n.c;
      m.ap = { ...m.ap, ...st.ap };
    }
  }
}
// 빈 구간이 앞 구간에서 이어받는 것: 전직, 패시브, 무기 세트 전용 패시브
const gyIn = p => {
  const m = p?.sm,
    x = plOn() && gyG().sg[0].pl ? plIn(gyQ) : null;
  if (!m) return x || {};
  if (x) return { ...x, gp: { n: x.gp.n, at: { ...p.st.gp?.at, ...x.gp.at } }, aa: [...m.as], ap: { ...p.st.ap, ...m.ap } };
  const at = { ...p.st.gp?.at, ...m.at },
    w = m.a?.length || m.b?.length;
  return {
    v3: gyG().v3 || 0,
    ...(p.st.w3?.on ? { w3: { ...gyClone(p.st.w3), im: 0, u: undefined, r: undefined } } : {}),
    gp: { n: [...m.ps], at },
    aa: [...m.as],
    ap: { ...p.st.ap, ...m.ap },
    ...(w ? { ws: { ...gyClone(p.st.ws || { on: 1 }), im: 0, u: undefined, r: undefined, gw: [[...m.a], [...m.b]] } } : {})
  };
};
const gyPrev = () => {
  for (let j = gyQ - 1; j >= 0; j--) if (gyG().sg[j].sm) return gyG().sg[j].sm;
  return null;
};
const gyST = { a: ['추가', 'pl'], c: ['변경', 'c'], x: ['교체', 'c'], k: ['유지', 'k'] },
  gyTag = k => (gyST[k] ? ` <span class="gy-st ${gyST[k][1]}">${gyST[k][0]}</span>` : '');
// 고정: 자동으로 짠 빌드가 나중에 달라지지 않게 노드, 전직, 스킬을 적어 둔다
function gyFz() {
  S.gp = { n: [...nodes], at: Object.fromEntries(nodes.filter(i => E.N.get(i).t === 3).map(i => [i, r.at[i] ?? 0])) };
  S.aa = [...r.A.order];
  if (!S.gm) S.gm = r.U.main.map(q => q.s.n);
  S.only = [...r.F, ...r.S.use].filter(z => !inPar(z) && !z.px).map(z => z.g.n);
}
const gyTrim = (L, m) => {
  const on = new Set(L),
    O = [],
    seen = new Set([r.T.start]),
    q = [r.T.start];
  while (q.length && O.length < m)
    for (const v of E.N.get(q.shift()).a)
      if (on.has(v) && !seen.has(v)) {
        seen.add(v);
        O.push(v);
        q.push(v);
      }
  return O.slice(0, m);
};
// 구간 끝 레벨을 낮추면 그 레벨에 못 쓰는 것을 뺀다. 뺀 것을 알려 주는 글을 돌려준다
const gyNn = l => l.replace(/\([\d.]+-[\d.]+\)|[\d.]+/g, '#').replace('Slots', 'Slot');
function gyCap() {
  if (IM) return '';
  const O = [],
    G = n => {
      const g = gyGem(n);
      return !g || lvOk(gemLv(g));
    },
    P = n => {
      const s = gySup(n);
      return !s || lvOk(gsLv(s));
    },
    f = (L, ok, nm) => (Array.isArray(L) ? L.filter(n => ok(n) || (O.push(nm(n)), 0)) : L),
    gN = n => gn(gyGem(n)),
    sN = n => gn(gySup(n));
  if (!S.nm && !lvOk(gemLv(D.G[S.main]))) {
    O.push(gn(D.G[S.main]));
    const g = gyS1(D.C[S.cls].n);
    if (g) {
      S.main = D.G.indexOf(g);
      S.weapon = GST[D.C[S.cls].n][1];
      S.gm = [];
    }
  }
  S.only = f(S.only, G, gN);
  S.ak = f(S.ak, G, gN);
  S.gm = f(S.gm, P, sN);
  for (const [k, ok, nm] of [
    ['gs', P, sN],
    ['mg', G, gN]
  ])
    if (S[k])
      S[k] = Object.fromEntries(
        Object.entries(S[k])
          .filter(z => G(z[0]))
          .map(([n, L]) => [n, f(L, ok, nm)])
      );
  if (S.uw)
    S.uw = Object.fromEntries(
      Object.entries(S.uw).filter(([, n]) => {
        const u = mU(n);
        return !u || lvOk(u.l) || (O.push(gn(u)), 0);
      })
    );
  if (S.ri && KOI)
    S.ri = Object.fromEntries(
      Object.entries(S.ri).map(([id, z]) => {
        const hi =
          z.on &&
          (!lvOk(KOI.B[z.b]?.[2]) ||
            (AF?.B[z.b] &&
              grpL(
                affs(z.b),
                z.l.filter((l, i) => !(i < (AF.I[z.b] || []).length && gyNn(AF.I[z.b][i]) === gyNn(l))).map(l => ({ l })),
                z.b
              ).some(c => c.G.some(({ hit: h }) => h && h.v && !lvOk(h.t[0])))));
        if (hi) O.push(T(KOI.B[z.b]?.[0], z.b));
        return [id, hi ? { ...z, on: 0 } : z];
      })
    );
  if (S.rn && RNS)
    S.rn = Object.fromEntries(
      Object.entries(S.rn).map(([id, L]) => [
        id,
        f(
          L,
          n => {
            const z = RNS.get(n);
            return !z || lvOk(Math.min(...z[2].map(e => e[2])));
          },
          n => T(RNS.get(n)[1], n)
        )
      ])
    );
  if (S.ch)
    S.ch = Object.fromEntries(
      Object.entries(S.ch).map(([k, c]) => {
        if (!c || c.im) return [k, c];
        const n = c.u ? chU(c.u)?.l : chLv(c);
        return lvOk(n) ? [k, c] : (O.push(chNm(c)), [k, 0]);
      })
    );
  if (S.fl && ITM)
    S.fl = Object.fromEntries(Object.entries(S.fl).map(([k, c]) => (!c || c.im || lvOk(flRq(c)) ? [k, c] : (O.push(flNm(c)), [k, 0]))));
  {
    const m = lvP(S.lv),
      n = S.gp?.n;
    if (n && n.length > m && !plOn()) {
      S.gp = { ...S.gp, n: gyTrim(n, m) };
      if (S.ws?.gw) S.ws = { ...S.ws, gw: [[], []] };
      O.push(`패시브 ${n.length - m}점`);
    }
  }
  return O.length
    ? `${S.lv}레벨에 못 쓰는 것을 뺐어요: ${[...new Set(O)].slice(0, 6).join(', ')}${O.length > 6 ? ' 외' : ''}. 되돌리기로 살릴 수 있어요.`
    : '';
}
// 구간 레벨에 맞춘다
function gyFit() {
  if (gyFx || gyE || gyB || !GM || !r) return;
  const t = gySg().t,
    l0 = S.lv;
  if (S.gy && l0 === t) return;
  gyFx = 1;
  try {
    if (S.gy) {
      S.lv = t;
      const c = t < l0 ? gyCap() : '';
      gyUT = Date.now();
      gen(1);
      if (c) setTimeout(() => say(c), 0);
    } else if (IM) {
      const m = lvP(t),
        av = lvW(t);
      if (t < l0) {
        if (nodes.length > m) ES().nx = gyTrim(nodes, m);
        if (WS && Math.max(WS.A.length, WS.B.length) > av) S.ws = { ...S.ws, gw: [[], []] };
      }
      S.lv = t;
      S.aa = [...r.A.order];
      S.gy = 1;
      gen(1);
      S.aa = [...r.A.order];
    } else {
      S.lv = t;
      gen(1);
      gyFz();
      if (WS && S.ws.on) S.ws = { ...S.ws, gw: [[...WS.A], [...WS.B]] };
      S.gy = 1;
      gen(1);
    }
  } finally {
    gyFx = 0;
  }
  lvSet();
  gyPut(1);
  gySum();
}
function gyReady() {
  if (!GM) return;
  gyB = 0;
  gyLoad();
  if (!gyV) {
    mine = false;
    $('mine').classList.remove('on');
    $('mine').setAttribute('aria-pressed', false);
  }
  if (gyE) {
    gyOpenSeg();
    return;
  }
  gyFit();
  gyPut(1);
  gySum();
  guide();
}
// 상태 하나를 화면에 올린다
async function gyState(q0) {
  const lang = S.lang,
    tab = S.tab,
    // 빌드 보기로 돌아올 때는 가이드 장비가 아니라 빌드 보기에서 쓰던 장비를 다시 쓴다
    V = !GM && BVM ? [BVM.im, BVM.pk, q0.pob, q0.p0] : [IM, PK, S.pob, S.p0],
    M = V[0] && q0.pob && V[2] === q0.pob && V[3] === q0.p0 ? [V[0], V[1]] : null,
    bz = $('bz');
  gyB = 1;
  bz.hidden = false;
  document.body.classList.add('busy');
  await new Promise(f => requestAnimationFrame(() => setTimeout(f, 0)));
  try {
    for (const k in S) delete S[k];
    Object.assign(S, JSON.parse(S0), q0, { lang, tab });
    HS = [];
    RB = null;
    gsel = asel = uop = sel = null;
    part = null;
    stg = -1;
    rv = 0;
    FQ = '';
    $('tfq').value = '';
    GU.sel = '';
    GU.slot = -1;
    GU.pend = '';
    if (S.nw) {
      IM = null;
      form();
      return;
    }
    if (M) {
      [IM, PK] = M;
      form();
      gen(1);
    } else {
      IM = null;
      PK = null;
      await Promise.all([loadRF().catch(() => {}), loadJD().catch(() => {}), loadKO().catch(() => {}), GM ? loadAF().catch(() => {}) : 0]);
      if (Object.keys(S.rn || {}).length) await loadRN().catch(() => {});
      if (Object.keys(S.iv || {}).length) await loadUR();
      if (S.pob) {
        await loadPob(S.pob, 1);
        form();
      } else {
        form();
        gen(1);
      }
    }
  } finally {
    gyB = 0;
    bz.hidden = true;
    document.body.classList.remove('busy');
  }
}
const gyBase = () => {
  try {
    return { ...JSON.parse(S0), ...JSON.parse(localStorage.getItem('poe2gen') || '{}') }; // 언어만 저장돼 있을 수도 있다
  } catch (e) {
    return JSON.parse(S0);
  }
};
async function gyOpenSeg() {
  const s = gySg();
  if (gyG().nw) gyV = 0;
  gyE = gyG().nw || (!s.st && gyV) ? 1 : 0;
  gyP0 = '';
  if (s.st) {
    try {
      await gyState(gyRaw(gyG(), s.st));
    } catch (e) {
      console.error(e);
      say('이 구간의 빌드를 열지 못했어요. 되돌리기를 누르거나 다시 만드세요.');
    }
    gyFit();
    gySum();
  } else {
    const g = gyG();
    const p = g.sg
        .slice(0, gyQ)
        .reverse()
        .find(z => z.st),
      t = p?.st,
      q = p
        ? [t.cls, t.asc, t.main, s.t, { weapon: t.weapon, du: t.du, nm: t.nm, ...gyIn(p) }]
        : [
            D.C.findIndex(c => c.n === g.c),
            g.a,
            ...((g.m && g.nw !== 0) || !gyS1(g.c)
              ? [D.G.findIndex(q => q.n === g.m), s.t, g.m ? {} : { nm: 1 }]
              : [D.G.indexOf(gyS1(g.c)), s.t, { weapon: GST[g.c][1] }])
          ];
    await gyState(gyHand(...q));
    gyP0 = gyNz(S);
  }
  gyStore();
  tabs();
}
// 직접 작성: 아무것도 안 찍고, 안 낀 빌드
const gyHand = (cls, asc, main, lv, x) => ({
  ...JSON.parse(S0),
  cls,
  asc,
  main: main >= 0 && E.isMain(D.G[main]) ? main : D.G.findIndex(z => z.n === DEF[D.C[cls].n]),
  lv,
  hand: 1,
  gy: 1,
  uni: 2,
  uw: {},
  gp: { n: [], at: {} },
  aa: [],
  only: [],
  gm: [],
  ...x
});
function applyHand() {
  if (IM || !S.hand) return;
  const sw = r.E.swap;
  r.hand9 = 1;
  r.E = r.E.map(s => ({
    ...s,
    base: ['', '', 0],
    mods: [],
    m0: undefined,
    rec: { base: s.base, mods: s.m0 || s.mods },
    im: { rar: 'NONE', lines: [], tr: [], u: null, ty: '', qual: 0 }
  }));
  r.E.swap = sw;
}
// 가이드에서 위쪽 직업, 전직, 주력 스킬, 무기를 바꿀 때: 바뀐 것과 상관없는 내용은 그대로 둔다
function gyGen(k) {
  const has = t => k.split(' ').includes(t);
  if (!GM) {
    gen();
    return;
  }
  const n0 = S.nm;
  if (has('skl')) delete S.nm;
  if (!S.nm && !gyG().sg.some(z => z !== gySg() && z.st)) gyG().m = D.G[S.main]?.n || '';
  if (!S.nm && (has('skl') || has('cls'))) gyG().tm = D.G[S.main]?.n || '';
  if (IM) {
    gen();
    say('불러온 캐릭터와 달라져서 이 구간을 추천 빌드로 다시 채웠어요. 되돌리기로 살릴 수 있어요.');
    return;
  }
  const h = S.hand;
  if (has('cls')) {
    if (h) {
      const q = gyHand(S.cls, S.asc, S.main, S.lv, { style: S.style, weapon: S.weapon, ...(S.nm ? { nm: 1 } : {}) });
      delete q.lang;
      delete q.tab;
      Object.assign(S, q);
      S.ed = {};
      for (const f of ['ri', 'rn', 'iv', 'sn', 'fg', 'jw', 'gs', 'mg', 'gq', 'ap', 'at', 'xu', 'os']) S[f] = {};
      S.tb = null;
      S.ak = [];
      S.dk = [];
      S.ch = null;
      S.fl = null;
      S.jx = [];
      S.sj = null;
      S.mt = {};
      S.tt = {};
      gen(1);
      form();
    } else gen();
    return;
  }
  if (has('asc')) {
    S.aa = h ? [] : null;
    S.ap = {};
  }
  if (has('skl')) {
    const n = D.G[S.main].n;
    S.gm = h ? [] : null;
    S.only = (S.only || []).filter(z => z !== n);
    S.ak = (S.ak || []).filter(z => z !== n);
  }
  if (has('wep') || (has('skl') && !(n0 && S.weapon === r.P.weapon && S.ri?.['Weapon 1']?.on)))
    for (const f of ['uw', 'ri', 'rn', 'iv', 'sn', 'fg'])
      if (S[f]) {
        S[f] = { ...S[f] };
        delete S[f]['Weapon 1'];
        delete S[f]['Weapon 2'];
      }
  gen(1);
  if (!h) {
    if (has('asc')) S.aa = [...r.A.order];
    if (has('skl')) S.gm = r.U.main.map(q => q.s.n);
    gyPut(1);
  }
  gySum();
  if (n0 && !S.nm) gyNmOut();
}
// 주력 스킬을 처음 정하면, 주력 스킬 없이 적어 둔 뒤 구간에도 넣는다
function gyNmOut() {
  const g = gyG(),
    n = D.G[S.main]?.n;
  for (const z of g.sg.slice(gyQ + 1)) {
    if (!z.st?.nm) break;
    delete z.st.nm;
    Object.assign(z.st, { main: S.main, weapon: S.weapon, du: S.du, gm: [] });
    if (z.sm?.sk?.[0]?.[0] === '') z.sm.sk[0] = [n, [], []];
    g.m = n;
  }
  gyStore();
}
