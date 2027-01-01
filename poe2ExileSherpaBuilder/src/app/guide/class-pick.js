// ---- 주력 스킬이 지금 직업과 안 맞으면 바꾸기 전에 맞는 전직을 보여 주고 묻는다
// 직업의 능력치(힘, 민첩, 지능)와 주로 쓰는 무기로 맞는 직업을 고르고, 순서는 같은 레벨·성향의 추천 빌드 계산값으로 정한다
const JCA = {
  Warrior: [1, 0, 0],
  Ranger: [0, 1, 0],
  Huntress: [0, 1, 0],
  Witch: [0, 0, 1],
  Sorceress: [0, 0, 1],
  Mercenary: [1, 1, 0],
  Duelist: [1, 1, 0],
  Druid: [1, 0, 1],
  Monk: [0, 1, 1],
  Shadow: [0, 1, 1]
};
const jcW = g => {
    const L = E.weaponsFor(g, 'Warrior');
    return L.length > 6 ? [] : L;
  },
  jcCv = (g, c) => g.r.reduce((a, v, i) => a + v * JCA[c][i], 0) / (g.r.reduce((a, v) => a + v, 0) || 1),
  jcHm = (g, c) => jcW(g).some(w => E.HOME[c].includes(w)),
  jcSp = g => !g.st.includes('Attack') || g.st.includes('Spell');
const jcOk = (g, c) =>
  jcSp(g) ? jcCv(g, c) >= 0.5 || (jcHm(g, c) && jcW(g)[0] === 'talisman') : jcW(g).length ? jcHm(g, c) : jcCv(g, c) >= 0.5;
