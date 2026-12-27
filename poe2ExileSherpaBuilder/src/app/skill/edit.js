// ---- 스킬·보조 젬 직접 추가
const nzt = t => t.toLowerCase().replace(/\s/g, '');
// 스킬 젬을 꽂아 쓰는 메타 젬. 무엇을 꽂을 수 있는지
const has2 = (g, ...t) => t.every(k => g.st.includes(k)),
  isMeta = g => g.st.includes('Meta');
const MTK = {
    'Enduring Legacy': ['깃발', g => has2(g, 'Banner')],
    Blasphemy: ['저주', g => has2(g, 'AppliesCurse') && !has2(g, 'Mark')],
    'Ezomyte Standard': ['저주', g => has2(g, 'AppliesCurse') && !has2(g, 'Mark')],
    'Hand of Chayula': ['징표·저주', g => has2(g, 'AppliesCurse') || has2(g, 'Mark')],
    'Spell Totem': ['주문', g => has2(g, 'Spell', 'Totemable') && !has2(g, 'Cooldown')],
    'Ancestral Warrior Totem': ['철퇴 스킬', g => has2(g, 'Attack') && /Mace/.test(g.w) && !has2(g, 'Channel')],
    'Mortar Cannon': ['유탄', g => has2(g, 'Grenade')],
    'Projected Mirage': ['투사체 공격', g => has2(g, 'Attack', 'Projectile')],
    "Weaver's Trap": ['덫', g => has2(g, 'ThrowsTrap')],
    Pounce: ['징표', g => has2(g, 'Mark')],
    'Ferocious Roar': ['함성', g => has2(g, 'Warcry')],
    'Feral Invocation': ['변신 공격', g => has2(g, 'Attack', 'Shapeshift')]
  },
  mtK = p => MTK[p.n] || ['주문', g => has2(g, 'Spell', 'Triggerable')],
  mtOk = (p, g) => (p.n === 'Enduring Legacy' ? g.st.includes('Banner') : !(g.sp > 0) && !isMeta(g) && mtK(p)[1](g));
// 메타 젬마다 꽂힌 스킬 젬을 맞춘다. S.mg: 직접 넣고 뺀 결과
function metaIn() {
  const P = [...r.F, ...r.S.use].filter(z => isMeta(z.g) && !z.par),
    on = new Set(P.map(z => z.g.n));
  for (const p of P) {
    const n = p.g.n,
      L = S.mg?.[n] || [
        ...(r.mpar === n ? [r.P.g.n] : []),
        ...r.F.filter(z => z.par === n).map(z => z.g.n),
        ...(IM ? [] : (p.inner || []).map(q => q.g.n))
      ];
    r.F = r.F.filter(z => z.par !== n || L.includes(z.g.n));
    p.inner = L.map(k => D.G.find(g => g.n === k))
      .filter(Boolean)
      .map(g => ({ g }));
    for (const q of p.inner)
      if (q.g !== r.P.g) {
        const z = r.F.find(z => z.g === q.g);
        if (z) {
          z.par = n;
          delete z.px;
        } else r.F.push({ g: q.g, k: '', c: 0, sup: [], lin: [], inner: [], par: n });
      }
  }
  r.F = r.F.filter(z => !z.par || z.px || on.has(z.par));
}
const kidsOf = z => (z && isMeta(z.g) ? (z.inner || []).map(q => q.g) : []),
  inPar = z => !!(z.par && !z.px);
