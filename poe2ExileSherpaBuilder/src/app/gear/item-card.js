// ---- 누른 칸의 아이템을 설명창에 넣을 모양으로 정리한다
const gvLv = n => `<b class="${GM && !lvOk(n) ? 'dn' : ''}">${n}</b>`,
  gKT = b => {
    const [t, su] = (KOI?.B[b]?.[1] || '|').split('|');
    return t === 'Shield' && su === 'Evasion' ? '버클러' : UN[t.replace(' Hand ', ' Handed ')] || t;
  },
  GAR = ['방어도', '회피', '에너지 보호막'];
// 고유 주얼의 중복 사용 제한과 반경 (poe2db). 주얼은 착용 레벨, 능력치 요구가 없다
const jLim = n =>
  ({
    "Pale Sovereign's Demand": ['1개'],
    'Heart of the Well': ['1개'],
    'Prism of Belief': ['1개'],
    Megalomaniac: ['1개'],
    'From Nothing': ['1개', '작게'],
    'Against the Darkness': ['1개', '작게'],
    'Flesh Crucible': ['1개'],
    'Controlled Metamorphosis': ['1개', '매우 좁은 반경'],
    'Grand Spectrum': ['3개'],
    'Heroic Tragedy': ['역사적인 순간 1개', '매우 넓은 반경'],
    'Undying Hate': ['역사적인 순간 1개', '매우 넓은 반경'],
    'The Adorned': ['1개'],
    'Split Personality': ['1개'],
    Voices: ['1개']
  })[n];
const GFT = {
    w: ['물리 피해', '치명타 확률', '초당 공격 횟수', '무기 범위'],
    o: ['막기 확률', ...GAR, '룬 수호'],
    a: [...GAR, '룬 수호', '이동 속도 페널티'],
    c: ['효과', '지속시간', '충전 소모'],
    f: ['회복량', '회복 시간', '충전 소모'],
    n: []
  },
// 좁은 칸에서 라벨+수치가 겹치지 않도록 영어판에서만 짧게 쓰는 이름(한국어는 그대로)
  GFTD = { 'Physical damage': 'Phy.Dmg', 'Attacks per Second': 'Att.Per.Sec' },
  gFK = (k, b) =>
    k === 'Weapon 2'
      ? D.WB[b]
        ? 'w'
        : 'o'
      : k === 'Weapon 1'
        ? 'w'
        : /^(Helmet|Body|Gloves|Boots)/.test(k)
          ? 'a'
          : /^Charm/.test(k)
            ? 'c'
            : /^Flask/.test(k)
              ? 'f'
              : 'n';
