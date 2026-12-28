// ---- 주얼: 시뮬레이션, 보관함(이 컴퓨터의 브라우저), 패시브 주얼 슬롯에 끼우기
let JD = null,
  JB = '',
  JT = 'lib',
  jN = null,
  JR = null,
  jMem = null;
const loadJD = async () => {
  if (!JD) {
    const q = await fetch(AT + 'jewel.json');
    if (!q.ok) throw 0;
    JD = await q.json();
  }
};
const JBS = ['Ruby', 'Emerald', 'Sapphire', 'Diamond'],
  JMK = { Ruby: 1, Emerald: 2, Sapphire: 4, Diamond: 7 },
  jbk = b => KOI?.B[b]?.[0] || 0,
  HW = 'Heart of the Well',
  PB = 'Prism of Belief',
  PS = "Pale Sovereign's Demand";
// 창백한 군주의 요구: 하위 1개, 중위 1개, 상위 0~1개. 친화력마다 태그가 맞는 장비 수만큼 앞에서부터 효과가 켜진다
const PST = [
    ['lesser', '하위'],
    ['moderate', '중위'],
    ['greater', '상위']
  ],
  psK = l => (l.match(/^Grants (\w+ \w+ affinity)$/i) || [])[1]?.toLowerCase(),
  psL = k => 'Grants ' + k.replace(/\b[a-z]/g, c => c.toUpperCase()),
  psKs = t => Object.keys(AFFI).filter(k => k.startsWith(t)),
  psG = (l, t) => l.map(psK).find(k => k && k.startsWith(t)) || '',
  psNo = J =>
    J.u === PS && !J.l.some(psK)
      ? { ...J, l: ['Grants a random Lesser Affinity', 'Grants a random Moderate Affinity', 'Grants (0-1) random Greater Affinity'] }
      : J;
const psTag = () => ({
    ailment: '상태 이상',
    armour: '방어도',
    attack: '공격',
    aura: '오라',
    caster: '시전',
    chaos: '카오스',
    cold: '냉기',
    critical: '치명타',
    curse: '저주',
    energy_shield: '에너지 보호막',
    evasion: '회피',
    fire: '화염',
    life: '생명력',
    lightning: '번개',
    mana: '마나',
    minion: '소환수',
    physical: '물리',
    resistance: '저항',
    speed: '속도'
  }),
  psC = () => {
    const { E: E1, uni } = mirE(r.E, WU);
    return affCnt(D, E1, uni);
  },
  psN = k => jko(psL(k)).replace(/ 부여$|^Grants /, '');
let psM = null;
const psD = k => {
    if (!psM || psM.x !== X) psM = { x: X, m: new Map() };
    let v = psM.m.get(k);
    if (v === undefined) {
      v = jDps([psL(k)]);
      psM.m.set(k, v);
    }
    return v;
  },
  psB = () =>
    ['lesser', 'moderate']
      .map(t => {
        const C = psC();
        return psKs(t)
          .map(k => ({ k, v: psD(k) + Math.min(C(AFFI[k][0]), AFFI[k][1].length) * 1e-6 }))
          .sort((a, b) => b.v - a.v)[0].k;
      })
      .map(psL);
const psE = (k, C) => {
  const [t, L] = AFFI[k],
    n = Math.min(C(t), L.length);
  return `<p class="dim">${psTag()[t]} 옵션이 붙은 장비 <b>${C(t)}개</b>, 효과 <b>${n}/${L.length}개</b> 켜짐</p><ol class="psl">${L.map((l, i) => `<li${i < n ? '' : ' class="off"'}>${esc(jko(l))}</li>`).join('')}</ol>`;
};
const jPSi = (J, ed) => {
  const K = J.l.map(psK).filter(Boolean),
    C = K.length ? psC() : 0;
  return K.length
    ? `<div class="gv-rc">${K.map(k => `<b class="u">${esc(psN(k))}</b>${psE(k, C)}`).join('')}</div>`
    : `<p class="dn">아직 친화력을 안 골라서 계산에 안 들어가요.</p>${ed ? '<button class="btn on" data-gv="edit">친화력 고르기</button>' : ''}`;
};
const jwG = () => {
    if (jMem) return jMem;
    try {
      return JSON.parse(localStorage.getItem('poe2jw') || '[]');
    } catch (e) {
      return [];
    }
  },
  jwP = L => {
    try {
      localStorage.setItem('poe2jw', JSON.stringify(L));
      jMem = null;
      return 1;
    } catch (e) {
      jMem = L;
      return 0;
    }
  };
