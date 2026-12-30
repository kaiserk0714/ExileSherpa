// ---- 호신부: 칸마다 마법 호신부를 직접 만들거나 고유를 검색해서 끼운다. S.ch: 칸 번호 → { u 고유 이름 } 또는 { b 기본 유형, q 퀄리티, m: [[옵션, 티어, 수치]] }, 0이면 비움
// [이름, 발동 조건, 지속시간, 소모, 최대 충전, 효과, 레벨, 발동 한글, 효과 한글]
const CHB = [
  ['Thawing Charm', 'Used when you become Frozen', 3, 40, 40, 'Immune to Freeze', 12, '플레이어 동결 시 사용', '동결에 면역'],
  ['Staunching Charm', 'Used when you start Bleeding', 3, 30, 40, 'You are Immune to Bleeding', 18, '출혈 시작 시 사용', '출혈에 면역'],
  ['Antidote Charm', 'Used when you become Poisoned', 3, 20, 40, 'Immune to Poison', 24, '플레이어 중독 시 사용', '중독에 면역'],
  ['Dousing Charm', 'Used when you become Ignited', 3, 30, 40, 'Immune to Ignite', 32, '플레이어 점화 시 사용', '점화에 면역'],
  ['Grounding Charm', 'Used when you become Shocked', 3, 30, 40, 'Immune to Shock', 32, '플레이어 감전 시 사용', '감전에 면역'],
  ['Stone Charm', 'Used when you become Stunned', 3, 20, 40, 'Cannot be Stunned', 8, '기절 시 사용됨', '기절하지 않음'],
  [
    'Silver Charm',
    'Used when you are affected by a Slow',
    3,
    20,
    40,
    'Your speed is unaffected by Slows',
    10,
    '감속의 영향을 받을 때 사용됨',
    '속도가 감속의 영향을 받지 않음'
  ],
  [
    'Ruby Charm',
    'Used when you take Fire damage from a Hit',
    4,
    20,
    40,
    '+25% to Fire Resistance',
    5,
    '명중으로 화염 피해를 받을 때 사용됨',
    '화염 저항 +25%'
  ],
  [
    'Sapphire Charm',
    'Used when you take Cold damage from a Hit',
    4,
    20,
    40,
    '+25% to Cold Resistance',
    5,
    '명중으로 냉기 피해를 받을 때 사용됨',
    '냉기 저항 +25%'
  ],
  [
    'Topaz Charm',
    'Used when you take Lightning damage from a Hit',
    4,
    20,
    40,
    '+25% to Lightning Resistance',
    5,
    '명중으로 번개 피해를 받을 때 사용됨',
    '번개 저항 +25%'
  ],
  [
    'Amethyst Charm',
    'Used when you take Chaos damage from a Hit',
    4,
    30,
    40,
    '+18% to Chaos Resistance',
    40,
    '명중으로 카오스 피해를 받을 때 사용됨',
    '카오스 저항 +18%'
  ],
  [
    'Golden Charm',
    'Used when you kill a Rare or Unique enemy',
    1,
    80,
    80,
    '15% increased Rarity of Items found',
    50,
    '희귀 또는 고유 적 처치 시 사용됨',
    '발견하는 아이템 희귀도 15% 증가'
  ],
  ['Cleansing Charm', 'Used when you become Cursed', 3, 20, 40, 'Immune to Curses', 40, '저주받을 시 사용됨', '저주에 면역']
];
// [접두·접미, 거래소 번호, 종류, [[아이템 레벨, 옵션, 영어 이름]…]] 낮은 티어부터
const CHM = [
  [
    'P',
    2541588185,
    'CharmIncreasedDuration',
    [
      [1, '(16-20)% increased Duration', "Investigator's"],
      [20, '(21-25)% increased Duration', "Analyst's"],
      [42, '(26-30)% increased Duration', "Examiner's"],
      [61, '(31-35)% increased Duration', "Clinician's"],
      [78, '(36-40)% increased Duration', "Experimenter's"]
    ]
  ],
  [
    'P',
    2676834156,
    'CharmGuardWhileActive',
    [
      [10, 'Also grants (44-66) Guard', 'Sunny'],
      [21, 'Also grants (85-128) Guard', 'Dawnlit'],
      [36, 'Also grants (148-200) Guard', 'Bright'],
      [48, 'Also grants (205-260) Guard', 'Vibrant'],
      [60, 'Also grants (265-350) Guard', 'Lustrous'],
      [75, 'Also grants (355-500) Guard', 'Sunburst']
    ]
  ],
  [
    'P',
    2365392475,
    'CharmGainLifeOnUse',
    [
      [1, 'Recover (8-12) Life when Used', 'Herbal'],
      [14, 'Recover (35-52) Life when Used', 'Floral'],
      [26, 'Recover (63-92) Life when Used', 'Blooming'],
      [36, 'Recover (96-130) Life when Used', 'Sprouting'],
      [47, 'Recover (134-180) Life when Used', 'Petaled'],
      [58, 'Recover (185-230) Life when Used', 'Botanic'],
      [67, 'Recover (235-280) Life when Used', 'Natural'],
      [76, 'Recover (285-350) Life when Used', 'Evergreen']
    ]
  ],
  [
    'P',
    1120862500,
    'CharmGainManaOnUse',
    [
      [1, 'Recover (16-24) Mana when Used', 'Drizzling'],
      [14, 'Recover (33-50) Mana when Used', 'Soaked'],
      [26, 'Recover (55-75) Mana when Used', 'Mistbound'],
      [36, 'Recover (80-110) Mana when Used', 'Tidebound'],
      [47, 'Recover (115-145) Mana when Used', 'Aqueous'],
      [58, 'Recover (150-180) Mana when Used', 'Flooded'],
      [67, 'Recover (185-225) Mana when Used', 'Oceanic'],
      [76, 'Recover (230-300) Mana when Used', "Raindancer's"]
    ]
  ],
  [
    'S',
    388617051,
    'FlaskChargesUsed',
    [
      [1, '(15-17)% reduced Charges per use', 'of the Apprentice'],
      [14, '(18-20)% reduced Charges per use', 'of the Practitioner'],
      [34, '(21-23)% reduced Charges per use', 'of the Mixologist'],
      [49, '(24-26)% reduced Charges per use', 'of the Distiller'],
      [64, '(27-29)% reduced Charges per use', 'of the Brewer'],
      [83, '(30-32)% reduced Charges per use', 'of the Chemist']
    ]
  ],
  [
    'S',
    1366840608,
    'FlaskIncreasedMaxCharges',
    [
      [1, '(23-30)% increased maximum Charges', 'of the Wide'],
      [12, '(31-38)% increased maximum Charges', 'of the Copious'],
      [32, '(39-46)% increased maximum Charges', 'of the Plentiful'],
      [47, '(47-54)% increased maximum Charges', 'of the Bountiful'],
      [62, '(55-62)% increased maximum Charges', 'of the Abundant'],
      [81, '(63-70)% increased maximum Charges', 'of the Ample']
    ]
  ],
  [
    'S',
    3196823591,
    'FlaskIncreasedChargesAdded',
    [
      [1, '(23-30)% increased Charges gained', 'of the Constant'],
      [13, '(31-38)% increased Charges gained', 'of the Continuous'],
      [33, '(39-46)% increased Charges gained', 'of the Endless'],
      [48, '(47-54)% increased Charges gained', 'of the Bottomless'],
      [63, '(55-62)% increased Charges gained', 'of the Perpetual'],
      [82, '(63-70)% increased Charges gained', 'of the Eternal']
    ]
  ],
  [
    'S',
    828533480,
    'FlaskChanceRechargeOnKill',
    [
      [8, '(21-25)% Chance to gain a charge when you kill an enemy', 'of the Medic'],
      [26, '(26-30)% Chance to gain a charge when you kill an enemy', 'of the Doctor'],
      [45, '(31-35)% Chance to gain a charge when you kill an enemy', 'of the Surgeon']
    ]
  ],
  [
    'S',
    1873752457,
    'FlaskGainChargePerMinute',
    [
      [8, 'Gains 0.15 Charges per Second', 'of the Foliage'],
      [26, 'Gains 0.2 Charges per Second', 'of the Verdant'],
      [45, 'Gains 0.25 Charges per Second', 'of the Sylvan']
    ]
  ]
];
let chK = 1,
  chQ = '';
