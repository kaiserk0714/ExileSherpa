// ---- 휴대폰 장비 화면(D안): 칸을 묶음별 한 줄(무기·방어구·장신구·플라스크·호신부·전직 추가·장비 룬)에 작은 그림으로 놓는다.
// 빈 칸은 부위 모양 선 그림, 칸을 누르면 그 줄 바로 밑에 상세가 열리고 같은 칸을 다시 누르면 닫힌다. PC 화면은 그대로
let mgO = 1;
const MGROW = [
  ['무기', ['Weapon 1', 'Weapon 2']],
  ['방어구', ['Helmet', 'Body Armour', 'Gloves', 'Boots']],
  ['장신구', ['Amulet', 'Ring 1', 'Ring 2', 'Ring 3', 'Belt']],
  ['플라스크·호신부', ['Flask 1', 'Flask 2', 'Charm 1', 'Charm 2', 'Charm 3', 'Charm 4', 'Charm 5', 'Charm 6']],
  ['전직 추가', ['Coin 1', 'Coin 2', 'Phyl']],
  ['장비 룬', ['Tat 1', 'Tat 2', 'Tat 3', 'Tat 4', 'Tat 5']]
];
// 빈 칸에 넣는 부위 실루엣(RPG 빈 장비 칸처럼 속이 찬 금속 느낌). 색은 .mgb 안의 그라데이션(#mgGg)
const MGSV = {
  w: '<path d="M22.5 3.5 27 2l-1.5 4.5L12 20l-2-2z"/><path d="M6.5 16.5l1.6-1.6 9 9-1.6 1.6-2.2-.8-1.6 1.6-3.3-3.3 1.6-1.6z"/><path d="M8.7 21.7l1.6 1.6-4.6 4.6a1.1 1.1 0 0 1-1.6-1.6z"/><circle cx="4.3" cy="27.7" r="1.9"/>',
  o: '<path fill-rule="evenodd" d="M16 2.5 27 6.5v8.2c0 7-4.6 11.8-11 14.8-6.4-3-11-7.8-11-14.8V6.5zm0 3.2-8 2.9v6.1c0 5.2 3.2 8.9 8 11.4 4.8-2.5 8-6.2 8-11.4V8.6z"/><path d="M16 9.5l5 1.8v3.6c0 3.4-2 5.9-5 7.6-3-1.7-5-4.2-5-7.6v-3.6z"/>',
  h: '<path fill-rule="evenodd" d="M16 3c-6.6 0-11 4.6-11 11v8.5l3 3.5h5.2l1-6.5h3.6l1 6.5H24l3-3.5V14C27 7.6 22.6 3 16 3zm-8 12.2h6.3v2.2H8.6zm9.7 0H24l-.6 2.2h-5.1z"/><path d="M15 1.5h2v6h-2z"/>',
  b: '<path fill-rule="evenodd" d="M11 3l5 3 5-3 6.5 3.2-1.4 7.3L24 14.3V27c-2.2 1.4-5 2-8 2s-5.8-.6-8-2V14.3l-2.1-.8L4.5 6.2zm5 7.5c-2.5 0-4.5 1.4-4.5 3.3v5.6c1.3.8 2.8 1.1 4.5 1.1s3.2-.3 4.5-1.1v-5.6c0-1.9-2-3.3-4.5-3.3z"/>',
  g: '<path d="M9 29v-8.5L5.4 15.3a1.6 1.6 0 0 1 2.6-1.8L10.6 17V6.6a1.6 1.6 0 0 1 3.2 0V15h.6V4.4a1.6 1.6 0 0 1 3.2 0V15h.6V5.4a1.6 1.6 0 0 1 3.2 0V15.6h.6V8.4a1.6 1.6 0 0 1 3.2 0V20c0 3-1.3 5-3.2 6.5V29z"/>',
  t: '<path fill-rule="evenodd" d="M9 2.5h10v3l-1.3 1.2 1.3 1.3v8.5l7.4 4.3c1.3.8 2 2 2 3.4V27H5v-5.5c.6-1.4 1.2-2.6 1.6-4L8 13.5V8l1.3-1.3L8 5.5zm2.6 6.7v6.5h4.8V9.2z"/>',
  a: '<path fill="none" stroke-width="1.8" d="M6 3c.3 7.5 4.4 11.8 10 11.8S25.7 10.5 26 3"/><path d="M16 13.5l5.5 5.5-5.5 9.5-5.5-9.5z"/><circle cx="16" cy="13" r="2"/>',
  r: '<path fill-rule="evenodd" d="M16 10.5c5.2 0 9 3.8 9 8.7S21.2 28 16 28s-9-3.9-9-8.8 3.8-8.7 9-8.7zm0 3.3c-3.3 0-5.7 2.3-5.7 5.4s2.4 5.5 5.7 5.5 5.7-2.4 5.7-5.5-2.4-5.4-5.7-5.4z"/><path d="M16 2.5l4.2 4.2-4.2 4.6-4.2-4.6z"/>',
  l: '<path fill-rule="evenodd" d="M2 12.5h28v7H2zm9 -2.5h10v12H11zm2.4 2.6v6.8h5.2v-6.8z"/><path d="M15.2 13.4h1.6v5.2h-1.6z"/>',
  f: '<path fill-rule="evenodd" d="M12.5 2.5h7v2.5h-1v5.2c4.2 1.3 7 4.9 7 9.3 0 5.4-4.3 9.5-9.5 9.5S6.5 24.9 6.5 19.5c0-4.4 2.8-8 7-9.3V5h-1zm-2.6 17c0 3.6 2.7 6.3 6.1 6.3s6.1-2.7 6.1-6.3H9.9z"/>',
  c: '<path fill="none" stroke-width="1.8" d="M10 2.5 16 9l6-6.5"/><path fill-rule="evenodd" d="M16 8l8 8.5-8 13-8-13zm0 4.8-4.6 4.9 4.6 7.4 4.6-7.4z"/>',
  p: '<path fill-rule="evenodd" d="M16 3a13 13 0 1 1 0 26 13 13 0 0 1 0-26zm0 3a10 10 0 1 0 0 20 10 10 0 0 0 0-20z"/><path d="M16 9.5l1.9 4.4 4.7.4-3.6 3.1 1.1 4.6-4.1-2.5-4.1 2.5 1.1-4.6-3.6-3.1 4.7-.4z"/>',
  j: '<path fill-rule="evenodd" d="M16 2.5 27.5 9v14L16 29.5 4.5 23V9zm0 6-6.5 3.7v7.6L16 23.5l6.5-3.7v-7.6z"/><path d="M16 12l3.2 1.9v4.2L16 20l-3.2-1.9v-4.2z"/>',
  n: '<path fill-rule="evenodd" d="M9 3.5h14l4 12.5-4 12.5H9L5 16zm7 5.2-1.6 1.6v4.4l-3.6 3.6 1.4 1.4 2.2-2.2v5.8h3.2v-5.8l2.2 2.2 1.4-1.4-3.6-3.6v-4.4z"/>'
};
const mgK = k =>
  ({ 'Weapon 1': 'w', 'Weapon 2': 'o', Helmet: 'h', 'Body Armour': 'b', Gloves: 'g', Boots: 't', Amulet: 'a', Belt: 'l', Phyl: 'j' })[k] ||
  (/^Ring/.test(k) ? 'r' : /^Flask/.test(k) ? 'f' : /^Charm/.test(k) ? 'c' : /^Coin/.test(k) ? 'p' : 'n');
