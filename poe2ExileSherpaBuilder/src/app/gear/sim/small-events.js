// 한도를 넘은 옵션은 뒤에서부터 뺀다
const szTrim = () => {
  if (szJw())
    for (const p of [1, 0])
      for (;;) {
        if (szN(p) <= szMx(p)) break;
        const L = SZ.L.filter(z => z.o && +z.o.p === p),
          q = [...L].reverse().find(z => !z.o.ro) || L[L.length - 1];
        SZ.L = SZ.L.filter(z => z !== q);
      }
};
const szUp = f => rbUp(f);
function szSave() {
  // 주얼: 보관함에 넣는다. 못 넣으면 0
  if (SZ.af && !(SZ.af.lesser && SZ.af.moderate)) {
    say('하위 친화력과 중위 친화력을 고르세요.');
    return 0;
  }
  if (!SZ.af && !SZ.L.length) {
    say('옵션을 1개 이상 넣으세요.');
    return 0;
  }
  const L = jwG();
  if (!SZ.id) SZ.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const J = szJo(),
    i = L.findIndex(z => z.id === J.id);
  if (i >= 0) L[i] = jClean(J);
  else {
    if (L.length >= 200) {
      SZ.id = undefined;
      say('200개까지 저장할 수 있어요. 안 쓰는 주얼을 지우세요.');
      return 0;
    }
    L.unshift(jClean(J));
  }
  if (!jwP(L)) say('이 브라우저에 저장하지 못했어요. 지금 화면에서만 쓸 수 있어요.');
  return J;
}
function szAct(v) {
  const i = v.indexOf(':'),
    c = i < 0 ? v : v.slice(0, i),
    a = i < 0 ? '' : v.slice(i + 1),
    f = `[data-sz="${CSS.escape(v)}"]`,
    jw = szJw();
  if (c === 'x') {
    SZ = null;
    if (jw && jRet()) return;
    gUp();
    return;
  }
  if (c === 'cat') {
    SZ.cat = szAf.includes(a) ? a : +a;
    if (!jw) smShut.delete('z' + a);
    szUp(f);
    return;
  }
  if (c === 'g') {
    const t = document.querySelector(f);
    if (smJump(t)) return;
    smShut.has(a) ? smShut.delete(a) : smShut.add(a);
    szUp(f);
    return;
  }
  if (c === 'ga') {
    const op = szG.some(k => !smShut.has(k));
    szG.forEach(k => (op ? smShut.add(k) : smShut.delete(k)));
    szUp(f);
    return;
  }
  if (c === 'xs') {
    const p = +a ? 1 : 0;
    SZ.xs = [...(SZ.xs || [1, 1])];
    SZ.xs[p] = Math.min(3, (SZ.xs[p] || 1) + 1);
    szUp();
    return;
  }
  if (c === 'fxa') {
    const v = ($('sz-fx')?.value || '').trim();
    if (!v) return;
    SZ.fx = [...(SZ.fx || []), v];
    szUp();
    return;
  }
  if (c === 'fxr') {
    SZ.fx = (SZ.fx || []).filter((_, i) => i !== +a);
    szUp();
    return;
  }
  if (c === 'ad') {
    if (!jw) {
      if (SZ.c) return;
      const o = szA().find(o => o.i === +a),
        t = szPk(o),
        p = +o.p;
      // 같은 옵션은 바꾸고, 칸이 남으면 더하고, 꽉 찼으면 그쪽 마지막 옵션을 바꾼다
      SZ.L = SZ.L.filter(z => z[0] !== o.i || szSd(z) !== p);
      const sd = SZ.L.filter(z => szSd(z) === p);
      if (sd.length >= szMx(p)) SZ.L = SZ.L.filter(z => z !== sd[sd.length - 1]);
      SZ.L.push([o.i, t, szMd(o, t)]);
      SZ.cat = +o.p;
    } else {
      const o = jAll()[+a],
        z = { o, l: o.l.map(midl), co: SZ.c ? 1 : 0 };
      if (o.c) {
        SZ.cl = z;
        SZ.c = 'o';
      } else {
        if (!szOp(+o.p)) return;
        const L = o.d ? SZ.L.filter(q => q.o?.d !== o.d || (SZ.c && !q.co)) : SZ.L;
        if (o.d && L.some(q => q.o?.d === o.d)) {
          say('이 종류의 옵션은 아이템마다 1개만 붙어요.');
          return;
        }
        SZ.L = [...L, z];
        if (szN(+o.p) > szMx(+o.p)) {
          SZ.L = SZ.L.filter(q => q !== z);
          szUp();
          return;
        }
        szTrim();
      }
    }
    szUp();
    return;
  }
  if (c === 'rm') {
    if (a === 'c') SZ.cl = null;
    else {
      const z = SZ.L[+a];
      if (SZ.c && !z.co) return;
      SZ.L = SZ.L.filter(q => q !== z);
      szTrim();
    }
    szUp();
    return;
  }
  if (SZ.u && !SZ.c) {
    // 고유 주얼 옵션 고르기
    if (c === 'hw') {
      SZ.L = jHW()
        .find(z => z.k === a)
        .L.map(m => ({ o: hwO(m), l: m[1].map(top1) }));
      szUp();
      return;
    }
    if (c === 'hu') {
      const m = JD.H[+a];
      if (szN(m[0] === 'P' ? 1 : 0) < 2) SZ.L = [...SZ.L, { o: hwO(m), l: m[1].map(midl) }];
      szUp();
      return;
    }
    if (c === 'pb') {
      SZ.L = [{ o: pbO(a), l: [`+${numsOf(SZ.L[0]?.l[0] || '+3')[0]} to Level of all ${a} Skills`] }];
      szUp();
      return;
    }
    if (c === 'af') {
      const i = a.indexOf(':');
      SZ.af = { ...SZ.af, [a.slice(0, i)]: a.slice(i + 1) };
      szUp();
      return;
    }
  }
  if (c === 'cor' && SZ.u) {
    SZ.c = SZ.c ? 0 : 'o';
    SZ.cl = null;
    SZ.cat = SZ.c ? 2 : SZ.af ? 'lesser' : 1;
    szUp(f);
    return;
  }
  if (c === 'cor') {
    const on = !SZ.c;
    SZ.L = SZ.L.filter(z => !z.co);
    SZ.cl = null;
    SZ.c = on ? (jw ? 'n' : 1) : 0;
    if (jw) SZ.cat = on ? 2 : SZ.cat === 2 ? 1 : SZ.cat;
    szTrim();
    szUp(f);
    return;
  }
  if (c === 'cm') {
    if (SZ.c === a) return;
    SZ.L = SZ.L.filter(z => !z.co);
    SZ.cl = null;
    SZ.c = a;
    SZ.cat = a === 'o' ? 2 : a === 'p' ? 1 : 0;
    szTrim();
    szUp(f);
    return;
  }
  if (c === 'sv') {
    if (jw) {
      const J = szSave();
      if (!J) return;
      const w = jWh(J.id);
      if (w.length)
        jGo(() => {
          const m = { ...S.jw };
          w.forEach(k => {
            m[k] = jClean(J);
          });
          S.jw = m;
        });
      else szUp(f);
      say(`${jnm(J)}: 보관함에 저장했어요.`);
      return;
    }
    const k = `${szF() ? 'Flask' : 'Charm'} ${SZ.n}`,
      q = fcG(),
      y = fcK(k),
      L = Array.isArray(q[y]) ? q[y] : [],
      z = szC();
    if (L.some(o => JSON.stringify(o) === JSON.stringify(z))) {
      say('이미 장비 보관함에 있어요.');
      return;
    }
    if (L.length >= 12) {
      say('12개까지 넣을 수 있어요. 안 쓰는 것을 지우세요.');
      return;
    }
    fcP({ ...q, [y]: [...L, z] });
    szUp(f);
    say('장비 보관함에 넣었어요.');
    return;
  }
  if (c === 'wr') {
    if (jw) {
      const ph = szPh(),
        nd = SZ.node;
      if (ph && SZ.u) {
        say('성구함에는 고유 주얼을 못 끼워요.');
        return;
      }
      const J = szSave();
      if (!J) return;
      SZ = null;
      if (ph) {
        jGo(() => {
          S.sj = jClean(J);
        });
        say(`${jnm(J)}: 성구함에 끼웠어요.`);
        jRet();
        return;
      }
      if (!jPut(J, nd ?? jWh(J.id)[0])) gUp();
      else jRet();
      return;
    }
    const z = szC(),
      n = SZ.n;
    if (szF()) {
      if (!lvOk(flRq(z))) {
        lvSay(flNm(z), flRq(z));
        return;
      }
      SZ = null;
      flPut(n, z);
      say(`${flNm(z)}: 착용했어요.`);
    } else {
      if (!lvOk(chLv(z))) {
        lvSay(chBn(z.b), chLv(z));
        return;
      }
      SZ = null;
      chPut(n, z);
      say(`${chBn(z.b)}: 호신부 ${n}에 끼웠어요.`);
    }
  }
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-sz],[data-fcw],[data-fcx],[data-fce]');
  if (!b || b.disabled) return;
  const d = b.dataset;
  if (d.sz !== undefined) {
    if (SZ) szAct(d.sz);
    return;
  }
  const k = d.fck || gk,
    q = fcG(),
    y = fcK(k),
    i = +(d.fcw ?? d.fcx ?? d.fce),
    c = q[y]?.[i],
    n = +k.slice(-1);
  if (!c) return;
  if (d.fcx !== undefined) {
    fcP({ ...q, [y]: q[y].filter((_, j) => j !== i) });
    gUp();
    return;
  }
  const f = y !== 'ch',
    lv = f ? flRq(c) : chLv(c),
    nm = f ? flNm(c) : chBn(c.b);
  if (!lvOk(lv)) {
    lvSay(nm, lv);
    return;
  }
  (f ? flPut : chPut)(n, JSON.parse(JSON.stringify(c)));
  // 수정: 낀 뒤 수정하기 창을 연다
  if (d.fce !== undefined) {
    gk = k;
    gtab = 'all';
    gShut();
    gAct('edit');
    return;
  }
  say(`${nm}: 착용했어요.`);
});
let szT = 0;
document.addEventListener('input', e => {
  const t = e.target;
  if (SZ && t.id === 'szq') {
    szQ = t.value.trim();
    const p = t.selectionStart;
    document.querySelector('#szk .M').innerHTML = szMid();
    const q = $('szq');
    q.focus();
    q.setSelectionRange(p, p);
    return;
  }
  if (!SZ || t.value?.trim() === '') return;
  const lz = () => {
    clearTimeout(szT);
    szT = setTimeout(() => {
      if (!SZ || !$('rbh')) return;
      $('rbh').innerHTML = szHead();
      $('gvpv').innerHTML = szPv();
    }, 120);
  };
  if (t.id === 'sz-q') {
    SZ.q = Math.max(0, Math.min(szJw() || !SZ.c ? 20 : 23, Math.round(+t.value) || 0));
    lz();
    return;
  }
  const k = t.dataset?.szv;
  if (k === undefined) return;
  const v = Math.abs(+t.value || 0);
  if (!szJw()) {
    const z = SZ.L[+k],
      [a, b] = szA()
        .find(o => o.i === z[0])
        .R(z[1]);
    if (v >= a && v <= b) {
      z[2] = v;
      lz();
    }
    t.classList.toggle('bad', v < a || v > b);
    return;
  }
  const z = k === 'c' ? SZ.cl : SZ.L[+k],
    j = +t.dataset.rj,
    x = +t.dataset.rx2,
    o = numsOf(z.l[j])[x],
    g = z.o ? toks(z.o.l[j])[x] : null,
    bad = g && (v < Math.abs(g.lo) || v > Math.abs(g.hi));
  t.closest('.sl').classList.toggle('bad', !!bad);
  if (bad) return;
  z.l = z.l.map((l, i) => (i === j ? setNum(l, x, o < 0 ? -v : v) : l));
  lz();
});
document.addEventListener('change', e => {
  const t = e.target,
    d = t.dataset || {};
  if (!SZ) return;
  if (t.id === 'sz-q') {
    smLate(() => {
      if (SZ) szUp('#sz-q');
    });
    return;
  }
  if (t.id === 'sz-ct') {
    if (t.value && !SZ.ct && !SZ.q) SZ.q = 20;
    SZ.ct = t.value;
    szUp('#sz-ct');
    return;
  }
  if (d.szv !== undefined) {
    smLate(() => {
      if (SZ) szUp(`[data-szv="${d.szv}"]${d.rj !== undefined ? `[data-rj="${d.rj}"][data-rx2="${d.rx2}"]` : ''}`);
    });
    return;
  }
  if (t.id === 'sz-b') {
    SZ.b = t.value;
    if (szJw()) {
      SZ.L = SZ.L.filter(z => !z.o || jFit(z.o, SZ.b));
      szTrim();
      if (SZ.n0 && [...JBS, ...JTL].some(b => SZ.n0.endsWith(jbn(b)))) SZ.n0 = '';
    }
    szUp('#sz-b');
    return;
  }
  if (d.szt !== undefined || d.szp !== undefined) {
    const h = d.szt !== undefined,
      o = szA().find(o => o.i === (h ? SZ.L[+d.szt][0] : +d.szp)),
      k = +t.value;
    SZ.pk[o.i] = k;
    if (h) SZ.L[+d.szt] = [o.i, k, szMd(o, k)];
    szUp(`[data-sz${h ? 't' : 'p'}="${h ? d.szt : d.szp}"]`);
  }
});