// 옵션, 룬, 퀄리티를 넣은 실제 수치. [값, 베이스 값]
function gFin(s, u, im, b, K9) {
  const V = {},
    q = 1 + (im ? im.qual || 0 : 20) / 100,
    RF = rfOf(s, u),
    L = [
      ...(im
        ? im.lines.map((l, i) => (im.inf?.[i]?.cs ? mulL(midl(l), im.inf[i].cs) : l))
        : u
          ? u.m.map(i => D.S[i][0])
          : s.mods.map(m => m[0])),
      ...(im && im === s.im && !s.cu && !S.rn?.[s.id] ? [] : s.rn || s.rnx || [])
    ].map(l => midl(l).toLowerCase()),
    sum = re =>
      L.reduce((a, l) => {
        const m = l.match(re);
        return m ? a + +m[1] : a;
      }, 0),
    put = (k, v, v0) => {
      V[k] = [String(v), String(v) === String(v0) ? null : String(v0)];
    };
  if (K9 === 'w') {
    const w = RF?.w || D.WB[b];
    if (w) {
      const a = L.map(l => l.match(/^adds ([\d.]+) to ([\d.]+) physical damage$/)).filter(Boolean),
        m = (1 + sum(/^([\d.]+)% increased physical damage$/) / 100) * q,
        f = i => Math.round((w[0][i] + a.reduce((x, z) => x + +z[i + 1], 0)) * m);
      put('물리 피해', `${f(0)}~${f(1)}`, `${w[0][0]}~${w[0][1]}`);
      put(
        '치명타 확률',
        fmN((w[6] + sum(/^\+([\d.]+)% to critical hit chance$/)) * (1 + sum(/^([\d.]+)% increased critical hit chance$/) / 100)) + '%',
        w[6] + '%'
      );
      put('초당 공격 횟수', fmN(w[5] * (1 + sum(/^([\d.]+)% increased attack speed$/) / 100)), w[5]);
      const g = ITM?.B[b]?.g;
      if (g) put('무기 범위', fmN(g / 10) + 'm', fmN(g / 10) + 'm');
    }
    return V;
  }
  const d = D.DF[b];
  if (!d) return V;
  const d2 = RF?.d || d,
    nm = ['armour', 'evasion', 'energy shield'],
    inc = [0, 0, 0],
    fl = [sum(/^\+([\d.]+) to armour$/), sum(/^\+([\d.]+) to evasion rating$/), sum(/^\+([\d.]+) to maximum energy shield$/)];
  for (const l of L) {
    const m = l.match(
      /^([\d.]+)% increased ((?:armour|evasion rating|evasion|energy shield)(?:(?:, | and )(?:armour|evasion rating|evasion|energy shield))*)$/
    );
    if (m) for (const z of m[2].split(/, | and /)) inc[nm.indexOf(z.replace(' rating', ''))] += +m[1];
  }
  GAR.forEach((n, i) => {
    const v = Math.round((d2[i] + fl[i]) * (1 + inc[i] / 100) * q);
    if (v) put(n, v, d[i]);
  });
  if (K9 === 'o' && d[3])
    put(
      '막기 확률',
      Math.floor((d[3] + sum(/^\+([\d.]+)% to block chance$/)) * (1 + sum(/^([\d.]+)% increased block chance$/) / 100)) + '%',
      d[3] + '%'
    );
  if (RF?.wd) put('룬 수호', Math.round(RF.wd * q), RF.wd);
  if (d[4]) put('이동 속도 페널티', d[4] + '%', d[4] + '%');
  return V;
}
const gRoll = (z, t) => {
  const v = Math.abs(numsOf(z.l)[0]),
    q = t && t[0];
  if (!q || q.lo === q.hi) return 100;
  const a = Math.min(Math.abs(q.lo), Math.abs(q.hi)),
    b = Math.max(Math.abs(q.lo), Math.abs(q.hi));
  return Math.max(4, Math.min(100, Math.round(((v - a) / (b - a)) * 100)));
};
// 옵션 한 줄 { t 글, p 접두 1 접미 0, n 티어, of 티어 수, w 굴림 %, k 필수 열쇠, rg 범위 }
const gRw = (o, im) => ({
  x: xTg(o, im),
  t: o.L.map(z => {
    const k = im?.inf?.[z.i]?.cs;
    return k ? T(mulL(z.ko, k), mulL(z.l, k)) : T(z.ko, z.l);
  }).join(', '),
  bo: o.L.some(z => im?.inf?.[z.i]?.cs) ? 1 : 0,
  p: o.g === 'P' ? 1 : o.g === 'S' ? 0 : undefined,
  n: o.t?.n,
  of: o.t?.of,
  w: o.t ? gRoll(o.L[0], toks(o.t.t[1][0])) : 0,
  k: osK(o),
  rg: o.L.length === 1 ? (z => (z ? rgT(z.lo, z.hi) : ''))(toks(o.L[0].src || '').find(z => z.r && z.lo !== z.hi)) : ''
});
const gFill = R => {
    const P = R.filter(z => z.p === 1),
      Q = R.filter(z => z.p === 0),
      O = R.filter(z => z.p === undefined);
    while (P.length < 3) P.push({ p: 1, e: 1 });
    while (Q.length < 3) Q.push({ p: 0, e: 1 });
    return [...P, ...Q, ...O];
  },
  gFill1 = (R, a = 1) => {
    const f = p => {
      const L = R.filter(z => z.p === p);
      while (L.length < a) L.push({ p, e: 1 });
      return L;
    };
    return [...f(1), ...f(0), ...R.filter(z => z.p === undefined)];
  };