const mgOn = () => MOB() && !!$('t-gear')?.querySelector(gtab === 'all' ? '.gv-inv .gv-grid' : '.gv-inv .gv-jg');
function mgLay() {
  const R = $('t-gear');
  if (!mgOn()) return;
  const inv = R.querySelector('.gv-inv'),
    eq = R.querySelector('.gv-eq'),
    seg = inv.querySelector('.gv-seg'),
    bd = document.createElement('div');
  bd.className = 'mgb';
  bd.innerHTML = '<svg class="mgdf" width="0" height="0" aria-hidden="true"><defs><linearGradient id="mgGg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5d6776"/><stop offset="1" stop-color="#323942"/></linearGradient></defs></svg>';
  R.classList.add('mg');
  if (gtab !== 'all') return mgJw(R, inv, eq, bd);
  for (const [t, K] of MGROW) {
    const L = K.map(k => inv.querySelector(`.gn-i [data-gk="${CSS.escape(k)}"]`)).filter(Boolean);
    if (!L.length) continue;
    const row = document.createElement('div'),
      ts = document.createElement('div');
    row.className = 'mgr';
    row.innerHTML = `<em>${esc(t)}</em>`;
    ts.className = 'mgt';
    // 아직 안 열린 빈 호신부 칸은 점선 한 칸(+n)으로 묶는다
    const lk = L.filter(b => /^Charm/.test(b.dataset.gk) && b.classList.contains('lk'));
    for (const b of L) {
      if (lk.includes(b)) continue;
      b.dataset.mgs = mgK(b.dataset.gk);
      if (b.classList.contains('g-em') || b.classList.contains('lk')) b.insertAdjacentHTML('afterbegin', `<svg class="mgi" viewBox="0 0 32 32" aria-hidden="true">${MGSV[mgK(b.dataset.gk)]}</svg>`);
      ts.append(b);
    }
    if (lk.length) ts.insertAdjacentHTML('beforeend', `<span class="gv-c lk mgl" title="${esc(`호신부 칸 ${lk.length}개는 허리띠의 호신부 칸 옵션으로 열려요`)}"><svg class="mgi" viewBox="0 0 32 32" aria-hidden="true">${MGSV.c}</svg><b>+${lk.length}</b></span>`);
    if (K[0] === 'Weapon 1' && seg) ts.append(seg);
    row.append(ts);
    bd.append(row);
  }
  inv.querySelector('.gn-i').replaceWith(bd);
  // 상세(+안내)는 고른 칸이 있는 줄 바로 밑으로
  mgPut(R, eq, bd, bd.querySelector(`[data-gk="${CSS.escape(gk)}"]`)?.closest('.mgr'), b => b.dataset.gk === gk, '[data-gk]');
}
// 주얼 탭: 칸을 6개씩 한 줄로 놓고, 고른 칸이 있는 줄 밑에 상세를 연다
function mgJw(R, inv, eq, bd) {
  const L = [...inv.querySelectorAll('.gv-jg [data-gj]')];
  for (let i = 0; i < L.length; i += 6) {
    const row = document.createElement('div'),
      ts = document.createElement('div');
    row.className = 'mgr';
    row.innerHTML = `<em>${i ? '' : esc('주얼')}</em>`;
    ts.className = 'mgt';
    for (const b of L.slice(i, i + 6)) {
      const w = b.parentNode;
      if (b.classList.contains('g-em')) b.insertAdjacentHTML('afterbegin', `<svg class="mgi" viewBox="0 0 32 32" aria-hidden="true">${MGSV.j}</svg>`);
      w.classList.add('mgw');
      ts.append(w);
    }
    row.append(ts);
    bd.append(row);
  }
  inv.querySelector('.gv-jg').replaceWith(bd);
  mgPut(R, eq, bd, bd.querySelector(`[data-gj="${gJn}"]`)?.closest('.mgr'), b => +b.dataset.gj === gJn, '[data-gj]');
}
function mgPut(R, eq, bd, cur, isC, sel) {
  const det = eq.querySelector('.gv-det'),
    gn = [...eq.querySelectorAll(':scope > aside.gn-c')];
  if (det && !det.querySelector('.mg-x')) det.querySelector('.gv-dh h2')?.insertAdjacentHTML('afterend', '<button class="btn mg-x" data-mgx="1">접기 ▲</button>');
  const box = document.createElement('div');
  box.className = 'mgd';
  box.hidden = !mgO || !cur;
  if (det) box.append(det, ...gn);
  (cur || bd.lastChild).after(box);
  for (const b of bd.querySelectorAll(sel)) b.setAttribute('aria-expanded', String(!!mgO && isC(b)));
}
{
  const g0 = gear;
  gear = function () {
    g0();
    $('t-gear').classList.remove('mg');
    mgLay();
  };
}
// 같은 칸을 다시 누르거나 [접기]를 누르면 상세를 닫는다. 다른 칸을 누르면 원래 동작대로 고르고 연다
$('t-gear').addEventListener(
  'click',
  e => {
    if (!MOB() || !$('t-gear').classList.contains('mg')) return;
    const x = e.target.closest('[data-mgx]'),
      b = e.target.closest('.mgb [data-gk], .mgb [data-gj]');
    if (!x && !b) return;
    if (x || (mgO && (b.dataset.gj !== undefined ? +b.dataset.gj === gJn && !b.classList.contains('plus') : b.dataset.gk === gk))) {
      e.stopPropagation();
      mgO = 0;
      const d = $('t-gear').querySelector('.mgd');
      if (d) d.hidden = true;
      for (const c of $('t-gear').querySelectorAll('.mgb [aria-expanded]')) c.setAttribute('aria-expanded', 'false');
      if (x) $('t-gear').querySelector(gtab === 'all' ? `.mgb [data-gk="${CSS.escape(gk)}"]` : `.mgb [data-gj="${gJn}"]`)?.focus({ preventScroll: true });
      return;
    }
    mgO = 1;
  },
  true
);
MOBQ.addEventListener?.('change', () => {
  if (S.tab === 'gear') gear();
});
// ---- 휴대폰 장비 메뉴 창(새로 만들기·수정·고유로 변경·룬 넣기 등): 전체 화면, PC의 세 칸(아이템 | 목록 | 미리보기)을 위쪽 탭으로 바꿔 본다.
// 착용·거래소 버튼은 아래에 고정. PC 화면은 그대로
let mgDt = '',
  mgDk = '',
  mgOp = ''; // 목록에서 펼친 줄(data-gp)
