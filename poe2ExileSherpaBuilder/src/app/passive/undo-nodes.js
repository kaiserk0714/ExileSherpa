// ---- 전직, 패시브: 방금 찍거나 뺀 것을 한 단계씩 되돌리고(뒤로가기), 남은 포인트를 추천 노드로 채운다
// NB: 화면(빌드 구성, 가이드 구간)과 종류별 기록. 앞뒤 차이만 적어서, 그사이 다른 구간에서 넘어온 노드는 건드리지 않는다
const NB = new Map(),
  nbK = k => `${GM ? `${gyI}:${gyQ}` : 'b'}|${k}|${S.cls}${k === 'a' ? S.asc : ''}`,
  nbL = k => NB.get(nbK(k)) || [],
  nbD = (a, b) => {
    const A = new Set(a),
      B = new Set(b);
    return [b.filter(x => !A.has(x)), a.filter(x => !B.has(x))];
  };
function nbPut(k, a, b) {
  if (k === 'p' && plE()) return;
  const L = nbL(k),
    z = {};
  for (const q in a) z[q] = nbD(a[q], b[q]);
  if (!Object.values(z).some(q => q[0].length || q[1].length)) return;
  L.push(z);
  if (L.length > 60) L.shift();
  NB.set(nbK(k), L);
}
const nbInv = (cur, [add, del]) => {
  const D = new Set(add),
    c = cur.filter(x => !D.has(x)),
    h = new Set(c);
  return [...c, ...del.filter(x => !h.has(x))];
};
// 기록이 없으면(새로고침한 뒤) 가이드에서는 이 구간에서 마지막에 찍은 노드를 뺀다
const nbLast = k => {
    if (!GM || gyV || gyE || !gyL) return 0;
    const p = gyPrev();
    if (k === 'a') {
      const P = new Set(p?.as || []);
      return r.A.order.filter(i => aM().get(i).t === 1 && !P.has(i)).pop() || 0;
    }
    const P = new Set([...(p?.ps || []), ...(p?.b || [])]),
      g = gpNow();
    return [...nodes, ...g.B].filter(i => !P.has(i)).pop() || 0;
  },
  nbHas = k => (k === 'p' && plE() ? plUok() : nbL(k).length > 0 || nbLast(k) > 0);
const aSet = N => {
  nbPut('a', { L: r.A.order }, { L: N });
  aGo(() => {
    S.aa = N;
    asel = null;
  });
};
// 빌드 구성의 패시브는 원래 저장 방식(불러온 빌드는 S.ed.nx, 추천 빌드는 S.gp)을 그대로 쓴다
function nbCom(L) {
  if (IM) {
    HS.push(snap());
    if (HS.length > 30) HS.shift();
    ES().nx = [...L];
  } else S.gp = { at: {}, ...S.gp, n: [...L] };
  nodes = [...L];
  r.T = { ...r.T, order: [...L] };
  applyGp();
  save();
  shown = nodes.length;
  draw1();
  if (sel) tip(E.N.get(sel));
  paint();
}
function nbBack(k) {
  const L = nbL(k),
    z = L.pop();
  if (k === 'a') {
    const N = z ? aLink(nbInv(r.A.order, z.L)) : aCut(r.A.order, nbLast('a'));
    if (N)
      aGo(() => {
        S.aa = N;
        asel = null;
      });
    return;
  }
  if (!z) {
    const id = nbLast('p');
    if (id) {
      gpSet(id, 0);
      nbL('p').pop();
      info();
    }
    return;
  }
  if (!GM) {
    const c = nbInv(nodes, z.C),
      k9 = gpReach(c, r.T.start);
    nbCom(c.filter(i => k9.has(i)));
    return;
  }
  const g = gpNow();
  let C = nbInv(g.C, z.C),
    A = nbInv(g.A, z.A),
    B = nbInv(g.B, z.B);
  const st = r.T.start,
    kc = gpReach(C, st);
  C = C.filter(i => kc.has(i));
  const ka = gpReach([...C, ...A], st),
    kb = gpReach([...C, ...B], st);
  gpCom(
    C,
    A.filter(i => ka.has(i)),
    B.filter(i => kb.has(i))
  );
}
// 이 레벨의 추천 결과에서 순서대로 더한다. 이미 찍은 것은 그대로 둔다
function nbFill(k) {
  const R = E.make({ ...S, im: undefined, imN: undefined });
  if (k === 'a') {
    let L = [...r.A.order];
    for (const i of R.A.order) {
      const n = aM().get(i);
      if (!n || L.includes(i) || n.t !== 1 || (n.e.wm && aWm(L).length >= E.WMN)) continue;
      const N = aAdd(L, i);
      if (N && aCost(N) <= aMax()) L = N;
    }
    if (L.length === r.A.order.length) {
      say('남은 포인트로 더 채울 추천 노드가 없어요.');
      return;
    }
    aSet(L);
    say('남은 전직 포인트를 추천 노드로 채웠어요.');
    return;
  }
  const g = GM ? gpNow() : { C: nodes, A: [], B: [] },
    m = lvP(S.lv) - Math.max(g.A.length, g.B.length),
    on = new Set(g.C),
    C = [...g.C],
    st = r.T.start,
    no = new Set([...g.A, ...g.B]);
  for (let q = 1; q && C.length < m;) {
    q = 0;
    for (const i of R.T.order) {
      if (C.length >= m) break;
      if (on.has(i) || no.has(i) || !E.N.get(i).a.some(v => v === st || on.has(v))) continue;
      on.add(i);
      C.push(i);
      q = 1;
    }
  }
  if (C.length === g.C.length) {
    say('남은 포인트로 더 채울 추천 노드가 없어요.');
    return;
  }
  const at = { ...S.gp?.at };
  for (const i of C) if (E.N.get(i).t === 3 && at[i] === undefined && r.at[i] === undefined) at[i] = R.at?.[i] ?? gpAb();
  nbPut('p', { C: g.C, A: g.A, B: g.B }, { C, A: g.A, B: g.B });
  if (GM || !IM) S.gp = { ...S.gp, at };
  GM ? gpCom(C, g.A, g.B) : nbCom(C);
  fit();
  paint();
  say('남은 패시브 포인트를 추천 노드로 채웠어요.');
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-nb],[data-nf]');
  if (!b || b.disabled || !r) return;
  say('');
  if (b.dataset.nb) nbBack(b.dataset.nb);
  else later(() => nbFill(b.dataset.nf));
});
