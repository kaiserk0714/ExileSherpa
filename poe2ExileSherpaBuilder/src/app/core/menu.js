// 휴대폰 화면(767px 이하)인지
const MOBQ = matchMedia('(max-width: 767px)'),
  MOB = () => MOBQ.matches;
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
  if (GM && !GTI[S.tab] && !['gin', 'gq', 'help', 'news', 'lvl', 'sim', 'lab'].includes(S.tab)) S.tab = 'asc';
  // 새 가이드를 시작하기 전(직업·전직 고르기)에는 다른 가이드 화면을 열지 않는다. 앞 가이드의 빌드 분석이 남아 보이지 않게
  if (GM && typeof gyG === 'function' && gyL && gyG()?.nw && !['gin', 'help', 'news', 'sim', 'lab'].includes(S.tab)) S.tab = 'gin';
  if (!TABS.some(t => t[0] === S.tab)) S.tab = 'asc';
  const tb = ([i, t], c = '') =>
    `<button role="tab"${c} id="b-${i}" aria-controls="t-${i}" aria-selected="${curT() === i || curT() === { gem: 'ws', ggem: 'gws' }[i] || (i === 'chk' && /^(dps|def)$/.test(curT())) || (i === 'gchk' && /^g(dps|def)$/.test(curT()))}" data-v="${i}">${t}</button>`;
  $('tabs').innerHTML =
    tb(TABS[0], ' class="solo"') +
    Object.keys(TGP)
      .map((k, n, A) => {
        const s = TABS.findIndex(t => t[0] === k),
          e = A[n + 1] ? TABS.findIndex(t => t[0] === A[n + 1]) : TABS.length;
        return `<div class="ng" role="presentation"><button type="button" class="tgp" id="m-${k}" data-mg="${k}" aria-expanded="true"><span>${MOB() && k === 'gin' ? '가이드' : TGP[k]}</span><i class="mw"></i><i class="ch" aria-hidden="true"></i></button>${TABS.slice(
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

// ---- 휴대폰(767px 이하): 왼쪽 메뉴를 숨기고 맨 위 '메뉴' 버튼으로 연다. 묶음은 세로로 쌓이고 한 번에 하나만 열린다(mgUp, bdMenu와 같은 규칙)
// 화면을 고르면 메뉴를 닫는다. 맨 위에는 지금 위치(묶음 › 화면)를 보여 준다
const mnSet = on => {
    document.body.classList.toggle('mnav', !!on);
    $('mnavb').setAttribute('aria-expanded', !!on);
    $('mnavt').textContent = on ? '메뉴 닫기' : '메뉴 열기';
  },
  mnCur = () => {
    const sel = $('tabs').querySelector('[role=tab][aria-selected="true"]'),
      g = sel?.closest('.ng')?.querySelector('.tgp span')?.textContent;
    $('mcur').textContent = sel ? (g ? `${g} › ${sel.textContent.trim()}` : sel.textContent.trim()) : '';
  };
$('mnavb').addEventListener('click', () => mnSet(!document.body.classList.contains('mnav')));
$('tabs').addEventListener('click', e => {
  if (!MOB()) return;
  const b = e.target.closest('[role=tab]');
  if (b && !b.closest('.tgp')) setTimeout(() => mnSet(0), 0);
});
{
  const t0 = tabs;
  tabs = function () {
    const v = t0.apply(this, arguments);
    mnCur();
    return v;
  };
}
// 휴대폰은 화면 폭에 맞춰 글자와 버튼 크기를 같이 키우고 줄인다. 412px(갤럭시 노트20)을 1배로 보고 0.85~1.3배 사이
const mnZoom = () => {
  let z = MOB() ? Math.min(1.3, Math.max(0.85, innerWidth / 412)) : 1;
  // 1배 가까운 폭(갤럭시 노트20 등)은 확대·축소를 걸지 않는다. 0.998배 같은 값도 화면 전체를 다시 그리게 해서 패시브 트리가 버벅인다
  if (Math.abs(z - 1) < 0.05) z = 1;
  document.documentElement.style.zoom = z === 1 ? '' : z.toFixed(3);
  // 확대·축소한 만큼 화면 높이도 맞춘다(그대로 두면 아래가 비거나 넘친다)
  document.documentElement.style.setProperty('--mz', z.toFixed(3));
};
mnZoom();
addEventListener('resize', mnZoom);
MOBQ.addEventListener?.('change', () => {
  mnSet(0);
  mnZoom();
  tabs();
});

// 휴대폰: 직업·전직·주력 스킬·무기·성향·목표 레벨은 버튼 하나에 모아 두고, 누르면 바로 아래에 펼친다
function mfUp() {
  const v = id => $(id)?.selectedOptions?.[0]?.text || '',
    k = $('skb').querySelector('small') ? $('skb').querySelector('.gr')?.textContent.trim() || '' : '';
  $('mft').textContent = (S.nw ? '' : [v('cls'), v('asc'), k].filter(Boolean).join(' · ')) || '직업·전직·주력 스킬 고르기';
}
$('mfb').addEventListener('click', () => {
  const o = $('top').classList.toggle('mfo');
  $('mfb').setAttribute('aria-expanded', o);
});