// 동전 이름: 접미 옵션이 나온 전직 노드 이름
const coNm = R => {
  const n = AF?.G[R.find(o => o.g === 'S')?.t?.a.i]?.[6];
  return (n && T(AF.CN[n] === n ? '' : AF.CN[n], n)) || '';
};
// 장비 칸
function gIt(k, s) {
  if (gNone(s)) return null;
  const u = uOf(s),
    im = imOf(s, u),
    b = u ? (im?.base && KOI?.B[im.base] ? im.base : u.b) : im?.base || s.base?.[0] || '',
    K9 = gFK(k, b),
    R0 = KOI && AF ? rowsOf(s) : [],
    mr = mirOf(s, u),
    lv = KOI && AF ? lvOf(s) : null,
    rq = ITM?.B[b]?.r || [0, 0, 0, 0],
    own = ownW(s, u),
    sk = KOI && RNS ? skInfo(s) : null,
    cur = sk ? rnCur(s) : [],
    nR = n => T(KOI?.R?.[n] || RNS?.get(n)?.[1], n);
  const rar = rqS(s, u),
    nm1 = u ? gn(u) : /^Coin/.test(k) ? coNm(R0) : im && s.im === im && !s.cu && im.name && im.name !== 'Custom' && im.name !== im.base ? rnm(im.name) : '',
    bnm = `${(z => (z ? (/^Runem/.test(z.n) ? '룬숙련' : '룬벼림') + ' ' : ''))(rfOf(s, u))}${u ? T(u.bk, u.b) : s.base ? bn(s.base) : b}`,
    I9 = u ? (AF?.I[u.b] || []).map(tkey) : [],
    isI = o => {
      if (o.g === 'I' || o.g === 'C') return true;
      if (!u) return false;
      if (im?.inf?.find(q => q.i === o.L[0].i)?.g === 'I' || /^Grants Skill/i.test(o.L[0].l)) return true;
      const j = I9.indexOf(tkey(o.L[0].src || o.L[0].l));
      if (j < 0) return false;
      I9.splice(j, 1);
      return true;
    },
    fxS = new Set(R0.filter(isI)),
    rF = rfOf(s, u),
    gn9 = new Set((rF?.g || []).map(tkey)),
    fx = R0.filter(o => fxS.has(o) && !o.L.every(z => gn9.has(tkey(z.src || z.l)))).map(o => ({
      ...gRw(o, im),
      x: '',
      ...(n => (n ? { t: `패시브 : ${nm(n)} 할당`, an: n } : {}))(isAn(o.L[0].l) && anNd(o.L[0].l.slice(10))),
      c: o.g === 'C' && !/^Allocates /.test(o.L[0].l) ? 1 : 0,
      i9: o.L[0].i
    })),
    rest = R0.filter(o => !fxS.has(o)),
    ql = own ? own.qual || 0 : s.cu ? im.qual : D.WB[b] || D.DF[b] ? 20 : 0;
  // 추천 희귀 장비: 계산에 넣는 베이스 고정 옵션(engine baseImp)을 카드에도 적는다
  if (KOI && !u && !im && !s.imu)
    for (const l of baseImp(D, s.base?.[0])) {
      const m = l.match(/\((-?[\d.]+)-(-?[\d.]+)\)/);
      fx.push({ t: koL(midl(l)), x: '', rg: m ? rgT(+m[1], +m[2]) : '' });
    }
  for (const l of rF?.x || []) fx.push({ t: koL(l), f: 1, x: '' });
  const rows = mr ? mirL(mr).map(t => ({ t })) : rest.map(o => gRw(o, im)),
    c = corOf(s);
  return {
    rar,
    u,
    b,
    ct: im?.ct || (im?.cat ? Object.keys(CATT).find(k => CATT[k] === im.cat[0]) : ''),
    n1: nm1 || bnm,
    n2: nm1 ? bnm : { ra: s.cu || GM ? '희귀' : mineS(s) ? '희귀' : '추천 희귀', mg: '마법', no: '일반', u: '고유' }[rar] || '',
    ty: gKT(b),
    ql,
    st: gFin(s, u, im, b, K9),
    K9,
    il: lv?.i ? lvIt(lv) : '',
    lv: Math.max(lv?.w || 1, rF && !rF.own ? rF.lv || 1 : 1),
    rq: rF?.rq ? [0, ...rF.rq.map((v, i) => v + (i === 2 && rF.x.some(l => /^\+250 Intelligence Req/.test(l)) ? 250 : 0))] : rq,
    fx,
    rn: sk
      ? Array.from({ length: Math.max(sk.n, cur.length) }, (_, i) =>
          cur[i] ? { t: nR(cur[i]), d: rnL(cur[i], rkOf(s)).map(koL).join(', ') } : { e: 1 }
        )
      : [],
    rows: u || mr ? rows : /^Coin/.test(k) ? gFill1(rows) : gFill(rows),
    cor: c,
    f: 0,
    mr: mr ? sn(mr) : '',
    wj: im?.wj
  };
}
function gCh(k, c0) {
  const c = c0 || chAt(k);
  if (!c || (c.u && !chU(c.u)) || (!c.u && !chB(c.b))) return null;
  const u = c.u && chU(c.u),
    b = chB(u ? u.b : c.b),
    v = u ? null : chCal(c),
    R = chTx(c);
  return {
    rar: u ? 'u' : c.m.length > 2 ? 'ra' : c.m.length ? 'mg' : 'no',
    u: u || null,
    b: b[0],
    n1: u ? gn(u) : chBn(c.b),
    n2: u ? T(u.bk, u.b) : c.m.length > 2 ? '희귀' : c.m.length ? '마법' : '일반',
    ty: '호신부',
    ql: c.q || c.im?.qual || 0,
    st: Object.fromEntries([
      ['효과', [T(b[8], b[5]), null]],
      ['지속시간', [`${v ? v.d : b[2]}초`, v && v.d !== b[2] ? `${b[2]}초` : null]],
      ['충전 소모', [`${v ? v.us : b[3]} / ${v ? v.mx : b[4]}`, v && (v.us !== b[3] || v.mx !== b[4]) ? `${b[3]} / ${b[4]}` : null]]
    ]),
    K9: 'c',
    cor: c.c ? 1 : 0,
    il: u ? '' : `${Math.max(b[6], ...c.m.map(([g, t]) => CHM[g][3][t][0]))} 이상`,
    lv: u ? Math.max(1, u.l) : chLv(c),
    rq: [0, 0, 0, 0],
    fx: [{ t: T(b[7], b[1]) }, ...(u ? [] : (c.fx || []).map(l => ({ t: koL(l) || l })))],
    rn: [],
    rows: u
      ? R.filter(t => t !== T(b[7], b[1])).map(t => ({ t, k: tkey(t) }))
      : gFill1(
          c.m.map(m => ({
            t: chKo(m),
            p: CHM[m[0]][0] === 'P' ? 1 : 0,
            n: CHM[m[0]][3].length - m[1],
            of: CHM[m[0]][3].length,
            w: gRoll({ l: String(m[2]) }, [(z => ({ lo: z[0], hi: z[1] || z[0] }))(chR(m[0], m[1]))]),
            k: tkey(chLn(m))
          }))
        )
  };
}
function gFl(k, c0) {
  const c = ITM && (c0 || flAt(k));
  if (!c) return null;
  const u = flUn(c),
    b = u ? u.b : c.b,
    v = flCal(c),
    f = v?.b;
  if (!v) return null;
  const L = u ? (c.im ? c.im.lines.map(koL) : u.m.map(i => jrg(T(D.S[i][1], D.S[i][0])))) : [];
  return {
    rar: u ? 'u' : c.m.length ? 'mg' : 'no',
    u,
    b,
    n1: u ? gn(u) : flNm(c),
    n2: u ? T(u.bk, u.b) : c.rec ? '이 레벨에 쓰는 플라스크' : c.m.length ? '마법' : '일반',
    ty: gKn('Flask ' + k),
    ql: c.q || c.im?.qual || 0,
    st: Object.fromEntries([
      ['회복량', [v.am, v.am === (f[0] || f[1]) ? null : f[0] || f[1]]],
      ['회복 시간', [v.d ? `${v.d}초` : '즉시', v.d === f[2] ? null : `${f[2]}초`]],
      ['충전 소모', [`${v.us} / ${v.mx}`, v.us === f[3] && v.mx === f[4] ? null : `${f[3]} / ${f[4]}`]]
    ]),
    K9: 'f',
    cor: c.c ? 1 : 0,
    il: '',
    lv: Math.max(1, flRq(c)),
    rq: [0, 0, 0, 0],
    fx: [],
    rn: [],
    rows: u
      ? L.map(t => ({ t, k: tkey(t) }))
      : gFill1(
          c.m.map(m => ({
            t: flKo(m),
            p: ITM.F[m[0]][0] === 'P' ? 1 : 0,
            n: ITM.F[m[0]][4].length - m[1],
            of: ITM.F[m[0]][4].length,
            w: gRoll({ l: String(m[2]) }, [(z => ({ lo: z[0], hi: z[1] || z[0] }))(flR(m[0], m[1]))]),
            k: tkey(flLn(m)[0])
          }))
        )
  };
}
function gJw(J) {
  if (!J) return null;
  const u = jU(J),
    h = J.u === HW,
    R =
      JD && (!u || h)
        ? jSeg(J).map(({ i, ix, o }) => {
            const l = ix.map(z => J.l[z]),
              k = J.cs?.[i] || 0;
            return {
              t: l.map(q => jko(jmL(q, k))).join(', '),
              p: o ? (o.p ? 1 : 0) : undefined,
              // 주얼 옵션은 PoB(ModJewel)에서 옵션마다 티어가 하나뿐이라 T1이다
              ...(o ? { n: 1, of: 1 } : {}),
              x: J.x?.[i] || '',
              bo: k > 1 ? 1 : 0,
              w: o ? gRoll({ l: l[0] }, toks(o.l[0])) : 0,
              rg: '',
              k: tkey(l[0])
            };
          })
        : J.l.map(l => ({ t: jko(l), k: tkey(l) }));
  const side = p => {
    const L = R.filter(z => z.p === p),
      m = 2 + (J.l.some(l => l === `+1 ${p ? 'Prefix' : 'Suffix'} Modifier allowed`) ? 1 : 0) + (J.c === (p ? 'p' : 's') ? 1 : 0);
    while (L.length < m) L.push({ p, e: 1 });
    return L;
  };
  return {
    rar: jcl(J),
    u,
    b: u ? u.b : J.b,
    n1: u ? gn(u) : J.n || jbn(J.b),
    n2: u ? T(u.bk, u.b) : J.n && J.n !== jbn(J.b) ? jbn(J.b) : J.mg ? '마법' : '희귀',
    ty: T('주얼', 'Jewel'),
    ql: J.ct ? J.q || 0 : 0,
    ct: J.ct,
    rad: !u && jRad(J.b) ? jRadN(J) : '',
    st: {},
    K9: 'n',
    cor: J.c ? 1 : 0,
    il: '',
    lv: u ? Math.max(1, u.l) : 1,
    rq: [0, 0, 0, 0],
    fx: (J.cl || []).map(l => ({ t: jko(l), c: 1 })),
    rn: [],
    rows: u && !h ? R : [...side(1), ...side(0), ...R.filter(z => z.p === undefined)]
  };
}

