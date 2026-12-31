// ---- 레벨링 가이드 패시브 단계: 구간마다 따로 패시브를 둔다(예전에는 주력 스킬이나 무기가 바뀌는 레벨에서만 나눴다)
// 단계의 첫 구간에 pl = { n: [[노드, 3 공용·1 세트 1·2 세트 2, 2 직접 찍음(1은 예전 표시라 추천으로 본다)]...] 찍는 순서, at 능력치, ws 세트 2 설정, c 직업, au 자동으로 나눔, e 손댐 }을 적는다
// 구간마다의 패시브는 여기에서 그 구간 끝 레벨까지를 잘라 만든다. 구간의 np = 1은 "여기서 자동으로 나누지 않기"
var plV9 = null,
  plK9 = 0,
  plKq = '',
  plBz = 0,
  plU = [],
  plM9 = '',
  plWs = false;
function plOn(g = GM && gyL && gyG()) {
  return !!g && !g.nw && !g.op && !g.sg.some(z => z.st && z.st.pob !== undefined && z.st.pob !== '');
}
function plE() {
  return !!(GM && S.tab === 'tree' && r && !S.nw && plOn() && gyG().sg[0].pl);
}
const plStart = c => D.C[c]?.st ?? r.T.start,
  plCut = (L, i) => {
    while (i > 0 && !L[i].pl) i--;
    return i;
  },
  plEnd = (L, i) => {
    let e = i;
    while (L[e + 1] && !L[e + 1].pl) e++;
    return e;
  },
  plKs = L => L.map((z, i) => (z.pl ? i : -1)).filter(i => i >= 0);
// 지금 보는 단계(첫 구간의 번호)
function plK() {
  const L = gyG().sg,
    k = `${gyI}|${gyQ}`;
  if (k !== plKq || !L[plK9]?.pl) {
    plKq = k;
    plK9 = plCut(L, gyQ);
    plV9 = L[gyQ].t;
  }
  return plK9;
}
const plP = (k = plK()) => gyG().sg[k].pl,
  plR = (k = plK()) => {
    const L = gyG().sg;
    return { f: L[k].f, t: L[plEnd(L, k)].t };
  },
  plLv = () => {
    const { f, t } = plR();
    return plV9 === null ? t : Math.min(t, Math.max(f, plV9));
  };
// 노드마다 찍는 레벨: 퀘스트로 얻는 점수는 세트 전용 노드 몫으로 남겨 두고, 나머지는 적은 순서대로
const plC9 = new WeakMap();
function plO(p, t) {
  const c = plC9.get(p.n);
  if (c && c.t === t) return c.O;
  const s = plStart(p.c),
    Q = [0, [], [], []],
    O = [],
    on = [0, new Set(), new Set(), new Set([s])];
  for (const z of p.n) if (E.N.has(z[0])) Q[z[1]].push(z[0]);
  const T1 = Q[1].length,
    T2 = Q[2].length,
    T3 = (p.n3 || []).length,
    nb = (i, w) => E.N.get(i).a.some(v => on[3].has(v) || (w < 3 && on[w].has(v))),
    one = (w, l) => {
      const i = Q[w].findIndex(x => nb(x, w));
      if (i < 0) return 0;
      const x = Q[w].splice(i, 1)[0];
      on[w].add(x);
      O.push([x, l, w]);
      return 1;
    };
  for (let l = 1; l <= t; l++) {
    const W = lvW(l),
      m = lvP(l) - Math.max(Math.min(T1, W), Math.min(T2, W), Math.min(T3, W));
    while (on[3].size - 1 < m && one(3, l));
    for (const w of [1, 2]) while (on[w].size < W && one(w, l));
  }
  plC9.set(p.n, { t, O });
  return O;
}
// 어느 레벨까지 찍은 것
const plAtL = (i, lv) => {
    const L = gyG().sg,
      k = plCut(L, i),
      p = L[k].pl;
    return p ? plO(p, L[plEnd(L, k)].t).filter(o => o[1] <= lv) : [];
  },
  plSp = O => ({
    C: O.filter(o => o[2] === 3).map(o => o[0]),
    A: O.filter(o => o[2] === 1).map(o => o[0]),
    B: O.filter(o => o[2] === 2).map(o => o[0])
  }),
  plCA = O => O.filter(o => o[2] !== 2).map(o => o[0]);
const plAll = (k = plK()) => plO(plP(k), plR(k).t);
function plNow() {
  return plSp(plAll());
}
function plVN() {
  return plAll()
    .filter(o => o[2] === 3 || o[2] === (tset === 2 ? 2 : 1))
    .map(o => o[0]);
}
const plPrv = () => {
    const K = plKs(gyG().sg),
      j = K.indexOf(plK());
    return j > 0 ? plAll(K[j - 1]) : null;
  },
  plAt1 = i => plP().at?.[i] ?? r.at[i] ?? gpAb();
function plW(ws, p, g) {
  const h = g.A.length || g.B.length;
  if (!h) return ws?.gw ? { ...ws, gw: [[], []] } : ws;
  return { ...(ws?.on ? ws : { ...ws, ...(p.ws || {}), on: 1 }), gw: [g.A, g.B] };
}
// 빈 구간이 이어받을 패시브
function plIn(i) {
  const s = gyG().sg[i],
    k = plCut(gyG().sg, i),
    p = gyG().sg[k].pl,
    O = plAtL(i, s.t),
    g = plSp(O),
    prev = gyG()
      .sg.slice(0, i)
      .reverse()
      .find(z => z.st),
    ws = plW({ ...gyClone(prev?.st.ws || { on: 0 }), im: 0, u: undefined, r: undefined }, p, g);
  return { v3: gyG().v3 || 0, gp: { n: plCA(O), at: { ...p.at } }, ...(g.A.length || g.B.length ? { ws } : {}), ...(prev?.st.w3?.on ? { w3: { ...gyClone(prev.st.w3), im: 0, u: undefined, r: undefined } } : {}) };
}

