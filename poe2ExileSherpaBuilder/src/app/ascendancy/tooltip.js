// 전직 판: 노드에 마우스를 올리면 효과와 필요한 포인트를 보여 준다
function aTip(g) {
  const n = aM()?.get(+g.dataset.a);
  if (!n || !g.isConnected || n.t === 5) return;
  const L = r.A.order,
    on = L.includes(n.id),
    N = on ? aCut(L, n.id) : aAdd(L, n.id),
    c = N ? Math.abs(aCost(N) - aCost(L)) : 0,
    lost = on ? L.filter(i => i !== n.id && !N.includes(i) && aM().get(i).t === 1) : [],
    ro = GM && gyV,
    left = aMax() - aCost(L);
  const how =
    ro || !N
      ? ''
      : on
        ? `누르면 빠져요. ${c}점 돌려받아요${lost.length ? `. ${esc(aNm(lost))}도 같이 빠져요` : ''}`
        : aCost(N) > aMax()
          ? `<span class="dn">${c}점 필요, ${left}점 남음</span>`
          : c
            ? `누르면 찍혀요. ${c}점 들어요`
            : '누르면 찍혀요. 무료예요';
  GT.innerHTML = `<div class="atp">${nicH(n.id)}<b class="${on ? 'up' : ''}">${esc(nm(n))}</b>${n.e.wm && on && wmSet(n.id) ? ` <span class="tg" style="color:${SC[wmSet(n.id)]}">${RM(wmSet(n.id))}에서 고름</span>` : ''}${n.s.length ? `<ul>${n.s.map(i => `<li>${line(i)}</li>`).join('')}</ul>` : ''}${n.e.o ? `<p><b>하나를 골라요</b></p><ul>${n.e.o.map(q => `<li><b>${esc(T(q[3], q[0]))}</b> ${q[1].map(line).join(', ')}</li>`).join('')}</ul>` : ''}${how ? `<p class="dim">${how}</p>` : ''}${N && !ro && n.t === 1 ? addD(aDps(N)) : ''}</div>`;
  GT.hidden = false;
  const b = g.getBoundingClientRect(),
    w = GT.offsetWidth,
    H = GT.offsetHeight,
    rt = b.right + 12 + w < innerWidth;
  GT.style.left = (rt ? b.right + 10 : Math.max(8, b.left - w - 10)) + 'px';
  GT.style.top = Math.max(8, Math.min(b.top + b.height / 2 - 24, innerHeight - H - 8)) + 'px';
}
{
  let t = 0,
    cur = null;
  const out = () => {
    clearTimeout(t);
    if (cur !== null) {
      cur = null;
      gtHide();
    }
  };
  $('t-asc').addEventListener('pointerover', e => {
    if (e.pointerType === 'touch') return;
    const g = e.target.closest('g.an:not(.st)');
    if (!g) {
      out();
      return;
    }
    if (cur === g.dataset.a && !GT.hidden) return;
    clearTimeout(t);
    cur = g.dataset.a;
    t = setTimeout(() => aTip($('t-asc').querySelector(`g[data-a="${cur}"]`) || g), 120);
  });
  $('t-asc').addEventListener('pointerleave', out);
}
