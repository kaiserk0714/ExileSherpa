// ---- 패시브 노드 코멘트: 목록에는 단추만 두고, 누르면 지도 쪽에 작은 창을 띄워 쓰고 본다
function gyCb(id) {
  const has = gpCmt(E.N.get(id));
  return gyV && !has
    ? ''
    : `<button type="button" class="btn cbt${has ? ' has' : ''}" data-cq="${id}" aria-haspopup="dialog" title="${has ? '코멘트가 있어요' : gyV ? '' : '아직 코멘트가 없어요'}">코멘트</button>`;
}
// 전직 화면도 같은 단추와 창을 쓴다. 표시 이름은 'a:노드', 전체 목록은 'asc'
const asHas = id => !!(gySg().cm?.['asc:' + id] || '').trim();
function asCb(id) {
  const has = asHas(id);
  return gyV && !has
    ? ''
    : `<button type="button" class="btn cbt${has ? ' has' : ''}" data-cq="a:${id}" aria-haspopup="dialog" title="${has ? '코멘트가 있어요' : '아직 코멘트가 없어요'}">코멘트</button>`;
}
const asIds = () => {
  const o = gySg().cm || {},
    p = r.A.order;
  return Object.keys(o)
    .filter(k => k.startsWith('asc:') && o[k].trim())
    .map(k => +k.slice(4))
    .filter(id => E.AN[S.asc].get(id))
    .sort((a, b) => (p.indexOf(a) + 1 || 99) - (p.indexOf(b) + 1 || 99));
};
function asBtn() {
  const n = asIds().length + ((gySg().cm?.asc || '').trim() ? 1 : 0);
  return gyV && !n
    ? ''
    : `<button type="button" class="btn cbl" data-cq="asc" aria-haspopup="dialog"><span>전직 코멘트</span><b>${n}</b></button>`;
}
function asOpen(q, b) {
  cbShut();
  cbN = q;
  cbV = cbSnap();
  const all = q === 'asc',
    X9 = '<button type="button" class="btn" data-cx="1" aria-label="닫기">✕</button>',
    cm = id => gyCm('asc:' + id, '코멘트', '이 노드를 찍는 이유'),
    nn = id => E.AN[S.asc].get(id);
  if (all) {
    const L = asIds(),
      t = (gySg().cm?.asc || '').trim();
    CB.innerHTML = `<div class="cbh"><h3 id="cbh">전직 코멘트</h3>${X9}</div><div class="cba">${t || !gyV ? `<div class="cbi cbt0">${gyCm('asc', '이 구간 전직 코멘트', '어떤 순서로 왜 찍는지 쓰세요')}</div>` : ''}${L.length || !gyV ? `<h4 class="cbs">노드 코멘트 ${L.length}</h4>` : ''}${L.map(id => `<div class="cbi"><div class="cbn">${nicH(id)}<b>${esc(nm(nn(id)))}</b>${r.A.order.includes(id) ? '' : '<i>지금은 안 찍은 노드</i>'}</div>${cm(id)}</div>`).join('')}${gyV || L.length ? '' : '<p class="dim">아직 코멘트를 적은 노드가 없어요. 노드 오른쪽의 코멘트 버튼을 눌러 쓰세요.</p>'}</div>${cbFoot()}`;
  } else {
    const id = +q.slice(2);
    if (!nn(id)) {
      cbN = 0;
      return;
    }
    CB.innerHTML = `<div class="cbh">${nicH(id)}<h3 id="cbh">${esc(nm(nn(id)))}</h3>${X9}</div>${cm(id)}${cbFoot()}`;
  }
  CB.className = all ? 'al' : '';
  CB.hidden = false;
  cbPut(b.getBoundingClientRect());
  cbFoc();
}
const cbAs = () => typeof cbN === 'string' && cbN[0] === 'a' && cbN !== 'all';
let cbN = 0,
  cbV = '';
const CB = document.createElement('div');
CB.id = 'cbp';
CB.hidden = true;
CB.setAttribute('role', 'dialog');
CB.setAttribute('aria-labelledby', 'cbh');
document.body.append(CB);
// 코멘트가 적힌 노드: 찍은 순서대로, 지금은 빠진 노드는 맨 뒤에
const cbSnap = () => JSON.stringify(cmS('n:').cm || {});
function cbIds() {
  const o = cmS('n:').cm || {},
    all = plE() ? plAll().map(q => q[0]) : [...gpNow().C, ...gpNow().A, ...gpNow().B],
    p = new Map(all.map((id, i) => [id, i]));
  return Object.keys(o)
    .filter(k => k.startsWith('n:') && o[k].trim())
    .map(k => +k.slice(2))
    .filter(id => E.N.get(id))
    .sort((a, b) => (p.get(a) ?? 1e9) - (p.get(b) ?? 1e9))
    .map(id => [id, p.has(id)]);
}
const cbTree = () => (cmS('tree').cm?.tree || '').trim();
function cbBtn() {
  const c = $('gyTc'),
    n = cbIds().length + (cbTree() ? 1 : 0),
    h =
      gyV && !n
        ? ''
        : `<button type="button" class="btn cbl" data-cq="all" aria-haspopup="dialog"><span>패시브 코멘트</span><b>${n}</b></button>`;
  if (c.dataset.h !== h || (!c.firstChild && h)) {
    c.innerHTML = h;
    c.dataset.h = h;
  }
}
function cbShut(f) {
  if (CB.hidden) return;
  const id = cbN,
    ch = cbSnap() !== cbV;
  CB.hidden = true;
  CB.innerHTML = '';
  cbN = 0;
  if (ch && r && GM && S.tab === 'tree') {
    info();
    if (sel) tip(E.N.get(sel));
  }
  if (f) document.querySelector(`[data-cq="${id}"]`)?.focus({ preventScroll: true });
}
function cbPut(q) {
  const l = (cbAs() ? document.querySelector('#t-asc .asl') : $('tL')).getBoundingClientRect(),
    w = CB.offsetWidth,
    h = CB.offsetHeight,
    x = l.left - w - 12;
  CB.style.left = Math.max(8, x > 8 ? x : (innerWidth - w) / 2) + 'px';
  CB.style.top = Math.max(8, Math.min(q.top - 12, innerHeight - h - 12)) + 'px';
}
const cbFoot = () =>
  gyV ? '' : '<div class="cbf"><span>쓰는 대로 저장돼요.</span><button type="button" class="btn on" data-cx="1">완료</button></div>';
