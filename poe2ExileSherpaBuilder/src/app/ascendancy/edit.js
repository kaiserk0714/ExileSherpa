// ---- 전직 노드 직접 찍고 빼기 (S.aa 찍은 노드, S.ap 선택지)
const aM = () => E.AN[S.asc],
  aSt = () => [...aM().values()].find(n => n.t === 5).id,
  aCost = L => L.filter(i => !aM().get(i).e.f).length;
const aMaxL = l => (l < 24 ? 0 : l < 45 ? 2 : l < 60 ? 4 : l < 75 ? 6 : 8),
  aMax = () => Math.max(aMaxL(S.lv), !GM && IM && IM.asc === S.asc ? aCost(IM.an) : 0);
const aWm = L => L.filter(i => aM().get(i)?.e.wm);
// 시작점에서 이어진 것만 남긴다. 무기 숙련은 세트 수까지만
function aLink(L) {
  const m = aM(),
    W = aWm(L).slice(E.WMN),
    F = new Set(L.filter(i => !W.includes(i))),
    ok = new Set([aSt()]),
    q = [aSt()];
  while (q.length)
    for (const v of m.get(q.shift())?.a || [])
      if (F.has(v) && !ok.has(v)) {
        ok.add(v);
        q.push(v);
      }
  return L.filter(i => ok.has(i));
}
const aDel = (L, id) => aLink(L.filter(i => i !== id));
// 덤으로 남은 작은 노드까지 걷어낸다
function aCut(L, id) {
  const m = aM();
  let R = aDel(L, id);
  for (;;) {
    const F = new Set(R),
      t = R.find(i => m.get(i).t !== 1 && m.get(i).a.filter(v => F.has(v) || v === aSt()).length < 2 && L.includes(i) && aNear(L, id, i));
    if (t === undefined) return R;
    R = R.filter(i => i !== t);
  }
}
const aNear = (L, id, i) => {
  const m = aM(),
    F = new Set(L),
    s = new Set([id]),
    q = [id];
  while (q.length)
    for (const v of m.get(q.shift()).a)
      if (F.has(v) && !s.has(v) && m.get(v).t !== 1) {
        s.add(v);
        q.push(v);
      }
  return s.has(i);
};
function aAdd(L, id) {
  const m = aM(),
    n = m.get(id);
  if (n.e.q) L = aLink(L.filter(i => !m.get(i).e.q));
  if (n.e.wm && aWm(L).length >= E.WMN) L = L.filter(i => i !== aWm(L).pop());
  const F = new Set([...L, aSt()]),
    par = new Map([...F].map(i => [i, 0])),
    q = [...F];
  while (q.length) {
    const u = q.shift();
    if (u === id) break;
    for (const v of m.get(u)?.a || [])
      if (!par.has(v) && m.has(v) && !m.get(v).e.v && !m.get(v).e.m && (v === id || !m.get(v).e.q)) {
        par.set(v, u);
        q.push(v);
      }
  }
  if (!par.has(id)) return null;
  const p = [];
  for (let x = id; !F.has(x); x = par.get(x)) p.unshift(x);
  return [...L, ...p];
}
const aPick = () => {
  const p0 = r.A.p0 || r.A.pick;
  return id => (S.ap?.[id] !== undefined && aM().get(id)?.e.o?.[S.ap[id]] ? S.ap[id] : p0(id));
};
function applyAsc() {
  if (S.aa) {
    const m = aM();
    let L = aLink(S.aa.filter(i => m.has(i)));
    while (L.length && aCost(L) > aMax()) L = aLink(L.slice(0, -1));
    r.A = { ...r.A, order: L, pt: aCost(L), man: 1 };
  }
  if (S.ap && Object.keys(S.ap).length) r.A = { ...r.A, p0: r.A.pick, pick: aPick(), man: 1 };
}
// 전직 노드로 열리는 칸: 의식술사 반지 3, 어쌔신 동전 2칸
const coOn = () => r.A.order.includes(1053);
function applyCoin() {
  const sw = r.E.swap,
    on = coOn(),
    b = "Prospero's Coin";
  r.E = r.E.filter(s => on || !/^Coin/.test(s.id));
  if (on)
    for (const n of [1, 2])
      if (!r.E.some(s => s.id === `Coin ${n}`))
        r.E.push({
          id: `Coin ${n}`,
          name: `동전 ${n}`,
          sl: '동전',
          key: `${b}|`,
          use: [],
          uni: [],
          mods: [],
          base: ['', '', 0],
          rec: { base: [b, T(KOI?.B[b]?.[0], b), 0], mods: [] },
          im: { rar: 'NONE', lines: [], tr: [], u: null, ty: '', qual: 0 }
        });
  r.E.swap = sw;
}
function applyOpen() {
  applyCoin();
  const on = r.A.order.includes(34785),
    i = r.E.findIndex(s => s.id === 'Ring 3'),
    sw = r.E.swap,
    s = r.E.find(s => s.id === 'Ring 2');
  if (!on && i >= 0) r.E = r.E.filter(s => s.id !== 'Ring 3');
  if (on && i < 0 && s)
    r.E = [
      ...r.E,
      IM
        ? {
            ...s,
            id: 'Ring 3',
            name: '반지 3',
            uni: [],
            base: ['', '', 0],
            mods: [],
            m0: undefined,
            im0: undefined,
            rec: s.rec || { base: s.base, mods: s.m0 || s.mods },
            im: { rar: 'NONE', lines: [], tr: [], u: null, ty: '', qual: 0 }
          }
        : { ...s, id: 'Ring 3', name: '반지 3', uni: [...s.uni] }
    ];
  r.E.swap = sw;
}
// 빌드 구성에서 비운 부위 (S.mt)
const mtOff = id => {
  if (S.mt?.[id]) {
    S.mt = { ...S.mt };
    delete S.mt[id];
  }
};
function applyMt() {
  if (!S.mt || !Object.keys(S.mt).length) return;
  const sw = r.E.swap;
  r.E = r.E.map(s =>
    S.mt[s.id] && !S.uw?.[s.id] && !S.ri?.[s.id]?.on
      ? {
          ...s,
          og: s.og || s,
          base: ['', '', 0],
          mods: [],
          m0: undefined,
          rec: s.rec || { base: s.base, mods: s.m0 || s.mods },
          im: { rar: 'NONE', lines: [], tr: [], u: null, ty: '', qual: 0 }
        }
      : s
  );
  r.E.swap = sw;
}
const aDps = (L, ap) => {
  const x = { ...r.A, order: L };
  if (ap) {
    const o = S.ap;
    S.ap = { ...o, ...ap };
    const f = aPick(),
      c = {};
    for (const i of L) c[i] = f(i);
    S.ap = o;
    x.pick = i => c[i];
  }
  return addRun({ A: x });
};
// 포인트가 모자랄 때 빼고 찍을 후보
function aSwaps(id) {
  const L = r.A.order,
    m = aM(),
    O = [],
    on = new Set();
  for (const i of L) {
    if (m.get(i).t !== 1 || m.get(i).e.f) continue;
    const K0 = aCut(L, i),
      N = aAdd(K0, id);
    if (!N || aCost(N) > aMax()) continue;
    const lost = L.filter(j => !N.includes(j) && m.get(j).t === 1),
      k = lost.join();
    if (on.has(k) || !lost.length) continue;
    on.add(k);
    O.push({ i, N, lost, d: aDps(N) });
  }
  return O.sort((a, b) => a.lost.length - b.lost.length || b.d - a.d);
}
const aGo = f => {
  if (IM) {
    HS.push(snap());
    if (HS.length > 30) HS.shift();
  }
  f();
  const y = scrollY,
    t = document.querySelector('.asl')?.scrollTop || 0,
    s = asel;
  gen(1);
  asel = s;
  asc();
  const q = document.querySelector('.asl');
  if (q) q.scrollTop = t;
  scrollTo(0, y);
};
const aNm = L => L.map(i => nm(aM().get(i))).join(', ');
function aAct(n) {
  const L = r.A.order,
    m = aM();
  if (n.e.v || n.e.m || n.t === 5) return '';
  if (L.includes(n.id)) {
    const N = aCut(L, n.id),
      lost = L.filter(i => i !== n.id && !N.includes(i) && m.get(i).t === 1);
    return `<div class="row aab"><button class="btn" data-xd="${n.id}">빼기</button><span class="dim">${aCost(L) - aCost(N)}점 돌려받아요${lost.length ? `. 이어진 ${esc(aNm(lost))}도 같이 빠져요` : ''}</span>${addD(aDps(N))}</div>`;
  }
  const N = aAdd(L, n.id);
  if (!N) return '';
  const c = aCost(N) - aCost(L),
    left = aMax() - aCost(L);
  if (aCost(N) <= aMax())
    return `<div class="row aab"><button class="btn on" data-xa="${n.id}">찍기</button><span class="dim">${c > 0 ? `${c}점 들어요` : '포인트가 더 들지 않아요'}</span>${addD(aDps(N))}</div>`;
  const W = aSwaps(n.id);
  return `<div class="aab"><p>${c}점이 필요한데 ${left}점 남았어요.${W.length ? ' 무엇을 빼고 찍을까요?' : aMax() ? ' 다른 노드를 두 개 이상 빼야 찍을 수 있어요.' : ' 전직 포인트는 레벨 24부터 반영돼요.'}</p>${W.map(z => `<div class="opt"><div class="gr"><b>${esc(aNm(z.lost))}</b>${addD(z.d)}</div><button class="btn" data-xs="${n.id}" data-xi="${z.i}">빼고 찍기</button></div>`).join('')}</div>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-xa],[data-xd],[data-xs],[data-xo],[data-xr]');
  if (!b) return;
  const d = b.dataset,
    L = r.A.order,
    set = aSet;
  if (d.xr) {
    aGo(() => {
      S.aa = null;
      S.ap = {};
    });
    return;
  }
  if (d.xa) {
    const id = +d.xa,
      N = aAdd(L, id);
    if (!N) return;
    if (aCost(N) > aMax()) {
      asel = id;
      asc();
      document.querySelector('.asl .wear')?.scrollIntoView({ block: 'nearest' });
      return;
    }
    set(N);
  }
  if (d.xd) set(aCut(L, +d.xd));
  if (d.xs) set(aAdd(aCut(L, +d.xi), +d.xs));
  if (d.xo) {
    aGo(() => {
      S.ap = { ...S.ap, [d.xo]: +d.xi };
    });
  }
  if (d.xa || d.xs) {
    asel = null;
    asc();
  }
});
