// 왼쪽 메뉴: 묶음 이름을 누르면 펼치고 접는다. 다른 곳에서 탭으로 이동하면 그 묶음은 자동으로 펼친다
let MG = null,
  mgL = '';
const mgOf = t => {
    if (t === 'news') return t; // 묶음 밖의 단독 메뉴
    let k = 'asc';
    for (const [i] of TABS) {
      if (TGP[i]) k = i;
      if (i === t) return k;
    }
    return k;
  },
  mgS = () => {
    try {
      localStorage.setItem('poe2menu', JSON.stringify(MG));
    } catch (e) {}
  };
function mgUp() {
  if (!MG) {
    try {
      MG = JSON.parse(localStorage.getItem('poe2menu') || 'null');
    } catch (e) {}
    if (!MG || typeof MG !== 'object') MG = {};
    if (MG.asc === undefined && MG.chk !== undefined) MG.asc = MG.chk;
    if (MG.gin === undefined && MG.gasc !== undefined) MG.gin = MG.gasc;
  }
  const c = mgOf(curT());
  if (c !== mgL) {
    // 게시판에서 새로고침한 때는 접어 둔 묶음을 펼치지 않는다
    const open = mgL || !(history.state?.bd || /^#b=/.test(location.hash));
    mgL = c;
    if (open) {
      MG = { [c]: 1 };
      bdOpen.cm = bdOpen.sp = 0;
      bdMenu();
    }
    mgS();
  }
  for (const k in TGP) {
    const h = $('m-' + k),
      n = TABS.filter(t => mgOf(t[0]) === k && t[0] !== 'chk' && !GM && !gyOn(t[0])).flatMap(t => advOf(t[0])),
      red = n.filter(w => w.lv === 2).length;
    h.setAttribute('aria-expanded', !!MG[k]);
    h.parentNode.classList.toggle('cl', !MG[k]);
    h.classList.toggle('cur', k === c && !document.querySelector('#tabs .bd-ng[aria-selected="true"], #tabs .bd-ng [aria-selected="true"]'));
    h.querySelector('.mw').innerHTML =
      !MG[k] && n.length
        ? `${tri(red ? 2 : 1, `경고 ${red || n.length}개`)}<small class="tc${red ? '' : ' y'}">${red || n.length}</small>`
        : '';
  }
}
$('tabs').addEventListener('click', e => {
  const b = e.target.closest('[data-mg]');
  if (!b) return;
  const k = b.dataset.mg;
  MG = MG[k] ? {} : { [k]: 1 };
  bdOpen.cm = bdOpen.sp = 0;
  bdMenu();
  mgS();
  mgUp();
});
let TBP = '';
function tabs() {
  if (S.tab === 'spi') S.tab = 'gem';
  // 장비 화면을 떠나면 열려 있던 창은 닫는다. 다른 화면에서 장비로 넘어오며 연 창은 그대로 둔다
  if (TBP && TBP !== S.tab + GM && /^g?gear/.test(TBP)) {
    gShut();
    // 이미 그려 둔 장비 화면도 닫힌 모양으로 다시 그린다
    if (r) gear();
  }
  TBP = S.tab + GM;
  if (GM && !GTI[S.tab] && !['gin', 'gq', 'help', 'news'].includes(S.tab)) S.tab = 'asc';
  // 새 가이드를 시작하기 전(직업·전직 고르기)에는 다른 가이드 화면을 열지 않는다. 앞 가이드의 빌드 분석이 남아 보이지 않게
  if (GM && typeof gyG === 'function' && gyG()?.nw && !['gin', 'help', 'news'].includes(S.tab)) S.tab = 'gin';
  if (!TABS.some(t => t[0] === S.tab)) S.tab = 'asc';
  const tb = ([i, t], c = '') =>
    `<button role="tab"${c} id="b-${i}" aria-controls="t-${i}" aria-selected="${curT() === i || curT() === { gem: 'ws', ggem: 'gws' }[i] || (i === 'chk' && /^(dps|def)$/.test(curT())) || (i === 'gchk' && /^g(dps|def)$/.test(curT()))}" data-v="${i}">${t}</button>`;
  $('tabs').innerHTML =
    tb(TABS[0], ' class="solo"') +
    Object.keys(TGP)
      .map((k, n, A) => {
        const s = TABS.findIndex(t => t[0] === k),
          e = A[n + 1] ? TABS.findIndex(t => t[0] === A[n + 1]) : TABS.length;
        return `<div class="ng" role="presentation"><button type="button" class="tgp" id="m-${k}" data-mg="${k}" aria-expanded="true"><span>${TGP[k]}</span><i class="mw"></i><i class="ch" aria-hidden="true"></i></button>${TABS.slice(
          s,
          e
        )
          .filter(([i]) => !['ws', 'gws', 'dps', 'def', 'gdps', 'gdef', 'gq'].includes(i))
          .map(t => tb(t))
          .join('')}</div>`;
      })
      .join('');
  if (typeof bdMenu === 'function') bdMenu();
  for (const [i] of TABS) $('t-' + i).hidden = S.tab !== i;
  if (r) {
    lvl();
    rDraw();
  }
  marks();
  guide();
  news();
  {
    const B = $('tabs'),
      b = $('b-' + curT().replace('ws', 'gem'));
    if (b && B.scrollWidth > B.clientWidth) B.scrollLeft = b.offsetLeft - B.offsetLeft - (B.clientWidth - b.offsetWidth) / 2;
  }
  if (S.tab === 'tree' && r) {
    size();
    if (!vw.ok) fit();
    paint();
  }
  if (S.tab === 'gem') gems();
}
const chip = (on, v, t) => `<button class="btn${on ? ' on' : ''}" data-v="${esc(v)}" aria-pressed="${!!on}">${esc(t)}</button>`;
const opts = (o, v) =>
  o
    .map(
      z => `<option value="${esc(z[0])}"${String(z[0]) === String(v) ? ' selected' : ''}${z[2] ? ' disabled' : ''}>${esc(z[1])}</option>`
    )
    .join('');
