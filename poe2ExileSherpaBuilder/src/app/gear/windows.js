// ---- 따로 뜨는 창
const gUF = () => (gset === 2 && gW(gk) ? on2(() => uFind(r.E.find(s => s.id === gk))) : uFind(r.E[gsel]));
// 왼쪽 맨 아래의 아이템 이름 한 줄
const wnN = n => `<section class="p sm-n" title="${esc(n)}">${esc(n)}</section>`;
// 모든 장비 창의 틀: 위 한 줄(창 이름, 버튼), 왼쪽 스탯과 칸, 가운데 목록, 오른쪽 아이템. 왼쪽이 없으면 이름은 목록 아래에 둔다
const wnF = (tag, name, { l = '', m = '', r: R = '', b = '', c = 'bl', x = 'data-gv="x"' }) => [
    tag,
    `<div class="sm ue${l ? '' : ' ue3'}"><div class="sm-t"><h2><span class="sm-k ${c}">${tag}</span></h2><span class="sp"></span>${b}<button class="btn" ${x}>닫기</button></div><div class="sm-g">${l ? `<div class="c L" data-rbl="l">${l}${wnN(name)}</div>` : ''}<section class="p M">${m}${l ? '' : wnN(name)}</section><div class="c R" id="gvpv">${R}</div></div></div>`,
    2
  ],
  wnHd = (t, n, x) => `<div class="mh"><b class="ppx">${t}</b><b id="wnc">${n}</b><i>${x}</i></div>`,
  wnQi = (id, v, ph) => `<div class="lq"><input id="${id}" value="${esc(v)}" placeholder="${ph}" aria-label="${ph}" autocomplete="off"></div>`,
  wnL = (b, id = '') => `<div class="ls"${id ? ` id="${id}"` : ''} data-rbl="m" tabindex="0" aria-label="목록">${b}</div>`,
  wnO = () => (X ? 'DPS 많이 오르는 순' : ''),
  wnC = (n, k) => (n > k ? `${n}개 중 ${k}개` : `${n}개`),
  wnS = (h, b, x = '') => `<section class="p"><div class="h"><b>${h}</b>${x}</div>${b}</section>`,
  wnT = (h, x) => wnS(h, '', `<span>${x}</span>`),
  // 목록 한 줄: 그림, 이름과 설명, DPS 변화, 버튼
  wnR = ({ im = '', t, s = '', d, b = '', at = '', c = '' }) =>
    `<div class="tr lr${im ? ' im' : ''} ${c}"${at}>${im}<b><div>${t}</div>${s ? `<small>${s}</small>` : ''}</b>${d === undefined ? '<span></span>' : smPc(d)}<span class="lb">${b}</span></div>`,
  // 지금 능력치
  wnQ = s => {
    const st = (t, b) => `<span><small>${t}</small><b>${b}</b></span>`,
      lv = s && lvOf(s);
    return `<section class="p st"><div class="h"><b>착용 후 스탯</b></div><div id="rbh">${X ? `<span id="gvdps"><small>DPS</small><b>${fm(X.a.dps)}</b></span>` : ''}${st('생명력', defOf().life.toLocaleString())}${lv ? st('착용 레벨', lv.w) : ''}</div></section>`;
  };
// ---- 고유 목록: 줄을 누르면 오른쪽에 그 아이템이 나온다. 처음에는 지금 낀 것, 비었으면 맨 위 아이템
let GP = '',
  guL = [],
  guPD = {};
// 고유 아이템 즐겨찾기 (이 브라우저). 즐겨찾기한 고유는 목록 맨 위에 놓는다
let FAV9 = null;
const favG = () => {
    if (FAV9) return FAV9;
    try {
      FAV9 = new Set(JSON.parse(localStorage.getItem('poe2fav') || '[]'));
    } catch (e) {
      FAV9 = new Set();
    }
    return FAV9;
  },
  favOn = n => favG().has(n),
  favT = n => {
    const F = favG();
    F.has(n) ? F.delete(n) : F.add(n);
    try {
      localStorage.setItem('poe2fav', JSON.stringify([...F]));
    } catch (e) {}
  },
  favCmp = (a, b) => favOn(b.n) - favOn(a.n);
