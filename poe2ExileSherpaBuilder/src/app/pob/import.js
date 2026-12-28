// ---- PoB 불러오기
let KOI = null;
const kbt = q => (q ? ZZ.wtype({ ty: q.ty, su: q.su }) : '');
function dropIM() {
  IM = null;
  PK = null;
  delete S.p0;
  S.pob = '';
  S.ed = {};
  HS = [];
}
let KOP = null;
const loadKO = () =>
  (KOP ||= (async () => {
    const q = await fetch(AT + 'ko.json');
    if (!q.ok) throw IMPE('옵션 자료를 받지 못했어요. 인터넷 연결을 확인하고 다시 누르세요.');
    KOI = await q.json();
    IP = makeImport(D, E, KOI);
  })().catch(e => {
    KOP = null;
    throw e;
  }));
let PK = null;
const pk2 = () => !!(IM && IM.pw === 2 && WS && WS.x && WS.c.g.n === IM.main && r.P.g.n === IM.main),
  hX = () => (pk2() ? WS.x : X),
  PBK = [
    'cls',
    'asc',
    'main',
    'lv',
    'weapon',
    'uni',
    'uw',
    'ed',
    'ws',
    'w3',
    'tt',
    'xu',
    'ak',
    'dk',
    'gs',
    'mg',
    'tb',
    'sq',
    'gq',
    'sg',
    'ri',
    'aa',
    'ap',
    'rn',
    'iv',
    'sn',
    'fg',
    'jw',
    'gp',
    'ch',
    'fl',
    'jx',
    'sj',
    'mt'
  ],
  pbN = o =>
    JSON.stringify(
      PBK.map(k => {
        const v = k === 'w3' ? (z => (z?.on ? z : null))(o.v3 ? o.ws : o.w3) : k === 'ws' && o.v3 ? o.w3 : o[k];
        return v && typeof v === 'object' && !Object.keys(v).length ? null : (v ?? null);
      })
    ),
  same0 = () => !!(IM && S.pob && S.p0 && pbN(S) === pbN(JSON.parse(S.p0)));
