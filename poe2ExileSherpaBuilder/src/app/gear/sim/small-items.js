// ---- 플라스크, 호신부, 희귀 주얼 시뮬레이션: 장비 시뮬레이션과 같은 틀. SZ: 지금 만드는 것
let SZ = null;
const JTL = ['Time-Lost Ruby', 'Time-Lost Emerald', 'Time-Lost Sapphire', 'Time-Lost Diamond'],
  JBT = { Ruby: 1, Emerald: 2, Sapphire: 4, Diamond: 8 },
  jRad = b => /^Time-Lost /.test(b),
  jBit = b => JBT[b.replace('Time-Lost ', '')] || 0;
// 베이스에 붙을 수 있는 주얼 옵션. 옵션 모양: { m 원본, p 접두, l 문구, d 종류, tg 태그, ro 역할 }
let jAM = null;
const jAll = () => {
    if (!jAM || jAM.J !== JD)
      jAM = {
        J: JD,
        L: [
          ...JD.M.map((m, i) => ({
            m,
            p: m[0] === 'P',
            l: m[1],
            d: 0,
            rd: 0,
            bt: m[2] | 8,
            tg: JD.T?.[i] || '',
            ro: '',
            id: m[4][0] ? `explicit.stat_${m[4][0]}` : 0
          })),
          ...(JD.X || []).map(m => ({
            m,
            p: m[0] === 'P',
            c: m[0] === 'C',
            l: m[1],
            d: m[5],
            rd: m[6],
            bt: m[2],
            tg: m[7],
            ro: m[8],
            id: m[4][0]
          }))
        ].map((o, i) => ({ ...o, i }))
      };
    return jAM.L;
  },
  jFit = (o, b) => !!(o.bt & jBit(b)) && (o.rd === 2 || !!o.rd === jRad(b));
// 저장된 주얼의 옵션 줄을 옵션 단위로 나눈다. 두 줄짜리와 수치가 맞는 쪽을 먼저 고른다
const jIn = (o, l) =>
  l.every((q, j) => {
    const n = numsOf(q).map(Math.abs);
    return toks(o.l[j]).every((z, x) => n[x] >= Math.abs(z.lo) - 1e-9 && n[x] <= Math.abs(z.hi) + 1e-9);
  });
function jSeg(J) {
  const O = [],
    on = new Set(),
    K0 = J.l.map(tkey),
    // 묶음 옵션의 줄 번호. 줄이 떨어져 있어도 찾고, 하나라도 없으면 null
    ixOf = (L, i, f = (l, k) => tkey(l) === k) => {
      const ix = [];
      for (const l of L) {
        const ok = j => j < K0.length && !on.has(j) && !ix.includes(j) && f(l, K0[j]),
          j = ix.length || !ok(i) ? (ix.length && ok(ix.at(-1) + 1) ? ix.at(-1) + 1 : K0.findIndex((_, x) => ok(x))) : i;
        if (j < 0) return null;
        ix.push(j);
      }
      return ix.includes(i) ? ix : null;
    };
  if (J.u === HW) {
    for (let i = 0; i < J.l.length;) {
      if (on.has(i)) {
        i++;
        continue;
      }
      const m = jFind(J.l[i], 1, J.b),
        ix = (m && ixOf(m[1], i)) || [i];
      ix.forEach(z => on.add(z));
      O.push({ i, ix, o: m ? { m, p: m[0] === 'P', l: m[1], d: 0, id: m[4][0] ? `desecrated.stat_${m[4][0]}` : 0 } : null });
      i++;
    }
    return O;
  }
  const A = jAll().filter(o => !o.c && jFit(o, J.b)),
    rd = jRad(J.b);
  for (let i = 0; i < J.l.length; i++) {
    if (on.has(i)) continue;
    let b = null,
      bx = [i],
      v = -1;
    for (const o of A) {
      const n = o.l.length,
        ix = ixOf(o.l, i, (l, k) => tkey(l) === k || (rd && tkey(jIL(l)) === k));
      if (!ix) continue;
      const fit = jIn(
          o,
          ix.map(z => J.l[z])
        ),
        tg = o.d && ix.some(z => J.x?.[z] === jXk(o.d));
      // 떨어진 줄은 심연 표시가 있거나, 옵션 줄이 4개를 넘어 묶음이 확실할 때만 묶는다
      if (n > 1 && ix.some((z, x) => z !== i + x) && !(fit && (tg || J.l.length > 4))) continue;
      const w = (fit ? 10 : 0) + n + (tg ? 5 : 0);
      if (w > v) {
        v = w;
        b = o;
        bx = ix;
      }
    }
    bx.forEach(z => on.add(z));
    O.push({ i, ix: bx, o: b });
  }
  return O;
}
const jXk = d => (d === 1 ? 'd' : d === 2 ? 'm' : ''),
  jmL = (l, k) =>
    k > 1
      ? l.replace(/\d+(?:\.\d+)?/g, v => {
          const d = (v.split('.')[1] || '').length,
            e = 10 ** d;
          return (Math.floor(v * k * e + 0.001) / e).toFixed(d);
        })
      : l,
  jEff = J => [...J.l.map((l, i) => jmL(l, J.cs?.[i])), ...(J.cl || [])];
