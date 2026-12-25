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
function altBox(s) {
  const L = gySg().alt?.[s.id] || [],
    now = altKy(altO(s.id)),
    i0 = L.findIndex(z => altKy(z.o) === now),
    RC = ['#ff7a4a', '#7fd0ff', '#ffe45e', '#d58bff'];
  if (gyV && !L.length) return '';
  return `<section class="pan gy-al"><div class="gy-ali">${L.map((z, i) => `<div class="gy-ao"><span class="gy-no${i ? '' : ' f'}">${i + 1}</span>${gTh(z.k[1], z.q)}<div class="gr"><b class="q-${esc(z.q)}">${esc(T(z.k[0], z.k[1]) || '비어 있음')}</b>${i === i0 ? ' <span class="gy-st k">착용 중</span>' : ''}${gyV ? (z.d ? `<div class="gy-adt">${gyTx(z.d)}</div>` : '') : gyEdH(`data-one="1" data-ald="${esc(s.id)}" data-i="${i}" aria-label="추천 장비 설명"`, z.d, '언제 쓰는지, 무엇을 챙길지 쓰세요 (@를 치면 스킬 목록)')}</div><div class="gy-av">${z.v ? `<b>${fm(z.v)}</b>` : ''}${z.rs ? `<small>저항 ${z.rs.map((v, k) => `<span style="color:${RC[k]}">${v === 'x' ? '면역' : v}</span>`).join(' ')}</small>` : ''}</div><button class="btn" data-gal="on" data-s="${esc(s.id)}" data-i="${i}"${i === i0 ? ' disabled' : ''}>착용</button>${gyV ? '' : `<span class="gy-ud"><button data-gal="up" data-s="${esc(s.id)}" data-i="${i}" aria-label="위로"${i ? '' : ' disabled'}>▲</button><button data-gal="dn" data-s="${esc(s.id)}" data-i="${i}" aria-label="아래로"${i < L.length - 1 ? '' : ' disabled'}>▼</button><button class="lk" data-gal="rm" data-s="${esc(s.id)}" data-i="${i}">빼기</button></span>`}</div>`).join('') || '<p class="dim">보는 사람에게 1순위, 2순위로 보여 줄 장비예요. 장비를 낀 다음 위의 지금 장비 추가를 누르세요.</p>'}</div></section>`;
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
  if (d.gal === 'on') {
    altGo(d.s, L[i].o);
    return;
  }
  if (d.gal === 'add') {
    gmn = 0;
    const e0 = r.E.find(z => z.id === d.s);
    if (!e0 || L.length >= 8) {
      say('추천 장비는 부위마다 8개까지 넣을 수 있어요.');
      return;
    }
    gyAll();
    if (L.some(z => altKy(z.o) === altKy(altO(d.s)))) {
      say('이미 추천 장비에 있어요.');
      gear();
      return;
    }
    L.push(altNw(e0));
    s.alt = { ...s.alt, [d.s]: L };
    gyStore();
    const y = $('t-gear').scrollTop;
    gear();
    $('t-gear').scrollTop = y;
    return;
  }
  const N = [...L];
  if (d.gal === 'up') [N[i - 1], N[i]] = [N[i], N[i - 1]];
  if (d.gal === 'dn') [N[i + 1], N[i]] = [N[i], N[i + 1]];
  if (d.gal === 'rm') N.splice(i, 1);
  L.splice(0, 99, ...N);
  sv();
});
