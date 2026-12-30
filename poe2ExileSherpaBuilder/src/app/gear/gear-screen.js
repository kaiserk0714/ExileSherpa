// ---- 전체 그리기
function gear() {
  const R = $('t-gear'),
    od = R.querySelector('.gv-db'),
    oy = od ? od.scrollTop : 0,
    ot = R.querySelector('.gv-dl')?.dataset.t,
    G = [
      ['all', '장비'],
      ['etc', '주얼']
    ];
  if (gtab === 'chm') gtab = 'all';
  if ((!AF || !RNS || !ITM || !JD) && !afT) {
    afT = 1;
    Promise.all([loadAF(), loadRN(), loadIT(), loadJD()])
      .then(() => {
        afT = 2;
        rbUp();
      })
      .catch(() => {
        afT = 2;
        say('장비 자료를 받지 못했어요. 새로고침하면 다시 받아요.');
      });
  }
  if (gsel !== gsl && gsel !== null && r.E[gsel]) {
    gk = r.E[gsel].id;
    gset = 1;
  }
  if (gk === 'Tattoo') gk = 'Tat 1';
  if ((gk.startsWith('Tat') && !ttOn()) || (/^(Ring 3|Coin)/.test(gk) && !r.E.some(s => s.id === gk)) || (gk === 'Phyl' && !phOn())) gk = 'Weapon 1';
  {
    const i = r.E.findIndex(s => s.id === gk);
    gsel = i >= 0 ? i : null;
    gsl = gsel;
  }
  let h = '';
  if (gtab === 'all') h = `<div class="gv-eq">${gDollN()}<section class="gv-det">${gDet()}</section></div>`;
  else h = JD && AF ? gJtab() : '<p class="dim">주얼 자료를 불러오는 중이에요.</p>';
  const y9 = [...R.querySelectorAll('.ue [data-rbl]')].map(e => [e.dataset.rbl, e.scrollTop]),
    dl = gDlg();
  if (!dl) GD = '';
  R.dataset.m = '1';
  const d2 = R.querySelector('.gv-d2'),
    y2 = d2 && R.dataset.k === gtab + gk ? d2.scrollTop : 0;
  R.dataset.k = gtab + gk;
  const tb = `<div class="itab" role="tablist">${G.map(([i, t]) => `<button role="tab" aria-selected="${gtab === i}" data-g="${i}">${t}</button>`).join('')}</div>`;
  R.innerHTML = `${`<div class="gn-t">${tb}${resN()}${gtab === 'etc' ? gnJs() : ''}${!GM ? (IM ? `<button class="btn" data-un="1"${HS.length ? '' : ' disabled'}>되돌리기</button>` : '') : gyV ? '' : `<button class="btn on" data-gd="recgear">장비 자동 채우기</button><button class="btn" data-gd="prevgear"${gyQ > 0 && gyG().sg.slice(0, gyQ).some(z => z.st) ? '' : ' disabled'} title="바로 앞 구간(빌드가 있는 구간)의 장비를 그대로 가져와요">이전 구간 장비 복사</button><button class="btn" data-gd="nogear"${r.E.some(s => WU[s.id] || s.cu) ? '' : ' disabled'}>장비 모두 비우기</button>`}</div>`}${h}${dl ? `<div class="gv-ov"><section class="gv-dl${dl[2] === 2 ? ' sm-w' : dl[2] ? ' wd' : ''}" role="dialog" aria-modal="true" aria-label="${dl[0].replace(/<[^>]*>/g, '')}" data-t="${esc(gk + dl[0])}">${dl[2] === 2 ? '' : `<div class="gv-ph"><h2>${dl[0]}</h2><button class="btn" data-gv="x">닫기</button></div>`}<div class="gv-db">${dl[1]}</div></section></div>` : ''}`;
  if (!GM) gnBld();
  if (y2) R.querySelector('.gv-d2').scrollTop = y2;
  if (dl && ot === gk + dl[0]) {
    R.querySelector('.gv-db').scrollTop = oy;
    for (const [q, v] of y9) {
      const e = R.querySelector(`.ue [data-rbl="${q}"]`);
      if (e) e.scrollTop = v;
    }
  }
  for (const q of R.querySelectorAll('[data-w2]')) q.className = q.selectedOptions[0]?.className || '';
}
// 장비 새로만들기에서는 부위를 직접 고른다. 고르면 그 부위의 베이스와 옵션으로 창이 바뀐다
let gNw = 0;
let gKt = '';
function kindSel(id, c) {
  const kt = gW(id) ? RB?.kt || '' : '',
    cur = kt ? `${id}@${kt}` : id,
    has = k => r.E.some(s => s.id === k),
    W = gW(id) || (gNw && !gyV) ? wpKinds() : [],
    op = (v, t) => `<option value="${esc(v)}"${v === cur ? ' selected' : ''}>${esc(t)}</option>`,
    gp = (t, L) => (L.length ? `<optgroup label="${t}">${L.map(([v, t]) => op(v, t)).join('')}</optgroup>` : '');
  if (!gNw || gyV) return `<select id="nk-s" disabled>${op(cur, kt ? wpNm(kt) : id === 'Jewel' ? '주얼' : gKn(id))}</select>`;
  const o2 = r.E.find(s => s.id === 'Weapon 2'),
    k2 = o2 && !gNone(o2) ? wpKey(o2.key || o2.og?.key || '') : '',
    M = W.filter(k => !WOF.test(k)).map(k => [`Weapon 1@${k}`, wpNm(k)]),
    O = [
      ...((k2 && !WOF.test(k2)) || (id === 'Weapon 2' && kt && !WOF.test(kt)) ? [k2 && !WOF.test(k2) ? k2 : kt] : []),
      ...W.filter(k => WOF.test(k))
    ].map(k => [`Weapon 2@${k}`, wpNm(k)]),
    sl = L => L.filter(has).map(k => [k, gKn(k)]);
  return `<select id="nk-s"${c ? ' disabled' : ''}>${gp('주 무기', M)}${gp('보조 무기', O)}${SW2 ? '' : gp('방어구', sl(['Helmet', 'Body Armour', 'Gloves', 'Boots'])) + gp('장신구', sl(['Amulet', 'Ring 1', 'Ring 2', 'Ring 3', 'Belt', 'Coin 1', 'Coin 2'])) + gp('그 밖', [...['Flask 1', 'Flask 2', ...Array.from({ length: chMx() }, (_, i) => `Charm ${i + 1}`)].map(k => [k, gKn(k)]), ['Jewel', '주얼'], ...(id === 'Phyl' ? [['Phyl', gKn('Phyl')]] : [])])}</select>`;
}
document.addEventListener('change', async e => {
  if (e.target.id !== 'nk-s') return;
  const [v, k] = e.target.value.split('@');
  if (v === 'Jewel') {
    gtab = 'etc';
    const i = jCel().findIndex(z => !z.J);
    gJn = i < 0 ? jCel().length : i;
  } else {
    gtab = 'all';
    gk = v;
    gsel = gsl = null;
  }
  gKt = k || '';
  await gAct('new');
  gKt = '';
  document.getElementById('nk-s')?.focus({ preventScroll: true });
});
const gShut = () => {
    gNw = 0;
    GD = '';
    RB = null;
    SZ = null;
    gmn = 0;
    uq = guQ = chQ = GP = '';
    RI = -1;
  },
  gUp = f => {
    rbUp();
    if (f) $('t-gear').querySelector(f)?.focus({ preventScroll: true });
  };
