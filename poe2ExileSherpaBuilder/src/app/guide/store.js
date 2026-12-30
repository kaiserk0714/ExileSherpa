// ---- 레벨링 가이드. 구간 하나가 빌드 하나다. 화면은 빌드 구성 탭을 그대로 쓰고, 위에 구간 줄, 항목마다 작성자 코멘트를 얹는다
// 저장: localStorage poe2guide2 = { on: 보고 있는 탭, i: 가이드, q: 구간, v: 가이드 보기, L: 가이드 리스트 }
// 가이드 g = { n 이름, c 직업, a 전직, m 주력, P: PoB 코드 표(여러 구간이 같은 코드를 쓴다), sg: 구간들 }
// 구간 s = { f, t, n, st 빌드 상태, cm 코멘트, alt 부위별 추천 장비, sm 앞뒤 구간 비교용 요약 }
const gyOn = t => t in GTB || t === 'gq' || t === 'gin',
  GYM = 200,
  GYX = 16;
const GYS = [
    ['Weapon 1', '무기', 'Weapon'],
    ['Weapon 2', '보조 무기', 'Off-hand'],
    ['Helmet', '투구', 'Helmet'],
    ['Body Armour', '갑옷', 'Body Armour'],
    ['Gloves', '장갑', 'Gloves'],
    ['Boots', '장화', 'Boots'],
    ['Amulet', '목걸이', 'Amulet'],
    ['Ring 1', '반지 1', 'Ring 1'],
    ['Ring 2', '반지 2', 'Ring 2'],
    ['Belt', '허리띠', 'Belt'],
    ['Flask 1', '생명력 플라스크', 'Life Flask'],
    ['Flask 2', '마나 플라스크', 'Mana Flask'],
    ['Charm', '호신부', 'Charms'],
    ['Jewel', '주얼', 'Jewels']
  ],
  gySn = id => {
    const z = GYS.find(q => q[0] === id);
    return T(z[1], z[2]);
  };
let gyL = null,
  gyI = 0,
  gyQ = 0,
  gyU = [],
  gyUT = 0,
  gyFx = 0,
  gyTm = 0,
  gyC = null;
const gyGem = n => D.G.find(g => g.n === n),
  gySup = n => D.P.find(s => s.n === n),
  gyG = () => gyL[gyI],
  gySg = () => gyG().sg[gyQ] || gyG().sg[(gyQ = 0)],
  gyNm = z => (z.f === z.t ? `${z.f}` : `${z.f}~${z.t}`),
  // 육성 분류: 맨땅 육성(처음부터 키우기), 부캐 육성(가진 장비·젬으로 키우기)
  GYTY = { fresh: '맨땅 육성', sub: '부캐 육성' },
  gyTy = g => GYTY[g.ty] || GYTY.fresh,
  gyWho = g => `${gyTy(g)} / ${cn(g.a)}${gyGem(g.m) ? `, ${gn(gyGem(g.m))}` : ''}`,
  gyTtl = g => g.n || `${cn(g.a)}${gyGem(g.m) ? ' ' + gn(gyGem(g.m)) : ''} 레벨링`;
// 직업마다 첫 마을 전(강둑)에서 받는 스킬 젬과 시작 무기
const GST = {
    Warrior: ['Rolling Slam', 'mace1'],
    Duelist: ['Bloodied Blade', 'sword1'],
    Mercenary: ['Fragmentation Rounds', 'crossbow'],
    Ranger: ['Lightning Arrow', 'bow'],
    Huntress: ['Whirling Slash', 'spear'],
    Shadow: ['Shroud', 'dagger'],
    Monk: ['Falling Thunder', 'quarterstaff'],
    Witch: ['Unearth', 'wand'],
    Sorceress: ['Spark', 'staff'],
    Druid: ['Volcano', 'staff']
  },
  gyS1 = c => GST[c] && gyGem(GST[c][0]);