// 반경 옵션은 '반경 내 … 패시브 스킬이' 부분을 떼고 짧게 보여 준다
const JRX = /^(Small|Notable) Passive Skills in Radius also grant /,
  jIL = l => l.replace(JRX, ''),
  jRS = l => {
    const m = l.match(JRX);
    return m ? `<small>${m[1] === 'Small' ? '반경 내 소형 패시브 스킬에 부여' : '반경 내 주요 패시브 스킬에 부여'}</small>` : '';
  },
  jRadE = J => J.l.map(l => l.match(/^Upgrades Radius to (.+)$/)).find(Boolean)?.[1] || 'Small',
  jRadN = J => ({ Small: '소형', Medium: '중형', Large: '대형' })[jRadE(J)] || '소형';

// 만들어 둔 플라스크와 호신부 (이 컴퓨터의 브라우저)
let fcM = null;
const fcG = () => {
    if (fcM) return fcM;
    try {
      const q = JSON.parse(localStorage.getItem('poe2fc') || '{}');
      return q && typeof q === 'object' ? q : {};
    } catch (e) {
      return {};
    }
  },
  fcP = q => {
    try {
      localStorage.setItem('poe2fc', JSON.stringify(q));
      fcM = null;
    } catch (e) {
      fcM = q;
    }
  },
  fcK = k => (k.startsWith('Charm') ? 'ch' : k === 'Flask 1' ? 'f1' : 'f2');
const fcL = k =>
    (Array.isArray(fcG()[fcK(k)]) ? fcG()[fcK(k)] : [])
      .map((c, i) => [c, i])
      .filter(
        ([c]) =>
          c &&
          Array.isArray(c.m) &&
          (k.startsWith('Charm') ? chB(c.b) && c.m.every(z => CHM[z[0]]?.[3][z[1]]) : ITM?.B[c.b] && c.m.every(z => ITM.F[z[0]]?.[4][z[1]]))
      ),
  fcH = k => {
    const L = fcL(k),
      f = !k.startsWith('Charm');
    return L.length
      ? `<div class="gv-rc sv"><small class="dim">만들어 둔 ${f ? '플라스크' : '호신부'} ${L.length}개</small>${L.map(([c, i]) => `<div><b class="${c.m.length ? 'mg' : ''}">${esc(f ? flNm(c) : chBn(c.b))}</b><small>${c.m.map(m => esc(f ? flKo(m) : chKo(m))).join('<br>')}</small><span><button class="btn" data-fcw="${i}">착용</button> <button class="btn" data-fcx="${i}">삭제</button></span></div>`).join('')}</div>`
      : '';
  };