// ---- 단계 나누기
const plKey = (i, cur) => {
    const st = cur && i === gyQ ? S : gyG().sg[i].st;
    return st && !st.nm ? [st.main, st.weapon || '', st.cls] : null;
  },
  plDf = (a, b) => (!a || !b ? '' : a[2] !== b[2] ? 'c' : a[0] !== b[0] ? 's' : a[1] && b[1] && a[1] !== b[1] ? 'w' : ''),
  plKo = (i, cur) => {
    for (let j = i - 1; j >= 0; j--) {
      const k = plKey(j, cur);
      if (k) return k;
    }
    return null;
  };
const plNew = (c, p, x) => ({
  // 앞 구간에서 직접 찍은 표시는 그대로 이어받는다 (추천으로 채울 때 앞 구간의 선택이 바뀌지 않게)
  n: p ? p.n.map(z => [z[0], z[1], z[2] === 2 ? 2 : 0]) : [],
  at: { ...p?.at },
  ...(p?.ws ? { ws: gyClone(p.ws) } : {}),
  ...(p?.w3 ? { w3: gyClone(p.w3) } : {}),
  ...(p?.n3 ? { n3: p.n3.map(z => [z[0], 0]) } : {}),
  c,
  e: 0,
  ...x
});
const plNc = (a, b) => {
  for (const k in a.cm || {}) if (k.startsWith('n:') && a.cm[k] && !b.cm?.[k]) b.cm = { ...b.cm, [k]: a.cm[k] };
};
// 구간마다 따로 패시브를 둔다. 새 구간은 앞 구간의 패시브를 그대로 이어받고(손대기 전까지 앞 구간을 따라간다),
// 그 구간에서 노드를 빼거나 다른 방향으로 다시 찍어도 앞 구간의 패시브는 그대로 남는다
function plAuto(cur) {
  const L = gyG().sg;
  for (let i = 1; i < L.length; i++) {
    if (L[i].pl) continue;
    const k = plKey(i, cur),
      d = plDf(k, plKo(i, cur)),
      j = plCut(L, i);
    L[i].pl = plNew(d === 'c' ? k[2] : L[j].pl.c, d === 'c' ? null : L[j].pl, { au: 1 });
    if (d !== 'c') plNc(L[j], L[i]);
  }
  for (const i of plKs(L)) {
    let k = null;
    for (let j = i; j <= plEnd(L, i) && !k; j++) k = plKey(j, cur);
    if (k && k[2] !== L[i].pl.c) L[i].pl = plNew(k[2], null, L[i].pl.au ? { au: 1 } : {});
  }
}
// 구간마다 따로 찍어 둔 예전 가이드: 단계마다 마지막 구간의 트리로 합친다. 앞 구간에서 먼저 찍은 노드를 앞 순서에 둔다
function plMig(g) {
  const L = g.sg,
    B = [0];
  for (let i = 1; i < L.length; i++) {
    const k = plKey(i),
      o = plKo(i);
    if (plDf(k, o)) B.push(i);
  }
  const old = JSON.stringify(gyL.map(z => (z === g ? { ...z, op: 1 } : z)));
  let lost = 0,
    many = 0,
    pv = null;
  B.forEach((b, j) => {
    const Z = L.slice(b, B[j + 1] ?? L.length),
      F = Z.filter(z => z.st && z.sm?.ps),
      q = F[F.length - 1],
      c =
        Z.find(z => z.st)?.st.cls ??
        Math.max(
          0,
          D.C.findIndex(z => z.n === g.c)
        ),
      au = j ? { au: 1 } : {};
    if (!q || !(q.sm.ps.length || q.sm.b?.length)) {
      L[b].pl = plNew(c, pv, au);
      return;
    }
    const a = new Set(q.sm.a || []),
      W = new Map([...q.sm.ps.map(i => [i, a.has(i) ? 1 : 3]), ...(q.sm.b || []).map(i => [i, 2])]),
      O = [...new Set([...F.flatMap(z => [...z.sm.ps, ...(z.sm.b || [])]), ...W.keys()])].filter(i => W.has(i)),
      P = new Set(pv ? pv.n.map(z => z[0]) : []);
    if (F.length > 1 && (many = 1)) lost += new Set(F.flatMap(z => [...z.sm.ps, ...(z.sm.b || [])]).filter(i => !W.has(i))).size;
    const w = q.st.ws;
    L[b].pl = pv = {
      n: O.map(i => [i, W.get(i), 0]),
      at: { ...q.st.gp?.at, ...q.sm.at },
      ...(w?.on ? { ws: { on: 1, sk2: w.sk2, w: w.w } } : {}),
      c,
      e: 1,
      ...au
    };
    for (const z of Z.slice(1))
      if (z.cm) {
        plNc(z, L[b]);
        if (z.cm.tree?.trim()) L[b].cm = { ...L[b].cm, tree: [L[b].cm?.tree, z.cm.tree].filter(Boolean).join('\n') };
        for (const k of Object.keys(z.cm)) if (k === 'tree' || k.startsWith('n:')) delete z.cm[k];
      }
  });
  if (many) gyPush({ k: 'a', i: gyI, q: gyQ, L: old });
  if (lost) {
    plM9 = `구간마다 찍어 둔 패시브를 단계로 합쳤어요. 앞 구간에만 있던 노드 ${lost}개는 빠졌고, 되돌리기를 누르면 예전 방식으로 돌아가요.`;
    setTimeout(() => {
      if (plM9) {
        say(plM9);
        plM9 = '';
      }
    }, 900);
  }
}
// 저장된 구간들에 단계의 패시브를 적는다. 지금 열린 구간은 cur일 때 건너뛴다
function plPut9(cur) {
  const L = gyG().sg;
  L.forEach((s, i) => {
    if (!s.st || (cur && i === gyQ)) return;
    const p = L[plCut(L, i)].pl;
    if (s.st.cls !== p.c) return;
    const O = plAtL(i, s.t),
      g = plSp(O),
      n = plCA(O),
      at = { ...s.st.gp?.at, ...p.at };
    s.st.gp = { ...s.st.gp, n, at };
    s.st.ws = plW(s.st.ws, p, g);
    if (s.sm) {
      s.sm.ps = n;
      s.sm.a = g.A;
      s.sm.b = g.B;
      s.sm.at = Object.fromEntries([...n, ...g.B].filter(x => E.N.get(x)?.t === 3 && at[x] !== undefined).map(x => [x, at[x]]));
    }
  });
}
// 저장된 것만 맞춘다(구간을 열기 전)
function plSync() {
  if (!GM || !gyL || !E || !plOn()) return;
  const g = gyG();
  if (!g.sg[0].pl) plMig(g);
  plAuto();
  plPut9();
}
// 열려 있는 구간까지 맞춘다
function plFix() {
  if (plBz || !GM || !gyL || !r || gyE || gyB || gyFx || gyV || S.nw || !plOn()) return;
  plBz = 1;
  try {
    const g = gyG();
    if (!g.sg[0].pl) plMig(g);
    plAuto(1);
    plPut9(1);
    plLive();
  } finally {
    plBz = 0;
  }
}
function plLive(f) {
  const i = gyQ,
    L = gyG().sg,
    p = L[plCut(L, i)].pl,
    O = plAtL(i, L[i].t),
    g = plSp(O),
    n = plCA(O),
    G = S.ws.gw || [[], []],
    same = (a, b) => a.length === b.length && new Set([...a, ...b]).size === a.length;
  if (S.cls !== p.c || (S.lv !== L[i].t && !f)) return;
  if (!f && same(nodes, n) && same(G[0], g.A) && same(G[1], g.B)) return;
  S.ws = plW(S.ws, p, g);
  S.gp = { ...S.gp, n: [...n], at: { ...S.gp?.at, ...p.at } };
  nodes = [...n];
  if (!L[i].st && gyP0) gyP0 = gyNz(S);
  const b = plBz;
  plBz = 1;
  try {
    gpDone();
  } finally {
    plBz = b;
  }
}
{
  const f0 = gyFit;
  gyFit = function () {
    const v = f0.apply(this, arguments);
    plFix();
    return v;
  };
  const o0 = gyOpenSeg;
  gyOpenSeg = async function () {
    try {
      plSync();
    } catch (e) {
      console.error('pl', e);
    }
    return o0.apply(this, arguments);
  };
}

