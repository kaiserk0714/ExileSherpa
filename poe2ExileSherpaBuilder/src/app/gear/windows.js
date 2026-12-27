// ---- 따로 뜨는 창
const gUF = () => (gset === 2 && gW(gk) ? on2(() => uFind(r.E.find(s => s.id === gk))) : uFind(r.E[gsel]));
const gFind = (h, ph, body) =>
  `<section class="gb"><div class="gi"><input id="gux" value="${esc(guQ)}" placeholder="${ph}" aria-label="${ph}" autocomplete="off"><div id="guxl">${body}</div></div></section>`;
function gDlg() {
  if (GD === 'res') return ['저항 계산 내역', `<div class="gn-rd">${resBox().replace('<details id="rsd"', '<details open')}</div>`];
  if (GD === 'rec') return gRecW();
  const c = gk.startsWith('Charm') && gtab === 'all',
    f = gk.startsWith('Flask') && gtab === 'all',
    j = gtab === 'etc',
    ph = gk === 'Phyl' && gtab === 'all';
  if (SZ) return [smTk(), szBox(), 2];
  if (j || ph) {
    if (GD === 'lib')
      return [
        '내 주얼 보관함',
        `<div class="row" style="margin-bottom:12px"><span class="gr dim">이 컴퓨터에 저장돼요</span><button class="btn" data-jio="out"${jwG().length ? '' : ' disabled'}>파일로 내보내기</button><button class="btn" data-jio="in">파일 불러오기</button><button class="btn on" data-gv="new">장비 새로만들기</button></div><section class="gb"><div class="gi">${gLib()}</div></section><input type="file" id="jfi" accept=".json,application/json" hidden>`
      ];
    if (GD === 'uni')
      return [
        '고유 주얼',
        `<section class="gb"><div class="gi">${
          jUse()
            .map(z => jUR(z, gJnd()))
            .join('') || '<p class="dim">이 레벨에 끼울 고유 주얼이 없어요.</p>'
        }<p class="dim">옵션이 무작위인 고유 주얼은 끼워도 DPS에 안 들어가요. 우물의 심장, 믿음의 분광기, 창백한 군주의 요구는 옵션을 고르면 들어가요.</p></div></section>`
      ];
    if (GD === 'swap')
      return [
        '추천 주얼',
        `<section class="gb"><div class="gh"><h3>희귀 주얼 추천 옵션</h3><label>베이스 <select id="j-b">${[['', '가장 좋은 것'], ...JBS.map(b => [b, jbn(b)])].map(([v, t]) => `<option value="${v}"${v === JB ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></label></div><div class="gi">${jRec()
          .map(z => jRR(z, gJnd()))
          .join('')}<p class="dim">수치는 가장 높은 값이에요.</p></div></section>`
      ];
    return null;
  }
  if (c) {
    if (GD === 'uni') return [`고유 호신부`, gFind('', '이름, 효과 검색 (예: 동결, 격분)', chFind())];
    return null;
  }
  if (f) {
    if (GD === 'uni') return ['고유 플라스크', gFind('', '이름, 효과 검색', flFind())];
    return null;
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
  const nm = esc(sn(s || gS2(gk)?.s || { name: gKn(gk) }));
  if (GD === 'edit' && s && !s2) return [`${nm} 수정`, `<div class="gv-ed">${wornBox(s)}${anCan(s) ? uaBox(s) : ''}</div>`];
  if (GD === 'rune' && s && !s2) return [`${nm} 룬`, `<div class="gv-ed">${runeBox(s)}</div>`];
  if (GD === 'forge' && s && !s2) return [`${nm} 룬벼림`, `<div class="gv-ed">${forgeBox(s)}</div>`];
  if (GD === 'uni')
    return [
      `${nm} 고유 아이템`,
      (s2 ? `<section class="gb"><h3>세트 2 무기 고르기</h3><div class="gi gv-w2">${ws2Sel(WS, gk)}</div></section>` : '') +
        gFind('', '고유·효과 검색', gUF())
    ];
  if (GD === 'swap' && s && !s2 && !GM) return [`${nm} 추천 장비`, gRecBox(s)];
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