const CHN = [
    '지속시간 증가',
    '가호 부여',
    '생명력 회복',
    '마나 회복',
    '충전 소모량 감소',
    '충전 최대치 증가',
    '충전량 증가',
    '처치 시 충전 획득',
    '초당 충전 획득'
  ],
  chB = n => CHB.find(z => z[0] === n),
  chBn = n => T(n === 'Cleansing Charm' ? '정화의 호신부' : jbk(n) || D.U.find(u => u.b === n)?.bk, n),
  chU = n => D.U.find(u => u.n === n && u.sl === '호신부'),
  chR = (g, t) => {
    const m = CHM[g][3][t][1].match(/\((\d+)-(\d+)\)/);
    return m ? [+m[1], +m[2]] : [+CHM[g][3][t][1].match(/[\d.]+/)[0], 0];
  };
const chLn = ([g, t, v]) => CHM[g][3][t][1].replace(/\(\d+-\d+\)|[\d.]+/, v),
  chRq = l => Math.floor(l * 0.8),
  chLv = c => Math.max(chB(c.b)?.[6] || 1, ...(c.m || []).map(([g, t]) => chRq(CHM[g][3][t][0]))),
  chTop = (g, lv) => {
    const L = CHM[g][3];
    let t = 0;
    L.forEach((z, i) => {
      if (chRq(z[0]) <= lv) t = i;
    });
    return t;
  };