function pkSet() {
  PK = null;
  const z0 = IM?.st || {},
    av =
      z0.AverageDamage > 0 && Math.abs(z0.CombinedDPS / z0.AverageDamage - 1) < 0.001 && z0.TotalDPS > 0 && z0.TotalDPS !== z0.CombinedDPS,
    v = av ? z0.TotalDPS : z0.CombinedDPS || z0.TotalDPS;
  if (!IM || !S.p0) return;
  if ((!(v > 0) && !IM.pk) || !IM.sure) {
    // 주력을 맞출 수 없어도 정신력은 맞춘다. 무기 세트를 나눠 쓰면 PoB 합계가 세트별 값이 아니라서 그대로 둔다
    if (z0.Spirit > 0 && IM.sa === undefined && r?.S?.sets && !S.ws.on && pbN(S) === pbN(JSON.parse(S.p0)))
      IM.sa = z0.Spirit - (z0.SpiritUnreserved || 0) - r.S.all;
    return;
  }
  // 적은 PoB 설정 적으로 맞춘다. 예전에 다른 적으로 저장된 빌드도, 직접 바꾸지 않았으면 같이 바꾼다
  {
    const q0 = JSON.parse(S.p0),
      pi = pobFoe(IM.cfg);
    if (q0.boss !== pi) {
      if (S.boss === q0.boss) S.boss = pi;
      q0.boss = pi;
      S.p0 = JSON.stringify(q0);
    }
  }
  const keep = JSON.stringify(S),
    put = q => {
      const k0 = { pob: S.pob, p0: S.p0, lang: S.lang };
      for (const k in S) delete S[k];
      Object.assign(S, q, k0);
    };
  try {
    put(JSON.parse(S.p0));
    S.boss = pobFoe(IM.cfg);
    /* PoB 값은 보스 상대라 보스로 맞춘다 */ if (D.G[S.main].n === IM.main) {
      IM.sa = 0;
      gen(1);
      if (IM.st.Spirit > 0) IM.sa = IM.st.Spirit - (IM.st.SpiritUnreserved || 0) - r.S.all;
      // 무기 세트를 나눠 쓰는데 PoB 합계를 더하면 넘치는 경우: PoB가 세트를 안 가리고 더한 값이라 쓰지 않는다
      if (IM.sa > 0 && r.S.sets?.length > 1 && r.S.sets.some(z => z.s <= z.t && z.s + IM.sa > z.t)) IM.sa = 0;
      const x = hX(),
        q = x && [x.a.dps, x.b.dps];
      if (q && q[0] > 0 && !(v > 0)) {
        if (!IM.pk.q) {
          const g0 = r.gq;
          r.gq = () => 20;
          const y = K.calc(r, { boss: S.boss, q: S.q, uni: WU, part }, nodes);
          r.gq = g0;
          if (y) IM.pk = { ...IM.pk, k: (IM.pk.k * [y.a.dps, y.b.dps][IM.pk.c]) / q[IM.pk.c], q: 1 };
        }
        // PoB 값은 PoB 설정의 조건만 켠 계산과 맞춘다(기본 계산 기준). 예전에 조건 충족 기준으로 저장된 값은 바꾼다
        if (IM.pk.c) IM.pk = { ...IM.pk, k: (IM.pk.k * q[1]) / q[0], c: 0 };
        PK = { ...IM.pk, g: IM.main, v: q[0] * IM.pk.k, own: 1 };
      } else if (q && q[0] > 0) {
        PK = { k: v / q[0], c: 0, g: IM.main, v };
      }
    }
  } catch (e) {
    console.warn(e);
  }
  put(JSON.parse(keep));
}
// 세트 2 무기를 껴야 더 세지는 스킬. 코드에 세트 2 전용 스킬이 적혀 있지 않을 때 무기 옵션으로 찾는다
function ws2Best(M) {
  if (!S.ws.on || !S.ws.im || S.ws.v3 || !X) return 0;
  const set = { ...S.ws.set },
    best = {},
    L = [],
    o = { boss: S.boss || 1, q: S.q };
  let sk2 = S.ws.sk2;
  if (M.slots['Weapon 1 Swap'])
    for (const a of M.act.values()) {
      const g = a.g;
      if (a.set !== 3 || g.sp || !E.isMain(g) || (a.G.src && !a.sup.length) || !K.parts(g).length) continue;
      try {
        const w = { ...S.ws, skm: 1, sk2: g.n },
          x = ZZ.build(r, nodes, w, WU, o),
          y = x && x.x && ZZ.build(r, nodes, { ...w, u: { 'Weapon 1': '=', 'Weapon 2': '=' } }, WU, o);
        if (x?.x && y?.x) {
          const d = x.x.a.dps,
            d0 = y.x.a.dps;
          if (d > d0 * 1.1) {
            L.push([g.n, d - d0]);
            best[g.n] = 2;
          } else if (d0 > d * 1.1) best[g.n] = 1;
        }
      } catch (e) {
        console.warn(g.n, e);
      }
    }
  if (!M.s2 && L[0]) sk2 = L.sort((p, q) => q[1] - p[1])[0][0];
  S.ws = { ...S.ws, set, best, sk2, sp: {}, v3: 1 };
  S.ws.sp = spSplit(M);
  if (S.w3?.on) S.w3 = { ...S.w3, sp: w3Sp(M) };
  return 1;
}
// 무기 세트 3도 정신력이 넘치면 세트 1과 같이 쓰는 스킬을 비싼 것부터 끈다
function w3Sp(M) {
  const s = r.S,
    sp = { ...S.ws.sp },
    q = k =>
      ['Weapon 1', 'Weapon 2'].reduce((a, i) => {
        const z = M.slots[i + k];
        return a + (z ? z.spv || z.lines.reduce((b, l) => b + +(l.match(/^\+(\d+) to Spirit$/) || [0, 0])[1], 0) : 0);
      }, 0);
  if (!s.sets || s.sets.length < 2) return {};
  const t = s.sets[0].t - q('') + q(' Set 3'),
    L = s.ls.filter(z => z.g !== r.P.g),
    o = {};
  for (const z of L) if (sp[z.g.n] === 2) o[z.g.n] = 2;
  let u = L.reduce((a, z) => a + z.c, 0);
  for (const z of L.filter(z => !o[z.g.n]).sort((a, b) => b.c - a.c)) {
    if (u <= t) break;
    o[z.g.n] = 1;
    u -= z.c;
  }
  return o;
}
// 코드대로 전부 켜면 정신력이 넘칠 때: 게임에서는 켤 수 없으니 세트별로 나눠 켠 것으로 본다. 주력 DPS를 올리는 스킬은 세트 1에 둔다
function spSplit(M) {
  const s = r.S;
  if (!s.sets || s.sets.length < 2 || M.pw === 2 || s.sets.every(z => z.s <= z.t)) return {};
  const L = s.ls.filter(z => z.g !== r.P.g && !S.ws.set?.[z.g.n] && (M.act.get(z.g.n)?.set ?? 3) === 3).slice(0, 8),
    fx = [0, 1].map(i => s.sets[i].s - L.reduce((a, z) => a + z.c, 0)),
    up = L.map(z => (X ? X.gain(q => q.n === '버프' && q.id === z.g.n)[0] > 0.005 : 0));
  let b = null;
  for (let k = 0; k < 3 ** L.length; k++) {
    let q = k,
      v = 0;
    const u = [...fx],
      m = L.map((z, i) => {
        const w = (q % 3) + 1;
        q = Math.floor(q / 3);
        if (w & 1) u[0] += z.c;
        if (w & 2) u[1] += z.c;
        v += up[i] && !(w & 1) ? 200 : 0;
        v += w === 3 ? 0 : 1;
        v += !up[i] && w === 1 ? 0.1 : 0;
        return w;
      });
    v += 1000 * [0, 1].reduce((a, i) => a + Math.max(0, u[i] - s.sets[i].t), 0);
    if (!b || v < b.v) b = { v, m };
  }
  const o = {};
  L.forEach((z, i) => {
    if (b.m[i] !== 3) o[z.g.n] = b.m[i];
  });
  return o;
}
const imErr = (e, d) => (e.user ? e.message : d);
// 코드 뒤에 #트리.젬.장비 를 붙이면 그 단계를 고른 것으로 읽는다. 레벨링 가이드가 구간마다 다른 단계를 쓸 때 쓴다
const pbSp = c => {
  const m = String(c)
    .trim()
    .match(/^([A-Za-z0-9_\-+/=\s]+)#(\d+)\.(\w*)\.(\w*)$/);
  return m ? [m[1], m.slice(2)] : [c, null];
};
async function pbXml(c) {
  const [b, q] = pbSp(c),
    x = await pobText(b);
  if (!q) return x;
  const X = new DOMParser().parseFromString(x, 'text/xml'),
    R = X.documentElement,
    set = (t, k, v) => {
      const e = [...R.children].find(e => e.tagName === t);
      if (e && v) {
        if (e.getAttribute(k) !== v) {
          e.setAttribute(k, v);
          return 1;
        }
      }
      return 0;
    };
  const d = set('Tree', 'activeSpec', q[0]) + set('Skills', 'activeSkillSet', q[1]) + set('Items', 'activeItemSet', q[2]);
  if (d) for (const e of [...X.querySelectorAll('Build > PlayerStat')]) e.remove();
  return new XMLSerializer().serializeToString(X);
}
async function loadPob(code, boot) {
  const xml = await pbXml(code);
  await loadKO();
  await loadRN().catch(() => {});
  const M = IP.parse(xml);
  IM = M;
  S.pob = code.trim();
  if (boot && !S.p0) {
    const keep = JSON.stringify(S);
    try {
      await loadPob(code);
    } finally {
      const p0 = S.p0;
      for (const k in S) delete S[k];
      Object.assign(S, JSON.parse(keep), { p0 });
    }
    gen(1);
    form();
    tabs();
    return IM;
  }
  if (boot) {
    pkSet();
    gen(1);
    if (ws2Best(M)) {
      const q = JSON.parse(S.p0);
      q.ws = { ...q.ws, set: S.ws.set, best: S.ws.best, sp: S.ws.sp, sk2: S.ws.sk2, v3: 1 };
      if (q.w3?.on && !S.v3) q.w3 = { ...q.w3, sp: S.w3.sp };
      S.p0 = JSON.stringify(q);
      save();
      gen(1);
    }
    return M;
  }
  Object.assign(S, {
    cls: M.cls,
    asc: M.asc,
    lv: M.lv,
    main: D.G.findIndex(g => g.n === M.main),
    weapon: kbt(M.slots['Weapon 1']),
    uni: 2,
    uw: {},
    boost: [],
    ed: {},
    xu: {},
    ak: [],
    dk: [],
    gm: null,
    gs: {},
    mg: {},
    tb: M.tb || null,
    gq: {},
    sg: null,
    syn: {},
    aa: null,
    ap: {},
    rn: {},
    iv: {},
    sn: {},
    fg: {},
    jw: {},
    gp: null,
    ch: null,
    fl: null,
    jx: [],
    sj: null,
    mt: {},
    tt: {},
    w3: { on: 0 },
    v3: 0,
    only: null,
    hand: 0,
    gy: 0,
    tab: 'chk'
  });
  riOff();
  HS = [];
  for (const k in M.slots) if (M.slots[k].u && !/Swap|Set 3/.test(k)) S.uw[k] = M.slots[k].u.n;
  S.du = IP.hand(M.slots).du ? 1 : 0;
  // 주력이 분명하지 않으면(발동 스킬이 골라져 있을 때) DPS가 가장 높은 내 스킬을 고른다
  if (!M.sure && M.mains.size > 1) {
    let b = null;
    for (const n of [...M.mains].slice(0, 6)) {
      try {
        M.main = n;
        S.main = D.G.findIndex(g => g.n === n);
        S.ws = { on: 0 };
        const q = E.make({ ...S, im: { ...IP.hand(M.slots), two: IP.hand(M.slots, 1) }, imN: M.nodes });
        IP.apply(q, M, {});
        const WU0 = {};
        for (const s of q.E)
          if (S.uw[s.id]) {
            const z = s.uni.find(z => z.u.n === S.uw[s.id]);
            if (z) WU0[s.id] = z.u;
          }
        const x = K.calc(q, { boss: 1, q: 0.75, uni: WU0 }, q.T.order),
          v = x ? x.a.dps : 0;
        if (!b || v > b.v) b = { n, v };
      } catch (e) {
        console.warn(e);
      }
    }
    if (b) {
      M.main = b.n;
      S.main = D.G.findIndex(g => g.n === b.n);
    }
    if (M.g2 && M.act.get(M.g2)?.g.st.includes('Warcry') === false && M.act.get(M.main).set & 2) M.g2 = M.main;
  }
  const set = {};
  for (const [n, a] of M.act) if (!(a.g.sp > 0) && n !== M.main) set[n] = a.set;
  S.ws = M.two ? { on: 1, im: 1, sk2: M.g2 || '', w: kbt(M.slots['Weapon 1 Swap']) || S.weapon, set } : { on: 0 };
  // 세트 3(마스터 앳 암즈)
  if (M.an.includes(50042) && (M.C.length || M.g3 || M.slots['Weapon 1 Set 3'] || M.slots['Weapon 2 Set 3'])) {
    const s3 = {};
    for (const [n, a] of M.act) if (!(a.g.sp > 0) && n !== M.main) s3[n] = a.o3 ? 2 : (a.set & 1) | (a.s3 ? 2 : 0) || 1;
    S.w3 = { on: 1, im: 1, sk2: M.g3 || '', w: kbt(M.slots['Weapon 1 Set 3']) || S.weapon, set: s3, sp: {}, v3: 1 };
  }
  S.boss = pobFoe(M.cfg);
  stg = -1;
  gsel = null;
  uop = null;
  asel = null;
  part = null;
  form();
  gen(1);
  if (ws2Best(M)) gen(1);
  {
    const q = { ...S };
    delete q.pob;
    delete q.p0;
    S.p0 = JSON.stringify(q);
  }
  pkSet();
  gen(1);
  tabs();
  return M;
}
// 빌드를 바꾸는 동안 화면 전체를 덮고 다른 조작을 막는다. 퍼센트는 지난번에 걸린 시간에 맞춰 오르고, 계산이 끝나야 100%가 된다
const swDlg = document.createElement('dialog');
swDlg.id = 'swd';
swDlg.addEventListener('cancel', e => e.preventDefault());
document.body.append(swDlg);
async function swRun(id, f) {
  if (swDlg.open) return;
  const key = 'poe2sw-' + id,
    frame = () => new Promise(ok => requestAnimationFrame(() => setTimeout(ok)));
  let ms = 0;
  try {
    ms = +localStorage.getItem(key);
  } catch (e) {}
  ms ||= performance.getEntriesByType('navigation')[0]?.loadEventEnd || performance.now();
  swDlg.innerHTML = `<b role="status">빌드 변환중</b><span class="swp" aria-hidden="true"><i style="animation-duration:${Math.round(ms)}ms">${Array.from({ length: 100 }, (_, i) => `<u>${i}%</u>`).join('')}</i></span>`;
  swDlg.showModal();
  await frame();
  await frame();
  const t = performance.now();
  try {
    await f();
    while (IM && !ADV) await frame();
    try {
      localStorage.setItem(key, Math.round(performance.now() - t));
    } catch (e) {}
    swDlg.querySelector('.swp').textContent = '100%';
    await frame();
    await frame();
  } finally {
    swDlg.close();
    $(id)?.focus();
  }
}
// 추천 빌드로 바꾸기 전의 캐릭터로 돌아간다
async function im0Go() {
  let q = null;
  try {
    q = JSON.parse(localStorage.getItem('poe2im0') || 'null');
  } catch (e) {}
  if (!q?.pob) {
    delete S.im0;
    head();
    say('불러왔던 캐릭터가 이 브라우저에 없어요. PoB 불러오기로 다시 넣으세요.');
    return;
  }
  const old = [IM, JSON.stringify(S)],
    keep = { lang: S.lang, tab: S.tab };
  try {
    for (const k in S) delete S[k];
    Object.assign(S, JSON.parse(S0), q, keep);
    HS = [];
    RB = null;
    gsel = asel = null;
    IM = null;
    await loadPob(S.pob, 1);
    form();
    tabs();
    $('reimp')?.focus();
  } catch (e) {
    console.error(e);
    for (const k in S) delete S[k];
    Object.assign(S, JSON.parse(old[1]));
    IM = old[0];
    form();
    gen(1);
    say('캐릭터를 다시 열지 못했어요. 지금 보던 빌드는 그대로예요.');
  }
}
// 제목 옆의 고정 단추: 불러온 캐릭터와 추천 빌드 가운데 지금 보는 쪽이 켜진다. 자리와 글자는 바뀌지 않는다
const vSw = () =>
  IM || S.im0
    ? `<span class="vsw" role="group" aria-label="보는 빌드">${[
        ['reimp', 'POB 캐릭터 빌드', !!IM],
        ['unimp', '추천 캐릭터 빌드', !IM]
      ]
        .map(([i, t, on]) => `<button id="${i}" class="${on ? 'on' : ''}" aria-pressed="${on}">${t}</button>`)
        .join('')}</span>`
    : '';
const imNote = () => {
  const W = IM.W,
    L = [];
  if (W.gems.size) L.push(`젬 ${[...W.gems].slice(0, 4).join(', ')}${W.gems.size > 4 ? ` 외 ${W.gems.size - 4}개` : ''}`);
  if (W.items.size) L.push(`고유 ${[...W.items].slice(0, 3).join(', ')}`);
  if (W.nodes) L.push(`패시브 ${W.nodes}개`);
  return [IM.noAsc ? '전직이 없는 빌드라 전직 노드는 비어 있어요.' : '', L.length ? `자료에 없어서 뺀 것: ${esc(L.join(' / '))}` : '']
    .filter(Boolean)
    .join(' ');
};
$('src').addEventListener('click', e => {
  if (e.target.id === 'reimp') {
    if (!IM) swRun('reimp', im0Go);
    return;
  }
  if (e.target.id === 'unimp' && IM) {
    try {
      localStorage.setItem('poe2im0', JSON.stringify(S));
      S.im0 = 1;
    } catch (x) {}
    swRun('unimp', () => {
      S.ws = { on: 0 };
      S.uni = 1;
      S.uw = {};
      gen();
      form();
    });
  }
});
const dlg = $('dlg');
$('imp').onclick = () => {
  $('dlgg').hidden = !GM;
  $('dlgt').value = '';
  $('dlge').textContent = '';
  dlg.showModal();
  $('dlgt').focus();
};
$('dlgx').onclick = () => dlg.close();
$('dlgo').onclick = async () => {
  const b = $('dlgo'),
    v = $('dlgt').value,
    go9 = GM;
  let old = [IM, JSON.stringify(S)];
  if (!v.trim()) {
    $('dlge').textContent = 'PoB 코드를 붙여 넣으세요.';
    return;
  }
  b.disabled = true;
  b.textContent = '불러오는 중…';
  $('dlge').textContent = '';
  if (go9) {
    await tabGo('chk');
    old = [IM, JSON.stringify(S)];
  }
  try {
    delete S.cn;
    await loadPob(v);
    delete S.im0;
    save();
    dlg.close();
    say(
      IM.pm && E.gsk(IM.pm)
        ? `${T(E.gsk(IM.pm), IM.pm)}은(는) 전직·장비 스킬이라 ${gn(r.P.g)}(으)로 계산했어요.`
        : `${title()} 캐릭터를 불러왔어요.`
    );
  } catch (e) {
    if (JSON.stringify(S) !== old[1]) {
      Object.assign(S, JSON.parse(old[1]));
      IM = old[0];
      form();
      gen(1);
    }
    $('dlge').textContent = imErr(e, '이 코드는 처리하지 못했어요. 지금 보던 빌드는 그대로예요.');
    if (!e.user) console.error(e);
  }
  b.disabled = false;
  b.textContent = '불러오기';
};

// PoB 설정의 적을 'PoB 설정 적'에 채운다. 비어 있는 값은 PoB 기본값(ConfigOptions.lua 1996~2160, Data.lua bossStats·misc)
const PFD = {
  Boss: { r: [30, 30, 30, 0], a: 0, ev: 0, pen: 0, dt: 0 },
  Pinnacle: { r: [50, 50, 50, 0], a: 50, ev: 24.909090909090907, pen: 3, dt: 0 },
  Uber: { r: [50, 50, 50, 0], a: 25, ev: 16.571428571428573, pen: 8, dt: -70 }
};
function pobFoe(c = {}) {
  const t = c.enemyIsBoss || 'Pinnacle',
    i = K.FOE.findIndex(f => f.pob);
  if (t === 'None' || !PFD[t] || i < 0) return 0;
  const d = PFD[t],
    f = K.FOE[i],
    n = (k, v) => (typeof c[k] === 'number' ? c[k] : v);
  f.lv = Math.max(82, n('enemyLevel', 82));
  f.r = [n('enemyFireResist', d.r[0]), n('enemyColdResist', d.r[1]), n('enemyLightningResist', d.r[2]), n('enemyChaosResist', d.r[3])];
  f.a = d.a;
  f.ev = d.ev;
  f.A = typeof c.enemyArmour === 'number' ? c.enemyArmour : undefined;
  f.EV = typeof c.enemyEvasion === 'number' ? c.enemyEvasion : undefined;
  f.pen = [n('enemyFirePen', d.pen), n('enemyColdPen', d.pen), n('enemyLightningPen', d.pen), 0];
  f.dt = d.dt;
  return i;
}
