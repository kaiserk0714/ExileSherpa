// ---- 패시브: 노드를 공용, 세트 1만, 세트 2만으로 찍는다 (S.gp.n 찍은 노드, S.gp.at 능력치, S.ws.gw 세트 전용)
const gpReach = (L, st) => {
  const on = new Set(L),
    k = new Set([st]),
    q = [st];
  while (q.length)
    for (const v of E.N.get(q.pop()).a)
      if (on.has(v) && !k.has(v)) {
        k.add(v);
        q.push(v);
      }
  return k;
};
const gpAb = () => r.P.g.r.indexOf(Math.max(...r.P.g.r));
function applyGp() {
  const p = S.gp;
  if (!p) return;
  if (p.n && !IM) {
    const k = gpReach(
      p.n.filter(i => E.N.has(i)),
      r.T.start
    );
    r.T = { ...r.T, order: p.n.filter(i => k.has(i)) };
  }
  r.at = { ...r.at };
  r.cnt = [0, 0, 0];
  for (const i of [...r.T.order, ...(S.ws.gw?.[1] || [])])
    if (E.N.get(i)?.t === 3) {
      const v = p.at?.[i];
      r.at[i] = v === 0 || v === 1 || v === 2 ? v : (r.at[i] ?? gpAb());
    }
  for (const i of r.T.order) if (E.N.get(i).t === 3) r.cnt[r.at[i]]++;
}
const gpNow = () => {
    if (plE()) return plNow();
    const on = new Set(nodes),
      g = S.ws.gw || (WS && S.ws.on ? [WS.A, WS.B] : [[], []]),
      a = new Set(g[0].filter(i => on.has(i)));
    return { C: nodes.filter(i => !a.has(i)), A: [...a], B: [...g[1]] };
  },
  gpOf = id => {
    const { C, A, B } = gpNow();
    return C.includes(id) ? 3 : A.includes(id) ? 1 : B.includes(id) ? 2 : 0;
  };
function gpPath(id, base, only) {
  const S9 = new Set([r.T.start, ...base]),
    pv = new Map([...S9].map(i => [i, 0])),
    q = [...S9];
  while (q.length) {
    const u = q.shift();
    if (u === id) {
      const o = [];
      for (let v = id; !S9.has(v); v = pv.get(v)) o.unshift(v);
      return o;
    }
    for (const v of E.N.get(u).a)
      if (!pv.has(v) && E.N.has(v) && E.N.get(v).t !== 5 && !E.N.get(v).hid && (!only || only.has(v))) {
        pv.set(v, u);
        q.push(v);
      }
  }
  return null;
}
function gpSet(id, w) {
  const b0 = gpNow();
  let { C, A, B } = b0;
  const st = r.T.start,
    cut = (L, P) => {
      const s = new Set(P);
      return L.filter(i => !s.has(i));
    },
    was = gpOf(id);
  if (w === 0) {
    C = cut(C, [id]);
    A = cut(A, [id]);
    B = cut(B, [id]);
  } else if (w === 3) {
    const p = gpPath(id, C, new Set([...A, ...B])) || gpPath(id, C);
    if (!p) return;
    C = [...C, ...p];
    A = cut(A, p);
    B = cut(B, p);
  } else {
    if (was === 3) {
      const k = gpReach(cut(C, [id]), st),
        out = C.filter(i => !k.has(i));
      C = C.filter(i => k.has(i));
      if (w === 1) A = [...A, ...out];
      else B = [...B, ...out];
    } else {
      const p = gpPath(id, [...C, ...(w === 1 ? A : B)]);
      if (!p) return;
      const O = w === 1 ? B : A,
        k = gpReach([...C, ...cut(O, [id])], st),
        mv = was ? O.filter(i => !k.has(i)) : [],
        N = [...new Set([...(w === 1 ? A : B), ...p, ...mv])];
      if (w === 1) {
        A = N;
        B = cut(B, mv);
      } else {
        B = N;
        A = cut(A, mv);
      }
    }
  }
  {
    const k = gpReach(C, st);
    C = C.filter(i => k.has(i));
  }
  {
    const k = gpReach([...C, ...A], st);
    A = A.filter(i => k.has(i));
  }
  {
    const k = gpReach([...C, ...B], st);
    B = B.filter(i => k.has(i));
  }
  if (!IM && w) {
    const u = z => z.C.length + Math.max(z.A.length, z.B.length),
      n = u({ C, A, B }),
      Lm = plE() ? plR().t : S.lv,
      m = lvP(Lm),
      av = lvW(Lm),
      ab = Math.max(A.length, B.length);
    if (plE() && ((n > m && n > u(b0)) || (ab > av && ab > Math.max(b0.A.length, b0.B.length)))) {
      say(
        ab > av
          ? `이 단계에서 얻는 무기 세트 포인트는 ${av}점이에요.`
          : `이 단계의 포인트 ${m}점보다 ${n - m}점 많아요. 다른 노드를 먼저 빼거나 단계를 나누세요.`
      );
      return;
    }
    if (n > m && n > u(b0)) {
      say(`${S.lv}레벨까지 얻는 패시브는 ${m}점이에요. ${n - m}점 모자라요. 다른 노드를 빼거나 다음 구간에서 찍으세요.`);
      return;
    }
    if (ab > av && ab > Math.max(b0.A.length, b0.B.length)) {
      say(`${S.lv}레벨까지 얻는 무기 세트 포인트는 ${av}점이에요.`);
      return;
    }
  }
  nbPut('p', { C: b0.C, A: b0.A, B: b0.B }, { C, A, B });
  gpCom(C, A, B);
  if (w === 1 || w === 2) tset = w;
}
function gpCom(C, A, B) {
  if (plE()) return plCommit(C, A, B);
  const on = new Set([...C, ...A]),
    old = nodes.filter(i => on.has(i)),
    o1 = new Set(old);
  nodes = [...old, ...[...C, ...A].filter(i => !o1.has(i))];
  S.ws = { ...S.ws, gw: [A, B], ...(A.length || B.length ? { on: 1 } : {}) };
  gpDone();
}
function gpDone() {
  if (IM) ES().nx = [...nodes];
  else S.gp = { ...S.gp, n: [...nodes] };
  if (!S.gp) S.gp = { at: {} };
  r.T = { ...r.T, order: [...nodes] };
  applyGp();
  save();
  shown = 1e9;
  draw1();
  if (S.ws.gw && (S.ws.gw[0].length || S.ws.gw[1].length) && !WS)
    say('이 구간에는 세트 2로 쓸 스킬이 없어요. 스킬 화면의 무기 세트에서 세트 2 스킬을 먼저 고르세요.');
  if (sel) tip(E.N.get(sel));
  paint();
}
// 트리에서 노드를 누르면 바로 찍는다. gpM: 3 공용, 1 세트 1만, 2 세트 2만, 0 설명만 보기
let gpM = 3;
const gpAt = (L, v) => {
  if (plE()) return plAtt(L, v);
  S.gp = { ...S.gp, at: { ...S.gp?.at, ...Object.fromEntries(L.map(i => [i, v])) } };
  gpDone();
};