const CHK = [
    '지속시간 #% 증가',
    '가호도 # 부여',
    '사용 시 생명력 # 회복',
    '사용 시 마나 # 회복',
    '사용 1회당 충전 소모량 #% 감소',
    '충전 최대치 #% 증가',
    '충전량 #% 증가',
    '적 처치 시 #%의 확률로 충전 획득',
    '1초마다 충전 # 획득'
  ],
  chKo = m => T(CHK[m[0]].replace('#', m[2]), chLn(m));
const chMt = l => {
  const k = tkey(l);
  for (let g = 0; g < CHM.length; g++)
    if (tkey(CHM[g][3][0][1].replace(/\((\d+)-\d+\)/, '$1')) === k) {
      const v = Math.abs(numsOf(l)[0]),
        t = CHM[g][3].findIndex((z, i) => {
          const [a, b] = chR(g, i);
          return b ? v >= a && v <= b : v === a;
        });
      return [g, t < 0 ? 0 : t, v];
    }
  return null;
};
// 불러온 호신부를 같은 모양으로 바꾼다
function chIm(k) {
  const q = IM?.slots?.['Charm ' + k];
  if (!q) return null;
  const u = q.u || (q.uq && D.U.find(u => u.n === q.name && u.sl === '호신부'));
  return { im: q, ...(u ? { u: u.n } : { b: q.base, q: q.qual || 0, m: q.lines.map(chMt).filter(Boolean), ...(q.cor ? { c: 1 } : {}) }) };
}
const chAt = k => {
  const c = S.ch?.[k];
  return c === 0 ? null : c || chIm(k);
};
// 허리띠, 고유, 패시브에 적힌 호신부 칸과 2장 보상 한 칸. 게임 최대치는 6칸
function chN() {
  let n = S.lv >= 21 ? 1 : 0;
  const f = l => {
    const m = l.match(/^(?:Has )?\+?(\d+|\(\d+-\d+\)) Charm Slots?$/);
    if (m) n += m[1][0] === '(' && S.lv < 30 ? +m[1].match(/\d+/)[0] : +m[1].match(/(\d+)\)?$/)[1];
  }; // 2칸짜리 허리띠는 아이템 레벨 30부터
  for (const s of r.E) {
    const w = WU[s.id];
    if (w && !(s.im && s.im.u === w)) w.m.forEach(i => f(D.S[i][0]));
    else if (s.im && s.im.lines) s.im.lines.forEach(f);
    else s.mods.forEach(m => f(m[0]));
    if (!ownW(s, w) || S.rn?.[s.id]) (s.rn || []).forEach(f);
  }
  for (const i of r.A.order) (E.AN[S.asc].get(i)?.s || []).forEach(z => f(D.S[Array.isArray(z) ? z[0] : z]?.[0] || ''));
  for (const i of nodes) E.N.get(i).s.forEach(z => f(D.S[Array.isArray(z) ? z[0] : z]?.[0] || ''));
  return Math.min(6, n);
}
const chUse = () => {
  let m = 0;
  for (let k = 1; k <= 6; k++) if (chAt(k)) m = k;
  return m;
};
// 호신부 칸의 게임 최대치. 안 열린 칸은 칸 없음으로 보여 준다
const chMx = () => 6;
// 옵션을 넣은 실제 수치 (PoB와 같은 식)
function chCal(c) {
  const b = chB(c.b),
    g = n => {
      const i = CHM.findIndex(z => z[2] === n),
        m = (c.m || []).find(z => z[0] === i);
      return m ? m[2] : 0;
    },
    mx = Math.floor(b[4] * (1 + g('FlaskIncreasedMaxCharges') / 100)),
    us = Math.floor(b[3] * (1 - g('FlaskChargesUsed') / 100));
  return {
    d: Math.round(b[2] * (1 + g('CharmIncreasedDuration') / 100) * (1 + (c.q || 0) / 100) * 10) / 10,
    us,
    mx,
    n: Math.floor(mx / us)
  };
}
const chTx = c => {
    const u = c.u && chU(c.u);
    if (u)
      return u.m.map(i => {
        const q = c.im && c.im.lines.find(l => tkey(l) === tkey(D.S[i][0]));
        return q && !/per use/.test(q) ? koL(q) : q ? T(`사용 1회당 충전 소모량 ${numsOf(q)[0]}% 감소`, q) : jrg(T(D.S[i][1], D.S[i][0]));
      });
    const b = chB(c.b);
    return [T(b[7], b[1]), T(b[8], b[5]), ...(c.fx || []).map(l => koL(l) || l), ...c.m.map(chKo)];
  },
  chNm = c => (c.u ? (chU(c.u) ? fulN(chU(c.u)) : c.u) : chBn(c.b));
