// ---- 왼쪽 착용 칸
const GAREA = {
  'Weapon 1': 'w',
  'Weapon 2': 'o',
  Helmet: 'h',
  'Body Armour': 'b',
  Belt: 'l',
  Gloves: 'g',
  Boots: 't',
  'Ring 3': 'r3',
  'Ring 1': 'r1',
  Amulet: 'am',
  'Ring 2': 'r2',
  Phyl: 'x1',
  'Coin 1': 'c1',
  'Coin 2': 'c2',
  'Tat 1': 'q1',
  'Tat 2': 'q2',
  'Tat 3': 'q3',
  'Tat 4': 'q4',
  'Tat 5': 'q5'
};
const gCell = (k, z, o = {}) => {
  const t = `${o.nm || gKn(k)}: ${z ? z.n1 + (z.u ? ' ' + z.n2 : '') : o.lk || '비어 있음'}`;
  return `<button class="gv-c g-${z ? z.rar : 'em'}${z?.rows.some(y => y.x === 'f') ? ' fr' : ''}${z?.rows.some(y => y.x === 'd') ? ' ab' : ''}${o.c || ''}${o.lk ? ' lk' : ''}${o.w ? ' wn' : ''}" data-gk="${esc(k)}"${o.st ? ` style="${o.st}"` : ''} aria-pressed="${gk === k}" title="${esc(t)}" aria-label="${esc(t)}">${z ? gPic(z.u, z.b, z.n1) : `<span class="gv-nm on">${o.lk ? (k === 'Body Armour' ? '착용 불가' : '칸 없음') : esc(o.nm || gKn(k))}</span>`}</button>`;
};
const gS2 = id => (WS ? WS.SL.find(z => z.id === id) : null),
  gS2e = z => !z || z.v === '-' || !z.s || (!z.v && !z.s.name);
// 고유 때문에 갑옷을 못 입는 상태. 직접 넣은 갑옷이 있으면 그대로 보여 준다
const gNoB = () => {
  const s = r.E.find(s => s.id === 'Body Armour'),
    u = noBody(D, r.E, WU);
  return u && s && !s.im && !s.cu && !WU['Body Armour'] ? u : null;
};
const gSel = () => r.E.find(s => s.id === gk) || null;
// ---- 장비 메뉴
const gM = (a, t, d, c = '') => `<button role="menuitem" class="${c}" data-gv="${a}"${d ? ' disabled' : ''}>${t}</button>`,
  gMenu = L =>
    gyV
      ? ''
      : `<div class="gv-mw"><button class="btn on" data-gv="menu" aria-haspopup="menu" aria-expanded="${!!gmn}">장비 메뉴 ▾</button>${gmn ? `<div class="gv-menu" role="menu">${L.join('')}</div>` : ''}</div>`;
const gHd = (t, b, m) => gHdN(t, b, m),
  gNew = '<button class="btn on" data-gv="new">장비 새로만들기</button><button class="btn" data-gv="uni">고유 아이템</button>',
  gNwB = k =>
    `<button class="btn on" data-gv="new">${smT(k, 1)}</button><button class="btn" data-gv="uni">${k === 'f' ? '고유 플라스크' : '고유 호신부'}</button>`;
