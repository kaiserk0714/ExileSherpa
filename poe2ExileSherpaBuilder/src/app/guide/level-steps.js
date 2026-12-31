// ---- 레벨링 가이드 스킬 화면: 구간 안을 1레벨씩 보면서 그 레벨에 바뀌는 스킬 젬과 보조 젬을 확인한다. 막대를 움직여도 빌드는 안 바뀐다
let lsV = null,
  lsK = '';
const lsOn = () => GM && gyL && !gyE && !gyG().nw && !IM,
  lsSg = () => {
    const s = gySg(),
      k = `${gyI}|${gyQ}|${s.f}|${s.t}`;
    if (k !== lsK) {
      lsK = k;
      lsV = null;
    }
    return s;
  };
// 지금 보고 있는 레벨. 안 움직였으면 구간의 끝 레벨
const lsAt = () => {
  const s = lsSg();
  return lsV === null ? s.t : Math.min(s.t, Math.max(s.f, lsV));
};
// 다음 구간에서 주력 스킬이 바뀌는데, 그 스킬을 이 구간 안에서 이미 쓸 수 있을 때
const lsNx = () => {
  const s = lsSg(),
    z = gyG().sg[gyQ + 1],
    g = z?.st && !z.st.nm ? D.G[z.st.main] : null,
    v = g ? gemLv(g) : 0;
  return g && (S.nm || g !== r.P.g) && v > s.f && v <= s.t ? { g, v, z } : null;
};
function lsEv() {
  const s = lsSg(),
    M = new Map(),
    put = (l, k, h) => {
      if (l < s.f || l > s.t) return;
      if (!M.has(l)) M.set(l, []);
      M.get(l).push([k, h]);
    },
    Z = [...r.F, ...r.S.use].filter(z => !z.px || isMeta(z.g) || z.par),
    nx = lsNx(),
    sg = (g, t) => `<span class="ls-g">${gIc(g)}<b data-gt="${esc(g.n)}">${esc(gn(g))}</b><small>${t}</small></span>`;
  const seen = new Set(),
    add = g => {
      if (seen.has(g.n)) return;
      seen.add(g.n);
      const l = gemLv(g);
      if (l > s.f) put(l, 'g', sg(g, `지역 ${l}레벨부터 드롭`));
    };
  if (!S.nm) add(r.P.g);
  Z.forEach(z => add(z.g));
  if (nx) put(nx.v, 'm', sg(nx.g, `지역 ${nx.v}레벨부터 드롭, ${gyQ + 2}구간 주력 스킬`));
  {
    const p = gyG().sg[gyQ + 1];
    if (p?.sm && p.st)
      for (const q of p.sm.sk) {
        const g = gyGem(q[0]);
        if (g && !seen.has(g.n) && g !== nx?.g && gemLv(g) > s.f) put(gemLv(g), 'g', sg(g, `지역 ${gemLv(g)}레벨부터 드롭, ${gyQ + 2}구간에서 추가`));
      }
  }
  const P = new Map(),
    sp = (g, L) => {
      for (const q of L) {
        const l = gsLv(q.s);
        if (l > s.f) {
          const k = q.s.n;
          if (!P.has(k)) P.set(k, { s: q.s, l, w: [] });
          P.get(k).w.push(gn(g));
        }
      }
    };
  if (!S.nm) sp(r.P.g, r.U.main);
  Z.forEach(z => sp(z.g, [...(z.sup || []), ...(z.lin || [])]));
  for (const q of P.values())
    put(
      q.l,
      's',
      `<span class="ls-g">${sIc(q.s)}<b data-gt="${esc(q.s.n)}">${esc(gn(q.s))}</b><small>미가공 보조 젬 지역 ${q.l}레벨부터 드롭 (${esc(q.w.join(', '))})</small></span>`
    );
  K.GL.forEach((l, i) => {
    if (l > s.f) put(l, 'l', `<span class="ls-g"><small>스킬 젬 레벨</small><b>${i} → ${i + 1}</b></span>`);
  });
  return M;
}
function lsDraw() {
  const b = $('gLs');
  if (!b) return;
  if (!lsOn() || lsSg().t <= lsSg().f) {
    b.innerHTML = '';
    return;
  }
  const s = lsSg(),
    v = lsAt(),
    M = lsEv(),
    n = s.t - s.f,
    big = l => (M.get(l) || []).some(z => z[0] !== 'l'),
    nx = lsNx(),
    bf = lsBf();
  const L = Array.from({ length: n + 1 }, (_, i) => s.f + i),
    W = L.filter(l => n <= 16 || l === s.f || l === s.t || l === v || M.has(l)),
    tx = l =>
      (M.get(l) || [])
        .filter(z => z[0] !== 'l')
        .map(z =>
          z[1]
            .replace(/<i class="gic.*?<\/i>/g, '')
            .replace(/<[^>]+>/g, ' ')
            .replace(/\s+/g, ' ')
            .trim()
        )
        .join('\n');
  b.innerHTML = `<div class="ls-t"><b class="ls-h">레벨별 변경점</b><button class="btn" data-ls="${v - 1}" aria-label="1레벨 아래"${v > s.f ? '' : ' disabled'}>◀</button><div class="ls-s"><input type="range" id="lsr" min="${s.f}" max="${s.t}" step="1" value="${v}" aria-label="확인할 레벨" aria-valuetext="${v}레벨${big(v) ? `, ${tx(v)}` : ''}"><div class="ls-l">${W.map(l => `<button data-ls="${l}" style="left:${((l - s.f) / n) * 100}%" class="${l === v ? 'on' : ''}${big(l) ? ' ev' : M.has(l) ? ' lv' : ''}"${big(l) ? ` title="${tx(l)}"` : ''}>${l}</button>`).join('')}</div></div><button class="btn" data-ls="${v + 1}" aria-label="1레벨 위"${v < s.t ? '' : ' disabled'}>▶</button>${nx && v >= nx.v && !gyV ? `<button class="btn on" data-gd="cut" data-v="${nx.v}">${esc(gn(nx.g))}: ${nx.v}레벨부터 쓰도록 구간 나누기</button>` : bf && !gyV ? `<button class="btn on" data-gd="back">${gyNm({ f: s.f, t: bf.v - 1 })}레벨은 ${esc(gn(bf.o))}${roj(gn(bf.o))} 되돌리기</button>` : ''}</div>`;
}
// 젬의 레벨은 그 젬이 드롭되기 시작하는 지역 레벨이지 착용 조건이 아니다. 그래서 흐리게 하거나 'N레벨부터'를 붙이지 않는다
function lsMark() {
  if (!lsOn() || !$('gL')) return;
  {
    const d = $('gC')?.querySelector('.gdp small'),
      s9 = gySg(),
      v9 = lsAt();
    if (d && v9 < s9.t && d.textContent) d.insertAdjacentHTML('beforeend', `<br>${s9.t}레벨 기준`);
    return;
  }
  const v = lsAt(),
    all = [...r.F, ...r.S.use],
    off = (el, l) => {
      if (!el || l <= v) return;
      el.classList.add('ls-off');
      const t = el.querySelector('.lvf');
      if (!t) el.querySelector('.gr>b')?.insertAdjacentHTML('beforeend', ` <i class="lvf">${l}레벨부터</i>`);
    };
  for (const b of $('gL').querySelectorAll('.gcd')) {
    if (b.dataset.gs === undefined) continue;
    const g = b.dataset.gs ? all.find(z => z.g.n === b.dataset.gs)?.g : S.nm ? null : r.P.g;
    if (g) off(b, gemLv(g));
  }
  const c = gCur();
  $('gC')
    .querySelectorAll('.gsl[data-gsl]')
    .forEach(li => {
      const q = c.L[+li.dataset.gsl]?.s;
      if (q) off(li, gsLv(q));
    });
  $('gC')
    .querySelectorAll('.g5w [data-gx]')
    .forEach(x => {
      const q = c.L[+x.dataset.gx]?.s,
        li = x.closest('.g5w');
      if (q && gsLv(q) > v) {
        li.classList.add('ls-off');
        if (!li.querySelector('.lvf')) li.querySelector('.g5b')?.insertAdjacentHTML('beforeend', ` <i class="lvf">${gsLv(q)}레벨부터</i>`);
      }
    });
  const d = $('gC').querySelector('.gdp small');
  if (d && v < gySg().t && d.textContent) d.insertAdjacentHTML('beforeend', `<br>${gySg().t}레벨 기준`);
}
const lsGo = v => {
  lsV = v;
  const a = document.activeElement?.id === 'lsr';
  gems();
  if (a) $('lsr')?.focus({ preventScroll: true });
};
{
  const g0 = gems;
  gems = function () {
    const v = g0.apply(this, arguments);
    try {
      lsDraw();
      lsMark();
    } catch (e) {
      console.error('ls', e);
    }
    return v;
  };
}
// 끄는 동안 막대는 그대로 두고 나머지만 바꾼다
$('t-gem').addEventListener('input', e => {
  if (e.target.id !== 'lsr') return;
  lsGo(+e.target.value);
});
$('t-gem').addEventListener(
  'click',
  e => {
    const b = e.target.closest('[data-ls]');
    if (!b || b.disabled) return;
    e.stopPropagation();
    const v = +b.dataset.ls;
    lsGo(v);
    $('gLs').querySelector(`.ls-l [data-ls="${v}"]`)?.focus({ preventScroll: true });
  },
  true
);
// 새 주력 스킬이 열리는 레벨에서 구간을 나눈다. 그 레벨부터 나오는 젬은 다음 구간으로 옮긴다
function lsMove(v) {
  const L = gyG().sg,
    s = gySg(),
    z = L[gyQ + 1],
    T9 = z.st,
    has = new Set((z.sm?.sk || []).map(q => q[0]));
  for (const q of [...r.F, ...r.S.use].filter(q => !inPar(q) && !q.px && gemLv(q.g) >= v && !has.has(q.g.n) && q.g !== D.G[T9.main])) {
    T9.ak = [...new Set([...(T9.ak || []), q.g.n])];
    T9.dk = (T9.dk || []).filter(n => n !== q.g.n);
    T9.gs = { ...T9.gs, [q.g.n]: [...(q.sup || []), ...(q.lin || [])].map(k => k.s.n) };
    {
      const c = 'sk:' + q.g.n;
      if (s.cm?.[c] && !z.cm?.[c]) z.cm = { ...z.cm, [c]: s.cm[c] };
    }
  }
  s.t = v - 1;
  z.f = v;
  lsOld(s);
}
const lsOld = s => {
  if (s.sm?.sk)
    s.sm.sk = s.sm.sk.filter(q => {
      const g = gyGem(q[0]);
      return !g || gemLv(g) <= s.t;
    });
};
gyAct.cut = async d => {
  const s = gySg(),
    z = gyG().sg[gyQ + 1],
    v = +d.v;
  if (!z?.st || !(v > s.f && v <= s.t)) return;
  gyFlush();
  gyAll();
  lsMove(v);
  gyFit();
  gyStore();
  guide();
  gems();
  setTimeout(
    () => say(`${gyQ + 1}구간은 ${gyNm(s)}, ${gyQ + 2}구간은 ${gyNm(z)}레벨로 바꿨어요. ${v}레벨부터 나오는 젬은 ${gyQ + 2}구간에 있어요.`),
    0
  );
};
// ---- 바꾼 것은 바꾼 레벨부터만: 앞 레벨은 원래 구간에 그대로 두고, 그 레벨부터를 새 구간으로 떼어 낸 뒤 거기에 적용한다
let lsBz = 0;
const lsEd = () => lsOn() && !gyV && !lsBz && !gyB && !gyFx,
  lsPk = () => {
    const s = lsSg();
    return lsV !== null && lsAt() > s.f ? lsAt() : s.f;
  };
function lsCut(v) {
  const L = gyG().sg,
    s = gySg();
  if (L.length >= 40 || !(v > s.f && v <= s.t)) return 0;
  gyAll();
  const c = gyClone(s.cm || {});
  delete c.d;
  // 장비 보관함은 가이드 전체에서 보이므로 나눈 구간에는 옮겨 담지 않는다
  const z = { f: v, t: s.t, n: s.n, cm: c, alt: {} };
  if (s.st) z.st = gyClone(s.st);
  if (s.sm) z.sm = gyClone(s.sm);
  s.t = v - 1;
  lsOld(s);
  L.splice(++gyQ, 0, z);
  gyUT = Date.now();
  lsV = null;
  return 1;
}
// 주력 스킬: 그 스킬을 쓸 수 있는 레벨과 막대로 고른 레벨 중 높은 쪽부터 바꾼다. 다음 구간이 이미 그 스킬이면 다음 구간을 앞으로 늘린다
function lsMain(g, go, o) {
  const s = lsSg(),
    v = Math.max(gemLv(g), lsPk());
  if (!lsEd() || !g || !(v > s.f && v <= s.t) || !s.st) return go();
  const z = gyG().sg[gyQ + 1],
    a = gyNm({ f: s.f, t: v - 1 }),
    on = o ? gn(o) : '',
    msg = () => say(`${v}레벨부터 ${gn(g)}${eul(gn(g))} 써요. ${a}레벨은 ${on ? `${on} 그대로예요` : '바꾸지 않았어요'}.`);
  if (z?.st && !z.st.nm && D.G[z.st.main] === g) {
    gyAll();
    lsMove(v);
    gyQ++;
    lsV = null;
    gyUT = Date.now();
    (async () => {
      await gyOpenSeg();
      gyFlush();
      guide();
      msg();
    })();
    return 1;
  }
  if (!lsCut(v)) return go();
  lsBz = 1;
  let x;
  try {
    x = go();
  } finally {
    lsBz = 0;
  }
  const n = gySg(),
    N = gyG().sg[gyQ + 1];
  if (N && !N.st && !gyHas(N)) {
    n.t = N.t;
    n.n = N.n || n.n;
    gyG().sg.splice(gyQ + 1, 1);
  }
  gyFit();
  gyPut(1);
  gySum();
  gyFlush();
  guide();
  gems();
  setTimeout(msg, 0);
  return x;
}
{
  const m0 = mainSet;
  mainSet = function (n, drop) {
    const g = gyGem(n);
    return GM && mnOk(g) && g !== r.P.g && lvG(gemLv(g)) ? lsMain(g, () => m0(n, drop), S.nm ? null : r.P.g) : m0(n, drop);
  };
  const g0 = gyGen;
  gyGen = function (k) {
    return GM && !IM && k.split(' ').includes('skl') && !k.includes('cls') && !lsBz && D.G[S.main]
      ? lsMain(D.G[S.main], () => g0(k), S.nm || r.nw ? null : r.P.g)
      : g0(k);
  };
  // 보조 젬, 보조 스킬, 퀄리티: 막대로 레벨을 골라 두고 바꿨을 때만 그 레벨부터 적용한다
  const a0 = addGo;
  addGo = function (f) {
    const s = GM && S.tab === 'gem' && lsEd() ? lsSg() : null,
      v = s ? lsPk() : 0;
    if (!s || !s.st || v <= s.f) return a0(f);
    const a = gyNm({ f: s.f, t: v - 1 });
    if (!lsCut(v)) return a0(f);
    lsBz = 1;
    try {
      a0(f);
    } finally {
      lsBz = 0;
    }
    gyPut(1);
    gySum();
    gyFlush();
    guide();
    gems();
    setTimeout(() => say(`${v}레벨부터 바꿨어요. ${a}레벨은 그대로예요.`), 0);
  };
}
// 구간 첫 레벨에 아직 못 쓰는 스킬이 주력일 때: 그 전 레벨은 앞 구간 주력 스킬로 되돌린다
const lsBf = () => {
  const s = lsSg(),
    g = S.nm ? null : r.P.g,
    v = g ? gemLv(g) : 0,
    p = gyG().sg[gyQ - 1],
    o = p?.st && !p.st.nm ? D.G[p.st.main] : null;
  return g && v > s.f && v <= s.t && o && o !== g && gemLv(o) <= s.f ? { g, v, p, o } : null;
};
gyAct.back = async () => {
  const q = lsBf();
  if (!q) return;
  const { v, p, o, g } = q;
  gyFlush();
  const z = gyG().sg[gyQ + 1];
  let i = gyQ;
  if (z?.st && !z.st.nm && D.G[z.st.main] === g) {
    gyAll();
    lsMove(v);
  } else if (!lsCut(v)) return;
  const s = gyG().sg[i],
    t = s.st,
    wo = L => (L || []).filter(n => n !== o.n && n !== g.n);
  t.main = p.st.main;
  t.weapon = p.st.weapon;
  t.du = p.st.du;
  t.gm = [...(p.sm?.sk?.[0]?.[1] || p.st.gm || [])];
  t.ak = wo(t.ak);
  if (t.only) t.only = wo(t.only);
  t.gs = { ...t.gs };
  delete t.gs[o.n];
  for (const f of ['uw', 'ri', 'rn', 'iv', 'sn', 'fg']) {
    t[f] = { ...t[f] };
    for (const w of ['Weapon 1', 'Weapon 2']) {
      delete t[f][w];
      if (p.st[f]?.[w] !== undefined) t[f][w] = gyClone(p.st[f][w]);
    }
  }
  delete s.sm;
  gyQ = i;
  lsV = null;
  gyUT = Date.now();
  await gyOpenSeg();
  gyFlush();
  guide();
  setTimeout(() => say(`${gyNm(s)}레벨은 ${gn(o)}, ${v}레벨부터는 ${gn(g)}${eul(gn(g))} 써요.`), 0);
};
