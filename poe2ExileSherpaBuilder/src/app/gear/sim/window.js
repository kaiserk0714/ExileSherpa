// ---- 창: 위 한 줄(종류, 베이스, 퀄리티, 단추), 왼쪽 넣은 옵션, 가운데 고를 목록, 오른쪽 완성된 아이템
const smShut = new Set(),
  smL = { lv: 0 },
  SMN = ['접미', '접두', '타락 부여', '룬 소켓', '액체 감정 주입'],
  SMC = ['ss', 'pp', 'cc', 'rr', 'nn'],
  SMX = () => [
    ['일반', ''],
    ['심연', '아이템마다 1개'],
    ['에센스', '해당 에센스로만 붙음'],
    ['피의 제련', '피의 징표로만 붙음, 아이템마다 1개'],
    ['타락 부여', ''],
    ['룬', ''],
    ['합금', '해당 합금으로만 붙음'],
    [T('균열', 'Breach'), '균열에서 만든 반지, 허리띠에만 붙음']
  ],
  SMO = [0, 2, 1, 7, 6, 5, 3, 4];
const CTN = {
    Flesh: '육체 (생명력)',
    Neural: '신경 (마나)',
    Carapace: '갑각 (방어도, 회피, 에너지 보호막)',
    "Uul-Netol's": '울네톨 (물리)',
    "Xoph's": '조프 (화염)',
    "Tul's": '툴 (냉기)',
    "Esh's": '에쉬 (번개)',
    "Chayula's": '차율라 (카오스)',
    Reaver: '강탈자 (공격)',
    Sibilant: '쇳소리 (시전)',
    Skittering: '달리는 (속도)',
    Adaptive: '적응형 (능력치)',
    Necrotic: '괴사 (소환수)'
  },
  RKY = { Rune: '룬', SoulCore: '영혼 핵', Idol: '우상' };
// 퀄리티 최대: 무기와 방어구 30, 반지와 목걸이는 20에 최대 퀄리티 옵션을 더한 값
const qMax = () =>
  qlOk(RB.b)
    ? 30
    : catOk(RB.b)
      ? 20 +
        [...(AF.I[RB.b] || []), ...rbLines()]
          .filter((l, i, L) => L.findIndex(q => tkey(q) === tkey(l)) === i)
          .reduce((a, l) => {
            const m = l.match(/^\+?(\d+)% to Maximum Quality$/i);
            return a + (m ? +m[1] : 0);
          }, 0)
      : 0;
const smRg = l => esc(koL(l).replace(/\((-?[\d.]+)-(-?[\d.]+)\)/g, '($1~$2)')),
  smNm = l =>
    l
      .map(q => {
        const h = koL(q),
          n = numsOf(q).length;
        return n === 1
          ? lbN(h)
          : n === 2 && S.lang !== 'en'
            ? h
                .replace(/\s*[+-]?[\d.]+~[+-]?[\d.]+%?/, '')
                .replace(/\s+/g, ' ')
                .trim()
            : h;
      })
      .join(' / ');
const smTg = v => {
  const n = { d: '심연', e: '에센스', b: '피의 제련', r: '룬', y: '합금', m: '액체 감정', g: T('균열', 'Breach') }[v];
  return n ? `<em class="gv-tg ${v}">${n}</em>` : '';
};
const smTier = (a, k, at) =>
  `<select ${at} aria-label="티어">${k < 0 ? '<option value="-1" selected>범위 밖</option>' : ''}${a.t
    .map((t, i) => [t, i])
    .reverse()
    .map(
      ([t, i]) =>
        `<option value="${i}"${i === k ? ' selected' : ''}${lvOk(t[0]) ? '' : ' disabled'}>T${a.t.length - i}${lvOk(t[0]) ? '' : ` (${t[0]}레벨부터)`}</option>`
    )
    .join('')}</select>`;
