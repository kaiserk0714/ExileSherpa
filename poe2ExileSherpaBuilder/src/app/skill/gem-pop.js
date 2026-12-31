// ---- 젬 설명창(poe2db 원문)과 오른쪽 칸의 룬 수호·부여 스킬 목록
let SKD = null;
const skKey = n => n.normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g, ''),
  SKM = { G: new Map(), P: new Map() };
// 자료는 처음 필요할 때 한 번만 받는다. 실패하면 다음에 다시 받는다
let SKP = null,
  SKE = false,
  SKL = '';
const skFile = () => (S.lang === 'en' ? 'skills.en.json' : 'skills.json'),
  skOk = () => SKD && SKL === skFile();
const skLoad = () => {
  if (SKL !== skFile()) {
    SKL = skFile();
    SKP = SKD = null;
    SKM.G.clear();
    SKM.P.clear();
  }
  return (SKP ||= ((SKE = false), fetch(AT + SKL))
    .then(x => {
      if (!x.ok) throw 0;
      return x.json();
    })
    .then(x => {
      SKD = x;
      for (const k of ['G', 'P']) for (const [n, v] of Object.entries(x[k])) SKM[k].set(skKey(n), { ...v, en: n });
      return true;
    })
    .catch(() => {
      SKE = true;
      SKP = null;
      return false;
    }));
};
const skOf = n => (D.P.some(s => s.n === n) ? SKM.P : SKM.G).get(skKey(n)),
  skImg = u => `${AT}img/${u}`;
// (a~b) 범위를 지금 빌드의 젬 레벨·퀄리티 값으로 바꾼다. 값을 모르면 범위 그대로 둔다
const SKR = /\((-?[\d.]+)~(-?[\d.]+)\)/g;
function skNow(o) {
  const g = o.c !== 's' && D.G.find(x => x.n === o.en),
    L = g && o.lv ? gLv(g) : 0,
    Q = g ? gQ(g) : 0;
  return {
    lv: t =>
      !L
        ? t
        : t.replace(SKR, (m, a, b) => {
            const s = o.lv[1][`${a}~${b}`];
            return s ? Math.max(+a > 0 ? 1 : -Infinity, s[Math.max(0, Math.min(s.length - 1, L - o.lv[0]))]) : m;
          }),
    q: t =>
      !Q
        ? t
        : t.replace(SKR, (m, a, b) => {
            const k = 10 ** Math.max(...[a, b].map(x => (x.split('.')[1] || '').length));
            return +(+a + Math.trunc(((b - a) * Q * k) / 20 + 1e-9) / k).toFixed(2);
          })
  };
}
// 설명창: 왼쪽은 태그·수치·설명, 오른쪽은 인게임처럼 탭
function skPop(o) {
  const now = skNow(o),
    li = (c, L, f = now.lv) => (L || []).map(t => `<p class="${c}">${esc(f(t))}</p>`).join(''),
    kv = L =>
      (L || [])
        .flatMap(([k, v]) =>
          v.split(' / ').map(x => `<div class="skk"><span>${esc(k)}:</span> <b>${esc(now.lv(x))}</b></div>`)
        )
        .join(''),
    qt = L => (L && L.length ? `<h5>퀄리티로 인한 추가 효과</h5>${li('skm', L, now.q)}` : ''),
    tb = o.tb || [],
    left = `${o.t.length ? `<div class="skt">${o.t.map(t => `<u>${esc(t)}</u>`).join(', ')}</div><hr>` : ''}${kv(o.p)}${o.d ? `<hr>${li('skd', o.d)}` : ''}${o.m ? `<hr>${li('skm', o.m)}` : ''}${qt(o.q)}`,
    right = tb.length
      ? `<nav>${tb.map((t, i) => `<button type="button" data-spt="${i}" aria-pressed="${!i}">${esc(t.t)}</button>`).join('')}</nav>${tb
          .map(
            (t, i) =>
              `<div data-spb="${i}"${i ? ' hidden' : ''}>${(t.p || []).map(x => `<p class="skk c">${esc(now.lv(x))}</p>`).join('')}${li('skd', t.d)}${li('skm', t.m)}</div>`
          )
          .join('')}${li('skm', o.x)}${
          tb.some(t => t.q)
            ? `<div class="skq"><h5>퀄리티로 인한 추가 효과</h5>${tb
                .filter(t => t.q)
                .map(t => `<div><span>${esc(t.t)}</span><div>${li('skm', t.q, now.q)}</div></div>`)
                .join('')}</div>`
            : ''
        }`
      : li('skm', o.x);
  return `<div class="skh">${o.i ? `<img src="${skImg(o.i)}" alt="">` : ''}<div><b>${esc(o.n)}</b><small>${esc(o.f)}</small></div>${o.gi ? `<img class="skg" src="${skImg(o.gi)}" alt="">` : ''}</div><div class="skbody${right ? ' cols2' : ''}"><div>${left}</div>${right ? `<div>${right}</div>` : ''}</div><div class="skf">${link(o.en, o.en)}</div>`;
}
GT.addEventListener('click', e => {
  const b = e.target.closest('[data-spt]');
  if (!b) return;
  for (const x of GT.querySelectorAll('[data-spt]')) x.setAttribute('aria-pressed', x === b);
  for (const x of GT.querySelectorAll('[data-spb]')) x.hidden = x.dataset.spb !== b.dataset.spt;
});
// 스킬 화면에서는 이름과 목록의 그림을 누르면 설명창이 고정된다. poe2db는 설명창 아래 이름으로 연다
document.addEventListener(
  'click',
  e => {
    // 줄 안의 버튼(추가, 주력으로)은 설명창을 띄우지 않고 그 버튼이 처리한다
    if (e.target.closest('#gtip') || !e.target.closest('#t-gem') || e.target.closest('.grb button')) return;
    // 휴대폰 보조 젬 줄은 설명창 대신 줄 아래에 펼친다(mobile-skill.js)
    if (MOB() && e.target.closest('#gC .gsl:not(.em)')) return;
    const a = e.target.closest('a[data-gt], [data-sp], .grc > .gic, .gsl > .gic, .ghr > .gic');
    if (!a) return;
    const h = a.matches('[data-gt], [data-sp]') ? a : a.parentElement.querySelector('[data-gt], [data-sp]'),
      n = h && (h.dataset.gt || h.dataset.sp);
    if (!n || (skOk() && !skOf(n))) return;
    e.preventDefault();
    e.stopPropagation();
    gtHide();
    gtA = h;
    h.dataset.gt = n;
    gtShow(h);
    gtPin = true;
  },
  true
);