document.addEventListener('click', e => {
  const b = e.target.closest('[data-fav]');
  if (!b) return;
  e.preventDefault();
  e.stopPropagation();
  favT(b.dataset.fav);
  say(favOn(b.dataset.fav) ? '즐겨찾기에 넣었어요. 목록 맨 위에 보여요.' : '즐겨찾기에서 뺐어요.');
  gUp();
}, true);
const wOn = '<em class="won">착용 중</em>',
  guRow = (u, { d, on, b, s, n = gn(u), x = '' }) =>
    wnR({
      im: gTh(u.n, 'u', u.b),
      t: `<button type="button" class="fav${favOn(u.n) ? ' on' : ''}" data-fav="${esc(u.n)}" aria-pressed="${favOn(u.n)}" title="${favOn(u.n) ? '즐겨찾기 빼기' : '즐겨찾기'}" aria-label="즐겨찾기">★</button><span class="nl u">${esc(n)}</span>${on ? wOn : ''}${x}`,
      s,
      d,
      b,
      at: ` data-gp="${esc(u.n)}"`,
      c: GP === u.n ? 'on' : ''
    }),
  guBt = (u, on, w, tr) => (on ? '' : `<button class="btn on" ${w}>착용</button>`) + (tr || tuA(u).replace('class="lk', 'class="btn')),
  guEf = u => u.m.map(i => esc(jrg(T(D.S[i][1], D.S[i][0])))).join('<br>');
function gPvU(n) {
  const u = D.U.find(u => u.n === n && !u.alt) || D.U.find(u => u.n === n),
    i = +gk.slice(-1);
  if (!u) return '';
  if (gtab === 'etc') return gCard('Jewel', gJw(jUnD(u)), { noPin: 1 });
  if (gk.startsWith('Charm')) return gCard(gk, gCh(i, { u: n }), { noPin: 1 });
  if (gk.startsWith('Flask')) return gCard(gk, gFl(i, { u: n }), { noPin: 1 });
  const f = () => altCard(gk, { uw: n });
  return gset === 2 && gW(gk) ? on2(f) : f();
}
const guR = (z, card) => (GP || (!z && guL[0]) ? gPvU(GP || guL[0]) : card());
$('t-gear').addEventListener('click', e => {
  const b = e.target.closest('[data-gp]');
  if (!b || e.target.closest('button,a')) return;
  GP = b.dataset.gp;
  for (const q of b.parentNode.querySelectorAll('[data-gp]')) q.classList.toggle('on', q === b);
  $('gvpv').innerHTML = gPvU(GP);
  gpPv();
});
// 줄을 눌러 고르기만 해도(착용 전) 왼쪽 DPS를 그 아이템을 꼈을 때 값으로 미리 보여 준다
function gpPv() {
  if (!X) return;
  const e = document.getElementById('gvdps');
  if (!e) return;
  const p = guPD[GP],
    b = e.querySelector('b');
  b.textContent = fm(p == null ? X.a.dps : p);
  b.classList.toggle('up', p != null && p > X.a.dps);
  b.classList.toggle('dn', p != null && p < X.a.dps);
}
const guF = () => (gk.startsWith('Charm') ? chFind() : gk.startsWith('Flask') ? flFind() : gUF());
const guW = (tag, name, h, kind, l, F, z, card) =>
  wnF(tag, name, {
    l: l + (kind ? wnT('종류', esc(kind)) : ''),
    m: wnHd(h, F.n, F.x) + wnQi('gux', guQ, '이름·효과 검색') + wnL(F.h, 'guxl'),
    r: guR(z, card)
  });
