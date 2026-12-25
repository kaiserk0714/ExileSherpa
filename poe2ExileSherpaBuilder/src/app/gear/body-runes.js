// ---- 몸에 새기는 룬: 마셜 아티스트의 룬 기혈을 찍었을 때만 보이는 5칸. S.tt: 칸 번호 → 룬 이름, 0이면 비움. 없으면 불러온 것을 쓴다
const TTS = [
    ['helmet', '투구 룬', 'Helmet Rune #1'],
    ['body armour', '갑옷 룬 1', 'Body Armour Rune #1'],
    ['body armour', '갑옷 룬 2', 'Body Armour Rune #2'],
    ['gloves', '장갑 룬', 'Gloves Rune #1'],
    ['boots', '장화 룬', 'Boots Rune #1']
  ],
  ttOn = () => !!r && r.A.order.includes(39552),
  ttAt = i => (S.tt?.[i] !== undefined ? S.tt[i] || null : IM?.tt?.[TTS[i - 1][2]] || null),
  ttKs = i => [TTS[i - 1][0], 'armour'],
  // 룬 전용 칸이라 영혼 핵과 우상은 못 새긴다
  ttR = z => z[2].some(e => e[3] === 'Rune'),
  ttNm = n => T(KOI?.R?.[n] || RNS?.get(n)?.[1], n);
// 새긴 룬의 효과를 장비 하나처럼 묶어서 계산에 넣는다
function ttSlot(o = {}) {
  const N = [1, 2, 3, 4, 5].map(i => [i, o[i] !== undefined ? o[i] : ttAt(i)]).filter(z => z[1]),
    lines = rnSum(N.flatMap(([i, n]) => rnL(n, ttKs(i)))),
    tr = lines.map(l => [l, IP?.ko(l) || koS(l) || l]);
  return lines.length
    ? {
        id: 'Tattoo',
        name: '몸에 새긴 룬',
        sl: '룬',
        key: 'Tattoo|',
        use: [],
        uni: [],
        mods: tr,
        base: ['', '', 0],
        im: { rar: 'MAGIC', name: 'Tattoo', base: '', lines, tr, u: null, ty: '', qual: 0, rl: [], rn: [], sk: 0, inf: lines.map((l, i) => ({ i, src: l, raw: [l], g: 'R' })) }
      }
    : null;
}
function applyTat() {
  if (!RNS || !ttOn()) return;
  const z = ttSlot(),
    sw = r.E.swap;
  if (z) r.E = [...r.E.filter(s => s.id !== 'Tattoo'), z];
  r.E.swap = sw;
}
const ttTry = o => {
  const z = ttSlot(o),
    E2 = [...r.E.filter(s => s.id !== 'Tattoo'), ...(z ? [z] : [])],
    x = X && K.calc({ ...r, E: E2 }, { boss: S.boss, q: S.q, uni: WU, part }, nodes);
  return { d: x ? x.a.dps / Math.max(1, X.a.dps) - 1 : 0, t: RR0.solve({ ...r, E: E2 }, [{ nodes, slots: E2, uni: WU }])[0].t };
};
// PoB로 내보낼 룬
const ttPob = () => (ttOn() ? Object.fromEntries(TTS.map((z, i) => [z[2], ttAt(i + 1)]).filter(z => z[1])) : {});
let ttQ = '';
function ttList(i) {
  const ks = ttKs(i),
    q = nzt(ttQ),
    a = RSV[0],
    gap = t => [0, 1, 2, 3].map(k => (k === 3 && a.imm ? 0 : Math.max(0, a.cap[k] - t[k]))),
    m0 = gap(a.t),
    RE = ['화염', '냉기', '번개', '카오스'];
  const L = [...RNS.values()]
    .filter(ttR)
    .map(z => ({ z, ls: rnL(z[0], ks), lv: Math.max(0, ...z[2].filter(e => ks.includes(e[0])).map(e => e[2])) }))
    .filter(
      ({ z, ls, lv }) =>
        ls.length && lvOk(lv) && z[0] !== ttAt(i) && (!q || nzt(`${z[1] || ''}${z[0]}${ls.map(l => l + koL(l)).join(' ')}`).includes(q))
    )
    .map(z => {
      const t = ttTry({ [i]: z.z[0] }),
        g = gap(t.t).map((v, k) => m0[k] - v);
      return { ...z, d: t.d, g, v: t.d * 100 + g.reduce((p, v) => p + v, 0) * 0.8 - (z.lv > S.lv ? 100 : 0) - (RAR(z.z[0]) ? 12 : 0) };
    })
    .sort((x, y) => y.v - x.v);
  return (
    `<p class="dim">${L.length ? `이 칸에 새길 수 있는 룬 ${L.length}개${L.length > 20 ? ', 좋은 20개부터 보여요' : ''}` : '검색 결과가 없어요'}</p>` +
    L.slice(0, 20)
      .map(
        ({ z, ls, lv, d, g }) =>
          `<div class="opt"><div class="gr"><b>${esc(T(z[1], z[0]))}</b>${RAR(z[0]) ? ' <span class="tg">구하기 어려움</span>' : ''}${lv > S.lv ? ` <small class="dn">레벨 ${lv} 필요</small>` : ''}${addD(d)}${g.map((v, k) => (v > 0 ? ` <small class="up">모자란 ${RE[k]} 저항 ${v}% 채움</small>` : '')).join('')}<small class="ef">${ls.map(l => esc(koL(l))).join('<br>')}</small></div><button class="btn" data-tt="${esc(z[0])}">새기기</button></div>`
      )
      .join('')
  );
}
// 장비 칸에 보여 줄 모양
const ttCell = i => {
  const n = ttAt(i);
  return n && RNS ? { rar: 'mg', rows: [], u: null, b: n, n1: ttNm(n), n2: '' } : null;
};
function ttDet() {
  const i = +gk.slice(-1),
    n = ttAt(i);
  return (
    gHd(TTS[i - 1][1], '', '') +
    `<div class="gv-d2">${
      n
        ? `<section class="gb"><h3>${esc(ttNm(n))}</h3><div class="gi">${RNS ? rnL(n, ttKs(i)).map(l => `<p>${esc(koL(l))}</p>`).join('') : ''}${gyV ? '' : '<button class="btn" data-tt="">빼기</button>'}</div></section>`
        : '<p class="dim">비어 있음</p>'
    }${gyV ? '' : `<section class="gb"><h3>${n ? '바꿀 룬' : '새길 룬'}</h3><div class="gi">${RNS && KOI ? `<input id="ttq" value="${esc(ttQ)}" placeholder="룬·효과 검색" aria-label="룬 검색" autocomplete="off"><div class="axl" id="ttl">${ttList(i)}</div>` : '<p class="dim">룬 자료를 불러오는 중이에요.</p>'}</div></section>`}<div class="gv-sd" id="gsd" data-key="${esc(gk)}"><p class="dim">룬 기혈로 몸에 새기는 룬이에요. 장비의 룬 소켓과 따로 셈해요.</p></div></div>`
  );
}
document.addEventListener('input', e => {
  if (e.target.id !== 'ttq') return;
  ttQ = e.target.value.trim();
  $('ttl').innerHTML = ttList(+gk.slice(-1));
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-tt]');
  if (!b) return;
  const i = +gk.slice(-1);
  ttQ = '';
  rbGo(() => (S.tt = { ...S.tt, [i]: b.dataset.tt || 0 }));
});