function gDet() {
  const un = GM && IM && !gyV ? `<button class="btn" data-un="1"${HS.length ? '' : ' disabled'}>되돌리기</button>` : '',
    side = h => `<div class="gv-sd" id="gsd" data-key="${esc(gk)}">${h}</div>`;
  if (gk.startsWith('Charm') || gk.startsWith('Flask')) {
    const f = gk[0] === 'F',
      n = +gk.slice(-1),
      z = f ? gFl(n) : gCh(n),
      lk = !f && n > chN(),
      c = f ? ITM && flAt(n) : chAt(n);
    return (
      gHd(
        gKn(gk),
        (c && !(f && c.rec) ? (f ? flTr(c, gk) : chTr(c, gk)) : '') + un + (z ? '' : gNwB(f ? 'f' : 'c')),
        gMenu([
          gM('new', smT(f ? 'f' : 'c', 1)),
          gM('edit', `${smT(f ? 'f' : 'c', 0)}${z?.u ? '<small>고유는 옵션을 못 바꿔요</small>' : ''}`, !z || !!z.u),
          gM('uni', f ? '고유 플라스크로 변경' : '고유 호신부로 변경'),
          ...(GM ? [gM('box', '장비 보관함에 넣기', !z || !!z.u)] : []),
          gM('clr', '비우기', !z, 'x')
        ])
      ) +
      `<div class="gv-d2">${gCard(gk, z, { trx: z && !c.u && !c.rec ? gk : '' })}${side((lk ? `<p class="${z ? 'dn' : 'dim'}">이 호신부 칸은 아직 안 열렸어요. 지금 낄 수 있는 호신부는 ${chN()}개예요. 허리띠의 호신부 칸 옵션으로 늘어나요.</p>` : f ? '' : '<p class="dim">호신부 효과는 DPS와 저항 계산에 안 들어가요.</p>') + (gyV ? '' : (GM ? '' : fcH(gk))))}</div>`
    );
  }
  if (gk.startsWith('Tat')) return ttDet();
  if (gk === 'Phyl') {
    const z = gJw(phJ());
    return (
      gHd(
        '성구함 주얼',
        z ? '' : `<button class="btn on" data-gv="new">주얼 새로만들기</button>${GM ? '' : '<button class="btn" data-gv="lib">보관함에서 넣기</button>'}`,
        gMenu([gM('new', '주얼 새로만들기'), gM('edit', '주얼 수정하기', !z), GM ? gM('box', '장비 보관함에 넣기', !z) : gM('lib', '주얼 보관함에서 넣기'), gM('clr', '비우기', !z, 'x')])
      ) +
      `<div class="gv-d2">${gCard('Phyl', z)}${side('<p class="dim">결정화된 성구함에 끼우는 주얼이에요. 고유 주얼은 못 끼우고, 옵션 효과가 2배로 들어가요.</p>')}</div>`
    );
  }
  const s2 = gset === 2 && gW(gk),
    z2 = s2 ? gS2(gk) : null,
    tl = `${gW(gk) && (WS || s2) ? RM(gset) + ' ' : ''}`;
  if (s2 && !WS)
    return (
      gHd(`${tl}${gKn(gk)}`, GM || gyV ? '' : gNew, '') +
      `<div class="gv-d2">${gCard(gk, null)}${side(`<p>${GM ? '이 구간은 세트 2를 안 써요. 스킬 화면의 무기 세트에서 세트 2로 쓸 스킬을 고르면 켜져요.' : '세트 2 무기가 비어 있어요.'}</p>${gyV || !GM ? '' : '<button class="btn on" data-gv="s2on">세트 2 스킬 고르기</button>'}`)}</div>`
    );
  const e2 = s2 && gS2e(z2),
    f = () => {
      const s = gSel();
      if (!s) return { z: null, h: '', nm: gKn(gk), s: null };
      const z = s2 && e2 ? null : gIt(gk, s),
        u = uOf(s);
      return { z, s, u, nm: sn(s), own: !!ownW(s, u), h: z && KOI && AF ? trSet(s, s2) : '' };
    },
    o = s2 ? on2(f) : f(),
    { z, s, u, own } = o,
    no = !s;
  if (no)
    return (
      gHd(`${tl}${gKn(gk)}`, '', '') +
      `<div class="gv-d2">${gCard(gk, null)}${side(`<p class="dim">${s2 ? '세트 2 무기가 양손이거나 보조 칸을 안 써요.' : '지금 무기 종류로는 보조 칸에 낄 것이 없어요.'} 무기 종류는 ${GM ? '' : '맨 위나 '}스킬 화면의 무기 세트에서 바꿔요.</p>`)}</div>`
    );
  if (gk === 'Body Armour' && gNoB())
    return (
      gHd(gKn(gk), '', '') +
      `<div class="gv-d2">${gCard(gk, null)}${side(`<p class="dim">${esc(gn(gNoB()))} 착용 중에는 갑옷을 입을 수 없어요.</p>`)}</div>`
    );
  const A = GM || s2 ? [] : advOf('gear').filter(q => q.key === gk),
    rc = !GM && !s2 && !u ? REC[gk]?.[0] : null,
    ed = !!z,
    eq = s2 && z2?.v === '=',
    B = S.ri?.[gk],
    co = /^Coin/.test(gk), // 동전은 고유와 룬벼림이 없다
    had = !s2 && B && !s.cu && KOI && bfit(B.b, rkey(s.og || s));
  const M = [
    gM('new', '장비 새로만들기'),
    gM(
      'edit',
      '장비 수정하기',
      !ed
    ),
    ...(s2 || co ? [] : [gM('forge', '장비 룬벼림', !z || !gmn || !foRows(s))]),
    ...(co ? [] : [gM('uni', '고유 아이템으로 변경')]),
    ...(GM && !s2 ? [`<button role="menuitem" data-gal="add" data-s="${esc(gk)}"${z ? '' : ' disabled'}>장비 보관함에 넣기</button>`] : []),
    gM('clr', '비우기', !z, 'x')
  ];
  return (
    gHd(`${tl}${esc(o.nm)}`, (z ? o.h : co ? gNew.replace(/<button class="btn" data-gv="uni">.*/, '') : gNew) + un, gMenu(M)) +
    `<div class="gv-d2">${s2 ? on2(() => gCard(gk, z, { id: trxK(gk, 1), trx: o.h ? trxK(s.id, 1) : '' })) : gCard(gk, z, { rune: !gyV, trx: o.h ? trxK(s.id) : '' })}${side(`${eq ? '<p class="dim">세트 1과 같은 무기를 써요.</p>' : ''}${s2 ? ws2Gap(WS) : ''}${A.length ? `<ul class="avl">${A.map(q => advLi(q)).join('')}</ul>` : ''}${rc ? `<div class="gv-rc"><small class="dim">추천 고유 (${TN[rc.tier]})</small><b class="u">${esc(fulN(rc.u))}</b></div>` : ''}${had ? `<div class="gv-rc"><small class="dim">만들어 둔 장비</small><b class="${magZ(B) ? 'mg' : 'ra'}">${esc(T(KOI.B[B.b][0], B.b))}</b><span><button class="btn" data-rw="${esc(gk)}">착용</button> <button class="btn" data-rx="${esc(gk)}">삭제</button></span></div>` : ''}${GM ? '' : svH(gk)}${!GM && s2 && z ? `<p class="dim">${esc(gn(WS.c.g))}${WS.x ? ` DPS ${fm(WS.x.a.dps)}` : ''}</p>` : ''}`)}</div>`
  );
}
// ---- 주얼 탭
function gJtab() {
  // 패시브에서 연 주얼 소켓만 칸으로 보인다. 소켓이 없으면 빈 공간
  const L = jCel().filter(z => z.on && z.nd !== undefined),
    full = L.every(z => z.J),
    n = L.length;
  if (gJn > n || (gJn === n && !full))
    gJn = Math.max(
      0,
      L.findIndex(z => !z.J)
    );
  const sel = gJn < n ? L[gJn] : { J: null },
    z = gJw(sel.J),
    sin = (r.J || []).filter(q => q.sin && !q.ph),
    over = L.filter(z => z.J && !z.on).length;
  const cel = (q, i) => {
    const y = gJw(q.J),
      t = `${i + 1}번째 칸: ${y ? y.n1 : '비어 있음'}`;
    return `<span class="gv-jw">${`<button class="gv-c g-${y ? y.rar : 'em'}${q.J && !q.on ? ' wn' : ''}" data-gj="${i}" aria-pressed="${gJn === i}" title="${esc(t)}" aria-label="${esc(t)}">${y ? gPic(y.u, y.b, y.n1) : ''}</button>`}</span>`;
  };
  const plus = `<span class="gv-jw c${n % 3}"><button class="gv-c plus" data-gj="${n}" aria-pressed="${gJn === n}" aria-label="다음 칸">+</button>${gTip === n ? '<span class="gv-tip" role="alert">앞에 있는 빈칸을 먼저 채우세요.</span>' : ''}</span>`;
  const b = z
    ? sel.J && jTr(sel.J, 0, 'Jewel ' + (gJn + 1))
    : !n
      ? `<p class="dim">패시브에서 주얼 슬롯을 찍으면 칸이 생겨요.</p><button class="btn on" data-gv="new">주얼 새로만들기</button>`
      : `<button class="btn on" data-gv="new">주얼 새로만들기</button><button class="btn" data-gv="uni">고유 주얼</button>${GM ? '' : '<button class="btn" data-gv="lib">보관함에서 넣기</button>'}`;
  return `<div class="gv-eq jq"><section class="gv-inv"><div class="gv-jg">${L.map(cel).join('')}</div></section><section class="gv-det">${gHd('주얼', b, gMenu([gM('new', '주얼 새로만들기'), gM('edit', '주얼 수정하기', !z || (sel.J.u && ![HW, PB, PS].includes(sel.J.u))), gM('uni', '고유 주얼로 변경'), GM ? gM('box', '장비 보관함에 넣기', !z) : gM('lib', '주얼 보관함에서 넣기'), gM('clr', '비우기', !z, 'x')]))}<div class="gv-d2">${gCard('Jewel', z, { id: 'Jewel ' + (gJn + 1), trx: 'Jewel ' + (gJn + 1) })}<div class="gv-sd" id="gsd" data-key="Jewel ${gJn + 1}">${over ? '<p class="dn">붉은 테두리 주얼은 활성화된 슬롯이 없어서 계산에 안 들어가요. 패시브에서 주얼 슬롯을 더 찍으세요.</p>' : ''}${sel.J?.u === PS ? jPSi(sel.J, !gyV) : ''}${sin.length ? `<div class="gv-rc"><small class="dim">트리 밖 주얼 슬롯 (불러온 장비)</small>${sin.map(q => `<b class="nl ${jcl(jJ(q))}">${esc(jnm(jJ(q)))}</b>`).join('')}</div>` : ''}</div></div></section></div>`;
}
// 시뮬레이션 창 오른쪽: 지금 고른 대로 만든 아이템
const gPrev = () =>
    (RB && RB.set === 2 && !SW2 ? on2 : f => f())(() => {
      const w = WU,
        w2 = S.uw;
      WU = { ...WU };
      delete WU[RB.slot];
      S.uw = { ...S.uw };
      delete S.uw[RB.slot];
      try {
        const z = gIt(RB.slot, rbSlot()),
          m = magZ(rbZ());
        if (z) {
          const n0 = RB.L.every(q => q.ty === 'I');
          z.rar = n0 ? 'no' : m ? 'mg' : 'ra';
          z.n2 = n0 ? '일반' : m ? '마법' : '희귀';
          z.cor = RB.c ? 1 : 0;
          const n = SW2 ? 0 : rbSk().n,
            ks = rkOf({ id: '', key: KOI.B[RB.b][1] }),
            ef = rnEf(rbSlot());
          z.rn = Array.from({ length: n }, (_, i) =>
            RB.rn[i]
              ? {
                  t: smKo(RB.rn[i]),
                  d: rnL(RB.rn[i], ks)
                    .map(l => koL(ef > 1 ? mulL(l, ef) : l))
                    .join(', ')
                }
              : { e: 1 }
          );
          if (bTy(RB.b) === 'Amulet' && !RB.an) z.fx.push({ t: '액체 감정 주입 없음', e: 1 });
        }
        return gCard(RB.slot, z, { noPin: !GM, id: trxK(RB.slot, RB.set === 2), trx: trxK(RB.slot, RB.set === 2) });
      } finally {
        WU = w;
        S.uw = w2;
      }
    }),
  gPvUp = () => {
    const e = $('gvpv');
    if (e && RB) e.innerHTML = gPrev();
  };