const jbn = b => T(jbk(b) || D.U.find(u => u.b === b)?.bk, b),
  jU = J => (J.u ? D.U.find(u => u.n === J.u && (!J.b || u.b === J.b)) || D.U.find(u => u.n === J.u) : null),
  jnm = J => {
    const u = jU(J);
    return u ? fulN(u) : J.n || jbn(J.b);
  },
  // 창에 쓰는 짧은 이름: 고유는 이름만, 나머지는 베이스에 주얼을 붙인다
  jnG = J => (z => (z ? gn(z) : J.u))(jU(J)),
  jnB = b => T(`${jbn(b)} 주얼`, `${b} Jewel`),
  jcl = J => (J.u ? 'u' : J.mg ? 'mg' : 'ra');
const top1 = l => l.replace(/\((-?[\d.]+)-(-?[\d.]+)\)/g, (m, a, b) => b),
  jrg = t => t.replace(/\((-?[\d.]+)-(-?[\d.]+)\)/g, '$1~$2'),
  jko = l => {
    const g9 = l.match(/^(Small|Notable) Passive Skills in Radius also grant (.+)$/);
    if (g9 && S.lang !== 'en') {
      const k = koL(l);
      return jrg(k && k !== l ? k : `반경 내 ${g9[1] === 'Small' ? '소형' : '주요'} 패시브 스킬이 ${koL(g9[2])}도 부여`);
    }
    const m = l.match(/^(\+\S+) to Level of all (.+) Skills$/),
      g = m && D.G.find(g => g.n === m[2]);
    return g ? T(`${g.k} 스킬 레벨 ${m[1]}`, l) : jrg(koL(l) || l);
  };
// 불러온 주얼과 직접 끼운 주얼을 합친다. S.jw: 칸 번호 → 주얼, 0이면 비움
const jSock = () => nodes.filter(i => E.N.get(i).t === 4);
function jObj(J, node) {
  const u = jU(J),
    E9 = jEff(J),
    cl = J.cl || [];
  return {
    J,
    node,
    name: jnm(J),
    base: J.b,
    bk: jbk(J.b),
    u,
    uq: !!J.u,
    lines: E9,
    tr: E9.map(l => [l, jko(l)]),
    raw: u
      ? `Rarity: UNIQUE\n${J.u}\n${J.b}\nItem Level: 80\nImplicits: ${cl.length}\n${[...cl.map(l => '{enchant}' + l), ...J.l].join('\n')}${J.c ? '\nCorrupted' : ''}`
      : `Rarity: ${J.mg ? 'MAGIC' : 'RARE\n' + (J.n || 'Custom').replace(/[\n<>&]/g, ' ')}\n${J.b}\nItem Level: 80\n${J.ct ? `Catalyst: ${J.ct}\nCatalystQuality: ${J.q || 0}\n` : ''}${jRad(J.b) ? `Radius: ${jRadE(J)}\n` : ''}Implicits: ${cl.length}\n${[...cl.map(l => '{enchant}' + l), ...J.l.map((l, i) => (J.sd?.[i] ? `{${J.sd[i] === 'P' ? 'prefix' : 'suffix'}}` : '') + (J.tg?.[i] ? `{tags:${J.tg[i]}}` : '') + (XTG[J.x?.[i]] || '') + l)].join('\n')}${J.c ? '\nCorrupted' : ''}`
  };
}
function applyJw() {
  if (!r.J0) r.J0 = r.J || [];
  const on = new Set([...jSock(), ...(r.IM ? r.IM.B : [])]),
    m = new Map();
  for (const q of r.J0) if (on.has(q.node) || q.sin) m.set(q.node, q);
  for (const k in S.jw || {}) {
    if (S.jw[k]) S.jw[k] = psNo(S.jw[k]);
    const J = S.jw[k];
    if (!on.has(+k)) continue;
    if (J) m.set(+k, jObj(J, +k));
    else m.delete(+k);
  }
  {
    const J = phOn() && phJ();
    if (J) {
      let nd = -9;
      for (const [k, q] of m)
        if (q.sin) {
          m.delete(k);
          nd = k;
          break;
        }
      m.set(nd, { ...jObj(J, nd), lines: jEff(J).map(x2), sin: 1, ph: 1 });
    } else if (S.sj === 0 && phOn())
      for (const [k, q] of m)
        if (q.sin) {
          m.delete(k);
          break;
        }
  }
  r.J = [...m.values()];
}
// 성구함 주얼: 직접 넣은 것(S.sj)이 없으면 불러온 트리 밖 주얼. 0이면 비움
const x2 = l => l.replace(/\d+(?:\.\d+)?/, v => fmN(+v * 2)),
  phJ = () => S.sj || (S.sj === 0 ? null : (q => (q ? jJ(q) : null))((r.J0 || []).find(q => q.sin)));
