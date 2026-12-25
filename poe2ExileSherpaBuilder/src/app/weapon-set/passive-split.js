// ---- 가이드: 22레벨(4구간)부터 패시브를 공용, 세트 1, 세트 2로 나눠 찍는다
// 세트 1은 주력 스킬, 세트 2는 이 구간에 넣은 저주, 징표, 함성 같은 버프·디버프나 다른 공격 스킬
var SPL9 = 22;
const ws2Pick = () => {
  const F = r.F.filter(z => !z.par).map(z => z.g),
    u = S.ws.on && S.ws.sk2 && gyGem(S.ws.sk2);
  if (u && u !== r.P.g && (F.includes(u) || S.ws.pk)) return u;
  const sc = g => {
    if (g === r.P.g || g.sp > 0 || g.st.includes('Persistent') || g.st.includes('Travel')) return 0;
    const h = t => g.st.includes(t);
    return h('AppliesCurse')
      ? 6
      : h('Mark')
        ? 5
        : h('Warcry')
          ? 4
          : h('Offering') || h('Banner')
            ? 3
            : E.isMain(g) && K.parts(g).length
              ? 2
              : h('Buff')
                ? 1
                : 0;
  };
  return (
    F.map(g => [sc(g), g])
      .filter(z => z[0])
      .sort((a, b) => b[0] - a[0])[0]?.[1] || null
  );
};
// 세트 2를 켠다. 이미 고른 스킬과 무기는 그대로 둔다
function ws2On() {
  const g = ws2Pick();
  if (!g) return null;
  if (!(S.ws.on && S.ws.sk2 === g.n)) {
    const o = ZZ.build(r, nodes, { on: 1, sk2: g.n, gw: [[], []] }, WU, { boss: S.boss, q: S.q }),
      W = o ? o.c.W : [];
    S.ws = { ...S.ws, on: 1, sk2: g.n, w: W.includes(r.P.weapon) ? r.P.weapon : W[0], u: undefined, r: undefined, gw: S.ws.gw || [[], []] };
  } else if (!S.ws.gw) S.ws = { ...S.ws, gw: [[], []] };
  draw1();
  return WS ? g : null;
}
const NOS2 = '세트 2로 쓸 스킬이 이 구간에 없어요. 스킬 화면에서 저주, 징표, 함성 같은 스킬을 넣고 다시 누르세요.';
function spFill(only) {
  const g0 = gpNow(),
    av = lvW(S.lv),
    m = lvP(S.lv),
    g = av ? ws2On() : null;
  if (!g) {
    if (only) {
      say(av ? NOS2 : '아직 무기 세트 포인트가 없는 레벨이에요.');
      return;
    }
    nbF0('p');
    if (av) say('남은 패시브 포인트를 기본으로 채웠어요. ' + NOS2);
    return;
  }
  const R = E.make({ ...S, im: undefined, imN: undefined }),
    st = r.T.start,
    p = gyPrev(),
    fix = new Set([...(p?.ps || []), ...(p?.a || []), ...(p?.b || [])]);
  let C = [...g0.C],
    A = [...g0.A],
    B = [...g0.B];
  // 공용으로 다 찍어 둔 빌드는 끝 노드부터 세트 1로 옮겨서 자리를 만든다. 앞 구간에서 찍은 노드는 두고 간다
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
  const k = Math.min(av, m - C.length),
    add = (L, on, n) => {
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
    };
  if (k < 1) {
    say('세트로 나눌 포인트가 없어요. 이 구간에서 찍은 노드를 몇 개 빼고 다시 누르세요.');
    return;
  }
  add(C, new Set(C), m - k); // 주력이 가는 길에 세트 전용 노드가 있으면 공용으로 바꾼다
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
  {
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
  const at = { ...S.gp?.at },
    ab2 = WS.r2.P.g.r.indexOf(Math.max(...WS.r2.P.g.r));
  for (const [L, d] of [
    [C, -1],
    [A, -1],
    [B, ab2]
  ])
    for (const i of L) if (E.N.get(i).t === 3 && at[i] === undefined && r.at[i] === undefined) at[i] = d < 0 ? (R.at?.[i] ?? gpAb()) : d;
  const n0 = g0.C.length + g0.A.length + g0.B.length;
  if (C.length + A.length + B.length === n0 && A.length === g0.A.length) {
    say('남은 포인트로 더 채울 추천 노드가 없어요.');
    return;
  }
  nbPut('p', { C: g0.C, A: g0.A, B: g0.B }, { C, A, B });
  S.gp = { ...S.gp, at };
  gpCom(C, A, B);
  fit();
  paint();
  info();
  say(
    `기본 ${C.length}점, ${RM(1)} ${A.length}점(${gn(r.P.g)}), ${RM(2)} ${B.length}점(${gn(g)})으로 나눠 찍었어요. 노드를 누르면 기본이나 다른 세트로 바꿀 수 있어요.`
  );
}
const spJoin = () => {
  const g = gpNow(),
    C = [...g.C, ...g.A];
  nbPut('p', { C: g.C, A: g.A, B: g.B }, { C, A: [], B: [] });
  gpCom(C, [], []);
  info();
  paint();
  say(`${RM(1)} 노드를 기본으로 바꾸고 ${RM(2)} 노드는 뺐어요. 되돌리려면 뒤로가기를 누르세요.`);
};
const nbF0 = nbFill;
nbFill = function (k) {
  if (k === 'j') return spJoin();
  if (k === 's') return spFill(1);
  return k === 'p' && GM && !IM && !S.nm && S.lv >= SPL9 ? spFill(0) : nbF0(k);
};
