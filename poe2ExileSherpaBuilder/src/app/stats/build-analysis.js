// ---- 빌드 분석: DPS 분석, 생존 분석, 최종 분석을 한 메뉴의 탭 여섯 개로 묶는다. dps 화면은 S.dm으로 갈래를 고른다
const BAT = [
  ['chk', '종합 점검'],
  ['dps', 'DPS'],
  ['cdps', '조건부 DPS'],
  ['def', '생존'],
  ['res', '자원'],
  ['spi', '정신력 젬']
];
const baCur = () => (S.tab === 'dps' ? (BAT.some(z => z[0] === S.dm) && !['chk', 'def'].includes(S.dm) ? S.dm : 'dps') : S.tab);
const baBar = x => `<div class="ba-t" role="tablist" aria-label="빌드 분석">${BAT.map(([k, t]) => `<button role="tab" data-ba="${k}" aria-selected="${baCur() === k}">${t}</button>`).join('')}<span class="gr"></span>${x || ''}</div>`;
document.addEventListener('click', e => {
  const b = e.target.closest('[data-ba]');
  if (!b) return;
  const k = b.dataset.ba;
  S.tab = k === 'chk' || k === 'def' ? k : 'dps';
  if (S.tab === 'dps') S.dm = k;
  spV = '';
  save();
  tabs();
  rDraw();
  document.querySelector(`#t-${S.tab} [data-ba="${k}"]`)?.focus();
});
const baP = (t, s, h, c = '') => `<section class="zrp ba-p ${c}"><div class="zrh"><h3>${t}</h3>${s ? `<small>${s}</small>` : ''}</div><div class="dp-s">${h || '<p class="dim">없음</p>'}</div></section>`;
// 최대 피격 한계와 초당 버티는 지속 피해. 줄마다 값과 계산 근거 두 단
function baHit(d) {
  const x = d.hx,
    C = { 물리: '#dce2ea', 화염: '#ff7a4a', 냉기: '#7fd0ff', 번개: '#ffe45e', 카오스: '#d58bff' },
    n0 = v => Math.round(v).toLocaleString(),
    p1 = v => String(+(v * 100).toFixed(1)),
    k = v => String(+v.toFixed(3)),
    hp = x ? x.pool : d.life,
    row = (n, sub, v, mx, f, fm9) =>
      `<div class="ba-r"><div><span style="color:${C[n]}">${n}</span><small>${sub}</small><i class="zrbar"><i style="width:${v === Infinity ? 100 : Math.max(1, (v / mx) * 100)}%;background:${C[n]}"></i></i><b>${fm9(v)}</b></div><p>${f}</p></div>`;
  const R = [];
  if (x) {
    const red = (A, h) => (A > 0 && h > 0 ? A / (A + 10 * h) : 0),
      dp = red(x.ar, d.ph),
      fx = x.pdr / 100;
    R.push(['물리', `방어도 ${p1(dp)}%${x.pdr ? ` · 고정 ${x.pdr}%` : ''} 감소`, d.ph, `${n0(hp)} ÷ (1 − ${k(Math.min(0.9, dp + fx))}) ≈ ${n0(d.ph)}`]);
    ['화염', '냉기', '번개'].forEach((n, i) => {
      const A = (x.ar * x.ae[i]) / 100,
        dr = red(A, d.hit[i]),
        rs = x.rp[i] / 100;
      R.push([
        n,
        `저항 ${d.res[i]}%${x.rp[i] !== Math.min(90, d.res[i]) ? ` → ${x.rp[i]}%` : ''}${x.ae[i] ? ` · 방어도 ${x.ae[i]}%` : ''}`,
        d.hit[i],
        `${n0(hp)} ÷ (1 − ${k(rs)})${dr ? ` ÷ (1 − ${k(dr)})` : ''} ${dr ? '≈' : '='} ${n0(d.hit[i])}`
      ]);
    });
    R.push(['카오스', d.ch === Infinity ? '카오스 면역' : `저항 ${d.res[3]}%`, d.ch, d.ch === Infinity ? '피해 안 받음' : `${n0(x.chP)} ÷ (1 − ${k(x.rp[3] / 100)}) ≈ ${n0(d.ch)}`]);
  }
  R.sort((a, b) => a[2] - b[2]);
  const mx = Math.max(...R.filter(z => z[2] !== Infinity).map(z => z[2]), 1),
    low = R[0];
  // 지속 피해: 초당 생명력 재생 ÷ (1 − 저항). 관통은 명중에만 붙는다 (PoB CalcDefence TakenDotMult)
  const rg = Math.max(0, d.rg || 0),
    T = [
      ['물리', '출혈 · 방어도 적용 안 됨', 0],
      ['카오스', '중독', d.res[3]],
      ['화염', '점화', d.res[0]],
      ['냉기', '지속 냉기', d.res[1]],
      ['번개', '지속 번개', d.res[2]]
    ].map(([n, s, rs]) => [n, rs ? `${s} · 저항 ${rs}%` : s, d.ch === Infinity && n === '카오스' ? Infinity : rg / (1 - Math.min(90, rs) / 100), rs]),
    tm = Math.max(...T.filter(z => z[2] !== Infinity).map(z => z[2]), 1),
    f1 = v => (v === Infinity ? '면역' : (+v.toFixed(1)).toLocaleString(undefined, { minimumFractionDigits: 1 }));
  const x9 = rCx().x,
    c9 = x9 && d.cost(x9.a.glv),
    burn = c9 && c9.life > 0 ? c9.life * (c9.ps ? 1 : x9.a.rate) : 0;
  return `${baP(
    '최대 피격 한계',
    '한 번에 버티는 명중 피해',
    `<div class="ba-rs">${R.map(z => row(z[0], z[1], z[2], mx, z[3], v => (v === Infinity ? '면역' : n0(v)))).join('')}</div>${low ? `<p class="dp-y"><b>${low[0]} 피해에 가장 약함.</b></p>` : ''}
    <div class="zrh ba-h2"><h3>초당 버티는 지속 피해</h3><small>생명력 재생만으로 버티는 양</small></div><div class="ba-rs">${T.map(z =>
      row(z[0], z[1], z[2], tm, z[2] === Infinity ? '피해 안 받음' : `${f1(rg)} ÷ (1 − ${k(Math.min(90, z[3]) / 100)}) ${z[3] % 1 || (rg / (1 - z[3] / 100)) % 0.1 ? '≈' : '='} ${f1(z[2])}`, f1)
    ).join('')}</div>${burn > rg ? `<p class="dp-y"><b>공격 중에는 버티지 못함.</b> 스킬 생명력 소모 초당 ${f1(burn)}가 재생 ${f1(rg)}보다 큼</p>` : ''}`,
    'ba-hit'
  )}`;
}
const baNote = d =>
  `<div class="ba-fn"><b>계산 방법</b><p>명중: 버티는 양(생명력${d.es ? ' + 에너지 보호막' : ''}${d.ward ? ' + 룬 수호' : ''}) ÷ 저항 ÷ 방어도 감소. 방어도 감소율은 그 피해를 맞았을 때 기준이며, 맞는 피해가 클수록 줄어듦</p>${
    d.hx && d.hx.rp.slice(0, 3).some((v, i) => v !== Math.min(90, d.res[i])) ? `<p>적 관통: 전투 대상(${esc(foeN(S.boss))})의 원소 관통 적용. 명중에만 적용되고 지속 피해에는 적용 안 됨</p>` : ''
  }<p>지속 피해: 초당 생명력 재생 ÷ (1 − 저항). 받는 지속 피해 증감 옵션은 넣지 않음</p><p>PoB CalcDefence와 같은 방식</p></div>`;