// ---- 찍고 빼기
const plSg = () =>
    gyG()
      .sg.map(z => `${z.f}-${z.t}`)
      .join(),
  plSnap = () => {
    gyAll();
    gyUT = Date.now();
    plU.push({ i: gyI, s: plSg(), p: JSON.stringify(gyG().sg.map(z => z.pl || 0)), v3: gyG().v3 });
    if (plU.length > 40) plU.shift();
  };
// 뒤 단계를 아직 손대지 않았으면 앞 단계를 그대로 따라간다
function plFol(k) {
  const L = gyG().sg,
    K = plKs(L);
  let p = L[k].pl;
  for (const j of K.filter(j => j > k)) {
    const q = L[j].pl;
    if (q.e || q.c !== p.c) break;
    L[j].pl = p = plNew(q.c, p, q.au ? { au: 1 } : {});
  }
}
function plDone(k) {
  plFol(k);
  plPut9(1);
  plLive(1);
  gyStore();
  info();
  guide();
  paint();
}
function plCommit(C, A, B) {
  const k = plK(),
    p = plP(k),
    v = plLv(),
    O = plAll(k),
    lv = new Map(O.map(o => [o[0], o[1]])),
    W = new Map([...C.map(i => [i, 3]), ...A.map(i => [i, 1]), ...B.map(i => [i, 2])]),
    had = new Set(p.n.map(z => z[0]).filter(i => lv.has(i)));
  plSnap();
  const N = p.n.filter(z => had.has(z[0]) && W.has(z[0])).map(z => (z[1] === W.get(z[0]) ? z : [z[0], W.get(z[0]), 2])),
    add = [...W.keys()].filter(i => !had.has(i));
  let x = N.length;
  if (v < plR(k).t) {
    x = 0;
    N.forEach((z, i) => {
      if (lv.get(z[0]) <= v) x = i + 1;
    });
  }
  N.splice(x, 0, ...add.map(i => [i, W.get(i), 2]));
  p.at = { ...p.at };
  for (const i of add) if (E.N.get(i).t === 3) p.at[i] = S.gp?.at?.[i] ?? p.at[i] ?? gpAb();
  for (const i in p.at) if (!W.has(+i)) delete p.at[i];
  p.n = N;
  p.e = 1;
  if ((A.length || B.length) && S.ws.sk2) p.ws = { on: 1, sk2: S.ws.sk2, w: S.ws.w };
  if (add.length) {
    const q = plAll(k).find(o => o[0] === add[add.length - 1]),
      l = q ? Math.max(plR(k).f, q[1]) : 0;
    if (l > v) {
      plV9 = l;
      setTimeout(() => say(`${v}레벨까지는 포인트를 다 써서 ${l}레벨에 찍어요.`), 0);
    }
  }
  plDone(k);
}
function plAtt(L, v) {
  const p = plP();
  plSnap();
  p.at = { ...p.at, ...Object.fromEntries(L.map(i => [i, v])) };
  p.e = 1;
  plDone(plK());
}
// 패시브 되돌리기도 지금 구간(단계)의 패시브만 되돌린다
const plUi = () => {
  if (!plE()) return -1;
  const k = plK(),
    cur = JSON.stringify(gyG().sg[k].pl || 0);
  for (let j = plU.length - 1; j >= 0; j--) {
    const z = plU[j];
    if (z.i !== gyI || z.s !== plSg()) continue;
    if (JSON.stringify(JSON.parse(z.p)[k] || 0) !== cur) return j;
  }
  return -1;
};
const plUok = () => plUi() >= 0;
function plBack() {
  const j = plUi();
  if (j < 0) return;
  const k = plK(),
    z = plU.splice(j, 1)[0],
    P = JSON.parse(z.p);
  if (!!z.v3 !== !!gyG().v3 && P[k]) w3Pl(P[k]);
  gyAll();
  gyUT = Date.now();
  {
    const s = gyG().sg[k];
    if (P[k]) s.pl = P[k];
    else delete s.pl;
  }
  plPut9(1);
  plLive(1);
  gyStore();
  info();
  guide();
  paint();
}