// 구간은 주력 스킬이 새로 열리는 레벨(1, 6, 14, 22, 31, 41, 52)에서 나눈다. 그 뒤는 맵핑과 엔드게임
const GSG = [
    [1, 5, '1장 시작'],
    [6, 13, '1장'],
    [14, 21, '1~2장'],
    [22, 30, '2장'],
    [31, 40, '2~3장'],
    [41, 51, '3~4장'],
    [52, 64, '4~6장'],
    [65, 89, '맵핑 시작'],
    [90, 100, '엔드게임']
  ],
  gySg0 = () => GSG.map(([f, t, n]) => ({ f, t, n, cm: {}, alt: {} }));
// 구간 첫 레벨에는 아직 못 쓰는 젬에 붙이는 표시
const lvFr = n => (GM && gyL && n > gySg().f && lvOk(n) ? ` <i class="lvf">${n}레벨부터</i>` : '');
const gyNew = () => ({ n: '', c: D.C[S.cls].n, a: S.asc, m: '', nw: 1, P: [], sg: gySg0() });
const gyDel = s => {
    for (const k of ['st', 'sm']) delete s[k];
    s.cm = {};
    s.alt = {};
  },
  gyHas = s => !!(s.st || Object.values(s.cm || {}).some(Boolean));
// 브라우저에 저장
// 가이드마다 마지막으로 내용이 바뀐 시각(ts). 내용이 그대로면 시각도 그대로 둔다
let gyHs = null;
const gyRm = new Set(),
  gySig = z => JSON.stringify({ ...z, ts: 0 }),
  gyTsf = t => {
    const d = new Date(t),
      p = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}/${p(d.getMonth() + 1)}/${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
  };
const gyStamp = () => {
  const H = new Set(),
    Z = gyL.map(g => {
      const z = gyPack(g),
        k = gySig(z);
      H.add(k);
      if (gyHs && !gyHs.has(k) && !gyRm.has(k) && !gyMt(g)) z.ts = g.ts = Date.now();
      return z;
    });
  gyHs = H;
  return Z;
};
const gyFlush = () => {
  clearTimeout(gyTm);
  gyTm = 0;
  if (!gyL) return;
  try {
    localStorage.setItem('poe2guide2', JSON.stringify({ on: GM ? S.tab : '', i: gyI, q: gyQ, v: gyV, L: gyStamp() }));
  } catch (e) {
    say('이 브라우저에 가이드를 저장하지 못했어요. 가이드 코드를 복사해 두세요.');
  }
};
const gyStore = () => {
  if (GM || gyTm) {
    clearTimeout(gyTm);
    gyTm = setTimeout(gyFlush, 250);
  }
};
addEventListener('pagehide', () => {
  if (gyTm) gyFlush();
});
function gyLoad() {
  if (gyL) return;
  let q = null;
  try {
    q = JSON.parse(localStorage.getItem('poe2guide2') || 'null');
  } catch (e) {}
  let L = (Array.isArray(q?.L) ? q.L : []).map(z => gyClean2(gyOpen(z))).filter(Boolean);
  if (!q)
    try {
      q = JSON.parse(localStorage.getItem('poe2guide') || 'null');
      L = (Array.isArray(q?.L) ? q.L : [])
        .map(gyClean)
        .filter(Boolean)
        .filter(g => g.sg.some(s => s.d || s.sk || s.as || s.ps || s.gr || s.ws))
        .map(gyConv);
    } catch (e) {
      console.warn(e);
    }
  for (const g of L) {
    if (g.nw === undefined && gyMt(g)) g.nw = 1;
    if (g.nw && !g.sg.some(gyHas)) g.sg = gySg0();
  }
  gyL = L.length ? L : [gyNew()];
  gyI = Math.min(Math.max(0, q?.i | 0), gyL.length - 1);
  gyQ = Math.min(Math.max(0, q?.q | 0), gyG().sg.length - 1);
  gyStamp();
}
// 아직 손대지 않은 빈 구간은 저장하지 않는다. gyP0: 처음 열었을 때의 모습
let gyP0 = '';
const gyNz = q =>
  JSON.stringify(
    Object.keys(q)
      .sort()
      .filter(
        k =>
          !['lang', 'tab', 'nw', 'pob'].includes(k) &&
          q[k] !== null &&
          q[k] !== undefined &&
          q[k] !== 0 &&
          !(typeof q[k] === 'object' && !Object.keys(q[k]).length)
      )
      .map(k => [k, q[k]])
  );