const gClr = id => {
  rbGo(() => {
    rbWear(id);
    if (S.ri?.[id]) S.ri = { ...S.ri, [id]: { ...S.ri[id], on: 0 } };
    if (GM && S.hand) {
      S.ri = { ...S.ri };
      delete S.ri[id];
    } else S.mt = { ...S.mt, [id]: 1 };
  });
};
async function gAct(a, ri = -1) {
  const j = gtab === 'etc',
    p = gk === 'Phyl' && !j,
    c = gk.startsWith('Charm') && !j,
    f = gk.startsWith('Flask') && !j,
    n = +gk.slice(-1),
    s2 = gset === 2 && gW(gk) && !j;
  if (a === 'menu') {
    gmn = gmn ? 0 : 1;
    gUp('[data-gv="menu"]');
    return;
  }
  gmn = 0;
  // 장비 보관함에 넣기: 호신부·플라스크는 만들어 둔 목록, 주얼은 주얼 보관함에 담는다
  if (a === 'box') {
    if (c || f) {
      const z = c ? S.ch?.[n] : flAt(n),
        k = `${f ? 'Flask' : 'Charm'} ${n}`,
        q = fcG(),
        y = fcK(k),
        L = Array.isArray(q[y]) ? q[y] : [];
      if (!z || z.u || !Array.isArray(z.m)) return say('고유는 장비 보관함에 넣을 수 없어요.');
      if (L.some(o => JSON.stringify(o) === JSON.stringify(z))) return say('이미 장비 보관함에 있어요.');
      fcP({ ...q, [y]: [...L, JSON.parse(JSON.stringify(z))] });
    } else {
      const J = p ? phJ() : jCel()[gJn]?.J;
      if (!J) return;
      const L = jwG();
      if (L.some(z => z.id === J.id)) return say('이미 장비 보관함에 있어요.');
      L.unshift(jClean({ ...J, id: J.id || Date.now().toString(36) + Math.random().toString(36).slice(2, 6) }));
      if (!jwP(L)) return say('이 브라우저에 저장하지 못했어요.');
    }
    say('장비 보관함에 넣었어요.');
    gUp();
    return;
  }
  if (a === 'x') {
    gShut();
    gUp();
    return;
  }
  if (a === 'tree') {
    // 활성화된 주얼 슬롯만 노란 테두리로 보여 준다. 없으면 아무것도 안 한다
    const K9 = jSock();
    if (!K9.length) return;
    S.tab = 'tree';
    tset = 1;
    FQ = '';
    $('tfq').value = '';
    thOn = 'jw';
    FS = new Set(K9);
    save();
    tabs();
    info();
    fit();
    paint();
    say(`노란 테두리가 활성화된 주얼 슬롯 ${K9.length}개예요.`);
    return;
  }
  // 비어 있던 세트 2에 처음 무기를 넣을 때
  if (!GM && gset === 2 && gW(gk) && gtab === 'all' && !WS && (a === 'new' || a === 'uni')) {
    S.ws = { ...wsMy(), w: r.P.weapon };
    save();
    draw1();
  }
  if (a === 's2on') {
    S.tab = 'ws';
    save();
    tabs();
    return;
  }
  if (a === 'res' || a === 'rec') {
    gShut();
    gAT = '';
    GD = a;
    gUp('[data-gv="x"]');
    return;
  }
  try {
    await Promise.all([loadAF(), loadRN(), loadIT(), loadJD()]);
  } catch (e) {
    say('장비 자료를 받지 못했어요. 새로고침하면 다시 받아요.');
    return;
  }
  gShut();
  gNw = a === 'new' ? 1 : 0;
  if (j || p) {
    const J = p ? phJ() : jCel()[gJn]?.J;
    if (a === 'new' || (a === 'edit' && J)) {
      jSim(a === 'new' ? jNew() : J, { id: a === 'edit' ? J.id : undefined, node: gJnd() });
      SZ.at = p ? 'ph' : 'jw';
    } else if (a === 'clr') {
      if (p)
        jGo(() => {
          S.sj = 0;
        });
      else jOut(gJn);
      return;
    } else GD = a;
    gUp();
    return;
  }
  if (c) {
    chK = n;
    const q = chAt(n);
    if (a === 'clr') {
      chPut(n, 0);
      return;
    }
    if (a === 'uni') GD = 'uni';
    else
      szNew(
        'ch',
        n,
        a === 'edit' && q && !q.u
          ? chCl(q)
          : { ...chNew(CHB.filter(b => lvOk(b[6])).some(b => b[0] === 'Thawing Charm') ? 0 : 'Ruby Charm'), q: 20 }
      );
    gUp();
    return;
  }
  if (f) {
    const q = flAt(n);
    if (a === 'clr') {
      flPut(n, 0);
      return;
    }
    if (a === 'uni') GD = 'uni';
    else szNew('fl', n, a === 'edit' && q && !q.u ? q : { b: flBs(n).find(b => ITM.B[b].r[0] <= S.lv), q: 20, m: [] });
    gUp();
    return;
  }
  if (a === 'clr') {
    if (s2) {
      S.ws = { ...S.ws, u: { ...S.ws.u, [gk]: GM && S.hand ? '' : '-' } };
      save();
      draw1();
      paint();
      gUp();
    } else gClr(gk);
    return;
  }
  if (a === 'new' || a === 'edit') {
    const go = () => {
        const s0 = r.E.find(s => s.id === gk),
          k0 = s0 ? wpKey(s0.key || s0.og?.key || '') : '',
          kt = gW(gk) ? (a === 'new' && gKt) || k0 : '',
          s = kt && kt !== k0 ? wpFk(gk, kt) : s0;
        if (!s) return 0;
        if (a === 'edit') {
          if (!s.cu && uOf(s)) return 1;
          rbInit(s, !s.cu && s.im?.rar === 'NONE' ? { mods: [] } : undefined);
        } else {
          const b = s.base?.[0] && KOI.B[s.base[0]] && !uOf(s) ? s.base : (s.og || s).base;
          rbInit(s, { base: b?.[0] ? b : undefined, mods: [] });
        }
        RB.kt = kt;
        RB.fk = kt && ((s.fk && gk === 'Weapon 1') || (gk === 'Weapon 2' && !wpFit(kt, r.P.weapon))) ? 1 : 0;
        return 2;
      },
      v = s2 ? on2(go) : go();
    if (v === 1) GD = 'edit';
    if (v === 2 && s2) RB.set = 2;
    if (!v) say('이 칸에는 낄 수 있는 무기가 없어요. 스킬 화면의 무기 세트에서 무기 종류를 먼저 고르세요.');
    gUp();
    return;
  }
  GD = a;
  if (a === 'rune') {
    RI = ri;
    roQ = '';
  }
  gUp(a === 'uni' ? '#gux' : '');
}
$('t-gear').addEventListener('click', e => {
  const ov = e.target.classList?.contains('gv-ov');
  if (ov) return;
  const b = e.target.closest('[data-gk],[data-gs2],[data-gv],[data-gj],[data-gjl],[data-flu]');
  if (!b) {
    if (gmn && !e.target.closest('.gv-menu')) {
      gmn = 0;
      gUp();
    }
    return;
  }
  const d = b.dataset;
  if (d.gk) {
    gShut();
    gk = d.gk;
    gsel = gsl = null;
    gUp(`[data-gk="${CSS.escape(gk)}"]`);
  } else if (d.gs2) {
    gShut();
    gset = +d.gs2;
    if (!gW(gk)) gk = 'Weapon 1';
    gUp(`[data-gs2="${gset}"]`);
  } else if (d.gv) gAct(d.gv, d.ri === undefined ? -1 : +d.ri);
  else if (d.gj) {
    gShut();
    const i = +d.gj,
      L = jCel(),
      e0 = L.findIndex(z => !z.J);
    clearTimeout(gTt);
    gTip = -1;
    if (i === L.length && e0 >= 0) {
      gTip = i;
      gJn = e0;
      gTt = setTimeout(() => {
        gTip = -1;
        $('t-gear').querySelector('.gv-tip')?.remove();
      }, 2600);
    } else gJn = i;
    gUp(`[data-gj="${gJn}"]`);
  } else if (d.gjl) {
    const J = jwG().find(z => z.id === d.gjl),
      p = gk === 'Phyl' && gtab === 'all';
    gShut();
    if (p)
      jGo(() => {
        S.sj = jClean(J);
      });
    else jPut(J, gJnd());
  } else if (d.flu) flPut(+gk.slice(-1), { u: d.flu });
});
let gTt = 0;
$('t-gear').addEventListener('input', e => {
  if (e.target.id !== 'gux') return;
  guQ = e.target.value.trim();
  uq = guQ;
  chQ = guQ;
  gUpL('guxl', gtab === 'etc' ? juF() : guF());
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape' || S.tab !== 'gear' || !$('t-gear').querySelector('.gv-ov,.gv-menu')) return;
  e.preventDefault();
  gShut();
  gUp(`[data-gk="${CSS.escape(gk)}"]`);
});
document.addEventListener(
  'click',
  e => {
    if (thOn === 'jw' && e.target.closest('#tabs button')) {
      thOn = '';
      FS = null;
      paint();
    }
  },
  true
);
