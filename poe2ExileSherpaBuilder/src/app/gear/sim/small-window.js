// 고유 주얼의 가운데 목록
let szQ = '';
const szUR = (t, sub, d, b, on) => `<div class="tr${on ? ' on' : ''}"><b><div>${t}</div>${sub}</b><span></span>${smPc(d)}${b}</div>`,
  szSr = ph => `<input id="szq" value="${esc(szQ)}" placeholder="${ph}" aria-label="${ph}" autocomplete="off">`,
  szLK = '타락해서 바꿀 수 없어요. 타락 해제를 누르면 바꿀 수 있어요.';
function szUm() {
  const c = SZ.cat,
    lk = !!SZ.c,
    b0 = X ? szDp(szJo()) : 0;
  if (szU(HW)) {
    const now = SZ.L.map(z => JD.H.indexOf(z.o?.m))
        .sort()
        .join(),
      b9 = X ? szDp({ l: [] }) : 0,
      A = jHW().map(z => {
        const on = z.id === now;
        return szUR(
          z.t,
          `<small>${z.s}</small>${z.L.map(m => `<small><b class="${m[0] === 'P' ? 'ppx' : 'ssx'}">${m[0] === 'P' ? '접두' : '접미'}</b> ${m[1].map(l => esc(jko(top1(l)))).join(', ')}</small>`).join('')}`,
          b9 ? szDp({ l: z.l }) / b9 - 1 : 0,
          on ? szB(`hw:${z.k}`, '적용됨', 1) : szB(`hw:${z.k}`, '적용', lk),
          on
        );
      });
    const full = szN(c) >= 2,
      g9 = new Set(SZ.L.map(z => z.o?.m[3])),
      L = JD.H.map((m, i) => ({ m, i }))
        .filter(z => z.m[0] === (c ? 'P' : 'S'))
        .map((z, x) => {
          const k = SZ.L.findIndex(q => q.o?.m === z.m),
            h = k >= 0;
          return {
            ...z,
            x,
            k,
            h,
            d: !b0
              ? 0
              : h
                ? b0 / Math.max(1, szDp(szJo(SZ.L.filter((_, i) => i !== k)))) - 1
                : szDp(szJo([...SZ.L, { o: hwO(z.m), l: z.m[1].map(midl) }])) / b0 - 1
          };
        })
        .sort((a, b) => Math.round((b.d - a.d) * 1e4) || a.x - b.x);
    return szLs(
      [
        { k: 'zh', c: 'g5', n: '추천 조합', h: '가장 높은 수치 기준, 접두 2개와 접미 2개', L: A },
        {
          k: 'zu',
          c: 'g1',
          n: '심연',
          h: '',
          L: L.map(z =>
            szUR(
              z.m[1].map(l => smRg(l)).join('<br>'),
              '',
              z.d,
              z.h ? szB(`rm:${z.k}`, '빼기', lk, 1) : szB(`hu:${z.i}`, '추가', lk || full || g9.has(z.m[3])),
              z.h
            )
          )
        }
      ],
      L.length,
      lk ? szLK : full ? '2개가 다 찼어요. 하나를 빼면 추가할 수 있어요.' : X ? 'DPS가 많이 오르는 순' : '',
      { t: `<b class="${SMC[c]}x">${SMN[c]}</b>`, k: 'hw' + c }
    );
  }
  if (szU(PB)) {
    const on = SZ.L[0]?.o.g,
      q = nzt(szQ),
      bz = X ? szDp({ l: [] }) : 0,
      mn = [r.P.g.n, ...(WS?.c?.g ? [WS.c.g.n] : [])],
      N = new Set();
    const L = D.G0.filter(g => !N.has(g.n) && N.add(g.n) && (!q || nzt(g.k + g.n).includes(q)))
      .map(g => ({ g, m: mn.includes(g.n) }))
      .sort((a, b) => (b.g.n === r.P.g.n) - (a.g.n === r.P.g.n) || b.m - a.m || gn(a.g).localeCompare(gn(b.g), 'ko'));
    const row = ({ g, m }) =>
      szUR(
        esc(gn(g)),
        '',
        m && bz ? szDp({ l: [`+3 to Level of all ${g.n} Skills`] }) / bz - 1 : 0,
        on === g.n ? szB('rm:0', '빼기', lk, 1) : szB(`pb:${g.n}`, on ? '바꾸기' : '추가', lk),
        on === g.n
      );
    return szLs(
      [
        { k: 'zm', c: 'g5', n: '내 주력 스킬', h: '스킬 레벨 +3 기준', L: L.filter(z => z.m).map(row) },
        { k: 'zs', c: 'g0', n: '다른 스킬', h: '', L: L.filter(z => !z.m).map(row) }
      ],
      L.length,
      lk ? szLK : szSr('스킬 이름 검색'),
      { nm: '고를 수 있는 스킬', k: 'pb' }
    );
  }
  const C = psC(),
    nm = PST.find(z => z[0] === c)[1],
    a0 = { ...SZ.af, [c]: '' },
    bz = X ? szDp(szJo([], { af: a0 })) : 0,
    L = psKs(c)
      .map(k => ({ k, d: bz ? szDp(szJo([], { af: { ...a0, [c]: k } })) / bz - 1 : 0, n: Math.min(C(AFFI[k][0]), AFFI[k][1].length) }))
      .sort((a, b) => Math.round((b.d - a.d) * 1e4) || b.n - a.n || psN(a.k).localeCompare(psN(b.k), 'ko'));
  return szLs(
    [
      {
        k: 'za',
        c: 'g5',
        n: `${nm} 친화력`,
        h: '장비에 맞는 태그의 옵션이 많을수록 위에서부터 켜져요',
        L: L.map(({ k, d, n }) => {
          const [t, E9] = AFFI[k],
            on = SZ.af[c] === k;
          return szUR(
            `${esc(psN(k))} <small class="il">${psTag()[t]} 옵션이 붙은 장비 ${C(t)}개</small>`,
            E9.map((l, i) => `<small class="${i < n ? 'lt' : 'df'}">${esc(jko(l))}</small>`).join(''),
            d,
            on ? szB(`af:${c}:`, '빼기', lk, 1) : szB(`af:${c}:${k}`, SZ.af[c] ? '바꾸기' : '추가', lk),
            on
          );
        })
      }
    ],
    L.length,
    lk ? szLK : X ? 'DPS가 많이 오르는 순' : '',
    { nm: '고를 수 있는 친화력', k: 'ps' + c }
  );
}
function szMid() {
  if (SZ.u && SZ.cat !== 2) return szUm();
  const jw = szJw(),
    c = SZ.cat,
    lk = !!SZ.c;
  let G,
    hint = '',
    n = 0;
  if (!jw) {
    hint = lk ? '타락해서 바꿀 수 없어요. 타락 해제를 누르면 바꿀 수 있어요.' : '접두 1개, 접미 1개까지 붙어요. 다른 걸 추가하면 바뀌어요.';
    const A = szA();
    n = A.length;
    G = [1, 0].map(p => ({
      k: 'z' + p,
      c: p ? 'zp' : 'zs',
      n: SMN[p],
      h: '',
      L: A.filter(o => +o.p === p).map(o => {
        const i = SZ.L.findIndex(z => z[0] === o.i),
          h = i >= 0,
          t = h ? SZ.L[i][1] : szPk(o),
          [a, b] = o.R(t);
        return `<div class="tr${h ? ' on' : ''}"><b><div>${esc(o.tx(t, b ? `(${a}~${b})` : a))}</div></b>${szTi(o, t, h ? `data-szt="${i}"` : `data-szp="${o.i}"`, lk)}<span class="lv">${Math.max(1, o.lv(t))}</span>${h ? szB(`rm:${i}`, '빼기', lk, 1) : szB(`ad:${o.i}`, '추가', lk || !lvOk(o.lv(t)))}</div>`;
      })
    }));
  } else {
    const cor = c === 2,
      on = o => (cor ? SZ.cl?.o === o : SZ.L.some(z => z.o === o)),
      full = !cor && szN(c) >= szMx(c),
      off = cor ? SZ.c !== 'o' : !szOp(c),
      cur = szJo(),
      b0 = X ? szDp(cur) : 0,
      bC = cor && b0 ? szDp(szJo(SZ.L, { cl: null })) : 0,
      md = o => o.l.map(midl),
      has = new Set(SZ.L.filter(z => z.o && !z.o.d).map(z => z.o.m[3]));
    const L = jAll()
      .filter(o => jFit(o, SZ.b) && (cor ? o.c : !o.c && o.p === !!c))
      .map((o, x) => {
        const h = on(o),
          z = { o, l: md(o) };
        let d = 0;
        if (b0)
          d = cor
            ? szDp(szJo(SZ.L, { cl: md(o) })) / Math.max(1, bC) - 1
            : h
              ? b0 / Math.max(1, szDp(szJo(SZ.L.filter(z => z.o !== o)))) - 1
              : szDp(szJo([...SZ.L, z])) / b0 - 1;
        return { o, h, d, x };
      })
      .sort((a, b) => Math.round((b.d - a.d) * 1e4) || a.x - b.x);
    n = L.length;
    hint = cor
      ? off
        ? '왼쪽에서 타락시키고 고정 옵션을 고르세요.'
        : SZ.cl
          ? '다른 걸 고르면 바뀌어요.'
          : ''
      : off
        ? '타락해서 바꿀 수 없어요. 타락 해제를 누르면 바꿀 수 있어요.'
        : full
          ? `${szMx(c)}개가 다 찼어요. 하나를 빼면 추가할 수 있어요.`
          : jRad(SZ.b)
            ? szAt()
              ? '지금 찍은 반경 안 패시브 수로 계산해요'
              : '주얼 슬롯을 찍으면 반경 옵션도 계산해요'
            : X
              ? 'DPS가 많이 오르는 순'
              : '';
    const row = ({ o, h, d }) => {
      const i = cor ? 'c' : SZ.L.findIndex(z => z.o === o),
        z = cor ? SZ.cl : SZ.L[i];
      return `<div class="tr${h ? ' on' : ''}"><b>${o.l.map(l => `<div>${smRg(jIL(l))}</div>`).join('')}${jRS(o.l[0])}</b><span></span>${smPc(d)}${h ? szB(`rm:${i}`, '빼기', !!SZ.c && !cor && !z.co, 1) : szB(`ad:${o.i}`, '추가', off || (full && !(o.d && SZ.L.some(z => z.o?.d === o.d && !z.co === !SZ.c && z.o.p === o.p))) || (!cor && has.has(o.m[3]) && !o.d))}</div>`;
    };
    G = cor
      ? [{ k: 'zc', c: 'g4', n: '고정 옵션', h: '타락으로만 붙음', L: L.map(row) }]
      : [
          [0, 'g0', '일반', ''],
          [2, 'g6', '액체 감정', '해당 액체 감정으로만 붙음, 아이템마다 1개'],
          [1, 'g1', '심연', '아이템마다 1개']
        ].map(([k, c9, t, h]) => ({ k: 'zj' + k, c: c9, n: t, h, L: L.filter(z => z.o.d === k).map(row) }));
  }
  return szLs(G, n, hint, jw ? { t: `<b class="${SMC[c]}x">${SMN[c]}</b>`, k: 'j' + c + SZ.b } : { lv: 1, k: SZ.k });
}
const szPv = () => {
  const k = szJw() ? (szPh() ? 'Phyl' : 'Jewel') : `${szF() ? 'Flask' : 'Charm'} ${SZ.n}`;
  let z;
  if (szJw()) {
    const J = szJo();
    z = gJw({ ...J, n: SZ.n0 });
    if (!SZ.u && !SZ.L.length) {
      z.rar = 'no';
      z.n2 = '일반';
    }
  } else z = szF() ? gFl(SZ.n, szC()) : gCh(SZ.n, szC());
  return gCard(k, z, { noPin: !GM, id: szJw() && !szPh() ? 'Jewel ' + (gJn + 1) : k });
};
function szBox() {
  const jw = szJw(),
    lk = !!SZ.c,
    ds = lk ? ' disabled' : '',
    mx = jw ? 20 : lk ? 23 : 20;
  SZ.q = Math.max(0, Math.min(mx, Math.round(+SZ.q) || 0));
  const op = (v, t, l) =>
    `<option value="${esc(v)}"${v === SZ.b ? ' selected' : lvOk(l) ? '' : ' disabled'}>${esc(t)}${l ? ` (레벨 ${l})` : ''}</option>`;
  const u9 = SZ.u ? jU(SZ) : null,
    bs = u9
      ? [`<option>${esc(fulN(u9))}</option>`]
      : jw
        ? [...JBS, ...JTL].map(b => op(b, jbn(b), 0))
        : szF()
          ? flBs(SZ.n).map(b => op(b, T(KOI.B[b][0], b), ITM.B[b].r[0] || 1))
          : CHB.map(b => op(b[0], chBn(b[0]), b[6]));
  return `<div id="szk" class="sm${jw ? ' nt' : ''}"><div class="sm-t"><h2>${smTi(gNw ? (jw ? '주얼' : szF() ? '플라스크' : '호신부') : u9 ? fulN(u9) : jw ? jbn(SZ.b) : szF() ? T(KOI.B[SZ.b]?.[0], SZ.b) : chBn(SZ.b))}</h2><label>종류${kindSel(jw ? (szPh() ? 'Phyl' : 'Jewel') : `${szF() ? 'Flask' : 'Charm'} ${SZ.n}`, lk)}</label><label>베이스<select id="sz-b"${u9 ? ' disabled' : ds}>${bs.join('')}</select></label>${
    u9
      ? ''
      : `${
          jw
            ? `<label>제련된 기폭제<select id="sz-ct"${ds}><option value="">없음</option>${Object.keys(CTN)
                .map(k => `<option value="${esc(k)}"${k === SZ.ct ? ' selected' : ''}>${esc(CTN[k].match(/\((.+)\)/)[1])}</option>`)
                .join('')}</select></label>`
            : ''
        }<label>퀄리티<input type="number" id="sz-q" min="0" max="${mx}" value="${jw && !SZ.ct ? 0 : SZ.q}"${jw && (lk || !SZ.ct) ? ' disabled' : ''}><span>% (최대 ${mx})</span></label>`
  }<span class="sp"></span><button class="btn" data-sz="sv" title="${jw ? '끼지 않고 내 주얼 보관함에 넣어요' : `끼지 않고 만들어 둔 ${szF() ? '플라스크' : '호신부'}에 넣어요`}">저장</button><button class="btn on" data-sz="wr"${jw ? ' title="보관함에 넣고 끼워요"' : ''}>착용</button>${jw ? jTr(szJo(), 1) : szF() ? flTr(szC()) : chTr(szC())}<button class="btn" data-sz="x">취소</button></div><div class="sm-g"><div class="c L" data-rbl="l">${szLeft()}</div><section class="p M">${szMid()}</section><div class="c R" id="gvpv">${szPv()}</div></div></div>`;
}
