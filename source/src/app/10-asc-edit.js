// ---- 전직 노드 직접 찍고 빼기 (S.aa 찍은 노드, S.ap 선택지)
const aM = () => E.AN[S.asc], aSt = () => [...aM().values()].find(n => n.t === 5).id, aCost = L => L.filter(i => !aM().get(i).e.f).length;
const aMax = () => Math.max(S.lv < 24 ? 0 : S.lv < 45 ? 2 : S.lv < 60 ? 4 : S.lv < 75 ? 6 : 8, !GM && IM && IM.asc === S.asc ? aCost(IM.an) : 0);
// 시작점에서 이어진 것만 남긴다
function aLink(L) { const m = aM(), F = new Set(L), ok = new Set([aSt()]), q = [aSt()]; while (q.length) for (const v of m.get(q.shift())?.a || []) if (F.has(v) && !ok.has(v)) { ok.add(v); q.push(v); } return L.filter(i => ok.has(i)); }
const aDel = (L, id) => aLink(L.filter(i => i !== id));
// 덤으로 남은 작은 노드까지 걷어낸다
function aCut(L, id) { const m = aM(); let R = aDel(L, id); for (;;) { const F = new Set(R), t = R.find(i => m.get(i).t !== 1 && m.get(i).a.filter(v => F.has(v) || v === aSt()).length < 2 && L.includes(i) && aNear(L, id, i)); if (t === undefined) return R; R = R.filter(i => i !== t); } }
const aNear = (L, id, i) => { const m = aM(), F = new Set(L), s = new Set([id]), q = [id]; while (q.length) for (const v of m.get(q.shift()).a) if (F.has(v) && !s.has(v) && m.get(v).t !== 1) { s.add(v); q.push(v); } return s.has(i); };
function aAdd(L, id) {
  const m = aM(), n = m.get(id); if (n.e.q) L = aLink(L.filter(i => !m.get(i).e.q)); const F = new Set([...L, aSt()]), par = new Map([...F].map(i => [i, 0])), q = [...F];
  while (q.length) { const u = q.shift(); if (u === id) break; for (const v of m.get(u)?.a || []) if (!par.has(v) && m.has(v) && !m.get(v).e.v && !m.get(v).e.m && (v === id || !m.get(v).e.q)) { par.set(v, u); q.push(v); } }
  if (!par.has(id)) return null; const p = []; for (let x = id; !F.has(x); x = par.get(x)) p.unshift(x); return [...L, ...p];
}
const aPick = () => { const p0 = r.A.p0 || r.A.pick; return id => S.ap?.[id] !== undefined && aM().get(id)?.e.o?.[S.ap[id]] ? S.ap[id] : p0(id); };
function applyAsc() {
  if (S.aa) { const m = aM(); let L = aLink(S.aa.filter(i => m.has(i))); while (L.length && aCost(L) > aMax()) L = aLink(L.slice(0, -1)); r.A = { ...r.A, order: L, pt: aCost(L), man: 1 }; }
  if (S.ap && Object.keys(S.ap).length) r.A = { ...r.A, p0: r.A.pick, pick: aPick(), man: 1 };
}
const aDps = (L, ap) => { const x = { ...r.A, order: L }; if (ap) { const o = S.ap; S.ap = { ...o, ...ap }; const f = aPick(), c = {}; for (const i of L) c[i] = f(i); S.ap = o; x.pick = i => c[i]; } return addRun({ A: x }); };
// 포인트가 모자랄 때 빼고 찍을 후보
function aSwaps(id) { const L = r.A.order, m = aM(), O = [], on = new Set(); for (const i of L) { if (m.get(i).t !== 1 || m.get(i).e.f) continue; const K0 = aCut(L, i), N = aAdd(K0, id); if (!N || aCost(N) > aMax()) continue; const lost = L.filter(j => !N.includes(j) && m.get(j).t === 1), k = lost.join(); if (on.has(k) || !lost.length) continue; on.add(k); O.push({ i, N, lost, d: aDps(N) }); } return O.sort((a, b) => a.lost.length - b.lost.length || b.d - a.d); }
const aGo = f => { if (IM) { HS.push(snap()); if (HS.length > 30) HS.shift(); } f(); const y = scrollY, t = document.querySelector('.asl')?.scrollTop || 0, s = asel; gen(1); asel = s; asc(); const q = document.querySelector('.asl'); if (q) q.scrollTop = t; scrollTo(0, y); };
const aNm = L => L.map(i => nm(aM().get(i))).join(', ');
function aAct(n) {
  const L = r.A.order, m = aM(); if (n.e.v || n.e.m || n.t === 5) return '';
  if (L.includes(n.id)) { const N = aCut(L, n.id), lost = L.filter(i => i !== n.id && !N.includes(i) && m.get(i).t === 1); return `<div class="row aab"><button class="btn" data-xd="${n.id}">빼기</button><span class="dim">${aCost(L) - aCost(N)}점 돌려받아요${lost.length ? `. 이어진 ${esc(aNm(lost))}도 같이 빠져요` : ''}</span>${addD(aDps(N))}</div>`; }
  const N = aAdd(L, n.id); if (!N) return ''; const c = aCost(N) - aCost(L), left = aMax() - aCost(L);
  if (aCost(N) <= aMax()) return `<div class="row aab"><button class="btn on" data-xa="${n.id}">찍기</button><span class="dim">${c > 0 ? `${c}점 들어요` : '포인트가 더 들지 않아요'}</span>${addD(aDps(N))}</div>`;
  const W = aSwaps(n.id); return `<div class="aab"><p>${c}점이 필요한데 ${left}점 남았어요.${W.length ? ' 무엇을 빼고 찍을까요?' : aMax() ? ' 다른 노드를 두 개 이상 빼야 찍을 수 있어요.' : ' 전직 포인트는 레벨 24부터 반영돼요.'}</p>${W.map(z => `<div class="opt"><div class="gr"><b>${esc(aNm(z.lost))}</b>${addD(z.d)}</div><button class="btn" data-xs="${n.id}" data-xi="${z.i}">빼고 찍기</button></div>`).join('')}</div>`;
}
function aOpts(n, pc) { const p = r.A.pick(n.id), on = r.A.order.includes(n.id); return `<p><b>선택지</b>${on ? ' <span class="dim">하나만 골라요</span>' : ''}</p>${n.e.o.map((q, i) => `<div class="opt${on && i === p ? ' on' : ''}"><div class="gr"><b>${esc(T(q[3], q[0]))}</b>${pc(q[0]) ? ` <span class="up">${pc(q[0])}%</span>` : ''}${on && i !== p ? addD(aDps(r.A.order, { [n.id]: i })) : ''}<small class="ef">${q[1].map(line).join('<br>')}</small></div>${on ? `<button class="btn${i === p ? ' on' : ''}" data-xo="${n.id}" data-xi="${i}" aria-pressed="${i === p}">${i === p ? '선택됨' : '선택'}</button>` : ''}</div>`).join('')}`; }
function aMore(pc) { const L = [...aM().values()].filter(n => n.t === 1 && !n.e.v && !n.e.m && !r.A.order.includes(n.id)).map(n => { const N = aAdd(r.A.order, n.id); return { n, c: N ? aCost(N) - aCost(r.A.order) : 9, d: N ? aDps(N) : 0 }; }).sort((a, b) => pc(b.n) - pc(a.n) || b.d - a.d); return L.length ? `<h3 style="margin-top:16px">미할당 노드</h3>${L.map(({ n, c, d }) => `<div class="opt"><div class="gr"><b>${esc(nm(n))}</b>${pc(n) ? ` <span class="up">유저 ${pc(n)}%</span>` : ''} <small class="dim">${n.e.f ? '무료' : `${c}점`}</small>${addD(d)}<small class="ef">${n.s.map(line).join('<br>')}</small></div><button class="btn" data-xa="${n.id}">찍기</button></div>`).join('')}` : ''; }
document.addEventListener('click', e => {
  const b = e.target.closest('[data-xa],[data-xd],[data-xs],[data-xo],[data-xr]'); if (!b) return; const d = b.dataset, L = r.A.order, set = N => aGo(() => { S.aa = N; });
  if (d.xr) { aGo(() => { S.aa = null; S.ap = {}; }); return; }
  if (d.xa) { const id = +d.xa, N = aAdd(L, id); if (!N) return; if (aCost(N) > aMax()) { asel = id; asc(); document.querySelector('.asl .wear')?.scrollIntoView({ block: 'nearest' }); return; } set(N); }
  if (d.xd) set(aCut(L, +d.xd)); if (d.xs) set(aAdd(aCut(L, +d.xi), +d.xs)); if (d.xo) { aGo(() => { S.ap = { ...S.ap, [d.xo]: +d.xi }; }); }
  if (d.xa || d.xs) { asel = +(d.xa || d.xs); asc(); }
});
