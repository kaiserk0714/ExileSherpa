// ---- 장비 화면(빌드 보기, 레벨링 가이드 같이 씀): 위는 한 줄(탭, 저항, 단추), 아래는 장비 칸 / 고른 장비 / 코멘트 세 칸
// 예전 구간 장비, 호신부, 주얼 코멘트는 그 화면에서 처음 보이는 칸의 코멘트 맨 앞으로 옮긴다
function cmGr(cm) {
  for (const [a, b] of [
    ['gear', 'gear:Weapon 1'],
    ['gear:charm', 'gear:Charm 1'],
    ['gear:jewel', 'gear:Jewel 1']
  ]) {
    const v = cm[a]?.trim();
    if (v) cm[b] = [v, cm[b]].filter(Boolean).join('\n');
    delete cm[a];
  }
  return cm;
}
// 저항 한 줄: 목표는 한 번만 적고 모자란 값은 빨간색
function resN(nb, A9) {
  if (!RSV) return '<div class="gn-r"></div>';
  const [a, b] = A9 || RSV,
    C = S.hand && !IM ? GRC.find(z => S.lv <= z[0]) : null;
  const one = i => {
    const im = i === 3 && a.imm,
      tg = C ? C[i === 3 ? 4 : 3] : a.cap[i],
      bad = !im && (C ? a.t[i] < tg && a.v[i] < a.cap[i] : !a.ok[i] || (b && !b.ok[i])),
      t = im ? '면역' : bad ? `목표 ${tg}%까지 ${tg - a.t[i] > 0 ? tg - a.t[i] : tg - b.t[i]}% 부족` : '';
    return `<span style="color:${RCOL[i]}"${t ? ` title="${t}"` : ''}>${ek(RKEY[i])} <b class="${bad ? 'dn' : ''}">${im ? '면역' : `${a.v[i]}%`}</b></span>`;
  };
  return `<div class="gn-r" role="group" aria-label="저항"><span><b>저항</b>${C && C[3] ? ` <small>목표 ${C[3]}%</small>` : ''}</span>${[0, 1, 2, 3].map(one).join('')}${nb ? '' : '<button class="lk" data-gv="res" aria-haspopup="dialog">계산 내역</button>'}</div>`;
}
// 주얼 화면 위쪽: 활성화된 주얼 슬롯 수와 패시브에서 확인하는 단추
const gnJs = () => {
  const n = jSock().length;
  return `<div class="gn-j"><span>활성화 주얼 슬롯: <b>${n}개</b></span><button class="btn" data-gv="tree"${n ? '' : ' disabled title="활성화된 주얼 슬롯이 없어요"'}>패시브 노드 확인</button></div>`;
};
function gDollN() {
  const s2 = gset === 2,
    O = gOpen(),
    ad = id => !GM && advKey('gear', id)?.lv === 2,
    nC = chN(),
    mC = chMx(),
    wz = id => {
      if (!s2)
        return gIt(
          id,
          r.E.find(s => s.id === id)
        );
      const z = gS2(id);
      return gS2e(z)
        ? null
        : on2(() =>
            gIt(
              id,
              r.E.find(s => s.id === id)
            )
          );
    };
  const cs = Object.keys(GAREA)
    .filter(k => (k.startsWith('Coin') ? 0 : k === 'Ring 3' ? r.E.some(s => s.id === k) : k === 'Phyl' ? phOn() : k.startsWith('Tat') ? ttOn() : 1))
    .map(k =>
      gCell(
        k,
        gW(k)
          ? wz(k)
          : k.startsWith('Tat')
            ? ttCell(+k.slice(-1))
            : k === 'Phyl'
            ? gJw(phJ())
            : k === 'Body Armour' && gNoB()
              ? null
              : gIt(
                  k,
                  r.E.find(s => s.id === k)
                ),
        { lk: k === 'Body Armour' && gNoB() ? '갑옷 착용 불가' : '', c: ` a-${GAREA[k]}${gW(k) ? ' k' + gset : ''}`, w: !(gW(k) && s2) && ad(k) }
      )
    )
    .join('');
  // 아래 줄: 플라스크, 동전, 호신부 3열 2행, 동전, 플라스크. 동전은 어쌔신만 열린다
  const coC = n => {
    const s = r.E.find(s => s.id === 'Coin ' + n);
    return s ? gCell(s.id, gIt(s.id, s), { c: ' b-c' }) : '<span></span>';
  };
  const hd = s2 ? (WS && wsSk() ? (WS.sg ? '힘의 부적' : gn(WS.c.g)) : `${RM(2)} 비어 있음`) : GM && S.nm ? '주력 스킬 없음' : gn(r.P.g);
  return `<section class="gv-inv"><div class="gv-dh"><h2>장비</h2><span class="gr"></span><small>${esc(hd)}</small><div class="gv-seg" role="group" aria-label="무기 세트">${wsNs().map(n => `<button data-gs2="${n}" data-l3="1" class="s${n}" aria-pressed="${wsIs(gset, n)}">${W3N(n)}</button>`).join('')}</div></div><div class="gn-i"><div class="gv-grid">${cs}<div class="gv-bt">${gCell('Flask 1', gFl(1), { c: ' b-f' })}${coC(1)}<div class="gv-chr">${Array.from({ length: mC }, (_, i) => {
    const z = gCh(i + 1);
    return gCell('Charm ' + (i + 1), z, { lk: i + 1 > nC && !z ? '호신부 칸 없음' : '', w: i + 1 > nC && !!z });
  }).join('')}</div>${coC(2)}${gCell('Flask 2', gFl(2), { c: ' b-f' })}</div></div></div>${O.length ? `<p class="gv-why">${O.map(([a, b]) => `<b>${a}</b>: ${b}`).join('<br>')}</p>` : ''}${nC < chUse() ? `<p class="dn">호신부 칸은 ${nC}개예요. 넘치는 호신부는 효과를 못 받아요. 칸이 더 많은 허리띠로 바꾸세요.</p>` : ''}</section>`;
}
// 고른 칸의 추천 장비를 넣을 수 있는 부위. 세트 2 무기, 호신부, 플라스크, 주얼은 없다
const gnRs = () => (gtab === 'all' && !(gset === 2 && gW(gk)) ? r.E.find(z => z.id === gk) || null : null);
let gnB = '';
function gHdN(t, b, m) {
  const s = gnRs(),
    n = GM && s ? (gySg().alt?.[s.id] || []).length : 0,
    ln = /<a |class="trs/.test(b);
  gnB = ln ? '' : b;
  return `<div class="gv-dh"><h2>[ ${gtab === 'all' ? `${gW(gk) && (WS || gset === 2) ? RM(gset) + ' ' : ''}${esc(gKn(gk))}` : t} ]</h2><span class="gr"></span>${GM ? `<button class="btn cbk" data-gv="rec" aria-haspopup="dialog">장비 보관함</button>` : ''}${GM && gyV ? '' : `${ln ? b : '<button class="btn gn-x" disabled>거래소</button>'}${m || '<button class="btn on" disabled>장비 메뉴 ▾</button>'}`}</div>`;
}
function gRecW() {
  // 처음에는 지금 칸, 탭을 누르면 그 부위를 보여 준다
  if (!gAT && /^(Charm|Flask)/.test(gk)) gAT = gk.startsWith('Charm') ? 'Charm' : 'Flask';
  if (!gAT && (gtab === 'etc' || gk === 'Phyl')) gAT = 'Jewel';
  const s = r.E.find(z => z.id === gAT) || gnRs() || r.E.find(z => ALT9.includes(z.id));
  if (!s) return null;
  return KOI && AF ? altBox(s) : ['장비 보관함', '<p class="dim">장비 정보를 불러오는 중이에요.</p>'];
}
// 빌드 보기: 코멘트 자리에 고칠 점, 추천 고유, 만들어 둔 장비를 둔다
function gnBld() {
  const R = $('t-gear'),
    eq = R.querySelector('.gv-eq'),
    s = $('gsd');
  if (!eq || !s) return;
  const all = gtab === 'all',
    id = s.dataset.key,
    nm = all ? `${gset === 2 && gW(id) ? RM(2) + ' ' : ''}${gKn(id)}` : `주얼 ${id.slice(6)}`;
  if (!all) eq.querySelector('.gv-inv').insertAdjacentHTML('afterbegin', '<div class="gv-dh"><h2>주얼</h2></div>');
  const c = R.querySelector('.gv-det .gv-card.g-em');
  if (c) c.outerHTML = `<div class="gn-e"><b>비어 있음</b>${gnB ? `<span>이 칸에 낄 장비를 고르세요.</span><div>${gnB}</div>` : ''}</div>`;
  const a = document.createElement('aside');
  a.className = 'gn-c gn-g';
  a.innerHTML = `<h3>[ ${esc(nm)} ] 안내</h3>`;
  if (!s.childNodes.length) s.innerHTML = '<p class="dim">지금 고칠 점이 없어요.</p>';
  a.append(s);
  eq.append(a);
}
function gnDeco() {
  const R = $('t-gear'),
    eq = R.querySelector('.gv-eq'),
    D9 = $('gsd');
  if (!eq || !D9) return;
  cmGr(gySg().cm);
  const id = D9.dataset.key,
    all = gtab === 'all',
    s2 = gset === 2 && gW(id) && all,
    p = gyPrev(),
    q = (gySg().sm?.gr || {})[id],
    a = p?.gr?.[id];
  if (all && !s2 && p && q?.[0])
    gyIns(R.querySelector('.gv-det .gv-dh h2'), gyTag(!a || !a[0] ? 'a' : a[0] === q[0] && a[1] === q[1] ? 'k' : 'x'));
  const nm9 = all ? `${s2 ? RM(2) + ' ' : ''}${gKn(id)}` : `주얼 ${id.slice(6)}`,
    k = 'gear:' + (s2 ? id + ':2' : id),
    v = gySg().cm?.[k] || '',
    alt = gySg().alt || {},
    cm = gySg().cm || {};
  if (!all) eq.querySelector('.gv-inv').insertAdjacentHTML('afterbegin', '<div class="gv-dh"><h2>주얼</h2></div>');
  const c = R.querySelector('.gv-det .gv-card.g-em');
  if (c)
    c.outerHTML = `<div class="gn-e"><b>비어 있음</b>${gyV ? (all && alt[id]?.length ? '<span>장비 보관함을 눌러 보세요.</span>' : '') : gnB ? `<span>이 칸에 낄 장비를 고르세요.</span><div>${gnB}</div>` : ''}</div>`;
  eq.insertAdjacentHTML(
    'beforeend',
    `<aside class="gn-c"><h3>[ ${esc(nm9)} ] 코멘트</h3>${gyV ? (v.trim() ? `<div class="gy-cm">${gyFm(v)}</div>` : '<p class="dim">적어 둔 코멘트가 없어요.</p>') : gyEdH(`data-cm="${esc(k)}" aria-label="${esc(nm9)} 코멘트"`, v, '챙길 옵션, 바꾸는 시점, 싸게 구하는 법 (@를 치면 스킬 목록)')}</aside>`
  );
  for (const b of R.querySelectorAll('[data-gk]'))
    if (cm['gear:' + b.dataset.gk + (gset === 2 && gW(b.dataset.gk) ? ':2' : '')]?.trim() || alt[b.dataset.gk]?.length)
      gyIns(b, '<i class="gv-cm" title="코멘트나 추천 장비 있음"></i>', 'beforeend');
}

