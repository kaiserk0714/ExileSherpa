// ---- 스킬 화면(빌드 보기, 레벨링 가이드 같이 씀): 젬은 가운데 창에서 고르고, 오른쪽에는 창을 여는 단추와 이 스킬의 코멘트 한 칸만 둔다
// 예전에 나눠 적은 코멘트(채용 이유, 운용 방법, 보조 젬별, 바꿔 쓰는 순서)를 한 칸으로 합친다
function cmOne(cm) {
  const M = new Map(),
    add = (n, i, v) => {
      if (!M.has(n)) M.set(n, []);
      M.get(n).push([i, v]);
    };
  for (const k of Object.keys(cm)) {
    const a = k.match(/^sk:(.+):(why|how)$/),
      b = a ? null : k.match(/^sup:([^:]+):(.+)$/);
    if (!a && !b) continue;
    const v = cm[k].trim();
    delete cm[k];
    if (v) a ? add(a[1], a[2] === 'why' ? 0 : 1, v) : add(b[1], 2, `{{s:${b[2]}}}: ${v}`);
  }
  for (const [n, L] of M) cm['sk:' + n] = [cm['sk:' + n], ...L.sort((x, y) => x[0] - y[0]).map(z => z[1])].filter(Boolean).join('\n');
  if (cm.ws) {
    cm.ws2 = [cm.ws2, cm.ws].filter(Boolean).join('\n');
    delete cm.ws;
  }
  return cm;
}
// 구간 설명 칸은 없앴다. 적혀 있던 글은 그 구간 주력 스킬의 코멘트 맨 앞으로 옮긴다
function cmTop(s) {
  const d = s.cm.d?.trim();
  if (!d) {
    delete s.cm.d;
    return;
  }
  const n = s.st && !s.st.nm ? D.G[s.st.main]?.n : s.sm?.sk?.[0]?.[0];
  if (!n) return;
  const k = 'sk:' + n;
  s.cm[k] = [d, s.cm[k]].filter(Boolean).join('\n');
  delete s.cm.d;
}
const gFrm = () =>
  `<div class="glt"><button type="button" class="btn" data-wsq="1" aria-haspopup="dialog">무기 세트</button><div id="gLs"></div></div><aside id="gL" aria-label="장착 스킬"></aside><div id="gC"></div><aside id="gP" aria-label="젬 고르기와 코멘트"><div id="gtb" role="tablist"></div><div id="gsub"></div><div id="gW"><div id="gR" aria-label="젬 고르기"><div class="grh"><input type="search" id="gq" placeholder="젬 이름, 효과, 태그 검색" aria-label="젬 이름, 효과, 태그 검색" autocomplete="off"><div id="gfl" role="group" aria-label="속성 필터"></div><div id="gws"></div><div id="gtg" role="status"></div></div><div id="gls"></div></div></div><div id="gCm"></div></aside>`;