const chRaw = c =>
  c.im
    ? c.im.raw.trim()
    : c.u
      ? 'Rarity: UNIQUE\n' + chU(c.u).raw
      : (() => {
          const P = c.m.find(z => CHM[z[0]][0] === 'P'),
            Q = c.m.find(z => CHM[z[0]][0] === 'S'),
            af = z => CHM[z[0]][3][z[1]][2];
          const rare = c.m.length > 2,
            fx = c.fx || [];
          return `Rarity: ${rare ? 'RARE' : c.m.length ? 'MAGIC' : 'NORMAL'}\n${rare ? `Rare Charm\n${c.b}` : `${P ? af(P) + ' ' : ''}${c.b}${Q ? ' ' + af(Q) : ''}`}\nItem Level: ${Math.max(chB(c.b)[6], ...c.m.map(([g, t]) => CHM[g][3][t][0]))}\nQuality: ${c.q || 0}\nLevelReq: ${chLv(c)}\nImplicits: ${1 + fx.length}\n${chB(c.b)[1]}${fx.map(l => '\n' + l).join('')}${c.m.map(m => '\n' + chLn(m)).join('')}${c.c ? '\nCorrupted' : ''}`;
        })();
const chPob = () => {
  const o = {};
  for (let k = 1; k <= 6; k++)
    if (S.ch?.[k] !== undefined) {
      const c = chAt(k);
      o['Charm ' + k] = c && (c.b || chU(c.u)) ? chRaw(c) : '';
    }
  return { ...o, ...flPob() };
};
function chTr(c, t) {
  if (c.u) return tuA(chU(c.u)).replace('class="lk', 'class="btn');
  const Z = trS(),
    pc = Z.p / 100,
    off = S.trx?.[t] || [],
    F = c.m.filter(m => !off.includes(tkey(chLn(m)))).map(([g, , v]) => ({ id: `explicit.stat_${CHM[g][1]}`, value: { min: v < 1 ? v : Math.max(1, Math.floor(v * pc)) } })),
    P = trPr();
  return `<a class="btn" target="_blank" rel="noopener noreferrer" href="${esc(turl({ status: { option: Z.st }, filters: { ...trRty(F.length ? 'mg' : 'no'), ...P }, type: (Z.s === 'kr' && (c.b === 'Cleansing Charm' ? '정화의 호신부' : jbk(c.b))) || c.b, stats: [{ type: 'and', filters: F }] }))}">거래소</a>`;
}
const chGo = f => {
    if (IM) {
      HS.push(snap());
      if (HS.length > 30) HS.shift();
    }
    f();
    const t = $('t-gear').scrollTop,
      y = scrollY;
    save();
    draw1();
    $('t-gear').scrollTop = t;
    scrollTo(0, y);
  },
  chPut = (k, c) => {
    GD = '';
    guQ = chQ = '';
    chGo(() => {
      S.ch = { ...S.ch, [k]: c };
    });
  };
const chNew = b => ({ b: b || 'Thawing Charm', q: 0, m: [] }),
  chCl = c => ({ b: c.b, q: c.q || 0, m: c.m.map(z => [...z]), ...(c.c ? { c: 1 } : {}), ...(c.fx?.length ? { fx: [...c.fx] } : {}) });
function chFind() {
  const nz = t => t.toLowerCase().replace(/\s/g, ''),
    q = nz(chQ),
    L = D.U.filter(
      u =>
        u.sl === '호신부' &&
        !u.alt &&
        lvOk(u.l) &&
        (!q || nz(`${u.k || ''} ${u.n} ${u.bk || ''} ${u.b} ${u.m.map(i => D.S[i].join(' ')).join(' ')}`).includes(q))
    ).sort((a, b) => favCmp(a, b) || gn(a).localeCompare(gn(b), 'ko')),
    c = chAt(chK);
  guL = L.map(u => u.n);
  return {
    n: wnC(L.length, L.length),
    x: '',
    h:
      L.map(u => guRow(u, { on: c?.u === u.n, s: guEf(u), b: guBt(u, c?.u === u.n, `data-chu="${esc(u.n)}"`) })).join('') ||
      '<p class="dim">검색 결과가 없어요</p>'
  };
}
$('t-gear').addEventListener('click', e => {
  const b = e.target.closest('[data-chu]');
  if (!b) return;
  const u = b.dataset.chu;
  chPut(chK, { u });
  say(`${gn(chU(u))}: 호신부 ${chK}에 끼웠어요.`);
});
