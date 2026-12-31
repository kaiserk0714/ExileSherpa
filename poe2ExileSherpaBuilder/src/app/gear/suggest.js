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
const GRX = /Modifiers? allowed|Socketed Items|Rarity of Items|Maximum Quality|Skill Slot|Abyssal|variant:/,
  GRN =
    /to (?:Fire|Cold|Lightning|Chaos|all Elemental)|maximum (?:Life|Mana|Energy Shield)$|Regeneration|Leech|per enemy|per Enemy|Flask|Charm|Duration of|Duration on|Stun Threshold|Thorns|Light Radius|Rarity|Attribute Requirements|Movement Speed|to Spirit|Revive|Remnant/i;
// 고가 고유는 넣지 않는다
const GRU = new Set([
  'Headhunter',
  'Mageblood',
  "Kalandra's Touch",
  'Temporalis',
  'Astramentis',
  'Heart of the Well',
  'Prism of Belief',
  'From Nothing',
  'Against the Darkness',
  'Megalomaniac',
  'The Adorned',
  "Mahuxotl's Machination",
  'Morior Invictus',
  'Rite of Passage',
  'Seven-League Step',
  'The Flame of Hope',
  'The Hallowed Monarch',
  'Benevolence',
  'Agnar',
  "Atziri's Acuity"
]);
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
const grTy = s => (s.key || '').split('|'),
  grMk = (s, b, l, q = 0) => {
    const o = { ...(s.og || s), im: undefined };
    return { ...IP.slot(rbItem({ b, q, l }), s.id, o, r.P), name: s.name, key: s.key, cu: 1, og: s.og || s };
  };
