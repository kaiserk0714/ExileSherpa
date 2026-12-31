// ---- 가이드 코드: ESG2- + deflate + base64url. 찍은 노드는 앞 구간과 달라진 것만 적어 짧게 만든다
const gyDl = (A, p) => {
  const a = new Set(A),
    b = new Set(p),
    d = [A.filter(i => !b.has(i)), p.filter(i => !a.has(i))];
  return gyUd(d, p).join() === A.join() ? d : A;
};
function gyPack(g0) {
  const g = w3N(g0);
  let p = [],
    q = [],
    x = [],
    u = new Set();
  for (const s of g.sg) for (const k of ['pob', 'p0']) if (typeof s.st?.[k] === 'number') u.add(s.st[k]);
  const ids = [...u].sort((a, b) => a - b),
    mp = new Map(ids.map((v, i) => [v, i]));
  return {
    v: 2,
    ...g,
    P: ids
      .map(i => g.P[i])
      .map((p, i, A) => {
        const [b, q] = p && p[0] !== '{' ? pbSp(p) : [p, null],
          j = q ? A.findIndex(z => z && z[0] !== '{' && pbSp(z)[0] === b) : i;
        return j < i ? `^${j}#${q.join('.')}` : p;
      }),
    sg: g.sg.map(s => {
      const o = { ...s };
      if (s.st) {
        o.st = { ...s.st };
        for (const k of ['pob', 'p0']) if (typeof o.st[k] === 'number') o.st[k] = mp.get(o.st[k]);
        if (s.st.gp?.n) {
          o.st.gp = { ...s.st.gp, d: gyDl(s.st.gp.n, p) };
          delete o.st.gp.n;
          p = s.st.gp.n;
        }
        if (s.st.ed?.nx) {
          o.st.ed = { ...s.st.ed, nd: gyDl(s.st.ed.nx, x) };
          delete o.st.ed.nx;
          x = s.st.ed.nx;
        }
      }
      if (s.sm) {
        o.sm = { ...s.sm, ps: gyDl(s.sm.ps, q) };
        q = s.sm.ps;
      }
      return o;
    })
  };
}
// 남이 준 코드도 열기 때문에 화면에 태그로 들어갈 수 있는 글자를 걷어낸다
const gySafe = (v, d = 0) => {
  if (d > 12) return null;
  if (typeof v === 'string') return v.replace(/[<>"`]/g, '').slice(0, 4000);
  if (typeof v === 'number' || typeof v === 'boolean' || v === null) return v;
  if (Array.isArray(v)) return v.slice(0, 3000).map(x => gySafe(x, d + 1));
  if (v && typeof v === 'object') {
    const o = {};
    for (const k of Object.keys(v).slice(0, 3000)) if (!/^(__proto__|constructor|prototype)$/.test(k)) o[gySafe(k)] = gySafe(v[k], d + 1);
    return o;
  }
  return null;
};
const gyStOk = st => {
  if (!st || typeof st !== 'object') return null;
  const { pob, p0, ...q0 } = st,
    q = gySafe(q0),
    c = D.C[q.cls];
  if (!c || !c.as_.some(a => a[0] === q.asc) || !D.G[q.main] || !E.isMain(D.G[q.main])) return null;
  if (!q.ws || typeof q.ws !== 'object') q.ws = { on: 0 };
  if (!q.uw || typeof q.uw !== 'object') q.uw = {};
  if (!Array.isArray(q.boost)) q.boost = [];
  q.lv = Math.min(100, Math.max(1, Math.round(+q.lv) || 1));
  if (q.gp?.n) q.gp.n = q.gp.n.filter(i => E.N.has(i));
  if (q.ed?.nx) q.ed.nx = q.ed.nx.filter(i => E.N.has(i));
  if (!q.w3 || typeof q.w3 !== 'object') q.w3 = { on: 0 };
  q.v3 = 0;
  if (!q.tt || typeof q.tt !== 'object') q.tt = {};
  for (const w of [q.ws, q.w3]) if (w.gw) w.gw = [0, 1].map(i => (Array.isArray(w.gw[i]) ? w.gw[i] : []).filter(n => E.N.has(n)));
  q.pob = pob ?? '';
  if (p0 !== undefined) q.p0 = p0;
  return q;
};
function plClean(p) {
  if (!p || typeof p !== 'object' || !Array.isArray(p.n) || !D.C[p.c]) return null;
  const seen = new Set(),
    at = {};
  for (const [k, v] of Object.entries(p.at && typeof p.at === 'object' ? p.at : {}).slice(0, 200))
    if (/^\d+$/.test(k) && [0, 1, 2].includes(v)) at[k] = v;
  return {
    n: p.n
      .slice(0, 200)
      .filter(z => Array.isArray(z) && E.N.has(z[0]) && [1, 2, 3].includes(z[1]) && !seen.has(z[0]) && seen.add(z[0]))
      .map(z => [z[0], z[1], z[2] === 2 ? 2 : 0]),
    at,
    ...(Array.isArray(p.n3)
      ? {
          n3: [...new Map(p.n3.slice(0, 60).filter(z => Array.isArray(z) && E.N.has(z[0])).map(z => [z[0], z[1] === 2 ? 2 : 0]))]
        }
      : {}),
    ...Object.fromEntries(
      ['ws', 'w3']
        .filter(k => p[k] && typeof p[k] === 'object')
        .map(k => [k, { on: 1, ...(gyGem(p[k].sk2) ? { sk2: p[k].sk2 } : {}), ...(typeof p[k].w === 'string' ? { w: gySafe(p[k].w) } : {}) }])
    ),
    c: p.c,
    e: p.e ? 1 : 0,
    ...(p.au ? { au: 1 } : {})
  };
}
function gyClean2(o) {
  if (!o || typeof o !== 'object' || !Array.isArray(o.sg)) return null;
  const st = (v, n) => (typeof v === 'string' ? v.slice(0, n) : ''),
    c = D.C.find(c => c.n === o.c) || D.C[0],
    a = c.as_.some(z => z[0] === o.a) ? o.a : c.as_[0][0],
    P = (Array.isArray(o.P) ? o.P : []).slice(0, 80).map(p => {
      if (typeof p !== 'string') return '';
      if (p[0] === '{') {
        try {
          return JSON.stringify(gySafe(JSON.parse(p)));
        } catch (e) {
          return '';
        }
      }
      return /^[A-Za-z0-9_\-+/=]+(#\d+\.\w*\.\w*)?$/.test(p) ? p.slice(0, 400000) : '';
    }),
    nums = L => (Array.isArray(L) ? L : []).filter(Number.isFinite).slice(0, 200),
    strs = L =>
      (Array.isArray(L) ? L : [])
        .filter(x => typeof x === 'string')
        .slice(0, 20)
        .map(x => gySafe(x));
  const sg = o.sg
    .slice(0, 40)
    .map(s => {
      if (!s || typeof s !== 'object') return null;
      const f = Math.round(+s.f),
        t = Math.round(+s.t);
      if (!(f >= 1 && t >= f && t <= 100)) return null;
      const q = { f, t, n: s.n === '맵 초반' ? '맵핑 시작' : st(s.n, 40), cm: {}, alt: {} };
      for (const k of Object.keys(s.cm || {}).slice(0, 600))
        if (typeof s.cm[k] === 'string' && s.cm[k]) q.cm[gySafe(k)] = s.cm[k].slice(0, 20000);
      cmOne(q.cm);
      for (const id of Object.keys(s.alt || {}).slice(0, 30))
        if (Array.isArray(s.alt[id]))
          q.alt[gySafe(id)] = s.alt[id]
            .slice(0, 8)
            .filter(z => z && z.o && Array.isArray(z.k))
            .map(z => ({
              o: gySafe(z.o),
              k: [st(z.k[0], 120), st(z.k[1], 120)],
              q: st(z.q, 4).replace(/[^a-z]/g, ''),
              v: +z.v || 0,
              rs: Array.isArray(z.rs) ? z.rs.slice(0, 4).map(v => (v === 'x' ? 'x' : Math.round(+v) || 0)) : null,
              d: st(z.d, 1000)
            }));
      if (s.st) {
        const w = gyStOk(s.st);
        if (w) {
          for (const k of ['pob', 'p0']) if (typeof w[k] === 'number' ? !P[w[k]] : w[k]) w[k] = '';
          q.st = w;
        }
      }
      const pl = plClean(s.pl);
      if (pl) q.pl = pl;
      if (s.np) q.np = 1;
      if (s.sm && typeof s.sm === 'object') {
        const m = s.sm,
          gr = {};
        for (const id in m.gr || {}) if (Array.isArray(m.gr[id])) gr[gySafe(id)] = [st(m.gr[id][0], 120), +m.gr[id][1] || 0];
        const mp = o =>
          Object.fromEntries(
            Object.entries(o && typeof o === 'object' ? o : {})
              .slice(0, 200)
              .filter(z => /^\d+$/.test(z[0]) && Number.isInteger(z[1]))
              .map(z => [z[0], z[1]])
          );
        q.sm = {
          c: st(m.c, 60),
          at: mp(m.at),
          ap: mp(m.ap),
          as: nums(m.as),
          ps: nums(m.ps),
          a: nums(m.a),
          b: nums(m.b),
          ...(m.b3?.length ? { b3: nums(m.b3) } : {}),
          sk: (Array.isArray(m.sk) ? m.sk : [])
            .slice(0, 40)
            .filter(z => Array.isArray(z) && (z[0] === '' || gyGem(z[0])))
            .map(z => [z[0], strs(z[1]), strs(z[2])]),
          gr,
          v: +m.v || 0,
          pb: +m.pb || 0
        };
      }
      cmTop(q);
      cmGr(q.cm);
      return q;
    })
    .filter(Boolean)
    .sort((x, y) => x.f - y.f);
  const it = {};
  for (const [k] of GYT) if (typeof o.it?.[k] === 'string' && o.it[k]) it[k] = o.it[k].slice(0, 8000);
  return sg.length
    ? {
        n: st(o.n, 80),
        it,
        ...(o.ts > 0 && o.ts < 9e12 ? { ts: Math.round(o.ts) } : {}),
        ...(o.nw === 0 || o.nw === 1 ? { nw: o.nw } : {}),
        ...(o.op ? { op: 1 } : {}),
        ...(/^[0-9a-f]{64}$/.test(o.pw) && /^[0-9a-f]{16,64}$/.test(o.ps) ? { pw: o.pw, ps: o.ps } : {}),
        ...(o.ty === 'sub' || o.ty === 'fresh' ? { ty: o.ty } : {}),
        ...(Array.isArray(o.lk)
          ? {
              lk: o.lk
                .slice(0, 20)
                .filter(z => z && typeof z.u === 'string' && /^https?:\/\/[^\s]+$/i.test(z.u))
                .map(z => ({ t: st(z.t, 60), u: st(z.u, 400) }))
            }
          : {}),
        c: c.n,
        a,
        m: gyGem(o.m) ? o.m : '',
        tm: gyGem(o.tm) ? o.tm : '',
        P,
        sg
      }
    : null;
}
// 예전 가이드(글만 있던 것)를 빌드가 있는 구간으로 바꾼다
function gyUnpack(o) {
  let p = [];
  return {
    ...o,
    sg: (Array.isArray(o.sg) ? o.sg : []).map(s => {
      if (!s || !Array.isArray(s.ps) || !Array.isArray(s.ps[0])) return s;
      const R = new Set(s.ps[1] || []);
      p = [...p.filter(i => !R.has(i)), ...s.ps[0]];
      return { ...s, ps: p };
    })
  };
}
function gyClean(o) {
  if (!o || typeof o !== 'object' || !Array.isArray(o.sg)) return null;
  const st = (v, n) => (typeof v === 'string' ? v.slice(0, n) : ''),
    c = D.C.find(c => c.n === o.c) || D.C[0],
    a = c.as_.some(z => z[0] === o.a) ? o.a : c.as_[0][0],
    AN = E.AN[a],
    nt = v => {
      const q = {};
      if (v && typeof v === 'object')
        for (const k of Object.keys(v).slice(0, 200))
          if (/^\d+$/.test(k) && E.N.has(+k) && typeof v[k] === 'string' && v[k]) q[k] = v[k].slice(0, 2000);
      return q;
    };
  const sg = o.sg
    .slice(0, 40)
    .map(s => {
      if (!s || typeof s !== 'object') return null;
      const f = Math.round(+s.f),
        t = Math.round(+s.t);
      if (!(f >= 1 && t >= f && t <= 100)) return null;
      const q = { f, t, n: st(s.n, 40), d: st(s.d, 8000) };
      if (Array.isArray(s.sk))
        q.sk = s.sk
          .slice(0, GYX)
          .filter(z => z && gyGem(z.g))
          .map(z => ({
            g: z.g,
            s: [...new Set((Array.isArray(z.s) ? z.s : []).filter(gySup))].slice(0, 5),
            c: [...new Set((Array.isArray(z.c) ? z.c : []).filter(gyGem))].slice(0, 5),
            d: st(z.d, 4000)
          }));
      if (Array.isArray(s.as))
        q.as = s.as
          .slice(0, 12)
          .filter(z => z && AN.has(z.i))
          .map(z => ({ i: z.i, d: st(z.d, 2000) }));
      if (Array.isArray(s.ps)) {
        q.ps = [...new Set(s.ps.filter(i => E.N.has(i)))].slice(0, 140);
        q.pn = nt(s.pn);
      }
      if (s.gr && typeof s.gr === 'object') {
        q.gr = {};
        for (const [id] of GYS) {
          const z = s.gr[id];
          if (z && typeof z === 'object') q.gr[id] = { n: st(z.n, 120), o: st(z.o, 1500), d: st(z.d, 2000) };
        }
      }
      if (s.ws && typeof s.ws === 'object') {
        q.ws = { w: [st(s.ws.w?.[0], 120), st(s.ws.w?.[1], 120)], k: {}, d: st(s.ws.d, 4000) };
        for (const n in s.ws.k || {}) if (gyGem(n) && [1, 2, 3].includes(s.ws.k[n])) q.ws.k[n] = s.ws.k[n];
      }
      return q;
    })
    .filter(Boolean)
    .sort((x, y) => x.f - y.f);
  return sg.length ? { n: st(o.n, 80), c: c.n, a, m: gyGem(o.m) ? o.m : '', sg } : null;
}
function gyConv(g) {
  const cls = D.C.findIndex(c => c.n === g.c),
    b = JSON.parse(S0),
    fm9 = g.m && E.isMain(gyGem(g.m)) ? g.m : DEF[g.c];
  let last = null;
  return {
    n: g.n,
    c: g.c,
    a: g.a,
    m: g.m,
    P: [],
    sg: g.sg.map(s => {
      const q = { f: s.f, t: s.t, n: s.n, cm: {}, alt: {} },
        put = (k, v) => {
          if (v && v.trim()) q.cm[k] = v;
        },
        sk = s.sk || last?.sk;
      put('d', s.d);
      if (!s.sk && !s.as && !s.ps && !s.gr && !s.ws) return q;
      last = { sk };
      const mi = (sk || []).find(z => E.isMain(gyGem(z.g)) && K.parts(gyGem(z.g)).length),
        M = mi ? mi.g : fm9,
        ot = (sk || []).filter(z => z !== mi),
        st = { ...b, cls, asc: g.a, main: D.G.findIndex(z => z.n === M), lv: s.t, gy: 1 };
      delete st.lang;
      delete st.tab;
      if (sk) {
        if (mi) st.gm = [...mi.s];
        st.only = ot.map(z => z.g);
        st.gs = Object.fromEntries(ot.map(z => [z.g, z.s]));
        st.mg = Object.fromEntries(ot.filter(z => z.c?.length).map(z => [z.g, z.c]));
      }
      if (s.as) st.aa = s.as.map(z => z.i);
      if (s.ps) st.gp = { n: [...s.ps], at: {} };
      for (const z of s.sk || []) put(`sk:${z.g}:why`, z.d);
      for (const z of s.as || []) put('asc:' + z.i, z.d);
      for (const i in s.pn || {}) put('n:' + i, s.pn[i]);
      for (const id in s.gr || {}) {
        const z = s.gr[id],
          u = D.U.find(u => !u.alt && (u.k === z.n || u.n === z.n));
        if (u && /^(Weapon|Helmet|Body|Gloves|Boots|Amulet|Ring|Belt)/.test(id)) {
          st.uni = 2;
          st.uw = { ...st.uw, [id]: u.n };
        }
        const k = /^Flask|^Charm/.test(id) ? 'gear:charm' : id === 'Jewel' ? 'gear:jewel' : 'gear:' + id,
          v = [z.n, z.o, z.d].filter(Boolean).join('\n');
        put(k, [q.cm[k], v].filter(Boolean).join('\n'));
      }
      if (s.ws) {
        put('ws', s.ws.d);
        s.ws.w?.forEach((w, i) => put('ws' + (i + 1), w));
        const v = Object.values(s.ws.k || {});
        if (v.includes(2)) st.ws = { on: 1, set: { ...s.ws.k } };
      }
      q.st = { ...st, pob: '' };
      if (!s.ps && !s.as) q.st.gy = 0;
      q.sm = { as: st.aa || [], ps: s.ps || [], a: [], b: [], sk: (sk || []).map(z => [z.g, z.s, z.c || []]), gr: {}, v: 0 };
      if (!s.ps) delete q.sm;
      cmOne(q.cm);
      cmTop(q);
      cmGr(q.cm);
      return q;
    })
  };
}
async function gyEnc(g) {
  let readme = '';
  try {
    readme = aiDoc(g);
  } catch (e) {
    console.warn(e);
  }
  return 'ESG2-' + (await pobCode(JSON.stringify({ readme, ...gyPack(g), ts: undefined }))).replace(/=+$/, '');
}
async function gyDec(t) {
  let s = t.trim();
  {
    const i = [...s.matchAll(/ESG\d+-/g)].pop()?.index;
    if (i > 0) s = s.slice(i);
  }
  s = s.replace(/\s+/g, '');
  if (!s) throw '';
  if (!/^ESG\d+-/.test(s))
    throw /^e[A-Za-z0-9_-]{60,}/.test(s)
      ? 'PoB 코드는 가이드에 넣을 수 없어요. 왼쪽 빌드 보기 메뉴에서 PoB 불러오기에 넣으세요.'
      : '가이드 코드가 아니에요. ESG2-로 시작하는 코드를 붙여 넣으세요.';
  if (!/^ESG[12]-/.test(s)) throw '더 새로운 버전에서 만든 코드예요. 사이트를 새로고침하고 다시 해 보세요.';
  try {
    const b = Uint8Array.from(atob(s.slice(5).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)),
      rd = new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate')).getReader(),
      ch = [];
    let n = 0;
    for (;;) {
      const { done, value } = await rd.read();
      if (done) break;
      n += value.length;
      if (n > 6e6) throw 0;
      ch.push(value);
    }
    const o = JSON.parse(await new Blob(ch).text()),
      g = s[3] === '1' ? gyConv(gyClean(gyUnpack(o))) : gyClean2(gyOpen(o));
    if (!g) throw 0;
    return g;
  } catch (e) {
    console.warn(e);
    throw '코드가 중간에 잘렸거나 손상됐어요. 다시 복사해 주세요.';
  }
}
// 불러오기 창: 붙여 넣으면 내용을 먼저 보여 준다
let gyN = null;
function gyDlg() {
  const d = $('gyd');
  gyN = null;
  $('gyt').value = '';
  $('gyp').innerHTML = '';
  $('gyo').disabled = true;
  d.showModal();
  $('gyt').focus();
}
$('gyt').oninput = async () => {
  const v = $('gyt').value;
  gyN = null;
  $('gyo').disabled = true;
  if (!v.trim()) {
    $('gyp').innerHTML = '';
    return;
  }
  try {
    const g = await gyDec(v);
    if ($('gyt').value !== v) return;
    gyN = g;
    const h = g.sg.reduce(
        (a, s) =>
          a +
          Object.values(s.cm).filter(Boolean).length +
          Object.values(s.alt)
            .flat()
            .filter(z => z.d).length,
        0
      ),
      b = g.sg.filter(s => s.st).length,
      al = g.sg.reduce((a, s) => a + Object.values(s.alt).flat().length, 0);
    $('gyp').innerHTML =
      `<dl class="gy-pv"><dt>이름</dt><dd>${esc(gyTtl(g))}</dd><dt>빌드</dt><dd>${esc(gyWho(g))}</dd><dt>구간</dt><dd>${g.sg.length}개 (${g.sg[0].f}~${g.sg[g.sg.length - 1].t}레벨), 빌드가 있는 구간 ${b}개</dd><dt>내용</dt><dd>코멘트 ${h}개, 추천 장비 ${al}개</dd></dl>`;
    $('gyo').disabled = false;
  } catch (m) {
    if ($('gyt').value === v)
      $('gyp').innerHTML = `<p class="dn" role="alert">${esc(typeof m === 'string' ? m : '코드를 읽지 못했어요.')}</p>`;
  }
};
$('gyo').onclick = async () => {
  if (!gyN) return;
  if (gyL.length >= GYM) {
    $('gyp').innerHTML = `<p class="dn" role="alert">가이드는 ${GYM}개까지 둘 수 있어요. 가이드 리스트에서 안 쓰는 것을 지우세요.</p>`;
    return;
  }
  delete gyN.ts;
  gyL.push(gyN);
  gyI = gyL.length - 1;
  gyQ = Math.max(
    0,
    gyN.sg.findIndex(s => s.st)
  );
  gyV = 1;
  if (gyIt(gyN)) S.tab = 'gin';
  gyN = null;
  $('gyd').close();
  await gyOpenSeg();
  fit();
  say('가이드를 불러왔어요. 내 가이드 리스트에 따로 들어가서 쓰던 가이드는 그대로 있어요.');
};
$('gydx').onclick = () => $('gyd').close();
