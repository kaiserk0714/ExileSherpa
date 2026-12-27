// ---- 액체 감정 주입: 목걸이에 핵심 노드 하나를 넣는다. 만든 희귀는 S.ri의 an, 고유와 불러온 장비는 S.iv의 an에 저장한다
const isAn = l => /^Allocates /.test(l);
// 노드에 필요한 액체 감정 셋
const emOf = n => {
  const i = AF?.AE ? AF.AN.indexOf(n.id) : -1;
  return i < 0 ? [] : [...AF.AE[i]].map(c => AF.EM[parseInt(c, 16)]);
};
const emTx = n =>
  emOf(n)
    .map(e => T(e[1], e[0]))
    .join(' + ');
const emH = n => {
  const L = emOf(n);
  return L.length
    ? `<span class="emo">${L.map(e => `<span><img src="${GIMG}Currency/DistilledEmotions/${e[2]}.webp" alt="" loading="lazy" onerror="this.remove()">${esc(T(e[1], e[0]))}</span>`).join('')}</span>`
    : '';
};
const anNd = n => [...E.N.values()].find(z => z.t === 1 && z.n === n),
  anHit = (n, q) => !q || nzt(`${nm(n)}${n.n}${(n._s || n.s).map(i => D9(i)).join(' ')}${emTx(n)}`).includes(q);
// 장비에 넣은 노드 줄을 바꾼다. an이 비었으면 뺀다
function insIm(im, an) {
  const ok = im.lines.map(l => !isAn(l)),
    f = a => a && a.filter((_, i) => ok[i]),
    R = im.raw.split('\n').filter(l => !isAn(IVA(l.trim()))),
    d = im.lines.length - ok.filter(Boolean).length,
    m = { ...im, lines: f(im.lines), tr: f(im.tr), ...(im.inf ? { inf: f(im.inf) } : {}) };
  let k = R.findIndex(l => /^Implicits: \d+/.test(l));
  if (an) {
    const l = `Allocates ${an}`;
    if (im.inf) m.inf.push({ i: Math.max(-1, ...im.inf.map(q => q.i)) + 1, src: l, raw: ['{enchant}' + l], g: 'C', tg: '', cs: 0 });
    m.lines.push(l);
    m.tr.push([l, IP.ko(l) || l]);
    if (k < 0) {
      k = Math.min(3, R.length);
      R.splice(k, 0, 'Implicits: 0');
    }
    R.splice(k + 1, 0, '{enchant}' + l);
  }
  if (k >= 0) R[k] = `Implicits: ${Math.max(0, +R[k].slice(11) - d + (an ? 1 : 0))}`;
  m.raw = R.join('\n');
  return m;
}
const anCur = s => (imOf(s, uOf(s))?.lines || []).find(isAn)?.slice(10) || '',
  anCan = s => !!s && s.id === 'Amulet' && !(s.im?.rar === 'NONE' && !uOf(s) && !s.cu) && (s.cu || !!uOf(s) || !!ownW(s));
let insQ = '',
  insM = null;
// 넣을 수 있는 노드와 DPS 변화. 이미 찍은 노드는 뺀다
function anList(s) {
  const k = JSON.stringify([itK(s), S.iv?.[s.id], S.ri?.[s.id], S.lv, nodes.length, X?.a.dps]);
  if (insM?.k === k) return insM.L;
  const h = new Set([...nodes, ...VN()]),
    cl = z => (z?.lines.some(isAn) ? { ...z, lines: z.lines.filter(l => !isAn(l)), inf: z.inf?.filter((_, i) => !isAn(z.lines[i])) } : z),
    q = { ...r, E: Object.assign(r.E.map(z => (z === s ? { ...z, im: cl(z.im), imu: cl(z.imu) } : z)), { swap: r.E.swap }) },
    f = N => {
      q.at3 = DFN(q, N, WU, null);
      return K.calc(q, { boss: S.boss, q: S.q, uni: WU, part }, N).a.dps;
    },
    b = X ? f(nodes) : 0,
    L = AF.AN.filter(i => E.N.has(i) && !h.has(i))
      .map(i => ({ n: E.N.get(i), d: b ? f([...nodes, i]) / b - 1 : 0 }))
      .sort((a, b) => Math.round((b.d - a.d) * 1e4) || nm(a.n).localeCompare(nm(b.n)));
  insM = { k, L };
  return L;
}
const uaRow = (n, d, b) =>
  `<div class="ua-r"><div><b>${esc(nm(n))}</b>${(n._s || n.s).map(i => `<small>${line(i)}</small>`).join('')}${emH(n)}</div>${smPc(d)}${b}</div>`;
function uaRows(s) {
  const c = anCur(s),
    q = nzt(insQ),
    L = anList(s).filter(z => anHit(z.n, q));
  return (
    L.slice(0, 80)
      .map(({ n, d }) => uaRow(n, d, n.n === c ? '<button class="btn" data-ua="">빼기</button>' : `<button class="btn" data-ua="${n.id}">${c ? '바꾸기' : '주입'}</button>`))
      .join('') || '<p class="dim">고를 것이 없어요.</p>'
  );
}
function uaBox(s) {
  const c = anCur(s),
    n = c && anNd(c);
  if (corOf(s)) return `<section class="gb"><div class="gi">${n ? uaRow(n, 0, '') : ''}<p class="dim">타락한 목걸이에는 주입할 수 없어요.</p></div></section>`;
  return `<section class="gb"><h3>액체 감정 주입</h3><div class="gi">${n ? uaRow(n, 0, '<button class="btn" data-ua="">빼기</button>') : '<p class="dim">없음</p>'}</div></section><section class="gb"><div class="gh"><h3>주입할 수 있는 핵심 노드</h3><span>DPS가 많이 오르는 순</span></div><div class="gi"><input id="uaq" value="${esc(insQ)}" placeholder="노드, 액체 감정 검색" aria-label="핵심 노드 검색" autocomplete="off"><div id="ual">${uaRows(s)}</div></div></section>`;
}
document.addEventListener('input', e => {
  if (e.target.id !== 'uaq') return;
  insQ = e.target.value.trim();
  const s = gSel();
  if (s) $('ual').innerHTML = uaRows(s);
});
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-ua]'),
    s = b && gSel();
  if (!s || !anCan(s) || corOf(s)) return;
  const n = b.dataset.ua ? E.N.get(+b.dataset.ua) : null,
    an = n ? n.n : '',
    k = itK(s);
  await loadUR();
  rbGo(() => {
    if (s.cu) {
      S.ri = { ...S.ri, [s.id]: { ...S.ri[s.id], an } };
      return;
    }
    if (S.uni !== 2) {
      S.uw = Object.fromEntries(Object.entries(WU).map(([q, u]) => [q, u.n]));
      S.uni = 2;
    }
    S.iv = { ...S.iv, [s.id]: { k, v: ivOf(s)?.v || {}, an } };
  });
  gUp();
  say(n ? `${nm(n)} 노드를 목걸이에 주입했어요.` : '주입한 노드를 뺐어요.');
});