const jAt = i => (r.J || []).find(q => q.node === i),
  jJ = q => {
    if (q.J) return q.J;
    const o = { b: q.base, l: q.lines, u: q.u ? q.u.n : q.uq ? q.name : undefined, n: q.u || q.uq ? '' : T(q.bk, q.base), im: 1 };
    if (!q.inf || (o.u && !q.cor)) return o;
    const I = q.lines.map((_, i) => i),
      cl = I.filter(i => q.inf[i]?.g === 'C'),
      M = I.filter(i => !cl.includes(i)),
      at = f => {
        const x = {};
        M.forEach((i, k) => {
          const v = f(q.inf[i]);
          if (v) x[k] = v;
        });
        return Object.keys(x).length ? x : undefined;
      },
      cs = at(z => z?.cs),
      tg = at(z => z?.tg);
    if (o.u) return { ...o, l: M.map(i => q.lines[i]), c: cl.length ? 'o' : 'n', ...(cl.length ? { cl: cl.map(i => q.lines[i]) } : {}) };
    return {
      ...o,
      l: M.map(i => q.lines[i]),
      ...(q.rar === 'MAGIC' ? { mg: 1 } : {}),
      ...(q.cat ? { ct: q.cat[0], q: q.cat[1] } : {}),
      ...(cs ? { cs } : {}),
      ...(tg ? { tg } : {}),
      ...(cl.length ? { cl: cl.map(i => q.lines[i]) } : {}),
      ...(q.cor ? { c: cl.length ? 'o' : 'n' } : {})
    };
  },
  jIdx = i => jSock().indexOf(i) + 1;
// 이 주얼을 끼웠을 때 DPS가 얼마나 오르나. 칸을 정하면 그 칸 주얼과 바꾼 값
function jDps(l, node) {
  if (!X || !l.length) return 0;
  const J = (r.J || []).filter(q => q.node !== node),
    f = L => {
      const x = K.calc({ ...r, J: L }, { boss: S.boss, q: S.q, uni: WU, part }, nodes);
      return x ? x.a.dps : 0;
    },
    b = node !== undefined ? X.a.dps : X.a.dps;
  return f([...J, { lines: l, tr: [], node: node ?? 0 }]) / Math.max(1, b) - 1;
}
const jdH = d =>
  Math.abs(d) >= 0.0005 ? `<b class="${d < 0 ? 'dn' : 'up'} dv">DPS ${pcD(d)}</b>` : '<small class="dim">DPS 변화 없음</small>';
// 옵션 하나씩 넣어 본 DPS. 같은 빌드면 다시 계산하지 않는다
const jPool = h => (h ? JD.H : JD.M);
let jGC = null,
  jGX = null;