// 생성된 빌드에 직접 더하고 뺀 것을 얹는다
function manual() {
  /* 빼거나 고정하기 전의 추천 스킬. 추천 스킬젬 목록에 쓴다 */ r.Rx = IM
    ? []
    : [...r.F, ...r.S.use].filter(z => !z.par && !z.px).map(z => ({ ...z }));
  /* 가이드 구간은 쓰는 스킬을 고정해 둔다 */ const ONLY = !IM && S.only ? new Set([...S.only, ...(S.ak || [])]) : null;
  if (ONLY) {
    r.F = r.F.filter(z => ONLY.has(z.g.n));
    r.S.use = r.S.use.filter(z => ONLY.has(z.g.n));
  }
  const dk = new Set(S.dk || []);
  r.F = r.F.filter(z => !dk.has(z.g.n));
  r.S.use = r.S.use.filter(z => !dk.has(z.g.n));
  for (const n of ONLY ? [...ONLY].filter(n => !dk.has(n)) : S.ak || []) {
    const g = D.G.find(g => g.n === n);
    if (!g || g === r.P.g || [...r.F, ...r.S.use].some(z => z.g === g)) continue;
    const o = r.S.add.find(z => z.g === g && !z.main),
      z = { ...(o || { g, k: '', c: g.sp, ...E.subSup(S.asc, g) }), ak: 1 };
    r.S.add = r.S.add.filter(q => q !== o);
    (g.sp > 0 ? r.S.use : r.F).push(z);
  }
  metaIn();
  for (const z of [...r.F, ...r.S.use]) {
    const L = S.gs?.[z.g.n];
    if (!L) continue;
    const P = L.map(n => D.P.find(s => s.n === n))
      .filter(Boolean)
      .map(s => ({ s, pct: 0 }));
    z.sup = P.filter(q => !q.s.L);
    z.lin = P.filter(q => q.s.L);
    z.man = 1;
    z.sn = z.sn || 1;
  }
  if (S.gm) {
    const all = [...r.U.main, ...r.U.alt, ...r.U.lin],
      L = S.gm.map(n => D.P.find(s => s.n === n)).filter(Boolean),
      F = new Set(L.map(s => s.f || s.n));
    r.U = {
      main: L.map(s => all.find(z => z.s === s) || { s, v: 0, pct: 0 }),
      alt: all.filter(z => !z.s.L && !F.has(z.s.f || z.s.n)).slice(0, 4),
      lin: r.U.lin.filter(z => !L.includes(z.s))
    };
  }
}
const addRun = q => {
    const x = X && K.calc({ ...r, ...q }, { boss: S.boss, q: S.q, uni: WU, part }, nodes);
    return x ? x.a.dps / Math.max(1, X.a.dps) - 1 : 0;
  },
  addD = d => (Math.abs(d) >= 0.005 ? ` <small class="${d < 0 ? 'dn' : 'up'}">지금보다 DPS ${spc(d)}</small>` : '');
