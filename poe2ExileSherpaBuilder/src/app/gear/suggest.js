// ---- 추천 장비 착용: 구간 레벨, 주력 스킬, 이미 찍은 패시브와 전직에 맞춰 빈 부위만 채운다
// 구간이 낮을수록 줄 수를 적게, 높을수록 저항을 많이 본다. 티어는 그 레벨에 붙을 수 있는 가장 높은 것보다 한 단계 낮게 잡는다
// [끝 레벨, 무기 줄 수, 다른 부위 줄 수, 원소 저항 목표, 카오스 목표, 저항 1% 값어치, 피해 1% 값어치, 생명력 1% 값어치, 고유 최대 개수, 호신부 칸]
const GRC = [
  [5, 1, 1, 0, 0, 0, 1, 1, 0, 1],
  [15, 2, 2, 0, 0, 0, 1, 1, 1, 1],
  [32, 3, 2, 20, 0, 0.35, 1, 1, 1, 1],
  [54, 3, 3, 40, 0, 0.6, 0.9, 1.1, 2, 2],
  [65, 4, 4, 60, 0, 1, 0.7, 1.3, 2, 2],
  [89, 4, 4, 75, 30, 1.3, 0.6, 1.4, 2, 3],
  [100, 5, 5, 75, 60, 1.3, 0.8, 1.2, 2, 3]
];
// 엔드게임 허리띠: 효과가 DPS 계산에 안 잡혀서 점수로는 못 고른다. 많이 쓰는 순서로 추천 목록에 넣는다
// 자주 쓰는 고유: 공개된 1.0 빌드 326개(PoB Archives, 2026-12-24)에서 어떤 전직과 스킬이 끼는지 본 것
// [이름, 부위, 쓰는 빌드 수, 전직, 스킬, 조건, 9구간에서만(비싼 것)]
const GRP = [
  ['The Flame of Hope', 'Weapon 1', 20, 'Infiltrator,Deadeye,Acolyte of Chayula,Oracle', 'Gas Arrow,Ice Shot,Into the Breach', () => 0, 1],
  [
    'Greentusk',
    'Weapon 1',
    29,
    'Master at Arms,Acolyte of Chayula,Tactician,Knight',
    'Eviscerate,Perforate,Sword Slash,Worldcutter,Cyclone',
    () => 0,
    0
  ],
  ["Oro's Sacrifice", 'Weapon 1', 8, 'Smith of Kitava', 'Infernal Step,Infernal Cry', () => 0, 0],
  ['Bones of Ullr', 'Boots', 15, '', '', () => r.P.minion, 0],
  ['Birth of Fury', 'Boots', 11, 'Knight,Smith of Kitava,Infiltrator', 'Sword Slash,Gas Arrow', () => 0, 0],
  ['Constricting Command', 'Helmet', 11, 'Knight,Master at Arms', '', () => 0, 0],
  ["Chernobog's Pillar", 'Weapon 2', 12, 'Titan,Ritualist,Master at Arms,Warbringer,Knight,Smith of Kitava,Blood Mage', '', () => 0, 0],
  ['Astramentis', 'Amulet', 6, 'Knight', '', () => 0, 1],
  [
    "Kalandra's Touch",
    'Ring 2',
    20,
    'Infiltrator,Infernalist,Deadeye,Ritualist,Acolyte of Chayula,Blood Mage,Knight,Pathfinder,Smith of Kitava,Stormweaver,Titan',
    '',
    () => 0,
    1
  ],
  ["Coward's Legacy", 'Belt', 17, 'Acolyte of Chayula', '', () => 0, 0]
];
const grPop = S0 => {
  const g = r.P.g.n,
    has = (t, v) => t && t.split(',').includes(v);
  return GRP.filter(([n, id, , a, k, f, e]) => {
    const s = S0.find(s => s.id === id),
      u = D.U.find(u => u.n === n);
    return (
      s &&
      u &&
      lvOk(Math.max(u.l, 1)) &&
      (!e || S.lv > 89) &&
      !(id === 'Belt' && S.lv > 89) &&
      canU(u, s) &&
      (has(a, S.asc) || has(k, g) || f())
    );
  }).sort((x, y) => (has(y[4], g) ? 1 : 0) - (has(x[4], g) ? 1 : 0) || y[2] - x[2]);
};
// 헤드헌터를 더 많이 쓰는 전직. 나머지는 마법사의 피가 앞이다
const GRH = ['Infiltrator', 'Assassin', 'Disciple of Varashta', 'Blood Mage', 'Lich', 'Martial Artist'];
// 많이 쓰는 고유 호신부. 앞에 있을수록 많이 쓴다
const GRC9 = [
  'Nascent Hope',
  "Beira's Anguish",
  'Sanguis Heroum',
  "Arakaali's Gift",
  'The Fall of the Axe',
  'Forsaken Bangle',
  'For Utopia'
];
const GRB = [
    ['Headhunter', '맵핑용. 희귀 몬스터를 잡으면 그 몬스터의 옵션을 잠깐 얻어서 맵을 도는 속도가 빨라져요. 비싸요.'],
    [
      'Mageblood',
      '보스와 생존까지 두루 쓰는 허리띠. 유산 4개가 항상 켜져 있어요. 유산은 무작위로 붙으니 저항, 이동 속도, 스킬 속도, 피해를 확인하고 사세요. 비싸요.'
    ]
  ],
  grBt = () => {
    const L = GRB.map(z => [...z]);
    return GRH.includes(S.asc) ? L : [L[1], L[0]];
  },
  GRL = '고유를 구하기 전까지 쓸 희귀 장비예요.';