const jGain = m => {
  if (jGX !== X) {
    jGX = X;
    jGC = new Map();
  }
  let v = jGC.get(m);
  if (v === undefined) {
    v = jDps(m[1].map(top1));
    jGC.set(m, v);
  }
  return v;
};
const jPref = m => {
  const t = m[1][0].toLowerCase();
  return /^(minion|companion|totem|curse)|shapeshift/.test(t)
    ? -0.001
    : /maximum life|maximum (fire|cold|lightning) resist/.test(t)
      ? 0.0008
      : /stun buildup|stun threshold|life regen/.test(t)
        ? 0.0005
        : /area of effect|increased armour$|warcry speed|armour break/.test(t)
          ? 0.0004
          : 0;
};
function jRec() {
  // 베이스마다 2·3·4줄 최고 조합
  if (JR && JR.x === X && JR.b === JB) return JR.L;
  const out = [];
  for (const b of JB ? [JB] : JBS.slice(0, 3)) {
    const M = JD.M.filter(m => m[2] & JMK[b])
        .map(m => ({ m, v: jGain(m) + jPref(m) }))
        .sort((p, q) => q.v - p.v),
      pk = (t, n) => {
        const g = new Set(),
          o = [];
        for (const z of M)
          if (z.m[0] === t && !g.has(z.m[3])) {
            g.add(z.m[3]);
            o.push(z);
            if (o.length === n) break;
          }
        return o;
      },
      P = pk('P', 2),
      Q = pk('S', 2),
      A = [...P, ...Q].sort((p, q) => q.v - p.v);
    for (const n of [2, 3, 4]) {
      const L = A.slice(0, n).sort((p, q) => (p.m[0] > q.m[0]) - (p.m[0] < q.m[0]) || q.v - p.v),
        l = L.flatMap(z => z.m[1].map(top1));
      out.push({ n, b, l, d: jDps(l) });
    }
  }
  const L = [2, 3, 4].map(n => out.filter(z => z.n === n).sort((p, q) => q.d - p.d)[0]);
  JR = { x: X, b: JB, L };
  return L;
}
// 우물의 심장 추천: 접두 2 + 접미 2. 상위 후보끼리 짝을 지어 함께 넣은 DPS로 고른다
let jHC = null;
const jAil = m => /chance to (Poison|inflict Bleeding|Aggravate)|Damaging Ailments|inflict Ailments/.test(m[1][0]),
  jUt = m => {
    const t = m[1][0],
      e = nodes.some(i => E.N.get(i).n === 'Chaos Inoculation');
    return /all Maximum Elemental/.test(t)
      ? 5e-5
      : /maximum Life on Kill/.test(t)
        ? e
          ? 0
          : 4e-5
        : /to Maximum (Fire|Cold|Lightning)/.test(t)
          ? 3e-5
          : /Skill Speed|Movement Speed/.test(t)
            ? 2e-5
            : 0;
  };
function jHW() {
  if (jHC && jHC.x === X) return jHC.L;
  const ln = L => L.flatMap(m => m[1].map(top1)),
    top = (t, f) =>
      JD.H.filter(m => m[0] === t && f(m))
        .map(m => ({ m, v: Math.round(jGain(m) * 1e4) / 1e4 + jUt(m) }))
        .sort((a, b) => b.v - a.v)
        .map(z => z.m),
    best = (A, bs) => {
      let o = null,
        C = A.slice(0, 4);
      for (let i = 0; i < C.length; i++)
        for (let k = i + 1; k < C.length; k++) {
          const d = jDps(ln([...bs, C[i], C[k]]));
          if (!o || d > o.d + 1e-6) o = { d, L: [C[i], C[k]] };
        }
      return o.L;
    };
  const any = () => true,
    hit = m => !jAil(m),
    P = best(top('P', any), []),
    Q = best(top('S', any), P),
    P2 = best(top('P', hit), []),
    Q2 = best(top('S', hit), P2),
    ut = t => JD.H.filter(m => m[0] === t).sort((a, b) => jUt(b) - jUt(a))[0],
    mix = (A, u) => [A.find(m => m !== u), u],
    out = [];
  for (const [k, t, s, L] of [
    ['b', '보스용', 'DPS가 가장 높은 조합', [...P, ...Q]],
    ['m', '맵 사냥용', '바로 들어가는 타격 피해 위주', [...P2, ...Q2]],
    ['s', '생존 섞기', '공격 옵션 2개, 버티는 옵션 2개', [...mix(P2, ut('P')), ...mix(Q2, ut('S'))]]
  ]) {
    const id = L.map(m => JD.H.indexOf(m))
      .sort()
      .join();
    if (!out.some(z => z.id === id)) out.push({ k, t, s, L, id, l: ln(L) });
  }
  jHC = { x: X, L: out };
  return out;
}
// 시뮬레이션
const jFind = (l, h, b) => jPool(h).find(m => tkey(m[1][0]) === tkey(l) && (h || m[2] & JMK[b]));
// 다른 화면(패시브 등)에서 주얼 창을 열었으면, 착용·닫기 뒤 그 화면으로 돌아간다
let jBack = null;
function jRet() {
  if (!jBack) return 0;
  const b = jBack;
  jBack = null;
  S.tab = b.t;
  save();
  tabs();
  if (b.t === 'tree') {
    sel = b.sel;
    info();
    if (sel) tip(E.N.get(sel));
    paint();
  }
  return 1;
}
const jSim = (J, o = {}) => {
  SZ = null;
  szQ = '';
  (J.u ? szUq : szJ)(J, o);
};
const jNew = b => ({ n: '', b: b || JB || jRec()[2]?.b || 'Ruby', l: [] });
// 거래소
function jTr(J, sim, t) {
  const u = jU(J),
    hw = J.u === HW && J.l.length;
  let h;
  if (u && !hw) h = tuq(u);
  else {
    const Z = trS(),
      pc = Z.p / 100,
      off = S.trx?.[t] || [],
      F = [];
    for (const {
        ix: [i],
        o
      } of jSeg(J)) {
      if (!o?.id || off.includes(tkey(J.l[i]))) continue;
      const v = Math.abs(numsOf(J.l[i])[0] || 0);
      F.push({ id: o.id, ...(v ? { value: { min: v < 1 ? v : v < 10 ? Math.max(1, Math.floor(v * pc)) : Math.round(v * pc) } } : {}) });
    }
    for (const l of J.cl || []) {
      const o = jAll().find(o => o.c && tkey(o.l[0]) === tkey(l));
      if (o?.id) F.push({ id: o.id });
    }
    const m = F.length,
      n = Math.max(1, Math.min(m, Z.n === 'all' ? m : /^m/.test(Z.n) ? m - +Z.n[1] : +Z.n));
    h = turl({
      status: { option: Z.st },
      ...(hw
        ? { name: (Z.s === 'kr' && u.k) || u.n, type: (Z.s === 'kr' && u.bk) || u.b }
        : Z.base || jRad(J.b)
          ? { type: Z.s === 'kr' ? jbk(J.b) || J.b : J.b }
          : {}),
      stats: [n < m ? { type: 'count', value: { min: n }, filters: F } : { type: 'and', filters: F }],
      filters: {
        ...(hw ? {} : { ...trRty(jcl(J), 'jewel') }),
        ...trPr()
      }
    });
  }
  return `<a class="btn" target="_blank" rel="noopener noreferrer" ${sim ? 'id="jstr" ' : ''}href="${esc(h)}">거래소</a>`;
}
// 끼운 곳
const jWh = id =>
  Object.keys(S.jw || {})
    .filter(k => S.jw[k] && S.jw[k].id === id && jSock().includes(+k))
    .map(Number);
