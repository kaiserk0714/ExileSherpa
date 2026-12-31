const $ = i => document.getElementById(i),
  esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const EC = { fire: '#ff7a4a', cold: '#7fd0ff', lightning: '#ffe45e', chaos: '#d58bff', physical: '#e8d5c0' },
  SC = ['', '#ff6f61', '#6fd08c', '#6fb0ff', '#e8e0da'];
const EKK = { fire: '화염', cold: '냉기', lightning: '번개', chaos: '카오스', physical: '물리' },
  EKE = { fire: 'Fire', cold: 'Cold', lightning: 'Lightning', chaos: 'Chaos', physical: 'Physical' };
const WE = {
  bow: 'Bow',
  crossbow: 'Crossbow',
  spear: 'Spear',
  quarterstaff: 'Quarterstaff',
  mace1: 'One Hand Mace',
  mace2: 'Two Hand Mace',
  sword1: 'One Hand Sword',
  sword2: 'Two Hand Sword',
  dagger: 'Dagger',
  talisman: 'Talisman',
  unarmed: 'Unarmed',
  wand: 'Wand',
  staff: 'Staff',
  sceptre: 'Sceptre',
  trap: 'Trap'
};
const SE = {
  무기: 'Weapon',
  화살통: 'Quiver',
  집중구: 'Focus',
  방패: 'Shield',
  버클러: 'Buckler',
  '보조 무기': 'Off-hand Weapon',
  투구: 'Helmet',
  갑옷: 'Body Armour',
  장갑: 'Gloves',
  장화: 'Boots',
  목걸이: 'Amulet',
  '반지 1': 'Ring 1',
  '반지 2': 'Ring 2',
  '반지 3': 'Ring 3',
  '몸에 새긴 룬': 'Body Runes',
  '동전 1': 'Coin 1',
  '동전 2': 'Coin 2',
  허리띠: 'Belt',
  '무기 세트 2': 'Weapon Set 2'
};
let D,
  E,
  K,
  X,
  r,
  gsel = null,
  gtab = 'all',
  asel = null,
  mine = true,
  nf = 0,
  part = null,
  nodes = [],
  S = {
    cls: 0,
    asc: 'Deadeye',
    main: -1,
    style: 'bal',
    lv: 90,
    weapon: '',
    boss: 1,
    q: 0.75,
    uni: 1,
    uw: {},
    boost: [],
    ws: { on: 0 },
    w3: { on: 0 },
    v3: 0,
    tt: {},
    tab: 'asc',
    lang: 'ko'
  },
  shown = 0,
  dl = null,
  REC = {};
const T = (k, e) => (S.lang === 'en' ? e : k || e),
  gn = g => T(g.k, g.n),
  cn = n => T(D.CN[n], n),
  ek = t => T(EKK[t], EKE[t]),
  wn = w => T(E.W[w], WE[w]),
  wnH = (w, h) => (h === 'd' ? `${wn(w)} 쌍수` : h === 's' ? `${wn(w)} + 방패` : wn(w)),
  wHnd = (g, w, P, im) => (im || E.hands(g, w).length ? (P.dual ? 'd' : P.shield ? 's' : '') : ''),
  wVal = v => {
    const [w, h] = v.split(':');
    return [w, h ? (h === 'd' ? 1 : 0) : undefined];
  },
  wOpts = (g, W, w0, P, im) => {
    const c = wHnd(g, w0, P, im),
      v0 = w0 + (c ? ':' + c : ''),
      O = W.flatMap(w => {
        const H = E.hands(g, w);
        return H.length ? H.map(h => [`${w}:${h}`, wnH(w, h)]) : [[w, wn(w)]];
      }),
      i = O.findIndex(z => z[0].split(':')[0] === w0);
    if (!O.some(z => z[0] === v0)) O.splice(i, O[i] && O[i][0] === w0 ? 1 : 0, [v0, wnH(w0, c)]);
    return opts(O, v0);
  },
  sn = s => T(s.name, SE[s.name]),
  bn = b => T(b[1], b[0]),
  rnm = n => {
    // 영어 희귀 이름 "앞말 뒷말"을 게임의 한글 낱말로 바꾼다
    const i = n.indexOf(' '),
      a = D.RW?.[1][n.slice(0, i)],
      b = D.RW?.[2][n.slice(i)];
    return S.lang !== 'en' && i > 0 && a && b ? a + b : n;
  },
  st = i => T(D.S[i][1], D.S[i][0]);