// 지금 S를 고른 구간에 담는다
function gyPut(quiet) {
  if (gyE || gyB || gyV || !gyL) return;
  const g = gyG(),
    s = gySg();
  if (!s.st && gyP0 && gyNz(S) === gyP0) return;
  const ix = v => {
      if (!v) return '';
      let i = g.P.indexOf(v);
      if (i < 0) i = g.P.push(v) - 1;
      return i;
    },
    q = { ...S };
  for (const k of ['lang', 'tab', 'nw']) delete q[k];
  q.pob = ix(S.pob);
  if (S.p0) q.p0 = ix(S.p0);
  else delete q.p0;
  const a = JSON.stringify(q),
    b = JSON.stringify(s.st || null);
  if (a === b) return;
  if (!quiet && Date.now() - gyUT > 400) gyPush({ k: 's', i: gyI, q: gyQ, st: s.st, v3: g.v3 });
  if (!quiet) gyUT = Date.now();
  s.st = JSON.parse(a);
  g.c = D.C[S.cls].n;
  g.a = S.asc;
  {
    const z = [...g.sg].reverse().find(z => z.st);
    if (z === s) g.m = S.nm ? '' : D.G[S.main]?.n || '';
  }
  gyStore();
}
const gyPush = z => {
    gyU.push(z);
    if (gyU.length > 30) gyU.shift();
  },
  gyAll = () => gyPush({ k: 'a', i: gyI, q: gyQ, L: JSON.stringify(gyL) });
// 구간 비교용 요약
const gyHash = t => {
  let h = 7;
  for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0;
  return h;
};
function gySum() {
  if (gyE || gyB || gyV || !gyL || !r || !gySg().st) return;
  const s = gySg(),
    gr = {},
    sp = z => [...(z.sup || []), ...(z.lin || [])].map(q => q.s.n);
  for (const e of r.E) {
    const u = WU[e.id];
    gr[e.id] = u
      ? [u.n, 0]
      : [
          e.im && e.im.rar !== 'NONE' ? e.im.base : e.base ? e.base[0] : '',
          gyHash(JSON.stringify(e.im ? e.im.lines : e.mods.map(m => m[0])))
        ];
  }
  for (let k = 1; k <= 6; k++) {
    const c = chAt(k);
    if (c) gr['Charm ' + k] = [c.u || c.b, gyHash(JSON.stringify(c.m || 0))];
  }
  const o = s.sm;
  s.sm = {
    c: S.cls + S.asc,
    at: Object.fromEntries([...nodes, ...(S.ws.gw?.[1] || [])].filter(i => E.N.get(i)?.t === 3).map(i => [i, r.at[i] ?? gpAb()])),
    ap: Object.fromEntries(r.A.order.map(i => [i, r.A.pick(i)]).filter(z => z[1] !== null && z[1] !== undefined)),
    as: [...r.A.order],
    ps: [...nodes],
    a: WS && S.ws.on ? [...WS.A] : [],
    b: WS && S.ws.on ? [...WS.B] : [],
    ...(o?.b3?.length ? { b3: o.b3 } : {}),
    sk: [
      S.nm ? ['', [], []] : [r.P.g.n, r.U.main.map(q => q.s.n), []],
      ...[...r.F, ...r.S.use].filter(z => !inPar(z) && !z.px && z.g !== r.P.g).map(z => [z.g.n, sp(z), kidsOf(z).map(k => k.n)])
    ],
    gr,
    v: Math.round(hX()?.a.dps || 0),
    pb: anMy().filter(z => z.l === 2).length
  };
  if (S.hand)
    gyFlow(
      gyQ,
      o ||
        gyG()
          .sg.slice(0, gyQ)
          .reverse()
          .find(z => z.sm)?.sm ||
        null,
      s.sm
    );
  gyStore();
}
