// ---- 장비가 주는 패시브: 고유의 키스톤, 목걸이에 부여한 핵심 노드. 포인트는 안 쓰고 트리에 표시한다
const gvNodes = (L, W, J = r.J) =>
  new Map(
    [...E.granted(L, W, J)].map(([i, k]) => {
      const s = L.find(z => z.id === k);
      return [i, k === 'Jewel' ? '주얼' : W[k] ? gn(W[k]) : s ? sn(s) : k];
    })
  );
const gvNow = () => (tset === 2 && WS && WS.q ? gvNodes(WS.q.E, WS.uni) : gvNodes(r.E, WU));

// ---- 거인의 피: 양손 도끼, 철퇴, 검을 한 손에 들어서 보조 무기 칸을 쓸 수 있다
const GB2 = /^(mace2|sword2)$/,
  gBl = () => {
    const h = i => E.N.get(i)?.n === "Giant's Blood";
    return nodes.some(h) || [...E.granted(r.E, worn0(), r.J).keys()].some(h);
  };
function gbSync() {
  r.gb = gBl();
  const s0 = r.E.find(s => s.id === 'Weapon 2');
  if (!r.gb || !GB2.test(r.P.weapon)) {
    if (s0?.gb) {
      r.E = Object.assign(
        r.E.filter(s => s !== s0),
        { swap: r.E.swap }
      );
      if (r.gbP) r.P = r.gbP;
    }
    return;
  }
  if (s0) return;
  const id = 'Weapon 2',
    z = S.ri?.[id],
    on = z?.on && IP && KOI?.B[z.b] && wpFit(wpKey(KOI.B[z.b][1]), r.P.weapon),
    u = !on && S.uni === 2 && S.uw?.[id] ? D.U.find(q => q.n === S.uw[id] && !q.alt) : null,
    k = on ? wpKey(KOI.B[z.b][1]) : u ? uWk(u) : 'Shield',
    f = wpFk(id, k),
    E0 = r.E;
  let s = { ...f, gb: 1, base: ['', '', 0], im: { rar: 'NONE', lines: [], tr: [], u: null, ty: '', qual: 0 } };
  if (on)
    s = { ...IP.slot(rbItem({ ...z, mg: magZ(z) }), id, f, r.P), name: f.name, key: KOI.B[z.b][1], cu: 1, og: f, uni: [], use: [], rec: null, gb: 1 };
  else if (u)
    s = {
      ...f,
      sl: u.sl,
      uni: [{ u, tier: 3, x: 1, pct: 0, n: 0, sc: 0, F: E.effects(u), hit: [], bad: 0 }],
      base: [u.b, u.bk || u.b, u.l],
      og: f,
      wx: 1,
      gb: 1
    };
  if (on || u) {
    r.E = Object.assign([s], { swap: E0.swap });
    applyVal();
    applyForge();
    applyRune();
    s = r.E[0];
    r.gbP = r.P;
    const sh = /^(Shield|Buckler)$/.test(k),
      du = !WOF.test(k),
      { shield, dual, ...K0 } = r.P.k;
    r.P = { ...r.P, shield: sh, dual: du, k: { ...K0, ...(sh ? { shield: 1 } : {}), ...(du ? { dual: 1 } : {}) } };
  }
  r.E = Object.assign([...E0.slice(0, 1), s, ...E0.slice(1)], { swap: E0.swap });
}