// 창은 지금 보는 화면(스킬, 장비) 영역 안에만 띄운다. 위쪽 메뉴, 왼쪽 메뉴, 구간 줄은 가리지 않는다. 영역이 너무 낮으면 위로만 조금 넓힌다
function wnFit() {
  const q = $(S.tab === 'gear' ? 't-gear' : 't-gem').getBoundingClientRect();
  if (!q.width) return;
  const b = Math.min(innerHeight, q.bottom),
    t = Math.max(0, Math.min(Math.max(0, q.top), b - 440)),
    l = Math.max(0, q.left),
    o = document.documentElement.style;
  for (const [k, v] of [
    ['x', l],
    ['y', t],
    ['w', Math.min(innerWidth, q.right) - l],
    ['h', b - t]
  ])
    o.setProperty('--wn' + k, Math.round(v) + 'px');
}
{
  const o = new ResizeObserver(wnFit);
  o.observe($('t-gem'));
  o.observe($('t-gear'));
}
addEventListener('resize', wnFit);
addEventListener(
  'scroll',
  () => {
    if (GU.ws || S.tab === 'gear') wnFit();
  },
  { passive: true }
);
// 젬 고르기는 오른쪽 칸에 늘 보인다. 가운데에서 누르면 그 칸의 검색 칸으로 간다
function gWin(on) {
  if (!on) {
    GU.slot = -1;
    GU.pend = '';
    GU.f = '';
    GU.mp = 0;
  }
  GU.q = '';
  if ($('gq')) $('gq').value = '';
  gems();
  if (on && $('gq')) {
    $('gP').scrollIntoView({ block: 'nearest' });
    $('gq').focus({ preventScroll: true });
  }
}
// 안내·코멘트는 작은 필터 줄 오른쪽 끝의 버튼으로 열고, 내용은 그 줄 바로 아래에 펼친다. sub: 버튼에 보이는 경고 개수나 작성 여부
function cmFold(sub) {
  const g = $('gCm'),
    s = $('gsub');
  s.querySelector('[data-cmf]')?.remove();
  g.classList.toggle('cl', !GU.cmo);
  if (!g.querySelector('h3')) return;
  if (s.nextElementSibling !== g) s.after(g);
  s.insertAdjacentHTML(
    'beforeend',
    `<button type="button" class="btn cmf" data-cmf="1" aria-expanded="${!!GU.cmo}" aria-controls="gCm">${GM ? '코멘트' : '안내'}<i class="mw">${sub}</i></button>`
  );
}
function gwDraw(c) {
  const vw = GM && gyV;
  GU.win = vw ? 0 : 1;
  $('gP').hidden = !!vw;
  if (vw) return;
  const nm = GM && S.nm && !c.z,
    mt = c.z && isMeta(c.g);
  if (GU.tab === 'in' && !mt && !nm) GU.tab = 'rec';
  gRight(c);
  gTabs(c);
  if (!GM) {
    const own = !c.z || c.g.sp > 0 || c.z.tb,
      f = w => w.m[0] !== 'few' && (!c.z || w.t === 'spi'),
      h = own ? advBox('gem', f) : '',
      W = own ? advOf('gem').filter(f) : [],
      cnt = lv => W.filter(w => (w.lv === 2) === (lv === 2)).length;
    $('gCm').dataset.l = '';
    $('gCm').innerHTML = `<h3>[ ${esc(gn(c.g))} ] 안내</h3><div class="gn-b">${h || '<p class="dim">지금 고칠 점이 없어요.</p>'}</div>`;
    cmFold([2, 1].map(l => (cnt(l) ? `${tri(l, `경고 ${cnt(l)}개`)}<small class="tc${l === 2 ? '' : ' y'}">${cnt(l)}</small>` : '')).join(''));
  } else {
    const b = $('gCm'),
      k = nm ? '' : 'sk:' + c.g.n,
      v = (k && gySg().cm?.[k]) || '',
      o = b.querySelector('gy-ed');
    if (!k) b.innerHTML = '';
    else if (!o || o.dataset.cm !== k || o.value !== v || b.dataset.l !== S.lang) {
      b.dataset.l = S.lang;
      b.innerHTML = `<h3>[ ${esc(gn(c.g))} ] 코멘트</h3>${gyEdH(`data-cm="${esc(k)}" aria-label="${esc(gn(c.g))} 코멘트"`, v, '왜 쓰는지, 어떻게 쓰는지 적으세요 (@를 치면 스킬 목록)')}`;
    }
    cmFold(v ? '<small class="dim">작성함</small>' : '');
  }
  const su = !GU.mp && ['rec', 'all', 'lin'].includes(GU.tab),
    p = GU.pend && D.P.find(s => s.n === GU.pend);
  if (su) {
    $('gtg').hidden = !(p || GU.slot >= 0);
    $('gtg').innerHTML = p
      ? `<span><b>${esc(gn(p))}</b> 대신 뺄 젬을 보조 젬 목록에서 누르세요.</span><button class="lk" data-gpx="1">취소</button>`
      : GU.slot >= 0
        ? `<span><b>${esc(gn(c.L[GU.slot].s))}</b> 대신 넣을 젬을 고르세요.</span><button class="lk" data-gpx="1">취소</button>`
        : '';
  }
}
$('t-gem').addEventListener('click', e => {
  if (e.target.closest('[data-wsq]')) wsWin(1);
  const f = e.target.closest('[data-cmf]');
  if (f) {
    GU.cmo = !GU.cmo;
    f.setAttribute('aria-expanded', GU.cmo);
    $('gCm').classList.toggle('cl', !GU.cmo);
  }
});
// 무기 세트 창: 원래 화면을 그대로 가운데 창으로 띄운다
const wsHd = () =>
  '<div class="gwh"><h3 id="wst">무기 세트</h3><button type="button" class="btn" data-wsx="1" aria-label="닫기">✕</button></div>';
