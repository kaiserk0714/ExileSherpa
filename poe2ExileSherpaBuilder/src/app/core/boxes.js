// ---- 구역 나누기: 제목(h3)마다 상자 하나로 묶는다
const BOXT = ['gear', 'ws', 'lvl', 'help'],
  isH = e => e.tagName === 'H3' || (e.classList.contains('row') && e.firstElementChild?.tagName === 'H3' && !e.closest('.pan'));
function box1(P) {
  if (!P) return;
  let cur = null;
  for (const e of [...P.children]) {
    if (cur && e.matches('.avl')) {
      cur.append(e);
      continue;
    }
    if (e.matches('.bx,.two,.wsc,.lvb,.pan,.sk,.avl,.itab,.ck,.gw,style')) {
      cur = null;
      if (e.matches('.two,.ck,.gw')) {
        if (e.matches('.gw')) box1(e.lastElementChild);
        else for (const c of e.children) if (!c.matches('.wsc')) box1(c);
      }
      continue;
    }
    if (e.matches('.ux,.syn,.resw') && e.firstElementChild?.tagName === 'H3') {
      const h = e.firstElementChild,
        b = document.createElement('div');
      b.className = 'bb';
      while (h.nextSibling) b.append(h.nextSibling);
      e.classList.add('bx');
      h.classList.add('bh');
      e.append(b);
      cur = null;
      continue;
    }
    if (isH(e)) {
      const s = document.createElement('section'),
        b = document.createElement('div');
      s.className = 'bx';
      b.className = 'bb';
      e.before(s);
      e.classList.add('bh');
      s.append(e, b);
      cur = b;
      continue;
    }
    if (cur) cur.append(e);
  }
}
function boxes(t) {
  const a = document.activeElement,
    y = t.scrollTop,
    i = t.contains(a);
  box1(t);
  if (i && document.activeElement !== a && a.isConnected) a.focus({ preventScroll: true });
  if (t.scrollTop !== y) t.scrollTop = y;
}
for (const i of BOXT) {
  const t = $('t-' + i),
    ob = new MutationObserver(() => {
      boxes(t);
      ob.takeRecords();
    });
  boxes(t);
  ob.observe(t, { childList: true });
}
