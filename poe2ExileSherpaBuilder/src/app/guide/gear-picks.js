// ---- 부위별 추천 장비: 지금 낀 것을 목록에 담아 두고, 눌러서 다시 껴 본다
const AK9 = ['uw', 'xu', 'ri', 'rn', 'iv', 'sn', 'fg'],
  altO = id => {
    const o = {};
    for (const k of AK9) if (k !== 'uw' && S[k]?.[id] !== undefined) o[k] = S[k][id];
    if (WU[id]) o.uw = WU[id].n;
    if (S.ed?.rr?.[id]) o.rr = 1;
    return JSON.parse(JSON.stringify(o));
  },
  altKy = o => {
    const q = { ...o };
    delete q.xu;
    return JSON.stringify(
      Object.keys(q)
        .sort()
        .map(k => [k, q[k]])
    );
  };
const altNw = s => {
  const w = WU[s.id];
  return {
    o: altO(s.id),
    k: w ? [w.k || w.n, w.n] : s.im && s.im.rar !== 'NONE' ? [s.im.bk || s.im.base, s.im.base] : s.base ? [s.base[1], s.base[0]] : ['', ''],
    q: rqS(s, w || null),
    v: Math.round(hX()?.a.dps || 0),
    rs: RSV ? RSV[0].v.map((v, i) => (i === 3 && RSV[0].imm ? 'x' : v)) : null,
    d: ''
  };
};
function altGo(id, o) {
  (o.ri && gW(id) ? f => wpGo(id, o.ri.b, f) : rbGo)(() => {
    const m = {};
    for (const k in WU) if (k !== id) m[k] = WU[k].n;
    if (o.uw) m[id] = o.uw;
    S.uni = 2;
    S.uw = m;
    for (const k of AK9) {
      if (k === 'uw') continue;
      const q = { ...S[k] };
      if (o[k] === undefined) delete q[id];
      else q[id] = o[k];
      S[k] = q;
    }
    if (IM) {
      const q = { ...S.ed?.rr };
      if (o.rr) q[id] = 1;
      else delete q[id];
      ES().rr = q;
    }
  });
}
// 담아 둔 장비를 끼지 않고 카드로 그린다: 그 부위 하나만 잠깐 바꿔 만들고 되돌린다
let gRs = -1;
function altCard(id, o) {
  const s0 = r.E.find(s => s.id === id),
    k = o.ri && gW(id) ? KOI.B[o.ri.b]?.[1] : '',
    b0 = s0.og || s0,
    b = k && k !== b0.key ? { ...wpFk(id, wpKey(k)), uni: [], use: [] } : b0,
    E0 = r.E,
    W0 = WU,
    S9 = AK9.map(q => [q, S[q]]);
  try {
    for (const q of AK9) {
      S[q] = { ...S[q] };
      if (o[q] === undefined) delete S[q][id];
      else S[q][id] = o[q];
    }
    WU = { ...WU };
    delete WU[id];
    const u = o.uw && D.U.find(q => q.n === o.uw && !q.alt);
    if (u) WU[id] = u;
    r.E = Object.assign([b], { swap: E0.swap });
    applyRare();
    applyVal();
    applyForge();
    applyRune();
    return gCard(id, gIt(id, r.E.find(s => s.id === id)), { noPin: 1 });
  } finally {
    for (const [q, v] of S9) S[q] = v;
    r.E = E0;
    WU = W0;
  }
}
function altBox(s) {
  const L = gySg().alt?.[s.id] || [],
    now = altKy(altO(s.id)),
    i0 = L.findIndex(z => altKy(z.o) === now),
    id = esc(s.id);
  if (!L.length) return '';
  if (!L[gRs]) gRs = Math.max(0, i0);
  return `<div class="gr-w"><div class="gr-l" data-rbl="rec">${L.map((z, i) => {
    const nm = esc(T(z.k[0], z.k[1]) || '비어 있음');
    return `<div class="gy-ao${i === gRs ? ' on' : ''}"><span class="gy-no${i ? '' : ' f'}">${i + 1}</span><button class="gr-i" data-gal="see" data-s="${id}" data-i="${i}" aria-label="${nm}">${gTh(z.k[1], z.q)}</button><div class="gr"><button class="gr-n q-${esc(z.q)}" data-gal="see" data-s="${id}" data-i="${i}">${nm}</button>${i === i0 ? ' <span class="gy-st k">착용 중</span>' : ''}${gyV ? (z.d ? `<div class="gy-adt">${gyTx(z.d)}</div>` : '') : gyEdH(`data-one="1" data-ald="${id}" data-i="${i}" aria-label="추천 장비 설명"`, z.d, '언제 쓰는지, 무엇을 챙길지 쓰세요 (@를 치면 스킬 목록)')}</div><button class="btn" data-gal="on" data-s="${id}" data-i="${i}"${i === i0 ? ' disabled' : ''}>착용</button>${gyV ? '' : `<button class="btn gr-x" data-gal="rm" data-s="${id}" data-i="${i}">삭제</button>`}</div>`;
  }).join('')}</div><div class="gr-c" id="grc">${altCard(s.id, L[gRs].o)}</div></div>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-gal]');
  if (!b || !GM || gyE) return;
  const d = b.dataset,
    s = gySg(),
    L = [...(s.alt?.[d.s] || [])],
    i = +d.i,
    sv = () => {
      gyAll();
      s.alt = { ...s.alt, [d.s]: L };
      gyStore();
      const y = $('t-gear').scrollTop;
      gear();
      $('t-gear').scrollTop = y;
    };
  if (d.gal === 'see') {
    gRs = i;
    for (const [n, e] of [...b.closest('.gr-l').children].entries()) e.classList.toggle('on', n === i);
    $('grc').innerHTML = altCard(d.s, L[i].o);
    return;
  }
  if (d.gal === 'on') {
    altGo(d.s, L[i].o);
    return;
  }
  if (d.gal === 'add') {
    gmn = 0;
    const e0 = r.E.find(z => z.id === d.s);
    if (!e0 || L.length >= 8) {
      say('추천 장비함에는 부위마다 8개까지 넣을 수 있어요.');
      return;
    }
    gyAll();
    if (L.some(z => altKy(z.o) === altKy(altO(d.s)))) {
      say('이미 추천 장비함에 있어요.');
      gear();
      return;
    }
    L.push(altNw(e0));
    s.alt = { ...s.alt, [d.s]: L };
    gyStore();
    const y = $('t-gear').scrollTop;
    gear();
    $('t-gear').scrollTop = y;
    say(`[${gKn(d.s)}] 추천 장비함에 담았어요.`);
    return;
  }
  const N = [...L];
  if (d.gal === 'rm') {
    N.splice(i, 1);
    gRs = -1;
  }
  L.splice(0, 99, ...N);
  sv();
});