const WSB = document.createElement('div');
WSB.id = 'wsB';
WSB.hidden = true;
$('t-ws').before(WSB);
function wsUp() {
  const on = !!(GU.ws && S.tab === 'gem' && r && !S.nw),
    t = $('t-ws');
  t.classList.toggle('wsw', on);
  WSB.hidden = !on;
  if (on) {
    wnFit();
    t.hidden = false;
    t.setAttribute('role', 'dialog');
    t.setAttribute('aria-labelledby', 'wst');
  } else if (S.tab !== 'ws') {
    t.hidden = true;
    t.setAttribute('role', 'tabpanel');
    t.removeAttribute('aria-labelledby');
  }
}
function wsWin(on) {
  GU.ws = on ? 1 : 0;
  ws1Back();
  if (on) sets();
  wsUp();
  if (on) {
    $('t-ws').scrollTop = 0;
    $('t-ws').querySelector('[data-wsx]').focus({ preventScroll: true });
  } else {
    gems();
    $('t-gem').querySelector('[data-wsq]')?.focus({ preventScroll: true });
  }
}
{
  const t0 = tabs;
  let gm0 = GM;
  tabs = function () {
    if (gm0 !== GM) {
      gm0 = GM;
      GU.ws = 0;
      GU.win = 0;
      GU.mp = 0;
    }
    if (S.tab === 'ws') {
      S.tab = 'gem';
      GU.ws = 1;
      if (r && !S.nw && !GM) sets();
    } else if (S.tab !== 'gem') {
      GU.ws = 0;
      GU.win = 0;
    }
    const v = t0.apply(this, arguments);
    wsUp();
    return v;
  };
}
$('t-ws').addEventListener('click', e => {
  if (e.target.closest('[data-wsx]')) wsWin(0);
  const b = e.target.closest('[data-wz]');
  if (b) ws2Pk(b.dataset.wz);
});
document.addEventListener(
  'keydown',
  e => {
    if (S.tab !== 'gem' || !(GU.ws || GU.slot >= 0 || GU.pend || GU.mp) || document.querySelector('dialog[open]') || ($('mpop') && $('mpop').offsetWidth)) return;
    if (e.key === 'Escape') {
      if (GU.ws && (($('wsp') && !$('wsp').hidden) || !$('skp').hidden)) return;
      e.preventDefault();
      GU.ws ? wsWin(0) : gWin(0);
      return;
    }
    if (e.key !== 'Tab' || !GU.ws) return;
    const L = [...$('t-ws').querySelectorAll('button,a[href],input,select,summary,gy-ed')].filter(
        x => !x.disabled && x.offsetWidth
      ),
      a = document.activeElement,
      i = L.indexOf(a);
    if (L.length && (i < 0 || (e.shiftKey ? !i : i === L.length - 1))) {
      e.preventDefault();
      L[e.shiftKey ? L.length - 1 : 0].focus();
    }
  },
  true
);
