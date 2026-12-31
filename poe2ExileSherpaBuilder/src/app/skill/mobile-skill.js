// ---- 휴대폰 스킬 화면(E안): 위에는 지금 스킬 버튼 하나, 누르면 아래에서 [스킬 고르기] 창(분류별 2열)이 올라온다.
// 그 아래는 [보조 젬 n/m | 추천 | 정보] 탭. 보조 젬은 이름·한 줄 설명·DPS만 보이고, 줄을 누르면 바꾸기·빼기 버튼이 나온다. PC 화면은 그대로
let GMT = 's',
  gmSlot = -1,
  gmOpen = -1,
  gmList = 1, // 1이면 전체 스킬 목록 화면(스킬 화면에 처음 들어오면 목록부터)
  gmTab = '';
const gmOn = () => MOB() && $('t-gem') && !$('t-gem').hidden && !!$('gL');
// 장착 스킬 목록(#gL)을 분류별로 읽는다. 창의 칸을 누르면 원래 목록의 같은 칸을 눌러 기존 동작을 그대로 쓴다
const gmCats = () =>
  [...$('gL').querySelectorAll('details.gct')].map(d => ({
    t: d.querySelector('summary b')?.textContent.replace(/ ?스킬$/, '') || '',
    n: d.querySelector('summary small')?.textContent.trim() || '',
    L: [...d.querySelectorAll('.gcd')]
  }));