const trxBox = (id, k, on) =>
  `<input type="checkbox" class="trx" data-s="${esc(id)}" data-trx="${esc(k)}"${on ? ' checked' : ''} aria-label="거래소 검색에 넣기" title="거래소 검색에 넣기">`;

// ---- 설명창: 항목 자리는 부위마다 정해져 있고, 값이 없으면 -
function gCard(k, z, o = {}) {
  const jw9 = k === 'Jewel' || k === 'Phyl',
    nd = '<span class="no">-</span>',
    K9 = z ? z.K9 : gFK(k, ''),
    id = o.id || k,
    L = [
      ...GFT[K9].map(n => [n, z?.st[n]]),
      ...(jw9 && z?.u ? (q => (q ? [['중복 사용 제한', [q[0]]], ...(q[1] ? [['반경', [q[1]]]] : [])] : []))(jLim(z.u.n)) : []),
      ...(z?.rad ? [['반경', [z.rad]]] : [])
    ],
    rq = z
      ? [z.lv > 1 ? `레벨 ${gvLv(z.lv)}` : '', ...['힘', '민첩', '지능'].map((n, i) => (z.rq[i + 1] ? `<b>${z.rq[i + 1]}</b> ${n}` : ''))]
          .filter(Boolean)
          .join(', ')
      : '';
  const pin = (y, st) => (!GM || o.noPin || y.e || !y.k ? '<span></span>' : osB({ id }, y.k) || '<span></span>'),
    rw = y => {
      const on = GM && y.k && S.os?.[id]?.includes(y.k),
        tx = o.trx && !y.e && y.k && (y.p === 0 || y.p === 1),
        off = tx && S.trx?.[o.trx]?.includes(y.k);
      return `<div class="gv-ln${on ? ' q' : ''}${off ? ' trx0' : ''}${y.x ? ' x' + y.x : ''}"><span class="gv-tt ${y.p === 1 ? 'tp1' : y.p === 0 ? 'tp0' : ''}"${y.n ? ` title="T${y.n} [T1~T${y.of}], T1이 가장 높은 티어"` : ''}>${y.n ? `T${y.n}` : ''}${y.w ? `<i><s style="width:${y.w}%"></s></i>` : ''}</span><span class="gv-mt${y.e ? ' no' : y.bo ? ' bo' : ''}${y.t && y.t.length > 30 ? ' sm' : ''}">${y.e ? (y.p ? '빈 접두' : '빈 접미') : xBd(y.x) + esc(y.t)}${y.rg ? ` <small class="dim">[${y.rg}]</small>` : ''}</span>${tx ? `<span class="trw">${GM && !o.noPin ? osB({ id }, y.k) : ''}${trxBox(o.trx, y.k, !off)}</span>` : pin(y)}</div>`;
    };
  const R = z
      ? [...z.rows]
      : k.startsWith('Charm') || k.startsWith('Flask')
        ? gFill1([])
        : k === 'Jewel' || k === 'Phyl'
          ? gFill1([], 2)
          : gFill([]),
    AF9 = R.some(y => y.p !== undefined),
    sec = (t, p, c) => {
      const L = R.filter(y => y.p === p);
      return L.length
        ? `<section class="gv-af ${c}"><h4><span>${t}</span><b>${L.filter(y => !y.e).length} / ${L.length}</b></h4>${L.map(rw).join('')}</section>`
        : '';
    },
    xs = new Set(R.map(y => y.x)),
    fx = z ? z.fx : [],
    rn = z ? z.rn : [];
  if (z) return gCardN(z, o, { L, rq, R, rw, xs, fx, rn, AF9 });
  return `<article class="gv-card g-${z ? z.rar : 'em'}${xs.has('f') ? ' fr' : ''}${xs.has('d') ? ' ab' : ''}"><header class="gv-ct"><span class="gv-im">${z ? gPic(z.u, z.b, '') : ''}</span><div><b>${z ? esc(z.n1) : '비어 있음'}</b><b>${z ? esc(z.n2) : esc(gKn(k) === 'Jewel' ? '주얼' : gKn(k))}</b></div></header>
  <div class="gv-cs" style="--n:${jw9 ? L.length + 1 : GFT[K9].length + 3}"><p class="dim">${z ? esc(z.ty) : '-'}${z?.f ? ', 룬벼림' : ''}${z?.cor ? ` <span class="gv-cor">${z.cor === 2 ? '더블 타락' : '타락함'}</span>` : ''}</p>${jw9 && !z?.ql ? '' : `<p><span class="dim">퀄리티:</span> ${z?.ql ? `<b class="bl">+${z.ql}%</b>` : nd}</p>`}${L.map(([n, v]) => `<p><span class="dim">${n}:</span> ${v ? `<b class="${v[1] ? 'bl' : ''}">${esc(String(v[0]))}</b>${v[1] ? ` <small class="dim">(베이스 ${esc(String(v[1]))})</small>` : ''}` : nd}</p>`).join('')}${jw9 && !z?.il ? '' : `<p><span class="dim">아이템 레벨:</span> ${z?.il ? `<b>${z.il}</b>` : nd}</p>`}</div><hr>
  <p class="gv-rq"><span class="dim">요구 사항:</span> ${rq || (jw9 && z ? '<span class="no">없음</span>' : nd)}</p><hr>
  <div class="gv-ca"><section class="gv-af afi"><h4><span>고정 옵션</span></h4>${fx.length ? fx.map(y => `<div class="gv-ln"><span class="gv-tt"></span><span class="gv-mt${y.t.length > 30 ? ' sm' : ''}${y.c ? ' gv-cor' : ''}">${y.c ? '<em class="gv-tg c">타락</em> ' : y.f ? '<em class="gv-tg r">룬벼림</em> ' : ''}${esc(y.t)}${y.rg ? ` <small class="dim">[${y.rg}]</small>` : ''}</span><span></span></div>`).join('') : '<div class="gv-ln"><span></span><span class="gv-mt no">없음</span><span></span></div>'}</section>${rn.length ? `<section class="gv-af afr"><h4><span>룬 소켓</span><b>${rn.length}개</b></h4>${rn.map(y => `<div class="gv-ln"><span class="gv-tt"></span><span class="gv-mt${y.e ? ' no' : ''}"${y.d ? ` title="${esc(y.t)}"` : ''}>${y.e ? '빈 룬 소켓' : esc(y.d || y.t)}</span>${o.rune ? `<button class="stb" data-gv="rune">${y.e ? '룬 넣기' : '바꾸기'}</button>` : '<span></span>'}</div>`).join('')}</section>` : ''}
  ${z?.mr ? `<p class="dim">${esc(z.mr)}에서 투영한 옵션</p>` : ''}${sec('접두', 1, 'afp')}${sec('접미', 0, 'afs')}${(L => (L.length ? (AF9 ? `<section class="gv-af"><h4><span>기타 옵션</span></h4>${L.map(rw).join('')}</section>` : `<section class="gv-af afu"><h4><span>${z?.u ? '고유 옵션' : '옵션'}</span><b>${L.length}개</b></h4>${L.map(rw).join('')}</section>`) : ''))(R.filter(y => y.p === undefined))}</div></article>`;
}