// 넣은 옵션 한 칸. key: 옵션 번호, 타락 부여는 c
function smSlot(z, key, lk) {
  const c = key === 'c',
    a = (c ? rbC() : rbA()).find(a => a.i === z.g),
    k = a ? tierAt(a, z.l, z.k ?? -1) : -1,
    F = rbFld(a, k, z.l).filter(f => f.x >= 0 && (!a || k < 0 || /~/.test(f.rg))),
    nm = smNm(z.l),
    ds = lk ? ' disabled' : '',
    cs = c ? 0 : smL.cs?.[key],
    v = z.tg || '';
  return `<div class="sl${a && k < 0 ? ' bad' : ''}" data-key="${key}"><span class="n" title="${esc(z.l.map(koL).join('\n'))}">${esc(nm)}${cs ? ` <small class="bo">×${fmN(cs)}</small>` : ''}</span>${
    c || !a
      ? ''
      : a.d
        ? smTg(XK[a.d])
        : `<select class="tgs ${v}" data-tgs="${key}"${ds} aria-label="옵션 종류">${[
            ['', '일반'],
            ['f', '분열'],
            ['d', '심연']
          ]
            .map(([k, t]) => `<option value="${k}"${k === v ? ' selected' : ''}>${t}</option>`)
            .join('')}</select>`
  }<button class="x" data-sm="rm:${key}"${ds} aria-label="${esc(nm)} 빼기">✕</button><span class="v">${a ? smTier(a, k, `data-smt="${key}"${ds}`) : ''}${F.map(f => `<input type="number" step="any" min="0" value="${f.v}" data-smv="${key}" data-rj="${f.j}" data-rx2="${f.x}"${ds} aria-label="${esc(f.nm || nm)} 수치"><span data-rg="${f.j}-${f.x}">${f.rg}</span>`).join('')}</span></div>`;
}
const smAdd = (c, t, d) => `<div class="sl em0"><button class="em" data-sm="cat:${c}"${d ? ' disabled' : ''}>+ ${t}</button></div>`,
  smHead = (c, n, lk) =>
    `<button class="h" data-sm="cat:${c}" aria-pressed="${RB.cat === c}"><b class="${SMC[c]}x">${SMN[c]}</b><span>${n}${lk ? ' (잠김)' : ''}</span></button>`;
const smKo = n => T(RNS?.get(n)?.[1] || KOI.R?.[n], n),
  smRl = n => rnL(n, rkOf({ id: '', key: KOI.B[RB.b][1] })),
  COR = '<b class="tk">타락함</b>';
