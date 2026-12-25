// 착용 후 스탯: 지금 장비와 비교
function rbHead() {
  if (RB.fk) {
    const V9 = lvOf({ id: '', im: rbSlot().im });
    return `${V9 ? `<span><small>착용 레벨</small><b>${V9.w}</b></span>` : ''}<span class="fkn">${wpWhy(RB.slot, RB.kt)}</span>`;
  }
  const s = rbS(),
    o = rbSlot(),
    E2 = slotE(s, o),
    u = cUni(s),
    v = X ? rbWith(rbZ()) : 0,
    d = X ? v / Math.max(1, X.a.dps) - 1 : 0,
    c = (n, b, w, up) => `<span><small>${n}</small><b>${b}</b>${w ? ` <b class="${up ? 'up' : 'dn'}">${w}</b>` : ''}</span>`,
    sg = n => (Math.round(n) ? `${n > 0 ? '+' : '−'}${Math.abs(Math.round(n)).toLocaleString()}` : '');
  const a = RR0.solve({ ...r, E: E2 }, [{ nodes, slots: E2, uni: u }])[0],
    l0 = defOf().life,
    D1 = DFN({ ...r, E: E2 }, nodes, u, a),
    l1 = D1.life,
    z = RSV[0],
    RE = ['화염 저항', '냉기 저항', '번개 저항', '카오스 저항'],
    cp = (q, i) => Math.min(q.t[i], q.cap[i]),
    V9 = lvOf({ id: '', im: o.im });
  return (
    (X ? c('DPS', fm(v), Math.abs(d) >= 0.0005 ? pcD(d) : '', d > 0) : '') +
    c('생명력', l1.toLocaleString(), sg(l1 - l0), l1 > l0) +
    (D1.ward || defOf().ward ? c('룬 수호', D1.ward.toLocaleString(), sg(D1.ward - defOf().ward), D1.ward > defOf().ward) : '') +
    (V9 ? c('착용 레벨', V9.w, '') : '') +
    (IM ? RE.map((n, i) => c(n, `${cp(a, i)}%`, sg(cp(a, i) - cp(z, i)), cp(a, i) > cp(z, i))).join('') : '')
  );
}
// 수치가 들어가는 티어를 찾는다. 겹치면 지금 고른 티어를 지킨다
const inTier = (t, l) =>
  l.every((q, j) => {
    const n = numsOf(q).map(Math.abs);
    return toks(t[1][j]).every(
      (z, x) => n[x] >= Math.min(Math.abs(z.lo), Math.abs(z.hi)) - 1e-9 && n[x] <= Math.max(Math.abs(z.lo), Math.abs(z.hi)) + 1e-9
    );
  });
const tierAt = (a, l, k) => {
  if (k >= 0 && a.t[k] && inTier(a.t[k], l)) return k;
  for (let i = a.t.length - 1; i >= 0; i--) if (inTier(a.t[i], l)) return i;
  return -1;
};
const rbDef = a => {
    let k = 0;
    a.t.forEach((t, i) => {
      if (t[0] <= S.lv) k = i;
    });
    return k;
  },
  rbSt = a => RB.v[a.i] || (RB.v[a.i] = { k: rbDef(a), l: a.t[rbDef(a)][1].map(midl) });
// 옵션 한 줄에서 고칠 수 있는 숫자마다 이름, 범위, 값을 만든다
function rbFld(a, k, l) {
  const O = [];
  l.forEach((q, j) => {
    const V = numsOf(q),
      A1 = a ? a.t.map(t => toks(t[1][j])) : [],
      F = V.map((v, x) => x).filter(x => !a || A1.some(t => t[x] && (t[x].r || t[x].lo !== A1[0][x].lo))),
      h = koL(q),
      pr = F.length === 2 && V.length === 2;
    const nm =
      V.length === 1
        ? lbN(h)
        : pr
          ? h
              .replace(/\s*[+-]?[\d.]+(?:~| to )[+-]?[\d.]+%?/, S.lang === 'en' ? ' # to #' : '')
              .replace(/\s+/g, ' ')
              .trim()
          : h;
    if (!F.length) O.push({ nm: h, j, x: -1 });
    F.forEach((x, y) => {
      const t = a && k >= 0 ? A1[k][x] : null,
        pc = new RegExp('^(?:[^\\d]*[\\d.]+){' + (x + 1) + '}%').test(q);
      O.push({
        nm: pr ? (y ? `${nm} 최대` : `${nm} 최소`) : F.length > 1 && y ? '' : nm,
        j,
        x,
        v: Math.abs(V[x]),
        rg: t ? rgT(Math.min(Math.abs(t.lo), Math.abs(t.hi)), Math.max(Math.abs(t.lo), Math.abs(t.hi))) + (pc ? '%' : '') : '',
        pc
      });
    });
  });
  return O;
}
const lbN = h => {
  if (S.lang === 'en') return h.replace(/\d+(?:\.\d+)?/, '#');
  const q = lbl(h, 1);
  return q !== h ? q : h.replace(/[+-]?\d+(?:\.\d+)?/, 'N');
};
const rbA = () => affs(RB.b),
  rbC = () => affs(RB.b, 1);
const SUN = {
    Armour: '방어도',
    Evasion: '회피',
    'Energy Shield': '에너지 보호막',
    'Armour/Evasion': '방어도 / 회피',
    'Armour/Energy Shield': '방어도 / 에너지 보호막',
    'Evasion/Energy Shield': '회피 / 에너지 보호막',
    'Armour/Evasion/Energy Shield': '방어도 / 회피 / 에너지 보호막',
    '': '속성 없음'
  },
  SUO = Object.keys(SUN);
// 부위에 맞는 베이스를 기본 속성별로 나눈다. 레벨 높은 순
const RFX = /^(Runeforged|Runemastered|Runefather's) /,
  plB = n => (KOI.B[n.replace(RFX, '')] ? n.replace(RFX, '') : n);
const rbBG = s => {
  const G = {};
  for (const n in KOI.B)
    if (
      AF.B[n] &&
      !RFX.test(n) &&
      (n === RB.b || /[가-힣]/.test(KOI.B[n][0])) &&
      (n === RB.b || lvOk(KOI.B[n][2])) &&
      bfit(n, rkey(s.og || s))
    ) {
      const su = KOI.B[n][1].split('|')[1] || '';
      (G[su] = G[su] || []).push(n);
    }
  for (const k in G) G[k].sort((a, b) => KOI.B[b][2] - KOI.B[a][2]);
  return G;
};
