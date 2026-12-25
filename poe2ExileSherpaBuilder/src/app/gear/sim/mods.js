// 특수한 방법으로만 붙는 옵션 종류. 1 심연, 2 에센스, 3 피의 제련, 4 타락 부여, 5 룬으로 열리는 옵션, 6 합금, 7 균열
const XK = ['', 'd', 'e', 'b', 'c', 'r', 'y', 'g'],
  XRN = {
    destruction: ["Thrud's Might", '파괴'],
    berserking: ["Vorana's Carnage", '광폭화'],
    marksman: ["Kolr's Hunt", '지정사수'],
    decay: ["Katla's Gloom", '부패'],
    soul: ["Medved's Tending", '영혼'],
    chronomancy: ["Uhtred's Sidereus", '시간술']
  };
// 자료에서 쓰는 장비 종류 이름
const bTy = b => {
  const [t, u] = (KOI?.B[b]?.[1] || '|').split('|');
  return t === 'Shield'
    ? { Armour: 'TowerShield', Evasion: 'Buckler', 'Armour/Evasion': 'Targe', 'Armour/Energy Shield': 'CrestShield' }[u] || ''
    : t === 'Staff' && u === 'Warstaff'
      ? 'Warstaff'
      : t === 'Trap'
        ? 'TrapTool'
        : t;
};
const XRT = { berserking: 'Helmet', marksman: 'Gloves', decay: 'Gloves', soul: 'Body Armour', chronomancy: 'Boots' },
  xrOk = (k, t) =>
    XRT[k]
      ? XRT[k] === t
      : !!t && !/^(Helmet|Gloves|Body Armour|Boots|Ring|Amulet|Belt|Quiver|Focus|TowerShield|Buckler|Targe|CrestShield)$/.test(t);
// 그 베이스에 붙을 수 있는 옵션 묶음과 단계. c면 타락 부여 옵션만
const affM = new Map();
function affs(base, c) {
  const key = base + (c ? '|c' : ''),
    h = affM.get(key);
  if (h) return h;
  const T0 = new Set([...(AF.B[base] || []), 'default']),
    t0 = bTy(base),
    O = [];
  T0.delete('genesis_tree_caster');
  T0.delete('genesis_tree_minion');
  AF.G.forEach((g, i) => {
    const d = g[4] || 0;
    if ((d === 4) !== !!c || (g[5] && !g[5].includes(t0))) return;
    let T9 = T0;
    if (d === 5) {
      if (!xrOk(g[6], t0)) return;
      T9 = new Set([...T0, g[6]]);
    }
    const t = g[2].filter(t => {
      const w = AF.W[t[2]].find(w => T9.has(w[0]));
      return w && w[1] > 0;
    });
    if (t.length) O.push({ i, p: c ? undefined : g[1] === 'P', t, top: t[t.length - 1], d, src: g[6] || '' });
  });
  if (affM.size > 300) affM.clear();
  affM.set(key, O);
  return O;
}
let KSM = null;
const koS = l => {
    if (!KSM) {
      KSM = new Map();
      for (const z of D.S)
        if (z[1]) {
          const k = tkey(z[0]);
          if (!KSM.has(k)) KSM.set(k, z[1]);
        }
    }
    const k = KSM.get(tkey(l));
    return k ? fillT(k, numsOf(l)) : 0;
  },
  koX = l => {
    for (const [e, k] of AF?.K || KOI?.K || []) {
      const R = new RegExp(e.replace(/\(\[\\d\.\]\+\)/g, '(\\(?[\\d.]+(?:-[\\d.]+\\))?)'), 'i');
      if (R.test(l)) return l.replace(R, k);
    }
    return '';
  },
  koL = l => T(/^[\d.]+ Life Regeneration per second$/.test(l) ? `초당 생명력 ${parseFloat(l)} 재생` : koX(l) || IP.ko(l) || koS(l), l);