// ---- 추천으로 채우기. 직접 찍은 노드와 그 길은 두고, 나머지를 그 단계의 끝 레벨에 맞춰 다시 고른다
function plKeep(p, t) {
  const s = plStart(p.c),
    g = plSp(plO(p, t)),
    h = new Set(p.n.filter(z => z[2] === 2).map(z => z[0])),
    way = (L, base) => {
      const on = new Set(L),
        pv = new Map(base.map(i => [i, 0])),
        q = [...base];
      while (q.length) {
        const u = q.shift();
        for (const v of E.N.get(u).a)
          if (on.has(v) && !pv.has(v)) {
            pv.set(v, u);
            q.push(v);
          }
      }
      const o = new Set();
      for (const i of L) if (h.has(i)) for (let v = i; v && !o.has(v) && pv.get(v) !== 0; v = pv.get(v)) o.add(v);
      return o;
    };
  const a = way(g.A, [s, ...g.C]),
    b = way(g.B, [s, ...g.C]);
  for (const i of [...a, ...b])
    for (const v of E.N.get(i).a)
      if (g.C.includes(v) && !h.has(v)) {
        h.add(v);
        break;
      }
  const c = way(g.C, [s]);
  return { C: g.C.filter(i => c.has(i)), A: g.A.filter(i => a.has(i)), B: g.B.filter(i => b.has(i)) };
}
function plGen(K9) {
  const av = lvW(S.lv),
    m = lvP(S.lv),
    g = av && S.lv >= SPL9 ? ws2On() : null,
    R = E.make({ ...S, im: undefined, imN: undefined }),
    st = r.T.start;
  let C = [...K9.C],
    A = [...K9.A],
    B = [...K9.B];
  const add = (L, on, n) => {
      for (let q = 1; q && L.length < n;) {
        q = 0;
        for (const i of R.T.order) {
          if (L.length >= n) break;
          if (on.has(i) || !E.N.get(i).a.some(v => v === st || on.has(v))) continue;
          on.add(i);
          L.push(i);
          q = 1;
        }
      }
    },
    at = {};
  if (!g) {
    add(C, new Set([...C, ...A, ...B]), m - Math.max(A.length, B.length));
    {
      const k = gpReach(C, st);
      C = C.filter(i => k.has(i));
    }
  } else {
    const fix = new Set(K9.C.slice(0, Math.max(0, m - av)));
    while (C.length > m - av && A.length < av) {
      let i = -1;
      for (let k = C.length - 1; k >= 0; k--) {
        if (fix.has(C[k]) || E.N.get(C[k]).t === 4) continue;
        if (
          gpReach(
            C.filter(x => x !== C[k]),
            st
          ).size === C.length
        ) {
          i = k;
          break;
        }
      }
      if (i < 0) break;
      A.unshift(C[i]);
      C.splice(i, 1);
    }
    const k = Math.min(av, m - C.length);
    if (k > 0) {
      add(C, new Set(C), m - k);
      const cut = () => {
        const c = new Set(C),
          a = new Set((A = A.filter(i => !c.has(i))));
        B = B.filter(i => !c.has(i) && !a.has(i));
        const kb = gpReach([...C, ...B], st);
        B = B.filter(i => kb.has(i));
      };
      cut();
      {
        const ka = gpReach([...C, ...A], st);
        A = A.filter(i => ka.has(i));
      }
      add(A, new Set([...C, ...A]), k);
      cut();
      const a = new Set(A),
        f = WS.ut ? ZZ.uval(WS.c.g) : K.nodeVal(WS.mk(WS.L), E.lineScore),
        M = new Map(),
        val = i => {
          let v = M.get(i);
          if (v === undefined) {
            const n = E.N.get(i);
            v = n.t === 3 ? 0.3 : f ? f(n._s || n.s) : 0;
            M.set(i, v);
          }
          return v;
        };
      if (B.length < k) B = [...B, ...ZZ.grow([st, ...C, ...B], k - B.length, a, val)];
    }
  }
  const ab2 = g ? WS.r2.P.g.r.indexOf(Math.max(...WS.r2.P.g.r)) : 0;
  for (const [L, d] of [
    [C, -1],
    [A, -1],
    [B, ab2]
  ])
    for (const i of L) if (E.N.get(i).t === 3) at[i] = d < 0 ? (R.at?.[i] ?? gpAb()) : d;
  return { C: plOrd(C, A, B, st), A, B, at, ws: g ? { on: 1, sk2: S.ws.sk2, w: S.ws.w } : null };
}
// 공용 노드 순서: 세트 전용 노드를 찍을 수 있게, 그쪽으로 가는 길을 퀘스트 보상 레벨보다 먼저 놓는다
function plOrd(C, A, B, st) {
  const ok = new Set(C),
    got = new Set([st]),
    O = [],
    a = new Set(),
    b = new Set(),
    nx = i => E.N.get(i).a.some(v => got.has(v)),
    S9 = [
      [A, a],
      [B, b]
    ];
  let P = [];
  for (let l = 2; O.length < C.length && l < 400; l++) {
    P = P.filter(i => !got.has(i));
    const up = lvW(Math.min(100, l + 4));
    if (!P.length)
      for (const [L, g] of S9) {
        if (g.size >= Math.min(L.length, up) || L.some(i => !g.has(i) && E.N.get(i).a.some(v => got.has(v) || g.has(v)))) continue;
        const T9 = new Set(L.filter(i => !g.has(i))),
          q = C.filter(i => !got.has(i) && nx(i)).map(i => [i]),
          seen = new Set(q.map(z => z[0]));
        while (q.length && !P.length) {
          const z = q.shift(),
            u = z[z.length - 1];
          if (E.N.get(u).a.some(v => T9.has(v))) {
            P = z;
            break;
          }
          for (const v of E.N.get(u).a)
            if (ok.has(v) && !seen.has(v) && !got.has(v)) {
              seen.add(v);
              q.push([...z, v]);
            }
        }
        if (P.length) break;
      }
    const i = P.shift() ?? C.find(i => !got.has(i) && nx(i));
    if (i === undefined) break;
    got.add(i);
    O.push(i);
    const W = lvW(Math.min(100, l));
    for (const [L, g] of S9)
      for (let q = 1; q && g.size < W;) {
        q = 0;
        const x = L.find(i => !g.has(i) && E.N.get(i).a.some(v => got.has(v) || g.has(v)));
        if (x !== undefined) {
          g.add(x);
          q = 1;
        }
      }
  }
  return O;
}
const plSy = () => ({ off: '화력', bal: '균형', def: '생존' })[S.style] || '균형',
  plNow9 = p => p.n.map(z => z[0] + ':' + z[1]).sort();
