// ---- 고유 주얼 옵션 고르기: 왼쪽 고른 옵션, 가운데 고를 수 있는 옵션, 오른쪽 고유 카드
let szQ = '';
const szLK = '타락해서 바꿀 수 없어요. 타락 해제를 누르면 바꿀 수 있어요.',
  // 다 골랐는지: 우물의 심장 4개, 믿음의 분광기 1개, 창백한 군주의 요구는 하위와 중위(상위는 없을 수 있다)
  szFul = () => (SZ.af ? !!(SZ.af.lesser && SZ.af.moderate) : SZ.L.length >= (szU(HW) ? 4 : 1));
function szCfL() {
  const lk = !!SZ.c,
    n = SZ.af ? szAf.filter(t => SZ.af[t]).length : SZ.L.length,
    m = SZ.af ? 3 : szU(HW) ? 4 : 1,
    C = SZ.af ? psC() : 0,
    body = SZ.af
      ? PST.map(([t, k]) => {
          const a = SZ.af[t],
            q = a && AFFI[a];
          return a
            ? `<div class="rn an${SZ.cat === t ? ' at' : ''}"><button class="rnb" data-sz="cat:${t}" aria-pressed="${SZ.cat === t}"><span>${esc(psN(a))}</span><small>${Math.min(C(q[0]), q[1].length)} / ${q[1].length} 켜짐</small></button><button class="x" data-sz="af:${t}:"${lk ? ' disabled' : ''} aria-label="${esc(psN(a))} 빼기">✕</button></div>`
            : `<div class="sl em0${SZ.cat === t ? ' at' : ''}"><button class="em" data-sz="cat:${t}"${lk ? ' disabled' : ''}>+ ${k} 친화력 고르기</button></div>`;
        }).join('')
      : SZ.L.map(szSl).join('') + szAd(1, '옵션 고르기', lk).repeat(Math.max(0, m - n));
  return `<section class="p st"><div class="h"><b>착용 후 스탯</b></div><div id="rbh">${szHead()}</div></section><section class="p pp${SZ.cat !== 2 ? ' sel' : ''}"><button class="h" data-sz="cat:${SZ.af ? 'lesser' : 1}"><b class="ppx">고른 옵션</b><span>${n} / ${m}${lk ? ' (잠김)' : ''}</span></button>${body}</section><section class="p cc${SZ.cat === 2 ? ' sel' : ''}"><div class="hd"><div class="h"><b class="ccx">타락 부여</b>${lk ? COR : ''}</div><button class="btn sw" data-sz="cor" aria-pressed="${lk}">${lk ? '타락 해제' : '타락시키기'}</button></div>${lk ? (SZ.cl ? szSl(SZ.cl, 'c') : szAd(2, '고정 옵션 고르기')) : ''}</section>${wnN(jnG(SZ))}`;
}
const szCfg = () =>
  `<div id="szk" class="sm nt ue"><div class="sm-t"><h2><span class="sm-k bl">${smTk()}</span></h2><span class="sp"></span><button class="btn on" data-sz="wr"${szFul() ? ' title="보관함에 넣고 끼워요"' : ' disabled title="옵션을 다 고르면 켜져요"'}>착용</button><button class="btn" data-sz="x">닫기</button></div><div class="sm-g"><div class="c L" data-rbl="l">${szCfL()}</div><section class="p M">${szMid()}</section><div class="c R" id="gvpv">${szPv()}</div></div></div>`;