// ---- 가이드 설명창: 제목 줄 없이 색깔 구분선으로만 나누고, 베이스 수치는 좌우 두 칸으로 놓는다
function gCardN(z, o, { L, rq, R, rw, xs, fx, rn, AF9 }) {
  const cl = (n, v, v0) =>
      `<div${String(v).replace(/<[^>]*>/g, '').length > 16 ? ' class="w"' : ''}><dt>${n}</dt><dd${v0 ? ' class="bl"' : ''}>${v}${v0 ? `<small title="옵션과 퀄리티를 더하기 전 수치">(${v0})</small>` : ''}</dd></div>`,
    ND = '<span class="no">-</span>',
    L1 = L.filter(q => q[1]),
    ct = CTN[z.ct],
    an = fx.find(y => y.an && emOf(y.an).length)?.an,
    B = [
      ...(z.ql || z.il
        ? [
            z.ql
              ? ct
                ? `<div class="w"><dt>기폭제 : ${esc(T(ct.replace(' (', '('), ct))}</dt><dd class="bl">${z.ql}%</dd></div>`
                : `<div><dt>퀄리티</dt><dd class="bl">+${z.ql}%</dd></div>`
              : cl('퀄리티', ND),
            z.K9 === 'n' || z.K9 === 'f' ? '' : cl('아이템 레벨', z.il || ND)
          ]
        : []),
      ...(z.K9 === 'w' && L1.length === 4 ? [L1[0], L1[2], L1[1], L1[3]] : L1).map(([n, v]) =>
        cl(S.lang === 'en' && GFTD[n] ? GFTD[n] : n, esc(String(v[0])), v[1] ? esc(String(v[1])) : '')
      )
    ].join('');
  const sec = (c, t, h) => (h ? `<section class="gn-s ${c}" aria-label="${t}" title="${t}">${h}</section>` : ''),
    ln = p =>
      R.filter(y => y.p === p)
        .map(rw)
        .join(''),
    rr = ['희귀', '추천 희귀', '마법', '일반'].includes(z.n2),
    bare = rr && z.ty !== T('주얼', 'Jewel'), // 가져온 이름이 없는 장비는 베이스 이름만 보인다
    cor = z.cor ? ` <span class="gv-cor">${z.cor === 2 ? '더블 타락' : '타락함'}</span>` : '',
    row = (t, b) => `<div class="gv-ln"><span class="gv-tt"></span>${t}${b || '<span></span>'}</div>`;
  return `<article class="gv-card gn-k g-${z.rar}${xs.has('f') ? ' fr' : ''}${xs.has('d') ? ' ab' : ''}"><header class="gv-ct"><span class="gv-im">${gPic(z.u, z.b, '')}</span><div><b>${esc(z.n1)}${bare ? cor : ''}</b>${bare ? '' : `<b>${esc(z.n2)}${rr ? ` ${esc(z.ty)}` : z.ty && !String(z.n2).endsWith(z.ty) ? `<small>${esc(z.ty)}</small>` : ''}${cor}</b>`}</div>${an ? emC(an) : ''}</header>${B ? `<dl>${B}</dl>` : ''}${rq ? `<p class="rq"><span class="dim">요구 사항:</span> ${rq}</p>` : ''}
  ${sec('i', '고정 옵션', fx.map(y => row(`<span class="gv-mt${y.c ? ' gv-cor' : y.e ? ' no' : y.bo ? ' bo' : ''}">${y.c ? '<em class="gv-tg c">타락</em> ' : y.f ? '<em class="gv-tg r">룬벼림</em> ' : ''}${esc(y.t)}${y.rg ? ` <small class="dim">[${y.rg}]</small>` : ''}</span>`)).join(''))}${sec('r', '룬 소켓', rn.map((y, i) => row(`<span class="gv-mt${y.e ? ' no' : ''}"${y.d ? ` title="${esc(y.t)}"` : ''}>${y.e ? '빈 룬 소켓' : esc(y.d || y.t)}</span>`, o.rune ? `<button class="stb" data-gv="rune" data-ri="${y.e ? -1 : i}">${y.e ? '룬 넣기' : '바꾸기'}</button>` : '')).join(''))}${z.wj ? sec('r', '박힌 주얼', [`박힌 주얼: ${z.wj.name}`, ...z.wj.tr.map(t => T(t[1], t[0]))].map((t, i) => row(`<span class="gv-mt${i ? '' : ' no'}">${esc(t)}</span>`)).join('')) : ''}${z.mr ? `<p class="dim">${esc(z.mr)}에서 투영한 옵션</p>` : ''}${sec('p', '접두', ln(1))}${sec('s', '접미', ln(0))}${sec('u', AF9 ? '기타 옵션' : z.u ? '고유 옵션' : '옵션', ln(undefined))}</article>`;
}