// 이전 구간 패시브 가져오기: 바로 앞 단계의 노드·능력치·세트 설정을 지금 단계에 덮어쓴다. 되돌리기로 되돌린다
function plPrv9() {
  if (gyB || !plE()) return;
  const L = gyG().sg,
    k = plK();
  if (!k) return say('첫 구간은 가져올 앞 구간이 없어요.');
  const j = plCut(L, k - 1),
    p = L[j].pl,
    q = L[k].pl;
  if (p.c !== q.c) return say('앞 구간과 직업이 달라서 패시브를 가져올 수 없어요.');
  if (JSON.stringify(plNow9(p)) === JSON.stringify(plNow9(q)) && JSON.stringify(p.at || {}) === JSON.stringify(q.at || {}))
    return say('이미 앞 구간과 같은 패시브예요.');
  gyFlush();
  plSnap();
  L[k].pl = { ...plNew(q.c, p, q.au ? { au: 1 } : {}), n: p.n.map(z => [...z]), e: 1 };
  plNc(L[j], L[k]);
  plDone(k);
  say(`${j + 1}구간 패시브를 가져왔어요. 되돌리기로 되돌릴 수 있어요.`);
}
async function plFill(all) {
  if (gyB || !plE()) return;
  const g = gyG(),
    L = g.sg,
    k0 = plK(),
    v0 = plV9,
    K9 = all ? plKs(L) : [k0],
    q0 = gyQ,
    s3 = !!S.v3, // 세트 3을 보던 중이면 세트 3을 채운다
    R = [];
  let no = 0,
    n = 0;
  const b9 = K9.map(k => JSON.stringify(plNow9(L[k].pl))).join();
  gyFlush();
  plSnap();
  const hand = JSON.parse(S0),
    sy = S.style;
  try {
    for (const k of K9) {
      const p = L[k].pl,
        { t } = plR(k);
      const e9 = plEnd(L, k);
      let i = e9;
      while (i >= k && !(L[i].st && L[i].sm?.sk?.length > 1)) i--;
      if (i < k) {
        i = e9;
        while (i > 0 && !L[i].st) i--;
      }
      const st = L[i].st;
      if (!st || st.nm || st.cls !== p.c) {
        no++;
        continue;
      }
      gyFx = 1;
      await gyState({
        ...hand,
        ...gyRaw(g, gyClone(st)),
        style: sy,
        lv: t,
        gp: { n: [], at: {} },
        ws: { ...gyClone(st.ws || { on: 0 }), ...(st.ws?.gw ? { gw: [[], []] } : {}) }
      });
      if (s3 && !S.v3 && w3On()) {
        w3Swap();
        if (S.ws.gw) S.ws = { ...S.ws, gw: [[], []] };
        gen(1);
      }
      gyB = 1;
      const h = new Set(p.n.filter(z => z[2] === 2).map(z => z[0])),
        z = plGen(plKeep(p, t)),
        w = (I, w) => I.map(i => [i, w, h.has(i) ? 2 : 0]);
      p.n = [...w(z.C, 3), ...w(z.A, 1), ...w(z.B, 2)];
      const at = {};
      for (const i in z.at) at[i] = h.has(+i) && p.at?.[i] !== undefined ? p.at[i] : z.at[i];
      p.at = at;
      if (z.ws) p.ws = z.ws;
      p.e = 1;
      n++;
      R.push([k, z]);
    }
  } catch (e) {
    console.error(e);
  } finally {
    gyFx = 0;
    gyB = 0;
  }
  for (const z of L) if (z.st) z.st.style = sy;
  gyQ = q0;
  await gyOpenSeg();
  if (s3 && !S.v3 && w3On()) {
    w3Swap();
    gen(1);
  }
  if (s3) {
    plPut9(1);
    plLive(1);
  }
  plK9 = k0;
  plKq = `${gyI}|${gyQ}`;
  plV9 = v0;
  gyFlush();
  info();
  guide();
  fit();
  paint();
  const z = R.length === 1 && R[0][1];
  const nc = n && b9 === K9.map(k => JSON.stringify(plNow9(gyG().sg[k].pl))).join();
  say(
    nc
      ? '포인트를 다 써서 더 채울 노드가 없어요. 새로 받으려면 시작점 옆 노드를 더블클릭해서 뺀 다음 누르세요.'
      : !n
        ? '주력 스킬이 없어서 채우지 못했어요. 스킬 화면에서 주력 스킬을 먼저 고르세요.'
        : z
          ? `${plSy()} 성향의 추천 패시브를 채웠어요. 직접 찍은 노드는 그대로예요.`
          : `${plSy()} 성향의 추천 패시브를 모든 구간에 채웠어요. 직접 찍은 노드는 그대로예요.${no ? ' 주력 스킬이 없는 구간은 비워 뒀어요.' : ''}`
  );
}
{
  const f0 = nbFill;
  nbFill = function (k) {
    if (k === 'm') {
      gyFlush();
      delete gyG().op;
      plU = [];
      gyOpenSeg();
      return;
    }
    if (!plE() || k === 'a') return f0(k);
    if (k === 'prv') return plPrv9();
    plFill(k === 'all');
  };
  const b0 = nbBack;
  nbBack = function (k) {
    return k === 'p' && plE() ? plBack() : b0(k);
  };
}

