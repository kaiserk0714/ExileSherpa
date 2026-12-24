// ---- 패시브 노드 코멘트: 목록에는 단추만 두고, 누르면 지도 쪽에 작은 창을 띄워 쓰고 본다
function gyCb(id) { const has = gpCmt(E.N.get(id)); return gyV && !has ? '' : `<button type="button" class="btn cbt${has ? ' has' : ''}" data-cq="${id}" aria-haspopup="dialog" title="${has ? '코멘트가 있어요' : gyV ? '' : '아직 코멘트가 없어요'}">코멘트</button>`; }
let cbN = 0, cbV = ''; const CB = document.createElement('div'); CB.id = 'cbp'; CB.hidden = true; CB.setAttribute('role', 'dialog'); CB.setAttribute('aria-labelledby', 'cbh'); document.body.append(CB);
const cbVal = () => cmS('n:').cm?.['n:' + cbN] || '';
function cbShut(f) { if (CB.hidden) return; const id = cbN, ch = cbVal() !== cbV; CB.hidden = true; CB.innerHTML = ''; cbN = 0; if (ch && r && GM && S.tab === 'tree') { info(); if (sel) tip(E.N.get(sel)); } if (f) document.querySelector(`[data-cq="${id}"]`)?.focus({ preventScroll: true }); }
function cbOpen(id, b) {
  cbShut(); const n = E.N.get(id); if (!n) return; cbN = id; cbV = cbVal();
  CB.innerHTML = `<div class="cbh">${nicH(id)}<h3 id="cbh">${esc(nm(n))}</h3><button type="button" class="btn" data-cx="1" aria-label="닫기">✕</button></div>${gyCm('n:' + id, '코멘트', '이 노드를 찍는 이유')}${gyV ? '' : '<div class="cbf"><span>쓰는 대로 저장돼요.</span><button type="button" class="btn on" data-cx="1">완료</button></div>'}`;
  CB.hidden = false; const q = b.getBoundingClientRect(), l = $('tL').getBoundingClientRect(), w = CB.offsetWidth, h = CB.offsetHeight, x = l.left - w - 12; CB.style.left = Math.max(8, x > 8 ? x : (innerWidth - w) / 2) + 'px'; CB.style.top = Math.max(8, Math.min(q.top - 12, innerHeight - h - 12)) + 'px';
  const t = CB.querySelector('gy-ed'); if (t) { t.focus(); const e = mLen(t); try { t.setSelectionRange(e, e); } catch (x) {} } else CB.querySelector('[data-cx]').focus();
}
document.addEventListener('click', e => { if (e.target.closest('[data-cx]')) { cbShut(1); return; } const b = e.target.closest('[data-cq]'); if (!b || !GM) return; e.stopPropagation(); const id = +b.dataset.cq; if (cbN === id) cbShut(1); else cbOpen(id, document.querySelector(`#tL [data-cq="${id}"]`) || b); });
document.addEventListener('pointerdown', e => { if (!CB.hidden && !e.target.closest('#cbp,#mpop,[data-cq]')) cbShut(); }, true);
CB.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); cbShut(1); } });
CB.addEventListener('input', () => { for (const b of document.querySelectorAll(`[data-cq="${cbN}"]`)) b.classList.toggle('has', !!cbVal().trim()); });
addEventListener('resize', () => cbShut()); { const g0 = guide; guide = function () { const v = g0.apply(this, arguments); if (!CB.hidden && !(GM && S.tab === 'tree')) cbShut(); return v; }; }
