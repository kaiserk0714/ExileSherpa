// ---- 패치 노트. 글은 notes.ko.txt, notes.en.txt에 있다. "# 버전 | 날짜 | 분류", 다음 줄은 요약, "## 소제목", "- 항목"
let NW = null,
  nwP = null;
const nwParse = t => {
  const L = [];
  let c = null,
    s = null;
  for (const l of t.split(/\r?\n/)) {
    let m;
    if ((m = l.match(/^# (.+)/))) {
      const [v, d, g] = m[1].split('|').map(q => q.trim());
      L.push(
        (c = {
          v,
          d: d || '',
          g: (g || '')
            .split(',')
            .map(q => q.trim())
            .filter(Boolean),
          p: [],
          s: []
        })
      );
      s = null;
    } else if (!c || !l.trim()) continue;
    else if ((m = l.match(/^## (.+)/))) c.s.push((s = { t: m[1], i: [] }));
    else if ((m = l.match(/^\s*- (.+)/)) && s) s.i.push(m[1]);
    else (s ? s.i : c.p).push(l.trim());
  }
  return L;
};
function news() {
  if (S.tab !== 'news') return;
  const el = $('t-news');
  if (!NW) {
    el.innerHTML = '<p class="dim">패치 노트를 불러오는 중…</p>';
    nwP ||= fetch(AT + (S.lang === 'en' ? 'notes.en.txt' : 'notes.ko.txt'), { cache: 'no-cache' })
      .then(q => {
        if (!q.ok) throw 0;
        return q.text();
      })
      .then(t => {
        NW = nwParse(t);
        news();
      })
      .catch(() => {
        nwP = null;
        el.innerHTML = '<p>패치 노트를 불러오지 못했어요. 새로고침해 주세요.</p>';
      });
    return;
  }
  const btn = (z, i) => `<button data-nw="${i}"><b>Ver ${esc(z.v)}</b><small>${esc(z.d)}</small></button>`,
    art = (z, i) => `<article id="nw-${i}"><header><h2>Ver ${esc(z.v)}</h2><time>${esc(z.d)}</time>${z.g.map(g => `<span class="nw-g">${esc(g)}</span>`).join('')}${i ? '' : '<span class="nw-g on">최신</span>'}</header>${z.p.map(p => `<p class="nw-p">${esc(p)}</p>`).join('')}${z.s.map(s => `<h3>${esc(s.t)}</h3><ul>${s.i.map(q => `<li>${esc(q)}</li>`).join('')}</ul>`).join('')}</article>`;
  // 최신 9개만 그대로 두고 나머지는 날짜별로 접는다
  const list = f => {
    const M = new Map();
    NW.slice(9).forEach((z, i) => (M.get(z.d) || M.set(z.d, []).get(z.d)).push(f(z, i + 9)));
    return (
      NW.slice(0, 9).map(f).join('') +
      [...M].map(([d, a]) => `<details class="nw-d"><summary><span>${esc(d)}</span><small>${a.length}개</small></summary>${a.join('')}</details>`).join('')
    );
  };
  el.innerHTML = `<div class="nw-w"><nav class="nw-n" aria-label="버전 목록">${list(btn)}</nav><div class="nw-b" tabindex="0">${list(art)}</div></div>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-nw]');
  if (b) {
    const a = $('nw-' + b.dataset.nw),
      d = a?.closest('details');
    if (d) d.open = true;
    a?.scrollIntoView({
      block: 'start',
      behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'
    });
  }
});