// 옵션을 고르는 고유 주얼: 우물의 심장(접두 2, 접미 2), 믿음의 분광기(스킬 1개), 창백한 군주의 요구(친화력 2~3개)
const szU = u => SZ.u === u,
  szAf = ['lesser', 'moderate', 'greater'],
  hwO = m => ({ m, p: m[0] === 'P', l: m[1], d: 0, tg: '', ro: 'u', id: m[4][0] ? `desecrated.stat_${m[4][0]}` : 0 }),
  pbO = g => ({ g, p: true, l: [`+(1-3) to Level of all ${g} Skills`], d: 0, tg: '', ro: 'u', id: 0 }),
  pbG = l => (l || '').match(/^\+\d to Level of all (.+) Skills$/)?.[1];
function szUq(J, o = {}) {
  const cl = J.cl?.length ? { l: J.cl.slice(0, 1), o: jAll().find(o => o.c && tkey(o.l[0]) === tkey(J.cl[0])) || null } : null;
  SZ = { k: 'jw', u: J.u, b: J.b, q: 0, ct: '', c: J.c ? 'o' : 0, cl, L: [], n0: '', id: o.id, node: o.node, pk: {}, cat: 1, at: 'jw' };
  if (szU(HW)) SZ.L = jSeg(J).map(z => ({ o: z.o ? hwO(z.o.m) : null, l: z.ix.map(i => J.l[i]) }));
  else if (szU(PB)) {
    const g = pbG(J.l[0]);
    if (g) SZ.L = [{ o: pbO(g), l: [J.l[0]] }];
  } else {
    SZ.af = Object.fromEntries(szAf.map(t => [t, psG(J.l, t)]));
    SZ.cat = 'lesser';
  }
}
const afL = (a = SZ.af) =>
  szAf
    .map(t => a[t])
    .filter(Boolean)
    .map(psL);

const szF = () => SZ.k === 'fl',
  szJw = () => SZ.k === 'jw',
  szPh = () => SZ.at === 'ph';
// 고를 수 있는 옵션 { i, p, T 단계 수, lv(t) 요구 레벨, tx(t, v) 문구, R(t) 범위 }
const szA = () =>
  szF()
    ? flG(SZ.n).map(([z, g]) => ({
        i: g,
        p: z[0] === 'P',
        T: z[4].length,
        lv: t => chRq(z[4][t][0]),
        R: t => flR(g, t),
        tx: (t, v) => flKo([g, t, v])
      }))
    : CHM.map((z, g) => ({
        i: g,
        p: z[0] === 'P',
        T: z[3].length,
        lv: t => chRq(z[3][t][0]),
        R: t => chR(g, t),
        tx: (t, v) => chKo([g, t, v])
      }));
const szTop = o => {
    let k = 0;
    for (let t = 0; t < o.T; t++) if (o.lv(t) <= S.lv) k = t;
    return k;
  },
  szPk = o => SZ.pk[o.i] ?? (SZ.pk[o.i] = szTop(o)),
  szMd = (o, t) => {
    const [a, b] = o.R(t);
    return b ? Math.round((a + b) / 2) : a;
  };
const szNew = (k, n, c) => {
    SZ = { k, n, b: c.b, q: c.q || 0, L: c.m.map(z => [...z]), c: c.c ? 1 : 0, pk: {}, cat: 1 };
  },
  szC = () => ({ b: SZ.b, q: +SZ.q || 0, m: [...SZ.L].sort((a, b) => szSd(b) - szSd(a)).map(z => [...z]), ...(SZ.c ? { c: 1 } : {}) }),
  szSd = z => ((szF() ? ITM.F[z[0]] : CHM[z[0]])[0] === 'P' ? 1 : 0);