function rbRow(lines, A, base, noI) {
  const k = lines.map(tkey).join('/'),
    a = A.find(a => a.top[1].map(tkey).join('/') === k),
    im = !noI && (AF.I[base] || []).some(l => tkey(l) === k);
  return {
    l: lines,
    ty: im ? 'I' : a ? (a.p ? 'P' : 'S') : '',
    g: a ? a.i : -1,
    top: a ? a.top[1] : im ? AF.I[base].filter(l => tkey(l) === k) : null
  };
}
// src가 있으면 추천 장비의 옵션으로 채운다
function rbInit(s, src) {
  const old = src || !s.cu ? null : S.ri?.[s.id],
    o = src || s.og || s,
    im = o.im && !o.im.u ? o.im : null,
    nR = (l, i) => !/^[RC]$/.test(im.inf?.[i]?.g || ''),
    cur = old
      ? { b: old.b, q: old.q, l: old.l, x: old.x, ct: old.ct, an: old.an, c: old.c, cl: old.cl }
      : {
          b:
            o.base?.[0] && KOI.B[o.base[0]]
              ? o.base[0]
              : Object.keys(KOI.B)
                  .filter(n => AF.B[n] && !RFX.test(n) && /[가-힣]/.test(KOI.B[n][0]) && lvOk(KOI.B[n][2]) && bfit(n, rkey(s)))
                  .sort((a, b) => KOI.B[b][2] - KOI.B[a][2])[0],
          q: o.im?.qual ?? (/^(Ring|Amulet|Belt|Coin)/.test(s.id) ? 0 : 20),
          l: im
            ? im.lines.filter(nR)
            : [...(AF.I[o.base?.[0]] || []).map(midl), ...o.mods.map(m => m[0].replace(/^\+(\d.*level of all)/i, '+$1'))]
        };
  if (!old && im) {
    const C = im.lines.filter((l, i) => im.inf?.[i]?.g === 'C'),
      a = C.find(l => /^Allocates /.test(l));
    if (a) cur.an = a.slice(10);
    cur.cl = C.filter(l => l !== a);
    if (im.cat && CATT[im.cat[0]]) {
      cur.ct = im.cat[0];
      cur.q = im.cat[1];
    }
    if (im.cor) cur.c = cur.cl.length ? 'o' : 'n';
  }
  cur.b = plB(cur.b);
  const z0 = old && !SW2 && S.sn?.[s.id];
  if (z0 && z0.k === 'ri' && !cur.c && z0.c) cur.c = z0.n > skB(cur.b) ? 's' : 'n';
  // 두세 줄짜리 옵션은 수치까지 한 티어에 맞을 때만 묶는다. 합쳐져 나온 옵션은 원래대로 나눈다
  const A = affs(cur.b),
    L = [],
    sI = new Set(),
    IM0 = (AF.I[cur.b] || []).map(tkey),
    X9 = [],
    tag = (q, x) => {
      if (x) q.tg = x;
      else {
        const d = A.find(a => a.i === q.g)?.d;
        if (d) q.tg = XK[d];
      }
      L.push(q);
    };
  cur.l.forEach((l, i) => {
    const k = tkey(l);
    if (IM0.includes(k) && !sI.has(k)) {
      sI.add(k);
      tag(rbRow([l], A, cur.b, false), cur.x?.[i]);
    } else X9.push({ l, x: cur.x?.[i] || '' });
  });
  for (const c of grpL(A, X9, cur.b)) {
    const x = c.ix.map(i => X9[i].x).find(Boolean);
    for (const g of c.sp || c.G.map(z => (z.ix.length > 1 && !z.hit.v ? null : z.ix.map(i => X9[i].l)))) {
      for (const l of g ? [g] : c.ix.map(i => [X9[i].l])) {
        const k = l.map(tkey).join('/'),
          h = !c.sp && g && c.G[0].hit?.a,
          a = h || (l.length > 1 && A.find(a => a.top[1].map(tkey).join('/') === k));
        tag(a ? { l, ty: a.p ? 'P' : 'S', g: a.i, top: a.top[1], ...(l.length > 1 ? { k: tierAt(a, l, -1) } : {}) } : rbRow(l, A, cur.b, true), x);
      }
    }
  }
  RB = {
    slot: s.id,
    b: cur.b,
    q: cur.q,
    L,
    v: {},
    ct: cur.ct || '',
    an: cur.an || '',
    c: cur.c || 0,
    cl: null,
    cat: 1,
    set: SW2 ? 2 : 1,
    f: src ? !!src.im?.rfn : S.fg?.[s.id] && S.fg[s.id].k === (old ? 'ri' : itK(s)) ? S.fg[s.id].i >= 0 : !old && !!s.im?.rfn
  };
  if (cur.cl?.length) {
    const l = cur.cl.slice(0, 1),
      a = affs(cur.b, 1).find(a => tkey(a.top[1][0]) === tkey(l[0]));
    RB.cl = { l, g: a ? a.i : -1, k: a ? tierAt(a, l, -1) : -1 };
    RB.c = 'o';
  }
  if (!src && im && !s.cu) {
    RB.tm = {};
    im.lines.forEach((l, i) => {
      const t = im.inf?.[i]?.tg;
      if (t) RB.tm[l] = t;
    });
  } // 불러온 옵션의 분류(친화력 개수에 쓴다)
  if (!SW2 && RNS && !src && im) RB.xs = Math.max(0, rnCur(s).length - skB(cur.b)); // 불러온 장비에 이미 뚫려 있는 추가 소켓
  RB.rn =
    SW2 || !RNS
      ? []
      : rnCur(s)
          .filter(n => RNS.has(n))
          .slice(0, rbSk().n);
  rbCap(s);
}
// 룬 소켓 수: 갑옷과 양손 무기는 2, 나머지 무기와 방어구는 1. 마법봉, 지팡이, 셉터는 타락해도 소켓이 안 늘어난다
const skB = b => {
    const k = KOI.B[b]?.[1] || '';
    return rkOf({ id: '', key: k }).length ? (SK2.test(k.split('|')[0]) ? 2 : 1) : 0;
  },
  skUp = b => skB(b) > 0 && !/^(Wand|Sceptre)$/.test(bTy(b)) && bTy(b) !== 'Staff',
  rbSk = () => {
    const b = skB(RB.b);
    return { n: b + Math.max(RB.c === 's' ? 1 : 0, RB.xs || 0), b, mx: b, c: RB.c ? 1 : 0 };
  };