function mgDlg() {
  const R = $('t-gear'),
    dl = R.querySelector('.gv-dl'),
    sm = dl?.querySelector('div.sm');
  if (!MOB() || !sm) {
    mgDk = '';
    return;
  }
  const g = sm.querySelector('.sm-g'),
    C = { L: g?.querySelector(':scope > .c.L'), M: g?.querySelector(':scope > .p.M'), R: g?.querySelector(':scope > .c.R') };
  if (!g) return;
  dl.classList.add('mgx');
  // 새로 연 창이면 처음 탭을 고른다: 옵션 칸(접두·접미·룬)이 있으면 아이템, 없으면 목록
  if (dl.dataset.t !== mgDk) {
    mgDk = dl.dataset.t;
    mgDt = C.L && C.L.querySelector('.pp,.ss,.rr,.fxs') ? 'L' : C.M ? 'M' : 'L';
    mgOp = '';
  }
  if (mgOp) C.M?.querySelector(`.tr.lr[data-gp="${CSS.escape(mgOp)}"]`)?.classList.add('mgop');
  if (!C[mgDt]) mgDt = C.L ? 'L' : 'M';
  const mt = C.M?.querySelector('.mh b')?.textContent.trim() || '',
    nm = { L: '아이템', M: /^(접두|접미)$/.test(mt) ? `${'옵션 고르기'} <em>${esc(mt)}</em>` : esc(mt || '목록'), R: '미리보기' },
    tb = document.createElement('div');
  tb.className = 'mgtb';
  tb.setAttribute('role', 'tablist');
  tb.innerHTML = ['L', 'M', 'R']
    .filter(k => C[k])
    .map(k => `<button role="tab" data-mgdt="${k}" aria-selected="${mgDt === k}">${k === 'L' || k === 'R' ? esc(nm[k]) : nm[k]}</button>`)
    .join('');
  g.before(tb);
  for (const k in C) C[k]?.classList.toggle('mgh', k !== mgDt);
  // 착용·거래소는 아래 고정 줄로
  const t = sm.querySelector('.sm-t'),
    B = [...t.querySelectorAll(':scope > .btn.on, :scope > a.btn')];
  if (B.length) {
    const f = document.createElement('div');
    f.className = 'mgft';
    f.append(...B.reverse());
    sm.append(f);
  }
}
{
  const g1 = gear;
  gear = function () {
    g1();
    mgDlg();
  };
}
// 탭 전환, 그리고 아이템 탭의 접두·접미·룬 머리줄이나 빈 칸을 누르면 목록 탭으로 넘어간다
$('t-gear').addEventListener(
  'click',
  e => {
    if (!MOB()) return;
    const tb = e.target.closest('[data-mgdt]');
    if (tb) {
      e.stopPropagation();
      mgDt = tb.dataset.mgdt;
      const g = $('t-gear').querySelector('.gv-dl .sm-g');
      for (const [k, s] of [['L', ':scope > .c.L'], ['M', ':scope > .p.M'], ['R', ':scope > .c.R']]) g?.querySelector(s)?.classList.toggle('mgh', k !== mgDt);
      for (const b of $('t-gear').querySelectorAll('[data-mgdt]')) b.setAttribute('aria-selected', String(b === tb));
      g?.scrollTo?.(0, 0);
      return;
    }
    // 고유 목록 줄: 한 줄 요약만 보이다가 누르면 그 자리에 전체 옵션과 착용·거래소 버튼이 펼쳐진다
    const lr = e.target.closest('.gv-dl.mgx .ls .tr.lr[data-gp]');
    if (lr && !e.target.closest('button, a, input, select')) {
      const on = !lr.classList.contains('mgop');
      for (const r of lr.parentNode.querySelectorAll('.mgop')) r.classList.remove('mgop');
      lr.classList.toggle('mgop', on);
      mgOp = on ? lr.dataset.gp : '';
    }
    if (e.target.closest('.gv-dl.mgx .c.L section > button.h, .gv-dl.mgx .c.L .sl.em0, .gv-dl.mgx .c.L button.rn')) mgDt = 'M';
  },
  true
);
