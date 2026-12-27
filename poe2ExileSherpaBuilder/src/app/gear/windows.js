// ---- 따로 뜨는 창
const gUF = () => (gset === 2 && gW(gk) ? on2(() => uFind(r.E.find(s => s.id === gk))) : uFind(r.E[gsel]));
// 모든 장비 창의 틀: 위 한 줄(할 일, 대상, 버튼), 왼쪽 지금 상태, 가운데 목록, 오른쪽 아이템. 왼쪽이나 가운데가 없으면 두 칸
const wnF = (tag, name, { l = '', m = '', r: R = '', b = '' }) => [
    `<span class="sm-k">${tag}</span>${name}`,
    `<div class="sm ue${l && m && R ? '' : R ? (l ? ' ue2' : ' ue3') : ' ue1'}"><div class="sm-t"><h2><span class="sm-k">${tag}</span><span class="sm-n">${name}</span></h2><span class="sp"></span>${b}<button class="btn on" data-gv="x">닫기</button></div><div class="sm-g">${l ? `<div class="c L" data-rbl="l">${l}</div>` : ''}${m}${R ? `<div class="c R" id="gvpv">${R}</div>` : ''}</div></div>`,
    2
  ],
  wnM = (t, n, x, b) =>
    `<section class="p M"><div class="mh"><b class="nnx">${t}</b>${n}<i>${x}</i></div><div class="ls" data-rbl="m" tabindex="0" aria-label="목록">${b}</div></section>`,
  wnS = (h, b, x = '') => `<section class="p"><div class="h"><b>${h}</b>${x}</div>${b}</section>`,
  // 지금 능력치
  wnQ = s => {
    const st = (t, b) => `<span><small>${t}</small><b>${b}</b></span>`,
      lv = s && lvOf(s);
    return `<section class="p st"><div class="h"><b>착용 후 스탯</b></div><div id="rbh">${X ? st('DPS', fm(X.a.dps)) : ''}${st('생명력', defOf().life.toLocaleString())}${lv ? st('착용 레벨', lv.w) : ''}</div></section>`;
  },
  gFind = (t, ph, body) =>
    wnM(t, '', `<input id="gux" value="${esc(guQ)}" placeholder="${ph}" aria-label="${ph}" autocomplete="off">`, `<div id="guxl">${body}</div>`);
