// 창에서 고른 것 → 저장하는 모양. o로 일부만 바꿔서 비교할 때도 쓴다
const catOk = b => /^(Ring|Amulet)$/.test(bTy(b)),
  qlOk = b => !/^(Ring|Amulet|Belt|Quiver|Prospero's Coin)$/.test(bTy(b)),
  // 접두와 접미를 몇 개씩 붙일 수 있는지. 동전은 하나씩
  afMx = b => (bTy(b) === "Prospero's Coin" ? 1 : 3);
function rbZ(o = {}) {
  const L = o.add ? [...RB.L, o.add] : RB.L,
    ct = catOk(RB.b) ? RB.ct : '',
    q = qlOk(RB.b) || ct ? +RB.q || 0 : 0,
    an = o.an !== undefined ? o.an : RB.an,
    c = o.c !== undefined ? o.c : RB.c,
    cl = o.cl !== undefined ? o.cl : RB.cl?.l,
    z = {
      b: RB.b,
      q,
      l: L.flatMap(z => z.l),
      x: rbXo(L),
      ...csOf(L, ct, q),
      ...(ct ? { ct } : {}),
      ...(an && bTy(RB.b) === 'Amulet' ? { an } : {}),
      ...(c ? { c } : {}),
      ...(c === 'o' && cl ? { cl } : {})
    };
  if (RB.tm) {
    const t = { ...z.tg };
    z.l.forEach((l, i) => {
      if (!t[i] && RB.tm[l]) t[i] = RB.tm[l];
    });
    if (Object.keys(t).length) z.tg = t;
  }
  for (const k in z) if (z[k] === undefined) delete z[k];
  return z;
}
const rbRn = z => (z.rn || RB.rn).slice(0, rbSk().n);
// 접두 1개, 접미 1개까지면 마법 아이템이다. 자료를 받기 전에는 저장해 둔 값(m)을 쓴다
const MGC = new Map(),
  magZ = z => {
    if (z.x) return false;
    if (!AF || !KOI) return !!z.m;
    const key = z.b + '|' + z.l.join('|');
    if (MGC.has(key)) return MGC.get(key);
    const A = affs(z.b),
      im = (AF.I[z.b] || []).map(tkey);
    const X = z.l.filter(l => {
      const j = im.indexOf(tkey(l));
      if (j >= 0) im.splice(j, 1);
      return j < 0;
    });
    const G = grpL(A, X.map(l => ({ l })), z.b).flatMap(c => c.G),
      P = G.filter(g => g.hit && g.p).length,
      Q = G.filter(g => g.hit && !g.p).length,
      o = G.some(g => !g.hit);
    const v = P < 2 && Q < 2 && !o;
    if (MGC.size > 500) MGC.clear();
    MGC.set(key, v);
    return v;
  };
// 만들어 둔 희귀를 빌드에 끼운다
function applyRare() {
  if (!IP) return;
  {
    const z = S.ri?.Belt;
    if (z && z.l.some(l => /^Has [3-9] Charm/.test(l)))
      S.ri = { ...S.ri, Belt: { ...z, l: z.l.map(l => l.replace(/^Has [3-9] Charm/, 'Has 2 Charm')) } };
  }
  const sw = r.E.swap;
  r.E = r.E.map(s => {
    const z = S.ri?.[s.id];
    if (!z || !z.on || !KOI.B[z.b] || (!bfit(z.b, s) && !wpOv(s.id, z.b))) return s;
    const k9 = gW(s.id) ? KOI.B[z.b][1] : s.key,
      nw = k9 !== s.key;
    const q = IP.slot(rbItem({ ...z, mg: magZ(z) }), s.id, s, r.P);
    return {
      ...q,
      name: nw && s.id === 'Weapon 2' ? wpFk(s.id, wpKey(k9)).name : s.name,
      key: k9,
      cu: 1,
      og: nw ? { ...wpFk(s.id, wpKey(k9)), uni: [], use: s.use || [] } : s,
      rec: s.rec || (s.base ? { base: s.base, mods: s.m0 || s.mods } : null)
    };
  });
  r.E.swap = sw;
  {
    const z = S.ri?.['Weapon 2'],
      k1 = r.E.find(s => s.id === 'Weapon 1'),
      s2 = r.E.find(s => s.id === 'Weapon 2');
    if (!s2 && z?.on && KOI.B[z.b] && wpFit(wpKey(KOI.B[z.b][1]), r.P.weapon)) {
      const f = wpFk('Weapon 2', wpKey(KOI.B[z.b][1])),
        q = IP.slot(rbItem({ ...z, mg: magZ(z) }), 'Weapon 2', f, r.P);
      r.E.splice(1, 0, { ...q, name: f.name, key: KOI.B[z.b][1], cu: 1, og: f, uni: [], use: [], rec: null });
    } else if (
      IM &&
      s2 &&
      k1?.cu &&
      wpKey(k1.key) !== wpKey(IM.slots['Weapon 1']?.key || k1.key) &&
      !wpFit(wpKey(s2.key || s2.og?.key || ''), r.P.weapon)
    )
      r.E = Object.assign(
        r.E.filter(s => s !== s2),
        { swap: sw }
      );
  }
}
// 세트 2에 만들어 끼운 장비 (S.ws.r)
const mk2S = (id, z, s, P) => {
  if (!IP || !KOI || !KOI.B[z.b]) return null;
  const o = { ...(s.og || s), im: undefined, imu: undefined };
  return {
    ...IP.slot(rbItem({ ...z, mg: magZ(z) }), id, o, P),
    id,
    name: s.name,
    key: KOI.B[z.b][1],
    cu: 1,
    og: s.og || s,
    uni: s.uni || [],
    rec: s.rec
  };
};
// 세트 2 무기를 다룰 때는 잠깐 세트 2의 빌드로 바꿔 놓고 같은 화면을 쓴다
let SW2 = null;
const sw2On = () => {
    if (SW2 || !WS) return 0;
    SW2 = [r, X, WU, nodes, S.ri, S.uni, S.uw];
    S.uni = 2;
    S.uw = Object.fromEntries(Object.entries(WS.uni).map(([k, u]) => [k, u.n]));
    [r, X, WU, nodes] = [WS.q, WS.x, WS.uni, WS.L];
    S.ri = S.ws.r || {};
    // 비어 있는 세트 2 칸도 무기를 고를 수 있게 빈 칸을 넣어 둔다
    const e = !GM && gW(gk) && !r.E.some(s => s.id === gk) && WS.SL.find(z => z.id === gk);
    if (e) r = { ...r, E: [{ ...e.s, base: null, mods: [], im: undefined, imu: undefined, cu: undefined }, ...r.E] };
    return 1;
  },
  sw2Off = () => {
    if (!SW2) return;
    [r, X, WU, nodes, S.ri, S.uni, S.uw] = SW2;
    SW2 = null;
  },
  on2 = f => {
    if (!sw2On()) return f();
    try {
      return f();
    } finally {
      sw2Off();
    }
  };
const rbSlot = (z = rbZ()) => {
  const s = rbS(),
    o = {
      ...IP.slot(rbItem(z), s.id, s.og || s, r.P),
      name: s.name,
      cu: 1,
      og: s.og || s,
      rn: undefined,
      rnx: undefined,
      rnxn: undefined,
      rnn: undefined,
      imu: undefined,
      rf: RB.f ? rfMk('ri', z.b, null, 0) : null
    };
  return SW2 || !RNS || !skB(z.b) ? o : rnPut(o, rbRn(z), KOI.B[z.b][1]);
};
const rbWith = z => {
  if (RB.fk) return 0;
  const s = rbS(),
    r9 = X && { ...r, E: slotE(s, rbSlot(z)) };
  if (r9) r9.at3 = DFN(r9, nodes, cUni(s), null);
  const x = X && K.calc(r9, { boss: S.boss, q: S.q, uni: cUni(s), part }, nodes);
  return x ? x.a.dps : 0;
};