// 구간 레벨에 못 끼는 베이스와 못 붙는 티어를 낮춘다
function rbCap(s) {
  if (!GM || !RB) return 0;
  let n = 0;
  if (!lvOk(KOI.B[RB.b]?.[2])) {
    const G = Object.values(rbBG(s))
        .flat()
        .filter(b => lvOk(KOI.B[b][2])),
      k = KOI.B[RB.b][1],
      b = G.filter(b => KOI.B[b][1] === k)[0] || G.sort((a, b) => KOI.B[b][2] - KOI.B[a][2])[0];
    if (b) {
      RB.b = b;
      n++;
      const A = affs(b);
      RB.L = [...(AF.I[b] || []).map(l => rbRow([midl(l)], A, b)), ...RB.L.filter(z => z.ty !== 'I').map(z => rbRow(z.l, A, b, 1))];
    }
  }
  RB.L = RB.L.filter(z => {
    const a = rbA().find(a => a.i === z.g);
    if (!a || z.ty === 'I') return true;
    const k = tierAt(a, z.l, z.k ?? -1);
    let m = -1;
    a.t.forEach((t, i) => {
      if (lvOk(t[0])) m = i;
    });
    if (m < 0) {
      n++;
      return false;
    }
    if (k > m || k < 0) {
      z.k = m;
      z.l = a.t[m][1].map(midl);
      n++;
    }
    return true;
  });
  return n;
}
// 분열 f, 심연 d 표시를 옵션 줄 번호로 저장한다
const rbXo = L => {
    const x = {};
    let i = 0;
    for (const z of L) {
      if (z.tg) x[i] = z.tg;
      i += z.l.length;
    }
    return Object.keys(x).length ? x : undefined;
  },
  rbX = () => rbXo(RB.L),
  XTG = { f: '{fractured}', d: '{desecrated}', b: '{fractured}', e: '{crafted}', y: '{crafted}', m: '{crafted}' },
  rbLines = () => RB.L.flatMap(z => z.l),
  rbItem = z => {
    const B = KOI.B[z.b] || [0, '|', 0],
      [ty, su] = B[1].split('|'),
      ex = [...(z.an ? [`Allocates ${z.an}`] : []), ...(z.cl || [])],
      q = +z.q || 0,
      tg = i => (z.tg?.[i] ? `{tags:${z.tg[i]}}` : '');
    const lines = [...z.l, ...ex],
      inf = lines.map((l, i) => ({ i, src: l, raw: [l], g: i < z.l.length ? '' : 'C', tg: z.tg?.[i] || '', cs: z.cs?.[i] || 0 }));
    return {
      rar: z.mg ? 'MAGIC' : 'RARE',
      name: 'Custom',
      base: z.b,
      bk: B[0],
      key: B[1],
      ty,
      su,
      lv: B[2],
      qual: q,
      spv: ty === 'Sceptre' ? sceptreSpirit(lines) : 0,
      u: null,
      uq: false,
      lines,
      inf,
      xt: z.x,
      ct: z.ct,
      raw: `Rarity: ${z.mg ? 'MAGIC' : 'RARE\nCustom'}\n${z.b}\n${z.ct ? `Catalyst: ${z.ct}\nCatalystQuality: ${q}` : `Quality: ${q}`}\nImplicits: ${ex.length}\n${[...ex.map(l => '{enchant}' + l), ...z.l.map((l, i) => tg(i) + (XTG[z.x?.[i]] || '') + l)].join('\n')}${z.c ? '\nCorrupted' : ''}`
    };
  };