// ---- 노드 순서 막대: 가이드 전체 레벨을 한 막대로 보여 준다. 다른 구간의 레벨로 옮기면 그 구간이 열린다
const plWy = k => {
    const d = plDf(plKey(k), plKo(k));
    return d === 's'
      ? '주력 스킬이 바뀌는 레벨'
      : d === 'w'
        ? '무기가 바뀌는 레벨'
        : d === 'c'
          ? '직업이 바뀌는 레벨'
          : '트리가 바뀌는 레벨';
  },
  plNm = k => {
    const L = gyG().sg;
    let i = k;
    const e = plEnd(L, k);
    while (i < e && !L[i].st) i++;
    const q = plKey(i) || plKo(k);
    return q ? gn(D.G[q[0]]) : '';
  };
const plRg = () => {
    const L = gyG().sg;
    return { f: L[0].f, t: L[L.length - 1].t };
  },
  plTk = () => {
    const { f, t } = plRg(),
      v = plLv(),
      K9 = new Map(
        plKs(gyG().sg)
          .slice(1)
          .map(i => [gyG().sg[i].f, i])
      ),
      n = t - f || 1,
      Q = l => l > 1 && lvW(l) > lvW(l - 1),
      A = Array.from({ length: t - f + 1 }, (_, i) => f + i),
      pin = x => x === v || x === f || x === t || K9.has(x),
      nr = (a, b) => a !== b && Math.abs(a - b) / n < (innerWidth < 1500 ? 0.045 : 0.032),
      X = A.filter(l => pin(l) || Q(l) || n < 16 || l % 10 === 0).filter(
        l =>
          pin(l) || (!A.some(x => pin(x) && nr(x, l)) && (Q(l) ? !A.some(x => Q(x) && x > l && nr(x, l)) : !A.some(x => Q(x) && nr(x, l))))
      );
    return X.map(
      l =>
        `<button data-pv="${l}" style="left:${((l - f) / n) * 100}%" class="${l === v ? 'on' : ''}${K9.has(l) ? ' ks' : Q(l) ? ' ev' : ''}"${K9.has(l) ? ` title="${plWy(K9.get(l))}"` : Q(l) ? ' title="퀘스트로 무기 세트 패시브를 얻는 레벨"' : ''}>${l}</button>`
    ).join('');
  };
