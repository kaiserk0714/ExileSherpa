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
const GWT = () =>
  GU.mp
    ? '주력 스킬 고르기'
    : { in: '보조 장착 스킬젬', recs: '추천 스킬젬', rec: '추천 보조젬', skill: '스킬젬', all: '보조젬', spi: '정신력스킬젬' }[GU.tab];
const gFrm = () =>
  `<div class="glt"><button type="button" class="btn" data-wsq="1" aria-haspopup="dialog">무기 세트</button><div id="gLs"></div></div><aside id="gL" aria-label="장착 스킬"></aside><div id="gC"></div><aside id="gP" aria-label="젬 고르기와 코멘트"><div id="gtb"></div><div id="gCm"></div></aside><div id="gW" hidden><div id="gR" role="dialog" aria-modal="true" aria-labelledby="gwt"><div class="gwh"><h3 id="gwt"></h3><button type="button" class="btn" data-gwx="1" aria-label="닫기">✕</button></div><div class="grh"><input type="search" id="gq" placeholder="젬 이름, 효과, 태그 검색" aria-label="젬 이름, 효과, 태그 검색" autocomplete="off"><div id="gfl" role="group" aria-label="속성 필터"></div><div id="gws"></div><div id="gtg" role="status"></div></div><div id="gls"></div><div class="gwf"><button type="button" class="btn on" data-gwx="1">닫기</button></div></div></div>`;
// 안에 스킬 젬을 못 넣는 스킬에서 눌렀을 때: 까닭과, 어떤 스킬 젬에 쓰는 기능인지 알려 준다
function gwNo(c) {
  const have = new Set([...r.F, ...r.S.use].map(z => z.g)),
    L = D.G0.filter(g => isMeta(g)).sort((a, b) => gemLv(a) - gemLv(b) || gn(a).localeCompare(gn(b), 'ko'));
  $('gls').innerHTML =
    `<div class="gno9"><b>${esc(gn(c.g))}</b><p>보조 스킬젬을 장착할 수 있는 스킬젬이 아닙니다.</p></div><h4>보조 장착 스킬젬을 쓰는 스킬젬</h4><p class="dim">아래 스킬젬은 안에 다른 스킬젬을 넣어서 써요. 스킬에 추가한 다음 그 스킬을 고르고 넣으면 돼요.</p><ul>${L.map(g => `<li class="grc off">${gIc(g)}<div class="gr"><b data-gt="${esc(g.n)}">${esc(gn(g))}</b><p>안에 넣는 젬: <strong>${esc(mtK(g)[0])}</strong></p></div><small class="dim gst0">${have.has(g) ? '넣음' : `${gemLv(g)}레벨부터`}</small></li>`).join('')}</ul>`;
}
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
    if (GU.win || GU.ws || S.tab === 'gear') wnFit();
  },
  { passive: true }
);
let gwF = null;
function gWin(on) {
  if (on && !GU.win) gwF = gKey(document.activeElement);
  GU.win = on ? 1 : 0;
  if (!on) {
    GU.slot = -1;
    GU.pend = '';
    GU.f = '';
    GU.mp = 0;
  }
  GU.q = '';
  if ($('gq')) $('gq').value = '';
  gems();
  if (on) ($('gR').classList.contains('no') ? $('gR').querySelector('[data-gwx]') : $('gq')).focus({ preventScroll: true });
  else if (gwF) $('t-gem').querySelector(gwF)?.focus({ preventScroll: true });
}
function gwDraw(c) {
  const vw = GM && gyV;
  if (vw) GU.win = 0;
  if (GU.win) wnFit();
  $('gW').hidden = !GU.win;
  $('gP').hidden = !!vw;
  if (vw) return;
  const nm = GM && S.nm && !c.z,
    mt = c.z && isMeta(c.g);
  const no = GU.tab === 'in' && !mt && !nm;
  $('gR').classList.toggle('no', no);
  if (GU.win) no ? gwNo(c) : gRight(c);
  $('gtb').className = 'g6';
  $('gtb').innerHTML = [
    ['skill', '스킬젬'],
    ['all', '보조젬'],
    ['spi', '정신력스킬젬'],
    ['in', '보조 장착 스킬젬'],
    ['recs', '추천 스킬젬'],
    ['rec', '추천 보조젬']
  ]
    .map(([k, t]) => `<button type="button" data-gtab="${k}" aria-haspopup="dialog">${t}</button>`)
    .join('');
  if (!GM) {
    const own = !c.z || c.g.sp > 0 || c.z.tb,
      h = own ? advBox('gem', w => w.m[0] !== 'few' && (!c.z || w.t === 'spi')) : '';
    $('gCm').dataset.l = '';
    $('gCm').innerHTML = `<h3>[ ${esc(gn(c.g))} ] 안내</h3><div class="gn-b">${h || '<p class="dim">지금 고칠 점이 없어요.</p>'}</div>`;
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
  }
  if (!GU.win) return;
  $('gwt').textContent = GWT();
  if (no) return;
  const su = !GU.mp && (GU.tab === 'rec' || GU.tab === 'all'),
    p = GU.pend && D.P.find(s => s.n === GU.pend);
  $('gws').innerHTML = su
    ? `<b>${esc(gn(c.g))} ${c.L.length}/${c.max}</b>${c.L.map((q, i) => `<button type="button" ${p ? 'data-gpk' : 'data-gsw'}="${i}" aria-pressed="${!p && GU.slot === i}">${sIc(q.s)}${esc(gn(q.s))}</button>`).join('')}${Array.from({ length: Math.max(0, c.max - c.L.length) }, () => '<span>빈 칸</span>').join('')}`
    : '';
  $('gws').classList.toggle('pk', !!p);
  if (su) {
    $('gtg').hidden = !(p || GU.slot >= 0 || c.L.length >= c.max);
    $('gtg').innerHTML = p
      ? `<span><b>${esc(gn(p))}</b> 대신 뺄 젬을 위에서 누르세요.</span><button class="lk" data-gpx="1">취소</button>`
      : GU.slot >= 0
        ? `<span><b>${esc(gn(c.L[GU.slot].s))}</b> 대신 넣을 젬을 고르세요.</span><button class="lk" data-gpx="1">취소</button>`
        : '<span>칸이 다 찼어요. 위에서 뺄 젬을 누르고 새 젬을 고르세요.</span>';
  }
}
$('t-gem').addEventListener('click', e => {
  if (e.target.closest('[data-gwx]') || e.target.id === 'gW') gWin(0);
  else if (e.target.closest('[data-wsq]')) wsWin(1);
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
WSB.addEventListener('click', () => wsWin(0));
$('t-ws').addEventListener('click', e => {
  if (e.target.closest('[data-wsx]')) wsWin(0);
  const b = e.target.closest('[data-wz]');
  if (b) ws2Pk(b.dataset.wz);
});
document.addEventListener(
  'keydown',
  e => {
    if (S.tab !== 'gem' || !(GU.win || GU.ws) || document.querySelector('dialog[open]') || ($('mpop') && $('mpop').offsetWidth)) return;
    if (e.key === 'Escape') {
      if (GU.ws && (($('wsp') && !$('wsp').hidden) || !$('skp').hidden)) return;
      e.preventDefault();
      GU.ws ? wsWin(0) : gWin(0);
      return;
    }
    if (e.key !== 'Tab') return;
    const L = [...(GU.ws ? $('t-ws') : $('gR')).querySelectorAll('button,a[href],input,select,summary,gy-ed')].filter(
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