// 희귀 주얼 열기. 접두 다음 접미로 놓고, 모르는 줄은 기타로 남긴다
function szJ(J, o = {}) {
  const L = jSeg(J).map(z => ({ o: z.o, l: z.ix.map(i => J.l[i]), co: J.c && J.ce === z.i ? 1 : 0 })),
    cl = J.cl?.length ? { l: J.cl.slice(0, 1), o: jAll().find(o => o.c && tkey(o.l[0]) === tkey(J.cl[0])) || null } : null;
  SZ = {
    k: 'jw',
    b: J.b,
    q: J.q ?? 20,
    ct: J.ct || '',
    c: J.c || 0,
    cl,
    L,
    n0: J.n || '',
    id: o.id,
    node: o.node,
    im: J.im,
    pk: {},
    cat: 1,
    at: 'jw'
  };
  if (SZ.c === 1) SZ.c = 'n';
}
const szN = p => SZ.L.filter(z => (szJw() ? z.o && !!z.o.p === !!p : szSd(z) === p)).length,
  szHas = ro => SZ.L.find(z => z.o?.ro === ro),
  szMx = p => (!szJw() ? 1 : SZ.u ? Math.max(2, szN(p)) : 2 + (SZ.c === (p ? 'p' : 's') ? 1 : 0) + (szHas(p ? 'pa' : 'sa') ? 1 : 0)),
  szOp = p => !SZ.c || (szJw() && SZ.c === (p ? 'p' : 's'));
// 제련된 기폭제와 '접두·접미 효과 증가'로 각 옵션이 몇 배가 되는지
const szK = z => {
  if (!z.o || z.o.ro || !/\d/.test(z.l.join('')) || /^Upgrades Radius/.test(z.l[0])) return 1;
  const t = z.o.tg.split(','),
    e = szHas(z.o.p ? 'pe' : 'se');
  return 1 + (SZ.ct && CATT[SZ.ct].some(c => t.includes(c)) ? (+SZ.q || 0) / 100 : 0) + (e ? numsOf(e.l[0])[0] / 100 : 0);
};
function szJo(L0 = SZ.L, o = {}) {
  if (SZ.u) {
    const cl = o.cl !== undefined ? o.cl : SZ.c === 'o' && SZ.cl ? SZ.cl.l : null;
    return {
      id: SZ.id,
      n: '',
      b: SZ.b,
      u: SZ.u,
      l: o.af ? afL(o.af) : SZ.af ? afL() : [...L0].sort((a, b) => (b.o?.p ? 1 : 0) - (a.o?.p ? 1 : 0)).flatMap(z => z.l),
      ...(SZ.c ? { c: SZ.c } : {}),
      ...(cl ? { cl } : {})
    };
  }
  const L = [...L0].sort((a, b) => (z => (z.o ? (z.o.p ? 0 : 1) : 2))(a) - (z => (z.o ? (z.o.p ? 0 : 1) : 2))(b)),
    l = [],
    x = {},
    cs = {},
    tg = {},
    sd = {},
    S0 = SZ.L;
  let ce;
  SZ.L = L0;
  try {
    for (const z of L) {
      const k = szK(z);
      if (z.co) ce = l.length;
      for (const q of z.l) {
        const i = l.length;
        if (k > 1) cs[i] = +k.toFixed(4);
        if (z.o) sd[i] = z.o.p ? 'P' : 'S';
        if (z.o?.d) x[i] = jXk(z.o.d);
        if (z.o?.tg) tg[i] = z.o.tg;
        l.push(q);
      }
    }
  } finally {
    SZ.L = S0;
  }
  const cl = o.cl !== undefined ? o.cl : SZ.c === 'o' && SZ.cl ? SZ.cl.l : null,
    P = L.filter(z => z.o?.p).length,
    Q = L.filter(z => z.o && !z.o.p).length,
    ob = q => Object.keys(q).length;
  return {
    id: SZ.id,
    n: SZ.n0 || `${gn(r.P.g)} ${jbn(SZ.b)}`,
    b: SZ.b,
    l,
    ...(L.length === P + Q && P < 2 && Q < 2 ? { mg: 1 } : {}),
    ...(ob(x) ? { x } : {}),
    ...(ob(cs) ? { cs } : {}),
    ...(ob(sd) ? { sd } : {}),
    ...(SZ.ct ? { ct: SZ.ct, q: +SZ.q || 0, ...(ob(tg) ? { tg } : {}) } : {}),
    ...(SZ.c ? { c: SZ.c } : {}),
    ...(ce !== undefined && SZ.c ? { ce } : {}),
    ...(cl ? { cl } : {})
  };
}
// 주얼을 끼울 자리: 고른 칸, 이미 끼운 칸, 빈 칸 순서. 반경 옵션은 자리에 따라 값이 달라진다
const szNd = () => (szPh() ? ((r.J || []).find(q => q.sin)?.node ?? -9) : (SZ.node ?? (SZ.id ? jWh(SZ.id)[0] : undefined))),
  szAt = () => {
    const n = szNd();
    return n ?? jSock().find(i => !jAt(i)) ?? 0;
  };