// 룬 창: 왼쪽 소켓, 가운데 룬 목록. 고를 소켓은 RI(-1이면 빈 소켓)
function gRnW(s, card) {
  const q = skInfo(s),
    cur = rnCur(s),
    id = esc(s.id),
    n = Math.max(q?.n || 0, cur.length),
    own = ownW(s) && !S.rn?.[s.id],
    bond = own ? s.im.bond || [] : [],
    at = RI >= 0 && RI < cur.length ? RI : cur.length < n ? cur.length : -1,
    row = (_, i) =>
      cur[i]
        ? `<div class="rn an${at === i ? ' at' : ''}"><span>${esc(smKo(cur[i]))}<small>${rnL(cur[i], rkOf(s))
            .map(l => esc(koL(l)))
            .join('<br>')}</small></span><button class="btn" data-nb="${id}" data-ni="${i}">바꾸기</button><button class="x" data-nd="${i}" data-ns="${id}" aria-label="룬 빼기">✕</button></div>`
        : `<button class="rn no${at === i ? ' at' : ''}" data-nb="${id}"><span>${at === i ? '빈 소켓: 목록에서 룬을 고르세요' : '빈 소켓'}</span></button>`;
  return wnF('룬 넣기', esc(sn(s)), {
    l:
      wnQ(s) +
      wnS(
        '룬 소켓',
        (n ? Array.from({ length: n }, row).join('') : '<p class="dim ue-n">소켓이 없어요.</p>') +
          (q ? `<div class="ue-n">${skBar(s.id, q)}</div>` : '') +
          (bond.length ? `<p class="dim ue-n">결속 옵션(켜 주는 효과가 있을 때만): ${bond.map(l => esc(koL(l))).join(', ')}</p>` : ''),
        `<span>${cur.length} / ${n}</span>`
      ) +
      (S.rn?.[s.id] ? `<button class="btn" data-nr="${id}">처음 룬으로</button>` : ''),
    m: wnM(
      at >= 0 && cur[at] ? `${esc(smKo(cur[at]))} 자리에 넣을 룬` : '넣을 룬',
      '',
      `<input id="roq" value="${esc(roQ)}" placeholder="룬·효과 검색" aria-label="룬 검색" autocomplete="off">`,
      n ? `<div id="rol">${rnList(s)}</div>` : '<p class="dim">소켓을 먼저 추가하세요.</p>'
    ),
    r: card
  });
}
function gDlg() {
  if (GD === 'res')
    return wnF('저항', '계산 내역', { m: `<div class="c gn-rd">${resBox().replace('<details id="rsd"', '<details open')}</div>` });
  if (GD === 'rec') return gRecW();
  const c = gk.startsWith('Charm') && gtab === 'all',
    f = gk.startsWith('Flask') && gtab === 'all',
    j = gtab === 'etc',
    ph = gk === 'Phyl' && gtab === 'all';
  if (SZ) return [smTk(), szBox(), 2];
  if (j || ph) {
    const nJ = j ? `주얼 ${gJn + 1}` : '성구함 주얼',
      J = ph ? phJ() : jCel()[gJn]?.J,
      cd = gCard(ph ? 'Phyl' : 'Jewel', gJw(J));
    if (GD === 'lib')
      return wnF('주얼 보관함', nJ, {
        b: `<button class="btn" data-jio="out"${jwG().length ? '' : ' disabled'}>파일로 내보내기</button><button class="btn" data-jio="in">파일 불러오기</button><button class="btn" data-gv="new">장비 새로만들기</button><input type="file" id="jfi" accept=".json,application/json" hidden>`,
        m: wnM('보관함', `<b>${jwG().length}개</b>`, '이 컴퓨터에 저장돼요', gLib()),
        r: cd
      });
    if (GD === 'uni') {
      const L = jUse();
      return wnF('고유 아이템으로 변경', nJ, {
        m: wnM(
          '고유 주얼',
          `<b>${L.length}개</b>`,
          '',
          `${
            L.map(z => jUR(z, gJnd())).join('') || '<p class="dim">이 레벨에 끼울 고유 주얼이 없어요.</p>'
          }<p class="dim">옵션이 무작위인 고유 주얼은 끼워도 DPS에 안 들어가요. 우물의 심장, 믿음의 분광기, 창백한 군주의 요구는 옵션을 고르면 들어가요.</p>`
        ),
        r: cd
      });
    }
    if (GD === 'swap')
      return wnF('추천 주얼', nJ, {
        m: wnM(
          '희귀 주얼 추천 옵션',
          '',
          `<label>베이스 <select id="j-b">${[['', '가장 좋은 것'], ...JBS.map(b => [b, jbn(b)])].map(([v, t]) => `<option value="${v}"${v === JB ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`,
          `${jRec()
            .map(z => jRR(z, gJnd()))
            .join('')}<p class="dim">수치는 가장 높은 값이에요.</p>`
        ),
        r: cd
      });
    return null;
  }
  if (c || f) {
    const i = +gk.slice(-1);
    return GD === 'uni'
      ? wnF('고유 아이템으로 변경', esc(gKn(gk)), {
          m: c ? gFind('고유 호신부', '이름, 효과 검색 (예: 동결, 격분)', chFind()) : gFind('고유 플라스크', '이름, 효과 검색', flFind()),
          r: gCard(gk, c ? gCh(i) : gFl(i))
        })
      : null;
  }
  if (RB) {
    const s2 = RB.set === 2,
      h = s2 ? rb2() : rbBox(rbS());
    if (h) return [smTk(), h, 2];
  }
  const s = gSel(),
    s2 = gset === 2 && gW(gk);
  if (!KOI || !AF) return GD ? ['장비', '<p class="dim">장비 정보를 불러오는 중이에요.</p>'] : null;
  if (!s && !s2) return null;
  const nm = esc(sn(s || gS2(gk)?.s || { name: gKn(gk) })),
    card = () => gCard(gk, s ? gIt(gk, s) : null);
  if (GD === 'edit' && s && !s2 && uOf(s)) return ueBox(s);
  if (GD === 'rune' && s && !s2) return RNS ? gRnW(s, card()) : null;
  if (GD === 'forge' && s && !s2) return wnF('장비 룬벼림', nm, { l: wnQ(s), m: wnM('룬벼림', '', '', forgeBox(s)), r: card() });
  if (GD === 'uni')
    return wnF('고유 아이템으로 변경', nm, {
      l: s2 ? wnS('세트 2 무기 고르기', `<div class="ue-n gv-w2">${ws2Sel(WS, gk)}</div>`) : '',
      m: gFind('고유 아이템', '고유·효과 검색', gUF()),
      r: s2
        ? on2(() => {
            const q = gSel();
            return gCard(gk, q ? gIt(gk, q) : null, { noPin: 1 });
          })
        : card()
    });
  if (GD === 'swap' && s && !s2 && !GM) return wnF('추천 장비', nm, { m: wnM('추천 장비', '', '', gRecBox(s)), r: card() });
  return null;
}
const gJnd = () => {
  const c = jCel()[gJn];
  return gtab === 'etc' && c?.on ? c.nd : undefined;
};
const gLib = () => {
  const L = jwG();
  return (
    L.map(J =>
      jCard(
        J,
        X && !(gk === 'Phyl' && gtab === 'all') ? jdH(jDps(J.l, gJnd())) : '',
        `<button class="btn on" data-gjl="${J.id}"${gk === 'Phyl' && gtab === 'all' && J.u ? ' disabled title="고유는 못 끼워요"' : ''}>넣기</button><button class="btn" data-jed="${J.id}">수정</button><button class="btn" data-jrm="${J.id}">삭제</button>`
      )
    ).join('') || '<p class="dim">저장한 주얼이 없어요. 장비 새로만들기로 시작하세요.</p>'
  );
};
// 플라스크 거래소
function flTr(c) {
  if (c.u) return tuA(flUn(c)).replace('class="lk', 'class="btn');
  const Z = trS(),
    pc = Z.p / 100,
    F = c.m.map(([g, , v]) => ({
      id: `explicit.stat_${ITM.F[g][1]}`,
      ...(v ? { value: { min: v < 1 ? v : Math.max(1, Math.floor(v * pc)) } } : {})
    })),
    P = trPr();
  return `<a class="btn" target="_blank" rel="noopener noreferrer" href="${esc(turl({ status: { option: Z.st }, filters: { ...trRty(F.length ? 'mg' : 'no'), ...P }, type: (Z.s === 'kr' && KOI.B[c.b]?.[0]) || c.b, stats: [{ type: 'and', filters: F }] }))}">거래소</a>`;
}
function flFind() {
  const k = +gk.slice(-1),
    nz = t => t.toLowerCase().replace(/\s/g, ''),
    q = nz(guQ),
    L = D.U.filter(
      u =>
        ITM.B[u.b]?.k === flT(k) &&
        !u.alt &&
        lvOk(u.l) &&
        (!q || nz(`${u.k || ''} ${u.n} ${u.bk || ''} ${u.b} ${u.m.map(i => D.S[i].join(' ')).join(' ')}`).includes(q))
    ),
    c = flAt(k);
  return `<p class="dim">${L.length ? `${L.length}개 찾았어요` : '찾는 플라스크가 없어요.'}</p>${L.map(u => `<div class="opt">${gTh(u.n, 'u', u.b)}<div class="gr"><b class="nl u">${esc(fulN(u))}</b><small class="ef">${u.m.map(i => esc(jrg(T(D.S[i][1], D.S[i][0])))).join('<br>')}</small></div>${tuA(u).replace('class="lk', 'class="btn')}${c?.u === u.n ? '<span class="tg jon">착용 중</span>' : `<button class="btn on" data-flu="${esc(u.n)}">착용</button>`}</div>`).join('')}`;
}