function gmUp() {
  const t = $('t-gem');
  if (!gmOn()) {
    // 휴대폰에서 PC 폭으로 돌아오면: 휴대폰용으로 옮기고 넣은 칸을 버리고 스킬 화면 틀을 처음부터 다시 그린다
    if (t?.classList.contains('gm')) {
      t.classList.remove('gm', 'gms', 'gml');
      delete t.dataset.mt;
      delete t.dataset.m;
      for (const i of ['gmk', 'gmt', 'gms', 'gmb']) $(i)?.remove();
      if (S.tab === 'gem') gems();
    }
    return;
  }
  // 보조 젬 칸을 고르면(바꾸기) 추천 탭으로, 다 고르면 보조 젬 탭으로 돌아온다
  if (GU.slot !== gmSlot) {
    if (GU.slot >= 0) GMT = 'r';
    else if (gmSlot >= 0) GMT = 's';
    gmSlot = GU.slot;
  }
  t.classList.add('gm');
  t.dataset.mt = GMT;
  t.classList.toggle('gml', !!gmList);
  const C = gmCats(),
    all = C.flatMap(c => c.L),
    a = $('gL').querySelector('.gcd.on'),
    ca = C.find(c => c.L.includes(a)),
    lv = (a?.querySelectorAll('small')[1]?.textContent.match(/레벨 (\d+)/) || [])[1],
    dps = [...($('gC').querySelector('.ghd .gdp')?.children || [])].map(x => x.textContent.trim()).filter(Boolean)[0] || '',
    sec = $('gC').querySelector(':scope > .gbx:not(.ghd)'),
    cnt = ($('gC').querySelector('.gbh h3')?.textContent.match(/\d+\/\d+/) || [])[0] || '';
  let b = $('gmk');
  if (!b) {
    b = document.createElement('button');
    b.type = 'button';
    b.id = 'gmk';
    b.setAttribute('aria-haspopup', 'dialog');
    $('gC').before(b);
    const s = document.createElement('div');
    s.id = 'gmt';
    s.setAttribute('role', 'tablist');
    $('gC').before(s);
    const k = document.createElement('div');
    k.id = 'gmb';
    t.append(k);
    const w = document.createElement('div');
    w.id = 'gms';
    w.setAttribute('role', 'dialog');
    w.setAttribute('aria-label', '스킬 고르기');
    t.append(w);
  }
  b.innerHTML = `${a?.querySelector('.gic')?.outerHTML || ''}<span class="gr"><b>${esc(a?.querySelector('b')?.textContent || '스킬 고르기')}</b><small>${[ca?.t, lv ? `Lv ${lv}` : '', dps ? `DPS ${dps}` : ''].filter(Boolean).map(esc).join(' · ')}</small></span><span class="k">스킬 ${all.length}개 ▾</span>`;
  $('gmt').innerHTML = [
    ['s', `보조 젬${cnt ? ' ' + cnt : ''}`],
    ['r', '추천'],
    ['i', '정보']
  ]
    .map(([k, x]) => `<button type="button" role="tab" data-gmt="${k}" class="${GMT === k ? 'on' : ''}" aria-selected="${GMT === k}">${esc(x)}</button>`)
    .join('');
  $('gms').innerHTML =
    `<div class="gmh"><b>${gmList ? '전체 스킬' : '스킬 고르기'}</b>${gmList ? '' : '<button type="button" class="lk" data-gmc="1">닫기 ✕</button>'}</div>` +
    C.filter(c => c.L.length)
      .map(
        c =>
          `<div class="gmg"><b>${esc(c.t)}</b><small>${esc(c.n)}</small></div><div class="gmc">${c.L.map(
            x => `<button type="button" class="${x === a ? 'on' : ''}" data-gmi="${all.indexOf(x)}">${x.querySelector('.gic')?.outerHTML || ''}<span>${esc(x.querySelector('b')?.textContent || '')}</span></button>`
          ).join('')}</div>`
      )
      .join('');
  // 보조 젬 칸 수(슬롯) 고르기는 정보 탭으로 옮긴다
  const h = sec?.querySelector('.gbh');
  if (h && $('gC').querySelector('.ghd')) $('gC').querySelector('.ghd').append(h);
  if (sec && !sec.querySelector('.gmn') && sec.querySelector('.gsl:not(.em)')) sec.insertAdjacentHTML('beforeend', '<p class="gmn dim">줄을 누르면 바꾸기·빼기 버튼이 나와요</p>');
  if (gmOpen >= 0) {
    const l = sec?.querySelector(`.gsl[data-gsl="${gmOpen}"]`);
    if (l) {
      l.classList.add('open');
      gmInfo(l);
    }
  }
}
// 펼친 줄 안에 PC 설명창과 같은 젬 정보(레벨, 소모, 요구사항, 효과)를 넣는다
function gmInfo(l) {
  if (l.querySelector('.gmi')) return;
  const n = l.querySelector('[data-gt]')?.dataset.gt;
  if (!n) return;
  const d = document.createElement('div');
  d.className = 'gmi';
  l.append(d);
  const put = () => {
    const o = skOk() && skOf(n),
      h = o ? skPop(o) : gemTip(n);
    d.classList.toggle('sp', !!o);
    d.innerHTML = h || '';
    d.hidden = !h;
  };
  if (skOk()) put();
  else {
    d.innerHTML = '<p class="dim">불러오는 중…</p>';
    skLoad().then(() => d.isConnected && put());
  }
}
{
  const g0 = gems;
  gems = function () {
    const v = g0.apply(this, arguments);
    gmUp();
    return v;
  };
}
// 문서 단계에서 먼저 본다: 스킬 화면의 클릭 처리가 화면을 다시 그리기 전에
document.addEventListener(
  'click',
  e => {
    if (!gmOn()) return;
    const t = $('t-gem'),
      x = e.target;
    if (x.closest?.('#gmk')) {
      gmList = 1;
      gmUp();
      window.scrollBy(0, Math.min(0, $('gms').getBoundingClientRect().top - $('mbar').offsetHeight - 6));
      return;
    }
    if (x.closest?.('#gmb,[data-gmc]')) {
      t.classList.remove('gms');
      return;
    }
    const i = x.closest?.('[data-gmi]');
    if (i) {
      e.stopPropagation();
      t.classList.remove('gms');
      GMT = 's';
      gmOpen = -1;
      gmList = 0;
      $('gL').querySelectorAll('.gcd')[+i.dataset.gmi]?.click();
      gmUp();
      return;
    }
    const m = x.closest?.('[data-gmt]');
    if (m) {
      GMT = m.dataset.gmt;
      gmUp();
      const y = $('gmk').getBoundingClientRect().top - $('mbar').offsetHeight - 6;
      if (y < 0) window.scrollBy(0, y);
      return;
    }
    // 보조 젬 줄: 버튼이 아닌 곳을 누르면 그 줄만 펼치고 접는다(바로 바꾸기로 넘어가지 않게)
    const l = x.closest?.('#gC .gsl:not(.em)');
    if (l && !x.closest('button,select,input,.gmi')) {
      e.stopPropagation();
      e.preventDefault(); // 젬 이름 링크(poe2db)로 넘어가지 않고 줄을 펼친다
      const k = +l.dataset.gsl,
        o = !l.classList.contains('open');
      $('gC').querySelectorAll('.gsl.open').forEach(z => {
        z.classList.remove('open');
        z.querySelector('.gmi')?.remove();
      });
      l.classList.toggle('open', o);
      gmOpen = o ? k : -1;
      if (o) gmInfo(l);
    }
  },
  true
);
// 휴대폰 보조 젬 줄: 꾹 누르면 뜨는 게임 설명창(위쪽 별도 창)을 띄우지 않는다. 효과는 줄 아래에 펼친다
document.addEventListener(
  'pointerdown',
  e => {
    if (gmOn() && e.target.closest?.('#gC .gsl:not(.em)') && !e.target.closest('button,select,input')) e.stopPropagation();
  },
  true
);
// 다른 화면에서 스킬 화면으로 들어오면 전체 스킬 목록부터 보여 준다
{
  const t0 = tabs;
  tabs = function () {
    if (S.tab === 'gem' && gmTab !== 'gem') gmList = 1;
    gmTab = S.tab;
    return t0.apply(this, arguments);
  };
}
MOBQ.addEventListener('change', () => {
  if (S.tab === 'gem') gems();
  else gmUp();
});