function plBar() {
  const { f, t } = plRg(),
    v = plLv();
  return `<div class="ls-t"><b class="ls-h">노드 순서</b><button class="btn" data-pv="${v - 1}" id="plD" aria-label="1레벨 아래"${v > f ? '' : ' disabled'}>◀</button><div class="ls-s"><input type="range" id="plr" min="${f}" max="${t}" step="1" value="${v}" aria-label="확인할 레벨" aria-valuetext="${v}레벨"><div class="ls-l" id="plT">${plTk()}</div></div><button class="btn" data-pv="${v + 1}" id="plN" aria-label="1레벨 위"${v < t ? '' : ' disabled'}>▶</button></div>`;
}
{
  const d0 = gyDraw;
  gyDraw = function () {
    const a = document.activeElement?.id === 'plr';
    d0.apply(this, arguments);
    const pb = $('plB'),
      on9 = plE() && !gyG().nw && S.tab === 'tree';
    pb.hidden = !on9;
    if (!on9) {
      pb.innerHTML = '';
      return;
    }
    pb.className = 'pl-l';
    pb.innerHTML = plBar();
    if (a) $('plr')?.focus({ preventScroll: true });
  };
}
const plSee = () => {
  shown = plVN().length ? plAll().filter(o => (o[2] === 3 || o[2] === (tset === 2 ? 2 : 1)) && o[1] <= plLv()).length : 0;
};
// 막대를 끄는 동안 막대 자체는 다시 만들지 않는다
let plT9 = 0;
function plGo(v) {
  const L = gyG().sg,
    { f, t } = plRg();
  v = Math.min(t, Math.max(f, v));
  const q = Math.max(
    0,
    L.findIndex(z => v >= z.f && v <= z.t)
  );
  plK();
  plK9 = plCut(L, q);
  plV9 = v;
  const i = $('plr');
  if (i) {
    i.value = v;
    i.setAttribute('aria-valuetext', `${v}레벨`);
    $('plT').innerHTML = plTk();
    $('plD').dataset.pv = v - 1;
    $('plN').dataset.pv = v + 1;
    $('plD').disabled = v <= f;
    $('plN').disabled = v >= t;
  }
  plSee();
  info();
  paint();
  clearTimeout(plT9);
  plT9 = setTimeout(plSeg, 350);
}
// 막대가 멈추면 그 레벨이 들어 있는 구간을 연다
async function plSeg() {
  if (!plE()) return;
  if (gyB) {
    plT9 = setTimeout(plSeg, 200);
    return;
  }
  const v = plLv(),
    L = gyG().sg,
    q = L.findIndex(z => v >= z.f && v <= z.t);
  if (q < 0 || q === gyQ || (gyV && !L[q].st)) return;
  sel = null;
  gyFlush();
  gyQ = q;
  const k = plCut(L, q),
    set = () => {
      plKq = `${gyI}|${gyQ}`;
      plK9 = k;
      plV9 = v;
    };
  set();
  await gyOpenSeg();
  if (gyQ !== q) return;
  set();
  plSee();
  info();
  guide();
  paint();
}
$('plB').addEventListener('input', e => {
  if (e.target.id === 'plr') plGo(+e.target.value);
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-pv]');
  if (!b || b.disabled || gyB || !plE()) return;
  say('');
  plGo(+b.dataset.pv);
});
// 구간을 지울 때 그 구간에 적힌 단계를 옆 구간으로 옮긴다
{
  const j0 = gyAct.join;
  gyAct.join = async d => {
    const L = gyG().sg,
      s = gySg(),
      n = L[gyQ + 1];
    if (plOn() && s.pl && n && !n.pl) {
      const p = s.pl;
      gyFlush();
      gyAll();
      n.pl = p;
      plNc(s, n);
      if (s.cm?.tree) n.cm = { ...n.cm, tree: s.cm.tree };
      if (s.np) n.np = 1;
      gyU.pop();
    }
    plU = [];
    return j0(d);
  };
  const u0 = gyAct.undo,
    e0 = gyAct.edit;
  gyAct.edit = async d => {
    const v = await e0(d);
    plSeg();
    return v;
  };
  gyAct.undo = async d => {
    plU = [];
    return u0(d);
  };
}