const jGo = f => {
  if (IM) {
    HS.push(snap());
    if (HS.length > 30) HS.shift();
  }
  f();
  const y = scrollY,
    t = $('t-gear').scrollTop;
  save();
  draw1();
  if (sel) tip(E.N.get(sel));
  paint();
  $('t-gear').scrollTop = t;
  scrollTo(0, y);
};
const jClean = J => {
  const o = { id: J.id, n: J.n, b: J.b, l: J.l, ...(J.im ? { im: 1 } : {}) };
  for (const k of ['u', 'mg', 'x', 'cs', 'ct', 'q', 'tg', 'sd', 'c', 'ce', 'cl']) if (J[k]) o[k] = J[k];
  return o;
};
function jPut(J, node) {
  J = jC7(J);
  if (node === undefined) {
    const w = J.id ? jWh(J.id)[0] : undefined,
      e = jSock().find(i => !jAt(i));
    node = w ?? e;
    if (node === undefined) {
      say(
        jSock().length
          ? '빈 주얼 슬롯이 없어요. 패시브에서 주얼 슬롯을 눌러 바꿀 주얼을 고르세요.'
          : '찍은 주얼 슬롯이 없어요. 패시브에서 주얼 슬롯을 먼저 찍으세요.'
      );
      return 0;
    }
  }
  jGo(() => {
    const m = { ...S.jw };
    for (const q of r.J) if (q.node !== node && ((J.id && q.J?.id === J.id) || (J.u && (q.J?.u || q.u?.n) === J.u))) m[q.node] = 0;
    m[node] = jClean(J);
    S.jw = m;
  });
  say(`${jnm(J)}: 주얼 슬롯 ${jIdx(node)}에 끼웠어요.`);
  return 1;
}
// 화면 조각
const jLs = J =>
    jEff(J)
      .map(l => esc(jko(l)))
      .join('<br>'),
  jCard = (J, x, b) =>
    `<div class="opt">${gTh(J.u || J.b, jcl(J), J.b)}<div class="gr"><b class="nl ${jcl(J)}">${esc(jnm(J))}</b> ${x}<small class="ef">${jLs(J)}</small></div>${b}</div>`;