function smLeft() {
  const lk = !!RB.c,
    ix = RB.L.map((z, i) => [z, i]),
    sec = (c, body) => `<section class="p ${SMC[c]}${RB.cat === c ? ' sel' : ''}">${body}</section>`;
  {
    let i = 0;
    const cs = rbZ().cs || {};
    smL.cs = RB.L.map(z => {
      const v = cs[i];
      i += z.l.length;
      return v;
    });
  }
  const box = c => {
    const L = ix.filter(([z]) => z.ty === (c ? 'P' : 'S'));
    return sec(
      c,
      smHead(c, `${L.length} / ${afMx(RB.b)}`, lk) +
        L.map(([z, i]) => smSlot(z, i, lk)).join('') +
        smAdd(c, `${SMN[c]} 추가`, lk).repeat(Math.max(0, afMx(RB.b) - L.length))
    );
  };
  const fx = ix.filter(
      ([z]) =>
        z.ty !== 'P' &&
        z.ty !== 'S' &&
        (z.ty !== 'I' || (rbFld(null, -1, z.l).some(f => f.x >= 0) && (z.top || []).some(l => /\(-?[\d.]+-/.test(l))))
    ),
    sk = rbSk(),
    t = bTy(RB.b);
  const fxH = fx.length
    ? `<section class="p fxs"><div class="h"><b>고정 옵션</b></div>${fx
        .map(([z, i]) => {
          const F = rbFld(null, -1, z.l).filter(f => f.x >= 0),
            g = (z.top || []).flatMap(l => toks(l));
          return `<div class="rn"><span>${esc(smNm(z.l))}</span>${F.map((f, j) => `<input type="number" step="any" value="${f.v}" data-smv="${i}" data-rj="${f.j}" data-rx2="${f.x}"${lk ? ' disabled' : ''} aria-label="${esc(smNm(z.l))} 수치"><small>${g[j]?.r ? rgT(Math.min(g[j].lo, g[j].hi), Math.max(g[j].lo, g[j].hi)) : ''}</small>`).join('')}${z.ty === 'I' ? '' : `<button class="x" data-sm="rm:${i}"${lk ? ' disabled' : ''} aria-label="빼기">✕</button>`}</div>`;
        })
        .join('')}</section>`
    : '';
  const rn =
    SW2 || !sk.n
      ? ''
      : sec(
          3,
          smHead(3, `${RB.rn.length} / ${sk.n}`) +
            Array.from({ length: sk.n }, (_, i) => {
              const n = RB.rn[i],
                tg = i >= sk.b ? COR : '';
              return n
                ? `<div class="rn"><span title="${esc(smKo(n))}">${esc(smKo(n))} <small>${smRl(n)
                    .map(l => esc(koL(l)))
                    .join(', ')}</small></span>${tg}<button class="x" data-sm="rr:${i}" aria-label="룬 빼기">✕</button></div>`
                : `<button class="rn no" data-sm="cat:3"><span>+ 룬 넣기</span>${tg}</button>`;
            }).join('')
        );
  const an =
    t !== 'Amulet'
      ? ''
      : sec(
          4,
          smHead(4, '노드 1개', lk) +
            (RB.an
              ? `<div class="rn an"><span>${esc(smAn(RB.an))}${emH(anNd(RB.an) || {})}</span><button class="x" data-sm="ra"${lk ? ' disabled' : ''} aria-label="핵심 노드 빼기">✕</button></div>`
              : smAdd(4, '노드 고르기', lk))
        );
  const up = !SW2 && skUp(RB.b),
    cor = rbC().length
      ? sec(
          2,
          `<div class="hd"><div class="h"><b class="ccx">타락 부여</b>${lk ? COR : ''}</div><button class="btn sw" data-sm="cor" aria-pressed="${lk}">${lk ? '타락 해제' : '타락시키기'}</button></div>${lk ? (up ? `<div class="pick" role="group" aria-label="타락 결과"><button data-sm="cm:s" aria-pressed="${RB.c === 's'}">소켓 추가</button><button data-sm="cm:o" aria-pressed="${RB.c === 'o'}">고정 옵션 부여</button></div>` : '') + (RB.c === 'o' ? (RB.cl ? smSlot(RB.cl, 'c') : smAdd(2, '고정 옵션 고르기')) : '') : ''}`
        )
      : '';
  return `<section class="p st"><div class="h"><b>착용 후 스탯</b></div><div id="rbh">${rbHead()}</div></section>${box(1)}${box(0)}${fxH}${rn}${an}${cor}`;
}
const smAn = n => {
  const q = [...E.N.values()].find(z => z.t === 1 && z.n === n);
  return q ? nm(q) : n;
};
// 목걸이에 주입할 수 있는 핵심 노드. DPS는 이 아이템에 붙였을 때 오르는 만큼
let anM = null,
  anQ = '';
function smNod() {
  const z = rbZ({ an: '' }),
    k = JSON.stringify([z, S.lv, nodes.length, X?.a.dps]);
  if (anM?.k === k) return anM.L;
  const h = new Set([...nodes, ...VN()]),
    b = X ? rbWith(z) : 0,
    L = (AF.AN || [])
      .filter(i => E.N.has(i) && !h.has(i))
      .map(i => {
        const n = E.N.get(i);
        return { n, d: b ? rbWith(rbZ({ an: n.n })) / b - 1 : 0 };
      })
      .sort((a, b) => Math.round((b.d - a.d) * 1e4) || nm(a.n).localeCompare(nm(b.n)));
  anM = { k, L };
  return L;
}
const smPc = d => (Math.abs(d) >= 0.0005 ? `<span class="${d > 0 ? 'u' : 'u dn'}">${pcD(d)}</span>` : '<span></span>'),
  smRow = (h, sel, d, b, on) => `<div class="tr${on ? ' on' : ''}"><b>${h}</b>${sel || '<span></span>'}${smPc(d)}${b}</div>`,
  smBt = (c, t, d, x) => `<button class="btn${x ? ' rmv' : ''}" data-sm="${c}"${d ? ' disabled' : ''}>${t}</button>`;
function smMid() {
  const c = RB.cat,
    lk = !!RB.c,
    b0 = X ? rbWith(rbZ()) : 0,
    X9 = X && !RB.fk,
    D = z => (b0 ? rbWith(z) / b0 - 1 : 0),
    LK = '타락해서 바꿀 수 없어요. 타락 해제를 누르면 바꿀 수 있어요.';
  let G = [],
    n = 0,
    hint = X9 ? 'DPS가 많이 오르는 순' : '',
    nmL = '붙을 수 있는 옵션';
  if (c < 3) {
    const cor = c === 2,
      on = cor ? (RB.cl ? [RB.cl.g] : []) : RB.L.map(z => z.g),
      full = !cor && RB.L.filter(z => z.ty === (c ? 'P' : 'S')).length >= afMx(RB.b),
      off = cor ? !lk : lk,
      A = (cor ? rbC() : rbA()).filter(a => (cor || a.p === !!c) && !(SW2 && a.d === 5));
    const bC = cor && b0 ? rbWith(rbZ({ cl: null, c: RB.c || 'o' })) : 0,
      L = A.map((a, o) => {
        const h = on.includes(a.i),
          z = h && !cor ? RB.L.find(z => z.g === a.i) : h ? RB.cl : rbSt(a),
          k = h ? tierAt(a, z.l, z.k ?? -1) : z.k,
          l = h && k >= 0 ? a.t[k][1].map(midl) : z.l;
        return {
          a,
          k,
          o,
          h,
          d: cor
            ? bC
              ? rbWith(rbZ({ cl: l, c: 'o' })) / bC - 1
              : 0
            : h
              ? b0
                ? b0 / Math.max(1, rbWith(rbMinus(a.i))) - 1
                : 0
              : D(rbZ({ add: { l, g: a.i, ty: c ? 'P' : 'S', tg: XK[a.d] } }))
        };
      }).sort((x, y) => Math.round((y.d - x.d) * 1e4) || x.o - y.o);
    n = L.length;
    if (off) hint = cor ? '왼쪽 타락시키기를 누르면 추가할 수 있어요.' : LK;
    else if (cor && RB.cl) hint = '다른 걸 고르면 바뀌어요.';
    else if (full) hint = '3개가 다 찼어요. 하나를 빼세요.';
    const X9 = SMX(),
      row = ({ a, k, h, d }) =>
        smRow(
          (k >= 0 ? a.t[k][1] : (cor ? RB.cl : RB.L.find(z => z.g === a.i)).l).map(l => `<div>${smRg(l)}</div>`).join('') +
            (a.d === 6 ? `<small>${esc(T(...a.src.split('|').reverse()))}</small>` : ''),
          smTier(a, k, h ? `data-smt="${cor ? 'c' : RB.L.findIndex(z => z.g === a.i)}"${off ? ' disabled' : ''}` : `data-smp="${a.i}"`),
          d,
          h ? smBt(`rm:${cor ? 'c' : RB.L.findIndex(z => z.g === a.i)}`, '빼기', off, 1) : smBt(`ad:${a.i}`, '추가', off || full),
          h
        );
    G = SMO.flatMap(k => {
      const g = L.filter(z => z.a.d === k);
      if (!g.length) return [];
      if (k !== 5) return [{ k: 'o' + k, c: 'g' + k, n: X9[k][0], h: X9[k][1], L: g.map(row) }];
      return [...new Set(g.map(z => z.a.src))].map(q => ({
        k: 'o5' + q,
        c: 'g5',
        n: `${XRN[q][1]} (룬)`,
        h: `룬 ${smKo(XRN[q][0])}: 넣으면 붙음`,
        L: g.filter(z => z.a.src === q).map(row)
      }));
    });
  } else if (c === 3) {
    const sk = rbSk(),
      full = RB.rn.length >= sk.n,
      ks = rkOf({ id: '', key: KOI.B[RB.b][1] }),
      L = [...(RNS?.values() || [])]
        .map(z => ({ z, e: z[2].filter(e => ks.includes(e[0])) }))
        .filter(q => q.e.length && lvOk(Math.max(...q.e.map(e => e[2]))))
        .map((q, o) => ({ ...q, o, d: D(Object.assign(rbZ(), { rn: full ? RB.rn : [...RB.rn, q.z[0]] })) }));
    if (full && b0) for (const q of L) q.d = rbWith(Object.assign(rbZ(), { rn: [...RB.rn.slice(0, -1), q.z[0]] })) / b0 - 1;
    L.sort((x, y) => Math.round((y.d - x.d) * 1e4) || x.o - y.o);
    n = L.length;
    nmL = '넣을 수 있는 룬';
    if (full) hint = RB.rn.length ? '소켓이 다 찼어요. 넣으면 마지막 룬과 바뀌어요.' : '';
    G = Object.keys(RKY).map(k => ({
      k: 'r' + k,
      c: 'g6',
      n: RKY[k],
      h: '',
      L: L.filter(q => q.e[0][3] === k).map(q =>
        smRow(
          `<div>${esc(smKo(q.z[0]))}${RAR(q.z[0]) ? ' <span class="tg">구하기 어려움</span>' : ''}</div>${q.e
            .flatMap(e => e[1])
            .map(l => `<small>${esc(koL(l))}</small>`)
            .join('')}`,
          '',
          q.d,
          smBt(`ar:${q.z[0]}`, full ? '바꾸기' : '넣기')
        )
      )
    }));
  } else
    return anMid(smNod(), 'smq', anQ, lk ? LK : '', n => [
      RB.an === n.n,
      RB.an === n.n ? smBt('ra', '빼기', lk, 1) : smBt(`an:${n.id}`, RB.an ? '바꾸기' : '추가', lk)
    ]);
  G = G.filter(g => g.L.length);
  const op = G.some(g => !smShut.has(g.k));
  smL.G = G.map(g => g.k);
  return `<div class="mh"><b class="${SMC[c]}x">${SMN[c]}</b><b>${nmL} ${n}개</b><i>${hint}</i></div><div class="th"><span>${c < 3 ? '옵션' : '이름'} <button class="ga" data-sm="ga">${op ? '모두 접기' : '모두 펼치기'}</button></span><span>${c < 3 ? '티어' : ''}</span><span class="r">${X && !RB.fk ? 'DPS' : ''}</span><span></span></div><div class="ls" data-rbl="m${c}" tabindex="0" aria-label="목록">${
    G.map((g, x) => {
      const o = !smShut.has(g.k);
      return `<button class="gh ${g.c}" style="top:${x * 36}px;bottom:${(G.length - 1 - x) * 36}px" data-sm="g:${esc(g.k)}" aria-expanded="${o}"><i>${o ? '▾' : '▸'}</i><b>${g.n}</b><span>${g.h}</span><em>${g.L.length}개</em></button>${o ? g.L.join('') : ''}`;
    }).join('') || '<p class="dim">고를 것이 없어요.</p>'
  }</div>`;
}
// 액체 감정 주입 목록: 노드, 필요한 액체 감정 셋, DPS 변화. bt(노드) = [고른 노드인지, 버튼]
const anMid = (A, id, q0, lk, bt) => {
  const q = nzt(q0),
    L = A.filter(z => anHit(z.n, q)),
    M = L.slice(0, 80);
  return (
    `<div class="mh"><b class="ppx">주입</b><b>넣을 수 있는 노드 ${wnC(L.length, M.length)}</b><i>${lk || wnO()}</i></div>` +
    wnQi(id, q0, '이름·효과 검색') +
    `<div class="ls" data-rbl="m4" tabindex="0" aria-label="목록">${
      M.map(({ n, d }) => {
        const [on, b] = bt(n);
        return `<div class="tr an4${on ? ' on' : ''}"><b><div>${esc(nm(n))}</div><small>${(n._s || n.s).map(i => line(i)).join('<br>')}</small></b>${emH(n) || '<span></span>'}${smPc(d)}<span class="lb">${b}</span></div>`;
      }).join('') || '<p class="dim">검색 결과가 없어요</p>'
    }</div>`
  );
};
const D9 = i => T(D.S[i][1], D.S[i][0]) || D.S[i][0],
  rbMinus = g => {
    const L0 = RB.L;
    RB.L = L0.filter(z => z.g !== g);
    try {
      return rbZ();
    } finally {
      RB.L = L0;
    }
  };
// 창 제목: 고치는 창인지 새로 만드는 창인지 먼저 보이게
const SMT = {
    g: ['장비 수정하기', '장비 새로만들기'],
    c: ['호신부 수정하기', '호신부 새로만들기'],
    f: ['플라스크 수정하기', '플라스크 새로만들기'],
    j: ['주얼 수정하기', '주얼 새로만들기']
  },
  smT = (k, n) => SMT[k][n ? 1 : 0],
  smTk = () => (SZ?.u ? '고유 주얼 옵션 고르기' : smT(!SZ ? 'g' : szJw() ? 'j' : szF() ? 'f' : 'c', gNw)),
  smTi = () => `<span class="sm-k${gNw ? ' n' : ''}">${smTk()}</span>`;
function rbBox(s) {
  if (!RB || (RB.set || 1) !== (SW2 ? 2 : 1) || RB.slot !== s.id) return '';
  const G = rbBG(s),
    K0 = SUO.filter(k => G[k]),
    lk = !!RB.c,
    ds = lk ? ' disabled' : '',
    ct = catOk(RB.b),
    ql = qlOk(RB.b),
    mx = qMax();
  RB.q = Math.max(0, Math.min(Math.max(mx, lk ? RB.q : 0), RB.q));
  if ((RB.cat > 2 && (RB.cat === 3 ? SW2 || !rbSk().n : bTy(RB.b) !== 'Amulet')) || (RB.cat === 2 && !rbC().length)) RB.cat = 1;
  return `<div id="rbk" class="sm"><div class="sm-t"><h2>${smTi()}</h2><label>종류${kindSel(RB.slot, lk)}</label><label>베이스<select id="rb-b"${ds}>${K0.map(
    k => {
      const h = G[k]
        .map(n => `<option value="${esc(n)}"${n === RB.b ? ' selected' : ''}>${esc(T(KOI.B[n][0], n))} (레벨 ${KOI.B[n][2]})</option>`)
        .join('');
      return K0.length > 1 ? `<optgroup label="${SUN[k]}">${h}</optgroup>` : h;
    }
  ).join('')}</select></label>${
    ct
      ? `<label>기폭제<select id="rb-ct"${ds}><option value="">없음</option>${Object.keys(CTN)
          .map(k => `<option value="${esc(k)}"${k === RB.ct ? ' selected' : ''}>${CTN[k]}</option>`)
          .join('')}</select></label>`
      : ''
  }<label>퀄리티<input type="number" id="rb-q" min="0" max="${mx}" value="${ql || RB.ct ? RB.q : 0}"${lk || (!ql && !RB.ct) ? ' disabled' : ''}><span>% (최대 ${mx})</span></label><span class="sp"></span><button class="btn" data-sm="sv" title="${GM ? '끼지 않고 추천 장비함에 넣어요' : '끼지 않고 만들어 둔 장비에 넣어요'}">저장</button><button class="btn on" data-rs="1"${RB.fk && wpNo(RB.slot, RB.kt) ? ' disabled' : ''}>착용</button>${trBtn(s, 1)}<button class="btn" data-rc="1">취소</button></div><div class="sm-g"><div class="c L" data-rbl="l">${smLeft()}${wnN((SW2 ? RM(2) + ' ' : '') + (gNw ? (RB.kt ? wpNm(RB.kt) : gKn(RB.slot)) : T(KOI.B[RB.b]?.[0], RB.b)))}</div><section class="p M">${smMid()}</section><div class="c R" id="gvpv">${gPrev()}</div></div></div>`;
}
const rbUp = f => {
  const s2 = SW2;
  if (s2) sw2Off();
  const y = scrollY,
    t = $('t-gear').scrollTop,
    q = [...document.querySelectorAll('[data-rbl]')].map(e => [e.dataset.rbl, e.scrollTop]);
  gear();
  $('t-gear').scrollTop = t;
  const sc = () => {
    for (const [k, v] of q) {
      const e = document.querySelector(`[data-rbl="${k}"]`);
      if (e) e.scrollTop = v;
    }
  };
  sc();
  setTimeout(sc);
  scrollTo(0, y);
  if (f) document.querySelector(f)?.focus({ preventScroll: true });
  if (s2) sw2On();
};
const rbGo = f => {
    if (IM) {
      HS.push(snap());
      if (HS.length > 30) HS.shift();
    }
    f();
    const y = scrollY,
      t = $('t-gear').scrollTop;
    gen(1);
    $('t-gear').scrollTop = t;
    scrollTo(0, y);
  },
  rbWear = id => {
    mtOff(id);
    GD = '';
    const m = {};
    for (const k in WU) if (k !== id) m[k] = WU[k].n;
    S.uni = 2;
    S.uw = m;
    if (S.ed?.rr) {
      S.ed.rr = { ...S.ed.rr };
      delete S.ed.rr[id];
    }
  };
let rbT = 0;