function grBase(s) {
  const [ty] = grTy(s),
    al = Object.keys(KOI.B).filter(
      n =>
        AF.B[n] &&
        !RFX.test(n) &&
        /[가-힣]/.test(KOI.B[n][0]) &&
        lvOk(KOI.B[n][2]) &&
        bfit(n, rkey(s)) &&
        !(AF.I[n] || []).some(l => GRX.test(l)) &&
        (!/^(Ring|Amulet|Belt)$/.test(ty) || AF.I[n])
    ),
    sm = al.filter(n => KOI.B[n][1] === s.key);
  return (sm.length ? sm : al).sort((a, b) => KOI.B[b][2] - KOI.B[a][2]);
}
function grRun(FU) {
  // FU: 먼저 정한 고유. 고유를 끼운 채로 나머지를 다시 고른다
  const C = GRC.find(z => S.lv <= z[0]) || GRC[GRC.length - 1],
    // 주력 스킬 없는 구간(가이드): 피해는 안 보고 생명력·방어도·회피·에너지 보호막·저항 위주로 고른다
    NM = !!(GM && S.nm),
    [, nW, nA, TE, TC, wR0, wD0, wL0, nU, nC] = C,
    wR = NM ? wR0 * 1.3 + 0.3 : wR0,
    wD = NM ? 0 : wD0,
    wL = NM ? wL0 * 1.5 : wL0,
    wDf = NM ? 4 : 1,
    T1 = S.lv <= 15,
    ri = {},
    uw = {},
    st = {},
    os = {};
  let E2 = [...r.E];
  E2.swap = r.E.swap;
  const uni = { ...WU, ...FU };
  const dps = (E3, u = uni) => {
      if (NM) return 0;
      const q = { ...r, E: E3 };
      q.at3 = r.at3;
      const x = K.calc(q, { boss: S.boss, q: S.q, uni: u, part }, nodes);
      return x ? x.a.dps * 0.7 + x.b.dps * 0.3 : 0;
    },
    put = (id, o, L = E2) => {
      const q = L.map(z => (z.id === id ? o : z));
      q.swap = r.E.swap;
      return q;
    };
  const res = E3 => RR0.solve({ ...r, E: E3 }, [{ nodes, slots: E3, uni }])[0].t,
    life = Math.max(60, defOf().life + (r.P.ci ? defOf().es : 0)),
    sp = !r.P.k.attack && !r.P.minion,
    num = l => {
      const n = numsOf(l).map(Math.abs);
      return n.length ? n.reduce((a, b) => a + b, 0) / n.length : 0;
    };
  const UT = SW2 && WS.ut && r.P.g.st.includes('Spell');
  let need = [0, 0, 0, 0];
  const setNeed = () => {
    const t = res(E2);
    need = [0, 1, 2, 3].map(i => Math.max(0, (i === 3 ? TC : TE) - t[i]));
  };
  setNeed();
  // 피해 말고 나머지 값어치
  const val = (L, s, nd) => {
    let v = 0;
    for (const l of L) {
      const n = num(l);
      let m;
      if (/^Minions/.test(l)) v += r.P.minion && /maximum Life/.test(l) ? 0.3 * n : 0;
      else if (UT && /Level of all .*Skills?$/.test(l)) v += /all (?:Spell |Chaos )?Skills?$|all Spell/.test(l) ? 14 * n : 0;
      else if (UT && /increased Cast Speed$/.test(l)) v += 0.5 * n;
      else if (/to maximum Life$/.test(l)) v += r.P.ci ? 0 : ((wL * n) / life) * 100;
      else if (/increased maximum Life$/.test(l)) v += r.P.ci ? 0 : wL * n;
      else if (/to maximum Energy Shield$/.test(l)) v += (((r.P.ci ? wL : wL * 0.6) * n) / life) * 100;
      else if (/increased .*(Armour|Evasion|Energy Shield)/.test(l)) v += 0.06 * wDf * n;
      else if (/^\+\d+ to (Armour|Evasion)/.test(l)) v += 0.02 * wDf * n;
      else if (/increased Movement Speed$/.test(l) && s.id === 'Boots') v += 2.2 * n;
      else if (/to maximum Mana$/.test(l)) v += (((sp ? 0.22 : 0.08) * n) / Math.max(1, 34 + 4 * S.lv)) * 100;
      else if (/Mana Regeneration/.test(l)) v += sp ? 0.09 * n : 0;
      else if (/to Spirit$/.test(l)) v += S.lv >= 33 ? 0.25 * n : 0;
      else if (/to all Attributes$/.test(l)) v += 0.25 * n;
      else if (/^\+\d+ to (Strength|Dexterity|Intelligence)$/.test(l)) v += 0.1 * n;
      else if ((m = l.match(/to all Elemental Resistances$/))) for (const i of [0, 1, 2]) v += wR * Math.min(n, nd[i]);
      else if ((m = l.match(/to (Fire|Cold|Lightning|Chaos)(?: and (Fire|Cold|Lightning|Chaos))? Resistances?$/)))
        for (const e of [m[1], m[2]])
          if (e) {
            const i = RR0.NE.indexOf(e);
            v += (i === 3 ? 0.6 : 1) * wR * Math.min(n, nd[i]);
          }
    }
    return v;
  };
  const useRes = (L, nd) => {
    const q = [...nd];
    for (const l of L) {
      const n = num(l);
      if (/to all Elemental Resistances$/.test(l)) for (const i of [0, 1, 2]) q[i] = Math.max(0, q[i] - n);
      const m = l.match(/to (Fire|Cold|Lightning|Chaos)(?: and (Fire|Cold|Lightning|Chaos))? Resistances?$/);
      if (m)
        for (const e of [m[1], m[2]])
          if (e) {
            const i = RR0.NE.indexOf(e);
            q[i] = Math.max(0, q[i] - n);
          }
    }
    return q;
  };
  const ord = ['Weapon 1', 'Weapon 2', 'Boots', 'Body Armour', 'Helmet', 'Gloves', 'Belt', 'Amulet', 'Ring 1', 'Ring 2'],
    S0 = r.E.filter(s => !uni[s.id] && !s.cu && s.im?.rar === 'NONE').sort((a, b) => ord.indexOf(a.id) - ord.indexOf(b.id));
  for (const s of S0) {
    const [ty] = grTy(s),
      wp = s.id === 'Weapon 1' || s.name === '보조 무기',
      jw = /^(Ring|Amulet|Belt)$/.test(ty),
      BL = grBase(s);
    if (!BL.length) continue;
    const im = b => (AF.I[b] || []).map(l => (/Charm Slot$/.test(l) ? `Has ${/\(/.test(l) && S.lv >= 30 ? 2 : 1} Charm Slot` : midl(l))),
      d00 = dps(E2);
    let b = BL[0];
    if (wp && r.P.k.attack && !r.P.minion)
      b = BL.slice(0, 6)
        .map(n => [n, dps(put(s.id, grMk(s, n, im(n))))])
        .sort((x, y) => y[1] - x[1])[0][0];
    else if (wp) b = BL.includes(s.rec?.base?.[0]) ? s.rec.base[0] : b;
    else if (jw)
      b = BL.slice(0, 14)
        .map(n => {
          const l = im(n);
          return [
            n,
            val(l, s, need) +
              wD * (d00 ? dps(put(s.id, grMk(s, n, l))) / d00 - 1 : 0) * 100 +
              KOI.B[n][2] * 0.01 +
              (/Has \d Charm/.test(l.join()) ? (S.lv >= 30 ? 14 : 2) * num(l.find(z => /Charm Slot/.test(z))) : 0) +
              (/Life Recovery from Flasks|Flask Charges/.test(l.join()) ? 1 : 0)
          ];
        })
        .sort((x, y) => y[1] - x[1])[0][0];
    const q = S.lv >= 66 && !jw ? 20 : 0,
      A = affs(b)
        .filter(a => !a.d)
        .map(a => {
          let k = -1;
          a.t.forEach((t, i) => {
            if (lvOk(t[0])) k = i;
          });
          return k < 0 ? null : { a, k: Math.max(0, k - 1), l: a.t[Math.max(0, k - 1)][1].map(midl) };
        })
        .filter(Boolean);
    let L = im(b),
      nd = useRes(L, need),
      cnt = { P: 0, S: 0 },
      got = 0,
      on = [];
    const mx = wp ? nW : nA,
      cap = mx < 3 ? 1 : mx < 4 ? 2 : 3; // 마법은 접두 1 + 접미 1, 희귀 3줄은 접두 2 + 접미 1이나 접두 1 + 접미 2
    let d0 = dps(put(s.id, grMk(s, b, L, q))),
      D = null;
    for (let n = 0; n < mx; n++) {
      if (!D || wp)
        D = new Map(
          A.map(z => [z, z.l.every(l => GRN.test(l)) ? 0 : d0 ? (dps(put(s.id, grMk(s, b, [...L, ...z.l], q))) / d0 - 1) * 100 : 0])
        );
      const c = A.filter(z => !on.includes(z) && cnt[z.a.p ? 'P' : 'S'] < cap)
        .map(z => [z, wD * D.get(z) + val(z.l, s, nd)])
        .sort((x, y) => y[1] - x[1])[0];
      if (!c || c[1] < (n > 1 && (!cnt.P || !cnt.S) ? -99 : n ? (wp ? 1 : T1 ? 4 : 1.5) : 0.3)) break;
      const z = c[0];
      let l = z.l; // 저항이 조금만 모자라면 그만큼 낮은 티어로 채운다
      if (l.length === 1) {
        const m = l[0].match(/^\+\d+% to (Fire|Cold|Lightning|Chaos) Resistance$/);
        if (m) {
          const w = nd[RR0.NE.indexOf(m[1])];
          for (let k = 0; k <= z.k; k++) {
            const v = z.a.t[k][1].map(midl);
            if (num(v[0]) >= w) {
              l = v;
              break;
            }
          }
        }
      }
      on.push(z);
      cnt[z.a.p ? 'P' : 'S']++;
      L = [...L, ...l];
      nd = useRes(l, nd);
      got += c[1];
      if (wp) d0 = dps(put(s.id, grMk(s, b, L, q)));
    }
    if (!on.length && !wp && !jw) continue;
    const o = grMk(s, b, L, q),
      d1 = dps(put(s.id, o));
    st[s.id] = { v: wD * (d00 ? (d1 / d00 - 1) * 100 : 0) + val(L, s, need), d: d00 ? d1 / d00 - 1 : 0 };
    ri[s.id] = { b, q, l: L, on: 1, e: 0, m: magZ({ b, l: L }) ? 1 : 0 };
    os[s.id] = on.slice(0, on.length > 2 ? 2 : 1).map(z => z.l.map(tkey).join('/'));
    E2 = put(s.id, o);
    setNeed();
  }
  // 고유: 희귀보다 확실히 좋을 때만
  if (nU && !FU && !SW2) {
    const U = [];
    for (const s of S0) {
      if (!ri[s.id]) continue;
      const E0 = put(s.id, s),
        d0 = dps(E0),
        t0 = res(E0),
        nd = [0, 1, 2, 3].map(i => Math.max(0, (i === 3 ? TC : TE) - t0[i])),
        L0 = ri[s.id].l,
        dR = d0 ? dps(E2) / d0 - 1 : 0,
        vR = wD * dR * 100 + val(L0, s, nd);
      for (const u of D.U) {
        if (
          !canU(u, s) ||
          !lvOk(u.l) ||
          u.l < (S.lv >= 66 ? 40 : S.lv - 22) ||
          GRU.has(u.n) ||
          u.m.some(i =>
            /Corrupted|^-|reduced (?:Maximum|Movement)|cannot|Can't|no Energy|lose |^You have no|Converted to Energy Shield|Recharge Delay|inflicted with|You are|^Take |Total Cast Time|taken|you take|to you\b|yourself|less /i.test(
              D.S[i][0]
            )
          )
        )
          continue;
        const l = u.m.map(i => midl(D.S[i][0])),
          d = d0 ? dps(E0, { ...uni, [s.id]: u }) / d0 - 1 : 0,
          v = wD * d * 100 + val(l, s, nd);
        if (d > dR - 0.05 && v > vR * (S.lv > 65 ? 0.95 : 1.1)) U.push({ s, u, v: v - vR });
      }
    }
    U.sort((a, b) => b.v - a.v);
    const h = new Set(),
      bt = S.lv > 89 && ri.Belt ? 1 : 0;
    if (bt) {
      h.add('Belt');
      uw.Belt = grBt()[0][0];
    }
    for (const [n, id] of grPop(S0.filter(s => ri[s.id])))
      if (!h.has(id)) {
        h.add(id);
        uw[id] = n;
      }
    const h0 = h.size - bt;
    for (const z of U) {
      if (h.size - bt >= Math.max(nU, h0)) break;
      if (h.has(z.s.id) || Object.values(uw).includes(z.u.n)) continue;
      h.add(z.s.id);
      uw[z.s.id] = z.u.n;
    }
    if (h.size) {
      const F = {};
      for (const k in uw) F[k] = D.U.find(u => u.n === uw[k]);
      let q;
      for (;;) {
        q = grRun(F);
        const k = Object.keys(F)
          .filter(k => k !== 'Belt')
          .pop();
        if (q.miss < 8 || !k) break;
        delete F[k];
      }
      q.alt = {};
      for (const k in F) q.alt[k] = ri[k];
      return q;
    }
  }
  // 꼭 챙길 부위: 무기, 장화, 그리고 값어치가 큰 부위
  {
    const R = Object.entries(st)
        .filter(([id]) => ri[id])
        .sort((a, b) => b[1].v - a[1].v),
      k = T1 ? 4 : S.lv <= 32 ? 5 : S.lv <= 54 ? 6 : 8;
    for (const [id] of [...R.filter(z => /^(Weapon 1|Boots)$/.test(z[0])), ...R.filter(z => !/^(Weapon 1|Boots)$/.test(z[0]))].slice(0, k))
      ri[id].e = 1;
  }
  for (const k in FU) uw[k] = FU[k].n;
  return { ri, uw, os, C, miss: Math.max(...need.slice(0, 3)) };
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
        u[z.id] = '=';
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