function jcList(g) {
  const O = D.C.filter(c => jcOk(g, c.n) && c.as_.some(a => E.weaponsFor(g, c.n, a[0]).length)),
    sc = c => jcCv(g, c.n) + (jcHm(g, c.n) ? 1 : 0),
    m = Math.max(...O.map(sc));
  const L = [];
  for (const c of O.filter(c => sc(c) > m - 0.34))
    for (const [a] of c.as_) if (a !== 'Abyssal Lich' && E.weaponsFor(g, c.n, a).length) L.push({ c: D.C.indexOf(c), a });
  return L.slice(0, 9);
}
// 비교만 하므로 생존 방식을 견주지 않는 빠른 빌드로 잰다
const jcO = (g, c, a) => ({ ...JSON.parse(S0), cls: c, asc: a, main: D.G.indexOf(g), lv: S.lv, style: S.style, weapon: '', fast: 1 });
const jcRt = (g, c, a) => {
  try {
    const q = E.make(jcO(g, c, a)),
      L = q.T.order;
    q.at3 = DFN(q, L, {}, null);
    const x = K.calc(q, { boss: 1, q: 0.75, uni: 0 }, L);
    return x ? [Math.round(x.a.dps), Math.round(K.surv.run(q, L))] : null;
  } catch (e) {
    return null;
  }
};
let jcQ = null;
function jcAsk(g, keep) {
  const c = D.C[S.cls].n;
  if (!g || IM || !mnOk(g) || jcOk(g, c)) return keep();
  if (GM && (gyQ || gyG().sg.some((z, i) => i && z.st && !z.st.nm))) return keep();
  const L = jcList(g);
  if (!L.length) return keep();
  busy(1);
  const now = { c: S.cls, a: S.asc, now: 1 },
    A = [now, ...L];
  const P = A.map(() => bpItem('fast'));
  bpSet(P);
  let i = 0;
  const step = async () => {
    if (i < A.length) {
      await bgFast(jcO(g, A[i].c, A[i].a), A.slice(i + 1).map(z => jcO(g, z.c, z.a)), P.slice(i));
      A[i].x = jcRt(g, A[i].c, A[i].a);
      P[i].done = 1;
      bpDraw();
      i++;
      setTimeout(step, 0);
      return;
    }
    busy(-1);
    jcShow(g, keep, now, L);
  };
  requestAnimationFrame(() => setTimeout(step, 0));
}
function jcShow(g, keep, now, L) {
  L.sort((a, b) => (b.x?.[0] || 0) - (a.x?.[0] || 0));
  const T = L.slice(0, 3),
    c = D.C[S.cls].n,
    w = jcSp(g) && jcW(g)[0] !== 'talisman' ? [] : jcW(g),
    AT3 = ['힘', '민첩', '지능'],
    at = k => AT3.filter((_, i) => k[i]).join('·'),
    hi = Math.max(...T.map(z => z.x?.[0] || 0));
  jcQ = { g, keep, T };
  $('jcp').innerHTML =
    `<b>${esc(gn(g))}</b>: ${w.length ? `${w.slice(0, 2).map(wn).join(', ')} 스킬` : `${at(g.r.map(v => (v >= 30 ? 1 : 0)))} 스킬`}<br>${esc(cn(c))}: ${w.length ? `주로 쓰는 무기 ${E.HOME[c].map(wn).join(', ')}` : `${at(JCA[c])} 직업`}`;
  const td = z => `<td>${z.x ? fm(z.x[0]) : '-'}</td><td>${z.x ? fm(z.x[1]) : '-'}</td>`;
  $('jcl').innerHTML =
    `<table><thead><tr><th>전직</th><th>DPS</th><th>생존</th><th></th></tr></thead><tbody>${T.map((z, i) => `<tr><th><b>${esc(cn(z.a))}</b> <small>${esc(cn(D.C[z.c].n))}</small>${i ? '' : '<em>추천</em>'}</th>${td(z)}<td><button class="btn${i ? '' : ' on'}" data-jc="${i}">이 직업으로 변경</button></td></tr>`).join('')}<tr class="nw9"><th><b>${esc(cn(now.a))}</b> <small>${esc(cn(c))}</small><em>지금</em></th>${td(now)}<td><button class="btn" data-jc="k">그대로 진행</button></td></tr></tbody></table>`;
  $('jcn').textContent =
    `${S.lv}레벨로 간단히 계산해 비교한 값이라, 고른 뒤 나오는 DPS와 조금 달라요.${(now.x?.[0] || 0) > hi ? ' 지금 전직이 DPS는 더 높게 나와요.' : ''} 직업을 바꾸면 패시브와 장비를 새로 맞춰요.`;
  $('jcd').showModal();
  $('jcl').querySelector('button').focus();
}
{
  const d = $('jcd');
  $('jcx').onclick = () => d.close();
  d.onclick = e => {
    const b = e.target.closest('[data-jc]');
    if (!b || !jcQ) return;
    const { g, keep, T } = jcQ;
    d.close();
    jcQ = null;
    if (b.dataset.jc === 'k') {
      keep();
      return;
    }
    const z = T[+b.dataset.jc];
    S.cls = z.c;
    S.asc = z.a;
    S.main = D.G.indexOf(g);
    S.weapon = '';
    if (GM) {
      delete S.nm;
      for (const s of gyG().sg.slice(1)) delete s.st;
    }
    form();
    later(() => {
      gyGen('cls');
      if (GM) {
        gyG().m = gyG().tm = g.n;
        gyFlush();
        guide();
      }
      say(`${cn(z.a)}${roj(cn(z.a))} 바꾸고 주력 스킬을 ${gn(g)}${roj(gn(g))} 맞췄어요.`);
    }, () => bgGuide(0));
  };
}

// ---- 드롭다운 버튼 (.hmw): 위쪽 버튼과 가이드 버튼
{
  const cl = x =>
    document.querySelectorAll('.hmw').forEach(m => {
      if (m === x) return;
      m.lastElementChild.hidden = true;
      m.firstElementChild.setAttribute('aria-expanded', 'false');
    });
  document.addEventListener('click', e => {
    const m = e.target.closest('.hmw');
    if (!m) return;
    const b = m.firstElementChild,
      u = m.lastElementChild;
    if (!b.contains(e.target)) {
      if (e.target.closest('button')) cl();
      return;
    }
    cl(m);
    u.hidden = !u.hidden;
    b.setAttribute('aria-expanded', String(!u.hidden));
    if (!u.hidden) [...u.children].find(q => q.offsetParent)?.focus({ focusVisible: false });
  });
  document.addEventListener('keydown', e => {
    const m = e.target.closest?.('.hmw');
    if (!m) return;
    const u = m.lastElementChild,
      L = [...u.children].filter(q => q.offsetParent),
      i = L.indexOf(document.activeElement);
    if (e.key === 'Escape' && !u.hidden) {
      cl();
      m.firstElementChild.focus();
    } else if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && L.length) {
      e.preventDefault();
      L[(i + (e.key === 'ArrowDown' ? 1 : L.length - 1)) % L.length].focus();
    }
  });
  document.addEventListener('pointerdown', e => {
    if (!e.target.closest('.hmw')) cl();
  });
}