function cbAll(b) {
  cbShut();
  cbN = 'all';
  cbV = cbSnap();
  const L = cbIds(),
    t = cbTree(),
    lv = new Map(plE() ? plAll().map(o => [o[0], Math.max(plR().f, o[1])]) : []);
  CB.innerHTML = `<div class="cbh"><h3 id="cbh">패시브 코멘트</h3><button type="button" class="btn" data-cx="1" aria-label="닫기">✕</button></div><div class="cba">${t || !gyV ? `<div class="cbi cbt0">${gyCm('tree', '패시브 코멘트', '어느 방향으로 찍는지 쓰세요')}</div>` : ''}${L.length || !gyV ? `<h4 class="cbs">노드 코멘트 ${L.length}</h4>` : ''}${L.map(([id, on]) => `<div class="cbi"><div class="cbn">${nicH(id)}<b>${esc(nm(E.N.get(id)))}</b>${on ? (lv.has(id) ? `<i>${lv.get(id)}레벨</i>` : '') : '<i>지금은 안 찍은 노드</i>'}</div>${gyCm('n:' + id, '코멘트', '이 노드를 찍는 이유')}</div>`).join('')}${gyV || L.length ? '' : '<p class="dim">아직 코멘트를 적은 노드가 없어요. 노드 오른쪽의 코멘트 버튼을 눌러 쓰세요.</p>'}</div>${cbFoot()}`;
  CB.className = 'al';
  CB.hidden = false;
  cbPut(b.getBoundingClientRect());
  cbFoc();
}
function cbFoc() {
  const t = CB.querySelector('gy-ed');
  if (!t) {
    CB.querySelector('[data-cx]').focus();
    return;
  }
  t.focus();
  const e = mLen(t);
  try {
    t.setSelectionRange(e, e);
  } catch (x) {}
}
function cbOpen(id, b) {
  cbShut();
  const n = E.N.get(id);
  if (!n) return;
  cbN = id;
  cbV = cbSnap();
  CB.className = '';
  CB.innerHTML = `<div class="cbh">${nicH(id)}<h3 id="cbh">${esc(nm(n))}</h3><button type="button" class="btn" data-cx="1" aria-label="닫기">✕</button></div>${gyCm('n:' + id, '코멘트', '이 노드를 찍는 이유')}${cbFoot()}`;
  CB.hidden = false;
  cbPut(b.getBoundingClientRect());
  const t = CB.querySelector('gy-ed');
  if (t) {
    t.focus();
    const e = mLen(t);
    try {
      t.setSelectionRange(e, e);
    } catch (x) {}
  } else CB.querySelector('[data-cx]').focus();
}
document.addEventListener('click', e => {
  if (e.target.closest('[data-cx]')) {
    cbShut(1);
    return;
  }
  const b = e.target.closest('[data-cq]');
  if (!b || !GM) return;
  e.stopPropagation();
  const c9 = b.dataset.cq,
    as9 = c9 === 'asc' || c9.startsWith('a:'),
    id = as9 || c9 === 'all' ? c9 : +c9;
  if (cbN === id) cbShut(1);
  else if (as9) asOpen(id, b);
  else if (id === 'all') cbAll(b);
  else cbOpen(id, document.querySelector(`#tL [data-cq="${id}"]`) || b);
});
document.addEventListener(
  'pointerdown',
  e => {
    if (!CB.hidden && !e.target.closest('#cbp,#mpop,[data-cq]')) cbShut();
  },
  true
);
CB.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    e.stopPropagation();
    cbShut(1);
  }
});
document.addEventListener('input', e => {
  if (CB.hidden || !CB.contains(e.target)) return;
  if (cbAs()) {
    for (const b of document.querySelectorAll('#t-asc [data-cq^="a:"]')) b.classList.toggle('has', asHas(+b.dataset.cq.slice(2)));
    const c = document.querySelector('#asTc b');
    if (c) c.textContent = asIds().length + ((gySg().cm?.asc || '').trim() ? 1 : 0);
    return;
  }
  for (const b of document.querySelectorAll('[data-cq]:not([data-cq="all"])')) b.classList.toggle('has', gpCmt(E.N.get(+b.dataset.cq)));
  cbBtn();
});
addEventListener('resize', () => cbShut());
{
  const g0 = guide;
  guide = function () {
    const v = g0.apply(this, arguments);
    if (!CB.hidden && !(GM && S.tab === (cbAs() ? 'asc' : 'tree'))) cbShut();
    return v;
  };
}