// 저항: 75% 넘으면 초과, 모자라면 부족
const baRes = () => {
  const c = rCx().s;
  if (!c) return '';
  return `<h4>저항</h4><div class="dp-k">${REL.map((n, i) => {
    const t = c.t[i],
      cap = c.cap[i],
      v = Math.min(t, cap),
      g = t - cap;
    return `<div><span style="color:${RCL()[i]}">${n}</span><b>${i === 3 && c.imm ? '면역' : `${v}%`} <small class="${g < 0 ? 'dn' : 'up'}">${i === 3 && c.imm ? '' : g < 0 ? `${-g} 부족` : g ? `+${g} 초과` : '최대'}</small></b></div>`;
  }).join('')}</div>`;
};
// 기존 화면을 그린 뒤 갈래에 맞게 칸을 다시 놓는다. 칸마다 따로 스크롤
const baCut = (h, k) => {
  const t = document.createElement('div');
  t.innerHTML = h;
  for (const n of [...t.querySelectorAll('.dp-s *')].flatMap(e => [...e.childNodes])) if (n.nodeType === 3 && n.nodeValue.trim() === ',') n.remove(); // 배열 이음표 찌꺼기
  const o = {};
  let c = '_';
  for (const e of [...(t.querySelector('.dp-s')?.children || [])]) {
    if (e.tagName === 'H4') c = e.textContent.trim();
    (o[c] ||= []).push(e.outerHTML);
  }
  return k ? (o[k] || []).join('') : o;
};
{
  const d0 = dpDraw;
  dpDraw = function (el, top, B, T9, i9, key) {
    const m = baCur();
    if (el.id === 't-dps') {
      if (m === 'dps') return baPut(el, top, `<div class="ba-g ba-dps">${B.replace('class="zrp dp-l"', 'class="zrp dp-l ba-p"')}${baP('DPS 비중', '', T9[0][2], 'ba-w')}</div>`);
      if (m === 'cdps') return baPut(el, top, `<div class="ba-g ba-two">${baP('조건부 DPS', '조건을 켜고 끄면 DPS가 바뀜', T9[2][2])}${baP('DPS 계산 제외', '', T9[5][2])}</div>`);
      const hd = top.replace('<div class="dset">', '<div class="dset" hidden>'), // 전투 대상은 DPS 쪽 탭에만 보인다
        d = rDf();
      if (m === 'res')
        return baPut(el, hd, `<div class="ba-g ba-res">${baP('자원', '', `<div class="dp-k"><div><span>마나</span><b>${d.mana ? fm(Math.round(d.mana)) : '없음'}</b></div><div class="w"><span>힘 / 민첩 / 지능</span><b>${d.str} / ${d.dex} / ${d.int}</b></div></div>${costRows(d)}`)}${baP('자원 소모량', '', costTab())}</div>`);
      if (m === 'spi') return baPut(el, hd, `<div class="ba-g">${baP('정신력 젬', '', baSpi())}</div>`);
    }
    if (el.id === 't-def') {
      const d = rDf(),
        L = baCut(B);
      return baPut(
        el,
        dpHd,
        `<div class="ba-g ba-def">${baHit(d)}${baP('생존력', '', `${baRes()}${L['생존력'] || ''}${L['이동·상태 이상'] || ''}${baNote(d)}`)}${baP('저항과 방어', '', `${T9[0][2]}${T9[1][2]}`)}</div>`
      );
    }
    return d0.apply(this, arguments);
  };
}
function baPut(el, top, h) {
  const y = [...el.querySelectorAll('.dp-s')].map(x => x.scrollTop);
  el.innerHTML = `<div class="dp-t">${baBar(top)}</div>${h}`;
  el.querySelectorAll('.dp-s').forEach((x, i) => y[i] && (x.scrollTop = y[i]));
}
{
  const c0 = chk;
  chk = function () {
    const v = c0.apply(this, arguments),
      el = $('t-chk');
    if (S.tab === 'chk' && el && !el.querySelector(':scope > .ba-t')) el.insertAdjacentHTML('afterbegin', baBar());
    return v;
  };
}
// ---- 정신력 젬: 사용 중, 미리 보기, 추천(바꾸기·추가). 미리 보기는 빌드에 넣지 않고 이 화면에서만 계산한다
let spV = '';
document.addEventListener('click', e => {
  const b = e.target.closest('[data-spv]');
  if (!b) return;
  spV = spV === b.dataset.spv ? '' : b.dataset.spv;
  rDraw();
  document.querySelector(`[data-spv="${CSS.escape(b.dataset.spv)}"]`)?.focus();
});
function baSpi() {
  const s = r.S,
    q = s.sets?.[rset() - 1] || s.sets?.[0] || { t: s.tot, s: s.spent },
    left = q.t - q.s,
    SW = spSw(),
    UP = spUp(),
    L = [],
    seen = new Set();
  for (const w of SW)
    if (w.e && !seen.has(w.z.g.n)) {
      seen.add(w.z.g.n);
      L.push({ g: w.z.g, e: w.e.g, c: w.z.c, a: w.a, b: w.b, need: 0, key: `${w.e.g.n}|${w.z.g.n}` });
    }
  for (const z of UP) if (!seen.has(z.g.n)) L.push({ g: z.g, e: null, c: z.c, a: z.a, b: z.b, need: z.need, key: z.g.n });
  const tag = z => (z.a >= 0.005 || z.b >= 0.005 ? 'DPS' : spSv(z.g) ? '생존' : '유틸'),
    f = S.spf || '';
  const x = rCx().x,
    pv = L.find(z => z.key === spV);
  const use = spTab(0, 1).replace(/^<div class="dp-w">|<\/div>$/g, '');
  const prev = pv
    ? `<div class="ba-pv"><div><b>미리 보기</b><span>${pv.e ? `${esc(gn(pv.e))} 빼고 ` : ''}<b>${esc(gn(pv.g))}</b> 넣기</span><small>아직 빌드에 적용 안 됨. 위쪽 DPS는 그대로</small></div><table><tr><th></th><th>지금</th><th>미리 보기</th><th>차이</th></tr>${
        x
          ? [
              ['DPS', x.a.dps, pv.a],
              ['조건 충족 시 DPS', x.b.dps, pv.b]
            ]
              .map(([t, v, g]) => `<tr><td>${t}</td><td>${fm(v)}</td><td><b>${fm(v * (1 + g))}</b></td><td class="${g >= 0.0005 ? 'up' : g <= -0.0005 ? 'dn' : ''}">${spc(g)}</td></tr>`)
              .join('')
          : ''
      }<tr><td>정신력</td><td>${q.s} / ${q.t}</td><td>${q.s - (pv.e ? s.use.find(u => u.g === pv.e)?.c || 0 : 0) + pv.c} / ${q.t}</td><td>${pv.need ? `<span class="dn">${pv.need} 모자람</span>` : ''}</td></tr></table><div class="ba-pb">${
        pv.need ? '' : `<button class="btn go" ${pv.e ? `data-ksw="${esc(pv.key)}"` : `data-ka="${esc(pv.g.n)}"`}>적용</button>`
      }<button class="btn" data-spv="${esc(pv.key)}">취소</button></div></div>`
    : '';
  const n = k => L.filter(z => tag(z) === k).length,
    V = L.filter(z => !f || tag(z) === f).sort((p, q2) => (tag(q2) === 'DPS') - (tag(p) === 'DPS') || q2.a + q2.b * 0.5 - (p.a + p.b * 0.5));
  return `<h4>사용 중인 정신력 젬 ${q.s}/${q.t}</h4>${use}${prev}<div class="ba-ch"><h4>추천 정신력 젬</h4>${[
    ['', `전체 ${L.length}`],
    ['DPS', `DPS ${n('DPS')}`],
    ['생존', `생존 ${n('생존')}`],
    ['유틸', `유틸 ${n('유틸')}`]
  ]
    .map(([k, t]) => `<button class="btn${f === k ? ' on' : ''}" data-spf="${k}" aria-pressed="${f === k}">${t}</button>`)
    .join('')}</div>${
    V.length
      ? `<table class="spu ba-sp"><tr><th>스킬</th><th>방법</th><th>추가 필요 정신력</th><th>효과</th><th>증가 효과</th><th></th></tr>${V.map(
          z =>
            `<tr${z.key === spV ? ' class="on"' : ''}><td>${gl(z.g)}</td><td>${z.e ? `<span class="kd c">바꾸기</span><small>${esc(gn(z.e))} 빼고</small>` : '<span class="kd a">추가</span>'}</td><td>${z.e ? '<span class="up">지금 정신력으로 가능</span>' : z.need ? `${z.need}<small>점유량 ${z.c}</small>` : '<span class="up">바로 추가 가능</span>'}</td><td>${esc((S.lang === 'en' ? z.g.d : TIPS && TIPS.G[z.g.n]) || roleOf(z.g))}</td><td>${spGd(z)}</td><td><span class="ba-bb"><button class="btn${z.key === spV ? ' on' : ''}" data-spv="${esc(z.key)}" aria-pressed="${z.key === spV}">미리 보기</button>${
              z.need ? '' : `<button class="btn go" ${z.e ? `data-ksw="${esc(z.key)}"` : `data-ka="${esc(z.g.n)}"`}>적용</button>`
            }</span></td></tr>`
        ).join('')}</table>`
      : '<p class="dim">추천할 젬 없음</p>'
  }`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-spf]');
  if (!b) return;
  S.spf = b.dataset.spf;
  save();
  rDraw();
  document.querySelector(`[data-spf="${b.dataset.spf}"]`)?.focus();
});