// ---- 오른쪽 목록
// 단계가 바뀌는 레벨에 뺄 노드와 찍을 노드
function plCard() {
  const P = plPrv();
  if (!P) return '';
  const { f } = plR(),
    K9 = plKs(gyG().sg),
    k = plK(),
    a = K9[K9.indexOf(k) - 1],
    O = plAll().filter(o => o[1] <= f),
    A = new Set(P.map(o => o[0])),
    B = new Set(O.map(o => o[0])),
    rm = P.filter(o => !B.has(o[0])),
    ad = O.filter(o => !A.has(o[0])),
    nl = L => {
      const G = L.map(o => E.N.get(o[0])),
        b = G.filter(n => n.t === 1 || n.t === 2 || n.t === 4),
        s = G.length - b.length;
      return `<ul>${b.map(n => `<li><button class="tn" data-tn="${n.id}">${esc(nm(n))}</button></li>`).join('')}${s ? `<li class="dim">작은 노드 ${s}개</li>` : ''}${G.length ? '' : '<li class="dim">없음</li>'}</ul>`;
    },
    x = plNm(a),
    y = plNm(k);
  return `<div class="pl-c"><h4>${x && y && x !== y ? `${f}레벨에 ${esc(x)}에서 ${esc(y)}${roj(y)} 바꿀 때` : `${f}레벨에 새 단계로 바꿀 때`} <span class="dim">그대로 두는 노드 ${O.length - ad.length}개</span></h4><div class="pl-2"><div><b class="dn">뺄 노드 ${rm.length}개</b>${nl(rm)}</div><div><b class="up">찍을 노드 ${ad.length}개</b>${nl(ad)}</div></div></div>`;
}
function plHead() {
  const v = plLv(),
    g = plSp(plAll().filter(o => o[1] <= v));
  $('tct').innerHTML = `<span>${v}레벨까지</span> <b>${g.C.length + Math.max(g.A.length, g.B.length)}/${lvP(v)}점</b>`;
}
// 트리 위쪽: 공용, 세트 1, 세트 2 가운데 하나만 고른다. 고른 쪽 트리를 보여 주고, 더블클릭하면 그쪽으로 찍는다
var plMd = 3;
function plTs() {
  const v = plLv(),
    g = plSp(plAll().filter(o => o[1] <= v)),
    W = lvW(v),
    pr = k => (k === 4 ? plMd === 2 && !!S.v3 : k === 2 ? plMd === 2 && !S.v3 : plMd === k);
  $('tsw').innerHTML = [
    [3, '기본', g.C.length],
    [1, '세트 1', `${g.A.length}/${W}`],
    ...(w3On()
      ? [2, 3].map(n => [
          n === 3 ? 4 : 2,
          W3N(n),
          `${(n === 3) === !!S.v3 ? g.B.length : Math.min(W, (plP().n3 || []).length)}/${W}`
        ])
      : [[2, '세트 2', `${g.B.length}/${W}`]])
  ]
    .map(
      ([k, t, n]) =>
        `<button data-p9="${k}" data-l3="1" class="s${k}${pr(k) ? ' on' : ''}" aria-pressed="${pr(k)}">${t} <small>${n}</small></button>`
    )
    .join('');
  // 지금 보는 트리에서 능력치 노드로 얻는 힘, 민첩, 지능 (노드 하나에 +5)
  let b = $('plS');
  if (!b) {
    b = document.createElement('div');
    b.id = 'plS';
    $('tsw').parentNode.append(b);
  }
  const q = [0, 0, 0];
  for (const i of [...g.C, ...(tset === 2 ? g.B : g.A)]) if (E.N.get(i).t === 3) q[plAt1(i)] += 5;
  b.title = '능력치 노드로 얻는 수치';
  b.innerHTML = [T('힘', 'Str'), T('민첩', 'Dex'), T('지능', 'Int')]
    .map((t, i) => `<span class="a${i}">${t} <b>+${q[i]}</b></span>`)
    .join('');
}
function plTg(k) {
  plMd = k;
  tset = k === 2 ? 2 : 1;
  sel = null;
  tip(null);
  info();
  paint();
  $('tsw').querySelector(`[data-p9="${k}"]`)?.focus();
}
// 가이드 보기에서 빈 구간을 보던 중에 패시브로 오면, 빌드가 있는 구간을 대신 연다
{
  const g0 = guide;
  guide = function () {
    const v = g0.apply(this, arguments);
    const on = plE();
    document.body.classList.toggle('gypl', on);
    if (on !== plWs) {
      plWs = on;
      if (on && !gyB) {
        plMd = tset === 2 ? 2 : 3;
        info();
        setTimeout(() => {
          if (plE() && W) fit();
        }, 0);
      }
    }
    if (on && gyE && gyV && !gyB) {
      const L = gyG().sg;
      let i = plEnd(L, plK());
      while (i > 0 && !L[i].st) i--;
      if (L[i].st && i !== gyQ) {
        const k = plK();
        gyQ = i;
        plKq = `${gyI}|${gyQ}`;
        plK9 = k;
        gyOpenSeg();
      }
    }
    return v;
  };
}

// ---- 능력치 노드를 누르면 그 자리에 힘, 민첩, 지능을 고르는 창을 띄운다. 고르면 바로 찍히고 창이 닫힌다
function plPop() {
  let b = $('plA');
  const n = sel ? E?.N.get(sel) : null,
    on = n && n.t === 3 && plE() && !gyV && !gyE && S.tab === 'tree';
  if (!on) {
    if (b) b.hidden = true;
    return;
  }
  if (!b) {
    b = document.createElement('div');
    b.id = 'plA';
    b.setAttribute('role', 'dialog');
    b.setAttribute('aria-label', '능력치 고르기');
    cv.parentNode.append(b);
  }
  const w = gpOf(n.id),
    c = w ? plAt1(n.id) : -1,
    k = `${n.id}|${w}|${c}|${S.lang}`;
  if (b.dataset.k !== k) {
    b.dataset.k = k;
    b.innerHTML =
      [T('힘', 'Str'), T('민첩', 'Dex'), T('지능', 'Int')]
        .map((t, i) => `<button data-pa="${i}" class="a${i}${c === i ? ' on' : ''}" aria-pressed="${c === i}">${t} +5</button>`)
        .join('') + (w ? '<button data-pa="x">빼기</button>' : '');
  }
  b.hidden = false;
  const x = sx(n),
    y = sy(n),
    bw = b.offsetWidth,
    bh = b.offsetHeight,
    up = y - bh - 20 > 4;
  if (x < 0 || y < 0 || x > W || y > H) {
    b.hidden = true;
    return;
  }
  b.style.left = Math.min(W - bw - 6, Math.max(6, x - bw / 2)) + 'px';
  b.style.top = (up ? y - bh - 20 : y + 20) + 'px';
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-pa]');
  if (!b || !sel || !plE()) return;
  const id = sel,
    v = b.dataset.pa;
  say('');
  if (v === 'x') gpSet(id, 0);
  else if (gpOf(id)) plAtt([id], +v);
  else {
    if (plMd === 2 && !WS && !plP().ws?.sk2) {
      say('세트 2로 쓸 스킬이 없어요. 스킬 화면에서 저주나 함성 같은 스킬을 먼저 넣으세요.');
      return;
    }
    S.gp = { ...S.gp, at: { ...S.gp?.at, [id]: +v } };
    gpSet(id, plMd);
    if (!gpOf(id)) return;
  }
  sel = null;
  tip(null);
  info();
  paint();
});