const jUse = () =>
    D.U.filter(u => u.sl === '주얼' && !u.alt && lvOk(u.l))
      .map(u => {
        const J = jUnD(u);
        return { u, d: J.l.length ? jDps(jEff(J)) : 0 };
      })
      .sort((a, b) => Math.round((b.d - a.d) * 1e3) || gn(a.u).localeCompare(gn(b.u), 'ko')),
  jUnD = u => jC7({ ...jUnD0(u) }),
  jUnD0 = u =>
    u.n === HW
      ? { b: u.b, u: u.n, n: '', l: jHW()[0].l }
      : u.n === PB
        ? { b: u.b, u: u.n, n: '', l: [`+3 to Level of all ${r.P.g.n} Skills`] }
        : u.n === PS
          ? { b: u.b, u: u.n, n: '', l: psB() }
          : { b: u.b, u: u.n, n: '', l: u.m.map(i => midl(D.S[i][0])) };
// PoB 기준 처음부터 타락으로 나오는 고유 주얼
const JC7 = new Set(['Prism of Belief', 'Megalomaniac', 'From Nothing', 'Flesh Crucible', 'Split Personality', 'Voices', "Pale Sovereign's Demand"]),
  jC7 = J => (J && JC7.has(J.u) && !J.c ? { ...J, c: 1 } : J);
const jUR = (z, node) => {
  const u = z.u,
    J = jUnD(u),
    cfg = u.n === HW || u.n === PB || u.n === PS,
    d = J.l.length ? jDps(jEff(J), node) : 0;
  return `<div class="opt">${gTh(u.n, 'u', u.b)}<div class="gr"><b class="nl u">${esc(fulN(u))}</b>${d >= 0.0005 ? ` ${jdH(d)}` : ''}<small class="ef">${u.n === HW || u.n === PS ? '<b>추천 옵션</b><br>' : ''}${
    cfg
      ? jLs(J)
      : u.m
          .slice(0, 3)
          .map(i => esc(jrg(T(D.S[i][1], D.S[i][0]))))
          .join('<br>')
  }</small></div>${u.n === HW ? jTr(J) : tuA(u).replace('class="lk', 'class="btn')}<button class="btn" data-${cfg ? 'jcfg' : 'jpu'}="${esc(u.n)}"${node !== undefined ? ` data-jk="${node}"` : ''}>${cfg ? '옵션 고르기' : node !== undefined ? '넣기' : '장착'}</button></div>`;
};
const jRR = (z, node) =>
  `<div class="opt">${gTh(z.b, 'ra')}<b class="jn">${z.n}줄</b><div class="gr"><b class="nl ra">${esc(jbn(z.b))}</b> ${jdH(node !== undefined ? jDps(z.l, node) : z.d)}<small class="ef">${z.l.map(l => esc(jko(l))).join('<br>')}</small></div>${jTr({ b: z.b, l: z.l })}<button class="btn" data-jrs="${z.n}"${node !== undefined ? ` data-jk="${node}"` : ''}>시뮬레이션</button></div>`;
