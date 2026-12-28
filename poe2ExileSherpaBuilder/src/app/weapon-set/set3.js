// ---- 무기 세트 3: 마스터 앳 암즈의 다재다능한 대가를 찍었을 때만 보인다
// 화면의 두 번째 자리에 세트 2나 세트 3 가운데 하나를 올려서 같은 화면을 쓴다. S.v3이면 세트 3이 올라온 상태, S.w3은 내려 둔 쪽
const w3On = () => !!r && r.A.order.includes(50042);
// 불러온 캐릭터의 세트별 무기, 패시브, 스킬도 올라온 쪽에 맞춘다
function w3Im() {
  E.sw3 = !!S.v3;
  document.body.classList.toggle('v3', !!S.v3);
  const l = $('lgs')?.lastChild; // 트리 아래 설명은 고정 글자라 직접 바꾼다
  if (l?.nodeType === 3) l.data = l.data.replace(/(세트|Set) [23]/, `$1 ${S.v3 ? 3 : 2}`);
  if (!IM || !!IM.sw3 === !!S.v3) return;
  IM.sw3 = !!S.v3;
  [IM.B, IM.C] = [IM.C, IM.B];
  for (const n of [1, 2]) {
    const a = `Weapon ${n} Swap`,
      b = `Weapon ${n} Set 3`,
      q = IM.slots[a];
    if (IM.slots[b]) IM.slots[a] = IM.slots[b];
    else delete IM.slots[a];
    if (q) IM.slots[b] = q;
    else delete IM.slots[b];
  }
  for (const a of IM.act.values()) {
    const s3 = a.s3;
    a.s3 = !!(a.set & 2);
    a.set = (a.set & 1) | (s3 ? 2 : 0) || 3;
  }
}
// 지금 화면(S)만 바꾼다
function w3S() {
  [S.ws, S.w3] = [S.w3 || { on: 0 }, S.ws];
  S.v3 = S.v3 ? 0 : 1;
  w3Im();
}
// 가이드에 적힌 것: 단계의 패시브(n의 2번과 n3), 구간의 무기 세트 설정, 요약, 세트 2·3 코멘트를 서로 바꾼다. g.v3이면 세트 3이 올라온 상태
function w3Pl(p) {
  const on = new Set(p.n.filter(z => z[1] !== 2).map(z => z[0])),
    B = p.n.filter(z => z[1] === 2).map(z => [z[0], z[2]]);
  p.n = [...p.n.filter(z => z[1] !== 2), ...(p.n3 || []).filter(z => !on.has(z[0])).map(z => [z[0], 2, z[1]])];
  p.n3 = B;
  [p.ws, p.w3] = [p.w3, p.ws];
  for (const k of ['ws', 'w3', 'n3']) if (!p[k] || (k === 'n3' && !p.n3.length)) delete p[k];
}
const w3St = st => {
  [st.ws, st.w3] = [st.w3 || { on: 0 }, st.ws || { on: 0 }];
};
function w3G(g) {
  g.v3 = g.v3 ? 0 : 1;
  for (const s of g.sg) {
    if (s.st) {
      w3St(s.st);
      s.st.v3 = g.v3;
    }
    if (s.sm) [s.sm.b, s.sm.b3] = [s.sm.b3 || [], s.sm.b || []];
    if (s.pl) w3Pl(s.pl);
    if (s.cm)
      s.cm = Object.fromEntries(
        Object.entries(s.cm).map(([k, v]) => [
          k === 'ws2' ? 'ws3' : k === 'ws3' ? 'ws2' : /^gear:.*:2$/.test(k) ? k.slice(0, -1) + '3' : /^gear:.*:3$/.test(k) ? k.slice(0, -1) + '2' : k,
          v
        ])
      );
  }
  return g;
}
// 가이드를 보고 있으면 가이드에 적힌 쪽을 따른다
const w3Fit = () => {
  if (GM && gyL && !!S.v3 !== !!gyG()?.v3) w3S();
  w3Im();
};
// 저장하고 나눌 때 쓰는 원래 순서의 가이드
const w3N = g => {
  if (!g.v3) return g;
  const q = w3G(JSON.parse(JSON.stringify(g)));
  delete q.v3;
  return q;
};
function w3Swap() {
  if (GM && gyL && gyG()) w3G(gyG());
  w3S();
}
// 내려 둔 세트의 계산 결과
let w3C = null;
function w3Ot() {
  if (!w3On() || !S.w3?.on) return null;
  if (w3C && w3C.r === r && w3C.k === JSON.stringify(S.w3)) return w3C.z;
  const k = JSON.stringify(S.w3);
  let z = null;
  w3S();
  try {
    z = ZZ.build(r, nodes, S.ws, WU, { boss: S.boss, q: S.q });
    if (z) {
      const ws = S.ws;
      z.set = g => ZZ.setOf(g, r, z, ws);
    }
  } catch (e) {
    console.warn(e);
  } finally {
    w3S();
  }
  w3C = { r, k, z };
  return z;
}
// 내보낼 때는 세트 2와 3을 원래 자리로 돌려놓고 f(세트 2, 세트 3)를 부른다
function w3Nat(f) {
  const o = w3Ot(),
    me = xws();
  if (!S.v3) return f(me, o);
  w3S();
  try {
    return f(o, me);
  } finally {
    w3S();
  }
}
// 세트 2(와 3)는 PoB에 있거나 직접 고른 것만 쓴다. 저절로 채우거나 패시브를 나누지 않는다. my: 직접 만든 세트
const WS0 = () => ({ on: 1, my: 1, gw: [[], []], u: { 'Weapon 1': '-', 'Weapon 2': '-' } });
function wsFix() {
  const w = S.ws;
  if (GM || !w.on || w.im || w.gw) return;
  const B = (IM && (w.b2 || IM.B)) || [];
  S.ws = w.sk2 || w.w || w.u || B.length ? { ...w, my: 1, u: { ...WS0().u, ...w.u }, gw: [IM && B.length ? [...IM.A] : [], [...B]] } : { on: 0 };
}
// 세트 n에 무기나 전용 패시브가 있는지
const wsArm = w => Object.entries(w.u || {}).some(([k, v]) => /^Weapon /.test(k) && v !== '-') || !w.my,
  wsHas = n => {
    if (n === 1) return true;
    const w = (n === 3) === !!S.v3 ? S.ws : S.w3;
    return !!(w?.on && (GM || w.im || wsArm(w) || w.gw?.[1].length));
  },
  wsSk = () => GM || !S.ws.my || !!S.ws.sk2;