// ---- 오른쪽 칸: 룬 수호와 부여 스킬
const SKB = { w: '무기 기본', u: '고유 장비', b: '기본 장비', a: '전직·패시브', r: '룬 수호' },
  SKW = {
    bow: 'Bow Shot',
    crossbow: 'Crossbow Shot',
    spear: 'Spear Stab',
    quarterstaff: 'Quarterstaff Strike',
    sword: 'Sword Slash',
    mace: 'Mace Strike',
    dagger: 'Dagger Stab'
  };
// 지금 빌드의 장비·전직·무기가 주는 스킬
function skHave() {
  const have = new Set((IM?.xs || []).map(x => skKey(x.n)));
  for (const s of r.E) {
    const u = WU[s.id],
      im = imOf(s, u),
      L = im ? im.lines : u && Object.values(S.uw).includes(u.n) ? u.m.map(i => D.S[i][0]) : [];
    for (const l of L) grSay(l) && have.add(skKey(grSay(l)));
  }
  for (const z of ascSk()) z.on && have.add(skKey(z.n));
  if (SKW[r.P.weapon]) have.add(skKey(SKW[r.P.weapon]));
  return have;
}
const skRedraw = () => {
  if (!GU.mp && (GU.tab === 'ward' || GU.tab === 'gr')) $('gls').innerHTML = skList();
};
document.addEventListener('click', e => {
  if (!e.target.closest?.('[data-skr]')) return;
  SKE = false;
  skRedraw();
});
function skList() {
  if (!skOk()) {
    if (SKE) return '<p class="dim gno0">스킬 자료를 불러오지 못했어요. <button type="button" class="btn" data-skr>다시 받기</button></p>';
    skLoad().then(skRedraw);
    return '<p class="dim gno0">스킬 자료를 불러오고 있어요.</p>';
  }
  const ward = GU.tab === 'ward',
    q = nzt(GU.q),
    f = GU.gr || '',
    en = S.lang === 'en',
    L = [...SKM.G.values()]
      .filter(
        o =>
          (ward ? o.c === 'r' : 'wuba'.includes(o.c) && (!f || f.includes(o.c))) &&
          (!q || nzt(`${o.n} ${o.en} ${o.t.join(' ')}`).includes(q))
      )
      .sort((a, b) => (en ? a.en.localeCompare(b.en) : a.n.localeCompare(b.n, 'ko')));
  const row = (o, on) => {
    const g = D.GR.find(x => skKey(x.n) === skKey(o.en)),
      src = o.c === 'u' && g?.gr?.u ? g.gr.u.map(n => T(D.U.find(u => u.n === n)?.k || n, n)).join(', ') : SKB[o.c],
      inB = g && [...r.F, ...r.S.use].some(z => z.g === g),
      // 쓸 수 있는 부여 스킬은 보조 스킬로 바로 넣는다 (직접 추가 목록 S.ak)
      ab = on && g && g !== r.P.g && !(GM && gyV) ? (inB ? '<span class="dim gon">넣음</span>' : `<button type="button" class="btn" data-ka="${esc(g.n)}"${g.ut && !gcOk(g) ? ` title="${'유틸 스킬로 넣어요. DPS·생존 계산에는 안 들어가요'}"` : ''}>추가</button>`) : '',
      mb = (on && g && mnOk(g) && g !== r.P.g ? `<button type="button" class="btn" data-gms="${esc(g.n)}">주력으로</button>` : '') + ab;
    return `<li class="grc${on || ward ? '' : ' far'}" data-sp="${esc(o.en)}" data-gt="${esc(o.en)}" tabindex="0"><i class="gic" style="--c:#d5b16c">${o.i ? `<img src="${skImg(o.i)}" alt="" loading="lazy" class="ok">` : ''}</i><div class="gr"><b>${esc(en ? o.en : o.n)}</b><p>${en ? '' : esc(o.t.join(', '))}</p></div><div class="grb"><small class="dim">${esc(src)}</small>${g?.ut && !gcOk(g) ? `<small class="gc-no">${gcTri()}${'계산 안 함'}</small>` : ''}${mb}</div></li>`;
  };
  if (!L.length) return '<p class="dim gno0">맞는 스킬이 없어요. 검색어나 필터를 바꿔 보세요.</p>';
  if (ward) return `<ul>${L.map(o => row(o)).join('')}</ul>`;
  const have = skHave(),
    A = L.filter(o => have.has(skKey(o.en))),
    B = L.filter(o => !have.has(skKey(o.en)));
  return `${A.length ? `<h4>지금 빌드에서 쓸 수 있는 스킬</h4><ul>${A.map(o => row(o, true)).join('')}</ul>` : ''}${B.length ? `<h4>다른 장비·전직이 있어야 하는 스킬</h4><ul>${B.map(o => row(o, false)).join('')}</ul>` : ''}`;
}
{
  const g0 = gRight;
  gRight = function (c) {
    if (GU.mp || (GU.tab !== 'ward' && GU.tab !== 'gr')) return g0(c);
    $('gfl').innerHTML = '';
    $('gtg').hidden = true;
    $('gtg').innerHTML = '';
    $('gls').innerHTML = skList();
  };
}
// 큰 탭 3개와 그 아래 작은 필터
function gTabs(c) {
  const mt = c.z && isMeta(c.g),
    t = GU.mp ? 'skill' : GU.tab,
    G = [
      ['recs', '스킬젬', [['recs', '추천'], ['skill', '전체'], ['spi', '정신력'], ['ward', '룬 수호']]],
      ['rec', '보조젬', [['rec', '추천'], ['all', '전체'], ['lin', '혈통']]],
      ['gr', '부여 스킬', []],
      ...(mt ? [['in', '보조 장착', []]] : [])
    ],
    cur = G.find(x => x[0] === t || x[2].some(y => y[0] === t)) || G[1];
  $('gtb').className = '';
  $('gtb').innerHTML = G.map(
    x => `<button type="button" role="tab" data-gtab="${x[0]}" aria-selected="${x === cur}">${x[1]}</button>`
  ).join('');
  $('gsub').innerHTML =
    cur[0] === 'gr'
      ? [['', '전체'], ['w', '기본 공격'], ['ub', '장비'], ['a', '전직·패시브']]
          .map(([k, n]) => `<button type="button" data-gsf="${k}" aria-pressed="${(GU.gr || '') === k}">${n}</button>`)
          .join('')
      : cur[2].map(([k, n]) => `<button type="button" data-gtab="${k}" aria-pressed="${t === k}">${n}</button>`).join('');
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-gsf]');
  if (!b) return;
  GU.gr = b.dataset.gsf;
  gems();
});