function jLib(node) {
  const L = jwG();
  return L.length
    ? L.map(J => {
        const w = jWh(J.id),
          me = node !== undefined && w.includes(node),
          d = jDps(jEff(J), node ?? w[0]);
        return jCard(
          J,
          `${w.length && node === undefined ? `<span class="tg jon">주얼 슬롯 ${jIdx(w[0])}에 끼움</span>` : w.length && !me ? `<span class="tg">칸 ${jIdx(w[0])}에 끼움</span>` : ''}${me || (w.length && node === undefined) ? '' : ' ' + jdH(d)}`,
          node !== undefined
            ? me
              ? '<span class="tg jon">장착 중</span>'
              : `<button class="btn on" data-jput="${J.id}" data-jk="${node}">${w.length ? '여기로 옮기기' : '넣기'}</button>`
            : `<button class="btn" data-jed="${J.id}">수정</button>${w.length ? `<button class="btn" data-jout="${w[0]}">빼기</button>` : `<button class="btn on" data-jput="${J.id}">장착</button>`}<button class="btn" data-jrm="${J.id}">삭제</button>`
        );
      }).join('')
    : `<p class="dim">${node !== undefined ? '저장한 주얼이 없어요. 새 주얼을 만들거나 추천에서 고르세요.' : '아직 저장한 주얼이 없어요. 새 주얼 만들기나 추천 옵션의 시뮬레이션을 눌러 시작하세요.'}</p>`;
}
// 패시브에서 주얼 슬롯을 눌렀을 때
function jwTip(n, full) {
  if (!nodes.includes(n.id)) return '<p class="dim">이 칸을 찍으면 주얼을 넣을 수 있어요.</p>';
  const q = jAt(n.id),
    J = q && jJ(q),
    ch = !J || jN === n.id;
  let h = J
    ? `<div class="jc"><b class="nl ${jcl(J)}">${esc(jnm(J))}</b><small class="ef">${jLs(J)}</small>${full ? `<div class="row">${ch ? `<button class="btn" data-jch="0">바꾸기 취소</button>` : `<button class="btn on" data-jch="${n.id}">바꾸기</button>`}${J.u && ![HW, PB, PS].includes(J.u) ? '' : `<button class="btn" data-jcp="${n.id}">수정</button>`}<button class="btn" data-jout="${n.id}">주얼 빼기</button></div>` : ''}</div>`
    : '<p class="dim">비어 있어요. 넣을 주얼을 고르세요.</p>';
  if (!full || !ch) return h;
  if (!JD || !AF) return h + '<p class="dim">주얼 자료를 불러오는 중이에요.</p>';
  const b =
    JT === 'lib'
      ? jLib(n.id)
      : JT === 'rec' && !GM
        ? jRec()
            .map(z => jRR(z, n.id))
            .join('')
        : jUse()
            .map(z => jUR(z, n.id))
            .join('') || '<p class="dim">추천할 게 없어요.</p>';
  return `${h}<div class="seg jseg" role="tablist">${[['lib', '내 보관함'], ...(GM ? [] : [['rec', '추천 희귀']]), ['uni', '고유']].map(([k, t]) => `<button role="tab" data-jt="${k}" class="${JT === k ? 'on' : ''}" aria-selected="${JT === k}">${t}</button>`).join('')}</div><div class="jtl">${b}</div><button class="btn" data-jnew="1" data-jk="${n.id}">새 주얼 만들기</button>`;
}
const jNeed = async () => {
    try {
      await Promise.all([loadJD(), loadAF()]);
      return 1;
    } catch (e) {
      say('주얼 자료를 받지 못했어요. 새로고침하세요.');
      return 0;
    }
  },
  jTabGo = () => {
    jBack = S.tab !== 'gear' ? { t: S.tab, sel } : null;
    S.tab = 'gear';
    GD = '';
    if (!(gtab === 'all' && gk === 'Phyl' && SZ)) gtab = 'etc';
    if (SZ && SZ.node !== undefined) jSee(SZ.node);
    save();
    gear();
    tabs();
  },
  jsUp = f => {
    const t = $('t-gear').scrollTop,
      y = scrollY;
    gear();
    $('t-gear').scrollTop = t;
    scrollTo(0, y);
    if (f) document.querySelector(f)?.focus({ preventScroll: true });
  };
