// 칸 수 고르기: 하위 3, 상위 4, 완벽한 5. 줄이면 뒤쪽 젬부터 빠진다
function gSet(v) {
  const c = gCur(),
    k = Math.max(0, v - kidsOf(c.z).length),
    N = c.L.map(q => q.s.n);
  addGo(() => {
    GU.slot = -1;
    GU.pend = '';
    if (IM && !c.z) {
      if (N.length > v) setSup(N.slice(0, v));
      ES().sk = v;
      return;
    }
    S.so = { ...S.so, [c.g.n]: v };
    if (N.length > k) {
      if (c.z) S.gs = { ...S.gs, [c.g.n]: N.slice(0, k) };
      else setSup(N.slice(0, k));
    }
  });
}
$('t-gem').addEventListener(
  'click',
  e => {
    const b = e.target.closest('[data-gso]');
    if (b) {
      e.stopPropagation();
      gSet(+b.dataset.gso);
    }
  },
  true
);
$('t-gem').addEventListener('change', e => {
  if (e.target.id === 'gson') gSet(+e.target.value);
});
