// ---- 휴대폰 빌드 분석: 여러 칸 표를 카드로, 3칸 DPS 비중은 탭으로, 긴 계산식·출처 표는 눌러서 펼치기.
// 화면을 새로 그릴 때마다(패널 안을 통째로 바꿀 때) 다시 손본다. PC 화면은 그대로
let maDg = 0, // DPS 비중에서 보고 있는 칸(0 스킬, 1 장비, 2 패시브)
  maSet = 0, // 전투 대상 고르기를 펼쳤는지
  maFix = 0, // 상시 적용 조건을 펼쳤는지
  maSrc = 0; // 생존: 저항·방어 출처를 펼쳤는지
// 표 머리줄 글자를 칸마다 붙여 둔다(카드로 바꿨을 때 이름표로 쓴다)
const maTh = tb => {
  const H = [...(tb.querySelector('tr')?.children || [])].map(c => c.textContent.trim());
  for (const tr of tb.querySelectorAll('tr'))
    [...tr.children].forEach((c, i) => {
      if (c.tagName === 'TD' && H[i]) c.dataset.th = H[i];
    });
};
function maFixUp(P) {
  if (!MOB() || !P || P.hidden) return;
  P.classList.add('ma');
  // 전투 대상·희귀 장비 완성도·고유 아이템: 한 줄 요약으로 접는다
  const ds = P.querySelector('.dset');
  if (ds && !ds.previousElementSibling?.classList.contains('ma-ds')) {
    const v = [...ds.querySelectorAll('select')].map(s => s.selectedOptions[0]?.textContent.trim() || ''),
      q = ds.querySelector('output')?.textContent.trim() || '';
    ds.insertAdjacentHTML('beforebegin', `<button type="button" class="ma-ds" aria-expanded="${!!maSet}"><span>${esc([v[0], q, v[1]].filter(Boolean).join(' · '))}</span><i>${maSet ? '▴' : '▾'}</i></button>`);
    ds.classList.toggle('ma-h', !maSet);
  }
  // DPS 비중: 3칸을 탭으로
  const g = P.querySelector('.dp-g');
  if (g && !g.previousElementSibling?.classList.contains('ma-tb')) {
    const C = [...g.children].filter(c => c.querySelector('h4'));
    if (C.length > 1) {
      if (maDg >= C.length) maDg = 0;
      g.insertAdjacentHTML('beforebegin', `<div class="ma-tb" role="tablist">${C.map((c, i) => `<button role="tab" data-madg="${i}" aria-selected="${i === maDg}">${esc(c.querySelector('h4').textContent.trim())}</button>`).join('')}</div>`);
      C.forEach((c, i) => c.classList.toggle('ma-h', i !== maDg));
    }
  }
  // 표에 이름표를 붙이고, 상시 적용 조건(켜기 버튼이 없는 줄)은 접어 둔다
  for (const tb of P.querySelectorAll('table.cnt, table.ba-sp, table.cst')) if (!tb.dataset.ma) (tb.dataset.ma = 1), maTh(tb);
  for (const tb of P.querySelectorAll('table.cnt')) {
    const R = [...tb.querySelectorAll('tr')].filter(r => r.querySelector('td') && !r.querySelector('.zrsw'));
    if (!R.length || tb.nextElementSibling?.classList.contains('ma-fx')) continue;
    for (const r of R) r.classList.toggle('ma-h', !maFix);
    tb.insertAdjacentHTML('afterend', `<button type="button" class="ma-fx" aria-expanded="${!!maFix}"><span>${esc(`상시 적용 조건 ${R.length}개`)}</span><i>${maFix ? '▴' : '▾'}</i></button>`);
  }
  // 자원: 에너지 보호막 칸이 모두 비어 있으면 숨긴다
  for (const tb of P.querySelectorAll('table.cst:not(.c2)')) {
    const E = [...tb.querySelectorAll('tr')].map(r => r.children[3]).filter(c => c && c.tagName === 'TD');
    tb.classList.toggle('ma-noes', E.every(c => !c.textContent.replace(/[-\s]/g, '')));
  }
  // 생존: 저항·방어 출처 표가 있는 마지막 칸은 접어 둔다
  const S9 = [...P.querySelectorAll('section.ba-p')].filter(s => !s.classList.contains('ba-hit'));
  const sr = S9.find(s => s.querySelector('table'));
  if (P.id === 't-def' && sr && !sr.querySelector('.ma-sr')) {
    const h = sr.querySelector('.zrh');
    h?.insertAdjacentHTML('beforeend', `<button type="button" class="ma-sr" aria-expanded="${!!maSrc}">${maSrc ? '▴' : '▾'}</button>`);
    sr.classList.toggle('ma-cl', !maSrc);
  }
  // 종합 점검: 고른 고치기 줄 바로 밑에 상세 설명을 옮긴다
  const ax = P.querySelector('.an-x');
  if (ax) {
    const S = [...ax.querySelectorAll(':scope > section.an-p')],
      f = ax.querySelector('.an-r.f[aria-pressed="true"]'),
      d = S.find(s => s.querySelector('.an-d'));
    if (f && d && !f.nextElementSibling?.classList.contains('ma-ad')) {
      const w = document.createElement('div');
      w.className = 'ma-ad';
      w.append(...d.querySelector('.an-w').childNodes);
      f.after(w);
      d.classList.add('ma-h');
    }
  }
}
const maAll = () => ['t-chk', 't-dps', 't-def'].forEach(id => maFixUp($(id)));
// 패널 안을 통째로 새로 그리면 다시 손본다
{
  const mo = new MutationObserver(() => Promise.resolve().then(maAll));
  for (const id of ['t-chk', 't-dps', 't-def']) if ($(id)) mo.observe($(id), { childList: true });
}
document.addEventListener(
  'click',
  e => {
    if (!MOB()) return;
    const P = e.target.closest('#t-chk, #t-dps, #t-def');
    if (!P) return;
    const ds = e.target.closest('.ma-ds'),
      tb = e.target.closest('[data-madg]'),
      fx = e.target.closest('.ma-fx'),
      sr = e.target.closest('.ma-sr'),
      br = e.target.closest('.ba-hit .ba-r');
    if (ds) {
      maSet = maSet ? 0 : 1;
      ds.setAttribute('aria-expanded', String(!!maSet));
      ds.querySelector('i').textContent = maSet ? '▴' : '▾';
      ds.nextElementSibling?.classList.toggle('ma-h', !maSet);
    } else if (tb) {
      maDg = +tb.dataset.madg;
      const C = [...P.querySelector('.dp-g').children].filter(c => c.querySelector('h4'));
      C.forEach((c, i) => c.classList.toggle('ma-h', i !== maDg));
      for (const b of P.querySelectorAll('[data-madg]')) b.setAttribute('aria-selected', String(b === tb));
    } else if (fx) {
      maFix = maFix ? 0 : 1;
      fx.setAttribute('aria-expanded', String(!!maFix));
      fx.querySelector('i').textContent = maFix ? '▴' : '▾';
      for (const r of fx.previousElementSibling.querySelectorAll('tr')) if (r.querySelector('td') && !r.querySelector('.zrsw')) r.classList.toggle('ma-h', !maFix);
    } else if (sr) {
      maSrc = maSrc ? 0 : 1;
      sr.setAttribute('aria-expanded', String(!!maSrc));
      sr.textContent = maSrc ? '▴' : '▾';
      sr.closest('section').classList.toggle('ma-cl', !maSrc);
    } else if (br) br.classList.toggle('ma-o');
    else return;
    e.stopPropagation();
  },
  true
);
MOBQ.addEventListener?.('change', () => {
  if (MOB()) maAll();
});