const W3N = n => (S.lang === 'en' ? 'Set ' + n : '세트 ' + n),
  wsNs = () => (w3On() ? [1, 2, 3] : [1, 2]),
  // k: 지금 고른 자리(1이나 2), n: 단추의 세트 번호
  wsIs = (k, n) => (k === 1 ? n === 1 : n === (S.v3 ? 3 : 2)),
  w3Bar = () =>
    w3On()
      ? `<div class="gv-seg w3b" role="group" aria-label="무기 세트">${[2, 3].map(n => `<button data-v3="${n}" data-l3="1" class="s${n}" aria-pressed="${wsIs(2, n)}">${W3N(n)}</button>`).join('')}</div>`
      : '';
// DPS 화면에서 내려 둔 세트로 넘어가는 단추
const w3Rv = () => {
  if (!w3On()) return '';
  const n = S.v3 ? 2 : 3,
    z = w3Ot(),
    s = z && z.q.E.find(s => s.id === 'Weapon 1'),
    u = z && z.uni['Weapon 1'];
  return `<button data-rv="${n}" data-l3="1" class="s${n}" aria-pressed="false"><b>${W3N(n)}</b><span>${z ? `${esc(gn(z.c.g))}<small>${esc(u ? gn(u) : s?.base?.[0] ? bn(s.base) : '')}</small>` : '꺼짐'}</span><b class="zrv">${z?.x ? fm(z.x.a.dps) : '-'}</b></button>`;
};
// 세트 2나 3 단추를 누르면 먼저 그 세트를 올린 다음 원래 하던 일을 한다
document.addEventListener(
  'click',
  e => {
    const b = e.target.closest('[data-gs2],[data-rv],[data-ts],[data-p9],[data-v3]');
    if (!b || !w3On()) return;
    // 가이드 패시브의 단추(p9)는 3이 기본이라 세트 3은 4로 적는다
    const k = ['gs2', 'rv', 'ts', 'p9', 'v3'].find(k => b.dataset[k] !== undefined),
      v = +b.dataset[k],
      n = k !== 'p9' ? v : v === 4 ? 3 : v === 2 ? 2 : 0;
    if (n < 2) return;
    if ((n === 3) !== !!S.v3) {
      if (IM && !GM) {
        HS.push(snap());
        if (HS.length > 30) HS.shift();
      }
      w3Swap();
      gen(1);
      sets();
      if (GM) {
        info();
        guide();
        paint();
        gyStore();
      }
    }
    if (k === 'v3') {
      e.stopImmediatePropagation();
      document.querySelector(`[data-v3="${n}"]`)?.focus();
    } else b.dataset[k] = '2';
  },
  true
);
// 세트 3이 올라와 있으면 화면 문구의 세트 2도 세트 3으로 바꿔 보여 준다
const w3Tx = n => {
  if (!S.v3) return;
  const W = document.createTreeWalker(n, 4);
  for (let t = n.nodeType === 3 ? n : W.nextNode(); t; t = n.nodeType === 3 ? null : W.nextNode())
    if (/세트 2|\bSet 2/.test(t.data) && !t.parentElement?.closest('[data-l3],#t-news,#t-help,script,style'))
      t.data = t.data.replace(/세트 2/g, '세트 3').replace(/\bSet 2/g, 'Set 3');
};
new MutationObserver(L => {
  if (S.v3) for (const m of L) m.type === 'characterData' ? w3Tx(m.target) : m.addedNodes.forEach(w3Tx);
}).observe(document.body, { childList: true, subtree: true, characterData: true });