const szJ2 = J => {
    const nd = szNd(),
      l = jEff(J);
    return [...(r.J || []).filter(q => q.node !== nd), { lines: szPh() ? l.map(x2) : l, tr: [], node: szAt(), raw: '' }];
  },
  szDp = J => {
    const r9 = X && { ...r, J: J.l.length || J.cl ? szJ2(J) : (r.J || []).filter(q => q.node !== szNd()) };
    if (r9) r9.at3 = DFN(r9, nodes, WU, null);
    /* 마나, 생명력, 능력치에 따라 오르는 피해도 반영 */ const x = X && K.calc(r9, { boss: S.boss, q: S.q, uni: WU, part }, nodes);
    return x ? x.a.dps : 0;
  };
const szSt = (n, b, w, up) => `<span><small>${n}</small><b>${b}</b>${w ? ` <b class="${up ? 'up' : 'dn'}">${w}</b>` : ''}</span>`;
function szHead() {
  if (!szJw()) {
    const c = szC(),
      v = szF() ? flCal(c) : chCal(c),
      rq = szF() ? flRq(c) : chLv(c),
      u = `${Math.floor(v.mx / Math.max(1, v.us))}번`;
    return (
      (szF() ? szSt('회복량', v.am.toLocaleString()) + szSt('회복 시간', v.d ? `${v.d}초` : '즉시') : szSt('지속시간', `${v.d}초`)) +
      szSt('연속 사용', u) +
      szSt('착용 레벨', rq)
    );
  }
  const J = szJo(),
    r2 = { ...r, J: szJ2(J) },
    v = szDp(J),
    d = X ? v / Math.max(1, X.a.dps) - 1 : 0,
    a = RR0.solve(r2, [{ nodes, slots: r.E, uni: WU }])[0],
    D1 = DFN(r2, nodes, WU, a),
    l0 = defOf().life,
    z = RSV[0],
    sg = n => (n ? `${n > 0 ? '+' : '−'}${Math.abs(n).toLocaleString()}` : '');
  return (
    (X ? szSt('DPS', fm(v), Math.abs(d) >= 0.0005 ? pcD(d) : '', d > 0) : '') +
    szSt('생명력', D1.life.toLocaleString(), sg(D1.life - l0), D1.life > l0) +
    ['화염 저항', '냉기 저항', '번개 저항', '카오스 저항']
      .map((n, i) => (a.v[i] !== z.v[i] ? szSt(n, `${a.v[i]}%`, sg(a.v[i] - z.v[i]), a.v[i] > z.v[i]) : ''))
      .join('')
  );
}
const szB = (c, t, d, x) => `<button class="btn${x ? ' rmv' : ''}" data-sz="${c}"${d ? ' disabled' : ''}>${t}</button>`,
  szTi = (o, t, at, lk) =>
    `<select ${at}${lk ? ' disabled' : ''} aria-label="티어">${Array.from({ length: o.T }, (_, i) => o.T - 1 - i)
      .map(
        i =>
          `<option value="${i}"${i === t ? ' selected' : ''}${lvOk(o.lv(i)) ? '' : ' disabled'}>T${o.T - i}${lvOk(o.lv(i)) ? '' : ` (${o.lv(i)}레벨부터)`}</option>`
      )
      .join('')}</select>`;