const db = n =>
  'https://poe2db.tw/' +
  (S.lang === 'en' ? 'us/' : 'kr/') +
  encodeURIComponent(n.replace(/ /g, '_').replace(/'/g, '')).replace(/%2C/g, ',');
const line = i => esc(st(i)),
  link = (n, k) => `<a href="${esc(db(n))}" target="_blank" rel="noopener">${esc(k || n)}</a>`,
  gl = g => link(g.n, gn(g)).replace('<a ', `<a data-gt="${esc(g.n)}" `) + (g.ut && !gcOk(g) ? gcTri() : '');
// 장비·전직이 주는 스킬 가운데 효과를 계산하는 것. 나머지는 노란 세모 느낌표로 '계산 안 함'을 표시한다
// 버프: 앱의 GLX(생존·저항·속도)와 엔진 BUFF(피해). 피해: 장비 스킬 자료(D.GS)에 피해 부분이 있으면 DPS 화면의 1회 피해로 보여 준다
const GCALC = new Set([
    'Purity of Fire',
    'Purity of Ice',
    'Purity of Lightning',
    'Impurity',
    'Discipline',
    'Transience',
    'Warmth',
    'Unbound Avatar',
    'Pinnacle of Power',
    'Parry',
    'Sigil of Power',
    'Demon Form',
    'Pyromantic Pact',
    'Oaksworn Flame',
    'Blessing of Lunaris',
    'Archon of Chayula',
    'Align Fate'
  ]),
  gcOk = g => !g?.ut || GCALC.has(g.n) || !!D.GS?.[g.n]?.c?.p?.some(p => p.bm || Object.keys(p.d || {}).length || Object.keys(p.dot || {}).length),
  gcTri = () =>
    `<svg class="tri t1 gc-tri" viewBox="0 0 20 18" role="img" aria-label="${'계산 안 함'}"><title>${'효과를 계산하지 않는 스킬이에요. DPS·생존에 안 들어가요'}</title><path d="M10 1 19 17H1Z"/><path class="bang" d="M10 6.5v5M10 13.4v1.4"/></svg>`;
const elOf = g => {
  const t = g.g.split(', ').find(x => EC[x.toLowerCase()]);
  return t ? t.toLowerCase() : 'physical';
};
let sayT = 0;
const say = m => {
  $('msg').textContent = m;
  clearTimeout(sayT);
  if (m)
    sayT = setTimeout(() => {
      if ($('msg').textContent === m && !$('msg').children.length) $('msg').textContent = '';
    }, 7000);
};
const S0 = JSON.stringify(S);
// 저장된 빌드가 없으면 샘플 빌드 없이 새로 만들기(직업 고르기)로 시작한다
let NOB = 0,
  NWD = 0;
try {
  const q0 = JSON.parse(localStorage.getItem('poe2gen') || '{}');
  NOB = !('cls' in q0);
  Object.assign(S, q0);
  // 빌드 보기에는 추천 장비가 없으므로 저장된 장비 기록을 모두 지운다
  S.ri = {};
  if (S.ws?.r) S.ws = { ...S.ws, r: {}, u: Object.fromEntries(Object.entries(S.ws.u || {}).filter(([, v]) => v !== '@r')) };
} catch (e) {}
// 레벨링 가이드 화면(GM)에서는 S가 고른 구간의 빌드다. 원래 빌드는 poe2gen에 그대로 남고, 구간은 poe2guide2에 저장한다(26c-guide.js)
const gyUd = (d, p) => {
  if (!Array.isArray(d) || !Array.isArray(d[0])) return Array.isArray(d) ? d : [];
  const x = new Set(d[1] || []);
  return [...p.filter(i => !x.has(i)), ...d[0]];
};
function gyOpen(o) {
  let p = [],
    q = [],
    x = [];
  if (!o || !Array.isArray(o.sg)) return null;
  const P0 = Array.isArray(o.P) ? o.P : [],
    P = P0.map(p => {
      const m = typeof p === 'string' && p.match(/^\^(\d+)(#[\w.]*)$/);
      return m ? String(P0[+m[1]] || '').split('#')[0] + m[2] : p;
    });
  return {
    ...o,
    P,
    sg: o.sg.map(s => {
      if (!s) return s;
      s = { ...s };
      if (s.st?.gp?.d) {
        const gp = { ...s.st.gp };
        gp.n = p = gyUd(gp.d, p);
        delete gp.d;
        s.st = { ...s.st, gp };
      }
      if (s.st?.ed?.nd) {
        const ed = { ...s.st.ed };
        ed.nx = x = gyUd(ed.nd, x);
        delete ed.nd;
        s.st = { ...s.st, ed };
      }
      if (s.sm) {
        s.sm = { ...s.sm, ps: (q = gyUd(s.sm.ps, q)) };
      }
      return s;
    })
  };
}
let BVM = null,
  BVX = 0,
  GM = 0,
  gyE = 0,
  gyV = 0,
  gyB = 0;
const GTB = { gchk: 'chk', gdps: 'dps', gdef: 'def', gasc: 'asc', gtree: 'tree', ggem: 'gem', ggear: 'gear', gws: 'ws' },
  GTI = { chk: 'gchk', dps: 'gdps', def: 'gdef', asc: 'gasc', tree: 'gtree', gem: 'ggem', gear: 'ggear', ws: 'gws' },
  gyRaw = (g, st) => {
    const f = v => (typeof v === 'number' ? g.P[v] || '' : v || '');
    const q = { ...st, pob: f(st.pob) };
    if (st.p0 !== undefined) q.p0 = f(st.p0);
    return q;
  },
  curT = () => (GM && GTI[S.tab]) || S.tab;
// 첫 페이지에서 들어오면 마지막 위치를 버리고 전직 화면에서 시작한다. 새로고침은 그대로 둔다
let fromHome = false;
try {
  const r = new URL(document.referrer);
  fromHome = performance.getEntriesByType('navigation')[0].type === 'navigate' && r.host === location.host && /^\/(index\.html)?$/.test(r.pathname);
} catch (e) {}
if (fromHome)
  try {
    S.tab = 'asc';
    localStorage.setItem('poe2gen', JSON.stringify({ ...JSON.parse(localStorage.getItem('poe2gen') || '{}'), tab: 'asc' }));
    const q = JSON.parse(localStorage.getItem('poe2guide2') || 'null');
    if (q) localStorage.setItem('poe2guide2', JSON.stringify({ ...q, on: '' }));
  } catch (e) {}
try {
  const q = JSON.parse(localStorage.getItem('poe2guide2') || 'null'),
    g = q && q.on && !S.nw && !NOB && gyOpen(q.L[q.i]),
    s = g && g.sg[q.q];
  if (s) {
    GM = 1;
    gyV = q.v ? 1 : 0;
    if (s.st) {
      const b = JSON.stringify(S);
      for (const k in S) delete S[k];
      Object.assign(S, JSON.parse(S0), gyRaw(g, s.st));
      gyB = 1;
    } else gyE = 1;
    S.tab = q.on;
  }
} catch (e) {
  GM = gyE = 0;
}
S.lang = window.LG || 'ko';
if (!self.claude?.use && location.protocol.startsWith('http') && self === top)
  dl = {
    save: async ({ filename, data }) => {
      const u = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], { type: 'application/zip' })),
        l = document.createElement('a');
      l.href = u;
      l.download = filename;
      document.body.append(l);
      l.click();
      l.remove();
      setTimeout(() => URL.revokeObjectURL(u), 5000);
    }
  };
if (self.claude?.use)
  claude
    .use('downloads')
    .then(x => (dl = x))
    .catch(() => {});

// exilesherpa.com/poe2로 열었을 때만 로고가 첫 화면으로 간다
if (/^\/poe2\b/.test(location.pathname) && self === top) {
  $('hm').href = '/';
  $('hm').title = '첫 화면으로';
}
// 고유 원문은 내보낼 때만 쓰므로 화면이 뜬 뒤에 받는다
let URP = null;
const loadUR = () =>
  (URP ||= fetch(AT + 'uraw.json')
    .then(q => {
      if (!q.ok) throw 0;
      return q.json();
    })
    .then(L => {
      D.U.forEach((u, i) => {
        u.raw = L[i];
      });
    })
    .catch(() => {
      URP = null;
    }));
// data.json의 압축을 푼 크기. 빌드 때 stamp.py가 채운다
const DATA_SIZE = +'__DATA_SIZE__';
// 계산해 둔 추천 빌드(made)와 점검 결과(adv)를 브라우저에 남긴다. 계산 코드나 자료가 바뀌면 sig가 달라져 버린다
const DURL = AT + 'data.json';
const keepSig = all =>
  [...document.scripts]
    .map(s => s.src.split('/').pop())
    .filter(s => /^(engine|calc|sets|resist|roles|advise|spirit|def)\.js/.test(s) || (all && /^(app|import)/.test(s)))
    .join() +
  DURL +
  E.opt.rate;
const keepDb = () =>
  new Promise((ok, no) => {
    const q = indexedDB.open('poe2keep', 1);
    q.onupgradeneeded = () => q.result.createObjectStore('kv');
    q.onsuccess = () => ok(q.result);
    q.onerror = q.onblocked = no;
  });
const keepGet = async (id, all) => {
  try {
    const db = await keepDb(),
      v = await new Promise((ok, no) => {
        const q = db.transaction('kv').objectStore('kv').get(id);
        q.onsuccess = () => ok(q.result);
        q.onerror = no;
      });
    db.close();
    return v?.sig === keepSig(all) ? JSON.parse(v.v) : [];
  } catch (e) {
    return [];
  }
};
const keepT = {};
const keepPut = (id, all, f) => {
  clearTimeout(keepT[id]);
  keepT[id] = setTimeout(
    () =>
      (window.requestIdleCallback || setTimeout)(async () => {
        try {
          const v = JSON.stringify(f()),
            db = await keepDb();
          db.transaction('kv', 'readwrite').objectStore('kv').put({ sig: keepSig(all), v }, id);
          db.close();
        } catch (e) {}
      }),
    1500
  );
};
async function boot() {
  // 게임 패치·자료 날짜는 빌드 때 채워서 자료를 받기 전부터 같은 자리에 보인다
  $('ver').innerHTML = `게임 패치 ${'__PATCH__'}<br>자료 ${'__DATE__'}`;
  const early = Promise.all([loadRF().catch(() => {}), loadJD().catch(() => {})]),
    pre = fetch(AT + 'made.json')
      .then(q => q.json())
      .catch(() => []);
  try {
    const res = await fetch(DURL);
    if (!res.ok) throw 0;
    const rd = res.body.getReader(),
      ch = [];
    let n = 0;
    for (;;) {
      const { done, value } = await rd.read();
      if (done) break;
      ch.push(value);
      n += value.length;
      $('load').textContent = `데이터 로딩 중 ${Math.min(100, Math.floor((n * 100) / DATA_SIZE))}%`;
    }
    D = JSON.parse(await new Blob(ch).text())[0];
    // 전직·장비가 주는 스킬(gr)은 D.G 뒤에 붙인다. 젬 목록에는 D.G0만 쓴다
    D.G0 = D.G;
    D.G = [...D.G, ...(D.GR || [])];
    // 계산 자료가 없는 부여 스킬(광휘, 온기 같은 유지형·버프)도 빌드에 넣을 수 있게 빈 계산 자료로 붙인다. DPS·생존 계산에는 안 들어간다
    {
      const kz = t => String(t).toLowerCase().replace(/[^a-z0-9]/g, ''),
        had = new Set(D.G.map(g => kz(g.n))),
        R9 = /^Grants Skill: (?:Level \(?[\d-]+\)? )?(.+)$/,
        nk = t => String(t || '').replace(/^스킬 부여: (?:레벨 \(?[\d-]+\)? |\(?[\d-]+\)?레벨 )?/, ''),
        M = new Map(),
        put = (i, k, v) => {
          const m = R9.exec(D.S[i]?.[0] || '');
          if (!m || had.has(kz(m[1]))) return;
          const z = M.get(m[1]) || { n: m[1], k: nk(D.S[i][1]) || m[1], gr: {} };
          (z.gr[k] = z.gr[k] || []).includes(v) || z.gr[k].push(v);
          M.set(m[1], z);
        };
      for (const u of D.U) for (const i of u.m) put(i, 'u', u.n);
      for (const L of Object.values(D.A || {})) for (const n of L) for (const i of n[6] || []) put(i, 'a', n[0]);
      const dm = c => !!c?.p?.some(p => p.bm || Object.keys(p.d || {}).length || Object.keys(p.dot || {}).length);
      D.GU = [...M.values()].map(z => {
        const G = D.GS?.[z.n],
          ok = dm(G?.c);
        return {
          n: z.n,
          k: z.k,
          id: 'Granted/' + z.n,
          ty: ok ? (G.st.includes('Attack') ? 'Attack' : G.st.includes('Spell') ? 'Spell' : 'Buff') : 'Buff',
          g: (ok && G.g) || '',
          w: '',
          r: [0, 0, 0],
          T: 1,
          st: ok ? [...G.st] : ['Buff', 'Persistent'],
          mt: [],
          d: G?.d || '',
          sp: 0,
          cs: 0,
          cc: 0,
          v: '',
          e: '',
          c: ok ? JSON.parse(JSON.stringify(G.c)) : { ct: 0, as: 0, aa: 0, cd: 0, us: 1, p: [] },
          gr: z.gr,
          ut: 1
        };
      });
      D.GR = [...(D.GR || []), ...D.GU];
      D.G = [...D.G, ...D.GU];
    }
  } catch (e) {
    $('load').textContent = '데이터를 불러오지 못했어요. 새로고침해 주세요.';
    return;
  }
  E = makeEngine(D, D.ASC, D.SPI);
  K = makeCalc(D, E);
  DFN = K.dfn = makeDef(D, E);
  E.opt.pickSup = K.pickSup;
  E.opt.nodeVal = K.nodeVal;
  E.opt.objective = K.objective;
  K.surv = makeSurv(DFN);
  E.opt.rate = r => {
    const L = r.T.order;
    r.at3 = DFN(r, L, {}, null);
    const x = K.calc(r, { boss: 1, q: 0.75, uni: 0 }, L);
    return x && [K.mix(x.a.dps, x.b.dps, 0.4), K.surv.run(r, L)];
  };
  /* 추천 빌드는 켜 둔 조건이나 앞서 본 캐릭터의 설정과 상관없이 늘 같게 만든다 */ {
    const mk = E.make;
    E.make = o => {
      const on = { ...K.ON };
      for (const k in K.ON) delete K.ON[k];
      try {
        return mk(o);
      } finally {
        Object.assign(K.ON, on);
      }
    };
  }
  $('load').hidden = $('skel').hidden = true;
  $('form').hidden = $('main').hidden = false;
  if (!D.C[S.cls]?.as_.some(a => a[0] === S.asc) || !D.G[S.main] || !E.isMain(D.G[S.main])) {
    S.cls = 0;
    S.asc = 'Deadeye';
    S.main = D.G.findIndex(g => g.n === 'Lightning Arrow');
  }
  if (!K.FOE[S.boss]) S.boss = 1;
  S.q = Math.max(0.3, Math.min(1, +S.q || 0.75));
  if (!S.uw) S.uw = {};
  if (!S.ws) S.ws = { on: 0 };
  ZZ = makeSets(D, E, K);
  RR0 = makeRes(D, E);
  RO_ = makeRoles(D, E);
  AV = makeAdvise(D, E, K, ZZ, RO_);
  SPR = makeSpirit(D, E);
  await early;
  // 저장해 둔 빌드 변환 결과는 풀어 넣는 데 시간이 걸려서, 빌드를 계산할 때 넣는다
  const madeP = Promise.all([pre, keepGet('made'), S.pob ? keepGet('adv', 1) : null]);
  const madeGo = async () => {
    const [p0, m0, a0] = await madeP;
    for (const L of [p0, m0])
      try {
        E.madeIn(L);
      } catch (e) {
        console.warn(e);
      }
    E.onMade = () => keepPut('made', 0, E.madeOut);
    if (a0) ADK = new Map(a0);
  };
  if (Object.keys(S.iv || {}).length || S.pob) await loadUR();
  if (Object.keys(S.rn || {}).length) await loadRN().catch(() => {});
  if (/[?&]news\b/.test(location.search)) {
    S.tab = 'news';
    history.replaceState(history.state, '', location.pathname + location.hash);
  }
  tabs();
  form();
  const bootB = async () => {
  await madeGo();
  if (S.pob) {
    const c = S.pob;
    await loadPob(c, 1)
      .catch(() => {
        S.pob = '';
        form();
        gen();
      })
      .then(gyReady);
  } else if (NOB && !GM) nwGo();
  else if (S.nw) nwUp();
  else {
    if (Object.values(S.ri || {}).some(z => z.on) || GM || S.sj || [S.jw, S.jx, S.ws.r, S.tt, S.w3?.r].some(z => Object.keys(z || {}).length))
      await loadKO().catch(() => {});
    gen(1);
    gyReady();
  }
  };
  await bdBoot();
  if (bdOn && hdLoad()) {
    bootLater = bootB;
    scLoad();
  } // 게시판으로 시작하면 위쪽 줄은 저장된 것으로 그리고, 빌드 계산은 빌드 메뉴를 누를 때 한다
  else await bootB();
  loadUR();
}
// 위쪽 캐릭터 줄을 빌드 내용과 사이트 버전으로 만든 이름표와 함께 이 PC에만 저장한다
let bootLater = null;
const bootRun = () => {
  const f = bootLater;
  bootLater = null;
  return f ? f() : Promise.resolve();
};
const hdTag = () => {
  let h = 0x811c9dc5;
  // 들어올 때 읽는 것과 같은 값(저장된 빌드)으로 만든다
  let g = {};
  try {
    g = JSON.parse(localStorage.getItem(GM ? 'poe2guide2' : 'poe2gen') || '{}');
  } catch (e) {}
  const s = JSON.stringify({ ...g, tab: 0, dm: 0, spf: 0 }) + (document.querySelector('script[src*="app.js"]')?.src || '');
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36);
};
const hdSave = () => {
  try {
    localStorage.setItem('poe2hd', JSON.stringify({ k: hdTag(), h: ['ttl', 'src', 'big'].map(i => $(i).innerHTML) }));
  } catch (e) {}
};
const hdLoad = () => {
  try {
    const o = JSON.parse(localStorage.getItem('poe2hd') || 'null');
    if (!o || o.k !== hdTag()) return false;
    ['ttl', 'src', 'big'].forEach((i, n) => ($(i).innerHTML = o.h[n]));
    $('big').classList.toggle('hds', !!o.h[2]);
    return true;
  } catch (e) {
    return false;
  }
};
const save = () => {
  if (BVX) return;
  if (GM) {
    gyPut();
    return;
  }
  try {
    localStorage.setItem('poe2gen', JSON.stringify(S));
  } catch (e) {}
};
const TGP = { asc: '빌드 보기', gin: '가이드 제작', help: '도움말' },
  TABS = [
    ['news', '패치 노트'],
    ['asc', '전직'],
    ['tree', '패시브'],
    ['gem', '스킬'],
    ['gear', '장비'],
    ['ws', '무기 세트'],
    ['dps', 'DPS 분석'],
    ['def', '생존 분석'],
    ['chk', '빌드 분석'],
    ['gin', '가이드 설명'],
    ['gasc', '전직'],
    ['gtree', '패시브'],
    ['ggem', '스킬'],
    ['ggear', '장비'],
    ['gws', '무기 세트'],
    ['gq', '필수 퀘스트'],
    ['gdps', 'DPS 분석'],
    ['gdef', '생존 분석'],
    ['gchk', '빌드 분석'],
    ['lvl', '다음 목표'],
    ['help', '사용방법']
  ];
