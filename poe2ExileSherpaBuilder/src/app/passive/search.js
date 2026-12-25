// ---- 패시브 검색
let FQ = '',
  FS = null;
function treeFind() {
  const q = nzt(FQ);
  if (!q) {
    FS = null;
    return '';
  }
  const on = new Set(VN()),
    hit = [...E.N.values()].filter(
      n =>
        !n.hid &&
        (n.t === 1 || n.t === 2 || n.t === 0) &&
        nzt(nm(n) + (n._n || n.n) + (n._s || n.s).map(i => D.S[i][1] + D.S[i][0]).join(' ')).includes(q)
    );
  FS = new Set(hit.map(n => n.id));
  const big = hit.filter(n => n.t !== 0),
    sd = new Map();
  {
    const s = new Set([r.T.start, ...nodes]);
    let fr = [...s],
      d = 0;
    fr.forEach(i => sd.set(i, 0));
    while (fr.length && d < 40) {
      d++;
      const nx = [];
      for (const u of fr)
        for (const v of E.N.get(u).a)
          if (!sd.has(v) && E.N.has(v) && E.N.get(v).t !== 5 && !E.N.get(v).hid) {
            sd.set(v, d);
            nx.push(v);
          }
      fr = nx;
    }
  }
  const L = big.map(n => ({ n, d: sd.get(n.id) ?? 99 })).sort((a, b) => a.d - b.d);
  return (
    `<p class="dim">주요 노드 ${big.length}개, 작은 노드 ${hit.length - big.length}개${L.length > 40 ? '. 가까운 40개만 보여요' : ''}</p>` +
    L.slice(0, 40)
      .map(({ n, d }) => pRow(n, 0, on.has(n.id) ? '찍음' : d < 99 ? `${d}포인트` : '', 1))
      .join('')
  );
}
$('tfq').addEventListener('input', e => {
  FQ = e.target.value.trim();
  if (FQ) mine = false;
  else mine = $('mine').classList.contains('on');
  info();
  paint();
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-cn]');
  if (!b) return;
  const k9 = b.dataset.cn,
    o9 = b.getAttribute('aria-pressed') === 'true';
  if (S.cn?.etc && k9.startsWith('x:')) {
    S.cn = { ...S.cn };
    delete S.cn.etc;
    for (const q of document.querySelectorAll('[data-cn^="x:"]')) S.cn[q.dataset.cn] = 1;
  }
  S.cn = { ...S.cn, [k9]: o9 ? 0 : 1 };
  const y = scrollY,
    t = $('t-dps').scrollTop;
  save();
  draw1();
  $('t-dps').scrollTop = t;
  scrollTo(0, y);
  document.querySelector(`[data-cn="${b.dataset.cn}"]`)?.focus({ preventScroll: true });
});