function szSl(z, i) {
  if (!szJw()) {
    const o = szA().find(o => o.i === z[0]),
      [a, b] = o.R(z[1]),
      nm = lbN(o.tx(z[1], z[2])),
      lk = !!SZ.c;
    return `<div class="sl"><span class="n" title="${esc(o.tx(z[1], z[2]))}">${esc(nm)}</span><button class="x" data-sz="rm:${i}"${lk ? ' disabled' : ''} aria-label="${esc(nm)} 빼기">✕</button><span class="v">${szTi(o, z[1], `data-szt="${i}"`, lk)}${b ? `<input type="number" step="any" min="0" value="${z[2]}" data-szv="${i}"${lk ? ' disabled' : ''} aria-label="${esc(nm)} 수치"><span>${a}~${b}</span>` : ''}</span></div>`;
  }
  const c = i === 'c',
    lk = !!SZ.c && !c && !z.co,
    nm = z.o?.g ? jko(z.l[0]).replace(/ ?\+?\d+/, '') : smNm(z.l.map(jIL)),
    k = c ? 1 : szK(z),
    F = z.l
      .flatMap((l, j) => numsOf(l).map((v, x) => ({ j, x, v: Math.abs(v), t: z.o ? toks(z.o.l[j])[x] : null })))
      .filter(f => !f.t || f.t.r),
    bad = F.some(f => f.t && (f.v < Math.abs(f.t.lo) || f.v > Math.abs(f.t.hi)));
  return `<div class="sl${bad ? ' bad' : ''}"><span class="n" title="${esc(z.l.map(jko).join('\n'))}">${esc(nm)}${k > 1 ? ` <small class="bo">×${fmN(k)}</small>` : ''}</span>${z.o?.d === 1 ? smTg('d') : z.o?.d === 2 ? smTg('m') : ''}<button class="x" data-sz="rm:${i}"${lk ? ' disabled' : ''} aria-label="${esc(nm)} 빼기">✕</button><span class="v">${F.map(f => `<input type="number" step="any" min="0" value="${f.v}" data-szv="${i}" data-rj="${f.j}" data-rx2="${f.x}"${lk ? ' disabled' : ''} aria-label="${esc(nm)} 수치">${f.t ? `<span>${rgT(Math.abs(f.t.lo), Math.abs(f.t.hi))}</span>` : ''}`).join('') || '<span>고정 수치</span>'}</span></div>`;
}
const szAd = (c, t, d) => `<div class="sl em0"><button class="em" data-sz="cat:${c}"${d ? ' disabled' : ''}>+ ${t}</button></div>`;
function szLeft() {
  const jw = szJw(),
    sec = (c, h) => `<section class="p ${SMC[c]}${SZ.cat === c ? ' sel' : ''}">${h}</section>`,
    box = c => {
      const L = SZ.L.map((z, i) => [z, i]).filter(([z]) => (jw ? z.o && !!z.o.p === !!c : szSd(z) === c)),
        m = szMx(c),
        op = szOp(c);
      return sec(
        c,
        `<button class="h" data-sz="cat:${c}" aria-pressed="${SZ.cat === c}"><b class="${SMC[c]}x">${SMN[c]}</b><span>${L.length} / ${m}${op ? '' : ' (잠김)'}</span></button>${L.map(([z, i]) => szSl(z, i)).join('')}${szAd(c, `${SMN[c]} 추가`, !op).repeat(Math.max(0, m - L.length))}`
      );
    };
  if (SZ.u) {
    const st = `<section class="p st"><div class="h"><b>착용 후 스탯</b></div><div id="rbh">${szHead()}</div></section>`,
      cor = sec(
        2,
        `<div class="hd"><div class="h"><b class="ccx">타락 부여</b>${SZ.c ? COR : ''}</div><button class="btn sw" data-sz="cor" aria-pressed="${!!SZ.c}">${SZ.c ? '타락 해제' : '타락시키기'}</button></div>${SZ.c ? (SZ.cl ? szSl(SZ.cl, 'c') : szAd(2, '고정 옵션 고르기')) : ''}`
      ),
      lk = !!SZ.c,
      h1 = (c, t, n) =>
        `<button class="h" data-sz="cat:${c}" aria-pressed="${SZ.cat === c}"><b class="ppx">${t}</b><span>${n}${lk ? ' (잠김)' : ''}</span></button>`;
    if (szU(HW)) return `${st}${box(1)}${box(0)}${cor}`;
    if (szU(PB))
      return `${st}<section class="p pp${SZ.cat === 1 ? ' sel' : ''}">${h1(1, '스킬 레벨', `${SZ.L.length} / 1`)}${SZ.L.length ? szSl(SZ.L[0], 0) : szAd(1, '스킬 고르기', lk)}</section>${cor}`;
    const C = psC();
    return `${st}${PST.map(([t, n]) => {
      const a = SZ.af[t],
        k = a && AFFI[a];
      return `<section class="p pp${SZ.cat === t ? ' sel' : ''}">${h1(t, `${n} 친화력`, a ? `${Math.min(C(k[0]), k[1].length)} / ${k[1].length} 켜짐` : t === 'greater' ? '없을 수 있음' : '')}${a ? `<div class="rn"><span>${esc(psN(a))}</span><button class="x" data-sz="af:${t}:"${lk ? ' disabled' : ''} aria-label="${esc(psN(a))} 빼기">✕</button></div>` : szAd(t, '친화력 고르기', lk)}</section>`;
    }).join('')}${cor}`;
  }
  const ot = jw ? SZ.L.map((z, i) => [z, i]).filter(([z]) => !z.o) : [],
    on = !!SZ.c,
    body = !on
      ? ''
      : !jw
        ? '<div class="rn"><span>퀄리티를 23%까지 올릴 수 있어요</span></div>'
        : `<div class="pick t3" role="group" aria-label="타락 결과">${[
            ['o', '고정 옵션'],
            ['p', '접두 1개 추가'],
            ['s', '접미 1개 추가']
          ]
            .map(([k, t]) => `<button data-sz="cm:${k}" aria-pressed="${SZ.c === k}">${t}</button>`)
            .join('')}</div>${SZ.c === 'o' ? (SZ.cl ? szSl(SZ.cl, 'c') : szAd(2, '고정 옵션 고르기')) : ''}`;
  return `<section class="p st"><div class="h"><b>${jw ? '착용 후 스탯' : szF() ? '플라스크 수치' : '호신부 수치'}</b></div><div id="rbh">${szHead()}</div></section>${box(1)}${box(0)}${ot.length ? `<section class="p"><div class="h"><b>기타 옵션</b></div>${ot.map(([z, i]) => szSl(z, i)).join('')}</section>` : ''}${sec(2, `<div class="hd"><div class="h"><b class="ccx">타락 부여</b>${on ? COR : ''}</div><button class="btn sw" data-sz="cor" aria-pressed="${on}">${on ? '타락 해제' : '타락시키기'}</button></div>${body}`)}`;
}
let szG = [];
const szLs = (G, n, hint, o) => {
  G = G.filter(g => g.L.length);
  szG = G.map(g => g.k);
  const op = G.some(g => !smShut.has(g.k));
  return `<div class="mh">${o.t || ''}<b>${o.nm || '붙을 수 있는 옵션'} ${n}개</b><i>${hint}</i></div><div class="th"><span>옵션 <button class="ga" data-sz="ga">${op ? '모두 접기' : '모두 펼치기'}</button></span><span>${o.lv ? '티어' : ''}</span><span class="r">${o.lv ? '요구 레벨' : X ? 'DPS' : ''}</span><span></span></div><div class="ls" data-rbl="z${esc(o.k)}" tabindex="0" aria-label="목록">${G.map(
    (g, x) => {
      const q = !smShut.has(g.k);
      return `<button class="gh ${g.c}" style="top:${x * 36}px;bottom:${(G.length - 1 - x) * 36}px" data-sz="g:${g.k}" aria-expanded="${q}"><i>${q ? '▾' : '▸'}</i><b>${g.n}</b><span>${g.h}</span><em>${g.L.length}개</em></button>${q ? g.L.join('') : ''}`;
    }
  ).join('')}</div>`;
};
