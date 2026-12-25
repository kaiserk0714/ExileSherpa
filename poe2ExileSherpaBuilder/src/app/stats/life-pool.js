// ---- 부위마다 어떤 생존 옵션이 필요한지: 생명력만 보지 않고 실제로 버티는 양을 계산해서 정한다
const PL0 = {
  Helmet: [110, 60, 120],
  'Body Armour': [150, 75, 0],
  Gloves: [100, 45, 90],
  Boots: [100, 45, 90],
  Amulet: [80, 60, 130],
  'Ring 1': [80, 45, 120],
  'Ring 2': [80, 45, 120],
  Belt: [140, 0, 90]
};
const PLN = [
    ['to maximum Life', '최대 생명력', '생명력'],
    ['to maximum Energy Shield', '에너지 보호막 최대치', '에너지 보호막'],
    ['to maximum Mana', '마나 최대치', '마나']
  ],
  plM = (k, v) => [`+${v} ${PLN[k][0]}`, `${PLN[k][1]} +${v}`],
  PLR = /maximum life|energy shield|\bmana\b|armour|evasion|taken from mana|block/i;
const ciOn = L =>
  L.some(i => E.N.get(i)?.n === 'Chaos Inoculation') ||
  r.E.some(s => (s.im ? s.im.lines : []).some(l => /^(allocates )?chaos inoculation$/i.test(l))) ||
  Object.values(WU).some(u => E.effects(u).some(f => f.ty === 'key' && f.key.n === 'Chaos Inoculation'));
// 옵션 줄을 바꿔 끼웠을 때의 생존력
const plRun = (s, f) =>
  K.surv.run(
    {
      ...r,
      E: r.E.map(z =>
        z !== s ? z : z.im ? { ...z, im: { ...z.im, lines: f(z.im.lines) } } : { ...z, mods: f(z.mods.map(m => m[0])).map(l => [l, l]) }
      )
    },
    nodes,
    WU
  );
// 보호막은 보호막이 있는 방어구와 목걸이·반지에만 붙는다
const plOk = (s, k, base) => {
  const v = PL0[s.id]?.[k];
  if (!v) return 0;
  if (k === 1 && /^(Helmet|Body|Gloves|Boots)/.test(s.id) && !((D.DF[base] || [])[2] > 0)) return 0;
  return v;
};
function plBest(s, base, strip) {
  const b0 = plRun(s, L => (strip ? L.filter(l => !strip.test(l)) : L));
  return [0, 1, 2]
    .map(k => {
      const v = k === 0 && r.P.ci ? 0 : plOk(s, k, base);
      return { k, v, g: v ? plRun(s, L => [...(strip ? L.filter(l => !strip.test(l)) : L), plM(k, v)[0]]) / b0 - 1 : 0 };
    })
    .sort((a, b) => b.g - a.g);
}
// 추천 희귀 장비의 생명력 줄을 이 빌드에 맞는 것으로 바꾼다
function plTune() {
  r.P.ci = ciOn(nodes);
  if (!K.surv) return;
  const LF = /^\+\d+ to maximum (life|energy shield)$/i;
  for (const s of r.E)
    for (const t of [s, s.rec].filter(Boolean)) {
      if (!t.mods || !t.base || !PL0[s.id] || (t === s && s.im && !s.im.u)) continue;
      const i = t.mods.findIndex(m => LF.test(m[0]));
      if (i < 0) continue;
      const z = t.pl || (t.pl = t.mods[i]),
        q = { ...s, im: undefined, base: t.base, mods: t.mods.map((m, j) => (j === i ? z : m)) },
        k0 = r.E.indexOf(s);
      r.E[k0] = q;
      let B;
      try {
        B = plBest(q, t.base[0], LF);
      } finally {
        r.E[k0] = s;
      }
      const has = t.mods.some((m, j) => j !== i && / to maximum mana$/i.test(m[0])),
        L = B.filter(b => b.v && !(b.k === 2 && has)),
        lf = L.find(b => b.k === 0),
        top = L[0];
      if (!top) continue;
      const pick = lf && top.g < lf.g * 1.15 ? lf : top;
      t.mods = t.mods.map((m, j) => (j === i ? (pick.k === 0 && /life/i.test(z[0]) ? z : plM(pick.k, pick.v)) : m));
    }
}
// 내 장비에서 생존에 거의 보탬이 안 되는 부위만 짚는다
function plWarn() {
  if (!IM || S.lv < 65) return [];
  const O = [];
  for (const s of r.E) {
    if (!PL0[s.id] || WU[s.id] || !s.im || s.im.u || s.im.rar === 'NONE') continue;
    const B = plBest(s, s.im.base),
      top = B[0];
    if (!top.v || top.g < 0.03) continue;
    /* 피해를 크게 올려 주는 부위는 생존 옵션이 없어도 된다 */ if (X && X.gain(q => q.n === '장비' && q.id === s.id)[0] >= 0.08) continue;
    const now = plRun(s, L => L),
      had = now / plRun(s, L => L.filter(l => !PLR.test(l))) - 1;
    if (had >= top.g * 0.4) continue;
    O.push({ t: 'gear', lv: 1, key: s.id, m: ['pool', top.k, top.v, top.g, had], f: null, g: 0, act: null });
  }
  return O;
}
// 지금 무엇으로 버티는지 한 줄
const plWhy = () => {
  const d = defOf();
  return r.P.ci
    ? '카오스 면역 키스톤이라 생명력은 1로 고정돼요. 생명력 옵션은 필요 없어요.'
    : d.mom >= 20
      ? `받는 피해의 ${Math.round(d.mom)}%를 마나가 대신 받아요. 마나로도 버티는 빌드라 생명력과 마나를 같이 계산했어요.`
      : d.es > d.life
        ? '에너지 보호막이 생명력보다 많은 빌드라 보호막 옵션이 더 효과적이에요.'
        : d.es > d.life * 0.3
          ? '생명력과 에너지 보호막을 같이 쓰는 빌드예요.'
          : '생명력으로 버티는 빌드예요.';
};