// 추천 보조 스킬: 시너지와 DPS 변화로 고른다
const ROLE = [
  ['Warcry', '함성으로 다음 공격을 강화해요'],
  ['Mark', '한 적에게 징표를 걸어요'],
  ['AppliesCurse', '적에게 저주를 걸어 약하게 해요'],
  ['Banner', '깃발을 세워 능력을 올려요'],
  ['Herald', '적을 처치할 때 주변까지 터뜨려요'],
  ['Offering', '소환수를 강화해요'],
  ['SummonsTotem', '토템이 대신 공격해요'],
  ['Travel', '거리를 좁히거나 피할 때 써요'],
  ['GrantsStealth', '은신으로 위험을 피해요'],
  ['CreatesFissure', '균열을 만들어 강타와 이어 써요'],
  ['ConsumesFullyBrokenArmour', '방어구가 파괴된 적에게 강해요'],
  ['Persistent', '켜 두면 계속 효과를 줘요'],
  ['Buff', '일정 시간 나를 강화해요'],
  ['Area', '여러 적을 한 번에 때려요']
];
const roleOf = g => {
  const k =
    [...r.F, ...r.S.use, ...r.S.add, ...(r.R0 ? [...r.R0.F, ...r.R0.S.use, ...r.R0.S.add] : [])].find(z => z.g === g)?.k ||
    (E.FRIEND.find(f => f[0] === g.n) || [])[2] ||
    (E.SPI.find(z => z.n === g.n) || {}).k;
  if (k) return k;
  const t = ROLE.find(z => g.st.includes(z[0]));
  return t ? t[1] : '';
};
function recSkL() {
  const u = r.P.U.e,
    have = new Set([...r.F, ...r.S.use].map(z => z.g)),
    M = new Map();
  if (u)
    for (const [n, p] of [...u.m, ...u.p]) {
      const g = D.G.find(g => g.n === n);
      if (g && g !== r.P.g && p >= 3) M.set(g, Math.max(M.get(g) || 0, p));
    }
  for (const f of E.FRIEND) {
    const g = D.G.find(g => g.n === f[0]);
    if (g && g !== r.P.g && !M.has(g) && f[1](r.P) >= 8) M.set(g, 0);
  }
  return [...M]
    .map(([g, p]) => {
      const on = have.has(g),
        z = { g, k: '', c: g.sp, sup: [], lin: [], ...E.subSup(S.asc, g) },
        d = on
          ? (() => {
              const v = X ? X.gain(s => s.n === '버프' && s.id === g.n) : [0, 0];
              return v[0];
            })()
          : addRun(g.sp > 0 ? { S: { ...r.S, use: [...r.S.use, z] } } : { F: [...r.F, z] });
      return { g, p, on, d };
    })
    .map(z => ({ ...z, sy: AV.sMatch(z.g, SYN.on) || (z.g.st.includes('Warcry') && SYN.on.has('warcry') ? 'warcry' : '') }))
    .sort((a, b) => b.p + Math.max(0, b.d) * 200 + (b.sy ? 15 : 0) - (a.p + Math.max(0, a.d) * 200 + (a.sy ? 15 : 0)))
    .filter(z => !z.on)
    .slice(0, 12);
}
let addGo = f => {
  if (IM) {
    HS.push(snap());
    if (HS.length > 30) HS.shift();
  }
  f();
  const y = scrollY,
    sc = TABS.map(([i]) => [i, $('t-' + i).scrollTop]);
  gen(1);
  for (const [i, v] of sc) $('t-' + i).scrollTop = v;
  scrollTo(0, y);
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-kin],[data-kout]');
  if (!b) return;
  const p = gCur().z;
  if (!p) return;
  const L = kidsOf(p).map(g => g.n),
    n = b.dataset.kin || b.dataset.kout;
  addGo(() => {
    S.mg = { ...S.mg, [p.g.n]: b.dataset.kin ? [...L, n] : L.filter(k => k !== n) };
    S.dk = (S.dk || []).filter(k => k !== n);
  });
});
const setSup = L => {
  if (IM) ES().gx = L;
  else S.gm = L;
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-ka],[data-kd],[data-gr],[data-ksw]');
  if (!b || b.disabled) return;
  const d = b.dataset;
  if (d.gr)
    addGo(() => {
      S.gs = { ...S.gs };
      delete S.gs[d.gr];
    });
  else if (d.ksw) {
    // 정신력 젬 바꿔 끼우기: 앞 젬을 빼고 뒤 젬을 넣는다
    const [o, n] = d.ksw.split('|');
    addGo(() => {
      S.ak = [...(S.ak || []).filter(q => q !== o && q !== n), n];
      S.dk = [...(S.dk || []).filter(q => q !== o && q !== n), o];
      if (S.ed?.sx) S.ed.sx = S.ed.sx.filter(q => q !== o);
    });
  } else if (d.ka)
    addGo(() => {
      S.dk = (S.dk || []).filter(n => n !== d.ka);
      S.ak = [...(S.ak || []).filter(n => n !== d.ka), d.ka];
    });
  else
    addGo(() => {
      S.ak = (S.ak || []).filter(n => n !== d.kd);
      S.dk = [...(S.dk || []).filter(n => n !== d.kd), d.kd];
      if (S.ed?.sx) S.ed.sx = S.ed.sx.filter(n => n !== d.kd);
    });
});