document.addEventListener('click', async e => {
  const b = e.target.closest(
    '[data-jnew],[data-jed],[data-jput],[data-jout],[data-jrm],[data-jcp],[data-jcfg],[data-jpu],[data-jrs],[data-jt],[data-jch],[data-jnd],[data-jtab],[data-jio]'
  );
  if (!b || b.disabled) return;
  const d = b.dataset,
    nd = d.jk !== undefined ? +d.jk : undefined,
    fd = id => jwG().find(z => z.id === id);
  if (!(await jNeed())) return;
  if (d.jtab) {
    jTabGo();
    $('t-gear').scrollTop = 0;
    return;
  }
  if (d.jnd) {
    S.tab = 'tree';
    tset = 1;
    sel = +d.jnd;
    jN = null;
    const n = E.N.get(sel);
    save();
    tabs();
    info();
    vw = { x: n.x, y: n.y, z: Math.max(vw.z, 0.09), ok: 1 };
    tip(n);
    paint();
    return;
  }
  if (d.jt) {
    JT = d.jt;
    tip(E.N.get(sel));
    return;
  }
  if (d.jch !== undefined) {
    jN = +d.jch || null;
    tip(E.N.get(sel));
    return;
  }
  if (d.jnew) {
    jSim(jNew(), { node: nd });
    jTabGo();
    return;
  }
  if (d.jrs) {
    const z = jRec().find(q => q.n === +d.jrs);
    jSim({ n: '', b: z.b, l: z.l }, { node: nd });
    jTabGo();
    return;
  }
  if (d.jed) {
    const J = fd(d.jed);
    if (J) {
      const nd9 = S.tab === 'gear' ? gJnd() : undefined;
      jSim(J, { id: J.id, node: nd9 });
      if (S.tab === 'gear' && gk === 'Phyl' && gtab === 'all') SZ.at = 'ph';
      jTabGo();
    }
    return;
  }
  if (d.jcp) {
    const q = jAt(+d.jcp),
      J = jJ(q);
    jSim(J, { id: J.id, node: q.node });
    jTabGo();
    return;
  }
  if (d.jcfg) {
    jSim(jUnD(D.U.find(u => u.n === d.jcfg)), { node: nd });
    GD = '';
    jTabGo();
    return;
  }
  if (d.jpu) {
    jN = null;
    GD = '';
    jPut(jUnD(D.U.find(u => u.n === d.jpu)), nd);
    return;
  }
  if (d.jput) {
    jN = null;
    jPut(fd(d.jput), nd);
    return;
  }
  if (d.jout) {
    jN = null;
    jGo(() => {
      S.jw = { ...S.jw, [d.jout]: 0 };
    });
    say('주얼을 뺐어요.');
    return;
  }
  if (d.jrm) {
    const J = fd(d.jrm);
    if (!confirmJ(b)) return;
    jwP(jwG().filter(z => z.id !== d.jrm));
    if (SZ?.id === d.jrm) SZ.id = undefined;
    jsUp();
    say(`${jnm(J)}: 보관함에서 지웠어요.`);
    return;
  }
  if (d.jio === 'in') {
    $('jfi').click();
    return;
  }
  if (d.jio === 'out') {
    const t = JSON.stringify({ poe2jewels: 1, list: jwG() }, null, 1);
    if (!dl) return copy(t, '여기서는 파일 저장이 안 돼서 내용을 복사했어요.');
    try {
      await dl.save({ filename: 'poe2-jewels.json', data: new Blob([t], { type: 'application/json' }) });
      say('주얼 보관함을 파일로 저장했어요.');
    } catch (x) {
      say(x.code === 'declined' ? '저장을 취소했어요.' : '저장하지 못했어요. 잠시 뒤 다시 눌러 주세요.');
    }
  }
});
const confirmJ = b => {
  if (b.dataset.sure) return true;
  b.dataset.sure = 1;
  b.textContent = '정말 삭제';
  setTimeout(() => {
    if (b.isConnected) {
      delete b.dataset.sure;
      b.textContent = '삭제';
    }
  }, 4000);
  return false;
};
document.addEventListener('change', async e => {
  const t = e.target;
  if (t.id === 'j-b') {
    JB = t.value;
    jsUp('#j-b');
  } else if (t.id === 'jfi' && t.files[0]) {
    let q;
    try {
      q = JSON.parse(await t.files[0].text());
    } catch (x) {}
    const ok = Array.isArray(q?.list)
      ? q.list
          .filter(
            z =>
              z &&
              typeof z.id === 'string' &&
              /^[\w-]+$/.test(z.id) &&
              (JMK[z.b] || JTL.includes(z.b) || z.u) &&
              Array.isArray(z.l) &&
              z.l.length <= 8 &&
              z.l.every(l => typeof l === 'string' && l.length < 200)
          )
          .map(z => ({
            ...jClean(z),
            n: String(z.n || '').slice(0, 30),
            ...(z.u ? { u: String(z.u) } : {}),
            ...(z.ct && !CATT[z.ct] ? { ct: '' } : {}),
            ...(z.cl ? { cl: [z.cl].flat().filter(l => typeof l === 'string' && l.length < 200) } : {})
          }))
      : [];
    if (!ok.length) {
      say('주얼 보관함 파일이 아니에요.');
      t.value = '';
      return;
    }
    const L = jwG(),
      h = new Set(L.map(z => z.id)),
      nw = ok.filter(z => !h.has(z.id));
    jwP([...nw, ...L].slice(0, 200));
    jsUp();
    say(`주얼 ${nw.length}개를 불러왔어요.`);
  }
});