// ---- 룬 넣기: 고를 소켓은 RI(-1이면 빈 소켓)
function gRnW(s, card, n9) {
  const q = skInfo(s),
    cur = rnCur(s),
    id = esc(s.id),
    n = Math.max(q?.n || 0, cur.length),
    own = ownW(s) && !S.rn?.[s.id],
    bond = own ? s.im.bond || [] : [],
    at = RI >= 0 && RI < cur.length ? RI : cur.length < n ? cur.length : -1,
    row = (_, i) =>
      cur[i]
        ? `<div class="rn an${at === i ? ' at' : ''}"><button class="rnb" data-nb="${id}" data-ni="${i}" aria-pressed="${at === i}" title="눌러서 바꾸기"><span>${esc(smKo(cur[i]))}</span><small>${rnL(
            cur[i],
            rkOf(s)
          )
            .map(l => esc(koL(l)))
            .join('<br>')}</small></button><button class="x" data-nd="${i}" data-ns="${id}" aria-label="룬 빼기">✕</button></div>`
        : `<button class="rn no${at === i ? ' at' : ''}" data-nb="${id}"><span>빈 소켓 ${i + 1}</span></button>`,
    F = n ? rnList(s) : null;
  return wnF('룬 넣기', n9, {
    l:
      wnQ(s) +
      `<section class="p rr sel"><div class="h"><b class="rrx">룬 소켓</b><span>${cur.length} / ${n}</span></div>${Array.from({ length: n }, row).join('')}</section>` +
      (bond.length ? `<p class="dim ue-n">결속 옵션(켜 주는 효과가 있을 때만): ${bond.map(l => esc(koL(l))).join(', ')}</p>` : '') +
      (S.rn?.[s.id] ? `<button class="btn" data-nr="${id}">처음 룬으로</button>` : ''),
    m: F
      ? wnHd('룬', F.n, F.x) + wnQi('roq', roQ, '이름·효과 검색') + wnL(F.h, 'rol')
      : wnHd('룬', '', '') + wnL('<p class="dim">소켓은 장비 수정하기나 장비 새로만들기에서 추가해요.</p>'),
    r: card
  });
}
const gUpL = (id, F) => {
  $(id).innerHTML = F.h;
  $('wnc').innerHTML = F.n;
  $(id).previousElementSibling.previousElementSibling.querySelector('i').innerHTML = F.x;
};
function gDlg() {
  if (GD === 'res') return ['저항 계산 내역', `<div class="gn-rd">${resBox().replace('<details id="rsd"', '<details open')}</div>`];
  if (GD === 'rec') return gRecW();
  const c = gk.startsWith('Charm') && gtab === 'all',
    f = gk.startsWith('Flask') && gtab === 'all',
    j = gtab === 'etc',
    ph = gk === 'Phyl' && gtab === 'all';
  if (SZ) return [smTk(), szBox(), 2];
  if (j || ph) {
    const J = ph ? phJ() : jCel()[gJn]?.J,
      nJ = J ? (J.u ? jnG(J) : jnB(J.b)) : T('주얼', 'Jewel'),
      cd = () => gCard(ph ? 'Phyl' : 'Jewel', gJw(J));
    if (GD === 'lib') {
      const n = jwG().length;
      return wnF('주얼 보관함에서 넣기', nJ, {
        l:
          wnQ() +
          wnS(
            '보관함',
            `<div class="wnb"><button class="btn" data-jio="out"${n ? '' : ' disabled'}>파일로 내보내기</button><button class="btn" data-jio="in">파일 불러오기</button></div><input type="file" id="jfi" accept=".json,application/json" hidden>`,
            '<span>이 컴퓨터에 저장</span>'
          ),
        m: wnHd('내 주얼 보관함', `저장한 주얼 ${n}개`, ph ? '' : wnO()) + wnL(gLib()),
        r: GP && jwG().some(z => z.id === GP) ? gLbC(GP) : cd()
      });
    }
    if (GD === 'uni') {
      const F = juF();
      return guW('고유 주얼로 변경', nJ, '고유 주얼', '', wnQ() + wnT('주얼 칸', `주얼 ${gJn + 1}`), F, J, cd);
    }
    return null;
  }
  if (c || f) {
    if (GD !== 'uni') return null;
    const i = +gk.slice(-1),
      z = c ? gCh(i) : gFl(i),
      F = guF();
    return guW(
      c ? '고유 호신부로 변경' : '고유 플라스크로 변경',
      z ? z.n1 : gKn(gk),
      c ? '고유 호신부' : '고유 플라스크',
      gKn(gk),
      wnQ(),
      F,
      z,
      () => gCard(gk, z)
    );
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
  const nm = sn(s || gS2(gk)?.s || { name: gKn(gk) }),
    // 장비 이름: 고유는 이름, 나머지는 베이스. 비었으면 부위
    inm = s => {
      const z = s ? gIt(gk, s) : null;
      return !z ? nm : z.u ? gn(z.u) : T(KOI.B[z.b]?.[0], z.b);
    },
    card = () => gCard(gk, s ? gIt(gk, s) : null);
  if (GD === 'edit' && s && !s2 && uOf(s)) return ueBox(s);
  if (GD === 'rune' && s && !s2) return RNS ? gRnW(s, card(), inm(s)) : null;
  if (GD === 'forge' && s && !s2) {
    const F = foRows(s);
    return wnF('장비 룬벼림', inm(s), {
      l: wnQ(s) + wnT('룬벼림 상태', F.st),
      m: wnHd('룬벼림', F.n ? (F.n > 1 ? `결과 ${F.n}개 중 고르기` : '결과 1개') : '', X && F.n ? 'DPS 변화' : '') + wnL(F.h),
      r: card()
    });
  }
  if (GD === 'uni') {
    const w = s2 ? on2(gSel) : s,
      z = w && !(s2 && gS2e(gS2(gk))) ? (s2 ? on2(() => gIt(gk, w)) : gIt(gk, w)) : null,
      // 무기 종류는 끼고 있는 것 기준, 나머지는 부위 이름
      kd = gW(gk) ? (w ? (k => (k ? wpNm(k) : gKn(gk)))(wpKey(w.key || w.og?.key || '')) : gKn(gk)) : gKn(gk);
    return guW(
      '고유 아이템으로 변경',
      s2 ? (z ? on2(() => inm(w)) : gKn(gk)) : inm(s),
      T(`고유 ${kd}`, 'Uniques'),
      s2 ? '' : kd,
      wnQ(s2 ? null : s) + (s2 ? wnS('세트 2 무기', `<div class="ue-n gv-w2">${ws2Sel(WS, gk)}</div>`) : ''),
      guF(),
      z,
      () => (s2 ? on2(() => gCard(gk, z, { id: trxK(gk, 1) })) : card())
    );
  }
  return null;
}
const gJnd = () => {
  const c = jCel()[gJn];
  return gtab === 'etc' && c?.on ? c.nd : undefined;
};
// 주얼 보관함: DPS가 많이 오르는 순. 성구함은 DPS를 안 보여 주고 저장한 순서대로
const gLbC = id => gCard('Jewel', gJw(jwG().find(z => z.id === id)), { noPin: 1 });
const gLib = () => {
  const ph = gk === 'Phyl' && gtab === 'all',
    L = jwG().map(J => ({ J, d: X && !ph ? jDps(jEff(J), gJnd()) : undefined }));
  if (!ph) L.sort((a, b) => Math.round((b.d - a.d) * 1e4) || 0);
  return (
    L.map(({ J, d }) =>
      wnR({
        im: gTh(J.u || J.b, jcl(J), J.b),
        t: `<span class="nl ${J.u ? 'u' : ''}">${J.u ? `${T('고유 주얼', 'Unique jewel')} · ${esc(jnG(J))}` : esc(J.n && J.n !== jbn(J.b) ? `${jnB(J.b)} (${J.n})` : jnB(J.b))}</span>`,
        s: jLs(J).replace(/<br>/g, ' · '),
        d,
        b: `${!ph && jWh(J.id).length ? '<button class="btn wear-on" disabled>착용 중</button>' : `<button class="btn on" data-gjl="${J.id}"${ph && J.u ? ' disabled title="고유는 못 끼워요"' : ''}>착용</button>`}${J.u && ![HW, PB, PS].includes(J.u) ? '' : `<button class="btn" data-jed="${J.id}">수정</button>`}<button class="btn" data-jrm="${J.id}">삭제</button>`,
        at: ` data-glb="${J.id}"`,
        c: GP === J.id ? 'on' : ''
      })
    ).join('') || '<p class="dim">저장한 주얼이 없어요. 주얼 새로만들기로 시작하세요.</p>'
  );
};
$('t-gear').addEventListener('click', e => {
  const b = e.target.closest('[data-glb]');
  if (!b || e.target.closest('button,a')) return;
  GP = b.dataset.glb;
  for (const q of b.parentNode.querySelectorAll('[data-glb]')) q.classList.toggle('on', q === b);
  $('gvpv').innerHTML = gLbC(GP);
});
// 고유 주얼 목록
const juF = () => {
  const nz = t => t.toLowerCase().replace(/\s/g, ''),
    q = nz(guQ),
    A = D.U.filter(
      u =>
        u.sl === '주얼' &&
        !u.alt &&
        lvOk(u.l) &&
        (!q || nz(`${u.k || ''} ${u.n} ${u.bk || ''} ${u.b} ${u.m.map(i => D.S[i].join(' ')).join(' ')}`).includes(q))
    )
      .map(u => {
        const J = jUnD(u);
        return { u, J, d: J.l.length ? jDps(jEff(J), gJnd()) : 0 };
      })
      .sort((a, b) => Math.round((b.d - a.d) * 1e3) || gn(a.u).localeCompare(gn(b.u), 'ko')),
    on = jCel()[gJn]?.J?.u,
    nd = gJnd(),
    jk = nd === undefined ? '' : ` data-jk="${nd}"`;
  guL = A.map(z => z.u.n);
  return {
    n: wnC(A.length, A.length),
    x: wnO(),
    h:
      A.map(({ u, J, d }) => {
        const cfg = [HW, PB, PS].includes(u.n);
        return guRow(u, {
          d,
          on: on === u.n,
          s: cfg ? '옵션을 고른 뒤 넣어요' : guEf(u),
          b: cfg
            ? `<button class="btn on" data-jcfg="${esc(u.n)}"${jk}>옵션 고르기</button>${u.n === HW ? jTr(J) : tuA(u).replace('class="lk', 'class="btn')}`
            : guBt(u, on === u.n, `data-jpu="${esc(u.n)}"${jk}`)
        });
      }).join('') || '<p class="dim">검색 결과가 없어요</p>'
  };
};
// 플라스크 거래소
function flTr(c, t) {
  if (c.u) return tuA(flUn(c)).replace('class="lk', 'class="btn');
  const Z = trS(),
    pc = Z.p / 100,
    off = S.trx?.[t] || [],
    F = c.m.filter(m => !off.includes(tkey(flLn(m)[0]))).map(([g, , v]) => ({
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
    ).sort(favCmp),
    c = flAt(k);
  guL = L.map(u => u.n);
  return {
    n: wnC(L.length, L.length),
    x: '',
    h:
      L.map(u => guRow(u, { on: c?.u === u.n, s: guEf(u), b: guBt(u, c?.u === u.n, `data-flu="${esc(u.n)}"`) })).join('') ||
      '<p class="dim">검색 결과가 없어요</p>'
  };
}