// 기폭제와 '속성 부여 규모 증가' 옵션이 각 옵션 수치를 몇 배로 만드는지. 줄마다 [배율, 태그]
const MGT = {
    Physical: 'physical',
    Fire: 'fire',
    Cold: 'cold',
    Lightning: 'lightning',
    Chaos: 'chaos',
    Mana: 'mana',
    'Elemental Damage': 'elemental_damage',
    Resistance: 'resistance',
    Speed: 'speed',
    Critical: 'critical'
  },
  MGR = /^\(?([\d.]+)(?:-[\d.]+\))?% increased Explicit (.+?) Modifier magnitudes$/i;
let TGM = null;
const tgL = l => {
  if (!TGM) {
    TGM = new Map();
    AF.G.forEach((g, i) => {
      if (g[2][0][1].length === 1 && AF.T?.[i]) {
        const k = tkey(g[2][0][1][0]);
        if (!TGM.has(k)) TGM.set(k, AF.T[i]);
      }
    });
  }
  return TGM.get(tkey(l)) || '';
};
function csOf(L, ct, q) {
  const M = L.flatMap(z => z.l)
      .map(l => l.match(MGR))
      .filter(Boolean)
      .map(m => [MGT[m[2]], +m[1]]),
    cs = {},
    tg = {};
  let i = 0;
  for (const z of L) {
    const t = (z.g >= 0 && AF.T?.[z.g]) || tgL(z.l[0]),
      S9 = t.split(',');
    let k = 1;
    if (ct && q && CATT[ct].some(c => S9.includes(c))) k *= 1 + q / 100;
    if (z.ty !== 'I' && !MGR.test(z.l[0])) {
      const a = M.reduce((x, [g, v]) => x + (S9.includes(g) ? v : 0), 0);
      k *= 1 + a / 100;
    }
    for (const l of z.l) {
      if (k > 1) cs[i] = +k.toFixed(4);
      if (t) tg[i] = t;
      i++;
    }
  }
  return { cs: Object.keys(cs).length ? cs : undefined, tg: ct && Object.keys(tg).length ? tg : undefined };
}