// 빈 부위의 희귀 옵션, 고유, 보조 세트 무기를 엔진(engine/gear-fill.js)이 고른다. 생성 화면과 같은 함수, 같은 점수다
// 주력 스킬이 없는 구간(가이드)은 피해를 보지 않고 생존만 본다
function grRun() {
  const C = GRC.find(z => S.lv <= z[0]) || GRC[GRC.length - 1],
    NM = !!(GM && S.nm),
    nU = C[8],
    ri = {},
    uw = {},
    os = {},
    emp = new Set(r.E.filter(s => !WU[s.id] && !s.cu && s.im?.rar === 'NONE' && (s.rec?.base || s.base)?.[0]).map(s => s.id));
  if (!emp.size) return { ri, uw, os, C, miss: 0, swap: [] };
  const E0 = r.E.map(s => (emp.has(s.id) ? { ...s, base: s.rec?.base || s.base, mods: s.rec?.mods || [], m0: undefined, im: undefined, cu: undefined } : s));
  E0.swap = r.E.swap;
  const offW = NM ? 0 : undefined,
    o = { uni: { ...WU }, only: emp, offW },
    f = GF.fill({ ...r, E: E0 }, o),
    q = { ...r, E: f.E },
    // 자주 쓰는 고유는 억지로 넣지 않고, 점수 차이가 작을 때만 앞세운다
    z = nU && !SW2 ? GF.uniques(q, { ...o, max: nU, pricy: S.lv > 89, prefer: grPop(E0.filter(s => emp.has(s.id))).map(z => z[0]) }) : { uni: { ...WU }, swap: [] },
    rows = (L, U) => {
      const t = GF.resist(q, L, U),
        o = {};
      for (const s of t.E) {
        if (!emp.has(s.id)) continue;
        const b = s.base[0],
          // 베이스 고정 옵션도 같이 적는다
          l = [
            ...(AF.I[b] || []).map(l => (/Charm Slot$/.test(l) ? `Has ${/\(/.test(l) && S.lv >= 30 ? 2 : 1} Charm Slot` : midl(l))),
            ...s.mods.map(m => m[0])
          ];
        o[s.id] = { b, q: S.lv >= 66 && !/^(Ring|Amulet|Belt)/.test(s.id) ? 20 : 0, l, on: 1, e: 0, m: magZ({ b, l }) ? 1 : 0 };
      }
      return { o, t };
    },
    { o: R, t } = rows(f.E, z.uni),
    alt = {};
  for (const id in z.uni) if (emp.has(id)) uw[id] = z.uni[id].n;
  const R0 = Object.keys(uw).length ? rows(f.E, WU).o : R;
  for (const id of emp) {
    if (uw[id]) alt[id] = R0[id];
    else ri[id] = R[id];
    // 먼저 챙길 옵션: 점수를 많이 올린 순서
    const L = f.log.filter(x => x.slot === id && x.gain > 0).sort((a, b) => b.gain - a.gain);
    if (!uw[id] && L.length)
      os[id] = L.slice(0, L.length > 2 ? 2 : 1).map(x => x.mods.map(m => tkey(m[0])).join('/'));
  }
  // 꼭 챙길 부위: 무기, 장화, 그리고 점수를 많이 올리는 부위
  {
    const v = id => f.log.filter(x => x.slot === id).reduce((a, x) => a + x.gain, 0),
      k = S.lv <= 15 ? 4 : S.lv <= 32 ? 5 : S.lv <= 54 ? 6 : 8,
      must = id => (/^(Weapon 1|Boots)$/.test(id) ? 1 : 0);
    for (const id of Object.keys(ri)
      .sort((a, b) => must(b) - must(a) || v(b) - v(a))
      .slice(0, k))
      ri[id].e = 1;
  }
  return { ri, uw, os, C, miss: Math.max(0, ...[0, 1, 2].map(i => t.t.cap[i] - t.t.t[i])), alt, swap: z.swap };
}
// 허리띠가 주는 칸 수만큼 호신부를 채운다
function grChm() {
  const n = chN(),
    ch = { ...S.ch },
    has = new Set();
  for (let k = 1; k <= 6; k++) if (chAt(k)) has.add(chAt(k).b);
  const O = [
    'Thawing Charm',
    'Staunching Charm',
    'Stone Charm',
    'Grounding Charm',
    'Dousing Charm',
    'Antidote Charm',
    'Silver Charm'
  ].filter(b => lvOk(chB(b)[6]) && !has.has(b));
  let c = 0;
  for (let k = n + 1; k <= 6; k++) if (chAt(k)) ch[k] = 0; // 칸이 줄었으면 넘치는 호신부는 뺀다
  const un = S.lv >= 41 ? GRC9.map(chU).filter(u => u && lvOk(u.l)) : [];
  for (let k = 1; k <= n; k++) {
    if (chAt(k)) continue;
    while (un.length && has.has(un[0].b)) un.shift();
    if (un.length && c < (S.lv > 65 ? 6 : 1)) {
      const u = un.shift();
      has.add(u.b);
      ch[k] = { u: u.n };
      c++;
      continue;
    }
    while (O.length && has.has(O[0])) O.shift();
    if (!O.length) continue;
    const b = O.shift(),
      m = [];
    has.add(b);
    for (const [i, id] of ['FlaskChargesUsed', 'CharmIncreasedDuration'].entries()) {
      if (i && S.lv <= 32) break;
      const g = CHM.findIndex(z => z[2] === id);
      if (g < 0 || m.some(z => CHM[z[0]][0] === CHM[g][0]) || !lvOk(chRq(CHM[g][3][0][0]))) continue;
      const t = Math.max(0, chTop(g, S.lv) - 1),
        R = chR(g, t);
      m.push([g, t, R[1] ? Math.round((R[0] + R[1]) / 2) : R[0]]);
    }
    ch[k] = { b, q: 0, m: m.sort((x, y) => x[0] - y[0]) };
    c++;
  }
  S.ch = ch;
  if (ITM)
    for (const k of [1, 2])
      if (!flAt(k)) {
        const b = flBs(k).find(b => ITM.B[b].r[0] <= S.lv);
        if (b) S.fl = { ...S.fl, [k]: { b, q: 0, m: [] } };
      }
  return [c, n];
}
// 세트 2 무기와 보조 무기: 세트 2 스킬에 맞춰 고른다. 함성처럼 무기를 안 타는 스킬은 세트 1 무기를 같이 든다
function grSet2() {
  const u = { ...S.ws.u },
    em = WS.SL.filter(z => z.v === undefined || (z.v === '' && !z.u) || (z.v === '-' && u[z.id] === undefined));
  if (!em.length) return 0;
  let c = 0;
  const sp = WS.c.g.st.includes('Spell');
  if ((WS.ut && !sp) || (WS.c.w === r.P.weapon && !WS.ut)) {
    for (const z of em)
      if (r.E.some(s => s.id === z.id) && (z.id === 'Weapon 2' || WS.can)) {
        // 주력과 맞물리는 스킬을 주는 무기가 있으면 세트 1 무기 대신 그것을 든다 (엔진이 고른 것)
        u[z.id] = (z.id === 'Weapon 1' && GF.swaps(r)[0]?.u.n) || '=';
        c++;
      }
    if (c) {
      S.ws = { ...S.ws, u };
      draw1();
      return c;
    }
  }
  const q = on2(() => grRun()),
    R = { ...S.ws.r };
  for (const id of ['Weapon 1', 'Weapon 2']) {
    if (!q.ri[id] && !q.uw[id]) continue;
    c++;
    if (q.uw[id]) u[id] = q.uw[id];
    else {
      R[id] = { ...q.ri[id], e: undefined };
      u[id] = '@r';
    }
  }
  S.ws = { ...S.ws, u, r: R };
  draw1();
  return c;
}
async function grGo(b) {
  if (IM) {
    say('PoB로 불러온 구간에는 추천 장비를 채울 수 없어요.');
    return;
  }
  if (!(GM && S.nm) && (S.nm || !X)) {
    say('추천 장비는 주력 스킬에 맞춰 골라요. 스킬 화면에서 주력 스킬을 먼저 고르세요.');
    return;
  }
  if (b) {
    b.disabled = true;
    b.textContent = '고르는 중…';
  }
  await new Promise(f => setTimeout(f, 30));
  try {
    await loadAF();
    await loadJD().catch(() => {});
  } catch (e) {
    gear();
    say('장비 자료를 받지 못했어요. 다시 눌러 주세요.');
    return;
  }
  let q;
  try {
    q = grRun();
  } catch (e) {
    console.error(e);
    gear();
    say('추천 장비를 고르지 못했어요. 다시 눌러 주세요.');
    return;
  }
  const n = Object.keys(q.ri).length + Object.keys(q.uw).length;
  gyAll();
  gyUT = Date.now();
  const w = {};
  for (const k in WU) w[k] = WU[k].n;
  S.uni = 2;
  S.uw = { ...w, ...q.uw };
  S.ri = { ...S.ri, ...q.ri };
  S.os = { ...S.os, ...q.os };
  if (S.fg) {
    S.fg = { ...S.fg };
    for (const k in q.ri) delete S.fg[k];
  }
  RB = null;
  gen(1);
  // 세트 2 무기
  let w2 = 0;
  if (S.lv >= SPL9 && ws2On()) w2 = grSet2();
  // 찍은 주얼 슬롯
  let j = 0;
  if (JD) {
    const F = jSock().filter(i => !jAt(i));
    if (F.length) {
      const R = jRec(),
        z = R.find(z => z.n === (S.lv >= 66 ? 4 : S.lv >= 33 ? 3 : 2)) || R[0];
      if (z) {
        S.jw = { ...S.jw };
        for (const i of F) {
          S.jw[i] = { id: `g${i}`, n: '', b: z.b, l: [...z.l] };
          j++;
        }
      }
    }
  }
  const [c, cn1] = grChm();
  gen(1);
  gyUT = Date.now();
  // 고유를 넣은 부위에는 대신 쓸 장비도 추천 목록에 넣어 둔다. 작성자가 이미 만든 목록은 그대로 둔다
  {
    const s = gySg(),
      A = { ...s.alt },
      un = n => {
        const u = D.U.find(u => u.n === n);
        return { o: { uw: n }, k: [u.k || n, n], q: 'u', v: 0, rs: null, d: '' };
      };
    for (const k in q.alt || {}) {
      if (A[k]?.length || !q.uw[k]) continue;
      const z = q.alt[k],
        L =
          k === 'Belt' && S.lv > 89
            ? [...grBt(), ...(S.asc === 'Acolyte of Chayula' ? [["Coward's Legacy", '이 전직이 가장 많이 쓰는 허리띠예요.']] : [])].map(
                ([n, d]) => ({ ...un(n), d: T(d) })
              )
            : [un(q.uw[k])];
      if (z) L.push({ o: { ri: z }, k: [KOI.B[z.b][0], z.b], q: magZ(z) ? 'mg' : 'ra', v: 0, rs: null, d: T(GRL) });
      A[k] = L;
    }
    s.alt = A;
  }
  gyPut(1);
  gySum();
  gear();
  guide();
  $('t-gear').scrollTop = 0;
  say(
    n || j || c || w2
      ? `${S.lv}레벨까지 낄 수 있는 추천 장비를 채웠어요: ${[n ? `장비 ${n}개` : '', w2 ? `${RM(2)} 무기 ${w2}개` : '', j ? `주얼 ${j}개` : '', c ? `호신부 ${c}개 (칸 ${cn1}개)` : ''].filter(Boolean).join(', ')}.${GM && S.nm ? ' 주력 스킬이 없어서 생명력, 방어, 저항 위주로 골랐어요.' : ''} 부위를 누르면 고칠 수 있어요.`
      : (gyU.pop(), '빈 부위가 없어서 채울 것이 없어요.')
  );
}