function szUm() {
  const lk = !!SZ.c,
    b0 = X ? szDp(szJo()) : 0,
    q = nzt(szQ),
    ht = t => !q || nzt(t).includes(q),
    bt = (v, on, x) => szB(v, on ? '빼기' : '고르기', lk || x, on),
    out = (t, L, h, A = '') => `${wnHd(t, L.length ? `고를 수 있는 ${t} ${L.length}개` : '', lk ? szLK : h || wnO())}${wnQi('szq', szQ, '이름·효과 검색')}${wnL(A + (L.join('') || '<p class="dim">검색 결과가 없어요</p>'))}`;
  if (szU(HW)) {
    const now = SZ.L.map(z => JD.H.indexOf(z.o?.m))
        .sort()
        .join(),
      b9 = X ? szDp({ l: [] }) : 0,
      g9 = new Set(SZ.L.map(z => z.o?.m[3])),
      pt = m => `<b class="${m[0] === 'P' ? 'ppx' : 'ssx'}">${m[0] === 'P' ? '접두' : '접미'}</b>`,
      A = q
        ? ''
        : jHW()
            .map(z =>
              wnR({
                t: `${T('추천 조합', 'Suggested set')}: ${z.t}`,
                s: z.L.map(m => `${pt(m)} ${m[1].map(l => esc(jko(top1(l)))).join(', ')}`).join('<br>'),
                d: b9 ? szDp({ l: z.l }) / b9 - 1 : undefined,
                b: szB(`hw:${z.k}`, z.id === now ? '적용됨' : '적용', lk || z.id === now),
                c: z.id === now ? 'on' : ''
              })
            )
            .join(''),
      L = JD.H.map((m, i) => ({ m, i }))
        .filter(z => ht(z.m[1].map(l => l + koL(l)).join(' ')))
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
        .sort((a, b) => Math.round((b.d - a.d) * 1e4) || a.x - b.x)
        .map(z =>
          wnR({
            t: z.m[1].map(l => smRg(l)).join('<br>'),
            s: pt(z.m),
            d: z.d,
            b: z.h ? bt(`rm:${z.k}`, 1) : bt(`hu:${z.i}`, 0, szN(z.m[0] === 'P' ? 1 : 0) >= 2 || g9.has(z.m[3])),
            c: z.h ? 'on' : ''
          })
        );
    return out('옵션', L, '', A);
  }
  if (szU(PB)) {
    const on = SZ.L[0]?.o?.g,
      bz = X ? szDp({ l: [] }) : 0,
      mn = [r.P.g.n, ...(WS?.c?.g ? [WS.c.g.n] : [])],
      N = new Set();
    return out(
      '스킬',
      D.G0.filter(g => !N.has(g.n) && N.add(g.n) && ht(g.k + g.n))
        .map(g => ({ g, m: mn.includes(g.n) }))
        .sort((a, b) => (b.g.n === r.P.g.n) - (a.g.n === r.P.g.n) || b.m - a.m || gn(a.g).localeCompare(gn(b.g), 'ko'))
        .map(({ g, m }) =>
          wnR({
            t: esc(gn(g)),
            s: m ? '내 주력 스킬' : '',
            d: m && bz ? szDp({ l: [`+3 to Level of all ${g.n} Skills`] }) / bz - 1 : undefined,
            b: on === g.n ? bt('rm:0', 1) : bt(`pb:${g.n}`, 0),
            c: on === g.n ? 'on' : ''
          })
        ),
      X ? '스킬 레벨 +3 기준' : ''
    );
  }
  const c = SZ.cat,
    C = psC(),
    a0 = { ...SZ.af, [c]: '' },
    bz = X ? szDp(szJo([], { af: a0 })) : 0;
  return out(
    '친화력',
    psKs(c)
      .filter(k => ht(psN(k) + k + psTag()[AFFI[k][0]] + AFFI[k][1].map(jko).join(' ')))
      .map(k => ({ k, d: bz ? szDp(szJo([], { af: { ...a0, [c]: k } })) / bz - 1 : 0, n: Math.min(C(AFFI[k][0]), AFFI[k][1].length) }))
      .sort((a, b) => Math.round((b.d - a.d) * 1e4) || b.n - a.n || psN(a.k).localeCompare(psN(b.k), 'ko'))
      .map(({ k, d, n }) => {
        const [t, E9] = AFFI[k],
          on = SZ.af[c] === k;
        return wnR({
          t: esc(psN(k)),
          s: `${psTag()[t]} 옵션이 붙은 장비 ${C(t)}개${E9.map((l, i) => `<br><span class="${i < n ? 'lt' : 'df'}">${esc(jko(l))}</span>`).join('')}`,
          d,
          b: on ? bt(`af:${c}:`, 1) : bt(`af:${c}:${k}`, 0),
          c: on ? 'on' : ''
        });
      })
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
    hint = lk ? '타락해서 바꿀 수 없어요. 타락 해제를 누르면 바꿀 수 있어요.' : szF() ? '접두 1개, 접미 1개까지 붙어요.' : `접두 ${szMx(1)}개, 접미 ${szMx(0)}개까지 붙어요. 왼쪽에서 칸을 더 열 수 있어요.`;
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
          ? `${szMx(c)}개가 다 찼어요. 하나를 빼세요.`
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
// 필수 표시와 거래소 체크를 저장하는 칸 이름
const szId = () => (szJw() ? (szPh() ? 'Phyl' : 'Jewel ' + (gJn + 1)) : `${szF() ? 'Flask' : 'Charm'} ${SZ.n}`);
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
  return gCard(k, z, { noPin: !GM, id: szId(), trx: szId() });
};
function szBox() {
  if (SZ.u) return szCfg();
  const jw = szJw(),
    lk = !!SZ.c,
    ds = lk ? ' disabled' : '',
    mx = jw ? 20 : lk ? 23 : 20;
  SZ.q = Math.max(0, Math.min(mx, Math.round(+SZ.q) || 0));
  const op = (v, t, l) =>
    `<option value="${esc(v)}"${v === SZ.b ? ' selected' : lvOk(l) ? '' : ' disabled'}>${esc(t)}${l ? ` (레벨 ${l})` : ''}</option>`;
  const bs = jw
        ? [...JBS, ...JTL].map(b => op(b, jbn(b), 0))
        : szF()
          ? flBs(SZ.n).map(b => op(b, T(KOI.B[b][0], b), ITM.B[b].r[0] || 1))
          : CHB.map(b => op(b[0], chBn(b[0]), b[6]));
  return `<div id="szk" class="sm${jw ? ' nt' : ''}"><div class="sm-t"><h2>${smTi()}</h2><label>종류${kindSel(jw ? (szPh() ? 'Phyl' : 'Jewel') : `${szF() ? 'Flask' : 'Charm'} ${SZ.n}`, lk)}</label><label>베이스<select id="sz-b"${ds}>${bs.join('')}</select></label>${
          jw
            ? `<label>제련된 기폭제<select id="sz-ct"${ds}><option value="">없음</option>${Object.keys(CTN)
                .map(k => `<option value="${esc(k)}"${k === SZ.ct ? ' selected' : ''}>${esc(CTN[k].match(/\((.+)\)/)[1])}</option>`)
                .join('')}</select></label>`
            : ''
        }<label>퀄리티<input type="number" id="sz-q" min="0" max="${mx}" value="${jw && !SZ.ct ? 0 : SZ.q}"${jw && (lk || !SZ.ct) ? ' disabled' : ''}><span>% (최대 ${mx})</span></label><span class="sp"></span>${GM ? '<button class="btn" data-sz="sv" title="끼지 않고 장비 보관함에 넣어요">저장</button>' : ''}<button class="btn on" data-sz="wr"${jw ? ' title="보관함에 넣고 끼워요"' : ''}>착용</button>${jw ? jTr(szJo(), 1, szId()) : szF() ? flTr(szC(), szId()) : chTr(szC(), szId())}<button class="btn" data-sz="x">취소</button></div><div class="sm-g"><div class="c L" data-rbl="l">${szLeft()}${wnN(jw ? jnB(SZ.b) : gNw ? (szF() ? '플라스크' : '호신부') : szF() ? T(KOI.B[SZ.b]?.[0], SZ.b) : chBn(SZ.b))}</div><section class="p M">${szMid()}</section><div class="c R" id="gvpv">${szPv()}</div></div></div>`;
}
