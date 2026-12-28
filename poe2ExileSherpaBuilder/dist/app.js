{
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
  st = i => T(D.S[i][1], D.S[i][0]);
const db = n =>
  'https://poe2db.tw/' +
  (S.lang === 'en' ? 'us/' : 'kr/') +
  encodeURIComponent(n.replace(/ /g, '_').replace(/'/g, '')).replace(/%2C/g, ',');
const line = i => esc(st(i)),
  link = (n, k) => `<a href="${esc(db(n))}" target="_blank" rel="noopener">${esc(k || n)}</a>`,
  gl = g => link(g.n, gn(g)).replace('<a ', `<a data-gt="${esc(g.n)}" `);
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
try {
  Object.assign(S, JSON.parse(localStorage.getItem('poe2gen') || '{}'));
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
let GM = 0,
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
    g = q && q.on && !S.nw && gyOpen(q.L[q.i]),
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
  (URP ||= fetch(AT + 'uraw.json?v=273a4793')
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
const DATA_SIZE = +'2715794';
async function boot() {
  // 게임 패치·자료 날짜는 빌드 때 채워서 자료를 받기 전부터 같은 자리에 보인다
  $('ver').innerHTML = `게임 패치 ${'1.0.1'}<br>자료 ${'2026-12-24'}`;
  const early = Promise.all([loadRF().catch(() => {}), loadJD().catch(() => {})]);
  try {
    const res = await fetch(AT + 'data.json?v=2417299a');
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
  if (Object.keys(S.iv || {}).length || S.pob) await loadUR();
  if (Object.keys(S.rn || {}).length) await loadRN().catch(() => {});
  if (/[?&]news\b/.test(location.search)) {
    S.tab = 'news';
    history.replaceState(null, '', location.pathname + location.hash);
  }
  tabs();
  form();
  bdBoot();
  if (S.pob) {
    const c = S.pob;
    loadPob(c, 1)
      .catch(() => {
        S.pob = '';
        form();
        gen();
      })
      .then(gyReady);
  } else if (S.nw) nwUp();
  else {
    if (Object.values(S.ri || {}).some(z => z.on) || GM || S.sj || [S.jw, S.jx, S.ws.r, S.tt, S.w3?.r].some(z => Object.keys(z || {}).length))
      await loadKO().catch(() => {});
    gen(1);
    gyReady();
  }
  loadUR();
}
const save = () => {
  if (GM) {
    gyPut();
    return;
  }
  try {
    localStorage.setItem('poe2gen', JSON.stringify(S));
  } catch (e) {}
};
const TGP = { asc: '빌드 보기', gin: '레벨링 가이드', help: '도움말' },
  TABS = [
    ['news', '패치 노트'],
    ['asc', '전직'],
    ['tree', '패시브'],
    ['gem', '스킬'],
    ['gear', '장비'],
    ['ws', '무기 세트'],
    ['dps', 'DPS 분석'],
    ['def', '생존 분석'],
    ['chk', '최종 분석'],
    ['gin', '가이드 설명'],
    ['gasc', '전직'],
    ['gtree', '패시브'],
    ['ggem', '스킬'],
    ['ggear', '장비'],
    ['gws', '무기 세트'],
    ['gq', '필수 퀘스트'],
    ['gdps', 'DPS 분석'],
    ['gdef', '생존 분석'],
    ['gchk', '최종 분석'],
    ['lvl', '다음 목표'],
    ['help', '사용방법']
  ];
// 왼쪽 메뉴: 묶음 이름을 누르면 펼치고 접는다. 다른 곳에서 탭으로 이동하면 그 묶음은 자동으로 펼친다
let MG = null,
  mgL = '';
const mgOf = t => {
    if (t === 'news') return t; // 묶음 밖의 단독 메뉴
    let k = 'asc';
    for (const [i] of TABS) {
      if (TGP[i]) k = i;
      if (i === t) return k;
    }
    return k;
  },
  mgS = () => {
    try {
      localStorage.setItem('poe2menu', JSON.stringify(MG));
    } catch (e) {}
  };
function mgUp() {
  if (!MG) {
    try {
      MG = JSON.parse(localStorage.getItem('poe2menu') || 'null');
    } catch (e) {}
    if (!MG || typeof MG !== 'object') MG = {};
    if (MG.asc === undefined && MG.chk !== undefined) MG.asc = MG.chk;
    if (MG.gin === undefined && MG.gasc !== undefined) MG.gin = MG.gasc;
  }
  const c = mgOf(curT());
  if (c !== mgL) {
    // 게시판에서 새로고침한 때는 접어 둔 묶음을 펼치지 않는다
    const open = mgL || !/^#b=/.test(location.hash);
    mgL = c;
    if (open) {
      MG = { [c]: 1 };
      bdOpen.cm = bdOpen.sp = 0;
      bdMenu();
    }
    mgS();
  }
  for (const k in TGP) {
    const h = $('m-' + k),
      n = TABS.filter(t => mgOf(t[0]) === k && t[0] !== 'chk' && !GM && !gyOn(t[0])).flatMap(t => advOf(t[0])),
      red = n.filter(w => w.lv === 2).length;
    h.setAttribute('aria-expanded', !!MG[k]);
    h.parentNode.classList.toggle('cl', !MG[k]);
    h.classList.toggle('cur', k === c);
    h.querySelector('.mw').innerHTML =
      !MG[k] && n.length
        ? `${tri(red ? 2 : 1, `경고 ${red || n.length}개`)}<small class="tc${red ? '' : ' y'}">${red || n.length}</small>`
        : '';
  }
}
$('tabs').addEventListener('click', e => {
  const b = e.target.closest('[data-mg]');
  if (!b) return;
  const k = b.dataset.mg;
  MG = MG[k] ? {} : { [k]: 1 };
  bdOpen.cm = bdOpen.sp = 0;
  bdMenu();
  mgS();
  mgUp();
});
function tabs() {
  if (S.tab === 'spi') S.tab = 'gem';
  if (GM && !GTI[S.tab] && !['gin', 'gq', 'help', 'news'].includes(S.tab)) S.tab = 'asc';
  if (!TABS.some(t => t[0] === S.tab)) S.tab = 'asc';
  const tb = ([i, t], c = '') =>
    `<button role="tab"${c} id="b-${i}" aria-controls="t-${i}" aria-selected="${curT() === i || curT() === { gem: 'ws', ggem: 'gws' }[i]}" data-v="${i}">${t}</button>`;
  $('tabs').innerHTML =
    tb(TABS[0], ' class="solo"') +
    Object.keys(TGP)
      .map((k, n, A) => {
        const s = TABS.findIndex(t => t[0] === k),
          e = A[n + 1] ? TABS.findIndex(t => t[0] === A[n + 1]) : TABS.length;
        return `<div class="ng" role="presentation"><button type="button" class="tgp" id="m-${k}" data-mg="${k}" aria-expanded="true"><span>${TGP[k]}</span><i class="mw"></i><i class="ch" aria-hidden="true"></i></button>${TABS.slice(
          s,
          e
        )
          .filter(([i]) => i !== 'ws' && i !== 'gws')
          .map(t => tb(t))
          .join('')}</div>`;
      })
      .join('');
  if (typeof bdMenu === 'function') bdMenu();
  for (const [i] of TABS) $('t-' + i).hidden = S.tab !== i;
  if (r) {
    lvl();
    rDraw();
  }
  marks();
  guide();
  news();
  {
    const B = $('tabs'),
      b = $('b-' + curT().replace('ws', 'gem'));
    if (b && B.scrollWidth > B.clientWidth) B.scrollLeft = b.offsetLeft - B.offsetLeft - (B.clientWidth - b.offsetWidth) / 2;
  }
  if (S.tab === 'tree' && r) {
    size();
    if (!vw.ok) fit();
    paint();
  }
  if (S.tab === 'gem') gems();
}
const chip = (on, v, t) => `<button class="btn${on ? ' on' : ''}" data-v="${esc(v)}" aria-pressed="${!!on}">${esc(t)}</button>`;
const opts = (o, v) =>
  o
    .map(
      z => `<option value="${esc(z[0])}"${String(z[0]) === String(v) ? ' selected' : ''}${z[2] ? ' disabled' : ''}>${esc(z[1])}</option>`
    )
    .join('');
// ---- 언어 메뉴: PC에서는 국기만 나오는 목록을 쓴다. 실제 값은 숨긴 select#lang이 갖는다. 이름은 화면 읽기용 alt
const LGF = { ko: 'kr', en: 'gb' },
  lgImg = o => `<img src="${AT}flag-${LGF[o.value]}.svg" width="24" height="16" alt="${esc(o.text)}">`,
  lgOpen = (on, back) => {
    $('lgl').hidden = !on;
    $('lgb').setAttribute('aria-expanded', !!on);
    if (on) $('lgl').querySelector('[aria-selected=true]').focus();
    else if (back) $('lgb').focus();
  },
  lgDraw = () => {
    const s = $('lang'),
      now = s.selectedOptions[0];
    $('lgb').innerHTML = lgImg(now) + '<span aria-hidden="true">▾</span>';
    $('lgb').setAttribute('aria-label', `${$('lgn').textContent}: ${now.text}`);
    $('lgl').innerHTML = [...s.options].map(o => `<button role="option" tabindex="-1" data-lg="${o.value}" aria-selected="${o === now}">${lgImg(o)}</button>`).join('');
  };
$('lgb').onclick = () => lgOpen($('lgl').hidden);
$('lgn').onclick = () => $('lgb').focus();
$('lgl').onclick = e => {
  const b = e.target.closest('[data-lg]');
  if (!b) return;
  lgOpen(false, true);
  if (b.dataset.lg === $('lang').value) return;
  $('lang').value = b.dataset.lg;
  $('lang').dispatchEvent(new Event('change'));
};
$('lgw').addEventListener('keydown', e => {
  const L = [...$('lgl').children],
    open = !$('lgl').hidden,
    step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
  if (e.target === $('lang')) return;
  if (!open) {
    if (!step) return;
    lgOpen(true);
  } else if (e.key === 'Escape') {
    e.stopPropagation();
    lgOpen(false, true);
  } else if (e.key === 'Tab') {
    lgOpen(false, true);
    return;
  } else if (step) L[(L.indexOf(document.activeElement) + step + L.length) % L.length].focus();
  else if (e.key === 'Home') L[0].focus();
  else if (e.key === 'End') L[L.length - 1].focus();
  else return;
  e.preventDefault();
});
document.addEventListener('click', e => {
  if (!$('lgl').hidden && !e.target.closest('#lgw')) lgOpen(false);
});
// 레벨링 가이드에서는 구간 끝 레벨보다 높은 것을 못 넣는다
const lvOk = n => !GM || (n || 1) <= S.lv,
  lvSay = (t, n) => say(`${t}: ${n}레벨부터 쓸 수 있어요. 이 구간은 ${S.lv}레벨까지예요.`);
function form() {
  form0();
  nwUp();
  nmUp();
}
// 가이드에서 주력 스킬을 아직 안 고른 구간(S.nm). 계산용 스킬은 숨어 있고 화면에는 안 보인다
function nmUp() {
  const n = !!(GM && S.nm);
  document.body.classList.toggle('gynm', n);
  if (!n || S.nw) return;
  $('skb').innerHTML = '<span class="gr">주력 스킬 고르기</span>';
  $('wep').innerHTML = '<option>주력 스킬에 따라 정해져요</option>';
  $('wep').disabled = true;
}
function form0() {
  const ord = ['Warrior', 'Duelist', 'Mercenary', 'Ranger', 'Huntress', 'Shadow', 'Monk', 'Witch', 'Sorceress', 'Druid'],
    g = D.G[S.main];
  $('cls').innerHTML = opts(
    ord.map(n => [D.C.findIndex(c => c.n === n), cn(n)]),
    S.cls
  );
  $('asc').innerHTML = opts(
    D.C[S.cls].as_.map(a => [a[0], cn(a[0])]),
    S.asc
  );
  $('sty').value = S.style;
  $('lang').value = S.lang;
  lgDraw();
  const W = [...E.weaponsFor(g, D.C[S.cls].n, S.asc)];
  if ((IM || (S.weapon && !E.needW(g))) && S.weapon && !W.includes(S.weapon)) W.push(S.weapon);
  if (!W.includes(S.weapon)) S.weapon = W[0];
  {
    const h = IM ? { ...IP.hand(IM.slots), ...wpHnd() } : null,
      H = E.hands(g, S.weapon),
      d = h ? h.du : H.length > 1 ? !!S.du : H[0] === 'd';
    $('wep').innerHTML = wOpts(g, W, S.weapon, { dual: d, shield: h ? h.sh : !d }, !!IM);
  }
  $('skb').innerHTML = `<span class="gr">${esc(gn(g))}</span><small style="color:${EC[elOf(g)]}">${ek(elOf(g))}</small>`;
  lvSet();
  }
const users = n => {
  const z = D.J?.a[S.asc]?.[n];
  return z && n ? z.n : 0;
};
function list() {
  const q = $('skq').value.trim().toLowerCase().replace(/\s/g, ''),
    cls = D.C[S.cls].n,
    home = E.HOME[cls],
    A = [],
    B = [],
    C = [],
    R = [],
    Z = [];
  D.G.forEach((g, i) => {
    if (!E.isMain(g) || (g.gr && g !== r?.P.g && !grOn(g)) || (q && !(g.k.replace(/\s/g, '') + ' ' + g.n.toLowerCase().replace(/\s/g, '') + ' ' + EKK[elOf(g)]).includes(q)))
      return;
    const w = E.weaponsFor(g, cls, S.asc),
      u = users(g.n);
    (g.gr ? R : GM && gemLv(g) > S.lv ? Z : u >= E.MINN ? C : home.includes(w[0]) ? A : B).push([g, i, w, u]);
  });
  const f = L =>
    L.sort((a, b) => b[3] - a[3] || gn(a[0]).localeCompare(gn(b[0]), 'ko'))
      .map(
        ([g, i, w, u]) =>
          `<button data-v="${i}"${lvOk(gemLv(g)) ? '' : ' disabled'} class="${i === S.main && !S.nw && !S.nm ? 'on' : ''}"><span class="gr">${esc(gn(g))}</span><small class="el" style="--e:${EC[elOf(g)]}">${ek(elOf(g))}</small><small class="dim wp">${GM && gemLv(g) > S.lv ? `${gemLv(g)}레벨부터` : u >= E.MINN ? `${u.toLocaleString()}명 사용` : w.length > 3 ? '무기 자유' : w.map(wn).join(', ')}</small></button>`
      )
      .join('');
  $('skl').innerHTML =
    (R.length ? '<p>전직·장비 스킬</p>' + f(R) : '') +
      (C.length ? `<p>${cn(S.asc)} 추천 스킬</p>` + f(C) : '') +
      (A.length ? `<p>${cn(cls)} 무기에 맞는 스킬</p>` + f(A) : '') +
      (B.length ? '<p>다른 스킬</p>' + f(B) : '') +
      (Z.length ? '<p>이 구간 레벨에는 아직 못 쓰는 스킬</p>' + f(Z.sort((a, b) => gemLv(a[0]) - gemLv(b[0]))) : '') ||
    '<p>검색 결과가 없어요.</p>';
  const on = $('skl').querySelector('.on');
  $('skl').scrollTop = on && !q ? on.offsetTop - 90 : 0;
}
const title = () => (GM && S.nm ? cn(S.asc) : `${cn(S.asc)} ${gn(r.P.g)}`);
// 초기화: 저장함, 주얼 보관함, 거래소 설정, 언어만 남기고 직업부터 다시 고른다. S.nw = 지금 고를 단계(1 직업, 2 전직, 3 주력 스킬)
function nwUp() {
  const n = S.nw || 0;
  document.body.classList.toggle('nw', !!n);
  $('nwb').hidden = !n;
  for (const i of ['wep', 'sty', 'lv']) $(i).disabled = !!n;
  $('asc').disabled = n === 1;
  $('skb').disabled = n === 1 || n === 2;
  if (!n) return;
  const ph = (id, t) => {
    $(id).querySelector('option[value=""]')?.remove();
    $(id).insertAdjacentHTML('afterbegin', `<option value="" selected disabled>${t}</option>`);
    $(id).value = '';
  };
  if (n === 1) ph('cls', '직업 고르기');
  if (n < 3) ph('asc', n === 1 ? '직업부터 고르세요' : '전직 고르기');
  $('skb').innerHTML = `<span class="gr">${n === 3 ? '주력 스킬 고르기' : '전직부터 고르세요'}</span>`;
  const P = [
    ['직업', cn(D.C[S.cls].n)],
    ['전직', cn(S.asc)],
    ['주력 스킬', '']
  ];
  $('nwl').innerHTML = P.map(
    ([t, v], i) =>
      `<li class="${i + 1 < n ? 'dn1' : i + 1 === n ? 'now' : ''}"${i + 1 === n ? ' aria-current="step"' : ''}><b>${t}</b><span>${i + 1 < n ? esc(v) : i + 1 === n ? '위에서 고르세요' : ''}</span></li>`
  ).join('');
}
function nwGo() {
  GM = gyE = 0;
  const keep = { lang: S.lang, tr: S.tr };
  dropIM();
  for (const k in S) delete S[k];
  Object.assign(S, JSON.parse(S0), keep, { cls: D.C.findIndex(c => c.n === 'Warrior'), nw: 1 });
  S.asc = D.C[S.cls].as_[0][0];
  S.main = D.G.findIndex(g => g.n === 'Lightning Arrow');
  RI = -1;
  riOff();
  RB = null;
  SZ = null;
  uq = '';
  FQ = '';
  FS = null;
  $('tfq').value = '';
  stg = -1;
  gsel = asel = uop = null;
  gtab = 'all';
  gset = 1;
  gk = 'Weapon 1';
  gShut();
  part = null;
  pop(false);
  save();
  tabs();
  form();
  say('');
  scrollTo(0, 0);
  $('cls').focus();
}
// 젬 퀄리티: 직접 바꾼 값, 불러온 값, 기본값(65레벨부터 20%) 순서
let QB = 0,
  QM = {};
const gB = g => S.gq?.[g.n] ?? IM?.act.get(g.n)?.q ?? (!g.gr && !g.xs && S.lv >= 65 ? 20 : 0), // 전직·장비 스킬은 퀄리티를 못 올린다
  gQ = g => gB(g) + gX(g),
  gX = g => QB + (QM[g.n] || 0);
// 패시브와 장비가 주는 "모든 스킬의 퀄리티 +N%"
const qbUp = () => {
  const f = l => {
    const m = /^\+(\d+)% to Quality of all Skills$/i.exec(l);
    return m ? +m[1] : 0;
  };
  QB = 0;
  for (const i of nodes) for (const s of E.N.get(i)?.s || []) QB += f(D.S[s][0]);
  if (IM) for (const s of r.E) for (const l of s.im?.lines || []) QB += f(l);
  /* 보조 젬(디알라의 갈망)이 주는 퀄리티. 메타 젬에 꽂힌 젬도 같이 받는다 */ QM = {};
  const b = L =>
      (L || []).reduce(
        (a, q) => a + (q.s.s || []).reduce((x, s) => x + (s[0] === 'supported_active_skill_gem_quality_%' ? s[1] : 0), 0),
        0
      ),
    P = b(r.U.main);
  if (P) QM[r.P.g.n] = P;
  for (const z of [...r.S.use, ...r.F]) {
    const v = b(z.sup) + b(z.lin);
    if (v) for (const g of [z.g, ...kidsOf(z)]) QM[g.n] = v;
  }
};
function gen(keep) {
  if (S.nw) {
    S.nw = 0;
    form();
  }
  if (!keep) {
    S.boost = [];
    S.ak = [];
    S.dk = [];
    S.gm = null;
    S.gs = {};
    S.mg = {};
    S.tb = null;
    S.gq = {};
    S.sg = null;
    S.syn = {};
    S.aa = null;
    S.ap = {};
    S.rn = {};
    S.iv = {};
    S.sn = {};
    S.fg = {};
    S.jw = {};
    S.ph = 0;
    RI = -1;
    riOff();
    RB = null;
    S.xu = {};
    uq = '';
    S.uw = {};
    S.gp = null;
    S.ch = null;
    S.fl = null;
    S.jx = [];
    S.sj = null;
    S.mt = {};
    S.only = null;
    S.gy = 0;
    S.hand = 0;
    S.so = null;
    if (S.uni === 2) S.uni = 1;
    stg = -1;
    gsel = null;
    uop = null;
    S.ws = { on: (S.v3 ? S.w3?.on : S.ws.on) || 0 };
    S.w3 = { on: 0 };
    S.v3 = 0;
    S.tt = {};
    asel = null;
  }
  if (!keep) dropIM();
  w3Fit();
  save();
  r = E.make({
    ...S,
    qp: GM ? 1 : 0,
    im: IM ? { ...IP.hand(IM.slots), ...wpHnd(), two: IP.hand(IM.slots, 1) } : undefined,
    imN: IM ? IM.nodes : undefined
  });
  if (!IM && !GM && S.lv < 66) {
    const k = gsD(S.lv),
      c = z => {
        const n = (z.lin || []).length;
        z.sup = (z.sup || []).slice(0, Math.max(0, k - n));
        if (n) z.lin = z.lin.slice(0, k);
      };
    // 그 레벨에 아직 못 구하는 스킬 젬은 빼고, 보조 젬은 구할 수 있는 단계로 낮춘다. 직접 넣은 스킬은 그대로 둔다
    const tr = [1, 2, 3, 4, 5].filter(t => supLv[t] <= S.lv).pop(),
      ok = z => gemLv(z.g) <= S.lv || (S.ak || []).includes(z.g.n),
      dn = (L, g) => {
        const F = new Set();
        return (L || [])
          .map(q => ({ ...q, s: K.lower(q.s, tr, g) }))
          .filter(q => q.s && !F.has(q.s.f || q.s.n) && F.add(q.s.f || q.s.n));
      };
    r.F = r.F.filter(ok);
    r.S.use = r.S.use.filter(z => ok(z) || ((r.S.spent -= z.c), 0));
    r.S.add = r.S.add.filter(z => z.main || ok(z));
    for (const z of [...r.F, ...r.S.use, ...r.S.add]) if (!z.main) z.sup = dn(z.sup, z.g);
    if (!S.gm) {
      const R = K.stages(r).rows,
        w = R.filter(x => x.lv <= S.lv).pop() || R[0];
      r.U.main = w ? w.g.map(q => ({ s: q.s, v: 0, pct: 0 })) : dn(r.U.main, r.P.g).slice(0, k);
      r.U.alt = dn(r.U.alt, r.P.g).filter(q => !r.U.main.some(m => m.s === q.s));
    }
    r.F.forEach(c);
    r.S.use.forEach(c);
    r.S.add.forEach(c);
  }
  if (IM) {
    IP.apply(r, IM, S.ed || {});
    r.mk = IP.slot;
    r.pk = PK;
  }
  r.gy = GM;
  r.gq = gQ;
  r.gqb = gB;
  applyAsc();
  applyOpen();
  if (S.v3 && !w3On()) w3Swap();
  applyWpU();
  for (const s of r.E)
    for (const n of new Set([...(S.xu?.[s.id] || []), ...(S.uw?.[s.id] ? [S.uw[s.id]] : [])])) {
      const u = D.U.find(q => q.n === n && !q.alt);
      if (u && canU(u, s) && !s.uni.some(z => z.u === u))
        s.uni = [...s.uni, { u, tier: 3, x: 1, pct: E.pctOf(s.use, n), n: 0, sc: 0, F: E.effects(u), hit: [], bad: 0 }];
    }
  tset = 1;
  if (!keep) {
    rv = 0;
    thOn = '';
  }
  applyHand();
  applyMt();
  applyRare();
  applyVal();
  applyForge();
  applyRune();
  applyTat();
  manual();
  applyGp();
  nodes = [...r.T.order];
  shown = nodes.length;
  part = null;
  say('');
  document.documentElement.style.setProperty('--ac', EC[r.P.mainEl]);
  sel = null;
  vw.ok = 0;
  draw1();
  if (S.tab === 'tree') {
    size();
    fit();
  }
}
const nm = n => T(n._k || n.k, n._n || n.n);
const fm = n =>
    n >= 1e8 ? (n / 1e8).toFixed(1) + '억' : n >= 1e4 ? (n / 1e4).toFixed(n >= 1e6 ? 0 : 1) + '만' : Math.round(n).toLocaleString(),
  pct = v => (v > 0.0005 ? '+' + (v * 100).toFixed(v < 0.0995 ? 1 : 0) + '%' : '');
const spc = v => (Math.abs(v) < 0.005 ? '변화 없음' : (v > 0 ? '+' : '−') + Math.abs(v * 100).toFixed(Math.abs(v) < 0.0995 ? 1 : 0) + '%');
// 고유 추천: 고정 효과가 맞물리는지와 희귀 대비 DPS로 정한다(1 핵심, 2 시너지, 3 선택)
const TN = ['', '핵심', '시너지', '선택'],
  sc = x => K.mix(x.a.dps, x.b.dps, 0.4);
function recs() {
  const o = { boss: S.boss, q: S.q, part },
    b0 = K.calc(r, { ...o, uni: 0 }, nodes);
  REC = {};
  const used = new Set();
  for (const s of r.E) {
    const L = s.uni
      .filter(z => (GM && S.hand ? S.uw?.[s.id] === z.u.n : lvOk(z.u.l) || S.uw?.[s.id] === z.u.n))
      .filter(z => s.id !== 'Ring 2' || !used.has(z.u.n) || z.x || (s.im && s.im.u === z.u) || S.uw?.[s.id] === z.u.n)
      .map(z => ({
        ...z,
        s,
        d: b0 && s.name !== '보조 무기' ? sc(K.calc(r, { ...o, uni: { [s.id]: z.u } }, nodes)) / Math.max(1, sc(b0)) - 1 : null
      }));
    for (const z of L)
      if (!z.x) {
        const m = z.tier === 2;
        z.tier = z.d < -0.4 ? 0 : z.d >= 0.1 || (m && z.d >= 0.02) ? 1 : m ? 2 : z.d > 0.01 ? 3 : 0;
      }
    L.sort((p, q) => (p.x || 0) - (q.x || 0) || (p.tier || 9) - (q.tier || 9) || (q.d || 0) - (p.d || 0));
    {
      const kp = z => z.x || (s.im && s.im.u === z.u) || S.uw?.[s.id] === z.u.n,
        M = L.filter(z => z.tier || kp(z));
      for (const z of M) z.tier = z.tier || 3;
      REC[s.id] = M.filter((z, i) => i < 5 || kp(z));
    }
    if (/^Ring|Weapon 1/.test(s.id)) L.forEach(z => used.add(z.u.n));
  }
  REC.Swap = r.E.swap.uni.filter(z => !(GM && S.hand) && lvOk(z.u.l)).map(z => ({ ...z, s: r.E.swap, d: null }));
}
const worn0 = () => {
  const o = {};
  if (S.uni === 2)
    for (const s of r.E) {
      const u = S.uw[s.id] && D.U.find(q => q.n === S.uw[s.id] && !q.alt);
      if (u) o[s.id] = u;
    }
  return o;
};
const worn = () => {
  const o = {};
  if (S.uni === 1 && !IM) {
    const L = r.E.filter(s => s.name !== '보조 무기')
      .map(s => [s.id, (REC[s.id] || []).find(z => z.tier === 1 && z.d >= 0.05)])
      .filter(z => z[1])
      .sort((a, b) => b[1].d - a[1].d)
      .slice(0, 3);
    for (const [k, z] of L) o[k] = z.u;
  }
  for (const s of r.E)
    if (S.uni === 2 && S.uw[s.id]) {
      const z = REC[s.id].find(z => z.u.n === S.uw[s.id]);
      if (z) o[s.id] = z.u;
    }
  return o;
};
let NG = {},
  WU = {},
  WS = null,
  NG2 = {},
  tset = 1,
  IM = null,
  IP = null,
  ZZ = null,
  RO_ = null,
  AV = null,
  SPR = null,
  RSV = null,
  RR0 = null;
function calcAll() {
  cnSync();
  gbSync();
  r.at3 = DFN(r, nodes, {}, null);
  fxUp();
  recs();
  WU = worn();
  fxUp();
  r.at3 = DFN(r, nodes, WU, null);
  r.fpen = K.FOE[S.boss]?.pen; // 적의 원소 관통(생존 계산)
  r.dex = K.dfn ? K.dfn(r, nodes, WU, null).dex : undefined; // 명중 계산용 실제 민첩
  X = K.calc(r, { boss: S.boss, q: S.q, uni: WU, part }, nodes);
  if (GM && S.nm) X = null;
  NG = {};
  if (X) for (const i of nodes) if ([1, 2].includes(E.N.get(i).t)) NG[i] = X.gain(s => s.n === '패시브' && s.id === i);
}
function draw1() {
  qbUp();
  if (S.sg != null) r.sg = S.sg;
  else delete r.sg;
  applyJw();
  jFill();
  r.ws = S.ws;
  if (IM) {
    WU = worn0();
    IM.sgs = sgLn();
  }
  {
    const s2 = n => !!(IM && S.ws.on && S.ws.im && IM.pw !== 2 && !((S.ws.set?.[n] || S.ws.sp?.[n] || 3) & 1));
    for (const z of r.S.use) z.off = s2(z.g.n);
    for (const z of r.F) if (inPar(z)) z.off = s2(z.par);
  }
  plTune();
  calcAll();
  {
    const n0 = r.S.main?.n;
    SPR.apply(r, nodes, WU);
    const f = !IM && !GM && SPR.fill(r, S.dk || []);
    if (f) SPR.apply(r, nodes, WU);
    if (f || r.S.main?.n !== n0) calcAll();
  }
  r.wmax = GM && !IM ? lvW(S.lv) : undefined;
  r.mk2 = mk2S;
  WS = S.ws.on ? ZZ.build(r, nodes, S.ws, WU, { boss: S.boss, q: S.q }) : null;
  {
    const c =
      WS && WS.ut && /^(Infernal|Seismic) Cry$/.test(WS.c.g.n) && ZZ.setOf(WS.c.g, r, WS, S.ws) === 2
        ? { g: WS.c.g.n, nodes: WS.L, E: WS.q.E, uni: WS.uni }
        : null;
    if (c || r.cry) {
      r.cry = c;
      calcAll();
    }
  }
  RSV = RR0.solve(r, [{ nodes, slots: r.E, uni: WU }, ...(WS ? [{ nodes: WS.L, slots: WS.q.E, uni: WS.uni }] : [])]);
  NG2 = {};
  if (WS && WS.x) for (const i of WS.L) if ([1, 2].includes(E.N.get(i).t)) NG2[i] = WS.x.gain(s => s.n === '패시브' && s.id === i);
  ucUp();
  head();
  dps();
  asc();
  gems();
  gear();
  sets();
  info();
  advise();
}
const foeN = i => {
  const f = K.FOE[i];
  return !f.g && S.lv < 65 ? `레벨 ${S.lv} 지역 ${i ? '보스' : '일반 몬스터'}` : T(f.k, f.e);
};
// poe.ninja 통계는 받아 오지 않고 그쪽 페이지를 새 창으로 연다
const njU = () => {
    const l = trS().l,
      hc = /^HC /.test(l);
    return `https://poe.ninja/poe2/builds/${l
      .replace(/^HC /, '')
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '')}${hc ? 'hc' : ''}?class=${encodeURIComponent(S.asc)}&skills=${encodeURIComponent(r.P.g.n)}`;
  },
  njA = () => `<a class="lk" id="njb" href="${esc(njU())}" target="_blank" rel="noopener noreferrer" title="poe.ninja">유저 통계 보기</a>`;
function head() {
  $('src').innerHTML = `${GM ? '' : vSw()}${njA()}`;
  $('hdn').innerHTML = IM && !GM ? imNote() : '';
  $('ttl').textContent = `${cn(D.C[S.cls].n)} - ${cn(S.asc)} : LEVEL-${S.lv}`;
  $('sum').textContent = '';
  {
    const x = hX(),
      k = x && r.pk && r.pk.g === r.P.g.n ? r.pk : null,
      same = k && Math.abs(x.a.dps / k.v - 1) < 5e-4;
    $('big').innerHTML = !x
      ? ''
      : k
        ? `<small class="dim">${same ? (k.own ? 'PoB 기준 DPS' : 'PoB에 저장된 DPS') : 'PoB 기준 DPS, 바꾼 내용 반영'}${WS ? `, ${RM(pk2() ? 2 : 1)}` : ''}</small><br><b>${fm(x.a.dps)}</b>${same ? '' : ` <span class="dim">처음 ${fm(k.v)}</span>`}`
        : `<small class="dim">예상 DPS, ${esc(foeN(S.boss))} 상대${pk2() ? `, ${RM(2)}` : ''}</small><br><b>${fm(x.a.dps)}</b> <span class="dim">조건 충족 시 ${fm(x.b.dps)}</span>`;
    const o2 = x && WS && WS.x && (pk2() ? [1, r.P.g, X] : [2, WS.c.g, WS.x]);
    if (WS && WS.sg && x && sgN() < 4)
      $('big').insertAdjacentHTML(
        'beforeend',
        `<small class="big2"><span class="ws2">${RM(2)}</span> 힘의 부적 4단계면 <b>${fm(sgX(4))}</b></small>`
      );
    if (o2 && o2[2])
      $('big').insertAdjacentHTML(
        'beforeend',
        `<small class="big2"><span class="ws${o2[0]}">${RM(o2[0])}</span> ${esc(gn(o2[1]))} <b>${fm(o2[2].a.dps)}</b></small>`
      );
  }
}
// 한 스킬이 따로 맞는 공격들
const PL = {
  Aftershock: '여진',
  Ambushing: '기습',
  'Arcane Wave': '비전 파동',
  'Area of Effect': '범위 피해',
  Arrow: '화살 직격',
  Artillery: '포격',
  Attack: '공격',
  Base: '기본',
  'Basic Attack': '기본 공격',
  Beam: '광선',
  Blades: '칼날',
  'Blood Explosion': '피 폭발',
  'Blood Ground': '피 웅덩이',
  'Blood Waves': '피 파도',
  'Blood-Enhanced': '피로 강화된 공격',
  Bolt: '볼트',
  Bolts: '볼트',
  Buff: '강화 효과',
  Caltrops: '마름쇠',
  'Charged Bolts': '충전된 볼트',
  Cold: '냉기',
  'Cold-Infused': '냉기 주입 상태',
  Collision: '충돌',
  Combust: '연소',
  Crystal: '수정',
  'Cull the Weak': '약자 처단',
  'Damage over Time': '지속 피해',
  Dash: '돌진',
  Detonate: '기폭',
  Detonation: '기폭',
  Drill: '관통 회전',
  Embers: '불씨',
  Empowered: '강화 상태',
  'Enhanced Blades': '강화된 칼날',
  Enraged: '격노 상태',
  Eruption: '분출',
  Explosion: '폭발',
  Extraction: '추출',
  'Final Burst': '마지막 폭발',
  'Final Strike': '마지막 타격',
  Fire: '화염',
  'Fire Bomb': '화염 폭탄',
  'Fire-Infused': '화염 주입 상태',
  Firebolts: '화염 화살',
  'First Slam': '첫 번째 강타',
  Fissures: '균열',
  Footsteps: '발걸음',
  'Forge Slam': '용광로 강타',
  'Fourth Strike': '네 번째 타격',
  'Frenzy-Charged': '격분 충전 소모',
  'Gale Force': '강풍',
  'Gas Cloud': '가스 구름',
  'Gas Explosion': '가스 폭발',
  'Ice Bolts': '얼음 볼트',
  'Ice Chunk': '얼음 덩어리',
  'Ice Fragments': '얼음 파편',
  'Ice Shard': '얼음 조각',
  'Icy Blast': '얼음 폭발',
  'Ignited Ground': '점화된 지면',
  Impact: '착탄 충격',
  'Initial Strike': '첫 타격',
  'Jagged Ground Eruption': '뾰족한 지면 분출',
  'Large Meteor': '큰 운석',
  Lightning: '번개',
  'Lightning Bolts': '번개 줄기',
  'Lightning-Infused': '번개 주입 상태',
  'Lodged Spear': '박힌 창',
  'Magma Spray': '용암 분사',
  Melee: '근접 타격',
  'Mini Grenades': '소형 유탄',
  Moonbeam: '달빛 광선',
  'Normal Dash': '일반 돌진',
  'Normal Strikes': '일반 타격',
  'Oil Ground': '기름 지면',
  'Perfect Dash': '완벽한 돌진',
  'Poison Burst': '독 폭발',
  'Primary Explosion': '첫 폭발',
  'Primary Grenade': '본체 유탄',
  Projectile: '투사체',
  'Projectile Damage': '투사체 피해',
  Projectiles: '투사체',
  Pulse: '파동',
  Pustules: '농포',
  'Readied Spin': '준비된 회전',
  'Sand Disk': '모래 원반',
  'Sand Disks': '모래 원반',
  'Sand-Enhanced': '모래로 강화된 공격',
  'Second Slam': '두 번째 강타',
  Serpent: '뱀',
  Shard: '파편',
  Shards: '파편',
  'Shield Wave': '방패 파동',
  Shockwave: '충격파',
  Shrapnel: '산탄',
  Slam: '강타',
  'Small Explosions': '작은 폭발',
  'Small Meteor': '작은 운석',
  Spear: '창 직격',
  Spiritfire: '영혼불',
  Spirits: '영혼',
  Stab: '찌르기',
  Standard: '기본 공격',
  Stealth: '은신',
  Strike: '타격',
  Strikes: '타격',
  'Tempest Shockwave': '폭풍 충격파',
  'Third Strike': '세 번째 타격',
  Throw: '투척',
  Thrust: '찌르기',
  Trap: '덫',
  'Vile Effusion': '역겨운 분출',
  Vines: '덩굴',
  'Volcanic Steps': '화산 발걸음',
  'Vs Armour Broken': '방어도 파괴된 적 상대',
  'Vs Dazed': '멍해진 적 상대',
  'Vs Frozen': '동결된 적 상대',
  Wall: '벽',
  Wave: '파동',
  Whirlwind: '회오리바람'
};
const pn = l => {
  if (S.lang === 'en') return l;
  const g = D.G.find(g => g.n === l);
  return PL[l] || (g ? g.k : EKK[l.toLowerCase()] || l);
};
// 결과 탭은 보일 때만 그린다
let rv = 0,
  inS2 = 0;
const rset = () => (!(WS && WS.x) ? 1 : rv || (pk2() ? 2 : 1));
// 세트 2로 볼 때는 세트 2의 스킬, 무기, 패시브로 바꿔 끼우고 그린다
const onSet = f => {
  if (rset() !== 2 || inS2) return f();
  const k = [r, X, WU, nodes, part];
  inS2 = 1;
  [r, X, WU, nodes, part] = [WS.q, WS.x, WS.uni, WS.L, null];
  try {
    return f();
  } finally {
    [r, X, WU, nodes, part] = k;
    inS2 = 0;
  }
};
const rSw = () => {
  if (!(WS && WS.x)) return '';
  const k = rset(),
    c = [0, [r.P.g, X && X.a.dps], [WS.c.g, WS.x.a.dps]],
    w = [0, r.E, WS.q.E].map(E0 => E0 && E0.find(s => s.id === 'Weapon 1')),
    wm = n => {
      const s = w[n],
        u = s && (n === 1 ? WU : WS.uni)['Weapon 1'];
      return u ? gn(u) : s && s.im && s.im.rar !== 'NONE' && !s.im.u && s.im.name ? s.im.name : s && s.base ? bn(s.base) : '';
    };
  return `<div class="zrsets" role="group" aria-label="무기 세트">${[1, 2].map(n => `${n === 2 && S.v3 ? w3Rv() : ''}<button data-rv="${n === 2 && S.v3 ? 3 : n}" class="s${n === 2 && S.v3 ? 3 : n}${k === n ? ' on' : ''}" aria-pressed="${k === n}"><b>${RM(n)}</b><span>${esc(gn(c[n][0]))}<small>${esc(wm(n))}</small></span><b class="zrv">${c[n][1] ? fm(c[n][1]) : '-'}</b></button>`).join('')}${S.v3 ? '' : w3Rv()}</div>`;
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-dpt],[data-dft]');
  if (!b || b.disabled) return;
  const k = b.dataset.dpt === undefined ? 'dft' : 'dpt',
    v = +b.dataset[k];
  if (k === 'dpt') dpTb = v;
  else dfTb = v;
  rDraw();
  document.querySelector(`[data-${k}="${v}"]`)?.focus();
});
// DPS와 생존 화면의 같은 틀: 위 한 줄, 왼쪽 결과, 오른쪽 탭
// 패시브와 전직에서 얻는 피해 관련 효과를 같은 것끼리 적힌 수치 그대로 더한다. 노드 이름이나 DPS 비교는 넣지 않는다
function pfSum() {
  const c = rCx(),
    q = c.q,
    M = new Map(),
    sm = q.A.order.includes(30115) ? 1.5 : 1,
    num = /\d+(?:\.\d+)?/,
    add = (z, k, an) => {
      const [e0, k0] = D.S[z],
        rd = /^[\d.]+% reduced /.test(e0) && (!k0 || / 감소$/.test(k0)),
        en = rd ? e0.replace(' reduced ', ' increased ') : e0,
        ko = rd && k0 ? k0.replace(/ 감소$/, ' 증가') : k0,
        gs = e0.match(/^Grants Skill: (.+)$/),
        ms = gs && c.x.S.some(w => w.n === '전직' && w.id === gs[1]) ? [{ k: 'more', v: 1 }] : K.parse(e0, q.P);
      if (!ms || !ms.length || ms.every(m => m.v === 0)) return;
      const m = en.match(num),
        t = S.lang === 'en' || !ko ? en : ko,
        solo = !m || ms.some(w => w.k === 'more') || t.split(m[0]).length !== 2,
        key = solo ? en : en.replace(num, '#'),
        o = M.get(key) || {
          t,
          n: solo ? null : m[0],
          v: 0,
          x: 0,
          z: new Set(),
          an: new Set(),
          c: ms.some(w => w.c) || /\b(if|when|while|against|per|recently)\b/i.test(en)
        };
      o.v += m ? +m[0] * k * (rd ? -1 : 1) : 0;
      o.x++;
      o.z.add(z);
      if (an) o.an.add(an);
      M.set(key, o);
    };
  for (const i of c.L) {
    const n = E.N.get(i);
    for (const z of n._s || n.s) add(z, n.t === 0 ? sm : 1);
  }
  for (const i of q.A.order) {
    const n = E.AN[q.o.asc].get(i);
    if (!n) continue;
    const p = q.A.pick(i);
    for (const z of p !== null ? n.e.o[p][1] : n.s) add(z, 1, i);
  }
  const D9 = o => {
    if (!dpU || !c.x.lose) return null;
    const g = c.x.lose(m => o.z.has(m.ln) || o.an.has(m.an)),
      cd = g[0] < g[1] * 0.3;
    return { v: cd ? g[1] : g[0], c: cd };
  };
  const f = v => String(+v.toFixed(1)),
    row = o => {
      if (o.d) {
        const t = o.n === null ? o.t : o.t.replace(o.n, f(Math.abs(o.v)));
        return `<div class="pfr"><span>${esc(t)}${o.x > 1 && o.n === null ? ` ×${o.x}` : ''}</span><b>${dv9(o.d.v)}</b></div>`;
      }
      if (o.n === null) return `<div class="pfr w"><span>${esc(o.t)}</span>${o.x > 1 ? `<b>×${o.x}</b>` : ''}</div>`;
      const t = o.t.replace(o.n, f(Math.abs(o.v))),
        m = t.match(/^([^%]*?) ([\d.]+%) (증가|감소)$/) || t.match(/^([\d.]+%) (increased) ([^%]*)$/);
      if (!m) return `<div class="pfr w"><span>${esc(t)}</span></div>`;
      const E9 = /^[\d.]+%$/.test(m[1]);
      return `<div class="pfr"><span>${esc(E9 ? m[3] : m[1])}</span><b>${o.v < 0 || (!E9 && m[3] === '감소') ? '−' : ''}${E9 ? m[1] : m[2]}</b></div>`;
    };
  const Z = [...M.values()].filter(z => z.n === null || z.v).sort((a, b) => (a.n === null) - (b.n === null) || b.v - a.v),
    ds = dpU ? Z.map(z => ({ ...z, d: D9(z) })).sort((a, b) => b.d.v - a.d.v) : Z,
    A = ds.filter(z => !z.c && !(z.d && z.d.c)),
    B = ds.filter(z => z.c || (z.d && z.d.c));
  return (
    `${A.map(row).join('')}${B.length ? `<h5>조건부 효과</h5>${B.map(row).join('')}` : ''}` ||
    '<p class="dim">피해를 올리는 효과가 없어요.</p>'
  );
}
function dpDraw(el, top, B, T9, i9, key) {
  const y9 = [...el.querySelectorAll('.dp-s, .dp-q')].map(x => x.scrollTop),
    k9 = el.dataset.k;
  el.dataset.k = i9;
  el.innerHTML = `${top ? `<div class="dp-t">${top}</div>` : ''}<div class="dp-m">${B}<section class="zrp"><div class="dp-b" role="tablist" aria-label="자세히">${T9.map((z, i) => `<button role="tab" data-${key}="${i}" aria-selected="${i9 === i}"${z[2] ? '' : ' disabled'}>${z[0]}${z[1] ? `<i>${z[1]}</i>` : ''}</button>`).join('')}</div><div class="dp-s zrc" role="tabpanel">${T9[i9][2]}</div></section></div>`;
  el.querySelectorAll('.dp-s, .dp-q').forEach((x, i) => {
    if (y9[i] && (!i || k9 === String(i9))) x.scrollTop = y9[i];
  });
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-rv]');
  if (!b) return;
  rv = +b.dataset.rv;
  rDraw();
  document.querySelector(`#t-${S.tab} [data-rv="${rv}"]`)?.focus();
});
let dpU = 0, // DPS 기여도 단위: 0 %, 1 실제 DPS
  dpHd = '',
  dpTb = 0,
  dfTb = 0;
const dv9 = v => (Math.abs(v) < 1 ? '-' : `${v < 0 ? '−' : '+'}${fm(Math.abs(v))}`);
document.addEventListener('click', e => {
  const b = e.target.closest('[data-dpu]');
  if (!b) return;
  dpU = +b.dataset.dpu;
  rDraw();
  document.querySelector(`[data-dpu="${dpU}"]`)?.focus();
});
const rDraw = () => {
  if (!r || S.nw) return;
  const t = S.tab;
  if (t === 'def' || t === 'dps') {
    const h = rSw();
    dpHd = h;
    onSet(t === 'def' ? defv : dps0);
  } else if (t === 'chk') chk();
};
function dps() {
  if (S.tab !== 'chk') rDraw();
  lvl();
} // 분석 탭은 점검이 끝난 뒤 advise()가 그린다
// 상태 이상: 명중 피해와 따로 보여 준다
const alBox = (a, AL) => {
  const L = Object.entries(a.x).filter(z => z[1] > a.dps * 0.001);
  if (!L.length) return '';
  const p = v => (v < 1 ? '1% 미만' : `${Math.round(v)}%`),
    hd = a.hd || 0;
  return `<h4>피해 종류</h4><div class="alb"><div class="alr"><b>명중 피해</b><b>${hd > 0 ? fm(hd) : '없음'}</b><small>${hd > 0 ? p((hd / a.dps) * 100) : ''}</small></div>${L.map(([k, v]) => {
    const i = a.xi && a.xi[k],
      n = i && (i.n === Infinity ? `평균 ${i.st.toFixed(1)}중첩, 한도 없음` : i.n > 1 ? `평균 ${i.st.toFixed(1)}중첩, 최대 ${i.n}` : '');
    return `<div class="alr"><b>${AL[k]}</b><b>${fm(v * a.cnt)}</b><small>${p(((v * a.cnt) / a.dps) * 100)}</small>${i ? `<span>지속시간 ${i.dur.toFixed(1)}초${n ? `, ${n}` : ''}</span>` : ''}</div>`;
  }).join('')}</div>`;
};
// PoB와 다르게 나올 수 있는 스킬: tools/pob-check/gap.md에서 까닭을 확인한 것만
const PGF = ['Bloodied Blade', 'Cluster Trap', 'Devour', 'Flame Breath', 'Flash Grenade', 'Frost Bomb', 'Incendiary Shot', 'Incinerate', 'Oil Grenade', 'Shield Wall', 'Shred'];
function pgWhy() {
  if (IM && r.pk && r.pk.g === r.P.g.n) return [];
  const g = r.P.g.n,
    sp = r.U.main.map(z => z.s),
    use = [...r.S.use, ...r.F].filter(z => !z.off),
    o = [];
  for (const n of ['Deliberation', 'Overchannel']) {
    const s = sp.find(z => z.n === n);
    if (s) o.push(`${gn(s)}의 피해를 PoB는 계산하지 않아요`);
  }
  if (/^(Infernal Step|Fangs of Agnar)$/.test(g) && use.some(z => z.g.n === 'Infernal Cry')) o.push('함성 보조 젬이 늘리는 강화 횟수를 PoB는 계산하지 않아요');
  if (/^(Acidic|Bleeding|Fulminating|Shattering|Explosive) Concoction$/.test(g) && nodes.includes(64601)) o.push('PoB는 공허의 손아귀 공격 속도를 더해요');
  if (/^(Ice Shot|Perfect Squall|Toxic Growth|Poisonburst Arrow)$/.test(g) && use.some(z => z.g.n === 'Barrage')) o.push('연발 사격을 쓰는 횟수를 PoB와 다르게 봐요');
  if (g === 'Dark Effigy') o.push('PoB는 적이 카오스 약화 효과에 걸렸다고 봐요');
  if (/^(Blazing Vortex|Unearth)$/.test(g)) o.push('이 스킬의 피해를 PoB는 계산하지 않아요');
  if (PGF.includes(g)) o.push('차이를 줄이는 중이에요');
  return o;
}
const pgBox = () => {
  const L = pgWhy();
  return L.length ? `<p class="pgb"><b>PoB와 다를 수 있음</b>${L.map(z => `<span>${z}</span>`).join('')}</p>` : '';
};
const SKN = { 'Pyromantic Pact': '화염술의 맹약', 'Demon Form': '악마 형상', 'Sigil of Power': '힘의 부적' };
function dps0() {
  if (GM && S.nm) {
    $('t-dps').innerHTML = '<p>이 구간에는 주력 스킬이 없어요. 스킬 화면에서 먼저 고르세요.</p>';
    return;
  }
  if (!X) {
    $('t-dps').innerHTML = '<p>이 스킬은 자체 피해 수치가 없어서 DPS를 계산할 수 없어요.</p>';
    return;
  }
  const a = X.a,
    b = X.b,
    by = Object.entries(a.by)
      .filter(z => z[1] > a.hit * 0.005)
      .sort((p, q) => q[1] - p[1]),
    AL = { poison: T('중독', 'Poison'), bleed: T('출혈', 'Bleeding'), ignite: T('점화', 'Ignite'), dot: '스킬 지속 피해' };
  const ids0 = (s, n) => (SKN[s.id] || X.S.some(q => q.n === '전직' && SKN[q.id] && T(SKN[q.id], q.id) === n) ? n : s.id);
  const src = {};
  for (const s of X.S) {
    const n = SKN[s.id]
      ? T(SKN[s.id], s.id)
      : s.n === '장비'
        ? s.id === 'Weapon 1' && r.P.k.attack && !r.P.minion
          ? '무기 부가 옵션'
          : sn(r.E.find(e => e.id === s.id))
        : s.n === '보조 젬'
          ? gn(r.U.main.find(z => z.s.n === s.id).s)
          : s.n === '전직'
            ? nm(E.AN[S.asc].get(s.id))
            : s.n === '주얼'
              ? '주얼'
              : fxN(s.n, s.id)
                ? fxN(s.n, s.id)
                : s.n === '버프'
                  ? gn(D.G.find(g => g.n === s.id))
                  : '패시브 전체';
    const k = s.n === '패시브' ? 'P' : s.n === '전직' ? '전직' + ids0(s, n) : s.n + s.id,
      ids =
        s.n === '전직'
          ? X.S.filter(
              q =>
                q.n === '전직' &&
                (SKN[q.id] ? T(SKN[q.id], q.id) : nm(E.AN[S.asc].get(q.id))) === n &&
                (q.id === s.id || SKN[q.id] || SKN[s.id])
            ).map(q => q.id)
          : [s.id];
    if (!src[k])
      src[k] = { n, id: s.id, t: s.n, g: X.gain(q => (s.n === '패시브' ? q.n === '패시브' : q.n === s.n && ids.includes(q.id))) };
  }
  const L = Object.values(src)
    .map(z => ({ ...z, v: Math.max(z.g[0], z.g[1]), c: z.g[0] < z.g[1] * 0.3 }))
    .filter(z => z.v > 0.005)
    .sort((p, q) => q.v - p.v)
    .slice(0, 40);
  const F = K.FOE,
    f = F[S.boss],
    grp = g =>
      F.map((z, i) => [i, z])
        .filter(z => z[1].g === g)
        .map(([i]) => [i, foeN(i)]),
    ELn = ['fire', 'cold', 'lightning'];
  // 공격 스킬의 무기는 빼면 때릴 수 없으니, 옵션이 없는 같은 베이스의 무기와 비교한다
  const wpG = s => {
      const u = WU[s.id],
        b = u ? u.b : s.base?.[0];
      if (!b || !D.WB[b] || !r.P.k.attack || r.P.minion) return null;
      const U = { ...WU };
      delete U[s.id];
      const x = K.calc(
        { ...r, E: r.E.map(e => (e === s ? { id: s.id, name: s.name, base: u ? [u.b, u.b] : s.base, mods: [] } : e)) },
        { boss: S.boss, q: S.q, uni: U, part },
        nodes
      );
      return x ? [a.dps / Math.max(1, x.a.dps) - 1, b0(x)] : null;
    },
    b0 = x => X.b.dps / Math.max(1, x.b.dps) - 1;
  // 장비는 부위 순서대로 늘 다 보여 준다. DPS에 영향이 없으면 -
  const GE = [
    ...r.E.map(s => {
      const w = wpG(s),
        z = L.find(q => q.t === '장비' && q.id === s.id),
        g = w || (z ? z.g : [0, 0]),
        v = Math.max(g[0], g[1]);
      return { n: sn(s), t: '장비', v: Math.abs(v) > 0.005 ? v : 0, c: v > 0.005 && g[0] < g[1] * 0.3, w: !!w, e: gNone(s), g };
    }),
    ...L.filter(q => q.t === '장비' && !r.E.some(e => e.id === q.id)),
    ...L.filter(q => q.t === 'Charm' || q.t === 'Flask'),
    L.find(q => q.t === '주얼') || { n: '주얼', t: '주얼', v: 0 }
  ];
  const z0 = (n, k) => ({ n, v: 0, id: k }),
    hv9 = (n, g, x) => ({ n, v: Math.max(g[0], g[1]), c: g[0] < g[1] * 0.3, ...x }),
    bs = z => z.sort((p, q) => q.v - p.v);
  // 스킬과 보조 젬: 주력 스킬의 보조 젬 전부와 켜 둔 스킬 전부
  const SK = bs([
    ...L.filter(z => z.t === '보조 젬' || z.t === '버프'),
    ...r.U.main.filter(z => !L.some(q => q.t === '보조 젬' && q.id === z.s.n)).map(z => z0(gn(z.s))),
    ...[...r.F, ...r.S.use].filter(z => !L.some(q => q.t === '버프' && q.id === z.g.n)).map(z => z0(gn(z.g)))
  ]);
  // 실제 DPS로 볼 때: 그 항목을 뺐을 때 줄어드는 DPS. 막대와 순서도 그 값을 따른다
  const dvO = z => (z.g && z.v ? (z.c ? (b.dps * z.g[1]) / (1 + z.g[1]) : (a.dps * z.g[0]) / (1 + z.g[0])) : 0),
    dvM = Math.max(1, ...[...SK, ...GE].map(dvO));
  if (dpU) SK.sort((p, q) => dvO(q) - dvO(p));
  const d = rDf(),
    oth = f.r[0] === f.r[1] && f.r[1] === f.r[2],
    row = z =>
      !z.v
        ? `<div class="zrr ze"><span class="gr">${esc(z.n)}</span><span></span><b class="zrv">${z.e ? '비어 있음' : '-'}</b></div>`
        : `<div class="zrr"${z.w ? ' title="옵션 없는 같은 베이스의 무기와 비교한 값이에요"' : ''}><span class="gr">${esc(z.n)}${z.c ? ' <span class="gtg">조건부</span>' : ''}</span>${rBar(dpU ? (dvO(z) / dvM) * 100 : (Math.min(z.v, 1) / mx2) * 100, z.c ? '#8b8378' : 'var(--ac)')}<b class="zrv">${dpU && z.g ? dv9(dvO(z)) : pct(z.v)}</b></div>`,
    G = [
      ['스킬과 보조 젬', SK],
      ['장비와 주얼', GE],
      ['패시브와 전직', 0]
    ],
    mx2 = Math.max(0.01, ...[...SK, ...GE].filter(z => z.k !== 'P').map(z => Math.min(z.v, 1))),
    dead = r.U.main.filter(z => supC(z.s.n) || !Object.values(src).some(q => q.t === '보조 젬' && q.n === gn(z.s) && Math.max(q.g[0], q.g[1]) > 0.005));
  // 위: 무기 세트와 계산 조건 한 줄(빌드에 해당하는 것만). 왼쪽: 늘 보이는 결과. 오른쪽: 탭
  const ctl = `<div class="dset"><label>전투 대상<select id="d-boss"><optgroup label="${S.lv < 65 ? '지금 레벨 지역' : '15티어 맵'}">${opts(grp(0), S.boss)}</optgroup><optgroup label="피나클 보스">${opts(grp(1), S.boss)}</optgroup></select></label>${
      X.R.length > 1 && !inS2
        ? `<label>계산 대상<select id="d-part">${opts(
            X.R.map(p => [p.i, `${pn(p.l)} (${fm(p.a.dps)})`]),
            X.m
          )}</select></label>`
        : ''
    }${phBox()}${
      sgW()
        ? `<label>힘의 부적<select id="d-sg">${opts(
            [0, 1, 2, 3, 4].map(n => [n, n ? `${n}단계` : '안 깖']),
            sgN()
          )}</select></label>`
        : ''
    }${
      IM || GM
        ? ''
        : `<label class="rg">희귀 장비 완성도 <span><input type="range" id="d-q" min="30" max="100" step="5" value="${Math.round(S.q * 100)}"><output id="d-qv">${Math.round(S.q * 100)}%</output></span></label><label>고유 아이템<select id="d-uni">${opts(
            [
              [1, '핵심 고유만'],
              [0, '전부 희귀'],
              [2, '장비 탭 선택대로']
            ],
            S.uni
          )}</select></label>`
    }</div>`,
    foe = [
      ...(oth ? [['원소 저항', `${f.r[0]}%`]] : ELn.map((t, i) => [`${ek(t)} 저항`, `${f.r[i]}%`])),
      ['카오스 저항', `${f.r[3]}%`],
      ...(f.a ? [['방어도 증가', `${f.a}%`]] : []),
      ...(f.ev ? [['회피 증가', `${f.ev}%`]] : []),
      ...(f.g || S.lv >= 65 ? [['몬스터 레벨', f.lv]] : [])
    ];
  const limT = v =>
    Array.isArray(v)
      ? `볼트 ${v[1]}발, 재장전 ${v[2]}초 포함`
      : v === '재사용 대기시간'
        ? '재사용 대기시간'
        : v === '균열 개수 제한'
          ? '균열 개수 제한'
          : '';
  const N1 = [
    ['1회 피해', fm(a.hit)],
    [a.lim ? '초당 사용' : r.P.k.attack ? '초당 공격' : '초당 시전', a.rate.toFixed(2), limT(a.lim)],
    ['명중률', `${(a.hc * 100).toFixed(0)}%`],
    ['치명타 확률', `${(a.cch * 100).toFixed(0)}%`],
    ['치명타 배율', a.cch ? (1 + a.cb).toFixed(2) + '배' : '-'],
    ['젬 레벨', a.glv],
    ...(a.sl > 1.01 ? [['추가 타격', `×${a.sl.toFixed(2)}`]] : []),
    ...(a.cnt > 1 ? [['소환수', `${a.cnt}마리`]] : []),
    ...(IM?.cfg?.multiplierRage ? [['격노', IM.cfg.multiplierRage, 'PoB 설정']] : [])
  ];
  const kv = L9 =>
      `<div class="dp-k">${L9.map(z => `<div><span>${z[0]}${z[2] ? ` <small>${z[2]}</small>` : ''}</span><b>${z[1]}</b></div>`).join('')}</div>`,
    body = h => h.replace(/^<section class="zrp"><div class="zrh">[^]*?<\/div><div class="zrb">/, '').replace(/<\/div><\/section>$/, ''),
    cb = '"최근 치명타", "감전된 적" 같은 조건부 옵션과 징표·저주, 감전 20%가 모두 켜졌을 때의 값이에요. 실전 값은 두 숫자 사이로 보세요.';
  const B = `<section class="zrp dp-l"><div class="zrh"><h3>${r.pk && r.pk.g === r.P.g.n ? 'PoB 기준 DPS' : '예상 DPS'}</h3><small>${esc(foeN(S.boss))} 상대</small></div><div class="dp-s"><div class="zrdp"><b>${fm(a.dps)}</b><small>기본</small><span class="gr"></span><small>조건 충족 시</small><b class="up">${fm(b.dps)}</b></div>${rBar((a.dps / Math.max(1, b.dps)) * 100, 'var(--ac)')}${pgBox()}<h4>핵심 수치</h4>${kv(N1)}<h4>피해 구성</h4><i class="zrmix">${by.map(([t, v]) => `<i style="width:${(v / a.hit) * 100}%;background:${EC[t]}"></i>`).join('')}</i><p>${by.map(([t, v]) => `<span class="zrkey"><i style="background:${EC[t]}"></i>${ek(t)} ${((v / a.hit) * 100).toFixed(0)}%</span>`).join('')}</p>${alBox(a, AL)}<h4>적의 방어</h4>${kv(foe)}</div></section>`;
  const nt = `${IM ? '불러온 장비의 실제 옵션으로 계산했어요.' : GM ? '장비 화면에 넣은 옵션 그대로 계산했어요.' : '희귀 장비 완성도는 장비 탭에 적힌 목표 옵션 수치의 몇 %를 갖췄는지예요.'}${X.R.length > 1 && !inS2 ? ` 이 스킬은 따로 맞는 공격이 ${X.R.length}종류라 하나씩 골라 봐요.` : ''}${r.pk && r.pk.g === r.P.g.n ? ' DPS는 PoB 코드에 저장된 값에 맞췄어요. 바꾼 만큼의 차이는 이 사이트가 계산해요.' : ''}`;
  const cnB = body(cnBox()),
    noB = body(noBox(dead)),
    T9 = [
      [
        'DPS 비중',
        '',
        `<div class="dp-u"><p>${dpU ? `<b>항목마다 따로 계산한 DPS예요.</b> 효과끼리 서로 곱해져서, 다 더해도 전체 DPS(${fm(a.dps)})와 같지 않아요.` : '<b>그 항목 덕분에 오른 비율이에요.</b> 패시브와 전직은 노드에 적힌 수치를 같은 효과끼리 더한 값이에요.'}</p><div class="seg" role="group" aria-label="단위">${['% 증가', '개별 DPS'].map((t, i) => `<button data-dpu="${i}" class="${dpU === i ? 'on' : ''}" aria-pressed="${dpU === i}">${t}</button>`).join('')}</div></div><div class="dp-g">${G.map(z => `<div><h4>${z[0]}</h4><div class="dp-q" tabindex="0" role="group" aria-label="${z[0]}">${z[1] ? z[1].map(row).join('') : pfSum()}</div></div>`).join('')}</div><p class="dim">${nt}</p>`
      ],
      ['자원 소모량', '', costTab()],
      ['상시 적용 효과', '', cnB && `<div class="dp-w">${cnB}<p class="dim">조건 충족 시 DPS는 ${cb}</p></div>`],
      ['정신력 젬', '', spTab(0, 1)],
      ['추천 정신력 젬', '', spTab(0, 3)],
      ['DPS 계산 제외', noB ? String((noB.match(/class="zrr[ "]/g) || []).length) : '', noB && `<div class="dp-w">${noB}</div>`]
    ];
  if (!T9[dpTb][2]) dpTb = 0;
  dpDraw($('t-dps'), dpHd + ctl, B, T9, dpTb, 'dpt');
  const re = i => {
    save();
    draw1();
    paint();
    $(i)?.focus();
  };
  $('d-boss').onchange = e => {
    S.boss = +e.target.value;
    re('d-boss');
  };
  if ($('d-uni'))
    $('d-uni').onchange = e => {
      S.uni = +e.target.value;
      gen(1);
      $('d-uni')?.focus();
    };
  if (!$('d-q')) {
    if ($('d-part'))
      $('d-part').onchange = e => {
        part = +e.target.value;
        re('d-part');
      };
    return;
  }
  $('d-q').oninput = e => {
    $('d-qv').textContent = e.target.value + '%';
  };
  $('d-q').onchange = e => {
    S.q = e.target.value / 100;
    gen(1);
    $('d-q')?.focus();
  };
  if ($('d-part'))
    $('d-part').onchange = e => {
      part = +e.target.value;
      re('d-part');
    };
}
const why = (k, g) => (S.lang === 'en' ? esc(g.g) : esc(k));
// 미가공 보조 젬 레벨 = 젬 등급. 계보 젬은 새기지 못하고 완제품으로 얻는다
const unc = s =>
    s.L
      ? '<span class="uc l">계보 (드롭·거래)</span>'
      : s.T > 0
        ? `<span class="uc">미가공 보조 ${s.T}레벨</span>`
        : '<span class="uc l">지금은 새로 못 만듦</span>',
  spx = s => (s.a ? ` <span class="uc sx">정신력 +${s.a}</span>` : s.rm > 0 ? ` <span class="uc sx">점유 ${s.rm}% 증폭</span>` : ''),
  spc3 = z => (z.c === z.b || z.b === undefined ? `정신력 ${z.c}` : `정신력 ${z.c} (기본 ${z.b} + 보조 젬 ${z.c - z.b})`),
  spxs = z =>
    z.xs?.length
      ? `<p class="sbn">정신력이 더 있으면: ${z.xs.map(q => `${gl(q.s)} <span class="uc sx">정신력 +${q.c}</span>`).join(', ')}</p>`
      : '';
const skc = g => {
  if (g.kg) return '칼구르 젬';
  const t = Math.max(1, g.T || 1);
  if (g.gr)
    return grOn(g)
      ? g.gr.u
        ? '장비가 주는 스킬'
        : g.gr.a
          ? '전직이 주는 스킬'
          : '무기의 기본 공격'
      : `<b class="dn">${g.gr.a ? '이 스킬을 주는 전직 노드를 찍지 않았어요.' : '이 스킬을 주는 장비를 끼지 않았어요.'}</b>`;
  return `${g.sp ? '미가공 정신력 젬' : '미가공 스킬 젬'} ${t}레벨 이상, 캐릭터 레벨 ${K.GL[t - 1]}부터`;
};
const ORB = { 2: '기본 2칸', 3: '하위 쥬얼러 오브로 3칸', 4: '상위 쥬얼러 오브로 4칸', 5: '완벽한 쥬얼러 오브로 5칸' };
let stg = -1;
// ---- 노드 연결 곡선: 게임 데이터의 반지름으로 원호를 구한다
function arc(a, b) {
  let o = D.K[a.id + '_' + b.id],
    n = a,
    m = b;
  if (!o) {
    o = D.K[b.id + '_' + a.id];
    if (o) {
      n = b;
      m = a;
    }
  }
  let x, y, r;
  if (o) {
    r = D.OR[Math.abs(o)];
    const dx = m.x - n.x,
      dy = m.y - n.y,
      d = Math.hypot(dx, dy);
    if (d >= 2 * r || !d) return null;
    const p = Math.sqrt(r * r - (d * d) / 4) * (o > 0 ? 1 : -1);
    x = n.x + dx / 2 + (p * dy) / d;
    y = n.y + dy / 2 - (p * dx) / d;
  } else {
    const s = a.e.c,
      t = b.e.c,
      g = s && t && s[0] === t[0] && s[1] === t[1] && s[1] && D.GC[s[0]];
    if (!g) return null;
    r = D.OR[s[1]];
    x = g[0];
    y = g[1];
  }
  const p = Math.atan2(a.y - y, a.x - x),
    q = Math.atan2(b.y - y, b.x - x),
    d = ((((q - p) % 6.283185) + 9.424778) % 6.283185) - 3.141593;
  return { x, y, r, p, d, cw: d > 0 };
}
// ---- 전직 판
function asc() {
  const m = E.AN[S.asc],
    M = [...m.values()].filter(n => !n.e.m),
    pickd = new Set(r.A.order),
    ju = r.P.U.e || r.P.U.a,
    st0 = M.find(n => n.t === 5),
    big = r.A.order.map(i => m.get(i)).filter(n => n && n.t === 1);
  let c = 0;
  const ptAt = {};
  if (r.A.order.some(i => !m.has(i))) return;
  for (const i of r.A.order) {
    if (!m.get(i).e.f) c++;
    ptAt[i] = c;
  }
  // 게임 좌표를 그대로 쓰고(가로세로 같은 비율), 이름표만 빈 곳을 찾아 놓는다
  const mob = innerWidth <= 860,
    W0 = mob ? 460 : 820,
    H0 = mob ? 540 : 570,
    vis = M.filter(n => !n.e.v),
    xs = vis.map(n => n.x),
    ys = vis.map(n => n.y),
    x0 = Math.min(...xs),
    x1 = Math.max(...xs),
    y0 = Math.min(...ys),
    y1 = Math.max(...ys),
    k = Math.min((W0 - (mob ? 110 : 260)) / Math.max(1, x1 - x0), (H0 - 84) / Math.max(1, y1 - y0)),
    px = n => W0 / 2 + (n.x - (x0 + x1) / 2) * k,
    py = n => H0 / 2 + (n.y - (y0 + y1) / 2) * k - 4,
    pc = n => (ju ? E.pctOf(ju.A, n.n) : 0),
    pcs = !!NIC,
    rad = n => (n === st0 ? 8 : n.t === 1 ? (pcs ? 23 : 14) : pcs ? 12 : 6);
  const V = new Set(vis.map(n => n.id)),
    seen = new Set(),
    pts = [];
  let ln = '',
    nd = '',
    tx = '';
  for (const n of vis)
    for (const j of n.a)
      if (V.has(j) && !seen.has(j + '_' + n.id)) {
        seen.add(n.id + '_' + j);
        const q = m.get(j),
          on = (pickd.has(n.id) || n === st0) && (pickd.has(j) || q === st0),
          A = arc(n, q),
          a = [px(n), py(n)],
          b = [px(q), py(q)];
        ln += `<path d="M${a} ${A ? `A${A.r * k} ${A.r * k} 0 0 ${A.cw ? 1 : 0} ${b}` : `L${b}`}" class="${on ? 'on' : ''}"/>`;
        for (let i = 1; i < 14; i++) {
          const f = i / 14;
          if (A) {
            const g = A.p + A.d * f;
            pts.push([px({ x: A.x + A.r * Math.cos(g) }), py({ y: A.y + A.r * Math.sin(g) })]);
          } else pts.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]);
        }
      }
  const box = vis.map(n => {
      const R = rad(n) + 2;
      return [px(n) - R, py(n) - R, px(n) + R, py(n) + R];
    }),
    FS = 14,
    tw = t => [...t].reduce((a, c) => a + (/[가-힣]/.test(c) ? FS * 0.93 : FS * 0.56), 0),
    over = (p, q) => Math.max(0, Math.min(p[2], q[2]) - Math.max(p[0], q[0])) * Math.max(0, Math.min(p[3], q[3]) - Math.max(p[1], q[1]));
  for (const n of [...vis].sort((a, b) => pickd.has(b.id) - pickd.has(a.id))) {
    const on = pickd.has(n.id),
      x = px(n),
      y = py(n),
      b = n.t === 1,
      R = rad(n);
    nd += `<g class="an${on ? ' on' : ''}${asel === n.id ? ' sel' : ''}${n === st0 ? ' st' : ''}" data-a="${n.id}" ${n !== st0 ? `tabindex="0" role="button" aria-label="${esc(nm(n))}"` : ''}><circle cx="${x}" cy="${y}" r="${R + 7}" class="hit"/><circle cx="${x}" cy="${y}" r="${R}"/>${n !== st0 && nicU(n.id) ? `<image href="${nicU(n.id)}" x="${x - R}" y="${y - R}" width="${R * 2}" height="${R * 2}"/><circle cx="${x}" cy="${y}" r="${R}" class="rg"/>` : ''}${b && on ? (pcs && nicU(n.id) ? `<circle cx="${x + R * 0.74}" cy="${y + R * 0.74}" r="9.5" class="nb"/><text x="${x + R * 0.74}" y="${y + R * 0.74 + 4.5}" class="no nbt">${big.indexOf(n) + 1}</text>` : `<text x="${x}" y="${y + 5}" class="no">${big.indexOf(n) + 1}</text>`) : ''}</g>`;
    if (!b) continue;
    const t = nm(n),
      p = !on && pc(n) >= 1 ? ` ${Math.round(pc(n))}%` : '',
      w = tw(t + p) + 4,
      h = 17;
    let best = null,
      bs = 1e9;
    for (const [i, [dx, dy]] of [
      [R + 5, -h / 2],
      [-R - 5 - w, -h / 2],
      [-w / 2, R + 4],
      [-w / 2, -R - 4 - h],
      [R + 1, R - 2],
      [-R - 1 - w, R - 2],
      [R + 1, -R - h + 2],
      [-R - 1 - w, -R - h + 2]
    ].entries()) {
      const q = [x + dx, y + dy, x + dx + w, y + dy + h];
      let s = i * 3;
      if (q[0] < 2 || q[2] > W0 - 2 || q[1] < 2 || q[3] > H0 - 2) s += 5000;
      for (const u of box) s += over(q, u) * 4;
      for (const u of pts) if (u[0] > q[0] - 2 && u[0] < q[2] + 2 && u[1] > q[1] - 1 && u[1] < q[3] + 1) s += 45;
      if (s < bs) {
        bs = s;
        best = q;
      }
    }
    box.push(best);
    tx += `<text x="${best[0] + 2}" y="${best[1] + 13}" class="nm${on ? ' on' : ''}">${esc(t)}<tspan class="pc">${p}</tspan></text>`;
  }
  const bg = D.BG[S.asc] || [(x0 + x1) / 2, (y0 + y1) / 2],
    RC = [px({ x: bg[0] }), py({ y: bg[1] })];
  const c0 = m.get(asel),
    cur = c0 && c0.t !== 5 && !pickd.has(asel) && aCost(aAdd(r.A.order, asel) || []) > aMax() ? c0 : null; // 포인트가 모자라서 못 찍은 노드
  $('t-asc').innerHTML =
    `<div class="board"><svg viewBox="0 0 ${W0} ${H0}" role="group" aria-label="${esc(cn(S.asc))} 전직 판"><circle cx="${RC[0]}" cy="${RC[1]}" r="${1490 * k}" class="plate"/><circle cx="${RC[0]}" cy="${RC[1]}" r="${1455 * k}" class="plate2"/>${ln}${nd}${tx}</svg><div class="zoom"><button class="btn" data-az="1.4" aria-label="확대">+</button><button class="btn" data-az=".7" aria-label="축소">−</button><button class="btn" data-az="0" aria-label="전체 보기">⤢</button></div></div>
  <div class="asl"><div class="row ash"><h2 class="gr">${esc(cn(S.asc))} <small><b>${aCost(r.A.order)}/${aMax()}</b>포인트</small></h2>${r.A.man && IM ? '<button class="lk" data-xr="1">불러온 대로 되돌리기</button>' : ''}${GM && gyV ? '' : `<button class="btn" data-nf="a"${aCost(r.A.order) >= aMax() ? ' disabled' : ''}>추천 전직 채우기</button><button class="btn" data-nb="a"${nbHas('a') ? '' : ' disabled'}>뒤로가기</button>`}</div>${advBox('asc')}<p class="dim">${aMax() ? '왼쪽에서 노드를 누르면 찍히고, 한 번 더 누르면 빠져요. 마우스를 올리면 효과가 보여요.' : '전직 포인트는 레벨 24부터 반영돼요.'}</p>${cur ? `<div class="ui wear"><b>${esc(nm(cur))}</b>${aAct(cur)}</div>` : ''}<ol class="ord">${big
    .map((n, i) => {
      const p = r.A.pick(n.id);
      return `<li><button data-a="${n.id}" class="${asel === n.id ? 'on' : ''}">${nicH(n.id, i + 1)}<span class="gr"><b>${esc(nm(n))}</b>${p !== null ? ` → ${esc(T(n.e.o[p][3], n.e.o[p][0]))}` : ''} <small class="dim">${n.e.f ? '무료 선택' : `누적 ${ptAt[n.id]}점`}${pc(n) ? `, <span class="up">${pc(n)}%</span>` : ''}</small><br><span class="ds">${(p !== null && !n.s.length ? n.e.o[p][1] : n.s).map(line).join('<br>')}</span></span></button>${n.e.o ? `<div class="aop" role="group" aria-label="선택지">${n.e.o.map((q, k) => `<button data-xo="${n.id}" data-xi="${k}" class="${k === p ? 'on' : ''}" aria-pressed="${k === p}" title="${esc(q[1].map(z => T(D.S[z][1], D.S[z][0])).join('\n'))}">${esc(T(q[3], q[0]))}</button>`).join('')}</div>` : ''}</li>`;
    })
    .join('')}</ol></div>`;
  avInit(W0, H0);
}
// ---- 패시브·전직 노드 그림: 노드 번호에 맞는 그림 이름만 들고 있고(nicons.json), 그림은 dist/img/(PoE2DB에서 받은 것)에서 불러온다. 못 불러오면 원래 동그라미로 둔다
let NIC = null;
const NIM = new Map(),
  nicU = id => {
    const i = NIC?.n[id];
    return i === undefined || NIC.x.has(i) ? '' : `${AT}img/Art/2DArt/SkillIcons/${NIC.u[i]}.webp`;
  };
fetch(AT + 'nicons.json?v=fc4775f0')
  .then(x => x.json())
  .then(x => {
    NIC = { ...x, x: new Set() };
    if (!r || S.nw) return;
    asc();
    info();
    paint();
    mcUp();
  })
  .catch(() => {});
const nicBad = u => {
  const i = NIC?.u.findIndex(p => u.endsWith(`/${p}.webp`));
  if (i >= 0) NIC.x.add(i);
};
// 지도용: 둥글게 자른 그림. 아직 안 왔으면 0을 돌려주고, 오면 다시 그린다
function nicC(id) {
  const u = nicU(id);
  if (!u) return 0;
  let z = NIM.get(u);
  if (z) return z.c || 0;
  z = { c: 0 };
  NIM.set(u, z);
  const im = new Image();
  im.decoding = 'async';
  im.onload = () => {
    const c = document.createElement('canvas'),
      n = (c.width = c.height = Math.max(96, Math.min(192, im.naturalWidth || 96))),
      g = c.getContext('2d');
    g.beginPath();
    g.arc(n / 2, n / 2, n / 2, 0, 7);
    g.clip();
    g.imageSmoothingQuality = 'high';
    g.drawImage(im, 0, 0, n, n);
    z.c = c;
    paint();
  };
  im.onerror = () => {
    nicBad(u);
    paint();
  };
  im.src = u;
  return 0;
}
// 이미 받아 둔 그림만. 새로 받지는 않는다
const nicP = id => NIM.get(nicU(id))?.c || 0;
// 글 안에 넣는 그림. no를 주면 귀퉁이에 번호를 붙인다
const nicH = (id, no, c = '') => {
  const u = nicU(id);
  return u
    ? `<span class="nic" style="--rc:${c || 'var(--ac)'}"><img src="${u}" alt="" width="40" height="40" loading="lazy">${no ? `<b>${no}</b>` : ''}</span>`
    : no
      ? `<span class="no"${c ? ` style="--rc:${c}"` : ''}>${no}</span>`
      : '';
};
document.addEventListener(
  'error',
  e => {
    const i = e.target,
      u = i.currentSrc || i.href?.baseVal || i.src;
    if (!u || !/SkillIcons/.test(u) || !(i.closest?.('.nic') || i.closest?.('.an'))) return;
    nicBad(u);
    const s = i.closest('.nic');
    if (s) {
      const b = s.querySelector('b');
      if (b) {
        s.className = 'no';
        s.textContent = b.textContent;
      } else s.remove();
    } else i.remove();
  },
  true
);
// ---- 장비: 안쪽 탭
const RES = [
  ['생명력', /maximum life/i],
  ['화염 저항', /fire resistance|all elemental resist/i],
  ['냉기 저항', /cold resistance|all elemental resist/i],
  ['번개 저항', /lightning resistance|all elemental resist/i],
  ['카오스 저항', /chaos resistance/i],
  ['정신력', /to spirit$/i],
  ['이동 속도', /movement speed/i]
];
function lose(q) {
  const has = q.u.m.map(i => D.S[i][0]);
  return RES.filter(z => q.s.mods.some(m => z[1].test(m[0])) && !has.some(t => z[1].test(t) && !/^-|reduced|less/.test(t))).map(
    z => `${z[0]} ${(q.s.mods.find(m => z[1].test(m[0]))[0].match(/\+?\d+%?/) || [''])[0]}`
  );
}
const josa = w => {
  const c = w.charCodeAt(w.length - 1) - 44032;
  return c < 0 || c > 11171 ? '이(가)' : c % 28 ? '이' : '가';
};
function reason(q) {
  const o = [],
    C = E.COND,
    sk = gn(r.P.g),
    g = q.F.find(f => f.gs),
    tr = q.F.find(f => f.ty === 'trig');
  if (q.tier === 1)
    o.push(
      q.n
        ? `${esc(sk)} 유저 ${q.n.toLocaleString()}명 중 ${q.pct}%가 써요.`
        : `같은 스킬을 쓰는 ${esc(cn(r.P.U.sa))} 유저의 ${q.pct}%가 써요.`
    );
  else if (q.pct) o.push(`실제 사용률은 ${q.pct}%예요.`);
  if (g) {
    const G = D.GS[g.gs],
      h = K.granted(r, g.gs, { boss: S.boss, q: S.q, uni: { ...WU, [q.s.id]: q.u } }, nodes, IM?.gs?.[g.gs]),
      nn = T(G.k, g.gs);
    let kk = tr ? tr.k : [];
    if (kk.length > 1) kk = kk.filter(k => !['slam', 'attack', 'strike'].includes(k));
    o.push(
      tr
        ? `${kk.length ? kk.map(k => C[k]).join('·') + ' 조건을' : '조건을'} 채우면 <b>${esc(nn)}</b>${josa(nn)} 자동으로 발동해요.`
        : `<b>${esc(nn)}</b> 스킬을 줘요. 이 스킬을 쓰려고 끼는 고유예요.`
    );
    {
      const u = r.P.U.e,
        gp = u ? Math.max(E.pctOf(u.m, g.gs), E.pctOf(u.p, g.gs)) : 0;
      if (gp >= 5)
        o.push(
          `${esc(sk)} 유저의 ${gp}%가 <b>${esc(nn)}</b>${josa(nn) === '이' ? '을' : josa(nn) === '가' ? '를' : '을(를)'} 실제로 써요.`
        );
    }
    o.push(
      h && X
        ? `${tr ? '발동' : '사용'} 1회 피해는 약 <b>${fm(h.hit)}</b>이고, ${esc(sk)} ${(h.hit / Math.max(1, X.a.hit)).toFixed(1)}회분이에요.${h.cd ? ` 재사용 대기시간은 ${h.cd}초예요.` : ''} ${tr ? '발동' : '사용'} 횟수는 전투마다 달라서 위 DPS에는 더하지 않았어요.`
        : '이 스킬의 효과는 DPS에 포함되지 않았어요.'
    );
  }
  for (const f of q.F.filter(f => f.ty === 'key')) {
    const k = f.key,
      n = T(k.k, k.n),
      ks = k.s.map(line).join(', '),
      GB = k.n === "Giant's Blood";
    let cost = 0;
    if (!nodes.includes(k.id)) {
      const pa = path(k.id);
      cost = pa ? pa.length : 0;
    }
    o.push(
      `키스톤 <b>${esc(n)}</b>${josa(n) === '이' ? '을' : '를'} 패시브 포인트 없이 줘요${cost > 1 ? ` (트리에서 찍으려면 지금 빌드에서 ${cost}포인트 더 필요)` : nodes.includes(k.id) ? '. 끼면 트리에서 이 키스톤에 쓴 포인트를 다른 데 쓸 수 있어요' : ''}. <span class="dim">${esc(n)}: ${ks}</span>`
    );
    if (GB)
      o.push(
        `양손 무기를 한 손에 들 수 있어서 반대 손에 방패나 셉터, 두 번째 양손 무기를 낄 수 있어요.${q.u.m.some(i => /Ignore Strength Requirements/.test(D.S[i][0])) ? ' 능력치 요구사항이 3배가 되는 단점은 "주 무기의 힘 요구사항 무시"가 막아 줘요.' : ''}`
      );
    if (f.kp >= 5)
      o.push(
        `이 스킬 유저의 ${f.kp}%가 ${esc(n)}${josa(n) === '이' ? '을' : '를'} 써요${
          GB && r.P.U.s
            ? `. 가장 많은 무기 구성: ${r.P.U.s.w
                .slice(0, 2)
                .map(z => `${esc(cfgn(z[0]))} ${z[1]}%`)
                .join(', ')}`
            : '.'
        }`
      );
    if (/avatar of fire/i.test(k.n) && r.P.mainEl !== 'fire' && !q.swap)
      o.push('화염 외의 피해를 줄 수 없게 되니 화염 빌드가 아니면 주 무기로 끼지 마세요.');
  }
  if (q.hit.length) o.push(`이 빌드와 맞는 조건: ${q.hit.map(k => C[k]).join(', ')}`);
  for (const f of q.F.filter(f => f.ty === 'conv')) {
    const a = EKK[f.cv[0]] || '원소',
      b = EKK[f.cv[1]] || f.cv[1];
    o.push(`${a} 피해를 ${b} 피해로 ${f.cv[2]}% 바꿔요. ${a} 전용 패시브와 보조 젬은 ${b} 쪽으로 바꿔야 해요.`);
  }
  if (q.swap)
    o.push('무기 교체 칸(무기 세트 2)에 끼는 고유예요. 주 무기는 그대로 두고 이 고유의 스킬이나 효과만 꺼내 써요. DPS에는 넣지 않았어요.');
  if (!o.length) o.push('수치 옵션이 이 빌드와 맞아요.');
  return o;
}
const bkeys = q => q.hit.filter(k => E.BOOST[k] && (q.F.some(f => f.ty === 'trig' && f.k.includes(k)) || q.tier !== 3));
const UN = {
  Ring: '반지',
  Amulet: '목걸이',
  Belt: '허리띠',
  "Prospero's Coin": '동전',
  Boots: '장화',
  Gloves: '장갑',
  Helmet: '투구',
  'Body Armour': '갑옷',
  Quiver: '화살통',
  Shield: '방패',
  Buckler: '버클러',
  Focus: '집중구',
  Jewel: '주얼',
  Charm: '호신부',
  Bow: '활',
  Crossbow: '석궁',
  Spear: '창',
  Quarterstaff: '육척봉',
  'One Handed Mace': '한손 철퇴',
  'Two Handed Mace': '양손 철퇴',
  'One Handed Sword': '한손 검',
  'Two Handed Sword': '양손 검',
  Dagger: '단검',
  Talisman: '부적',
  Wand: '마법봉',
  Staff: '지팡이',
  Sceptre: '셉터',
  'Trap Tool': '덫 도구',
  Trap: '덫',
  Unarmed: '맨손',
  'One Handed Axe': '한손 도끼',
  'Two Handed Axe': '양손 도끼',
  Flail: '도리깨',
  Claw: '클로'
};
const cfgn = n =>
  T(
    n
      .split(' / ')
      .map(p => {
        const d = /^Dual /.test(p),
          k = p.replace(/^Dual /, ''),
          t = { 'Two Handed Sword': '양손 검', Sword: '한손 검', 'Two Handed Mace': '양손 철퇴', Mace: '한손 철퇴' }[k] || UN[k] || k;
        return d ? `${t} 2개` : t;
      })
      .join(' + '),
    n
  );
const iname = n => {
  const m = n.match(/^(Rare|Magic|Normal) (.*)$/);
  return m ? T({ Rare: '희귀', Magic: '마법', Normal: '일반' }[m[1]] + ' ' + (UN[m[2]] || m[2]), n) : n;
};
const why1 = q => {
  const f = q.F.find(f => f.ty === 'trig' || f.gs) || q.F.find(f => f.ty === 'key') || q.F[0];
  return f ? uv(q.s, q.u, f.i) : q.u.m.length ? uv(q.s, q.u, q.u.m[0]) : '';
};
const wbtn = (q, on) =>
  q.swap
    ? '<span class="tg">무기 세트 2</span>'
    : `<button class="btn${on ? ' on' : ''}" data-w="${esc(q.u.n)}" data-sl="${esc(q.s.id)}" aria-pressed="${on}" aria-label="${esc(gn(q.u))} ${on ? '착용 중' : '착용'}">${on ? '착용 중' : '착용'}</button>`;
// 부위를 누르면 그 줄 바로 아래에 열리는 교체 칸
// 불러온 고유는 범위 대신 내 수치를 보여 준다
const uv = (s, u, i) => {
    const im = s && s.im && s.im.u === u ? s.im : null;
    if (!im) return st(i);
    const k = D.S[i][0].replace(/[+-]?(?:\(-?[\d.]+-+[\d.]+\)|\d+(?:\.\d+)?)/g, '#').toLowerCase(),
      j = im.lines.findIndex(l => l.replace(/[+-]?\d+(?:\.\d+)?/g, '#').toLowerCase() === k);
    const tr = (im.tr[j] || [])[1];
    return j < 0 || (S.lang !== 'en' && (!tr || tr === im.lines[j])) ? st(i) : T(tr, im.lines[j]);
  },
  ulin = (q, i) => {
    const a = uv(q.s, q.u, i),
      b = st(i);
    return a === b ? line(i) : esc(a);
  };
const mineS = s => !!(s.im && !s.im.u);
// 부위에 낄 수 있는 모든 고유를 이름·기본 아이템·효과로 찾는다
let uq = '';
const uWk = u => (/Weapon|무기|보조/.test(u.sl) || WOF.test(u.ty) ? wpKey(u.ty + '|' + (u.su || '')) : '');
const canU = (u, s) => {
  if (u.alt || u.sl !== s.sl) return false;
  const n = s.name;
  if (s.id === 'Weapon 1' || n === '보조 무기') return u.ty + '|' + (u.su || '') === s.key;
  if (n === '화살통') return u.ty === 'Quiver';
  if (n === '집중구') return u.ty === 'Focus';
  if (n === '방패') return u.ty === 'Shield' && u.su !== 'Evasion';
  if (n === '버클러') return u.ty === 'Shield' && u.su === 'Evasion';
  return true;
};
function uFind(s) {
  guPD = {};
  const nz = t => t.toLowerCase().replace(/\s/g, ''),
    q = nz(uq),
    P = E.pctOf,
    wA = gW(s.id),
    A = D.U.filter(
      u =>
        (canU(u, s) ||
          (wA &&
            !(gset === 2 && S.tab === 'gear') &&
            uWk(u) &&
            (s.id === 'Weapon 1' ? !WOF.test(uWk(u)) : WOF.test(uWk(u)) && wpFit(uWk(u), r.P.weapon)))) &&
        !u.alt &&
        lvOk(u.l)
    ),
    hit = u => {
      if (nz(`${u.k || ''} ${u.n} ${u.bk || ''} ${u.b}`).includes(q)) return 2;
      return u.m.some(i => nz(`${D.S[i][1] || ''} ${D.S[i][0]}`).includes(q)) ? 1 : 0;
    };
  const L = A.map(u => ({ u, h: q ? hit(u) : 1, p: P(s.use, u.n) }))
      .filter(z => z.h)
      .sort((a, b) => b.h - a.h || b.p - a.p || gn(a.u).localeCompare(gn(b.u), 'ko')),
    dU = u => {
      if (WU[s.id] === u) {
        guPD[u.n] = X ? X.a.dps : null;
        return 0;
      }
      if (!X || !canU(u, s)) {
        guPD[u.n] = null;
        return -9;
      }
      const x = K.calc(r, { boss: S.boss, q: S.q, part, uni: { ...WU, [s.id]: u } }, nodes);
      guPD[u.n] = x ? x.a.dps : null;
      return x ? x.a.dps / Math.max(1, X.a.dps) - 1 : 0;
    },
    M = L.slice(0, 40)
      .map(z => ({ ...z, d: dU(z.u) }))
      .sort((a, b) => b.h - a.h || Math.round((b.d - a.d) * 200) || b.p - a.p)
      .slice(0, 20);
  guL = M.map(z => z.u.n);
  return {
    n: wnC(L.length, M.length),
    x: wnO(),
    h:
      M.map(({ u, p, d: d9 }) => {
        const on = WU[s.id] === u,
          ow = !canU(u, s),
          m = q ? u.m.filter(i => nz(`${D.S[i][1] || ''} ${D.S[i][0]}`).includes(q)) : [],
          ef = [...new Set([...m, ...E.effects(u).map(f => f.i), ...u.m])].slice(0, 3);
        return guRow(u, {
          d: on || ow || !X ? undefined : d9,
          on,
          s: `${ow ? `${wpNm(uWk(u))}, ` : ''}${esc(T(u.bk, u.b))}${u.l > S.lv ? `, <span class="dn">레벨 ${u.l} 필요</span>` : ''}${p ? `, 유저 ${p}%` : ''}<br>${ef.map(i => esc(st(i))).join('<br>')}`,
          b: guBt(u, on, `data-w="${esc(u.n)}" data-sl="${esc(s.id)}" data-ua="1"`)
        });
      }).join('') || '<p class="dim">검색 결과가 없어요</p>'
  };
}
let uop = null,
  rop = false;
const NKR = ['화염', '냉기', '번개', '카오스'],
  RCOL = ['#ff7a4a', '#7fd0ff', '#ffe45e', '#d58bff'],
  RKEY = ['fire', 'cold', 'lightning', 'chaos'],
  sg0 = v => (v > 0 ? '+' + v : v < 0 ? '−' + -v : '0');
// 저항 네 칸: 착용 장비 맨 위
function resBox() {
  if (!RSV) return '';
  const [a, b] = RSV,
    miss = [0, 1, 2, 3].map(i => (a.ok[i] ? (b && !b.ok[i] ? b.cap[i] - b.t[i] : 0) : a.cap[i] - a.t[i]));
  const card = i => {
    const im = i === 3 && a.imm,
      C = GM && S.hand && !IM ? GRC.find(z => S.lv <= z[0]) : null,
      tg = C ? C[i === 3 ? 4 : 3] : 0,
      bad = C ? a.t[i] < tg && a.v[i] < a.cap[i] : miss[i] > 0;
    return `<span class="rb" style="--e:${RCOL[i]}"><em>${ek(RKEY[i])}</em><b>${im ? '면역' : `${a.v[i]}%`}</b>${im ? '' : `<small class="${bad ? 'dn' : 'dim'}">${C && a.t[i] < a.cap[i] ? (bad ? `구간 목표 ${tg}%까지 ${tg - a.t[i]}% 부족` : tg ? `구간 목표 ${tg}% 충족` : '') : bad ? `${a.ok[i] ? RM(2) + '에서 ' : ''}${miss[i]}% 부족` : a.t[i] > a.cap[i] ? `${a.t[i] - a.cap[i]}% 초과` : '최대'}</small>`}</span>`;
  };
  const rows = x => [
      [r.gy && S.lv < 66 ? '캠페인 페널티' : '엔드게임 페널티', x.R.pen],
      [IM && IM.q.length ? '캠페인 보상' : '캠페인 고정 보상', x.R.quest],
      ['패시브', x.R.tree],
      ['전직', x.R.asc],
      ['고유 장비', x.R.uniq],
      ['장비 기본 옵션', x.R.base],
      [IM ? '희귀·마법 장비 옵션' : '희귀 장비 옵션', x.gear],
      ...(x.R.jew ? [['주얼', x.R.jew]] : []),
      ...(x.R.ban ? [['깃발', x.R.ban]] : []),
      ...(x.R.bst ? [['길들인 몬스터', x.R.bst]] : [])
    ],
    sum = x => rows(x).reduce((q, z) => q.map((v, i) => v + z[1][i]), [0, 0, 0, 0]);
  const tb = x => {
    const s = sum(x),
      d = x.t.map((v, i) => v - s[i]);
    return `<div class="rtw"><table class="rt"><thead><tr><th></th>${RKEY.map((k, i) => `<th style="color:${RCOL[i]}">${ek(k)}</th>`).join('')}</tr></thead><tbody>${[...rows(x), ...(d.some(Boolean) ? [['특수 효과', d]] : [])].map(([n, v]) => `<tr><th>${n}</th>${v.map(q => `<td${q ? '' : ' class="dim"'}>${sg0(q)}</td>`).join('')}</tr>`).join('')}<tr class="sum"><th>합계</th>${x.t.map(v => `<td>${v}%</td>`).join('')}</tr><tr><th>최대치</th>${x.cap.map(v => `<td>${v}%</td>`).join('')}</tr></tbody></table></div>`;
  };
  const why = b
    ? [0, 1, 2, 3]
        .filter(i => miss[i] > 0 && a.ok[i])
        .map(i => {
          const g = x => x.R.uniq[i] + x.R.base[i] + x.gear[i],
            w = g(a) - g(b),
            t = x => x.R.tree[i],
            p = t(a) - t(b),
            L = [...(w > 0 ? [`무기·방패와 거기 낀 룬에서 ${w}%`] : []), ...(p > 0 ? [`전용 패시브에서 ${p}%`] : [])];
          return L.length ? `<p class="dim">${NKR[i]} 저항이 세트 2에서 낮은 이유: 세트 1보다 ${L.join(', ')} 적어요.</p>` : '';
        })
        .join('')
    : '';
  const el = miss.slice(0, 3).some(v => v > 0),
    ch = miss[3] > 0 && !a.imm,
    note = IM
      ? el || ch
        ? '불러온 장비로는 저항이 모자라요. 부족한 만큼 장비 옵션, 룬, 주얼로 채우세요.'
        : ''
      : S.hand
        ? ''
        : el
          ? '고유가 많아서 희귀 장비 칸만으로는 다 못 채워요. 고유 하나를 희귀로 바꾸거나 룬과 주얼로 채우세요.'
          : ch
            ? '원소 저항부터 채웠고, 카오스는 남은 칸만큼만 넣었어요.'
            : '';
  return `<section class="resw" aria-label="저항"><details id="rsd"${rop ? ' open' : ''}><summary><strong>저항</strong>${[0, 1, 2, 3].map(card).join('')}<u>계산 내역</u></summary>${why}${b ? `<h3>${tag2(1)}</h3>` : ''}${tb(a)}${b ? `<h3 style="margin-top:14px">${tag2(2)}</h3>${tb(b)}` : ''}<p class="dim">${IM ? `불러온 장비에 실제로 붙은 수치예요. ${IM.q.length ? '호신부와 조건부 옵션은' : '호신부, 조건부 옵션과 캠페인 선택 보상은'}` : '희귀 장비를 각 부위에 적힌 저항 수치대로 맞췄을 때예요. 룬, 주얼, 호신부, 조건부 옵션과 캠페인 선택 보상은'} 넣지 않았어요. 스킬 젬이 주는 저항은 깃발처럼 잠깐 켜지는 효과뿐이라 역시 뺐어요.</p></details>${
    advOf('gear').some(z => z.key === 'res')
      ? `<ul class="avl">${advOf('gear')
          .filter(z => z.key === 'res')
          .map(z => advLi(z))
          .join('')}</ul>`
      : note
        ? `<p class="dim">${note}</p>`
        : ''
  }</section>`;
}
// 세트 2 장비 시뮬레이션
const rb2 = () => (RB && RB.set === 2 ? on2(() => rbBox(rbS())) : '');
$('t-gear').addEventListener('change', e => {
  const b = e.target.dataset.w2,
    v = e.target.value;
  if (!b) return;
  GD = '';
  const u = { ...S.ws.u };
  if (v === '@') delete u[b];
  else u[b] = v.startsWith('u:') ? v.slice(2) : v;
  S.ws = { ...S.ws, u };
  const y = $('t-gear').scrollTop,
    w = scrollY;
  save();
  draw1();
  paint();
  $('t-gear').scrollTop = y;
  scrollTo(0, w);
  $('t-gear').querySelector(`[data-w2="${b}"]`)?.focus({ preventScroll: true });
});
$('t-gear').addEventListener(
  'toggle',
  e => {
    if (e.target.id === 'rsd') rop = e.target.open;
  },
  true
);
$('t-gear').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  const d = b.dataset,
    R = $('t-gear'),
    foc = q => R.querySelector(q)?.focus({ preventScroll: true }),
    see = () => [...R.querySelectorAll('.opt')].pop()?.scrollIntoView({ block: 'nearest' });
  if (d.g) {
    gShut();
    gtab = d.g;
    gear();
    R.scrollTop = 0;
    foc(`[data-g=${d.g}]`);
  } else if (d.orr) {
    GD = '';
    mtOff(d.orr);
    redo(() => {
      const q = { ...S.ed.rr };
      delete q[d.orr];
      S.ed.rr = q;
      const u = IM.slots[d.orr]?.u;
      if (u) S.uw[d.orr] = u.n;
    });
  } else if (d.ur) {
    const m = {};
    for (const k in WU) m[k] = WU[k].n;
    if (m[d.us] === d.ur) {
      delete m[d.us];
      S.uni = 2;
      S.uw = m;
    }
    S.xu = { ...S.xu, [d.us]: (S.xu?.[d.us] || []).filter(n => n !== d.ur) };
    const y = scrollY;
    gen(1);
    gear();
    scrollTo(0, y);
    foc('#uxq');
  } else if (d.w !== undefined) {
    const id = d.sl;
    if (gset === 2 && gW(id) && S.tab === 'gear') {
      gShut();
      S.ws = { ...S.ws, u: { ...S.ws.u, [id]: d.w } };
      save();
      draw1();
      paint();
      return;
    }
    {
      const u = gW(id) && d.w && D.U.find(q => q.n === d.w && !q.alt),
        z = u && r.E.find(q => q.id === id),
        k = u ? uWk(u) : '';
      if (u && k && (!z || !canU(u, z))) {
        gShut();
        wpGo(
          id,
          u.b,
          () => {
            mtOff(id);
            S.uni = 2;
            S.uw = { ...Object.fromEntries(Object.entries(WU).map(([k, q]) => [k, q.n])), [id]: u.n };
            S.xu = { ...S.xu, [id]: [u.n] };
            if (S.ri?.[id]) S.ri = { ...S.ri, [id]: { ...S.ri[id], on: 0 } };
          },
          k
        );
        return;
      }
    }
    const mt9 = S.mt?.[id],
      on = (WU[id]?.n || '') === d.w;
    GD = '';
    uq = guQ = '';
    mtOff(id);
    const cu = S.ri?.[id]?.on;
    if (on && !d.w && !cu && !mt9) return;
    if (cu) S.ri = { ...S.ri, [id]: { ...S.ri[id], on: 0 } };
    if (d.ua && !on && !REC[id].some(z => z.u.n === d.w)) S.xu = { ...S.xu, [id]: [...(S.xu?.[id] || []), d.w] };
    const n = on ? '' : d.w,
      m = {};
    for (const k in WU) m[k] = WU[k].n;
    if (n) m[id] = n;
    else delete m[id];
    const B = new Set();
    for (const s of r.E)
      for (const z of REC[s.id])
        if (m[s.id] === z.u.n && !(z === REC[s.id][0] && z.tier === 1 && z.pct >= 40)) bkeys(z).forEach(k => B.add(k));
    const y = scrollY;
    S.uni = 2;
    S.uw = m;
    S.boost = [...B];
    gen(1);
    gear();
    scrollTo(0, y);
    foc(`[data-sl="${CSS.escape(id)}"][data-w="${CSS.escape(n)}"]`);
  }
});
// 판의 노드는 누를 때마다 찍거나 뺀다. 목록은 판에서 어디인지 보여 주기만 한다
const apick = e => {
  const g = e.target.closest('[data-a]');
  if (!g || g.classList.contains('st')) return;
  const id = +g.dataset.a,
    bt = g.tagName === 'BUTTON';
  if (bt) {
    asel = asel === id ? null : id;
    asc();
  } else {
    if (GM && gyV) return;
    const L = r.A.order;
    if (L.includes(id)) {
      aSet(aCut(L, id));
    } else {
      const N = aAdd(L, id);
      if (!N) return;
      if (aCost(N) > aMax()) {
        asel = asel === id ? null : id;
        asc();
      } else aSet(N);
    }
  }
  if (bt || e.type === 'keydown')
    $('t-asc')
      .querySelector(`${bt ? 'button' : 'g'}[data-a="${id}"]`)
      ?.focus();
};
$('t-asc').addEventListener('click', apick);
$('t-asc').addEventListener('keydown', e => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.tagName === 'g') {
    e.preventDefault();
    apick(e);
  }
});
// ---- 무기 세트
const RM = n => (S.lang === 'en' ? 'Set ' + n : '세트 ' + n),
  SETC = ['', '#ff6b6b', '#5fe08a'],
  SETS = () => {
    if (plE()) {
      const g = plNow();
      return g.A.length || g.B.length ? { 1: new Set(g.A), 2: new Set(g.B) } : null;
    }
    return S.ws.on && WS && (WS.B.length || (S.ws.gw && WS.A.length)) ? { 1: new Set(WS.A), 2: new Set(WS.B) } : null;
  };
function wsList() {
  const q = $('wsq').value.trim().toLowerCase().replace(/\s/g, ''),
    O = WS.c.O,
    row = g =>
      `<button data-wk="${esc(g.n)}" class="${g === WS.c.g && !WS.sg ? 'on' : ''}"><span class="gr">${esc(gn(g))}</span><small class="el" style="--e:${EC[elOf(g)]}">${ek(elOf(g))}</small><small class="dim wp">${g === r.P.g ? '주력 스킬' : users(g.n) >= E.MINN ? `${users(g.n).toLocaleString()}명 사용` : r.F.find(z => z.g === g)?.pct ? `유저 ${r.F.find(z => z.g === g).pct}%` : ''}</small></button>`,
    f = L =>
      L.filter(g => !q || (g.k.replace(/\s/g, '') + ' ' + g.n.toLowerCase().replace(/\s/g, '') + ' ' + EKK[elOf(g)]).includes(q))
        .map(row)
        .join(''),
    a = f(O.A),
    b = f(O.B),
    c = f(O.C);
  const s0 = sgW()
    ? `<p>무기가 주는 스킬</p><button data-wk="@sig" class="${WS.sg ? 'on' : ''}"><span class="gr">힘의 부적</span><small class="dim wp">부적만 깔고 세트 1로 공격</small></button>`
    : '';
  $('wsl').innerHTML =
    s0 +
      (a ? `<p>이 빌드에서 쓰는 스킬</p>${a}` : '') +
      (b ? `<p>${esc(cn(S.asc))} 스킬</p>${b}` : '') +
      (c ? `<p>다른 스킬</p>${c}` : '') || '<p>검색 결과가 없어요.</p>';
}
const wsPop = o => {
  const p = $('wsp');
  if (!p) return;
  p.hidden = !o;
  $('ws-sk').setAttribute('aria-expanded', o);
  if (o) {
    $('wsq').value = '';
    wsList();
    $('wsq').focus();
  }
};
const tag2 = n => `<span class="ws${n}">${RM(n)}</span>`;
// 왼손·오른손 칸: 세트마다 따로 고른다
const HN = id => (id === 'Weapon 1' ? '왼쪽 칸 (주 무기)' : '오른쪽 칸 (보조)'),
  wOth = (s, L) => {
    const h = new Set(L.map(z => z.u.n));
    return D.U.filter(u => !u.alt && !h.has(u.n) && canU(u, s) && lvOk(u.l)).sort((a, b) => gn(a).localeCompare(gn(b)));
  };
const wOp = (v, t, on, c) => `<option value="${esc(v)}" class="q-${c || 'em'}"${on ? ' selected' : ''}>${esc(t)}</option>`,
  wUni = (s, L, cur) => {
    const O = wOth(s, L),
      f = (u, p) => wOp('u:' + u.n, fulN(u) + (p ? ` (유저 ${p}%)` : ''), cur === u.n, 'u');
    return (
      (L.length ? `<optgroup label="추천 고유">${L.map(z => f(z.u, z.pct)).join('')}</optgroup>` : '') +
      (O.length ? `<optgroup label="다른 고유">${O.map(u => f(u)).join('')}</optgroup>` : '')
    );
  };
function ws2Sel(Z, id) {
  const z = Z.SL.find(z => z.id === id);
  if (!z) return id === 'Weapon 1' ? '' : `<label>${HN(id)}<select disabled><option>비어 있음</option></select></label>`;
  const s1 = z.s1,
    v = z.v,
    nm1 = s1 ? (WU[id] ? gn(WU[id]) : s1.base ? bn(s1.base) : '') : '',
    eq = s1 && (id === 'Weapon 2' || Z.can),
    own = z.own || (IM && IM.slots[id + ' Swap']),
    im = own && IM?.slots[id + ' Swap'],
    cur = v === '=' || v === '-' ? '' : z.u ? z.u.n : '',
    def = v === undefined;
  return `<label>${HN(id)}<select data-w2="${esc(id)}" aria-label="${RM(2)} ${HN(id)}">${eq ? wOp('=', `세트 1과 같음: ${nm1}`, v === '=', rqS(s1, WU[id])) : ''}${im && !im.u ? wOp('@', `${T(im.bk, im.base)} (불러온 내 장비)`, def, rqI(im)) : ''}${S.ws.r?.[id] ? wOp('@r', `${T(KOI?.B[S.ws.r[id].b]?.[0], S.ws.r[id].b)} (${magZ(S.ws.r[id]) ? '마법' : '희귀'})`, v === '@r', magZ(S.ws.r[id]) ? 'mg' : 'ra') : ''}${GM && S.hand ? wOp('', '비어 있음', v !== '=' && v !== '-' && v !== '@r' && !z.u) : wOp('', `${z.s.rec && z.s.im ? bn(z.s.rec.base) : z.s.base ? bn(z.s.base) : ''} (추천 희귀)`, v !== '=' && v !== '-' && !z.u && !(def && im), 'ra')}${wUni(z.s, GM && S.hand ? [] : z.L, cur)}${id === 'Weapon 2' && !(GM && S.hand) ? wOp('-', '비워 두기', v === '-') : ''}</select></label>`;
}
const ws2Gap = Z => {
  const s = r.E.find(s => s.id === 'Weapon 2'),
    z = Z.SL.find(z => z.id === 'Weapon 2');
  return s && (!z || z.v === '-')
    ? `<p class="dn">세트 2 오른쪽 칸이 비어 있어요. 세트 1 ${esc(sn(s))}의 저항과 방어가 세트 2에서는 빠져요.</p>`
    : '';
};
// PoB 코드에서 읽은 것과 사이트가 고른 것을 나눠 적는다
const wsSrc = () => {
  const sp = [...IM.act.values()].some(a => a.set !== 3 && !a.G.src && !a.g.sp),
    t = (h, v, c = '') => `<span>${h} <b class="${c}">${v}</b></span>`;
  return `<p class="wsrc"><span class="dim">PoB 원본 정보</span>${t('세트별 무기', IM.slots['Weapon 1 Swap'] || IM.slots['Weapon 2 Swap'] ? '있음' : '없음')}${t('세트별 패시브', IM.B.length ? `${IM.A.length}점 / ${IM.B.length}점` : '없음')}${t('스킬별 세트', sp ? '있음' : '없음')}</p>`;
};
// 세트 2 무기가 세트 2 스킬에 주는 이득: 세트 1 무기를 그대로 들었을 때와 비교
const ws2Up = Z => {
  if (!Z.x || Z.SL.every(z => z.v === '=')) return '';
  let q = null;
  try {
    q = ZZ.build(r, nodes, { ...S.ws, sk2: Z.c.g.n, u: { 'Weapon 1': '=', 'Weapon 2': '=' } }, WU, { boss: S.boss, q: S.q });
  } catch (e) {
    return '';
  }
  const d0 = q && q.x && q.SL.every(z => z.v === '=') ? q.x.a.dps : 0,
    d = d0 ? Z.x.a.dps / d0 - 1 : 0;
  return `<div class="cry"><b>${esc(foeN(S.boss))} 상대 DPS <span class="up">${fm(Z.x.a.dps)}</span></b><span>조건을 다 채우면 ${fm(Z.x.b.dps)}이에요.</span>${d0 ? `<span>${esc(gn(Z.c.g))}에 세트 1 무기를 쓰면 ${fm(d0)}, 세트 2 무기를 쓰면 ${fm(Z.x.a.dps)}이에요 (${spc(d)}).</span>` : ''}</div>`;
};
// 세트 1 스킬 고르기는 맨 위 메뉴의 목록 창을 이 자리로 옮겨 쓴다
const ws1Back = () => {
  const p = $('skp');
  if (p && p.parentNode.id !== 'skw') {
    p.hidden = true;
    $('skw').append(p);
  }
};
$('t-ws').addEventListener('click', e => {
  if (!e.target.closest('#ws1-sk')) return;
  const p = $('skp'),
    o = p.parentNode.id !== 'ws1p' || p.hidden;
  ws1Back();
  if (o) {
    $('ws1p').append(p);
    p.hidden = false;
    $('ws1-sk').setAttribute('aria-expanded', true);
    $('skq').value = '';
    list();
    $('skq').focus({ preventScroll: true });
  } else $('ws1-sk').setAttribute('aria-expanded', false);
});
document.addEventListener('pointerdown', e => {
  if (!e.target.closest('#ws1p')) ws1Back();
});
$('t-ws').addEventListener('keydown', e => {
  if (e.key === 'Escape' && e.target.closest('#ws1p')) {
    ws1Back();
    $('ws1-sk').focus();
  }
});
$('t-ws').addEventListener('change', e => {
  if (e.target.id !== 'ws1-w') return;
  $('wep').value = e.target.value;
  $('wep').dispatchEvent(new Event('change', { bubbles: true }));
  $('ws1-w')?.focus({ preventScroll: true });
});
const wsKeep = f => {
  const y = $('t-ws').scrollTop,
    w = scrollY;
  f();
  $('t-ws').scrollTop = y;
  scrollTo(0, w);
};
// 세트별로 묶은 스킬 목록
const WSY = {
  main: '주력으로 때리는 스킬',
  wep: '이 세트 무기로 써야 DPS가 더 높아요',
  sub: '세트 2 공격 스킬',
  buff: '버프나 디버프를 걸고 세트 1로 돌아와 때려요',
  fit: '이 세트 무기로만 쓸 수 있어요',
  on: '한번 켜 두면 계속 유지돼요',
  auto: '직접 쓰지 않아도 저절로 나가요',
  any: '어느 무기로 써도 비슷해요',
  spi: '정신력이 한 세트에 다 안 들어가서 나눴어요',
  sig: '힘의 부적 위에서 세트 1 무기로 써요',
  in: '다른 스킬에 장착된 젬이라 같이 움직여요'
};
function wsCols(rows, sw) {
  const Z = WS,
    kid = new Set(r.F.filter(inPar).map(z => z.g)),
    own = g => kidsOf([...r.S.use, ...r.F].find(z => z.g === g)),
    all = [...new Set([...rows, ...r.S.use.map(z => z.g)])]
      .filter(g => !kid.has(g) || g === r.P.g || g === Z.c.g)
      .map(g => {
        const [v, y] = ZZ.split(g, r, Z, S.ws),
          no = [1, 2].filter(n => v & n && !ZZ.fit(g, r, sw[n - 1]));
        return { g, v, y, no };
      }),
    gs = n => {
      const E0 = n === 1 ? r.E : Z.q.E,
        U = n === 1 ? WU : Z.uni,
        O = [];
      for (const s of E0)
        if (/^Weapon/.test(s.id))
          for (const l of U[s.id] ? E.effects(U[s.id]).map(f => f.t || '') : s.im ? s.im.lines : s.mods.map(m => m[0])) {
            const m = l.match(/^Grants Skill: (?:Level \(?[\d-]+\)? )?(.+)$/i);
            if (m) {
              const lo = m[1].toLowerCase(),
                e = Object.keys(D.GS).find(k => k.toLowerCase() === lo),
                g = e ? D.GS[e] : D.G.find(q => q.n.toLowerCase() === lo);
              O.push([e || (g ? g.n : m[1]), g ? T(g.k, e || g.n) : m[1]]);
            }
          }
      return O;
    };
  const seg = z =>
      z.y === 'auto' || z.y === 'in'
        ? ''
        : `<div class="seg" role="group" aria-label="${esc(gn(z.g))} 무기 세트">${[
            [1, RM(1)],
            [2, RM(2)],
            [3, '공용']
          ]
            .map(
              ([n, t]) =>
                `<button data-ss="${n}" data-sg="${esc(z.g.n)}" class="s${n}${z.v === n ? ' on' : ''}" aria-pressed="${z.v === n}">${t}</button>`
            )
            .join('')}</div>`,
    why = z =>
      z.no.length
        ? `<small class="dn">${z.no.map(RM).join(', ')} 무기로는 못 써요</small>`
        : `<small>${z.y === 'set' ? (IM && IM.act.get(z.g.n)?.set === z.v ? 'PoB 코드에 적힌 대로예요' : '직접 골랐어요') : WSY[z.y]}</small>`;
  const col = (n, h, s) => {
    const L = all.filter(z => z.v === n),
      g1 = gs(1),
      g2 = gs(2),
      W =
        n === 3
          ? g1.filter(z => g2.some(q => q[0] === z[0]))
          : (n === 1 ? g1 : g2).filter(z => !(n === 1 ? g2 : g1).some(q => q[0] === z[0]));
    return `<div class="wcol c${n}"><h4>${h} <span class="dim">${s}</span></h4>${W.map(([e, k]) => {
      const g = D.GS[e],
        s0 = X && X.S.find(q => q.id === e),
        v = s0 ? X.gain(q => q === s0)[0] : 0;
      return `<div class="opt"><div class="gr"><b>${esc(k)}</b><small>${g && /\bbuff|\bcurse|\baura/i.test(g.d) ? (n < 3 ? `${RM(n)} 무기가 주는 버프 스킬` : '무기가 주는 버프 스킬') : n < 3 ? `${RM(n)} 무기가 주는 스킬` : '무기가 주는 스킬'}</small>${v > 0.005 ? `<small class="up">${esc(gn(r.P.g))} DPS ${spc(v)} (위 DPS에 들어 있어요)</small>` : ''}</div></div>`;
    }).join('')}${L.map(
      z =>
        `<div class="opt"><div class="gr"><b>${gl(z.g)}</b>${
          own(z.g).length
            ? `<span class="kchs">${own(z.g)
                .map(k => `<i class="kch">${esc(gn(k))}</i>`)
                .join('')}</span>`
            : ''
        }${why(z)}</div>${seg(z)}</div>`
    ).join('')}${L.length || W.length ? '' : '<p class="dim">없어요.</p>'}</div>`;
  };
  return `<section class="wsb"><h3>스킬별 무기 세트</h3><p class="dim">주력은 세트 1, 버프·디버프는 세트 2로 나눴어요. 게임과 다르면 버튼으로 옮기세요.</p>${IM && S.ws.im ? wsSrc() : ''}<div class="wcols">${col(1, tag2(1), '주력 공격')}${col(2, tag2(2), '버프·보조')}${col(3, '공용', '상시 유지·자동 발동')}</div></section>`;
}
// 무기는 장비 화면에서 고른다
const wsGl = n =>
    `<div class="wsgl"><span class="lab">낀 무기</span><p>${
      ['Weapon 1', 'Weapon 2']
        .map(id => {
          const f = () => {
            const s = r.E.find(s => s.id === id);
            if (gNone(s)) return '';
            const u = uOf(s);
            return `<b class="q-${rqS(s, u)}">${esc(u ? fulN(u) : s.base ? bn(s.base) : '')}</b>`;
          };
          return n === 2 ? (gS2e(gS2(id)) ? '' : on2(f)) : f();
        })
        .filter(Boolean)
        .join('<br>') || '<span class="dim">비어 있음</span>'
    }</p>${gyV ? '' : `<button class="btn" data-gwp="${n}">무기 바꾸기</button>`}</div>`,
  gStr = t =>
    `<div class="itab gv-str" role="tablist"><button role="tab" data-gst="gem" aria-selected="${t === 'gem'}">스킬</button><button role="tab" data-gst="ws" aria-selected="${t === 'ws'}">무기 세트</button></div>`;
document.addEventListener('click', e => {
  const b = e.target.closest('[data-gst]');
  if (!b) return;
  S.tab = b.dataset.gst;
  save();
  tabs();
  if (S.tab === 'ws') sets();
  $('t-' + S.tab)
    .querySelector(`[data-gst="${S.tab}"]`)
    ?.focus({ preventScroll: true });
});
function sets() {
  ws1Back();
  const el = $('t-ws'),
    ws = S.ws,
    Z = WS,
    hol = `<ol class="mods"><li>인벤토리 무기 칸의 I, II를 눌러 세트마다 무기를 껴요.</li><li>스킬 창에서 스킬을 고르고 무기 세트 I, II를 위 표대로 체크해요. 하나만 체크하면 스킬을 쓸 때 그 세트로 알아서 바뀌어요.</li><li>공용 패시브를 먼저 찍고, 패시브 창 오른쪽 위에서 세트를 고른 뒤 그 세트 노드를 찍어요.</li><li>세트 포인트는 전문화의 서로 얻고 일반 포인트에서 함께 빠져요.</li></ol>`,
    how = `<details class="how"><summary>게임 적용 방법</summary>${hol}</details>`;
  if (!ws.on) {
    el.innerHTML = `${w3Bar()}<div class="wsoff"><h2>무기 세트 1·2 나누기</h2><p>주력 스킬은 세트 1, 보조 공격은 세트 2로 나눠요. 세트마다 무기와 패시브 최대 24점을 따로 써요. 세트 1은 지금 빌드 그대로라 주력 DPS는 줄지 않아요.</p><button class="btn on" data-wo="1">무기 세트 2 켜기</button></div>${how}`;
    return;
  }
  if (!Z) {
    el.innerHTML = `${w3Bar()}<p>이 빌드에는 세트 2로 쓸 공격 스킬이 없어요.</p><p style="margin-top:12px"><button class="btn" data-wo="0">무기 세트 2 끄기</button></p>`;
    return;
  }
  const O = Z.c.O,
    d = Z.x && Z.x0 ? Z.x.a.dps / Math.max(1, Z.x0.a.dps) - 1 : 0;
  const rows = [...new Map([r.P.g, Z.c.g, ...r.F.map(z => z.g)].map(g => [g.n, g])).values()],
    sw = [r.P.weapon, Z.c.w];
  const nl = (L, n) => {
    const big = L.map(i => E.N.get(i)).filter(x => x.t === 1);
    return `<div><h4>${tag2(n)} 전용 패시브 <span class="dim">${L.length}점</span></h4>${big.length ? `<ul>${big.map(x => `<li><b>${esc(nm(x))}</b><span>${(x._s || x.s).map(line).join(', ')}</span></li>`).join('')}</ul>` : '<p class="dim">주요 노드 없이 작은 노드만 있어요.</p>'}</div>`;
  };
  el.innerHTML = `${w3Bar()}${IM ? advBox('ws') : ''}<div class="two wst"><div class="wsc s1"><div class="row"><h2 class="gr">${tag2(1)} ${esc(gn(r.P.g))}</h2><b class="wsd">${X ? fm(X.a.dps) : '-'}</b></div><div class="wsf"><div class="wsp" id="ws1p"><span class="lab" id="ws1n">스킬</span><button id="ws1-sk" class="skb" aria-labelledby="ws1n ws1-sk" aria-expanded="false" aria-controls="skp"><span class="gr">${esc(gn(r.P.g))}</span><small style="color:${EC[elOf(r.P.g)]}">${ek(elOf(r.P.g))}</small></button></div><label>무기 종류<select id="ws1-w">${$('wep').innerHTML}</select></label>${wsGl(1)}</div>
  ${X ? `<div class="cry c1"><b>${esc(foeN(S.boss))} 상대 DPS <span class="up">${fm(X.a.dps)}</span></b><span>조건을 다 채우면 ${fm(X.b.dps)}이에요.</span></div>` : ''}</div>
  <div class="wsc s2"><div class="row"><h2 class="gr">${tag2(2)} ${Z.sg ? '힘의 부적' : esc(gn(Z.c.g))}</h2><b class="wsd">${Z.x ? fm(Z.x.a.dps) : Z.ut ? '보조' : '-'}</b></div><div class="wsf"><div class="wsp"><span class="lab" id="wsn">스킬</span><button id="ws-sk" class="skb" aria-labelledby="wsn ws-sk" aria-expanded="false" aria-controls="wsp"><span class="gr">${Z.sg ? '힘의 부적' : esc(gn(Z.c.g))}</span>${Z.sg ? '<small class="dim">무기 스킬</small>' : `<small style="color:${EC[elOf(Z.c.g)]}">${ek(elOf(Z.c.g))}</small>`}</button><div id="wsp" hidden><input id="wsq" aria-label="세트 2 스킬 검색" placeholder="스킬·속성 검색" autocomplete="off"><div id="wsl"></div></div></div><label>무기 종류<select id="ws-w">${wOpts(Z.c.g, Z.c.W, Z.c.w, Z.r2.P, S.ws.im)}</select></label>${wsGl(2)}</div>${Z.emp && Z.SL.some(z => z.v === '=') ? '<p class="dim">불러온 정보에 세트 2 무기가 비어 있어서 세트 1과 같은 걸로 넣었어요. 게임과 다르면 바꾸세요.</p>' : ''}${ws2Gap(Z)}${ws2Up(Z)}
  ${Z.sg ? sgTx() : Z.ut ? cryTx() || `<p class="dim">직접 피해가 목적이 아니라서 DPS 대신 재사용 대기시간, 지속시간, 효과를 봐요.</p>` : Z.B.length && Z.x && Z.x0 ? `<div class="cry"><b>패시브를 나눠서 DPS <span class="up">${spc(d)}</span></b><span>${fm(Z.x0.a.dps)}에서 ${fm(Z.x.a.dps)}이 돼요.</span></div>` : `<p class="dim">${Z.max ? (IM && S.ws.im ? '세트마다 따로 찍은 패시브가 없어요. 두 세트가 같은 패시브를 써요.' : '두 스킬이 거의 같은 패시브를 써서 나눠도 이득이 없어요. 전부 공용으로 두세요.') : '무기 세트 포인트를 아직 얻지 못한 레벨이에요.'}</p>`}</div></div>
  ${wsCols(rows, sw)}
  ${Z.B.length ? `<section class="wsb"><div class="row"><h3 class="gr">패시브 나누기 <span class="dim">공용 ${nodes.length - Z.A.length}점 + 세트마다 최대 ${Z.max}점</span></h3><button class="btn" data-wt="1">트리에서 보기</button></div><div class="wsq">${nl(Z.A, 1)}${nl(Z.B, 2)}</div></section>` : ''}
  <div class="row"><button class="btn" data-wo="0">무기 세트 2 끄기</button><button class="btn" data-wh="1" aria-expanded="false" aria-controls="wsh">게임 적용 방법</button></div><div id="wsh" class="wsb" hidden>${hol}</div>`;
}
// 함성이 세트 1 주력 스킬에 주는 효과
function cryTx() {
  const C = X && X.S.find(s => s.n === '버프' && s.id === WS.c.g.n && s.L[0]?.k === 'cry');
  if (!C) return '';
  const m = C.L[0],
    g = X.gain(s => s === C),
    f = K.calc({ ...r, cry: { ...r.cry, nodes } }, { boss: S.boss, q: S.q, uni: WU, part }, nodes),
    d = f ? X.a.dps / Math.max(1, f.a.dps) - 1 : 0;
  return `<div class="cry"><b>${esc(gn(WS.c.g))} 덕분에 세트 1 ${esc(gn(r.P.g))} DPS <span class="up">${spc(g[0])}</span></b><span>한 번에 ${m.cnt.toFixed(1).replace('.0', '')}회 강화, 재사용 ${m.cd.toFixed(1)}초, 시전 ${m.cast.toFixed(1)}초. 공격의 ${Math.round(m.up1 * 100)}%가 강화돼요.</span><span>${Math.abs(d) > 0.002 ? `그중 세트 2 전용 패시브가 올려 주는 몫은 ${spc(d)}예요.` : '세트 2 전용 패시브는 이 수치를 거의 바꾸지 않아요.'}</span>${m.by ? '<span>격노로 재사용 대기시간을 건너뛰면 "조건 충족 시" 값에 가까워져요.</span>' : ''}</div>`;
}
const wsGo = q => {
  const y = $('t-ws').scrollTop,
    w = scrollY;
  save();
  draw1();
  paint();
  $('t-ws').scrollTop = y;
  scrollTo(0, w);
  if (q) $('t-ws').querySelector(q)?.focus({ preventScroll: true });
};
$('t-ws').addEventListener('change', e => {
  const t = e.target,
    ws = S.ws;
  if (t.id === 'ws-w') {
    ws.sk2 = WS.c.g.n;
    [ws.w, ws.du] = wVal(t.value);
    ws.u = {};
    ws.im = 0;
    wsGo('#ws-w');
  }
});
$('t-ws').addEventListener('input', e => {
  if (e.target.id === 'wsq') wsList();
});
$('t-ws').addEventListener('keydown', e => {
  if (!e.target.closest('.wsp')) return;
  if (e.key === 'Escape') {
    wsPop(false);
    $('ws-sk').focus();
  }
  if (e.key === 'Enter' && e.target.id === 'wsq') {
    e.preventDefault();
    $('wsl').querySelector('button')?.click();
  }
});
document.addEventListener('pointerdown', e => {
  if ($('wsp') && !$('wsp').hidden && !e.target.closest('.wsp')) wsPop(false);
});
$('t-ws').addEventListener('click', e => {
  const bt = e.target.closest('button'),
    d = bt?.dataset;
  if (!d) return;
  if (bt.id === 'ws-sk') return wsPop($('wsp').hidden);
  if (d.wk) {
    const w = S.ws;
    if (d.wk === '@sig') {
      delete w.skm;
    } else if (d.wk !== WS.c.g.n || WS.sg) {
      if (sgW()) w.skm = 1;
      w.sk2 = d.wk;
      if (!w.im) {
        w.w = '';
        w.u = {};
      }
    }
    wsGo('#ws-sk');
    return;
  }
  if (d.wh) {
    const h = $('wsh');
    h.hidden = !h.hidden;
    bt.setAttribute('aria-expanded', !h.hidden);
    if (!h.hidden) h.scrollIntoView({ block: 'nearest' });
    return;
  }
  if (d.wo) {
    S.ws.on = +d.wo;
    wsGo(+d.wo ? '#ws-sk' : '[data-wo]');
  } else if (d.ss) {
    S.ws.set = { ...S.ws.set, [d.sg]: +d.ss };
    wsGo(`[data-sg="${CSS.escape(d.sg)}"][data-ss="${d.ss}"]`);
  } else if (d.wt) {
    S.tab = 'tree';
    tset = 2;
    shown = VN().length;
    save();
    info();
    tabs();
    fit();
  }
});

// ---- 힘의 부적: 세트 2 지팡이로 깔고, 그 위에서 세트 1로 공격한다. 최대 마나의 50%를 쓸 때마다 1단계, 최대 4단계
// 지금 낀 세트 1, 세트 2 주 무기의 옵션. 무기를 바꾸면 무기가 주던 스킬도 같이 바뀐다
const sgLn = () => {
  const s = r.E.find(z => z.id === 'Weapon 1'),
    u = s && uOf(s),
    im = s && imOf(s, u),
    a = im ? im.lines : u ? u.m.map(i => D.S[i][0]) : s ? s.mods.map(m => m[0]) : [],
    v = S.ws.u?.['Weapon 1'],
    x = v && D.U.find(q => q.n === v);
  return [
    a,
    !S.ws.on
      ? []
      : v === undefined
        ? IM.slots['Weapon 1 Swap']?.lines || []
        : v === '='
          ? a
          : v === '@r'
            ? S.ws.r?.['Weapon 1']?.l || []
            : x
              ? x.m.map(i => D.S[i][0])
              : []
  ];
};
const sgW = () => !!(IM && X && r.P.k.spell && sgLn().some(L => L.some(l => /^Grants Skill: .*Sigil of Power/i.test(l)))),
  sgN = () => S.sg ?? IM?.cfg?.sigilOfPowerStages ?? 1,
  sgC = (q, n, L) => K.calc({ ...q, sg: n }, { boss: S.boss, q: S.q, uni: WU, part }, L),
  sgX = n => sgC(r, n, nodes)?.a.dps || 0;
function sgTx() {
  const n = sgN(),
    v = [0, 1, 2, 3, 4].map(sgX),
    o = { boss: S.boss, q: S.q },
    L = [];
  // 다른 공격 주문: 부적 위에서 세트 1로 쓸 때와, 세트 2에서 바로 쓸 때
  for (const z of r.F) {
    const g = z.g;
    if (!E.isMain(g) || inPar(z) || z.px || !K.parts(g).length || !IM.act.get(g.n) || ZZ.split(g, r, WS, S.ws)[1] !== 'sig') continue;
    try {
      const w = { ...S.ws, skm: 1, sk2: g.n, set: {}, best: {} },
        a = ZZ.build(
          { ...r, sg: n },
          nodes,
          {
            ...w,
            sp: Object.fromEntries(Object.entries(S.ws.sp || {}).map(([k, x]) => [k, x === 3 ? 3 : 3 - x])),
            u: { 'Weapon 1': '=', 'Weapon 2': '=' }
          },
          WU,
          o
        ),
        b = ZZ.build({ ...r, sg: n }, nodes, w, WU, o);
      if (a?.x && b?.x) {
        const d = b.x.a.dps / Math.max(1, a.x.a.dps) - 1;
        L.push(
          `<li><b>${esc(gn(g))}</b> ${Math.abs(d) < 0.03 ? '어느 세트 무기로 써도 비슷해요' : d > 0 ? `세트 2 무기로 쓰는 쪽이 DPS ${spc(d)}` : `세트 1 무기로 쓰는 쪽이 DPS ${spc(1 / (1 + d) - 1)}`}</li>`
        );
      }
    } catch (e) {
      console.warn(g.n, e);
    }
  }
  return `<div class="cry"><b>힘의 부적 단계별 ${esc(gn(r.P.g))} DPS</b><div class="seg sgs" role="group" aria-label="힘의 부적 단계">${v.map((x, i) => `<button data-sgs="${i}" class="s2${i === n ? ' on' : ''}" aria-pressed="${i === n}">${i ? `${i}단계` : '안 깖'}<small>${fm(x)}</small></button>`).join('')}</div><span>세트 2로 부적을 깔고 그 위에서 세트 1로 공격해요. 부적 위에서 최대 마나의 50%${r.at3?.mana ? ` (${fm(r.at3.mana / 2)})` : ''}를 쓸 때마다 1단계 올라요.</span>${L.length ? `<ul class="sgl">${L.join('')}</ul><span class="dim">세트마다 켜 둔 정신력 스킬까지 넣은 값이에요.</span>` : ''}</div>`;
}
const sgSet = n => {
  if (IM) HS.push(snap());
  S.sg = n;
  wsGo(`[data-sgs="${n}"]`);
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-sgs]');
  if (b) sgSet(+b.dataset.sgs);
});
document.addEventListener('change', e => {
  if (e.target.id === 'd-sg') sgSet(+e.target.value);
});
// ---- 무기 세트 전환(패시브 탭)
const VN = () => (plE() ? plVN() : tset === 2 && SETS() ? WS.L : nodes);
function tsw() {
  if (plE()) return plTs();
  const Q = SETS(),
    n = k => (Q ? `<br><small>전용 ${Q[k].size}점</small>` : '');
  $('tsw').innerHTML = wsNs()
    .map(
      k =>
        `<button data-ts="${k}" data-l3="1" class="s${k}${wsIs(tset, k) ? ' on' : ''}" aria-pressed="${wsIs(tset, k)}">무기 ${W3N(k)}${k === 1 || wsIs(2, k) ? n(Math.min(k, 2)) : ''}</button>`
    )
    .join('');
}
$('tsw').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.p9) return plTg(+b.dataset.p9);
  tset = +b.dataset.ts;
  if (tset === 2 && !S.ws.on) {
    S.ws.on = 1;
    save();
    draw1();
    if (!WS) {
      S.ws.on = 0;
      tset = 1;
      save();
      say('이 빌드에는 세트 2로 쓸 공격 스킬이 없어요.');
    }
  }
  sel = null;
  tip(null);
  shown = VN().length;
  info();
  paint();
  $('tsw').querySelector(`[data-ts="${tset}"]`).focus();
});
// ---- 무기 세트 3: 마스터 앳 암즈의 다재다능한 대가를 찍었을 때만 보인다
// 화면의 두 번째 자리에 세트 2나 세트 3 가운데 하나를 올려서 같은 화면을 쓴다. S.v3이면 세트 3이 올라온 상태, S.w3은 내려 둔 쪽
const w3On = () => !!r && r.A.order.includes(50042);
// 불러온 캐릭터의 세트별 무기, 패시브, 스킬도 올라온 쪽에 맞춘다
function w3Im() {
  E.sw3 = !!S.v3;
  document.body.classList.toggle('v3', !!S.v3);
  const l = $('lgs')?.lastChild; // 트리 아래 설명은 고정 글자라 직접 바꾼다
  if (l?.nodeType === 3) l.data = l.data.replace(/(세트|Set) [23]/, `$1 ${S.v3 ? 3 : 2}`);
  if (!IM || !!IM.sw3 === !!S.v3) return;
  IM.sw3 = !!S.v3;
  [IM.B, IM.C] = [IM.C, IM.B];
  for (const n of [1, 2]) {
    const a = `Weapon ${n} Swap`,
      b = `Weapon ${n} Set 3`,
      q = IM.slots[a];
    if (IM.slots[b]) IM.slots[a] = IM.slots[b];
    else delete IM.slots[a];
    if (q) IM.slots[b] = q;
    else delete IM.slots[b];
  }
  for (const a of IM.act.values()) {
    const s3 = a.s3;
    a.s3 = !!(a.set & 2);
    a.set = (a.set & 1) | (s3 ? 2 : 0) || 3;
  }
}
// 지금 화면(S)만 바꾼다
function w3S() {
  [S.ws, S.w3] = [S.w3 || { on: 0 }, S.ws];
  S.v3 = S.v3 ? 0 : 1;
  w3Im();
}
// 가이드에 적힌 것: 단계의 패시브(n의 2번과 n3), 구간의 무기 세트 설정, 요약, 세트 2·3 코멘트를 서로 바꾼다. g.v3이면 세트 3이 올라온 상태
function w3Pl(p) {
  const on = new Set(p.n.filter(z => z[1] !== 2).map(z => z[0])),
    B = p.n.filter(z => z[1] === 2).map(z => [z[0], z[2]]);
  p.n = [...p.n.filter(z => z[1] !== 2), ...(p.n3 || []).filter(z => !on.has(z[0])).map(z => [z[0], 2, z[1]])];
  p.n3 = B;
  [p.ws, p.w3] = [p.w3, p.ws];
  for (const k of ['ws', 'w3', 'n3']) if (!p[k] || (k === 'n3' && !p.n3.length)) delete p[k];
}
const w3St = st => {
  [st.ws, st.w3] = [st.w3 || { on: 0 }, st.ws || { on: 0 }];
};
function w3G(g) {
  g.v3 = g.v3 ? 0 : 1;
  for (const s of g.sg) {
    if (s.st) {
      w3St(s.st);
      s.st.v3 = g.v3;
    }
    if (s.sm) [s.sm.b, s.sm.b3] = [s.sm.b3 || [], s.sm.b || []];
    if (s.pl) w3Pl(s.pl);
    if (s.cm)
      s.cm = Object.fromEntries(
        Object.entries(s.cm).map(([k, v]) => [
          k === 'ws2' ? 'ws3' : k === 'ws3' ? 'ws2' : /^gear:.*:2$/.test(k) ? k.slice(0, -1) + '3' : /^gear:.*:3$/.test(k) ? k.slice(0, -1) + '2' : k,
          v
        ])
      );
  }
  return g;
}
// 가이드를 보고 있으면 가이드에 적힌 쪽을 따른다
const w3Fit = () => {
  if (GM && gyL && !!S.v3 !== !!gyG()?.v3) w3S();
  w3Im();
};
// 저장하고 나눌 때 쓰는 원래 순서의 가이드
const w3N = g => {
  if (!g.v3) return g;
  const q = w3G(JSON.parse(JSON.stringify(g)));
  delete q.v3;
  return q;
};
function w3Swap() {
  if (GM && gyL && gyG()) w3G(gyG());
  w3S();
}
// 내려 둔 세트의 계산 결과
let w3C = null;
function w3Ot() {
  if (!w3On() || !S.w3?.on) return null;
  if (w3C && w3C.r === r && w3C.k === JSON.stringify(S.w3)) return w3C.z;
  const k = JSON.stringify(S.w3);
  let z = null;
  w3S();
  try {
    z = ZZ.build(r, nodes, S.ws, WU, { boss: S.boss, q: S.q });
    if (z) {
      const ws = S.ws;
      z.set = g => ZZ.setOf(g, r, z, ws);
    }
  } catch (e) {
    console.warn(e);
  } finally {
    w3S();
  }
  w3C = { r, k, z };
  return z;
}
// 내보낼 때는 세트 2와 3을 원래 자리로 돌려놓고 f(세트 2, 세트 3)를 부른다
function w3Nat(f) {
  const o = w3Ot(),
    me = xws();
  if (!S.v3) return f(me, o);
  w3S();
  try {
    return f(o, me);
  } finally {
    w3S();
  }
}
const W3N = n => (S.lang === 'en' ? 'Set ' + n : '세트 ' + n),
  wsNs = () => (w3On() ? [1, 2, 3] : [1, 2]),
  // k: 지금 고른 자리(1이나 2), n: 단추의 세트 번호
  wsIs = (k, n) => (k === 1 ? n === 1 : n === (S.v3 ? 3 : 2)),
  w3Bar = () =>
    w3On()
      ? `<div class="gv-seg w3b" role="group" aria-label="무기 세트">${[2, 3].map(n => `<button data-v3="${n}" data-l3="1" class="s${n}" aria-pressed="${wsIs(2, n)}">${W3N(n)}</button>`).join('')}</div>`
      : '';
// DPS 화면에서 내려 둔 세트로 넘어가는 단추
const w3Rv = () => {
  if (!w3On()) return '';
  const n = S.v3 ? 2 : 3,
    z = w3Ot(),
    s = z && z.q.E.find(s => s.id === 'Weapon 1'),
    u = z && z.uni['Weapon 1'];
  return `<button data-rv="${n}" data-l3="1" class="s${n}" aria-pressed="false"><b>${W3N(n)}</b><span>${z ? `${esc(gn(z.c.g))}<small>${esc(u ? gn(u) : s?.base?.[0] ? bn(s.base) : '')}</small>` : '꺼짐'}</span><b class="zrv">${z?.x ? fm(z.x.a.dps) : '-'}</b></button>`;
};
// 세트 2나 3 단추를 누르면 먼저 그 세트를 올린 다음 원래 하던 일을 한다
document.addEventListener(
  'click',
  e => {
    const b = e.target.closest('[data-gs2],[data-rv],[data-ts],[data-p9],[data-v3]');
    if (!b || !w3On()) return;
    // 가이드 패시브의 단추(p9)는 3이 기본이라 세트 3은 4로 적는다
    const k = ['gs2', 'rv', 'ts', 'p9', 'v3'].find(k => b.dataset[k] !== undefined),
      v = +b.dataset[k],
      n = k !== 'p9' ? v : v === 4 ? 3 : v === 2 ? 2 : 0;
    if (n < 2) return;
    if ((n === 3) !== !!S.v3) {
      if (IM && !GM) {
        HS.push(snap());
        if (HS.length > 30) HS.shift();
      }
      w3Swap();
      gen(1);
      sets();
      if (GM) {
        info();
        guide();
        paint();
        gyStore();
      }
    }
    if (k === 'v3') {
      e.stopImmediatePropagation();
      document.querySelector(`[data-v3="${n}"]`)?.focus();
    } else b.dataset[k] = '2';
  },
  true
);
// 세트 3이 올라와 있으면 화면 문구의 세트 2도 세트 3으로 바꿔 보여 준다
const w3Tx = n => {
  if (!S.v3) return;
  const W = document.createTreeWalker(n, 4);
  for (let t = n.nodeType === 3 ? n : W.nextNode(); t; t = n.nodeType === 3 ? null : W.nextNode())
    if (/세트 2|\bSet 2/.test(t.data) && !t.parentElement?.closest('[data-l3],#t-news,#t-help,script,style'))
      t.data = t.data.replace(/세트 2/g, '세트 3').replace(/\bSet 2/g, 'Set 3');
};
new MutationObserver(L => {
  if (S.v3) for (const m of L) m.type === 'characterData' ? w3Tx(m.target) : m.addedNodes.forEach(w3Tx);
}).observe(document.body, { childList: true, subtree: true, characterData: true });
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
    const q = await fetch(AT + 'ko.json?v=4ee5f9a8');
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
        ['reimp', '불러온 캐릭터', !!IM],
        ['unimp', '추천 빌드', !IM]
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
    if (!IM) im0Go();
    return;
  }
  if (e.target.id === 'unimp' && IM) {
    try {
      localStorage.setItem('poe2im0', JSON.stringify(S));
      S.im0 = 1;
    } catch (x) {}
    S.ws = { on: 0 };
    S.uni = 1;
    S.uw = {};
    gen();
    form();
    $('unimp')?.focus();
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
// ---- 불러온 빌드 점검
let ADV = null,
  HS = [],
  advT = 0;
const RECK = { chk: '분석' },
  tri = (lv, t) =>
    `<svg class="tri t${lv}" viewBox="0 0 20 18" role="img" aria-label="${t || (lv === 2 ? '고쳐야 해요' : '확인해 보세요')}"><path d="M10 1 19 17H1Z"/><path class="bang" d="M10 6.5v5M10 13.4v1.4"/></svg>`;
const ES = () => S.ed || (S.ed = {}),
  EDC = z => T(z[1], z[0]),
  won = n => (S.lang === 'en' ? n : n),
  eul = w => {
    const j = josa(w);
    return j === '이' ? '을' : j === '가' ? '를' : '을(를)';
  };
const recMods = s =>
  s.rec
    ? s.rec.mods
        .filter(m => !RR0.RL.test(m[0]))
        .slice(0, 3)
        .map(EDC)
        .join(', ')
    : '';
// 경고 한 줄: [문제, 바꿀 방향]
const wa = w => {
    const j = josa(w);
    return j === '이' ? '과' : j === '가' ? '와' : '와(과)';
  },
  YN = { abreak: '방어구 파괴', expo: '저항 노출', channel: '집중 유지' },
  yT = y => (y && y.length ? y.map(k => YN[k] || E.COND[k]).join(', ') : ''),
  yMini = y => (yT(y) ? `<br><span class="ysm">시너지: ${yT(y)}</span>` : ''),
  yTag = y => (yT(y) ? ` <span class="tg t2">시너지: ${yT(y)}</span>` : ''),
  spT = (w, s, p, y) =>
    `${w.g > 0.005 ? `DPS ${spc(w.g)}. ` : ''}${yT(y) ? `${gn(r.P.g)} 시너지: ${yT(y)}. ` : ''}${p ? `유저 ${p}%가 써요. ` : ''}${s.T ? `미가공 보조 젬 ${s.T}레벨로 만들어요.` : ''}`;
function advTx(w) {
  const m = w.m,
    k = m[0],
    s = w.t === 'gear' && r.E.find(z => z.id === w.key),
    g = w.g > 0.005 ? ` (DPS ${spc(w.g)})` : '';
  if (k === 'free')
    return [
      `안 찍은 패시브 포인트가 ${m[1]}점 있어요`,
      `레벨 ${S.lv}과 캠페인 보상 기준이에요. 아래 교체 버튼을 누르면 좋은 노드부터 채워요.`
    ];
  if (k === 'sock') return [`비어 있는 주얼 슬롯이 ${m[1]}개 있어요`, '주얼을 끼우세요. 추천 주얼은 장비 탭의 주얼에 있어요.'];
  if (k === 'node') {
    const n = E.N.get(m[1]),
      e = nEff([m[1]], []);
    return [`${nm(n)}: 재배치 추천`, `현재 효과: DPS ${rPc(1 / (1 + e.d) - 1)}, 생존 ${rPc(1 / (1 + e.s) - 1)}`];
  }
  if (k === 'key')
    return [
      `키스톤 ${nm(E.N.get(m[1]))}${eul(nm(E.N.get(m[1])))} 쓰는 유저가 거의 없어요`,
      '노린 조합이 있는 게 아니라면 다시 확인하세요.'
    ];
  if (k === 'empty') return [`${sn(s)} 칸이 비어 있어요`, recMods(s) ? `${recMods(s)}, 저항을 노리세요.` : '장비를 끼우세요.'];
  if (k === 'weak')
    return [
      `${sn(s)}: ${m[1] && WU[s.id] ? gn(WU[s.id]) : '지금 희귀'} 빼고 추천 희귀 끼우기${g}`,
      `노릴 옵션: ${recMods(s)}${m[1] ? '. 고유의 특수 효과 때문에 끼는 거라면 그대로 두세요.' : ''}`
    ];
  if (k === 'gb')
    return [
      '양손 무기와 보조 장비를 같이 들 수 없어요',
      '키스톤 거인의 피가 필요해요. 장갑 나무손가락을 끼거나 패시브에서 거인의 피를 찍으세요.'
    ];
  if (k === 'pool')
    return [`${sn(s)}: ${PLN[m[1]][2]} +${m[2]} 추가 시 생존 ${rPc(m[3])}`, `현재 이 부위의 생존 기여: ${rPc(m[4])}. ${plWhy()}`];
  if (k === 'move') return ['장화에 이동 속도가 없어요', '이동 속도 30% 이상이 붙은 장화로 바꾸세요.'];
  if (k === 'uniq') return [`${sn(s)}: 지금 희귀 빼고 ${gn(m[1])} 끼우기`, `유저 ${m[2]}%가 써요. 장비 탭에서 쓰는 이유를 먼저 보세요.`];
  if (k === 'res')
    return [
      `저항이 모자라요: ${m[1].map(([i, d]) => `${ek(RKEY[i])} ${d}%`).join(', ')}`,
      w.f.length ? `저항 옵션이 적은 ${w.f.map(sn).join(', ')}부터 바꾸거나 룬으로 채우세요.` : '룬과 주얼로 채우세요.'
    ];
  if (k === 'lv') return [`${gn(r.P.g)} 젬이 ${m[1]}레벨이에요`, `지금 캐릭터 레벨이면 ${m[2]}레벨까지 쓸 수 있어요.`];
  if (k === 'few') return [`${gn(r.P.g)} 보조 젬: 빈 소켓에 ${gn(m[2])} 꽂기`, `빈 소켓이 ${m[1]}개 있어요. ${spT(w, m[2], m[3], m[4])}`];
  if (k === 'swap') return [`${gn(r.P.g)} 보조 젬: ${gn(m[1])} 빼고 ${gn(m[2])} 꽂기`, spT(w, m[2], m[4], m[5])];
  if (k === 'miss') return [`유저 ${m[2]}%가 쓰는 ${gn(m[1])}${josa(gn(m[1]))} 없어요`, '스킬 칸이 남으면 넣어 보세요.'];
  if (k === 'left') return [`남은 정신력 ${m[1]}: ${gn(m[3].g)} 켜기`, `정신력 ${m[3].c}을 써요. 이 빌드와 잘 맞아요.`];
  if (k === 'free2')
    return [`세트 2 전용 포인트가 ${m[1]}점 남아요`, '세트 1에만 찍고 세트 2에는 안 찍은 포인트예요. 아래 교체 버튼을 누르면 채워요.'];
  if (k === 'b2') {
    const b = m[1],
      nb = L =>
        L.map(i => E.N.get(i))
          .filter(n => n.t === 1)
          .map(nm)
          .slice(0, 4)
          .join(', '),
      d = nb(b.del),
      a = nb(b.add);
    return [
      WS.ut
        ? `세트 2 패시브를 바꾸면 ${gn(WS.c.g)}에 더 잘 맞아요${b.m1 && b.m1 / b.m0 - 1 > 0.005 ? ` (세트 1 ${gn(r.P.g)} DPS ${spc(b.m1 / b.m0 - 1)})` : ''}`
        : `세트 2 패시브를 바꾸면 ${gn(WS.c.g)} DPS ${spc(b.s1 / Math.max(1, b.s0) - 1)}`,
      `${d ? `제거: ${d}. ` : ''}${a ? `추가: ${a}.` : `작은 노드 ${b.add.length}개를 옮겨요.`}`
    ];
  }
  if (k === 'over') {
    const s0 = r.S,
      q = s0.sets && s0.sets[s0.at - 1];
    return [
      `${s0.sets?.length > 1 ? `${RM(s0.at)} ` : ''}정신력이 ${m[1]} 모자라요 (${m[3]}/${m[2]})`,
      `${q ? `${q.l.map(z => `${gn(z.g)} ${z.c}`).join(' + ')}. ` : ''}게임에서 다 켜진다면 코드에 안 적힌 정신력이 있거나, 세트를 다르게 나눠 켠 거예요.`
    ];
  }
  if (k === 'pop')
    return [
      `유저 ${m[1].pct}%가 쓰는 ${gn(m[1].g)}${josa(gn(m[1].g))} 없어요`,
      m[2] > 0 ? `켜려면 정신력이 ${m[2]} 더 필요해요.` : '지금 정신력으로 켤 수 있어요.'
    ];
  if (k === 'apt') return [`전직 포인트를 ${m[1]}점 덜 썼어요`, '전직 시련을 깨고 남은 포인트를 찍으세요. 순서는 전직 탭에 있어요.'];
  if (k === 'anode') {
    const A = E.AN[S.asc];
    return [
      `${nm(A.get(m[1]))}: 유저 ${m[2]}%만 찍어요`,
      `유저가 많이 찍는 ${nm(A.get(m[3]))}${josa(nm(A.get(m[3]))) === '이' ? '과' : '와'} 비교해 보세요.`
    ];
  }
  return ['', ''];
}
const advOf = t => (ADV ? ADV.W.filter(w => w.t === t || (t === 'gem' && w.t === 'spi')) : []) /* 정신력 경고는 스킬 탭에서 보여 준다 */,
  advKey = (t, k) =>
    advOf(t)
      .filter(w => String(w.key) === String(k))
      .sort((a, b) => b.lv - a.lv)[0],
  ABT = { rr: '추천 장비 적용', gx: '바꾸기', sx: '켜기', b2: '세트 2 패시브 교체', u: '장착해 보기' };
const advBtn = (w, i) =>
  w.key === 'res' && w.m[1].some(z => z[0] < 3)
    ? '<button class="btn" data-rf="1">룬으로 맞추기</button>'
    : w.act
      ? `<button class="btn" data-ax="${i}">${ABT[Object.keys(w.act)[0]]}</button>`
      : '';
const advLi = (w, go) => {
  const [a, b] = advTx(w),
    i = ADV.W.indexOf(w);
  return `<li class="av a${w.lv}">${tri(w.lv)}<div class="gr"><b>${esc(a)}</b><span>${esc(b)}</span></div>${go ? `<button class="lk" data-ag="${i}">보기</button>` : ''}${advBtn(w, i)}</li>`;
};
const advBox = (t, f) => {
  const L = advOf(t)
    .filter(f || (() => 1))
    .sort((a, b) => b.lv - a.lv || b.g - a.g);
  return L.length ? `<ul class="avl">${L.map(w => advLi(w)).join('')}</ul>` : '';
};
const TN2 = { tree: '패시브', gear: '장비', gem: '스킬', spi: '정신력', asc: '전직', ws: '무기 세트' };
const ckK = w => `${w.t}|${Array.isArray(w.key) ? w.key.join() : w.key}|${w.m[0]}`;
function marks() {
  for (const [i, t] of TABS) {
    const b = $('b-' + i);
    if (!b) continue;
    const L = i === 'chk' || GM || gyOn(i) ? [] : advOf(i),
      red = L.filter(w => w.lv === 2).length;
    b.innerHTML =
      t +
      (L.length ? ` ${tri(red ? 2 : 1, `경고 ${red || L.length}개`)}<small class="tc${red ? '' : ' y'}">${red || L.length}</small>` : '');
  }
  $('org').hidden = !IM || GM;
  mgUp();
}
let SYN = { L: [], on: new Set(), near: new Set() };
const SYK = ['stun', 'warcry', 'rage', 'ignite', 'freeze', 'shock', 'bleed', 'poison', 'crit', 'block', 'charge', 'minion'];
function advise() {
  SYN = AV.themes(r, nodes, WU, S.syn);
  ADV = null;
  clearTimeout(advT);
  if (!IM) {
    marks();
    chk();
    gems();
    return;
  }
  marks();
  chk();
  advT = setTimeout(() => {
    try {
      ADV = AV.check(r, nodes, WU, S, RSV, X, isD, WS, SYN);
      ADV.W.push(...plWarn());
      // 바꿔도 나아지지 않는 부위는 문제로 세지 않는다
      ADV.W = ADV.W.filter(w => w.m[0] !== 'weak' || anRr(r.E.find(s => s.id === w.key)).length);
    } catch (e) {
      console.error(e);
      ADV = { W: [], tr: null };
    }
    marks();
    rDraw();
    asc();
    gems();
    gear();
    sets();
    info();
    paint();
  }, 30);
}
const snap = () =>
  JSON.stringify({
    main: S.main,
    weapon: S.weapon,
    ed: S.ed || {},
    uw: S.uw,
    ws: S.ws,
    xu: S.xu || {},
    ak: S.ak || [],
    dk: S.dk || [],
    gs: S.gs || {},
    mg: S.mg || {},
    tb: S.tb || null,
    gq: S.gq || {},
    sg: S.sg ?? null,
    ri: S.ri || {},
    aa: S.aa || null,
    ap: S.ap || {},
    rn: S.rn || {},
    iv: S.iv || {},
    sn: S.sn || {},
    fg: S.fg || {},
    jw: S.jw || {},
    ch: S.ch || {},
    fl: S.fl || null,
    jx: S.jx || [],
    sj: S.sj || null,
    mt: S.mt || {},
    tt: S.tt || {},
    w3: S.w3,
    v3: S.v3,
    so: S.so || null
  });
function redo(f) {
  HS.push(snap());
  if (HS.length > 30) HS.shift();
  f();
  const y = scrollY;
  gen(1);
  scrollTo(0, y);
}
const actRun = a =>
  redo(() => {
    if (a.rr) {
      ES().rr = { ...S.ed.rr, [a.rr]: 1 };
      delete S.uw[a.rr];
    }
    if (a.gx) ES().gx = a.gx;
    if (a.b2) S.ws = { ...S.ws, b2: a.b2 };
    if (a.sx) {
      S.dk = (S.dk || []).filter(n => n !== a.sx);
      S.ak = [...(S.ak || []).filter(n => n !== a.sx), a.sx];
    }
    if (a.u) {
      S.uw = { ...S.uw, [a.u[0]]: a.u[1] };
    }
  });
function advAct(d) {
  if (d.sy) {
    S.syn = { ...S.syn, [d.sy]: SYN.on.has(d.sy) ? 0 : 1 };
    save();
    advise();
    return;
  }
  if (d.fx) {
    const z = ADV.tr[d.fx];
    redo(() => {
      ES().nx = z.L;
      if (d.fx === 'full') {
        S.ed.rp = 1;
        S.ws = { ...S.ws, ns: 1 };
      }
    });
    say(`패시브를 바꿨어요. 환불 ${z.del.length}점, 새로 ${z.add.length}점.`);
    return;
  }
  if (d.prc !== undefined) {
    if (+d.prc) {
      const z = ADV.tr.rec;
      redo(() => {
        ES().nx = z.L;
        S.ed.rp = 1;
        S.ws = { ...S.ws, ns: 1 };
      });
      say(`패시브만 추천으로 바꿨어요. 환불 ${z.del.length}점, 새로 ${z.add.length}점.`);
    } else {
      redo(() => {
        S.ed = { ...S.ed };
        delete S.ed.nx;
        delete S.ed.rp;
        S.ws = { ...S.ws };
        delete S.ws.ns;
      });
      say('패시브만 내 것으로 돌렸어요.');
    }
    return;
  }
  if (d.un !== undefined) {
    if (+d.un) {
      const q = JSON.parse(HS.pop());
      if (q.main !== S.main || q.weapon !== S.weapon) {
        S.main = q.main;
        S.weapon = q.weapon;
        form();
      }
      S.ed = q.ed;
      S.uw = q.uw;
      S.ws = q.ws;
      S.xu = q.xu;
      S.ak = q.ak;
      S.dk = q.dk;
      S.gs = q.gs;
      S.mg = q.mg || {};
      S.tb = q.tb || null;
      S.gq = q.gq || {};
      S.sg = q.sg;
      S.ri = q.ri;
      S.aa = q.aa;
      S.ap = q.ap;
      S.rn = q.rn;
      S.iv = q.iv;
      S.sn = q.sn;
      S.fg = q.fg;
      S.jw = q.jw;
      S.ch = q.ch;
      S.fl = q.fl;
      S.jx = q.jx;
      S.sj = q.sj;
      S.mt = q.mt;
      S.tt = q.tt;
      S.w3 = q.w3;
      S.v3 = q.v3;
      S.so = q.so;
    } else {
      HS.push(snap());
      {
        const q = S.p0 ? JSON.parse(S.p0) : null;
        if (q?.weapon && (q.weapon !== S.weapon || q.main !== S.main)) {
          S.main = q.main;
          S.weapon = q.weapon;
          form();
        }
      }
      S.ch = {};
      S.ed = {};
      S.ak = [];
      S.dk = [];
      S.gs = {};
      S.mg = {};
      S.tb = S.p0 ? JSON.parse(S.p0).tb || null : null;
      S.gq = {};
      S.sg = null;
      S.aa = null;
      S.ap = {};
      S.rn = {};
      S.iv = {};
      S.sn = {};
      S.fg = {};
      S.jw = {};
      riOff();
      S.uw = {};
      for (const k in IM.slots) if (IM.slots[k].u && !/Swap/.test(k)) S.uw[k] = IM.slots[k].u.n;
      S.ws = { ...S.ws };
      delete S.ws.ns;
      delete S.ws.b2;
    }
    gen(1);
    say(+d.un ? '한 단계 되돌렸어요.' : '처음 불러온 빌드로 돌아왔어요.');
    return;
  }
  if (d.ag !== undefined) {
    const w = ADV.W[+d.ag];
    const tb = w.t === 'spi' ? 'gem' : w.t;
    S.tab = tb;
    if (tb === 'gem') GU.sel = w.t === 'spi' && r.S.use[0] ? r.S.use[0].g.n : '';
    if (w.t === 'gear') {
      gtab = 'all';
      gShut();
      gset = 1;
      gsl = -1;
      const i = r.E.findIndex(s => s.id === w.key);
      gsel = i >= 0 ? i : null;
      gear();
    }
    if (w.t === 'tree') {
      tset = 1;
      shown = nodes.length;
      nf = advOf('tree').some(q => typeof q.key === 'number') ? 4 : 0;
      sel = typeof w.key === 'number' ? w.key : null;
      tip(sel ? E.N.get(sel) : null);
      info();
    }
    if (w.t === 'asc' && typeof w.key === 'number') {
      asel = w.key;
      asc();
    }
    save();
    tabs();
    marks();
    $('b-' + tb).focus();
    if (tb === 'tree' && sel) {
      size();
      pGo(sel, 1);
    }
    if (w.t === 'gear') $('pan')?.scrollIntoView({ block: 'nearest' });
    return;
  }
  if (d.ax !== undefined) {
    actRun(ADV.W[+d.ax].act);
    say('바꿔서 다시 계산했어요. 되돌리기는 최종 분석에 있어요.');
  }
}
document.addEventListener(
  'click',
  e => {
    const b = e.target.closest('[data-prc],[data-fx],[data-un],[data-ag],[data-ax],[data-sy]');
    if (b && !b.disabled) {
      e.stopPropagation();
      advAct(b.dataset);
    }
  },
  true
);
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
// ---- 스킬 탭: 왼쪽 장착 스킬, 가운데 선택한 스킬, 오른쪽 젬 찾기
// 화면 상태만 여기 둔다. 빌드 자료(S.gm, S.gs, S.ak, S.dk, S.ed)와 계산은 원래 함수를 그대로 쓴다
const GU = { x: '', sel: '', slot: -1, pend: '', tab: 'rec', q: '', f: '', n: 30, shut: {} },
  GC = { x: null, s: null, m: new Map() };
const memo = (k, f) => {
  if (GC.x !== X || GC.s !== SYN) {
    GC.x = X;
    GC.s = SYN;
    GC.m.clear();
  }
  if (!GC.m.has(k)) GC.m.set(k, f());
  return GC.m.get(k);
};
// 그림: 속성 색 바탕에 스킬 종류를 나타내는 기호
const GI = {
  atk: 'M5 19 16 8M14 4l6 0 0 6-4 4-6-6ZM4 15l5 5',
  bow: 'M6 3c8 2 12 8 13 15M6 3l13 15M4 20 14 10M14 10h-4M14 10v4',
  spell: 'M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2Z',
  cry: 'M4 10v4h3l5 4V6L7 10ZM15.5 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11',
  move: 'M5 6l6 6-6 6M13 6l6 6-6 6',
  def: 'M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6Z',
  mark: 'M12 5a7 7 0 1 0 .01 0ZM12 2v6M12 16v6M2 12h6M16 12h6',
  buff: 'M12 4a8 8 0 1 0 .01 0ZM12 8.500a3.500 3.500 0 1 0 .01 0Z',
  mini: 'M12 4a3.500 3.500 0 1 0 .01 0ZM5 20c0-5 3-8 7-8s7 3 7 8Z'
};
const gKind = g => {
  const h = (...t) => t.some(x => g.st.includes(x));
  return h('Travel') || /Travel/.test(g.g)
    ? 'move'
    : h('Warcry')
      ? 'cry'
      : h('CreatesMinion', 'Minion')
        ? 'mini'
        : h('Mark', 'AppliesCurse')
          ? 'mark'
          : gDef(g)
            ? 'def'
            : E.isMain(g)
              ? g.st.includes('RangedAttack')
                ? 'bow'
                : g.st.includes('Attack')
                  ? 'atk'
                  : 'spell'
              : 'buff';
};
// 젬 그림: GGG 이미지 서버 주소를 그대로 불러오고, 거기 주소가 없는 젬만 PoE2DB에서 받아 둔 dist/img/ 를 쓴다. 주소가 없거나 못 불러오면 위 기호가 남는다
let ICN = null;
fetch(AT + 'icons.json?v=2b3dbcf5')
  .then(x => x.json())
  .then(x => {
    ICN = x;
    if (r) gems();
    mcUp();
  })
  .catch(() => {});
const ICS = new Map(),
  icImg = n => {
    const i = ICN?.g[n] ?? ICN?.x?.[skKey(n)],
      v = i === undefined ? '' : ICN.u[i],
      u = !v
        ? ''
        : v.startsWith('https:')
          ? v.replace('https://cdn.poe2db.tw/image/', AT + 'img/')
          : 'https://web.poecdn.com/gen/image/' + v,
      s = ICS.get(u);
    return !u || s === 0
      ? ''
      : `<img src="${esc(u)}" alt="" width="47" height="47"${s ? ' class="ok" decoding="sync"' : ' loading="lazy"'}>`;
  };
for (const t of ['load', 'error'])
  document.addEventListener(
    t,
    e => {
      const i = e.target;
      if (i.tagName !== 'IMG' || !i.closest('.gic')) return;
      ICS.set(i.getAttribute('src'), t === 'load' ? 1 : 0);
      if (t === 'load') i.classList.add('ok');
      else i.remove();
    },
    true
  );
const gIc = g => {
  const c = EC[elOf(g)];
  return `<i class="gic" style="--c:${c}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${GI[gKind(g)]}"/></svg>${icImg(g.n)}</i>`;
};
const sIc = s =>
  `<i class="gic sp" style="--c:${SC[s.c] || SC[4]}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l8 6-3 12H7L4 8Z"/></svg><b>${s.L ? '★' : s.T || ''}</b>${icImg(s.n)}</i>`;
// 태그: 스킬은 자료의 태그, 보조 젬은 요구 조건과 효과 설명에 실제로 있는 것만
const DEFT = /energy shield|evasion|\bblock|damage taken|take less|\bguard|gain armour|leech|recover life|life regen|parry|deflect/i,
  gDef = g => (!E.isMain(g) && DEFT.test(g.d)) || g.st.includes('Guard');
const ELT = [
  ['physical', /physical|bleed|armour break|impale/],
  ['fire', /\bfire|ignit|burn|flammab/],
  ['cold', /\bcold|freez|frozen|chill/],
  ['lightning', /lightning|shock|electrocut/],
  ['chaos', /chaos|poison|wither/]
];
const gTags = z =>
  memo('t' + z.n, () => {
    const sk = !!z.st,
      o = [],
      t = z.d.toLowerCase();
    for (const [k, x] of ELT)
      if (
        sk
          ? z.st.includes(k[0].toUpperCase() + k.slice(1)) || (elOf(z) === k && E.isMain(z))
          : x.test(t) || (k !== 'physical' && /elemental/.test(t) && k !== 'chaos')
      )
        o.push(k);
    const q = sk ? z.st : z.q;
    if (q.includes('Attack')) o.push('atk');
    if (q.includes('Spell')) o.push('spell');
    if (sk ? gDef(z) : DEFT.test(t)) o.push('def');
    return o;
  });
const TGQ = [
    'Attack',
    'Spell',
    'Melee',
    'Projectile',
    'Slam',
    'Strike',
    'Area',
    'Warcry',
    'Minion',
    'Persistent',
    'Duration',
    'Buff',
    'Curse',
    'Mark',
    'Totem',
    'Grenade'
  ],
  tgn = t => T(TGK[t], t);
const tagL = z => {
  const sk = !!z.st,
    q = sk ? z.g.split(/,\s*/).map(t => (t === 'AoE' ? 'Area' : t)) : z.q,
    L = TGQ.filter(t => q.includes(t) || (sk && (t === 'Attack' || t === 'Spell') && z.st.includes(t)));
  return [...new Set(L.map(tgn))].slice(0, 4);
};
const tagH = z =>
  tagL(z)
    .map(t => `<span class="gtg">${t}</span>`)
    .join('');
const gSyn = y => (yT(y) ? `<span class="gtg y">시너지: ${yT(y)}</span>` : '');
const FLT = () => [
  ['', '전체'],
  ['physical', ek('physical')],
  ['fire', ek('fire')],
  ['cold', ek('cold')],
  ['lightning', ek('lightning')],
  ['chaos', ek('chaos')],
  ['atk', '공격'],
  ['spell', '주문'],
  ['def', '방어'],
  ['syn', '시너지']
];
const gSk = () => ['recs', 'skill', 'spi', 'ward', 'gr'].includes(GU.tab);

// 고른 스킬. 주력이면 z가 없다
const gCur = () => {
  const x = GU.x && IM?.xs?.find(z => z.n === GU.x);
  if (x) {
    const z = gXz(x),
      L = z.sup,
      nK = kidsOf(z).length;
    return { z, g: z.g, L, max: Math.max(L.length, (S.so?.[x.n] ?? 5) - nK) };
  }
  GU.x = '';
  const z = GU.sel && [...r.F, ...r.S.use].find(z => z.g.n === GU.sel && !inPar(z));
  if (!z) GU.sel = '';
  return z
    ? { z, g: z.g, L: [...(z.sup || []), ...(z.lin || [])], max: Math.max(0, gsN(z.g) - kidsOf(z).length) }
    : { z: null, g: r.P.g, L: r.U.main, max: skMax() };
};
const isCry = g => /^(Infernal|Seismic) Cry$/.test(g.n),
  gPut = (c, L) =>
    addGo(() => {
      GU.slot = -1;
      GU.pend = '';
      if (c.z) S.gs = { ...S.gs, [c.g.n]: L };
      else setSup(L);
    });
// 불러온 빌드의 추천은 평소와 조건 충족을 섞은 값(sc)으로 견주므로, 교체 숫자도 같은 기준으로 낸다
const gRun = q => {
  if (!IM) return addRun(q);
  const x = X && K.calc({ ...r, ...q }, { boss: S.boss, q: 0.75, uni: WU, part }, nodes);
  return x ? sc(x) / Math.max(1, sc(X)) - 1 : 0;
};
// 넣거나 바꿨을 때 주력 DPS가 얼마나 변하는지 (원래 있던 계산). 보조 스킬은 계산에 들어가는 함성만 나온다
const gGain = (c, s, i) =>
  c.z && !isCry(c.g)
    ? null
    : memo(`g${c.g.n}|${s.n}|${i}`, () => {
        const L = i < 0 ? [...c.L, { s, v: 0, pct: 0 }] : c.L.map((q, k) => (k === i ? { s, v: 0, pct: 0 } : q));
        return c.z ? addRun({ F: r.F.map(q => (q === c.z ? { ...q, sup: L, lin: [] } : q)) }) : gRun({ U: { ...r.U, main: L } });
      });
const dpsH = d =>
  d === null || d === undefined
    ? ''
    : Math.abs(d) < 0.005
      ? '<span class="gd dim">DPS 계산 제외</span>'
      : `<span class="gd ${d < 0 ? 'dn' : 'up'}">DPS ${spc(d)}</span>`;
// 추천 목록: 순서는 원래 추천 결과 그대로
// 소켓 수는 스킬마다 직접 고른다(S.so). 안 고르면 가이드는 3칸, 불러온 빌드는 5칸, 만든 빌드는 레벨에 맞는 칸 수이고, 이미 꽂은 젬보다 적어지지는 않는다
const gsD = l => (l > 65 ? 5 : l > 45 ? 4 : l > 25 ? 3 : 2),
  gsN = g => {
    const z = g === r.P.g ? null : [...r.F, ...r.S.use].find(q => q.g === g),
      n = z ? (z.sup || []).length + (z.lin || []).length + kidsOf(z).length : g === r.P.g ? r.U.main.length : 0;
    return Math.min(5, Math.max(S.so?.[g.n] ?? (IM ? 5 : GM ? 3 : gsD(S.lv)), n));
  },
  gsLv = s => (s.L ? 65 : supLv[s.T] || 1),
  gsOk = s => gsLv(s) <= S.lv && (s.L || s.T > 0);
const gsFit = (L, g) => {
  const F = new Set(),
    O = [];
  for (const s0 of L) {
    const s = gsOk(s0) ? s0 : K.lower(s0, [1, 2, 3, 4, 5].filter(t => supLv[t] <= S.lv).pop(), g),
      f = s && (s.f || s.n);
    if (!s || F.has(f)) continue;
    F.add(f);
    O.push(s);
  }
  return O;
};
const gRecL = c => {
  const L = gRecL0(c);
  if (!GM || IM) return L;
  const m = new Map(L.map(q => [q.s, q])),
    on = new Set(c.L.map(q => q.s.f || q.s.n));
  return gsFit(
    L.map(q => q.s),
    c.g
  )
    .filter(s => !on.has(s.f || s.n))
    .map(s => m.get(s) || { s, y: AV.synOf(s, r, SYN.near, c.z ? c.g : undefined), pct: 0, d: gGain(c, s, -1) });
};
const gRecL0 = c =>
  c.z
    ? memo('r' + c.g.n, () => subRecL(c.z).L).map(q => ({ s: q.s, y: q.y, pct: 0, d: isCry(c.g) ? q.d : null }))
    : (IM
        ? (ADV && ADV.more) || []
        : memo('rm', () => AV.supRank(r, SYN.near, z => addRun({ U: { ...r.U, main: [...r.U.main, z] } })))
      ).map(z => ({ s: z.s, y: z.y, pct: z.pct, d: z.g }));

// 정신력: 막대, 총량, 얻는 곳
const spBar = () => {
  const s = r.S,
    pc = v => `width:${(v / Math.max(s.tot, s.spent, 1)) * 100}%`,
    L = [...(s.main ? [[`${gn(r.P.g)} ×${s.main.n}`, s.main.c]] : []), ...s.use.map(z => [gn(z.g), z.c]), ...(s.sa > 0 ? [['그 밖', s.sa]] : [])];
  return `<div class="gsp"><div class="gbr" aria-hidden="true">${L.map(([, v]) => `<i style="${pc(v)}"></i>`).join('')}</div><p>${s.spent > s.tot ? (IM ? `<b class="dn">계산상 ${s.spent - s.tot} 넘겨요.</b>` : `<b class="dn">정신력이 ${s.spent - s.tot} 부족해요.</b> 이 레벨에는 장비 정신력이 있어야 켤 수 있어요.`) : `<b>${s.left} 남음</b>`}</p><small>${`캠페인 ${s.budget} + 장비·패시브 ${s.gear} = 총 ${s.tot}`}${s.main ? `. ${esc(gn(r.P.g))} ×${s.main.n}: ${s.main.c}` : ''}</small>${spLs()}</div>`;
};
function spGet() {
  const solar = T(D.X['Solar Amulet']?.[1], 'Solar Amulet'),
    nt = r.A.order.map(i => E.AN[S.asc].get(i).n),
    sr = [
      [T('갑옷', 'Body Armour'), '정신력 옵션 최대 +50 안팎'],
      [T('목걸이', 'Amulet'), `정신력 옵션 최대 +50 안팎, ${solar}은(는) 기본 +10~15`]
    ];
  if (r.P.weapon === 'sceptre') sr.push([wn('sceptre'), '기본 정신력 100이 붙은 무기 (기본 100과 별도)']);
  if (r.P.weapon === 'spear') sr.push([wn('spear'), '일부 기본 유형에 +20']);
  if (nt.includes('Lead me through Grace...')) sr.splice(0, 9, ['전직 노드', '장비 정신력 대신 갑옷의 회피·에너지 보호막에 비례해 획득']);
  if (nt.includes("Beidat's Will")) sr.push(['전직 노드', '최대 생명력 25당 +1']);
  return `<div class="gspg"><b>정신력 출처</b>${sr.map(z => `<p>${esc(z[0])}: <span class="dim">${esc(z[1])}</span></p>`).join('')}</div>`;
}
// 젬 자료에 없는 전직·장비 스킬. PoB의 태그·설명을 옮겨 다른 스킬처럼 젬을 장착하게 한다. dot은 레벨별 분당 피해(PoB 값)
const GXD = {
  'Sand of the Dunes': {
    lt: ['area', 'attack', 'duration', 'sustained', 'trigger'],
    k: '사구의 모래',
    g: 'Trigger, AoE, Sustained, Duration',
    st: ['Attack', 'Hit', 'Area', 'Triggered', 'Triggerable', 'InbuiltTrigger', 'Duration', 'Sustained', 'CreatesSandDisk'],
    t: '대상을 강타 기절시키면 모래 원반이 발동합니다'
  },
  'Blood Pool': {
    lt: ['area', 'duration', 'physical', 'trigger'],
    k: '피 웅덩이',
    g: 'AoE, Physical, Duration',
    st: ['Physical', 'Triggerable', 'Triggered', 'InbuiltTrigger', 'Area', 'Duration', 'CreatesGroundEffect', 'DamageOverTime'],
    t: '모래 원반이 만료될 때 모래 원반의 크기에 따라 일정 범위에 피의 지대를 생성합니다',
    dot: [
      550, 804, 1172, 1597, 2089, 2659, 3319, 4083, 4968, 5995, 7188, 8573, 10185, 12063, 14252, 16809, 19797, 23296, 27398, 32214, 37878,
      44547, 52413, 61706, 72703, 85738, 101215, 119624, 141558, 167739, 199047, 236556, 281578, 335720, 400956, 479711, 574977, 690445,
      830681, 1001346
    ]
  },
  'Enduring Legacy': {
    lt: ['buff', 'meta', 'persistent'],
    k: '오래 남는 유산',
    g: 'Persistent, Meta',
    st: ['Buff', 'HasReservation', 'OngoingSkill', 'Persistent', 'Meta'],
    t: '장착한 깃발 스킬의 오라를 깃발을 꽂지 않고 계속 적용합니다'
  },
  'Cast on Block': {
    lt: ['buff', 'meta', 'persistent', 'trigger'],
    k: '막기 시 시전',
    g: 'Persistent, Trigger, Meta',
    st: ['HasReservation', 'OngoingSkill', 'Meta', 'Persistent', 'Buff', 'GeneratesEnergy', 'TriggersOtherSkill'],
    t: '막기에 성공하면 에너지를 얻고, 가득 차면 장착한 주문이 발동합니다'
  },
  'Ezomyte Standard': {
    lt: ['buff', 'meta', 'persistent'],
    k: '에조미어 전기',
    g: 'Persistent, Meta',
    st: ['HasReservation', 'OngoingSkill', 'Meta', 'Persistent', 'Buff', 'IsBlasphemy'],
    t: '세운 배너 깃발이 장착한 저주 스킬을 범위 안의 모든 적에게 겁니다'
  },
  'Karui Standard': {
    lt: ['area', 'duration', 'persistent', 'physical'],
    k: '카루이 전기',
    g: 'AoE, Duration, Persistent',
    st: ['HasReservation', 'OngoingSkill', 'Persistent', 'Buff', 'Duration'],
    t: '세운 배너 깃발이 주기적으로 땅에서 흙더미를 밀어 올립니다. 그 근처에서 함성을 쓰면 흙더미가 부서지며 주변 적을 가격하고 동료를 강화합니다'
  },
  'Maraketh Standard': {
    lt: ['area', 'duration', 'persistent'],
    k: '마라케스 전기',
    g: 'AoE, Duration, Persistent',
    st: ['HasReservation', 'OngoingSkill', 'Persistent', 'Buff', 'Duration'],
    t: '세운 배너 깃발이 주기적으로 회오리를 일으켜 범위 안의 적을 느리게 하고 실명시킵니다. 회오리에 들어가거나 나오면 회오리가 무너지며 피해를 주고 넉백시키며 동료를 강화합니다'
  },
  'Vaal Standard': {
    lt: ['area', 'duration', 'persistent', 'physical'],
    k: '바알 전기',
    g: 'AoE, Duration, Persistent',
    st: ['HasReservation', 'OngoingSkill', 'Persistent', 'Buff', 'Duration'],
    t: '세운 배너 깃발이 주기적으로 피의 지대를 만들어 범위 안의 적에게 지속 피해를 주고, 들어온 동료를 잠시 강화합니다'
  },
  'Kalguuran Standard': {
    lt: ['area', 'duration', 'persistent', 'lightning'],
    k: '칼구르 전기',
    g: 'AoE, Duration, Persistent',
    st: ['HasReservation', 'OngoingSkill', 'Persistent', 'Buff', 'Duration'],
    t: '세운 배너 깃발이 주기적으로 바닥에 룬 표식을 남깁니다. 적이 다가오면 표식이 터지며 무기와 무관한 공격 피해를 주고 감전 누적을 걸며, 동료를 강화합니다'
  }
};
const GXG = new Map(),
  gXg = n => {
    if (!GXG.has(n)) {
      const x = GXD[n] || {},
        st = x.st || [];
      GXG.set(n, {
        n,
        lt: x.lt,
        k: x.k || E.gsk(n) || n,
        g: x.g || '',
        st,
        ty: '',
        w: '',
        r: [0, 0, 0],
        T: 0,
        mt: [],
        d: '',
        sp: 0,
        c: { p: [] },
        ql: [],
        gr: {},
        xs: x
      });
    }
    return GXG.get(n);
  };
const gXset = z => (!/^Weapon/.test(z.sl || '') ? 0 : /Set 3/.test(z.sl) ? 3 : /Swap/.test(z.sl) ? 2 : 1);
// 스킬이 연결된 장비나 전직 노드 이름
const gXsrc = z => {
  if (z.src === 'a') {
    const n = E.AN[S.asc]?.get(+z.at),
      p = n?.e.o ? r.A.pick(n.id) : null,
      o = p === null ? null : n.e.o[p];
    return n ? `전직 노드: ${nm(n)}${o ? ` → ${T(o[3], o[0])}` : ''}` : '전직이 주는 스킬';
  }
  if (z.src !== 'i') return 'DPS 계산 제외';
  const i = (z.at || '').lastIndexOf(', '),
    u = i > 0 && D.U.find(q => q.n === z.at.slice(0, i)),
    b = (z.at || '').slice(i + 2),
    w = gXset(z);
  return b ? `장비: ${u ? gn(u) : T(KOI?.B[b]?.[0], b)}${w ? `, ${RM(w)}` : ''}` : '장비가 주는 스킬';
};
// 화면용 스킬 줄. 직접 바꾼 젬(S.gs, S.mg)이 있으면 그것을 쓴다
const gXz = x => {
  const g = gXg(x.n);
  g.lv = x.lv || 1;
  g.src = gXsrc(x);
  g.set = gXset(x);
  return {
    g,
    k: '',
    c: 0,
    x: 1,
    sup: (S.gs?.[x.n] || x.sup)
      .map(n => D.P.find(s => s.n === n))
      .filter(Boolean)
      .map(s => ({ s, pct: 0 })),
    lin: [],
    inner: (S.mg?.[x.n] || x.in || [])
      .map(n => D.G.find(q => q.n === n))
      .filter(Boolean)
      .map(q => ({ g: q }))
  };
};
const gXnote = g => {
  const v = g.xs.dot?.[Math.min(g.xs.dot.length, g.lv) - 1];
  return `${esc(g.src)}. ${g.xs.t || ''}${v ? `. 1초마다 ${(v / 60).toFixed(1)}의 물리 피해` : ''}`;
};
const GXN = { 'Demon Magus': '악마 신관' };
function gLeft(c) {
  const st = (g, z) => {
    const o = [];
    if (WS) {
      const v = ZZ.setOf(g, r, WS, S.ws);
      if (v < 3) o.push(RM(v));
    }
    if (z && (S.ak || []).includes(g.n)) o.push('직접 추가');
    return o;
  };
  const card = (g, z, sub, L) => {
    const on = c.g === g,
      e = st(g, z),
      a = !z && advOf('gem').filter(w => w.t === 'gem' && w.m[0] !== 'few')[0];
    return `<button class="gcd${on ? ' on' : ''}" data-gs="${esc(z ? g.n : '')}" aria-pressed="${on}">${gIc(g)}<span class="gr"><b data-gt="${esc(g.n)}">${esc(gn(g))}${lvFr(gemLv(g))}</b><small>${sub}</small><small>레벨 ${gLv(g)}, 퀄리티 ${gB(g)}%, 보조 젬 ${L.length}개${e.length ? `, ${e.join(', ')}` : ''}</small>${
      kidsOf(z).length
        ? `<span class="kchs">${kidsOf(z)
            .map(k => `<i class="kch">${esc(gn(k))}</i>`)
            .join('')}</span>`
        : ''
    }</span>${a ? tri(a.lv) : ''}</button>`;
  };
  const KN = {
      atk: '공격 스킬',
      bow: '공격 스킬',
      mark: '저주·징표',
      spell: '주문 스킬',
      cry: '함성',
      mini: '소환 스킬',
      def: '방어 스킬',
      move: '이동 스킬',
      buff: '버프·기타 스킬'
    },
    OD = ['atk', 'bow', 'spell', 'mini', 'def', 'move', 'cry', 'mark', 'buff'],
    sup = z => [...(z.sup || []), ...(z.lin || [])],
    s = r.S,
    over = s.spent > s.tot,
    sa = advOf('spi')[0],
    F1 = r.F.filter(z => !z.par),
    FX = [...new Set(r.F.filter(z => z.px).map(z => z.par))];
  const cat = (k, t, n, h) =>
    `<details class="gct" data-gct="${k}"${GU.shut[k] ? '' : ' open'}><summary><b>${t}</b><small>${n}</small></summary>${h}</details>`;
  return (
    cat(
      'm',
      '주력 스킬',
      '',
      GM && S.nm
        ? gyV
          ? '<p class="dim">이 구간에는 주력 스킬이 없어요.</p>'
          : `<button class="gcd${GU.sel ? '' : ' on'}" data-gmp="1"><span class="gr"><b>주력 스킬 고르기</b><small>아직 안 정했어요</small></span></button>`
        : card(r.P.g, null, `${ek(r.P.mainEl)}, ${KN[gKind(r.P.g)]}`, r.U.main)
    ) +
    cat(
      's',
      '보조 스킬',
      `${F1.length}개`,
      [...F1]
        .sort((a, b) => OD.indexOf(gKind(a.g)) - OD.indexOf(gKind(b.g)))
        .map(z => card(z.g, z, E.isMain(z.g) ? `${ek(elOf(z.g))}, ${KN[gKind(z.g)]}` : KN[gKind(z.g)], sup(z)))
        .join('') || '<p class="dim">아직 없어요.</p>'
    ) +
    FX.map(n =>
      cat(
        'x' + n,
        `${esc(T(GXN[n] || E.gsk(n) || n, n))}에 장착된 스킬`,
        '',
        r.F.filter(z => z.px && z.par === n)
          .map(z => card(z.g, z, E.isMain(z.g) ? `${ek(elOf(z.g))}, ${KN[gKind(z.g)]}` : KN[gKind(z.g)], sup(z)))
          .join('')
      )
    ).join('') +
    cat(
      'p',
      '정신력 스킬',
      `${sa ? tri(sa.lv) + ' ' : ''}<span class="${over ? 'dn' : ''}">정신력 ${s.spent}/${s.tot}</span>`,
      spBar() +
        (s.use
          .map(z =>
            card(
              z.g,
              z,
              z.tb ? `${tbSub(z)}, 켜 둠` : `점유 ${z.c}${z.g.per ? `, ${mtK(z.g)[0]} ${kidsOf(z).length}개` : ''}, 켜 둠`,
              sup(z)
            )
          )
          .join('') || '<p class="dim">켜 둔 스킬이 없어요.</p>')
    ) +
    (IM?.xs?.length
      ? cat(
          'g',
          '전직·장비 스킬',
          `${IM.xs.length}개`,
          IM.xs
            .map(x => {
              const z = gXz(x);
              return card(z.g, z, esc(gXsrc(x)), sup(z)).replace('data-gs="', 'data-gxs="');
            })
            .join('')
        )
      : '')
  );
}
// 퀄리티 효과 문구. q에 맞는 실제 수치로 채운다
const qFx = (g, q) =>
  (g.ql || [])
    .map(([s, per]) => {
      const e = D.QS[s];
      if (!e) return '';
      const v = Math.abs(Math.trunc(per * q + (per > 0 ? 1e-9 : -1e-9))) / e[2];
      return v ? T(e[0], e[1]).replace('{}', +v.toFixed(2)) : '';
    })
    .filter(Boolean);
// 점유 효율은 정신력을 덜 쓰게 해 준다: 100 / 1.1 = 91
const qSp = (g, q) => {
  const e = (g.ql || []).find(z => z[0] === 'base_reservation_efficiency_+%'),
    k = r.S.use.find(z => z.g === g),
    b = g.sp * (g.per && k ? kidsOf(k).length : 1);
  if (!e || !b || !q) return '';
  const v = Math.round(b / (1 + Math.trunc(e[1] * q + 1e-9) / 100));
  return v < b ? `정신력 점유 ${b} → ${v}로 감소` : '';
};
const qBox = g => {
  if (!g) return '';
  if (g.gr) return '<div class="gqb gq0"><!--gq--></div>';
  const q = gQ(g),
    L = qFx(g, q),
    M = gB(g) < 20 ? qFx(g, 20 + gX(g)) : [];
  let up = 0;
  if (gB(g) < 20 && X) {
    const x = K.calc({ ...r, gq: k => (k === g ? 20 + gX(g) : gQ(k)) }, { boss: S.boss, q: S.q, uni: WU, part }, nodes);
    if (x) up = x.a.dps / Math.max(1, X.a.dps) - 1;
  }
  return `<div class="gqb"><label>퀄리티<span><input type="number" id="gqn"${GM && gyV ? ' disabled' : ''} data-gq="${esc(g.n)}" min="0" max="23" step="1" value="${gB(g)}" inputmode="numeric"> %${gX(g) ? ` <small class="up">+${gX(g)}% 추가</small>` : ''}</span></label><div class="gr gq1">${L.length ? `<b>${L.map(esc).join(', ')}</b>` : ''}${qSp(g, q) ? `<small class="up">${qSp(g, q)}</small>` : ''}${M.length && M.join() !== L.join() ? `<small>20%면 ${M.map(esc).join(', ')}${qSp(g, 20) ? `, ${qSp(g, 20)}` : ''}${up > 0.0005 ? ` <span class="up">DPS ${spc(up)}</span>` : ''}</small>` : L.length ? '' : '<small>퀄리티 효과 없음</small>'}</div><!--gq--></div>`;
};
document.addEventListener('change', e => {
  const n = e.target.dataset?.gq;
  if (n === undefined) return;
  const v = Math.max(0, Math.min(23, Math.round(+e.target.value) || 0));
  addGo(() => {
    S.gq = { ...S.gq, [n]: v };
  });
  $('gqn')?.focus({ preventScroll: true });
});
const gLv = g => {
  if (g.xs) return g.lv + K.lvPlus(r, { boss: S.boss, q: S.q, uni: WU, part }, nodes)(g);
  const me = IM && IM.act.get(g.n),
    n = K.GL.filter(x => x <= (lsOn() ? lsAt() : S.lv)).length;
  if (g === r.P.g && X) return X.a.glv - (!me && lsOn() ? K.GL.filter(x => x > lsAt() && x <= S.lv).length : 0);
  // 다른 스킬도 그 스킬이 든 무기 세트의 장비·패시브 보너스를 더해 보여 준다
  const z = [...r.F, ...r.S.use].find(z => z.g === g),
    s2 = !!WS && ZZ.setOf(g, r, WS, S.ws) === 2,
    plus = K.lvPlus(s2 ? WS.q : r, { boss: S.boss, q: S.q, uni: s2 ? WS.uni : WU, part }, s2 ? WS.L : nodes);
  // 세트 3 전용 스킬은 세트 1 무기 대신 세트 3 무기의 보너스를 받는다
  const w = k =>
      K.lvSum(
        [1, 2].flatMap(i => IM.slots[`Weapon ${i}${k}`]?.lines || []),
        g
      ),
    s3 = me && me.o3 && !S.v3 ? Math.round(w(' Set 3') - w('')) : 0;
  return ((me && me.lv) || (z && z.glv) || Math.max(1, n)) + plus(g) + s3;
};

function gMid(c) {
  const g = c.g,
    z = c.z,
    x = z ? (WS && WS.c.g === g ? WS.x : null) : hX(),
    bg = z && X ? X.gain(s => s.n === '버프' && s.id === g.n) : null,
    bv = bg ? Math.max(...bg) : 0;
  const big = x
    ? `<b>${fm(x.a.dps)}</b><small>${z ? '세트 2 DPS' : '현재 DPS'}</small>`
    : bv > 0.005
      ? `<b class="up">${spc(bv)}</b><small>${esc(gn(r.P.g))} DPS${bg[0] < bg[1] * 0.3 ? ', 조건부' : ''}</small>`
      : '';
  const own = !z ? 0 : g.sp > 0 || z.tb ? 1 : 0,
    s1 = z ? AV.synSk(g, r, SYN.near) : [],
    why0 = (z && why(z.k, g)) || '',
    bt = z
      ? g.xs
        ? ''
        : `${mnOk(g) ? `<button class="btn" data-gms="${esc(g.n)}">주력으로 바꾸기</button>` : ''}<button class="btn" data-kd="${esc(g.n)}">스킬 빼기</button>`
      : '<button class="btn" data-gmp="1">주력 스킬 바꾸기</button>',
    head = `<section class="gbx ghd"><div class="ghr">${gIc(g).replace('gic', 'gic xl')}<div class="gr gh1"><h2>${gl(g)}</h2><div class="gh2"><span class="dim">레벨 ${gLv(g)}, ${z ? (own ? `정신력 스킬, ${spc3(z)}` : '보조 스킬') : `주력 스킬, ${r.S.main ? `${r.S.main.n}마리 소환, ` : ''}${ek(r.P.mainEl)}, ${wn(r.P.weapon)}`}</span><div class="gts">${tagH(g)}${gSyn(s1)}${g.xs ? (g.set ? `<span class="gtg">${RM(g.set)}</span>` : '') : WS ? `<span class="gtg">${['', RM(1), RM(2), '세트 1·2 공용'][ZZ.setOf(g, r, WS, S.ws)]}</span>` : ''}${(S.ak || []).includes(g.n) ? '<span class="gtg">직접 추가</span>' : ''}</div></div></div><div class="gdp">${big}</div></div>${qBox(g).replace('<!--gq-->', () => `<div class="gqr">${bt}</div>`)}<p class="dim gsc">${why0 ? `${why0}. ` : ''}${g.xs ? gXnote(g) : skc(g)}</p></section>`;
  const L = c.L,
    pm = new Map(r.U.main.map(q => [q.s.n, q])),
    ro = false,
    kids = kidsOf(z),
    mt = z && isMeta(g),
    left = ro ? 0 : z ? (c.L.length < c.max ? 1 : 0) : Math.max(0, c.max - c.L.length);
  const slot = (q, i) => {
    const s = q.s,
      a = !z && advKey('gem', s.n),
      gv = !z && X && pm.has(s.n) ? X.gain(k => k.n === '보조 젬' && k.id === s.n) : null,
      v = gv ? (Math.max(...gv) > 0.005 ? Math.max(...gv) : Math.min(...gv)) : null,
      on = GU.slot === i;
    return `<li class="gsl${on ? ' on' : ''}${GU.pend ? ' pk' : ''}" data-gsl="${i}">${sIc(s)}<div class="gr"><b>${gl(s)}${lvFr(gsLv(s))}${a ? ' ' + tri(a.lv) : ''}</b> ${unc(s)}${spx(s)}<p class="gsd">${esc((S.lang === 'en' ? s.d : TIPS && TIPS.P[s.n]) || '') || sRole(s)}</p></div>${v === null ? '' : `<div class="gdv">${dpsH(v)}${gv[0] < gv[1] * 0.3 && v > 0.005 ? '<small class="dim">조건부</small>' : ''}</div>`}${GU.pend ? `<button class="btn on" data-gpk="${i}">여기로</button>` : `<div class="gsa"><button class="gib" data-gsw="${i}" aria-pressed="${on}" aria-label="${esc(gn(s))} 바꾸기" title="바꾸기"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 5h11M10 2l3 3-3 3M14 11H3M6 8l-3 3 3 3"/></svg></button><button class="gib" data-gx="${i}" aria-label="${esc(gn(s))} 빼기" title="빼기"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13"/></svg></button></div>`}</li>`;
  };
  const ps = GU.pend && D.P.find(s => s.n === GU.pend);
  const nK = kids.length,
    all5 = IM && !z ? skMax() : c.max + nK,
    em = all5 - nK - L.length;
  return `${head}<section class="gbx"><div class="row gbh"><h3 class="gr">${mt ? '장착 젬' : '보조 젬'} ${nK + L.length}/${all5}</h3>${z && S.gs?.[g.n] ? `<button class="btn" data-gr="${esc(g.n)}">원래대로</button>` : ''}${IM && (!GM || HS.length) ? `<button class="btn" data-un="1"${HS.length ? '' : ' disabled'}>되돌리기</button>` : ''}${gyV && GM ? '' : `<label class="gso">보조 젬 슬롯 <select id="gson">${[2, 3, 4, 5].map(n => `<option value="${n}"${n === all5 ? ' selected' : ''}>${n}</option>`).join('')}</select></label>`}</div>${ps ? `<div class="gpn" role="status"><span>${sIc(ps)}<b>${esc(gn(ps))}</b> 넣을 자리의 젬을 고르세요. 고른 젬은 빠져요.</span><button class="btn" data-gpx="1">취소</button></div>` : ''}
  ${mt ? `<p class="dim gnt">${g.per ? `안에 장착한 저주 스킬 젬 1개마다 정신력을 ${g.sp}씩 점유해요. 지금 ${nK}개, 보조 젬과 효율까지 계산하면 ${z.c}이에요.` : `${mtK(g)[0]} 스킬 젬을 장착해서 쓰는 젬이에요.`}</p>` : ''}<ol class="gsls">${kids
    .map(
      (k, i) =>
        `<li class="gsl kid">${gIc(k)}<div class="gr"><b>${gl(k)}</b><div class="gts"><span class="gtg y">스킬 젬</span><span class="gtg">레벨 ${gLv(k)}</span><span class="gtg">퀄리티 ${gB(k)}%</span>${qFx(
          k,
          gQ(k)
        )
          .map(t => `<span class="gtg y">${esc(t)}</span>`)
          .join(
            ''
          )}${g.per ? `<span class="uc sx">정신력 ${g.sp}</span>` : ''}</div></div>${(k === r.P.g && r.mpar === g.n) || (gyV && GM) ? '' : `<div class="gsa"><button class="lk" data-kout="${esc(k.n)}" aria-label="${esc(gn(k))} 빼기">빼기</button></div>`}</li>`
    )
    .join(
      ''
    )}${L.map(slot).join('')}${em > 0 && !(gyV && GM) ? `<li class="gsl em"><button class="btn" ${mt ? 'data-gtab="in"' : 'data-gem="1"'}>${mt ? '보조 장착 스킬젬 고르기' : '보조 젬 고르기'}</button><span class="dim">빈 칸 ${em}개</span></li>` : ''}</ol>
  ${z ? `<p class="dim gnt">${isCry(g) ? `오른쪽 DPS 숫자는 ${esc(gn(r.P.g))} DPS가 얼마나 변하는지예요.` : 'DPS는 주력 스킬만 계산해서 이 스킬의 보조 젬에는 숫자가 없어요.'}${IM ? ' 게임에서 뚫은 소켓 수에 맞춰 넣으세요.' : ''}</p>` : ''}${!mt && z?.inner?.length ? `<p class="gnt">장착 스킬: ${z.inner.map(q => gl(q.g)).join(', ')}</p>` : ''}${z ? spxs(z) : ''}</section>`;
}

// 추천 목록에 붙이는 종류. 전직 스킬은 젬이 아니라 전직 노드가 준다
const gTy = k => `<span class="gty t${k}">${['일반스킬', '정신력스킬', '전직스킬'][k]}</span>`;
const ascSk = () =>
  [...(E.AN[S.asc]?.values() || [])]
    .flatMap(n => {
      const s = n.s.map(i => D.S[i]),
        g = s.find(t => /^Grants Skill: /.test(t[0]));
      if (!g) return [];
      const cl = t => t.replace(/^[^:]*: */, ''),
        d = s
          .filter(t => t !== g)
          .slice(0, 2)
          .map(t => T(t[1], t[0]))
          .join(', ');
      return [{ n: cl(g[0]), k: cl(g[1]), d: d || `${nm(n)} 노드가 주는 스킬이에요.`, on: r.A.order.includes(n.id) }];
    })
    .sort((a, b) => b.on - a.on);
function gRight(c) {
  const inn0 = GU.tab === 'in' && c.z && isMeta(c.g),
    q = nzt(GU.q),
    sk = gSk(),
    full = c.L.length >= c.max,
    sw = GU.slot >= 0 && GU.slot < c.L.length,
    fam = s => s.f || s.n,
    F = new Map(c.L.filter((_, i) => !(sw && i === GU.slot)).map(z => [fam(z.s), z.s])),
    tags = z =>
      tagL(z)
        .concat(gTags(z).map(k => (FLT().find(f => f[0] === k) || [])[1]))
        .join(' '),
    hit = z => !q || nzt(`${z.k || ''} ${z.n} ${tags(z)}`).includes(q) || (z.n === TBN && tbAll(GU.q)),
    sy = z => (sk || inn0 ? AV.synSk(z, r, SYN.near) : AV.synOf(z, r, SYN.near, c.z ? c.g : undefined)),
    ft = (z, f) => !f || (f === 'spi' ? z.sp > 0 : f === 'syn' ? sy(z).length > 0 : gTags(z).includes(f));
  const mt = c.z && isMeta(c.g);
  if (GU.tab === 'in' && !mt) GU.tab = 'rec';
  const inn = GU.tab === 'in';
  let A = [],
    B = [],
    SA = [],
    no = [],
    h = '',
    sum = '';
  if (inn) {
    const K1 = new Set(kidsOf(c.z));
    B = D.G0.filter(g => (g !== r.P.g || !r.mpar) && !K1.has(g) && mtOk(c.g, g) && lvOk(gemLv(g)) && hit(g)).sort((a, b) =>
      gn(a).localeCompare(gn(b), 'ko')
    );
  } else if (sk) {
    const by = (a, b) => gn(a).localeCompare(gn(b), 'ko'),
      ok = g => lvOk(gemLv(g)) && hit(g),
      have = new Set([r.P.g, ...[...r.F, ...r.S.use].map(z => z.g)]),
      sp = g => g.sp > 0,
      on = new Set();
    // DPS가 많이 오르는 것부터. 순서가 바뀌면 누적 정신력도 다시 센다
    {
      const W = new Map(spUp().map(z => [z.g, z.w])),
        mn = r.S.add.filter(z => z.main),
        ot = r.S.add.filter(z => !z.main).sort((a, b) => (W.get(b.g) || 0) - (W.get(a.g) || 0));
      let n = mn.length ? 0 : r.S.spent - r.S.tot;
      SA = [...mn, ...(mn.length ? ot : ot.map(z => ({ ...z, need: Math.max(0, (n += z.c)) })))].filter(z =>
        z.main ? !q && GU.tab === 'spi' : ok(z.g)
      );
    }
    if (GU.tab === 'recs') {
      const O = new Map(),
        put = (g, d, w) => {
          if (g !== r.P.g && ok(g) && !O.has(g)) O.set(g, { g, d, w, on: have.has(g) });
        };
      for (const z of r.Rx || []) put(z.g, null);
      for (const z of memo('sk', recSkL)) put(z.g, z.d);
      for (const z of SA) if (!z.main) put(z.g, null, z);
      A = [...O.values()].sort((a, b) => a.on - b.on);
      SA = [];
    } else
      B = D.G0.filter(g => !have.has(g) && sp(g) === (GU.tab === 'spi') && ok(g) && !(GU.tab === 'spi' && SA.some(z => z.g === g))).sort(by);
  } else {
    A = gRecL(c).filter(z => !z.s.u && !F.has(fam(z.s)) && hit(z.s) && lvOk(gsLv(z.s)));
    if (sw) {
      const w = c.L[GU.slot].s;
      A = A.filter(z => z.s !== w);
    }
    B = D.P.filter(
      s => (s.L || s.T > 0 || s.u) && (GU.tab !== 'lin' || s.L) && !F.has(fam(s)) && !(sw && s === c.L[GU.slot].s) && E.fits(c.g, s) && lvOk(gsLv(s)) && hit(s)
    ).sort((a, b) => gn(a).localeCompare(gn(b), 'ko'));
    if (q) no = D.P.filter(s => (s.L || s.T > 0 || s.u) && hit(s) && (F.has(fam(s)) || !E.fits(c.g, s))).slice(0, 8);
  }
  const nA = A.length,
    nB = B.length,
    pool = sk ? [...A.map(z => z.g), ...SA.filter(z => !z.main).map(z => z.g), ...B] : GU.tab === 'rec' ? A.map(z => z.s) : B,
    cnt = f => pool.some(z => ft(z, f)),
    FL = FLT();
  if (GU.f && !cnt(GU.f) && !q) GU.f = '';
  const sc = (s, d, y, i, dis) =>
    `<li class="grc${dis ? ' off' : ''}">${i ? `<span class="gno">${i}</span>` : ''}${sIc(s)}<div class="gr"><b>${gl(s)}</b><p>${esc((S.lang === 'en' ? s.d : TIPS && TIPS.P[s.n]) || '') || sRole(s)}</p><div class="gts">${unc(s)}${GM && gsLv(s) > S.lv ? `<span class="uc l">${gsLv(s)}레벨부터 나와요</span>` : ''}${spx(s)}${gSyn(y)}</div></div>${dis ? `<small class="dim gst0">${dis}</small>` : `<div class="grb">${dpsH(d)}<button class="btn" data-gin="${esc(s.n)}">${sw || full ? '바꾸기' : '넣기'}</button></div>`}</li>`;
  const gc = (g, d, y, i, w, tg, on) =>
    `<li class="grc">${i ? `<span class="gno">${i}</span>` : ''}${gIc(g)}<div class="gr"><b>${gl(g)}</b>${tg || ''}<p>${esc((S.lang === 'en' ? g.d : TIPS && TIPS.G[g.n]) || roleOf(g))}</p><div class="gts">${g.sp ? `<span class="uc">${w ? spc3(w) : `정신력 ${g.sp}`}</span>` : ''}${tagH(g)}${gSyn(y)}</div>${w && [...w.sup, ...w.lin].length ? `<p class="dim">보조 젬도 같이: ${[...w.sup, ...w.lin].map(q => esc(gn(q.s))).join(', ')}</p>` : ''}</div><div class="grb">${w && w.need > 0 ? `<span class="need">장비 +${w.need}</span>` : ''}${Math.abs(d || 0) >= 0.005 ? dpsH(d) : ''}${on ? '<span class="dim gon">넣음</span>' : `<button class="btn" data-ka="${esc(g.n)}">추가</button>`}</div></li>`;
  const spc4 = (z, i) =>
    z.main
      ? `<li class="grc off"><span class="gno">${i + 1}</span>${gIc(z.g)}<div class="gr"><b>${esc(gn(z.g))}</b><p>${esc(z.k)}</p></div><span class="need">장비 +${z.need}</span></li>`
      : gc(z.g, null, sy(z.g), i + 1, z);
  const more = n => (n > GU.n ? `<button class="btn gmr" data-gmr="1">${n - GU.n}개 더 보기</button>` : '');
  if (GU.tab === 'recs') {
    const a = A.filter(z => ft(z.g, GU.f)),
      as = GU.f ? [] : ascSk().filter(z => !q || nzt(`${z.k} ${z.n} ${z.d} 전직스킬`).includes(q)),
      rest = a.some(z => !z.on);
    let n = 0;
    const li = z => gc(z.g, z.on ? null : z.d, sy(z.g), z.on ? 0 : ++n, z.w, gTy(z.g.sp > 0 ? 1 : 0), z.on);
    h =
      a.length || as.length
        ? `<div class="row glh"><p class="dim gr">${GM ? `${S.lv}레벨까지 나오는 추천 스킬이에요.` : '이 빌드와의 시너지와 DPS 변화로 고른 순서예요.'}</p>${GM && !IM && rest && !q && !GU.f ? '<button class="btn" data-gd="rec" title="보조 젬까지 같이 채워요">모두 추가</button>' : ''}</div><ol>${a
            .filter(z => !z.on)
            .map(li)
            .join(
              ''
            )}${as.map(z => `<li class="grc as"><i class="gic" style="--c:#d5b16c"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${GI.buff}"/></svg></i><div class="gr"><b>${esc(T(z.k, z.n))}</b>${gTy(2)}<p>${esc(z.d)}</p></div><small class="dim gst0">${z.on ? '넣음' : '전직 노드를 찍으면 자동'}</small></li>`).join('')}${a
            .filter(z => z.on)
            .map(li)
            .join('')}</ol>`
        : `<p class="dim gno0">추천 스킬 중에는 없어요.</p><button class="btn gmr" data-gtab="skill">스킬젬에서 찾기</button>`;
  } else if (sk) {
    const b = B.filter(g => ft(g, GU.f)),
      sp = GU.tab === 'spi',
      sa = sp ? SA.filter(z => (z.main ? !GU.f : ft(z.g, GU.f))) : [],
      o = q && !b.length && !sa.length ? D.G0.filter(g => g.sp > 0 !== sp && lvOk(gemLv(g)) && hit(g)).length : 0;
    h = `${sa.length ? `<h4>추천 순서</h4><p class="dim">위에서부터 차례로 켜세요. 숫자는 지금 정신력 ${r.S.tot}에 더해 필요한 누적 정신력이에요. DPS에는 넣지 않았어요.</p><ol>${sa.map(spc4).join('')}</ol>` : ''}${
      b.length
        ? `<h4>${sp ? '정신력 스킬' : '스킬'} <small class="dim">${b.length}개</small></h4><ul>${b
            .slice(0, GU.n)
            .map(g => gc(g, null, sy(g), 0))
            .join('')}</ul>${more(b.length)}`
        : ''
    }${sp && !q ? spGet() : ''}`;
    if (!b.length && !sa.length)
      h = `<p class="dim gno0">맞는 스킬이 없어요. 검색어나 필터를 바꿔 보세요.</p>${o ? `<button class="btn gmr" data-gtab="${sp ? 'skill' : 'spi'}">${sp ? '스킬젬' : '정신력스킬젬'}에 ${o}개 있어요</button>` : ''}${h}`;
  } else if (inn) {
    const b = B.filter(g => ft(g, GU.f));
    h = b.length
      ? `<ul>${b
          .slice(0, GU.n)
          .map(g => gc(g, null, sy(g), 0).replace(`data-ka="${esc(g.n)}">추가`, `data-kin="${esc(g.n)}"${full ? ' disabled' : ''}>넣기`))
          .join('')}</ul>${more(b.length)}`
      : '<p class="dim gno0">맞는 스킬이 없어요. 검색어나 필터를 바꿔 보세요.</p>';
  } else if (GU.tab === 'rec') {
    const a = A.filter(z => ft(z.s, GU.f));
    h = a.length
      ? `<div class="row glh"><p class="dim gr">${c.z ? `이 스킬의 효과와 ${gn(r.P.g)}${wa(gn(r.P.g))}의 시너지${isCry(c.g) ? ', DPS' : ''}로 고른 순서예요.` : `DPS, ${gn(r.P.g)}${wa(gn(r.P.g))}의 시너지를 합쳐서 고른 순서예요.${IM ? ' DPS는 평소와 조건을 다 채웠을 때를 함께 본 값이에요.' : ''}`}</p>${full || sw || q || GU.f ? '' : `<button class="btn" data-gfill="1">빈 칸 채우기</button>`}</div><ol>${a.map((z, i) => sc(z.s, sw ? gGain(c, z.s, GU.slot) : z.d, z.y, A.indexOf(z) + 1)).join('')}</ol>`
      : `<p class="dim gno0">${!c.z && IM && !ADV ? '추천 젬을 계산하고 있어요.' : q || GU.f ? '추천 젬 중에는 없어요.' : '추천하는 보조 젬은 이미 다 있어요.'}</p>${nB ? `<button class="btn gmr" data-gtab="all">보조젬에서 찾기</button>` : ''}`;
  } else {
    const b = B.filter(s => ft(s, GU.f));
    h = `${
      b.length
        ? `<ul>${b
            .slice(0, GU.n)
            .map(s => sc(s, gGain(c, s, sw ? GU.slot : -1), sy(s), 0))
            .join('')}</ul>${more(b.length)}`
        : '<p class="dim gno0">맞는 보조 젬이 없어요. 검색어나 필터를 바꿔 보세요.</p>'
    }${no.length ? `<h4>지금은 못 넣는 젬</h4><ul>${no.map(s => sc(s, null, [], 0, F.get(fam(s)) === s ? '장착 중' : F.has(fam(s)) ? '같은 계열 장착 중' : '이 스킬에 안 맞음')).join('')}</ul>` : ''}`;
  }
  sum = inn
    ? full
      ? `<b>${esc(gn(c.g))}</b> 소켓이 다 찼어요. 먼저 젬을 하나 빼세요.`
      : `<b>${esc(gn(c.g))}</b>에 장착할 ${mtK(c.g)[0]} 스킬 젬을 고르세요.${c.g.per ? ` 1개마다 정신력을 ${c.g.sp} 점유해요.` : ''}`
    : sk
      ? ''
      : sw
        ? `<b>${esc(gn(c.g))}</b> ${GU.slot + 1}번 <b>${esc(gn(c.L[GU.slot].s))}</b> 자리에 넣을 젬을 고르세요.`
        : full
          ? `<b>${esc(gn(c.g))}</b> 소켓이 다 찼어요. 바꾸기를 누르고 뺄 젬을 고르세요.`
          : c.z
            ? `<b>${esc(gn(c.g))}</b>에 넣어요.`
            : `<b>${esc(gn(c.g))}</b>에 넣어요. 빈 소켓 ${c.max - c.L.length}개.`;
  $('gfl').innerHTML = FL.map(
    ([k, t]) =>
      `<button data-gf="${k}" class="${GU.f === k ? 'on' : ''}" aria-pressed="${GU.f === k}"${!k || GU.f === k || cnt(k) ? '' : ' disabled'}>${t}</button>`
  ).join('');
  $('gtg').hidden = !sum;
  $('gtg').innerHTML = `<span>${sum}</span>${sw ? '<button class="lk" data-gpx="1">취소</button>' : ''}`;
  $('gls').innerHTML = h;
}

const gKey = a => {
  if (!a || !$('t-gem').contains(a)) return '';
  if (a.id) return '#' + a.id;
  const d = [...a.attributes].find(x => x.name.startsWith('data-'));
  return d ? `[${d.name}="${CSS.escape(d.value)}"]` : '';
};
function gems() {
  const t = $('t-gem'),
    md = '1';
  if (!r || S.nw || S.tab !== 'gem') return;
  if (!$('gL') || t.dataset.m !== md) ((t.dataset.m = md), (t.innerHTML = gFrm()));
  const f = gKey(document.activeElement),
    P = ['gL', 'gC', 'gls'].map(i => [i, $(i).scrollTop]),
    c0 = GU.sel,
    c = gCur();
  if (c0 !== GU.sel || GU.slot >= c.L.length) {
    GU.slot = -1;
    GU.pend = '';
  }
  $('gL').innerHTML = gLeft(c);
  $('gC').innerHTML =
    GM && S.nm && !c.z
      ? `<section class="gbx ghd"><h2>${gyV ? '이 구간에는 주력 스킬이 없어요' : '주력 스킬을 아직 안 정했어요'}</h2>${gyV ? '' : `<p class="dim">${S.lv}레벨에 쓸 수 있는 스킬을 고르세요. 원하는 주력 스킬을 아직 못 쓰면 비워 두고, 쓸 수 있는 구간에서 고르면 돼요.</p><button class="btn on" data-gmp="1">주력 스킬 고르기</button>`}</section>`
      : gMid(c);
  gwDraw(c);
  for (const [i, y] of P) $(i).scrollTop = y;
  if (f && f !== '#gq') {
    const a = t.querySelector(f);
    if (a && !a.disabled) a.focus({ preventScroll: true });
    else if (GU.win) $('gq').focus({ preventScroll: true });
    else {
      const b = $('gC').querySelector('h2 a');
      b?.focus({ preventScroll: true });
    }
  }
}
$('t-gem').addEventListener(
  'toggle',
  e => {
    const k = e.target.dataset?.gct;
    if (k) GU.shut[k] = !e.target.open;
  },
  true
);
$('t-gem').addEventListener('input', e => {
  if (e.target.id !== 'gq') return;
  GU.q = e.target.value.trim();
  GU.n = 30;
  $('gls').scrollTop = 0;
  gRight(gCur());
});
$('t-gem').addEventListener(
  'click',
  e => {
    const b = e.target.closest('button,a,select,summary,input'),
      t = b || e.target.closest('.grc,[data-gsl]');
    if (!t || t.disabled) return;
    if (!b) {
      if (t.dataset.gsl !== undefined) t.querySelector('[data-gpk],[data-gsw]')?.click();
      else t.querySelector('[data-gin],[data-ka]')?.click();
      return;
    }
    if (t.dataset.gxs !== undefined) {
      GU.x = t.dataset.gxs;
      GU.sel = '';
      GU.slot = -1;
      GU.pend = '';
      GU.tab = isMeta(gXg(GU.x)) ? 'in' : 'all';
      GU.n = 30;
      $('gls').scrollTop = 0;
      $('gC').scrollTop = 0;
      gems();
      return;
    }
    if (t.dataset.gs !== undefined || t.dataset.gmp !== undefined) GU.x = '';
    const d = t.dataset,
      c = gCur(),
      N = c.L.map(q => q.s.n),
      top = () => {
        GU.n = 30;
        $('gls').scrollTop = 0;
      };
    if (d.gs !== undefined) {
      GU.mp = 0;
      GU.sel = d.gs;
      GU.slot = -1;
      GU.pend = '';
      {
        const z = [...r.F, ...r.S.use].find(z => z.g.n === d.gs);
        if (gSk() || GU.tab === 'in') GU.tab = 'rec';
        if (z && isMeta(z.g)) GU.tab = 'in';
      }
      top();
      $('gC').scrollTop = 0;
      gems();
    } else if (d.gtab) {
      GU.mp = 0;
      GU.tab = d.gtab;
      GU.pend = '';
      if (gSk()) GU.slot = -1;
      top();
      gWin(1);
      return;
    } else if (d.gf !== undefined) {
      GU.f = d.gf;
      top();
      gRight(c);
      $('gfl').querySelector(`[data-gf="${d.gf}"]`).focus({ preventScroll: true });
    } else if (d.gmr) {
      GU.n += 60;
      gRight(c);
    } else if (d.gsw !== undefined && !t.closest('#gR')) {
      GU.slot = +d.gsw;
      GU.tab = 'rec';
      top();
      gWin(1);
    } else if (d.gsw !== undefined) {
      GU.slot = GU.slot === +d.gsw ? -1 : +d.gsw;
      if (gSk()) GU.tab = 'rec';
      top();
      gems();
    } else if (d.gem) {
      GU.slot = -1;
      GU.tab = 'rec';
      top();
      gWin(1);
      return;
    } else if (d.gpx) {
      GU.pend = '';
      GU.slot = -1;
      gems();
    } else if (d.gx !== undefined) {
      if (gSk()) GU.tab = 'rec';
      gPut(
        c,
        N.filter((_, i) => i !== +d.gx)
      );
    } else if (d.gpk !== undefined)
      gPut(
        c,
        N.map((n, i) => (i === +d.gpk ? GU.pend : n))
      );
    else if (d.gmv) {
      const [i, k] = d.gmv.split(',').map(Number);
      [N[i], N[i + k]] = [N[i + k], N[i]];
      gPut(c, N);
      $('gC')
        .querySelector(`[data-gmv="${i + k},${k}"]:not(:disabled)`)
        ?.focus({ preventScroll: true });
    } else if (d.gin) {
      if (GU.slot >= 0)
        gPut(
          c,
          N.map((n, i) => (i === GU.slot ? d.gin : n))
        );
      else if (c.L.length < c.max) gPut(c, [...N, d.gin]);
      else {
        GU.pend = d.gin;
        gems();
        $('gws').querySelector('button')?.focus({ preventScroll: true });
        return;
      }
    } else if (d.gfill && !gRecL(c).length) return;
    else if (d.gfill) {
      const F = new Set(c.L.map(q => q.s.f || q.s.n)),
        A = [];
      for (const z of gRecL(c)) {
        if (!lvOk(gsLv(z.s))) continue;
        const f = z.s.f || z.s.n;
        if (F.has(f) || N.length + A.length >= c.max) continue;
        F.add(f);
        A.push(z.s.n);
      }
      gPut(c, [...N, ...A]);
    } else if (d.ka) GU.sel = d.ka;
    else if (d.kd) GU.sel = '';
  },
  true
);
// ---- 주력 스킬 바꾸기: 스킬 탭에서 다른 스킬을 주력으로 쓰거나, 지금 주력을 빼고 새 스킬을 고른다. 나머지 빌드는 그대로 둔다
// 전직·장비가 주는 스킬(gr)은 그 노드를 찍거나 그 장비를 꼈을 때만 주력으로 쓴다. 기본 공격은 불러온 캐릭터에서만 쓴다
const grSay = l => (String(l).match(/^Grants Skill: (?:Level \(?[\d-]+\)? )?(.+)$/) || [])[1],
  grOn = g => {
    if (!g.gr) return true;
    if (GM || !r) return false;
    if (IM && IM.act.has(g.n) && g.gr.d) return true;
    const own = r.E.some(s => {
      const u = WU[s.id],
        im = imOf(s, u);
      return (im ? im.lines : u && Object.values(S.uw).includes(u.n) ? u.m.map(i => D.S[i][0]) : []).some(l => grSay(l) === g.n);
    });
    return (
      own ||
      ((IM || S.aa) &&
        r.A.order.some(i => {
          const n = E.AN[r.o.asc].get(i),
            p = r.A.pick(i);
          return n && (p !== null ? n.e.o[p][1] : n.s).some(s => grSay(D.S[s][0]) === g.n);
        }))
    );
  };
const mnOk = g => !!g && E.isMain(g) && grOn(g) && !(g.sp > 0) && K.parts(g).length > 0 && E.weaponsFor(g, D.C[S.cls].n, S.asc).length > 0,
  mnW = g => E.weaponsFor(g, D.C[S.cls].n, S.asc).includes(r.P.weapon);
function mainSet(n, drop) {
  const g = D.G.find(q => q.n === n),
    o = r.P.g;
  if (g && !lvOk(gemLv(g))) {
    lvSay(gn(g), gemLv(g));
    return 0;
  }
  if (GM && S.nm) {
    if (!mnOk(g)) return 0;
    S.main = D.G.indexOf(g);
    S.weapon = wCan(g, r.P.weapon) && S.ri?.['Weapon 1']?.on ? r.P.weapon : '';
    GU.sel = '';
    GU.slot = -1;
    GU.mp = 0;
    GU.tab = 'rec';
    gyGen('skl');
    form();
    say(`주력 스킬을 ${gn(g)}${roj(gn(g))} 정했어요. 뒤 구간에도 같이 들어가요.`);
    return 1;
  }
  if (!mnOk(g) || g === o) return 0;
  if (IM && !mnW(g)) {
    say(
      `${gn(g)}: 지금 낀 무기(${wn(r.P.weapon)})로는 못 써요. ${E.weaponsFor(g, D.C[S.cls].n, S.asc).slice(0, 4).map(wn).join(', ')} 무기를 써야 해요.`
    );
    return 0;
  }
  const z = [...r.F, ...r.S.use].find(q => q.g === g && !inPar(q)),
    nL = z ? [...(z.sup || []), ...(z.lin || [])].map(q => q.s.n) : null,
    oL = r.U.main.map(q => q.s.n),
    sw = !mnW(g),
    wo = L => (L || []).filter(x => x !== n && x !== o.n);
  addGo(() => {
    S.main = D.G.indexOf(g);
    if (sw) {
      S.weapon = E.weaponsFor(g, D.C[S.cls].n, S.asc)[0];
      for (const f of ['uw', 'ri', 'rn', 'iv', 'sn', 'fg'])
        if (S[f]) {
          S[f] = { ...S[f] };
          delete S[f]['Weapon 1'];
          delete S[f]['Weapon 2'];
        }
    }
    S.gs = { ...S.gs };
    delete S.gs[n];
    if (drop) delete S.gs[o.n];
    else S.gs[o.n] = oL;
    S.ak = [...wo(S.ak), ...(drop ? [] : [o.n])];
    S.dk = [...wo(S.dk), ...(drop ? [o.n] : [])];
    if (S.only) S.only = [...wo(S.only), ...(drop ? [] : [o.n])];
    if (IM) {
      ES().gx =
        nL ||
        oL.filter(x =>
          E.fits(
            g,
            D.P.find(s => s.n === x)
          )
        );
    } else S.gm = nL || (S.hand ? [] : null);
    S.ws = { ...S.ws, set: { ...S.ws.set } };
    delete S.ws.set[n];
    if (S.ws.sk2 === n) S.ws.sk2 = drop ? '' : o.n;
    GU.sel = '';
    GU.slot = -1;
    GU.pend = '';
    GU.mp = 0;
    GU.tab = 'rec';
    part = null;
  });
  if (GM) gyG().tm = n;
  if (GM && !IM && !S.hand && !S.gm) {
    S.gm = r.U.main.map(q => q.s.n);
    save();
  }
  form();
  say(
    drop
      ? `주력 스킬을 ${gn(o)}에서 ${gn(g)}${roj(gn(g))} 바꿨어요. ${gn(o)}${eul(gn(o))} 뺐어요.`
      : `주력 스킬을 ${gn(g)}${roj(gn(g))} 바꿨어요. ${gn(o)}${eul(gn(o))} 보조 스킬로 옮겼어요.`
  );
  return 1;
}
const roj = w => {
  const c = w.charCodeAt(w.length - 1) - 0xac00;
  if (S.lang === 'en') return '';
  if (c < 0 || c > 11171) return '(으)로';
  const j = c % 28;
  return j && j !== 8 ? '으로' : '로';
};
// 오른쪽 칸을 주력 스킬 고르기로 바꾼다
{
  const g0 = gRight;
  gRight = function (c) {
    const nm = !!(GM && S.nm);
    if (nm && !gyV && !GU.sel && GU.tab !== 'skill') {
      GU.mp = 1;
      GU.tab = 'skill';
    }
    if (nm) GU.nm = 1;
    else if (GU.nm) {
      GU.nm = 0;
      if (GU.mp) {
        GU.mp = 0;
        GU.tab = 'rec';
      }
    }
    if (GU.mp && GU.tab !== 'skill') GU.mp = 0;
    g0(c);
    if (!GU.mp) return;
    const q = nzt(GU.q),
      have = new Set([...r.F, ...r.S.use].filter(z => !inPar(z)).map(z => z.g)),
      hit = g =>
        !q ||
        nzt(
          `${g.k || ''} ${g.n} ${tagL(g).join(' ')} ${gTags(g)
            .map(k => (FLT().find(f => f[0] === k) || [])[1])
            .join(' ')}`
        ).includes(q),
      A = D.G.filter(g => (nm || g !== r.P.g) && mnOk(g) && hit(g) && (!GU.f || gTags(g).includes(GU.f))).sort((a, b) =>
        gn(a).localeCompare(gn(b), 'ko')
      ),
      H = A.filter(g => have.has(g)),
      W = A.filter(g => !have.has(g) && mnW(g)),
      O = A.filter(g => !have.has(g) && !mnW(g)),
      up = L => (GM ? L.filter(g => gemLv(g) <= S.lv) : L),
      X9 = GM ? [...W, ...O].filter(g => gemLv(g) > S.lv).sort((a, b) => gemLv(a) - gemLv(b)) : [];
    const li = g =>
        `<li class="grc">${gIc(g)}<div class="gr"><b>${gl(g)}</b><p>${esc((S.lang === 'en' ? g.d : TIPS && TIPS.G[g.n]) || roleOf(g))}</p><div class="gts">${tagH(g)}${GM ? `<span class="gtg">${gemLv(g)}레벨부터</span>` : ''}<span class="gtg">${E.weaponsFor(g, D.C[S.cls].n, S.asc).slice(0, 3).map(wn).join(', ')}</span></div></div><div class="grb"><button class="btn" data-gmn="${esc(g.n)}"${lvOk(gemLv(g)) ? '' : ' disabled'}>${lvOk(gemLv(g)) ? '주력으로' : `${gemLv(g)}레벨부터`}</button></div></li>`,
      sec = (t, L) =>
        L.length
          ? `<h4>${t} <small class="dim">${L.length}개</small></h4><ul>${L.slice(0, GU.n).map(li).join('')}</ul>${L.length > GU.n ? `<button class="btn gmr" data-gmr="1">${L.length - GU.n}개 더 보기</button>` : ''}`
          : '';
    $('gtg').innerHTML =
      `<span><b>${esc(gn(r.P.g))}</b> 대신 쓸 주력 스킬을 고르세요. 고르면 ${esc(gn(r.P.g))}${eul(gn(r.P.g))} 빼요.</span><button class="lk" data-gmp="0">취소</button>`;
    $('gls').innerHTML =
      sec('이 빌드에 있는 스킬', H) +
        sec(`지금 무기(${wn(r.P.weapon)})로 쓰는 스킬`, up(W)) +
        sec('다른 무기로 쓰는 스킬', up(O)) +
        sec('아직 못 쓰는 스킬', X9) || '<p class="dim gno0">맞는 스킬이 없어요. 검색어나 필터를 바꿔 보세요.</p>';
    $('gfl').querySelector('[data-gf="spi"]')?.remove();
    if (nm) {
      const hm = E.HOME[D.C[S.cls].n] || [],
        hw = g => (hm.includes(E.weaponsFor(g, D.C[S.cls].n, S.asc)[0]) ? 0 : 1),
        lv = (a, b) => hw(a) - hw(b) || gemLv(b) - gemLv(a) || gn(a).localeCompare(gn(b), 'ko');
      $('gtg').innerHTML = `<span>${S.lv}레벨까지 쓸 수 있는 주력 스킬이에요. 아직 정하지 않아도 돼요.</span>`;
      const w9 = S.ri?.['Weapon 1']?.on ? r.P.weapon : '',
        U9 = A.filter(g => gemLv(g) <= S.lv).sort(lv);
      $('gls').innerHTML =
        (w9
          ? sec(
              `지금 무기(${wn(w9)})로 쓰는 스킬`,
              U9.filter(g => wCan(g, w9)).sort(
                (a, b) => E.weaponsFor(b, D.C[S.cls].n, S.asc).includes(w9) - E.weaponsFor(a, D.C[S.cls].n, S.asc).includes(w9)
              )
            ) +
            sec(
              '다른 무기로 쓰는 스킬',
              U9.filter(g => !wCan(g, w9))
            )
          : sec('이 구간에서 쓸 수 있는 스킬', U9)) +
          sec(
            '아직 못 쓰는 스킬',
            A.filter(g => gemLv(g) > S.lv).sort((a, b) => hw(a) - hw(b) || gemLv(a) - gemLv(b) || gn(a).localeCompare(gn(b), 'ko'))
          ) || '<p class="dim gno0">맞는 스킬이 없어요. 검색어나 필터를 바꿔 보세요.</p>';
    }
  };
}
$('t-gem').addEventListener(
  'click',
  e => {
    const b = e.target.closest('[data-gmp],[data-gmn],[data-gms]');
    if (!b) return;
    e.stopPropagation();
    const d = b.dataset;
    if (d.gmp !== undefined) {
      GU.mp = +d.gmp;
      GU.tab = GU.mp ? 'skill' : 'rec';
      GU.slot = -1;
      GU.pend = '';
      GU.f = '';
      GU.q = $('gq').value = '';
      GU.n = 30;
      $('gls').scrollTop = 0;
      gWin(GU.mp);
      return;
    }
    GU.win = 0;
    const g9 = D.G.find(q => q.n === (d.gmn || d.gms)),
      go9 = () => later(() => mainSet(d.gmn || d.gms, !!d.gmn));
    g9 && lvOk(gemLv(g9)) ? jcAsk(g9, go9) : go9();
  },
  true
);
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
// ---- 짐승 길들이기: 스킬을 추가할 때 창을 띄워 몬스터와 속성(최대 4개)을 고른다
// S.tb = { m: '영어 이름|점유%', x: [속성 영어 이름], l: 고른 스킬 젬 레벨 }
const TBN = 'Tame Beast',
  tbKey = b => `${b[0]}|${b[2]}`,
  tbGet = m => D.TB.B.find(b => tbKey(b) === m),
  tbMod = n => D.TB.M.find(m => m[0] === n),
  tbNm = z => T(z[1], z[0]),
  tbFx = m => T(m[3], m[2]);
// 고유 야수는 스피릿 워커가 '자연의 질서'를 찍어야 길들인다. 야수 자료 b[8]: 1이면 고유
const tbUq = () => S.asc === 'Spirit Walker' && r.A.order.some(i => E.AN[S.asc].get(i)?.n === 'The Natural Order'),
  tbOk = b => !b[8] || tbUq(),
  tbGr = b => (b[8] ? '고유' : '희귀'),
  tbUt = '스피릿 워커가 자연의 질서를 찍어야 길들일 수 있어요';
// 나에게 적용되는 오라만 계산에 넣는다
const TBL = {
  'Haste Aura': ['25% increased Attack Speed', '25% increased Cast Speed', '25% increased Movement Speed'],
  'Extra Physical Damage Aura': ['40% increased Physical Damage'],
  'Energy Shield Aura': ['Gain 30% of maximum Life as Extra maximum Energy Shield'],
  'Elemental Resistance Aura': ['+35% to all Elemental Resistances']
};
const TBM = {
  'Haste Aura': ['Minions have 25% increased Attack and Cast Speed'],
  'Extra Physical Damage Aura': ['Minions deal 40% increased Physical Damage']
};
function tbPut() {
  r.bl = null;
  const b = S.tb && D.TB && tbGet(S.tb.m);
  if (!b || !tbOk(b)) return;
  let z = r.S.use.find(z => z.g.n === TBN);
  if (!z) {
    z = r.F.find(z => z.g.n === TBN);
    if (!z) return;
    r.F = r.F.filter(q => q !== z);
    r.S.use.push(z);
  }
  const nd = q => !/Duration/.test(q.s.n);
  z.sup = (z.sup || []).filter(q => z.man || nd(q));
  z.lin = (z.lin || []).filter(q => z.man || nd(q));
  const x = S.tb.x.map(tbMod).filter(Boolean);
  z.tb = { n: b[0], b, r: b[2], id: 'Metadata/Monsters/' + b[7], x };
  const L = x.flatMap(m => [...(TBL[m[0]] || []), ...((r.P.minion && TBM[m[0]]) || [])]);
  if (L.length) r.bl = L;
}
{
  const m0 = manual;
  manual = function () {
    const v = m0.apply(this, arguments);
    tbPut();
    return v;
  };
}
// 카드와 가운데 화면에 넣는 내용
const tbSub = z => (z.tb ? `${esc(tbNm(z.tb.b))}, 점유 ${z.c}` : '');
function tbBox(g, z) {
  if (g.n !== TBN || !z) return '';
  const q = z.tb,
    ed = gyV && GM ? '' : `<button class="btn${q ? '' : ' on'}" data-tbo="1">${q ? '몬스터·속성 바꾸기' : '몬스터 고르기'}</button>`;
  const no = S.tb && tbGet(S.tb.m);
  if (!q)
    return `<section class="gbx tbx"><div class="row gbh"><h3 class="gr">길들인 몬스터</h3>${ed}</div><p class="dim gnt">${no ? `${esc(tbNm(no))}: ${tbUt}.` : '아직 몬스터를 안 골랐어요.'}</p></section>`;
  return `<section class="gbx tbx"><div class="row gbh"><h3 class="gr">길들인 몬스터: <span class="tbu${q.b[8]}">${esc(tbNm(q.b))}</span></h3>${ed}</div><p class="dim gnt">${tbGr(q.b)}, 정신력 ${q.r}% 점유, 생명력 ${q.b[3]}%, 피해 ${q.b[4]}%</p>${tbWh(q.b)}${q.x.length ? `<ul class="tbl">${q.x.map(m => `<li><b>${esc(tbNm(m))}</b><span>${esc(tbFx(m))}</span>${TBL[m[0]] ? '<small class="up">내 능력치에 적용됨</small>' : ''}</li>`).join('')}</ul>` : q.b[8] ? '' : '<p class="dim gnt">고른 속성이 없어요.</p>'}</section>`;
}
{
  const m0 = gMid;
  gMid = function (c) {
    const h = m0.apply(this, arguments),
      b = tbBox(c.g, c.z);
    if (!b) return h;
    const i = h.lastIndexOf('<section class="gbx"><div class="row gbh">');
    return i < 0 ? h + b : h.slice(0, i) + b + h.slice(i);
  };
}
// 나오는 곳: 캠페인은 장별로, 맵은 지역 이름을 전부 적는다
const tbAct = a => (a === 9 ? '맵' : a === 8 ? '콘텐츠' : a === 5 ? '막간' : `${a}장`),
  tbZn = z => T(z[1], z[0]);
function tbPl(b) {
  const G = new Map();
  for (const i of b[5]) {
    const z = D.TB.Z[i],
      k = z[2];
    G.has(k) || G.set(k, []);
    G.get(k).push(tbZn(z));
  }
  return [...G].sort((x, y) => x[0] - y[0]).map(([k, L]) => [tbAct(k), L.join(', ')]);
}
const tbWh = b => {
  const L = tbPl(b);
  return L.length
    ? `<dl class="tbz">${L.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`
    : '<p class="dim">지역 정보 없음</p>';
};
// 검색: 이름, 등급, 지역, 수치, 붙을 수 있는 속성 글자를 한글·영어로 모두 찾는다. 띄어 쓴 말은 모두 들어 있어야 한다
const TBX = new Map(),
  tbTx = b => {
    let x = TBX.get(b);
    if (!x)
      TBX.set(
        b,
        (x = [
          nzt(b[1] + b[0]),
          nzt(
            [
              tbGr(b),
              b[8] ? 'unique 고유 보스 boss 스피릿 워커 자연의 질서' : 'rare 희귀',
              ...b[5].flatMap(i => {
                const z = D.TB.Z[i];
                return [tbAct(z[2]) + z[1], z[0], z[3] + '레벨'];
              }),
              b[5].length ? '' : '지역 정보 없음',
              `정신력${b[2]}%`,
              `생명력${b[3]}%`,
              `피해${b[4]}%`
            ].join('|')
          ),
          b[8] ? [] : D.TB.M.map((m, i) => (b[6].includes(i) ? null : [m, nzt(`${m[1]}|${m[0]}|${m[3]}|${m[2]}`)])).filter(Boolean)
        ])
      );
    return x;
  };
// 맞으면 [순위, 맞은 속성], 아니면 null. 이름, 지역·수치, 속성 순으로 앞에 놓는다
function tbHit(b, q) {
  const [n, w, M] = tbTx(b),
    a = nzt(q),
    md = f => M.filter(m => f(m[1])).map(m => tbNm(m[0]));
  if (n.includes(a)) return [0, []];
  if (w.includes(a)) return [1, []];
  const F = md(x => x.includes(a));
  if (F.length) return [2, F];
  const K = q
    .split(/\s+/)
    .map(nzt)
    .filter(s => s && !n.includes(s) && !w.includes(s));
  if (!K.length) return [1, []];
  if (K.some(s => !M.some(m => m[1].includes(s)))) return null;
  const L = md(x => K.every(s => x.includes(s)));
  return [2, L.length ? L : md(x => K.some(s => x.includes(s)))];
}
const tbAll = q => !!D.TB && D.TB.B.some(b => (tbHit(b, q) || [9])[0] < 2);
// 창
let TQ = null;
const TD = document.createElement('dialog');
TD.id = 'tbd';
TD.className = 'dl';
TD.setAttribute('aria-labelledby', 'tbh');
document.body.append(TD);
const tbMax = () => Math.max(7, K.GL.filter(x => x <= S.lv).length),
  tbCap = () => Math.min(S.lv, (K.GL[TQ.l] || 101) - 1);
const tbCan = b => (b[5].length ? D.TB.Z[b[5][0]][3] <= tbCap() : tbCap() >= 65);
// 못 고르는 까닭. 빈 글이면 고를 수 있다
function tbNo(m) {
  const b = tbGet(TQ.m);
  if (b && b[8]) return '고유 몬스터는 속성을 고를 수 없어요';
  if (b && b[6].includes(D.TB.M.indexOf(m))) return '이 몬스터에는 안 붙어요';
  if (m[5] > tbCap()) return `${m[5]}레벨 지역부터 붙어요`;
  if (TQ.x.includes(m[0])) return '';
  if (!b) return '몬스터를 먼저 고르세요';
  const s = TQ.x.map(tbMod).find(k => k && k[4] === m[4]);
  if (s) return m[4] === 'A' ? '오라는 하나만 붙어요' : `${tbNm(s)}${wa(tbNm(s))} 같이 못 붙어요`;
  return TQ.x.length > 3 ? '속성은 4개까지예요' : '';
}
function tbOpen(q0 = '') {
  if (!D.TB) return;
  const t = S.tb && tbGet(S.tb.m) ? S.tb : null,
    mx = tbMax();
  TQ = { m: t?.m || '', x: [...(t?.x || [])], l: Math.min(mx, t?.l || mx), q: q0, g: -1 };
  if (TQ.m && !tbCan(tbGet(TQ.m))) TQ.l = mx;
  TD.innerHTML = `<div class="tbt"><h2 id="tbh">짐승 길들이기</h2><button type="button" class="btn" data-tbx="1" aria-label="닫기">✕</button></div><div class="tbv"><label for="tbr">스킬 젬 레벨 <b id="tbn"></b></label><input type="range" id="tbr" min="7" max="${mx}" step="1" value="${TQ.l}"${mx > 7 ? '' : ' disabled'}><span id="tbs"></span></div><div class="tbg"><div class="tba"><input type="search" id="tbq" placeholder="이름, 등급, 지역, 속성 검색" aria-label="이름, 등급, 지역, 속성 검색" autocomplete="off"><div class="tbgr" role="group" aria-label="몬스터 등급"></div><div id="tbb"></div></div><div class="tbc"><div id="tbi"></div><div id="tbm"></div></div></div><div class="tbf"><span id="tbe" role="status"></span><button type="button" class="btn" data-tbx="1">닫기</button><button type="button" class="btn on" id="tbo"></button></div>`;
  $('tbq').value = q0;
  tbDraw();
  wnFit();
  TD.showModal();
  $('tbb').querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'center' });
}
function tbDraw(k) {
  const y = [$('tbb').scrollTop, $('tbm').scrollTop],
    lv = tbCap(),
    b = tbGet(TQ.m);
  $('tbn').textContent = TQ.l;
  $('tbs').textContent = `소환 레벨 ${TQ.l * 2}, ${lv}레벨 지역까지`;
  const A = D.TB.B.filter(tbCan)
      .map(z => [z, TQ.q ? tbHit(z, TQ.q) : [0, []]])
      .filter(z => z[1]),
    L = A.filter(z => TQ.g < 0 || z[0][8] === TQ.g).sort((x, y) => x[1][0] - y[1][0] || tbNm(x[0]).localeCompare(tbNm(y[0]), 'ko'));
  TD.querySelector('.tbgr').innerHTML = [
    [-1, '전체'],
    [0, '희귀'],
    [1, '고유']
  ]
    .map(
      ([g, t]) =>
        `<button type="button" data-tbgr="${g}" aria-pressed="${TQ.g === g}"><span${g < 0 ? '' : ` class="tbu${g}"`}>${t}</span> ${A.filter(z => g < 0 || z[0][8] === g).length}</button>`
    )
    .join('');
  $('tbb').innerHTML =
    L.map(
      ([z, [, h]]) =>
        `<button type="button" class="tbo" data-tbm="${esc(tbKey(z))}" aria-pressed="${z === b}"><b class="tbu${z[8]}">${esc(tbNm(z))}</b><i>정신력 ${z[2]}%</i><small>${
          tbPl(z)
            .map(([k, v]) => `<span>${k}: ${esc(v)}</span>`)
            .join('') || '지역 정보 없음'
        }${h.length ? `<span class="tbhm">속성: ${esc(h.slice(0, 3).join(', '))}${h.length > 3 ? ` 외 ${h.length - 3}개` : ''}</span>` : ''}</small></button>`
    ).join('') || '<p class="dim">맞는 몬스터가 없어요.</p>';
  $('tbi').innerHTML =
    (b
      ? `<h3 class="tbu${b[8]}">${esc(tbNm(b))}</h3><p class="dim">${tbGr(b)}, 정신력 ${b[2]}% 점유, 생명력 ${b[3]}%, 피해 ${b[4]}%</p>${tbWh(b)}${tbOk(b) ? '' : `<p class="tbw0">${tbUt}.</p>`}`
      : '<h3>몬스터를 고르세요</h3><p class="dim">왼쪽 목록에서 길들일 몬스터를 누르세요.</p>') +
    (b && b[8]
      ? ''
      : `<div class="tbk">${[0, 1, 2, 3]
          .map(i => {
            const m = TQ.x[i] && tbMod(TQ.x[i]);
            return m
              ? `<button type="button" class="on" data-tbp="${esc(m[0])}" aria-label="${esc(tbNm(m))} 빼기"><b>${esc(tbNm(m))}</b><i>×</i></button>`
              : `<span>속성 ${i + 1}</span>`;
          })
          .join('')}</div>`);
  $('tbm').innerHTML =
    b && b[8]
      ? '<p class="dim">고유 몬스터는 속성이 정해져 있어서 고를 수 없어요.</p>'
      : ['오라', '공격', '방어', '특수']
          .map(
            (t, i) =>
              `<h4>${t}</h4><div class="tbw">${D.TB.M.filter(m => m[6] === i)
                .map(m => {
                  const w = tbNo(m),
                    on = TQ.x.includes(m[0]),
                    h = (b && b[6].includes(D.TB.M.indexOf(m))) || m[5] > lv;
                  return `<button type="button" data-tbp="${esc(m[0])}" aria-pressed="${on}" class="${w && b && !on ? 'off' : ''}"${w && !on ? ' aria-disabled="true"' : ''}><b>${esc(tbNm(m))}</b><small>${esc(h ? w : tbFx(m))}</small></button>`;
                })
                .join('')}</div>`
          )
          .join('');
  $('tbo').textContent = [...r.F, ...r.S.use].some(z => z.g.n === TBN) ? '적용' : '스킬에 추가';
  [$('tbb').scrollTop, $('tbm').scrollTop] = y;
  if (k) TD.querySelector(k)?.focus({ preventScroll: true });
}
const tbFit = () => {
  const b = tbGet(TQ.m);
  TQ.x = TQ.x.filter(n => {
    const m = tbMod(n);
    return m && !(b && b[8]) && m[5] <= tbCap() && !(b && b[6].includes(D.TB.M.indexOf(m)));
  });
};
TD.addEventListener('input', e => {
  if (e.target.id === 'tbq') {
    TQ.q = e.target.value.trim();
    tbDraw();
  } else if (e.target.id === 'tbr') {
    TQ.l = +e.target.value;
    const b = tbGet(TQ.m);
    if (b && !tbCan(b)) {
      TQ.m = '';
      TQ.x = [];
    }
    tbFit();
    tbDraw();
  }
});
TD.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  const d = b.dataset,
    er = t => {
      $('tbe').textContent = t;
    };
  er('');
  if (d.tbx) TD.close();
  else if (d.tbgr) {
    TQ.g = +d.tbgr;
    tbDraw(`[data-tbgr="${d.tbgr}"]`);
    $('tbb').scrollTop = 0;
  } else if (d.tbm) {
    TQ.m = d.tbm;
    const n = TQ.x.length;
    tbFit();
    tbDraw(`[data-tbm="${CSS.escape(d.tbm)}"]`);
    if (TQ.x.length < n) er('이 몬스터에 안 붙는 속성은 뺐어요.');
  } else if (d.tbp) {
    const m = tbMod(d.tbp),
      on = TQ.x.includes(d.tbp),
      w = on ? '' : tbNo(m);
    if (w) {
      er(w);
      return;
    }
    TQ.x = on ? TQ.x.filter(n => n !== d.tbp) : [...TQ.x, d.tbp];
    tbDraw(`#tbm [data-tbp="${CSS.escape(d.tbp)}"]`);
  } else if (b.id === 'tbo') {
    if (!TQ.m) {
      er('몬스터를 먼저 고르세요.');
      return;
    }
    if (!tbOk(tbGet(TQ.m))) {
      er(`고유 야수는 ${tbUt}.`);
      return;
    }
    const q = { m: TQ.m, x: [...TQ.x], l: TQ.l };
    TD.close();
    addGo(() => {
      S.tb = q;
      S.dk = (S.dk || []).filter(n => n !== TBN);
      if (![...r.F, ...r.S.use].some(z => z.g.n === TBN)) S.ak = [...(S.ak || []).filter(n => n !== TBN), TBN];
      GU.q = '';
      if ($('gq')) $('gq').value = '';
      GU.sel = TBN;
      GU.tab = 'rec';
      GU.slot = -1;
      GU.win = 0;
    });
  }
});
document.addEventListener(
  'click',
  e => {
    const b = e.target.closest(`[data-ka="${TBN}"],[data-tbo]`);
    if (!b || b.disabled || (gyV && GM)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    const q = b.dataset.ka && GU.q && !nzt('짐승 길들이기' + TBN).includes(nzt(GU.q)) && D.TB.B.some(z => tbHit(z, GU.q)) ? GU.q : '';
    tbOpen(q);
  },
  true
);
// ---- 희귀 장비 시뮬레이션
let AF = null,
  RB = null;
const riOff = () => {
    const q = {};
    for (const k in S.ri || {}) q[k] = { ...S.ri[k], on: 0 };
    S.ri = q;
  },
  tkey = l => l.replace(/[+-]?(?:\(-?[\d.]+-+[\d.]+\)|\d+(?:\.\d+)?)/g, '#').toLowerCase(),
  midl = l =>
    l.replace(/\((-?[\d.]+)-(-?[\d.]+)\)/g, (m, a, b) => {
      const v = (+a + +b) / 2,
        dp = (a.split('.')[1] || '').length;
      return String(+(dp ? v : Math.round(v)).toFixed(dp));
    });
async function loadAF() {
  await loadKO();
  loadRN().catch(() => {});
  if (!AF) {
    const q = await fetch(AT + 'affix.json?v=84e08cde');
    if (!q.ok) throw 0;
    AF = await q.json();
  }
}
const bfit = (n, s) => {
  const k = (KOI.B[n] || [0, ''])[1],
    [ty, su] = k.split('|'),
    [t0] = s.key.split('|');
  if (s.id === 'Weapon 1' || s.name === '보조 무기') return k === s.key;
  if (s.name === '방패') return ty === 'Shield' && su !== 'Evasion';
  if (s.name === '버클러') return ty === 'Shield' && su === 'Evasion';
  return ty === t0;
};
// 무기 종류: 자료의 이름표(key) → 계산에 쓰는 이름. 여기 없는 무기는 쓰는 스킬이 없다
const WKC = {
    'Bow|': 'bow',
    'Crossbow|': 'crossbow',
    'Spear|': 'spear',
    'Staff|Warstaff': 'quarterstaff',
    'Staff|': 'staff',
    'Wand|': 'wand',
    'Sceptre|': 'sceptre',
    'Talisman|': 'talisman',
    'Two Hand Mace|': 'mace2',
    'One Hand Mace|': 'mace1',
    'Two Hand Sword|': 'sword2',
    'One Hand Sword|': 'sword1',
    'Dagger|': 'dagger',
    'Trap|': 'trap'
  },
  WOF = /^(Shield|Buckler|Focus|Quiver)/,
  W1H = /^(wand|sceptre|mace1|sword1|dagger|spear|trap)$/;
const wpKey = k =>
    /^Shield\|/.test(k)
      ? k === 'Shield|Evasion'
        ? 'Buckler'
        : 'Shield'
      : /^(Focus|Quiver)/.test(k)
        ? k.split('|')[0]
        : /\|/.test(k)
          ? k
          : '',
  wpNm = k => (k === 'Staff|Warstaff' ? UN.Quarterstaff : UN[k.split('|')[0].replace(' Hand ', ' Handed ')] || k.split('|')[0]);
const wpFit = (k, w) =>
  k === 'Quiver'
    ? w === 'bow'
    : (W1H.test(w) && (/^(Shield|Buckler|Focus)$/.test(k) || W1H.test(WKC[k] || ''))) ||
      (!!r?.gb && GB2.test(w) && (/^(Shield|Buckler|Focus)$/.test(k) || W1H.test(WKC[k] || '') || GB2.test(WKC[k] || '')));
// 도끼, 도리깨, 클로는 자료에만 있고 게임에 아직 안 나와서 뺀다
const wpKinds = () => {
  const S9 = new Set();
  for (const n in KOI.B) {
    const k = KOI.B[n][1];
    if (
      AF?.B[n] &&
      !RFX.test(n) &&
      /[가-힣]/.test(KOI.B[n][0]) &&
      (WKC[k] || WOF.test(k))
    )
      S9.add(wpKey(k));
  }
  const o = [...Object.keys(WKC), 'Shield', 'Buckler', 'Focus', 'Quiver'];
  return [...S9].sort((a, b) => ((o.indexOf(a) + 99) % 99) - ((o.indexOf(b) + 99) % 99));
};
// 지금 빌드에 없는 종류를 만들 때 쓰는 임시 칸
const wpFk = (id, k) => ({
    id,
    fk: 1,
    key: k === 'Buckler' ? 'Shield|Evasion' : /\|/.test(k) ? k : k + '|',
    name:
      k === 'Shield'
        ? '\ubc29\ud328'
        : k === 'Buckler'
          ? '\ubc84\ud074\ub7ec'
          : k === 'Focus'
            ? '\uc9d1\uc911\uad6c'
            : k === 'Quiver'
              ? '\ud654\uc0b4\ud1b5'
              : id === 'Weapon 2'
                ? '\ubcf4\uc870 \ubb34\uae30'
                : '\ubb34\uae30' /* 계산에서 쓰는 부위 이름이라 번역하면 안 된다 */,
    base: null,
    mods: [],
    uni: [],
    use: []
  }),
  rbS = () => {
    const s = r.E.find(s => s.id === RB.slot);
    return RB.kt && !(s && wpKey(s.key || s.og?.key || '') === RB.kt) ? RB.fs || (RB.fs = wpFk(RB.slot, RB.kt)) : s;
  };
const rkey = s => ({ ...s, key: s.key || (s.og || s).key });
// 특수한 방법으로만 붙는 옵션 종류. 1 심연, 2 에센스, 3 피의 제련, 4 타락 부여, 5 룬으로 열리는 옵션, 6 합금, 7 균열
const XK = ['', 'd', 'e', 'b', 'c', 'r', 'y', 'g'],
  XRN = {
    destruction: ["Thrud's Might", '파괴'],
    berserking: ["Vorana's Carnage", '광폭화'],
    marksman: ["Kolr's Hunt", '지정사수'],
    decay: ["Katla's Gloom", '부패'],
    soul: ["Medved's Tending", '영혼'],
    chronomancy: ["Uhtred's Sidereus", '시간술']
  };
// 자료에서 쓰는 장비 종류 이름
const bTy = b => {
  const [t, u] = (KOI?.B[b]?.[1] || '|').split('|');
  return t === 'Shield'
    ? { Armour: 'TowerShield', Evasion: 'Buckler', 'Armour/Evasion': 'Targe', 'Armour/Energy Shield': 'CrestShield' }[u] || ''
    : t === 'Staff' && u === 'Warstaff'
      ? 'Warstaff'
      : t === 'Trap'
        ? 'TrapTool'
        : t;
};
const XRT = { berserking: 'Helmet', marksman: 'Gloves', decay: 'Gloves', soul: 'Body Armour', chronomancy: 'Boots' },
  xrOk = (k, t) =>
    XRT[k]
      ? XRT[k] === t
      : !!t && !/^(Helmet|Gloves|Body Armour|Boots|Ring|Amulet|Belt|Quiver|Focus|TowerShield|Buckler|Targe|CrestShield)$/.test(t);
// 그 베이스에 붙을 수 있는 옵션 묶음과 단계. c면 타락 부여 옵션만
const affM = new Map();
function affs(base, c) {
  const key = base + (c ? '|c' : ''),
    h = affM.get(key);
  if (h) return h;
  const T0 = new Set([...(AF.B[base] || []), 'default']),
    t0 = bTy(base),
    O = [];
  T0.delete('genesis_tree_caster');
  T0.delete('genesis_tree_minion');
  AF.G.forEach((g, i) => {
    const d = g[4] || 0;
    if ((d === 4) !== !!c || (g[5] && !g[5].includes(t0))) return;
    let T9 = T0;
    if (d === 5) {
      if (!xrOk(g[6], t0)) return;
      T9 = new Set([...T0, g[6]]);
    }
    const t = g[2].filter(t => {
      const w = AF.W[t[2]].find(w => T9.has(w[0]));
      return w && w[1] > 0;
    });
    if (t.length) O.push({ i, p: c ? undefined : g[1] === 'P', t, top: t[t.length - 1], d, src: g[6] || '' });
  });
  if (affM.size > 300) affM.clear();
  affM.set(key, O);
  return O;
}
let KSM = null;
const koS = l => {
    if (!KSM) {
      KSM = new Map();
      for (const z of D.S)
        if (z[1]) {
          const k = tkey(z[0]);
          if (!KSM.has(k)) KSM.set(k, z[1]);
        }
    }
    const k = KSM.get(tkey(l));
    return k ? fillT(k, numsOf(l)) : 0;
  },
  koX = l => {
    for (const [e, k] of AF?.K || KOI?.K || []) {
      const R = new RegExp(e.replace(/\(\[\\d\.\]\+\)/g, '(\\(?[\\d.]+(?:-[\\d.]+\\))?)'), 'i');
      if (R.test(l)) return l.replace(R, k);
    }
    return '';
  },
  koL = l => T(/^[\d.]+ Life Regeneration per second$/.test(l) ? `초당 생명력 ${parseFloat(l)} 재생` : koX(l) || IP.ko(l) || koS(l), l);
function rbRow(lines, A, base, noI) {
  const k = lines.map(tkey).join('/'),
    a = A.find(a => a.top[1].map(tkey).join('/') === k),
    im = !noI && (AF.I[base] || []).some(l => tkey(l) === k);
  return {
    l: lines,
    ty: im ? 'I' : a ? (a.p ? 'P' : 'S') : '',
    g: a ? a.i : -1,
    top: a ? a.top[1] : im ? AF.I[base].filter(l => tkey(l) === k) : null
  };
}
// src가 있으면 추천 장비의 옵션으로 채운다
function rbInit(s, src) {
  const old = src || !s.cu ? null : S.ri?.[s.id],
    o = src || s.og || s,
    im = o.im && !o.im.u ? o.im : null,
    nR = (l, i) => !/^[RC]$/.test(im.inf?.[i]?.g || ''),
    cur = old
      ? { b: old.b, q: old.q, l: old.l, x: old.x, ct: old.ct, an: old.an, c: old.c, cl: old.cl }
      : {
          b:
            o.base?.[0] && KOI.B[o.base[0]]
              ? o.base[0]
              : Object.keys(KOI.B)
                  .filter(n => AF.B[n] && !RFX.test(n) && /[가-힣]/.test(KOI.B[n][0]) && lvOk(KOI.B[n][2]) && bfit(n, rkey(s)))
                  .sort((a, b) => KOI.B[b][2] - KOI.B[a][2])[0],
          q: o.im?.qual ?? (/^(Ring|Amulet|Belt|Coin)/.test(s.id) ? 0 : 20),
          l: im
            ? im.lines.filter(nR)
            : [...(AF.I[o.base?.[0]] || []).map(midl), ...o.mods.map(m => m[0].replace(/^\+(\d.*level of all)/i, '+$1'))]
        };
  if (!old && im) {
    const C = im.lines.filter((l, i) => im.inf?.[i]?.g === 'C'),
      a = C.find(l => /^Allocates /.test(l));
    if (a) cur.an = a.slice(10);
    cur.cl = C.filter(l => l !== a);
    if (im.cat && CATT[im.cat[0]]) {
      cur.ct = im.cat[0];
      cur.q = im.cat[1];
    }
    if (im.cor) cur.c = cur.cl.length ? 'o' : 'n';
  }
  cur.b = plB(cur.b);
  const z0 = old && !SW2 && S.sn?.[s.id];
  if (z0 && z0.k === 'ri' && !cur.c && z0.c) cur.c = z0.n > skB(cur.b) ? 's' : 'n';
  // 두세 줄짜리 옵션은 수치까지 한 티어에 맞을 때만 묶는다. 합쳐져 나온 옵션은 원래대로 나눈다
  const A = affs(cur.b),
    L = [],
    sI = new Set(),
    IM0 = (AF.I[cur.b] || []).map(tkey),
    X9 = [],
    tag = (q, x) => {
      if (x) q.tg = x;
      else {
        const d = A.find(a => a.i === q.g)?.d;
        if (d) q.tg = XK[d];
      }
      L.push(q);
    };
  cur.l.forEach((l, i) => {
    const k = tkey(l);
    if (IM0.includes(k) && !sI.has(k)) {
      sI.add(k);
      tag(rbRow([l], A, cur.b, false), cur.x?.[i]);
    } else X9.push({ l, x: cur.x?.[i] || '' });
  });
  for (const c of grpL(A, X9, cur.b)) {
    const x = c.ix.map(i => X9[i].x).find(Boolean);
    for (const g of c.sp || c.G.map(z => (z.ix.length > 1 && !z.hit.v ? null : z.ix.map(i => X9[i].l)))) {
      for (const l of g ? [g] : c.ix.map(i => [X9[i].l])) {
        const k = l.map(tkey).join('/'),
          h = !c.sp && g && c.G[0].hit?.a,
          a = h || (l.length > 1 && A.find(a => a.top[1].map(tkey).join('/') === k));
        tag(a ? { l, ty: a.p ? 'P' : 'S', g: a.i, top: a.top[1], ...(l.length > 1 ? { k: tierAt(a, l, -1) } : {}) } : rbRow(l, A, cur.b, true), x);
      }
    }
  }
  RB = {
    slot: s.id,
    b: cur.b,
    q: cur.q,
    L,
    v: {},
    ct: cur.ct || '',
    an: cur.an || '',
    c: cur.c || 0,
    cl: null,
    cat: 1,
    set: SW2 ? 2 : 1,
    f: src ? !!src.im?.rfn : S.fg?.[s.id] && S.fg[s.id].k === (old ? 'ri' : itK(s)) ? S.fg[s.id].i >= 0 : !old && !!s.im?.rfn
  };
  if (cur.cl?.length) {
    const l = cur.cl.slice(0, 1),
      a = affs(cur.b, 1).find(a => tkey(a.top[1][0]) === tkey(l[0]));
    RB.cl = { l, g: a ? a.i : -1, k: a ? tierAt(a, l, -1) : -1 };
    RB.c = 'o';
  }
  if (!src && im && !s.cu) {
    RB.tm = {};
    im.lines.forEach((l, i) => {
      const t = im.inf?.[i]?.tg;
      if (t) RB.tm[l] = t;
    });
  } // 불러온 옵션의 분류(친화력 개수에 쓴다)
  if (!SW2 && RNS && !src && im) RB.xs = Math.max(0, rnCur(s).length - skB(cur.b)); // 불러온 장비에 이미 뚫려 있는 추가 소켓
  RB.rn =
    SW2 || !RNS
      ? []
      : rnCur(s)
          .filter(n => RNS.has(n))
          .slice(0, rbSk().n);
  rbCap(s);
}
// 룬 소켓 수: 갑옷과 양손 무기는 2, 나머지 무기와 방어구는 1. 마법봉, 지팡이, 셉터는 타락해도 소켓이 안 늘어난다
const skB = b => {
    const k = KOI.B[b]?.[1] || '';
    return rkOf({ id: '', key: k }).length ? (SK2.test(k.split('|')[0]) ? 2 : 1) : 0;
  },
  skUp = b => skB(b) > 0 && !/^(Wand|Sceptre)$/.test(bTy(b)) && bTy(b) !== 'Staff',
  rbSk = () => {
    const b = skB(RB.b);
    return { n: b + Math.max(RB.c === 's' ? 1 : 0, RB.xs || 0), b, mx: b, c: RB.c ? 1 : 0 };
  };
// 구간 레벨에 못 끼는 베이스와 못 붙는 티어를 낮춘다
function rbCap(s) {
  if (!GM || !RB) return 0;
  let n = 0;
  if (!lvOk(KOI.B[RB.b]?.[2])) {
    const G = Object.values(rbBG(s))
        .flat()
        .filter(b => lvOk(KOI.B[b][2])),
      k = KOI.B[RB.b][1],
      b = G.filter(b => KOI.B[b][1] === k)[0] || G.sort((a, b) => KOI.B[b][2] - KOI.B[a][2])[0];
    if (b) {
      RB.b = b;
      n++;
      const A = affs(b);
      RB.L = [...(AF.I[b] || []).map(l => rbRow([midl(l)], A, b)), ...RB.L.filter(z => z.ty !== 'I').map(z => rbRow(z.l, A, b, 1))];
    }
  }
  RB.L = RB.L.filter(z => {
    const a = rbA().find(a => a.i === z.g);
    if (!a || z.ty === 'I') return true;
    const k = tierAt(a, z.l, z.k ?? -1);
    let m = -1;
    a.t.forEach((t, i) => {
      if (lvOk(t[0])) m = i;
    });
    if (m < 0) {
      n++;
      return false;
    }
    if (k > m || k < 0) {
      z.k = m;
      z.l = a.t[m][1].map(midl);
      n++;
    }
    return true;
  });
  return n;
}
// 분열 f, 심연 d 표시를 옵션 줄 번호로 저장한다
const rbXo = L => {
    const x = {};
    let i = 0;
    for (const z of L) {
      if (z.tg) x[i] = z.tg;
      i += z.l.length;
    }
    return Object.keys(x).length ? x : undefined;
  },
  rbX = () => rbXo(RB.L),
  XTG = { f: '{fractured}', d: '{desecrated}', b: '{fractured}', e: '{crafted}', y: '{crafted}', m: '{crafted}' },
  rbLines = () => RB.L.flatMap(z => z.l),
  rbItem = z => {
    const B = KOI.B[z.b] || [0, '|', 0],
      [ty, su] = B[1].split('|'),
      ex = [...(z.an ? [`Allocates ${z.an}`] : []), ...(z.cl || [])],
      q = +z.q || 0,
      tg = i => (z.tg?.[i] ? `{tags:${z.tg[i]}}` : '');
    const lines = [...z.l, ...ex],
      inf = lines.map((l, i) => ({ i, src: l, raw: [l], g: i < z.l.length ? '' : 'C', tg: z.tg?.[i] || '', cs: z.cs?.[i] || 0 }));
    return {
      rar: z.mg ? 'MAGIC' : 'RARE',
      name: 'Custom',
      base: z.b,
      bk: B[0],
      key: B[1],
      ty,
      su,
      lv: B[2],
      qual: q,
      spv: ty === 'Sceptre' ? sceptreSpirit(lines) : 0,
      u: null,
      uq: false,
      lines,
      inf,
      xt: z.x,
      ct: z.ct,
      raw: `Rarity: ${z.mg ? 'MAGIC' : 'RARE\nCustom'}\n${z.b}\n${z.ct ? `Catalyst: ${z.ct}\nCatalystQuality: ${q}` : `Quality: ${q}`}\nImplicits: ${ex.length}\n${[...ex.map(l => '{enchant}' + l), ...z.l.map((l, i) => tg(i) + (XTG[z.x?.[i]] || '') + l)].join('\n')}${z.c ? '\nCorrupted' : ''}`
    };
  };
// 기폭제와 '속성 부여 규모 증가' 옵션이 각 옵션 수치를 몇 배로 만드는지. 줄마다 [배율, 태그]
const MGT = {
    Physical: 'physical',
    Fire: 'fire',
    Cold: 'cold',
    Lightning: 'lightning',
    Chaos: 'chaos',
    Mana: 'mana',
    'Elemental Damage': 'elemental_damage',
    Resistance: 'resistance',
    Speed: 'speed',
    Critical: 'critical'
  },
  MGR = /^\(?([\d.]+)(?:-[\d.]+\))?% increased Explicit (.+?) Modifier magnitudes$/i;
let TGM = null;
const tgL = l => {
  if (!TGM) {
    TGM = new Map();
    AF.G.forEach((g, i) => {
      if (g[2][0][1].length === 1 && AF.T?.[i]) {
        const k = tkey(g[2][0][1][0]);
        if (!TGM.has(k)) TGM.set(k, AF.T[i]);
      }
    });
  }
  return TGM.get(tkey(l)) || '';
};
function csOf(L, ct, q) {
  const M = L.flatMap(z => z.l)
      .map(l => l.match(MGR))
      .filter(Boolean)
      .map(m => [MGT[m[2]], +m[1]]),
    cs = {},
    tg = {};
  let i = 0;
  for (const z of L) {
    const t = (z.g >= 0 && AF.T?.[z.g]) || tgL(z.l[0]),
      S9 = t.split(',');
    let k = 1;
    if (ct && q && CATT[ct].some(c => S9.includes(c))) k *= 1 + q / 100;
    if (z.ty !== 'I' && !MGR.test(z.l[0])) {
      const a = M.reduce((x, [g, v]) => x + (S9.includes(g) ? v : 0), 0);
      k *= 1 + a / 100;
    }
    for (const l of z.l) {
      if (k > 1) cs[i] = +k.toFixed(4);
      if (t) tg[i] = t;
      i++;
    }
  }
  return { cs: Object.keys(cs).length ? cs : undefined, tg: ct && Object.keys(tg).length ? tg : undefined };
}
// 창에서 고른 것 → 저장하는 모양. o로 일부만 바꿔서 비교할 때도 쓴다
const catOk = b => /^(Ring|Amulet)$/.test(bTy(b)),
  qlOk = b => !/^(Ring|Amulet|Belt|Quiver|Prospero's Coin)$/.test(bTy(b)),
  // 접두와 접미를 몇 개씩 붙일 수 있는지. 동전은 하나씩
  afMx = b => (bTy(b) === "Prospero's Coin" ? 1 : 3);
function rbZ(o = {}) {
  const L = o.add ? [...RB.L, o.add] : RB.L,
    ct = catOk(RB.b) ? RB.ct : '',
    q = qlOk(RB.b) || ct ? +RB.q || 0 : 0,
    an = o.an !== undefined ? o.an : RB.an,
    c = o.c !== undefined ? o.c : RB.c,
    cl = o.cl !== undefined ? o.cl : RB.cl?.l,
    z = {
      b: RB.b,
      q,
      l: L.flatMap(z => z.l),
      x: rbXo(L),
      ...csOf(L, ct, q),
      ...(ct ? { ct } : {}),
      ...(an && bTy(RB.b) === 'Amulet' ? { an } : {}),
      ...(c ? { c } : {}),
      ...(c === 'o' && cl ? { cl } : {})
    };
  if (RB.tm) {
    const t = { ...z.tg };
    z.l.forEach((l, i) => {
      if (!t[i] && RB.tm[l]) t[i] = RB.tm[l];
    });
    if (Object.keys(t).length) z.tg = t;
  }
  for (const k in z) if (z[k] === undefined) delete z[k];
  return z;
}
const rbRn = z => (z.rn || RB.rn).slice(0, rbSk().n);
// 접두 1개, 접미 1개까지면 마법 아이템이다. 자료를 받기 전에는 저장해 둔 값(m)을 쓴다
const MGC = new Map(),
  magZ = z => {
    if (z.x) return false;
    if (!AF || !KOI) return !!z.m;
    const key = z.b + '|' + z.l.join('|');
    if (MGC.has(key)) return MGC.get(key);
    const A = affs(z.b),
      im = (AF.I[z.b] || []).map(tkey);
    const X = z.l.filter(l => {
      const j = im.indexOf(tkey(l));
      if (j >= 0) im.splice(j, 1);
      return j < 0;
    });
    const G = grpL(A, X.map(l => ({ l })), z.b).flatMap(c => c.G),
      P = G.filter(g => g.hit && g.p).length,
      Q = G.filter(g => g.hit && !g.p).length,
      o = G.some(g => !g.hit);
    const v = P < 2 && Q < 2 && !o;
    if (MGC.size > 500) MGC.clear();
    MGC.set(key, v);
    return v;
  };
// 만들어 둔 희귀를 빌드에 끼운다
function applyRare() {
  if (!IP) return;
  {
    const z = S.ri?.Belt;
    if (z && z.l.some(l => /^Has [3-9] Charm/.test(l)))
      S.ri = { ...S.ri, Belt: { ...z, l: z.l.map(l => l.replace(/^Has [3-9] Charm/, 'Has 2 Charm')) } };
  }
  const sw = r.E.swap;
  r.E = r.E.map(s => {
    const z = S.ri?.[s.id];
    if (!z || !z.on || !KOI.B[z.b] || (!bfit(z.b, s) && !wpOv(s.id, z.b))) return s;
    const k9 = gW(s.id) ? KOI.B[z.b][1] : s.key,
      nw = k9 !== s.key;
    const q = IP.slot(rbItem({ ...z, mg: magZ(z) }), s.id, s, r.P);
    return {
      ...q,
      name: nw && s.id === 'Weapon 2' ? wpFk(s.id, wpKey(k9)).name : s.name,
      key: k9,
      cu: 1,
      og: nw ? { ...wpFk(s.id, wpKey(k9)), uni: [], use: s.use || [] } : s,
      rec: s.rec || (s.base ? { base: s.base, mods: s.m0 || s.mods } : null)
    };
  });
  r.E.swap = sw;
  {
    const z = S.ri?.['Weapon 2'],
      k1 = r.E.find(s => s.id === 'Weapon 1'),
      s2 = r.E.find(s => s.id === 'Weapon 2');
    if (!s2 && z?.on && KOI.B[z.b] && wpFit(wpKey(KOI.B[z.b][1]), r.P.weapon)) {
      const f = wpFk('Weapon 2', wpKey(KOI.B[z.b][1])),
        q = IP.slot(rbItem({ ...z, mg: magZ(z) }), 'Weapon 2', f, r.P);
      r.E.splice(1, 0, { ...q, name: f.name, key: KOI.B[z.b][1], cu: 1, og: f, uni: [], use: [], rec: null });
    } else if (
      IM &&
      s2 &&
      k1?.cu &&
      wpKey(k1.key) !== wpKey(IM.slots['Weapon 1']?.key || k1.key) &&
      !wpFit(wpKey(s2.key || s2.og?.key || ''), r.P.weapon)
    )
      r.E = Object.assign(
        r.E.filter(s => s !== s2),
        { swap: sw }
      );
  }
}
// 세트 2에 만들어 끼운 장비 (S.ws.r)
const mk2S = (id, z, s, P) => {
  if (!IP || !KOI || !KOI.B[z.b]) return null;
  const o = { ...(s.og || s), im: undefined, imu: undefined };
  return {
    ...IP.slot(rbItem({ ...z, mg: magZ(z) }), id, o, P),
    id,
    name: s.name,
    key: KOI.B[z.b][1],
    cu: 1,
    og: s.og || s,
    uni: s.uni || [],
    rec: s.rec
  };
};
// 세트 2 무기를 다룰 때는 잠깐 세트 2의 빌드로 바꿔 놓고 같은 화면을 쓴다
let SW2 = null;
const sw2On = () => {
    if (SW2 || !WS) return 0;
    SW2 = [r, X, WU, nodes, S.ri, S.uni, S.uw];
    S.uni = 2;
    S.uw = Object.fromEntries(Object.entries(WS.uni).map(([k, u]) => [k, u.n]));
    [r, X, WU, nodes] = [WS.q, WS.x, WS.uni, WS.L];
    S.ri = S.ws.r || {};
    return 1;
  },
  sw2Off = () => {
    if (!SW2) return;
    [r, X, WU, nodes, S.ri, S.uni, S.uw] = SW2;
    SW2 = null;
  },
  on2 = f => {
    if (!sw2On()) return f();
    try {
      return f();
    } finally {
      sw2Off();
    }
  };
const rbSlot = (z = rbZ()) => {
  const s = rbS(),
    o = {
      ...IP.slot(rbItem(z), s.id, s.og || s, r.P),
      name: s.name,
      cu: 1,
      og: s.og || s,
      rn: undefined,
      rnx: undefined,
      rnxn: undefined,
      rnn: undefined,
      imu: undefined,
      rf: RB.f ? rfMk('ri', z.b, null, 0) : null
    };
  return SW2 || !RNS || !skB(z.b) ? o : rnPut(o, rbRn(z), KOI.B[z.b][1]);
};
const rbWith = z => {
  if (RB.fk) return 0;
  const s = rbS(),
    r9 = X && { ...r, E: slotE(s, rbSlot(z)) };
  if (r9) r9.at3 = DFN(r9, nodes, cUni(s), null);
  const x = X && K.calc(r9, { boss: S.boss, q: S.q, uni: cUni(s), part }, nodes);
  return x ? x.a.dps : 0;
};
// 착용 후 스탯: 지금 장비와 비교
function rbHead() {
  if (RB.fk) {
    const V9 = lvOf({ id: '', im: rbSlot().im });
    return `${V9 ? `<span><small>착용 레벨</small><b>${V9.w}</b></span>` : ''}<span class="fkn">${wpWhy(RB.slot, RB.kt)}</span>`;
  }
  const s = rbS(),
    o = rbSlot(),
    E2 = slotE(s, o),
    u = cUni(s),
    v = X ? rbWith(rbZ()) : 0,
    d = X ? v / Math.max(1, X.a.dps) - 1 : 0,
    c = (n, b, w, up) => `<span><small>${n}</small><b>${b}</b>${w ? ` <b class="${up ? 'up' : 'dn'}">${w}</b>` : ''}</span>`,
    sg = n => (Math.round(n) ? `${n > 0 ? '+' : '−'}${Math.abs(Math.round(n)).toLocaleString()}` : '');
  const a = RR0.solve({ ...r, E: E2 }, [{ nodes, slots: E2, uni: u }])[0],
    l0 = defOf().life,
    D1 = DFN({ ...r, E: E2 }, nodes, u, a),
    l1 = D1.life,
    z = RSV[0],
    RE = ['화염 저항', '냉기 저항', '번개 저항', '카오스 저항'],
    cp = (q, i) => Math.min(q.t[i], q.cap[i]),
    V9 = lvOf({ id: '', im: o.im });
  return (
    (X ? c('DPS', fm(v), Math.abs(d) >= 0.0005 ? pcD(d) : '', d > 0) : '') +
    c('생명력', l1.toLocaleString(), sg(l1 - l0), l1 > l0) +
    (D1.ward || defOf().ward ? c('룬 수호', D1.ward.toLocaleString(), sg(D1.ward - defOf().ward), D1.ward > defOf().ward) : '') +
    (V9 ? c('착용 레벨', V9.w, '') : '') +
    (IM ? RE.map((n, i) => c(n, `${cp(a, i)}%`, sg(cp(a, i) - cp(z, i)), cp(a, i) > cp(z, i))).join('') : '')
  );
}
// 수치가 들어가는 티어를 찾는다. 겹치면 지금 고른 티어를 지킨다
const inTier = (t, l) =>
  l.every((q, j) => {
    const n = numsOf(q).map(Math.abs);
    return toks(t[1][j]).every(
      (z, x) => n[x] >= Math.min(Math.abs(z.lo), Math.abs(z.hi)) - 1e-9 && n[x] <= Math.max(Math.abs(z.lo), Math.abs(z.hi)) + 1e-9
    );
  });
const tierAt = (a, l, k) => {
  if (k >= 0 && a.t[k] && inTier(a.t[k], l)) return k;
  for (let i = a.t.length - 1; i >= 0; i--) if (inTier(a.t[i], l)) return i;
  return -1;
};
const rbDef = a => {
    let k = 0;
    a.t.forEach((t, i) => {
      if (t[0] <= S.lv) k = i;
    });
    return k;
  },
  rbSt = a => RB.v[a.i] || (RB.v[a.i] = { k: rbDef(a), l: a.t[rbDef(a)][1].map(midl) });
// 옵션 한 줄에서 고칠 수 있는 숫자마다 이름, 범위, 값을 만든다
function rbFld(a, k, l) {
  const O = [];
  l.forEach((q, j) => {
    const V = numsOf(q),
      A1 = a ? a.t.map(t => toks(t[1][j])) : [],
      F = V.map((v, x) => x).filter(x => !a || A1.some(t => t[x] && (t[x].r || t[x].lo !== A1[0][x].lo))),
      h = koL(q),
      pr = F.length === 2 && V.length === 2;
    const nm =
      V.length === 1
        ? lbN(h)
        : pr
          ? h
              .replace(/\s*[+-]?[\d.]+(?:~| to )[+-]?[\d.]+%?/, S.lang === 'en' ? ' # to #' : '')
              .replace(/\s+/g, ' ')
              .trim()
          : h;
    if (!F.length) O.push({ nm: h, j, x: -1 });
    F.forEach((x, y) => {
      const t = a && k >= 0 ? A1[k][x] : null,
        pc = new RegExp('^(?:[^\\d]*[\\d.]+){' + (x + 1) + '}%').test(q);
      O.push({
        nm: pr ? (y ? `${nm} 최대` : `${nm} 최소`) : F.length > 1 && y ? '' : nm,
        j,
        x,
        v: Math.abs(V[x]),
        rg: t ? rgT(Math.min(Math.abs(t.lo), Math.abs(t.hi)), Math.max(Math.abs(t.lo), Math.abs(t.hi))) + (pc ? '%' : '') : '',
        pc
      });
    });
  });
  return O;
}
const lbN = h => {
  if (S.lang === 'en') return h.replace(/\d+(?:\.\d+)?/, '#');
  const q = lbl(h, 1);
  return q !== h ? q : h.replace(/[+-]?\d+(?:\.\d+)?/, 'N');
};
const rbA = () => affs(RB.b),
  rbC = () => affs(RB.b, 1);
const SUN = {
    Armour: '방어도',
    Evasion: '회피',
    'Energy Shield': '에너지 보호막',
    'Armour/Evasion': '방어도 / 회피',
    'Armour/Energy Shield': '방어도 / 에너지 보호막',
    'Evasion/Energy Shield': '회피 / 에너지 보호막',
    'Armour/Evasion/Energy Shield': '방어도 / 회피 / 에너지 보호막',
    '': '속성 없음'
  },
  SUO = Object.keys(SUN);
// 부위에 맞는 베이스를 기본 속성별로 나눈다. 레벨 높은 순
const RFX = /^(Runeforged|Runemastered|Runefather's) /,
  plB = n => (KOI.B[n.replace(RFX, '')] ? n.replace(RFX, '') : n);
const rbBG = s => {
  const G = {};
  for (const n in KOI.B)
    if (
      AF.B[n] &&
      !RFX.test(n) &&
      (n === RB.b || /[가-힣]/.test(KOI.B[n][0])) &&
      (n === RB.b || lvOk(KOI.B[n][2])) &&
      bfit(n, rkey(s.og || s))
    ) {
      const su = KOI.B[n][1].split('|')[1] || '';
      (G[su] = G[su] || []).push(n);
    }
  for (const k in G) G[k].sort((a, b) => KOI.B[b][2] - KOI.B[a][2]);
  return G;
};
// ---- 창: 위 한 줄(종류, 베이스, 퀄리티, 단추), 왼쪽 넣은 옵션, 가운데 고를 목록, 오른쪽 완성된 아이템
const smShut = new Set(),
  smL = { lv: 0 },
  SMN = ['접미', '접두', '타락 부여', '룬 소켓', '액체 감정 주입'],
  SMC = ['ss', 'pp', 'cc', 'rr', 'nn'],
  SMX = () => [
    ['일반', ''],
    ['심연', '아이템마다 1개'],
    ['에센스', '해당 에센스로만 붙음'],
    ['피의 제련', '피의 징표로만 붙음, 아이템마다 1개'],
    ['타락 부여', ''],
    ['룬', ''],
    ['합금', '해당 합금으로만 붙음'],
    [T('균열', 'Breach'), '균열에서 만든 반지, 허리띠에만 붙음']
  ],
  SMO = [0, 2, 1, 7, 6, 5, 3, 4];
const CTN = {
    Flesh: '육체 (생명력)',
    Neural: '신경 (마나)',
    Carapace: '갑각 (방어도, 회피, 에너지 보호막)',
    "Uul-Netol's": '울네톨 (물리)',
    "Xoph's": '조프 (화염)',
    "Tul's": '툴 (냉기)',
    "Esh's": '에쉬 (번개)',
    "Chayula's": '차율라 (카오스)',
    Reaver: '강탈자 (공격)',
    Sibilant: '쇳소리 (시전)',
    Skittering: '달리는 (속도)',
    Adaptive: '적응형 (능력치)',
    Necrotic: '괴사 (소환수)'
  },
  RKY = { Rune: '룬', SoulCore: '영혼 핵', Idol: '우상' };
// 퀄리티 최대: 무기와 방어구 30, 반지와 목걸이는 20에 최대 퀄리티 옵션을 더한 값
const qMax = () =>
  qlOk(RB.b)
    ? 30
    : catOk(RB.b)
      ? 20 +
        [...(AF.I[RB.b] || []), ...rbLines()]
          .filter((l, i, L) => L.findIndex(q => tkey(q) === tkey(l)) === i)
          .reduce((a, l) => {
            const m = l.match(/^\+?(\d+)% to Maximum Quality$/i);
            return a + (m ? +m[1] : 0);
          }, 0)
      : 0;
const smRg = l => esc(koL(l).replace(/\((-?[\d.]+)-(-?[\d.]+)\)/g, '($1~$2)')),
  smNm = l =>
    l
      .map(q => {
        const h = koL(q),
          n = numsOf(q).length;
        return n === 1
          ? lbN(h)
          : n === 2 && S.lang !== 'en'
            ? h
                .replace(/\s*[+-]?[\d.]+~[+-]?[\d.]+%?/, '')
                .replace(/\s+/g, ' ')
                .trim()
            : h;
      })
      .join(' / ');
const smTg = v => {
  const n = { d: '심연', e: '에센스', b: '피의 제련', r: '룬', y: '합금', m: '액체 감정', g: T('균열', 'Breach') }[v];
  return n ? `<em class="gv-tg ${v}">${n}</em>` : '';
};
const smTier = (a, k, at) =>
  `<select ${at} aria-label="티어">${k < 0 ? '<option value="-1" selected>범위 밖</option>' : ''}${a.t
    .map((t, i) => [t, i])
    .reverse()
    .map(
      ([t, i]) =>
        `<option value="${i}"${i === k ? ' selected' : ''}${lvOk(t[0]) ? '' : ' disabled'}>T${a.t.length - i}${lvOk(t[0]) ? '' : ` (${t[0]}레벨부터)`}</option>`
    )
    .join('')}</select>`;
// 넣은 옵션 한 칸. key: 옵션 번호, 타락 부여는 c
function smSlot(z, key, lk) {
  const c = key === 'c',
    a = (c ? rbC() : rbA()).find(a => a.i === z.g),
    k = a ? tierAt(a, z.l, z.k ?? -1) : -1,
    F = rbFld(a, k, z.l).filter(f => f.x >= 0 && (!a || k < 0 || /~/.test(f.rg))),
    nm = smNm(z.l),
    ds = lk ? ' disabled' : '',
    cs = c ? 0 : smL.cs?.[key],
    v = z.tg || '';
  return `<div class="sl${a && k < 0 ? ' bad' : ''}" data-key="${key}"><span class="n" title="${esc(z.l.map(koL).join('\n'))}">${esc(nm)}${cs ? ` <small class="bo">×${fmN(cs)}</small>` : ''}</span>${
    c || !a
      ? ''
      : a.d
        ? smTg(XK[a.d])
        : `<select class="tgs ${v}" data-tgs="${key}"${ds} aria-label="옵션 종류">${[
            ['', '일반'],
            ['f', '분열'],
            ['d', '심연']
          ]
            .map(([k, t]) => `<option value="${k}"${k === v ? ' selected' : ''}>${t}</option>`)
            .join('')}</select>`
  }<button class="x" data-sm="rm:${key}"${ds} aria-label="${esc(nm)} 빼기">✕</button><span class="v">${a ? smTier(a, k, `data-smt="${key}"${ds}`) : ''}${F.map(f => `<input type="number" step="any" min="0" value="${f.v}" data-smv="${key}" data-rj="${f.j}" data-rx2="${f.x}"${ds} aria-label="${esc(f.nm || nm)} 수치"><span data-rg="${f.j}-${f.x}">${f.rg}</span>`).join('')}</span></div>`;
}
const smAdd = (c, t, d) => `<div class="sl em0"><button class="em" data-sm="cat:${c}"${d ? ' disabled' : ''}>+ ${t}</button></div>`,
  smHead = (c, n, lk) =>
    `<button class="h" data-sm="cat:${c}" aria-pressed="${RB.cat === c}"><b class="${SMC[c]}x">${SMN[c]}</b><span>${n}${lk ? ' (잠김)' : ''}</span></button>`;
const smKo = n => T(RNS?.get(n)?.[1] || KOI.R?.[n], n),
  smRl = n => rnL(n, rkOf({ id: '', key: KOI.B[RB.b][1] })),
  COR = '<b class="tk">타락함</b>';
function smLeft() {
  const lk = !!RB.c,
    ix = RB.L.map((z, i) => [z, i]),
    sec = (c, body) => `<section class="p ${SMC[c]}${RB.cat === c ? ' sel' : ''}">${body}</section>`;
  {
    let i = 0;
    const cs = rbZ().cs || {};
    smL.cs = RB.L.map(z => {
      const v = cs[i];
      i += z.l.length;
      return v;
    });
  }
  const box = c => {
    const L = ix.filter(([z]) => z.ty === (c ? 'P' : 'S'));
    return sec(
      c,
      smHead(c, `${L.length} / ${afMx(RB.b)}`, lk) +
        L.map(([z, i]) => smSlot(z, i, lk)).join('') +
        smAdd(c, `${SMN[c]} 추가`, lk).repeat(Math.max(0, afMx(RB.b) - L.length))
    );
  };
  const fx = ix.filter(
      ([z]) =>
        z.ty !== 'P' &&
        z.ty !== 'S' &&
        (z.ty !== 'I' || (rbFld(null, -1, z.l).some(f => f.x >= 0) && (z.top || []).some(l => /\(-?[\d.]+-/.test(l))))
    ),
    sk = rbSk(),
    t = bTy(RB.b);
  const fxH = fx.length
    ? `<section class="p fxs"><div class="h"><b>고정 옵션</b></div>${fx
        .map(([z, i]) => {
          const F = rbFld(null, -1, z.l).filter(f => f.x >= 0),
            g = (z.top || []).flatMap(l => toks(l));
          return `<div class="rn"><span>${esc(smNm(z.l))}</span>${F.map((f, j) => `<input type="number" step="any" value="${f.v}" data-smv="${i}" data-rj="${f.j}" data-rx2="${f.x}"${lk ? ' disabled' : ''} aria-label="${esc(smNm(z.l))} 수치"><small>${g[j]?.r ? rgT(Math.min(g[j].lo, g[j].hi), Math.max(g[j].lo, g[j].hi)) : ''}</small>`).join('')}${z.ty === 'I' ? '' : `<button class="x" data-sm="rm:${i}"${lk ? ' disabled' : ''} aria-label="빼기">✕</button>`}</div>`;
        })
        .join('')}</section>`
    : '';
  const rn =
    SW2 || !sk.n
      ? ''
      : sec(
          3,
          smHead(3, `${RB.rn.length} / ${sk.n}`) +
            Array.from({ length: sk.n }, (_, i) => {
              const n = RB.rn[i],
                tg = i >= sk.b ? COR : '';
              return n
                ? `<div class="rn"><span title="${esc(smKo(n))}">${esc(smKo(n))} <small>${smRl(n)
                    .map(l => esc(koL(l)))
                    .join(', ')}</small></span>${tg}<button class="x" data-sm="rr:${i}" aria-label="룬 빼기">✕</button></div>`
                : `<button class="rn no" data-sm="cat:3"><span>+ 룬 넣기</span>${tg}</button>`;
            }).join('')
        );
  const an =
    t !== 'Amulet'
      ? ''
      : sec(
          4,
          smHead(4, '노드 1개', lk) +
            (RB.an
              ? `<div class="rn an"><span>${esc(smAn(RB.an))}${emH(anNd(RB.an) || {})}</span><button class="x" data-sm="ra"${lk ? ' disabled' : ''} aria-label="핵심 노드 빼기">✕</button></div>`
              : smAdd(4, '노드 고르기', lk))
        );
  const up = !SW2 && skUp(RB.b),
    cor = rbC().length
      ? sec(
          2,
          `<div class="hd"><div class="h"><b class="ccx">타락 부여</b>${lk ? COR : ''}</div><button class="btn sw" data-sm="cor" aria-pressed="${lk}">${lk ? '타락 해제' : '타락시키기'}</button></div>${lk ? (up ? `<div class="pick" role="group" aria-label="타락 결과"><button data-sm="cm:s" aria-pressed="${RB.c === 's'}">소켓 추가</button><button data-sm="cm:o" aria-pressed="${RB.c === 'o'}">고정 옵션 부여</button></div>` : '') + (RB.c === 'o' ? (RB.cl ? smSlot(RB.cl, 'c') : smAdd(2, '고정 옵션 고르기')) : '') : ''}`
        )
      : '';
  return `<section class="p st"><div class="h"><b>착용 후 스탯</b></div><div id="rbh">${rbHead()}</div></section>${box(1)}${box(0)}${fxH}${rn}${an}${cor}`;
}
const smAn = n => {
  const q = [...E.N.values()].find(z => z.t === 1 && z.n === n);
  return q ? nm(q) : n;
};
// 목걸이에 주입할 수 있는 핵심 노드. DPS는 이 아이템에 붙였을 때 오르는 만큼
let anM = null,
  anQ = '';
function smNod() {
  const z = rbZ({ an: '' }),
    k = JSON.stringify([z, S.lv, nodes.length, X?.a.dps]);
  if (anM?.k === k) return anM.L;
  const h = new Set([...nodes, ...VN()]),
    b = X ? rbWith(z) : 0,
    L = (AF.AN || [])
      .filter(i => E.N.has(i) && !h.has(i))
      .map(i => {
        const n = E.N.get(i);
        return { n, d: b ? rbWith(rbZ({ an: n.n })) / b - 1 : 0 };
      })
      .sort((a, b) => Math.round((b.d - a.d) * 1e4) || nm(a.n).localeCompare(nm(b.n)));
  anM = { k, L };
  return L;
}
const smPc = d => (Math.abs(d) >= 0.0005 ? `<span class="${d > 0 ? 'u' : 'u dn'}">${pcD(d)}</span>` : '<span></span>'),
  smRow = (h, sel, d, b, on) => `<div class="tr${on ? ' on' : ''}"><b>${h}</b>${sel || '<span></span>'}${smPc(d)}${b}</div>`,
  smBt = (c, t, d, x) => `<button class="btn${x ? ' rmv' : ''}" data-sm="${c}"${d ? ' disabled' : ''}>${t}</button>`;
function smMid() {
  const c = RB.cat,
    lk = !!RB.c,
    b0 = X ? rbWith(rbZ()) : 0,
    X9 = X && !RB.fk,
    D = z => (b0 ? rbWith(z) / b0 - 1 : 0),
    LK = '타락해서 바꿀 수 없어요. 타락 해제를 누르면 바꿀 수 있어요.';
  let G = [],
    n = 0,
    hint = X9 ? 'DPS가 많이 오르는 순' : '',
    nmL = '붙을 수 있는 옵션';
  if (c < 3) {
    const cor = c === 2,
      on = cor ? (RB.cl ? [RB.cl.g] : []) : RB.L.map(z => z.g),
      full = !cor && RB.L.filter(z => z.ty === (c ? 'P' : 'S')).length >= afMx(RB.b),
      off = cor ? !lk : lk,
      A = (cor ? rbC() : rbA()).filter(a => (cor || a.p === !!c) && !(SW2 && a.d === 5));
    const bC = cor && b0 ? rbWith(rbZ({ cl: null, c: RB.c || 'o' })) : 0,
      L = A.map((a, o) => {
        const h = on.includes(a.i),
          z = h && !cor ? RB.L.find(z => z.g === a.i) : h ? RB.cl : rbSt(a),
          k = h ? tierAt(a, z.l, z.k ?? -1) : z.k,
          l = h && k >= 0 ? a.t[k][1].map(midl) : z.l;
        return {
          a,
          k,
          o,
          h,
          d: cor
            ? bC
              ? rbWith(rbZ({ cl: l, c: 'o' })) / bC - 1
              : 0
            : h
              ? b0
                ? b0 / Math.max(1, rbWith(rbMinus(a.i))) - 1
                : 0
              : D(rbZ({ add: { l, g: a.i, ty: c ? 'P' : 'S', tg: XK[a.d] } }))
        };
      }).sort((x, y) => Math.round((y.d - x.d) * 1e4) || x.o - y.o);
    n = L.length;
    if (off) hint = cor ? '왼쪽 타락시키기를 누르면 추가할 수 있어요.' : LK;
    else if (cor && RB.cl) hint = '다른 걸 고르면 바뀌어요.';
    else if (full) hint = '3개가 다 찼어요. 하나를 빼세요.';
    const X9 = SMX(),
      row = ({ a, k, h, d }) =>
        smRow(
          (k >= 0 ? a.t[k][1] : (cor ? RB.cl : RB.L.find(z => z.g === a.i)).l).map(l => `<div>${smRg(l)}</div>`).join('') +
            (a.d === 6 ? `<small>${esc(T(...a.src.split('|').reverse()))}</small>` : ''),
          smTier(a, k, h ? `data-smt="${cor ? 'c' : RB.L.findIndex(z => z.g === a.i)}"${off ? ' disabled' : ''}` : `data-smp="${a.i}"`),
          d,
          h ? smBt(`rm:${cor ? 'c' : RB.L.findIndex(z => z.g === a.i)}`, '빼기', off, 1) : smBt(`ad:${a.i}`, '추가', off || full),
          h
        );
    G = SMO.flatMap(k => {
      const g = L.filter(z => z.a.d === k);
      if (!g.length) return [];
      if (k !== 5) return [{ k: 'o' + k, c: 'g' + k, n: X9[k][0], h: X9[k][1], L: g.map(row) }];
      return [...new Set(g.map(z => z.a.src))].map(q => ({
        k: 'o5' + q,
        c: 'g5',
        n: `${XRN[q][1]} (룬)`,
        h: `룬 ${smKo(XRN[q][0])}: 넣으면 붙음`,
        L: g.filter(z => z.a.src === q).map(row)
      }));
    });
  } else if (c === 3) {
    const sk = rbSk(),
      full = RB.rn.length >= sk.n,
      ks = rkOf({ id: '', key: KOI.B[RB.b][1] }),
      L = [...(RNS?.values() || [])]
        .map(z => ({ z, e: z[2].filter(e => ks.includes(e[0])) }))
        .filter(q => q.e.length && lvOk(Math.max(...q.e.map(e => e[2]))))
        .map((q, o) => ({ ...q, o, d: D(Object.assign(rbZ(), { rn: full ? RB.rn : [...RB.rn, q.z[0]] })) }));
    if (full && b0) for (const q of L) q.d = rbWith(Object.assign(rbZ(), { rn: [...RB.rn.slice(0, -1), q.z[0]] })) / b0 - 1;
    L.sort((x, y) => Math.round((y.d - x.d) * 1e4) || x.o - y.o);
    n = L.length;
    nmL = '넣을 수 있는 룬';
    if (full) hint = RB.rn.length ? '소켓이 다 찼어요. 넣으면 마지막 룬과 바뀌어요.' : '';
    G = Object.keys(RKY).map(k => ({
      k: 'r' + k,
      c: 'g6',
      n: RKY[k],
      h: '',
      L: L.filter(q => q.e[0][3] === k).map(q =>
        smRow(
          `<div>${esc(smKo(q.z[0]))}${RAR(q.z[0]) ? ' <span class="tg">구하기 어려움</span>' : ''}</div>${q.e
            .flatMap(e => e[1])
            .map(l => `<small>${esc(koL(l))}</small>`)
            .join('')}`,
          '',
          q.d,
          smBt(`ar:${q.z[0]}`, full ? '바꾸기' : '넣기')
        )
      )
    }));
  } else
    return anMid(smNod(), 'smq', anQ, lk ? LK : '', n => [
      RB.an === n.n,
      RB.an === n.n ? smBt('ra', '빼기', lk, 1) : smBt(`an:${n.id}`, RB.an ? '바꾸기' : '추가', lk)
    ]);
  G = G.filter(g => g.L.length);
  const op = G.some(g => !smShut.has(g.k));
  smL.G = G.map(g => g.k);
  return `<div class="mh"><b class="${SMC[c]}x">${SMN[c]}</b><b>${nmL} ${n}개</b><i>${hint}</i></div><div class="th"><span>${c < 3 ? '옵션' : '이름'} <button class="ga" data-sm="ga">${op ? '모두 접기' : '모두 펼치기'}</button></span><span>${c < 3 ? '티어' : ''}</span><span class="r">${X && !RB.fk ? 'DPS' : ''}</span><span></span></div><div class="ls" data-rbl="m${c}" tabindex="0" aria-label="목록">${
    G.map((g, x) => {
      const o = !smShut.has(g.k);
      return `<button class="gh ${g.c}" style="top:${x * 36}px;bottom:${(G.length - 1 - x) * 36}px" data-sm="g:${esc(g.k)}" aria-expanded="${o}"><i>${o ? '▾' : '▸'}</i><b>${g.n}</b><span>${g.h}</span><em>${g.L.length}개</em></button>${o ? g.L.join('') : ''}`;
    }).join('') || '<p class="dim">고를 것이 없어요.</p>'
  }</div>`;
}
// 액체 감정 주입 목록: 노드, 필요한 액체 감정 셋, DPS 변화. bt(노드) = [고른 노드인지, 버튼]
const anMid = (A, id, q0, lk, bt) => {
  const q = nzt(q0),
    L = A.filter(z => anHit(z.n, q)),
    M = L.slice(0, 80);
  return (
    `<div class="mh"><b class="ppx">주입</b><b>넣을 수 있는 노드 ${wnC(L.length, M.length)}</b><i>${lk || wnO()}</i></div>` +
    wnQi(id, q0, '이름·효과 검색') +
    `<div class="ls" data-rbl="m4" tabindex="0" aria-label="목록">${
      M.map(({ n, d }) => {
        const [on, b] = bt(n);
        return `<div class="tr an4${on ? ' on' : ''}"><b><div>${esc(nm(n))}</div><small>${(n._s || n.s).map(i => line(i)).join('<br>')}</small></b>${emH(n) || '<span></span>'}${smPc(d)}<span class="lb">${b}</span></div>`;
      }).join('') || '<p class="dim">검색 결과가 없어요</p>'
    }</div>`
  );
};
const D9 = i => T(D.S[i][1], D.S[i][0]) || D.S[i][0],
  rbMinus = g => {
    const L0 = RB.L;
    RB.L = L0.filter(z => z.g !== g);
    try {
      return rbZ();
    } finally {
      RB.L = L0;
    }
  };
// 창 제목: 고치는 창인지 새로 만드는 창인지 먼저 보이게
const SMT = {
    g: ['장비 수정하기', '장비 새로만들기'],
    c: ['호신부 수정하기', '호신부 새로만들기'],
    f: ['플라스크 수정하기', '플라스크 새로만들기'],
    j: ['주얼 수정하기', '주얼 새로만들기']
  },
  smT = (k, n) => SMT[k][n ? 1 : 0],
  smTk = () => (SZ?.u ? '고유 주얼 옵션 고르기' : smT(!SZ ? 'g' : szJw() ? 'j' : szF() ? 'f' : 'c', gNw)),
  smTi = () => `<span class="sm-k${gNw ? ' n' : ''}">${smTk()}</span>`;
function rbBox(s) {
  if (!RB || (RB.set || 1) !== (SW2 ? 2 : 1) || RB.slot !== s.id) return '';
  const G = rbBG(s),
    K0 = SUO.filter(k => G[k]),
    lk = !!RB.c,
    ds = lk ? ' disabled' : '',
    ct = catOk(RB.b),
    ql = qlOk(RB.b),
    mx = qMax();
  RB.q = Math.max(0, Math.min(Math.max(mx, lk ? RB.q : 0), RB.q));
  if ((RB.cat > 2 && (RB.cat === 3 ? SW2 || !rbSk().n : bTy(RB.b) !== 'Amulet')) || (RB.cat === 2 && !rbC().length)) RB.cat = 1;
  return `<div id="rbk" class="sm"><div class="sm-t"><h2>${smTi()}</h2><label>종류${kindSel(RB.slot, lk)}</label><label>베이스<select id="rb-b"${ds}>${K0.map(
    k => {
      const h = G[k]
        .map(n => `<option value="${esc(n)}"${n === RB.b ? ' selected' : ''}>${esc(T(KOI.B[n][0], n))} (레벨 ${KOI.B[n][2]})</option>`)
        .join('');
      return K0.length > 1 ? `<optgroup label="${SUN[k]}">${h}</optgroup>` : h;
    }
  ).join('')}</select></label>${
    ct
      ? `<label>기폭제<select id="rb-ct"${ds}><option value="">없음</option>${Object.keys(CTN)
          .map(k => `<option value="${esc(k)}"${k === RB.ct ? ' selected' : ''}>${CTN[k]}</option>`)
          .join('')}</select></label>`
      : ''
  }<label>퀄리티<input type="number" id="rb-q" min="0" max="${mx}" value="${ql || RB.ct ? RB.q : 0}"${lk || (!ql && !RB.ct) ? ' disabled' : ''}><span>% (최대 ${mx})</span></label><span class="sp"></span><button class="btn" data-sm="sv" title="${GM ? '끼지 않고 추천 장비함에 넣어요' : '끼지 않고 만들어 둔 장비에 넣어요'}">저장</button><button class="btn on" data-rs="1"${RB.fk && wpNo(RB.slot, RB.kt) ? ' disabled' : ''}>착용</button>${trBtn(s, 1)}<button class="btn" data-rc="1">취소</button></div><div class="sm-g"><div class="c L" data-rbl="l">${smLeft()}${wnN((SW2 ? RM(2) + ' ' : '') + (gNw ? (RB.kt ? wpNm(RB.kt) : gKn(RB.slot)) : T(KOI.B[RB.b]?.[0], RB.b)))}</div><section class="p M">${smMid()}</section><div class="c R" id="gvpv">${gPrev()}</div></div></div>`;
}
const rbUp = f => {
  const s2 = SW2;
  if (s2) sw2Off();
  const y = scrollY,
    t = $('t-gear').scrollTop,
    q = [...document.querySelectorAll('[data-rbl]')].map(e => [e.dataset.rbl, e.scrollTop]);
  gear();
  $('t-gear').scrollTop = t;
  const sc = () => {
    for (const [k, v] of q) {
      const e = document.querySelector(`[data-rbl="${k}"]`);
      if (e) e.scrollTop = v;
    }
  };
  sc();
  setTimeout(sc);
  scrollTo(0, y);
  if (f) document.querySelector(f)?.focus({ preventScroll: true });
  if (s2) sw2On();
};
const rbGo = f => {
    if (IM) {
      HS.push(snap());
      if (HS.length > 30) HS.shift();
    }
    f();
    const y = scrollY,
      t = $('t-gear').scrollTop;
    gen(1);
    $('t-gear').scrollTop = t;
    scrollTo(0, y);
  },
  rbWear = id => {
    mtOff(id);
    GD = '';
    const m = {};
    for (const k in WU) if (k !== id) m[k] = WU[k].n;
    S.uni = 2;
    S.uw = m;
    if (S.ed?.rr) {
      S.ed.rr = { ...S.ed.rr };
      delete S.ed.rr[id];
    }
  };
let rbT = 0;
// 숫자를 고치고 바로 단추를 누르면 화면을 다시 그리느라 누른 것이 사라진다. 누르는 중이면 손을 뗀 다음에 그린다
let smPd = 0,
  smPq = null;
const smLate = f => {
  if (smPd) smPq = f;
  else f();
};
document.addEventListener(
  'pointerdown',
  () => {
    smPd = 1;
  },
  true
);
for (const t of ['pointerup', 'pointercancel'])
  document.addEventListener(
    t,
    () =>
      setTimeout(() => {
        smPd = 0;
        const f = smPq;
        smPq = null;
        if (f) f();
      }),
    true
  );
// 세트 2 편집 창 안에서 일어난 일은 세트 2 빌드로 처리하고, 끝나면 되돌린다
for (const t of ['input', 'change', 'click']) {
  document.addEventListener(
    t,
    e => {
      if (RB?.set !== 2 || !e.target.closest?.('#rbk')) return;
      const b = e.target.closest('[data-rs]');
      if (t === 'click' && b) {
        e.stopPropagation();
        rb2Put();
        return;
      }
      sw2On();
    },
    true
  );
  addEventListener(t, sw2Off);
}
// 저장하거나 낄 때 쓰는 모양
const rbSave = on => {
  const z = rbZ();
  return { ...z, on: on ? 1 : 0, m: magZ(z) ? 1 : 0 };
};
function rb2Put() {
  let c = 0;
  on2(() => {
    c = rbCap(rbS());
  });
  if (c) {
    rbUp();
    say(`${S.lv}레벨에 쓸 수 있는 베이스와 티어로 낮췄어요. 확인하고 착용을 다시 누르세요.`);
    return;
  }
  const id = RB.slot,
    z = on2(() => rbSave(1));
  RB = null;
  if (wp2Go(id, z)) say(`${RM(2)} 무기를 바꿨어요.`);
}
// 만들어 둔 장비를 낀다. n: 룬 소켓 수, rn: 넣은 룬
const rbPut = (id, z, rn, n) => {
  rbWear(id);
  S.sn = { ...S.sn, [id]: { k: 'ri', n, c: z.c ? 1 : 0 } };
  if (n) S.rn = { ...S.rn, [id]: rn };
  S.ri = { ...S.ri, [id]: { ...z, on: 1 } };
};
const smUp = f => rbUp(f),
  smJump = t => {
    const l = t.closest('.ls'),
      n = t.nextElementSibling;
    if (!n?.classList.contains('tr')) return 0;
    const H = [...l.querySelectorAll('.gh')],
      x = H.indexOf(t),
      b = l.getBoundingClientRect(),
      q = n.getBoundingClientRect(),
      y0 = b.top + (x + 1) * 36,
      y1 = b.bottom - (H.length - 1 - x) * 36;
    if (q.top > y1 - 20 || q.top < y0 - 20) {
      l.scrollTop += q.top - y0;
      return 1;
    }
    return 0;
  };
// 룬으로 열리는 옵션이 남아 있으면 그 룬은 못 뺀다
const smNeed = n =>
    RB.L.find(z => {
      const a = rbA().find(a => a.i === z.g);
      return a?.d === 5 && XRN[a.src][0] === n;
    }),
  smBlk = n => {
    if (RB.rn.filter(q => q === n).length < 2 && smNeed(n)) {
      say(`${smKo(n)}: 이 룬으로 붙인 옵션을 먼저 빼세요.`);
      return 1;
    }
    return 0;
  };
function smAct(v) {
  const i = v.indexOf(':'),
    c = i < 0 ? v : v.slice(0, i),
    a = i < 0 ? '' : v.slice(i + 1),
    f = `[data-sm="${CSS.escape(v)}"]`;
  if (c === 'cat') {
    RB.cat = +a;
    smUp(f);
    return;
  }
  if (c === 'g') {
    if (smJump(document.querySelector(f))) return;
    smShut.has(a) ? smShut.delete(a) : smShut.add(a);
    smUp(f);
    return;
  }
  if (c === 'ga') {
    const op = smL.G.some(k => !smShut.has(k));
    smL.G.forEach(k => (op ? smShut.add(k) : smShut.delete(k)));
    smUp(f);
    return;
  }
  if (c === 'ad') {
    const o = [...rbA(), ...rbC()].find(q => q.i === +a),
      z = rbSt(o);
    if (!o) return;
    if (o.d === 4) {
      RB.cl = { l: z.l, g: o.i, k: z.k };
      RB.c = 'o';
      RB.rn = RB.rn.slice(0, rbSk().n);
      delete RB.v[o.i];
      smUp('[data-sm="rm:c"]');
      return;
    }
    if (RB.c) return;
    if (o.d === 1 || o.d === 3) RB.L = RB.L.filter(q => rbA().find(y => y.i === q.g)?.d !== o.d);
    if (RB.L.filter(q => q.ty === (o.p ? 'P' : 'S')).length >= afMx(RB.b)) return;
    if (o.d === 5) {
      const n = XRN[o.src][0];
      if (!RB.rn.includes(n)) {
        if (RB.rn.length >= rbSk().n) {
          if (RB.rn.length > 1 ? smBlk(RB.rn[RB.rn.length - 1]) : smBlk(RB.rn[0])) return;
          RB.rn = RB.rn.slice(0, -1);
        }
        RB.rn = [...RB.rn, n];
      }
    }
    if (o.d === 1)
      RB.L.forEach(q => {
        if (q.tg === 'd') q.tg = '';
      });
    if (o.d === 3)
      RB.L.forEach(q => {
        if (q.tg === 'f') q.tg = '';
      });
    RB.L.push({ l: z.l, ty: o.p ? 'P' : 'S', g: o.i, top: o.top[1], k: z.k, ...(o.d ? { tg: XK[o.d] } : {}) });
    delete RB.v[o.i];
    smUp();
    return;
  }
  if (c === 'rm') {
    if (a === 'c') RB.cl = null;
    else if (!RB.c) RB.L.splice(+a, 1);
    smUp();
    return;
  }
  if (c === 'ar') {
    const n = rbSk().n;
    if (RB.rn.length >= n) {
      if (smBlk(RB.rn[RB.rn.length - 1])) return;
      RB.rn = [...RB.rn.slice(0, n - 1), a];
    } else RB.rn = [...RB.rn, a];
    smUp();
    return;
  }
  if (c === 'rr') {
    if (smBlk(RB.rn[+a])) return;
    RB.rn = RB.rn.filter((_, j) => j !== +a);
    RB.cat = 3;
    smUp();
    return;
  }
  if (c === 'an') {
    RB.an = E.N.get(+a).n;
    smUp();
    return;
  }
  if (c === 'ra') {
    RB.an = '';
    RB.cat = 4;
    smUp();
    return;
  }
  if (c === 'cor') {
    const up = !SW2 && skUp(RB.b),
      ex = RB.rn[rbSk().b];
    if (RB.c && ex && smBlk(ex)) return;
    RB.c = RB.c ? 0 : up ? 'n' : 'o';
    RB.cl = null;
    RB.rn = RB.rn.slice(0, rbSk().n);
    RB.cat = RB.c ? 2 : RB.cat === 2 ? 1 : RB.cat;
    smUp('[data-sm="cor"]');
    return;
  }
  if (c === 'cm') {
    const ex = RB.rn[rbSk().b];
    if (a === 'o' && ex && smBlk(ex)) return;
    RB.c = a;
    if (a === 's') RB.cl = null;
    RB.rn = RB.rn.slice(0, rbSk().n);
    RB.cat = a === 's' ? 3 : 2;
    smUp(f);
    return;
  }
  if (c === 'sv') {
    const id = RB.slot,
      z = rbSave(1),
      n = rbSk().n,
      rn = [...RB.rn];
    if (GM && !SW2) {
      const s = gySg(),
        L = [...(s.alt?.[id] || [])];
      if (L.length >= 8) {
        say('추천 장비함에는 부위마다 8개까지 넣을 수 있어요.');
        return;
      }
      const o = {
        ri: z,
        ...(n ? { rn } : {}),
        sn: { k: 'ri', n, c: z.c ? 1 : 0 },
        fg: { k: 'ri', b: z.b, i: RB.f && foL(z.b, null).length ? 0 : -1 }
      };
      if (L.some(q => altKy(q.o) === altKy(o))) {
        say('이미 추천 장비함에 있어요.');
        return;
      }
      const e0 = r.E.find(s => s.id === id),
        a = RR0.solve({ ...r, E: slotE(e0, rbSlot()) }, [{ nodes, slots: slotE(e0, rbSlot()), uni: cUni(e0) }])[0];
      gyAll();
      L.push({
        o: JSON.parse(JSON.stringify(o)),
        k: [KOI.B[z.b][0], z.b],
        q: z.m ? 'mg' : 'ra',
        v: X ? Math.round(rbWith(rbZ())) : 0,
        rs: [0, 1, 2, 3].map(i => (i === 3 && a.imm ? 'x' : Math.min(a.t[i], a.cap[i]))),
        d: ''
      });
      s.alt = { ...s.alt, [id]: L };
      gyStore();
      smUp(f);
      say(`[${gKn(id)}] 추천 장비함에 담았어요.`);
      return;
    }
    const L = S.sv?.[id] || [],
      q = { ...z, rn, n };
    if (L.some(y => JSON.stringify(y) === JSON.stringify(q))) {
      say('이미 만들어 둔 장비에 있어요.');
      return;
    }
    if (L.length >= 8) {
      say('만들어 둔 장비는 부위마다 8개까지 넣을 수 있어요.');
      return;
    }
    S.sv = { ...S.sv, [id]: [...L, q] };
    save();
    smUp(f);
    say('만들어 둔 장비에 넣었어요. 장비 화면 오른쪽에서 낄 수 있어요.');
  }
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-sm]');
  if (!b || b.disabled || !RB) return;
  smAct(b.dataset.sm);
});
// 만들어 둔 장비 목록 (빌드 구성)
const svH = id => {
  const L = (S.sv?.[id] || [])
    .map((z, i) => [z, i])
    .filter(
      ([z]) => KOI?.B[z.b] && (gW(id) || bfit(z.b, rkey(r.E.find(s => s.id === id)?.og || r.E.find(s => s.id === id) || { key: '', id })))
    );
  return L.length
    ? `<div class="gv-rc sv"><small class="dim">만들어 둔 장비 ${L.length}개</small>${L.map(([z, i]) => `<div><b class="${z.m ? 'mg' : 'ra'}">${esc(T(KOI.B[z.b][0], z.b))}</b>${gW(id) ? `<small class="dim">${wpNm(wpKey(KOI.B[z.b][1]))}</small>` : ''}<small>${[...z.l, ...(z.cl || [])].map(l => esc(koL(l))).join('<br>')}</small><span><button class="btn" data-svw="${i}">착용</button> <button class="btn" data-svx="${i}">삭제</button></span></div>`).join('')}</div>`
    : '';
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-svw],[data-svx]');
  if (!b) return;
  const id = gk,
    L = S.sv?.[id] || [],
    i = +(b.dataset.svw ?? b.dataset.svx),
    q = L[i];
  if (!q) return;
  if (b.dataset.svx !== undefined) {
    S.sv = { ...S.sv, [id]: L.filter((_, j) => j !== i) };
    save();
    gUp();
    return;
  }
  const { rn, n, ...z } = q;
  if (gset === 2 && gW(id)) {
    wp2Go(id, { ...z, on: 1 });
    return;
  }
  wpGo(id, z.b, () => rbPut(id, z, rn || [], n || 0));
});
document.addEventListener('input', e => {
  const t = e.target;
  if (!RB) return;
  if (t.id === 'smq') {
    anQ = t.value.trim();
    const p = t.selectionStart;
    document.querySelector('.sm .M').innerHTML = smMid();
    const q = $('smq');
    q.focus();
    q.setSelectionRange(p, p);
    return;
  }
  const lz = () => {
    clearTimeout(rbT);
    rbT = setTimeout(
      () =>
        (RB?.set === 2 ? on2 : f => f())(() => {
          if (!RB || !$('rbh')) return;
          $('rbh').innerHTML = rbHead();
          gPvUp();
        }),
      120
    );
  };
  if (t.id === 'rb-q') {
    RB.q = Math.max(0, Math.min(qMax(), +t.value || 0));
    lz();
    return;
  }
  const key = t.dataset?.smv;
  if (key === undefined || t.value.trim() === '') return;
  const c = key === 'c',
    z = c ? RB.cl : RB.L[+key],
    a = (c ? rbC() : rbA()).find(a => a.i === z.g),
    j = +t.dataset.rj,
    x = +t.dataset.rx2,
    v = Math.abs(+t.value || 0),
    old = numsOf(z.l[j])[x];
  z.l = z.l.map((l, i) => (i === j ? setNum(l, x, old < 0 ? -v : v) : l));
  const row = t.closest('.sl');
  if (a && row) {
    const k = tierAt(a, z.l, z.k ?? -1),
      sl = row.querySelector('[data-smt]');
    z.k = k;
    if (k < 0 && !sl.querySelector('[value="-1"]')) sl.insertAdjacentHTML('afterbegin', '<option value="-1">범위 밖</option>');
    if (k >= 0) sl.querySelector('[value="-1"]')?.remove();
    sl.value = k;
    if (k >= 0)
      for (const f of rbFld(a, k, z.l)) {
        const g = row.querySelector(`[data-rg="${f.j}-${f.x}"]`);
        if (g) g.textContent = f.rg;
      }
    row.classList.toggle('bad', k < 0);
  }
  lz();
});
document.addEventListener('change', e => {
  const t = e.target;
  if (!RB) return;
  const d = t.dataset || {};
  if (d.smt !== undefined && +t.value >= 0) {
    const c = d.smt === 'c',
      z = c ? RB.cl : RB.L[+d.smt],
      a = (c ? rbC() : rbA()).find(a => a.i === z.g);
    z.k = +t.value;
    z.l = a.t[z.k][1].map(midl);
    smUp(`[data-smt="${d.smt}"]`);
    return;
  }
  if (d.smp !== undefined) {
    const a = [...rbA(), ...rbC()].find(a => a.i === +d.smp),
      z = rbSt(a);
    z.k = +t.value;
    z.l = a.t[z.k][1].map(midl);
    smUp(`[data-smp="${d.smp}"]`);
    return;
  }
  if (d.tgs !== undefined) {
    const i = +d.tgs,
      v = t.value,
      sp = k => RB.L.find((q, j) => j !== i && rbA().find(y => y.i === q.g)?.d === k);
    if (v === 'd' && sp(1)) {
      say('심연 옵션은 아이템마다 1개만 붙어요. 지금 있는 심연 옵션을 먼저 빼세요.');
      t.value = RB.L[i].tg || '';
      return;
    }
    if (v === 'f' && sp(3)) {
      say('피의 제련 옵션이 이미 분열된 상태예요. 분열은 아이템마다 1개만 돼요.');
      t.value = RB.L[i].tg || '';
      return;
    }
    if (v)
      RB.L.forEach(q => {
        if (q.tg === v) q.tg = '';
      });
    RB.L[i].tg = v;
    smUp(`[data-tgs="${i}"]`);
    return;
  }
  if (t.id === 'rb-ct') {
    if (t.value && !RB.ct && !RB.q) RB.q = 20;
    RB.ct = t.value;
    smUp('#rb-ct');
    return;
  }
  if (t.id === 'rb-q') {
    smLate(() => {
      if (RB) (RB.set === 2 && !SW2 ? on2 : f => f())(() => smUp('#rb-q'));
    });
    return;
  }
  if (d.smv !== undefined) {
    smLate(() => {
      if (RB) (RB.set === 2 && !SW2 ? on2 : f => f())(() => smUp(`[data-smv="${d.smv}"][data-rj="${d.rj}"][data-rx2="${d.rx2}"]`));
    });
    return;
  }
  if (t.id !== 'rb-b') return;
  let n9 = 0;
  RB.b = t.value;
  RB.v = {};
  const A = affs(RB.b),
    keep = z => {
      const a = A.find(a => a.i === z.g);
      return a ? { ...z, ty: a.p ? 'P' : 'S', top: a.top[1] } : { ...rbRow(z.l, A, RB.b, 1), tg: z.tg };
    };
  RB.L = [
    ...(AF.I[RB.b] || []).map(l => rbRow([midl(l)], A, RB.b)),
    ...RB.L.filter(z => z.ty !== 'I' && (z.g < 0 || A.some(a => a.i === z.g) || (n9++, 0))).map(keep)
  ];
  if (n9) say(`이 베이스에 못 붙는 옵션 ${n9}개를 뺐어요.`);
  RB.rn = RB.rn.filter(n => rnL(n, rkOf({ id: '', key: KOI.B[RB.b][1] })).length).slice(0, rbSk().n);
  if (RB.cl && !rbC().some(a => a.i === RB.cl.g)) RB.cl = null;
  smUp('#rb-b');
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-rs],[data-rc],[data-rw],[data-rx]');
  if (!b) return;
  const d = b.dataset;
  if (d.rc) {
    RB = null;
    rbUp();
    return;
  }
  if (d.rs) {
    if (!RB) return;
    if (rbCap(rbS())) {
      rbUp();
      say(`${S.lv}레벨에 쓸 수 있는 베이스와 티어로 낮췄어요. 확인하고 착용을 다시 누르세요.`);
      return;
    }
    const id = RB.slot,
      z = rbSave(1),
      n = rbSk().n,
      rn = [...RB.rn],
      f = RB.f;
    RB = null;
    wpGo(id, z.b, () => {
      rbPut(id, z, rn, n);
      S.fg = { ...S.fg, [id]: { k: 'ri', b: z.b, i: f && foL(z.b, null).length ? 0 : -1 } };
    });
    return;
  }
  if (d.rw) {
    rbGo(() => {
      rbWear(d.rw);
      S.ri = { ...S.ri, [d.rw]: { ...S.ri[d.rw], on: 1 } };
    });
    return;
  }
  if (d.rx)
    rbGo(() => {
      S.ri = { ...S.ri };
      delete S.ri[d.rx];
    });
});
// ---- 다른 종류의 무기를 끼기: 무기 종류를 바꾸고, 그 무기로 못 쓰는 스킬 젬은 뺀다
const wCan = (g, w) =>
  !E.needW(g) || (/Shield/.test(g.w || '') && !/Dagger/.test(g.w) ? W1H.test(w) : E.weaponsFor(g, D.C[S.cls].n, S.asc).includes(w));
// 불러온 캐릭터의 칸은 원래 무기에 맞춰져 있어서, 종류가 바뀐 장비인지 따로 본다
const wpOv = (id, b) => {
  const k = wpKey(KOI.B[b][1]);
  return id === 'Weapon 1' ? !!WKC[k] && WKC[k] === r.P.weapon : id === 'Weapon 2' && wpFit(k, r.P.weapon);
};
// 불러온 캐릭터의 쌍수, 방패 여부를 바꾼 장비로 다시 정한다
const wpHnd = () => {
  const a = S.ri?.['Weapon 1'],
    b = S.ri?.['Weapon 2'],
    uk = i => {
      const u = S.uni === 2 && S.uw?.[i] && S.uw[i] !== IM?.slots[i]?.u?.n && D.U.find(q => q.n === S.uw[i] && !q.alt);
      return u ? uWk(u) : '';
    },
    ka = a?.on && KOI?.B[a.b] ? wpKey(KOI.B[a.b][1]) : uk('Weapon 1'),
    kb = b?.on && KOI?.B[b.b] ? wpKey(KOI.B[b.b][1]) : uk('Weapon 2');
  if (ka && WKC[ka] && !W1H.test(WKC[ka])) return { sh: false, du: false };
  return kb ? { sh: /^(Shield|Buckler)$/.test(kb), du: !WOF.test(kb) } : {};
};
const wpNo = (id, k) => {
  if (id === 'Weapon 1') return WKC[k] ? '' : `${wpNm(k)}: 이 무기를 쓰는 스킬이 아직 없어서 낄 수 없어요. 저장은 돼요.`;
  const w = (SW2 || gset === 2) && WS ? WS.c.w : r.P.weapon;
  return wpFit(k, w) ? '' : `${wn(w)} 옆에는 ${wpNm(k)}${eul(wpNm(k))} 낄 수 없어요. 저장은 돼요.`;
};
const wpWhy = (id, k) =>
  wpNo(id, k) ||
  (SW2
    ? `지금 ${RM(2)} 무기와 종류가 달라요. 착용하면 세트 2 무기가 ${wpNm(k)}${roj(wpNm(k))} 바뀌어요.`
    : wpLose(WKC[k]).length
      ? `착용하면 못 쓰는 스킬 젬을 빼요: ${wpLose(WKC[k]).map(gn).join(', ')}`
      : '착용하면 무기 종류가 바뀌어요. 빼야 하는 스킬 젬은 없어요.');
// 무기를 바꾸면 못 쓰게 되는 스킬. 세트 2 무기로 쓸 수 있으면 남긴다
const wpLose = w => {
  const s2 = g => WS && !WS.ut && wCan(g, WS.c.w);
  return [
    ...((GM && S.nm) || wCan(r.P.g, w) ? [] : [r.P.g]),
    ...[...r.F, ...r.S.use].filter(z => !inPar(z) && z.g !== r.P.g && !wCan(z.g, w) && !s2(z.g)).map(z => z.g)
  ];
};
// 새 주력 스킬: 같이 쓰던 스킬 가운데 이 무기로 쓰는 것이 먼저다
function wpMain(w) {
  const ok = g => mnOk(g) && wCan(g, w) && gemLv(g) <= S.lv && g !== r.P.g,
    a = r.F.filter(z => !inPar(z))
      .map(z => z.g)
      .find(ok),
    c = D.C[S.cls].n,
    d = D.G.find(g => g.n === DEF[c]);
  return (
    a ||
    (d && ok(d) && E.weaponsFor(d, c, S.asc).includes(w)
      ? d
      : D.G.filter(g => ok(g) && E.weaponsFor(g, c, S.asc).includes(w)).sort(
          (x, y) =>
            (E.weaponsFor(y, c, S.asc)[0] === w) - (E.weaponsFor(x, c, S.asc)[0] === w) || users(y.n) - users(x.n) || gemLv(y) - gemLv(x)
        )[0])
  );
}
function wpGo(id, b, put, k0) {
  if (!gW(id)) {
    rbGo(put);
    return 1;
  }
  const k = k0 || wpKey(KOI.B[b][1]),
    no = wpNo(id, k);
  if (no) {
    gUp();
    say(no);
    return 0;
  }
  const w = WKC[k];
  if (id !== 'Weapon 1' || w === r.P.weapon) {
    rbGo(put);
    return 1;
  }
  const L = wpLose(w),
    o = r.P.g,
    nm = GM && S.nm,
    lost = nm || L.includes(o),
    g = lost ? wpMain(w) : o;
  if (!g) {
    gUp();
    say(`${wpNm(k)}${roj(wpNm(k))} 쓸 수 있는 주력 스킬이 이 레벨에 없어서 낄 수 없어요.`);
    return 0;
  }
  const N = new Set(L.map(g => g.n)),
    keep2 = r.E.some(s => s.id === 'Weapon 2' && !gNone(s) && wpFit(wpKey(s.key || s.og?.key || ''), w)),
    oL = r.U.main.map(q => q.s.n),
    z = r.F.find(q => q.g === g),
    nL = z ? [...(z.sup || []), ...(z.lin || [])].map(q => q.s.n) : null;
  rbGo(() => {
    for (const f of ['uw', 'ri', 'rn', 'iv', 'sn', 'fg'])
      if (S[f]) {
        S[f] = { ...S[f] };
        delete S[f]['Weapon 1'];
        if (!keep2) delete S[f]['Weapon 2'];
      }
    if (!keep2) {
      const m = { ...WU };
      delete m['Weapon 2'];
      WU = m;
    }
    S.weapon = w;
    S.du = false;
    S.dk = [...(S.dk || []).filter(n => !N.has(n) && n !== g.n), ...N];
    S.ak = (S.ak || []).filter(n => !N.has(n) && n !== g.n);
    if (S.only) S.only = S.only.filter(n => !N.has(n) && n !== g.n);
    S.gs = { ...S.gs };
    for (const n of N) delete S.gs[n];
    if (lost) {
      S.main = D.G.indexOf(g);
      part = null;
      delete S.gs[g.n];
      if (GM && !IM) {
        S.nm = 1;
        S.gm = [];
      } else if (IM)
        ES().gx =
          nL ||
          oL.filter(x =>
            E.fits(
              g,
              D.P.find(s => s.n === x)
            )
          );
      else S.gm = nL;
    }
    put();
  });
  form();
  if (GM) gyFlush?.();
  const t = [...N].map(n => gn(D.G.find(g => g.n === n))).join(', ');
  say(
    `무기를 ${wpNm(k)}${roj(wpNm(k))} 바꿨어요.${t ? ` 못 쓰는 스킬 젬을 뺐어요: ${t}.` : ''}${lost && !nm ? (GM && !IM ? ' 스킬 화면에서 주력 스킬을 고르세요.' : ` 주력 스킬은 ${gn(g)}${roj(gn(g))} 바꿨어요. 스킬 화면에서 바꿀 수 있어요.`) : ''}`
  );
  return 1;
}
// 세트 2 무기
function wp2Go(id, z) {
  const k = wpKey(KOI.B[z.b][1]),
    no = wpNo(id, k);
  if (no) {
    gUp();
    say(no);
    return 0;
  }
  const w = WKC[k],
    put = x =>
      rbGo(() => {
        S.ws = { ...S.ws, ...x, r: { ...(x ? {} : S.ws.r), [id]: z }, u: { ...(x ? {} : S.ws.u), [id]: '@r' } };
      });
  if (id !== 'Weapon 1' || !WS || w === WS.c.w) {
    put();
    return 1;
  }
  const ok = g => mnOk(g) && wCan(g, w),
    g = ok(WS.c.g) ? WS.c.g : [...r.F.map(q => q.g), r.P.g].find(ok);
  if (!g) {
    gUp();
    say(`${wpNm(k)}${roj(wpNm(k))} 쓰는 스킬이 빌드에 없어서 세트 2에는 못 껴요. 스킬 화면에서 스킬을 먼저 넣으세요.`);
    return 0;
  }
  put({ w, du: false, sk2: g.n, im: 0 });
  return 1;
}
// 불러온 캐릭터가 다른 종류의 고유 무기를 꼈을 때 그 칸을 새 무기에 맞춘다
function applyWpU() {
  if (!IM || S.uni !== 2) return;
  const sw = r.E.swap,
    set = (id, u) => {
      const k = uWk(u),
        f = wpFk(id, k),
        q = { ...f, name: f.name, sl: u.sl, uni: [], use: [], base: [u.b, u.bk || u.b, u.l], im: undefined, og: f, wx: 1 };
      r.E = r.E.some(s => s.id === id) ? r.E.map(s => (s.id === id ? q : s)) : [...r.E.slice(0, 1), q, ...r.E.slice(1)];
      r.E.swap = sw;
    };
  for (const id of ['Weapon 1', 'Weapon 2']) {
    const u = S.uw?.[id] && !S.ri?.[id]?.on && D.U.find(q => q.n === S.uw[id] && !q.alt),
      s = r.E.find(z => z.id === id);
    if (!u || (s && canU(u, s))) continue;
    const k = uWk(u);
    if (id === 'Weapon 1' ? WKC[k] === r.P.weapon : wpFit(k, r.P.weapon)) set(id, u);
  }
  const a = r.E.find(s => s.id === 'Weapon 1'),
    b = r.E.find(s => s.id === 'Weapon 2');
  if (a?.wx && b && !b.wx && !wpFit(wpKey(b.key || ''), r.P.weapon))
    r.E = Object.assign(
      r.E.filter(s => s !== b),
      { swap: sw }
    );
}
// ---- 장비가 주는 패시브: 고유의 키스톤, 목걸이에 부여한 핵심 노드. 포인트는 안 쓰고 트리에 표시한다
const gvNodes = (L, W, J = r.J) =>
  new Map(
    [...E.granted(L, W, J)].map(([i, k]) => {
      const s = L.find(z => z.id === k);
      return [i, k === 'Jewel' ? '주얼' : W[k] ? gn(W[k]) : s ? sn(s) : k];
    })
  );
const gvNow = () => (tset === 2 && WS && WS.q ? gvNodes(WS.q.E, WS.uni) : gvNodes(r.E, WU));

// ---- 거인의 피: 양손 도끼, 철퇴, 검을 한 손에 들어서 보조 무기 칸을 쓸 수 있다
const GB2 = /^(mace2|sword2)$/,
  gBl = () => {
    const h = i => E.N.get(i)?.n === "Giant's Blood";
    return nodes.some(h) || [...E.granted(r.E, worn0(), r.J).keys()].some(h);
  };
function gbSync() {
  r.gb = gBl();
  const s0 = r.E.find(s => s.id === 'Weapon 2');
  if (!r.gb || !GB2.test(r.P.weapon)) {
    if (s0?.gb) {
      r.E = Object.assign(
        r.E.filter(s => s !== s0),
        { swap: r.E.swap }
      );
      if (r.gbP) r.P = r.gbP;
    }
    return;
  }
  if (s0) return;
  const id = 'Weapon 2',
    z = S.ri?.[id],
    on = z?.on && IP && KOI?.B[z.b] && wpFit(wpKey(KOI.B[z.b][1]), r.P.weapon),
    u = !on && S.uni === 2 && S.uw?.[id] ? D.U.find(q => q.n === S.uw[id] && !q.alt) : null,
    k = on ? wpKey(KOI.B[z.b][1]) : u ? uWk(u) : 'Shield',
    f = wpFk(id, k),
    E0 = r.E;
  let s = { ...f, gb: 1, base: ['', '', 0], im: { rar: 'NONE', lines: [], tr: [], u: null, ty: '', qual: 0 } };
  if (on)
    s = { ...IP.slot(rbItem({ ...z, mg: magZ(z) }), id, f, r.P), name: f.name, key: KOI.B[z.b][1], cu: 1, og: f, uni: [], use: [], rec: null, gb: 1 };
  else if (u)
    s = {
      ...f,
      sl: u.sl,
      uni: [{ u, tier: 3, x: 1, pct: 0, n: 0, sc: 0, F: E.effects(u), hit: [], bad: 0 }],
      base: [u.b, u.bk || u.b, u.l],
      og: f,
      wx: 1,
      gb: 1
    };
  if (on || u) {
    r.E = Object.assign([s], { swap: E0.swap });
    applyVal();
    applyForge();
    applyRune();
    s = r.E[0];
    r.gbP = r.P;
    const sh = /^(Shield|Buckler)$/.test(k),
      du = !WOF.test(k),
      { shield, dual, ...K0 } = r.P.k;
    r.P = { ...r.P, shield: sh, dual: du, k: { ...K0, ...(sh ? { shield: 1 } : {}), ...(du ? { dual: 1 } : {}) } };
  }
  r.E = Object.assign([...E0.slice(0, 1), s, ...E0.slice(1)], { swap: E0.swap });
}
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
// 카드 제목 줄 오른쪽 끝의 세 칸: 올리거나 누르면 액체 이름이 나온다
const emC = n =>
  `<span class="emc">${emOf(n)
    .map(e => `<i tabindex="0" role="img" aria-label="장착한 액체 : ${esc(T(e[1], e[0]))}"><img src="${GIMG}Currency/DistilledEmotions/${e[2]}.webp" alt="" onerror="this.remove()"></i>`)
    .join('')}</span>`;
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
document.addEventListener('input', e => {
  if (e.target.id !== 'uaq') return;
  insQ = e.target.value.trim();
  const s = gSel();
  if (!s) return;
  const p = e.target.selectionStart;
  document.querySelector('.ue .M').innerHTML = ueMid(s);
  $('uaq').focus();
  $('uaq').setSelectionRange(p, p);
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
// ---- 고유 아이템의 장비 수정하기 창. 희귀 장비 창과 같은 배치: 왼쪽 수치, 가운데 액체 감정 주입(목걸이만), 오른쪽 아이템. 고치면 바로 반영된다
const ueVal = o =>
  o.L.map(z => {
    const V = numsOf(z.l),
      R = toks(z.src || ''),
      t = T(z.ko, z.l),
      n = lbl(t, V.length);
    return `<div class="ue-r"><span>${esc(n)}</span>${V.map((v, j) => {
      const q = R[j];
      if (!q?.r) return '';
      const a = Math.min(q.lo, q.hi),
        b = Math.max(q.lo, q.hi);
      return `<span class="ue-v"><input type="number" step="any" value="${v}" data-iv="${z.i}-${j}" aria-label="${esc(n)} 수치"><small${v < a || v > b ? ' class="dn"' : ''}>${rgT(a, b)}</small></span>`;
    }).join('')}</div>`;
  }).join('');
const ueMid = s => {
  const c = anCur(s),
    lk = corOf(s);
  return anMid(anList(s), 'uaq', insQ, lk ? '타락한 목걸이에는 주입할 수 없어요.' : '', n => [
    n.n === c,
    `<button class="btn${n.n === c ? ' rmv' : ''}" data-ua="${n.n === c ? '' : n.id}"${lk ? ' disabled' : ''}>${n.n === c ? '빼기' : c ? '바꾸기' : '추가'}</button>`
  ]);
};
// 목걸이는 가운데가 노드 목록이라 수치를 왼쪽에, 나머지는 수치를 가운데에 둔다
function ueBox(s) {
  const u = uOf(s),
    mv = rowsOf(s).filter(o => o.g === 'U' && !/^Grants Skill/i.test(o.L[0].l) && toks(o.L[0].src || '').some(q => q.r)),
    am = anCan(s),
    n = am && anCur(s) && anNd(anCur(s)),
    q = skInfo(s),
    k = corOf(s),
    iv = ivOf(s) && Object.keys(ivOf(s).v).length ? `<button class="lk" data-ivr="${esc(s.id)}">처음 수치로</button>` : '',
    h = trOk(s) ? trBtn(s, 'h') : '',
    V = mv.map(ueVal).join('');
  return wnF(smTk(), gn(u), {
    c: '',
    b: h,
    l:
      wnQ(s) +
      (am
        ? (V ? wnS('수치가 변하는 옵션', V, iv) : '') +
          wnS(
            SMN[4],
            n
              ? `<div class="rn an"><span>${esc(nm(n))}${emH(n)}</span><button class="x" data-ua=""${k ? ' disabled' : ''} aria-label="핵심 노드 빼기">✕</button></div>`
              : `<div class="sl em0"><button class="em" data-uaf="1"${k ? ' disabled' : ''}>+ 노드 고르기</button></div>`,
            '<span>노드 1개</span>'
          )
        : '') +
      (q
        ? wnS('룬 소켓', `<div class="ue-n">${skBar(s.id, q)}</div>`)
        : ownW(s)
          ? ''
          : `<section class="p cc"><div class="hd"><div class="h"><b class="ccx">타락</b>${k ? COR : ''}</div><button class="btn sw" data-cor="${esc(s.id)}" aria-pressed="${!!k}">${k ? '타락 해제' : '타락시키기'}</button></div></section>`),
    m: am
      ? ueMid(s)
      : wnHd('수치', V ? `수치가 변하는 옵션 ${mv.length}개` : '', iv) + wnL((V || '<p class="dim">수치가 변하는 옵션이 없어요.</p>') + (x => (x ? `<div class="ue-n">${x}</div>` : ''))(mirBox(s, u))),
    r: gCard(s.id, gIt(s.id, s), { trx: h ? trxK(s.id) : '' })
  });
}
document.addEventListener('click', e => {
  if (e.target.closest('[data-uaf]')) $('uaq')?.focus();
});
// ---- 전직 노드 직접 찍고 빼기 (S.aa 찍은 노드, S.ap 선택지)
const aM = () => E.AN[S.asc],
  aSt = () => [...aM().values()].find(n => n.t === 5).id,
  aCost = L => L.filter(i => !aM().get(i).e.f).length;
const aMaxL = l => (l < 24 ? 0 : l < 45 ? 2 : l < 60 ? 4 : l < 75 ? 6 : 8),
  aMax = () => Math.max(aMaxL(S.lv), !GM && IM && IM.asc === S.asc ? aCost(IM.an) : 0);
const aWm = L => L.filter(i => aM().get(i)?.e.wm);
// 시작점에서 이어진 것만 남긴다. 무기 숙련은 세트 수까지만
function aLink(L) {
  const m = aM(),
    W = aWm(L).slice(E.WMN),
    F = new Set(L.filter(i => !W.includes(i))),
    ok = new Set([aSt()]),
    q = [aSt()];
  while (q.length)
    for (const v of m.get(q.shift())?.a || [])
      if (F.has(v) && !ok.has(v)) {
        ok.add(v);
        q.push(v);
      }
  return L.filter(i => ok.has(i));
}
const aDel = (L, id) => aLink(L.filter(i => i !== id));
// 덤으로 남은 작은 노드까지 걷어낸다
function aCut(L, id) {
  const m = aM();
  let R = aDel(L, id);
  for (;;) {
    const F = new Set(R),
      t = R.find(i => m.get(i).t !== 1 && m.get(i).a.filter(v => F.has(v) || v === aSt()).length < 2 && L.includes(i) && aNear(L, id, i));
    if (t === undefined) return R;
    R = R.filter(i => i !== t);
  }
}
const aNear = (L, id, i) => {
  const m = aM(),
    F = new Set(L),
    s = new Set([id]),
    q = [id];
  while (q.length)
    for (const v of m.get(q.shift()).a)
      if (F.has(v) && !s.has(v) && m.get(v).t !== 1) {
        s.add(v);
        q.push(v);
      }
  return s.has(i);
};
function aAdd(L, id) {
  const m = aM(),
    n = m.get(id);
  if (n.e.q) L = aLink(L.filter(i => !m.get(i).e.q));
  if (n.e.wm && aWm(L).length >= E.WMN) L = L.filter(i => i !== aWm(L).pop());
  const F = new Set([...L, aSt()]),
    par = new Map([...F].map(i => [i, 0])),
    q = [...F];
  while (q.length) {
    const u = q.shift();
    if (u === id) break;
    for (const v of m.get(u)?.a || [])
      if (!par.has(v) && m.has(v) && !m.get(v).e.v && !m.get(v).e.m && (v === id || !m.get(v).e.q)) {
        par.set(v, u);
        q.push(v);
      }
  }
  if (!par.has(id)) return null;
  const p = [];
  for (let x = id; !F.has(x); x = par.get(x)) p.unshift(x);
  return [...L, ...p];
}
const aPick = () => {
  const p0 = r.A.p0 || r.A.pick;
  return id => (S.ap?.[id] !== undefined && aM().get(id)?.e.o?.[S.ap[id]] ? S.ap[id] : p0(id));
};
function applyAsc() {
  if (S.aa) {
    const m = aM();
    let L = aLink(S.aa.filter(i => m.has(i)));
    while (L.length && aCost(L) > aMax()) L = aLink(L.slice(0, -1));
    r.A = { ...r.A, order: L, pt: aCost(L), man: 1 };
  }
  if (S.ap && Object.keys(S.ap).length) r.A = { ...r.A, p0: r.A.pick, pick: aPick(), man: 1 };
}
// 전직 노드로 열리는 칸: 의식술사 반지 3, 어쌔신 동전 2칸
const coOn = () => r.A.order.includes(1053);
function applyCoin() {
  const sw = r.E.swap,
    on = coOn(),
    b = "Prospero's Coin";
  r.E = r.E.filter(s => on || !/^Coin/.test(s.id));
  if (on)
    for (const n of [1, 2])
      if (!r.E.some(s => s.id === `Coin ${n}`))
        r.E.push({
          id: `Coin ${n}`,
          name: `동전 ${n}`,
          sl: '동전',
          key: `${b}|`,
          use: [],
          uni: [],
          mods: [],
          base: ['', '', 0],
          rec: { base: [b, T(KOI?.B[b]?.[0], b), 0], mods: [] },
          im: { rar: 'NONE', lines: [], tr: [], u: null, ty: '', qual: 0 }
        });
  r.E.swap = sw;
}
function applyOpen() {
  applyCoin();
  const on = r.A.order.includes(34785),
    i = r.E.findIndex(s => s.id === 'Ring 3'),
    sw = r.E.swap,
    s = r.E.find(s => s.id === 'Ring 2');
  if (!on && i >= 0) r.E = r.E.filter(s => s.id !== 'Ring 3');
  if (on && i < 0 && s)
    r.E = [
      ...r.E,
      IM
        ? {
            ...s,
            id: 'Ring 3',
            name: '반지 3',
            uni: [],
            base: ['', '', 0],
            mods: [],
            m0: undefined,
            im0: undefined,
            rec: s.rec || { base: s.base, mods: s.m0 || s.mods },
            im: { rar: 'NONE', lines: [], tr: [], u: null, ty: '', qual: 0 }
          }
        : { ...s, id: 'Ring 3', name: '반지 3', uni: [...s.uni] }
    ];
  r.E.swap = sw;
}
// 빌드 구성에서 비운 부위 (S.mt)
const mtOff = id => {
  if (S.mt?.[id]) {
    S.mt = { ...S.mt };
    delete S.mt[id];
  }
};
function applyMt() {
  if (!S.mt || !Object.keys(S.mt).length) return;
  const sw = r.E.swap;
  r.E = r.E.map(s =>
    S.mt[s.id] && !S.uw?.[s.id] && !S.ri?.[s.id]?.on
      ? {
          ...s,
          og: s.og || s,
          base: ['', '', 0],
          mods: [],
          m0: undefined,
          rec: s.rec || { base: s.base, mods: s.m0 || s.mods },
          im: { rar: 'NONE', lines: [], tr: [], u: null, ty: '', qual: 0 }
        }
      : s
  );
  r.E.swap = sw;
}
const aDps = (L, ap) => {
  const x = { ...r.A, order: L };
  if (ap) {
    const o = S.ap;
    S.ap = { ...o, ...ap };
    const f = aPick(),
      c = {};
    for (const i of L) c[i] = f(i);
    S.ap = o;
    x.pick = i => c[i];
  }
  return addRun({ A: x });
};
// 포인트가 모자랄 때 빼고 찍을 후보
function aSwaps(id) {
  const L = r.A.order,
    m = aM(),
    O = [],
    on = new Set();
  for (const i of L) {
    if (m.get(i).t !== 1 || m.get(i).e.f) continue;
    const K0 = aCut(L, i),
      N = aAdd(K0, id);
    if (!N || aCost(N) > aMax()) continue;
    const lost = L.filter(j => !N.includes(j) && m.get(j).t === 1),
      k = lost.join();
    if (on.has(k) || !lost.length) continue;
    on.add(k);
    O.push({ i, N, lost, d: aDps(N) });
  }
  return O.sort((a, b) => a.lost.length - b.lost.length || b.d - a.d);
}
const aGo = f => {
  if (IM) {
    HS.push(snap());
    if (HS.length > 30) HS.shift();
  }
  f();
  const y = scrollY,
    t = document.querySelector('.asl')?.scrollTop || 0,
    s = asel;
  gen(1);
  asel = s;
  asc();
  const q = document.querySelector('.asl');
  if (q) q.scrollTop = t;
  scrollTo(0, y);
};
const aNm = L => L.map(i => nm(aM().get(i))).join(', ');
function aAct(n) {
  const L = r.A.order,
    m = aM();
  if (n.e.v || n.e.m || n.t === 5) return '';
  if (L.includes(n.id)) {
    const N = aCut(L, n.id),
      lost = L.filter(i => i !== n.id && !N.includes(i) && m.get(i).t === 1);
    return `<div class="row aab"><button class="btn" data-xd="${n.id}">빼기</button><span class="dim">${aCost(L) - aCost(N)}점 돌려받아요${lost.length ? `. 이어진 ${esc(aNm(lost))}도 같이 빠져요` : ''}</span>${addD(aDps(N))}</div>`;
  }
  const N = aAdd(L, n.id);
  if (!N) return '';
  const c = aCost(N) - aCost(L),
    left = aMax() - aCost(L);
  if (aCost(N) <= aMax())
    return `<div class="row aab"><button class="btn on" data-xa="${n.id}">찍기</button><span class="dim">${c > 0 ? `${c}점 들어요` : '포인트가 더 들지 않아요'}</span>${addD(aDps(N))}</div>`;
  const W = aSwaps(n.id);
  return `<div class="aab"><p>${c}점이 필요한데 ${left}점 남았어요.${W.length ? ' 무엇을 빼고 찍을까요?' : aMax() ? ' 다른 노드를 두 개 이상 빼야 찍을 수 있어요.' : ' 전직 포인트는 레벨 24부터 반영돼요.'}</p>${W.map(z => `<div class="opt"><div class="gr"><b>${esc(aNm(z.lost))}</b>${addD(z.d)}</div><button class="btn" data-xs="${n.id}" data-xi="${z.i}">빼고 찍기</button></div>`).join('')}</div>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-xa],[data-xd],[data-xs],[data-xo],[data-xr]');
  if (!b) return;
  const d = b.dataset,
    L = r.A.order,
    set = aSet;
  if (d.xr) {
    aGo(() => {
      S.aa = null;
      S.ap = {};
    });
    return;
  }
  if (d.xa) {
    const id = +d.xa,
      N = aAdd(L, id);
    if (!N) return;
    if (aCost(N) > aMax()) {
      asel = id;
      asc();
      document.querySelector('.asl .wear')?.scrollIntoView({ block: 'nearest' });
      return;
    }
    set(N);
  }
  if (d.xd) set(aCut(L, +d.xd));
  if (d.xs) set(aAdd(aCut(L, +d.xi), +d.xs));
  if (d.xo) {
    aGo(() => {
      S.ap = { ...S.ap, [d.xo]: +d.xi };
    });
  }
  if (d.xa || d.xs) {
    asel = null;
    asc();
  }
});
// ---- 전직, 패시브: 방금 찍거나 뺀 것을 한 단계씩 되돌리고(뒤로가기), 남은 포인트를 추천 노드로 채운다
// NB: 화면(빌드 구성, 가이드 구간)과 종류별 기록. 앞뒤 차이만 적어서, 그사이 다른 구간에서 넘어온 노드는 건드리지 않는다
const NB = new Map(),
  nbK = k => `${GM ? `${gyI}:${gyQ}` : 'b'}|${k}|${S.cls}${k === 'a' ? S.asc : ''}`,
  nbL = k => NB.get(nbK(k)) || [],
  nbD = (a, b) => {
    const A = new Set(a),
      B = new Set(b);
    return [b.filter(x => !A.has(x)), a.filter(x => !B.has(x))];
  };
function nbPut(k, a, b) {
  if (k === 'p' && plE()) return;
  const L = nbL(k),
    z = {};
  for (const q in a) z[q] = nbD(a[q], b[q]);
  if (!Object.values(z).some(q => q[0].length || q[1].length)) return;
  L.push(z);
  if (L.length > 60) L.shift();
  NB.set(nbK(k), L);
}
const nbInv = (cur, [add, del]) => {
  const D = new Set(add),
    c = cur.filter(x => !D.has(x)),
    h = new Set(c);
  return [...c, ...del.filter(x => !h.has(x))];
};
// 기록이 없으면(새로고침한 뒤) 가이드에서는 이 구간에서 마지막에 찍은 노드를 뺀다
const nbLast = k => {
    if (!GM || gyV || gyE || !gyL) return 0;
    const p = gyPrev();
    if (k === 'a') {
      const P = new Set(p?.as || []);
      return r.A.order.filter(i => aM().get(i).t === 1 && !P.has(i)).pop() || 0;
    }
    const P = new Set([...(p?.ps || []), ...(p?.b || [])]),
      g = gpNow();
    return [...nodes, ...g.B].filter(i => !P.has(i)).pop() || 0;
  },
  nbHas = k => (k === 'p' && plE() ? plUok() : nbL(k).length > 0 || nbLast(k) > 0);
const aSet = N => {
  nbPut('a', { L: r.A.order }, { L: N });
  aGo(() => {
    S.aa = N;
    asel = null;
  });
};
// 빌드 구성의 패시브는 원래 저장 방식(불러온 빌드는 S.ed.nx, 추천 빌드는 S.gp)을 그대로 쓴다
function nbCom(L) {
  if (IM) {
    HS.push(snap());
    if (HS.length > 30) HS.shift();
    ES().nx = [...L];
  } else S.gp = { at: {}, ...S.gp, n: [...L] };
  nodes = [...L];
  r.T = { ...r.T, order: [...L] };
  applyGp();
  save();
  shown = nodes.length;
  draw1();
  if (sel) tip(E.N.get(sel));
  paint();
}
function nbBack(k) {
  const L = nbL(k),
    z = L.pop();
  if (k === 'a') {
    const N = z ? aLink(nbInv(r.A.order, z.L)) : aCut(r.A.order, nbLast('a'));
    if (N)
      aGo(() => {
        S.aa = N;
        asel = null;
      });
    return;
  }
  if (!z) {
    const id = nbLast('p');
    if (id) {
      gpSet(id, 0);
      nbL('p').pop();
      info();
    }
    return;
  }
  if (!GM) {
    const c = nbInv(nodes, z.C),
      k9 = gpReach(c, r.T.start);
    nbCom(c.filter(i => k9.has(i)));
    return;
  }
  const g = gpNow();
  let C = nbInv(g.C, z.C),
    A = nbInv(g.A, z.A),
    B = nbInv(g.B, z.B);
  const st = r.T.start,
    kc = gpReach(C, st);
  C = C.filter(i => kc.has(i));
  const ka = gpReach([...C, ...A], st),
    kb = gpReach([...C, ...B], st);
  gpCom(
    C,
    A.filter(i => ka.has(i)),
    B.filter(i => kb.has(i))
  );
}
// 이 레벨의 추천 결과에서 순서대로 더한다. 이미 찍은 것은 그대로 둔다
function nbFill(k) {
  const R = E.make({ ...S, im: undefined, imN: undefined });
  if (k === 'a') {
    let L = [...r.A.order];
    for (const i of R.A.order) {
      const n = aM().get(i);
      if (!n || L.includes(i) || n.t !== 1 || (n.e.wm && aWm(L).length >= E.WMN)) continue;
      const N = aAdd(L, i);
      if (N && aCost(N) <= aMax()) L = N;
    }
    if (L.length === r.A.order.length) {
      say('남은 포인트로 더 채울 추천 노드가 없어요.');
      return;
    }
    aSet(L);
    say('남은 전직 포인트를 추천 노드로 채웠어요.');
    return;
  }
  const g = GM ? gpNow() : { C: nodes, A: [], B: [] },
    m = lvP(S.lv) - Math.max(g.A.length, g.B.length),
    on = new Set(g.C),
    C = [...g.C],
    st = r.T.start,
    no = new Set([...g.A, ...g.B]);
  for (let q = 1; q && C.length < m;) {
    q = 0;
    for (const i of R.T.order) {
      if (C.length >= m) break;
      if (on.has(i) || no.has(i) || !E.N.get(i).a.some(v => v === st || on.has(v))) continue;
      on.add(i);
      C.push(i);
      q = 1;
    }
  }
  if (C.length === g.C.length) {
    say('남은 포인트로 더 채울 추천 노드가 없어요.');
    return;
  }
  const at = { ...S.gp?.at };
  for (const i of C) if (E.N.get(i).t === 3 && at[i] === undefined && r.at[i] === undefined) at[i] = R.at?.[i] ?? gpAb();
  nbPut('p', { C: g.C, A: g.A, B: g.B }, { C, A: g.A, B: g.B });
  if (GM || !IM) S.gp = { ...S.gp, at };
  GM ? gpCom(C, g.A, g.B) : nbCom(C);
  fit();
  paint();
  say('남은 패시브 포인트를 추천 노드로 채웠어요.');
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-nb],[data-nf]');
  if (!b || b.disabled || !r) return;
  say('');
  if (b.dataset.nb) nbBack(b.dataset.nb);
  else later(() => nbFill(b.dataset.nf));
});
// ---- 거래소 검색 (주소만 만들어 새 탭으로 연다)
const TSV = { kr: 'https://poe.kakaogames.com', gl: 'https://www.pathofexile.com' },
  TLG = [
    ['Conquerors of Wraeclast', '정복자들 (현재 리그)'],
    ['HC Conquerors of Wraeclast', '정복자들 하드코어'],
    ['Standard', '스탠다드']
  ];
const TCT = {
  Helmet: 'armour.helmet',
  'Body Armour': 'armour.chest',
  Gloves: 'armour.gloves',
  Boots: 'armour.boots',
  Amulet: 'accessory.amulet',
  Ring: 'accessory.ring',
  Belt: 'accessory.belt',
  Focus: 'armour.focus',
  Quiver: 'armour.quiver',
  Bow: 'weapon.bow',
  Crossbow: 'weapon.crossbow',
  Talisman: 'weapon.talisman',
  Staff: 'weapon.staff',
  'Two Hand Sword': 'weapon.twosword',
  'Two Hand Axe': 'weapon.twoaxe',
  'Two Hand Mace': 'weapon.twomace',
  'One Hand Sword': 'weapon.onesword',
  Spear: 'weapon.spear',
  Flail: 'weapon.flail',
  'One Hand Axe': 'weapon.oneaxe',
  'One Hand Mace': 'weapon.onemace',
  Sceptre: 'weapon.sceptre',
  Wand: 'weapon.wand',
  Dagger: 'weapon.dagger',
  Claw: 'weapon.claw',
  Trap: 'weapon.trap'
};
const tcat = key => {
  const [t, u] = String(key).split('|');
  return t === 'Shield'
    ? u === 'Evasion'
      ? 'armour.buckler'
      : 'armour.shield'
    : t === 'Staff' && u === 'Warstaff'
      ? 'weapon.warstaff'
      : TCT[t];
};
// 거래소 주소는 gzip+base64url 형식(PoB와 같다). 무압축 블록이라 바로 만들 수 있다
function gz64(o) {
  const d = new TextEncoder().encode(JSON.stringify(o));
  let c = -1;
  for (const b of d) {
    c ^= b;
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
  }
  c = ~c >>> 0;
  const n = d.length,
    w = v => [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255],
    u = [31, 139, 8, 0, 0, 0, 0, 0, 0, 255, 1, n & 255, n >> 8, ~n & 255, (~n >> 8) & 255, ...d, ...w(c), ...w(n)];
  let s = '';
  for (const b of u) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_');
}
// 예전에 저장한 '자동'은 '전부'로 본다
const trS = () => {
    const z = { ...trD, ...(S.tr || {}) };
    return z.n === 'auto' ? { ...z, n: 'all' } : z;
  },
  turl = q => `${TSV[trS().s]}/trade2/search/poe2/${encodeURIComponent(trS().l)}/${gz64(q)}`;
const trPr = () => {
  const z = trS();
  return +z.mx > 0 ? { trade_filters: { filters: { price: { max: +z.mx, option: z.cu } } } } : {};
};
// 등급: 고유는 고유, 마법은 마법, 희귀는 희귀로만 찾는다
const TRQ = { u: 'unique', ra: 'rare', mg: 'magic', no: 'normal' },
  trRty = (q, c) => ({
    type_filters: { filters: { ...(c ? { category: { option: c } } : {}), rarity: { option: TRQ[q] || 'nonunique' } } }
  });
const tuq = u => {
    const k = trS().s === 'kr',
      P = trPr();
    return turl({
      status: { option: trS().st },
      filters: { ...trRty('u'), ...P },
      name: (k && u.k) || u.n,
      type: (k && u.bk) || u.b,
      stats: [{ type: 'and', filters: [] }]
    });
  },
  tuA = u =>
    `<a class="lk" target="_blank" rel="noopener noreferrer" href="${esc(tuq(u))}" aria-label="${esc(gn(u))} 거래소에서 찾기">거래소</a>`;
// 희귀와 마법: 베이스와 옵션을 넣은 검색 주소. 시뮬레이션이면 지금 넣은 옵션, 추천 장비 카드(sim 없음)면 추천 옵션
// 위쪽 버튼(h)은 지금 카드에 보이는 아이템을 그대로 찾는다: 고유는 이름, 나머지는 붙어 있는 옵션(고정 옵션과 룬은 뺀다)
function trL(s, sim) {
  const z = S.ri?.[s.id];
  if (sim === 'h' && !(RB && RB.slot === s.id) && s.cu && z && !WU[s.id]) {
    const I = new Set((AF.I[z.b] || []).map(tkey));
    return { base: z.b, L: z.l.filter(l => !I.delete(tkey(l))), C: z.cl, q: magZ(z) ? 'mg' : 'ra' };
  }
  if (sim && RB && RB.slot === s.id)
    return { base: RB.b, L: RB.L.filter(q => q.ty !== 'I').flatMap(q => q.l), C: RB.c === 'o' && RB.cl ? RB.cl.l : [], q: RB.L.every(q => q.ty === 'I') ? 'no' : magZ(rbZ()) ? 'mg' : 'ra' };
  if (sim === 'h') {
    const u = uOf(s),
      im = u ? null : imOf(s, u);
    if (u) return { u };
    if (im && im.rar !== 'NONE')
      return { base: im.base, L: im.lines.filter((l, i) => !/^[IRC]$/.test(im.inf?.[i]?.g || '')), q: rqS(s, u) };
  }
  const o = s.og || s,
    c = o.im && !o.im0 ? o.rec : { base: o.base, mods: o.mods };
  return { base: c.base?.[0], L: (o.im && !o.im0 ? c.mods : o.mods).map(m => m[0]), q: 'ra' };
}
function trRare(s, sim, s2) {
  const { base, L, C, u, q } = trL(s, sim);
  if (u) return tuq(u);
  const H = new Map(),
    put = gs => {
      for (const g of gs)
        g[2][g[2].length - 1][1].forEach((l, i) => {
          const k = tkey(l);
          if (g[3][i] && (!H.has(k) || (g[2][0][1].length === 1 && !H.get(k)[1]))) H.set(k, [g[3][i], g[2][0][1].length === 1]);
        });
    };
  put(affs(base).map(a => AF.G[a.i]));
  for (const g of AF.G)
    if (g[4] !== 4)
      g[2][0][1].forEach((l, i) => {
        const k = tkey(l);
        if (g[3][i] && !H.has(k)) H.set(k, [g[3][i], 1]);
      });
  // 같은 옵션이 두 줄이면 합쳐서 찾고, 수치 기준과 개수는 거래소 설정을 따른다
  const R = new Map(),
    off = new Set(sim ? S.trx?.[trxK(s.id, s2 || (RB && RB.slot === s.id && RB.set === 2))] : []);
  for (const l of L.filter(l => !off.has(tkey(l)))) {
    const h = H.get(tkey(l))?.[0];
    if (!h) continue;
    const ns = (l.replace(/\((-?[\d.]+)-(-?[\d.]+)\)/g, (m, a, b) => (+a + +b) / 2).match(/\d+(?:\.\d+)?/g) || []).map(Number),
      v = /reduced|less/.test(l) || !ns.length ? 0 : /^adds/i.test(l) && ns.length > 1 ? (ns[0] + ns[1]) / 2 : ns[0];
    R.set(h, (R.get(h) || 0) + v);
  }
  const Z = trS(),
    pc = Z.p / 100,
    F = [...R]
      .map(([h, v]) => ({
        id: /\D/.test(h) ? h : `explicit.stat_${h}`,
        ...(v ? { value: { min: v < 10 ? Math.max(1, Math.floor(v * pc)) : Math.round(v * pc) } } : {})
      }))
      .concat(
        (C || [])
          .map(l => AF.G[affs(base, 1).find(a => tkey(a.top[1][0]) === tkey(l))?.i]?.[3]?.[0])
          .filter(Boolean)
          .map(id => ({ id }))
      ),
    m = F.length,
    n = Math.max(1, Math.min(m, Z.n === 'all' ? m : /^m/.test(Z.n) ? m - +Z.n[1] : +Z.n)),
    K = KOI.B[base],
    key = K ? K[1] : rkey(s.og || s).key;
  const su = key.split('|')[1] || '',
    D3 = { Armour: 'ar', Evasion: 'ev', 'Energy Shield': 'es' },
    df =
      !Z.base && /^(Helmet|Body|Gloves|Boots|Shield)/.test(key)
        ? su
            .split('/')
            .map(k => D3[k])
            .filter(Boolean)
        : [];
  return turl({
    status: { option: Z.st },
    ...(K && Z.base ? { type: trS().s === 'kr' && /[가-힣]/.test(K[0]) ? K[0] : base } : {}),
    stats: [n < F.length ? { type: 'count', value: { min: n }, filters: F } : { type: 'and', filters: F }],
    filters: {
      ...trRty(q, tcat(key)),
      ...(df.length ? { equipment_filters: { filters: Object.fromEntries(df.map(k => [k, { min: 1 }])) } } : {}),
      ...(Z.lv ? { req_filters: { filters: { lvl: { max: S.lv } } } } : {}),
      ...trPr()
    }
  });
}
// 체크를 저장하는 이름: 세트 2 무기는 세트 1과 따로 기억한다
const trxK = (id, s2) => (s2 ? `${id}#2` : id);
// s2: 세트 2 무기는 누를 때 다시 만들지 않고 그릴 때의 주소를 쓴다
const trBtn = (s, sim, s2) =>
  `<a class="btn" target="_blank" rel="noopener noreferrer"${s2 ? '' : ` data-tg="${esc(s.id)}"`}${sim ? ` data-ts="${sim}"` : ''} href="${esc(trRare(s, sim, s2))}">거래소</a>`;
const trOpt = (L, v) =>
  L.map(([a, b]) => `<option value="${esc(a)}"${String(a) === String(v) ? ' selected' : ''}>${esc(b)}</option>`).join('');
// 거래소 설정 창
const trD = { s: 'kr', l: TLG[0][0], n: 'all', p: 80, base: 1, lv: 0, st: 'securable', mx: '', cu: 'exalted' };
const trN = () => [
    ['all', '전부'],
    ['m1', '1개까지 빠져도 됨'],
    ['m2', '2개까지 빠져도 됨'],
    ...[1, 2, 3, 4, 5].map(n => [n, `${n}개 이상`])
  ],
  trSV = [
    ['kr', '카카오'],
    ['gl', '글로벌']
  ];
const trOk = s => {
  if (uOf(s) || (s.im && s.im.rar !== 'NONE')) return true;
  const o = s.og || s,
    c = o.im && !o.im0 ? o.rec : o;
  return !!(c && c.base && c.base[0]) || !!(RB && RB.slot === s.id);
};
const trSet = (s, s2) => {
  const z = trS(),
    q = (f, n, L) => `<label>${n}<select data-tf="${f}">${trOpt(L, z[f])}</select></label>`;
  return `<span class="trs">${trOk(s) ? trBtn(s, 'h', s2) : ''}${q('s', '서버', trSV)}${q('l', '리그', TLG)}${q('n', '옵션 개수', trN())}</span>`;
};
function trDlg() {
  const z = trS(),
    sel = (f, n, L, sub) =>
      `<label class="tsf"><span><b>${n}</b>${sub ? `<small>${sub}</small>` : ''}</span><select data-tf="${f}">${trOpt(L, z[f])}</select></label>`,
    chk = (f, n, sub) =>
      `<label class="tsf"><span><b>${n}</b><small>${sub}</small></span><input type="checkbox" data-tf="${f}"${z[f] ? ' checked' : ''}></label>`;
  $('tsb').innerHTML = `<h3>어디서 찾을까요</h3>${sel('s', '서버', trSV)}${sel('l', '리그', TLG)}${sel('st', '구매 방식', [
    ['securable', '즉시 구매만'],
    ['available', '즉시 구매 + 직접 거래'],
    ['online', '직접 거래 (접속 중)'],
    ['any', '전부']
  ])}<div class="tsf"><span><b>최대 가격</b><small>비워 두면 제한이 없어요</small></span><span class="tsp"><input type="number" min="0" step="any" data-tf="mx" value="${esc(z.mx)}" placeholder="제한 없음" aria-label="최대 가격"><select data-tf="cu" aria-label="화폐">${trOpt(
    [
      ['exalted', '엑잘티드 오브'],
      ['divine', '디바인 오브'],
      ['chaos', '카오스 오브']
    ],
    z.cu
  )}</select></span></div>
  <h3>희귀 장비 조건</h3>${sel('n', '최소 일치 옵션', trN(), '넣은 옵션보다 많으면 전부로 찾아요')}${sel(
    'p',
    '옵션 수치',
    [100, 90, 80, 70, 60, 50].map(p => [p, `넣은 값의 ${p}% 이상`])
  )}${chk('base', '같은 베이스만', '끄면 방어 종류가 같은 다른 베이스도 찾아요')}${chk('lv', '내가 낄 수 있는 레벨만', `목표 레벨 ${S.lv} 이하만 찾아요`)}`;
}
$('trb').onclick = () => {
  trDlg();
  $('tsd').showModal();
};
$('tsx').onclick = () => $('tsd').close();
$('tsr').onclick = () => {
  S.tr = {};
  save();
  trDlg();
  if (r) rbUp();
};
// 누르는 순간의 수치로 주소를 새로 만든다
for (const t of ['pointerdown', 'focusin', 'click'])
  document.addEventListener(
    t,
    e => {
      const a = e.target.closest?.('[data-tg]');
      if (a && AF)
        a.href = trRare(
          r.E.find(s => s.id === a.dataset.tg),
          a.dataset.ts
        );
    },
    true
  );
document.addEventListener('change', e => {
  const t = e.target,
    f = t.dataset?.tf;
  if (!f) return;
  S.tr = { ...trS(), [f]: t.type === 'checkbox' ? +t.checked : t.value };
  save();
  if (r) rbUp(t.closest('.trs') ? `.trs [data-tf="${f}"]` : '');
});
// 카드의 접두·접미 체크: 끈 옵션은 위쪽 거래소 버튼의 검색에서 뺀다
document.addEventListener('change', e => {
  const t = e.target,
    k = t.dataset?.trx;
  if (k === undefined) return;
  const id = t.dataset.s,
    L = (S.trx?.[id] || []).filter(x => x !== k);
  S.trx = { ...S.trx, [id]: t.checked ? L : [...L, k] };
  save();
  if (r) rbUp(`[data-trx="${CSS.escape(k)}"]`);
});
// ---- 전직 판 확대·축소·이동
let av = { z: 1, x: 0, y: 0, k: '' };
const avB = () => $('t-asc').querySelector('.board'),
  avV = () => {
    const g = avB()?.querySelector('svg');
    if (!g) return;
    const [w, h] = av.d,
      W1 = w / av.z,
      H1 = h / av.z;
    av.x = Math.max(-W1 * 0.6, Math.min(w - W1 * 0.4, av.x));
    av.y = Math.max(-H1 * 0.6, Math.min(h - H1 * 0.4, av.y));
    g.setAttribute('viewBox', `${av.x} ${av.y} ${W1} ${H1}`);
    avB().style.touchAction = av.z > 1.01 ? 'none' : 'pan-y';
  };
function avInit(w, h) {
  const k = S.asc + w;
  if (av.k !== k) av = { z: 1, x: 0, y: 0, k };
  av.d = [w, h];
  avV();
}
const avP = e => {
    const g = avB().querySelector('svg'),
      p = new DOMPoint(e.clientX, e.clientY).matrixTransform(g.getScreenCTM().inverse());
    return [p.x, p.y];
  },
  avZ = (f, p) => {
    const z = Math.max(0.6, Math.min(5, av.z * f));
    p = p || [av.x + av.d[0] / av.z / 2, av.y + av.d[1] / av.z / 2];
    const q = av.z / z;
    av.x = p[0] - (p[0] - av.x) * q;
    av.y = p[1] - (p[1] - av.y) * q;
    av.z = z;
    avV();
  };
{
  const T0 = $('t-asc'),
    P = new Map();
  let mv = 0,
    pd = 0;
  T0.addEventListener(
    'wheel',
    e => {
      if (!e.target.closest('.board')) return;
      e.preventDefault();
      avZ(e.deltaY < 0 ? 1.18 : 1 / 1.18, avP(e));
    },
    { passive: false }
  );
  T0.addEventListener('pointerdown', e => {
    if (!e.target.closest('.board svg')) return;
    P.set(e.pointerId, [e.clientX, e.clientY]);
    if (P.size === 1) mv = 0;
    pd = 0;
  });
  addEventListener('pointermove', e => {
    const o = P.get(e.pointerId);
    if (!o || !avB()) return;
    if (P.size === 1) {
      mv += Math.abs(e.clientX - o[0]) + Math.abs(e.clientY - o[1]);
      if (mv > 5 && (e.pointerType === 'mouse' || av.z > 1.01)) {
        const s = avB().querySelector('svg').getScreenCTM().a;
        av.x -= (e.clientX - o[0]) / s;
        av.y -= (e.clientY - o[1]) / s;
        avV();
        avB().classList.add('drag');
      }
      P.set(e.pointerId, [e.clientX, e.clientY]);
    } else {
      P.set(e.pointerId, [e.clientX, e.clientY]);
      const [a, b] = [...P.values()],
        d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (pd) avZ(d / pd, avP({ clientX: (a[0] + b[0]) / 2, clientY: (a[1] + b[1]) / 2 }));
      pd = d;
      mv = 99;
    }
  });
  for (const t of ['pointerup', 'pointercancel'])
    addEventListener(t, e => {
      P.delete(e.pointerId);
      pd = 0;
      avB()?.classList.remove('drag');
    });
  T0.addEventListener(
    'click',
    e => {
      if (mv > 5 && e.target.closest('.board svg')) {
        e.stopPropagation();
        mv = 0;
        return;
      }
      const b = e.target.closest('[data-az]');
      if (b) {
        if (+b.dataset.az) avZ(+b.dataset.az);
        else {
          av.z = 1;
          av.x = av.y = 0;
          avV();
        }
      }
    },
    true
  );
}
// ---- 계정 이름으로 캐릭터 찾기 (poe.ninja 화면을 연다)
{
  const f = $('acn'),
    go = $('acg'),
    up = () => {
      const m = f.value
        .trim()
        .replace(/\s*#\s*/, '#')
        .match(/^(.+)[#-](\d{3,6})$/);
      if (m) {
        go.href = `https://poe.ninja/ko/poe2/profile/${encodeURIComponent(m[1])}-${m[2]}`;
        go.classList.add('on');
        go.removeAttribute('aria-disabled');
        $('ace').textContent = '';
      } else {
        go.removeAttribute('href');
        go.classList.remove('on');
        go.setAttribute('aria-disabled', 'true');
      }
      return !!m;
    };
  try {
    f.value = localStorage.getItem('poe2acc') || '';
  } catch (e) {}
  up();
  f.addEventListener('input', up);
  f.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      e.preventDefault();
      go.click();
    }
  });
  go.addEventListener('click', e => {
    if (!up()) {
      e.preventDefault();
      $('ace').textContent = '닉네임 뒤의 #숫자까지 넣으세요. 예: 닉네임#1234';
      f.focus();
      return;
    }
    try {
      localStorage.setItem('poe2acc', f.value.trim());
    } catch (x) {}
  });
}
// ---- 장비가 주는 스킬의 1회 피해 (DPS 탭)
function noBox(dead) {
  const L = r.E.flatMap(s => {
    const u = WU[s.id];
    if (!u) return [];
    const F = E.effects(u);
    return F.filter(f => f.gs).map(g => {
      const me = IM?.gs?.[g.gs],
        h = K.granted(r, g.gs, { boss: S.boss, q: S.q, uni: WU }, nodes, me);
      if (!h) return { u, n: T(D.GS[g.gs].k, g.gs), no: 1 };
      const tr = F.find(f => f.ty === 'trig');
      return { u, g: g.gs, n: T(D.GS[g.gs].k, g.gs), h, me, t: tr ? uv(s, u, tr.i) : '' };
    });
  }).filter(Boolean);
  if (!L.length && !dead.length) return '';
  return rP(
    'DPS 제외 항목',
    '제외 사유',
    `${L.map(z => (z.no ? rR(esc(z.n), '계산 안 함', `${esc(gn(z.u))}. 직접 때리는 피해가 없거나 상황에 따라 달라요`) : `<div class="zrr"><span class="gr">${esc(z.n)}<small>${esc(gn(z.u))}, 젬 ${z.h.glv}레벨${z.h.cd ? `, 재사용 대기시간 ${z.h.cd}초` : ''}</small>${z.t ? `<small>${esc(z.t)}</small>` : ''}${z.me && z.me.sup.length ? `<small>보조 젬: ${z.me.sup.map(s => esc(gn(s))).join(', ')}</small>` : ''}</span><span class="zrsv"><b>1회 ${fm(z.h.hit * z.h.sl)}</b><small>조건 충족 시 ${fm(z.h.b * z.h.sl)}</small></span></div>`)).join('')}${L.length ? '<p class="dim">장비가 주는 스킬은 몇 번 나가는지가 전투마다 달라서 더하지 않았어요.</p>' : ''}${dead.map(noRow).join('')}`
  );
}

// DPS 계산 제외 보조 젬 한 줄: 효과 설명(PoE2DB), 조건부 효과는 적용/미적용 스위치와 DPS 변화
let noWait = 0;
const noRow = z => {
  const o = skOk() && skOf(z.s.n),
    K9 = supK(z.s.n);
  if (!skOk() && !noWait) noWait = skLoad().then(ok => ok && draw1());
  const R = K9.map(k => {
    const on = cnOn(k),
      d = cnGain(k, on);
    return `<div class="noxs"><button class="btn zrsw${on ? ' on' : ''}" data-cn="${esc(k)}" aria-pressed="${on}">${on ? '적용' : '미적용'}</button><small>${esc(CNL[k]?.[0] || '조건부 효과')}</small><b class="${d >= 0.0005 ? 'up' : 'dim'}">${d >= 0.0005 ? `DPS ${spc(d)}` : 'DPS 변화 없음'}</b></div>`;
  }).join('');
  return `<div class="zrr nox"><span class="gr"><b>${esc(gn(z.s))}</b><small>${esc(gn(r.P.g))}에 장착</small>${o?.t?.length ? `<span class="noxt">${o.t.map(esc).join(' · ')}</span>` : ''}${o ? `${o.d.map(t => `<p>${esc(t)}</p>`).join('')}${(o.m || []).map(t => `<small>· ${esc(t)}</small>`).join('')}` : `<small>${esc(z.s.d || '')}</small>`}</span><span class="noxv">${R || '<b class="sg u">DPS 미반영</b><small>DPS 계산에 넣지 않는 효과예요</small>'}</span></div>`;
};
// ---- 켜 둘 조건
const CNL = {
  rage: ['격노 최대', '격노를 최대로 유지'],
  hs: ['적 강력 기절', '강력 기절 상태의 적'],
  ail: ['적 상태 이상', '점화, 냉각, 감전, 출혈 등에 걸린 적'],
  crit: ['최근 치명타', '최근 치명타나 치명타 관련 조건'],
  cry: ['함성·강화 공격', '함성을 쓴 뒤, 강화된 공격'],
  ban: ['깃발 설치', '전쟁 깃발을 꽂아 둔 상태'],
  flk: ['플라스크 사용', '최근 8초 안에 플라스크를 쓴 상태'],
  chm: ['호신부 발동', '호신부 효과가 걸린 상태'],
  curse: ['저주·징표·고사', '적에게 저주, 징표, 고사가 걸린 상태'],
  etc: ['그 밖의 조건', '최근 처치, 근접한 적, 버프 등']
};
// 옵션 문구들을 같은 것끼리 더해 우리말 줄로. L: [영어 문구, 개수 배율]
const cnSum = L => {
  const M = new Map();
  for (const t of L) {
    const pc = t.match(/\d+(?:\.\d+)?%/g) || [],
      nu = t.match(/\d+(?:\.\d+)?/g) || [],
      m = pc.length === 1 ? [pc[0].slice(0, -1)] : !pc.length && nu.length === 1 ? [nu[0]] : null,
      u9 = pc.length ? '%' : '',
      k = m ? t.replace(m[0] + u9, '#' + u9) : t,
      o = M.get(k) || { t, n: m ? m[0] + u9 : null, u: u9, v: 0, x: 0 };
    o.v += m ? +m[0] : 0;
    o.x++;
    M.set(k, o);
  }
  return [...M.values()].map(o => {
    const z = D.S.find(q => q[0] === o.t),
      ko = S.lang === 'en' ? o.t : (z && z[1]) || IP.ko(o.t) || o.t;
    return o.n !== null && o.x > 1 && ko.split(o.n).length === 2
      ? ko.replace(o.n, +o.v.toFixed(1) + o.u)
      : ko + (o.x > 1 ? ` ×${o.x}` : '');
  });
};
// 문구가 없는 효과(보조 젬, 버프)는 계산에 쓰는 수치로 적는다
const cnMod = m => {
  const v = +m.v.toFixed(1),
    e = m.t && m.t.length === 1 ? ek(m.t[0]) + ' ' : '';
  return m.k === 'more'
    ? `${e}피해 ${v}% 증폭`
    : m.k === 'inc'
      ? `${e}피해 ${v}% 증가`
      : m.k === 'gain'
        ? m.mg
          ? `마나 ${m.mg}당 피해의 ${v}%를 추가 ${e}피해로 획득`
          : `피해의 ${v}%를 추가 ${e}피해로 획득`
        : m.k === 'spd'
          ? `${r.P.k.attack ? '공격' : '시전'} 속도 ${v}% 증가`
          : m.k === 'acci'
            ? `정확도 ${v}% 증가`
            : m.k === 'cc'
              ? `치명타 확률 ${v}% 증가`
              : m.k === 'rsrc'
                ? '격노 획득'
                : '';
};
const cnSrc = (n, id) =>
  n === '패시브'
    ? '패시브'
    : n === '전직'
      ? '전직'
      : n === '주얼'
        ? '주얼'
        : fxN(n, id)
          ? fxN(n, id)
          : n === '장비'
            ? sn(r.E.find(e => e.id === id))
            : n === '보조 젬'
              ? gn(r.U.main.find(z => z.s.n === id).s)
              : gn(D.G.find(g => g.n === id) || { n: id });
// 이름, 수치, 그리고 언제 걸리는지 설명 한 줄. 전직 노드는 노드에 적힌 문구를 그대로 쓴다
const cnRow = (s, t) => {
  if (s.n === '전직' && !SKN[s.id]) {
    const n = E.AN[S.asc].get(s.id),
      p = r.A.pick(s.id);
    return `<b>${esc(nm(n))}</b><small>${(p !== null ? n.e.o[p][1] : n.s).map(z => esc(st(z))).join('<br>')}</small>`;
  }
  const sp = s.n === '보조 젬' && r.U.main.find(z => z.s.n === s.id),
    g = s.n === '버프' && D.G.find(q => q.n === s.id),
    d = sp ? (S.lang === 'en' ? sp.s.d : TIPS && TIPS.P[s.id]) : g ? (S.lang === 'en' ? g.d : TIPS && TIPS.G[s.id]) : '';
  return `<b>${esc(SKN[s.id] ? T(SKN[s.id], s.id) : cnSrc(s.n, s.id))}</b>: ${esc(t.join(', '))}${d ? `<small>${esc(d)}</small>` : ''}`;
};
// 보조 젬에 붙은 조건부 효과의 스위치 키, 켜짐 여부, 켜고 끌 때 DPS 변화
const supK = n => {
  const x = rCx().x,
    s = x && x.S.find(q => q.n === '보조 젬' && q.id === n);
  return s ? [...new Set(s.L.filter(m => m.c).map(m => (!m.g || m.g === 'etc' ? m.xk : m.g)))].filter(k => k && k !== 'boss' && k !== 'curse') : [];
};
// DPS 계산 제외 탭에서 켠 뒤에도 남길 보조 젬: 효과가 전부 조건부이고 그 조건을 켜 둠
const supC = n => {
  const x = rCx().x,
    s = x && x.S.find(q => q.n === '보조 젬' && q.id === n);
  return !!s && supK(n).some(cnOn) && !s.L.some(m => !m.c);
};
const cnOn = k => !!(S.cn || {})[k] || (k.startsWith('x:') && !!(S.cn || {}).etc);
const cnGain = (k, on) => {
  const c = rCx(),
    cur = c.x.a.dps,
    o = K.ON[k],
    e = K.ON.etc;
  if (on) delete K.ON[k];
  else K.ON[k] = 1;
  if (on && k.startsWith('x:')) delete K.ON.etc;
  const x = K.calc(c.q, { boss: S.boss, q: S.q, uni: c.u, part }, c.L),
    v = x ? x.a.dps : 0;
  if (o) K.ON[k] = o;
  else delete K.ON[k];
  if (e) K.ON.etc = e;
  return on ? cur / Math.max(1, v) - 1 : v / Math.max(1, cur) - 1;
};
// 내 캐릭터에 있는 조건부 효과를 조건마다 한 줄로. 켰을 때 오르는 DPS와 스위치
function cnBox() {
  if (!X) return '';
  const c = rCx(),
    A = new Map(),
    cn = S.cn || {};
  for (const s of c.x.S)
    for (const m of s.L)
      if (m.c) {
        const g = m.g || 'etc',
          k = g === 'etc' ? m.xk : g,
          o = A.get(k) || { k, g, T: [], M: [], F: new Set() };
        if (m.tx) {
          const u = m.tx + '|' + s.n + s.id;
          if (!o.F.has(u)) {
            o.F.add(u);
            o.T.push(m.tx);
          }
        } else {
          const t = cnMod(m);
          if (t) o.M.push([s, t]);
        }
        (o.src ??= new Map()).set(s.n === '패시브' ? 'p' : s.n + s.id, s);
        A.set(k, o);
      }
  for (const k in cn) if (cn[k] && CNL[k] && k !== 'etc' && k !== 'curse' && !A.has(k)) A.set(k, { k, g: k, T: [], M: [], src: new Map() });
  if (!A.size) return '';
  const cur = c.x.a.dps,
    run = (k, v) => {
      const o = K.ON[k],
        e = K.ON.etc;
      if (v) K.ON[k] = 1;
      else delete K.ON[k];
      const x = K.calc(c.q, { boss: S.boss, q: S.q, uni: c.u, part }, c.L);
      if (o) K.ON[k] = o;
      else delete K.ON[k];
      if (e) K.ON.etc = e;
      return x ? x.a.dps : 0;
    };
  const R = [...A.values()]
    .map(o => {
      const auto = o.g === 'curse' || (o.g === 'boss' && S.boss > 0),
        on = !!cn[o.k] || (o.g === 'etc' && !!cn.etc),
        d = auto || o.g === 'boss' ? 0 : on ? cur / Math.max(1, run(o.k, 0)) - 1 : run(o.k, 1) / Math.max(1, cur) - 1,
        inc = !on && !auto && Math.abs(d) < 0.0005,
        by = {};
      for (const [s, t] of o.M) (by[s.n + s.id] ??= [s, []])[1].push(t);
      const L = [...cnSum(o.T).map(esc), ...Object.values(by).map(([s, t]) => cnRow(s, t))],
        src = [
          ...new Set(
            [...o.src.values()].map(s =>
              by[s.n + s.id] ? (s.n === '보조 젬' ? '보조 젬' : s.n === '버프' ? '스킬 젬' : '전직') : cnSrc(s.n, s.id)
            )
          )
        ].join(', ');
      return {
        o,
        on,
        auto,
        inc,
        d,
        h: `<tr><td>${CNL[o.g] && o.g !== 'etc' ? `<b class="cnh">${CNL[o.g][0]}</b>` : o.g === 'boss' ? '<b class="cnh">희귀·고유 적</b>' : ''}${L.map(t => `<div>${t}</div>`).join('') || `<div>${CNL[o.g]?.[1] || ''}</div>`}</td><td>${esc(src) || '-'}</td><td>${auto || inc ? '' : `<b class="up">${spc(d)}</b>`}</td><td>${auto ? '<span class="dim">상시 적용</span>' : inc ? `<span class="dim">${IM?.cfg ? 'PoB에서 켬' : '변화 없음'}</span>` : o.g === 'boss' ? '<span class="dim">보스 상대만</span>' : `<button class="btn zrsw${on ? ' on' : ''}" data-cn="${esc(o.k)}" aria-pressed="${on}">${on ? '켜짐' : '켜기'}</button>`}</td></tr>`
      };
    })
    .sort((a, b) => a.auto - b.auto || a.inc - b.inc || b.d - a.d);
  return rP(
    '상시 적용 조건',
    '적용 시 DPS',
    `<table class="cnt"><tr><th>조건부 효과</th><th>출처</th><th>DPS 증가</th><th></th></tr>${R.map(z => z.h).join('')}</table><p class="dim">전투 중 늘 채우고 있는 조건만 켜세요. 켜면 예상 DPS와 추천에 바로 들어가요.</p>`
  );
}
const phBox = () => {
  const n = X && X.a.sg;
  if (!(n > 1)) return '';
  const O = [...new Set([1, Math.ceil(n / 4), Math.ceil(n / 2), Math.ceil(n * 0.75), n])],
    v = Math.min(S.ph || 1, n);
  return `<label>동시 적중 수<select id="d-ph">${opts(
    O.map(k => [
      k,
      k === n ? `${n}발 전부 (붙어서 쏠 때)` : k === 1 ? '1발 (기본, PoB와 같음)' : k === Math.ceil(n / 2) ? `${k}발 (절반)` : `${k}발`
    ]),
    O.includes(v) ? v : O[0]
  )}</select></label>`;
};
document.addEventListener('change', e => {
  if (e.target.id !== 'd-ph') return;
  S.ph = +e.target.value;
  save();
  draw1();
  $('d-ph')?.focus();
});
// 호신부와 플라스크의 이름
const fxN = (n, id) =>
  /^(Charm|Flask)$/.test(n) ? (n === 'Charm' ? ((c, u) => (u ? gn(u) : chNm(c)))(chAt(id), chU(chAt(id)?.u)) : fxFn(id)) : '';
const fxFn = k => {
  const u = fxFu(k);
  return u ? gn(u) : '플라스크';
};
const fxFu = k => {
  const c = S.fl?.[k],
    q = IM?.slots?.['Flask ' + k];
  if (c === 0) return null;
  const n = c ? c.u : q && (q.u?.n || (q.uq ? q.name : ''));
  return (n && (D.U.find(u => u.n === n && !u.alt) || D.U.find(u => u.n === n))) || null;
};
// 끼운 호신부와 고유 플라스크를 계산에 넘긴다(PoB처럼 켜 둔 칸은 효과가 늘 걸린 것으로 본다). 열린 칸 수를 넘는 호신부는 뺀다
const fxUp = () => {
  const L = [],
    ln = (im, u) => (im ? im.lines : u ? u.m.map(i => D.S[i][0]) : []),
    no = [...nodes.map(i => E.N.get(i)), ...r.A.order.map(i => E.AN[S.asc].get(i))].some(z =>
      z?.s?.some(i => /^(?:Cannot use Charms|Charms cannot be Used)$/i.test(D.S[Array.isArray(i) ? i[0] : i]?.[0] || ''))
    );
  let n = 0;
  if (!no)
    for (let k = 1; k <= chN(); k++) {
      const c = chAt(k);
      if (!c) continue;
      n++;
      if (IM?.off?.includes('Charm ' + k)) continue;
      const b = chB(c.u ? chU(c.u)?.b : c.b);
      L.push({ n: 'Charm', id: k, L: ln(c.im, c.u && chU(c.u)), ef: b ? [b[5]] : [] });
    }
  for (const k of [1, 2]) {
    const u = fxFu(k),
      c = S.fl?.[k];
    if (u && !IM?.off?.includes('Flask ' + k)) L.push({ n: 'Flask', id: k, L: ln(c ? c.im : IM?.slots?.['Flask ' + k], u), b: u.b, q: (c ? c.im : IM?.slots?.['Flask ' + k])?.qual || 0 });
  }
  r.fx = L;
  r.nch = !n;
  r.fla = [1, 2].filter(k => (S.fl?.[k] || IM?.slots?.['Flask ' + k]) && !IM?.off?.includes('Flask ' + k)).length;
};
const cnSync = () => {
  if (S.cn && typeof S.cn !== 'object') delete S.cn;
  // 예전에 따로 켜 둔 플라스크, 호신부 조건은 새 묶음으로 옮긴다
  for (const k in S.cn || {})
    if (/^x:.*(used an? (life |mana )?flask|active charm)/.test(k) && S.cn[k]) {
      S.cn = { ...S.cn, [/charm/.test(k) ? 'chm' : 'flk']: 1 };
      delete S.cn[k];
    }
  for (const k in K.ON) delete K.ON[k];
  for (const k in S.cn || {}) if (S.cn[k]) K.ON[k] = 1;
  K.ON.ph = S.ph || 0;
  K.ON.cf = IM && IM.cfg && Object.keys(IM.cfg).length ? IM.cfg : null;
};
// ---- 결과 탭(점검, DPS, 생존) 공통 조각
let DFN = null;
const defOf = () => DFN(r, nodes, WU, RSV && RSV[0]);
// 지금 계산하는 세트의 빌드
const rCx = () =>
    WS && WS.x && rset() === 2
      ? { q: WS.q, L: WS.L, u: WS.uni, s: RSV[1] || RSV[0], x: WS.x }
      : { q: r, L: nodes, u: WU, s: RSV && RSV[0], x: X },
  rDf = () => {
    const c = rCx();
    return DFN(c.q, c.L, c.u, c.s);
  };
const rP = (h, s, b, c = '') =>
    `<section class="zrp${c}"><div class="zrh"><h3>${h}</h3>${s ? `<small>${s}</small>` : ''}</div><div class="zrb">${b}</div></section>`,
  rR = (n, v, s = '', c = '') =>
    `<div class="zrr"><span class="gr">${n}${s ? `<small>${s}</small>` : ''}</span><b class="${c}">${v}</b></div>`,
  rBar = (w, c, x = '') => `<i class="zrbar"${x}><i style="width:${Math.max(0, Math.min(100, w))}%;background:${c}"></i></i>`,
  rBig = (t, v, c = '', s = '') => `<div><small>${t}</small><b class="${c}">${v}</b>${s ? `<small>${s}</small>` : ''}</div>`;
const REL = ['화염', '냉기', '번개', '카오스'],
  RCL = () => [EC.fire, EC.cold, EC.lightning, EC.chaos],
  hv = v => (v === Infinity ? '면역' : fm(Math.round(v)));
const hits = d =>
  [
    ['물리', d.ph, '#dce2ea', d.dr > 0.005 ? `방어도로 ${Math.round(d.dr * 100)}% 감소` : '방어도 없음'],
    ...REL.map((n, i) => [n, i < 3 ? d.hit[i] : d.ch, RCL()[i], i === 3 && d.ch === Infinity ? '카오스 면역' : `저항 ${d.res[i]}%`])
  ].sort((a, b) => a[1] - b[1]);
const resBars = d => {
  const c = rCx().s;
  if (!c) return '';
  return REL.map((n, i) => {
    const cap = c.cap[i],
      v = c.v[i],
      g = i === 3 && c.imm ? 0 : cap - v;
    return `<div class="zrr"><span class="zrn">${n}</span>${rBar((v / cap) * 100, RCL()[i])}<b class="zrv">${v}%</b><b class="zrg ${g > 0 ? 'dn' : 'up'}">${g > 0 ? `${g}% 부족` : i === 3 && c.imm ? '면역' : '최대'}</b></div>`;
  }).join('');
};
// 주력 스킬을 쓸 때 드는 것
function costRows(d) {
  const x = rCx().x,
    c = x && d.cost(x.a.glv);
  if (!c) return '';
  const P = r.P,
    g = P.g,
    bolt = !!D.BC[g.n],
    own = !P.minion && !P.k.totem && !bolt && !g.st.some(t => /Trap|Grenade|Mine/.test(t)),
    once = c.ps ? '' : bolt ? '한 번 장전' : P.minion ? '한 번 소환' : P.k.totem ? '한 번 설치' : '1회',
    rt = v => fm(v * (c.ps ? 1 : x.a.rate));
  let h = '';
  if (c.life > 0)
    h +=
      c.ps || own
        ? rR('초당 생명력 소모', rt(c.life), `${c.ps ? '쓰는 동안 계속 들어요' : `${once} ${fm(c.life)}`}`, 'dn')
        : rR('생명력 소모', fm(c.life), once);
  if (c.mana > 0)
    h +=
      c.ps || own
        ? rR(
            '초당 마나 소모',
            rt(c.mana),
            c.ps
              ? '쓰는 동안 계속 들어요'
              : `${once} ${fm(c.mana)}${d.mana ? `. 가득 찬 마나로 ${Math.floor(d.mana / c.mana)}번 (재생 빼고)` : ''}`
          )
        : rR('마나 소모', fm(c.mana), once);
  if (c.life > 0 || d.rg) {
    const lo = c.life > 0 && own && d.rg < c.life * (c.ps ? 1 : x.a.rate);
    h += rR(
      d.zo ? '초당 보호막 재생' : '초당 생명력 재생',
      +d.rg.toFixed(1),
      lo ? '소모가 더 커요. 흡수나 플라스크로 메워야 해요' : '',
      lo || d.rg < 0 ? 'dn' : ''
    );
  }
  return h;
}
// 스킬마다 한 번 쓸 때 드는 자원과 초당 소모
function costTab() {
  const c = rCx(),
    x = c.x,
    d = rDf(),
    q = c.q;
  if (!x) return '';
  const P = q.P,
    o = { boss: S.boss, q: S.q, uni: c.u, part },
    lp = K.lvPlus(q, o, c.L),
    l0 = Math.max(1, K.GL.filter(v => v <= q.o.lv).length),
    seen = new Set([P.g.n]),
    n1 = v => (v >= 100 ? fm(Math.round(v)) : String(+v.toFixed(1))),
    no = '<span class="no">-</span>';
  const Z = [
    { g: P.g, m: 1, l: x.a.glv, u: q.U.main },
    ...[...q.F, ...q.S.use]
      .filter(z => !z.off && !inPar(z) && !seen.has(z.g.n) && seen.add(z.g.n))
      .map(z => ({ g: z.g, l: (z.glv || l0) + lp(z.g), u: [...(z.sup || []), ...(z.lin || [])], sp: z.g.sp ? z.c : 0 }))
  ]
    .map(z => {
      const g = z.g,
        st = g.st,
        has = t => st.includes(t),
        t = has('SummonsTotem') || (z.m && P.k.totem),
        D9 = z.m
          ? d
          : DFN(
              { ...q, P: { ...P, g, k: { ...P.k, attack: has('Attack'), spell: has('Spell'), totem: t } }, U: { ...q.U, main: z.u } },
              c.L,
              c.u,
              c.s
            ),
        k = D9.cost(z.l) || { mana: 0, life: 0, ps: false, manaS: 0, lifeS: 0, ward: 0, rage: 0, rageS: 0, div: 0 },
        bolt = !!D.BC[g.n],
        cd = has('Mark') || !(g.c && g.c.cd >= 1) ? 0 : g.c.cd;
      const own = z.m && !P.minion && !t && !bolt && !st.some(w => /Trap|Grenade|Mine/.test(w)),
        per = own ? x.a.rate : cd ? 1 / cd : 0,
        S9 = f => (k.ps ? k[f] : k[f] * per) + (k[f + 'S'] || 0),
        sec = [
          ['마나', S9('mana')],
          ['생명력', S9('life')]
        ].filter(w => w[1] > 0.05),
        cell = f => {
          const L = [k[f] ? n1(k[f]) + (k.ps ? '/초' : '') : '', k[f + 'S'] > 0.05 ? `${n1(k[f + 'S'])}/초` : ''].filter(Boolean);
          return L.length ? L.join(' + ') : no;
        };
      const etc = [
        k.ward ? `룬 수호 ${k.ward}` : '',
        k.rage ? `격노 ${k.rage}` : '',
        k.rageS ? `격노 ${n1(k.rageS)}/초` : '',
        k.div ? `신성 ${k.div}` : '',
        z.sp ? `정신력 ${z.sp}` : ''
      ]
        .filter(Boolean)
        .join(', ');
      const when =
        k.ps || (!k.mana && k.manaS)
          ? '사용 중 지속'
          : z.sp
            ? '상시 점유'
            : own
              ? `초당 ${x.a.rate.toFixed(2)}번`
              : bolt
                ? '장전 시'
                : t
                  ? '설치 시'
                  : has('CreatesMinion')
                    ? '소환 시'
                    : cd
                      ? `재사용 대기 ${+cd.toFixed(1)}초`
                      : '사용 시';
      const lim = [
          [k.mana, d.mana],
          [k.life, d.life]
        ]
          .filter(w => w[0] > 0)
          .map(w => Math.floor(w[1] / w[0])),
        left = lim.length ? `${Math.min(...lim)}${k.ps ? '초' : '번'}` : no;
      return {
        z,
        sec,
        k,
        h: `<tr${z.m ? ' class="tot"' : ''}><td>${gl(g)}</td><td class="mn">${cell('mana')}</td><td class="lf">${cell('life')}</td><td>${no}</td><td>${etc || no}</td><td>${when}</td><td>${sec.length ? sec.map(w => `${w[0]} ${n1(w[1])}`).join(', ') : no}</td><td>${left}</td></tr>`,
        v: z.m ? 1e9 : z.sp ? -1 : k.mana + k.life + k.manaS
      };
    })
    .sort((a, b) => b.v - a.v);
  const m = Z.find(z => z.z.m),
    use = i => (m.sec.find(w => (i ? w[0] !== m0 : w[0] === m0)) || [0, 0])[1],
    m0 = '마나',
    rs = [
      ['마나', d.mana, d.mrg, use(0)],
      ['생명력', d.life, d.zo ? 0 : d.rg, use(1)],
      ['에너지 보호막', d.es, d.zo ? d.rg : 0, 0]
    ];
  return `<div class="dp-w cs"><h4 class="dp-h">스킬별 소모량</h4><table class="zrt2 cst"><tr><th>스킬</th><th>마나</th><th>생명력</th><th>에너지 보호막</th><th>기타</th><th>사용 주기</th><th>초당 소모</th><th>연속 사용</th></tr>${Z.map(z => z.h).join('')}</table><h4 class="dp-h">주력 스킬 연속 사용</h4><table class="zrt2 cst c2"><tr><th>자원</th><th>최대</th><th>초당 소모</th><th>초당 재생</th><th>지속 시간</th></tr>${rs.map(([n, t, g, u]) => `<tr><td>${n}</td><td>${fm(Math.round(t))}</td><td>${u ? n1(u) : no}</td><td>${Math.abs(g) > 0.05 ? n1(g) : no}</td><td>${!u ? no : g >= u ? '<b class="up">제한 없음</b>' : `<b class="${t / (u - g) < 10 ? 'dn' : ''}">${n1(t / (u - g))}초</b>`}</td></tr>`).join('')}</table><p class="dim">보조 젬의 소모 배율과 장비, 패시브의 소모 옵션까지 넣은 값이에요. 플라스크와 흡수는 빼고 계산했어요. 재사용 시간은 기본값이에요.</p></div>`;
}
// 장비에서 정신력을 챙기면 켤 수 있는 스킬. 기본 점유(보조 젬의 추가 점유 빼고)로 비교한다
const SPOK = {
  Archmage: () => r.P.k.spell,
  'Charge Regulation': () => SYN.on.has('charge'),
  Berserk: () => SYN.on.has('rage'),
  'Elemental Conflux': () => ['fire', 'cold', 'lightning'].some(e => r.P.el[e] > 0.4)
};
const spUp = () =>
  memo('spu' + rset(), () => {
    const c = rCx(),
      o = { boss: S.boss, q: S.q, uni: c.u, part },
      x0 = X && K.calc(c.q, o, c.L),
      use = new Set(r.S.use.map(z => z.g)),
      A = new Map(r.S.add.filter(z => !z.main).map(z => [z.g, z.k])),
      df = rDf(),
      LN = SPR.lines(c.q, c.L, c.q.E, c.u).L;
    for (const z of E.SPI) {
      const g = D.G.find(q => q.n === z.n);
      if (g && !A.has(g)) A.set(g, z.k);
    }
    const own = new Set(r.S.add.map(z => z.g)),
      L = [];
    for (const [g, k] of A) {
      if (
        use.has(g) ||
        g === r.P.g ||
        !(g.sp > 0) ||
        (g.st.includes('Minion') && !r.P.minion) ||
        (SPOK[g.n] && !SPOK[g.n]()) ||
        (g.n === 'Archmage' && !df.mana)
      )
        continue;
      const x = x0 && K.calc({ ...c.q, S: { ...c.q.S, use: [...r.S.use, { g, k: '', c: g.sp, sup: [], lin: [] }] } }, o, c.L),
        a = x ? x.a.dps / Math.max(1, x0.a.dps) - 1 : 0,
        b = x ? x.b.dps / Math.max(1, x0.b.dps) - 1 : 0;
      if (!own.has(g) && a < 0.02 && b < 0.05) continue;
      const v = r.S.add.find(z => z.g === g && !z.main)?.c ?? SPR.cost(g, [], LN);
      L.push({ g, k: k || roleOf(g), c: v, need: Math.max(0, v - (r.S.tot - r.S.spent)), a, b, w: a + b * 0.5 });
    }
    return L.sort((p, q) => q.w - p.w);
  });
// 스킬 한 줄: 모자란 정신력(없으면 비움), 이름, 효과, 켜 보기
const spRow = z => {
  const v = z.a >= 0.005 ? z.a : z.b >= 0.005 ? z.b : 0;
  return `<div class="zrs"><span class="gr">${esc(gn(z.g))}<small>${esc(S.lang === 'en' ? z.g.d.split('. ')[0] : z.k)}</small></span><span class="zrsv"><b class="${v ? 'up' : ''}">${v ? `DPS ${spc(v)}` : '생존·유틸'}</b><small>${v ? (z.a >= 0.005 ? '지금 조건에서' : z.g.st.includes('Banner') ? '깃발을 꽂았을 때' : '조건 충족 시') : 'DPS 변화 없음'}</small></span><b class="spn${z.need ? '' : ' ok'}">${z.need ? `정신력 ${z.need} 부족` : '바로 켤 수 있음'}</b><button class="btn" data-ka="${esc(z.g.n)}">켜 보기</button></div>`;
};
// 정신력을 더 챙기면 켤 수 있는, DPS가 오르는 스킬
const spMore = n => {
  const T0 = spUp()
    .filter(z => z.need && z.w >= 0.02)
    .slice(0, n);
  return T0.length
    ? `${T0.map(spRow).join('')}<div class="zrbt">${spTr('accessory.amulet', '목걸이 거래소', T0)}${spTr('armour.chest', '갑옷 거래소', T0)}</div>`
    : '';
};
// DPS, 생존 화면의 정신력 탭: 지금 켜 둔 스킬, 추가하면 좋은 스킬. DPS 화면은 DPS가 많이 오르는 순, 생존 화면은 생존 스킬부터
// 어디에 좋은지: DPS가 오르면 얼마나, 아니면 방어 태그가 있으면 생존, 나머지는 유틸
const spSv = g =>
  gTags(g).includes('def') ||
  /recover[^.]*life|life[^.]*recover|regenerat[^.]*life|energy shield|\barmour\b|evasion|\bward\b|less damage taken|\bblock|heal you/i.test(
    g.d
  );
const spGd = z => {
  const v = z.a >= 0.005 ? z.a : z.b >= 0.005 ? z.b : 0,
    D9 = spSv(z.g);
  return `${v ? `<b class="sg d">DPS ${spc(v)}</b>${z.a >= 0.005 ? '' : `<small>${z.g.st.includes('Banner') ? '깃발을 꽂았을 때' : '조건 충족 시'}</small>`}` : ''}${D9 ? '<b class="sg v">생존</b>' : ''}${v || D9 ? '' : '<b class="sg u">유틸</b>'}`;
};
// m: 1이면 사용 중인 젬만, 2면 추천만, 없으면 둘 다(DPS 화면)
function spTab(df, m) {
  const s = r.S,
    q = s.sets?.[rset() - 1] || s.sets?.[0] || { t: s.tot, s: s.spent, l: s.use.map(z => ({ g: z.g, c: z.c })) },
    tx = g => esc((S.lang === 'en' ? g.d : TIPS && TIPS.G[g.n]) || roleOf(g)),
    ef = g => {
      const x = rCx().x,
        v = x && x.S.some(z => z.n === '버프' && z.id === g.n) ? Math.max(...x.gain(z => z.n === '버프' && z.id === g.n)) : 0;
      return `${tx(g)}${v > 0.005 ? ` <b class="up">DPS ${pct(v)}</b>` : ''}`;
    },
    on = [...q.l.map(z => [gl(z.g), z.c, ef(z.g)]), ...(s.sa ? [['그 밖', s.sa, '']] : [])],
    left = q.t - q.s,
    U9 = spUp(),
    dg = z => (spSv(z.g) ? 1 : 0),
    W9 = [...U9].sort((p, q) => (df ? dg(q) - dg(p) || p.need - q.need : q.w - p.w || p.need - q.need)).slice(0, 5);
  const H1 = `${on.length ? `<table class="spu"><tr><th>스킬</th><th>점유량</th><th>효과</th></tr>${on.map(z => `<tr><td>${z[0]}</td><td>${z[1]}</td><td>${z[2]}</td></tr>`).join('')}<tr class="tot"><td>합계</td><td class="${left < 0 ? 'dn' : ''}">${q.s} / ${q.t}</td><td>${left >= 0 ? `${left} 남음` : `<span class="dn">${-left} 모자라요. 켜 둔 스킬을 줄이세요</span>`}</td></tr></table>` : '<p class="dim">사용 중인 정신력 스킬 젬이 없어요.</p>'}${Object.keys(S.ws.sp || {}).length ? `<p class="dim">PoB 코드에는 전부 두 세트 공용이라 합계가 ${s.all}이에요. 게임에서 다 켤 수 없는 값이라 세트별로 나눠 켠 것으로 계산했어요. 무기 세트 탭에서 바꿀 수 있어요.</p>` : ''}`,
    H2 = `${W9.length ? `${m ? '' : '<h4 class="dp-h">추가하면 좋은 정신력 스킬 젬</h4>'}<table class="spu s2"><tr><th>스킬</th><th>추가 필요 정신력</th><th>효과</th><th>증가 효과</th><th></th></tr>${W9.map(z => `<tr><td>${gl(z.g)}</td><td>${z.need ? `${z.need}${left > 0 ? `<small>점유량 ${z.c}</small>` : ''}` : '<span class="up">바로 추가 가능</span>'}</td><td>${tx(z.g)}</td><td>${spGd(z)}</td><td><button class="btn" data-ka="${esc(z.g.n)}">추가해 보기</button></td></tr>`).join('')}</table><div class="zrbt">${spTr('accessory.amulet', '정신력 목걸이 거래소', W9)}${spTr('armour.chest', '정신력 갑옷 거래소', W9)}</div>` : m ? '<p class="dim">추천할 정신력 젬이 없어요.</p>' : ''}`;
  // DPS 화면: 탭 위 전체 정신력, 추천은 바꿔 끼우기
  const H0 = df ? '' : `<div class="sptt"><span>전체 정신력</span><b class="${left < 0 ? 'dn' : ''}">${q.s} / ${q.t}</b><small>퀘스트 ${s.budget} + 장비·패시브 ${q.t - s.budget}</small><b>${left >= 0 ? `${left} 남음` : `${-left} 모자람`}</b></div>`;
  if (m === 3) return `<div class="dp-w">${spSwT(left)}</div>`;
  return `<div class="dp-w">${m === 2 ? '' : `${m ? H0 : '<h4 class="dp-h">사용 중인 정신력 스킬 젬</h4>'}${H1}`}${m === 1 ? '' : H2}</div>`;
}
// 켜 둔 정신력 젬을 빼고 대신 넣었을 때 DPS가 오르는 젬. 남은 정신력으로 바로 넣을 수 있는 것도 함께
const spSw = () =>
  memo('spsw' + rset(), () => {
    const c = rCx(),
      o = { boss: S.boss, q: S.q, uni: c.u, part },
      x0 = X && K.calc(c.q, o, c.L),
      left = r.S.tot - r.S.spent,
      L = [];
    if (!x0) return L;
    const run = use => {
      const x = K.calc({ ...c.q, S: { ...c.q.S, use } }, o, c.L);
      return x ? [x.a.dps / Math.max(1, x0.a.dps) - 1, x.b.dps / Math.max(1, x0.b.dps) - 1] : [0, 0];
    };
    for (const z of spUp()) {
      const nw = { g: z.g, k: '', c: z.c, sup: [], lin: [] };
      if (z.c <= left) L.push({ e: null, z, a: z.a, b: z.b });
      for (const e of r.S.use) {
        if (z.c > left + e.c) continue;
        const [a, b] = run([...r.S.use.filter(u => u !== e), nw]);
        if (a >= 0.005 || b >= 0.005) L.push({ e, z, a, b });
      }
    }
    // 젬마다 가장 좋은 자리 하나. 같으면 정신력을 덜 빼는 쪽
    const B = new Map();
    for (const w of L) {
      const p = B.get(w.z.g),
        v = w.a + w.b * 0.5;
      if (!p || v > p.v + 0.0005 || (Math.abs(v - p.v) <= 0.0005 && (w.e ? w.e.c : 0) < (p.e ? p.e.c : 0))) B.set(w.z.g, { ...w, v });
    }
    return [...B.values()].sort((p, q) => q.v - p.v).slice(0, 6);
  });
const spSwT = left => {
  const L = spSw(),
    U9 = L.map(w => w.z);
  return `${L.length ? `<p class="dim">켜 둔 정신력 젬을 빼고 그 자리에 넣었을 때 DPS가 더 오르는 젬이에요.</p><table class="spu s3"><tr><th>장착 중</th><th>바꿀 젬</th><th>정신력</th><th>효과</th><th>DPS 변화</th><th></th></tr>${L.map(w => `<tr><td>${w.e ? `${gl(w.e.g)}<small>${w.e.c}</small>` : `<span class="dim">남은 정신력 ${left}</span>`}</td><td>${gl(w.z.g)}</td><td>${w.z.c}<small>${left + (w.e ? w.e.c : 0) - w.z.c} 남음</small></td><td>${esc((S.lang === 'en' ? w.z.g.d : TIPS && TIPS.G[w.z.g.n]) || roleOf(w.z.g))}</td><td>${spGd({ ...w, g: w.z.g })}</td><td>${w.e ? `<button class="btn" data-ksw="${esc(w.e.g.n + '|' + w.z.g.n)}">바꿔 보기</button>` : `<button class="btn" data-ka="${esc(w.z.g.n)}">추가해 보기</button>`}</td></tr>`).join('')}</table>` : '<p class="dim">지금 켜 둔 젬보다 DPS가 더 오르는 정신력 젬이 없어요.</p>'}<h4 class="dp-h">정신력이 붙는 장비 찾기</h4><div class="zrbt">${spTr('armour.chest', '정신력 갑옷 거래소', U9.length ? U9 : [{ need: 30 }])}${spTr('accessory.amulet', '정신력 목걸이 거래소', U9.length ? U9 : [{ need: 30 }])}</div>`;
};
const spLs = () => {
  const s = r.S;
  if (!s.sets) return '';
  return `<div class="spls">${s.sets.map((q, i) => `<div><span>${s.sets.length > 1 ? tag2(i + 1) : ''}</span><b class="${q.s > q.t ? 'dn' : ''}">${q.s}/${q.t}</b><small>${[...q.l.map(z => `${esc(gn(z.g))} ${z.c}`), ...(s.sa ? [`그 밖 ${s.sa}`] : [])].join(' + ') || '켠 스킬 없음'}</small></div>`).join('')}</div>${Object.keys(S.ws.sp || {}).length ? `<p class="dim">PoB 코드에는 전부 두 세트 공용이라 합계가 ${s.all}이에요. 게임에서 다 켤 수 없는 값이라 세트별로 나눠 켠 것으로 계산했어요. 무기 세트 탭에서 바꿀 수 있어요.</p>` : ''}`;
};
const spTr = (cat, t, L) => {
  const v = Math.min(...L.map(z => z.need || 30)),
    Z = trS();
  return `<a class="btn" target="_blank" rel="noopener noreferrer" href="${esc(turl({ status: { option: Z.st }, stats: [{ type: 'and', filters: [{ id: 'explicit.stat_3981240776', value: { min: Math.max(30, Math.min(50, v)) } }] }], filters: { type_filters: { filters: { category: { option: cat }, rarity: { option: 'nonunique' } } }, ...trPr() } }))}">${t}</a>`;
};
// ---- 생존 탭
function defv() {
  const d = rDf(),
    c = rCx().s,
    H = hits(d),
    fin = H.filter(z => z[1] !== Infinity),
    mx = Math.max(...fin.map(z => z[1])),
    low = fin[0],
    n = v => fm(Math.round(v)),
    pn2 = { h: '투구', b: '갑옷', g: '장갑', t: '장화', s: (r.E.find(s => s.id === 'Weapon 2') || {}).key === 'Focus|' ? '집중구' : '방패' },
    ks = Object.keys(pn2).filter(k => d.part[k].some(v => v)),
    cols = [
      ['방어도', 0],
      ['회피', 1],
      ['에너지 보호막', 2]
    ].filter(z => ks.some(k => d.part[k][z[1]])),
    cr = costRows(d),
    ms = Math.round((d.ms - 1) * 1000) / 10;
  const sg = v => (v ? (v > 0 ? '+' : '−') + Math.abs(v) : '0'),
    src = c
      ? [
          ['캠페인 감소', c.R.pen],
          ['퀘스트 보상', c.R.quest],
          ['패시브', c.R.tree],
          ['전직', c.R.asc],
          ['고유 장비', c.R.uniq],
          ['장비 기본 옵션', c.R.base],
          ['장비 옵션', c.gear],
          ['깃발', c.R.ban || [0, 0, 0, 0]],
          ['호신부·플라스크', c.R.chm || [0, 0, 0, 0]]
        ].filter(z => z[1].some(v => v))
      : [],
    sum = [0, 1, 2, 3].map(i => src.reduce((a, z) => a + z[1][i], 0)),
    oth = c ? c.t.map((v, i) => v - sum[i]) : [];
  const kv = Z =>
    `<div class="dp-k">${Z.filter(Boolean)
      .map(
        z =>
          `<div${z[4] ? ' class="w"' : ''}${z[2] ? ` title="${z[2]}"` : ''}><span>${z[0]}</span><b class="${z[3] || ''}">${z[1]}</b></div>`
      )
      .join('')}</div>`;
  const B = `<section class="zrp dp-l"><div class="zrh"><h3>최대 피격 한계</h3><small>한 번에 버티는 피해</small></div><div class="dp-s">${H.map(z => `<div class="dp-x"><span>${z[0]}</span><small title="${z[3]}">${z[3].replace(/^방어도로 /, '')}</small>${rBar(z[1] === Infinity ? 100 : (z[1] / mx) * 100, z[2])}<b>${hv(z[1])}</b></div>`).join('')}${low ? `<p class="dp-y"><b>${low[0]} 피해에 가장 약해요.</b> ${low === H.find(z => z[0] === low[0]) && low[2] === '#dce2ea' ? '생명력이나 방어도를 먼저 올리세요.' : low[2] === RCL()[3] ? '카오스 저항이나 생명력을 올리세요.' : `${low[0]} 저항을 75%까지 채우세요.`}</p>` : ''}
  <h4>생존력</h4>${kv([
    ['생명력', n(d.life), d.life > 1 && d.incL ? `증가 ${d.incL}%` : ''],
    ['막기 확률', `${d.blk || 0}%`, d.blk ? `최대 ${d.blx}%${d.blo ? `, ${d.blo}% 넘침` : ''}` : ''],
    ['방어도', n(d.ar), d.dr > 0.005 ? `물리 ${Math.round(d.dr * 100)}% 감소 (버티는 한계 피해 기준)` : ''],
    ['회피', n(d.ev)],
    ['에너지 보호막', n(d.es)],
    ['룬 수호', n(d.ward || 0)]
  ])}
  <h4>이동·상태 이상</h4>${kv([
    [
      '이동 속도',
      `${ms > 0 ? '+' : ms < 0 ? '−' : ''}${Math.abs(ms)}%`,
      [d.pen ? `방어구 무게 −${d.pen}%` : '', d.msi ? `옵션 ${d.msi > 0 ? '+' : '−'}${Math.abs(d.msi)}%` : '이동 속도 옵션 없음']
        .filter(Boolean)
        .join(', '),
      ms < 0 ? 'dn' : ms >= 20 ? 'up' : ''
    ],
    ['기절 한계치', n(d.stn), '높을수록 덜 기절해요'],
    ['상태 이상 한계치', n(d.ail), '높을수록 덜 얼고 감전돼요']
  ])}
  <h4>자원</h4>${kv([
    ['마나', d.mana ? n(d.mana) : '없음'],
    ['힘 / 민첩 / 지능', `${d.str} / ${d.dex} / ${d.int}`, '', '', 1]
  ])}${cr}</div></section>`;
  const w = IM && ADV ? ADV.W.find(q => q.key === 'res') : null;
  const rt = c
    ? `<table class="zrt2"><tr><th></th>${REL.map(t => `<th>${t}</th>`).join('')}</tr>${[...src, ...(oth.some(v => v) ? [['그 밖', oth]] : [])].map(([t, v]) => `<tr><td>${t}</td>${v.map(q => `<td>${sg(q)}</td>`).join('')}</tr>`).join('')}<tr class="tot"><td>합계</td>${c.t.map(v => `<td>${v}</td>`).join('')}</tr><tr><td>최대까지</td>${c.t
        .map((v, i) => {
          const g = c.cap[i] - v;
          return i === 3 && c.imm
            ? '<td class="up">면역</td>'
            : `<td class="${g > 0 ? 'dn' : 'up'}">${g > 0 ? `${g} 부족` : g ? `${-g} 남음` : '최대'}</td>`;
        })
        .join(
          ''
        )}</tr></table>${w && w.m[1].some(z => z[0] < 3) ? '<div class="zrbt"><button class="btn go" data-rf="1">룬으로 맞추기</button></div>' : ''}`
    : '';
  // 방어: 부위 다섯 줄과 방어도·회피·에너지 보호막·룬 수호 네 칸은 값이 없어도 늘 같은 자리에 둔다
  const PK = ['h', 'b', 'g', 't', 's'],
    gs = [0, 1, 2, 3].map(i => PK.reduce((a, k) => a + (d.part[k][i] || 0), 0)),
    fx = [d.ar, d.ev, d.es, d.ward || 0].map(v => Math.round(v)),
    ds = v => (v ? v.toLocaleString() : '<span class="no">-</span>'),
    dg = v => (v ? `${v > 0 ? '+' : '−'}${Math.abs(v).toLocaleString()}` : '<span class="no">-</span>'),
    tr9 = (t, V, c = '') => `<tr${c ? ` class="${c}"` : ''}><td>${t}</td>${V.map(v => `<td>${v}</td>`).join('')}</tr>`;
  const at = `<table class="zrt2 dfx"><tr><th>부위</th><th>방어도</th><th>회피</th><th>에너지 보호막</th><th>룬 수호</th></tr>${PK.map(k =>
    tr9(
      pn2[k],
      [0, 1, 2, 3].map(i => ds(d.part[k][i]))
    )
  ).join('')}${tr9(
    '패시브와 그 밖',
    fx.map((v, i) => dg(v - gs[i]))
  )}${tr9(
    '최종',
    fx.map(v => v.toLocaleString()),
    'tot'
  )}</table>${d.mc?.eb ? '<p>핵심 노드 효과로 에너지 보호막이 전부 마나로 바뀌어서 최종이 0이에요.</p>' : ''}<p class="dim">부위 수치는 퀄리티와 그 장비의 옵션까지 넣은 값이에요.${IM || GM ? '' : ' 추천 장비 기준이라 실제 장비와 다를 수 있어요.'}</p>${
    d.cond.length
      ? `<p class="dim">조건부라 뺀 것: ${[...new Set(d.cond)]
          .slice(0, 5)
          .map(l => esc(T((D.S.find(z => z[0] === l) || [])[1], l)))
          .join(', ')}</p>`
      : ''
  }`;
  const T9 = [
    ['저항', '', rt && `<div class="dp-w">${rt}</div>`],
    [
      '방어',
      '',
      `<div class="dp-w">${at}<p class="dim">최대 피격 한계는 생명력${d.es ? '과 에너지 보호막이' : '이'} 가득 찬 상태에서 한 번에 버티는 피해예요. 막기, 회피, 피해 감소 버프와 조건부 옵션은 넣지 않았어요.</p></div>`
    ],
    ['사용 중인 정신력 젬', `${r.S.spent}/${r.S.tot}`, spTab(1, 1)],
    ['추가 추천 정신력 젬', '', spTab(1, 2)]
  ];
  if (!T9[dfTb][2]) dfTb = 1;
  dpDraw($('t-def'), `${dpHd}${c ? resN(1, [c]) : ''}`, B, T9, dfTb, 'dft');
}
// ---- 부위마다 어떤 생존 옵션이 필요한지: 생명력만 보지 않고 실제로 버티는 양을 계산해서 정한다
const PL0 = {
  Helmet: [110, 60, 120],
  'Body Armour': [150, 75, 0],
  Gloves: [100, 45, 90],
  Boots: [100, 45, 90],
  Amulet: [80, 60, 130],
  'Ring 1': [80, 45, 120],
  'Ring 2': [80, 45, 120],
  Belt: [140, 0, 90]
};
const PLN = [
    ['to maximum Life', '최대 생명력', '생명력'],
    ['to maximum Energy Shield', '에너지 보호막 최대치', '에너지 보호막'],
    ['to maximum Mana', '마나 최대치', '마나']
  ],
  plM = (k, v) => [`+${v} ${PLN[k][0]}`, `${PLN[k][1]} +${v}`],
  PLR = /maximum life|energy shield|\bmana\b|armour|evasion|taken from mana|block/i;
const ciOn = L =>
  L.some(i => E.N.get(i)?.n === 'Chaos Inoculation') ||
  r.E.some(s => (s.im ? s.im.lines : []).some(l => /^(allocates )?chaos inoculation$/i.test(l))) ||
  Object.values(WU).some(u => E.effects(u).some(f => f.ty === 'key' && f.key.n === 'Chaos Inoculation'));
// 옵션 줄을 바꿔 끼웠을 때의 생존력
const plRun = (s, f) =>
  K.surv.run(
    {
      ...r,
      E: r.E.map(z =>
        z !== s ? z : z.im ? { ...z, im: { ...z.im, lines: f(z.im.lines) } } : { ...z, mods: f(z.mods.map(m => m[0])).map(l => [l, l]) }
      )
    },
    nodes,
    WU
  );
// 보호막은 보호막이 있는 방어구와 목걸이·반지에만 붙는다
const plOk = (s, k, base) => {
  const v = PL0[s.id]?.[k];
  if (!v) return 0;
  if (k === 1 && /^(Helmet|Body|Gloves|Boots)/.test(s.id) && !((D.DF[base] || [])[2] > 0)) return 0;
  return v;
};
function plBest(s, base, strip) {
  const b0 = plRun(s, L => (strip ? L.filter(l => !strip.test(l)) : L));
  return [0, 1, 2]
    .map(k => {
      const v = k === 0 && r.P.ci ? 0 : plOk(s, k, base);
      return { k, v, g: v ? plRun(s, L => [...(strip ? L.filter(l => !strip.test(l)) : L), plM(k, v)[0]]) / b0 - 1 : 0 };
    })
    .sort((a, b) => b.g - a.g);
}
// 추천 희귀 장비의 생명력 줄을 이 빌드에 맞는 것으로 바꾼다
function plTune() {
  r.P.ci = ciOn(nodes);
  if (!K.surv) return;
  const LF = /^\+\d+ to maximum (life|energy shield)$/i;
  for (const s of r.E)
    for (const t of [s, s.rec].filter(Boolean)) {
      if (!t.mods || !t.base || !PL0[s.id] || (t === s && s.im && !s.im.u)) continue;
      const i = t.mods.findIndex(m => LF.test(m[0]));
      if (i < 0) continue;
      const z = t.pl || (t.pl = t.mods[i]),
        q = { ...s, im: undefined, base: t.base, mods: t.mods.map((m, j) => (j === i ? z : m)) },
        k0 = r.E.indexOf(s);
      r.E[k0] = q;
      let B;
      try {
        B = plBest(q, t.base[0], LF);
      } finally {
        r.E[k0] = s;
      }
      const has = t.mods.some((m, j) => j !== i && / to maximum mana$/i.test(m[0])),
        L = B.filter(b => b.v && !(b.k === 2 && has)),
        lf = L.find(b => b.k === 0),
        top = L[0];
      if (!top) continue;
      const pick = lf && top.g < lf.g * 1.15 ? lf : top;
      t.mods = t.mods.map((m, j) => (j === i ? (pick.k === 0 && /life/i.test(z[0]) ? z : plM(pick.k, pick.v)) : m));
    }
}
// 내 장비에서 생존에 거의 보탬이 안 되는 부위만 짚는다
function plWarn() {
  if (!IM || S.lv < 65) return [];
  const O = [];
  for (const s of r.E) {
    if (!PL0[s.id] || WU[s.id] || !s.im || s.im.u || s.im.rar === 'NONE') continue;
    const B = plBest(s, s.im.base),
      top = B[0];
    if (!top.v || top.g < 0.03) continue;
    /* 피해를 크게 올려 주는 부위는 생존 옵션이 없어도 된다 */ if (X && X.gain(q => q.n === '장비' && q.id === s.id)[0] >= 0.08) continue;
    const now = plRun(s, L => L),
      had = now / plRun(s, L => L.filter(l => !PLR.test(l))) - 1;
    if (had >= top.g * 0.4) continue;
    O.push({ t: 'gear', lv: 1, key: s.id, m: ['pool', top.k, top.v, top.g, had], f: null, g: 0, act: null });
  }
  return O;
}
// 지금 무엇으로 버티는지 한 줄
const plWhy = () => {
  const d = defOf();
  return r.P.ci
    ? '카오스 면역 키스톤이라 생명력은 1로 고정돼요. 생명력 옵션은 필요 없어요.'
    : d.mom >= 20
      ? `받는 피해의 ${Math.round(d.mom)}%를 마나가 대신 받아요. 마나로도 버티는 빌드라 생명력과 마나를 같이 계산했어요.`
      : d.es > d.life
        ? '에너지 보호막이 생명력보다 많은 빌드라 보호막 옵션이 더 효과적이에요.'
        : d.es > d.life * 0.3
          ? '생명력과 에너지 보호막을 같이 쓰는 빌드예요.'
          : '생명력으로 버티는 빌드예요.';
};
// ---- 저장함
const SVM = 50;
const svG = () => {
    try {
      return JSON.parse(localStorage.getItem('poe2saves') || '[]');
    } catch (e) {
      return [];
    }
  },
  svP = L => {
    try {
      localStorage.setItem('poe2saves', JSON.stringify(L));
      return 1;
    } catch (e) {
      return 0;
    }
  };
function svList() {
  const L = svG();
  $('svl').innerHTML = L.length
    ? L.map(
        (z, i) =>
          `<div class="opt"><div class="gr"><b>${esc(z.n)}</b><small class="ef">${esc(z.d)}</small></div><button class="lk" data-sd="${i}">삭제</button><button class="btn" data-so="${i}">열기</button></div>`
      ).join('')
    : '<p class="dim">아직 저장한 빌드가 없어요.</p>';
}
// 저장함 전체를 파일 하나로 내보내고 불러온다. 이미 있는 빌드는 건너뛴다
const svOk = z => {
  try {
    if (!z || typeof z.n !== 'string' || typeof z.d !== 'string' || typeof z.s !== 'string') return null;
    const q = JSON.parse(z.s);
    return q && D.C[q.cls]?.as_.some(a => a[0] === q.asc) && D.G[q.main] ? { n: z.n.slice(0, 80), d: z.d.slice(0, 160), s: z.s } : null;
  } catch (e) {
    return null;
  }
};
$('svo').onclick = async () => {
  const L = svG(),
    J = jwG();
  if (!L.length && !J.length) {
    $('sve').textContent = '내보낼 빌드가 없어요. 먼저 지금 빌드를 저장하세요.';
    return;
  }
  if (!dl) {
    $('sve').textContent = '여기서는 파일을 저장할 수 없어요. exilesherpa.com에서 내보내세요.';
    return;
  }
  const t = new Date(),
    nd = v => String(v).padStart(2, '0');
  try {
    await dl.save({
      filename: `exile-sherpa-${t.getFullYear()}${nd(t.getMonth() + 1)}${nd(t.getDate())}.json`,
      data: new Blob([JSON.stringify({ app: 'exile-sherpa', v: 1, saves: L, jewels: J })], { type: 'application/json' })
    });
    $('sve').textContent = `빌드 ${L.length}개${J.length ? `와 주얼 ${J.length}개` : ''}를 파일로 내보냈어요.`;
  } catch (e) {
    $('sve').textContent = '파일을 저장하지 못했어요. 다시 눌러 보세요.';
  }
};
$('svi').onclick = () => $('svf').click();
$('svf').onchange = async e => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  let q;
  try {
    q = JSON.parse(await f.text());
  } catch (x) {}
  if (!q || q.app !== 'exile-sherpa' || !Array.isArray(q.saves)) {
    $('sve').textContent = '저장함에서 내보낸 파일이 아니에요.';
    return;
  }
  const L = svG(),
    has = new Set(L.map(z => z.s)),
    N0 = q.saves.map(svOk).filter(z => z && !has.has(z.s)),
    N = N0.slice(0, Math.max(0, SVM - L.length)),
    J = jwG(),
    hj = new Set(J.map(z => JSON.stringify(z))),
    NJ = (Array.isArray(q.jewels) ? q.jewels : []).filter(
      z => z && typeof z.b === 'string' && Array.isArray(z.l) && z.l.every(l => typeof l === 'string') && !hj.has(JSON.stringify(z))
    );
  if (N.length && !svP([...L, ...N])) {
    $('sve').textContent = '이 브라우저에 저장하지 못했어요. 저장 공간이나 비공개 모드를 확인하세요.';
    return;
  }
  if (NJ.length) jwP([...J, ...NJ]);
  svList();
  $('sve').textContent =
    !N0.length && !NJ.length
      ? '이미 다 있는 빌드예요. 새로 넣은 건 없어요.'
      : `빌드 ${N.length}개${NJ.length ? `와 주얼 ${NJ.length}개` : ''}를 넣었어요.${N0.length > N.length ? ` 자리가 없어서 ${N0.length - N.length}개는 못 넣었어요.` : ''}`;
};
{
  const dl2 = $('svd');
  $('svb').onclick = () => {
    $('svn').value = '';
    $('svn').placeholder = S.nw ? '' : title();
    $('sve').textContent = '';
    svList();
    dl2.showModal();
  };
  $('svx').onclick = () => dl2.close();
  $('svs').onclick = () => {
    const L = svG();
    if (L.length >= SVM) {
      $('sve').textContent = `${SVM}개까지 저장할 수 있어요. 안 쓰는 빌드를 지우세요.`;
      return;
    }
    const t = new Date(),
      nd = v => String(v).padStart(2, '0');
    L.unshift({
      n: $('svn').value.trim() || title(),
      d: `${title()}, 레벨 ${S.lv}${X ? `, DPS ${fm(X.a.dps)}` : ''}, ${t.getMonth() + 1}/${t.getDate()} ${nd(t.getHours())}:${nd(t.getMinutes())}`,
      s: JSON.stringify(S)
    });
    if (!svP(L)) {
      $('sve').textContent = '이 브라우저에 저장하지 못했어요. 저장 공간이나 비공개 모드를 확인하세요.';
      return;
    }
    $('svn').value = '';
    $('sve').textContent = '';
    svList();
  };
  $('svl').addEventListener('click', async e => {
    const b = e.target.closest('[data-so],[data-sd]');
    if (!b) return;
    const L = svG();
    if (b.dataset.sd !== undefined) {
      if (!b.dataset.ok) {
        svList();
        const c = $('svl').querySelector(`[data-sd="${b.dataset.sd}"]`);
        c.dataset.ok = 1;
        c.classList.add('sdk');
        c.textContent = '정말 삭제';
        c.focus();
        return;
      }
      L.splice(+b.dataset.sd, 1);
      svP(L);
      svList();
      return;
    }
    const z = L[+b.dataset.so];
    let q;
    try {
      q = JSON.parse(z.s);
    } catch (x) {
      return;
    }
    b.disabled = true;
    const old = [IM, JSON.stringify(S)],
      lang = S.lang;
    try {
      for (const k in S) if (!(k in q)) delete S[k];
      Object.assign(S, q, { lang });
      HS = [];
      RB = null;
      gsel = asel = null;
      IM = null;
      await Promise.all([loadRF().catch(() => {}), loadJD().catch(() => {})]);
      if (Object.keys(S.rn || {}).length) await loadRN().catch(() => {});
      if (S.pob) await loadPob(S.pob, 1);
      else {
        await loadKO().catch(() => {});
        gen(1);
      }
      form();
      tabs();
      dl2.close();
      say(`${z.n} 빌드를 열었어요.`);
    } catch (x) {
      console.error(x);
      Object.assign(S, JSON.parse(old[1]));
      IM = old[0];
      form();
      gen(1);
      $('sve').textContent = '이 빌드를 열지 못했어요. 지금 보던 빌드는 그대로예요.';
      b.disabled = false;
    }
  });
}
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
// ---- 룬 바꾸기
let RNS = null,
  RI = -1,
  roQ = '';
let RNP = null;
const loadRN = () =>
  (RNP ||= (async () => {
    await loadKO();
    const q = await fetch(AT + 'runes.json?v=36df3945');
    if (!q.ok) throw 0;
    RNS = new Map((await q.json()).map(z => [z[0], z]));
  })().catch(e => {
    RNP = null;
    throw e;
  }));
const rkOf = s => {
  const u = WU[s.id] || (S.uw?.[s.id] && D.U.find(u => u.n === S.uw[s.id])),
    [t, su] = (u ? `${u.ty}|${u.su || ''}` : s.key || '').split('|');
  if (/^(Helmet|Body Armour|Gloves|Boots)$/.test(t)) return [t.toLowerCase(), 'armour'];
  if (t === 'Focus') return ['focus', 'armour'];
  if (t === 'Shield')
    return [
      { Armour: 'tower shield', Evasion: 'buckler', 'Armour/Evasion': 'targe', 'Armour/Energy Shield': 'crest shield' }[su] || '',
      'armour'
    ];
  if (t === 'Staff' && su !== 'Warstaff') return ['staff', 'caster'];
  if (t === 'Wand') return ['wand', 'caster'];
  if (t === 'Sceptre') return ['sceptre'];
  if (t === 'Staff') return ['quarterstaff', 'weapon'];
  if (/^(Bow|Crossbow|Spear|Talisman|Dagger|Flail|Claw|Trap|(One|Two) Hand (Mace|Sword|Axe))$/.test(t))
    return [t.toLowerCase(), ...(/Sword/.test(t) ? ['sword'] : []), 'weapon'];
  return [];
};
const rnL = (n, ks) => {
  const z = RNS.get(n);
  return z ? z[2].filter(e => ks.includes(e[0])).flatMap(e => e[1]) : [];
};
const RAR = n => /^Legacy|Rune of |'s Rune/.test(n);
const rnSum = L => {
  const M = new Map(),
    R = /\d+(?:\.\d+)?/g;
  for (const l of L) {
    const k = l.replace(R, '#'),
      v = (l.match(R) || []).map(Number),
      o = M.get(k);
    if (o) v.forEach((x, i) => (o[i] += x));
    else M.set(k, v);
  }
  return [...M].map(([k, v]) => {
    let i = 0;
    return k.replace(/#/g, () => String(+v[i++].toFixed(2)));
  });
};
// 소켓 수: 갑옷과 양손 무기는 기본 2칸, 나머지는 1칸. 타락 +1, 처음부터 한 칸 더 달려 떨어진 장비면 또 +1. 소켓이 정해진 고유는 따로
const SKU = { 'Morior Invictus': [4, 1], "Atziri's Splendour": [6, 0], 'The Bringer of Rain': [4, 1], Greymake: [4, 1] },
  SK2 = /^(Body Armour|Bow|Crossbow|Staff|Talisman|Fishing Rod|Two Hand .*)$/;
const uOf = s => {
    if (S.uni !== 2) return WU[s.id] || null;
    const n = S.uw?.[s.id];
    return n ? (WU[s.id]?.n === n ? WU[s.id] : D.U.find(u => u.n === n && !u.alt) || D.U.find(u => u.n === n) || null) : null;
  },
  ownW = (s, u = uOf(s)) => {
    const im = imOf(s, u);
    return im && im === s.im && !s.cu && im.rar !== 'NONE' ? im : null;
  };
const itK = (s, u = uOf(s)) => {
    const im = ownW(s, u);
    return im ? im.name + '|' + im.base : u ? 'u:' + u.n : s.cu ? 'ri' : 'rec';
  },
  snOf = s => {
    const z = S.sn?.[s.id];
    return z && z.k === itK(s) ? z : null;
  };
function skInfo(s) {
  // n: 지금 칸 수, b: 타락 없이 되는 최대, mx: 타락까지 해서 되는 최대, c: 타락 여부
  if (!rkOf(s).length) return null;
  const u = uOf(s),
    im = ownW(s, u),
    t = u ? u.ty : (s.key || '').split('|')[0],
    sp = u && SKU[u.n],
    f3 = foSk(s, u),
    b0 = f3 || (sp ? sp[0] : SK2.test(t) ? 2 : 1),
    z = snOf(s),
    own = im ? im.sk : 0,
    c0 = (im && im.cor) || 0,
    b = c0 ? own : Math.max(b0, own),
    mx = c0 || !b || (sp && !sp[1]) ? b : b + 1,
    n = Math.min(mx, z && z.n !== undefined ? z.n : im && !f3 ? own : b0);
  return { n, b, b0, mx, c: c0 || ((z && z.c) || n > b ? 1 : 0), lk: c0 ? 1 : 0, im, own };
}
// 룬 소켓 추가·빼기: 타락하지 않으면 기본 소켓까지만 늘린다. 만든 장비는 장비 시뮬레이션에서 바꾼다
const skBar = (id, q) =>
    S.ri?.[id]?.on && r.E.find(s => s.id === id)?.cu
      ? `<p class="dim">룬 소켓 ${q.n}개. 소켓과 타락은 장비 메뉴의 장비 수정하기에서 바꿔요.</p>`
      : q.mx || q.n
        ? `<div class="gv-sk" role="group" aria-label="룬 소켓"><b>룬 소켓 ${q.n}개</b><button class="btn" data-sk="${esc(id)}" data-sd="1"${q.n < (q.c ? q.mx : q.b) ? '' : ' disabled'}>룬 소켓 추가</button><button class="btn" data-sk="${esc(id)}" data-sd="-1"${q.n > 0 && !(q.lk && q.n <= (q.own || 0)) ? '' : ' disabled'}>룬 소켓 빼기</button><button class="btn skc${q.c ? ' on' : ''}" data-sk="${esc(id)}" data-sd="0" aria-pressed="${!!q.c}"${q.lk ? ' disabled' : ''}>${q.c ? '타락함' : '타락시키기'}</button><small class="dim">${q.lk ? '이미 타락한 장비라 소켓을 더 못 늘려요.' : q.mx > q.b ? `${q.b > q.b0 ? '이 장비는' : '기본'} ${q.b}개까지예요. 타락하면 1개 더 추가할 수 있어요.` : `이 장비는 ${q.b}개까지예요.`}</small></div>`
        : '',
  skTo = (q, d) => (d ? { n: q.n + d, c: q.c } : { n: q.c ? Math.min(q.n, q.b) : q.n, c: q.c ? 0 : 1 });
document.addEventListener('click', e => {
  const b = e.target.closest('[data-sk]');
  if (!b || b.disabled) return;
  const { sk: id, sd } = b.dataset;
  const s = r.E.find(s => s.id === id),
    z = skTo(skInfo(s), +sd),
    k = itK(s);
  RI = -1;
  rbGo(() => {
    S.sn = { ...S.sn, [id]: { k, ...z } };
    const L = rnCur(s);
    if (L.length > z.n) S.rn = { ...S.rn, [id]: L.slice(0, z.n) };
  });
  $('t-gear')
    .querySelector(`[data-sk="${CSS.escape(id)}"][data-sd="${sd}"]`)
    ?.focus({ preventScroll: true });
});
const ogIm = s => (s.og || s).im || (s.og || s).im0;
const rnMax = s => {
    const q = skInfo(s);
    return q ? q.n : 0;
  },
  rnCur = s => S.rn?.[s.id] || (ownW(s) ? s.im.rn : ogIm(s)?.rn || []).slice(0, rnMax(s) || 0);
const rnEf = s =>
  1 +
  (s.cu
    ? (s.im?.lines || []).reduce((a, l) => {
        const m = l.match(/^\(?([\d.]+)(?:-[\d.]+\))?% increased effect of Socketed Augment Items$/i);
        return a + (m ? +m[1] : 0);
      }, 0)
    : 0) /
    100;
function rnPut(s, L, key) {
  const ks = key ? rkOf({ id: '', key }) : rkOf(s),
    ef = rnEf(s);
  const im = s.im,
    o = { ...s };
  if (im) {
    const rl = [...(im.rl || [])],
      keep = im.lines.map(l => {
        const i = rl.indexOf(l);
        if (i < 0) return true;
        rl.splice(i, 1);
        return false;
      }),
      f = (l, i) => keep[i];
    o.im = { ...im, lines: im.lines.filter(f), tr: im.tr.filter(f), inf: im.inf && im.inf.filter(f), rl: [] };
    if (!im.u) o.mods = o.im.tr;
  }
  o.rn = rnSum(L.flatMap(n => rnL(n, ks)));
  if (ef > 1) o.rn = o.rn.map(l => mulL(l, ef));
  o.rnn = L;
  if (im && !im.u) o.mods = [...o.rn.map(l => [l, IP.ko(l) || l]), ...o.mods];
  return o;
}
// 내 장비가 아닌 것으로 바꾸면 쓰던 룬을 그 장비의 소켓 수만큼 옮긴다
function rnCarry(s) {
  const L = ogIm(s)?.rn;
  if (!L || !L.length || S.rn?.[s.id] || !RNS) return s;
  const u = uOf(s),
    k = ownW(s, u) ? 0 : rnMax(s),
    t = (s.key || '').split('|')[0],
    q = L.slice(0, k || (SK2.test(t) ? 2 : 1));
  return { ...s, rnx: rnSum(q.flatMap(n => rnL(n, rkOf(s)))), rnxn: q };
}
function applyRune() {
  if (!RNS) return;
  const sw = r.E.swap;
  r.E = r.E.map(s => (S.rn?.[s.id] ? rnPut(s, S.rn[s.id].slice(0, Math.max(rnMax(s), ownW(s) ? s.im.rn.length : 0))) : rnCarry(s)));
  r.E.swap = sw;
}
const rnTry = (s, L) => {
  const E2 = r.E.map(z => (z === s ? rnPut({ ...s, rn: undefined }, L) : z)),
    x = X && K.calc({ ...r, E: E2 }, { boss: S.boss, q: S.q, uni: WU, part }, nodes),
    a = RR0.solve({ ...r, E: E2 }, [{ nodes, slots: E2, uni: WU }])[0];
  return { d: x ? x.a.dps / Math.max(1, X.a.dps) - 1 : 0, t: a.t };
};
function rnList(s) {
  const ks = rkOf(s),
    q = nzt(roQ),
    cur = rnCur(s),
    full = cur.length >= rnMax(s),
    im = !!s.im,
    u = WU[s.id],
    a = RSV[0],
    mis = [0, 1, 2, 3].map(i => (i === 3 && a.imm ? 0 : Math.max(0, a.cap[i] - a.t[i]))),
    RE = ['화염', '냉기', '번개', '카오스'];
  const pin = RI >= 0 && RI < cur.length;
  const L = [...RNS.values()].filter(z => {
    const e = z[2].filter(e => ks.includes(e[0]));
    return (
      e.length &&
      lvOk(Math.max(...e.map(e => e[2]))) &&
      !(pin ? cur[RI] === z[0] : full && cur.every(n => n === z[0])) &&
      e.some(e => !u || e[5]) &&
      (!q ||
        nzt(
          `${z[1] || ''}${z[0]}${e
            .flatMap(e => e[1])
            .map(l => l + koL(l))
            .join(' ')}`
        ).includes(q))
    );
  });
  const m0 = mis.reduce((p, q) => p + q, 0),
    pos = pin ? [RI] : full ? cur.map((n, i) => i).filter(i => cur.indexOf(cur[i]) === i) : [-1];
  const M = L.map(z => {
    const e = z[2].filter(e => ks.includes(e[0])),
      ls = e.flatMap(e => e[1]),
      lv = Math.max(...e.map(e => e[2]));
    let best = null;
    for (const i of pos) {
      const t = rnTry(s, i < 0 ? [...cur, z[0]] : cur.map((n, j) => (j === i ? z[0] : n))),
        nm2 = [0, 1, 2, 3].map(k => (k === 3 && a.imm ? 0 : Math.max(0, a.cap[k] - t.t[k]))),
        v = t.d * 100 + (m0 - nm2.reduce((p, q) => p + q, 0)) * 0.8;
      if (!best || v > best.v) best = { v, d: t.d, i, g: nm2.map((q, k) => mis[k] - q) };
    }
    return { z, ls, lv, ...best, v: best.v - (lv > S.lv ? 100 : 0) - (RAR(z[0]) ? 12 : 0) };
  }).sort((x, y) => y.v - x.v);
  return {
    n: `룬 ${wnC(M.length, Math.min(20, M.length))}`,
    x: !X ? '' : m0 ? 'DPS와 모자란 저항에 좋은 순' : wnO(),
    h:
      M.slice(0, 20)
        .map(({ z, ls, lv, d, g, i: at }) =>
          wnR({
            t: `${esc(T(z[1], z[0]))}${RAR(z[0]) ? ' <span class="tg">구하기 어려움</span>' : ''}${lv > S.lv ? ` <em class="dn">레벨 ${lv} 필요</em>` : ''}`,
            s: `${ls.map(l => esc(koL(l))).join('<br>')}${g.map((v, i) => (v > 0 ? `<br><span class="up">모자란 ${RE[i]} 저항 ${v}% 채움</span>` : v < 0 ? `<br><span class="dn">${RE[i]} 저항 ${-v}% 더 모자라요</span>` : '')).join('')}${at >= 0 && cur.length > 1 ? `<br>${esc(T(KOI.R?.[cur[at]], cur[at]))} 자리` : ''}`,
            d,
            b: `<button class="btn" data-nn="${esc(z[0])}" data-ni="${at}" data-ns="${esc(s.id)}">${at < 0 ? '넣기' : '바꾸기'}</button>`
          })
        )
        .join('') || '<p class="dim">검색 결과가 없어요</p>'
  };
}
document.addEventListener('input', e => {
  if (e.target.id !== 'roq') return;
  roQ = e.target.value.trim();
  gUpL('rol', rnList(gSel()));
});
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-nb],[data-nr],[data-nd],[data-nn]');
  if (!b) return;
  const d = b.dataset;
  if (d.nb) {
    b.disabled = true;
    try {
      await loadRN();
    } catch (x) {
      b.disabled = false;
      say('룬 자료를 받지 못했어요. 다시 눌러 주세요.');
      return;
    }
    RI = d.ni !== undefined ? +d.ni : -1;
    roQ = '';
    rbUp();
    $('roq')?.focus({ preventScroll: true });
    return;
  }
  if (d.nr) {
    rbGo(() => {
      S.rn = { ...S.rn };
      delete S.rn[d.nr];
    });
    return;
  }
  const s = r.E.find(s => s.id === d.ns),
    cur = rnCur(s);
  RI = -1;
  rbGo(() => {
    S.rn = {
      ...S.rn,
      [d.ns]:
        d.nd !== undefined ? cur.filter((n, i) => i !== +d.nd) : +d.ni >= 0 ? cur.map((n, i) => (i === +d.ni ? d.nn : n)) : [...cur, d.nn]
    };
  });
});
// 모자란 저항을 룬만 바꿔서 채운다. 무기는 건드리지 않고, 저항이 아닌 룬도 저항 룬으로 바꿀 수 있다
const RSR = [
  ['Desert Rune', 0],
  ['Glacial Rune', 1],
  ['Storm Rune', 2]
];
// 완벽한 룬(22%)은 구하기 어려워 자동으로 끼우지 않는다. 직접 고를 때만 쓴다
function rnFix() {
  const lv = n => {
      const z = RNS.get(n);
      return z ? Math.max(...z[2].map(e => e[2])) : 999;
    },
    tier = b => ['Greater ', '', 'Lesser '].map(p => p + b).find(n => RNS.has(n) && lv(n) <= S.lv),
    C = RSR.map(([b, i]) => ({ n: tier(b), i })).filter(z => z.n),
    T0 = r.E.filter(
      s =>
        !/^(Weapon 1|Ring|Amulet|Belt)/.test(s.id) && rkOf(s).includes('armour') && !(s.im && s.im.rar === 'NONE') && s.name !== '보조 무기'
    );
  let R = {};
  const E1 = () => {
      const q = r.E.map(s => (R[s.id] ? rnPut({ ...s, rn: undefined }, R[s.id]) : s));
      q.swap = r.E.swap;
      return q;
    },
    miss = E2 => {
      const a = RR0.solve({ ...r, E: E2 }, [{ nodes, slots: E2, uni: WU }])[0];
      return [0, 1, 2].reduce((p, i) => p + Math.max(0, a.cap[i] - a.t[i]), 0);
    },
    d0 = X ? X.a.dps : 0;
  let cur = miss(r.E),
    n = 0;
  const m0 = cur;
  while (cur > 0 && n++ < 12) {
    let b = null;
    for (const s of T0) {
      const L = R[s.id] || rnCur(s),
        mx = rnMax(s);
      for (const c of C)
        for (let k = 0; k < Math.max(L.length + (L.length < mx ? 1 : 0), 1); k++) {
          if (k >= mx) continue;
          const q = [...L];
          q[k] = c.n;
          const sv = R;
          R = { ...R, [s.id]: q };
          const m = miss(E1());
          if (m < cur && (!b || m < b.m || (m === b.m && k >= L.length))) b = { m, R };
          R = sv;
        }
    }
    if (!b) break;
    R = b.R;
    cur = b.m;
  }
  return { R, m0, m1: cur, d: d0 };
}
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-rf]');
  if (!b) return;
  b.disabled = true;
  try {
    await loadRN();
  } catch (x) {
    b.disabled = false;
    say('룬 자료를 받지 못했어요. 다시 눌러 주세요.');
    return;
  }
  const q = rnFix(),
    k = Object.keys(q.R);
  if (!k.length) {
    b.disabled = false;
    say('룬만으로는 더 채울 수 없어요. 저항이 붙은 장비로 바꾸세요.');
    return;
  }
  rbGo(() => {
    S.rn = { ...S.rn, ...q.R };
  });
  say(
    `${k.map(i => `${sn(r.E.find(s => s.id === i))}: ${q.R[i].map(n => T(KOI.R?.[n], n)).join(', ')}`).join(' / ')}. ${q.m1 ? `원소 저항이 아직 모두 합쳐 ${q.m1}% 모자라요.` : '원소 저항을 모두 채웠어요.'}`
  );
});
// ---- 몸에 새기는 룬: 마셜 아티스트의 룬 기혈을 찍었을 때만 보이는 5칸. S.tt: 칸 번호 → 룬 이름, 0이면 비움. 없으면 불러온 것을 쓴다
const TTS = [
    ['helmet', '투구 룬', 'Helmet Rune #1'],
    ['body armour', '갑옷 룬 1', 'Body Armour Rune #1'],
    ['body armour', '갑옷 룬 2', 'Body Armour Rune #2'],
    ['gloves', '장갑 룬', 'Gloves Rune #1'],
    ['boots', '장화 룬', 'Boots Rune #1']
  ],
  ttOn = () => !!r && r.A.order.includes(39552),
  ttAt = i => (S.tt?.[i] !== undefined ? S.tt[i] || null : IM?.tt?.[TTS[i - 1][2]] || null),
  ttKs = i => [TTS[i - 1][0], 'armour'],
  // 룬 전용 칸이라 영혼 핵과 우상은 못 새긴다
  ttR = z => z[2].some(e => e[3] === 'Rune'),
  ttNm = n => T(KOI?.R?.[n] || RNS?.get(n)?.[1], n);
// 새긴 룬의 효과를 장비 하나처럼 묶어서 계산에 넣는다
function ttSlot(o = {}) {
  const N = [1, 2, 3, 4, 5].map(i => [i, o[i] !== undefined ? o[i] : ttAt(i)]).filter(z => z[1]),
    lines = rnSum(N.flatMap(([i, n]) => rnL(n, ttKs(i)))),
    tr = lines.map(l => [l, IP?.ko(l) || koS(l) || l]);
  return lines.length
    ? {
        id: 'Tattoo',
        name: '몸에 새긴 룬',
        sl: '룬',
        key: 'Tattoo|',
        use: [],
        uni: [],
        mods: tr,
        base: ['', '', 0],
        im: { rar: 'MAGIC', name: 'Tattoo', base: '', lines, tr, u: null, ty: '', qual: 0, rl: [], rn: [], sk: 0, inf: lines.map((l, i) => ({ i, src: l, raw: [l], g: 'R' })) }
      }
    : null;
}
function applyTat() {
  if (!RNS || !ttOn()) return;
  const z = ttSlot(),
    sw = r.E.swap;
  if (z) r.E = [...r.E.filter(s => s.id !== 'Tattoo'), z];
  r.E.swap = sw;
}
const ttTry = o => {
  const z = ttSlot(o),
    E2 = [...r.E.filter(s => s.id !== 'Tattoo'), ...(z ? [z] : [])],
    x = X && K.calc({ ...r, E: E2 }, { boss: S.boss, q: S.q, uni: WU, part }, nodes);
  return { d: x ? x.a.dps / Math.max(1, X.a.dps) - 1 : 0, t: RR0.solve({ ...r, E: E2 }, [{ nodes, slots: E2, uni: WU }])[0].t };
};
// PoB로 내보낼 룬
const ttPob = () => (ttOn() ? Object.fromEntries(TTS.map((z, i) => [z[2], ttAt(i + 1)]).filter(z => z[1])) : {});
let ttQ = '';
function ttList(i) {
  const ks = ttKs(i),
    q = nzt(ttQ),
    a = RSV[0],
    gap = t => [0, 1, 2, 3].map(k => (k === 3 && a.imm ? 0 : Math.max(0, a.cap[k] - t[k]))),
    m0 = gap(a.t),
    RE = ['화염', '냉기', '번개', '카오스'];
  const L = [...RNS.values()]
    .filter(ttR)
    .map(z => ({ z, ls: rnL(z[0], ks), lv: Math.max(0, ...z[2].filter(e => ks.includes(e[0])).map(e => e[2])) }))
    .filter(
      ({ z, ls, lv }) =>
        ls.length && lvOk(lv) && z[0] !== ttAt(i) && (!q || nzt(`${z[1] || ''}${z[0]}${ls.map(l => l + koL(l)).join(' ')}`).includes(q))
    )
    .map(z => {
      const t = ttTry({ [i]: z.z[0] }),
        g = gap(t.t).map((v, k) => m0[k] - v);
      return { ...z, d: t.d, g, v: t.d * 100 + g.reduce((p, v) => p + v, 0) * 0.8 - (z.lv > S.lv ? 100 : 0) - (RAR(z.z[0]) ? 12 : 0) };
    })
    .sort((x, y) => y.v - x.v);
  return (
    `<p class="dim">${L.length ? `이 칸에 새길 수 있는 룬 ${L.length}개${L.length > 20 ? ', 좋은 20개부터 보여요' : ''}` : '검색 결과가 없어요'}</p>` +
    L.slice(0, 20)
      .map(
        ({ z, ls, lv, d, g }) =>
          `<div class="opt"><div class="gr"><b>${esc(T(z[1], z[0]))}</b>${RAR(z[0]) ? ' <span class="tg">구하기 어려움</span>' : ''}${lv > S.lv ? ` <small class="dn">레벨 ${lv} 필요</small>` : ''}${addD(d)}${g.map((v, k) => (v > 0 ? ` <small class="up">모자란 ${RE[k]} 저항 ${v}% 채움</small>` : '')).join('')}<small class="ef">${ls.map(l => esc(koL(l))).join('<br>')}</small></div><button class="btn" data-tt="${esc(z[0])}">새기기</button></div>`
      )
      .join('')
  );
}
// 장비 칸에 보여 줄 모양
const ttCell = i => {
  const n = ttAt(i);
  return n && RNS ? { rar: 'mg', rows: [], u: null, b: n, n1: ttNm(n), n2: '' } : null;
};
function ttDet() {
  const i = +gk.slice(-1),
    n = ttAt(i);
  return (
    gHd(TTS[i - 1][1], '', '') +
    `<div class="gv-d2">${
      n
        ? `<section class="gb"><h3>${esc(ttNm(n))}</h3><div class="gi">${RNS ? rnL(n, ttKs(i)).map(l => `<p>${esc(koL(l))}</p>`).join('') : ''}${gyV ? '' : '<button class="btn" data-tt="">빼기</button>'}</div></section>`
        : '<p class="dim">비어 있음</p>'
    }${gyV ? '' : `<section class="gb"><h3>${n ? '바꿀 룬' : '새길 룬'}</h3><div class="gi">${RNS && KOI ? `<input id="ttq" value="${esc(ttQ)}" placeholder="룬·효과 검색" aria-label="룬 검색" autocomplete="off"><div class="axl" id="ttl">${ttList(i)}</div>` : '<p class="dim">룬 자료를 불러오는 중이에요.</p>'}</div></section>`}<div class="gv-sd" id="gsd" data-key="${esc(gk)}"><p class="dim">룬 기혈로 몸에 새기는 룬이에요. 장비의 룬 소켓과 따로 셈해요.</p></div></div>`
  );
}
document.addEventListener('input', e => {
  if (e.target.id !== 'ttq') return;
  ttQ = e.target.value.trim();
  $('ttl').innerHTML = ttList(+gk.slice(-1));
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-tt]');
  if (!b) return;
  const i = +gk.slice(-1);
  ttQ = '';
  rbGo(() => (S.tt = { ...S.tt, [i]: b.dataset.tt || 0 }));
});
// ---- 육성 탭: 레벨 순서대로 할 일
// 가이드에서는 구간 끝 레벨까지 나오는 필수 퀘스트를 모두 끝낸 것으로 센다
const gqW = L => GQ.reduce((a, [, Q]) => a + Q.reduce((b, q) => b + (q[3] === 'pt' && q[4] <= L ? 2 : 0), 0), 0),
  lvW = L => (GM ? gqW(L) : ZZ.avail(L)),
  lvP = L => (GM ? Math.min(123, L - 1 + gqW(L)) : Math.min(123, L - 1 + Math.round(24 * Math.min(1, L / 65)))),
  lvAt = k => {
    let L = 1;
    while (L < 100 && lvP(L) < k) L++;
    return L;
  },
  gemLv = g => K.GL[Math.max(1, g.T || 1) - 1] || 1,
  supLv = [1, 1, 16, 33, 45, 55];
// 주력 스킬을 쓰기 전까지 쓸 스킬: 같은 무기로, 더 일찍 쓸 수 있는 것
const UTL = new Set([
  'Shroud',
  'Engage',
  'Frost Bomb',
  'Frost Wall',
  'Toxic Growth',
  'Tempest Bell',
  'Rending Dash',
  'Shield Wall',
  'Leap Slam',
  'Storm Lance',
  'Perfect Strike',
  'Bone Cage',
  'Shadow Assault',
  'Cobra Lash',
  "Bloodhound's Mark",
  'Living Bomb',
  'Blood Hunt',
  'Dark Effigy',
  'Devour'
]);
function earlyOf(need) {
  const cls = D.C[S.cls].n,
    M = r.P.g,
    me = M.st.filter(t => /Slam|Strike|Channel|Minion|Lightning|Cold|Fire|Chaos|Physical/.test(t)),
    out = [];
  const L = D.G0.filter(
    g =>
      g !== M &&
      E.isMain(g) &&
      gemLv(g) < need &&
      !UTL.has(g.n) &&
      (g.n !== 'Shockwave Totem' || cls === 'Warrior') &&
      K.parts(g).length &&
      !g.sp &&
      !g.st.includes('Warcry') &&
      E.weaponsFor(g, cls, S.asc).includes(r.P.weapon)
  ).map(g => ({
    g,
    lv: gemLv(g),
    v: (g.w && !/Any/.test(g.w) ? 2 : 0) + (g.st.includes('Area') ? 1 : 0) + 3 * me.filter(t => g.st.includes(t)).length
  }));
  const best = (a, b) => L.filter(z => z.lv >= a && z.lv <= b).sort((x, y) => y.v - x.v || x.lv - y.lv)[0];
  const a = best(1, 6),
    b = best(10, need - 8);
  if (a) out.push(a);
  if (b && (!a || b.v > a.v - 2)) out.push(b);
  return out;
}
let LVD = null;
function lvl() {
  if (S.tab !== 'lvl') {
    LVD = null;
    return;
  }
  if (LVD === r && $('t-lvl').dataset.k === nodes.length + S.lang) return;
  LVD = r;
  $('t-lvl').dataset.k = nodes.length + S.lang;
  const g = r.P.g,
    need = gemLv(g),
    A = E.AN[S.asc],
    ev = [],
    add = (lv, t, h, s = '') => ev.push({ lv, t, h, s }),
    now = IM ? S.lv : 1;
  if (!IM) {
    const e = earlyOf(need);
    if (need > 1) for (const z of e) add(z.lv, 'gem', `${gl(z.g)} 쓰기`, `주력 스킬을 쓰기 전까지 버티는 스킬이에요.`);
    add(need, 'gem', `주력 스킬 ${gl(g)} 쓰기`, `${skc(g)}`);
    const st = K.stages(r);
    for (const x of st.rows) add(x.lv, 'sup', `보조 젬 ${x.n}칸: ${x.g.map(q => gl(q.s)).join(', ')}`, `${ORB[x.n] || ''}`);
    r.T.order.forEach((i, k) => {
      const n = E.N.get(i);
      if (n.t === 1 || n.t === 2) add(lvAt(k + 1), 'node', `<b>${esc(nm(n))}</b>`, (n._s || n.s).slice(0, 3).map(line).join(', '));
    });
  } else {
    const M = IM,
      on = SYN.on,
      L0 = lvP(S.lv),
      o = { boss: S.boss, q: 0.75, uni: WU, part: X ? X.m : null, pts: lvP(Math.min(100, S.lv + 12)) };
    let P = null;
    try {
      P = AV.plan(r, nodes, o, M, S.ws.ns, on);
    } catch (x) {
      console.warn(x);
    }
    const ad = P?.part?.add || [];
    let k = 0;
    for (const i of ad) {
      k++;
      const n = E.N.get(i);
      if (n.t === 1 || n.t === 2)
        add(Math.max(now, lvAt(nodes.length + k)), 'node', `<b>${esc(nm(n))}</b>`, (n._s || n.s).slice(0, 3).map(line).join(', '));
    }
    const me = M.act.get(g.n),
      nx = K.GL.findIndex(x => x > S.lv);
    if (me && me.lv && nx > 0 && me.lv < 20)
      for (const i of [nx, nx + 1, nx + 2]) if (K.GL[i] && K.GL[i] <= 90) add(K.GL[i], 'gem', `${gl(g)} 젬 ${i + 1}레벨로 올리기`);
  }
  let used = 0;
  const ord = IM ? [...r.A.order, ...(r.R0?.A || []).filter(i => !r.A.order.includes(i))] : r.A.order,
    have = IM ? aCost(r.A.order) : 0;
  let tot = 0;
  const cap = [24, 45, 60, 75];
  for (const i of ord) {
    const n = A.get(i);
    if (!n) continue;
    if (!n.e.f) used++;
    if (used > 8) break;
    if (IM && r.A.order.includes(i)) continue;
    if (n.t === 1)
      add(
        Math.max(now, cap[Math.min(3, Math.floor(Math.max(0, used - 1) / 2))]),
        'asc',
        `전직 노드 <b>${esc(nm(n))}</b>${IM ? ' (전직 포인트가 남아 있거나 새로 얻었을 때)' : ''}`,
        n.s.slice(0, 2).map(line).join(', ')
      );
  }
  for (const s of r.E) {
    const q = REC[s.id]?.find(z => z.tier === 1 && !z.x) || null;
    if ((q && WU[s.id] !== q.u && (!IM || q.u.l > now)) || (q && !IM))
      add(Math.max(now, q.u.l || 1), 'gear', `${esc(sn(s))}에 고유 <span class="u">${esc(gn(q.u))}</span>`, `${esc(why1(q))}`);
  }
  if (!IM) {
    let sp = 0;
    for (const z of r.S.use) {
      sp += z.c;
      add(
        Math.max(gemLv(z.g), sp > 60 ? 55 : sp > 30 ? 30 : 14),
        'spi',
        `정신력 스킬 ${gl(z.g)} 켜기`,
        `정신력 ${z.c}. ${esc(S.lang === 'en' ? sRole(z.g) || '' : roleOf(z.g))}`
      );
    }
    add(65, 'gear', '원소 저항 75% 맞추기', '엔드게임에 들어가면 저항이 60% 깎여요. 룬과 반지, 장화로 채우세요.');
  }
  ev.sort((a, b) => a.lv - b.lv);
  const BR = IM
      ? [...new Set(ev.map(z => z.lv))].map(l => [l, l])
      : [
          [1, 11],
          [12, 23],
          [24, 35],
          [36, 47],
          [48, 59],
          [60, 74],
          [75, 100]
        ],
    TG = { gem: '스킬', sup: '보조 젬', node: '패시브', asc: '전직', gear: '장비', spi: '정신력' };
  const row = z =>
    `<li><span class="tg lt-${z.t}">${TG[z.t]}</span><div class="gr">${z.h}${z.s ? `<small class="ef">${z.s}</small>` : ''}</div>${IM ? '' : `<small class="dim">레벨 ${z.lv}</small>`}</li>`;
  $('t-lvl').innerHTML =
    `<h2 style="font-size:24px">${IM ? `레벨 ${S.lv} 다음에 할 일` : `${esc(cn(S.asc))} ${esc(gn(g))} 육성 순서`}</h2><p class="dim">${IM && S.lv >= 100 ? '' : IM ? '지금 찍은 패시브를 그대로 두고, 앞으로 얻을 포인트로 무엇을 찍으면 좋은지 계산했어요. 위에서부터 차례로 하세요.' : '이 빌드를 1레벨부터 키울 때 위에서부터 따라 하세요. 패시브 레벨은 캠페인 보상 포인트를 제때 받았을 때 기준이고, 전직 노드 레벨은 전직 시험을 보기 좋은 대략의 시점이에요.'}</p>${
      BR.map(([a, b]) => {
        const L = ev.filter(z => z.lv >= a && z.lv <= b);
        return L.length
          ? `<section class="lvb"><h3>${IM ? (a === now ? '지금 바로' : `레벨 ${a}`) : b === 100 ? `레벨 ${a} 이후` : `레벨 ${a}~${b}`}</h3><ol class="lvl">${L.map(row).join('')}</ol></section>`
          : '';
      }).join('') || `<p>${S.lv >= 100 ? '100레벨이라 새로 찍을 포인트가 없어요.' : '지금 레벨에서 더 할 일을 찾지 못했어요.'} 장비와 저항은 최종 분석에서 확인하세요.</p>`
    }`;
}
// ---- 젬 툴팁: 이름 위에 1초 머물면 한글 설명과 수치를 보여 준다 (클릭하면 그대로 poe2db)
let TIPS = null;
fetch(AT + 'tips.json?v=6f4c204d')
  .then(x => x.json())
  .then(x => {
    TIPS = x;
    if (r) gems();
  })
  .catch(() => {
    TIPS = { P: {}, G: {} };
  });
const TGK = {
  Attack: '공격',
  Spell: '주문',
  Melee: '근접',
  Slam: '강타',
  Strike: '타격',
  AoE: '범위',
  Area: '범위',
  Duration: '지속시간',
  Projectile: '투사체',
  Fire: '화염',
  Cold: '냉기',
  Lightning: '번개',
  Physical: '물리',
  Chaos: '카오스',
  Warcry: '함성',
  Trigger: '발동',
  Nova: '폭발 파동',
  Minion: '소환수',
  Totem: '토템',
  Channelling: '집중 유지',
  Channel: '집중 유지',
  Buff: '버프',
  Curse: '저주',
  Mark: '징표',
  Herald: '전령',
  Aura: '오라',
  Persistent: '지속 효과',
  Grenade: '유탄',
  Ammunition: '탄약',
  Crossbow: '석궁',
  Bow: '활',
  Spear: '창',
  Travel: '이동',
  Critical: '치명타',
  Chaining: '연쇄',
  Detonator: '기폭',
  Companion: '동료',
  Shapeshift: '형태 변환',
  Bear: '곰',
  Wolf: '늑대',
  Werewolf: '늑대인간',
  Wyvern: '와이번',
  Banner: '깃발',
  Meta: '메타',
  Invocation: '기원',
  Offering: '공물',
  Orb: '구슬',
  Storm: '폭풍',
  Wall: '벽',
  Plant: '식물',
  Wind: '바람',
  Trap: '덫',
  Command: '명령',
  Remnant: '잔류물',
  Payoff: '마무리',
  Conditional: '조건부',
  Staged: '단계',
  Sustained: '연속',
  Barrageable: '연발 가능',
  Hazard: '위험 요소',
  Skeleton: '해골',
  Undead: '언데드',
  Hex: '저주',
  Shield: '방패',
  Quarterstaff: '육척봉'
};
const TNO = [
  [/cooldown/, '재사용 대기시간 회복 속도'],
  [/area_of_effect/, '범위'],
  [/projectile_speed/, '투사체 속도'],
  [/reload_speed/, '재장전 속도'],
  [/attack_and_cast_speed|skill_speed/, '스킬 속도'],
  [/attack_speed/, '공격 속도'],
  [/cast_speed/, '시전 속도'],
  [/critical_strike_chance/, '치명타 확률'],
  [/critical_strike_multiplier/, '치명타 피해'],
  [/accura/, '정확도'],
  [/knockback_distance/, '밀어내는 거리'],
  [/stun_multiplier|stun_damage/, '기절 축적'],
  [/freeze_multiplier/, '동결 축적'],
  [/pin_buildup|pin_damage/, '고정 축적'],
  [/armour_break_amount|armour_break_taken/, '방어구 파괴량'],
  [/chance_to_shock/, '감전 확률'],
  [/chance_to_ignite/, '점화 확률'],
  [/ignite_effect/, '점화 피해'],
  [/poison_effect/, '중독 피해'],
  [/bleed\w*_effect/, '출혈 피해'],
  [/damaging_ailment_effect/, '피해 상태 이상 효과'],
  [/shock_effect/, '감전 효과'],
  [/blind_effect/, '실명 효과'],
  [/curse_effect/, '저주 효과'],
  [/remnant_effect/, '잔류물 효과'],
  [/curse_delay/, '저주가 걸리는 시간'],
  [/ignite_duration/, '점화 지속시간'],
  [/shock_duration/, '감전 지속시간'],
  [/freeze_duration/, '동결 지속시간'],
  [/poison_duration/, '중독 지속시간'],
  [/pin_duration/, '고정 지속시간'],
  [/detonation_time/, '폭발까지 걸리는 시간'],
  [/_duration/, '지속시간'],
  [/minion_damage_taken/, '소환수가 받는 피해'],
  [/minion_life|companion_life/, '소환수 생명력'],
  [/totem_life/, '토템 생명력'],
  [/shade_maximum_life/, '그림자 생명력'],
  [/minion_damage/, '소환수 피해'],
  [/damage_over_time/, '지속 피해'],
  [/physical_damage_taken/, '적이 받는 물리 피해'],
  [/cold_and_lightning_damage/, '냉기와 번개 피해'],
  [/fire_and_lightning_damage/, '화염과 번개 피해'],
  [/cold_and_fire_damage/, '냉기와 화염 피해'],
  [/elemental_damage/, '원소 피해'],
  [/physical_damage/, '물리 피해'],
  [/spell_damage/, '주문 피해'],
  [/melee_damage/, '근접 피해'],
  [/projectile_damage/, '투사체 피해'],
  [/hit_damage/, '명중 피해'],
  [/area_damage/, '범위 피해'],
  [/thorns_damage/, '가시 피해'],
  [/mana_regeneration/, '마나 재생'],
  [/movement_speed_penalty/, '사용 중 이동 속도 감소량'],
  [/movement_speed/, '이동 속도'],
  [/energy_generated/, '에너지 획득'],
  [/pickup_range/, '줍는 거리'],
  [/life_recovery/, '생명력 회복량'],
  [/inspiration_cost|_cost_\+%/, '소모량'],
  [/damage/, '피해']
];
const TCO = [
  [/low_life/, '생명력 낮을 때'],
  [/consume_enemy_freeze|frozen/, '동결된 적'],
  [/fully_broken_armour/, '방어구 파괴된 적'],
  [/bleeding/, '출혈 중인 적'],
  [/from_distance/, '거리에 따라 최대'],
  [/per_second/, '1초마다'],
  [/per_combo_stack/, '연계 하나마다'],
  [/pierced/, '관통할 때마다'],
  [/after_chaining/, '연쇄할 때마다'],
  [/per_broken_seal/, '봉인 하나마다'],
  [/not_at_maximum_rage/, '격노가 최대가 아닐 때'],
  [/above_90/, '마나 90% 이상일 때'],
  [/past_8_seconds/, '최근 8초 조건'],
  [/with_momentum/, '충분히 움직였을 때'],
  [/unique_spells/, '다른 주문 하나마다'],
  [/matching_direction/, '방향이 맞을 때'],
  [/full_life/, '생명력 가득 찬 적'],
  [/below_1_second/, '1초 이하 효과'],
  [/ailment_consumed/, '상태 이상을 소모했을 때'],
  [/while_channelling/, '집중 유지 중'],
  [/_cap$/, '최대'],
  [/missing_mana/, '마나가 덜 찼을 때']
];
const TEX = [
  [/^number_of_additional_projectiles$/, v => `투사체 +${v}개`],
  [/^number_of_chains$/, v => `연쇄 +${v}회`],
  [/^base_chance_to_pierce_%/, v => `관통 확률 ${v}%`],
  [
    /%_to_gain_as_(\w+?)(_with.*)?$/,
    (v, m) =>
      `피해의 ${v}%만큼 ${{ fire: '화염', cold: '냉기', lightning: '번개', chaos: '카오스', physical: '물리' }[m[1]] || ''} 피해 추가`
  ],
  [/inflict_bleeding_%/, v => `출혈 확률 ${v}%`],
  [/chance_to_poison/, v => `중독 확률 ${v}%`],
  [/^gain_x_rage_on_melee_hit/, v => `적중 시 격노 +${v}`],
  [/slam_aftershock_chance/, v => `여진 확률 ${v}%`],
  [/penetrate_elemental/, v => `원소 저항 ${v}% 관통`],
  [/skill_gem_level_\+$/, v => `해당 스킬 레벨 +${v}`],
  [/^support_hourglass_display/, v => `재사용 대기시간 ${v / 1000}초`],
  [/^ancestral_slam_interval|^ancestral_call_.*interval/, v => `${v / 1000}초마다 선조의 힘 발동`],
  [/number_of_crossbow_bolts/, v => `볼트 +${v}발`],
  [/life_leech_from_physical.*permyriad/, v => `물리 피해의 ${v / 100}%를 생명력으로 흡수`],
  [/mana_leech_from_physical.*permyriad/, v => `물리 피해의 ${v / 100}%를 마나로 흡수`],
  [/gain_1_more_charge/, v => `충전 추가 획득 확률 ${v}%`],
  [/charge_skip_consume|rage_skip_consume/, v => `소모하지 않을 확률 ${v}%`],
  [/consumes_X_rage/, v => `격노 ${v} 소모`],
  [/ice_bite_buff_grant/, v => `냉기 피해 ${v}% 추가`],
  [/innervate_buff_grant|thrill.*lightning/, v => `번개 피해 ${v}% 추가`],
  [/inflict_exposure|apply_exposure/, v => `노출 ${v / 1000}초`],
  [/base_buff_duration$|buff_(base_)?duration_ms$/, v => `버프 지속시간 ${v / 1000}초`],
  [/number_of_additional_fissures/, v => `균열 +${v}개`],
  [/branching_fissures/, v => `갈라지는 균열 ${v}개`],
  [/chain_1_extra_time_from_terrain/, v => `지형에서 튕길 확률 ${v}%`],
  [/^warcry_grant_X_rage/, v => `적 위력 5마다 격노 +${v}`],
  [/chance_to_not_consume_ammo/, v => `볼트를 쓰지 않을 확률 ${v}%`],
  [/^faster_burn_%/, v => `점화 피해가 ${v}% 빨리 들어감`],
  [/base_maximum_seals/, v => `봉인 최대 ${v}개`],
  [/number_of_additional_poison/, v => `중독 중첩 +${v}`],
  [/maim_on_hit/, v => `불구 확률 ${v}%`],
  [/recover_%_maximum_life_on_(cull|kill)/, v => `생명력 ${v}% 회복`],
  [/recover_%_maximum_mana_on_cull/, v => `마나 ${v}% 회복`],
  [/minion_elemental_resistance/, v => `소환수 원소 저항 +${v}%`],
  [/totem_elemental_resistance/, v => `토템 원소 저항 +${v}%`],
  [/(minimum_added_fire)/, () => ''],
  [/^base_limit_\+$/, v => `최대 개수 +${v}`],
  [/number_of_combo_stacks/, v => `연계 ${v}번 필요`],
  [/create_additional_remnant/, v => `잔류물이 더 나올 확률 ${v}%`],
  [/refresh_ignite/, v => `점화 갱신 확률 ${v}%`],
  [/endurance_charge/, v => (/chance/.test('') ? '' : '')],
  [/chance_to_not_consume_corpse/, v => `시체를 남길 확률 ${v}%`],
  [/^skill_rapid_fire_repeats/, v => `봉인 하나마다 ${v}회 반복`],
  [/^base_critical_strike_multiplier_\+/, v => `치명타 피해 +${v}%`],
  [/support_critical.*_\+$/, v => `치명타 피해 +${v}%`]
];
function supNum(s) {
  const o = [];
  for (const [i, v] of s.s || []) {
    if (!v) continue;
    let t = '';
    const e = TEX.find(z => z[0].test(i));
    if (e) t = e[1](v, i.match(e[0]));
    else if (/\+%/.test(i)) {
      const c = TCO.find(z => z[0].test(i)),
        n = TNO.find(z => z[0].test(i));
      if (n && (c || !/(^|_)(if|while|vs|when|per|against|on)_/.test(i)))
        t = `${n[1]} ${Math.abs(v)}% ${/_final/.test(i) ? (v > 0 ? '증폭' : '감폭') : v > 0 ? '증가' : '감소'}${c ? ` (${c[1]})` : ''}`;
    }
    if (t && !o.includes(t)) o.push(t);
  }
  return o.slice(0, 6);
}
function gemTip(n) {
  if (n[0] === '#') return mTip(n);
  const s = D.P.find(q => q.n === n),
    g = s ? null : D.G.find(q => q.n === n),
    z = s || g;
  if (!z) return '';
  const L = [],
    B = [];
  const row = (a, b) => `<li><span>${a}</span><b>${b}</b></li>`;
  if (s) {
    const on = r.U.main.some(q => q.s === s),
      fit = E.fits(r.P.g, s),
      y = fit ? yT(AV.synOf(s, r, SYN.near)) : '',
      pc = ((r.P.U && r.P.U.s && r.P.U.s.g.find(q => q[0] === n)) || [])[1];
    let gv = 0;
    if (on && X) gv = Math.max(...X.gain(q => q.n === '보조 젬' && q.id === n));
    else if (fit && !r.U.main.some(q => (q.s.f || q.s.n) === (s.f || s.n)))
      gv = addRun({ U: { ...r.U, main: [...r.U.main, { s, v: 0, pct: 0 }] } });
    L.push(...supNum(s).map(t => `<li>${t}</li>`));
    if (fit) {
      if (Math.abs(gv) > 0.004) B.push(row(on ? `${esc(gn(r.P.g))} DPS (장착 중)` : `${esc(gn(r.P.g))}에 넣으면 DPS`, spc(gv)));
      else B.push(row(`${esc(gn(r.P.g))} DPS`, '계산 제외 효과'));
      if (y) B.push(row('시너지', y));
      if (pc) B.push(row('같은 빌드 유저', `${Math.round(pc)}%`));
    } else B.push(`<li class="dim">${esc(gn(r.P.g))}에는 꽂을 수 없는 젬이에요.</li>`);
    const use = [...r.F, ...r.S.use].filter(q => [...(q.sup || []), ...(q.lin || [])].some(p => p.s === s)).map(q => gn(q.g));
    if (use.length) B.push(row('꽂은 곳', esc(use.join(', '))));
  } else {
    const me = IM && IM.act.get(n),
      lv = (me && me.lv) || Math.max(1, K.GL.filter(x => x <= S.lv).length),
      c = g.c,
      p = c.p[0],
      tg = [
        ...new Set(
          g.g
            .split(/,\s*/)
            .map(t => TGK[t] || '')
            .filter(Boolean)
        )
      ];
    if (tg.length) L.push(`<li class="dim">${tg.join(', ')}</li>`);
    if (p && p.bm && p.at) L.push(row(`공격 피해 (${lv}레벨)`, `${Math.round(p.bm[Math.min(p.bm.length, lv) - 1] * 100)}%`));
    if (!(p && p.at) && c.ct && !g.st.includes('Warcry') && !g.sp) L.push(row('시전 시간', `${c.ct}초`));
    if (c.cd) L.push(row('재사용 대기시간', `${c.cd}초`));
    if (g.sp) L.push(row('정신력', g.sp));
    for (const t of qFx(g, gQ(g) || 20)) L.push(row(`퀄리티 ${gQ(g) || 20}%`, esc(t)));
    const y = g === r.P.g ? '' : yT(AV.synSk(g, r, SYN.near)),
      u = r.P.U && r.P.U.e,
      pc = u ? Math.max(E.pctOf(u.m, n), E.pctOf(u.p, n)) : 0;
    if (y) B.push(row(`${esc(gn(r.P.g))} 시너지`, y));
    if (pc) B.push(row('같은 빌드 유저', `${Math.round(pc)}%`));
  }
  const q = s ? (s.L ? '계보 보조 젬 (드롭·거래)' : `보조 젬${s.T ? `, 미가공 보조 ${s.T}레벨` : ''}`) : g.sp ? '정신력 스킬' : '스킬 젬';
  return `<div class="gth"><i class="gem" style="background:${s ? SC[s.c] || SC[4] : EC[elOf(g)] || 'var(--ac)'}"></i><b>${esc(gn(z))}</b><small>${q}</small></div><div class="gtb"><p>${esc(S.lang === 'en' ? z.d : (TIPS && TIPS[s ? 'P' : 'G'][n]) || '')}</p>${L.length ? `<ul>${L.join('')}</ul>` : ''}${B.length ? `<ul class="gtx">${B.join('')}</ul>` : ''}<small class="dim">이름을 누르면 poe2db에서 자세히 볼 수 있어요.</small></div>`;
}
const GT = document.createElement('div');
GT.id = 'gtip';
GT.setAttribute('role', 'tooltip');
GT.hidden = true;
document.body.append(GT);
let gtT = 0,
  gtPin = false,
  gtA = null,
  gtL = 0;
const gtHide = () => {
  clearTimeout(gtT);
  gtA?.removeAttribute('aria-describedby');
  gtA = null;
  gtPin = false;
  GT.hidden = true;
  GT.classList.remove('sp');
};
function gtShow(a) {
  if (!a.isConnected || !r) return;
  const wait = !skOk(),
    o = skOk() && skOf(a.dataset.gt),
    h = wait ? '<p class="dim">불러오는 중…</p>' : o ? skPop(o) : gemTip(a.dataset.gt);
  if (!h) return;
  GT.classList.toggle('sp', !!o);
  GT.classList.toggle('wide', !!o && !!(o.tb || o.x));
  GT.innerHTML = h;
  GT.hidden = false;
  a.setAttribute('aria-describedby', 'gtip');
  const b = a.getBoundingClientRect(),
    w = GT.offsetWidth,
    H = GT.offsetHeight,
    // 설명창은 누른 곳의 왼쪽에 먼저 띄운다
    x = o && b.left - w - 14 > 0 ? b.left - w - 14 : Math.max(8, Math.min(innerWidth - w - 8, b.left)),
    up = b.bottom + 8 + H > innerHeight && b.top - 8 - H > 0;
  GT.style.left = x + 'px';
  GT.style.top =
    Math.max(8, o && x + w < b.left ? Math.min(b.top, innerHeight - H - 8) : up ? b.top - 8 - H : Math.min(b.bottom + 8, innerHeight - H - 8)) +
    'px';
  if (wait)
    skLoad().then(ok => {
      if (gtA !== a || GT.hidden) return;
      if (ok) gtShow(a);
      else GT.innerHTML = '<p class="dim">불러오지 못했어요. 다시 눌러 주세요.</p>';
    });
}
const gtArm = (a, ms) => {
    if (gtA === a) {
      clearTimeout(gtL);
      return;
    }
    gtHide();
    gtA = a;
    gtT = setTimeout(() => gtShow(a), ms);
  },
  gtOf = e => e.target.closest?.('[data-gt]');
document.addEventListener('pointerover', e => {
  if (e.pointerType === 'touch') return;
  const a = gtOf(e);
  if (gtPin) return;
  if (a) gtArm(a, S.lang !== 'en' ? 350 : 1000);
  else if (gtA && !e.target.closest?.('#gtip')) {
    clearTimeout(gtL);
    gtL = setTimeout(gtHide, GT.hidden ? 0 : 180);
  } else clearTimeout(gtL);
});
document.addEventListener('focusin', e => {
  const a = gtOf(e);
  if (a && a.matches(':focus-visible')) gtArm(a, 1000);
  else if (!gtPin && !e.target.closest?.('#gtip')) gtHide();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !GT.hidden) gtHide();
});
addEventListener('scroll', e => GT.contains(e.target) || gtHide(), true);
addEventListener('resize', gtHide);
let gtP = 0;
document.addEventListener('pointerdown', e => {
  if (e.target.closest?.('#gtip')) return;
  gtHide();
  gtP = 0;
  const a = gtOf(e);
  if (a && e.pointerType === 'touch') {
    gtA = a;
    gtT = setTimeout(() => {
      gtP = 1;
      gtShow(a);
    }, 550);
  }
});
document.addEventListener('pointercancel', () => {
  if (GT.hidden) gtHide();
});
document.addEventListener('pointerup', () => {
  if (GT.hidden) clearTimeout(gtT);
});
document.addEventListener('contextmenu', e => {
  if (gtP && gtOf(e)) e.preventDefault();
});
document.addEventListener(
  'click',
  e => {
    if (gtP && gtOf(e)) {
      e.preventDefault();
      gtP = 0;
    }
  },
  true
);
// 전직 판: 노드에 마우스를 올리면 효과와 필요한 포인트를 보여 준다
function aTip(g) {
  const n = aM()?.get(+g.dataset.a);
  if (!n || !g.isConnected || n.t === 5) return;
  const L = r.A.order,
    on = L.includes(n.id),
    N = on ? aCut(L, n.id) : aAdd(L, n.id),
    c = N ? Math.abs(aCost(N) - aCost(L)) : 0,
    lost = on ? L.filter(i => i !== n.id && !N.includes(i) && aM().get(i).t === 1) : [],
    ro = GM && gyV,
    left = aMax() - aCost(L);
  const how =
    ro || !N
      ? ''
      : on
        ? `누르면 빠져요. ${c}점 돌려받아요${lost.length ? `. ${esc(aNm(lost))}도 같이 빠져요` : ''}`
        : aCost(N) > aMax()
          ? `<span class="dn">${c}점 필요, ${left}점 남음</span>`
          : c
            ? `누르면 찍혀요. ${c}점 들어요`
            : '누르면 찍혀요. 무료예요';
  GT.innerHTML = `<div class="atp">${nicH(n.id)}<b class="${on ? 'up' : ''}">${esc(nm(n))}</b>${n.s.length ? `<ul>${n.s.map(i => `<li>${line(i)}</li>`).join('')}</ul>` : ''}${n.e.o ? `<p><b>하나를 골라요</b></p><ul>${n.e.o.map(q => `<li><b>${esc(T(q[3], q[0]))}</b> ${q[1].map(line).join(', ')}</li>`).join('')}</ul>` : ''}${how ? `<p class="dim">${how}</p>` : ''}${N && !ro && n.t === 1 ? addD(aDps(N)) : ''}</div>`;
  GT.hidden = false;
  const b = g.getBoundingClientRect(),
    w = GT.offsetWidth,
    H = GT.offsetHeight,
    rt = b.right + 12 + w < innerWidth;
  GT.style.left = (rt ? b.right + 10 : Math.max(8, b.left - w - 10)) + 'px';
  GT.style.top = Math.max(8, Math.min(b.top + b.height / 2 - 24, innerHeight - H - 8)) + 'px';
}
{
  let t = 0,
    cur = null;
  const out = () => {
    clearTimeout(t);
    if (cur !== null) {
      cur = null;
      gtHide();
    }
  };
  $('t-asc').addEventListener('pointerover', e => {
    if (e.pointerType === 'touch') return;
    const g = e.target.closest('g.an:not(.st)');
    if (!g) {
      out();
      return;
    }
    if (cur === g.dataset.a && !GT.hidden) return;
    clearTimeout(t);
    cur = g.dataset.a;
    t = setTimeout(() => aTip($('t-asc').querySelector(`g[data-a="${cur}"]`) || g), 120);
  });
  $('t-asc').addEventListener('pointerleave', out);
}
// ---- 장비 수치 조절: 불러온 내 장비와 수치가 변하는 고유
const NUMR = /-?\d+(?:\.\d+)?/g,
  TOKR = /\((-?[\d.]+)-(-?[\d.]+)\)|\d+(?:\.\d+)?/g,
  IVA = t => String(t).replace(/^(\{[^}]*\})*/, '');
const toks = l => [...l.matchAll(TOKR)].map(m => (m[1] !== undefined ? { lo: +m[1], hi: +m[2], r: 1 } : { lo: +m[0], hi: +m[0], r: 0 })),
  numsOf = l => (l.match(NUMR) || []).map(Number),
  setNum = (l, j, v) => {
    let n = 0;
    return l.replace(NUMR, m => (n++ === j ? String(v) : m));
  };
// 범위가 적힌 원문에 실제 숫자를 채운다. 부호가 앞에 따로 붙은 고정 숫자는 크기만 넣는다
const fillT = (t, v) => {
  let n = 0;
  return t
    .replace(TOKR, (m, a) => {
      const q = v[n++];
      return q === undefined ? m : String(a !== undefined ? q : Math.abs(q));
    })
    .replace(/\+-/g, '-');
};
const ivOf = s => {
  const z = S.iv?.[s.id];
  return z && z.k === itK(s) ? z : null;
};
function applyVal() {
  const sw = r.E.swap;
  r.E = r.E.map(s => {
    const z = S.iv?.[s.id];
    if (!z || (!Object.keys(z.v).length && z.an === undefined)) return s;
    if (z.k.startsWith('u:')) {
      const u = D.U.find(q => 'u:' + q.n === z.k && !q.alt) || D.U.find(q => 'u:' + q.n === z.k);
      if (!u) return s;
      if (s.im && s.im.u === u) return z.an === undefined ? s : { ...s, im: insIm(s.im, z.an) };
      const lines = u.m.map((i, j) => z.v[j] || D.S[i][0]),
        L = u.raw.split('\n');
      for (const j in z.v) {
        const src = D.S[u.m[j]]?.[0];
        let k = -1;
        L.forEach((l, i) => {
          if (IVA(l) === src) k = i;
        });
        if (k >= 0) L[k] = L[k].slice(0, L[k].length - IVA(L[k]).length).replace(/\{range:[^}]*\}/, '') + z.v[j];
      }
      const o = {
        ...s,
        imu: {
          u,
          name: u.n,
          base: u.b,
          lines,
          tr: lines.map((l, j) => {
            const ko = D.S[u.m[j]][1];
            return [l, z.v[j] ? (ko && fillT(ko, numsOf(l))) || l : ko || l];
          }),
          qual: 20,
          rl: [],
          rn: [],
          sk: 0,
          raw:
            'Rarity: UNIQUE\n' +
            (/^Weapon /.test(s.id) && u.ty !== 'Quiver' ? L.join('\n').replace(/^(.*\n.*\n)/, '$1Quality: 20\n') : L.join('\n'))
        }
      };
      if (z.an) o.imu = insIm(o.imu, z.an);
      return o;
    }
    const im = s.im;
    if (!im || s.cu || z.k !== im.name + '|' + im.base) return s;
    let R = im.raw.split('\n');
    const lines = im.lines.map((l, i) => z.v[i] || l),
      tr = lines.map((l, i) => (z.v[i] ? [l, IP.ko(l) || l] : im.tr[i]));
    for (const i in z.v) {
      const v = numsOf(z.v[i]);
      for (const q of im.inf[i]?.raw || []) {
        const k = R.findIndex(l => l.trim() === q);
        if (k < 0) continue;
        const b = IVA(q),
          n = toks(b).length;
        R[k] = q.slice(0, q.length - b.length).replace(/\{range:[^}]*\}/g, '') + fillT(b, v.splice(0, n));
      }
    }
    let m = { ...im, lines, tr, raw: R.join('\n') };
    if (z.an !== undefined) m = insIm(m, z.an);
    return { ...s, im: m, mods: im.u ? s.mods : tr };
  });
  r.E.swap = sw;
}
// 옵션이 어느 접두·접미의 몇 티어인지 찾는다. 원문 범위가 있으면 범위로, 없으면 수치로 맞춘다
function affT(A, L, g) {
  const k = L.map(z => tkey(z.src || z.l)).join('/');
  let best = null;
  for (const a of A) {
    if ((g && a.p !== (g === 'P')) || a.top[1].length !== L.length) continue;
    a.t.forEach((t, i) => {
      if ((t.K ||= t[1].map(tkey).join('/')) !== k) return;
      const same = L.every((z, j) => (z.src || '') === t[1][j]),
        v = L.map((z, j) => {
          const n = numsOf(z.l).map(Math.abs),
            T = toks(t[1][j]);
          return T.every((q, x) => n[x] >= Math.min(Math.abs(q.lo), Math.abs(q.hi)) && n[x] <= Math.max(Math.abs(q.lo), Math.abs(q.hi)));
        }).every(Boolean),
        n0 = numsOf(L[0].l).map(Math.abs)[0] || 0,
        hi = Math.abs((toks(t[1][0])[0] || { hi: 0 }).hi),
        sc = (v ? 4 : 0) + (same ? 2 : 0) - (v ? 0 : Math.min(1, Math.abs(n0 - hi) / Math.max(1, hi)));
      if (!best || sc > best.sc) best = { a, i, n: a.t.length - i, of: a.t.length, t, v, same, sc };
    });
  }
  return best && (L.length === 1 || best.v || best.same) ? best : null;
}
// 옵션 줄들을 접두·접미로 나눈다. 두세 줄짜리 옵션은 줄이 떨어져 있어도 묶고, 접두 3 접미 3을 넘지 않는 쪽을 고른다
// I: { l 줄, src 원문 범위, g 접두 P 접미 S, x 특수 옵션 종류 }. 결과: { ix 줄 번호, hit 티어, sp 합쳐진 옵션이면 나눈 수치 }
const grC = new Map();
function grpL(A, I, id) {
  const key = id + '|' + I.map(z => [z.l, z.src || '', z.g || '', z.x || ''].join('~')).join('|'),
    c0 = grC.get(key);
  if (c0) return c0;
  const K = I.map(z => tkey(z.src || z.l)),
    C = I.map(() => []),
    xOk = (a, ix) => {
      const x = ix.map(i => I[i].x).find(Boolean);
      return !x || XK[a.d] === x ? 0 : 1;
    },
    // 심연, 합금 같은 특수 묶음은 표시가 있거나 따로 나누면 개수가 넘칠 때만 고른다
    spc = (a, ix) => (!a.d ? 0 : ix.some(i => I[i].x === XK[a.d]) ? 0 : ix.length > 1 ? 1.3 : 0.3),
    add = (ix, G, w, sp) => C[Math.min(...ix)].push({ ix, G, w, sp }),
    mk = (h, ix) => ({ ix, hit: h, p: h.a.p });
  // 티어마다 글이 다른 옵션(빨라짐, 느려짐)은 글마다 따로 본다
  const V = A.flatMap(a => [...new Set(a.t.map(t => (t.K ||= t[1].map(tkey).join('/'))))].map(k => [a, k.split('/')]));
  for (const [a, T] of V) {
    const f = ix => {
        if (ix.length < T.length) {
          K.forEach((k, i) => {
            if (k === T[ix.length] && !ix.includes(i)) f([...ix, i]);
          });
          return;
        }
        if (ix.some(i => I[i].g !== I[ix[0]].g)) return;
        const h = affT([a], ix.map(i => I[i]), I[ix[0]].g);
        if (h)
          add(ix, [mk(h, ix)], 1 + (h.v ? 0 : 2) - (h.same ? 0.5 : 0) + spc(a, ix) + xOk(a, ix) + (Math.max(...ix) - Math.min(...ix)) * 0.01);
        // 같은 효과의 한 줄 옵션과 합쳐져 나온 경우: 방어도 58%가 묶음 옵션 32%와 한 줄 옵션 26%의 합
        if (T.length < 2 || h?.v || a.d || ix.some(i => I[i].src || I[i].g || numsOf(I[i].l).length !== 1)) return;
        ix.forEach((i, j) => {
          const v = Math.abs(numsOf(I[i].l)[0]),
            b = A.find(b => b !== a && !b.d && b.p === a.p && b.top[1].length === 1 && tkey(b.top[1][0]) === K[i]);
          if (!b) return;
          a.t.forEach((t, ti) => {
            const R = t[1].map(l => toks(l)[0]);
            if (!R.every((q, x) => x === j || (q && Math.abs(numsOf(I[ix[x]].l)[0]) >= q.lo && Math.abs(numsOf(I[ix[x]].l)[0]) <= q.hi))) return;
            const bi = b.t.findIndex(z => (q => v >= q.lo + R[j].lo && v <= q.hi + R[j].hi)(toks(z[1][0])[0]));
            if (bi < 0) return;
            const q = toks(b.t[bi][1][0])[0],
              v1 = Math.min(R[j].hi, v - q.lo),
              rest = ix.filter(z => z !== i),
              cut = (o, k, L) => ({
                a: { ...o, t: o.t.map(L), top: L(o.top) },
                i: k,
                n: o.t.length - k,
                of: o.t.length,
                t: L(o.t[k]),
                v: true,
                same: false,
                sc: 0
              }),
              both = z => [z[0], [z[1][0].replace(TOKR, () => `(${q.lo + R[j].lo}-${q.hi + R[j].hi})`)], z[2]];
            add(
              ix,
              [mk(cut(b, bi, both), [i]), mk(cut(a, ti, z => [z[0], z[1].filter((_, x) => x !== j), z[2]]), rest)],
              2.6,
              [[setNum(I[i].l, 0, v - v1)], ix.map((z, x) => (x === j ? setNum(I[i].l, 0, v1) : I[z].l))]
            );
          });
        });
      };
    f([]);
  }
  let best = null;
  const go = (i, on, L, w, P, Q) => {
    const w9 = w + Math.max(0, P - 3) * 6 + Math.max(0, Q - 3) * 6;
    if (best && w9 >= best.w) return;
    while (i < I.length && on.has(i)) i++;
    if (i === I.length) {
      best = { w: w9, L };
      return;
    }
    for (const c of C[i]) {
      if (c.ix.some(z => on.has(z))) continue;
      const p = c.G.filter(z => z.p).length,
        dup = c.G.some(z => L.some(y => y.G.some(q => q.hit && q.hit.a.i === z.hit.a.i))) ? 3 : 0;
      go(i + 1, new Set([...on, ...c.ix]), [...L, c], w + c.w + dup, P + p, Q + c.G.length - p);
    }
    go(i + 1, new Set([...on, i]), [...L, { ix: [i], G: [{ ix: [i], hit: null }] }], w + 8, P, Q);
  };
  for (const c of C) c.sort((a, b) => a.w - b.w);
  go(0, new Set(), [], 0, 0, 0);
  const O = best.L;
  if (grC.size > 400) grC.clear();
  grC.set(key, O);
  return O;
}
// 지금 낀 장비의 옵션을 줄 단위로 정리한다
function rowsOf(s) {
  const u = uOf(s),
    im = imOf(s, u),
    O = [];
  if ((u && im !== s.im) || (u && !im)) {
    u.m.forEach((q, i) => {
      const src = D.S[q][0],
        l = im && im.lines[i] !== src ? im.lines[i] : midl(src),
        ko = D.S[q][1];
      O.push({ g: 'U', L: [{ l, src, i, ko: ko ? fillT(ko, numsOf(l)) : l }] });
    });
    const an = im?.lines.find(isAn);
    if (an) O.push({ g: 'C', L: [{ l: an, src: '', i: u.m.length, ko: koL(an) }] });
    return O;
  }
  if (u) {
    for (const f of im.inf) {
      if (f.g === 'R') continue;
      const j = im.inf.indexOf(f),
        l = im.lines[j],
        us = u.m.map(i => D.S[i][0]).find(t => tkey(t) === tkey(l));
      O.push({
        g: f.g === 'C' ? 'C' : 'U',
        L: [{ l, src: us || f.src, i: f.i, ko: ((im.tr[j] || [])[1] !== l && (im.tr[j] || [])[1]) || koL(l) }]
      });
    }
    return O;
  }
  const base = im && im.base ? im.base : s.base?.[0],
    A = AF && AF.B[base] ? affs(base) : [],
    IM0 = AF?.I[base] || [],
    I =
      im && im.rar !== 'NONE'
        ? im.lines.map((l, j) => ({
            l,
            src: im.inf?.[j]?.src === l ? '' : im.inf?.[j]?.src,
            i: im.inf?.[j]?.i ?? j,
            g: im.inf?.[j]?.g || '',
            ko: (im.tr[j] || [])[1] || koL(l)
          }))
        : s.mods.map((m, i) => ({ l: m[0], src: '', i, g: '', ko: m[1] || m[0] }));
  const sI = new Set(),
    X9 = [];
  for (const z of I) {
    if (z.g === 'R') continue;
    if (z.g === 'I' || z.g === 'C' || (!z.g && !sI.has(tkey(z.l)) && IM0.some(l => tkey(l) === tkey(z.l)))) {
      sI.add(tkey(z.l));
      O.push({ g: z.g || 'I', L: [z] });
    } else X9.push(z);
  }
  for (const c of grpL(A, X9, base))
    for (const { ix, hit } of c.G)
      O.push({ g: X9[ix[0]].g || (hit ? (hit.a.p ? 'P' : 'S') : ''), L: ix.map(i => X9[i]), t: hit });
  return O;
}
// 착용 레벨: 베이스 레벨과 가장 높은 옵션 레벨의 80% 중 큰 쪽. 아이템 레벨: 그 옵션들이 붙으려면 필요한 최소
const lvOf = s => {
    const u = uOf(s),
      im = imOf(s, u),
      b = (im && im.base) || s.base?.[0];
    if (im && im.rar === 'NONE' && !u) return null;
    if (u) return { w: Math.max(1, u.l || 1), i: (im && im.ilv) || 0, x: 1 };
    const B = KOI?.B[b];
    if (!B || !AF) return null;
    const m = Math.max(0, ...rowsOf(s).map(o => (o.t ? o.t.t[0] : /^Has 2 Charm Slot/.test(o.L[0].l) ? 30 : 0)));
    return {
      w: Math.max(1, B[2], Math.floor(Math.max(0, ...rowsOf(s).map(o => (o.t ? o.t.t[0] : 0))) * 0.8)),
      i: (im && im.ilv) || Math.max(1, B[2], m),
      x: im && im.ilv ? 1 : 0
    };
  },
  lvIt = z => (z.i ? (z.x ? `${z.i}` : `${z.i} 이상`) : ''),
  lvTx = s => {
    const z = lvOf(s);
    return z ? `<small class="lvl${GM && !lvOk(z.w) ? ' dn' : ''}">착용 레벨 ${z.w}${z.i ? `, 아이템 레벨 ${lvIt(z)}` : ''}</small>` : '';
  };
const rgT = (a, b) => (a === b ? fmN(a) : `${fmN(a)}~${fmN(b)}`),
  fmN = v => String(+(+v).toFixed(2)),
  lbl = (ko, k) => {
    const n = (ko.match(NUMR) || []).length;
    if (n !== 1 || k !== 1 || !/[가-힣]/.test(ko) || /\d%?[가-힣]/.test(ko)) return ko;
    return (
      ko
        .replace(/\s*[+-]?\d+(?:\.\d+)?%?\s*/, ' ')
        .replace(/\s+/g, ' ')
        .trim() || ko
    );
  };
// 분열·심연 옵션인지: 불러온 장비는 원문 표시, 만든 장비는 고른 값
const xTg = (o, im) => {
    const i = o.L[0].i;
    if (im?.xt?.[i]) return im.xt[i];
    const w = (im?.inf?.find(q => q.i === i)?.raw || []).join();
    return /\{fractured\}/.test(w) ? 'f' : /\{desecrated\}/.test(w) ? 'd' : o.t?.a.d ? XK[o.t.a.d] : '';
  },
  xBd = v =>
    v
      ? `<em class="gv-tg ${v}">${{ f: '분열', d: '심연', e: '에센스', b: '피의 제련', r: '룬', y: '합금', m: '액체 감정', g: T('균열', 'Breach') }[v] || ''}</em> `
      : '';
// 한 줄: 티어, 이름, 범위, 숫자 칸
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset?.iv === undefined) return;
  const [i, j] = t.dataset.iv.split('-').map(Number),
    s = r.E[gsel],
    v = +t.value;
  if (!s) return;
  const o1 = rowsOf(s).find(o => o.L.some(z => z.i === i)),
    row = o1?.L.find(z => z.i === i);
  if (!row) return;
  if (t.value.trim() === '' || !Number.isFinite(v)) {
    t.value = numsOf(row.l)[j];
    return;
  }
  if (v === numsOf(row.l)[j]) return;
  {
    const b0 = imOf(s, uOf(s))?.base || s.base?.[0];
    if (GM && !uOf(s) && AF?.B[b0]) {
      const h = affT(o1.t ? [o1.t.a] : affs(b0), o1.L.map(z => ({ l: z === row ? setNum(z.l, j, v) : z.l, src: '' })), '');
      if (h && h.v && !lvOk(h.t[0])) {
        t.value = numsOf(row.l)[j];
        lvSay(`T${h.n}`, h.t[0]);
        return;
      }
    }
  }
  const l = setNum(row.l, j, v),
    k = itK(s),
    old = X ? X.a.dps : 0;
  rbGo(() => {
    if (s.cu) {
      S.ri = { ...S.ri, [s.id]: { ...S.ri[s.id], l: S.ri[s.id].l.map((q, x) => (x === i ? l : q)) } };
      return;
    }
    if (S.uni !== 2) {
      const m = {};
      for (const q in WU) m[q] = WU[q].n;
      S.uni = 2;
      S.uw = m;
    }
    const z = S.iv?.[s.id],
      w = z && z.k === k ? { ...z.v } : {};
    const o0 = k.startsWith('u:') ? midl(D.S[uOf(s).m[i]][0]) : IM?.slots[s.id]?.lines[i];
    if (l === o0) delete w[i];
    else w[i] = l;
    S.iv = { ...S.iv, [s.id]: { k, v: w, ...(z && z.k === k && z.an !== undefined ? { an: z.an } : {}) } };
  });
  const d = X && old ? X.a.dps / old - 1 : 0;
  if (Math.abs(d) >= 0.0005) say(`DPS ${fm(old)} → ${fm(X.a.dps)} (${d > 0 ? '+' : '−'}${(Math.abs(d) * 100).toFixed(1)}%)`);
  document.querySelector(`[data-iv="${i}-${j}"]`)?.focus({ preventScroll: true });
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-ivr],[data-cor]');
  if (!b) return;
  const d = b.dataset,
    id = d.ivr || d.cor,
    s = r.E.find(s => s.id === id);
  if (d.ivr)
    rbGo(() => {
      const z = S.iv?.[id];
      S.iv = { ...S.iv };
      if (z?.an !== undefined) S.iv[id] = { k: z.k, v: {}, an: z.an };
      else delete S.iv[id];
    });
  else {
    const q = skInfo(s),
      k = itK(s),
      on = !q.c;
    rbGo(() => {
      S.sn = { ...S.sn, [id]: { k, n: on ? q.n : Math.min(q.n, q.b), c: on ? 1 : 0 } };
    });
    document.querySelector('[data-cor]')?.focus({ preventScroll: true });
  }
});
// ---- 룬벼림: 다 만든 장비의 베이스를 마지막에 바꾼다. 희귀는 방어구만, 고유는 무기도 된다
let RFD = null;
const loadRF = async () => {
  if (!RFD) {
    const q = await fetch(AT + 'rf.json?v=8df36f2e');
    if (!q.ok) throw 0;
    RFD = await q.json();
  }
};
const foL = (b, u) => {
  const L = RFD?.[b] || [];
  if (u) return RFD?.['@u']?.[u.n] || [];
  return L.filter(z => /^Runeforged/.test(z[0]) && !z[3] && z[2]).slice(0, 1);
};
const rfMk = (k, b, u, i, own) => {
  const z = foL(b, u)[i];
  return z
    ? {
        k,
        i,
        n: z[0],
        d: z[1].some(Boolean) || z[2] ? z[1] : 0,
        wd: z[2],
        w: z[3],
        x: own ? [] : z[6].map(midl),
        g: own ? [] : z[7],
        lv: z[5],
        rq: z[8] || 0,
        own
      }
    : null;
};
// 룬벼림으로 '홈 3개'가 붙으면 소켓 수가 바뀐다
const foSk = (s, u) => {
  const z = S.fg?.[s.id],
    x = u && z && z.i >= 0 && z.k === itK(s, u) && foL(u.b, u)[z.i];
  return x ? +(x[4].join('|').match(/Has (\d) Sockets/) || [])[1] || 0 : 0;
};
const foB = (s, u = uOf(s)) => (u ? u.b : imOf(s, u)?.base || s.base?.[0] || '');
// 불러온 장비가 이미 룬벼림한 것이면 이름과 기본 옵션이 가장 비슷한 결과를 고른다
function rfOwn(s, u, k) {
  const im = ownW(s, u);
  if (!im || !im.rfn) return null;
  const L = Object.values(RFD?.[im.base] || []).filter(z => z[0] === im.rfn),
    T1 = new Set(im.lines.map(tkey));
  L.sort((a, b) => b[4].filter(l => T1.has(tkey(l))).length - a[4].filter(l => T1.has(tkey(l))).length);
  const z = L[0];
  return z ? { k, i: -2, n: z[0], d: z[1].some(Boolean) || z[2] ? z[1] : 0, wd: z[2], w: z[3], x: [], g: [], lv: z[5], own: 1 } : null;
}
function applyForge() {
  const sw = r.E.swap;
  r.E = r.E.map(s => {
    const u = uOf(s),
      k = itK(s, u),
      b = foB(s, u),
      z = S.fg?.[s.id],
      own = rfOwn(s, u, k),
      f = own || (z && z.k === k && z.b === b && z.i >= 0 ? rfMk(k, b, u, z.i) : null);
    return f || s.rf ? { ...s, rf: f } : s;
  });
  r.E.swap = sw;
}
// 창에 보여 줄 결과 { st 상태, n 결과 수, h 줄 }. 룬벼림과 상관없는 장비면 null
function foRows(s) {
  const u = uOf(s),
    im = imOf(s, u),
    own = ownW(s, u);
  if (!RFD || (im && im.rar === 'NONE')) return null;
  const b = foB(s, u),
    L = foL(b, u),
    f = rfOf(s, u),
    wpn = !!D.WB[b],
    id = esc(s.id),
    no9 = w => ({ st: '불가', n: 0, h: `<p class="dim" title="${w}">룬벼림 불가</p>` });
  const q = 1 + (own ? own.qual : s.cu ? im.qual : 20) / 100,
    DN = ['방어도', '회피', '에너지 보호막'],
    d0 = D.DF[b] || [0, 0, 0],
    ln = z => {
      const O = [];
      if (z.wd || z.d) {
        DN.forEach((n, i) => {
          const a = d0[i] || 0,
            c = (z.d || [])[i] || 0;
          if (a || c) O.push(z.own || a === c ? `기본 ${n} ${c}` : `기본 ${n} ${a} → <b class="${c > a ? 'up' : 'dn'}">${c}</b>`);
        });
        if (z.wd) O.push(`<b class="up">룬 수호 +${Math.round(z.wd * q)}</b>`);
      }
      if (z.w && !z.own) {
        const w = D.WB[b],
          R = ['물리', '화염', '냉기', '번개', '카오스'];
        R.forEach((n, i) => {
          const a = w ? w[i] : [0, 0],
            c = z.w[i];
          if (a[0] !== c[0] || a[1] !== c[1])
            O.push(`기본 ${n} 피해 ${a[0]}~${a[1]} → <b class="${c[1] >= a[1] ? 'up' : 'dn'}">${c[0]}~${c[1]}</b>`);
        });
        if (w && w[5] !== z.w[5]) O.push(`기본 공격 속도 ${w[5]} → ${z.w[5]}`);
        if (w && w[6] !== z.w[6]) O.push(`기본 치명타 확률 ${w[6]}% → ${z.w[6]}%`);
      }
      for (const l of z.x) O.push(`<b class="up">새 기본 옵션: ${esc(koL(l))}</b>`);
      for (const l of z.g) O.push(`<span class="dn">${esc(koL(midl(l)))} 사라짐</span>`);
      return { t: O[0] || '', s: O.slice(1).join(' · ') };
    };
  if (f && f.own) return { st: '룬벼림함', n: 1, h: wnR({ ...ln(f), c: 'on' }) };
  if (!L.length)
    return u || wpn
      ? no9(u ? '이 고유는 룬벼림 결과가 자료에 없어요.' : '희귀 무기는 룬벼림이 안 돼요. 희귀는 방어구만, 고유는 무기도 돼요.')
      : null;
  if (own && own.cor) return no9('이 장비는 이미 타락해서 룬벼림을 할 수 없어요. 룬벼림은 타락시키기 전에 해야 해요.');
  const no = { ...s, rf: null },
    base = X ? dTry(s, no, u) : 0,
    R = L.map((z, i) => {
      const m = rfMk(itK(s, u), b, u, i),
        on = f && f.i === i,
        q9 = ln(m);
      return wnR({
        t: q9.t,
        s: [q9.s, m.lv > S.lv ? `<span class="dn">레벨 ${m.lv} 필요</span>` : ''].filter(Boolean).join(' · '),
        d: X ? dTry(s, { ...s, rf: m }, u) / Math.max(1, base) - 1 : undefined,
        b: `<button class="btn${on ? '' : ' on'}" data-fg="${on ? -1 : i}" data-fs="${id}"${on || lvOk(m.lv) ? '' : ' disabled'}>${on ? '룬벼림 취소' : '룬벼림하기'}</button>`,
        c: on ? 'on' : ''
      });
    }).join('');
  return {
    st: f ? '룬벼림함' : '가능',
    n: L.length,
    h: `${R}<p class="dim">옵션, 퀄리티, 룬을 다 정한 뒤 마지막에 하세요. 한 번만 할 수 있고, 타락한 뒤에는 못 해요.</p>`
  };
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-fg],[data-rfg]');
  if (!b) return;
  if (b.dataset.rfg) {
    RB.f = !RB.f;
    rbUp('[data-rfg]');
    return;
  }
  const s = r.E.find(s => s.id === b.dataset.fs),
    u = uOf(s),
    z = { k: itK(s, u), b: foB(s, u), i: +b.dataset.fg };
  rbGo(() => {
    S.fg = { ...S.fg, [s.id]: z };
  });
});
// ---- 부위 화면: 착용 중인 장비, 룬 소켓, 고유 찾기, 추천 장비 목록
// 아이템 등급 색: 고유 u, 희귀 ra, 마법 mg, 일반 no
const magS = s => {
  const z = S.ri?.[s.id];
  return z ? magZ(z) : s.im?.rar === 'MAGIC';
};
// 먼저 챙길 옵션 표시: S.os[부위] = 숫자를 뺀 옵션 문구
const osK = o => o.L.map(z => tkey(midl(z.src || z.l))).join('/'),
  osT = l => tkey(midl(l)),
  osH = (id, l) => GM && !!S.os?.[id]?.includes(osT(l)),
  osM = '<span class="mst">필수</span>',
  osB = (s, l) => {
    if (!GM) return '';
    const on = !!S.os?.[s.id]?.includes(l);
    return gyV
      ? on
        ? '<span class="stb on">필수</span>'
        : ''
      : `<button class="stb${on ? ' on' : ''}" data-os="${esc(s.id)}" data-ol="${esc(l)}" aria-pressed="${on}" title="${on ? '눌러서 필수 옵션 빼기' : '눌러서 필수 옵션으로 표시'}">필수</button>`;
  };
document.addEventListener('click', e => {
  const b = e.target.closest('[data-os]');
  if (!b) return;
  const { os: id, ol: k } = b.dataset,
    L = S.os?.[id] || [];
  rbGo(() => {
    S.os = { ...S.os, [id]: L.includes(k) ? L.filter(z => z !== k) : [...L, k] };
  });
  [...document.querySelectorAll('[data-os]')].find(z => z.dataset.ol === k)?.focus({ preventScroll: true });
});
const rqI = im =>
    im && im.rar ? (im.u || /^(UNIQUE|RELIC)$/.test(im.rar) ? 'u' : { MAGIC: 'mg', NORMAL: 'no', NONE: 'em' }[im.rar] || 'ra') : 'ra',
  rqS = (s, u = uOf(s)) => (u ? 'u' : s.cu ? (magS(s) ? 'mg' : 'ra') : rqI(imOf(s, u)));
const fulN = u => `${gn(u)} ${T(u.bk || u.b, u.b)}`,
  dlk = (n, h, c) => `<a class="nl ${c}" href="${esc(db(n))}" target="_blank" rel="noopener">${esc(h)}</a>`;
// 칼란드라의 손길: 반대쪽 반지에서 투영한 옵션
const mirOf = (s, u = uOf(s)) =>
  u && u.n === MIRN
    ? r.E.find(z => z !== s && /^Ring /.test(z.id) && uOf(z)?.n !== MIRN && !(z.im && z.im.rar === 'NONE' && !uOf(z) && !z.cu)) || 0
    : null;
const mirL = o => {
  const u = uOf(o),
    im = imOf(o, u),
    b = o.base?.[0];
  return [
    ...(!im && !u && RIMP[b] ? [koL(midl(RIMP[b]))] : []),
    ...(im || u ? rowsOf(o).flatMap(z => z.L.map(q => T(q.ko, q.l || q.ko))) : o.mods.map(m => T(m[1], m[0])))
  ];
};
const mirBox = (s, u) => {
  const o = mirOf(s, u);
  return o === null
    ? ''
    : o
      ? `<h4>${esc(sn(o))}에서 투영한 옵션</h4><ul class="p">${mirL(o)
          .map(l => `<li>${esc(l)}</li>`)
          .join('')}</ul><p class="dim">${esc(sn(o))}의 옵션이 한 번 더 적용돼요. DPS, 저항, 생존, 정신력에 모두 들어가요.</p>`
      : '<p class="dn">투영할 반지가 없어요. 반대쪽에 다른 반지를 끼우세요.</p>';
};
const corOf = s => {
  const u = uOf(s),
    im = ownW(s, u);
  return im && im.cor ? im.cor : skInfo(s)?.c || snOf(s)?.c || 0;
};
// 옵션 줄 하나가 내 스킬 어디에 도움이 되는지
const LVT = {
    fire: 'Fire',
    cold: 'Cold',
    lightning: 'Lightning',
    chaos: 'Chaos',
    physical: 'Physical',
    melee: 'Melee',
    attack: 'Attack',
    spell: 'Spell',
    projectile: 'Projectile',
    minion: 'Minion',
    warcry: 'Warcry',
    trap: 'Trap',
    totem: 'Totem'
  },
  LVK = {
    fire: '화염',
    cold: '냉기',
    lightning: '번개',
    chaos: '카오스',
    physical: '물리',
    melee: '근접',
    attack: '공격',
    spell: '주문',
    projectile: '투사체',
    minion: '소환수',
    warcry: '함성',
    trap: '덫',
    totem: '토템'
  };
function skSyn(lines, s) {
  const SK = [...new Set([r.P.g, ...r.F.map(z => z.g), ...r.S.use.map(z => z.g)])],
    on = AV.themes(r, nodes, WU, SYN).on,
    wp = /^Weapon/.test(s.id),
    O = [];
  for (const g of SK) {
    const W = new Set(),
      has = t => g.st.includes(t),
      at = has('Attack') && !has('NonWeaponAttack'),
      el = elOf(g),
      hit = has('Attack') || has('Spell') || has('Minion');
    for (const l0 of lines) {
      const l = midl(l0).toLowerCase();
      let m;
      if (/\b(reduced|less)\b/.test(l) && !/reduced.*(cooldown|cost)/.test(l)) continue;
      if ((m = l.match(/^\+(\d+) to level of all (.*?) ?skills?$/))) {
        const w = m[2].split(' ').filter(t => LVT[t]);
        if (!m[2] || (w.length && w.every(t => has(LVT[t]) || el === t)))
          W.add(`${w.map(t => LVK[t]).join(' ') || '모든'} 스킬 레벨 +${m[1]}`);
        continue;
      }
      if (wp && (/% increased physical damage$/.test(l) || /^adds .* damage$/.test(l))) {
        if (at && s.name !== '보조 무기') W.add('이 무기 피해로 때림');
        continue;
      }
      if (/% increased attack speed$/.test(l)) {
        if (at && !has('Herald')) W.add('공격 속도');
        continue;
      }
      if (has('Spell') && /% increased cast speed$/.test(l)) {
        W.add('시전 속도');
        continue;
      }
      if (/^to spirit$|^\+\d+ to spirit$/.test(l) && has('HasReservation')) {
        W.add('정신력');
        continue;
      }
      if (
        hit &&
        (m = l.match(/% increased (fire|cold|lightning|chaos|physical|elemental|melee|attack|spell|projectile) (?:attack )?damage$/)) &&
        (el === m[1] || has(LVT[m[1]] || '-') || (m[1] === 'elemental' && /fire|cold|lightning/.test(el)))
      ) {
        W.add(`${m[1] === 'elemental' ? '원소' : LVK[m[1]]} 피해 증가`);
        continue;
      }
      if (at && !wp && /^adds .* damage to attacks$/.test(l)) {
        W.add('공격에 추가 피해');
        continue;
      }
      if (/area of effect/.test(l) && has('Area')) W.add('효과 범위');
      if (/warcry|warcries/.test(l) && (has('Warcry') || (g === r.P.g && on.has('warcry')))) W.add('함성');
      if (/additional projectile|projectile speed/.test(l) && has('Projectile')) W.add('투사체');
      if (/cooldown recovery/.test(l) && has('Cooldown')) W.add('재사용 대기시간');
      for (const k in E.BOOST)
        if (
          E.BOOST[k].test(l) &&
          !/threshold|on you|against you/.test(l) &&
          (k === 'crit'
            ? hit && r.P.crit
            : g === r.P.g
              ? on.has(k) || (k === 'stun' && has('Slam'))
              : AV.synSk(g, r, new Set([k])).includes(k) || (k === 'stun' && has('Slam') && at))
        )
          W.add(k === 'stun' ? '기절 축적' : E.COND[k]);
    }
    if (W.size) O.push([g, [...W].slice(0, 4)]);
  }
  return O.slice(0, 4);
}
// 이 부위만 바꿔 껴 본 DPS와 저항
const slotE = (s, o) => {
    const E2 = r.E.map(z => (z === s || (s.fk && z.id === s.id) ? o : z));
    E2.swap = r.E.swap;
    return E2;
  },
  cUni = (s, u) => {
    const m = { ...WU };
    delete m[s.id];
    if (u) m[s.id] = u;
    return m;
  };
const mkIm = (s, L, base, u) => ({
  ...s,
  cu: 1,
  im: u ? s.im : { u: null, name: '', base: base?.[0], lines: L, tr: L.map(l => [l, l]), qual: 20, rl: [], rn: [], rar: 'RARE' },
  imu: u ? { u, lines: L, tr: [], qual: 20, rl: [], rn: [], base: u.b, raw: '' } : undefined,
  base: base || s.base,
  rn: S.rn?.[s.id] ? s.rn : undefined
});
const dTry = (s, o, u) => {
  const x = K.calc({ ...r, E: slotE(s, o) }, { boss: S.boss, q: S.q, uni: cUni(s, u), part }, nodes);
  return x ? x.a.dps : 0;
};
const rTry = (s, o, u) => {
  const E2 = slotE(s, o),
    a = RR0.solve({ ...r, E: E2 }, [{ nodes, slots: E2, uni: cUni(s, u) }])[0];
  return [0, 1, 2, 3].map(i => (i === 3 && a.imm ? 0 : Math.max(0, a.cap[i] - a.t[i])));
};
const pcD = d =>
    `${d > 0 ? '+' : '−'}${Math.abs(d * 100)
      .toFixed(Math.abs(d) < 0.1 ? 1 : 0)
      .replace(/\.0$/, '')}%`,
  dpT = d => (Math.abs(d) < 0.005 ? '' : `<b class="${d < 0 ? 'dn' : 'up'} dv">DPS ${pcD(d)}</b>`);
const linU = (s, u) => (s.im && s.im.u === u ? s.im.lines.filter((l, i) => s.im.inf?.[i]?.g !== 'R') : u.m.map(i => midl(D.S[i][0])));
// 고유 옵션 하나씩 빼 보고 DPS를 많이 올리는 옵션을 찾는다
function carry(s, u) {
  const L = linU(s, u),
    a = dTry(s, mkIm(s, L, s.base, u), u);
  if (!a) return [];
  return L.map((l, i) => ({
    l,
    d:
      1 -
      dTry(
        s,
        mkIm(
          s,
          L.filter((x, j) => j !== i),
          s.base,
          u
        ),
        u
      ) /
        a
  }))
    .filter(z => z.d >= 0.03)
    .sort((p, q) => q.d - p.d)
    .slice(0, 3);
}
const DEFL = /maximum life|resistance|maximum energy shield|armour|evasion|block chance|life regeneration|stun threshold|deflect/i;
const jo = (L, n = 3) =>
  L.slice(0, n)
    .map(l => esc(koL(l)))
    .join(', ');
// 지금 낀 것과 바꾸면 없어지는 것
function loseL(s, L1, u1) {
  const u0 = WU[s.id],
    im = imOf(s, u0),
    own = im && im === s.im ? im.lines.filter((l, i) => im.inf?.[i]?.g !== 'R') : im ? im.lines : u0 ? linU(s, u0) : s.mods.map(m => m[0]),
    k = new Map(L1.map(l => [tkey(l), numsOf(l)[0] || 0])),
    eff = new Set(u0 ? E.effects(u0).map(f => tkey(D.S[f.i][0])) : []),
    O = [];
  if (u0)
    for (const f of E.effects(u0))
      if (f.gs) {
        const n = T(D.GS[f.gs]?.k, f.gs);
        O.push([9, f.ty === 'trig' || E.effects(u0).some(q => q.ty === 'trig') ? `${n}${josa(n)} 자동으로 나가는 효과` : `${n} 스킬 사용`]);
        break;
      }
  for (const l0 of own) {
    const l = midl(l0),
      q = tkey(l),
      v = numsOf(l)[0] || 0,
      w = k.get(q);
    if (/^grants skill|^trigger /i.test(l) || /\b(reduced|less)\b/i.test(l) || (w !== undefined && w >= v)) continue;
    const p = eff.has(q)
      ? /:$/.test(l) || O.filter(z => z[0] === 8).length > 1
        ? 0
        : 8
      : /level of all/i.test(l)
        ? 7
        : /spirit$/i.test(l)
          ? 6
          : /maximum life/i.test(l)
            ? 5
            : /resistance/i.test(l)
              ? 4
              : /movement speed/i.test(l)
                ? 5
                : 0;
    if (p) O.push([p, w ? `${koL(l)} (바꾸면 ${fmN(w)})` : koL(l)]);
  }
  const bad = L1.filter(
    l =>
      /\b(reduced|less)\b|^-|can't|cannot use/i.test(l) &&
      !/reduced.*(cost|duration on you|effect on you|charges used|attribute requirements)/i.test(l)
  ).map(l => '붙는 단점: ' + koL(midl(l)));
  return [
    ...new Set([
      ...O.sort((a, b) => b[0] - a[0])
        .map(z => z[1])
        .slice(0, 5),
      ...bad.slice(0, 2)
    ])
  ];
}
// 희귀 목표 옵션: 필수, 타협 가능
function rareOpt(s, base, M) {
  const o1 = L => mkIm(s, L, base),
    L = M.map(m => m[0]),
    full = dTry(s, o1(L)),
    A = AF && AF.B[base[0]] ? affs(base[0]) : [],
    R0 = IM ? rTry(s, o1(L)) : [0, 0, 0, 0],
    rows = L.map((l, i) => {
      const d = full ? 1 - dTry(s, o1(L.filter((x, j) => j !== i))) / full : 0,
        h = affT(A, [{ l, src: '' }], ''),
        rs = /resistance/i.test(l),
        low = l.toLowerCase(),
        life = /to maximum life$|increased maximum life$/.test(low),
        mv = /movement speed/.test(low),
        sp = /to spirit$/.test(low),
        es = /energy shield/.test(low),
        v = numsOf(l)[0] || 0;
      const m1 = rs && IM ? rTry(s, o1(L.filter((x, j) => j !== i))).map((x, j) => x - R0[j]) : null,
        need = m1 && m1.some(x => x > 0),
        ms = / to maximum mana$/.test(low) && defOf().mom >= 20,
        must =
          d >= 0.12 || (life && !r.P.ci) || / to maximum energy shield$/.test(low) || mv || need || (rs && !IM) || (es && r.P.ci) || ms;
      const w = d >= 0.12 ? 100 * d + 50 : must ? 45 : d * 100;
      const step = must ? 1 : 2;
      let cp = '';
      if (h && h.i > 0) {
        const t = h.a.t[Math.max(0, h.i - step)],
          T0 = toks(t[1][0]);
        let n = 0;
        const l2 = l.replace(NUMR, x => {
            const q = T0[n++];
            return q ? String(Math.sign(+x || 1) * Math.abs(q.lo)) : x;
          }),
          d2 = full && d > 0.004 ? 1 - dTry(s, o1(L.map((x, j) => (j === i ? l2 : x)))) / full : 0;
        cp = { l: l2, t: h.n + Math.min(step, h.i), d: d2, of: h.of };
      }
      let up = null;
      if (!must && h && h.n > 2 && d >= 0.01) {
        const t = h.a.t[h.a.t.length - 2],
          l3 = midl(t[1][0]),
          d3 = dTry(s, o1(L.map((x, j) => (j === i ? l3 : x)))) / full - 1;
        if (d3 >= 0.08) up = { l: l3, d: d3 };
      }
      return {
        l,
        ko: koL(l),
        d,
        h,
        must,
        w,
        cp,
        up,
        loss:
          d >= 0.005
            ? `DPS ${pcD(-d)}`
            : need
              ? m1
                  .map((x, j) => (x > 0 ? `${['화염', '냉기', '번개', '카오스'][j]} 저항 ${x}% 모자람` : ''))
                  .filter(Boolean)
                  .join(', ')
              : life
                ? '생존력이 크게 줄어요'
                : mv
                  ? '이동 속도가 느려져요'
                  : rs
                    ? '저항 75%를 채우기 어려워요'
                    : sp
                      ? '정신력이 줄어요'
                      : DEFL.test(l)
                        ? '방어만 줄어요'
                        : 'DPS 변화 없음'
      };
    }).sort((a, b) => b.must - a.must || b.w - a.w);
  const mst = rows.filter(z => z.must && z.d >= 0.12),
    mn = mst.length ? dTry(s, o1(mst.map(z => (z.cp ? z.cp.l : z.l)))) : 0;
  return { full, rows, mn, nm: mst.length };
}
function rareTab(q) {
  const tv = h => (h ? ` <small class="dim">T${h.n} [T1~T${h.of}]</small>` : '');
  return `<div class="rtw"><table class="rot"><thead><tr><th>중요도</th><th>옵션</th><th>타협선</th><th>아예 없으면</th></tr></thead><tbody>${q.rows
    .map(
      z =>
        `<tr class="${z.must ? 'm' : ''}"><td><b class="pr ${z.must ? 'a' : 'b'}">${z.must ? '필수' : '타협 가능'}</b></td><th scope="row">${esc(z.ko)}${tv(z.h)}</th><td>${
          z.cp
            ? `${z.must ? '' : '없어도 돼요. 낮은 티어면 '}${esc(
                `${/^\+/.test(z.cp.l) ? '+' : ''}${numsOf(z.cp.l)
                  .map(v => fmN(Math.abs(v)))
                  .join('~')}${/\d%/.test(z.cp.l) ? '%' : ''}`
              )} <small class="dim">T${z.cp.t}</small>${z.cp.d >= 0.005 ? ` (DPS ${pcD(-z.cp.d)})` : ''}`
            : z.must
              ? '낮추지 마세요'
              : '없어도 돼요'
        }${z.up ? `<br><small>${esc(koL(z.up.l))}까지 붙으면 DPS ${pcD(z.up.d)}</small>` : ''}</td><td class="${z.d >= 0.005 || z.must ? 'dn' : 'dim'}">${esc(z.loss)}</td></tr>`
    )
    .join('')}</tbody></table></div>`;
}
const addM = (L, ls) => {
    if (ls.length && !L.some(z => z[0] === r.P.g)) L.unshift([r.P.g, [`피해가 올라요 (${koL(ls[0])})`]]);
    return L;
  },
  synH = L =>
    L.length
      ? L.map(([g, w]) => `<span class="sy"><b>${esc(gn(g))}</b> ${esc(w.join(', '))}</span>`).join('')
      : '<span class="dim">스킬을 직접 키우는 옵션은 없어요. 특수 효과나 생존 때문에 써요.</span>';
function recRow(o) {
  return `<article class="rc${o.on ? ' on' : ''}"><div class="rch">${o.th || ''}<span class="gr">${o.name}${o.d !== undefined && !o.on ? ' ' + dpT(o.d) : ''}${o.pct ? ` <span class="us">${o.pct}</span>` : ''}${o.tag || ''}</span>${o.btn}</div><dl><dt>추천 이유</dt><dd class="w">${o.why.join('<br>')}</dd><dt>시너지 스킬</dt><dd>${synH(o.syn)}</dd>${o.lose && o.lose.length ? `<dt>감소 옵션</dt><dd>${o.lose.map(esc).join(', ')}</dd>` : ''}</dl>${o.tab || ''}</article>`;
}
function gRecBox(s) {
  const og = s.og || s,
    w = WU[s.id],
    now = X ? X.a.dps : 0,
    rel = v => (now ? v / now - 1 : 0),
    L = [],
    own0 = mineS(og) && og.im.rar !== 'NONE' && !og.im0,
    tgt = og.im && !og.im0 ? og.rec : { base: og.base, mods: og.mods },
    rty = 'Rare ' + (og.key || '').split('|')[0].replace(' Hand ', ' Handed '),
    ru = s.use.find(z => z[0] === rty) || s.use.filter(z => /^Rare/.test(z[0])).sort((a, b) => b[1] - a[1])[0];
  if (tgt && tgt.base && tgt.base[0] && tgt.mods.length) {
    const q = rareOpt(s, tgt.base, tgt.mods),
      Ls = tgt.mods.map(m => m[0]),
      on = !w && !s.cu && !own0 && !(s.im && s.im.rar === 'NONE'),
      d = rel(q.full),
      top = q.rows.filter(z => z.d >= 0.03).slice(0, 2);
    const why = [
      top.length
        ? `필요한 옵션만 골라 담을 수 있어요. DPS를 가장 많이 올리는 옵션: ${top.map(z => `<b>${esc(z.ko)}</b>`).join(', ')}`
        : (L => `DPS보다 생존용 부위예요.${L ? ` 챙길 옵션: <b>${L}</b>` : ''}`)(jo(q.rows.filter(z => z.must).map(z => z.l)))
    ];
    if (q.mn && !on && rel(q.mn) >= 0.01) why.push(`필수 옵션 ${q.nm}개만 타협선으로 맞춰도 지금보다 DPS가 ${pcD(rel(q.mn))}예요.`);
    L.push({
      sc: 100 * Math.min(1.5, d) + (ru ? ru[1] : 0) * 0.5,
      on,
      d,
      th: gTh(tgt.base[0], 'ra'),
      name: dlk(tgt.base[0], bn(tgt.base), 'ra'),
      pct: ru ? `유저 ${ru[1]}%가 ${esc(iname(ru[0]))} 착용` : '',
      why,
      syn: addM(
        skSyn(Ls, s),
        top.map(z => z.l)
      ),
      lose: on ? [] : loseL(s, Ls),
      tab: rareTab(q),
      btn: `${trBtn(s)}<button class="btn" data-rbs="${esc(s.id)}">시뮬레이션</button>${on ? '<button class="btn on" aria-pressed="true">착용 중</button>' : own0 || (og.im && og.im.u) ? `<button class="btn" data-orw="${esc(s.id)}">착용</button>` : `<button class="btn" data-w="" data-sl="${esc(s.id)}">착용</button>`}`
    });
  }
  for (const q of [...REC[s.id], ...(s === r.E[0] ? REC.Swap : [])]) {
    const on = !q.swap && w === q.u,
      Lu = linU(s, q.u),
      alt = s.name === '보조 무기',
      d = q.swap || alt ? undefined : rel(dTry(s, mkIm(s, Lu, s.base, q.u), q.u)),
      cr = q.swap || alt ? [] : carry(s, q.u),
      R = reason(q).filter(
        t =>
          !/^실제 사용률은|actually use it\.$|^Used by |명 중 [\d.]+%가 써요|유저의 [\d.]+%가 써요\.$/.test(t) &&
          t !== '수치 옵션이 이 빌드와 맞아요.'
      ),
      df = Lu.filter(l => DEFL.test(l) && !/\b(reduced|less)\b|broken|break|threshold.*you/i.test(l)),
      sy = addM(
        skSyn(Lu, s),
        cr.map(z => z.l)
      );
    if (cr.length) R.push(`DPS를 올리는 옵션: ${cr.map(z => `<b>${esc(koL(z.l))}</b> (없으면 ${pcD(-z.d)})`).join(', ')}`);
    if (R.length < 2 && df.length) R.push(`버티는 옵션: ${jo(df)}`);
    const fxL = q.F.filter(f => f.ty === 'rule').map(f => uv(s, q.u, f.i));
    if (R.length < 2 && fxL.length) R.push(`특수 효과: ${fxL.slice(0, 2).map(esc).join(', ')}`);
    if (!R.length) R.push(`주는 옵션: ${jo(Lu)}`);
    L.push({
      sc:
        (q.tier === 1 ? 200 : 0) + 100 * Math.min(1.5, d || 0) + q.pct * 0.5 + sy.length * 4 + (q.tier === 2 ? 10 : 0) - (q.swap ? 300 : 0),
      on,
      d,
      th: gTh(q.u.n, 'u', q.u.b),
      name: dlk(q.u.n, fulN(q.u), 'u'),
      pct: q.pct ? `유저 ${q.pct}%` : '',
      tag: q.x
        ? ` <span class="tg">직접 추가</span>`
        : q.swap
          ? ' <span class="tg">무기 세트 2</span>'
          : q.tier === 1
            ? ' <span class="tg t1">필수급</span>'
            : '',
      why: R,
      syn: sy,
      lose: on || q.swap ? [] : loseL(s, Lu, q.u),
      btn: `${q.x ? `<button class="btn" data-ur="${esc(q.u.n)}" data-us="${esc(s.id)}">목록에서 빼기</button>` : ''}${tuA(q.u).replace('class="lk', 'class="btn')}${wbtn(q, on)}`
    });
  }
  if (own0 || s.cu || s.im0) {
    const on = own0 && !w && !s.cu;
    if (!on) {
      const im = og.im0 || og.im,
        Lo = (im?.lines || []).filter((l, i) => im.inf?.[i]?.g !== 'R');
      if (own0 || (s.im0 && !s.im0.u))
        L.push({
          sc: 900,
          on,
          th: gTh(im.base, rqI(im)),
          name: dlk(im.base, T(im.bk, im.base), rqI(im)),
          tag: ' <span class="tg">불러온 내 장비</span>',
          d: rel(dTry(s, { ...og, im, im0: undefined, cu: undefined, og: undefined }, null)),
          why: [`원래 끼고 있던 장비예요. ${jo(Lo, 4)}`],
          syn: skSyn(Lo, s),
          btn:
            s.im0 && !w
              ? `<button class="btn" data-orr="${esc(s.id)}">착용</button>`
              : `<button class="btn" data-w="" data-sl="${esc(s.id)}">착용</button>`
        });
    }
  }
  L.sort((a, b) => b.sc - a.sc);
  return `<section class="gb"><div class="gh"><h3>추천 장비 목록</h3><span>DPS는 지금 낀 장비와 비교한 값이에요.${rnCur(s).length ? ' 룬은 쓰던 것을 그 장비 소켓 수만큼 옮겨 끼웠어요.' : ''}</span></div>${L.map(recRow).join('') || '<p class="gi dim">이 부위는 추천할 장비가 없어요. 위에서 고유를 찾아 끼우세요.</p>'}</section>`;
}
let afT = 0;
document.addEventListener('click', e => {
  const b = e.target.closest('[data-orw]');
  if (!b) return;
  const id = b.dataset.orw;
  GD = '';
  rbGo(() => {
    mtOff(id);
    const m = {};
    for (const k in WU) if (k !== id) m[k] = WU[k].n;
    S.uni = 2;
    S.uw = m;
    if (S.ri?.[id]) S.ri = { ...S.ri, [id]: { ...S.ri[id], on: 0 } };
    ES().rr = { ...S.ed.rr, [id]: 1 };
  });
});
// 보조 젬이 하는 일 한 줄
const SROLE = [
  [/preventing them from dealing critical/, '피해 증가, 치명타 불가'],
  [/seals are broken/, '주문이 연달아 반복됨'],
  [/spend rage/, '격노를 써서 피해 증가'],
  [/extra uses of that cooldown/, '사용 횟수 추가'],
  [/gain a power charge/, '충전 획득'],
  [/shocked ground/, '감전 지대 생성'],
  [/additional charge/, '충전 추가 획득'],
  [/cost of cast speed/, '피해 증가, 시전 속도 감소'],
  [/curse skills, magnifying/, '저주 효과 증가'],
  [/\bcascade/, '주문이 옆으로 번짐'],
  [/energy significantly faster|refund a portion of energy/, '에너지 수급 증가'],
  [/armour break it inflicts to be stronger|sand disks to break armour/, '방어구 파괴 강화'],
  [/living lightning/, '번개를 불러내 추가 피해'],
  [/increasing that limit/, '개수 제한 증가'],
  [/areas which curse/, '저주 지대 생성'],
  [/projectiles in a circle/, '투사체가 원형으로 퍼짐'],
  [/time before detonation/, '더 빨리 폭발'],
  [/surfaces to grow/, '지대가 점점 커짐'],
  [/remnants/, '잔류물 활용 강화'],
  [/move faster while using/, '사용 중 이동 속도 증가'],
  [/move slower while using/, '피해 증가, 사용 중 이동 속도 감소'],
  [/not be consumed the first/, '징표가 한 번 더 유지됨'],
  [/extra projectiles/, '투사체 추가, 속도와 피해 감소'],
  [/impale/, '꿰뚫기 추가'],
  [/\bcull/, '생명력이 낮은 적 처형'],
  [/final strike/, '마지막 타격 두 번'],
  [/briefly slowed/, '주변 적 둔화'],
  [/place totems much more quickly/, '토템 설치 빨라짐'],
  [/travel more slowly but deal more/, '피해 증가, 투사체 느려짐'],
  [/smaller but/, '범위는 줄고 피해 증가'],
  [/echo/, '함성이 여러 번 울림'],
  [/not to lower the empowerment/, '함성 강화 횟수 유지'],
  [/attack faster/, '공격 속도 증가'],
  [/cast faster/, '시전 속도 증가'],
  [/physical damage at the cost of attack speed/, '물리 피해 증가, 공격 속도 감소'],
  [/maximum physical damage/, '물리 최대 피해 증가'],
  [/aftershock/, '여진으로 한 번 더 타격'],
  [/every third|fist of war|ancestral/, '선조의 강화로 피해와 범위 증가'],
  [/additional fissures|many additional/, '균열이 더 많이 생김'],
  [/accuracy/, '정확도 증가'],
  [/boosting its physical damage|more physical damage/, '물리 피해 증가'],
  [/critical/, '치명타 강화'],
  [/penetrat/, '저항 관통'],
  [/elemental damage/, '원소 피해 증가'],
  [/exposure/, '적 저항 감소'],
  [/\brage\b/, '격노 획득'],
  [/ignite/, '점화 강화'],
  [/freez|frozen/, '동결 강화'],
  [/\bshock(?!wave)/, '감전 강화'],
  [/poison/, '중독 강화'],
  [/bleed/, '출혈 강화'],
  [/stun/, '기절 강화'],
  [/combust|explosion/, '추가 폭발'],
  [/cooldown/, '재사용 대기시간 감소'],
  [/duration longer|longer duration/, '지속시간 증가'],
  [/increasing the affected area|area.*larger|making it larger/, '범위 증가'],
  [/additional level/, '젬 레벨 증가'],
  [/into a life cost/, '마나 대신 생명력 소모'],
  [/cost (less|multiplier)|less mana|cheaper|reducing.*cost|cost efficiency/, '소모 감소'],
  [/additional projectile/, '투사체 추가'],
  [/pierc/, '관통'],
  [/\bchain/, '연쇄'],
  [/\bfork/, '분기'],
  [/damage over time/, '지속 피해 증가'],
  [/close they are|close range/, '가까운 적에게 피해 증가'],
  [/charge/, '충전 활용'],
  [/gain.*(fire|cold|lightning|chaos) damage|damage as extra/, '속성 피해 추가'],
  [/more damage|deal more|harder/, '피해 증가']
];
const sRole = s => {
  const t = s.d.toLowerCase(),
    z = SROLE.find(q => q[0].test(t));
  return z ? ` <small class="dim">${z[1]}</small>` : '';
};
// 보조 스킬마다: 그 스킬이 하는 일에 맞는 보조 젬 가운데 아직 없는 것
function subRecL(z) {
  const cur = [...(z.sup || []), ...(z.lin || [])],
    F = new Set(cur.map(q => q.s.f || q.s.n)),
    // 공격은 장비에 냉기 피해가 있으면 동결할 수 있다
    cold =
      r.P.el.cold > 0 ||
      (z.g.st.includes('Attack') && !!IM && Object.values(IM.slots).some(s => s.lines.some(l => /(Adds|Gain).*Cold/i.test(l)))),
    J = E.subSup(S.asc, z.g, 16, cold),
    full = cur.length >= 5,
    cr = /^(Infernal|Seismic) Cry$/.test(z.g.n),
    L = [...J.sup, ...J.lin]
      .filter(q => !F.has(q.s.f || q.s.n))
      .map(q => ({
        ...q,
        y: AV.synOf(q.s, r, SYN.near, z.g),
        d: cr && !full ? addRun({ F: r.F.map(y => (y === z ? { ...z, sup: [...z.sup, { s: q.s, pct: 0 }] } : y)) }) : 0
      }))
      .sort((a, b) => AV.recSc(b.d, b.pct, b.y) - AV.recSc(a.d, a.pct, a.y))
      .slice(0, 6);
  return { L };
}
// 장착 보조 젬 소켓 수
const skMax = () => (IM ? Math.min(5, r.skN || r.U.main.length) : gsN(r.P.g)),
  skFull = () => r.U.main.length >= skMax();
document.addEventListener('change', e => {
  if (e.target.id !== 'sokn') return;
  const n = +e.target.value;
  redo(() => {
    ES().sk = n;
  });
  $('sokn')?.focus();
});
// ---- 장비 화면: 왼쪽은 게임과 같은 착용 칸, 오른쪽은 누른 칸의 설명창
let ITM = null,
  itT = 0,
  gk = 'Weapon 1',
  gset = 1,
  gsl = null,
  GD = '',
  gmn = 0,
  gJn = 0,
  gTip = -1,
  guQ = '';
const loadIT = async () => {
  if (!ITM) {
    const q = await fetch(AT + 'items.json?v=a206c040');
    if (!q.ok) throw 0;
    ITM = await q.json();
  }
};
const GIMG = AT + 'img/Art/2DItems/',
  gSrc = (u, b) => {
    const p = ITM && ((u && ITM.I[u.n]) || ITM.I[b]);
    return p ? GIMG + p + '.webp' : '';
  };
// 그림은 주소만 연결한다. 못 불러오면 이름을 대신 보여 준다
const gPic = (u, b, nm) => {
  const p = gSrc(u, b);
  return p
    ? `<img src="${esc(p)}" alt="" referrerpolicy="no-referrer" draggable="false" onerror="this.parentNode.classList.add('nf');this.remove()"><span class="gv-nm">${esc(nm)}</span>`
    : `<span class="gv-nm on">${esc(nm)}</span>`;
};
// 목록에 쓰는 작은 그림. n: 고유나 베이스의 영어 이름
const gTh = (n, c = 'u', b = '') => {
  const p = gSrc({ n }, b || n);
  return `<span class="gv-th g-${c}">${p ? `<img src="${esc(p)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : ''}</span>`;
};
const gNone = s => !s || !!(s.im && s.im.rar === 'NONE' && !uOf(s) && !s.cu),
  gW = k => /^Weapon/.test(k),
  gKn = k => {
    const m = k.match(/^(\D+) ?(\d*)$/);
    return (
      {
        'Weapon 1': '주 무기',
        'Weapon 2': T('보조 무기', 'Off-hand'),
        Helmet: '투구',
        'Body Armour': '갑옷',
        Gloves: '장갑',
        Boots: '장화',
        Belt: '허리띠',
        Amulet: '목걸이',
        'Ring 1': T('반지 1', 'Ring 1'),
        'Ring 2': T('반지 2', 'Ring 2'),
        'Ring 3': '반지 3',
        'Tat 1': '투구 룬',
        'Tat 2': '갑옷 룬 1',
        'Tat 3': '갑옷 룬 2',
        'Tat 4': '장갑 룬',
        'Tat 5': '장화 룬',
        'Coin 1': '동전 1',
        'Coin 2': '동전 2',
        'Flask 1': '생명력 플라스크',
        'Flask 2': '마나 플라스크',
        Phyl: '성구함 주얼'
      }[k] || (m[1].trim() === 'Charm' ? `호신부 ${m[2]}` : k)
    );
  };
// 전직으로 열리는 칸
const gOpen = () => {
    const o = r.A.order,
      L = [];
    if (o.includes(34785)) L.push(['펼쳐진 손가락', '반지 3칸']);
    if (coOn()) L.push(['프로스페로의 칼날', '동전 2칸']);
    if (ttOn()) L.push(['룬 기혈', '몸에 새기는 룬 5칸']);
    if (w3On()) L.push(['다재다능한 대가', '무기 세트 3']);
    if (o.includes(4891)) L.push(['정교한 인장', '호신부 +1칸']);
    if (o.includes(17788)) L.push(['결정화된 성구함', '고유가 아닌 기본 주얼 1개, 효과 2배']);
    return L;
  },
  phOn = () => r.A.order.includes(17788);

// 플라스크: S.fl[1 생명력, 2 마나] = { u 고유 } 또는 { b 베이스, q 퀄리티, m: [[옵션, 티어, 수치]] }, 0이면 비움
const FLK = {
  FlaskIncreasedChargesAdded: '충전량 #% 증가',
  FlaskIncreasedMaxCharges: '충전 최대치 #% 증가',
  FlaskChargesUsed: '사용 1회당 충전 소모량 #% 감소',
  FlaskChanceRechargeOnKill: '적 처치 시 #%의 확률로 충전 획득',
  FlaskGainChargePerMinute: '1초마다 충전 # 획득',
  FlaskIncreasedRecoverySpeed: '회복 속도 #% 증가',
  FlaskIncreasedRecoveryAmount: '회복량 #% 증가',
  FlaskIncreasedRecoveryOnLowLife: '생명력이 낮을 때 쓰면 회복량 #% 증폭',
  FlaskIncreasedRecoveryOnLowMana: '마나가 낮을 때 쓰면 회복량 #% 증폭',
  FlaskExtraLifeCostsMana: '생명력 회복량 #% 증가, 회복량의 15%만큼 마나 감소',
  FlaskExtraManaCostsLife: '마나 회복량 #% 증가, 회복량의 15%만큼 생명력 감소',
  FlaskPartialInstantRecovery: '회복량의 #% 즉시 회복',
  FlaskFullInstantRecovery: '회복량 50% 감소, 전부 즉시 회복',
  FlaskHealsMinions: '생명력 회복량의 #%를 소환수에게 부여'
};
const flT = k => (k === 1 ? 'Life' : 'Mana'),
  flBs = k =>
    Object.keys(ITM.B)
      .filter(b => ITM.B[b].k === flT(k) && KOI?.B[b])
      .sort((a, b) => ITM.B[b].r[0] - ITM.B[a].r[0]),
  flG = k => ITM.F.map((z, i) => [z, i]).filter(([z]) => !z[3] || z[3] === flT(k)[0]),
  flR = (g, t) => {
    const m = ITM.F[g][4][t][1][0].match(/\((\d+)-(\d+)\)/),
      n = ITM.F[g][4][t][1][0].match(/[\d.]+/);
    return m ? [+m[1], +m[2]] : [n ? +n[0] : 0, 0];
  },
  flLn = ([g, t, v]) => ITM.F[g][4][t][1].map((l, i) => (i ? l : l.replace(/\(\d+-\d+\)|[\d.]+/, v))),
  flKo = m => T((FLK[ITM.F[m[0]][2]] || '').replace('#', m[2]), flLn(m).join(', '));
const flU = n => D.U.find(u => u.n === n && !u.alt && /Flask/.test(ITM?.B[u.b]?.k ? 'Flask' : '')),
  flMt = l => {
    const k = tkey(l);
    for (let g = 0; g < ITM.F.length; g++)
      if (tkey(ITM.F[g][4][0][1][0]) === k) {
        const v = Math.abs(numsOf(l)[0] || 0),
          t = ITM.F[g][4].findIndex((z, i) => {
            const [a, b] = flR(g, i);
            return b ? v >= a && v <= b : v === a;
          });
        return [g, Math.max(0, t), v];
      }
    return null;
  };
function flIm(k) {
  const q = IM?.slots?.['Flask ' + k];
  if (!q || !ITM) return null;
  const u = q.u || (q.uq && D.U.find(u => u.n === q.name));
  if (!u && !ITM.B[q.base]) return null;
  return { im: q, ...(u ? { u: u.n } : { b: q.base, q: q.qual || 0, m: q.lines.map(flMt).filter(Boolean), ...(q.cor ? { c: 1 } : {}) }) };
}
const flAt = k => {
    const c = S.fl?.[k];
    if (c === 0) return null;
    if (c) return c;
    const i = flIm(k);
    if (i || GM || !ITM) return i;
    const b = flBs(k).find(b => ITM.B[b].r[0] <= S.lv);
    return b ? { b, q: 0, m: [], rec: 1 } : null;
  },
  flUn = c => (c.u ? D.U.find(u => u.n === c.u && !u.alt) || D.U.find(u => u.n === c.u) : null);
function flCal(c) {
  const B = ITM.B[c.u ? flUn(c)?.b : c.b];
  if (!B) return null;
  const g = n => {
      const m = (c.m || []).find(z => ITM.F[z[0]][2] === n);
      return m ? m[2] : 0;
    },
    L = c.u ? (c.im ? c.im.lines : flUn(c).m.map(i => midl(D.S[i][0]))) : [],
    lu = re =>
      L.reduce((a, l) => {
        const m = l.match(re);
        return m ? a + (/reduced|less/.test(l) ? -1 : 1) * +m[1] : a;
      }, 0),
    f = B.f,
    am = Math.round(
      (f[0] || f[1]) *
        (1 + (c.q || c.im?.qual || 0) / 100) *
        (1 +
          ((g('FlaskFullInstantRecovery') || (c.m || []).some(z => ITM.F[z[0]][2] === 'FlaskFullInstantRecovery') ? -50 : 0) +
            g('FlaskIncreasedRecoveryAmount') +
            g('FlaskExtraLifeCostsMana') +
            g('FlaskExtraManaCostsLife') +
            lu(/^([\d.]+)% (?:increased|reduced) Amount Recovered$/)) /
            100)
    ),
    inst = (c.m || []).some(z => ITM.F[z[0]][2] === 'FlaskFullInstantRecovery');
  return {
    am,
    d: inst
      ? 0
      : Math.round((f[2] / (1 + (g('FlaskIncreasedRecoverySpeed') + lu(/^([\d.]+)% (?:increased|reduced) Recovery rate$/)) / 100)) * 10) /
        10,
    us: Math.floor(f[3] * (1 - (g('FlaskChargesUsed') - lu(/^([\d.]+)% increased Charges per use$/)) / 100)),
    mx: Math.floor(f[4] * (1 + g('FlaskIncreasedMaxCharges') / 100)),
    b: f
  };
}
const flRq = c => (c.u ? flUn(c)?.l || 1 : Math.max(ITM.B[c.b]?.r[0] || 1, ...(c.m || []).map(([g, t]) => chRq(ITM.F[g][4][t][0])))),
  flNm = c => (c.u ? (flUn(c) ? fulN(flUn(c)) : c.u) : T(KOI?.B[c.b]?.[0], c.b));
const flRaw = c =>
  c.im
    ? c.im.raw.trim()
    : c.u
      ? 'Rarity: UNIQUE\n' + flUn(c).raw
      : (() => {
          const P = c.m.find(z => ITM.F[z[0]][0] === 'P'),
            Q = c.m.find(z => ITM.F[z[0]][0] === 'S'),
            af = z => ITM.F[z[0]][4][z[1]][2];
          return `Rarity: ${c.m.length ? 'MAGIC' : 'NORMAL'}\n${P ? af(P) + ' ' : ''}${c.b}${Q ? ' ' + af(Q) : ''}\nQuality: ${c.q || 0}\nLevelReq: ${flRq(c)}\nImplicits: 0${c.m.map(m => '\n' + flLn(m).join('\n')).join('')}${c.c ? '\nCorrupted' : ''}`;
        })();
const flPob = () => {
    const o = {};
    if (ITM)
      for (const k of [1, 2])
        if (S.fl?.[k] !== undefined) {
          const c = flAt(k);
          o['Flask ' + k] = c ? flRaw(c) : '';
        }
    return o;
  },
  flPut = (k, c) => {
    GD = '';
    chGo(() => {
      S.fl = { ...S.fl, [k]: c };
    });
  },
  flTop = (g, lv) => {
    let t = 0;
    ITM.F[g][4].forEach((z, i) => {
      if (chRq(z[0]) <= lv) t = i;
    });
    return t;
  };
// ---- 주얼 슬롯: 찍은 패시브 칸 순서대로 놓고, 칸이 모자란 주얼은 뒤에 붉은 테두리로 둔다
const jXL = () => [
    ...Object.keys(S.jw || {})
      .filter(k => S.jw[k] && !jSock().includes(+k) && !(IM && r.IM.B.includes(+k)))
      .map(k => ({ nd: +k, J: S.jw[k] })),
    ...(S.jx || []).map((J, i) => ({ x: i, J }))
  ],
  jCel = () => {
    const K0 = jSock(),
      L = K0.map(nd => {
        const q = jAt(nd);
        return { nd, on: 1, J: q ? jJ(q) : null };
      }),
      X9 = jXL();
    L.push(...X9);
    while (L.length < 3) L.push({ J: null });
    return L;
  },
  jSee = nd => {
    const i = jCel().findIndex(z => z.nd === nd);
    if (i >= 0) gJn = i;
  };
// 새로 찍은 빈 칸에는 자리가 없던 주얼을 앞에서부터 옮긴다
function jFill() {
  if (!S.jx?.length || !r) return;
  for (const nd of jSock()) {
    if (!S.jx.length) break;
    if (jAt(nd) || S.jw?.[nd] !== undefined) continue;
    const [J, ...L] = S.jx;
    S.jw = { ...S.jw, [nd]: J };
    S.jx = L;
    applyJw();
  }
}
const jPutX = J => {
  jGo(() => {
    const c = jCel()[gJn];
    if (c && c.x !== undefined) S.jx = S.jx.map((z, i) => (i === c.x ? jClean(J) : z));
    else S.jx = [...(S.jx || []), jClean(J)];
  });
  say(`${jnm(J)}: 넣었어요. 찍은 주얼 슬롯이 모자라서 DPS에는 안 들어가요.`);
  return 1;
};
const jOut = i => {
  const c = jCel()[i];
  if (!c?.J) return;
  GD = '';
  jGo(() => {
    if (c.x !== undefined) S.jx = S.jx.filter((z, k) => k !== c.x);
    else if (c.on) S.jw = { ...S.jw, [c.nd]: 0 };
    else {
      S.jw = { ...S.jw };
      delete S.jw[c.nd];
    }
  });
};
// ---- 누른 칸의 아이템을 설명창에 넣을 모양으로 정리한다
const gvLv = n => `<b class="${GM && !lvOk(n) ? 'dn' : ''}">${n}</b>`,
  gKT = b => {
    const [t, su] = (KOI?.B[b]?.[1] || '|').split('|');
    return t === 'Shield' && su === 'Evasion' ? '버클러' : UN[t.replace(' Hand ', ' Handed ')] || t;
  },
  GAR = ['방어도', '회피', '에너지 보호막'];
// 고유 주얼의 중복 사용 제한과 반경 (poe2db). 주얼은 착용 레벨, 능력치 요구가 없다
const jLim = n =>
  ({
    "Pale Sovereign's Demand": ['1개'],
    'Heart of the Well': ['1개'],
    'Prism of Belief': ['1개'],
    Megalomaniac: ['1개'],
    'From Nothing': ['1개', '작게'],
    'Against the Darkness': ['1개', '작게'],
    'Flesh Crucible': ['1개'],
    'Controlled Metamorphosis': ['1개', '매우 좁은 반경'],
    'Grand Spectrum': ['3개'],
    'Heroic Tragedy': ['역사적인 순간 1개', '매우 넓은 반경'],
    'Undying Hate': ['역사적인 순간 1개', '매우 넓은 반경'],
    'The Adorned': ['1개'],
    'Split Personality': ['1개'],
    Voices: ['1개']
  })[n];
const GFT = {
    w: ['물리 피해', '치명타 확률', '초당 공격 횟수', '무기 범위'],
    o: ['막기 확률', ...GAR, '룬 수호'],
    a: [...GAR, '룬 수호', '이동 속도 페널티'],
    c: ['효과', '지속시간', '충전 소모'],
    f: ['회복량', '회복 시간', '충전 소모'],
    n: []
  },
// 좁은 칸에서 라벨+수치가 겹치지 않도록 영어판에서만 짧게 쓰는 이름(한국어는 그대로)
  GFTD = { 'Physical damage': 'Phy.Dmg', 'Attacks per Second': 'Att.Per.Sec' },
  gFK = (k, b) =>
    k === 'Weapon 2'
      ? D.WB[b]
        ? 'w'
        : 'o'
      : k === 'Weapon 1'
        ? 'w'
        : /^(Helmet|Body|Gloves|Boots)/.test(k)
          ? 'a'
          : /^Charm/.test(k)
            ? 'c'
            : /^Flask/.test(k)
              ? 'f'
              : 'n';
// 옵션, 룬, 퀄리티를 넣은 실제 수치. [값, 베이스 값]
function gFin(s, u, im, b, K9) {
  const V = {},
    q = 1 + (im ? im.qual || 0 : 20) / 100,
    RF = rfOf(s, u),
    L = [
      ...(im
        ? im.lines.map((l, i) => (im.inf?.[i]?.cs ? mulL(midl(l), im.inf[i].cs) : l))
        : u
          ? u.m.map(i => D.S[i][0])
          : s.mods.map(m => m[0])),
      ...(im && im === s.im && !s.cu && !S.rn?.[s.id] ? [] : s.rn || s.rnx || [])
    ].map(l => midl(l).toLowerCase()),
    sum = re =>
      L.reduce((a, l) => {
        const m = l.match(re);
        return m ? a + +m[1] : a;
      }, 0),
    put = (k, v, v0) => {
      V[k] = [String(v), String(v) === String(v0) ? null : String(v0)];
    };
  if (K9 === 'w') {
    const w = RF?.w || D.WB[b];
    if (w) {
      const a = L.map(l => l.match(/^adds ([\d.]+) to ([\d.]+) physical damage$/)).filter(Boolean),
        m = (1 + sum(/^([\d.]+)% increased physical damage$/) / 100) * q,
        f = i => Math.round((w[0][i] + a.reduce((x, z) => x + +z[i + 1], 0)) * m);
      put('물리 피해', `${f(0)}~${f(1)}`, `${w[0][0]}~${w[0][1]}`);
      put(
        '치명타 확률',
        fmN((w[6] + sum(/^\+([\d.]+)% to critical hit chance$/)) * (1 + sum(/^([\d.]+)% increased critical hit chance$/) / 100)) + '%',
        w[6] + '%'
      );
      put('초당 공격 횟수', fmN(w[5] * (1 + sum(/^([\d.]+)% increased attack speed$/) / 100)), w[5]);
      const g = ITM?.B[b]?.g;
      if (g) put('무기 범위', fmN(g / 10) + 'm', fmN(g / 10) + 'm');
    }
    return V;
  }
  const d = D.DF[b];
  if (!d) return V;
  const d2 = RF?.d || d,
    nm = ['armour', 'evasion', 'energy shield'],
    inc = [0, 0, 0],
    fl = [sum(/^\+([\d.]+) to armour$/), sum(/^\+([\d.]+) to evasion rating$/), sum(/^\+([\d.]+) to maximum energy shield$/)];
  for (const l of L) {
    const m = l.match(
      /^([\d.]+)% increased ((?:armour|evasion rating|evasion|energy shield)(?:(?:, | and )(?:armour|evasion rating|evasion|energy shield))*)$/
    );
    if (m) for (const z of m[2].split(/, | and /)) inc[nm.indexOf(z.replace(' rating', ''))] += +m[1];
  }
  GAR.forEach((n, i) => {
    const v = Math.round((d2[i] + fl[i]) * (1 + inc[i] / 100) * q);
    if (v) put(n, v, d[i]);
  });
  if (K9 === 'o' && d[3])
    put(
      '막기 확률',
      Math.floor((d[3] + sum(/^\+([\d.]+)% to block chance$/)) * (1 + sum(/^([\d.]+)% increased block chance$/) / 100)) + '%',
      d[3] + '%'
    );
  if (RF?.wd) put('룬 수호', Math.round(RF.wd * q), RF.wd);
  if (d[4]) put('이동 속도 페널티', d[4] + '%', d[4] + '%');
  return V;
}
const gRoll = (z, t) => {
  const v = Math.abs(numsOf(z.l)[0]),
    q = t && t[0];
  if (!q || q.lo === q.hi) return 100;
  const a = Math.min(Math.abs(q.lo), Math.abs(q.hi)),
    b = Math.max(Math.abs(q.lo), Math.abs(q.hi));
  return Math.max(4, Math.min(100, Math.round(((v - a) / (b - a)) * 100)));
};
// 옵션 한 줄 { t 글, p 접두 1 접미 0, n 티어, of 티어 수, w 굴림 %, k 필수 열쇠, rg 범위 }
const gRw = (o, im) => ({
  x: xTg(o, im),
  t: o.L.map(z => {
    const k = im?.inf?.[z.i]?.cs;
    return k ? T(mulL(z.ko, k), mulL(z.l, k)) : T(z.ko, z.l);
  }).join(', '),
  bo: o.L.some(z => im?.inf?.[z.i]?.cs) ? 1 : 0,
  p: o.g === 'P' ? 1 : o.g === 'S' ? 0 : undefined,
  n: o.t?.n,
  of: o.t?.of,
  w: o.t ? gRoll(o.L[0], toks(o.t.t[1][0])) : 0,
  k: osK(o),
  rg: o.L.length === 1 ? (z => (z ? rgT(z.lo, z.hi) : ''))(toks(o.L[0].src || '').find(z => z.r && z.lo !== z.hi)) : ''
});
const gFill = R => {
    const P = R.filter(z => z.p === 1),
      Q = R.filter(z => z.p === 0),
      O = R.filter(z => z.p === undefined);
    while (P.length < 3) P.push({ p: 1, e: 1 });
    while (Q.length < 3) Q.push({ p: 0, e: 1 });
    return [...P, ...Q, ...O];
  },
  gFill1 = (R, a = 1) => {
    const f = p => {
      const L = R.filter(z => z.p === p);
      while (L.length < a) L.push({ p, e: 1 });
      return L;
    };
    return [...f(1), ...f(0), ...R.filter(z => z.p === undefined)];
  };
// 동전 이름: 접미 옵션이 나온 전직 노드 이름
const coNm = R => {
  const n = AF?.G[R.find(o => o.g === 'S')?.t?.a.i]?.[6];
  return (n && T(AF.CN[n] === n ? '' : AF.CN[n], n)) || '';
};
// 장비 칸
function gIt(k, s) {
  if (gNone(s)) return null;
  const u = uOf(s),
    im = imOf(s, u),
    b = u ? (im?.base && KOI?.B[im.base] ? im.base : u.b) : im?.base || s.base?.[0] || '',
    K9 = gFK(k, b),
    R0 = KOI && AF ? rowsOf(s) : [],
    mr = mirOf(s, u),
    lv = KOI && AF ? lvOf(s) : null,
    rq = ITM?.B[b]?.r || [0, 0, 0, 0],
    own = ownW(s, u),
    sk = KOI && RNS ? skInfo(s) : null,
    cur = sk ? rnCur(s) : [],
    nR = n => T(KOI?.R?.[n] || RNS?.get(n)?.[1], n);
  const rar = rqS(s, u),
    nm1 = u ? gn(u) : /^Coin/.test(k) ? coNm(R0) : im && s.im === im && !s.cu && im.name && im.name !== 'Custom' && im.name !== im.base ? im.name : '',
    bnm = `${(z => (z ? (/^Runem/.test(z.n) ? '룬숙련' : '룬벼림') + ' ' : ''))(rfOf(s, u))}${u ? T(u.bk, u.b) : s.base ? bn(s.base) : b}`,
    I9 = u ? (AF?.I[u.b] || []).map(tkey) : [],
    isI = o => {
      if (o.g === 'I' || o.g === 'C') return true;
      if (!u) return false;
      if (im?.inf?.find(q => q.i === o.L[0].i)?.g === 'I' || /^Grants Skill/i.test(o.L[0].l)) return true;
      const j = I9.indexOf(tkey(o.L[0].src || o.L[0].l));
      if (j < 0) return false;
      I9.splice(j, 1);
      return true;
    },
    fxS = new Set(R0.filter(isI)),
    rF = rfOf(s, u),
    gn9 = new Set((rF?.g || []).map(tkey)),
    fx = R0.filter(o => fxS.has(o) && !o.L.every(z => gn9.has(tkey(z.src || z.l)))).map(o => ({
      ...gRw(o, im),
      x: '',
      ...(n => (n ? { t: `패시브 : ${nm(n)} 할당`, an: n } : {}))(isAn(o.L[0].l) && anNd(o.L[0].l.slice(10))),
      c: o.g === 'C' && !/^Allocates /.test(o.L[0].l) ? 1 : 0,
      i9: o.L[0].i
    })),
    rest = R0.filter(o => !fxS.has(o)),
    ql = own ? own.qual || 0 : s.cu ? im.qual : D.WB[b] || D.DF[b] ? 20 : 0;
  for (const l of rF?.x || []) fx.push({ t: koL(l), f: 1, x: '' });
  const rows = mr ? mirL(mr).map(t => ({ t })) : rest.map(o => gRw(o, im)),
    c = corOf(s);
  return {
    rar,
    u,
    b,
    ct: im?.ct || (im?.cat ? Object.keys(CATT).find(k => CATT[k] === im.cat[0]) : ''),
    n1: nm1 || bnm,
    n2: nm1 ? bnm : { ra: s.cu || GM ? '희귀' : mineS(s) ? '희귀' : '추천 희귀', mg: '마법', no: '일반', u: '고유' }[rar] || '',
    ty: gKT(b),
    ql,
    st: gFin(s, u, im, b, K9),
    K9,
    il: lv?.i ? lvIt(lv) : '',
    lv: Math.max(lv?.w || 1, rF && !rF.own ? rF.lv || 1 : 1),
    rq: rF?.rq ? [0, ...rF.rq.map((v, i) => v + (i === 2 && rF.x.some(l => /^\+250 Intelligence Req/.test(l)) ? 250 : 0))] : rq,
    fx,
    rn: sk
      ? Array.from({ length: Math.max(sk.n, cur.length) }, (_, i) =>
          cur[i] ? { t: nR(cur[i]), d: rnL(cur[i], rkOf(s)).map(koL).join(', ') } : { e: 1 }
        )
      : [],
    rows: u || mr ? rows : /^Coin/.test(k) ? gFill1(rows) : gFill(rows),
    cor: c,
    f: 0,
    mr: mr ? sn(mr) : '',
    wj: im?.wj
  };
}
function gCh(k, c0) {
  const c = c0 || chAt(k);
  if (!c || (c.u && !chU(c.u)) || (!c.u && !chB(c.b))) return null;
  const u = c.u && chU(c.u),
    b = chB(u ? u.b : c.b),
    v = u ? null : chCal(c),
    R = chTx(c);
  return {
    rar: u ? 'u' : c.m.length ? 'mg' : 'no',
    u: u || null,
    b: b[0],
    n1: u ? gn(u) : chBn(c.b),
    n2: u ? T(u.bk, u.b) : c.m.length ? '마법' : '일반',
    ty: '호신부',
    ql: c.q || c.im?.qual || 0,
    st: Object.fromEntries([
      ['효과', [T(b[8], b[5]), null]],
      ['지속시간', [`${v ? v.d : b[2]}초`, v && v.d !== b[2] ? `${b[2]}초` : null]],
      ['충전 소모', [`${v ? v.us : b[3]} / ${v ? v.mx : b[4]}`, v && (v.us !== b[3] || v.mx !== b[4]) ? `${b[3]} / ${b[4]}` : null]]
    ]),
    K9: 'c',
    cor: c.c ? 1 : 0,
    il: u ? '' : `${Math.max(b[6], ...c.m.map(([g, t]) => CHM[g][3][t][0]))} 이상`,
    lv: u ? Math.max(1, u.l) : chLv(c),
    rq: [0, 0, 0, 0],
    fx: [{ t: T(b[7], b[1]) }],
    rn: [],
    rows: u
      ? R.filter(t => t !== T(b[7], b[1])).map(t => ({ t, k: tkey(t) }))
      : gFill1(
          c.m.map(m => ({
            t: chKo(m),
            p: CHM[m[0]][0] === 'P' ? 1 : 0,
            n: CHM[m[0]][3].length - m[1],
            of: CHM[m[0]][3].length,
            w: gRoll({ l: String(m[2]) }, [(z => ({ lo: z[0], hi: z[1] || z[0] }))(chR(m[0], m[1]))]),
            k: tkey(chLn(m))
          }))
        )
  };
}
function gFl(k, c0) {
  const c = ITM && (c0 || flAt(k));
  if (!c) return null;
  const u = flUn(c),
    b = u ? u.b : c.b,
    v = flCal(c),
    f = v?.b;
  if (!v) return null;
  const L = u ? (c.im ? c.im.lines.map(koL) : u.m.map(i => jrg(T(D.S[i][1], D.S[i][0])))) : [];
  return {
    rar: u ? 'u' : c.m.length ? 'mg' : 'no',
    u,
    b,
    n1: u ? gn(u) : flNm(c),
    n2: u ? T(u.bk, u.b) : c.rec ? '이 레벨에 쓰는 플라스크' : c.m.length ? '마법' : '일반',
    ty: gKn('Flask ' + k),
    ql: c.q || c.im?.qual || 0,
    st: Object.fromEntries([
      ['회복량', [v.am, v.am === (f[0] || f[1]) ? null : f[0] || f[1]]],
      ['회복 시간', [v.d ? `${v.d}초` : '즉시', v.d === f[2] ? null : `${f[2]}초`]],
      ['충전 소모', [`${v.us} / ${v.mx}`, v.us === f[3] && v.mx === f[4] ? null : `${f[3]} / ${f[4]}`]]
    ]),
    K9: 'f',
    cor: c.c ? 1 : 0,
    il: '',
    lv: Math.max(1, flRq(c)),
    rq: [0, 0, 0, 0],
    fx: [],
    rn: [],
    rows: u
      ? L.map(t => ({ t, k: tkey(t) }))
      : gFill1(
          c.m.map(m => ({
            t: flKo(m),
            p: ITM.F[m[0]][0] === 'P' ? 1 : 0,
            n: ITM.F[m[0]][4].length - m[1],
            of: ITM.F[m[0]][4].length,
            w: gRoll({ l: String(m[2]) }, [(z => ({ lo: z[0], hi: z[1] || z[0] }))(flR(m[0], m[1]))]),
            k: tkey(flLn(m)[0])
          }))
        )
  };
}
function gJw(J) {
  if (!J) return null;
  const u = jU(J),
    h = J.u === HW,
    R =
      JD && (!u || h)
        ? jSeg(J).map(({ i, ix, o }) => {
            const l = ix.map(z => J.l[z]),
              k = J.cs?.[i] || 0;
            return {
              t: l.map(q => jko(jmL(q, k))).join(', '),
              p: o ? (o.p ? 1 : 0) : undefined,
              x: J.x?.[i] || '',
              bo: k > 1 ? 1 : 0,
              w: o ? gRoll({ l: l[0] }, toks(o.l[0])) : 0,
              rg: '',
              k: tkey(l[0])
            };
          })
        : J.l.map(l => ({ t: jko(l), k: tkey(l) }));
  const side = p => {
    const L = R.filter(z => z.p === p),
      m = 2 + (J.l.some(l => l === `+1 ${p ? 'Prefix' : 'Suffix'} Modifier allowed`) ? 1 : 0) + (J.c === (p ? 'p' : 's') ? 1 : 0);
    while (L.length < m) L.push({ p, e: 1 });
    return L;
  };
  return {
    rar: jcl(J),
    u,
    b: u ? u.b : J.b,
    n1: u ? gn(u) : J.n || jbn(J.b),
    n2: u ? T(u.bk, u.b) : J.n && J.n !== jbn(J.b) ? jbn(J.b) : J.mg ? '마법' : '희귀',
    ty: T('주얼', 'Jewel'),
    ql: J.ct ? J.q || 0 : 0,
    ct: J.ct,
    rad: !u && jRad(J.b) ? jRadN(J) : '',
    st: {},
    K9: 'n',
    cor: J.c ? 1 : 0,
    il: '',
    lv: u ? Math.max(1, u.l) : 1,
    rq: [0, 0, 0, 0],
    fx: (J.cl || []).map(l => ({ t: jko(l), c: 1 })),
    rn: [],
    rows: u && !h ? R : [...side(1), ...side(0), ...R.filter(z => z.p === undefined)]
  };
}

const trxBox = (id, k, on) =>
  `<input type="checkbox" class="trx" data-s="${esc(id)}" data-trx="${esc(k)}"${on ? ' checked' : ''} aria-label="거래소 검색에 넣기" title="거래소 검색에 넣기">`;

// ---- 설명창: 항목 자리는 부위마다 정해져 있고, 값이 없으면 -
function gCard(k, z, o = {}) {
  const jw9 = k === 'Jewel' || k === 'Phyl',
    nd = '<span class="no">-</span>',
    K9 = z ? z.K9 : gFK(k, ''),
    id = o.id || k,
    L = [
      ...GFT[K9].map(n => [n, z?.st[n]]),
      ...(jw9 && z?.u ? (q => (q ? [['중복 사용 제한', [q[0]]], ...(q[1] ? [['반경', [q[1]]]] : [])] : []))(jLim(z.u.n)) : []),
      ...(z?.rad ? [['반경', [z.rad]]] : [])
    ],
    rq = z
      ? [z.lv > 1 ? `레벨 ${gvLv(z.lv)}` : '', ...['힘', '민첩', '지능'].map((n, i) => (z.rq[i + 1] ? `<b>${z.rq[i + 1]}</b> ${n}` : ''))]
          .filter(Boolean)
          .join(', ')
      : '';
  const pin = (y, st) => (!GM || o.noPin || y.e || !y.k ? '<span></span>' : osB({ id }, y.k) || '<span></span>'),
    rw = y => {
      const on = GM && y.k && S.os?.[id]?.includes(y.k),
        tx = o.trx && !y.e && y.k && (y.p === 0 || y.p === 1),
        off = tx && S.trx?.[o.trx]?.includes(y.k);
      return `<div class="gv-ln${on ? ' q' : ''}${off ? ' trx0' : ''}${y.x ? ' x' + y.x : ''}"><span class="gv-tt ${y.p === 1 ? 'tp1' : y.p === 0 ? 'tp0' : ''}"${y.n ? ` title="T${y.n} [T1~T${y.of}], T1이 가장 높은 티어"` : ''}>${y.n ? `T${y.n}` : ''}${y.w ? `<i><s style="width:${y.w}%"></s></i>` : ''}</span><span class="gv-mt${y.e ? ' no' : y.bo ? ' bo' : ''}${y.t && y.t.length > 30 ? ' sm' : ''}">${y.e ? (y.p ? '빈 접두' : '빈 접미') : xBd(y.x) + esc(y.t)}${y.rg ? ` <small class="dim">[${y.rg}]</small>` : ''}</span>${tx ? `<span class="trw">${GM && !o.noPin ? osB({ id }, y.k) : ''}${trxBox(o.trx, y.k, !off)}</span>` : pin(y)}</div>`;
    };
  const R = z
      ? [...z.rows]
      : k.startsWith('Charm') || k.startsWith('Flask')
        ? gFill1([])
        : k === 'Jewel' || k === 'Phyl'
          ? gFill1([], 2)
          : gFill([]),
    AF9 = R.some(y => y.p !== undefined),
    sec = (t, p, c) => {
      const L = R.filter(y => y.p === p);
      return L.length
        ? `<section class="gv-af ${c}"><h4><span>${t}</span><b>${L.filter(y => !y.e).length} / ${L.length}</b></h4>${L.map(rw).join('')}</section>`
        : '';
    },
    xs = new Set(R.map(y => y.x)),
    fx = z ? z.fx : [],
    rn = z ? z.rn : [];
  if (z) return gCardN(z, o, { L, rq, R, rw, xs, fx, rn, AF9 });
  return `<article class="gv-card g-${z ? z.rar : 'em'}${xs.has('f') ? ' fr' : ''}${xs.has('d') ? ' ab' : ''}"><header class="gv-ct"><span class="gv-im">${z ? gPic(z.u, z.b, '') : ''}</span><div><b>${z ? esc(z.n1) : '비어 있음'}</b><b>${z ? esc(z.n2) : esc(gKn(k) === 'Jewel' ? '주얼' : gKn(k))}</b></div></header>
  <div class="gv-cs" style="--n:${jw9 ? L.length + 1 : GFT[K9].length + 3}"><p class="dim">${z ? esc(z.ty) : '-'}${z?.f ? ', 룬벼림' : ''}${z?.cor ? ` <span class="gv-cor">${z.cor === 2 ? '더블 타락' : '타락함'}</span>` : ''}</p>${jw9 && !z?.ql ? '' : `<p><span class="dim">퀄리티:</span> ${z?.ql ? `<b class="bl">+${z.ql}%</b>` : nd}</p>`}${L.map(([n, v]) => `<p><span class="dim">${n}:</span> ${v ? `<b class="${v[1] ? 'bl' : ''}">${esc(String(v[0]))}</b>${v[1] ? ` <small class="dim">(베이스 ${esc(String(v[1]))})</small>` : ''}` : nd}</p>`).join('')}${jw9 && !z?.il ? '' : `<p><span class="dim">아이템 레벨:</span> ${z?.il ? `<b>${z.il}</b>` : nd}</p>`}</div><hr>
  <p class="gv-rq"><span class="dim">요구 사항:</span> ${rq || (jw9 && z ? '<span class="no">없음</span>' : nd)}</p><hr>
  <div class="gv-ca"><section class="gv-af afi"><h4><span>고정 옵션</span></h4>${fx.length ? fx.map(y => `<div class="gv-ln"><span class="gv-tt"></span><span class="gv-mt${y.t.length > 30 ? ' sm' : ''}${y.c ? ' gv-cor' : ''}">${y.c ? '<em class="gv-tg c">타락</em> ' : y.f ? '<em class="gv-tg r">룬벼림</em> ' : ''}${esc(y.t)}${y.rg ? ` <small class="dim">[${y.rg}]</small>` : ''}</span><span></span></div>`).join('') : '<div class="gv-ln"><span></span><span class="gv-mt no">없음</span><span></span></div>'}</section>${rn.length ? `<section class="gv-af afr"><h4><span>룬 소켓</span><b>${rn.length}개</b></h4>${rn.map(y => `<div class="gv-ln"><span class="gv-tt"></span><span class="gv-mt${y.e ? ' no' : ''}"${y.d ? ` title="${esc(y.t)}"` : ''}>${y.e ? '빈 룬 소켓' : esc(y.d || y.t)}</span>${o.rune ? `<button class="stb" data-gv="rune">${y.e ? '룬 넣기' : '바꾸기'}</button>` : '<span></span>'}</div>`).join('')}</section>` : ''}
  ${z?.mr ? `<p class="dim">${esc(z.mr)}에서 투영한 옵션</p>` : ''}${sec('접두', 1, 'afp')}${sec('접미', 0, 'afs')}${(L => (L.length ? (AF9 ? `<section class="gv-af"><h4><span>기타 옵션</span></h4>${L.map(rw).join('')}</section>` : `<section class="gv-af afu"><h4><span>${z?.u ? '고유 옵션' : '옵션'}</span><b>${L.length}개</b></h4>${L.map(rw).join('')}</section>`) : ''))(R.filter(y => y.p === undefined))}</div></article>`;
}
// ---- 왼쪽 착용 칸
const GAREA = {
  'Weapon 1': 'w',
  'Weapon 2': 'o',
  Helmet: 'h',
  'Body Armour': 'b',
  Belt: 'l',
  Gloves: 'g',
  Boots: 't',
  'Ring 3': 'r3',
  'Ring 1': 'r1',
  Amulet: 'am',
  'Ring 2': 'r2',
  Phyl: 'x1',
  'Coin 1': 'c1',
  'Coin 2': 'c2',
  'Tat 1': 'q1',
  'Tat 2': 'q2',
  'Tat 3': 'q3',
  'Tat 4': 'q4',
  'Tat 5': 'q5'
};
const gCell = (k, z, o = {}) => {
  const t = `${o.nm || gKn(k)}: ${z ? z.n1 + (z.u ? ' ' + z.n2 : '') : o.lk || '비어 있음'}`;
  return `<button class="gv-c g-${z ? z.rar : 'em'}${z?.rows.some(y => y.x === 'f') ? ' fr' : ''}${z?.rows.some(y => y.x === 'd') ? ' ab' : ''}${o.c || ''}${o.lk ? ' lk' : ''}${o.w ? ' wn' : ''}" data-gk="${esc(k)}"${o.st ? ` style="${o.st}"` : ''} aria-pressed="${gk === k}" title="${esc(t)}" aria-label="${esc(t)}">${z ? gPic(z.u, z.b, z.n1) : `<span class="gv-nm on">${o.lk ? (k === 'Body Armour' ? '착용 불가' : '칸 없음') : esc(o.nm || gKn(k))}</span>`}</button>`;
};
const gS2 = id => (WS ? WS.SL.find(z => z.id === id) : null),
  gS2e = z => !z || z.v === '-' || !z.s || (!z.v && !z.s.name);
// 고유 때문에 갑옷을 못 입는 상태. 직접 넣은 갑옷이 있으면 그대로 보여 준다
const gNoB = () => {
  const s = r.E.find(s => s.id === 'Body Armour'),
    u = noBody(D, r.E, WU);
  return u && s && !s.im && !s.cu && !WU['Body Armour'] ? u : null;
};
const gSel = () => r.E.find(s => s.id === gk) || null;
// ---- 장비 메뉴
const gM = (a, t, d, c = '') => `<button role="menuitem" class="${c}" data-gv="${a}"${d ? ' disabled' : ''}>${t}</button>`,
  gMenu = L =>
    gyV
      ? ''
      : `<div class="gv-mw"><button class="btn on" data-gv="menu" aria-haspopup="menu" aria-expanded="${!!gmn}">장비 메뉴 ▾</button>${gmn ? `<div class="gv-menu" role="menu">${L.join('')}</div>` : ''}</div>`;
const gHd = (t, b, m) => gHdN(t, b, m),
  gNew = '<button class="btn on" data-gv="new">장비 새로만들기</button><button class="btn" data-gv="uni">고유 아이템</button>',
  gNwB = k =>
    `<button class="btn on" data-gv="new">${smT(k, 1)}</button><button class="btn" data-gv="uni">${k === 'f' ? '고유 플라스크' : '고유 호신부'}</button>`;
function gDet() {
  const un = GM && IM && !gyV ? `<button class="btn" data-un="1"${HS.length ? '' : ' disabled'}>되돌리기</button>` : '',
    side = h => `<div class="gv-sd" id="gsd" data-key="${esc(gk)}">${h}</div>`;
  if (gk.startsWith('Charm') || gk.startsWith('Flask')) {
    const f = gk[0] === 'F',
      n = +gk.slice(-1),
      z = f ? gFl(n) : gCh(n),
      lk = !f && n > chN(),
      c = f ? ITM && flAt(n) : chAt(n);
    return (
      gHd(
        gKn(gk),
        (c && !(f && c.rec) ? (f ? flTr(c, gk) : chTr(c, gk)) : '') + un + (z ? '' : gNwB(f ? 'f' : 'c')),
        gMenu([
          gM('new', smT(f ? 'f' : 'c', 1)),
          gM('edit', `${smT(f ? 'f' : 'c', 0)}${z?.u ? '<small>고유는 옵션을 못 바꿔요</small>' : ''}`, !z || !!z.u),
          gM('uni', f ? '고유 플라스크로 변경' : '고유 호신부로 변경'),
          gM('clr', '비우기', !z, 'x')
        ])
      ) +
      `<div class="gv-d2">${gCard(gk, z, { trx: z && !c.u && !c.rec ? gk : '' })}${side((lk ? `<p class="${z ? 'dn' : 'dim'}">이 호신부 칸은 아직 안 열렸어요. 지금 낄 수 있는 호신부는 ${chN()}개예요. 허리띠의 호신부 칸 옵션으로 늘어나요.</p>` : f ? '' : '<p class="dim">호신부 효과는 DPS와 저항 계산에 안 들어가요.</p>') + (gyV ? '' : fcH(gk)))}</div>`
    );
  }
  if (gk.startsWith('Tat')) return ttDet();
  if (gk === 'Phyl') {
    const z = gJw(phJ());
    return (
      gHd(
        '성구함 주얼',
        z ? '' : '<button class="btn on" data-gv="new">주얼 새로만들기</button><button class="btn" data-gv="lib">보관함에서 넣기</button>',
        gMenu([gM('new', '주얼 새로만들기'), gM('edit', '주얼 수정하기', !z), gM('lib', '주얼 보관함에서 넣기'), gM('clr', '비우기', !z, 'x')])
      ) +
      `<div class="gv-d2">${gCard('Phyl', z)}${side('<p class="dim">결정화된 성구함에 끼우는 주얼이에요. 고유 주얼은 못 끼우고, 옵션 효과가 2배로 들어가요.</p>')}</div>`
    );
  }
  const s2 = gset === 2 && gW(gk),
    z2 = s2 ? gS2(gk) : null,
    tl = `${gW(gk) && (WS || s2) ? RM(gset) + ' ' : ''}`;
  if (s2 && !WS)
    return (
      gHd(`${tl}${gKn(gk)}`, '', '') +
      `<div class="gv-d2">${gCard(gk, null)}${side(`<p>${GM ? '이 구간은 세트 2를 안 써요. 스킬 화면의 무기 세트에서 세트 2로 쓸 스킬을 고르면 켜져요.' : '무기 세트 2가 꺼져 있어요. 켜면 세트 2 무기를 따로 고를 수 있어요.'}</p>${gyV ? '' : `<button class="btn on" data-gv="s2on">${GM ? '세트 2 스킬 고르기' : '무기 세트 2 켜기'}</button>`}`)}</div>`
    );
  const e2 = s2 && gS2e(z2),
    f = () => {
      const s = gSel();
      if (!s) return { z: null, h: '', nm: gKn(gk), s: null };
      const z = s2 && e2 ? null : gIt(gk, s),
        u = uOf(s);
      return { z, s, u, nm: sn(s), own: !!ownW(s, u), h: z && KOI && AF ? trSet(s, s2) : '' };
    },
    o = s2 ? on2(f) : f(),
    { z, s, u, own } = o,
    no = !s;
  if (no)
    return (
      gHd(`${tl}${gKn(gk)}`, '', '') +
      `<div class="gv-d2">${gCard(gk, null)}${side(`<p class="dim">${s2 ? '세트 2 무기가 양손이거나 보조 칸을 안 써요.' : '지금 무기 종류로는 보조 칸에 낄 것이 없어요.'} 무기 종류는 ${GM ? '' : '맨 위나 '}스킬 화면의 무기 세트에서 바꿔요.</p>`)}</div>`
    );
  if (gk === 'Body Armour' && gNoB())
    return (
      gHd(gKn(gk), '', '') +
      `<div class="gv-d2">${gCard(gk, null)}${side(`<p class="dim">${esc(gn(gNoB()))} 착용 중에는 갑옷을 입을 수 없어요.</p>`)}</div>`
    );
  const A = GM || s2 ? [] : advOf('gear').filter(q => q.key === gk),
    rc = !GM && !s2 && !u ? REC[gk]?.[0] : null,
    ed = !!z && (s.cu || (!s2 && (!!u || own))),
    eq = s2 && z2?.v === '=',
    B = S.ri?.[gk],
    co = /^Coin/.test(gk), // 동전은 고유와 룬벼림이 없다
    had = !s2 && B && !s.cu && KOI && bfit(B.b, rkey(s.og || s));
  const M = [
    gM('new', '장비 새로만들기'),
    gM(
      'edit',
      `장비 수정하기${z && !ed ? (u ? '<small>세트 2 고유는 수치를 못 바꿔요</small>' : `<small>${s2 ? '세트 2는' : '추천 장비는'} 장비 새로만들기로 바꿔요</small>`) : ''}`,
      !ed
    ),
    ...(s2 || co ? [] : [gM('forge', '장비 룬벼림', !z || !gmn || !foRows(s))]),
    ...(co ? [] : [gM('uni', '고유 아이템으로 변경')]),
    ...(GM && !s2 ? [`<button role="menuitem" data-gal="add" data-s="${esc(gk)}"${z ? '' : ' disabled'}>추천 장비함에 추가</button>`] : []),
    gM('clr', '비우기', !z || (s2 && !GM && gk === 'Weapon 1'), 'x')
  ];
  return (
    gHd(`${tl}${esc(o.nm)}`, (z ? o.h : co ? gNew.replace(/<button class="btn" data-gv="uni">.*/, '') : gNew) + un, gMenu(M)) +
    `<div class="gv-d2">${s2 ? on2(() => gCard(gk, z, { id: trxK(gk, 1), trx: o.h ? trxK(s.id, 1) : '' })) : gCard(gk, z, { rune: !gyV, trx: o.h ? trxK(s.id) : '' })}${side(`${eq ? '<p class="dim">세트 1과 같은 무기를 써요.</p>' : ''}${s2 ? ws2Gap(WS) : ''}${A.length ? `<ul class="avl">${A.map(q => advLi(q)).join('')}</ul>` : ''}${rc ? `<div class="gv-rc"><small class="dim">추천 고유 (${TN[rc.tier]})</small><b class="u">${esc(fulN(rc.u))}</b></div>` : ''}${had ? `<div class="gv-rc"><small class="dim">만들어 둔 장비</small><b class="${magZ(B) ? 'mg' : 'ra'}">${esc(T(KOI.B[B.b][0], B.b))}</b><span><button class="btn" data-rw="${esc(gk)}">착용</button> <button class="btn" data-rx="${esc(gk)}">삭제</button></span></div>` : ''}${GM ? '' : svH(gk)}${!GM && s2 && z ? `<p class="dim">${esc(gn(WS.c.g))}${WS.x ? ` DPS ${fm(WS.x.a.dps)}` : ''}</p>` : ''}`)}</div>`
  );
}
// ---- 주얼 탭
function gJtab() {
  const L = jCel(),
    full = L.every(z => z.J),
    n = L.length;
  if (gJn > n || (gJn === n && !full))
    gJn = Math.max(
      0,
      L.findIndex(z => !z.J)
    );
  const sel = gJn < n ? L[gJn] : { J: null },
    z = gJw(sel.J),
    sin = (r.J || []).filter(q => q.sin && !q.ph),
    over = L.filter(z => z.J && !z.on).length;
  const cel = (q, i) => {
    const y = gJw(q.J),
      t = `${i + 1}번째 칸: ${y ? y.n1 : '비어 있음'}`;
    return `<span class="gv-jw">${`<button class="gv-c g-${y ? y.rar : 'em'}${q.J && !q.on ? ' wn' : ''}" data-gj="${i}" aria-pressed="${gJn === i}" title="${esc(t)}" aria-label="${esc(t)}">${y ? gPic(y.u, y.b, y.n1) : ''}</button>`}</span>`;
  };
  const plus = `<span class="gv-jw c${n % 3}"><button class="gv-c plus" data-gj="${n}" aria-pressed="${gJn === n}" aria-label="다음 칸">+</button>${gTip === n ? '<span class="gv-tip" role="alert">앞에 있는 빈칸을 먼저 채우세요.</span>' : ''}</span>`;
  const b = z
    ? sel.J && jTr(sel.J, 0, 'Jewel ' + (gJn + 1))
    : '<button class="btn on" data-gv="new">주얼 새로만들기</button><button class="btn" data-gv="uni">고유 주얼</button><button class="btn" data-gv="lib">보관함에서 넣기</button>';
  return `<div class="gv-eq jq"><section class="gv-inv"><div class="gv-jg">${L.map(cel).join('')}${plus}</div></section><section class="gv-det">${gHd('주얼', b, gMenu([gM('new', '주얼 새로만들기'), gM('edit', '주얼 수정하기', !z || (sel.J.u && ![HW, PB, PS].includes(sel.J.u))), gM('uni', '고유 주얼로 변경'), gM('lib', '주얼 보관함에서 넣기'), gM('clr', '비우기', !z, 'x')]))}<div class="gv-d2">${gCard('Jewel', z, { id: 'Jewel ' + (gJn + 1), trx: 'Jewel ' + (gJn + 1) })}<div class="gv-sd" id="gsd" data-key="Jewel ${gJn + 1}">${over ? '<p class="dn">붉은 테두리 주얼은 활성화된 슬롯이 없어서 계산에 안 들어가요. 패시브에서 주얼 슬롯을 더 찍으세요.</p>' : ''}${sel.J?.u === PS ? jPSi(sel.J, !gyV) : ''}${sin.length ? `<div class="gv-rc"><small class="dim">트리 밖 주얼 슬롯 (불러온 장비)</small>${sin.map(q => `<b class="nl ${jcl(jJ(q))}">${esc(jnm(jJ(q)))}</b>`).join('')}</div>` : ''}</div></div></section></div>`;
}
// 시뮬레이션 창 오른쪽: 지금 고른 대로 만든 아이템
const gPrev = () =>
    (RB && RB.set === 2 && !SW2 ? on2 : f => f())(() => {
      const w = WU,
        w2 = S.uw;
      WU = { ...WU };
      delete WU[RB.slot];
      S.uw = { ...S.uw };
      delete S.uw[RB.slot];
      try {
        const z = gIt(RB.slot, rbSlot()),
          m = magZ(rbZ());
        if (z) {
          const n0 = RB.L.every(q => q.ty === 'I');
          z.rar = n0 ? 'no' : m ? 'mg' : 'ra';
          z.n2 = n0 ? '일반' : m ? '마법' : '희귀';
          z.cor = RB.c ? 1 : 0;
          const n = SW2 ? 0 : rbSk().n,
            ks = rkOf({ id: '', key: KOI.B[RB.b][1] }),
            ef = rnEf(rbSlot());
          z.rn = Array.from({ length: n }, (_, i) =>
            RB.rn[i]
              ? {
                  t: smKo(RB.rn[i]),
                  d: rnL(RB.rn[i], ks)
                    .map(l => koL(ef > 1 ? mulL(l, ef) : l))
                    .join(', ')
                }
              : { e: 1 }
          );
          if (bTy(RB.b) === 'Amulet' && !RB.an) z.fx.push({ t: '액체 감정 주입 없음', e: 1 });
        }
        return gCard(RB.slot, z, { noPin: !GM, id: trxK(RB.slot, RB.set === 2), trx: trxK(RB.slot, RB.set === 2) });
      } finally {
        WU = w;
        S.uw = w2;
      }
    }),
  gPvUp = () => {
    const e = $('gvpv');
    if (e && RB) e.innerHTML = gPrev();
  };
// ---- 따로 뜨는 창
const gUF = () => (gset === 2 && gW(gk) ? on2(() => uFind(r.E.find(s => s.id === gk))) : uFind(r.E[gsel]));
// 왼쪽 맨 아래의 아이템 이름 한 줄
const wnN = n => `<section class="p sm-n" title="${esc(n)}">${esc(n)}</section>`;
// 모든 장비 창의 틀: 위 한 줄(창 이름, 버튼), 왼쪽 스탯과 칸, 가운데 목록, 오른쪽 아이템. 왼쪽이 없으면 이름은 목록 아래에 둔다
const wnF = (tag, name, { l = '', m = '', r: R = '', b = '', c = 'bl', x = 'data-gv="x"' }) => [
    tag,
    `<div class="sm ue${l ? '' : ' ue3'}"><div class="sm-t"><h2><span class="sm-k ${c}">${tag}</span></h2><span class="sp"></span>${b}<button class="btn" ${x}>닫기</button></div><div class="sm-g">${l ? `<div class="c L" data-rbl="l">${l}${wnN(name)}</div>` : ''}<section class="p M">${m}${l ? '' : wnN(name)}</section><div class="c R" id="gvpv">${R}</div></div></div>`,
    2
  ],
  wnHd = (t, n, x) => `<div class="mh"><b class="ppx">${t}</b><b id="wnc">${n}</b><i>${x}</i></div>`,
  wnQi = (id, v, ph) => `<div class="lq"><input id="${id}" value="${esc(v)}" placeholder="${ph}" aria-label="${ph}" autocomplete="off"></div>`,
  wnL = (b, id = '') => `<div class="ls"${id ? ` id="${id}"` : ''} data-rbl="m" tabindex="0" aria-label="목록">${b}</div>`,
  wnO = () => (X ? 'DPS 많이 오르는 순' : ''),
  wnC = (n, k) => (n > k ? `${n}개 중 ${k}개` : `${n}개`),
  wnS = (h, b, x = '') => `<section class="p"><div class="h"><b>${h}</b>${x}</div>${b}</section>`,
  wnT = (h, x) => wnS(h, '', `<span>${x}</span>`),
  // 목록 한 줄: 그림, 이름과 설명, DPS 변화, 버튼
  wnR = ({ im = '', t, s = '', d, b = '', at = '', c = '' }) =>
    `<div class="tr lr${im ? ' im' : ''} ${c}"${at}>${im}<b><div>${t}</div>${s ? `<small>${s}</small>` : ''}</b>${d === undefined ? '<span></span>' : smPc(d)}<span class="lb">${b}</span></div>`,
  // 지금 능력치
  wnQ = s => {
    const st = (t, b) => `<span><small>${t}</small><b>${b}</b></span>`,
      lv = s && lvOf(s);
    return `<section class="p st"><div class="h"><b>착용 후 스탯</b></div><div id="rbh">${X ? `<span id="gvdps"><small>DPS</small><b>${fm(X.a.dps)}</b></span>` : ''}${st('생명력', defOf().life.toLocaleString())}${lv ? st('착용 레벨', lv.w) : ''}</div></section>`;
  };
// ---- 고유 목록: 줄을 누르면 오른쪽에 그 아이템이 나온다. 처음에는 지금 낀 것, 비었으면 맨 위 아이템
let GP = '',
  guL = [],
  guPD = {};
const wOn = '<em class="won">착용 중</em>',
  guRow = (u, { d, on, b, s, n = gn(u), x = '' }) =>
    wnR({
      im: gTh(u.n, 'u', u.b),
      t: `<span class="nl u">${esc(n)}</span>${on ? wOn : ''}${x}`,
      s,
      d,
      b,
      at: ` data-gp="${esc(u.n)}"`,
      c: GP === u.n ? 'on' : ''
    }),
  guBt = (u, on, w, tr) => (on ? '' : `<button class="btn on" ${w}>착용</button>`) + (tr || tuA(u).replace('class="lk', 'class="btn')),
  guEf = u => u.m.map(i => esc(jrg(T(D.S[i][1], D.S[i][0])))).join('<br>');
function gPvU(n) {
  const u = D.U.find(u => u.n === n && !u.alt) || D.U.find(u => u.n === n),
    i = +gk.slice(-1);
  if (!u) return '';
  if (gtab === 'etc') return gCard('Jewel', gJw(jUnD(u)), { noPin: 1 });
  if (gk.startsWith('Charm')) return gCard(gk, gCh(i, { u: n }), { noPin: 1 });
  if (gk.startsWith('Flask')) return gCard(gk, gFl(i, { u: n }), { noPin: 1 });
  const f = () => altCard(gk, { uw: n });
  return gset === 2 && gW(gk) ? on2(f) : f();
}
const guR = (z, card) => (GP || (!z && guL[0]) ? gPvU(GP || guL[0]) : card());
$('t-gear').addEventListener('click', e => {
  const b = e.target.closest('[data-gp]');
  if (!b || e.target.closest('button,a')) return;
  GP = b.dataset.gp;
  for (const q of b.parentNode.querySelectorAll('[data-gp]')) q.classList.toggle('on', q === b);
  $('gvpv').innerHTML = gPvU(GP);
  gpPv();
});
// 줄을 눌러 고르기만 해도(착용 전) 왼쪽 DPS를 그 아이템을 꼈을 때 값으로 미리 보여 준다
function gpPv() {
  if (!X) return;
  const e = document.getElementById('gvdps');
  if (!e) return;
  const p = guPD[GP],
    b = e.querySelector('b');
  b.textContent = fm(p == null ? X.a.dps : p);
  b.classList.toggle('up', p != null && p > X.a.dps);
  b.classList.toggle('dn', p != null && p < X.a.dps);
}
const guF = () => (gk.startsWith('Charm') ? chFind() : gk.startsWith('Flask') ? flFind() : gUF());
const guW = (tag, name, h, kind, l, F, z, card) =>
  wnF(tag, name, {
    l: l + (kind ? wnT('종류', esc(kind)) : ''),
    m: wnHd(h, F.n, F.x) + wnQi('gux', guQ, '이름·효과 검색') + wnL(F.h, 'guxl'),
    r: guR(z, card)
  });
// ---- 룬 넣기: 고를 소켓은 RI(-1이면 빈 소켓)
function gRnW(s, card, n9) {
  const q = skInfo(s),
    cur = rnCur(s),
    id = esc(s.id),
    n = Math.max(q?.n || 0, cur.length),
    own = ownW(s) && !S.rn?.[s.id],
    bond = own ? s.im.bond || [] : [],
    at = RI >= 0 && RI < cur.length ? RI : cur.length < n ? cur.length : -1,
    row = (_, i) =>
      cur[i]
        ? `<div class="rn an${at === i ? ' at' : ''}"><button class="rnb" data-nb="${id}" data-ni="${i}" aria-pressed="${at === i}" title="눌러서 바꾸기"><span>${esc(smKo(cur[i]))}</span><small>${rnL(
            cur[i],
            rkOf(s)
          )
            .map(l => esc(koL(l)))
            .join('<br>')}</small></button><button class="x" data-nd="${i}" data-ns="${id}" aria-label="룬 빼기">✕</button></div>`
        : `<button class="rn no${at === i ? ' at' : ''}" data-nb="${id}"><span>빈 소켓 ${i + 1}</span></button>`,
    F = n ? rnList(s) : null;
  return wnF('룬 넣기', n9, {
    l:
      wnQ(s) +
      `<section class="p rr sel"><div class="h"><b class="rrx">룬 소켓</b><span>${cur.length} / ${n}</span></div>${Array.from({ length: n }, row).join('')}</section>` +
      (bond.length ? `<p class="dim ue-n">결속 옵션(켜 주는 효과가 있을 때만): ${bond.map(l => esc(koL(l))).join(', ')}</p>` : '') +
      (S.rn?.[s.id] ? `<button class="btn" data-nr="${id}">처음 룬으로</button>` : ''),
    m: F
      ? wnHd('룬', F.n, F.x) + wnQi('roq', roQ, '이름·효과 검색') + wnL(F.h, 'rol')
      : wnHd('룬', '', '') + wnL('<p class="dim">소켓은 장비 수정하기나 장비 새로만들기에서 추가해요.</p>'),
    r: card
  });
}
const gUpL = (id, F) => {
  $(id).innerHTML = F.h;
  $('wnc').innerHTML = F.n;
  $(id).previousElementSibling.previousElementSibling.querySelector('i').innerHTML = F.x;
};
function gDlg() {
  if (GD === 'res') return ['저항 계산 내역', `<div class="gn-rd">${resBox().replace('<details id="rsd"', '<details open')}</div>`];
  if (GD === 'rec') return gRecW();
  const c = gk.startsWith('Charm') && gtab === 'all',
    f = gk.startsWith('Flask') && gtab === 'all',
    j = gtab === 'etc',
    ph = gk === 'Phyl' && gtab === 'all';
  if (SZ) return [smTk(), szBox(), 2];
  if (j || ph) {
    const J = ph ? phJ() : jCel()[gJn]?.J,
      nJ = J ? (J.u ? jnG(J) : jnB(J.b)) : T('주얼', 'Jewel'),
      cd = () => gCard(ph ? 'Phyl' : 'Jewel', gJw(J));
    if (GD === 'lib') {
      const n = jwG().length;
      return wnF('주얼 보관함에서 넣기', nJ, {
        l:
          wnQ() +
          wnS(
            '보관함',
            `<div class="wnb"><button class="btn" data-jio="out"${n ? '' : ' disabled'}>파일로 내보내기</button><button class="btn" data-jio="in">파일 불러오기</button></div><input type="file" id="jfi" accept=".json,application/json" hidden>`,
            '<span>이 컴퓨터에 저장</span>'
          ),
        m: wnHd('내 주얼 보관함', `저장한 주얼 ${n}개`, ph ? '' : wnO()) + wnL(gLib()),
        r: GP && jwG().some(z => z.id === GP) ? gLbC(GP) : cd()
      });
    }
    if (GD === 'uni') {
      const F = juF();
      return guW('고유 주얼로 변경', nJ, '고유 주얼', '', wnQ() + wnT('주얼 칸', `주얼 ${gJn + 1}`), F, J, cd);
    }
    if (GD === 'swap')
      return [
        '추천 주얼',
        `<section class="gb"><div class="gh"><h3>희귀 주얼 추천 옵션</h3><label>베이스 <select id="j-b">${[['', '가장 좋은 것'], ...JBS.map(b => [b, jbn(b)])].map(([v, t]) => `<option value="${v}"${v === JB ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></label></div><div class="gi">${jRec()
          .map(z => jRR(z, gJnd()))
          .join('')}<p class="dim">수치는 가장 높은 값이에요.</p></div></section>`
      ];
    return null;
  }
  if (c || f) {
    if (GD !== 'uni') return null;
    const i = +gk.slice(-1),
      z = c ? gCh(i) : gFl(i),
      F = guF();
    return guW(
      c ? '고유 호신부로 변경' : '고유 플라스크로 변경',
      z ? z.n1 : gKn(gk),
      c ? '고유 호신부' : '고유 플라스크',
      gKn(gk),
      wnQ(),
      F,
      z,
      () => gCard(gk, z)
    );
  }
  if (RB) {
    const s2 = RB.set === 2,
      h = s2 ? rb2() : rbBox(rbS());
    if (h) return [smTk(), h, 2];
  }
  const s = gSel(),
    s2 = gset === 2 && gW(gk);
  if (!KOI || !AF) return GD ? ['장비', '<p class="dim">장비 정보를 불러오는 중이에요.</p>'] : null;
  if (!s && !s2) return null;
  const nm = sn(s || gS2(gk)?.s || { name: gKn(gk) }),
    // 장비 이름: 고유는 이름, 나머지는 베이스. 비었으면 부위
    inm = s => {
      const z = s ? gIt(gk, s) : null;
      return !z ? nm : z.u ? gn(z.u) : T(KOI.B[z.b]?.[0], z.b);
    },
    card = () => gCard(gk, s ? gIt(gk, s) : null);
  if (GD === 'edit' && s && !s2 && uOf(s)) return ueBox(s);
  if (GD === 'rune' && s && !s2) return RNS ? gRnW(s, card(), inm(s)) : null;
  if (GD === 'forge' && s && !s2) {
    const F = foRows(s);
    return wnF('장비 룬벼림', inm(s), {
      l: wnQ(s) + wnT('룬벼림 상태', F.st),
      m: wnHd('룬벼림', F.n ? (F.n > 1 ? `결과 ${F.n}개 중 고르기` : '결과 1개') : '', X && F.n ? 'DPS 변화' : '') + wnL(F.h),
      r: card()
    });
  }
  if (GD === 'uni') {
    const w = s2 ? on2(gSel) : s,
      z = w && !(s2 && gS2e(gS2(gk))) ? (s2 ? on2(() => gIt(gk, w)) : gIt(gk, w)) : null,
      // 무기 종류는 끼고 있는 것 기준, 나머지는 부위 이름
      kd = gW(gk) ? (w ? (k => (k ? wpNm(k) : gKn(gk)))(wpKey(w.key || w.og?.key || '')) : gKn(gk)) : gKn(gk);
    return guW(
      '고유 아이템으로 변경',
      s2 ? (z ? on2(() => inm(w)) : gKn(gk)) : inm(s),
      T(`고유 ${kd}`, 'Uniques'),
      s2 ? '' : kd,
      wnQ(s2 ? null : s) + (s2 ? wnS('세트 2 무기', `<div class="ue-n gv-w2">${ws2Sel(WS, gk)}</div>`) : ''),
      guF(),
      z,
      () => (s2 ? on2(() => gCard(gk, z, { id: trxK(gk, 1) })) : card())
    );
  }
  if (GD === 'swap' && s && !s2 && !GM) return [`${esc(nm)} 추천 장비`, gRecBox(s)];
  return null;
}
const gJnd = () => {
  const c = jCel()[gJn];
  return gtab === 'etc' && c?.on ? c.nd : undefined;
};
// 주얼 보관함: DPS가 많이 오르는 순. 성구함은 DPS를 안 보여 주고 저장한 순서대로
const gLbC = id => gCard('Jewel', gJw(jwG().find(z => z.id === id)), { noPin: 1 });
const gLib = () => {
  const ph = gk === 'Phyl' && gtab === 'all',
    L = jwG().map(J => ({ J, d: X && !ph ? jDps(jEff(J), gJnd()) : undefined }));
  if (!ph) L.sort((a, b) => Math.round((b.d - a.d) * 1e4) || 0);
  return (
    L.map(({ J, d }) =>
      wnR({
        im: gTh(J.u || J.b, jcl(J), J.b),
        t: `<span class="nl ${J.u ? 'u' : ''}">${J.u ? `${T('고유 주얼', 'Unique jewel')} · ${esc(jnG(J))}` : esc(J.n && J.n !== jbn(J.b) ? `${jnB(J.b)} (${J.n})` : jnB(J.b))}</span>`,
        s: jLs(J).replace(/<br>/g, ' · '),
        d,
        b: `<button class="btn on" data-gjl="${J.id}"${ph && J.u ? ' disabled title="고유는 못 끼워요"' : ''}>넣기</button>${J.u && ![HW, PB, PS].includes(J.u) ? '' : `<button class="btn" data-jed="${J.id}">수정</button>`}<button class="btn" data-jrm="${J.id}">삭제</button>`,
        at: ` data-glb="${J.id}"`,
        c: GP === J.id ? 'on' : ''
      })
    ).join('') || '<p class="dim">저장한 주얼이 없어요. 주얼 새로만들기로 시작하세요.</p>'
  );
};
$('t-gear').addEventListener('click', e => {
  const b = e.target.closest('[data-glb]');
  if (!b || e.target.closest('button,a')) return;
  GP = b.dataset.glb;
  for (const q of b.parentNode.querySelectorAll('[data-glb]')) q.classList.toggle('on', q === b);
  $('gvpv').innerHTML = gLbC(GP);
});
// 고유 주얼 목록
const juF = () => {
  const nz = t => t.toLowerCase().replace(/\s/g, ''),
    q = nz(guQ),
    A = D.U.filter(
      u =>
        u.sl === '주얼' &&
        !u.alt &&
        lvOk(u.l) &&
        (!q || nz(`${u.k || ''} ${u.n} ${u.bk || ''} ${u.b} ${u.m.map(i => D.S[i].join(' ')).join(' ')}`).includes(q))
    )
      .map(u => {
        const J = jUnD(u);
        return { u, J, d: J.l.length ? jDps(jEff(J), gJnd()) : 0 };
      })
      .sort((a, b) => Math.round((b.d - a.d) * 1e3) || gn(a.u).localeCompare(gn(b.u), 'ko')),
    on = jCel()[gJn]?.J?.u,
    nd = gJnd(),
    jk = nd === undefined ? '' : ` data-jk="${nd}"`;
  guL = A.map(z => z.u.n);
  return {
    n: wnC(A.length, A.length),
    x: wnO(),
    h:
      A.map(({ u, J, d }) => {
        const cfg = [HW, PB, PS].includes(u.n);
        return guRow(u, {
          d,
          on: on === u.n,
          s: cfg ? '옵션을 고른 뒤 넣어요' : guEf(u),
          b: cfg
            ? `<button class="btn on" data-jcfg="${esc(u.n)}"${jk}>옵션 고르기</button>${u.n === HW ? jTr(J) : tuA(u).replace('class="lk', 'class="btn')}`
            : guBt(u, on === u.n, `data-jpu="${esc(u.n)}"${jk}`)
        });
      }).join('') || '<p class="dim">검색 결과가 없어요</p>'
  };
};
// 플라스크 거래소
function flTr(c, t) {
  if (c.u) return tuA(flUn(c)).replace('class="lk', 'class="btn');
  const Z = trS(),
    pc = Z.p / 100,
    off = S.trx?.[t] || [],
    F = c.m.filter(m => !off.includes(tkey(flLn(m)[0]))).map(([g, , v]) => ({
      id: `explicit.stat_${ITM.F[g][1]}`,
      ...(v ? { value: { min: v < 1 ? v : Math.max(1, Math.floor(v * pc)) } } : {})
    })),
    P = trPr();
  return `<a class="btn" target="_blank" rel="noopener noreferrer" href="${esc(turl({ status: { option: Z.st }, filters: { ...trRty(F.length ? 'mg' : 'no'), ...P }, type: (Z.s === 'kr' && KOI.B[c.b]?.[0]) || c.b, stats: [{ type: 'and', filters: F }] }))}">거래소</a>`;
}
function flFind() {
  const k = +gk.slice(-1),
    nz = t => t.toLowerCase().replace(/\s/g, ''),
    q = nz(guQ),
    L = D.U.filter(
      u =>
        ITM.B[u.b]?.k === flT(k) &&
        !u.alt &&
        lvOk(u.l) &&
        (!q || nz(`${u.k || ''} ${u.n} ${u.bk || ''} ${u.b} ${u.m.map(i => D.S[i].join(' ')).join(' ')}`).includes(q))
    ),
    c = flAt(k);
  guL = L.map(u => u.n);
  return {
    n: wnC(L.length, L.length),
    x: '',
    h:
      L.map(u => guRow(u, { on: c?.u === u.n, s: guEf(u), b: guBt(u, c?.u === u.n, `data-flu="${esc(u.n)}"`) })).join('') ||
      '<p class="dim">검색 결과가 없어요</p>'
  };
}
// ---- 전체 그리기
function gear() {
  const R = $('t-gear'),
    od = R.querySelector('.gv-db'),
    oy = od ? od.scrollTop : 0,
    ot = R.querySelector('.gv-dl')?.dataset.t,
    G = [
      ['all', '장비'],
      ['etc', '주얼']
    ];
  if (gtab === 'chm') gtab = 'all';
  if ((!AF || !RNS || !ITM || !JD) && !afT) {
    afT = 1;
    Promise.all([loadAF(), loadRN(), loadIT(), loadJD()])
      .then(() => {
        afT = 2;
        rbUp();
      })
      .catch(() => {
        afT = 2;
        say('장비 자료를 받지 못했어요. 새로고침하면 다시 받아요.');
      });
  }
  if (gsel !== gsl && gsel !== null && r.E[gsel]) {
    gk = r.E[gsel].id;
    gset = 1;
  }
  if (gk === 'Tattoo') gk = 'Tat 1';
  if ((gk.startsWith('Tat') && !ttOn()) || (/^(Ring 3|Coin)/.test(gk) && !r.E.some(s => s.id === gk)) || (gk === 'Phyl' && !phOn())) gk = 'Weapon 1';
  {
    const i = r.E.findIndex(s => s.id === gk);
    gsel = i >= 0 ? i : null;
    gsl = gsel;
  }
  let h = '';
  if (gtab === 'all') h = `<div class="gv-eq">${gDollN()}<section class="gv-det">${gDet()}</section></div>`;
  else h = JD && AF ? gJtab() : '<p class="dim">주얼 자료를 불러오는 중이에요.</p>';
  const y9 = [...R.querySelectorAll('.ue [data-rbl]')].map(e => [e.dataset.rbl, e.scrollTop]),
    dl = gDlg();
  if (!dl) GD = '';
  R.dataset.m = '1';
  const d2 = R.querySelector('.gv-d2'),
    y2 = d2 && R.dataset.k === gtab + gk ? d2.scrollTop : 0;
  R.dataset.k = gtab + gk;
  const tb = `<div class="itab" role="tablist">${G.map(([i, t]) => `<button role="tab" aria-selected="${gtab === i}" data-g="${i}">${t}</button>`).join('')}</div>`;
  R.innerHTML = `${`<div class="gn-t">${tb}${resN()}${gtab === 'etc' ? gnJs() : ''}${!GM ? (IM ? `<button class="btn" data-un="1"${HS.length ? '' : ' disabled'}>되돌리기</button>` : '') : gyV ? '' : `<button class="btn on" data-gd="recgear">장비 자동 채우기</button><button class="btn" data-gd="nogear"${r.E.some(s => WU[s.id] || s.cu) ? '' : ' disabled'}>장비 모두 비우기</button>`}</div>`}${h}${dl ? `<div class="gv-ov"><section class="gv-dl${dl[2] === 2 ? ' sm-w' : dl[2] ? ' wd' : ''}" role="dialog" aria-modal="true" aria-label="${dl[0].replace(/<[^>]*>/g, '')}" data-t="${esc(gk + dl[0])}">${dl[2] === 2 ? '' : `<div class="gv-ph"><h2>${dl[0]}</h2><button class="btn" data-gv="x">닫기</button></div>`}<div class="gv-db">${dl[1]}</div></section></div>` : ''}`;
  if (!GM) gnBld();
  if (y2) R.querySelector('.gv-d2').scrollTop = y2;
  if (dl && ot === gk + dl[0]) {
    R.querySelector('.gv-db').scrollTop = oy;
    for (const [q, v] of y9) {
      const e = R.querySelector(`.ue [data-rbl="${q}"]`);
      if (e) e.scrollTop = v;
    }
  }
  for (const q of R.querySelectorAll('[data-w2]')) q.className = q.selectedOptions[0]?.className || '';
}
// 장비 새로만들기에서는 부위를 직접 고른다. 고르면 그 부위의 베이스와 옵션으로 창이 바뀐다
let gNw = 0;
let gKt = '';
function kindSel(id, c) {
  const kt = gW(id) ? RB?.kt || '' : '',
    cur = kt ? `${id}@${kt}` : id,
    has = k => r.E.some(s => s.id === k),
    W = gW(id) || (gNw && !gyV) ? wpKinds() : [],
    op = (v, t) => `<option value="${esc(v)}"${v === cur ? ' selected' : ''}>${esc(t)}</option>`,
    gp = (t, L) => (L.length ? `<optgroup label="${t}">${L.map(([v, t]) => op(v, t)).join('')}</optgroup>` : '');
  if (!gNw || gyV) return `<select id="nk-s" disabled>${op(cur, kt ? wpNm(kt) : id === 'Jewel' ? '주얼' : gKn(id))}</select>`;
  const o2 = r.E.find(s => s.id === 'Weapon 2'),
    k2 = o2 && !gNone(o2) ? wpKey(o2.key || o2.og?.key || '') : '',
    M = W.filter(k => !WOF.test(k)).map(k => [`Weapon 1@${k}`, wpNm(k)]),
    O = [
      ...((k2 && !WOF.test(k2)) || (id === 'Weapon 2' && kt && !WOF.test(kt)) ? [k2 && !WOF.test(k2) ? k2 : kt] : []),
      ...W.filter(k => WOF.test(k))
    ].map(k => [`Weapon 2@${k}`, wpNm(k)]),
    sl = L => L.filter(has).map(k => [k, gKn(k)]);
  return `<select id="nk-s"${c ? ' disabled' : ''}>${gp('주 무기', M)}${gp('보조 무기', O)}${SW2 ? '' : gp('방어구', sl(['Helmet', 'Body Armour', 'Gloves', 'Boots'])) + gp('장신구', sl(['Amulet', 'Ring 1', 'Ring 2', 'Ring 3', 'Belt', 'Coin 1', 'Coin 2'])) + gp('그 밖', [...['Flask 1', 'Flask 2', ...Array.from({ length: chMx() }, (_, i) => `Charm ${i + 1}`)].map(k => [k, gKn(k)]), ['Jewel', '주얼'], ...(id === 'Phyl' ? [['Phyl', gKn('Phyl')]] : [])])}</select>`;
}
document.addEventListener('change', async e => {
  if (e.target.id !== 'nk-s') return;
  const [v, k] = e.target.value.split('@');
  if (v === 'Jewel') {
    gtab = 'etc';
    const i = jCel().findIndex(z => !z.J);
    gJn = i < 0 ? jCel().length : i;
  } else {
    gtab = 'all';
    gk = v;
    gsel = gsl = null;
  }
  gKt = k || '';
  await gAct('new');
  gKt = '';
  document.getElementById('nk-s')?.focus({ preventScroll: true });
});
const gShut = () => {
    gNw = 0;
    GD = '';
    RB = null;
    SZ = null;
    gmn = 0;
    uq = guQ = chQ = GP = '';
    RI = -1;
  },
  gUp = f => {
    rbUp();
    if (f) $('t-gear').querySelector(f)?.focus({ preventScroll: true });
  };
const gClr = id => {
  rbGo(() => {
    rbWear(id);
    if (S.ri?.[id]) S.ri = { ...S.ri, [id]: { ...S.ri[id], on: 0 } };
    if (GM && S.hand) {
      S.ri = { ...S.ri };
      delete S.ri[id];
    } else S.mt = { ...S.mt, [id]: 1 };
  });
};
async function gAct(a, ri = -1) {
  const j = gtab === 'etc',
    p = gk === 'Phyl' && !j,
    c = gk.startsWith('Charm') && !j,
    f = gk.startsWith('Flask') && !j,
    n = +gk.slice(-1),
    s2 = gset === 2 && gW(gk) && !j;
  if (a === 'menu') {
    gmn = gmn ? 0 : 1;
    gUp('[data-gv="menu"]');
    return;
  }
  gmn = 0;
  if (a === 'x') {
    gShut();
    gUp();
    return;
  }
  if (a === 'tree') {
    // 활성화된 주얼 슬롯만 노란 테두리로 보여 준다. 없으면 아무것도 안 한다
    const K9 = jSock();
    if (!K9.length) return;
    S.tab = 'tree';
    tset = 1;
    FQ = '';
    $('tfq').value = '';
    thOn = 'jw';
    FS = new Set(K9);
    save();
    tabs();
    info();
    fit();
    paint();
    say(`노란 테두리가 활성화된 주얼 슬롯 ${K9.length}개예요.`);
    return;
  }
  if (a === 's2on') {
    if (GM) {
      S.tab = 'ws';
      save();
      tabs();
    } else {
      S.ws.on = 1;
      save();
      draw1();
      paint();
    }
    return;
  }
  if (a === 'res' || a === 'rec') {
    gShut();
    GD = a;
    gUp('[data-gv="x"]');
    return;
  }
  try {
    await Promise.all([loadAF(), loadRN(), loadIT(), loadJD()]);
  } catch (e) {
    say('장비 자료를 받지 못했어요. 새로고침하면 다시 받아요.');
    return;
  }
  gShut();
  gNw = a === 'new' ? 1 : 0;
  if (j || p) {
    const J = p ? phJ() : jCel()[gJn]?.J;
    if (a === 'new' || (a === 'edit' && J)) {
      jSim(a === 'new' ? jNew() : J, { id: a === 'edit' ? J.id : undefined, node: gJnd() });
      SZ.at = p ? 'ph' : 'jw';
    } else if (a === 'clr') {
      if (p)
        jGo(() => {
          S.sj = 0;
        });
      else jOut(gJn);
      return;
    } else GD = a;
    gUp();
    return;
  }
  if (c) {
    chK = n;
    const q = chAt(n);
    if (a === 'clr') {
      chPut(n, 0);
      return;
    }
    if (a === 'uni') GD = 'uni';
    else
      szNew(
        'ch',
        n,
        a === 'edit' && q && !q.u
          ? chCl(q)
          : { ...chNew(CHB.filter(b => lvOk(b[6])).some(b => b[0] === 'Thawing Charm') ? 0 : 'Ruby Charm'), q: 20 }
      );
    gUp();
    return;
  }
  if (f) {
    const q = flAt(n);
    if (a === 'clr') {
      flPut(n, 0);
      return;
    }
    if (a === 'uni') GD = 'uni';
    else szNew('fl', n, a === 'edit' && q && !q.u ? q : { b: flBs(n).find(b => ITM.B[b].r[0] <= S.lv), q: 20, m: [] });
    gUp();
    return;
  }
  if (a === 'clr') {
    if (s2) {
      S.ws = { ...S.ws, u: { ...S.ws.u, [gk]: GM && S.hand ? '' : '-' } };
      save();
      draw1();
      paint();
      gUp();
    } else gClr(gk);
    return;
  }
  if (a === 'new' || a === 'edit') {
    const go = () => {
        const s0 = r.E.find(s => s.id === gk),
          k0 = s0 ? wpKey(s0.key || s0.og?.key || '') : '',
          kt = gW(gk) ? (a === 'new' && gKt) || k0 : '',
          s = kt && kt !== k0 ? wpFk(gk, kt) : s0;
        if (!s) return 0;
        if (a === 'edit') {
          if (!s.cu && uOf(s)) return 1;
          rbInit(s, !s.cu && s.im?.rar === 'NONE' ? { mods: [] } : undefined);
        } else {
          const b = s.base?.[0] && KOI.B[s.base[0]] && !uOf(s) ? s.base : (s.og || s).base;
          rbInit(s, { base: b?.[0] ? b : undefined, mods: [] });
        }
        RB.kt = kt;
        RB.fk = kt && ((s.fk && gk === 'Weapon 1') || (gk === 'Weapon 2' && !wpFit(kt, r.P.weapon))) ? 1 : 0;
        return 2;
      },
      v = s2 ? on2(go) : go();
    if (v === 1) GD = 'edit';
    if (v === 2 && s2) RB.set = 2;
    if (!v) say('이 칸에는 낄 수 있는 무기가 없어요. 스킬 화면의 무기 세트에서 무기 종류를 먼저 고르세요.');
    gUp();
    return;
  }
  GD = a;
  if (a === 'rune') {
    RI = ri;
    roQ = '';
  }
  gUp(a === 'uni' ? '#gux' : '');
}
$('t-gear').addEventListener('click', e => {
  const ov = e.target.classList?.contains('gv-ov');
  if (ov) return;
  const b = e.target.closest('[data-gk],[data-gs2],[data-gv],[data-gj],[data-gjl],[data-flu]');
  if (!b) {
    if (gmn && !e.target.closest('.gv-menu')) {
      gmn = 0;
      gUp();
    }
    return;
  }
  const d = b.dataset;
  if (d.gk) {
    gShut();
    gk = d.gk;
    gsel = gsl = null;
    gUp(`[data-gk="${CSS.escape(gk)}"]`);
  } else if (d.gs2) {
    gShut();
    gset = +d.gs2;
    if (!gW(gk)) gk = 'Weapon 1';
    gUp(`[data-gs2="${gset}"]`);
  } else if (d.gv) gAct(d.gv, d.ri === undefined ? -1 : +d.ri);
  else if (d.gj) {
    gShut();
    const i = +d.gj,
      L = jCel(),
      e0 = L.findIndex(z => !z.J);
    clearTimeout(gTt);
    gTip = -1;
    if (i === L.length && e0 >= 0) {
      gTip = i;
      gJn = e0;
      gTt = setTimeout(() => {
        gTip = -1;
        $('t-gear').querySelector('.gv-tip')?.remove();
      }, 2600);
    } else gJn = i;
    gUp(`[data-gj="${gJn}"]`);
  } else if (d.gjl) {
    const J = jwG().find(z => z.id === d.gjl),
      p = gk === 'Phyl' && gtab === 'all';
    gShut();
    if (p)
      jGo(() => {
        S.sj = jClean(J);
      });
    else jPut(J, gJnd());
  } else if (d.flu) flPut(+gk.slice(-1), { u: d.flu });
});
let gTt = 0;
$('t-gear').addEventListener('input', e => {
  if (e.target.id !== 'gux') return;
  guQ = e.target.value.trim();
  uq = guQ;
  chQ = guQ;
  gUpL('guxl', gtab === 'etc' ? juF() : guF());
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape' || S.tab !== 'gear' || !$('t-gear').querySelector('.gv-ov,.gv-menu')) return;
  e.preventDefault();
  gShut();
  gUp(`[data-gk="${CSS.escape(gk)}"]`);
});
document.addEventListener(
  'click',
  e => {
    if (thOn === 'jw' && e.target.closest('#tabs button')) {
      thOn = '';
      FS = null;
      paint();
    }
  },
  true
);
// ---- 구역 나누기: 제목(h3)마다 상자 하나로 묶는다
const BOXT = ['gear', 'ws', 'lvl', 'help'],
  isH = e => e.tagName === 'H3' || (e.classList.contains('row') && e.firstElementChild?.tagName === 'H3' && !e.closest('.pan'));
function box1(P) {
  if (!P) return;
  let cur = null;
  for (const e of [...P.children]) {
    if (cur && e.matches('.avl')) {
      cur.append(e);
      continue;
    }
    if (e.matches('.bx,.two,.wsc,.lvb,.pan,.sk,.avl,.itab,.ck,.gw,style')) {
      cur = null;
      if (e.matches('.two,.ck,.gw')) {
        if (e.matches('.gw')) box1(e.lastElementChild);
        else for (const c of e.children) if (!c.matches('.wsc')) box1(c);
      }
      continue;
    }
    if (e.matches('.ux,.syn,.resw') && e.firstElementChild?.tagName === 'H3') {
      const h = e.firstElementChild,
        b = document.createElement('div');
      b.className = 'bb';
      while (h.nextSibling) b.append(h.nextSibling);
      e.classList.add('bx');
      h.classList.add('bh');
      e.append(b);
      cur = null;
      continue;
    }
    if (isH(e)) {
      const s = document.createElement('section'),
        b = document.createElement('div');
      s.className = 'bx';
      b.className = 'bb';
      e.before(s);
      e.classList.add('bh');
      s.append(e, b);
      cur = b;
      continue;
    }
    if (cur) cur.append(e);
  }
}
function boxes(t) {
  const a = document.activeElement,
    y = t.scrollTop,
    i = t.contains(a);
  box1(t);
  if (i && document.activeElement !== a && a.isConnected) a.focus({ preventScroll: true });
  if (t.scrollTop !== y) t.scrollTop = y;
}
for (const i of BOXT) {
  const t = $('t-' + i),
    ob = new MutationObserver(() => {
      boxes(t);
      ob.takeRecords();
    });
  boxes(t);
  ob.observe(t, { childList: true });
}
// ---- 주얼: 시뮬레이션, 보관함(이 컴퓨터의 브라우저), 패시브 주얼 슬롯에 끼우기
let JD = null,
  JB = '',
  JT = 'lib',
  jN = null,
  JR = null,
  jMem = null;
const loadJD = async () => {
  if (!JD) {
    const q = await fetch(AT + 'jewel.json?v=b6a4aea2');
    if (!q.ok) throw 0;
    JD = await q.json();
  }
};
const JBS = ['Ruby', 'Emerald', 'Sapphire', 'Diamond'],
  JMK = { Ruby: 1, Emerald: 2, Sapphire: 4, Diamond: 7 },
  jbk = b => KOI?.B[b]?.[0] || 0,
  HW = 'Heart of the Well',
  PB = 'Prism of Belief',
  PS = "Pale Sovereign's Demand";
// 창백한 군주의 요구: 하위 1개, 중위 1개, 상위 0~1개. 친화력마다 태그가 맞는 장비 수만큼 앞에서부터 효과가 켜진다
const PST = [
    ['lesser', '하위'],
    ['moderate', '중위'],
    ['greater', '상위']
  ],
  psK = l => (l.match(/^Grants (\w+ \w+ affinity)$/i) || [])[1]?.toLowerCase(),
  psL = k => 'Grants ' + k.replace(/\b[a-z]/g, c => c.toUpperCase()),
  psKs = t => Object.keys(AFFI).filter(k => k.startsWith(t)),
  psG = (l, t) => l.map(psK).find(k => k && k.startsWith(t)) || '',
  psNo = J =>
    J.u === PS && !J.l.some(psK)
      ? { ...J, l: ['Grants a random Lesser Affinity', 'Grants a random Moderate Affinity', 'Grants (0-1) random Greater Affinity'] }
      : J;
const psTag = () => ({
    ailment: '상태 이상',
    armour: '방어도',
    attack: '공격',
    aura: '오라',
    caster: '시전',
    chaos: '카오스',
    cold: '냉기',
    critical: '치명타',
    curse: '저주',
    energy_shield: '에너지 보호막',
    evasion: '회피',
    fire: '화염',
    life: '생명력',
    lightning: '번개',
    mana: '마나',
    minion: '소환수',
    physical: '물리',
    resistance: '저항',
    speed: '속도'
  }),
  psC = () => {
    const { E: E1, uni } = mirE(r.E, WU);
    return affCnt(D, E1, uni);
  },
  psN = k => jko(psL(k)).replace(/ 부여$|^Grants /, '');
let psM = null;
const psD = k => {
    if (!psM || psM.x !== X) psM = { x: X, m: new Map() };
    let v = psM.m.get(k);
    if (v === undefined) {
      v = jDps([psL(k)]);
      psM.m.set(k, v);
    }
    return v;
  },
  psB = () =>
    ['lesser', 'moderate']
      .map(t => {
        const C = psC();
        return psKs(t)
          .map(k => ({ k, v: psD(k) + Math.min(C(AFFI[k][0]), AFFI[k][1].length) * 1e-6 }))
          .sort((a, b) => b.v - a.v)[0].k;
      })
      .map(psL);
const psE = (k, C) => {
  const [t, L] = AFFI[k],
    n = Math.min(C(t), L.length);
  return `<p class="dim">${psTag()[t]} 옵션이 붙은 장비 <b>${C(t)}개</b>, 효과 <b>${n}/${L.length}개</b> 켜짐</p><ol class="psl">${L.map((l, i) => `<li${i < n ? '' : ' class="off"'}>${esc(jko(l))}</li>`).join('')}</ol>`;
};
const jPSi = (J, ed) => {
  const K = J.l.map(psK).filter(Boolean),
    C = K.length ? psC() : 0;
  return K.length
    ? `<div class="gv-rc">${K.map(k => `<b class="u">${esc(psN(k))}</b>${psE(k, C)}`).join('')}</div>`
    : `<p class="dn">아직 친화력을 안 골라서 계산에 안 들어가요.</p>${ed ? '<button class="btn on" data-gv="edit">친화력 고르기</button>' : ''}`;
};
const jwG = () => {
    if (jMem) return jMem;
    try {
      return JSON.parse(localStorage.getItem('poe2jw') || '[]');
    } catch (e) {
      return [];
    }
  },
  jwP = L => {
    try {
      localStorage.setItem('poe2jw', JSON.stringify(L));
      jMem = null;
      return 1;
    } catch (e) {
      jMem = L;
      return 0;
    }
  };
const jbn = b => T(jbk(b) || D.U.find(u => u.b === b)?.bk, b),
  jU = J => (J.u ? D.U.find(u => u.n === J.u && (!J.b || u.b === J.b)) || D.U.find(u => u.n === J.u) : null),
  jnm = J => {
    const u = jU(J);
    return u ? fulN(u) : J.n || jbn(J.b);
  },
  // 창에 쓰는 짧은 이름: 고유는 이름만, 나머지는 베이스에 주얼을 붙인다
  jnG = J => (z => (z ? gn(z) : J.u))(jU(J)),
  jnB = b => T(`${jbn(b)} 주얼`, `${b} Jewel`),
  jcl = J => (J.u ? 'u' : J.mg ? 'mg' : 'ra');
const top1 = l => l.replace(/\((-?[\d.]+)-(-?[\d.]+)\)/g, (m, a, b) => b),
  jrg = t => t.replace(/\((-?[\d.]+)-(-?[\d.]+)\)/g, '$1~$2'),
  jko = l => {
    const g9 = l.match(/^(Small|Notable) Passive Skills in Radius also grant (.+)$/);
    if (g9 && S.lang !== 'en') {
      const k = koL(l);
      return jrg(k && k !== l ? k : `반경 내 ${g9[1] === 'Small' ? '소형' : '주요'} 패시브 스킬이 ${koL(g9[2])}도 부여`);
    }
    const m = l.match(/^(\+\S+) to Level of all (.+) Skills$/),
      g = m && D.G.find(g => g.n === m[2]);
    return g ? T(`${g.k} 스킬 레벨 ${m[1]}`, l) : jrg(koL(l) || l);
  };
// 불러온 주얼과 직접 끼운 주얼을 합친다. S.jw: 칸 번호 → 주얼, 0이면 비움
const jSock = () => nodes.filter(i => E.N.get(i).t === 4);
function jObj(J, node) {
  const u = jU(J),
    E9 = jEff(J),
    cl = J.cl || [];
  return {
    J,
    node,
    name: jnm(J),
    base: J.b,
    bk: jbk(J.b),
    u,
    uq: !!J.u,
    lines: E9,
    tr: E9.map(l => [l, jko(l)]),
    raw: u
      ? `Rarity: UNIQUE\n${J.u}\n${J.b}\nItem Level: 80\nImplicits: ${cl.length}\n${[...cl.map(l => '{enchant}' + l), ...J.l].join('\n')}${J.c ? '\nCorrupted' : ''}`
      : `Rarity: ${J.mg ? 'MAGIC' : 'RARE\n' + (J.n || 'Custom').replace(/[\n<>&]/g, ' ')}\n${J.b}\nItem Level: 80\n${J.ct ? `Catalyst: ${J.ct}\nCatalystQuality: ${J.q || 0}\n` : ''}${jRad(J.b) ? `Radius: ${jRadE(J)}\n` : ''}Implicits: ${cl.length}\n${[...cl.map(l => '{enchant}' + l), ...J.l.map((l, i) => (J.sd?.[i] ? `{${J.sd[i] === 'P' ? 'prefix' : 'suffix'}}` : '') + (J.tg?.[i] ? `{tags:${J.tg[i]}}` : '') + (XTG[J.x?.[i]] || '') + l)].join('\n')}${J.c ? '\nCorrupted' : ''}`
  };
}
function applyJw() {
  if (!r.J0) r.J0 = r.J || [];
  const on = new Set([...jSock(), ...(r.IM ? r.IM.B : [])]),
    m = new Map();
  for (const q of r.J0) if (on.has(q.node) || q.sin) m.set(q.node, q);
  for (const k in S.jw || {}) {
    if (S.jw[k]) S.jw[k] = psNo(S.jw[k]);
    const J = S.jw[k];
    if (!on.has(+k)) continue;
    if (J) m.set(+k, jObj(J, +k));
    else m.delete(+k);
  }
  {
    const J = phOn() && phJ();
    if (J) {
      let nd = -9;
      for (const [k, q] of m)
        if (q.sin) {
          m.delete(k);
          nd = k;
          break;
        }
      m.set(nd, { ...jObj(J, nd), lines: jEff(J).map(x2), sin: 1, ph: 1 });
    } else if (S.sj === 0 && phOn())
      for (const [k, q] of m)
        if (q.sin) {
          m.delete(k);
          break;
        }
  }
  r.J = [...m.values()];
}
// 성구함 주얼: 직접 넣은 것(S.sj)이 없으면 불러온 트리 밖 주얼. 0이면 비움
const x2 = l => l.replace(/\d+(?:\.\d+)?/, v => fmN(+v * 2)),
  phJ = () => S.sj || (S.sj === 0 ? null : (q => (q ? jJ(q) : null))((r.J0 || []).find(q => q.sin)));
const jAt = i => (r.J || []).find(q => q.node === i),
  jJ = q => {
    if (q.J) return q.J;
    const o = { b: q.base, l: q.lines, u: q.u ? q.u.n : q.uq ? q.name : undefined, n: q.u || q.uq ? '' : T(q.bk, q.base), im: 1 };
    if (!q.inf || (o.u && !q.cor)) return o;
    const I = q.lines.map((_, i) => i),
      cl = I.filter(i => q.inf[i]?.g === 'C'),
      M = I.filter(i => !cl.includes(i)),
      at = f => {
        const x = {};
        M.forEach((i, k) => {
          const v = f(q.inf[i]);
          if (v) x[k] = v;
        });
        return Object.keys(x).length ? x : undefined;
      },
      cs = at(z => z?.cs),
      tg = at(z => z?.tg);
    if (o.u) return { ...o, l: M.map(i => q.lines[i]), c: cl.length ? 'o' : 'n', ...(cl.length ? { cl: cl.map(i => q.lines[i]) } : {}) };
    return {
      ...o,
      l: M.map(i => q.lines[i]),
      ...(q.rar === 'MAGIC' ? { mg: 1 } : {}),
      ...(q.cat ? { ct: q.cat[0], q: q.cat[1] } : {}),
      ...(cs ? { cs } : {}),
      ...(tg ? { tg } : {}),
      ...(cl.length ? { cl: cl.map(i => q.lines[i]) } : {}),
      ...(q.cor ? { c: cl.length ? 'o' : 'n' } : {})
    };
  },
  jIdx = i => jSock().indexOf(i) + 1;
// 이 주얼을 끼웠을 때 DPS가 얼마나 오르나. 칸을 정하면 그 칸 주얼과 바꾼 값
function jDps(l, node) {
  if (!X || !l.length) return 0;
  const J = (r.J || []).filter(q => q.node !== node),
    f = L => {
      const x = K.calc({ ...r, J: L }, { boss: S.boss, q: S.q, uni: WU, part }, nodes);
      return x ? x.a.dps : 0;
    },
    b = node !== undefined ? X.a.dps : X.a.dps;
  return f([...J, { lines: l, tr: [], node: node ?? 0 }]) / Math.max(1, b) - 1;
}
const jdH = d =>
  Math.abs(d) >= 0.0005 ? `<b class="${d < 0 ? 'dn' : 'up'} dv">DPS ${pcD(d)}</b>` : '<small class="dim">DPS 변화 없음</small>';
// 옵션 하나씩 넣어 본 DPS. 같은 빌드면 다시 계산하지 않는다
const jPool = h => (h ? JD.H : JD.M);
let jGC = null,
  jGX = null;
const jGain = m => {
  if (jGX !== X) {
    jGX = X;
    jGC = new Map();
  }
  let v = jGC.get(m);
  if (v === undefined) {
    v = jDps(m[1].map(top1));
    jGC.set(m, v);
  }
  return v;
};
const jPref = m => {
  const t = m[1][0].toLowerCase();
  return /^(minion|companion|totem|curse)|shapeshift/.test(t)
    ? -0.001
    : /maximum life|maximum (fire|cold|lightning) resist/.test(t)
      ? 0.0008
      : /stun buildup|stun threshold|life regen/.test(t)
        ? 0.0005
        : /area of effect|increased armour$|warcry speed|armour break/.test(t)
          ? 0.0004
          : 0;
};
function jRec() {
  // 베이스마다 2·3·4줄 최고 조합
  if (JR && JR.x === X && JR.b === JB) return JR.L;
  const out = [];
  for (const b of JB ? [JB] : JBS.slice(0, 3)) {
    const M = JD.M.filter(m => m[2] & JMK[b])
        .map(m => ({ m, v: jGain(m) + jPref(m) }))
        .sort((p, q) => q.v - p.v),
      pk = (t, n) => {
        const g = new Set(),
          o = [];
        for (const z of M)
          if (z.m[0] === t && !g.has(z.m[3])) {
            g.add(z.m[3]);
            o.push(z);
            if (o.length === n) break;
          }
        return o;
      },
      P = pk('P', 2),
      Q = pk('S', 2),
      A = [...P, ...Q].sort((p, q) => q.v - p.v);
    for (const n of [2, 3, 4]) {
      const L = A.slice(0, n).sort((p, q) => (p.m[0] > q.m[0]) - (p.m[0] < q.m[0]) || q.v - p.v),
        l = L.flatMap(z => z.m[1].map(top1));
      out.push({ n, b, l, d: jDps(l) });
    }
  }
  const L = [2, 3, 4].map(n => out.filter(z => z.n === n).sort((p, q) => q.d - p.d)[0]);
  JR = { x: X, b: JB, L };
  return L;
}
// 우물의 심장 추천: 접두 2 + 접미 2. 상위 후보끼리 짝을 지어 함께 넣은 DPS로 고른다
let jHC = null;
const jAil = m => /chance to (Poison|inflict Bleeding|Aggravate)|Damaging Ailments|inflict Ailments/.test(m[1][0]),
  jUt = m => {
    const t = m[1][0],
      e = nodes.some(i => E.N.get(i).n === 'Chaos Inoculation');
    return /all Maximum Elemental/.test(t)
      ? 5e-5
      : /maximum Life on Kill/.test(t)
        ? e
          ? 0
          : 4e-5
        : /to Maximum (Fire|Cold|Lightning)/.test(t)
          ? 3e-5
          : /Skill Speed|Movement Speed/.test(t)
            ? 2e-5
            : 0;
  };
function jHW() {
  if (jHC && jHC.x === X) return jHC.L;
  const ln = L => L.flatMap(m => m[1].map(top1)),
    top = (t, f) =>
      JD.H.filter(m => m[0] === t && f(m))
        .map(m => ({ m, v: Math.round(jGain(m) * 1e4) / 1e4 + jUt(m) }))
        .sort((a, b) => b.v - a.v)
        .map(z => z.m),
    best = (A, bs) => {
      let o = null,
        C = A.slice(0, 4);
      for (let i = 0; i < C.length; i++)
        for (let k = i + 1; k < C.length; k++) {
          const d = jDps(ln([...bs, C[i], C[k]]));
          if (!o || d > o.d + 1e-6) o = { d, L: [C[i], C[k]] };
        }
      return o.L;
    };
  const any = () => true,
    hit = m => !jAil(m),
    P = best(top('P', any), []),
    Q = best(top('S', any), P),
    P2 = best(top('P', hit), []),
    Q2 = best(top('S', hit), P2),
    ut = t => JD.H.filter(m => m[0] === t).sort((a, b) => jUt(b) - jUt(a))[0],
    mix = (A, u) => [A.find(m => m !== u), u],
    out = [];
  for (const [k, t, s, L] of [
    ['b', '보스용', 'DPS가 가장 높은 조합', [...P, ...Q]],
    ['m', '맵 사냥용', '바로 들어가는 타격 피해 위주', [...P2, ...Q2]],
    ['s', '생존 섞기', '공격 옵션 2개, 버티는 옵션 2개', [...mix(P2, ut('P')), ...mix(Q2, ut('S'))]]
  ]) {
    const id = L.map(m => JD.H.indexOf(m))
      .sort()
      .join();
    if (!out.some(z => z.id === id)) out.push({ k, t, s, L, id, l: ln(L) });
  }
  jHC = { x: X, L: out };
  return out;
}
// 시뮬레이션
const jFind = (l, h, b) => jPool(h).find(m => tkey(m[1][0]) === tkey(l) && (h || m[2] & JMK[b]));
const jSim = (J, o = {}) => {
  SZ = null;
  szQ = '';
  (J.u ? szUq : szJ)(J, o);
};
const jNew = b => ({ n: '', b: b || JB || jRec()[2]?.b || 'Ruby', l: [] });
// 거래소
function jTr(J, sim, t) {
  const u = jU(J),
    hw = J.u === HW && J.l.length;
  let h;
  if (u && !hw) h = tuq(u);
  else {
    const Z = trS(),
      pc = Z.p / 100,
      off = S.trx?.[t] || [],
      F = [];
    for (const {
        ix: [i],
        o
      } of jSeg(J)) {
      if (!o?.id || off.includes(tkey(J.l[i]))) continue;
      const v = Math.abs(numsOf(J.l[i])[0] || 0);
      F.push({ id: o.id, ...(v ? { value: { min: v < 1 ? v : v < 10 ? Math.max(1, Math.floor(v * pc)) : Math.round(v * pc) } } : {}) });
    }
    for (const l of J.cl || []) {
      const o = jAll().find(o => o.c && tkey(o.l[0]) === tkey(l));
      if (o?.id) F.push({ id: o.id });
    }
    const m = F.length,
      n = Math.max(1, Math.min(m, Z.n === 'all' ? m : /^m/.test(Z.n) ? m - +Z.n[1] : +Z.n));
    h = turl({
      status: { option: Z.st },
      ...(hw
        ? { name: (Z.s === 'kr' && u.k) || u.n, type: (Z.s === 'kr' && u.bk) || u.b }
        : Z.base || jRad(J.b)
          ? { type: Z.s === 'kr' ? jbk(J.b) || J.b : J.b }
          : {}),
      stats: [n < m ? { type: 'count', value: { min: n }, filters: F } : { type: 'and', filters: F }],
      filters: {
        ...(hw ? {} : { ...trRty(jcl(J), 'jewel') }),
        ...trPr()
      }
    });
  }
  return `<a class="btn" target="_blank" rel="noopener noreferrer" ${sim ? 'id="jstr" ' : ''}href="${esc(h)}">거래소</a>`;
}
// 끼운 곳
const jWh = id =>
  Object.keys(S.jw || {})
    .filter(k => S.jw[k] && S.jw[k].id === id && jSock().includes(+k))
    .map(Number);
const jGo = f => {
  if (IM) {
    HS.push(snap());
    if (HS.length > 30) HS.shift();
  }
  f();
  const y = scrollY,
    t = $('t-gear').scrollTop;
  save();
  draw1();
  if (sel) tip(E.N.get(sel));
  paint();
  $('t-gear').scrollTop = t;
  scrollTo(0, y);
};
const jClean = J => {
  const o = { id: J.id, n: J.n, b: J.b, l: J.l, ...(J.im ? { im: 1 } : {}) };
  for (const k of ['u', 'mg', 'x', 'cs', 'ct', 'q', 'tg', 'sd', 'c', 'ce', 'cl']) if (J[k]) o[k] = J[k];
  return o;
};
function jPut(J, node) {
  if (node === undefined) {
    const w = J.id ? jWh(J.id)[0] : undefined,
      e = jSock().find(i => !jAt(i));
    node = w ?? e;
    if (node === undefined) {
      if (S.tab === 'gear' && gtab === 'etc') return jPutX(J);
      say(
        jSock().length
          ? '빈 주얼 슬롯이 없어요. 패시브에서 주얼 슬롯을 눌러 바꿀 주얼을 고르세요.'
          : '찍은 주얼 슬롯이 없어요. 패시브에서 주얼 슬롯을 먼저 찍으세요.'
      );
      return 0;
    }
  }
  jGo(() => {
    const m = { ...S.jw };
    for (const q of r.J) if (q.node !== node && ((J.id && q.J?.id === J.id) || (J.u && (q.J?.u || q.u?.n) === J.u))) m[q.node] = 0;
    m[node] = jClean(J);
    S.jw = m;
  });
  say(`${jnm(J)}: 주얼 슬롯 ${jIdx(node)}에 끼웠어요.`);
  return 1;
}
// 화면 조각
const jLs = J =>
    jEff(J)
      .map(l => esc(jko(l)))
      .join('<br>'),
  jCard = (J, x, b) =>
    `<div class="opt">${gTh(J.u || J.b, jcl(J), J.b)}<div class="gr"><b class="nl ${jcl(J)}">${esc(jnm(J))}</b> ${x}<small class="ef">${jLs(J)}</small></div>${b}</div>`;
const jUse = () =>
    D.U.filter(u => u.sl === '주얼' && !u.alt && lvOk(u.l))
      .map(u => {
        const J = jUnD(u);
        return { u, d: J.l.length ? jDps(jEff(J)) : 0 };
      })
      .sort((a, b) => Math.round((b.d - a.d) * 1e3) || gn(a.u).localeCompare(gn(b.u), 'ko')),
  jUnD = u =>
    u.n === HW
      ? { b: u.b, u: u.n, n: '', l: jHW()[0].l }
      : u.n === PB
        ? { b: u.b, u: u.n, n: '', l: [`+3 to Level of all ${r.P.g.n} Skills`] }
        : u.n === PS
          ? { b: u.b, u: u.n, n: '', l: psB() }
          : { b: u.b, u: u.n, n: '', l: u.m.map(i => midl(D.S[i][0])) };
const jUR = (z, node) => {
  const u = z.u,
    J = jUnD(u),
    cfg = u.n === HW || u.n === PB || u.n === PS,
    d = J.l.length ? jDps(jEff(J), node) : 0;
  return `<div class="opt">${gTh(u.n, 'u', u.b)}<div class="gr"><b class="nl u">${esc(fulN(u))}</b>${d >= 0.0005 ? ` ${jdH(d)}` : ''}<small class="ef">${u.n === HW || u.n === PS ? '<b>추천 옵션</b><br>' : ''}${
    cfg
      ? jLs(J)
      : u.m
          .slice(0, 3)
          .map(i => esc(jrg(T(D.S[i][1], D.S[i][0]))))
          .join('<br>')
  }</small></div>${u.n === HW ? jTr(J) : tuA(u).replace('class="lk', 'class="btn')}<button class="btn" data-${cfg ? 'jcfg' : 'jpu'}="${esc(u.n)}"${node !== undefined ? ` data-jk="${node}"` : ''}>${cfg ? '옵션 고르기' : node !== undefined ? '넣기' : '장착'}</button></div>`;
};
const jRR = (z, node) =>
  `<div class="opt">${gTh(z.b, 'ra')}<b class="jn">${z.n}줄</b><div class="gr"><b class="nl ra">${esc(jbn(z.b))}</b> ${jdH(node !== undefined ? jDps(z.l, node) : z.d)}<small class="ef">${z.l.map(l => esc(jko(l))).join('<br>')}</small></div>${jTr({ b: z.b, l: z.l })}<button class="btn" data-jrs="${z.n}"${node !== undefined ? ` data-jk="${node}"` : ''}>시뮬레이션</button></div>`;
function jLib(node) {
  const L = jwG();
  return L.length
    ? L.map(J => {
        const w = jWh(J.id),
          me = node !== undefined && w.includes(node),
          d = jDps(jEff(J), node ?? w[0]);
        return jCard(
          J,
          `${w.length && node === undefined ? `<span class="tg jon">주얼 슬롯 ${jIdx(w[0])}에 끼움</span>` : w.length && !me ? `<span class="tg">칸 ${jIdx(w[0])}에 끼움</span>` : ''}${me || (w.length && node === undefined) ? '' : ' ' + jdH(d)}`,
          node !== undefined
            ? me
              ? '<span class="tg jon">장착 중</span>'
              : `<button class="btn on" data-jput="${J.id}" data-jk="${node}">${w.length ? '여기로 옮기기' : '넣기'}</button>`
            : `<button class="btn" data-jed="${J.id}">수정</button>${w.length ? `<button class="btn" data-jout="${w[0]}">빼기</button>` : `<button class="btn on" data-jput="${J.id}">장착</button>`}<button class="btn" data-jrm="${J.id}">삭제</button>`
        );
      }).join('')
    : `<p class="dim">${node !== undefined ? '저장한 주얼이 없어요. 새 주얼을 만들거나 추천에서 고르세요.' : '아직 저장한 주얼이 없어요. 새 주얼 만들기나 추천 옵션의 시뮬레이션을 눌러 시작하세요.'}</p>`;
}
// 패시브에서 주얼 슬롯을 눌렀을 때
function jwTip(n, full) {
  if (!nodes.includes(n.id)) return '<p class="dim">이 칸을 찍으면 주얼을 넣을 수 있어요.</p>';
  const q = jAt(n.id),
    J = q && jJ(q),
    ch = !J || jN === n.id;
  let h = J
    ? `<div class="jc"><b class="nl ${jcl(J)}">${esc(jnm(J))}</b><small class="ef">${jLs(J)}</small>${full ? `<div class="row">${ch ? `<button class="btn" data-jch="0">바꾸기 취소</button>` : `<button class="btn on" data-jch="${n.id}">바꾸기</button>`}${J.u && ![HW, PB, PS].includes(J.u) ? '' : `<button class="btn" data-jcp="${n.id}">수정</button>`}<button class="btn" data-jout="${n.id}">주얼 빼기</button></div>` : ''}</div>`
    : '<p class="dim">비어 있어요. 넣을 주얼을 고르세요.</p>';
  if (!full || !ch) return h;
  if (!JD || !AF) return h + '<p class="dim">주얼 자료를 불러오는 중이에요.</p>';
  const b =
    JT === 'lib'
      ? jLib(n.id)
      : JT === 'rec' && !GM
        ? jRec()
            .map(z => jRR(z, n.id))
            .join('')
        : jUse()
            .map(z => jUR(z, n.id))
            .join('') || '<p class="dim">추천할 게 없어요.</p>';
  return `${h}<div class="seg jseg" role="tablist">${[['lib', '내 보관함'], ...(GM ? [] : [['rec', '추천 희귀']]), ['uni', '고유']].map(([k, t]) => `<button role="tab" data-jt="${k}" class="${JT === k ? 'on' : ''}" aria-selected="${JT === k}">${t}</button>`).join('')}</div><div class="jtl">${b}</div><button class="btn" data-jnew="1" data-jk="${n.id}">새 주얼 만들기</button>`;
}
const jNeed = async () => {
    try {
      await Promise.all([loadJD(), loadAF()]);
      return 1;
    } catch (e) {
      say('주얼 자료를 받지 못했어요. 새로고침하세요.');
      return 0;
    }
  },
  jTabGo = () => {
    S.tab = 'gear';
    GD = '';
    if (!(gtab === 'all' && gk === 'Phyl' && SZ)) gtab = 'etc';
    if (SZ && SZ.node !== undefined) jSee(SZ.node);
    save();
    gear();
    tabs();
  },
  jsUp = f => {
    const t = $('t-gear').scrollTop,
      y = scrollY;
    gear();
    $('t-gear').scrollTop = t;
    scrollTo(0, y);
    if (f) document.querySelector(f)?.focus({ preventScroll: true });
  };
document.addEventListener('click', async e => {
  const b = e.target.closest(
    '[data-jnew],[data-jed],[data-jput],[data-jout],[data-jrm],[data-jcp],[data-jcfg],[data-jpu],[data-jrs],[data-jt],[data-jch],[data-jnd],[data-jtab],[data-jio]'
  );
  if (!b || b.disabled) return;
  const d = b.dataset,
    nd = d.jk !== undefined ? +d.jk : undefined,
    fd = id => jwG().find(z => z.id === id);
  if (!(await jNeed())) return;
  if (d.jtab) {
    jTabGo();
    $('t-gear').scrollTop = 0;
    return;
  }
  if (d.jnd) {
    S.tab = 'tree';
    tset = 1;
    sel = +d.jnd;
    jN = null;
    const n = E.N.get(sel);
    save();
    tabs();
    info();
    vw = { x: n.x, y: n.y, z: Math.max(vw.z, 0.09), ok: 1 };
    tip(n);
    paint();
    return;
  }
  if (d.jt) {
    JT = d.jt;
    tip(E.N.get(sel));
    return;
  }
  if (d.jch !== undefined) {
    jN = +d.jch || null;
    tip(E.N.get(sel));
    return;
  }
  if (d.jnew) {
    jSim(jNew(), { node: nd });
    jTabGo();
    return;
  }
  if (d.jrs) {
    const z = jRec().find(q => q.n === +d.jrs);
    jSim({ n: '', b: z.b, l: z.l }, { node: nd });
    jTabGo();
    return;
  }
  if (d.jed) {
    const J = fd(d.jed);
    if (J) {
      const nd9 = S.tab === 'gear' ? gJnd() : undefined;
      jSim(J, { id: J.id, node: nd9 });
      if (S.tab === 'gear' && gk === 'Phyl' && gtab === 'all') SZ.at = 'ph';
      jTabGo();
    }
    return;
  }
  if (d.jcp) {
    const q = jAt(+d.jcp),
      J = jJ(q);
    jSim(J, { id: J.id, node: q.node });
    jTabGo();
    return;
  }
  if (d.jcfg) {
    jSim(jUnD(D.U.find(u => u.n === d.jcfg)), { node: nd });
    GD = '';
    jTabGo();
    return;
  }
  if (d.jpu) {
    jN = null;
    GD = '';
    jPut(jUnD(D.U.find(u => u.n === d.jpu)), nd);
    return;
  }
  if (d.jput) {
    jN = null;
    jPut(fd(d.jput), nd);
    return;
  }
  if (d.jout) {
    jN = null;
    jGo(() => {
      S.jw = { ...S.jw, [d.jout]: 0 };
    });
    say('주얼을 뺐어요.');
    return;
  }
  if (d.jrm) {
    const J = fd(d.jrm);
    if (!confirmJ(b)) return;
    jwP(jwG().filter(z => z.id !== d.jrm));
    if (SZ?.id === d.jrm) SZ.id = undefined;
    jsUp();
    say(`${jnm(J)}: 보관함에서 지웠어요.`);
    return;
  }
  if (d.jio === 'in') {
    $('jfi').click();
    return;
  }
  if (d.jio === 'out') {
    const t = JSON.stringify({ poe2jewels: 1, list: jwG() }, null, 1);
    if (!dl) return copy(t, '여기서는 파일 저장이 안 돼서 내용을 복사했어요.');
    try {
      await dl.save({ filename: 'poe2-jewels.json', data: new Blob([t], { type: 'application/json' }) });
      say('주얼 보관함을 파일로 저장했어요.');
    } catch (x) {
      say(x.code === 'declined' ? '저장을 취소했어요.' : '저장하지 못했어요. 잠시 뒤 다시 눌러 주세요.');
    }
  }
});
const confirmJ = b => {
  if (b.dataset.sure) return true;
  b.dataset.sure = 1;
  b.textContent = '정말 삭제';
  setTimeout(() => {
    if (b.isConnected) {
      delete b.dataset.sure;
      b.textContent = '삭제';
    }
  }, 4000);
  return false;
};
document.addEventListener('change', async e => {
  const t = e.target;
  if (t.id === 'j-b') {
    JB = t.value;
    jsUp('#j-b');
  } else if (t.id === 'jfi' && t.files[0]) {
    let q;
    try {
      q = JSON.parse(await t.files[0].text());
    } catch (x) {}
    const ok = Array.isArray(q?.list)
      ? q.list
          .filter(
            z =>
              z &&
              typeof z.id === 'string' &&
              /^[\w-]+$/.test(z.id) &&
              (JMK[z.b] || JTL.includes(z.b) || z.u) &&
              Array.isArray(z.l) &&
              z.l.length <= 8 &&
              z.l.every(l => typeof l === 'string' && l.length < 200)
          )
          .map(z => ({
            ...jClean(z),
            n: String(z.n || '').slice(0, 30),
            ...(z.u ? { u: String(z.u) } : {}),
            ...(z.ct && !CATT[z.ct] ? { ct: '' } : {}),
            ...(z.cl ? { cl: [z.cl].flat().filter(l => typeof l === 'string' && l.length < 200) } : {})
          }))
      : [];
    if (!ok.length) {
      say('주얼 보관함 파일이 아니에요.');
      t.value = '';
      return;
    }
    const L = jwG(),
      h = new Set(L.map(z => z.id)),
      nw = ok.filter(z => !h.has(z.id));
    jwP([...nw, ...L].slice(0, 200));
    jsUp();
    say(`주얼 ${nw.length}개를 불러왔어요.`);
  }
});
// ---- 글 안에 아이콘 넣기: 코멘트에서 @이름을 치면 스킬, 보조 젬, 고유 아이템, 패시브, 전직 노드를 찾아 넣는다
// 저장할 때는 {{g:Arc}} 처럼 적는다. g 스킬, s 보조 젬, u 고유 아이템, p 패시브, a 전직. 끝에 |i 가 붙으면 아이콘만 보인다
const MRE = /\{\{([gspau]):([^{}|]{1,80})(\|i)?\}\}/g,
  mAN = id => {
    for (const a in E.AN) {
      const n = E.AN[a].get(id);
      if (n) return [n, a];
    }
    return null;
  };
const mU = k => D.U.find(u => u.n === k && !u.alt) || D.U.find(u => u.n === k);
const mGet = (t, k) => {
  if (t === 'g') {
    const g = D.G.find(q => q.n === k);
    return g && { n: gn(g), h: gIc(g), t: '스킬' };
  }
  if (t === 's') {
    const s = D.P.find(q => q.n === k);
    return s && { n: gn(s), h: sIc(s), t: '보조 젬' };
  }
  if (t === 'u') {
    const u = mU(k);
    return u && { n: gn(u), h: '', t: '고유' };
  }
  const n = t === 'p' ? E.N.get(+k) : mAN(+k)?.[0];
  return n && { n: nm(n), h: nicH(n.id), t: t === 'p' ? '패시브' : '전직' };
};
const mChip = (t, k, i, e) => {
  const z = mGet(t, k);
  return z
    ? `<span class="mc${t === 'u' ? ' mu' : i ? ' io' : ''}" data-mk="${t}:${esc(k)}" data-gt="${t === 'g' || t === 's' ? esc(k) : `#${t}:${esc(k)}`}" aria-label="${esc(z.n)}"${e ? ' contenteditable="false"' : ''}>${z.h}<b>${esc(z.n)}</b></span>`
    : esc(k);
};
const gyTx = (s, e) => {
  let o = '',
    p = 0;
  for (const m of String(s || '').matchAll(MRE)) {
    o += esc(s.slice(p, m.index)) + mChip(m[1], m[2], m[3], e);
    p = m.index + m[0].length;
  }
  return o + esc(String(s || '').slice(p));
};
const mcUp = () => {
  if (D && E && r)
    for (const c of document.querySelectorAll('.mc')) {
      const [, t, k] = c.dataset.mk.match(/^(.):(.*)$/),
        z = mGet(t, k);
      if (z) c.innerHTML = `${z.h}<b>${esc(z.n)}</b>`;
    }
};
const mTip = q => {
  const [, t, k] = q.match(/^#(.):(.*)$/) || [];
  if (t === 'u') {
    const u = mU(k);
    return u
      ? `<div class="atp"><b class="u">${esc(gn(u))}</b><small>${esc(T(u.bk || u.b, u.b))}${u.l > 1 ? `, ${u.l}레벨부터` : ''}</small>${u.m.length ? `<ul>${u.m.map(i => `<li>${line(i)}</li>`).join('')}</ul>` : ''}</div>`
      : '';
  }
  const n = t === 'p' ? E.N.get(+k) : mAN(+k)?.[0];
  return n
    ? `<div class="atp">${nicH(n.id)}<b>${esc(nm(n))}</b>${n.s?.length ? `<ul>${n.s.map(i => `<li>${line(i)}</li>`).join('')}</ul>` : ''}${n.e?.o ? `<ul>${n.e.o.map(q => `<li><b>${esc(T(q[3], q[0]))}</b> ${q[1].map(line).join(', ')}</li>`).join('')}</ul>` : ''}</div>`
    : '';
};
// 글 쓰는 칸. textarea처럼 value와 커서 자리를 읽고 쓸 수 있다
const mLen = n =>
  n.nodeType === 3
    ? n.data.length
    : n.nodeName === 'BR' || n.classList?.contains('mc')
      ? 1
      : [...n.childNodes].reduce((a, c) => a + mLen(c), 0);
const mSer = n =>
  n.nodeType === 3
    ? n.data.replace(/\u00a0/g, ' ')
    : n.nodeName === 'BR'
      ? '\n'
      : n.classList?.contains('mc')
        ? `{{${n.dataset.mk}${n.classList.contains('io') ? '|i' : ''}}}`
        : [...n.childNodes].map((c, i) => (i && /^(DIV|P)$/.test(c.nodeName) ? '\n' : '') + mSer(c)).join('');
class GyEd extends HTMLElement {
  connectedCallback() {
    if (this.dataset.ok) return;
    this.dataset.ok = 1;
    const v = this.textContent;
    this.innerHTML = gyTx(v, 1);
    this.contentEditable = 'plaintext-only';
    if (this.contentEditable !== 'plaintext-only') this.contentEditable = 'true';
    this.spellcheck = false;
    this.setAttribute('role', 'textbox');
    this.setAttribute('aria-multiline', !this.dataset.one);
    this.mark();
  }
  mark() {
    const v = this.value;
    this.toggleAttribute('data-e', !v || v === '\n');
    if (v === '\n') this.textContent = '';
  }
  get value() {
    return mSer(this);
  }
  at(end) {
    const s = getSelection();
    if (!s.rangeCount) return 0;
    const g = s.getRangeAt(0),
      n = end ? g.endContainer : g.startContainer,
      o = end ? g.endOffset : g.startOffset;
    if (!this.contains(n)) return 0;
    const q = document.createRange();
    q.setStart(this, 0);
    q.setEnd(n, o);
    return mLen(q.cloneContents());
  }
  get selectionStart() {
    return this.at(0);
  }
  get selectionEnd() {
    return this.at(1);
  }
  pt(o) {
    for (let i = 0; i < this.childNodes.length; i++) {
      const c = this.childNodes[i],
        l = mLen(c);
      if (o <= l && c.nodeType === 3) return [c, o];
      if (o < l || !o) return [this, i];
      o -= l;
    }
    return [this, this.childNodes.length];
  }
  setSelectionRange(a, b) {
    getSelection().setBaseAndExtent(...this.pt(a), ...this.pt(b));
  }
  ins(h) {
    const s = getSelection();
    if (!s.rangeCount || !this.contains(s.anchorNode)) return;
    const g = s.getRangeAt(0);
    g.deleteContents();
    const f = g.createContextualFragment(h),
      l = f.lastChild;
    if (!l) return;
    g.insertNode(f);
    if (l.nodeType === 3) s.collapse(l, l.data.length);
    else s.collapse(l.parentNode, [...l.parentNode.childNodes].indexOf(l) + 1);
    this.fire();
  }
  fire() {
    this.dispatchEvent(new Event('input', { bubbles: true }));
  }
}
customElements.define('gy-ed', GyEd);
const gyEdH = (at, v, ph) => `<gy-ed ${at} data-ph="${esc(ph)}">${esc(v || '')}</gy-ed>`;
// 찾기: 글자를 자모로 풀어서, 치는 중인 글자도 바로 찾는다
const JMc = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ',
  JMv = [
    'ㅏ',
    'ㅐ',
    'ㅑ',
    'ㅒ',
    'ㅓ',
    'ㅔ',
    'ㅕ',
    'ㅖ',
    'ㅗ',
    'ㅗㅏ',
    'ㅗㅐ',
    'ㅗㅣ',
    'ㅛ',
    'ㅜ',
    'ㅜㅓ',
    'ㅜㅔ',
    'ㅜㅣ',
    'ㅠ',
    'ㅡ',
    'ㅡㅣ',
    'ㅣ'
  ],
  JMt = [
    '',
    'ㄱ',
    'ㄲ',
    'ㄱㅅ',
    'ㄴ',
    'ㄴㅈ',
    'ㄴㅎ',
    'ㄷ',
    'ㄹ',
    'ㄹㄱ',
    'ㄹㅁ',
    'ㄹㅂ',
    'ㄹㅅ',
    'ㄹㅌ',
    'ㄹㅍ',
    'ㄹㅎ',
    'ㅁ',
    'ㅂ',
    'ㅂㅅ',
    'ㅅ',
    'ㅆ',
    'ㅇ',
    'ㅈ',
    'ㅊ',
    'ㅋ',
    'ㅌ',
    'ㅍ',
    'ㅎ'
  ];
const jamo = s => {
  let o = '';
  for (const c of s.toLowerCase().replace(/[\s'’]/g, '')) {
    const x = c.charCodeAt(0) - 0xac00;
    o += x >= 0 && x < 11172 ? JMc[(x / 588) | 0] + JMv[((x % 588) / 28) | 0] + JMt[x % 28] : c;
  }
  return o;
};
let MX = null,
  MXk = '';
function mIdx() {
  const k = S.lang;
  if (MX && MXk === k) return MX;
  MXk = k;
  MX = [];
  const add = (t, k, n, e, w) => {
    const a = jamo(n),
      b = jamo(e || '');
    MX.push({ t, k: String(k), n, a, b, w });
  };
  for (const g of D.G0) add('g', g.n, gn(g), g.n);
  for (const s of D.P) add('s', s.n, gn(s), s.n);
  for (const u of D.U) if (!u.alt) add('u', u.n, gn(u), u.n, T(u.bk || u.b, u.b));
  for (const [i, n] of E.N) if (n.t === 1 || n.t === 2) add('p', i, nm(n), n._n || n.n);
  for (const a in E.AN) for (const [i, n] of E.AN[a]) if (n.t === 1 || n.t === 2) add('a', i, nm(n), n._n || n.n, a);
  return MX;
}
const mUse = () => {
  const u = new Set([`g:${r.P.g.n}`]);
  if (r.U) for (const q of r.U.main) u.add('s:' + q.s.n);
  for (const z of [...r.F, ...r.S.use]) {
    u.add('g:' + z.g.n);
    for (const q of [...(z.sup || []), ...(z.lin || [])]) u.add('s:' + q.s.n);
  }
  for (const s of r.E) if (WU[s.id]) u.add('u:' + WU[s.id].n);
  for (const i of r.A.order) u.add('a:' + i);
  for (const i of nodes) u.add('p:' + i);
  return u;
};
const MO = 'gsupa',
  MT = [
    ['', '전체'],
    ['g', '스킬'],
    ['s', '보조 젬'],
    ['u', '고유'],
    ['p', '패시브'],
    ['a', '전직']
  ];
let mT = '';
// 이름을 안 치면 지금 빌드에서 쓰는 것을 먼저, 그다음 등록된 것을 전부 보여 준다
function mFind(q) {
  const j = jamo(q),
    u = mUse(),
    O = [],
    seen = new Set();
  for (const z of mIdx()) {
    if (mT && z.t !== mT) continue;
    const on = u.has(`${z.t}:${z.k}`),
      c = MO.indexOf(z.t);
    let v;
    if (!j) v = (on ? 0 : 10) + c + (z.t === 'a' && z.w !== S.asc ? 1 : 0);
    else {
      const i = z.a.indexOf(j),
        e = z.b ? z.b.indexOf(j) : -1;
      if (i < 0 && e < 0) continue;
      v = z.a === j || z.b === j ? 0 : !i || !e ? 1 : 2;
      if (!on) v += 0.5;
      if (z.t === 'a' && z.w !== S.asc) v += 3;
      v += c / 20;
    }
    O.push([v, z, on]);
  }
  O.sort((a, b) => a[0] - b[0] || (j ? a[1].n.length - b[1].n.length : 0) || a[1].n.localeCompare(b[1].n, 'ko'));
  return O.filter(([, z]) => {
    const k = `${z.t}${z.n}`;
    return seen.has(k) ? 0 : seen.add(k);
  }).map(z => ({ ...z[1], on: z[2] }));
}
const mRow = (z, i) =>
  `<button type="button" role="option" data-mi="${i}" aria-selected="${i === mC}">${mGet(z.t, z.k).h || (z.t === 'u' ? '' : '<span class="nic"></span>')}<b${z.t === 'u' ? ' class="u"' : ''}>${esc(z.n)}</b><small>${z.on ? '<i>사용 중</i>' : ''}${z.t === 'g' ? '스킬' : z.t === 's' ? '보조 젬' : z.t === 'u' ? `고유, ${esc(z.w || '')}` : z.t === 'p' ? '패시브' : `전직, ${esc(cn(z.w))}`}</small></button>`;
// 목록이 길어서 60개씩 이어 붙인다
const mMore = () => {
  const q = MP.querySelector('.ml'),
    n = q ? q.children.length : 0;
  if (q && n < mL.length)
    q.insertAdjacentHTML(
      'beforeend',
      mL
        .slice(n, n + 60)
        .map((z, i) => mRow(z, n + i))
        .join('')
    );
};
const MP = document.createElement('div');
MP.id = 'mpop';
MP.hidden = true;
MP.setAttribute('role', 'listbox');
document.body.append(MP);
let mH = null,
  mL = [],
  mC = 0,
  mEn = 0,
  mTm = 0;
const mShut = () => {
  mH = null;
  mEn = 0;
  mT = '';
  MP.hidden = true;
};
function mLook(t) {
  const s = getSelection(),
    n = s.anchorNode;
  mH = null;
  if (!r || !n || n.nodeType !== 3 || !t.contains(n)) {
    mShut();
    return;
  }
  const a = n.data.slice(0, s.anchorOffset).match(/@([^@\n{}]{0,20})$/);
  if (!a) {
    mShut();
    return;
  }
  mL = mFind(a[1]);
  if (!mL.length && !mT && /\s/.test(a[1])) {
    mShut();
    return;
  }
  mH = { t, n, a: s.anchorOffset - a[0].length, b: s.anchorOffset };
  mC = 0;
  MP.innerHTML = `<div class="mt">${MT.map(([k, n]) => `<button type="button" data-mt="${k}" aria-pressed="${k === mT}">${n}</button>`).join('')}</div>${mL.length ? '<div class="ml"></div><p>이름을 치면 좁혀져요. ↑↓와 Enter로 넣기</p>' : '<p>맞는 이름이 없어요.</p>'}`;
  mMore();
  MP.querySelector('.ml')?.addEventListener('scroll', e => {
    const q = e.target;
    if (q.scrollTop + q.clientHeight > q.scrollHeight - 300) mMore();
  });
  MP.hidden = false;
  const g = document.createRange();
  g.setStart(n, mH.a);
  g.setEnd(n, mH.a + 1);
  const b = g.getBoundingClientRect(),
    w = MP.offsetWidth,
    H = MP.offsetHeight;
  MP.style.left = Math.max(8, Math.min(b.left, innerWidth - w - 8)) + 'px';
  MP.style.top = (b.bottom + 6 + H > innerHeight && b.top - 6 - H > 0 ? b.top - 6 - H : Math.min(b.bottom + 6, innerHeight - H - 8)) + 'px';
}
const mMove = d => {
  if (!mL.length) return;
  if (mC + d >= MP.querySelectorAll('[data-mi]').length - 1) mMore();
  const L = MP.querySelectorAll('[data-mi]');
  L[mC].setAttribute('aria-selected', false);
  mC = (mC + d + L.length) % L.length;
  L[mC].setAttribute('aria-selected', true);
  L[mC].scrollIntoView({ block: 'nearest' });
};
function mPut(i) {
  const h = mH,
    z = mL[i];
  if (!h || !z || !h.n.isConnected) {
    mShut();
    return;
  }
  const { t, n, a } = h,
    b = Math.min(h.b, n.data.length);
  mShut();
  mTm = Date.now();
  t.focus({ preventScroll: true });
  getSelection().setBaseAndExtent(n, a, n, b);
  const sp = S.lang !== 'en' || n.data[b] === ' ' ? '' : ' ';
  t.ins(mChip(z.t, z.k, 0, 1) + sp);
}
const mEd = e => e.target.closest?.('gy-ed');
document.addEventListener('input', e => {
  const t = mEd(e);
  if (!t) return;
  t.mark();
  mLook(t);
});
document.addEventListener(
  'keydown',
  e => {
    const t = mEd(e);
    if (!t) return;
    const nl = e.key === 'Enter';
    if (nl && Date.now() - mTm < 120) {
      e.preventDefault();
      return;
    }
    if (!mH) {
      if (nl && t.dataset.one) e.preventDefault();
      return;
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      mMove(e.key === 'ArrowDown' ? 1 : -1);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      mShut();
    } else if ((nl || e.key === 'Tab') && mL.length) {
      if (e.isComposing) {
        mEn = 1;
        return;
      }
      e.preventDefault();
      mPut(mC);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'Home' || e.key === 'End') mShut();
  },
  true
);
// 한글을 치던 중에 Enter를 누르면 글자가 끝난 다음에 넣는다
document.addEventListener('compositionend', e => {
  if (mEd(e) && mEn && mH) {
    mEn = 0;
    setTimeout(() => {
      if (mH) mPut(mC);
    }, 0);
  }
});
document.addEventListener('beforeinput', e => {
  const t = mEd(e);
  if (t && /^insert(Paragraph|LineBreak)$/.test(e.inputType) && (t.dataset.one || (mH && mL.length) || Date.now() - mTm < 120))
    e.preventDefault();
});
// 복사하면 다른 곳에는 이름만, 이 칸끼리는 아이콘까지 붙는다
const mCopy = e => {
  const t = mEd(e),
    s = getSelection();
  if (!t || s.isCollapsed) return;
  const f = s.getRangeAt(0).cloneContents(),
    v = mSer(f);
  e.preventDefault();
  e.clipboardData.setData('text/x-esg', v);
  e.clipboardData.setData(
    'text/plain',
    v.replace(MRE, (_, a, b) => mGet(a, b)?.n || b)
  );
  if (e.type === 'cut') {
    s.getRangeAt(0).deleteContents();
    t.fire();
  }
};
document.addEventListener('copy', mCopy);
document.addEventListener('cut', mCopy);
document.addEventListener('paste', e => {
  const t = mEd(e);
  if (!t) return;
  e.preventDefault();
  let v = e.clipboardData.getData('text/x-esg') || e.clipboardData.getData('text/plain');
  v = v.replace(/\r/g, '');
  if (t.dataset.one) v = v.replace(/\n/g, ' ');
  t.ins(gyTx(v, 1));
  mShut();
});
document.addEventListener('drop', e => {
  if (mEd(e)) e.preventDefault();
});
MP.addEventListener('pointerdown', e => e.preventDefault());
MP.addEventListener('mousedown', e => e.preventDefault());
MP.addEventListener('click', e => {
  const k = e.target.closest('[data-mt]'),
    b = e.target.closest('[data-mi]');
  if (k && mH) {
    mT = k.dataset.mt;
    mLook(mH.t);
    return;
  }
  if (b) {
    const i = +b.dataset.mi,
      t = mH?.t;
    if (t) {
      getSelection().removeAllRanges();
      mPut(i);
    }
  }
});
document.addEventListener('focusout', e => {
  if (mEd(e)) mShut();
});
addEventListener(
  'scroll',
  e => {
    if (mH && !MP.contains(e.target) && e.target !== mH.t) mShut();
  },
  true
);
addEventListener('resize', mShut);
document.addEventListener('click', e => {
  const c = e.target.closest?.('gy-ed .mc:not(.mu)');
  if (c) {
    c.classList.toggle('io');
    gtHide();
    c.closest('gy-ed').fire();
  }
});
// ---- 호신부: 칸마다 마법 호신부를 직접 만들거나 고유를 검색해서 끼운다. S.ch: 칸 번호 → { u 고유 이름 } 또는 { b 기본 유형, q 퀄리티, m: [[옵션, 티어, 수치]] }, 0이면 비움
// [이름, 발동 조건, 지속시간, 소모, 최대 충전, 효과, 레벨, 발동 한글, 효과 한글]
const CHB = [
  ['Thawing Charm', 'Used when you become Frozen', 3, 40, 40, 'Immune to Freeze', 12, '플레이어 동결 시 사용', '동결에 면역'],
  ['Staunching Charm', 'Used when you start Bleeding', 3, 30, 40, 'You are Immune to Bleeding', 18, '출혈 시작 시 사용', '출혈에 면역'],
  ['Antidote Charm', 'Used when you become Poisoned', 3, 20, 40, 'Immune to Poison', 24, '플레이어 중독 시 사용', '중독에 면역'],
  ['Dousing Charm', 'Used when you become Ignited', 3, 30, 40, 'Immune to Ignite', 32, '플레이어 점화 시 사용', '점화에 면역'],
  ['Grounding Charm', 'Used when you become Shocked', 3, 30, 40, 'Immune to Shock', 32, '플레이어 감전 시 사용', '감전에 면역'],
  ['Stone Charm', 'Used when you become Stunned', 3, 20, 40, 'Cannot be Stunned', 8, '기절 시 사용됨', '기절하지 않음'],
  [
    'Silver Charm',
    'Used when you are affected by a Slow',
    3,
    20,
    40,
    'Your speed is unaffected by Slows',
    10,
    '감속의 영향을 받을 때 사용됨',
    '속도가 감속의 영향을 받지 않음'
  ],
  [
    'Ruby Charm',
    'Used when you take Fire damage from a Hit',
    4,
    20,
    40,
    '+25% to Fire Resistance',
    5,
    '명중으로 화염 피해를 받을 때 사용됨',
    '화염 저항 +25%'
  ],
  [
    'Sapphire Charm',
    'Used when you take Cold damage from a Hit',
    4,
    20,
    40,
    '+25% to Cold Resistance',
    5,
    '명중으로 냉기 피해를 받을 때 사용됨',
    '냉기 저항 +25%'
  ],
  [
    'Topaz Charm',
    'Used when you take Lightning damage from a Hit',
    4,
    20,
    40,
    '+25% to Lightning Resistance',
    5,
    '명중으로 번개 피해를 받을 때 사용됨',
    '번개 저항 +25%'
  ],
  [
    'Amethyst Charm',
    'Used when you take Chaos damage from a Hit',
    4,
    30,
    40,
    '+18% to Chaos Resistance',
    40,
    '명중으로 카오스 피해를 받을 때 사용됨',
    '카오스 저항 +18%'
  ],
  [
    'Golden Charm',
    'Used when you kill a Rare or Unique enemy',
    1,
    80,
    80,
    '15% increased Rarity of Items found',
    50,
    '희귀 또는 고유 적 처치 시 사용됨',
    '발견하는 아이템 희귀도 15% 증가'
  ],
  ['Cleansing Charm', 'Used when you become Cursed', 3, 20, 40, 'Immune to Curses', 40, '저주받을 시 사용됨', '저주에 면역']
];
// [접두·접미, 거래소 번호, 종류, [[아이템 레벨, 옵션, 영어 이름]…]] 낮은 티어부터
const CHM = [
  [
    'P',
    2541588185,
    'CharmIncreasedDuration',
    [
      [1, '(16-20)% increased Duration', "Investigator's"],
      [20, '(21-25)% increased Duration', "Analyst's"],
      [42, '(26-30)% increased Duration', "Examiner's"],
      [61, '(31-35)% increased Duration', "Clinician's"],
      [78, '(36-40)% increased Duration', "Experimenter's"]
    ]
  ],
  [
    'P',
    2676834156,
    'CharmGuardWhileActive',
    [
      [10, 'Also grants (44-66) Guard', 'Sunny'],
      [21, 'Also grants (85-128) Guard', 'Dawnlit'],
      [36, 'Also grants (148-200) Guard', 'Bright'],
      [48, 'Also grants (205-260) Guard', 'Vibrant'],
      [60, 'Also grants (265-350) Guard', 'Lustrous'],
      [75, 'Also grants (355-500) Guard', 'Sunburst']
    ]
  ],
  [
    'P',
    2365392475,
    'CharmGainLifeOnUse',
    [
      [1, 'Recover (8-12) Life when Used', 'Herbal'],
      [14, 'Recover (35-52) Life when Used', 'Floral'],
      [26, 'Recover (63-92) Life when Used', 'Blooming'],
      [36, 'Recover (96-130) Life when Used', 'Sprouting'],
      [47, 'Recover (134-180) Life when Used', 'Petaled'],
      [58, 'Recover (185-230) Life when Used', 'Botanic'],
      [67, 'Recover (235-280) Life when Used', 'Natural'],
      [76, 'Recover (285-350) Life when Used', 'Evergreen']
    ]
  ],
  [
    'P',
    1120862500,
    'CharmGainManaOnUse',
    [
      [1, 'Recover (16-24) Mana when Used', 'Drizzling'],
      [14, 'Recover (33-50) Mana when Used', 'Soaked'],
      [26, 'Recover (55-75) Mana when Used', 'Mistbound'],
      [36, 'Recover (80-110) Mana when Used', 'Tidebound'],
      [47, 'Recover (115-145) Mana when Used', 'Aqueous'],
      [58, 'Recover (150-180) Mana when Used', 'Flooded'],
      [67, 'Recover (185-225) Mana when Used', 'Oceanic'],
      [76, 'Recover (230-300) Mana when Used', "Raindancer's"]
    ]
  ],
  [
    'S',
    388617051,
    'FlaskChargesUsed',
    [
      [1, '(15-17)% reduced Charges per use', 'of the Apprentice'],
      [14, '(18-20)% reduced Charges per use', 'of the Practitioner'],
      [34, '(21-23)% reduced Charges per use', 'of the Mixologist'],
      [49, '(24-26)% reduced Charges per use', 'of the Distiller'],
      [64, '(27-29)% reduced Charges per use', 'of the Brewer'],
      [83, '(30-32)% reduced Charges per use', 'of the Chemist']
    ]
  ],
  [
    'S',
    1366840608,
    'FlaskIncreasedMaxCharges',
    [
      [1, '(23-30)% increased maximum Charges', 'of the Wide'],
      [12, '(31-38)% increased maximum Charges', 'of the Copious'],
      [32, '(39-46)% increased maximum Charges', 'of the Plentiful'],
      [47, '(47-54)% increased maximum Charges', 'of the Bountiful'],
      [62, '(55-62)% increased maximum Charges', 'of the Abundant'],
      [81, '(63-70)% increased maximum Charges', 'of the Ample']
    ]
  ],
  [
    'S',
    3196823591,
    'FlaskIncreasedChargesAdded',
    [
      [1, '(23-30)% increased Charges gained', 'of the Constant'],
      [13, '(31-38)% increased Charges gained', 'of the Continuous'],
      [33, '(39-46)% increased Charges gained', 'of the Endless'],
      [48, '(47-54)% increased Charges gained', 'of the Bottomless'],
      [63, '(55-62)% increased Charges gained', 'of the Perpetual'],
      [82, '(63-70)% increased Charges gained', 'of the Eternal']
    ]
  ],
  [
    'S',
    828533480,
    'FlaskChanceRechargeOnKill',
    [
      [8, '(21-25)% Chance to gain a charge when you kill an enemy', 'of the Medic'],
      [26, '(26-30)% Chance to gain a charge when you kill an enemy', 'of the Doctor'],
      [45, '(31-35)% Chance to gain a charge when you kill an enemy', 'of the Surgeon']
    ]
  ],
  [
    'S',
    1873752457,
    'FlaskGainChargePerMinute',
    [
      [8, 'Gains 0.15 Charges per Second', 'of the Foliage'],
      [26, 'Gains 0.2 Charges per Second', 'of the Verdant'],
      [45, 'Gains 0.25 Charges per Second', 'of the Sylvan']
    ]
  ]
];
let chK = 1,
  chQ = '';
const CHN = [
    '지속시간 증가',
    '가호 부여',
    '생명력 회복',
    '마나 회복',
    '충전 소모량 감소',
    '충전 최대치 증가',
    '충전량 증가',
    '처치 시 충전 획득',
    '초당 충전 획득'
  ],
  chB = n => CHB.find(z => z[0] === n),
  chBn = n => T(n === 'Cleansing Charm' ? '정화의 호신부' : jbk(n) || D.U.find(u => u.b === n)?.bk, n),
  chU = n => D.U.find(u => u.n === n && u.sl === '호신부'),
  chR = (g, t) => {
    const m = CHM[g][3][t][1].match(/\((\d+)-(\d+)\)/);
    return m ? [+m[1], +m[2]] : [+CHM[g][3][t][1].match(/[\d.]+/)[0], 0];
  };
const chLn = ([g, t, v]) => CHM[g][3][t][1].replace(/\(\d+-\d+\)|[\d.]+/, v),
  chRq = l => Math.floor(l * 0.8),
  chLv = c => Math.max(chB(c.b)?.[6] || 1, ...(c.m || []).map(([g, t]) => chRq(CHM[g][3][t][0]))),
  chTop = (g, lv) => {
    const L = CHM[g][3];
    let t = 0;
    L.forEach((z, i) => {
      if (chRq(z[0]) <= lv) t = i;
    });
    return t;
  };
const CHK = [
    '지속시간 #% 증가',
    '가호도 # 부여',
    '사용 시 생명력 # 회복',
    '사용 시 마나 # 회복',
    '사용 1회당 충전 소모량 #% 감소',
    '충전 최대치 #% 증가',
    '충전량 #% 증가',
    '적 처치 시 #%의 확률로 충전 획득',
    '1초마다 충전 # 획득'
  ],
  chKo = m => T(CHK[m[0]].replace('#', m[2]), chLn(m));
const chMt = l => {
  const k = tkey(l);
  for (let g = 0; g < CHM.length; g++)
    if (tkey(CHM[g][3][0][1].replace(/\((\d+)-\d+\)/, '$1')) === k) {
      const v = Math.abs(numsOf(l)[0]),
        t = CHM[g][3].findIndex((z, i) => {
          const [a, b] = chR(g, i);
          return b ? v >= a && v <= b : v === a;
        });
      return [g, t < 0 ? 0 : t, v];
    }
  return null;
};
// 불러온 호신부를 같은 모양으로 바꾼다
function chIm(k) {
  const q = IM?.slots?.['Charm ' + k];
  if (!q) return null;
  const u = q.u || (q.uq && D.U.find(u => u.n === q.name && u.sl === '호신부'));
  return { im: q, ...(u ? { u: u.n } : { b: q.base, q: q.qual || 0, m: q.lines.map(chMt).filter(Boolean), ...(q.cor ? { c: 1 } : {}) }) };
}
const chAt = k => {
  const c = S.ch?.[k];
  return c === 0 ? null : c || chIm(k);
};
// 허리띠, 고유, 패시브에 적힌 호신부 칸과 2장 보상 한 칸. 게임 최대치는 6칸
function chN() {
  let n = S.lv >= 21 ? 1 : 0;
  const f = l => {
    const m = l.match(/^(?:Has )?\+?(\d+|\(\d+-\d+\)) Charm Slots?$/);
    if (m) n += m[1][0] === '(' && S.lv < 30 ? +m[1].match(/\d+/)[0] : +m[1].match(/(\d+)\)?$/)[1];
  }; // 2칸짜리 허리띠는 아이템 레벨 30부터
  for (const s of r.E) {
    const w = WU[s.id];
    if (w && !(s.im && s.im.u === w)) w.m.forEach(i => f(D.S[i][0]));
    else if (s.im && s.im.lines) s.im.lines.forEach(f);
    else s.mods.forEach(m => f(m[0]));
    if (!ownW(s, w) || S.rn?.[s.id]) (s.rn || []).forEach(f);
  }
  for (const i of r.A.order) (E.AN[S.asc].get(i)?.s || []).forEach(z => f(D.S[Array.isArray(z) ? z[0] : z]?.[0] || ''));
  for (const i of nodes) E.N.get(i).s.forEach(z => f(D.S[Array.isArray(z) ? z[0] : z]?.[0] || ''));
  return Math.min(6, n);
}
const chUse = () => {
  let m = 0;
  for (let k = 1; k <= 6; k++) if (chAt(k)) m = k;
  return m;
};
// 호신부 칸의 게임 최대치. 안 열린 칸은 칸 없음으로 보여 준다
const chMx = () => 6;
// 옵션을 넣은 실제 수치 (PoB와 같은 식)
function chCal(c) {
  const b = chB(c.b),
    g = n => {
      const i = CHM.findIndex(z => z[2] === n),
        m = (c.m || []).find(z => z[0] === i);
      return m ? m[2] : 0;
    },
    mx = Math.floor(b[4] * (1 + g('FlaskIncreasedMaxCharges') / 100)),
    us = Math.floor(b[3] * (1 - g('FlaskChargesUsed') / 100));
  return {
    d: Math.round(b[2] * (1 + g('CharmIncreasedDuration') / 100) * (1 + (c.q || 0) / 100) * 10) / 10,
    us,
    mx,
    n: Math.floor(mx / us)
  };
}
const chTx = c => {
    const u = c.u && chU(c.u);
    if (u)
      return u.m.map(i => {
        const q = c.im && c.im.lines.find(l => tkey(l) === tkey(D.S[i][0]));
        return q && !/per use/.test(q) ? koL(q) : q ? T(`사용 1회당 충전 소모량 ${numsOf(q)[0]}% 감소`, q) : jrg(T(D.S[i][1], D.S[i][0]));
      });
    const b = chB(c.b);
    return [T(b[7], b[1]), T(b[8], b[5]), ...c.m.map(chKo)];
  },
  chNm = c => (c.u ? (chU(c.u) ? fulN(chU(c.u)) : c.u) : chBn(c.b));
const chRaw = c =>
  c.im
    ? c.im.raw.trim()
    : c.u
      ? 'Rarity: UNIQUE\n' + chU(c.u).raw
      : (() => {
          const P = c.m.find(z => CHM[z[0]][0] === 'P'),
            Q = c.m.find(z => CHM[z[0]][0] === 'S'),
            af = z => CHM[z[0]][3][z[1]][2];
          return `Rarity: ${c.m.length ? 'MAGIC' : 'NORMAL'}\n${P ? af(P) + ' ' : ''}${c.b}${Q ? ' ' + af(Q) : ''}\nItem Level: ${Math.max(chB(c.b)[6], ...c.m.map(([g, t]) => CHM[g][3][t][0]))}\nQuality: ${c.q || 0}\nLevelReq: ${chLv(c)}\nImplicits: 1\n${chB(c.b)[1]}${c.m.map(m => '\n' + chLn(m)).join('')}${c.c ? '\nCorrupted' : ''}`;
        })();
const chPob = () => {
  const o = {};
  for (let k = 1; k <= 6; k++)
    if (S.ch?.[k] !== undefined) {
      const c = chAt(k);
      o['Charm ' + k] = c && (c.b || chU(c.u)) ? chRaw(c) : '';
    }
  return { ...o, ...flPob() };
};
function chTr(c, t) {
  if (c.u) return tuA(chU(c.u)).replace('class="lk', 'class="btn');
  const Z = trS(),
    pc = Z.p / 100,
    off = S.trx?.[t] || [],
    F = c.m.filter(m => !off.includes(tkey(chLn(m)))).map(([g, , v]) => ({ id: `explicit.stat_${CHM[g][1]}`, value: { min: v < 1 ? v : Math.max(1, Math.floor(v * pc)) } })),
    P = trPr();
  return `<a class="btn" target="_blank" rel="noopener noreferrer" href="${esc(turl({ status: { option: Z.st }, filters: { ...trRty(F.length ? 'mg' : 'no'), ...P }, type: (Z.s === 'kr' && (c.b === 'Cleansing Charm' ? '정화의 호신부' : jbk(c.b))) || c.b, stats: [{ type: 'and', filters: F }] }))}">거래소</a>`;
}
const chGo = f => {
    if (IM) {
      HS.push(snap());
      if (HS.length > 30) HS.shift();
    }
    f();
    const t = $('t-gear').scrollTop,
      y = scrollY;
    save();
    draw1();
    $('t-gear').scrollTop = t;
    scrollTo(0, y);
  },
  chPut = (k, c) => {
    GD = '';
    guQ = chQ = '';
    chGo(() => {
      S.ch = { ...S.ch, [k]: c };
    });
  };
const chNew = b => ({ b: b || 'Thawing Charm', q: 0, m: [] }),
  chCl = c => ({ b: c.b, q: c.q || 0, m: c.m.map(z => [...z]), ...(c.c ? { c: 1 } : {}) });
function chFind() {
  const nz = t => t.toLowerCase().replace(/\s/g, ''),
    q = nz(chQ),
    L = D.U.filter(
      u =>
        u.sl === '호신부' &&
        !u.alt &&
        lvOk(u.l) &&
        (!q || nz(`${u.k || ''} ${u.n} ${u.bk || ''} ${u.b} ${u.m.map(i => D.S[i].join(' ')).join(' ')}`).includes(q))
    ).sort((a, b) => gn(a).localeCompare(gn(b), 'ko')),
    c = chAt(chK);
  guL = L.map(u => u.n);
  return {
    n: wnC(L.length, L.length),
    x: '',
    h:
      L.map(u => guRow(u, { on: c?.u === u.n, s: guEf(u), b: guBt(u, c?.u === u.n, `data-chu="${esc(u.n)}"`) })).join('') ||
      '<p class="dim">검색 결과가 없어요</p>'
  };
}
$('t-gear').addEventListener('click', e => {
  const b = e.target.closest('[data-chu]');
  if (!b) return;
  const u = b.dataset.chu;
  chPut(chK, { u });
  say(`${gn(chU(u))}: 호신부 ${chK}에 끼웠어요.`);
});
// ---- 노드가 하는 일: DPS, 생존, 유틸과 찍는 이유
const RAX = { d: ['DPS', '공격'], s: ['생존', '방어'], u: ['유틸', '유틸'] },
  RCO = { s: '#6fdcab', u: '#b9a2ff' };
const THN = {
  mom: ['마나 피해 흡수', '받는 피해 일부를 마나가 먼저 받아 줘요. 마나가 많을수록 오래 버텨요.'],
  less: ['피해·디버프 감소', '맞았을 때 덜 아프거나 걸린 효과가 빨리 풀려요.'],
  life: ['생명력', '생명력 최대치나 회복을 늘려요.'],
  block: ['막기', '공격을 막을 확률이나 막기 관련 효과를 늘려요.'],
  es: ['에너지 보호막', '생명력 앞에서 피해를 받아 주는 보호막을 늘려요.'],
  ward: ['룬 수호', '피해를 받아 주는 룬 수호를 늘려요.'],
  ev: ['회피', '공격을 피하거나 비껴 맞을 확률을 늘려요.'],
  ar: ['방어도', '물리 피해를 줄여 줘요.'],
  res: ['저항', '원소나 카오스 피해를 줄여 줘요.'],
  thr: ['기절·상태 이상 저항', '맞아도 끊기거나 얼지 않게 해요.'],
  mana: ['마나 유지', '스킬을 끊기지 않고 계속 쓰게 해요.'],
  minion: ['소환수 유틸', '소환수가 더 오래 살거나 빨리 움직여요.'],
  totem: ['토템 유틸', '토템을 더 빨리, 더 오래 세워요.'],
  curse: ['저주·징표', '저주를 더 걸거나 더 세게, 더 오래 걸어요.'],
  spirit: ['정신력', '오라나 전령을 더 켤 수 있게 해요.'],
  infus: ['원소 주입', '원소 주입을 더 자주, 더 오래 써요.'],
  archon: ['집정관', '집정관 강화 효과를 더 오래, 더 자주 켜요.'],
  surge: ['비전 쇄도', '시전 속도와 마나 재생을 올려 주는 비전 쇄도를 유지해요.'],
  remnant: ['잔류물', '잔류물을 더 많이 만들거나 쉽게 주워요.'],
  charge: ['충전', '충전을 더 많이, 더 오래 유지해요.'],
  warcry: ['함성·깃발', '함성이나 깃발을 더 자주 써요.'],
  trig: ['에너지·발동', '발동 스킬에 쓰는 에너지를 더 빨리 모아요.'],
  aura: ['오라·주변', '오라나 주변 효과의 범위와 세기를 늘려요.'],
  cdr: ['재사용 대기시간', '재사용 대기시간이 있는 스킬을 더 자주 써요.'],
  swap: ['무기 교체', '무기 세트를 더 빨리 바꿔요.'],
  cc: ['적 제어', '적을 얼리거나 기절시키거나 느리게 해서 안전하게 싸워요.'],
  flask: ['플라스크·호신부', '플라스크와 호신부를 더 자주, 더 오래 써요.'],
  proj: ['투사체 유틸', '투사체가 더 빨리, 더 많은 적에게 닿아요.'],
  area: ['범위', '한 번에 더 넓게 맞혀요.'],
  dur: ['지속시간', '스킬 효과가 더 오래가요.'],
  move: ['이동', '더 빨리 움직이거나 스킬을 쓰면서 덜 느려져요.'],
  attr: ['능력치', '장비와 젬을 쓰는 데 필요한 힘, 민첩, 지능을 채워요.'],
  light: ['시야', '밝은 범위가 넓어져요.'],
  loot: ['아이템 획득', '더 좋은 아이템이 나와요.'],
  dmg: ['피해', '스킬 피해를 올려요.'],
  etc: ['특수 효과', '이 노드만의 효과예요.']
};
const thn = t => THN[t][0],
  rcol = ax => (ax === 'd' ? EC[r.P.mainEl] : RCO[ax]),
  rolOf = n => RO_.role(n);
const isD = n => rolOf(n).ax === 's';
const rCtx = () => (tset === 2 && WS && WS.x ? { q: WS.q, L: WS.L, u: WS.uni, x: WS.x } : { q: r, L: nodes, u: WU, x: X });
// 노드를 빼거나 찍었을 때 DPS와 생존력이 얼마나 바뀌는지
function nEff(del, add) {
  return memo(`ne${tset}|${del.join()}|${add.join()}`, () => {
    const c = rCtx(),
      D0 = new Set(del),
      L = [...c.L.filter(i => !D0.has(i)), ...add],
      cnt = [...c.q.cnt];
    for (const [Q, k] of [
      [del, -1],
      [add, 1]
    ])
      for (const i of Q) if (E.N.get(i).t === 3) cnt[c.q.at[i] ?? r.P.g.r.indexOf(Math.max(...r.P.g.r))] += k;
    const q = { ...c.q, cnt, T: { ...c.q.T, order: L } };
    q.at3 = DFN(q, L, c.u, null);
    const x = c.x && K.calc(q, { boss: S.boss, q: S.q, uni: c.u, part: tset === 2 ? null : part }, L),
      d = x ? [x.a.dps / Math.max(1, c.x.a.dps) - 1, x.b.dps / Math.max(1, c.x.b.dps) - 1] : [0, 0];
    return { d: d[0], c: d[1], s: K.surv.run(q, L, c.u) / K.surv.run(c.q, c.L, c.u) - 1, df: RO_.diff(del, add) };
  });
}
const dfT = z => {
  const t = st(z.s);
  return z.num ? t.replace(/\d+(?:\.\d+)?/, String(Math.abs(z.v))) : t;
};
const rPc = v =>
    Math.abs(v) < 0.0005 ? '변화 없음' : (v > 0 ? '+' : '−') + (Math.abs(v) * 100).toFixed(Math.abs(v) < 0.0995 ? 1 : 0) + '%',
  rCl = v => (v > 0.0005 ? 'up' : v < -0.0005 ? 'dn' : 'dim');
// 세 방향으로 나눠 보여 주는 표
function axRows(e) {
  const U = e.df.filter(z => z.ax === 'u' || (z.ax === 's' && Math.abs(e.s) < 0.0005)),
    l = (h, L) =>
      L.length
        ? `<small>${h}: ${L.slice(0, 5)
            .map(z => esc(dfT(z)))
            .join(', ')}${L.length > 5 ? ` 외 ${L.length - 5}개` : ''}</small>`
        : '',
    up = U.filter(z => z.v > 0),
    dn = U.filter(z => z.v < 0);
  return `<div class="axr"><div><i style="background:${rcol('d')}"></i><span>DPS</span><b class="${rCl(e.d)}">${rPc(e.d)}${e.c !== undefined && Math.abs(e.c - e.d) > 0.005 ? `<small>조건 충족 시 ${rPc(e.c)}</small>` : ''}</b></div><div><i style="background:${RCO.s}"></i><span>생존</span><b class="${rCl(e.s)}">${rPc(e.s)}</b></div><div class="axu"><i style="background:${RCO.u}"></i><span>유틸</span><b class="dim">${U.length ? '' : '변화 없음'}</b>${l('잃는 옵션', dn)}${l('얻는 옵션', up)}</div></div>`;
}
// 노드 하나는 한 줄로: 유틸은 위에 적힌 효과 그대로라 다시 적지 않는다
const axMini = (e, on) => {
  const U = e.df.some(z => z.ax === 'u' || (z.ax === 's' && Math.abs(e.s) < 0.0005)),
    c = (ax, v, k, s = '') => `<div><small><i style="background:${rcol(ax)}"></i>${RAX[ax][0]}</small><b class="${k}">${v}</b>${s}</div>`;
  return `<div class="axm">${c('d', rPc(e.d), rCl(e.d), Math.abs(e.c - e.d) > 0.005 ? `<small>조건 충족 시 ${rPc(e.c)}</small>` : '')}${c('s', rPc(e.s), rCl(e.s))}${c('u', U ? (on ? '효과 상실' : '효과 획득') : '변화 없음', U ? (on ? 'dn' : 'up') : 'dim')}</div>`;
};
// 왜 찍었는지
function whyN(n, on) {
  const R = rolOf(n),
    G = RO_.groups(rCtx().L),
    T0 = R.th.filter(t => t !== 'dmg' && t !== 'etc' && t !== 'attr'),
    O = [];
  const e = on ? nEff([n.id], []) : null,
    inv = q => 1 / (1 + q) - 1,
    v = e ? inv(e.d) : 0,
    v2 = e ? inv(e.c) : 0,
    pc = q => (q * 100).toFixed(q < 0.0995 ? 1 : 0) + '%';
  if (R.c.d)
    O.push(
      on
        ? Math.max(v, v2) > 0.0005
          ? v > 0.0005
            ? `${esc(gn(rCtx().q.P.g))} DPS를 ${pc(v)} 올려요${v2 - v > 0.005 ? ` (조건을 채우면 ${pc(v2)})` : ''}.`
            : `조건을 채우면 ${esc(gn(rCtx().q.P.g))} DPS를 ${pc(v2)} 올려요.`
          : `피해 옵션이 있지만 ${esc(gn(rCtx().q.P.g))}에는 적용되지 않아요.`
        : '스킬 피해를 올리는 노드예요.'
    );
  for (const t of T0) {
    let s = THN[t][1];
    if (t === 'mana') {
      const a = r.at3,
        x = rCtx().x,
        c = a && a.cost && x ? a.cost(x.a.glv) : null;
      if (c && c.mana > 0 && a.mana > 0 && !c.ps)
        s += ` ${esc(gn(rCtx().q.P.g))} 한 번에 마나 ${fm(c.mana)}, 최대 마나의 ${Math.round((c.mana / a.mana) * 100)}%가 들어요.`;
    }
    O.push(`<b>${thn(t)}</b> ${s}`);
    const g = G[t];
    if (on && RO_.meant(g)) {
      const B = g.L.filter(i => i !== n.id && E.N.get(i).t).map(i => nm(E.N.get(i)));
      O.push(
        `같은 테마 노드를 ${g.L.length}개 할당했어요${B.length ? ` (${B.slice(0, 4).map(esc).join(', ')}${B.length > 4 ? ` 외 ${B.length - 4}개` : ''})` : ''}. 의도한 선택으로 보고 제거를 추천하지 않아요.`
      );
    }
  }
  return O.length ? O : [esc(THN.etc[1])];
}
const axTag = n => {
  const a = rolOf(n).ax;
  return `<span class="axt" style="--c:${rcol(a)}">${RAX[a][0]}</span>`;
};
// 트리가 노리는 것
let thOn = '';
function leanBox() {
  const L = rCtx().L,
    z = RO_.lean(L),
    G = Object.values(RO_.groups(L))
      .filter(g => RO_.meant(g))
      .sort((a, b) => b.L.length - a.L.length),
    pc = k => Math.round((z.c[k] / z.a) * 100),
    nmL = { off: '화력형', bal: '균형', def: '생존형' }[z.st];
  return `<div class="ln"><div class="pt"><b>트리 성향</b><span>${nmL}</span></div><i class="zrmix">${['d', 's', 'u'].map(k => `<i style="width:${pc(k)}%;background:${rcol(k)}"></i>`).join('')}</i><p class="lnk">${['d', 's', 'u'].map(k => `<span><i style="background:${rcol(k)}"></i>${RAX[k][0]} ${pc(k)}%</span>`).join('')}</p>${
    G.length
      ? `<p class="dim">핵심 테마. 누르면 트리에 표시돼요.</p><div class="thb">${G.slice(0, 8)
          .map(
            g =>
              `<button class="btn${thOn === g.t ? ' on' : ''}" data-th="${g.t}" aria-pressed="${thOn === g.t}" style="--c:${rcol(g.ax)}">${thn(g.t)} ${g.L.length}</button>`
          )
          .join('')}</div>`
      : ''
  }</div>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-th]');
  if (!b) return;
  const t = b.dataset.th;
  thOn = thOn === t ? '' : t;
  const g = RO_.groups(rCtx().L)[thOn];
  FQ = '';
  $('tfq').value = '';
  info();
  FS = g ? new Set(g.L) : null;
  paint();
  $('tfx').querySelector(`[data-th="${t}"]`)?.focus();
});
// ---- 패시브 탭: 왼쪽 찍은 노드, 가운데 트리, 오른쪽 고른 노드와 패시브 바꾸기
const pBig = () =>
    VN()
      .map(i => E.N.get(i))
      .filter(n => n.t === 1 || n.t === 2),
  pSet = i => {
    const Q = SETS();
    return Q ? (Q[1].has(i) ? 1 : Q[2].has(i) ? 2 : 0) : 0;
  };
function pRow(n, no, x, ds) {
  const w = advKey('tree', n.id),
    g = (tset === 2 && WS && WS.x ? NG2 : NG)[n.id],
    v = g ? Math.max(...g) : 0,
    k = pSet(n.id);
  return `<button class="n${sel === n.id ? ' on' : ''}" data-n="${n.id}" style="--rc:${rcol(rolOf(n).ax)}" aria-pressed="${sel === n.id}">${nicH(n.id, no, rcol(rolOf(n).ax))}<span class="nn">${esc(nm(n))}</span>${w ? tri(w.lv) : ''}${k ? tag2(k) : ''}<span class="${v > 0.001 ? 'g' : 'z'}">${x ?? (v > 0.001 ? pct(v) : RAX[rolOf(n).ax][0])}</span>${ds ? `<span class="ds">${(n._s || n.s).map(line).join('<br>')}</span>` : ''}</button>`;
}
function info() {
  gpPark();
  const pe = plE();
  if (pe) plSee();
  tsw();
  const Q = SETS(),
    S2 = tset === 2 && Q,
    V0 = VN(),
    big = pBig(),
    bad = n => !!advKey('tree', n.id),
    own = n => Q && Q[tset].has(n.id),
    F = [
      [0, '전체', () => true],
      [1, 'DPS', n => rolOf(n).ax === 'd'],
      [2, '생존', isD],
      [5, '유틸', n => rolOf(n).ax === 'u'],
      ...(Q ? [[3, `${RM(tset)} 전용`, own]] : []),
      ...(big.some(bad) ? [[4, '교체 후보', bad]] : []),
      ...(GM ? [[6, '코멘트 있음', gpCmt]] : []),
      ...(pe ? [[7, '작은 노드까지', () => true]] : [])
    ],
    cl = pe && nf === 7 ? VN().map(i => E.N.get(i)) : GM ? gpRows(big) : big;
  if (!F.some(z => z[0] === nf) || (pe && (nf === 3 || nf === 6))) nf = 0;
  const f = F.find(z => z[0] === nf)[2];
  $('tct').textContent = `${V0.length}/${r.T.pts}점`;
  $('nf').innerHTML = FQ
    ? ''
    : F.filter(z => !pe || ![3, 6].includes(z[0]))
        .map(z => {
          const c = (z[0] === 7 ? VN().map(i => E.N.get(i)) : z[0] === 6 ? cl : big).filter(z[2]).length;
          return `<button data-v="${z[0]}" class="${nf === z[0] ? 'on' : ''}" aria-pressed="${nf === z[0]}"${c ? '' : ' disabled'}>${z[1]} ${c}</button>`;
        })
        .join('');
  $('tsn').innerHTML =
    FQ || pe
      ? ''
      : Q
        ? `${esc(gn(S2 ? WS.c.g : r.P.g))}${S2 && !WS.x ? '' : ` DPS <b>${S2 ? fm(WS.x.a.dps) : X ? fm(X.a.dps) : '-'}</b>`}. 기본 ${nodes.length - WS.A.length}점, ${RM(tset)} 전용 ${(S2 ? WS.B : WS.A).length}점`
        : S.ws.on && WS
          ? `${WS.x ? `${esc(gn(tset === 2 ? WS.c.g : r.P.g))} DPS <b>${fm((tset === 2 ? WS.x : X)?.a.dps || 0)}</b> 기준이에요. ` : ''}두 세트가 같은 패시브를 써요.`
          : '';
  $('tsn').hidden = !$('tsn').innerHTML;
  if (!FQ && !thOn) FS = null;
  if (FQ) thOn = '';
  const st = $('nl').scrollTop;
  $('nl').innerHTML = FQ
    ? treeFind()
    : GM
      ? gpList(cl.filter(f), big)
      : big.map((n, i) => (f(n) ? pRow(n, i + 1) : '')).join('') || '<p class="dim">아직 찍은 주요 노드가 없어요.</p>';
  $('nl').scrollTop = st;
  $('lga').hidden = !(IM && ADV?.tr?.part);
  shown = Math.min(shown, V0.length);
  $('ord').max = V0.length;
  $('ord').value = shown;
  $('ordv').textContent = `${shown}/${V0.length}`;
  $('lgs').hidden = !Q;
  badges(big);
  pFix();
  if (!sel) tip(null);
}
// 노드를 골라 트리 가운데로 옮긴다
function pGo(id, mv) {
  const n = E.N.get(id);
  sel = id;
  if (mv) vw = { x: n.x, y: n.y, z: Math.max(vw.z, 0.09), ok: 1 };
  tip(n);
  $('nl')
    .querySelectorAll('.n')
    .forEach(b => {
      const on = +b.dataset.n === id;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on);
    });
  $('nl').querySelector('.n.on')?.scrollIntoView({ block: 'nearest' });
  paint();
}
const keptT = t => {
  const W = t && t.why ? Object.entries(t.why) : [];
  return W.length
    ? `<p>테마 노드 유지: ${W.map(
        ([k, L]) =>
          `${thn(k)} (${L.slice(0, 3)
            .map(i => esc(nm(E.N.get(i))))
            .join(', ')}${L.length > 3 ? ` 외 ${L.length - 3}개` : ''})`
      ).join(', ')}</p>`
    : '';
};
function pFix() {
  const el = $('tfx');
  if (!IM) {
    el.hidden = false;
    el.innerHTML = `<div class="ph"><h3>패시브 변경</h3></div><div class="pb">${leanBox()}</div>`;
    return;
  }
  el.hidden = false;
  const t = ADV && ADV.tr,
    on = !!S.ed?.rp,
    now = X ? X.a.dps : 0,
    big = L => L.map(i => E.N.get(i)).filter(n => n.t === 1 || n.t === 2),
    nl = (h, L) => {
      const B = big(L);
      return B.length ? `<p>${h}: ${B.map(n => `<button class="tn" data-tn="${n.id}">${esc(nm(n))}</button>`).join(', ')}</p>` : '';
    };
  const op = (h, z, b, p) => {
    return `<div class="pop"><div class="pt"><b>${h}</b><span>${fm(now * (1 + z.d))}</span></div><p>환불 ${z.del.length}점, 새로 ${z.add.length}점</p>${axRows({ d: now ? z.d : 0, s: z.sv, df: z.df })}${b}<button class="btn${p}</div>`;
  };
  let h = '';
  const W = advOf('tree').filter(w => typeof w.key !== 'number'),
    wl = W.length ? `<ul class="avl">${W.map(w => advLi(w)).join('')}</ul>` : '',
    back =
      '<div class="pop"><div class="pt"><b>추천 패시브를 쓰는 중이에요</b></div><p>장비와 스킬은 내 것 그대로예요.</p><button class="btn" data-prc="0">내 패시브로 돌아가기</button></div>';
  if (!ADV) h = '<p class="dim">바꿀 곳을 계산하는 중…</p>';
  else if (tset === 2) h = (advBox('ws') || '<p class="dim">세트 2 패시브는 바꿀 곳이 없어요.</p>') + (on ? back : '');
  else {
    const p = t && t.part,
      f = t && t.rec,
      same = f && !f.del.length && !f.add.length,
      jw = f ? f.L.filter(i => E.N.get(i).t === 4).length - r.J.filter(q => !q.sin).length : 0,
      good = t && t.full;
    h =
      leanBox() +
      `<p class="dim">추천 방향은 위쪽 성향 메뉴를 따라요. 지금은 ${{ off: '화력', bal: '균형', def: '생존' }[S.style] || '균형'}이에요.${S.boss ? '' : ' 일반 몬스터를 골랐어도 추천은 보스 기준으로 계산해요.'}</p>` +
      wl +
      `<p class="pnw">지금 DPS <b>${fm(now)}</b></p>` +
      (p
        ? op(
            p.del.length ? '저효율 노드 교체' : '남은 포인트 할당',
            p,
            nl('제거', p.del) + nl('추가', p.add) + keptT(t),
            ' go" data-fx="part">적용</button>'
          )
        : on
          ? ''
          : '<p class="pok">지금 노드를 그대로 두는 게 좋아요.</p>' + keptT(t)) +
      (on
        ? back
        : !f
          ? '<p class="dim">이 빌드는 추천 패시브를 만들지 못했어요.</p>'
          : same
            ? '<p class="dim">지금 패시브가 추천 패시브와 같아요.</p>'
            : f.d <= 0.005 && f.sv <= 0.01
              ? '<p class="pok">처음부터 다시 짠 추천 트리보다 지금 트리가 더 좋아요.</p>'
              : op(
                  '추천 트리로 교체',
                  f,
                  '<p>장비와 스킬은 그대로예요.</p>' +
                    (f.df.reduce((a, z) => a + (z.t === 'mana' ? z.v : 0), 0) < -20 && AV.thirsty(r)
                      ? '<p class="dn">마나 회복이 크게 줄어서 스킬을 계속 못 쓸 수 있어요.</p>'
                      : '') +
                    (jw > 0 ? `<p>빈 주얼 슬롯 ${jw}개가 생겨요. 주얼을 끼우면 DPS가 더 올라요.</p>` : ''),
                  `${!p && good ? ' go' : ''}" data-prc="1">적용</button>`
                )) +
      (t && t.rad ? `<p class="dim">반경 주얼 근처 노드 ${t.rad}개는 효과를 계산할 수 없어서 그대로 뒀어요.</p>` : '');
  }
  el.innerHTML = `<div class="ph"><h3>패시브 변경</h3><button class="btn" data-un="1"${HS.length ? '' : ' disabled'}>되돌리기</button></div><div class="pb">${h}</div>`;
}
$('t-tree').addEventListener('click', e => {
  const b = e.target.closest('[data-tn]');
  if (b) pGo(+b.dataset.tn, 1);
});
// ---- 레벨링 가이드. 구간 하나가 빌드 하나다. 화면은 빌드 구성 탭을 그대로 쓰고, 위에 구간 줄, 항목마다 작성자 코멘트를 얹는다
// 저장: localStorage poe2guide2 = { on: 보고 있는 탭, i: 가이드, q: 구간, v: 가이드 보기, L: 가이드 리스트 }
// 가이드 g = { n 이름, c 직업, a 전직, m 주력, P: PoB 코드 표(여러 구간이 같은 코드를 쓴다), sg: 구간들 }
// 구간 s = { f, t, n, st 빌드 상태, cm 코멘트, alt 부위별 추천 장비, sm 앞뒤 구간 비교용 요약 }
const gyOn = t => t in GTB || t === 'gq' || t === 'gin',
  GYM = 200,
  GYX = 16;
const GYS = [
    ['Weapon 1', '무기', 'Weapon'],
    ['Weapon 2', '보조 무기', 'Off-hand'],
    ['Helmet', '투구', 'Helmet'],
    ['Body Armour', '갑옷', 'Body Armour'],
    ['Gloves', '장갑', 'Gloves'],
    ['Boots', '장화', 'Boots'],
    ['Amulet', '목걸이', 'Amulet'],
    ['Ring 1', '반지 1', 'Ring 1'],
    ['Ring 2', '반지 2', 'Ring 2'],
    ['Belt', '허리띠', 'Belt'],
    ['Flask 1', '생명력 플라스크', 'Life Flask'],
    ['Flask 2', '마나 플라스크', 'Mana Flask'],
    ['Charm', '호신부', 'Charms'],
    ['Jewel', '주얼', 'Jewels']
  ],
  gySn = id => {
    const z = GYS.find(q => q[0] === id);
    return T(z[1], z[2]);
  };
let gyL = null,
  gyI = 0,
  gyQ = 0,
  gyU = [],
  gyUT = 0,
  gyFx = 0,
  gyTm = 0,
  gyC = null;
const gyGem = n => D.G.find(g => g.n === n),
  gySup = n => D.P.find(s => s.n === n),
  gyG = () => gyL[gyI],
  gySg = () => gyG().sg[gyQ] || gyG().sg[(gyQ = 0)],
  gyNm = z => (z.f === z.t ? `${z.f}` : `${z.f}~${z.t}`),
  gyWho = g => `${cn(g.a)}${gyGem(g.m) ? `, ${gn(gyGem(g.m))}` : ''}`,
  gyTtl = g => g.n || `${cn(g.a)}${gyGem(g.m) ? ' ' + gn(gyGem(g.m)) : ''} 레벨링`;
// 직업마다 첫 마을 전(강둑)에서 받는 스킬 젬과 시작 무기
const GST = {
    Warrior: ['Rolling Slam', 'mace1'],
    Duelist: ['Bloodied Blade', 'sword1'],
    Mercenary: ['Fragmentation Rounds', 'crossbow'],
    Ranger: ['Lightning Arrow', 'bow'],
    Huntress: ['Whirling Slash', 'spear'],
    Shadow: ['Shroud', 'dagger'],
    Monk: ['Falling Thunder', 'quarterstaff'],
    Witch: ['Unearth', 'wand'],
    Sorceress: ['Spark', 'staff'],
    Druid: ['Volcano', 'staff']
  },
  gyS1 = c => GST[c] && gyGem(GST[c][0]);
// 구간은 주력 스킬이 새로 열리는 레벨(1, 6, 14, 22, 31, 41, 52)에서 나눈다. 그 뒤는 맵핑과 엔드게임
const GSG = [
    [1, 5, '1장 시작'],
    [6, 13, '1장'],
    [14, 21, '1~2장'],
    [22, 30, '2장'],
    [31, 40, '2~3장'],
    [41, 51, '3~4장'],
    [52, 64, '4~6장'],
    [65, 89, '맵핑 시작'],
    [90, 100, '엔드게임']
  ],
  gySg0 = () => GSG.map(([f, t, n]) => ({ f, t, n, cm: {}, alt: {} }));
// 구간 첫 레벨에는 아직 못 쓰는 젬에 붙이는 표시
const lvFr = n => (GM && gyL && n > gySg().f && lvOk(n) ? ` <i class="lvf">${n}레벨부터</i>` : '');
const gyNew = () => ({ n: '', c: D.C[S.cls].n, a: S.asc, m: '', nw: 1, P: [], sg: gySg0() });
const gyDel = s => {
    for (const k of ['st', 'sm']) delete s[k];
    s.cm = {};
    s.alt = {};
  },
  gyHas = s => !!(s.st || Object.values(s.cm || {}).some(Boolean));
// 브라우저에 저장
// 가이드마다 마지막으로 내용이 바뀐 시각(ts). 내용이 그대로면 시각도 그대로 둔다
let gyHs = null;
const gyRm = new Set(),
  gySig = z => JSON.stringify({ ...z, ts: 0 }),
  gyTsf = t => {
    const d = new Date(t),
      p = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}/${p(d.getMonth() + 1)}/${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
  };
const gyStamp = () => {
  const H = new Set(),
    Z = gyL.map(g => {
      const z = gyPack(g),
        k = gySig(z);
      H.add(k);
      if (gyHs && !gyHs.has(k) && !gyRm.has(k) && !gyMt(g)) z.ts = g.ts = Date.now();
      return z;
    });
  gyHs = H;
  return Z;
};
const gyFlush = () => {
  clearTimeout(gyTm);
  gyTm = 0;
  if (!gyL) return;
  try {
    localStorage.setItem('poe2guide2', JSON.stringify({ on: GM ? S.tab : '', i: gyI, q: gyQ, v: gyV, L: gyStamp() }));
  } catch (e) {
    say('이 브라우저에 가이드를 저장하지 못했어요. 가이드 코드를 복사해 두세요.');
  }
};
const gyStore = () => {
  if (GM || gyTm) {
    clearTimeout(gyTm);
    gyTm = setTimeout(gyFlush, 250);
  }
};
addEventListener('pagehide', () => {
  if (gyTm) gyFlush();
});
function gyLoad() {
  if (gyL) return;
  let q = null;
  try {
    q = JSON.parse(localStorage.getItem('poe2guide2') || 'null');
  } catch (e) {}
  let L = (Array.isArray(q?.L) ? q.L : []).map(z => gyClean2(gyOpen(z))).filter(Boolean);
  if (!q)
    try {
      q = JSON.parse(localStorage.getItem('poe2guide') || 'null');
      L = (Array.isArray(q?.L) ? q.L : [])
        .map(gyClean)
        .filter(Boolean)
        .filter(g => g.sg.some(s => s.d || s.sk || s.as || s.ps || s.gr || s.ws))
        .map(gyConv);
    } catch (e) {
      console.warn(e);
    }
  for (const g of L) {
    if (g.nw === undefined && gyMt(g)) g.nw = 1;
    if (g.nw && !g.sg.some(gyHas)) g.sg = gySg0();
  }
  gyL = L.length ? L : [gyNew()];
  gyI = Math.min(Math.max(0, q?.i | 0), gyL.length - 1);
  gyQ = Math.min(Math.max(0, q?.q | 0), gyG().sg.length - 1);
  gyStamp();
}
// 아직 손대지 않은 빈 구간은 저장하지 않는다. gyP0: 처음 열었을 때의 모습
let gyP0 = '';
const gyNz = q =>
  JSON.stringify(
    Object.keys(q)
      .sort()
      .filter(
        k =>
          !['lang', 'tab', 'nw', 'pob'].includes(k) &&
          q[k] !== null &&
          q[k] !== undefined &&
          q[k] !== 0 &&
          !(typeof q[k] === 'object' && !Object.keys(q[k]).length)
      )
      .map(k => [k, q[k]])
  );
// 지금 S를 고른 구간에 담는다
function gyPut(quiet) {
  if (gyE || gyB || gyV || !gyL) return;
  const g = gyG(),
    s = gySg();
  if (!s.st && gyP0 && gyNz(S) === gyP0) return;
  const ix = v => {
      if (!v) return '';
      let i = g.P.indexOf(v);
      if (i < 0) i = g.P.push(v) - 1;
      return i;
    },
    q = { ...S };
  for (const k of ['lang', 'tab', 'nw']) delete q[k];
  q.pob = ix(S.pob);
  if (S.p0) q.p0 = ix(S.p0);
  else delete q.p0;
  const a = JSON.stringify(q),
    b = JSON.stringify(s.st || null);
  if (a === b) return;
  if (!quiet && Date.now() - gyUT > 400) gyPush({ k: 's', i: gyI, q: gyQ, st: s.st, v3: g.v3 });
  if (!quiet) gyUT = Date.now();
  s.st = JSON.parse(a);
  g.c = D.C[S.cls].n;
  g.a = S.asc;
  {
    const z = [...g.sg].reverse().find(z => z.st);
    if (z === s) g.m = S.nm ? '' : D.G[S.main]?.n || '';
  }
  gyStore();
}
const gyPush = z => {
    gyU.push(z);
    if (gyU.length > 30) gyU.shift();
  },
  gyAll = () => gyPush({ k: 'a', i: gyI, q: gyQ, L: JSON.stringify(gyL) });
// 구간 비교용 요약
const gyHash = t => {
  let h = 7;
  for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0;
  return h;
};
function gySum() {
  if (gyE || gyB || gyV || !gyL || !r || !gySg().st) return;
  const s = gySg(),
    gr = {},
    sp = z => [...(z.sup || []), ...(z.lin || [])].map(q => q.s.n);
  for (const e of r.E) {
    const u = WU[e.id];
    gr[e.id] = u
      ? [u.n, 0]
      : [
          e.im && e.im.rar !== 'NONE' ? e.im.base : e.base ? e.base[0] : '',
          gyHash(JSON.stringify(e.im ? e.im.lines : e.mods.map(m => m[0])))
        ];
  }
  for (let k = 1; k <= 6; k++) {
    const c = chAt(k);
    if (c) gr['Charm ' + k] = [c.u || c.b, gyHash(JSON.stringify(c.m || 0))];
  }
  const o = s.sm;
  s.sm = {
    c: S.cls + S.asc,
    at: Object.fromEntries([...nodes, ...(S.ws.gw?.[1] || [])].filter(i => E.N.get(i)?.t === 3).map(i => [i, r.at[i] ?? gpAb()])),
    ap: Object.fromEntries(r.A.order.map(i => [i, r.A.pick(i)]).filter(z => z[1] !== null && z[1] !== undefined)),
    as: [...r.A.order],
    ps: [...nodes],
    a: WS && S.ws.on ? [...WS.A] : [],
    b: WS && S.ws.on ? [...WS.B] : [],
    ...(o?.b3?.length ? { b3: o.b3 } : {}),
    sk: [
      S.nm ? ['', [], []] : [r.P.g.n, r.U.main.map(q => q.s.n), []],
      ...[...r.F, ...r.S.use].filter(z => !inPar(z) && !z.px && z.g !== r.P.g).map(z => [z.g.n, sp(z), kidsOf(z).map(k => k.n)])
    ],
    gr,
    v: Math.round(hX()?.a.dps || 0),
    pb: anMy().filter(z => z.l === 2).length
  };
  if (S.hand)
    gyFlow(
      gyQ,
      o ||
        gyG()
          .sg.slice(0, gyQ)
          .reverse()
          .find(z => z.sm)?.sm ||
        null,
      s.sm
    );
  gyStore();
}
// 앞 구간에서 찍거나 뺀 전직, 패시브를 직접 작성한 뒤 구간들에도 똑같이 반영한다. 뒤 구간에서 따로 고친 것은 건드리지 않는다
function gyFlow(i, o, n) {
  if (o && o.c && o.c !== n.c) return;
  const df = k => {
      const a = o?.[k] || [],
        b = n[k],
        A = new Set(a),
        B = new Set(b);
      return [b.filter(x => !A.has(x)), new Set(a.filter(x => !B.has(x)))];
    },
    D9 = { as: df('as'), ps: df('ps'), a: df('a'), b: df('b') },
    at = o && !o.at ? [] : Object.keys(n.at).filter(k => (o?.at || {})[k] !== n.at[k]),
    PL = plOn(),
    ap = o && !o.ap ? [] : Object.keys(n.ap).filter(k => (o?.ap || {})[k] !== n.ap[k]);
  if (PL) {
    D9.ps = D9.a = D9.b = [[], new Set()];
    at.length = 0;
  }
  if (!Object.values(D9).some(z => z[0].length || z[1].size) && !at.length && !ap.length) return;
  const mg = (L, [add, del], od) => {
    const s = new Set([...L.filter(x => !del.has(x)), ...add]),
      h = od.filter(x => s.has(x)),
      H = new Set(h);
    return [...h, ...[...s].filter(x => !H.has(x))];
  };
  for (const s of gyG().sg.slice(i + 1)) {
    const st = s.st;
    if (!st || !st.hand || st.cls !== S.cls) continue;
    const m = s.sm || (s.sm = { as: [], ps: [], a: [], b: [], sk: [], gr: {}, v: 0 });
    if (!PL) {
      let ps = mg(m.ps, D9.ps, n.ps),
        a = mg(m.a, D9.a, n.a),
        b = mg(m.b, D9.b, n.b);
      const ex = new Set(ps);
      a = a.filter(x => ex.has(x));
      const A = new Set(a),
        C = ps.filter(x => !A.has(x)),
        Cs = new Set(C);
      b = b.filter(x => !Cs.has(x));
      {
        const k = gpReach(C, r.T.start),
          k1 = gpReach([...C, ...a], r.T.start),
          k2 = gpReach([...C, ...b], r.T.start);
        ps = ps.filter(x => (A.has(x) ? k1.has(x) : k.has(x)));
        a = a.filter(x => k1.has(x));
        b = b.filter(x => k2.has(x));
      }
      {
        const mx = lvP(st.lv),
          keep = new Set(n.ps);
        while (ps.length > mx) {
          const x = ps.findLast(x => !keep.has(x));
          if (x === undefined) break;
          ps = ps.filter(q => q !== x);
          a = a.filter(q => q !== x);
          const k1 = gpReach(ps, r.T.start);
          ps = ps.filter(q => k1.has(q));
          a = a.filter(q => k1.has(q));
        }
      }
      st.gp = { ...st.gp, n: ps, at: { ...st.gp?.at, ...Object.fromEntries(at.map(k => [k, n.at[k]])) } };
      Object.assign(m, { ps, a, b, at: { ...m.at, ...st.gp.at } });
      if (a.length || b.length || st.ws?.gw) st.ws = { ...(st.ws?.on ? st.ws : gyClone(S.ws)), gw: [a, b] };
    }
    if (st.asc === S.asc) {
      let L = aLink(mg(m.as, D9.as, n.as));
      while (L.length && aCost(L) > aMaxL(st.lv)) L = aLink(L.slice(0, -1));
      st.aa = m.as = L;
      st.ap = { ...st.ap, ...Object.fromEntries(ap.map(k => [k, n.ap[k]])) };
      m.c = n.c;
      m.ap = { ...m.ap, ...st.ap };
    }
  }
}
// 빈 구간이 앞 구간에서 이어받는 것: 전직, 패시브, 무기 세트 전용 패시브
const gyIn = p => {
  const m = p?.sm,
    x = plOn() && gyG().sg[0].pl ? plIn(gyQ) : null;
  if (!m) return x || {};
  if (x) return { ...x, gp: { n: x.gp.n, at: { ...p.st.gp?.at, ...x.gp.at } }, aa: [...m.as], ap: { ...p.st.ap, ...m.ap } };
  const at = { ...p.st.gp?.at, ...m.at },
    w = m.a?.length || m.b?.length;
  return {
    v3: gyG().v3 || 0,
    ...(p.st.w3?.on ? { w3: { ...gyClone(p.st.w3), im: 0, u: undefined, r: undefined } } : {}),
    gp: { n: [...m.ps], at },
    aa: [...m.as],
    ap: { ...p.st.ap, ...m.ap },
    ...(w ? { ws: { ...gyClone(p.st.ws || { on: 1 }), im: 0, u: undefined, r: undefined, gw: [[...m.a], [...m.b]] } } : {})
  };
};
const gyPrev = () => {
  for (let j = gyQ - 1; j >= 0; j--) if (gyG().sg[j].sm) return gyG().sg[j].sm;
  return null;
};
const gyST = { a: ['추가', 'pl'], c: ['변경', 'c'], x: ['교체', 'c'], k: ['유지', 'k'] },
  gyTag = k => (gyST[k] ? ` <span class="gy-st ${gyST[k][1]}">${gyST[k][0]}</span>` : '');
// 고정: 자동으로 짠 빌드가 나중에 달라지지 않게 노드, 전직, 스킬을 적어 둔다
function gyFz() {
  S.gp = { n: [...nodes], at: Object.fromEntries(nodes.filter(i => E.N.get(i).t === 3).map(i => [i, r.at[i] ?? 0])) };
  S.aa = [...r.A.order];
  if (!S.gm) S.gm = r.U.main.map(q => q.s.n);
  S.only = [...r.F, ...r.S.use].filter(z => !inPar(z) && !z.px).map(z => z.g.n);
}
const gyTrim = (L, m) => {
  const on = new Set(L),
    O = [],
    seen = new Set([r.T.start]),
    q = [r.T.start];
  while (q.length && O.length < m)
    for (const v of E.N.get(q.shift()).a)
      if (on.has(v) && !seen.has(v)) {
        seen.add(v);
        O.push(v);
        q.push(v);
      }
  return O.slice(0, m);
};
// 구간 끝 레벨을 낮추면 그 레벨에 못 쓰는 것을 뺀다. 뺀 것을 알려 주는 글을 돌려준다
const gyNn = l => l.replace(/\([\d.]+-[\d.]+\)|[\d.]+/g, '#').replace('Slots', 'Slot');
function gyCap() {
  if (IM) return '';
  const O = [],
    G = n => {
      const g = gyGem(n);
      return !g || lvOk(gemLv(g));
    },
    P = n => {
      const s = gySup(n);
      return !s || lvOk(gsLv(s));
    },
    f = (L, ok, nm) => (Array.isArray(L) ? L.filter(n => ok(n) || (O.push(nm(n)), 0)) : L),
    gN = n => gn(gyGem(n)),
    sN = n => gn(gySup(n));
  if (!S.nm && !lvOk(gemLv(D.G[S.main]))) {
    O.push(gn(D.G[S.main]));
    const g = gyS1(D.C[S.cls].n);
    if (g) {
      S.main = D.G.indexOf(g);
      S.weapon = GST[D.C[S.cls].n][1];
      S.gm = [];
    }
  }
  S.only = f(S.only, G, gN);
  S.ak = f(S.ak, G, gN);
  S.gm = f(S.gm, P, sN);
  for (const [k, ok, nm] of [
    ['gs', P, sN],
    ['mg', G, gN]
  ])
    if (S[k])
      S[k] = Object.fromEntries(
        Object.entries(S[k])
          .filter(z => G(z[0]))
          .map(([n, L]) => [n, f(L, ok, nm)])
      );
  if (S.uw)
    S.uw = Object.fromEntries(
      Object.entries(S.uw).filter(([, n]) => {
        const u = mU(n);
        return !u || lvOk(u.l) || (O.push(gn(u)), 0);
      })
    );
  if (S.ri && KOI)
    S.ri = Object.fromEntries(
      Object.entries(S.ri).map(([id, z]) => {
        const hi =
          z.on &&
          (!lvOk(KOI.B[z.b]?.[2]) ||
            (AF?.B[z.b] &&
              grpL(
                affs(z.b),
                z.l.filter((l, i) => !(i < (AF.I[z.b] || []).length && gyNn(AF.I[z.b][i]) === gyNn(l))).map(l => ({ l })),
                z.b
              ).some(c => c.G.some(({ hit: h }) => h && h.v && !lvOk(h.t[0])))));
        if (hi) O.push(T(KOI.B[z.b]?.[0], z.b));
        return [id, hi ? { ...z, on: 0 } : z];
      })
    );
  if (S.rn && RNS)
    S.rn = Object.fromEntries(
      Object.entries(S.rn).map(([id, L]) => [
        id,
        f(
          L,
          n => {
            const z = RNS.get(n);
            return !z || lvOk(Math.min(...z[2].map(e => e[2])));
          },
          n => T(RNS.get(n)[1], n)
        )
      ])
    );
  if (S.ch)
    S.ch = Object.fromEntries(
      Object.entries(S.ch).map(([k, c]) => {
        if (!c || c.im) return [k, c];
        const n = c.u ? chU(c.u)?.l : chLv(c);
        return lvOk(n) ? [k, c] : (O.push(chNm(c)), [k, 0]);
      })
    );
  if (S.fl && ITM)
    S.fl = Object.fromEntries(Object.entries(S.fl).map(([k, c]) => (!c || c.im || lvOk(flRq(c)) ? [k, c] : (O.push(flNm(c)), [k, 0]))));
  {
    const m = lvP(S.lv),
      n = S.gp?.n;
    if (n && n.length > m && !plOn()) {
      S.gp = { ...S.gp, n: gyTrim(n, m) };
      if (S.ws?.gw) S.ws = { ...S.ws, gw: [[], []] };
      O.push(`패시브 ${n.length - m}점`);
    }
  }
  return O.length
    ? `${S.lv}레벨에 못 쓰는 것을 뺐어요: ${[...new Set(O)].slice(0, 6).join(', ')}${O.length > 6 ? ' 외' : ''}. 되돌리기로 살릴 수 있어요.`
    : '';
}
// 구간 레벨에 맞춘다
function gyFit() {
  if (gyFx || gyE || gyB || !GM || !r) return;
  const t = gySg().t,
    l0 = S.lv;
  if (S.gy && l0 === t) return;
  gyFx = 1;
  try {
    if (S.gy) {
      S.lv = t;
      const c = t < l0 ? gyCap() : '';
      gyUT = Date.now();
      gen(1);
      if (c) setTimeout(() => say(c), 0);
    } else if (IM) {
      const m = lvP(t),
        av = lvW(t);
      if (t < l0) {
        if (nodes.length > m) ES().nx = gyTrim(nodes, m);
        if (WS && Math.max(WS.A.length, WS.B.length) > av) S.ws = { ...S.ws, gw: [[], []] };
      }
      S.lv = t;
      S.aa = [...r.A.order];
      S.gy = 1;
      gen(1);
      S.aa = [...r.A.order];
    } else {
      S.lv = t;
      gen(1);
      gyFz();
      if (WS && S.ws.on) S.ws = { ...S.ws, gw: [[...WS.A], [...WS.B]] };
      S.gy = 1;
      gen(1);
    }
  } finally {
    gyFx = 0;
  }
  lvSet();
  gyPut(1);
  gySum();
}
function gyReady() {
  if (!GM) return;
  gyB = 0;
  gyLoad();
  if (!gyV) {
    mine = false;
    $('mine').classList.remove('on');
    $('mine').setAttribute('aria-pressed', false);
  }
  if (gyE) {
    gyOpenSeg();
    return;
  }
  gyFit();
  gyPut(1);
  gySum();
  guide();
}
// 상태 하나를 화면에 올린다
async function gyState(q0) {
  const lang = S.lang,
    tab = S.tab,
    M = IM && q0.pob && S.pob === q0.pob && S.p0 === q0.p0 ? [IM, PK] : null,
    bz = $('bz');
  gyB = 1;
  bz.hidden = false;
  document.body.classList.add('busy');
  await new Promise(f => requestAnimationFrame(() => setTimeout(f, 0)));
  try {
    for (const k in S) delete S[k];
    Object.assign(S, JSON.parse(S0), q0, { lang, tab });
    HS = [];
    RB = null;
    gsel = asel = uop = sel = null;
    part = null;
    stg = -1;
    rv = 0;
    FQ = '';
    $('tfq').value = '';
    GU.sel = '';
    GU.slot = -1;
    GU.pend = '';
    if (S.nw) {
      IM = null;
      form();
      return;
    }
    if (M) {
      [IM, PK] = M;
      form();
      gen(1);
    } else {
      IM = null;
      PK = null;
      await Promise.all([loadRF().catch(() => {}), loadJD().catch(() => {}), loadKO().catch(() => {}), GM ? loadAF().catch(() => {}) : 0]);
      if (Object.keys(S.rn || {}).length) await loadRN().catch(() => {});
      if (Object.keys(S.iv || {}).length) await loadUR();
      if (S.pob) {
        await loadPob(S.pob, 1);
        form();
      } else {
        form();
        gen(1);
      }
    }
  } finally {
    gyB = 0;
    bz.hidden = true;
    document.body.classList.remove('busy');
  }
}
const gyBase = () => {
  try {
    return { ...JSON.parse(S0), ...JSON.parse(localStorage.getItem('poe2gen') || '{}') }; // 언어만 저장돼 있을 수도 있다
  } catch (e) {
    return JSON.parse(S0);
  }
};
async function gyOpenSeg() {
  const s = gySg();
  if (gyG().nw) gyV = 0;
  gyE = gyG().nw || (!s.st && gyV) ? 1 : 0;
  gyP0 = '';
  if (s.st) {
    try {
      await gyState(gyRaw(gyG(), s.st));
    } catch (e) {
      console.error(e);
      say('이 구간의 빌드를 열지 못했어요. 되돌리기를 누르거나 다시 만드세요.');
    }
    gyFit();
    gySum();
  } else {
    const g = gyG();
    const p = g.sg
        .slice(0, gyQ)
        .reverse()
        .find(z => z.st),
      t = p?.st,
      q = p
        ? [t.cls, t.asc, t.main, s.t, { weapon: t.weapon, du: t.du, nm: t.nm, ...gyIn(p) }]
        : [
            D.C.findIndex(c => c.n === g.c),
            g.a,
            ...((g.m && g.nw !== 0) || !gyS1(g.c)
              ? [D.G.findIndex(q => q.n === g.m), s.t, g.m ? {} : { nm: 1 }]
              : [D.G.indexOf(gyS1(g.c)), s.t, { weapon: GST[g.c][1] }])
          ];
    await gyState(gyHand(...q));
    gyP0 = gyNz(S);
  }
  gyStore();
  tabs();
}
// 직접 작성: 아무것도 안 찍고, 안 낀 빌드
const gyHand = (cls, asc, main, lv, x) => ({
  ...JSON.parse(S0),
  cls,
  asc,
  main: main >= 0 && E.isMain(D.G[main]) ? main : D.G.findIndex(z => z.n === DEF[D.C[cls].n]),
  lv,
  hand: 1,
  gy: 1,
  uni: 2,
  uw: {},
  gp: { n: [], at: {} },
  aa: [],
  only: [],
  gm: [],
  ...x
});
function applyHand() {
  if (IM || !S.hand) return;
  const sw = r.E.swap;
  r.hand9 = 1;
  r.E = r.E.map(s => ({
    ...s,
    base: ['', '', 0],
    mods: [],
    m0: undefined,
    rec: { base: s.base, mods: s.m0 || s.mods },
    im: { rar: 'NONE', lines: [], tr: [], u: null, ty: '', qual: 0 }
  }));
  r.E.swap = sw;
}
// 가이드에서 위쪽 직업, 전직, 주력 스킬, 무기를 바꿀 때: 바뀐 것과 상관없는 내용은 그대로 둔다
function gyGen(k) {
  const has = t => k.split(' ').includes(t);
  if (!GM) {
    gen();
    return;
  }
  const n0 = S.nm;
  if (has('skl')) delete S.nm;
  if (!S.nm && !gyG().sg.some(z => z !== gySg() && z.st)) gyG().m = D.G[S.main]?.n || '';
  if (!S.nm && (has('skl') || has('cls'))) gyG().tm = D.G[S.main]?.n || '';
  if (IM) {
    gen();
    say('불러온 캐릭터와 달라져서 이 구간을 추천 빌드로 다시 채웠어요. 되돌리기로 살릴 수 있어요.');
    return;
  }
  const h = S.hand;
  if (has('cls')) {
    if (h) {
      const q = gyHand(S.cls, S.asc, S.main, S.lv, { style: S.style, weapon: S.weapon, ...(S.nm ? { nm: 1 } : {}) });
      delete q.lang;
      delete q.tab;
      Object.assign(S, q);
      S.ed = {};
      for (const f of ['ri', 'rn', 'iv', 'sn', 'fg', 'jw', 'gs', 'mg', 'gq', 'ap', 'at', 'xu', 'os']) S[f] = {};
      S.tb = null;
      S.ak = [];
      S.dk = [];
      S.ch = null;
      S.fl = null;
      S.jx = [];
      S.sj = null;
      S.mt = {};
      S.tt = {};
      gen(1);
      form();
    } else gen();
    return;
  }
  if (has('asc')) {
    S.aa = h ? [] : null;
    S.ap = {};
  }
  if (has('skl')) {
    const n = D.G[S.main].n;
    S.gm = h ? [] : null;
    S.only = (S.only || []).filter(z => z !== n);
    S.ak = (S.ak || []).filter(z => z !== n);
  }
  if (has('wep') || (has('skl') && !(n0 && S.weapon === r.P.weapon && S.ri?.['Weapon 1']?.on)))
    for (const f of ['uw', 'ri', 'rn', 'iv', 'sn', 'fg'])
      if (S[f]) {
        S[f] = { ...S[f] };
        delete S[f]['Weapon 1'];
        delete S[f]['Weapon 2'];
      }
  gen(1);
  if (!h) {
    if (has('asc')) S.aa = [...r.A.order];
    if (has('skl')) S.gm = r.U.main.map(q => q.s.n);
    gyPut(1);
  }
  gySum();
  if (n0 && !S.nm) gyNmOut();
}
// 주력 스킬을 처음 정하면, 주력 스킬 없이 적어 둔 뒤 구간에도 넣는다
function gyNmOut() {
  const g = gyG(),
    n = D.G[S.main]?.n;
  for (const z of g.sg.slice(gyQ + 1)) {
    if (!z.st?.nm) break;
    delete z.st.nm;
    Object.assign(z.st, { main: S.main, weapon: S.weapon, du: S.du, gm: [] });
    if (z.sm?.sk?.[0]?.[0] === '') z.sm.sk[0] = [n, [], []];
    g.m = n;
  }
  gyStore();
}
// 메뉴 이동. 가이드 탭으로 가면 구간 빌드를, 빌드 탭으로 가면 원래 빌드를 올린다
async function tabGo(v) {
  if (gyB) return;
  const g = GTB[v] || (v === 'gin' && v);
  if (GM ? ['gin', 'gq', 'help', 'news'].includes(v) : !g) {
    S.tab = v;
    if (GM) {
      gyStore();
    } else save();
    tabs();
    return;
  }
  if (g) {
    S.tab = g;
    if (GM) {
      gyStore();
      tabs();
      return;
    }
    S.tab = curT();
    {
      const t = S.tab;
      S.tab = 'dps';
      save();
      S.tab = t;
    }
    GM = 1;
    gyLoad();
    if (!gyV) {
      mine = false;
      $('mine').classList.remove('on');
      $('mine').setAttribute('aria-pressed', false);
    }
    await gyOpenSeg();
    return;
  }
  gyFlush();
  GM = 0;
  gyE = 0;
  mine = true;
  $('mine').classList.add('on');
  $('mine').setAttribute('aria-pressed', true);
  S.tab = v;
  tabs();
  const b = gyBase();
  try {
    await gyState(b);
  } catch (e) {
    console.error(e);
  }
  S.tab = v;
  save();
  gyFlush();
  tabs();
}
// ---- 패시브: 노드를 공용, 세트 1만, 세트 2만으로 찍는다 (S.gp.n 찍은 노드, S.gp.at 능력치, S.ws.gw 세트 전용)
const gpReach = (L, st) => {
  const on = new Set(L),
    k = new Set([st]),
    q = [st];
  while (q.length)
    for (const v of E.N.get(q.pop()).a)
      if (on.has(v) && !k.has(v)) {
        k.add(v);
        q.push(v);
      }
  return k;
};
const gpAb = () => r.P.g.r.indexOf(Math.max(...r.P.g.r));
function applyGp() {
  const p = S.gp;
  if (!p) return;
  if (p.n && !IM) {
    const k = gpReach(
      p.n.filter(i => E.N.has(i)),
      r.T.start
    );
    r.T = { ...r.T, order: p.n.filter(i => k.has(i)) };
  }
  r.at = { ...r.at };
  r.cnt = [0, 0, 0];
  for (const i of [...r.T.order, ...(S.ws.gw?.[1] || [])])
    if (E.N.get(i)?.t === 3) {
      const v = p.at?.[i];
      r.at[i] = v === 0 || v === 1 || v === 2 ? v : (r.at[i] ?? gpAb());
    }
  for (const i of r.T.order) if (E.N.get(i).t === 3) r.cnt[r.at[i]]++;
}
const gpNow = () => {
    if (plE()) return plNow();
    const on = new Set(nodes),
      g = S.ws.gw || (WS && S.ws.on ? [WS.A, WS.B] : [[], []]),
      a = new Set(g[0].filter(i => on.has(i)));
    return { C: nodes.filter(i => !a.has(i)), A: [...a], B: [...g[1]] };
  },
  gpOf = id => {
    const { C, A, B } = gpNow();
    return C.includes(id) ? 3 : A.includes(id) ? 1 : B.includes(id) ? 2 : 0;
  };
function gpPath(id, base, only) {
  const S9 = new Set([r.T.start, ...base]),
    pv = new Map([...S9].map(i => [i, 0])),
    q = [...S9];
  while (q.length) {
    const u = q.shift();
    if (u === id) {
      const o = [];
      for (let v = id; !S9.has(v); v = pv.get(v)) o.unshift(v);
      return o;
    }
    for (const v of E.N.get(u).a)
      if (!pv.has(v) && E.N.has(v) && E.N.get(v).t !== 5 && !E.N.get(v).hid && (!only || only.has(v))) {
        pv.set(v, u);
        q.push(v);
      }
  }
  return null;
}
function gpSet(id, w) {
  const b0 = gpNow();
  let { C, A, B } = b0;
  const st = r.T.start,
    cut = (L, P) => {
      const s = new Set(P);
      return L.filter(i => !s.has(i));
    },
    was = gpOf(id);
  if (w === 0) {
    C = cut(C, [id]);
    A = cut(A, [id]);
    B = cut(B, [id]);
  } else if (w === 3) {
    const p = gpPath(id, C, new Set([...A, ...B])) || gpPath(id, C);
    if (!p) return;
    C = [...C, ...p];
    A = cut(A, p);
    B = cut(B, p);
  } else {
    if (was === 3) {
      const k = gpReach(cut(C, [id]), st),
        out = C.filter(i => !k.has(i));
      C = C.filter(i => k.has(i));
      if (w === 1) A = [...A, ...out];
      else B = [...B, ...out];
    } else {
      const p = gpPath(id, [...C, ...(w === 1 ? A : B)]);
      if (!p) return;
      const O = w === 1 ? B : A,
        k = gpReach([...C, ...cut(O, [id])], st),
        mv = was ? O.filter(i => !k.has(i)) : [],
        N = [...new Set([...(w === 1 ? A : B), ...p, ...mv])];
      if (w === 1) {
        A = N;
        B = cut(B, mv);
      } else {
        B = N;
        A = cut(A, mv);
      }
    }
  }
  {
    const k = gpReach(C, st);
    C = C.filter(i => k.has(i));
  }
  {
    const k = gpReach([...C, ...A], st);
    A = A.filter(i => k.has(i));
  }
  {
    const k = gpReach([...C, ...B], st);
    B = B.filter(i => k.has(i));
  }
  if (!IM && w) {
    const u = z => z.C.length + Math.max(z.A.length, z.B.length),
      n = u({ C, A, B }),
      Lm = plE() ? plR().t : S.lv,
      m = lvP(Lm),
      av = lvW(Lm),
      ab = Math.max(A.length, B.length);
    if (plE() && ((n > m && n > u(b0)) || (ab > av && ab > Math.max(b0.A.length, b0.B.length)))) {
      say(
        ab > av
          ? `이 단계에서 얻는 무기 세트 포인트는 ${av}점이에요.`
          : `이 단계의 포인트 ${m}점보다 ${n - m}점 많아요. 다른 노드를 먼저 빼거나 단계를 나누세요.`
      );
      return;
    }
    if (n > m && n > u(b0)) {
      say(`${S.lv}레벨까지 얻는 패시브는 ${m}점이에요. ${n - m}점 모자라요. 다른 노드를 빼거나 다음 구간에서 찍으세요.`);
      return;
    }
    if (ab > av && ab > Math.max(b0.A.length, b0.B.length)) {
      say(`${S.lv}레벨까지 얻는 무기 세트 포인트는 ${av}점이에요.`);
      return;
    }
  }
  nbPut('p', { C: b0.C, A: b0.A, B: b0.B }, { C, A, B });
  gpCom(C, A, B);
  if (w === 1 || w === 2) tset = w;
}
function gpCom(C, A, B) {
  if (plE()) return plCommit(C, A, B);
  const on = new Set([...C, ...A]),
    old = nodes.filter(i => on.has(i)),
    o1 = new Set(old);
  nodes = [...old, ...[...C, ...A].filter(i => !o1.has(i))];
  S.ws = { ...S.ws, gw: [A, B], ...(A.length || B.length ? { on: 1 } : {}) };
  gpDone();
}
function gpDone() {
  if (IM) ES().nx = [...nodes];
  else S.gp = { ...S.gp, n: [...nodes] };
  if (!S.gp) S.gp = { at: {} };
  r.T = { ...r.T, order: [...nodes] };
  applyGp();
  save();
  shown = 1e9;
  draw1();
  if (S.ws.gw && (S.ws.gw[0].length || S.ws.gw[1].length) && !WS)
    say('이 구간에는 세트 2로 쓸 스킬이 없어요. 스킬 화면의 무기 세트에서 세트 2 스킬을 먼저 고르세요.');
  if (sel) tip(E.N.get(sel));
  paint();
}
// 트리에서 노드를 누르면 바로 찍는다. gpM: 3 공용, 1 세트 1만, 2 세트 2만, 0 설명만 보기
let gpM = 3;
const gpAt = (L, v) => {
  if (plE()) return plAtt(L, v);
  S.gp = { ...S.gp, at: { ...S.gp?.at, ...Object.fromEntries(L.map(i => [i, v])) } };
  gpDone();
};
// ---- 부위별 추천 장비: 지금 낀 것을 목록에 담아 두고, 눌러서 다시 껴 본다
const AK9 = ['uw', 'xu', 'ri', 'rn', 'iv', 'sn', 'fg'],
  altO = id => {
    const o = {};
    for (const k of AK9) if (k !== 'uw' && S[k]?.[id] !== undefined) o[k] = S[k][id];
    if (WU[id]) o.uw = WU[id].n;
    if (S.ed?.rr?.[id]) o.rr = 1;
    return JSON.parse(JSON.stringify(o));
  },
  altKy = o => {
    const q = { ...o };
    delete q.xu;
    return JSON.stringify(
      Object.keys(q)
        .sort()
        .map(k => [k, q[k]])
    );
  };
const altNw = s => {
  const w = WU[s.id];
  return {
    o: altO(s.id),
    k: w ? [w.k || w.n, w.n] : s.im && s.im.rar !== 'NONE' ? [s.im.bk || s.im.base, s.im.base] : s.base ? [s.base[1], s.base[0]] : ['', ''],
    q: rqS(s, w || null),
    v: Math.round(hX()?.a.dps || 0),
    rs: RSV ? RSV[0].v.map((v, i) => (i === 3 && RSV[0].imm ? 'x' : v)) : null,
    d: ''
  };
};
function altGo(id, o) {
  (o.ri && gW(id) ? f => wpGo(id, o.ri.b, f) : rbGo)(() => {
    const m = {};
    for (const k in WU) if (k !== id) m[k] = WU[k].n;
    if (o.uw) m[id] = o.uw;
    S.uni = 2;
    S.uw = m;
    for (const k of AK9) {
      if (k === 'uw') continue;
      const q = { ...S[k] };
      if (o[k] === undefined) delete q[id];
      else q[id] = o[k];
      S[k] = q;
    }
    if (IM) {
      const q = { ...S.ed?.rr };
      if (o.rr) q[id] = 1;
      else delete q[id];
      ES().rr = q;
    }
  });
}
// 담아 둔 장비를 끼지 않고 카드로 그린다: 그 부위 하나만 잠깐 바꿔 만들고 되돌린다
let gRs = -1;
function altCard(id, o, c = { noPin: 1 }) {
  const s0 = r.E.find(s => s.id === id),
    k = o.ri && gW(id) ? KOI.B[o.ri.b]?.[1] : '',
    b0 = s0.og || s0,
    b = k && k !== b0.key ? { ...wpFk(id, wpKey(k)), uni: [], use: [] } : b0,
    E0 = r.E,
    W0 = WU,
    S9 = AK9.map(q => [q, S[q]]);
  try {
    for (const q of AK9) {
      S[q] = { ...S[q] };
      if (o[q] === undefined) delete S[q][id];
      else S[q][id] = o[q];
    }
    WU = { ...WU };
    delete WU[id];
    const u = o.uw && D.U.find(q => q.n === o.uw && !q.alt);
    if (u) WU[id] = u;
    r.E = Object.assign([b], { swap: E0.swap });
    applyRare();
    applyVal();
    applyForge();
    applyRune();
    return gCard(id, gIt(id, r.E.find(s => s.id === id)), c);
  } finally {
    for (const [q, v] of S9) S[q] = v;
    r.E = E0;
    WU = W0;
  }
}
const altN = z => T(z.k[0], z.k[1]) || '비어 있음',
  altC = (id, z) => altCard(id, z.o, z.o.uw ? {} : { trx: trxK(id) });
// 추천 장비함 창: 담은 순서대로 번호를 붙이고, 줄을 누르면 오른쪽에 그 아이템이 나온다
function altBox(s) {
  const L = gySg().alt?.[s.id] || [],
    now = altKy(altO(s.id)),
    i0 = L.findIndex(z => altKy(z.o) === now),
    id = esc(s.id);
  if (!L[gRs]) gRs = Math.max(0, i0);
  return wnF('추천 장비함', L.length ? altN(L[gRs]) : gKn(gk), {
    b: gyV ? '' : `<button class="btn" id="grx" data-gal="rm" data-s="${id}" data-i="${gRs}"${L.length ? '' : ' disabled'}>삭제</button>`,
    m:
      wnHd('추천 장비함', L.length ? `저장한 순서 ${L.length}개` : '', L.length ? '번호순' : '') +
      wnL(
        L.map((z, i) =>
          wnR({
            im: gTh(z.k[1], z.q),
            t: `<span class="gr-n">${i + 1}&nbsp; ${esc(altN(z))}</span>${i === i0 ? wOn : ''}`,
            s: gyV
              ? z.d
                ? gyTx(z.d)
                : ''
              : gyEdH(`data-one="1" data-ald="${id}" data-i="${i}" aria-label="추천 장비 설명"`, z.d, '언제 쓰는지, 무엇을 챙길지 쓰세요 (@를 치면 스킬 목록)'),
            b: `${i === i0 ? '' : `<button class="btn on" data-gal="on" data-s="${id}" data-i="${i}">착용</button>`}${gyV ? '' : `<button class="btn" data-gal="rm" data-s="${id}" data-i="${i}">삭제</button>`}`,
            at: ` data-gal="see" data-s="${id}" data-i="${i}"`,
            c: i === gRs ? 'on' : ''
          })
        ).join('') || '<p class="dim">아직 담은 장비가 없어요.</p>'
      ),
    r: L.length ? altC(s.id, L[gRs]) : ''
  });
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-gal]');
  if (!b || !GM || gyE) return;
  const d = b.dataset,
    s = gySg(),
    L = [...(s.alt?.[d.s] || [])],
    i = +d.i,
    sv = () => {
      gyAll();
      s.alt = { ...s.alt, [d.s]: L };
      gyStore();
      const y = $('t-gear').scrollTop;
      gear();
      $('t-gear').scrollTop = y;
    };
  if (d.gal === 'see') {
    gRs = i;
    for (const [n, e] of [...b.parentNode.children].entries()) e.classList.toggle('on', n === i);
    $('gvpv').innerHTML = altC(d.s, L[i]);
    if ($('grx')) $('grx').dataset.i = i;
    b.closest('.M').querySelector('.sm-n').textContent = altN(L[i]);
    return;
  }
  if (d.gal === 'on') {
    altGo(d.s, L[i].o);
    return;
  }
  if (d.gal === 'add') {
    gmn = 0;
    const e0 = r.E.find(z => z.id === d.s);
    if (!e0 || L.length >= 8) {
      say('추천 장비함에는 부위마다 8개까지 넣을 수 있어요.');
      return;
    }
    gyAll();
    if (L.some(z => altKy(z.o) === altKy(altO(d.s)))) {
      say('이미 추천 장비함에 있어요.');
      gear();
      return;
    }
    L.push(altNw(e0));
    s.alt = { ...s.alt, [d.s]: L };
    gyStore();
    const y = $('t-gear').scrollTop;
    gear();
    $('t-gear').scrollTop = y;
    say(`[${gKn(d.s)}] 추천 장비함에 담았어요.`);
    return;
  }
  const N = [...L];
  if (d.gal === 'rm') {
    N.splice(i, 1);
    gRs = -1;
  }
  L.splice(0, 99, ...N);
  sv();
});
// ---- 코멘트
const gyFm = t => {
  if (!t || !t.trim()) return '';
  let u = 0,
    o = '';
  for (const l of t.split('\n')) {
    const m = l.match(/^\s*[-•]\s+(.*)/),
      h4 = l.match(/^\s*▶\s*(.+)/);
    if (h4) {
      if (u) {
        o += '</ul>';
        u = 0;
      }
      o += `<h4>${gyTx(h4[1])}</h4>`;
      continue;
    }
    if (m && !u) {
      o += '<ul>';
      u = 1;
    }
    if (!m && u) {
      o += '</ul>';
      u = 0;
    }
    o += m ? `<li>${gyTx(m[1])}</li>` : l.trim() ? `<p>${gyTx(l)}</p>` : '';
  }
  return `<div class="gy-fm">${o}${u ? '</ul>' : ''}</div>`;
};
const cmS = k => (plE() && (k === 'tree' || k.startsWith('n:')) ? gyG().sg[plK()] : gySg()),
  gyCm = (k, t, ph) => {
    const v = cmS(k).cm?.[k] || '';
    return gyV
      ? v.trim()
        ? `<div class="gy-cm"><b>${t}</b>${gyFm(v)}</div>`
        : ''
      : `<div class="gy-cm"><b>${t}</b>${gyEdH(`data-cm="${esc(k)}" aria-label="${esc(t)}"`, v, `${ph || '여기에 코멘트를 쓰세요'} (@를 치면 스킬 목록)`)}</div>`;
  };
let gyF = null;
const gyMark = e => {
  const t = e.target.closest?.('[data-cm]') || e.target;
  if (t?.dataset?.cm) gyF = { k: t.dataset.cm, a: t.selectionStart, b: t.selectionEnd, t: Date.now() };
  else if (e.type === 'focusin' || e.type === 'pointerdown') gyF = null;
};
for (const t of ['focusin', 'keyup', 'input', 'pointerdown', 'pointerup']) document.addEventListener(t, gyMark);
// 다시 그려도 쓰던 자리를 지킨다
const gyBack = () => {
  if (!gyF || (document.activeElement && document.activeElement !== document.body)) return;
  const t = document.querySelector(`#t-${S.tab} [data-cm="${CSS.escape(gyF.k)}"]`);
  if (t) {
    const { a, b } = gyF;
    t.focus({ preventScroll: true });
    t.setSelectionRange(a, b);
  }
};
document.addEventListener('input', e => {
  const t = e.target,
    d = t.dataset || {};
  if (!GM) return;
  if (d.it) {
    const g = gyG();
    g.it = { ...g.it, [d.it]: t.value };
    gyStore();
  } else if (d.cm) {
    const s = cmS(d.cm);
    s.cm = { ...s.cm, [d.cm]: t.value };
    gyStore();
  } else if (d.ald) {
    const z = gySg().alt?.[d.ald]?.[+d.i];
    if (z) {
      z.d = t.value;
      gyStore();
    }
  } else if (d.gf === 'n') {
    gyG().n = t.value;
    gyStore();
  } else if (d.gf === 'sn') {
    gySg().n = t.value;
    const b = document.querySelector(`[data-gd="seg"][data-v="${gyQ}"] small`);
    if (b) b.textContent = (t.value ? `${t.value}, ` : '') + gyNm(gySg());
    gyStore();
  }
});
// ---- 빌드 구성 화면에 얹기
const gyIns = (el, h, w = 'afterend') => {
    if (el && h) el.insertAdjacentHTML(w, h);
  },
  gyOut = (L, f) => (L.length ? `<p class="gy-out"><b>앞 구간에서 뺀 것</b> ${L.map(f).map(esc).join(', ')}</p>` : '');
const gyDeco = {
  asc() {
    const R = $('t-asc').querySelector('.asl');
    if (!R) return;
    const p = gyPrev(),
      P = new Set(p?.as || []);
    gyIns(R.querySelector('p.dim'), `<div id="asTc">${asBtn()}</div>`);
    for (const li of R.querySelectorAll('.ord>li')) {
      const id = +li.querySelector('[data-a]').dataset.a;
      if (p) gyIns(li.querySelector('.gr>b'), gyTag(P.has(id) ? 'k' : 'a'));
      gyIns(li, asCb(id), 'beforeend');
    }
    const on = new Set(r.A.order);
    gyIns(
      R.querySelector('.ord'),
      gyOut(
        (p?.as || []).filter(i => !on.has(i) && E.AN[S.asc].get(i)?.t === 1),
        i => nm(E.AN[S.asc].get(i))
      )
    );
  },
  tree() {
    gpHead();
  },
  tip(n) {
    if (!n) return;
    const el = $('tip');
    for (const b of el.querySelectorAll('[data-a]')) b.remove();
    const w = gpOf(n.id),
      all = w ? 0 : 1;
    if (n.t === 5) return;
    const cur = n.t === 3 ? ((plE() && w ? plAt1(n.id) : undefined) ?? r.at[n.id] ?? S.gp?.at?.[n.id] ?? gpAb()) : -1,
      ab = [T('힘', 'Str'), T('민첩', 'Dex'), T('지능', 'Int')];
    let h = '';
    if (n.t === 3 && !(plE() && !gyV))
      h += gyV
        ? w
          ? `<p><b>선택: ${ab[cur]} +5</b></p>`
          : ''
        : `<b class="gy-l">능력치</b><div class="gy-sg9">${ab.map((t, i) => `<button data-gat="${i}" class="${w && cur === i ? 'on' : ''}" aria-pressed="${!!w && cur === i}">${t} +5</button>`).join('')}</div>`;
    h += gyV
      ? w && w < 3
        ? `<p>${tag2(w)} 전용으로 찍어요.</p>`
        : ''
      : `<b class="gy-l">${w ? '무기 세트' : '찍기'}</b><div class="gy-sg9">${[
          [3, '기본'],
          [1, RM(1)],
          [2, RM(2)]
        ]
          .map(([v, t]) => `<button data-gps="${v}" class="${w === v ? 'on s' + v : ''}" aria-pressed="${w === v}">${t}</button>`)
          .join('')}${w ? '<button class="gy-del" data-gps="0">이 노드 빼기</button>' : ''}</div>`;
    const row = gpRow(n.id);
    if (!row && (w || cmS('n:').cm?.['n:' + n.id])) h += gyCb(n.id);
    const a = el.querySelector('ul');
    if (n.t === 3) {
      const u = el.querySelector('ul');
      if (u) for (const li of u.querySelectorAll('li')) if (/^(추천|Suggested)/.test(li.textContent)) li.remove();
    }
    if (w && n.t < 3 && a) while (a.nextSibling) a.nextSibling.remove();
    a ? gyIns(a, h) : gyIns(el, h, 'beforeend');
    gpPut(row, a);
  },
  gem() {
    if (S.tab !== 'gem' || !$('gL')) return;
    const p = gyPrev(),
      P = new Map((p?.sk || []).map(z => [z[0], z])),
      c = gCur(),
      k = c.g.n,
      sm = z => JSON.stringify([...z].sort()),
      A = $('gL').querySelector('.gadr') ? null : $('gC').querySelector('.gadr');
    if (A) {
      if (gyV) A.remove();
      else $('gL').prepend(A);
    }
    const st = (n, sup, kid) => {
      const o = P.get(n);
      return !p ? '' : !o ? 'a' : sm(o[1]) === sm(sup) && sm(o[2]) === sm(kid) ? 'k' : 'c';
    };
    for (const b of $('gL').querySelectorAll('.gcd')) {
      if (b.dataset.gs === undefined) continue;
      const n = b.dataset.gs || r.P.g.n,
        z = b.dataset.gs ? [...r.F, ...r.S.use].find(z => z.g.n === n) : null;
      gyIns(
        b.querySelector('.gr>b'),
        gyTag(
          st(
            n,
            z ? [...(z.sup || []), ...(z.lin || [])].map(q => q.s.n) : r.U.main.map(q => q.s.n),
            kidsOf(z).map(g => g.n)
          )
        ),
        'beforeend'
      );
    }
    const have = new Set([S.nm ? '' : r.P.g.n, ...[...r.F, ...r.S.use].map(z => z.g.n)]);
    gyIns(
      $('gL'),
      gyOut(
        (p?.sk || []).filter(z => !have.has(z[0]) && gyGem(z[0])),
        z => gn(gyGem(z[0]))
      ),
      'beforeend'
    );
    {
      const f = gyS1(D.C[S.cls].n);
      if (gySg().f === 1 && !c.z && f)
        gyIns(
          $('gC').querySelector('.ghd'),
          `<section class="gbx gy-1"><b>첫 마을 전에 받는 젬</b><p>${esc(cn(D.C[S.cls].n))}: ${gIc(f)}<b data-gt="${esc(f.n)}">${esc(gn(f))}</b>${r.P.g !== f && !gyV ? `<button class="btn" data-gmn="${esc(f.n)}">주력으로</button>` : ''}</p><p class="dim">첫 마을에서 렌리에게 미가공 스킬 젬(1레벨)을 하나 더 받아요.</p></section>`
        );
    }
    if (gyV && !(S.nm && !c.z)) {
      const w = gyCm('sk:' + k, `[ ${esc(gn(c.g))} ] 코멘트`);
      gyIns($('gC').querySelector('.ghd'), w ? `<section class="gbx">${w}</section>` : '');
    }
    const o = P.get(k);
    for (const li of $('gC').querySelectorAll('.gsl[data-gsl]')) {
      const s = c.L[+li.dataset.gsl]?.s;
      if (!s) continue;
      if (p)
        gyIns(
          [...li.querySelectorAll('b')].find(b => !b.closest('i')),
          gyTag(o && o[1].includes(s.n) ? 'k' : 'a'),
          'beforeend'
        );
    }
    if (o) {
      const on = new Set(c.L.map(q => q.s.n));
      gyIns(
        $('gC').querySelector('.gsls'),
        gyOut(
          o[1].filter(n => !on.has(n) && gySup(n)),
          n => gn(gySup(n))
        )
      );
    }
  },
  gear() {
    gnDeco();
  },
  ws() {
    const R = $('t-ws'),
      g = gpNow();
    if (!S.ws.on && !gyV) {
      const O = ZZ.options(r),
        o = L => L.map(q => `<option value="${esc(q.n)}">${esc(gn(q))}</option>`).join(''),
        w = r.E.find(z => z.id === 'Weapon 1'),
        wn =
          (w &&
            (WU['Weapon 1']
              ? fulN(WU['Weapon 1'])
              : w.im && w.im.rar === 'NONE'
                ? '비어 있음'
                : w.im?.name || (w.base ? bn(w.base) : ''))) ||
          '비어 있음',
        A = O.A.filter(q => q !== r.P.g),
        Z = [...O.B, ...O.C].filter(q => q !== r.P.g).sort((a, b) => gn(a).localeCompare(gn(b), 'ko'));
      R.innerHTML = `<div class="two wst"><section class="wsc s1"><h3>${tag2(1)} ${S.nm ? '주력 스킬 없음' : esc(gn(r.P.g))}</h3><p>주력으로 때리는 세트예요. 주력 스킬은 스킬 탭이나 맨 위에서 바꿔요.</p><p><b>무기</b> ${esc(wn)} <button class="btn" data-gwp="1">장비에서 고르기</button></p>${gyCm('ws1', `${RM(1)} 코멘트`, '세트 1로 무엇을 하는지 쓰세요')}</section><section class="wsc s2"><h3>${tag2(2)} 쓸 스킬 고르기</h3><p>고르면 세트 2 무기와 전용 패시브도 고를 수 있어요.</p>${A.map(q => `<div class="wz">${gIc(q)}<b data-gt="${esc(q.n)}">${esc(gn(q))}</b><div class="seg" role="group" aria-label="${esc(gn(q))} 무기 세트"><button class="s1 on" aria-pressed="true">${RM(1)}</button><button class="s2" data-wz="${esc(q.n)}" aria-pressed="false">${RM(2)}</button></div></div>`).join('')}<select id="gws2" aria-label="세트 2 스킬"><option value="">${A.length ? '다른 스킬에서 고르기' : '세트 2 안 씀'}</option>${o(Z)}</select>${gyCm('ws2', `${RM(2)} 코멘트`, '세트 2로 바꿔서 무엇을 하는지 쓰세요')}</section></div>`;
      return;
    }
    [...R.querySelectorAll('.wst>.wsc')].forEach((q, i) => {
      const n = i + 1,
        L = i ? g.B : g.A;
      gyIns(
        q,
        `<div class="gy-wc"><p><b>${RM(n)} 전용 패시브 ${L.length}점</b> <button class="btn" data-gsee="${n}">패시브에서 보기</button></p>${gyCm('ws' + n, `${RM(n)} 코멘트`, i ? '세트 2로 바꿔서 무엇을 하는지 쓰세요' : '세트 1로 무엇을 하는지 쓰세요')}</div>`,
        'beforeend'
      );
    });
  }
};
{
  const w = (f, k, ok) =>
    function () {
      const v = f.apply(this, arguments);
      if (GM && !gyE && r && !S.nw && (!ok || ok())) {
        try {
          gyDeco[k].apply(null, arguments);
        } catch (e) {
          console.error(k, e);
        }
        gyBack();
      }
      return v;
    };
  asc = w(asc, 'asc');
  info = w(info, 'tree');
  tip = w(tip, 'tip');
  gems = w(gems, 'gem');
  gear = w(gear, 'gear');
  sets = w(sets, 'ws');
  {
    const s0 = sets;
    sets = function () {
      s0();
      $('t-ws').insertAdjacentHTML('afterbegin', wsHd());
    };
  }
  const h0 = head;
  head = function () {
    h0();
    if (GM && S.nm) {
      $('src').innerHTML = '';
      $('big').innerHTML = '';
    }
    if (GM) gySum();
  };
  const g0 = gen;
  gen = function (k) {
    g0(k);
    if (GM && !gyFx) gyFit();
  };
  const p0 = loadPob;
  loadPob = async function (c, b) {
    if (!GM) return p0(c, b);
    const o = gyB,
      t = S.tab;
    gyB = 1;
    try {
      return await p0(c, b);
    } finally {
      gyB = o;
      if (!o) {
        if (!b) {
          S.tab = t;
          gyE = 0;
          S.gy = 0;
        }
        gyFit();
        gyPut();
        gySum();
        tabs();
      }
    }
  };
}
$('tip').addEventListener('click', e => {
  const b = e.target.closest('[data-gps],[data-gat]');
  if (!b || !sel) return;
  if (b.dataset.gps !== undefined) {
    const v = +b.dataset.gps;
    if (v !== gpOf(sel)) gpSet(sel, v);
  } else {
    if (!gpOf(sel)) {
      S.gp = { ...S.gp, at: { ...S.gp?.at, [sel]: +b.dataset.gat } };
      gpSet(sel, tset === 2 && SETS() ? 2 : 3);
    } else gpAt([sel], +b.dataset.gat);
  }
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-gba],[data-gsee],[data-gpm]');
  if (!b || !GM) return;
  if (b.dataset.gpm) {
    gpM = +b.dataset.gpm;
    if ((gpM === 1 || gpM === 2) && SETS()) tset = gpM;
    info();
    paint();
    return;
  }
  if (b.dataset.gba) {
    const g = gpNow();
    gpAt(
      [...g.C, ...g.A, ...g.B].filter(i => E.N.get(i).t === 3),
      +b.dataset.gba
    );
    return;
  }
  tset = +b.dataset.gsee;
  if (!SETS()) tset = 1;
  S.tab = 'tree';
  shown = 1e9;
  gyStore();
  tabs();
  info();
  fit();
});
document.addEventListener('change', e => {
  if (e.target.id === 'gws2' && e.target.value) ws2Pk(e.target.value);
});
const ws2Pk = n => {
  S.ws = { on: 1, sk2: n, gw: [[], []] };
  wsGo('#ws-sk');
};
document.addEventListener('click', e => {
  if (e.target.closest('[data-gwp]')) {
    S.tab = 'gear';
    gtab = 'all';
    gShut();
    gk = 'Weapon 1';
    gset = +e.target.closest('[data-gwp]').dataset.gwp || 1;
    gsel = gsl = null;
    gyStore();
    gear();
    tabs();
    $('pan')?.scrollIntoView({ block: 'start' });
  }
});
// 되돌리기 단추는 가이드에서 구간 기록을 쓴다
document.addEventListener(
  'click',
  e => {
    if (GM && e.target.closest('[data-un]')) {
      e.stopPropagation();
      e.preventDefault();
      gyAct.undo();
    }
  },
  true
);
// ---- 가이드 설명: 구간에 들어가기 전에 읽는 소개. g.it = { d, p, g, b, r }
const GYT = [
    ['d', '소개글', '어떤 빌드인지, 누구에게 맞는지, 이 가이드를 어떻게 보면 되는지 쓰세요'],
    ['p', '중요 포인트', '꼭 알고 시작해야 하는 것을 쓰세요. 줄 앞에 - 를 붙이면 목록이 돼요'],
    ['g', '장점', '이 빌드의 좋은 점'],
    ['b', '단점', '이 빌드의 아쉬운 점, 조심할 점'],
    ['r', '시작 전 준비', '미리 있으면 좋은 장비, 젬, 화폐']
  ],
  gyIt = g => GYT.some(([k]) => g.it?.[k]?.trim());
// 읽는 화면: ▶ 제목이 둘 이상이면 제목마다 묶어서 옆으로 나란히 놓는다
const gyGr = h => {
  const P = h.replace(/^<div class="gy-fm">|<\/div>$/g, '').split(/(?=<h4>)/),
    top = P[0].startsWith('<h4>') ? '' : P.shift();
  return P.length < 2 ? h : `<div class="gy-fm">${top}<div class="gy-gx">${P.map(x => `<div>${x}</div>`).join('')}</div></div>`;
};
// 한 칸. 읽는 화면에서는 적은 칸만 보여 준다
const gyBx = (g, k) => {
  const [, n, ph] = GYT.find(z => z[0] === k),
    v = g.it?.[k] || '';
  return gyV
    ? v.trim()
      ? `<section class="gbx gi-${k}"><h3>${n}</h3>${gyGr(gyFm(v))}</section>`
      : ''
    : `<div class="gbx gi-${k}"><h3>${n}</h3>${gyEdH(`data-it="${k}" aria-label="${n}"`, v, ph)}</div>`;
};
function gyIntro() {
  const t = $('t-gin'),
    g = gyG(),
    k = `${gyI}:${gyV}:${S.lang}:${gyL.length}`;
  if (aiAsk && t.dataset.k && t.dataset.k !== k) aiAsk = 0;
  if (!gyV && t.dataset.k === k && t.contains(document.activeElement)) return;
  t.dataset.k = k;
  t.innerHTML = `${gyV ? '' : aiBar() + '<p class="gi-h"><b>@와 이름을 치면</b> 등록된 스킬, 보조 젬, 고유 아이템, 패시브, 전직 노드가 전부 떠요. ↑↓와 Enter로 고르면 글에 들어가요. 예: @연쇄 번개</p>'}${gyV && !gyIt(g) ? '<section class="gbx"><p class="dim">작성자가 적은 가이드 설명이 없어요.</p></section>' : `<div class="gin">${gyBx(g, 'd')}${gyBx(g, 'r')}${gyBx(g, 'p')}<div class="gi-3">${gyBx(g, 'g')}${gyBx(g, 'b')}</div></div>`}`;
}
// ---- 위쪽 구간 줄
function guide() {
  if (!D || !E) return;
  const ing = !!(GM && S.tab === 'gin'),
    on = !!(GM && GTI[S.tab]) || ing;
  if (GM || S.tab === 'gq') gyLoad();
  const B = document.body.classList;
  B.toggle('gy9', on);
  const nw = on && !!gyG().nw,
    nq = !!(GM && gyL && gyG().nw);
  B.toggle('gynw', nq);
  B.toggle('gye', nw || (on && !ing && !!gyE));
  B.toggle('gyv', on && !!gyV);
  B.toggle('gym', !!GM);
  B.toggle('gyh', !!(GM && S.hand));
  $('gyb').hidden = !on;
  $('gyx').hidden = !(nw || (on && !ing && gyE));
  for (const i of ['lv', 'cls', 'asc', 'skb', 'wep', 'sty']) if (!S.nw) $(i).disabled = i === 'lv' ? !!GM : !!(GM && gyV);
  $('lv').parentNode.title = GM ? '구간의 끝 레벨로 계산해요' : '';
  if ($('gyTc') && !on) (($('gyTc').innerHTML = ''), ($('gyTc').dataset.k = ''));
  if (S.tab === 'gq') $('t-gq').innerHTML = gyQuest();
  if (nq && !on) for (const i of ['cls', 'asc', 'skb', 'wep', 'sty']) $(i).disabled = true;
  if (!on) return;
  gyDraw();
  if (nw) {
    gyStart();
    return;
  }
  if (ing) gyIntro();
}
// 새 가이드: 직업, 전직만 고르고 시작한다. 주력 스킬은 쓸 수 있는 레벨의 구간에서 고른다
let gyC9 = '',
  gyA9 = '',
  gyT9 = '';
function gyStart() {
  const c = D.C.find(c => c.n === gyC9),
    ord = ['Warrior', 'Duelist', 'Mercenary', 'Ranger', 'Huntress', 'Shadow', 'Monk', 'Witch', 'Sorceress', 'Druid'];
  for (const [i, t] of [
    ['cls', '아래에서 고르세요'],
    ['asc', '아래에서 고르세요']
  ]) {
    $(i).innerHTML = `<option>${t}</option>`;
    $(i).disabled = true;
  }
  for (const i of ['skb', 'wep', 'sty']) $(i).disabled = true;
  $('skb').innerHTML = '<span class="gr">직업에 따라 들어가요</span>';
  $('wep').innerHTML = '<option></option>';
  const bt = (k, v, t) => `<button type="button" data-g9="${k}" data-v="${esc(v)}">${esc(t)}</button>`;
  if (c && gyA9) {
    const t = [cn(gyA9), gyS1(c.n) ? gn(gyS1(c.n)) : '', '레벨링'].filter(Boolean).join(' ');
    $('gyx').innerHTML =
      `<div class="gy-9"><ol><li class="ok">1. 직업 <b>${esc(cn(c.n))}</b></li><li class="ok">2. 전직 <b>${esc(cn(gyA9))}</b></li><li class="on">3. 제목</li></ol><h2><label for="gyt9">가이드 제목을 적으세요</label></h2><input id="gyt9" maxlength="80" autocomplete="off" value="${esc(gyT9)}" placeholder="${esc(t)}"><div class="row"><button type="button" class="btn on" data-g9="go">가이드 시작</button><button type="button" class="btn" data-g9="b2">전직 다시 고르기</button></div><p class="dim">비워 두면 흐린 글씨로 보이는 제목이 들어가요. 제목은 나중에 왼쪽 위에서 바꿀 수 있어요.</p></div>`;
    return;
  }
  $('gyx').innerHTML =
    `<div class="gy-9"><ol><li class="${c ? 'ok' : 'on'}">1. 직업${c ? ` <b>${esc(cn(c.n))}</b>` : ''}</li><li class="${c ? 'on' : ''}">2. 전직</li><li>3. 제목</li></ol><h2>${c ? '전직을 고르세요' : '직업을 고르세요'}</h2><div class="gy-9b">${
      c
        ? c.as_.map(a => bt('a', a[0], cn(a[0]))).join('')
        : ord
            .filter(n => D.C.some(c => c.n === n))
            .map(n => bt('c', n, cn(n)).replace('</button>', gyS1(n) ? `<small>${esc(gn(gyS1(n)))}</small></button>` : '</button>'))
            .join('')
    }</div>${c ? '<button type="button" class="btn" data-g9="b">직업 다시 고르기</button>' : ''}<p class="dim">직업 아래에 적힌 것은 첫 마을에 가기 전에 받는 스킬 젬이에요. 1구간은 이 젬으로 시작하고, 원하는 주력 스킬은 쓸 수 있는 레벨의 구간에서 바꾸면 돼요.</p></div>`;
}
$('gyx').addEventListener('click', async e => {
  const b = e.target.closest('[data-g9]');
  if (!b || gyB || !gyG().nw) return;
  const k = b.dataset.g9,
    g = gyG();
  if (k === 'c') {
    gyC9 = b.dataset.v;
    gyStart();
    $('gyx').querySelector('[data-g9=a]')?.focus();
    return;
  }
  if (k === 'b') {
    gyC9 = '';
    gyStart();
    return;
  }
  if (k === 'a' || k === 'b2') {
    gyA9 = k === 'a' ? b.dataset.v : '';
    gyStart();
    ($('gyt9') || $('gyx').querySelector('[data-g9=a]'))?.focus();
    return;
  }
  if (k !== 'go') return;
  g.n = gyT9.trim();
  g.c = gyC9;
  g.a = gyA9;
  gyA9 = gyT9 = '';
  g.m = '';
  g.nw = 0;
  gyC9 = '';
  gyQ = 0;
  gyE = 0;
  gyV = 0;
  await gyOpenSeg();
  gyP0 = '';
  gyUT = Date.now();
  gyPut(1);
  gyU = [];
  g.tm = D.G[S.main].n;
  gySum();
  gyFlush();
  tabs();
});
$('gyx').addEventListener('input', e => {
  if (e.target.id === 'gyt9') gyT9 = e.target.value;
});
$('gyx').addEventListener('keydown', e => {
  if (e.target.id === 'gyt9' && e.key === 'Enter' && !e.isComposing) {
    e.preventDefault();
    $('gyx').querySelector('[data-g9=go]').click();
  }
});
function gyDraw() {
  const g = gyG(),
    s = gySg(),
    a = document.activeElement,
    fk = $('gyb').contains(a) ? a.dataset.gf || a.dataset.gl || a.dataset.cm : '',
    fs = fk && a.dataset.cm ? [a.selectionStart, a.selectionEnd] : 0,
    q = GQ.flatMap(([, Q], x) => Q.map((z, i) => [z[4], `${x}-${i}`])).filter(z => z[0] >= s.f && z[0] <= s.t);
  if (g.nw) {
    $('gyb').innerHTML =
      `<div class="gy-h"><h2>새 가이드</h2><span class="gr"></span><button class="btn" data-gd="aimk">새 가이드 작성-AI</button><button class="btn" data-gd="list">가이드 리스트 - [${glCt()}]</button><button class="btn" data-gd="imp">가이드 불러오기</button></div>`;
    gyH();
    return;
  }
  $('gyb').innerHTML =
    `<div class="gy-h">${gyV ? `<h2>${esc(gyTtl(g))}</h2>` : `<input class="gy-nm" data-gf="n" value="${esc(g.n)}" maxlength="80" placeholder="${esc(gyTtl(g))}" aria-label="가이드 이름">`}<span class="gr"></span>${gyV ? '<button class="btn" data-gd="edit">작성 화면</button>' : `${gyU.length ? '<button class="btn" data-gd="undo">되돌리기</button>' : ''}<button class="btn" data-gd="view">가이드 보기</button>`}<div class="hmw"><button class="btn on" aria-haspopup="menu" aria-expanded="false">가이드 리스트·공유 ▾</button><div class="hmu" role="menu" hidden>${[
      ['new', '새 가이드 작성'],
      ['aimk', '새 가이드 작성-AI'],
      ['list', `가이드 리스트 - [${glCt()}]`],
      ['imp', '가이드 불러오기'],
      ['copy', '가이드 내보내기']
    ]
      .map(([k, t]) => `<button role="menuitem" class="btn" data-gd="${k}">${t}</button>`)
      .join('')}</div></div></div>
  <div class="gy-r">${gyV ? `<b class="gy-lv">레벨 ${gyNm(s)}${s.n ? ` :: ${esc(s.n)}` : ''}</b>` : `<label>레벨 <input type="number" class="gy-n" data-gl="f" min="1" max="100" value="${s.f}" aria-label="시작 레벨"> ~ <input type="number" class="gy-n" data-gl="t" min="1" max="100" value="${s.t}" aria-label="끝 레벨"></label><b class="gy-cc" aria-hidden="true">::</b><input class="gy-sn" aria-label="구간 이름" data-gf="sn" value="${esc(s.n)}" maxlength="40">`}<b class="gy-cc" aria-hidden="true">::</b><div class="gy-sg" role="group" aria-label="레벨 구간">${g.sg.map((z, i) => `<button data-gd="seg" data-v="${i}" class="${i === gyQ ? 'on' : ''}" aria-pressed="${i === gyQ}" title="${gyNm(z)}레벨${z.n ? `, ${esc(z.n)}` : ''}"><b>${i + 1}구간</b>${gyHas(z) ? '<i class="gy-dot" title="작성함"></i>' : ''}${S.tab === 'chk' && z.st && z.sm?.pb ? `<i class="an-n r" title="꼭 고칠 부위 ${z.sm.pb}개">${z.sm.pb}</i>` : ''}</button>`).join('')}</div>${gyV ? '' : `<button class="gy-pm" data-gd="split" aria-label="구간 추가" title="구간 추가">+</button><button class="gy-pm" data-gd="join" aria-label="구간 빼기" title="구간 빼기"${g.sg.length > 1 ? '' : ' disabled'}>−</button>`}${q.length ? `<b class="gy-cc" aria-hidden="true">::</b><button class="lk" data-gd="quest">필수 퀘스트 ${q.length}개 완료</button>` : ''}</div>`;
  if (S.tab === 'gin') $('gyb').querySelector('.gy-r')?.remove();
  if (fk) {
    const f = $('gyb').querySelector(`[data-gf="${fk}"],[data-gl="${fk}"],[data-cm="${fk}"]`);
    f?.focus();
    if (fs && f) f.setSelectionRange(...fs);
  }
  if (gyE && S.tab !== 'gin') $('gyx').innerHTML = '<div class="gy-em"><h2>이 구간에는 아직 적은 내용이 없어요</h2></div>';
  {
    const b = $('gyb').querySelector('.gy-sg'),
      o = b?.querySelector('.on');
    if (o && b.scrollWidth > b.clientWidth) b.scrollLeft = o.offsetLeft - b.offsetLeft - (b.clientWidth - o.offsetWidth) / 2;
  }
  gyH();
}
const gyH = () => document.documentElement.style.setProperty('--gyh', $('gyb').offsetHeight + 'px');
new ResizeObserver(gyH).observe($('gyb'));
document.addEventListener('change', async e => {
  const t = e.target;
  const k = t.dataset?.gl;
  if (!k) return;
  const L = gyG().sg,
    s = gySg(),
    a = L[gyQ - 1],
    b = L[gyQ + 1],
    v = Math.round(+t.value);
  if (!(v >= 1 && v <= 100)) {
    guide();
    return;
  }
  gyAll();
  if (k === 'f') {
    s.f = Math.min(Math.max(v, a ? a.f + 1 : 1), s.t);
    if (a) a.t = s.f - 1;
  } else {
    s.t = Math.max(Math.min(v, b ? b.t - 1 : 100), s.f);
    if (b) b.f = s.t + 1;
  }
  gyStore();
  if (!gyE) gyFit();
  guide();
});
const gyClone = z => JSON.parse(JSON.stringify(z)),
  gyFill = async q => {
    const s = gySg();
    gyE = 0;
    gyV = 0;
    delete s.sm;
    try {
      await gyState({ ...q, lv: q.lv });
    } catch (e) {
      console.error(e);
      gyE = s.st ? 0 : 1;
      say('빌드를 가져오지 못했어요.');
      return 0;
    }
    return 1;
  };
// 내 가이드 리스트: 열기, 삭제, 방금 지운 것 되살리기
// 아무것도 안 적은 빈 작성지는 목록에 넣지 않는다
const gyMt = g => !!g.nw || (!g.n && !gyIt(g) && !g.sg.some(z => gyHas(z) || z.st || Object.values(z.cm || {}).some(Boolean))),
  glCt = () => gyL.filter(g => !gyMt(g)).length;
// 최근에 저장한 가이드가 맨 위. 한 페이지에 5개
let glD = -1,
  glU = 0,
  glP = 0;
function glDraw() {
  const O = gyL
      .map((g, i) => i)
      .filter(i => !gyMt(gyL[i]))
      .sort((a, b) => (gyL[b].ts || 0) - (gyL[a].ts || 0) || b - a),
    pn = Math.max(1, Math.ceil(O.length / 5));
  glP = Math.min(Math.max(0, glP), pn - 1);
  $('glq').innerHTML =
    pn > 1
      ? Array.from(
          { length: pn },
          (_, k) =>
            `<button data-gd="lpage" data-v="${k}"${k === glP ? ' class="on" aria-current="page"' : ''} aria-label="${k + 1}페이지">[${k + 1}]</button>`
        ).join('')
      : '';
  $('gll').classList.toggle('pg', pn > 1);
  $('gll').innerHTML =
    O.slice(glP * 5, glP * 5 + 5)
      .map(i => {
        const g = gyL[i],
          w = g.sg.map((z, k) => (gyHas(z) ? k + 1 : 0)).filter(Boolean),
          b =
            [w.length ? `작성한 구간 ${w.join(', ')}` : '', gyIt(g) ? '가이드 설명 있음' : ''].filter(Boolean).join(' / ') ||
            '아직 적은 내용이 없어요';
        const B = (a, t, c = '') => `<button class="btn${c}" data-gd="${a}" data-v="${i}">${t}</button>`;
        return `<div class="gl-r${i === gyI ? ' on' : ''}"><span class="gl-b">${glD === i ? B('ldel', '삭제', ' rd') + B('lno', '취소') : B('lopen', '열기') + B('lask', '삭제')}</span><div><b>${esc(gyTtl(g))}</b>${glD === i ? '<i class="q">지울까요?</i>' : i === gyI ? '<i>지금 보는 가이드</i>' : ''}<small>${esc(gyWho(g))} / ${b}</small><small class="gl-t">${g.ts ? `저장 ${gyTsf(g.ts)}` : '저장 시간 기록 없음'}</small></div></div>`;
      })
      .join('') || '<p class="gl-0">작성한 가이드가 없어요. 내용을 적으면 여기에 나와요.</p>';
  $('glm').innerHTML = glU ? '가이드를 지웠어요. <button class="btn" data-gd="lundo">되살리기</button>' : '';
}
$('glx').onclick = () => $('gld').close();
const gyAct = {
  seg: async d => {
    if (gyB || +d.v === gyQ) return;
    gyFlush();
    gyQ = +d.v;
    await gyOpenSeg();
  },
  view: () => {
    gyV = 1;
    gyFlush();
    mine = true;
    $('mine').classList.add('on');
    draw9();
  },
  edit: async () => {
    gyV = 0;
    mine = false;
    $('mine').classList.remove('on');
    await gyOpenSeg();
  },
  undo: async () => {
    const z = gyU.pop();
    if (!z) return;
    NB.clear();
    gyI = z.i;
    gyQ = z.q;
    if (z.k === 'a') {
      const L0 = gyL;
      gyL = JSON.parse(z.L);
      if (L0.length === gyL.length)
        L0.forEach((g, i) => {
          if (g.it) gyL[i].it = g.it;
        });
    } else if (z.st) {
      const v = gyL[z.i].v3;
      if (!!z.v3 !== !!v) {
        z.st = gyClone(z.st);
        w3St(z.st);
        z.st.v3 = v || 0;
      }
      gyL[z.i].sg[z.q].st = z.st;
    }
    else delete gyL[z.i].sg[z.q].st;
    gyUT = Date.now();
    await gyOpenSeg();
    gyUT = 0;
  },
  new: async () => {
    $('gld').close();
    gyC9 = gyA9 = gyT9 = '';
    if (gyL.length >= GYM && !gyL.some(gyMt)) {
      say(`가이드는 ${GYM}개까지 둘 수 있어요. 가이드 리스트에서 안 쓰는 것을 지우세요.`);
      return;
    }
    gyAll();
    {
      const e = gyL.findIndex(gyMt);
      if (e < 0) {
        gyL.push(gyNew());
        gyI = gyL.length - 1;
      } else {
        gyL[e] = gyNew();
        gyI = e;
      }
    }
    gyQ = 0;
    gyV = 0;
    gyC9 = '';
    await gyOpenSeg();
    say('');
  },
  lpage: d => {
    glP = +d.v;
    glD = -1;
    glU = 0;
    glDraw();
    $('glq').querySelector('.on')?.focus();
  },
  list: () => {
    gyFlush();
    glP = 0;
    glD = -1;
    glU = 0;
    glDraw();
    $('gld').showModal();
  },
  lopen: async d => {
    const i = +d.v;
    $('gld').close();
    if (i === gyI) return;
    gyFlush();
    gyI = i;
    gyQ = Math.max(
      0,
      gyL[i].sg.findIndex(s => s.st)
    );
    await gyOpenSeg();
  },
  lask: d => {
    glD = +d.v;
    glDraw();
    $('gll').querySelector('[data-gd=ldel]')?.focus();
  },
  lno: () => {
    glD = -1;
    glDraw();
  },
  ldel: async d => {
    const i = +d.v,
      cur = i === gyI;
    if (!gyL[i]) return;
    gyFlush();
    gyRm.add(gySig(gyPack(gyL[i])));
    gyAll();
    gyL.splice(i, 1);
    if (!gyL.length) gyL = [gyNew()];
    if (i < gyI) gyI--;
    gyI = Math.min(gyI, gyL.length - 1);
    glD = -1;
    glU = 1;
    if (cur) {
      gyQ = 0;
      await gyOpenSeg();
    }
    gyFlush();
    guide();
    glDraw();
    $('glx').focus();
  },
  lundo: async () => {
    glU = 0;
    await gyAct.undo();
    gyFlush();
    guide();
    glDraw();
  },
  // 뒤에 빈 레벨이 있으면 거기에, 없으면 지금 구간을 반으로 나눈다
  split: async () => {
    const L = gyG().sg,
      z = L[L.length - 1],
      s = gySg();
    if (L.length >= 40) return;
    if (z.t >= 100 && s.t === s.f) {
      say('1레벨짜리 구간은 더 나눌 수 없어요.');
      return;
    }
    gyAll();
    if (z.t < 100) {
      L.push({ f: z.t + 1, t: 100, n: '', cm: {}, alt: {} });
      gyQ = L.length - 1;
    } else {
      const m = Math.floor((s.f + s.t) / 2);
      L.splice(gyQ + 1, 0, { f: m + 1, t: s.t, n: '', cm: {}, alt: {} });
      s.t = m;
      if (s.st) {
        gyFit();
        gyPut(1);
      }
      gyQ++;
    }
    gyFlush();
    await gyOpenSeg();
  },
  join: async () => {
    gyAll();
    const L = gyG().sg,
      s = gySg();
    if (gyQ) {
      L[gyQ - 1].t = s.t;
      L.splice(gyQ, 1);
      gyQ--;
    } else {
      L[1].f = s.f;
      L.splice(0, 1);
    }
    await gyOpenSeg();
    say('구간을 지웠어요. 레벨은 옆 구간에 합쳤고, 되돌리기로 살릴 수 있어요.');
  },
  // 추천 스킬 채우기: 이미 넣은 스킬과 보조 젬은 두고, 빈 곳에 이 구간 레벨까지 나오는 추천 젬만 채운다. 전직, 패시브, 장비는 건드리지 않는다
  rec: async () => {
    if (IM) {
      say('PoB로 불러온 구간에는 추천 스킬을 채울 수 없어요.');
      return;
    }
    NB.clear();
    gyAll();
    const lv = gySg().t,
      g = gyG(),
      nm0 = S.nm && topSkill() | 1,
      had = [...r.F, ...r.S.use].filter(z => !inPar(z) && !z.px),
      sp = z => [...(z.sup || []), ...(z.lin || [])].map(q => q.s),
      my = new Map(had.map(z => [z.g.n, sp(z)])),
      m0 = nm0 ? [] : r.U.main.map(q => q.s),
      K9 = gyClone(S),
      n0 = my.size + m0.length + [...my.values()].flat().length;
    delete K9.nm;
    if (!(await gyFill({ ...JSON.parse(S0), cls: S.cls, asc: S.asc, main: S.main, weapon: S.weapon, style: S.style, lv }))) return;
    gyFx = 1;
    let n1 = 0;
    try {
      const st = K.stages(r).rows,
        row = st.find(z => lv >= z.lv && lv <= z.to) || st[st.length - 1],
        fill = (A, B, x, n) => {
          const O = [...A],
            F = new Set(A.map(s => s.f || s.n));
          for (const s of gsFit(B, x)) {
            if (O.length >= n) break;
            const f = s.f || s.n;
            if (!F.has(f)) {
              F.add(f);
              O.push(s);
            }
          }
          return O.map(s => s.n);
        },
        so = { ...K9.so };
      const cap = x => (so[x.n] ??= gsD(lv)),
        gm = fill(m0, lv > 65 ? r.U.main.map(q => q.s) : row.g.map(q => q.s), r.P.g, cap(r.P.g)),
        F = [...r.F, ...r.S.use].filter(z => !inPar(z) && !z.px && gemLv(z.g) <= lv),
        gs = { ...K9.gs };
      for (const [n, L] of my) if (!F.some(z => z.g.n === n)) gs[n] = L.map(s => s.n);
      for (const z of F) gs[z.g.n] = fill(my.get(z.g.n) || [], sp(z), z.g, Math.max(0, cap(z.g) - kidsOf(z).length));
      const main = S.main,
        weapon = S.weapon;
      for (const k in S) delete S[k];
      Object.assign(S, K9, {
        main,
        weapon,
        hand: 1,
        gy: 1,
        lv,
        gm,
        gs,
        so,
        only: [...new Set([...(K9.only || []), ...F.map(z => z.g.n)])],
        dk: []
      });
      gen(1);
      n1 = r.U.main.length + [...r.F, ...r.S.use].filter(z => !inPar(z) && !z.px).reduce((a, z) => a + 1 + sp(z).length, 0);
    } finally {
      gyFx = 0;
    }
    g.tm = D.G[S.main].n;
    gyUT = Date.now();
    gyPut(1);
    gySum();
    if (nm0) gyNmOut();
    form();
    tabs();
    fit();
    say(
      n1 > n0 ? `${lv}레벨까지 나오는 추천 스킬과 보조 젬을 채웠어요. 마음에 안 들면 되돌리기를 누르세요.` : '더 채울 추천 스킬이 없어요.'
    );
  },
  recgear: () => grGo(document.querySelector('[data-gd=recgear]')),
  nogear: () => {
    gyAll();
    gyUT = Date.now();
    for (const k of ['uw', 'ri', 'rn', 'iv', 'sn', 'fg', 'xu', 'jw', 'os']) S[k] = {};
    S.ch = null;
    S.fl = null;
    S.jx = [];
    S.sj = null;
    S.mt = {};
    S.tt = {};
    S.ws = { ...S.ws, r: undefined, u: undefined };
    S.ed = { ...S.ed };
    delete S.ed.rr;
    S.uni = 2;
    gShut();
    gsel = null;
    gen(1);
    gyPut(1);
    gySum();
    gear();
    guide();
    say('이 구간 장비를 모두 비웠어요. 되돌리기로 살릴 수 있어요.');
  },
  quest: () => tabGo('gq'),
  copy: async () => {
    gyFlush();
    const c = await gyEnc(gyG());
    copy(c, `가이드 코드가 복사되었습니다 (${c.length.toLocaleString()}자). 받은 사람은 가이드 불러오기에 붙여 넣으면 됩니다.`);
  },
  imp: () => gyDlg()
};
const draw9 = () => {
  tabs();
  asc();
  info();
  if (sel) tip(E.N.get(sel));
  gems();
  gear();
  sets();
  paint();
};
document.addEventListener('click', e => {
  const b = e.target.closest('button[data-gd]');
  if (!b || b.disabled || !gyL || gyB) return;
  if (b.dataset.gd !== 'copy') say('');
  gyAct[b.dataset.gd]?.(b.dataset);
});
// ---- 가이드 코드: ESG2- + deflate + base64url. 찍은 노드는 앞 구간과 달라진 것만 적어 짧게 만든다
const gyDl = (A, p) => {
  const a = new Set(A),
    b = new Set(p),
    d = [A.filter(i => !b.has(i)), p.filter(i => !a.has(i))];
  return gyUd(d, p).join() === A.join() ? d : A;
};
function gyPack(g0) {
  const g = w3N(g0);
  let p = [],
    q = [],
    x = [],
    u = new Set();
  for (const s of g.sg) for (const k of ['pob', 'p0']) if (typeof s.st?.[k] === 'number') u.add(s.st[k]);
  const ids = [...u].sort((a, b) => a - b),
    mp = new Map(ids.map((v, i) => [v, i]));
  return {
    v: 2,
    ...g,
    P: ids
      .map(i => g.P[i])
      .map((p, i, A) => {
        const [b, q] = p && p[0] !== '{' ? pbSp(p) : [p, null],
          j = q ? A.findIndex(z => z && z[0] !== '{' && pbSp(z)[0] === b) : i;
        return j < i ? `^${j}#${q.join('.')}` : p;
      }),
    sg: g.sg.map(s => {
      const o = { ...s };
      if (s.st) {
        o.st = { ...s.st };
        for (const k of ['pob', 'p0']) if (typeof o.st[k] === 'number') o.st[k] = mp.get(o.st[k]);
        if (s.st.gp?.n) {
          o.st.gp = { ...s.st.gp, d: gyDl(s.st.gp.n, p) };
          delete o.st.gp.n;
          p = s.st.gp.n;
        }
        if (s.st.ed?.nx) {
          o.st.ed = { ...s.st.ed, nd: gyDl(s.st.ed.nx, x) };
          delete o.st.ed.nx;
          x = s.st.ed.nx;
        }
      }
      if (s.sm) {
        o.sm = { ...s.sm, ps: gyDl(s.sm.ps, q) };
        q = s.sm.ps;
      }
      return o;
    })
  };
}
// 남이 준 코드도 열기 때문에 화면에 태그로 들어갈 수 있는 글자를 걷어낸다
const gySafe = (v, d = 0) => {
  if (d > 12) return null;
  if (typeof v === 'string') return v.replace(/[<>"`]/g, '').slice(0, 4000);
  if (typeof v === 'number' || typeof v === 'boolean' || v === null) return v;
  if (Array.isArray(v)) return v.slice(0, 3000).map(x => gySafe(x, d + 1));
  if (v && typeof v === 'object') {
    const o = {};
    for (const k of Object.keys(v).slice(0, 3000)) if (!/^(__proto__|constructor|prototype)$/.test(k)) o[gySafe(k)] = gySafe(v[k], d + 1);
    return o;
  }
  return null;
};
const gyStOk = st => {
  if (!st || typeof st !== 'object') return null;
  const { pob, p0, ...q0 } = st,
    q = gySafe(q0),
    c = D.C[q.cls];
  if (!c || !c.as_.some(a => a[0] === q.asc) || !D.G[q.main] || !E.isMain(D.G[q.main])) return null;
  if (!q.ws || typeof q.ws !== 'object') q.ws = { on: 0 };
  if (!q.uw || typeof q.uw !== 'object') q.uw = {};
  if (!Array.isArray(q.boost)) q.boost = [];
  q.lv = Math.min(100, Math.max(1, Math.round(+q.lv) || 1));
  if (q.gp?.n) q.gp.n = q.gp.n.filter(i => E.N.has(i));
  if (q.ed?.nx) q.ed.nx = q.ed.nx.filter(i => E.N.has(i));
  if (!q.w3 || typeof q.w3 !== 'object') q.w3 = { on: 0 };
  q.v3 = 0;
  if (!q.tt || typeof q.tt !== 'object') q.tt = {};
  for (const w of [q.ws, q.w3]) if (w.gw) w.gw = [0, 1].map(i => (Array.isArray(w.gw[i]) ? w.gw[i] : []).filter(n => E.N.has(n)));
  q.pob = pob ?? '';
  if (p0 !== undefined) q.p0 = p0;
  return q;
};
function plClean(p) {
  if (!p || typeof p !== 'object' || !Array.isArray(p.n) || !D.C[p.c]) return null;
  const seen = new Set(),
    at = {};
  for (const [k, v] of Object.entries(p.at && typeof p.at === 'object' ? p.at : {}).slice(0, 200))
    if (/^\d+$/.test(k) && [0, 1, 2].includes(v)) at[k] = v;
  return {
    n: p.n
      .slice(0, 200)
      .filter(z => Array.isArray(z) && E.N.has(z[0]) && [1, 2, 3].includes(z[1]) && !seen.has(z[0]) && seen.add(z[0]))
      .map(z => [z[0], z[1], z[2] === 2 ? 2 : 0]),
    at,
    ...(Array.isArray(p.n3)
      ? {
          n3: [...new Map(p.n3.slice(0, 60).filter(z => Array.isArray(z) && E.N.has(z[0])).map(z => [z[0], z[1] === 2 ? 2 : 0]))]
        }
      : {}),
    ...Object.fromEntries(
      ['ws', 'w3']
        .filter(k => p[k] && typeof p[k] === 'object')
        .map(k => [k, { on: 1, ...(gyGem(p[k].sk2) ? { sk2: p[k].sk2 } : {}), ...(typeof p[k].w === 'string' ? { w: gySafe(p[k].w) } : {}) }])
    ),
    c: p.c,
    e: p.e ? 1 : 0,
    ...(p.au ? { au: 1 } : {})
  };
}
function gyClean2(o) {
  if (!o || typeof o !== 'object' || !Array.isArray(o.sg)) return null;
  const st = (v, n) => (typeof v === 'string' ? v.slice(0, n) : ''),
    c = D.C.find(c => c.n === o.c) || D.C[0],
    a = c.as_.some(z => z[0] === o.a) ? o.a : c.as_[0][0],
    P = (Array.isArray(o.P) ? o.P : []).slice(0, 80).map(p => {
      if (typeof p !== 'string') return '';
      if (p[0] === '{') {
        try {
          return JSON.stringify(gySafe(JSON.parse(p)));
        } catch (e) {
          return '';
        }
      }
      return /^[A-Za-z0-9_\-+/=]+(#\d+\.\w*\.\w*)?$/.test(p) ? p.slice(0, 400000) : '';
    }),
    nums = L => (Array.isArray(L) ? L : []).filter(Number.isFinite).slice(0, 200),
    strs = L =>
      (Array.isArray(L) ? L : [])
        .filter(x => typeof x === 'string')
        .slice(0, 20)
        .map(x => gySafe(x));
  const sg = o.sg
    .slice(0, 40)
    .map(s => {
      if (!s || typeof s !== 'object') return null;
      const f = Math.round(+s.f),
        t = Math.round(+s.t);
      if (!(f >= 1 && t >= f && t <= 100)) return null;
      const q = { f, t, n: s.n === '맵 초반' ? '맵핑 시작' : st(s.n, 40), cm: {}, alt: {} };
      for (const k of Object.keys(s.cm || {}).slice(0, 600))
        if (typeof s.cm[k] === 'string' && s.cm[k]) q.cm[gySafe(k)] = s.cm[k].slice(0, 20000);
      cmOne(q.cm);
      for (const id of Object.keys(s.alt || {}).slice(0, 30))
        if (Array.isArray(s.alt[id]))
          q.alt[gySafe(id)] = s.alt[id]
            .slice(0, 8)
            .filter(z => z && z.o && Array.isArray(z.k))
            .map(z => ({
              o: gySafe(z.o),
              k: [st(z.k[0], 120), st(z.k[1], 120)],
              q: st(z.q, 4).replace(/[^a-z]/g, ''),
              v: +z.v || 0,
              rs: Array.isArray(z.rs) ? z.rs.slice(0, 4).map(v => (v === 'x' ? 'x' : Math.round(+v) || 0)) : null,
              d: st(z.d, 1000)
            }));
      if (s.st) {
        const w = gyStOk(s.st);
        if (w) {
          for (const k of ['pob', 'p0']) if (typeof w[k] === 'number' ? !P[w[k]] : w[k]) w[k] = '';
          q.st = w;
        }
      }
      const pl = plClean(s.pl);
      if (pl) q.pl = pl;
      if (s.np) q.np = 1;
      if (s.sm && typeof s.sm === 'object') {
        const m = s.sm,
          gr = {};
        for (const id in m.gr || {}) if (Array.isArray(m.gr[id])) gr[gySafe(id)] = [st(m.gr[id][0], 120), +m.gr[id][1] || 0];
        const mp = o =>
          Object.fromEntries(
            Object.entries(o && typeof o === 'object' ? o : {})
              .slice(0, 200)
              .filter(z => /^\d+$/.test(z[0]) && Number.isInteger(z[1]))
              .map(z => [z[0], z[1]])
          );
        q.sm = {
          c: st(m.c, 60),
          at: mp(m.at),
          ap: mp(m.ap),
          as: nums(m.as),
          ps: nums(m.ps),
          a: nums(m.a),
          b: nums(m.b),
          ...(m.b3?.length ? { b3: nums(m.b3) } : {}),
          sk: (Array.isArray(m.sk) ? m.sk : [])
            .slice(0, 40)
            .filter(z => Array.isArray(z) && (z[0] === '' || gyGem(z[0])))
            .map(z => [z[0], strs(z[1]), strs(z[2])]),
          gr,
          v: +m.v || 0,
          pb: +m.pb || 0
        };
      }
      cmTop(q);
      cmGr(q.cm);
      return q;
    })
    .filter(Boolean)
    .sort((x, y) => x.f - y.f);
  const it = {};
  for (const [k] of GYT) if (typeof o.it?.[k] === 'string' && o.it[k]) it[k] = o.it[k].slice(0, 8000);
  return sg.length
    ? {
        n: st(o.n, 80),
        it,
        ...(o.ts > 0 && o.ts < 9e12 ? { ts: Math.round(o.ts) } : {}),
        ...(o.nw === 0 || o.nw === 1 ? { nw: o.nw } : {}),
        ...(o.op ? { op: 1 } : {}),
        c: c.n,
        a,
        m: gyGem(o.m) ? o.m : '',
        tm: gyGem(o.tm) ? o.tm : '',
        P,
        sg
      }
    : null;
}
// 예전 가이드(글만 있던 것)를 빌드가 있는 구간으로 바꾼다
function gyUnpack(o) {
  let p = [];
  return {
    ...o,
    sg: (Array.isArray(o.sg) ? o.sg : []).map(s => {
      if (!s || !Array.isArray(s.ps) || !Array.isArray(s.ps[0])) return s;
      const R = new Set(s.ps[1] || []);
      p = [...p.filter(i => !R.has(i)), ...s.ps[0]];
      return { ...s, ps: p };
    })
  };
}
function gyClean(o) {
  if (!o || typeof o !== 'object' || !Array.isArray(o.sg)) return null;
  const st = (v, n) => (typeof v === 'string' ? v.slice(0, n) : ''),
    c = D.C.find(c => c.n === o.c) || D.C[0],
    a = c.as_.some(z => z[0] === o.a) ? o.a : c.as_[0][0],
    AN = E.AN[a],
    nt = v => {
      const q = {};
      if (v && typeof v === 'object')
        for (const k of Object.keys(v).slice(0, 200))
          if (/^\d+$/.test(k) && E.N.has(+k) && typeof v[k] === 'string' && v[k]) q[k] = v[k].slice(0, 2000);
      return q;
    };
  const sg = o.sg
    .slice(0, 40)
    .map(s => {
      if (!s || typeof s !== 'object') return null;
      const f = Math.round(+s.f),
        t = Math.round(+s.t);
      if (!(f >= 1 && t >= f && t <= 100)) return null;
      const q = { f, t, n: st(s.n, 40), d: st(s.d, 8000) };
      if (Array.isArray(s.sk))
        q.sk = s.sk
          .slice(0, GYX)
          .filter(z => z && gyGem(z.g))
          .map(z => ({
            g: z.g,
            s: [...new Set((Array.isArray(z.s) ? z.s : []).filter(gySup))].slice(0, 5),
            c: [...new Set((Array.isArray(z.c) ? z.c : []).filter(gyGem))].slice(0, 5),
            d: st(z.d, 4000)
          }));
      if (Array.isArray(s.as))
        q.as = s.as
          .slice(0, 12)
          .filter(z => z && AN.has(z.i))
          .map(z => ({ i: z.i, d: st(z.d, 2000) }));
      if (Array.isArray(s.ps)) {
        q.ps = [...new Set(s.ps.filter(i => E.N.has(i)))].slice(0, 140);
        q.pn = nt(s.pn);
      }
      if (s.gr && typeof s.gr === 'object') {
        q.gr = {};
        for (const [id] of GYS) {
          const z = s.gr[id];
          if (z && typeof z === 'object') q.gr[id] = { n: st(z.n, 120), o: st(z.o, 1500), d: st(z.d, 2000) };
        }
      }
      if (s.ws && typeof s.ws === 'object') {
        q.ws = { w: [st(s.ws.w?.[0], 120), st(s.ws.w?.[1], 120)], k: {}, d: st(s.ws.d, 4000) };
        for (const n in s.ws.k || {}) if (gyGem(n) && [1, 2, 3].includes(s.ws.k[n])) q.ws.k[n] = s.ws.k[n];
      }
      return q;
    })
    .filter(Boolean)
    .sort((x, y) => x.f - y.f);
  return sg.length ? { n: st(o.n, 80), c: c.n, a, m: gyGem(o.m) ? o.m : '', sg } : null;
}
function gyConv(g) {
  const cls = D.C.findIndex(c => c.n === g.c),
    b = JSON.parse(S0),
    fm9 = g.m && E.isMain(gyGem(g.m)) ? g.m : DEF[g.c];
  let last = null;
  return {
    n: g.n,
    c: g.c,
    a: g.a,
    m: g.m,
    P: [],
    sg: g.sg.map(s => {
      const q = { f: s.f, t: s.t, n: s.n, cm: {}, alt: {} },
        put = (k, v) => {
          if (v && v.trim()) q.cm[k] = v;
        },
        sk = s.sk || last?.sk;
      put('d', s.d);
      if (!s.sk && !s.as && !s.ps && !s.gr && !s.ws) return q;
      last = { sk };
      const mi = (sk || []).find(z => E.isMain(gyGem(z.g)) && K.parts(gyGem(z.g)).length),
        M = mi ? mi.g : fm9,
        ot = (sk || []).filter(z => z !== mi),
        st = { ...b, cls, asc: g.a, main: D.G.findIndex(z => z.n === M), lv: s.t, gy: 1 };
      delete st.lang;
      delete st.tab;
      if (sk) {
        if (mi) st.gm = [...mi.s];
        st.only = ot.map(z => z.g);
        st.gs = Object.fromEntries(ot.map(z => [z.g, z.s]));
        st.mg = Object.fromEntries(ot.filter(z => z.c?.length).map(z => [z.g, z.c]));
      }
      if (s.as) st.aa = s.as.map(z => z.i);
      if (s.ps) st.gp = { n: [...s.ps], at: {} };
      for (const z of s.sk || []) put(`sk:${z.g}:why`, z.d);
      for (const z of s.as || []) put('asc:' + z.i, z.d);
      for (const i in s.pn || {}) put('n:' + i, s.pn[i]);
      for (const id in s.gr || {}) {
        const z = s.gr[id],
          u = D.U.find(u => !u.alt && (u.k === z.n || u.n === z.n));
        if (u && /^(Weapon|Helmet|Body|Gloves|Boots|Amulet|Ring|Belt)/.test(id)) {
          st.uni = 2;
          st.uw = { ...st.uw, [id]: u.n };
        }
        const k = /^Flask|^Charm/.test(id) ? 'gear:charm' : id === 'Jewel' ? 'gear:jewel' : 'gear:' + id,
          v = [z.n, z.o, z.d].filter(Boolean).join('\n');
        put(k, [q.cm[k], v].filter(Boolean).join('\n'));
      }
      if (s.ws) {
        put('ws', s.ws.d);
        s.ws.w?.forEach((w, i) => put('ws' + (i + 1), w));
        const v = Object.values(s.ws.k || {});
        if (v.includes(2)) st.ws = { on: 1, set: { ...s.ws.k } };
      }
      q.st = { ...st, pob: '' };
      if (!s.ps && !s.as) q.st.gy = 0;
      q.sm = { as: st.aa || [], ps: s.ps || [], a: [], b: [], sk: (sk || []).map(z => [z.g, z.s, z.c || []]), gr: {}, v: 0 };
      if (!s.ps) delete q.sm;
      cmOne(q.cm);
      cmTop(q);
      cmGr(q.cm);
      return q;
    })
  };
}
async function gyEnc(g) {
  let readme = '';
  try {
    readme = aiDoc(g);
  } catch (e) {
    console.warn(e);
  }
  return 'ESG2-' + (await pobCode(JSON.stringify({ readme, ...gyPack(g), ts: undefined }))).replace(/=+$/, '');
}
async function gyDec(t) {
  let s = t.trim();
  {
    const i = [...s.matchAll(/ESG\d+-/g)].pop()?.index;
    if (i > 0) s = s.slice(i);
  }
  s = s.replace(/\s+/g, '');
  if (!s) throw '';
  if (!/^ESG\d+-/.test(s))
    throw /^e[A-Za-z0-9_-]{60,}/.test(s)
      ? 'PoB 코드는 가이드에 넣을 수 없어요. 왼쪽 빌드 보기 메뉴에서 PoB 불러오기에 넣으세요.'
      : '가이드 코드가 아니에요. ESG2-로 시작하는 코드를 붙여 넣으세요.';
  if (!/^ESG[12]-/.test(s)) throw '더 새로운 버전에서 만든 코드예요. 사이트를 새로고침하고 다시 해 보세요.';
  try {
    const b = Uint8Array.from(atob(s.slice(5).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)),
      rd = new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate')).getReader(),
      ch = [];
    let n = 0;
    for (;;) {
      const { done, value } = await rd.read();
      if (done) break;
      n += value.length;
      if (n > 6e6) throw 0;
      ch.push(value);
    }
    const o = JSON.parse(await new Blob(ch).text()),
      g = s[3] === '1' ? gyConv(gyClean(gyUnpack(o))) : gyClean2(gyOpen(o));
    if (!g) throw 0;
    return g;
  } catch (e) {
    console.warn(e);
    throw '코드가 중간에 잘렸거나 손상됐어요. 다시 복사해 주세요.';
  }
}
// 불러오기 창: 붙여 넣으면 내용을 먼저 보여 준다
let gyN = null;
function gyDlg() {
  const d = $('gyd');
  gyN = null;
  $('gyt').value = '';
  $('gyp').innerHTML = '';
  $('gyo').disabled = true;
  d.showModal();
  $('gyt').focus();
}
$('gyt').oninput = async () => {
  const v = $('gyt').value;
  gyN = null;
  $('gyo').disabled = true;
  if (!v.trim()) {
    $('gyp').innerHTML = '';
    return;
  }
  try {
    const g = await gyDec(v);
    if ($('gyt').value !== v) return;
    gyN = g;
    const h = g.sg.reduce(
        (a, s) =>
          a +
          Object.values(s.cm).filter(Boolean).length +
          Object.values(s.alt)
            .flat()
            .filter(z => z.d).length,
        0
      ),
      b = g.sg.filter(s => s.st).length,
      al = g.sg.reduce((a, s) => a + Object.values(s.alt).flat().length, 0);
    $('gyp').innerHTML =
      `<dl class="gy-pv"><dt>이름</dt><dd>${esc(gyTtl(g))}</dd><dt>빌드</dt><dd>${esc(gyWho(g))}</dd><dt>구간</dt><dd>${g.sg.length}개 (${g.sg[0].f}~${g.sg[g.sg.length - 1].t}레벨), 빌드가 있는 구간 ${b}개</dd><dt>내용</dt><dd>코멘트 ${h}개, 추천 장비 ${al}개</dd></dl>`;
    $('gyo').disabled = false;
  } catch (m) {
    if ($('gyt').value === v)
      $('gyp').innerHTML = `<p class="dn" role="alert">${esc(typeof m === 'string' ? m : '코드를 읽지 못했어요.')}</p>`;
  }
};
$('gyo').onclick = async () => {
  if (!gyN) return;
  if (gyL.length >= GYM) {
    $('gyp').innerHTML = `<p class="dn" role="alert">가이드는 ${GYM}개까지 둘 수 있어요. 가이드 리스트에서 안 쓰는 것을 지우세요.</p>`;
    return;
  }
  delete gyN.ts;
  gyL.push(gyN);
  gyI = gyL.length - 1;
  gyQ = Math.max(
    0,
    gyN.sg.findIndex(s => s.st)
  );
  gyV = 1;
  if (gyIt(gyN)) S.tab = 'gin';
  gyN = null;
  $('gyd').close();
  await gyOpenSeg();
  fit();
  say('가이드를 불러왔어요. 내 가이드 리스트에 따로 들어가서 쓰던 가이드는 그대로 있어요.');
};
$('gydx').onclick = () => $('gyd').close();
// ---- 가이드 설명 자동 작성: 구간마다 입력한 전직, 패시브, 스킬, 장비, 무기 세트를 모아 글로 옮긴다
let aiAsk = 0,
  aiOld = null;
const aiSeg = g =>
  g.sg
    .map((s, i) => ({ s, i, m: s.st && s.sm && (s.sm.sk?.some(q => q[0]) || s.sm.ps?.length || s.sm.as?.length) ? s.sm : null }))
    .filter(z => z.m);
function aiText(g) {
  const L = aiSeg(g),
    tk = (t, k) => `{{${t}:${k}}}`,
    no = z => `${z.i + 1}구간`,
    U = n => D.U.find(u => u.n === n),
    un = u => tk('u', u.n),
    big = a => a.map(i => E.N.get(i)).filter(n => n && (n.t === 1 || n.t === 2)),
    F = L[L.length - 1],
    main = z => z.m.sk[0]?.[0],
    li = (h, a, n = 99) => (a.length ? `- ${h}: ${a.slice(0, n).join(', ')}` : ''),
    J = a => a.filter(Boolean).join('\n');
  const s2 = z =>
      Object.entries(z.s.st.ws?.on ? z.s.st.ws.set || {} : {})
        .filter(([k, v]) => v === 2 && gyGem(k))
        .map(([k]) => k),
    uq = z => [
      ...new Set(
        Object.values(z.m.gr || {})
          .map(q => U(q[0]))
          .filter(Boolean)
      )
    ],
    asN = i => {
      const n = mAN(+i)?.[0];
      return n && (n.t === 1 || n.t === 2);
    };
  // 소개글
  const a = g.sg[0].f,
    b = g.sg[g.sg.length - 1].t,
    o = [
      `${main(F) ? `${tk('g', main(F))} 위주로 키우는 ` : ''}${cn(g.a)} 레벨링 가이드예요. ${a}레벨부터 ${b}레벨까지 ${g.sg.length}구간으로 나눴어요.`
    ];
  let p = null;
  for (const z of L) {
    const m = z.m,
      P = p?.m,
      on = new Set(P?.ps || []),
      oa = new Set(P?.as || []),
      os = new Set((P?.sk || []).map(q => q[0])),
      ou = new Set(p ? uq(p).map(u => u.n) : []),
      M = m.sk[0],
      w = z.s.st.nm ? '' : z.s.st.weapon,
      sup = M ? M[1].filter(gySup).map(n => tk('s', n)) : [],
      b2 = s2(z);
    o.push(
      '',
      `▶ ${no(z)} (${z.s.n ? `${z.s.n}, ` : ''}${gyNm(z.s)}레벨)`,
      J([
        M?.[0] ? `- 주력 스킬: ${tk('g', M[0])}${sup.length ? ` + ${sup.join(' ')}` : ''}` : '',
        li(
          P ? '새로 쓰는 스킬' : '같이 쓰는 스킬',
          m.sk
            .slice(1)
            .map(q => q[0])
            .filter(n => gyGem(n) && !os.has(n))
            .map(n => tk('g', n))
        ),
        li(
          '전직',
          m.as.filter(i => !oa.has(i) && asN(i)).map(i => tk('a', i))
        ),
        li(
          '패시브',
          big(m.ps.filter(i => !on.has(i))).map(n => tk('p', n.id)),
          8
        ),
        w && (w !== p?.s.st.weapon || p?.s.st.nm) ? `- 무기: ${wn(w)}` : '',
        li(
          '고유 장비',
          uq(z)
            .filter(u => !ou.has(u.n))
            .map(un)
        ),
        b2.length && (!p || s2(p).join() !== b2.join())
          ? li(
              '무기 세트 2',
              b2.map(n => tk('g', n))
            )
          : '',
        z.s.cm?.d?.trim() ? `- 메모: ${z.s.cm.d.trim().replace(/\n+/g, ' ')}` : ''
      ]) || '- 앞 구간과 같아요.'
    );
    p = z;
  }
  // 중요 포인트
  const q = [],
    first = f => L.find(f),
    ks = big(F.m.ps).filter(n => n.t === 2),
    sp = F.m.sk.map(z => gyGem(z[0])).filter(x => x && x.sp > 0),
    act = F.m.sk
      .slice(1)
      .map(z => gyGem(z[0]))
      .filter(x => x && !(x.sp > 0)),
    W2 = s2(F),
    ws = F.m.a?.length || F.m.b?.length;
  L.forEach((z, i) => {
    if (i && main(z) && main(L[i - 1]) && main(z) !== main(L[i - 1]))
      q.push(`- ${z.s.f}레벨에 주력 스킬 바꾸기: ${tk('g', main(L[i - 1]))} → ${tk('g', main(z))}`);
  });
  q.push(
    li(
      '전직 찍는 순서',
      F.m.as.filter(asN).map(i => tk('a', i))
    ),
    li(
      '꼭 찍는 핵심 노드',
      ks.map(n => tk('p', n.id))
    ),
    li(
      '늘 켜 두는 정신력 스킬',
      sp.map(x => tk('g', x.n))
    ),
    li(
      '무기 세트 2로 바꿔서 쓰는 스킬',
      W2.map(n => tk('g', n))
    )
  );
  if (ws) q.push(`- 무기 세트 전용 패시브: 세트 1에 ${F.m.a.length}점, ${W3N(S.v3 ? 3 : 2)}에 ${F.m.b.length}점`);
  const so = [3, 4, 5].map(n => [n, first(z => (z.m.sk[0]?.[1].length || 0) >= n)]).filter(z => z[1]);
  if (so.length) q.push(`- 주력 스킬 보조 젬: ${so.map(([n, z]) => `${n}칸은 ${no(z)}부터`).join(', ')}`);
  // 장점, 단점: 입력한 것에서 확인되는 것만
  const G = gyGem(main(F)),
    has = x => G && new RegExp(x).test(G.g),
    le = F.m.ps.length > 5 ? RO_.lean(F.m.ps) : null,
    pc = k => (le ? Math.round((le.c[k] / le.a) * 100) : 0),
    gr = le
      ? Object.values(RO_.groups(F.m.ps))
          .filter(z => RO_.meant(z))
          .sort((x, y) => y.L.length - x.L.length)
      : [],
    H = new Set(gr.map(z => z.t)),
    all = [...new Map(L.flatMap(uq).map(u => [u.n, u])).values()],
    el = G ? elOf(G) : '';
  const c = [
    has('AoE|Area') ? '- 범위 공격이라 여러 적을 한꺼번에 잡기 좋아요.' : '',
    has('Projectile') ? '- 멀리서 공격할 수 있어요.' : '',
    has('Chaining') ? '- 공격이 옆의 적으로 이어져서 사냥이 편해요.' : '',
    has('Minion') ? '- 소환수가 대신 싸워서 안전하게 플레이할 수 있어요.' : '',
    pc('d') >= 50 ? `- 패시브 ${pc('d')}%가 피해 쪽이라 화력에 힘을 줬어요.` : '',
    pc('s') >= 30 ? `- 패시브 ${pc('s')}%가 생존 쪽이라 튼튼한 편이에요.` : '',
    H.has('move') ? '- 이동 속도 노드를 챙겨서 움직임이 빨라요.' : '',
    H.has('mana') ? '- 마나 노드를 챙겨서 스킬을 계속 쓰기 편해요.' : '',
    H.has('cc') ? '- 적을 얼리거나 느리게 하는 등 적을 묶는 노드를 챙겼어요.' : '',
    L.length > 1 && !all.length && L.every(z => z.m.gr?.['Weapon 1']?.[0] && z.m.gr?.['Body Armour']?.[0])
      ? '- 꼭 필요한 고유 장비가 없어서 시작 비용이 적어요.'
      : '',
    L.length > 1 && main(F) && new Set(L.map(main)).size === 1 ? '- 처음부터 끝까지 같은 주력 스킬을 써서 바꿀 게 적어요.' : ''
  ];
  const x = [
    le && pc('s') <= 15 ? `- 생존 쪽 패시브가 ${pc('s')}%로 적어서 보스 공격을 잘 피해야 해요.` : '',
    le && pc('d') < 35 ? `- 피해 쪽 패시브가 ${pc('d')}%라 보스를 잡는 데 시간이 걸릴 수 있어요.` : '',
    el && el !== 'physical' ? `- ${ek(el)} 피해 위주라 ${ek(el)} 저항이 높은 적에게 약해요.` : '',
    act.length >= 3 ? `- 주력 말고도 직접 쓰는 스킬이 ${act.length}개라 손이 바빠요.` : '',
    W2.length ? '- 무기 세트를 바꿔 가며 써야 해서 익숙해질 시간이 필요해요.' : '',
    new Set(L.map(main).filter(Boolean)).size > 1 ? '- 중간에 주력 스킬을 바꿔야 해요.' : '',
    all.length >= 3 ? `- 고유 장비가 ${all.length}개 들어가서 비용이 들어요.` : ''
  ];
  // 시작 전 준비
  const y = [],
    gl9 = G ? gemLv(G) : 0;
  L.forEach((z, i) => {
    const m = main(z);
    if (m && (!i || main(L[i - 1]) !== m)) {
      const lv = gemLv(gyGem(m));
      y.push(`- ${tk('g', m)}: 캐릭터 ${lv}레벨부터 쓸 수 있어요.`);
    }
  });
  for (const u of all) {
    const z = first(z => uq(z).includes(u));
    y.push(`- ${un(u)}: ${no(z)}에서 써요${u.l > 1 ? ` (${u.l}레벨부터 착용)` : ''}`);
  }
  if (so.length) y.push(`- 쥬얼러 오브: ${so.map(([n]) => ({ 3: '하위 (3칸)', 4: '상위 (4칸)', 5: '완벽한 (5칸)' })[n]).join(', ')}`);
  return { d: o.join('\n').trim(), p: J(q), g: J(c), b: J(x), r: J(y) };
}
const aiBar = () => {
  const g = gyG(),
    L = aiSeg(g),
    h = gyIt(g);
  return `<div class="gi-m"><b>작성 방법</b>${aiAsk ? `<span>이미 쓴 글이 있어요. 어떻게 할까요?</span><button class="btn on" data-gai="fill">빈 칸만 채우기</button><button class="btn" data-gai="all">전부 새로 쓰기</button><button class="btn" data-gai="no">취소</button>` : `<button class="btn${aiPane ? '' : ' on'}" data-gai="go">자동 작성</button><button class="btn${aiPane ? ' on' : ''}" data-gai="ai" aria-expanded="${!!aiPane}">AI로 작성</button><button class="btn" data-gai="hand">직접 작성</button>${aiOld && aiOld.g === g ? '<button class="btn" data-gai="back">채우기 전으로</button>' : ''}<span>${L.length ? `자동 작성은 입력한 구간(${L.map(z => z.i + 1).join(', ')})의 전직, 패시브, 스킬, 장비, 무기 세트로 아래 칸을 채워요. 채운 글은 그대로 고칠 수 있어요.` : '자동 작성은 구간에 전직, 패시브, 스킬, 장비, 무기 세트를 먼저 입력해야 쓸 수 있어요.'}</span>`}</div>${aiPane ? aiPan() : ''}`;
};
const aiDraw = () => {
  $('t-gin').dataset.k = '';
  gyIntro();
};
$('t-gin').addEventListener('click', e => {
  const b = e.target.closest('[data-gai]');
  if (!b || !GM || gyV) return;
  const v = b.dataset.gai,
    g = gyG(),
    foc = () => {
      const t = $('t-gin').querySelector('gy-ed');
      t.focus();
      const n = mLen(t);
      t.setSelectionRange(n, n);
    };
  if (v === 'hand') {
    foc();
    return;
  }
  if (v === 'no') {
    aiAsk = 0;
    aiDraw();
    return;
  }
  if (v === 'back') {
    g.it = aiOld.it;
    aiOld = null;
    gyStore();
    aiDraw();
    say('채우기 전으로 되돌렸어요.');
    return;
  }
  const L = aiSeg(g);
  if (v === 'ai') {
    aiPane = aiPane ? 0 : 1;
    aiDraw();
    return;
  }
  if (!L.length || !L[L.length - 1].m.sk.length) {
    say('먼저 레벨링 가이드의 전직, 패시브, 스킬, 장비, 무기 세트를 입력하세요. 한 구간만 입력해도 돼요.');
    return;
  }
  if (v === 'go' && gyIt(g)) {
    aiAsk = 1;
    aiDraw();
    return;
  }
  const N = aiText(g),
    it = { ...g.it };
  aiOld = { g, it: g.it };
  for (const [k] of GYT) if (v !== 'fill' || !it[k]?.trim()) it[k] = N[k];
  g.it = it;
  aiAsk = 0;
  gyStore();
  aiDraw();
  const miss = g.sg.map((s, i) => i + 1).filter(i => !L.some(z => z.i + 1 === i));
  say(
    `자동으로 작성했어요. 읽어 보고 부족한 부분을 고치세요.${miss.length ? ` 아직 입력하지 않은 ${miss.join(', ')}구간은 빼고 썼어요.` : ''}`
  );
});
// ---- 레벨링 가이드 패시브: 왼쪽은 트리, 오른쪽은 찍은 노드와 코멘트를 한 줄에. 고른 노드의 설명(#tip)은 그 줄 안으로 옮겨 보여 준다
let gpL = '';
const gpCmt = n => !!cmS('n:').cm?.['n:' + n.id]?.trim();
function gpPark() {
  const t = $('tip');
  if (t.parentNode !== $('tsel')) {
    $('tsel').append(t);
    t.className = 'pb';
  }
  $('gpS').hidden = true;
}
// 작은 노드는 코멘트를 적은 것만 목록에 넣는다
const gpRows = big => {
  const on = new Set(big.map(n => n.id)),
    g = gpNow();
  return [...new Set([...VN(), ...g.C, ...g.A, ...g.B])]
    .map(i => E.N.get(i))
    .filter(n => n && (on.has(n.id) || (n.t !== 5 && n.t !== 1 && n.t !== 2 && gpCmt(n))));
};
function gpList(L, big) {
  const pe = plE(),
    p = pe ? plPrv() : gyPrev(),
    P = new Set(pe ? (p || []).map(o => o[0]) : [...(p?.ps || []), ...(p?.b || [])]),
    lv = new Map(pe ? plAll().map(o => [o[0], Math.max(plR().f, o[1])]) : []),
    v9 = pe ? plLv() : 0,
    no = new Map(big.map((n, i) => [n.id, i + 1]));
  return (
    (pe ? plCard() : '') +
    (L.map(n => {
      const c = rcol(rolOf(n).ax),
        g = (tset === 2 && WS && WS.x ? NG2 : NG)[n.id],
        v = g ? Math.max(...g) : 0,
        k = pSet(n.id),
        on = sel === n.id,
        N = no.get(n.id),
        cm = gyCb(n.id);
      return `<div class="gpr nc${cm ? ' hc' : ''}${lv.get(n.id) > v9 ? ' pl-f' : ''}" data-r="${n.id}"><div class="gpl"><button class="n${on ? ' on' : ''}" data-n="${n.id}" style="--rc:${c}" aria-pressed="${on}">${nicH(n.id, N, c) || '<span class="no"></span>'}<span class="nn">${lv.has(n.id) ? (P.has(n.id) && lv.get(n.id) === plR().f ? '<i class="pl-n k">유지</i>' : `<i class="pl-n">${lv.get(n.id)}레벨</i>`) : ''}${esc(nm(n))}${k ? ' ' + tag2(k) : ''} <span class="${v > 0.001 ? 'g' : 'z'}">${v > 0.001 ? pct(v) : n.t < 3 ? RAX[rolOf(n).ax][0] : ''}</span>${p && !pe && !P.has(n.id) && gpOf(n.id) ? gyTag('a') : ''}<span class="ds">${(n._s || n.s).map(line).join('<br>')}</span></span></button><div class="gps"></div></div>${cm}</div>`;
    }).join('') ||
      `<p class="dim">${gyV ? '이 구간에서 찍은 주요 노드가 없어요.' : '아직 찍은 주요 노드가 없어요. 왼쪽 트리에서 노드를 누르세요.'}</p>`)
  );
}
const gpRow = id => (S.tab === 'tree' && !FQ ? $('nl').querySelector(`.gpr[data-r="${id}"]`) : null);
// 고른 노드의 단추와 자세한 설명. 목록에 있으면 그 줄에, 없으면 목록 위에 둔다
function gpPut(row, ul) {
  const t = $('tip'),
    k = `${sel}:${row ? 1 : 0}`;
  if (sel === null || sel === undefined || (!row && plE() && !gyV && E.N.get(sel)?.t === 3)) {
    gpPark();
    gpL = '';
    return;
  }
  if (row) {
    if (ul) {
      const g = document.createRange();
      g.setStart(t, 0);
      g.setEndAfter(ul);
      g.deleteContents();
    }
    row.querySelector('.gps').append(t);
    $('gpS').hidden = true;
    if (gpL !== k) row.scrollIntoView({ block: 'nearest' });
  } else {
    const c = t.querySelector('.gy-cm');
    $('gpS').replaceChildren(t, ...(c ? [c] : []));
    $('gpS').hidden = false;
  }
  t.className = '';
  gpL = k;
}
function gpHead() {
  const pe = plE(),
    g = gpNow(),
    all = [...g.C, ...g.A, ...g.B],
    on = new Set(all),
    p = gyPrev(),
    P = new Set([...(p?.ps || []), ...(p?.b || [])]),
    lim = lvW(S.lv),
    m = pe ? 999 : IM ? Math.max(lvP(S.lv), S.lv >= IM.lv ? IM.nodes.length : 0) : lvP(S.lv),
    use = g.C.length + Math.max(g.A.length, g.B.length),
    at = [0, 0, 0],
    atL = all.filter(i => E.N.get(i).t === 3);
  for (const i of atL) at[pe ? plAt1(i) : (r.at[i] ?? gpAb())]++;
  const ab = [T('힘', 'Str'), T('민첩', 'Dex'), T('지능', 'Int')],
    out = [...P].filter(i => !on.has(i)),
    big = out.filter(i => [1, 2].includes(E.N.get(i)?.t)),
    z = RO_.lean(all),
    pc = k => Math.round((z.c[k] / z.a) * 100),
    x = n => (n > lim ? 'dn' : '');
  $('tct').innerHTML =
    `<b class="${use > m ? 'dn' : ''}">${use}/${m}점</b> <span>${tag2(1)} <span class="${x(g.A.length)}">${g.A.length}/${lim}</span></span> <span>${tag2(2)} <span class="${x(g.B.length)}">${g.B.length}/${lim}</span></span>`;
  if (pe) plHead();
  $('gpT').innerHTML =
    `${use > m ? `<p class="dn">${S.lv}레벨에 얻는 포인트보다 많아요.</p>` : ''}${all.length && !pe ? `<div class="gpb"><b>트리 성향</b><span class="gpx">${['d', 's', 'u'].map(k => `<i style="flex:${z.c[k]};background:${rcol(k)}"></i>`).join('')}</span><span>DPS ${pc('d')}%</span><span>생존 ${pc('s')}%</span><span>유틸 ${pc('u')}%</span></div>` : ''}${!pe && (atL.length || p) ? `<div class="gpb">${atL.length ? `<b>능력치 노드</b><span>${ab.map((t, i) => `${t} ${at[i]}`).join(', ')}</span>` : ''}${p ? `<b>앞 구간과 비교</b><span class="gy-st pl">추가 ${all.filter(i => !P.has(i)).length}</span><span class="gy-st k">유지 ${all.filter(i => P.has(i)).length}</span>${out.length ? `<span class="gy-st r">제외 ${out.length}</span>` : ''}` : ''}</div>` : ''}${big.length && !pe ? gyOut(big, i => nm(E.N.get(i))) : ''}`;
  $('gpB').hidden = !!gyV || pe;
  $('gpB').innerHTML =
    gyV || pe
      ? ''
      : `<b>노드를 누르면</b><div class="gy-sg9" role="group" aria-label="노드를 누르면">${[
          [3, '기본으로 찍기'],
          [1, `${RM(1)}만`],
          [2, `${RM(2)}만`],
          [0, '설명만']
        ]
          .map(([v, t]) => `<button data-gpm="${v}" class="${gpM === v ? 'on s' + v : ''}" aria-pressed="${gpM === v}">${t}</button>`)
          .join(
            ''
          )}</div>${atL.length ? `<div class="gpg"><b>능력치 노드</b><div class="gy-sg9" role="group" aria-label="능력치 노드 한꺼번에">${ab.map((t, i) => `<button data-gba="${i}">모두 ${t}</button>`).join('')}</div></div>` : ''}`;
  cbBtn();
  if (sel) tip(E.N.get(sel));
}
// 가이드에 들어오고 나갈 때 화면 틀을 바꾼다
{
  const g0 = guide;
  guide = function () {
    g0.apply(this, arguments);
    const on = !!GM;
    for (const i of ['gpT', 'gpH']) $(i).hidden = !on;
    if (!on) {
      $('gpB').hidden = true;
      gpPark();
      for (const i of ['gpT', 'gpH', 'gpB']) $(i).innerHTML = '';
    }
    $('tLh').textContent = on ? '패시브' : '할당 노드';
  };
}
// ---- 필수 퀘스트: 캐릭터에 영구로 남는 보상만. [지역, 할 일, 보상, 종류, 지역 레벨, 고를 것]
const GQ = [
  [
    '1장',
    [
      ['클리어펠', '썩은 무리의 베이라 처치', '냉기 저항 +10%', '', 2],
      ['사냥터', '까마귀종 처치', '패시브 +2', 'pt', 10],
      ['프레이쏜', '연무 속의 왕 처치', '정신력 +30', 'sp', 11],
      ['오검 농지', '우나의 류트를 찾아 우나에게 돌려주기', '패시브 +2', 'pt', 12],
      ['오검 저택', '살아있는 의례 양초덩어리 처치', '최대 생명력 +20', '', 15]
    ]
  ],
  [
    '2장',
    [
      ['케스', '위압자 여왕 카발라 처치', '패시브 +2', 'pt', 21],
      ['거신의 계곡', '유물을 제단에 바치기', '호신부 칸 +1', 'ch', 21, '호신부 충전 30% 증가, 지속시간 30% 증가 중 하나도 같이 골라요'],
      ['데샤르', '마지막 편지를 샴브린에게 전달', '패시브 +2', 'pt', 28],
      ['데샤르의 첨탑', '가루칸의 자매들 성소 활성화', '번개 저항 +10%', '', 30]
    ]
  ],
  [
    '3장',
    [
      ['밀림 유적', '강력한 은빛주먹 처치', '패시브 +2', 'pt', 34],
      ['독액 지하실', '독액을 세르비에게 전달', '셋 중 하나', 'ch', 35, '기절 한계치 25%, 원소 상태 이상 한계치 30%, 마나 재생 속도 25%'],
      ['지콰니의 기계실', '잔류하는 검은턱 처치', '화염 저항 +10%', '', 37],
      ['아자크 습지대', '습지대 마녀 이그나두크 처치', '정신력 +30', 'sp', 40],
      ['아고라트', '희생의 심장을 제단에 바치기', '패시브 +2', 'pt', 44]
    ]
  ],
  [
    '4장',
    [
      ['와카파누 섬', '상어 지느러미를 카이마나에게 전달', '선조의 가르침', 'ch', 46, '방어 계열 효과 중 하나'],
      ['버려진 감옥', '예배당의 정의의 여신 활성화', '둘 중 하나', 'ch', 46, '플라스크 생명력 회복 30%, 마나 회복 30%'],
      ['히네코라의 눈', '침묵의 전당에서 참배', '최대 마나 5%', '', 46],
      ['여정의 끝', '두려움의 화신 처치', '패시브 +2', 'pt', 47],
      ['죽음의 전당', '선조들의 심판 통과', '패시브 +2', 'pt', 47],
      ['죽음의 전당', '시험 3개 통과', '문신 3개', 'ch', 47, '힘·민첩·지능 +5나 화염·번개·냉기 저항 +5% 중에서']
    ]
  ],
  [
    '5장',
    [
      ['수로', '바퀴벌레 둥지를 없애고 엘위니언과 대화', '최대 생명력 5%', '', 55],
      ['대 투기장', '보스를 잡고 베로니카를 은신처로 데려오기', '패시브 +2', 'pt', 56],
      ['역병 걸린 지하실', '역병의 심장 파괴', '정신력 +40', 'sp', 58],
      ['쾌락의 굴', '아르만도 처치', '패시브 +2', 'pt', 59]
    ]
  ],
  [
    '6장',
    [
      ['오리아나의 꿈', '분열된 자 오리아나 처치', '패시브 +2', 'pt', 63],
      ['지구라트 야영지', '캠페인을 끝내고 도리아니와 대화', '패시브 +2', 'pt', 65]
    ]
  ]
];
// 가이드는 구간 끝 레벨까지의 필수 퀘스트를 모두 완료한 것으로 계산한다. 따로 체크하지 않는다
const gqI = q =>
  `<div class="gy-q on"><i></i><span class="gr"><b>${q[1]}</b><small>${q[0]} (지역 ${q[4]}레벨)</small>${q[5] ? `<small class="o">${q[5]}</small>` : ''}</span><b class="w ${q[3]}">${q[2]}</b></div>`;
function gyQuest() {
  return `<div class="gy"><section class="gy-bar gy-sum"><span class="gr">캐릭터에 영구로 남는 보상만 모았어요. 가이드는 구간 끝 레벨까지 나오는 필수 퀘스트를 모두 완료한 것으로 계산해요.</span><span>무기 세트 패시브 전체 <b class="pt">24</b></span>${gyL && !gyG().nw ? `<span>${gySg().t}레벨까지 <b class="pt">${gqW(gySg().t)}</b></span>` : ''}<span>정신력 <b class="sp">100</b></span></section><div class="gy-qg">${GQ.map(([t, Q]) => `<section class="gy-bx"><div class="gy-hh"><h3 class="gr">${t}</h3><span class="dim">${Q.length}개</span></div><div class="gy-qs">${Q.map(gqI).join('')}</div></section>`).join('')}</div></div>`;
}
// ---- 도움말 목차
$('t-help').addEventListener('click', e => {
  const b = e.target.closest('[data-hp]'),
    g = e.target.closest('[data-hg]');
  if (b) {
    for (const z of $('t-help').querySelectorAll('[data-hp]')) z.setAttribute('aria-selected', z === b);
    for (const z of $('t-help').querySelectorAll('.hp-a')) z.hidden = z.id !== 'hp-' + b.dataset.hp;
    $('t-help').querySelector('.hp-b').scrollTop = 0;
  }
  if (g) {
    const v = g.dataset.hg;
    if ($(v)) {
      $(v).click();
      return;
    }
    tabGo(v).then(() => $('b-' + curT())?.focus());
  }
});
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
// ---- 가이드 내용을 사람과 AI가 읽는 글로 푼다. 가이드 코드 안에도 readme로 같이 넣는다
const AIU = 'https://exilesherpa.com/poe2',
  aiPl = s => String(s || '').replace(MRE, (_, a, b) => `[${mGet(a, b)?.n || b}]`);
function aiDoc(g0) {
  const g = w3N(g0);
  const L = aiSeg(g),
    nn = x => `[${gn(x)}]`,
    tx = (P, x) => (S.lang === 'en' ? x.d : TIPS?.[P][x.n]) || '',
    ds = (P, x) => (tx(P, x) ? `: ${String(tx(P, x)).replace(/\s*\n\s*/g, ' ')}` : ''),
    ef = n => (n._s || n.s).map(st).join(', '),
    U = n => D.U.find(u => u.n === n),
    seen = new Set(),
    new1 = (k, f) => (seen.has(k) ? '' : (seen.add(k), f)),
    o = [`${gyTtl(g)}`, `직업: ${cn(g.c)}, 전직: ${cn(g.a)}, 레벨 ${g.sg[0].f}~${g.sg[g.sg.length - 1].t}, ${g.sg.length}구간`];
  let p = null;
  for (const [k, n] of GYT) if (g.it?.[k]?.trim()) o.push('', `[작성자가 쓴 ${n}]`, aiPl(g.it[k]));
  for (const { s, i, m } of L) {
    const P = p?.m,
      on = new Set(P?.ps || []),
      oa = new Set(P?.as || []),
      cv9 = k => s.cm?.[k] || (k.startsWith('n:') ? g.sg[plCut(g.sg, i)].cm?.[k] : '') || '',
      cm = k => (cv9(k).trim() ? ` (작성자 코멘트: ${aiPl(cv9(k).trim()).replace(/\n+/g, ' ')})` : ''),
      main = m.sk[0],
      Z = s.st.ws?.on ? s.st.ws.set || {} : {};
    o.push('', `■ ${i + 1}구간: ${s.n ? `${s.n}, ` : ''}${gyNm(s)}레벨`);
    if (s.cm?.d?.trim()) o.push(`작성자 설명: ${aiPl(s.cm.d.trim())}`);
    if (s.st.weapon && !s.st.nm) o.push(`무기: ${wn(s.st.weapon)}`);
    m.sk.forEach(([n, S1, kid], j) => {
      const G = gyGem(n);
      if (!G) return;
      o.push(
        `${j ? (G.sp > 0 ? '정신력 스킬' : '보조 스킬') : '주력 스킬'} ${nn(G)}${Z[n] === 2 ? ' (무기 세트 2)' : ''}${new1('g' + n, ds('G', G))}${cm(`sk:${n}`)}`
      );
      for (const c of kid || []) if (gyGem(c)) o.push(`  안에 넣은 스킬 ${nn(gyGem(c))}`);
      for (const q of S1) {
        const x = gySup(q);
        if (x) o.push(`  보조 젬 ${nn(x)}${new1('s' + q, ds('P', x))}`);
      }
    });
    const A = m.as
      .filter(i => !oa.has(i))
      .map(i => mAN(+i)?.[0])
      .filter(n => n && (n.t === 1 || n.t === 2));
    if (A.length) o.push('새로 찍는 전직 노드');
    for (const n of A) o.push(`  [${nm(n)}]${ef(n) ? `: ${ef(n)}` : ''}${cm('asc:' + n.id)}`);
    if (s.cm?.asc?.trim()) o.push(`  작성자 설명: ${aiPl(s.cm.asc.trim())}`);
    const N = m.ps
      .filter(i => !on.has(i))
      .map(i => E.N.get(i))
      .filter(n => n && (n.t === 1 || n.t === 2));
    if (N.length) o.push(`새로 찍는 패시브 (이 구간까지 ${m.ps.length}점)`);
    for (const n of N) o.push(`  [${nm(n)}]${ef(n) ? `: ${ef(n)}` : ''}${cm('n:' + n.id)}`);
    if (s.cm?.tree?.trim()) o.push(`  작성자 설명: ${aiPl(s.cm.tree.trim())}`);
    if (s.st.w3?.on)
      o.push(`무기 세트 3: ${gyGem(s.st.w3.sk2) ? `${nn(gyGem(s.st.w3.sk2))}, ` : ''}전용 패시브 ${(m.b3 || []).length}점${s.cm?.ws3?.trim() ? ` (작성자 코멘트: ${aiPl(s.cm.ws3.trim())})` : ''}`);
    if (m.a?.length || m.b?.length) o.push(`무기 세트 전용 패시브: 세트 1에 ${m.a.length}점, 세트 2에 ${m.b.length}점`);
    const Q = Object.entries(m.gr || {})
      .map(([id, q]) => [id, U(q[0])])
      .filter(z => z[1] && P?.gr?.[z[0]]?.[0] !== z[1].n);
    for (const [id, u] of Q) o.push(`고유 장비: [${T(u.k, u.n)}]${u.l > 1 ? ` (${u.l}레벨부터 착용)` : ''}${cm('gear:' + id)}`);
    {
      const t9 = s.cm?.['gear:Weapon 1']?.trim();
      if (t9 && ![...Q].some(z => z[0] === 'Weapon 1')) o.push(`장비 설명: ${aiPl(t9)}`);
    }
    p = { m };
  }
  return o.join('\n');
}
// AI가 답을 쓰는 모양
const aiFm = () =>
  `■ 소개글\n(어떤 빌드이고 누구에게 맞는지 두세 문장)\n▶ 1구간 (1장 시작, 1~5레벨)\n- 스킬: (주력 스킬과 보조 젬, 같이 쓰는 스킬, 쓰는 순서)\n- 전직: (찍는 노드와 이유)\n- 패시브: (먼저 찍는 노드와 이유)\n- 장비: (무기와 챙길 것)\n(구간마다 똑같이 반복. 그 구간에 없는 줄은 빼기)\n\n■ 중요 포인트\n▶ 스킬\n- (세 줄 이하)\n▶ 전직\n- (세 줄 이하)\n▶ 패시브\n- (세 줄 이하)\n▶ 장비\n- (세 줄 이하)\n\n■ 장점\n- (다섯 줄 이하)\n\n■ 단점\n- (다섯 줄 이하)\n\n■ 시작 전 준비\n- (젬, 장비, 화폐)`;
const aiAsk9 = g =>
  `[Exile Sherpa 레벨링 가이드] ${AIU}\n너는 패스 오브 엑자일 2 레벨링 가이드 작가야. 아래 가이드 내용만 보고 처음 하는 사람도 알기 쉽게 다섯 부분을 써 줘.\n\n지킬 것\n- 아래 답 모양의 ■와 ▶ 제목을 그대로 지켜. 괄호 안 설명은 내용으로 바꿔 써.\n- 소개글은 구간마다 ▶ 제목을 달아 나누고, 중요 포인트는 스킬, 전직, 패시브, 장비로 나눠. 여러 종류를 한 줄에 섞지 마.\n- 스킬, 젬, 노드, 고유 아이템 이름은 아래에 적힌 대로 [ ] 안에 써.\n- 아래에 없는 장비, 수치, 효과는 지어내지 마. 확실하지 않으면 빼.\n- 표, 굵은 글씨, 링크는 쓰지 말고 답만 써.\n\n답 모양\n${aiFm()}\n\n가이드 내용\n${aiDoc(g)}\n`;
// AI가 준 답을 다섯 칸으로 나눈다
const aiHd = () => [
  ['d', ['소개글', '소개', 'introduction']],
  ['p', ['중요 포인트', '중요포인트', '핵심 포인트', 'key points']],
  ['g', ['장점', 'pros']],
  ['b', ['단점', 'cons']],
  ['r', ['시작 전 준비', '시작전 준비', '준비물', 'before you start']]
];
function aiParse(t) {
  const O = {},
    M = new Map();
  for (const z of mIdx()) {
    const v = `{{${z.t}:${z.k}}}`;
    for (const n of [z.a, z.b]) if (n && !M.has(n)) M.set(n, v);
  }
  {
    const g = gyG();
    for (const { m } of aiSeg(g)) {
      const put = (a, k) => {
        const z = mGet(a, k);
        if (z) M.set(jamo(z.n), `{{${a}:${k}}}`);
      };
      for (const i of m.ps) if ([1, 2].includes(E.N.get(i)?.t)) put('p', i);
      for (const i of m.as) put('a', i);
      for (const [n, s] of m.sk) {
        for (const q of s) put('s', q);
        put('g', n);
      }
    }
  }
  let k = '';
  for (const l0 of t.replace(/\r/g, '').split('\n')) {
    const sub0 = /^\s*#{1,6}\s+\S/.test(l0) || /^\s*\*\*[^*]+\*\*[:：]?\s*$/.test(l0),
      l = l0.replace(/\*\*|__|`/g, '').replace(/\\([~*_[\]()#+\-.!<>|])/g, '$1'),
      h = l.replace(/^[^\p{L}]+/u, ''),
      H = h.toLowerCase();
    let rest = '';
    const hit = aiHd().find(z =>
      z[1].some(x => {
        x = x.toLowerCase();
        if (!H.startsWith(x)) return 0;
        const q = h.slice(x.length);
        if (!/[\p{L}\p{N}]/u.test(q) || /^\s*\([^)]*\)\W*$/.test(q)) {
          rest = '';
          return 1;
        }
        const m = q.match(/^\s*[:：]\s*(.+)$/);
        if (m && !/^\s*[-*•]/.test(l)) {
          rest = m[1];
          return 1;
        }
        return 0;
      })
    );
    if (hit) {
      k = hit[0];
      O[k] = O[k] || [];
      if (rest) O[k].push(rest);
      continue;
    }
    if (!k) continue;
    const t1 = l
        .replace(/^[\s#▶►➤]+/, '')
        .replace(/[:：]\s*$/, '')
        .trim(),
      sub =
        t1 &&
        (sub0 ||
          /^\s*[▶►➤]/.test(l) ||
          (/^\d+\s*구간(?!\s*(부터|까지|에|은|는|의))/.test(t1) && t1.length < 50 && !/[다요]\.?$/.test(t1)) ||
          (k === 'p' && /^(스킬|전직|패시브|장비|무기 세트|Skills|Ascendancy|Passives|Gear|Weapon sets)$/i.test(t1)) ||
          (/^Range \d+\b/i.test(t1) && t1.length < 50 && !/\.$/.test(t1)));
    O[k].push(
      (sub ? `▶ ${t1}` : l).replace(/^(\s*)[*•]\s+/, '$1- ').replace(/\[([^\][\n]{1,60})\](\([^)\s]*\))?/g, (_, n) => M.get(jamo(n)) || n)
    );
  }
  const R = {};
  for (const z in O) {
    const v = O[z]
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
    if (v) R[z] = v.slice(0, 8000);
  }
  return R;
}
let aiPane = 0,
  aiTx = '';
const aiPan = () =>
  `<div class="gi-a"><div class="gi-as"><b>1. AI에게 보내기</b><p>버튼을 누르면 가이드 내용이 복사되고 그 AI가 새 탭으로 열려요. 거기에 붙여 넣으세요.</p><div class="gi-ab"><a class="btn on" data-gaj="1" href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">챗GPT</a><a class="btn on" data-gaj="1" href="https://claude.ai/new" target="_blank" rel="noopener noreferrer">클로드</a><a class="btn on" data-gaj="1" href="https://gemini.google.com/app" target="_blank" rel="noopener noreferrer">제미나이</a><button class="btn" data-gaj="1">복사만 하기</button></div></div><div class="gi-as"><b>2. AI 답 붙여넣기</b><textarea id="gi-at" placeholder="AI가 쓴 답을 통째로 붙여 넣으세요. 바로 다섯 칸에 나눠 넣고 이름은 아이콘으로 바꿔요." aria-label="AI 답 붙여넣기">${esc(aiTx)}</textarea><p class="gi-am" id="gi-am" role="alert"></p><div class="gi-ab"><button class="btn on" data-gaj="put">칸에 넣기</button><button class="btn" data-gaj="off">닫기</button></div></div></div>`;
function aiPut() {
  const g = gyG(),
    er = m => {
      const p = $('gi-am');
      if (p) p.textContent = m;
      else say(m);
      $('gi-at')?.focus();
      return 0;
    };
  if (!aiTx.trim()) return er('AI가 쓴 답을 2번 칸에 먼저 붙여 넣으세요.');
  let R;
  try {
    R = aiParse(aiTx);
  } catch (e) {
    console.error(e);
    R = {};
  }
  const n = GYT.filter(z => R[z[0]]);
  if (!n.length)
    return er('답에서 소개글, 중요 포인트, 장점, 단점, 시작 전 준비 제목을 찾지 못했어요. AI 답을 처음부터 끝까지 복사했는지 확인하세요.');
  aiOld = { g, it: g.it };
  g.it = { ...g.it, ...R };
  aiPane = 0;
  aiTx = '';
  gyStore();
  aiDraw();
  $('t-gin').scrollTop = 0;
  say(`${n.map(z => z[1]).join(', ')} 칸을 채웠어요. AI가 틀릴 수 있으니 읽어 보고 고치세요.`);
  return 1;
}
// 붙여 넣으면 바로 나눠 넣는다. 다섯 칸 중 아무 데나 통째로 붙여 넣어도 된다
$('t-gin').addEventListener(
  'paste',
  e => {
    if (!GM || gyV) return;
    const v = e.clipboardData.getData('text/plain');
    if (e.target.id === 'gi-at') {
      setTimeout(() => {
        aiTx = $('gi-at')?.value || '';
        if (aiTx.trim()) aiPut();
      }, 0);
      return;
    }
    if (e.target.closest('gy-ed') && !e.clipboardData.getData('text/x-esg') && Object.keys(aiParse(v)).length >= 3) {
      e.preventDefault();
      e.stopPropagation();
      aiTx = v;
      aiPut();
    }
  },
  true
);
$('t-gin').addEventListener('input', e => {
  if (e.target.id === 'gi-at') aiTx = e.target.value;
});
$('t-gin').addEventListener('click', e => {
  const b = e.target.closest('[data-gaj]');
  if (!b || !GM || gyV) return;
  const v = b.dataset.gaj,
    g = gyG();
  if (v === '1') {
    if (!aiSeg(g).length) {
      e.preventDefault();
      $('gi-am').textContent = '';
      say('먼저 레벨링 가이드의 전직, 패시브, 스킬, 장비, 무기 세트를 입력하세요. 한 구간만 입력해도 돼요.');
      return;
    }
    copy(aiAsk9(g), '가이드 내용을 복사했어요. AI에 붙여 넣고, 받은 답을 2번 칸에 넣으세요.');
    return;
  }
  if (v === 'off') {
    aiPane = 0;
    aiDraw();
    return;
  }
  aiPut();
});
// ---- 추천 장비 착용: 구간 레벨, 주력 스킬, 이미 찍은 패시브와 전직에 맞춰 빈 부위만 채운다
// 구간이 낮을수록 줄 수를 적게, 높을수록 저항을 많이 본다. 티어는 그 레벨에 붙을 수 있는 가장 높은 것보다 한 단계 낮게 잡는다
// [끝 레벨, 무기 줄 수, 다른 부위 줄 수, 원소 저항 목표, 카오스 목표, 저항 1% 값어치, 피해 1% 값어치, 생명력 1% 값어치, 고유 최대 개수, 호신부 칸]
const GRC = [
  [5, 1, 1, 0, 0, 0, 1, 1, 0, 1],
  [15, 2, 2, 0, 0, 0, 1, 1, 1, 1],
  [32, 3, 2, 20, 0, 0.35, 1, 1, 1, 1],
  [54, 3, 3, 40, 0, 0.6, 0.9, 1.1, 2, 2],
  [65, 4, 4, 60, 0, 1, 0.7, 1.3, 2, 2],
  [89, 4, 4, 75, 30, 1.3, 0.6, 1.4, 2, 3],
  [100, 5, 5, 75, 60, 1.3, 0.8, 1.2, 2, 3]
];
const GRX = /Modifiers? allowed|Socketed Items|Rarity of Items|Maximum Quality|Skill Slot|Abyssal|variant:/,
  GRN =
    /to (?:Fire|Cold|Lightning|Chaos|all Elemental)|maximum (?:Life|Mana|Energy Shield)$|Regeneration|Leech|per enemy|per Enemy|Flask|Charm|Duration of|Duration on|Stun Threshold|Thorns|Light Radius|Rarity|Attribute Requirements|Movement Speed|to Spirit|Revive|Remnant/i;
// 고가 고유는 넣지 않는다
const GRU = new Set([
  'Headhunter',
  'Mageblood',
  "Kalandra's Touch",
  'Temporalis',
  'Astramentis',
  'Heart of the Well',
  'Prism of Belief',
  'From Nothing',
  'Against the Darkness',
  'Megalomaniac',
  'The Adorned',
  "Mahuxotl's Machination",
  'Morior Invictus',
  'Rite of Passage',
  'Seven-League Step',
  'The Flame of Hope',
  'The Hallowed Monarch',
  'Benevolence',
  'Agnar',
  "Atziri's Acuity"
]);
// 엔드게임 허리띠: 효과가 DPS 계산에 안 잡혀서 점수로는 못 고른다. 많이 쓰는 순서로 추천 목록에 넣는다
// 자주 쓰는 고유: 공개된 1.0 빌드 326개(PoB Archives, 2026-12-24)에서 어떤 전직과 스킬이 끼는지 본 것
// [이름, 부위, 쓰는 빌드 수, 전직, 스킬, 조건, 9구간에서만(비싼 것)]
const GRP = [
  ['The Flame of Hope', 'Weapon 1', 20, 'Infiltrator,Deadeye,Acolyte of Chayula,Oracle', 'Gas Arrow,Ice Shot,Into the Breach', () => 0, 1],
  [
    'Greentusk',
    'Weapon 1',
    29,
    'Master at Arms,Acolyte of Chayula,Tactician,Knight',
    'Eviscerate,Perforate,Sword Slash,Worldcutter,Cyclone',
    () => 0,
    0
  ],
  ["Oro's Sacrifice", 'Weapon 1', 8, 'Smith of Kitava', 'Infernal Step,Infernal Cry', () => 0, 0],
  ['Bones of Ullr', 'Boots', 15, '', '', () => r.P.minion, 0],
  ['Birth of Fury', 'Boots', 11, 'Knight,Smith of Kitava,Infiltrator', 'Sword Slash,Gas Arrow', () => 0, 0],
  ['Constricting Command', 'Helmet', 11, 'Knight,Master at Arms', '', () => 0, 0],
  ["Chernobog's Pillar", 'Weapon 2', 12, 'Titan,Ritualist,Master at Arms,Warbringer,Knight,Smith of Kitava,Blood Mage', '', () => 0, 0],
  ['Astramentis', 'Amulet', 6, 'Knight', '', () => 0, 1],
  [
    "Kalandra's Touch",
    'Ring 2',
    20,
    'Infiltrator,Infernalist,Deadeye,Ritualist,Acolyte of Chayula,Blood Mage,Knight,Pathfinder,Smith of Kitava,Stormweaver,Titan',
    '',
    () => 0,
    1
  ],
  ["Coward's Legacy", 'Belt', 17, 'Acolyte of Chayula', '', () => 0, 0]
];
const grPop = S0 => {
  const g = r.P.g.n,
    has = (t, v) => t && t.split(',').includes(v);
  return GRP.filter(([n, id, , a, k, f, e]) => {
    const s = S0.find(s => s.id === id),
      u = D.U.find(u => u.n === n);
    return (
      s &&
      u &&
      lvOk(Math.max(u.l, 1)) &&
      (!e || S.lv > 89) &&
      !(id === 'Belt' && S.lv > 89) &&
      canU(u, s) &&
      (has(a, S.asc) || has(k, g) || f())
    );
  }).sort((x, y) => (has(y[4], g) ? 1 : 0) - (has(x[4], g) ? 1 : 0) || y[2] - x[2]);
};
// 헤드헌터를 더 많이 쓰는 전직. 나머지는 마법사의 피가 앞이다
const GRH = ['Infiltrator', 'Assassin', 'Disciple of Varashta', 'Blood Mage', 'Lich', 'Martial Artist'];
// 많이 쓰는 고유 호신부. 앞에 있을수록 많이 쓴다
const GRC9 = [
  'Nascent Hope',
  "Beira's Anguish",
  'Sanguis Heroum',
  "Arakaali's Gift",
  'The Fall of the Axe',
  'Forsaken Bangle',
  'For Utopia'
];
const GRB = [
    ['Headhunter', '맵핑용. 희귀 몬스터를 잡으면 그 몬스터의 옵션을 잠깐 얻어서 맵을 도는 속도가 빨라져요. 비싸요.'],
    [
      'Mageblood',
      '보스와 생존까지 두루 쓰는 허리띠. 유산 4개가 항상 켜져 있어요. 유산은 무작위로 붙으니 저항, 이동 속도, 스킬 속도, 피해를 확인하고 사세요. 비싸요.'
    ]
  ],
  grBt = () => {
    const L = GRB.map(z => [...z]);
    return GRH.includes(S.asc) ? L : [L[1], L[0]];
  },
  GRL = '고유를 구하기 전까지 쓸 희귀 장비예요.';
const grTy = s => (s.key || '').split('|'),
  grMk = (s, b, l, q = 0) => {
    const o = { ...(s.og || s), im: undefined };
    return { ...IP.slot(rbItem({ b, q, l }), s.id, o, r.P), name: s.name, key: s.key, cu: 1, og: s.og || s };
  };
function grBase(s) {
  const [ty] = grTy(s),
    al = Object.keys(KOI.B).filter(
      n =>
        AF.B[n] &&
        !RFX.test(n) &&
        /[가-힣]/.test(KOI.B[n][0]) &&
        lvOk(KOI.B[n][2]) &&
        bfit(n, rkey(s)) &&
        !(AF.I[n] || []).some(l => GRX.test(l)) &&
        (!/^(Ring|Amulet|Belt)$/.test(ty) || AF.I[n])
    ),
    sm = al.filter(n => KOI.B[n][1] === s.key);
  return (sm.length ? sm : al).sort((a, b) => KOI.B[b][2] - KOI.B[a][2]);
}
function grRun(FU) {
  // FU: 먼저 정한 고유. 고유를 끼운 채로 나머지를 다시 고른다
  const C = GRC.find(z => S.lv <= z[0]) || GRC[GRC.length - 1],
    [, nW, nA, TE, TC, wR, wD, wL, nU, nC] = C,
    T1 = S.lv <= 15,
    ri = {},
    uw = {},
    st = {},
    os = {};
  let E2 = [...r.E];
  E2.swap = r.E.swap;
  const uni = { ...WU, ...FU };
  const dps = (E3, u = uni) => {
      const q = { ...r, E: E3 };
      q.at3 = r.at3;
      const x = K.calc(q, { boss: S.boss, q: S.q, uni: u, part }, nodes);
      return x ? x.a.dps * 0.7 + x.b.dps * 0.3 : 0;
    },
    put = (id, o, L = E2) => {
      const q = L.map(z => (z.id === id ? o : z));
      q.swap = r.E.swap;
      return q;
    };
  const res = E3 => RR0.solve({ ...r, E: E3 }, [{ nodes, slots: E3, uni }])[0].t,
    life = Math.max(60, defOf().life + (r.P.ci ? defOf().es : 0)),
    sp = !r.P.k.attack && !r.P.minion,
    num = l => {
      const n = numsOf(l).map(Math.abs);
      return n.length ? n.reduce((a, b) => a + b, 0) / n.length : 0;
    };
  const UT = SW2 && WS.ut && r.P.g.st.includes('Spell');
  let need = [0, 0, 0, 0];
  const setNeed = () => {
    const t = res(E2);
    need = [0, 1, 2, 3].map(i => Math.max(0, (i === 3 ? TC : TE) - t[i]));
  };
  setNeed();
  // 피해 말고 나머지 값어치
  const val = (L, s, nd) => {
    let v = 0;
    for (const l of L) {
      const n = num(l);
      let m;
      if (/^Minions/.test(l)) v += r.P.minion && /maximum Life/.test(l) ? 0.3 * n : 0;
      else if (UT && /Level of all .*Skills?$/.test(l)) v += /all (?:Spell |Chaos )?Skills?$|all Spell/.test(l) ? 14 * n : 0;
      else if (UT && /increased Cast Speed$/.test(l)) v += 0.5 * n;
      else if (/to maximum Life$/.test(l)) v += r.P.ci ? 0 : ((wL * n) / life) * 100;
      else if (/increased maximum Life$/.test(l)) v += r.P.ci ? 0 : wL * n;
      else if (/to maximum Energy Shield$/.test(l)) v += (((r.P.ci ? wL : wL * 0.6) * n) / life) * 100;
      else if (/increased .*(Armour|Evasion|Energy Shield)/.test(l)) v += 0.06 * n;
      else if (/^\+\d+ to (Armour|Evasion)/.test(l)) v += 0.02 * n;
      else if (/increased Movement Speed$/.test(l) && s.id === 'Boots') v += 2.2 * n;
      else if (/to maximum Mana$/.test(l)) v += (((sp ? 0.22 : 0.08) * n) / Math.max(1, 34 + 4 * S.lv)) * 100;
      else if (/Mana Regeneration/.test(l)) v += sp ? 0.09 * n : 0;
      else if (/to Spirit$/.test(l)) v += S.lv >= 33 ? 0.25 * n : 0;
      else if (/to all Attributes$/.test(l)) v += 0.25 * n;
      else if (/^\+\d+ to (Strength|Dexterity|Intelligence)$/.test(l)) v += 0.1 * n;
      else if ((m = l.match(/to all Elemental Resistances$/))) for (const i of [0, 1, 2]) v += wR * Math.min(n, nd[i]);
      else if ((m = l.match(/to (Fire|Cold|Lightning|Chaos)(?: and (Fire|Cold|Lightning|Chaos))? Resistances?$/)))
        for (const e of [m[1], m[2]])
          if (e) {
            const i = RR0.NE.indexOf(e);
            v += (i === 3 ? 0.6 : 1) * wR * Math.min(n, nd[i]);
          }
    }
    return v;
  };
  const useRes = (L, nd) => {
    const q = [...nd];
    for (const l of L) {
      const n = num(l);
      if (/to all Elemental Resistances$/.test(l)) for (const i of [0, 1, 2]) q[i] = Math.max(0, q[i] - n);
      const m = l.match(/to (Fire|Cold|Lightning|Chaos)(?: and (Fire|Cold|Lightning|Chaos))? Resistances?$/);
      if (m)
        for (const e of [m[1], m[2]])
          if (e) {
            const i = RR0.NE.indexOf(e);
            q[i] = Math.max(0, q[i] - n);
          }
    }
    return q;
  };
  const ord = ['Weapon 1', 'Weapon 2', 'Boots', 'Body Armour', 'Helmet', 'Gloves', 'Belt', 'Amulet', 'Ring 1', 'Ring 2'],
    S0 = r.E.filter(s => !uni[s.id] && !s.cu && s.im?.rar === 'NONE').sort((a, b) => ord.indexOf(a.id) - ord.indexOf(b.id));
  for (const s of S0) {
    const [ty] = grTy(s),
      wp = s.id === 'Weapon 1' || s.name === '보조 무기',
      jw = /^(Ring|Amulet|Belt)$/.test(ty),
      BL = grBase(s);
    if (!BL.length) continue;
    const im = b => (AF.I[b] || []).map(l => (/Charm Slot$/.test(l) ? `Has ${/\(/.test(l) && S.lv >= 30 ? 2 : 1} Charm Slot` : midl(l))),
      d00 = dps(E2);
    let b = BL[0];
    if (wp && r.P.k.attack && !r.P.minion)
      b = BL.slice(0, 6)
        .map(n => [n, dps(put(s.id, grMk(s, n, im(n))))])
        .sort((x, y) => y[1] - x[1])[0][0];
    else if (wp) b = BL.includes(s.rec?.base?.[0]) ? s.rec.base[0] : b;
    else if (jw)
      b = BL.slice(0, 14)
        .map(n => {
          const l = im(n);
          return [
            n,
            val(l, s, need) +
              wD * (d00 ? dps(put(s.id, grMk(s, n, l))) / d00 - 1 : 0) * 100 +
              KOI.B[n][2] * 0.01 +
              (/Has \d Charm/.test(l.join()) ? (S.lv >= 30 ? 14 : 2) * num(l.find(z => /Charm Slot/.test(z))) : 0) +
              (/Life Recovery from Flasks|Flask Charges/.test(l.join()) ? 1 : 0)
          ];
        })
        .sort((x, y) => y[1] - x[1])[0][0];
    const q = S.lv >= 66 && !jw ? 20 : 0,
      A = affs(b)
        .filter(a => !a.d)
        .map(a => {
          let k = -1;
          a.t.forEach((t, i) => {
            if (lvOk(t[0])) k = i;
          });
          return k < 0 ? null : { a, k: Math.max(0, k - 1), l: a.t[Math.max(0, k - 1)][1].map(midl) };
        })
        .filter(Boolean);
    let L = im(b),
      nd = useRes(L, need),
      cnt = { P: 0, S: 0 },
      got = 0,
      on = [];
    const mx = wp ? nW : nA,
      cap = mx < 3 ? 1 : mx < 4 ? 2 : 3; // 마법은 접두 1 + 접미 1, 희귀 3줄은 접두 2 + 접미 1이나 접두 1 + 접미 2
    let d0 = dps(put(s.id, grMk(s, b, L, q))),
      D = null;
    for (let n = 0; n < mx; n++) {
      if (!D || wp)
        D = new Map(
          A.map(z => [z, z.l.every(l => GRN.test(l)) ? 0 : d0 ? (dps(put(s.id, grMk(s, b, [...L, ...z.l], q))) / d0 - 1) * 100 : 0])
        );
      const c = A.filter(z => !on.includes(z) && cnt[z.a.p ? 'P' : 'S'] < cap)
        .map(z => [z, wD * D.get(z) + val(z.l, s, nd)])
        .sort((x, y) => y[1] - x[1])[0];
      if (!c || c[1] < (n > 1 && (!cnt.P || !cnt.S) ? -99 : n ? (wp ? 1 : T1 ? 4 : 1.5) : 0.3)) break;
      const z = c[0];
      let l = z.l; // 저항이 조금만 모자라면 그만큼 낮은 티어로 채운다
      if (l.length === 1) {
        const m = l[0].match(/^\+\d+% to (Fire|Cold|Lightning|Chaos) Resistance$/);
        if (m) {
          const w = nd[RR0.NE.indexOf(m[1])];
          for (let k = 0; k <= z.k; k++) {
            const v = z.a.t[k][1].map(midl);
            if (num(v[0]) >= w) {
              l = v;
              break;
            }
          }
        }
      }
      on.push(z);
      cnt[z.a.p ? 'P' : 'S']++;
      L = [...L, ...l];
      nd = useRes(l, nd);
      got += c[1];
      if (wp) d0 = dps(put(s.id, grMk(s, b, L, q)));
    }
    if (!on.length && !wp && !jw) continue;
    const o = grMk(s, b, L, q),
      d1 = dps(put(s.id, o));
    st[s.id] = { v: wD * (d00 ? (d1 / d00 - 1) * 100 : 0) + val(L, s, need), d: d00 ? d1 / d00 - 1 : 0 };
    ri[s.id] = { b, q, l: L, on: 1, e: 0, m: magZ({ b, l: L }) ? 1 : 0 };
    os[s.id] = on.slice(0, on.length > 2 ? 2 : 1).map(z => z.l.map(tkey).join('/'));
    E2 = put(s.id, o);
    setNeed();
  }
  // 고유: 희귀보다 확실히 좋을 때만
  if (nU && !FU && !SW2) {
    const U = [];
    for (const s of S0) {
      if (!ri[s.id]) continue;
      const E0 = put(s.id, s),
        d0 = dps(E0),
        t0 = res(E0),
        nd = [0, 1, 2, 3].map(i => Math.max(0, (i === 3 ? TC : TE) - t0[i])),
        L0 = ri[s.id].l,
        dR = d0 ? dps(E2) / d0 - 1 : 0,
        vR = wD * dR * 100 + val(L0, s, nd);
      for (const u of D.U) {
        if (
          !canU(u, s) ||
          !lvOk(u.l) ||
          u.l < (S.lv >= 66 ? 40 : S.lv - 22) ||
          GRU.has(u.n) ||
          u.m.some(i =>
            /Corrupted|^-|reduced (?:Maximum|Movement)|cannot|Can't|no Energy|lose |^You have no|Converted to Energy Shield|Recharge Delay|inflicted with|You are|^Take |Total Cast Time|taken|you take|to you\b|yourself|less /i.test(
              D.S[i][0]
            )
          )
        )
          continue;
        const l = u.m.map(i => midl(D.S[i][0])),
          d = d0 ? dps(E0, { ...uni, [s.id]: u }) / d0 - 1 : 0,
          v = wD * d * 100 + val(l, s, nd);
        if (d > dR - 0.05 && v > vR * (S.lv > 65 ? 0.95 : 1.1)) U.push({ s, u, v: v - vR });
      }
    }
    U.sort((a, b) => b.v - a.v);
    const h = new Set(),
      bt = S.lv > 89 && ri.Belt ? 1 : 0;
    if (bt) {
      h.add('Belt');
      uw.Belt = grBt()[0][0];
    }
    for (const [n, id] of grPop(S0.filter(s => ri[s.id])))
      if (!h.has(id)) {
        h.add(id);
        uw[id] = n;
      }
    const h0 = h.size - bt;
    for (const z of U) {
      if (h.size - bt >= Math.max(nU, h0)) break;
      if (h.has(z.s.id) || Object.values(uw).includes(z.u.n)) continue;
      h.add(z.s.id);
      uw[z.s.id] = z.u.n;
    }
    if (h.size) {
      const F = {};
      for (const k in uw) F[k] = D.U.find(u => u.n === uw[k]);
      let q;
      for (;;) {
        q = grRun(F);
        const k = Object.keys(F)
          .filter(k => k !== 'Belt')
          .pop();
        if (q.miss < 8 || !k) break;
        delete F[k];
      }
      q.alt = {};
      for (const k in F) q.alt[k] = ri[k];
      return q;
    }
  }
  // 꼭 챙길 부위: 무기, 장화, 그리고 값어치가 큰 부위
  {
    const R = Object.entries(st)
        .filter(([id]) => ri[id])
        .sort((a, b) => b[1].v - a[1].v),
      k = T1 ? 4 : S.lv <= 32 ? 5 : S.lv <= 54 ? 6 : 8;
    for (const [id] of [...R.filter(z => /^(Weapon 1|Boots)$/.test(z[0])), ...R.filter(z => !/^(Weapon 1|Boots)$/.test(z[0]))].slice(0, k))
      ri[id].e = 1;
  }
  for (const k in FU) uw[k] = FU[k].n;
  return { ri, uw, os, C, miss: Math.max(...need.slice(0, 3)) };
}
// 허리띠가 주는 칸 수만큼 호신부를 채운다
function grChm() {
  const n = chN(),
    ch = { ...S.ch },
    has = new Set();
  for (let k = 1; k <= 6; k++) if (chAt(k)) has.add(chAt(k).b);
  const O = [
    'Thawing Charm',
    'Staunching Charm',
    'Stone Charm',
    'Grounding Charm',
    'Dousing Charm',
    'Antidote Charm',
    'Silver Charm'
  ].filter(b => lvOk(chB(b)[6]) && !has.has(b));
  let c = 0;
  for (let k = n + 1; k <= 6; k++) if (chAt(k)) ch[k] = 0; // 칸이 줄었으면 넘치는 호신부는 뺀다
  const un = S.lv >= 41 ? GRC9.map(chU).filter(u => u && lvOk(u.l)) : [];
  for (let k = 1; k <= n; k++) {
    if (chAt(k)) continue;
    while (un.length && has.has(un[0].b)) un.shift();
    if (un.length && c < (S.lv > 65 ? 6 : 1)) {
      const u = un.shift();
      has.add(u.b);
      ch[k] = { u: u.n };
      c++;
      continue;
    }
    while (O.length && has.has(O[0])) O.shift();
    if (!O.length) continue;
    const b = O.shift(),
      m = [];
    has.add(b);
    for (const [i, id] of ['FlaskChargesUsed', 'CharmIncreasedDuration'].entries()) {
      if (i && S.lv <= 32) break;
      const g = CHM.findIndex(z => z[2] === id);
      if (g < 0 || m.some(z => CHM[z[0]][0] === CHM[g][0]) || !lvOk(chRq(CHM[g][3][0][0]))) continue;
      const t = Math.max(0, chTop(g, S.lv) - 1),
        R = chR(g, t);
      m.push([g, t, R[1] ? Math.round((R[0] + R[1]) / 2) : R[0]]);
    }
    ch[k] = { b, q: 0, m: m.sort((x, y) => x[0] - y[0]) };
    c++;
  }
  S.ch = ch;
  if (ITM)
    for (const k of [1, 2])
      if (!flAt(k)) {
        const b = flBs(k).find(b => ITM.B[b].r[0] <= S.lv);
        if (b) S.fl = { ...S.fl, [k]: { b, q: 0, m: [] } };
      }
  return [c, n];
}
// 세트 2 무기와 보조 무기: 세트 2 스킬에 맞춰 고른다. 함성처럼 무기를 안 타는 스킬은 세트 1 무기를 같이 든다
function grSet2() {
  const u = { ...S.ws.u },
    em = WS.SL.filter(z => z.v === undefined || (z.v === '' && !z.u) || (z.v === '-' && u[z.id] === undefined));
  if (!em.length) return 0;
  let c = 0;
  const sp = WS.c.g.st.includes('Spell');
  if ((WS.ut && !sp) || (WS.c.w === r.P.weapon && !WS.ut)) {
    for (const z of em)
      if (r.E.some(s => s.id === z.id) && (z.id === 'Weapon 2' || WS.can)) {
        u[z.id] = '=';
        c++;
      }
    if (c) {
      S.ws = { ...S.ws, u };
      draw1();
      return c;
    }
  }
  const q = on2(() => grRun()),
    R = { ...S.ws.r };
  for (const id of ['Weapon 1', 'Weapon 2']) {
    if (!q.ri[id] && !q.uw[id]) continue;
    c++;
    if (q.uw[id]) u[id] = q.uw[id];
    else {
      R[id] = { ...q.ri[id], e: undefined };
      u[id] = '@r';
    }
  }
  S.ws = { ...S.ws, u, r: R };
  draw1();
  return c;
}
async function grGo(b) {
  if (IM) {
    say('PoB로 불러온 구간에는 추천 장비를 채울 수 없어요.');
    return;
  }
  if (S.nm || !X) {
    say('추천 장비는 주력 스킬에 맞춰 골라요. 스킬 화면에서 주력 스킬을 먼저 고르세요.');
    return;
  }
  if (b) {
    b.disabled = true;
    b.textContent = '고르는 중…';
  }
  await new Promise(f => setTimeout(f, 30));
  try {
    await loadAF();
    await loadJD().catch(() => {});
  } catch (e) {
    gear();
    say('장비 자료를 받지 못했어요. 다시 눌러 주세요.');
    return;
  }
  let q;
  try {
    q = grRun();
  } catch (e) {
    console.error(e);
    gear();
    say('추천 장비를 고르지 못했어요. 다시 눌러 주세요.');
    return;
  }
  const n = Object.keys(q.ri).length + Object.keys(q.uw).length;
  gyAll();
  gyUT = Date.now();
  const w = {};
  for (const k in WU) w[k] = WU[k].n;
  S.uni = 2;
  S.uw = { ...w, ...q.uw };
  S.ri = { ...S.ri, ...q.ri };
  S.os = { ...S.os, ...q.os };
  if (S.fg) {
    S.fg = { ...S.fg };
    for (const k in q.ri) delete S.fg[k];
  }
  RB = null;
  gen(1);
  // 세트 2 무기
  let w2 = 0;
  if (S.lv >= SPL9 && ws2On()) w2 = grSet2();
  // 찍은 주얼 슬롯
  let j = 0;
  if (JD) {
    const F = jSock().filter(i => !jAt(i));
    if (F.length) {
      const R = jRec(),
        z = R.find(z => z.n === (S.lv >= 66 ? 4 : S.lv >= 33 ? 3 : 2)) || R[0];
      if (z) {
        S.jw = { ...S.jw };
        for (const i of F) {
          S.jw[i] = { id: `g${i}`, n: '', b: z.b, l: [...z.l] };
          j++;
        }
      }
    }
  }
  const [c, cn1] = grChm();
  gen(1);
  gyUT = Date.now();
  // 고유를 넣은 부위에는 대신 쓸 장비도 추천 목록에 넣어 둔다. 작성자가 이미 만든 목록은 그대로 둔다
  {
    const s = gySg(),
      A = { ...s.alt },
      un = n => {
        const u = D.U.find(u => u.n === n);
        return { o: { uw: n }, k: [u.k || n, n], q: 'u', v: 0, rs: null, d: '' };
      };
    for (const k in q.alt || {}) {
      if (A[k]?.length || !q.uw[k]) continue;
      const z = q.alt[k],
        L =
          k === 'Belt' && S.lv > 89
            ? [...grBt(), ...(S.asc === 'Acolyte of Chayula' ? [["Coward's Legacy", '이 전직이 가장 많이 쓰는 허리띠예요.']] : [])].map(
                ([n, d]) => ({ ...un(n), d: T(d) })
              )
            : [un(q.uw[k])];
      if (z) L.push({ o: { ri: z }, k: [KOI.B[z.b][0], z.b], q: magZ(z) ? 'mg' : 'ra', v: 0, rs: null, d: T(GRL) });
      A[k] = L;
    }
    s.alt = A;
  }
  gyPut(1);
  gySum();
  gear();
  guide();
  $('t-gear').scrollTop = 0;
  say(
    n || j || c || w2
      ? `${S.lv}레벨까지 낄 수 있는 추천 장비를 채웠어요: ${[n ? `장비 ${n}개` : '', w2 ? `${RM(2)} 무기 ${w2}개` : '', j ? `주얼 ${j}개` : '', c ? `호신부 ${c}개 (칸 ${cn1}개)` : ''].filter(Boolean).join(', ')}. 부위를 누르면 고칠 수 있어요.`
      : (gyU.pop(), '빈 부위가 없어서 채울 것이 없어요.')
  );
}
// ---- 플라스크, 호신부, 희귀 주얼 시뮬레이션: 장비 시뮬레이션과 같은 틀. SZ: 지금 만드는 것
let SZ = null;
const JTL = ['Time-Lost Ruby', 'Time-Lost Emerald', 'Time-Lost Sapphire', 'Time-Lost Diamond'],
  JBT = { Ruby: 1, Emerald: 2, Sapphire: 4, Diamond: 8 },
  jRad = b => /^Time-Lost /.test(b),
  jBit = b => JBT[b.replace('Time-Lost ', '')] || 0;
// 베이스에 붙을 수 있는 주얼 옵션. 옵션 모양: { m 원본, p 접두, l 문구, d 종류, tg 태그, ro 역할 }
let jAM = null;
const jAll = () => {
    if (!jAM || jAM.J !== JD)
      jAM = {
        J: JD,
        L: [
          ...JD.M.map((m, i) => ({
            m,
            p: m[0] === 'P',
            l: m[1],
            d: 0,
            rd: 0,
            bt: m[2] | 8,
            tg: JD.T?.[i] || '',
            ro: '',
            id: m[4][0] ? `explicit.stat_${m[4][0]}` : 0
          })),
          ...(JD.X || []).map(m => ({
            m,
            p: m[0] === 'P',
            c: m[0] === 'C',
            l: m[1],
            d: m[5],
            rd: m[6],
            bt: m[2],
            tg: m[7],
            ro: m[8],
            id: m[4][0]
          }))
        ].map((o, i) => ({ ...o, i }))
      };
    return jAM.L;
  },
  jFit = (o, b) => !!(o.bt & jBit(b)) && (o.rd === 2 || !!o.rd === jRad(b));
// 저장된 주얼의 옵션 줄을 옵션 단위로 나눈다. 두 줄짜리와 수치가 맞는 쪽을 먼저 고른다
const jIn = (o, l) =>
  l.every((q, j) => {
    const n = numsOf(q).map(Math.abs);
    return toks(o.l[j]).every((z, x) => n[x] >= Math.abs(z.lo) - 1e-9 && n[x] <= Math.abs(z.hi) + 1e-9);
  });
function jSeg(J) {
  const O = [],
    on = new Set(),
    K0 = J.l.map(tkey),
    // 묶음 옵션의 줄 번호. 줄이 떨어져 있어도 찾고, 하나라도 없으면 null
    ixOf = (L, i, f = (l, k) => tkey(l) === k) => {
      const ix = [];
      for (const l of L) {
        const ok = j => j < K0.length && !on.has(j) && !ix.includes(j) && f(l, K0[j]),
          j = ix.length || !ok(i) ? (ix.length && ok(ix.at(-1) + 1) ? ix.at(-1) + 1 : K0.findIndex((_, x) => ok(x))) : i;
        if (j < 0) return null;
        ix.push(j);
      }
      return ix.includes(i) ? ix : null;
    };
  if (J.u === HW) {
    for (let i = 0; i < J.l.length;) {
      if (on.has(i)) {
        i++;
        continue;
      }
      const m = jFind(J.l[i], 1, J.b),
        ix = (m && ixOf(m[1], i)) || [i];
      ix.forEach(z => on.add(z));
      O.push({ i, ix, o: m ? { m, p: m[0] === 'P', l: m[1], d: 0, id: m[4][0] ? `desecrated.stat_${m[4][0]}` : 0 } : null });
      i++;
    }
    return O;
  }
  const A = jAll().filter(o => !o.c && jFit(o, J.b)),
    rd = jRad(J.b);
  for (let i = 0; i < J.l.length; i++) {
    if (on.has(i)) continue;
    let b = null,
      bx = [i],
      v = -1;
    for (const o of A) {
      const n = o.l.length,
        ix = ixOf(o.l, i, (l, k) => tkey(l) === k || (rd && tkey(jIL(l)) === k));
      if (!ix) continue;
      const fit = jIn(
          o,
          ix.map(z => J.l[z])
        ),
        tg = o.d && ix.some(z => J.x?.[z] === jXk(o.d));
      // 떨어진 줄은 심연 표시가 있거나, 옵션 줄이 4개를 넘어 묶음이 확실할 때만 묶는다
      if (n > 1 && ix.some((z, x) => z !== i + x) && !(fit && (tg || J.l.length > 4))) continue;
      const w = (fit ? 10 : 0) + n + (tg ? 5 : 0);
      if (w > v) {
        v = w;
        b = o;
        bx = ix;
      }
    }
    bx.forEach(z => on.add(z));
    O.push({ i, ix: bx, o: b });
  }
  return O;
}
const jXk = d => (d === 1 ? 'd' : d === 2 ? 'm' : ''),
  jmL = (l, k) =>
    k > 1
      ? l.replace(/\d+(?:\.\d+)?/g, v => {
          const d = (v.split('.')[1] || '').length,
            e = 10 ** d;
          return (Math.floor(v * k * e + 0.001) / e).toFixed(d);
        })
      : l,
  jEff = J => [...J.l.map((l, i) => jmL(l, J.cs?.[i])), ...(J.cl || [])];
// 반경 옵션은 '반경 내 … 패시브 스킬이' 부분을 떼고 짧게 보여 준다
const JRX = /^(Small|Notable) Passive Skills in Radius also grant /,
  jIL = l => l.replace(JRX, ''),
  jRS = l => {
    const m = l.match(JRX);
    return m ? `<small>${m[1] === 'Small' ? '반경 내 소형 패시브 스킬에 부여' : '반경 내 주요 패시브 스킬에 부여'}</small>` : '';
  },
  jRadE = J => J.l.map(l => l.match(/^Upgrades Radius to (.+)$/)).find(Boolean)?.[1] || 'Small',
  jRadN = J => ({ Small: '소형', Medium: '중형', Large: '대형' })[jRadE(J)] || '소형';

// 만들어 둔 플라스크와 호신부 (이 컴퓨터의 브라우저)
let fcM = null;
const fcG = () => {
    if (fcM) return fcM;
    try {
      const q = JSON.parse(localStorage.getItem('poe2fc') || '{}');
      return q && typeof q === 'object' ? q : {};
    } catch (e) {
      return {};
    }
  },
  fcP = q => {
    try {
      localStorage.setItem('poe2fc', JSON.stringify(q));
      fcM = null;
    } catch (e) {
      fcM = q;
    }
  },
  fcK = k => (k.startsWith('Charm') ? 'ch' : k === 'Flask 1' ? 'f1' : 'f2');
const fcL = k =>
    (Array.isArray(fcG()[fcK(k)]) ? fcG()[fcK(k)] : [])
      .map((c, i) => [c, i])
      .filter(
        ([c]) =>
          c &&
          Array.isArray(c.m) &&
          (k.startsWith('Charm') ? chB(c.b) && c.m.every(z => CHM[z[0]]?.[3][z[1]]) : ITM?.B[c.b] && c.m.every(z => ITM.F[z[0]]?.[4][z[1]]))
      ),
  fcH = k => {
    const L = fcL(k),
      f = !k.startsWith('Charm');
    return L.length
      ? `<div class="gv-rc sv"><small class="dim">만들어 둔 ${f ? '플라스크' : '호신부'} ${L.length}개</small>${L.map(([c, i]) => `<div><b class="${c.m.length ? 'mg' : ''}">${esc(f ? flNm(c) : chBn(c.b))}</b><small>${c.m.map(m => esc(f ? flKo(m) : chKo(m))).join('<br>')}</small><span><button class="btn" data-fcw="${i}">착용</button> <button class="btn" data-fcx="${i}">삭제</button></span></div>`).join('')}</div>`
      : '';
  };

// 옵션을 고르는 고유 주얼: 우물의 심장(접두 2, 접미 2), 믿음의 분광기(스킬 1개), 창백한 군주의 요구(친화력 2~3개)
const szU = u => SZ.u === u,
  szAf = ['lesser', 'moderate', 'greater'],
  hwO = m => ({ m, p: m[0] === 'P', l: m[1], d: 0, tg: '', ro: 'u', id: m[4][0] ? `desecrated.stat_${m[4][0]}` : 0 }),
  pbO = g => ({ g, p: true, l: [`+(1-3) to Level of all ${g} Skills`], d: 0, tg: '', ro: 'u', id: 0 }),
  pbG = l => (l || '').match(/^\+\d to Level of all (.+) Skills$/)?.[1];
function szUq(J, o = {}) {
  const cl = J.cl?.length ? { l: J.cl.slice(0, 1), o: jAll().find(o => o.c && tkey(o.l[0]) === tkey(J.cl[0])) || null } : null;
  SZ = { k: 'jw', u: J.u, b: J.b, q: 0, ct: '', c: J.c ? 'o' : 0, cl, L: [], n0: '', id: o.id, node: o.node, pk: {}, cat: 1, at: 'jw' };
  if (szU(HW)) SZ.L = jSeg(J).map(z => ({ o: z.o ? hwO(z.o.m) : null, l: z.ix.map(i => J.l[i]) }));
  else if (szU(PB)) {
    const g = pbG(J.l[0]);
    if (g) SZ.L = [{ o: pbO(g), l: [J.l[0]] }];
  } else {
    SZ.af = Object.fromEntries(szAf.map(t => [t, psG(J.l, t)]));
    SZ.cat = 'lesser';
  }
}
const afL = (a = SZ.af) =>
  szAf
    .map(t => a[t])
    .filter(Boolean)
    .map(psL);

const szF = () => SZ.k === 'fl',
  szJw = () => SZ.k === 'jw',
  szPh = () => SZ.at === 'ph';
// 고를 수 있는 옵션 { i, p, T 단계 수, lv(t) 요구 레벨, tx(t, v) 문구, R(t) 범위 }
const szA = () =>
  szF()
    ? flG(SZ.n).map(([z, g]) => ({
        i: g,
        p: z[0] === 'P',
        T: z[4].length,
        lv: t => chRq(z[4][t][0]),
        R: t => flR(g, t),
        tx: (t, v) => flKo([g, t, v])
      }))
    : CHM.map((z, g) => ({
        i: g,
        p: z[0] === 'P',
        T: z[3].length,
        lv: t => chRq(z[3][t][0]),
        R: t => chR(g, t),
        tx: (t, v) => chKo([g, t, v])
      }));
const szTop = o => {
    let k = 0;
    for (let t = 0; t < o.T; t++) if (o.lv(t) <= S.lv) k = t;
    return k;
  },
  szPk = o => SZ.pk[o.i] ?? (SZ.pk[o.i] = szTop(o)),
  szMd = (o, t) => {
    const [a, b] = o.R(t);
    return b ? Math.round((a + b) / 2) : a;
  };
const szNew = (k, n, c) => {
    SZ = { k, n, b: c.b, q: c.q || 0, L: c.m.map(z => [...z]), c: c.c ? 1 : 0, pk: {}, cat: 1 };
  },
  szC = () => ({ b: SZ.b, q: +SZ.q || 0, m: [...SZ.L].sort((a, b) => szSd(b) - szSd(a)).map(z => [...z]), ...(SZ.c ? { c: 1 } : {}) }),
  szSd = z => ((szF() ? ITM.F[z[0]] : CHM[z[0]])[0] === 'P' ? 1 : 0);
// 희귀 주얼 열기. 접두 다음 접미로 놓고, 모르는 줄은 기타로 남긴다
function szJ(J, o = {}) {
  const L = jSeg(J).map(z => ({ o: z.o, l: z.ix.map(i => J.l[i]), co: J.c && J.ce === z.i ? 1 : 0 })),
    cl = J.cl?.length ? { l: J.cl.slice(0, 1), o: jAll().find(o => o.c && tkey(o.l[0]) === tkey(J.cl[0])) || null } : null;
  SZ = {
    k: 'jw',
    b: J.b,
    q: J.q ?? 20,
    ct: J.ct || '',
    c: J.c || 0,
    cl,
    L,
    n0: J.n || '',
    id: o.id,
    node: o.node,
    im: J.im,
    pk: {},
    cat: 1,
    at: 'jw'
  };
  if (SZ.c === 1) SZ.c = 'n';
}
const szN = p => SZ.L.filter(z => (szJw() ? z.o && !!z.o.p === !!p : szSd(z) === p)).length,
  szHas = ro => SZ.L.find(z => z.o?.ro === ro),
  szMx = p => (!szJw() ? 1 : SZ.u ? Math.max(2, szN(p)) : 2 + (SZ.c === (p ? 'p' : 's') ? 1 : 0) + (szHas(p ? 'pa' : 'sa') ? 1 : 0)),
  szOp = p => !SZ.c || (szJw() && SZ.c === (p ? 'p' : 's'));
// 제련된 기폭제와 '접두·접미 효과 증가'로 각 옵션이 몇 배가 되는지
const szK = z => {
  if (!z.o || z.o.ro || !/\d/.test(z.l.join('')) || /^Upgrades Radius/.test(z.l[0])) return 1;
  const t = z.o.tg.split(','),
    e = szHas(z.o.p ? 'pe' : 'se');
  return 1 + (SZ.ct && CATT[SZ.ct].some(c => t.includes(c)) ? (+SZ.q || 0) / 100 : 0) + (e ? numsOf(e.l[0])[0] / 100 : 0);
};
function szJo(L0 = SZ.L, o = {}) {
  if (SZ.u) {
    const cl = o.cl !== undefined ? o.cl : SZ.c === 'o' && SZ.cl ? SZ.cl.l : null;
    return {
      id: SZ.id,
      n: '',
      b: SZ.b,
      u: SZ.u,
      l: o.af ? afL(o.af) : SZ.af ? afL() : [...L0].sort((a, b) => (b.o?.p ? 1 : 0) - (a.o?.p ? 1 : 0)).flatMap(z => z.l),
      ...(SZ.c ? { c: SZ.c } : {}),
      ...(cl ? { cl } : {})
    };
  }
  const L = [...L0].sort((a, b) => (z => (z.o ? (z.o.p ? 0 : 1) : 2))(a) - (z => (z.o ? (z.o.p ? 0 : 1) : 2))(b)),
    l = [],
    x = {},
    cs = {},
    tg = {},
    sd = {},
    S0 = SZ.L;
  let ce;
  SZ.L = L0;
  try {
    for (const z of L) {
      const k = szK(z);
      if (z.co) ce = l.length;
      for (const q of z.l) {
        const i = l.length;
        if (k > 1) cs[i] = +k.toFixed(4);
        if (z.o) sd[i] = z.o.p ? 'P' : 'S';
        if (z.o?.d) x[i] = jXk(z.o.d);
        if (z.o?.tg) tg[i] = z.o.tg;
        l.push(q);
      }
    }
  } finally {
    SZ.L = S0;
  }
  const cl = o.cl !== undefined ? o.cl : SZ.c === 'o' && SZ.cl ? SZ.cl.l : null,
    P = L.filter(z => z.o?.p).length,
    Q = L.filter(z => z.o && !z.o.p).length,
    ob = q => Object.keys(q).length;
  return {
    id: SZ.id,
    n: SZ.n0 || `${gn(r.P.g)} ${jbn(SZ.b)}`,
    b: SZ.b,
    l,
    ...(L.length === P + Q && P < 2 && Q < 2 ? { mg: 1 } : {}),
    ...(ob(x) ? { x } : {}),
    ...(ob(cs) ? { cs } : {}),
    ...(ob(sd) ? { sd } : {}),
    ...(SZ.ct ? { ct: SZ.ct, q: +SZ.q || 0, ...(ob(tg) ? { tg } : {}) } : {}),
    ...(SZ.c ? { c: SZ.c } : {}),
    ...(ce !== undefined && SZ.c ? { ce } : {}),
    ...(cl ? { cl } : {})
  };
}
// 주얼을 끼울 자리: 고른 칸, 이미 끼운 칸, 빈 칸 순서. 반경 옵션은 자리에 따라 값이 달라진다
const szNd = () => (szPh() ? ((r.J || []).find(q => q.sin)?.node ?? -9) : (SZ.node ?? (SZ.id ? jWh(SZ.id)[0] : undefined))),
  szAt = () => {
    const n = szNd();
    return n ?? jSock().find(i => !jAt(i)) ?? 0;
  };
const szJ2 = J => {
    const nd = szNd(),
      l = jEff(J);
    return [...(r.J || []).filter(q => q.node !== nd), { lines: szPh() ? l.map(x2) : l, tr: [], node: szAt(), raw: '' }];
  },
  szDp = J => {
    const r9 = X && { ...r, J: J.l.length || J.cl ? szJ2(J) : (r.J || []).filter(q => q.node !== szNd()) };
    if (r9) r9.at3 = DFN(r9, nodes, WU, null);
    /* 마나, 생명력, 능력치에 따라 오르는 피해도 반영 */ const x = X && K.calc(r9, { boss: S.boss, q: S.q, uni: WU, part }, nodes);
    return x ? x.a.dps : 0;
  };
const szSt = (n, b, w, up) => `<span><small>${n}</small><b>${b}</b>${w ? ` <b class="${up ? 'up' : 'dn'}">${w}</b>` : ''}</span>`;
function szHead() {
  if (!szJw()) {
    const c = szC(),
      v = szF() ? flCal(c) : chCal(c),
      rq = szF() ? flRq(c) : chLv(c),
      u = `${Math.floor(v.mx / Math.max(1, v.us))}번`;
    return (
      (szF() ? szSt('회복량', v.am.toLocaleString()) + szSt('회복 시간', v.d ? `${v.d}초` : '즉시') : szSt('지속시간', `${v.d}초`)) +
      szSt('연속 사용', u) +
      szSt('착용 레벨', rq)
    );
  }
  const J = szJo(),
    r2 = { ...r, J: szJ2(J) },
    v = szDp(J),
    d = X ? v / Math.max(1, X.a.dps) - 1 : 0,
    a = RR0.solve(r2, [{ nodes, slots: r.E, uni: WU }])[0],
    D1 = DFN(r2, nodes, WU, a),
    l0 = defOf().life,
    z = RSV[0],
    sg = n => (n ? `${n > 0 ? '+' : '−'}${Math.abs(n).toLocaleString()}` : '');
  return (
    (X ? szSt('DPS', fm(v), Math.abs(d) >= 0.0005 ? pcD(d) : '', d > 0) : '') +
    szSt('생명력', D1.life.toLocaleString(), sg(D1.life - l0), D1.life > l0) +
    ['화염 저항', '냉기 저항', '번개 저항', '카오스 저항']
      .map((n, i) => (a.v[i] !== z.v[i] ? szSt(n, `${a.v[i]}%`, sg(a.v[i] - z.v[i]), a.v[i] > z.v[i]) : ''))
      .join('')
  );
}
const szB = (c, t, d, x) => `<button class="btn${x ? ' rmv' : ''}" data-sz="${c}"${d ? ' disabled' : ''}>${t}</button>`,
  szTi = (o, t, at, lk) =>
    `<select ${at}${lk ? ' disabled' : ''} aria-label="티어">${Array.from({ length: o.T }, (_, i) => o.T - 1 - i)
      .map(
        i =>
          `<option value="${i}"${i === t ? ' selected' : ''}${lvOk(o.lv(i)) ? '' : ' disabled'}>T${o.T - i}${lvOk(o.lv(i)) ? '' : ` (${o.lv(i)}레벨부터)`}</option>`
      )
      .join('')}</select>`;
function szSl(z, i) {
  if (!szJw()) {
    const o = szA().find(o => o.i === z[0]),
      [a, b] = o.R(z[1]),
      nm = lbN(o.tx(z[1], z[2])),
      lk = !!SZ.c;
    return `<div class="sl"><span class="n" title="${esc(o.tx(z[1], z[2]))}">${esc(nm)}</span><button class="x" data-sz="rm:${i}"${lk ? ' disabled' : ''} aria-label="${esc(nm)} 빼기">✕</button><span class="v">${szTi(o, z[1], `data-szt="${i}"`, lk)}${b ? `<input type="number" step="any" min="0" value="${z[2]}" data-szv="${i}"${lk ? ' disabled' : ''} aria-label="${esc(nm)} 수치"><span>${a}~${b}</span>` : ''}</span></div>`;
  }
  const c = i === 'c',
    lk = !!SZ.c && !c && !z.co,
    nm = z.o?.g ? jko(z.l[0]).replace(/ ?\+?\d+/, '') : smNm(z.l.map(jIL)),
    k = c ? 1 : szK(z),
    F = z.l
      .flatMap((l, j) => numsOf(l).map((v, x) => ({ j, x, v: Math.abs(v), t: z.o ? toks(z.o.l[j])[x] : null })))
      .filter(f => !f.t || f.t.r),
    bad = F.some(f => f.t && (f.v < Math.abs(f.t.lo) || f.v > Math.abs(f.t.hi)));
  return `<div class="sl${bad ? ' bad' : ''}"><span class="n" title="${esc(z.l.map(jko).join('\n'))}">${esc(nm)}${k > 1 ? ` <small class="bo">×${fmN(k)}</small>` : ''}</span>${z.o?.d === 1 ? smTg('d') : z.o?.d === 2 ? smTg('m') : ''}<button class="x" data-sz="rm:${i}"${lk ? ' disabled' : ''} aria-label="${esc(nm)} 빼기">✕</button><span class="v">${F.map(f => `<input type="number" step="any" min="0" value="${f.v}" data-szv="${i}" data-rj="${f.j}" data-rx2="${f.x}"${lk ? ' disabled' : ''} aria-label="${esc(nm)} 수치">${f.t ? `<span>${rgT(Math.abs(f.t.lo), Math.abs(f.t.hi))}</span>` : ''}`).join('') || '<span>고정 수치</span>'}</span></div>`;
}
const szAd = (c, t, d) => `<div class="sl em0"><button class="em" data-sz="cat:${c}"${d ? ' disabled' : ''}>+ ${t}</button></div>`;
function szLeft() {
  const jw = szJw(),
    sec = (c, h) => `<section class="p ${SMC[c]}${SZ.cat === c ? ' sel' : ''}">${h}</section>`,
    box = c => {
      const L = SZ.L.map((z, i) => [z, i]).filter(([z]) => (jw ? z.o && !!z.o.p === !!c : szSd(z) === c)),
        m = szMx(c),
        op = szOp(c);
      return sec(
        c,
        `<button class="h" data-sz="cat:${c}" aria-pressed="${SZ.cat === c}"><b class="${SMC[c]}x">${SMN[c]}</b><span>${L.length} / ${m}${op ? '' : ' (잠김)'}</span></button>${L.map(([z, i]) => szSl(z, i)).join('')}${szAd(c, `${SMN[c]} 추가`, !op).repeat(Math.max(0, m - L.length))}`
      );
    };
  const ot = jw ? SZ.L.map((z, i) => [z, i]).filter(([z]) => !z.o) : [],
    on = !!SZ.c,
    body = !on
      ? ''
      : !jw
        ? '<div class="rn"><span>퀄리티를 23%까지 올릴 수 있어요</span></div>'
        : `<div class="pick t3" role="group" aria-label="타락 결과">${[
            ['o', '고정 옵션'],
            ['p', '접두 1개 추가'],
            ['s', '접미 1개 추가']
          ]
            .map(([k, t]) => `<button data-sz="cm:${k}" aria-pressed="${SZ.c === k}">${t}</button>`)
            .join('')}</div>${SZ.c === 'o' ? (SZ.cl ? szSl(SZ.cl, 'c') : szAd(2, '고정 옵션 고르기')) : ''}`;
  return `<section class="p st"><div class="h"><b>${jw ? '착용 후 스탯' : szF() ? '플라스크 수치' : '호신부 수치'}</b></div><div id="rbh">${szHead()}</div></section>${box(1)}${box(0)}${ot.length ? `<section class="p"><div class="h"><b>기타 옵션</b></div>${ot.map(([z, i]) => szSl(z, i)).join('')}</section>` : ''}${sec(2, `<div class="hd"><div class="h"><b class="ccx">타락 부여</b>${on ? COR : ''}</div><button class="btn sw" data-sz="cor" aria-pressed="${on}">${on ? '타락 해제' : '타락시키기'}</button></div>${body}`)}`;
}
let szG = [];
const szLs = (G, n, hint, o) => {
  G = G.filter(g => g.L.length);
  szG = G.map(g => g.k);
  const op = G.some(g => !smShut.has(g.k));
  return `<div class="mh">${o.t || ''}<b>${o.nm || '붙을 수 있는 옵션'} ${n}개</b><i>${hint}</i></div><div class="th"><span>옵션 <button class="ga" data-sz="ga">${op ? '모두 접기' : '모두 펼치기'}</button></span><span>${o.lv ? '티어' : ''}</span><span class="r">${o.lv ? '요구 레벨' : X ? 'DPS' : ''}</span><span></span></div><div class="ls" data-rbl="z${esc(o.k)}" tabindex="0" aria-label="목록">${G.map(
    (g, x) => {
      const q = !smShut.has(g.k);
      return `<button class="gh ${g.c}" style="top:${x * 36}px;bottom:${(G.length - 1 - x) * 36}px" data-sz="g:${g.k}" aria-expanded="${q}"><i>${q ? '▾' : '▸'}</i><b>${g.n}</b><span>${g.h}</span><em>${g.L.length}개</em></button>${q ? g.L.join('') : ''}`;
    }
  ).join('')}</div>`;
};
// ---- 고유 주얼 옵션 고르기: 왼쪽 고른 옵션, 가운데 고를 수 있는 옵션, 오른쪽 고유 카드
let szQ = '';
const szLK = '타락해서 바꿀 수 없어요. 타락 해제를 누르면 바꿀 수 있어요.',
  // 다 골랐는지: 우물의 심장 4개, 믿음의 분광기 1개, 창백한 군주의 요구는 하위와 중위(상위는 없을 수 있다)
  szFul = () => (SZ.af ? !!(SZ.af.lesser && SZ.af.moderate) : SZ.L.length >= (szU(HW) ? 4 : 1));
function szCfL() {
  const lk = !!SZ.c,
    n = SZ.af ? szAf.filter(t => SZ.af[t]).length : SZ.L.length,
    m = SZ.af ? 3 : szU(HW) ? 4 : 1,
    C = SZ.af ? psC() : 0,
    body = SZ.af
      ? PST.map(([t, k]) => {
          const a = SZ.af[t],
            q = a && AFFI[a];
          return a
            ? `<div class="rn an${SZ.cat === t ? ' at' : ''}"><button class="rnb" data-sz="cat:${t}" aria-pressed="${SZ.cat === t}"><span>${esc(psN(a))}</span><small>${Math.min(C(q[0]), q[1].length)} / ${q[1].length} 켜짐</small></button><button class="x" data-sz="af:${t}:"${lk ? ' disabled' : ''} aria-label="${esc(psN(a))} 빼기">✕</button></div>`
            : `<div class="sl em0${SZ.cat === t ? ' at' : ''}"><button class="em" data-sz="cat:${t}"${lk ? ' disabled' : ''}>+ ${k} 친화력 고르기</button></div>`;
        }).join('')
      : SZ.L.map(szSl).join('') + szAd(1, '옵션 고르기', lk).repeat(Math.max(0, m - n));
  return `<section class="p st"><div class="h"><b>착용 후 스탯</b></div><div id="rbh">${szHead()}</div></section><section class="p pp${SZ.cat !== 2 ? ' sel' : ''}"><button class="h" data-sz="cat:${SZ.af ? 'lesser' : 1}"><b class="ppx">고른 옵션</b><span>${n} / ${m}${lk ? ' (잠김)' : ''}</span></button>${body}</section><section class="p cc${SZ.cat === 2 ? ' sel' : ''}"><div class="hd"><div class="h"><b class="ccx">타락 부여</b>${lk ? COR : ''}</div><button class="btn sw" data-sz="cor" aria-pressed="${lk}">${lk ? '타락 해제' : '타락시키기'}</button></div>${lk ? (SZ.cl ? szSl(SZ.cl, 'c') : szAd(2, '고정 옵션 고르기')) : ''}</section>${wnN(jnG(SZ))}`;
}
const szCfg = () =>
  `<div id="szk" class="sm nt ue"><div class="sm-t"><h2><span class="sm-k bl">${smTk()}</span></h2><span class="sp"></span><button class="btn on" data-sz="wr"${szFul() ? ' title="보관함에 넣고 끼워요"' : ' disabled title="옵션을 다 고르면 켜져요"'}>착용</button><button class="btn" data-sz="x">닫기</button></div><div class="sm-g"><div class="c L" data-rbl="l">${szCfL()}</div><section class="p M">${szMid()}</section><div class="c R" id="gvpv">${szPv()}</div></div></div>`;
function szUm() {
  const lk = !!SZ.c,
    b0 = X ? szDp(szJo()) : 0,
    q = nzt(szQ),
    ht = t => !q || nzt(t).includes(q),
    bt = (v, on, x) => szB(v, on ? '빼기' : '고르기', lk || x, on),
    out = (t, L, h, A = '') => `${wnHd(t, L.length ? `고를 수 있는 ${t} ${L.length}개` : '', lk ? szLK : h || wnO())}${wnQi('szq', szQ, '이름·효과 검색')}${wnL(A + (L.join('') || '<p class="dim">검색 결과가 없어요</p>'))}`;
  if (szU(HW)) {
    const now = SZ.L.map(z => JD.H.indexOf(z.o?.m))
        .sort()
        .join(),
      b9 = X ? szDp({ l: [] }) : 0,
      g9 = new Set(SZ.L.map(z => z.o?.m[3])),
      pt = m => `<b class="${m[0] === 'P' ? 'ppx' : 'ssx'}">${m[0] === 'P' ? '접두' : '접미'}</b>`,
      A = q
        ? ''
        : jHW()
            .map(z =>
              wnR({
                t: `${T('추천 조합', 'Suggested set')}: ${z.t}`,
                s: z.L.map(m => `${pt(m)} ${m[1].map(l => esc(jko(top1(l)))).join(', ')}`).join('<br>'),
                d: b9 ? szDp({ l: z.l }) / b9 - 1 : undefined,
                b: szB(`hw:${z.k}`, z.id === now ? '적용됨' : '적용', lk || z.id === now),
                c: z.id === now ? 'on' : ''
              })
            )
            .join(''),
      L = JD.H.map((m, i) => ({ m, i }))
        .filter(z => ht(z.m[1].map(l => l + koL(l)).join(' ')))
        .map((z, x) => {
          const k = SZ.L.findIndex(q => q.o?.m === z.m),
            h = k >= 0;
          return {
            ...z,
            x,
            k,
            h,
            d: !b0
              ? 0
              : h
                ? b0 / Math.max(1, szDp(szJo(SZ.L.filter((_, i) => i !== k)))) - 1
                : szDp(szJo([...SZ.L, { o: hwO(z.m), l: z.m[1].map(midl) }])) / b0 - 1
          };
        })
        .sort((a, b) => Math.round((b.d - a.d) * 1e4) || a.x - b.x)
        .map(z =>
          wnR({
            t: z.m[1].map(l => smRg(l)).join('<br>'),
            s: pt(z.m),
            d: z.d,
            b: z.h ? bt(`rm:${z.k}`, 1) : bt(`hu:${z.i}`, 0, szN(z.m[0] === 'P' ? 1 : 0) >= 2 || g9.has(z.m[3])),
            c: z.h ? 'on' : ''
          })
        );
    return out('옵션', L, '', A);
  }
  if (szU(PB)) {
    const on = SZ.L[0]?.o?.g,
      bz = X ? szDp({ l: [] }) : 0,
      mn = [r.P.g.n, ...(WS?.c?.g ? [WS.c.g.n] : [])],
      N = new Set();
    return out(
      '스킬',
      D.G0.filter(g => !N.has(g.n) && N.add(g.n) && ht(g.k + g.n))
        .map(g => ({ g, m: mn.includes(g.n) }))
        .sort((a, b) => (b.g.n === r.P.g.n) - (a.g.n === r.P.g.n) || b.m - a.m || gn(a.g).localeCompare(gn(b.g), 'ko'))
        .map(({ g, m }) =>
          wnR({
            t: esc(gn(g)),
            s: m ? '내 주력 스킬' : '',
            d: m && bz ? szDp({ l: [`+3 to Level of all ${g.n} Skills`] }) / bz - 1 : undefined,
            b: on === g.n ? bt('rm:0', 1) : bt(`pb:${g.n}`, 0),
            c: on === g.n ? 'on' : ''
          })
        ),
      X ? '스킬 레벨 +3 기준' : ''
    );
  }
  const c = SZ.cat,
    C = psC(),
    a0 = { ...SZ.af, [c]: '' },
    bz = X ? szDp(szJo([], { af: a0 })) : 0;
  return out(
    '친화력',
    psKs(c)
      .filter(k => ht(psN(k) + k + psTag()[AFFI[k][0]] + AFFI[k][1].map(jko).join(' ')))
      .map(k => ({ k, d: bz ? szDp(szJo([], { af: { ...a0, [c]: k } })) / bz - 1 : 0, n: Math.min(C(AFFI[k][0]), AFFI[k][1].length) }))
      .sort((a, b) => Math.round((b.d - a.d) * 1e4) || b.n - a.n || psN(a.k).localeCompare(psN(b.k), 'ko'))
      .map(({ k, d, n }) => {
        const [t, E9] = AFFI[k],
          on = SZ.af[c] === k;
        return wnR({
          t: esc(psN(k)),
          s: `${psTag()[t]} 옵션이 붙은 장비 ${C(t)}개${E9.map((l, i) => `<br><span class="${i < n ? 'lt' : 'df'}">${esc(jko(l))}</span>`).join('')}`,
          d,
          b: on ? bt(`af:${c}:`, 1) : bt(`af:${c}:${k}`, 0),
          c: on ? 'on' : ''
        });
      })
  );
}
function szMid() {
  if (SZ.u && SZ.cat !== 2) return szUm();
  const jw = szJw(),
    c = SZ.cat,
    lk = !!SZ.c;
  let G,
    hint = '',
    n = 0;
  if (!jw) {
    hint = lk ? '타락해서 바꿀 수 없어요. 타락 해제를 누르면 바꿀 수 있어요.' : '접두 1개, 접미 1개까지 붙어요.';
    const A = szA();
    n = A.length;
    G = [1, 0].map(p => ({
      k: 'z' + p,
      c: p ? 'zp' : 'zs',
      n: SMN[p],
      h: '',
      L: A.filter(o => +o.p === p).map(o => {
        const i = SZ.L.findIndex(z => z[0] === o.i),
          h = i >= 0,
          t = h ? SZ.L[i][1] : szPk(o),
          [a, b] = o.R(t);
        return `<div class="tr${h ? ' on' : ''}"><b><div>${esc(o.tx(t, b ? `(${a}~${b})` : a))}</div></b>${szTi(o, t, h ? `data-szt="${i}"` : `data-szp="${o.i}"`, lk)}<span class="lv">${Math.max(1, o.lv(t))}</span>${h ? szB(`rm:${i}`, '빼기', lk, 1) : szB(`ad:${o.i}`, '추가', lk || !lvOk(o.lv(t)))}</div>`;
      })
    }));
  } else {
    const cor = c === 2,
      on = o => (cor ? SZ.cl?.o === o : SZ.L.some(z => z.o === o)),
      full = !cor && szN(c) >= szMx(c),
      off = cor ? SZ.c !== 'o' : !szOp(c),
      cur = szJo(),
      b0 = X ? szDp(cur) : 0,
      bC = cor && b0 ? szDp(szJo(SZ.L, { cl: null })) : 0,
      md = o => o.l.map(midl),
      has = new Set(SZ.L.filter(z => z.o && !z.o.d).map(z => z.o.m[3]));
    const L = jAll()
      .filter(o => jFit(o, SZ.b) && (cor ? o.c : !o.c && o.p === !!c))
      .map((o, x) => {
        const h = on(o),
          z = { o, l: md(o) };
        let d = 0;
        if (b0)
          d = cor
            ? szDp(szJo(SZ.L, { cl: md(o) })) / Math.max(1, bC) - 1
            : h
              ? b0 / Math.max(1, szDp(szJo(SZ.L.filter(z => z.o !== o)))) - 1
              : szDp(szJo([...SZ.L, z])) / b0 - 1;
        return { o, h, d, x };
      })
      .sort((a, b) => Math.round((b.d - a.d) * 1e4) || a.x - b.x);
    n = L.length;
    hint = cor
      ? off
        ? '왼쪽에서 타락시키고 고정 옵션을 고르세요.'
        : SZ.cl
          ? '다른 걸 고르면 바뀌어요.'
          : ''
      : off
        ? '타락해서 바꿀 수 없어요. 타락 해제를 누르면 바꿀 수 있어요.'
        : full
          ? `${szMx(c)}개가 다 찼어요. 하나를 빼세요.`
          : jRad(SZ.b)
            ? szAt()
              ? '지금 찍은 반경 안 패시브 수로 계산해요'
              : '주얼 슬롯을 찍으면 반경 옵션도 계산해요'
            : X
              ? 'DPS가 많이 오르는 순'
              : '';
    const row = ({ o, h, d }) => {
      const i = cor ? 'c' : SZ.L.findIndex(z => z.o === o),
        z = cor ? SZ.cl : SZ.L[i];
      return `<div class="tr${h ? ' on' : ''}"><b>${o.l.map(l => `<div>${smRg(jIL(l))}</div>`).join('')}${jRS(o.l[0])}</b><span></span>${smPc(d)}${h ? szB(`rm:${i}`, '빼기', !!SZ.c && !cor && !z.co, 1) : szB(`ad:${o.i}`, '추가', off || (full && !(o.d && SZ.L.some(z => z.o?.d === o.d && !z.co === !SZ.c && z.o.p === o.p))) || (!cor && has.has(o.m[3]) && !o.d))}</div>`;
    };
    G = cor
      ? [{ k: 'zc', c: 'g4', n: '고정 옵션', h: '타락으로만 붙음', L: L.map(row) }]
      : [
          [0, 'g0', '일반', ''],
          [2, 'g6', '액체 감정', '해당 액체 감정으로만 붙음, 아이템마다 1개'],
          [1, 'g1', '심연', '아이템마다 1개']
        ].map(([k, c9, t, h]) => ({ k: 'zj' + k, c: c9, n: t, h, L: L.filter(z => z.o.d === k).map(row) }));
  }
  return szLs(G, n, hint, jw ? { t: `<b class="${SMC[c]}x">${SMN[c]}</b>`, k: 'j' + c + SZ.b } : { lv: 1, k: SZ.k });
}
// 필수 표시와 거래소 체크를 저장하는 칸 이름
const szId = () => (szJw() ? (szPh() ? 'Phyl' : 'Jewel ' + (gJn + 1)) : `${szF() ? 'Flask' : 'Charm'} ${SZ.n}`);
const szPv = () => {
  const k = szJw() ? (szPh() ? 'Phyl' : 'Jewel') : `${szF() ? 'Flask' : 'Charm'} ${SZ.n}`;
  let z;
  if (szJw()) {
    const J = szJo();
    z = gJw({ ...J, n: SZ.n0 });
    if (!SZ.u && !SZ.L.length) {
      z.rar = 'no';
      z.n2 = '일반';
    }
  } else z = szF() ? gFl(SZ.n, szC()) : gCh(SZ.n, szC());
  return gCard(k, z, { noPin: !GM, id: szId(), trx: szId() });
};
function szBox() {
  if (SZ.u) return szCfg();
  const jw = szJw(),
    lk = !!SZ.c,
    ds = lk ? ' disabled' : '',
    mx = jw ? 20 : lk ? 23 : 20;
  SZ.q = Math.max(0, Math.min(mx, Math.round(+SZ.q) || 0));
  const op = (v, t, l) =>
    `<option value="${esc(v)}"${v === SZ.b ? ' selected' : lvOk(l) ? '' : ' disabled'}>${esc(t)}${l ? ` (레벨 ${l})` : ''}</option>`;
  const bs = jw
        ? [...JBS, ...JTL].map(b => op(b, jbn(b), 0))
        : szF()
          ? flBs(SZ.n).map(b => op(b, T(KOI.B[b][0], b), ITM.B[b].r[0] || 1))
          : CHB.map(b => op(b[0], chBn(b[0]), b[6]));
  return `<div id="szk" class="sm${jw ? ' nt' : ''}"><div class="sm-t"><h2>${smTi()}</h2><label>종류${kindSel(jw ? (szPh() ? 'Phyl' : 'Jewel') : `${szF() ? 'Flask' : 'Charm'} ${SZ.n}`, lk)}</label><label>베이스<select id="sz-b"${ds}>${bs.join('')}</select></label>${
          jw
            ? `<label>제련된 기폭제<select id="sz-ct"${ds}><option value="">없음</option>${Object.keys(CTN)
                .map(k => `<option value="${esc(k)}"${k === SZ.ct ? ' selected' : ''}>${esc(CTN[k].match(/\((.+)\)/)[1])}</option>`)
                .join('')}</select></label>`
            : ''
        }<label>퀄리티<input type="number" id="sz-q" min="0" max="${mx}" value="${jw && !SZ.ct ? 0 : SZ.q}"${jw && (lk || !SZ.ct) ? ' disabled' : ''}><span>% (최대 ${mx})</span></label><span class="sp"></span><button class="btn" data-sz="sv" title="${jw ? '끼지 않고 내 주얼 보관함에 넣어요' : `끼지 않고 만들어 둔 ${szF() ? '플라스크' : '호신부'}에 넣어요`}">저장</button><button class="btn on" data-sz="wr"${jw ? ' title="보관함에 넣고 끼워요"' : ''}>착용</button>${jw ? jTr(szJo(), 1, szId()) : szF() ? flTr(szC(), szId()) : chTr(szC(), szId())}<button class="btn" data-sz="x">취소</button></div><div class="sm-g"><div class="c L" data-rbl="l">${szLeft()}${wnN(jw ? jnB(SZ.b) : gNw ? (szF() ? '플라스크' : '호신부') : szF() ? T(KOI.B[SZ.b]?.[0], SZ.b) : chBn(SZ.b))}</div><section class="p M">${szMid()}</section><div class="c R" id="gvpv">${szPv()}</div></div></div>`;
}
// 한도를 넘은 옵션은 뒤에서부터 뺀다
const szTrim = () => {
  if (szJw())
    for (const p of [1, 0])
      for (;;) {
        if (szN(p) <= szMx(p)) break;
        const L = SZ.L.filter(z => z.o && +z.o.p === p),
          q = [...L].reverse().find(z => !z.o.ro) || L[L.length - 1];
        SZ.L = SZ.L.filter(z => z !== q);
      }
};
const szUp = f => rbUp(f);
function szSave() {
  // 주얼: 보관함에 넣는다. 못 넣으면 0
  if (SZ.af && !(SZ.af.lesser && SZ.af.moderate)) {
    say('하위 친화력과 중위 친화력을 고르세요.');
    return 0;
  }
  if (!SZ.af && !SZ.L.length) {
    say('옵션을 1개 이상 넣으세요.');
    return 0;
  }
  const L = jwG();
  if (!SZ.id) SZ.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const J = szJo(),
    i = L.findIndex(z => z.id === J.id);
  if (i >= 0) L[i] = jClean(J);
  else {
    if (L.length >= 200) {
      SZ.id = undefined;
      say('200개까지 저장할 수 있어요. 안 쓰는 주얼을 지우세요.');
      return 0;
    }
    L.unshift(jClean(J));
  }
  if (!jwP(L)) say('이 브라우저에 저장하지 못했어요. 지금 화면에서만 쓸 수 있어요.');
  return J;
}
function szAct(v) {
  const i = v.indexOf(':'),
    c = i < 0 ? v : v.slice(0, i),
    a = i < 0 ? '' : v.slice(i + 1),
    f = `[data-sz="${CSS.escape(v)}"]`,
    jw = szJw();
  if (c === 'x') {
    SZ = null;
    gUp();
    return;
  }
  if (c === 'cat') {
    SZ.cat = szAf.includes(a) ? a : +a;
    if (!jw) smShut.delete('z' + a);
    szUp(f);
    return;
  }
  if (c === 'g') {
    const t = document.querySelector(f);
    if (smJump(t)) return;
    smShut.has(a) ? smShut.delete(a) : smShut.add(a);
    szUp(f);
    return;
  }
  if (c === 'ga') {
    const op = szG.some(k => !smShut.has(k));
    szG.forEach(k => (op ? smShut.add(k) : smShut.delete(k)));
    szUp(f);
    return;
  }
  if (c === 'ad') {
    if (!jw) {
      if (SZ.c) return;
      const o = szA().find(o => o.i === +a),
        t = szPk(o);
      SZ.L = SZ.L.filter(z => szSd(z) !== +o.p);
      SZ.L.push([o.i, t, szMd(o, t)]);
      SZ.cat = +o.p;
    } else {
      const o = jAll()[+a],
        z = { o, l: o.l.map(midl), co: SZ.c ? 1 : 0 };
      if (o.c) {
        SZ.cl = z;
        SZ.c = 'o';
      } else {
        if (!szOp(+o.p)) return;
        const L = o.d ? SZ.L.filter(q => q.o?.d !== o.d || (SZ.c && !q.co)) : SZ.L;
        if (o.d && L.some(q => q.o?.d === o.d)) {
          say('이 종류의 옵션은 아이템마다 1개만 붙어요.');
          return;
        }
        SZ.L = [...L, z];
        if (szN(+o.p) > szMx(+o.p)) {
          SZ.L = SZ.L.filter(q => q !== z);
          szUp();
          return;
        }
        szTrim();
      }
    }
    szUp();
    return;
  }
  if (c === 'rm') {
    if (a === 'c') SZ.cl = null;
    else {
      const z = SZ.L[+a];
      if (SZ.c && !z.co) return;
      SZ.L = SZ.L.filter(q => q !== z);
      szTrim();
    }
    szUp();
    return;
  }
  if (SZ.u && !SZ.c) {
    // 고유 주얼 옵션 고르기
    if (c === 'hw') {
      SZ.L = jHW()
        .find(z => z.k === a)
        .L.map(m => ({ o: hwO(m), l: m[1].map(top1) }));
      szUp();
      return;
    }
    if (c === 'hu') {
      const m = JD.H[+a];
      if (szN(m[0] === 'P' ? 1 : 0) < 2) SZ.L = [...SZ.L, { o: hwO(m), l: m[1].map(midl) }];
      szUp();
      return;
    }
    if (c === 'pb') {
      SZ.L = [{ o: pbO(a), l: [`+${numsOf(SZ.L[0]?.l[0] || '+3')[0]} to Level of all ${a} Skills`] }];
      szUp();
      return;
    }
    if (c === 'af') {
      const i = a.indexOf(':');
      SZ.af = { ...SZ.af, [a.slice(0, i)]: a.slice(i + 1) };
      szUp();
      return;
    }
  }
  if (c === 'cor' && SZ.u) {
    SZ.c = SZ.c ? 0 : 'o';
    SZ.cl = null;
    SZ.cat = SZ.c ? 2 : SZ.af ? 'lesser' : 1;
    szUp(f);
    return;
  }
  if (c === 'cor') {
    const on = !SZ.c;
    SZ.L = SZ.L.filter(z => !z.co);
    SZ.cl = null;
    SZ.c = on ? (jw ? 'n' : 1) : 0;
    if (jw) SZ.cat = on ? 2 : SZ.cat === 2 ? 1 : SZ.cat;
    szTrim();
    szUp(f);
    return;
  }
  if (c === 'cm') {
    if (SZ.c === a) return;
    SZ.L = SZ.L.filter(z => !z.co);
    SZ.cl = null;
    SZ.c = a;
    SZ.cat = a === 'o' ? 2 : a === 'p' ? 1 : 0;
    szTrim();
    szUp(f);
    return;
  }
  if (c === 'sv') {
    if (jw) {
      const J = szSave();
      if (!J) return;
      const w = jWh(J.id);
      if (w.length)
        jGo(() => {
          const m = { ...S.jw };
          w.forEach(k => {
            m[k] = jClean(J);
          });
          S.jw = m;
        });
      else szUp(f);
      say(`${jnm(J)}: 보관함에 저장했어요.`);
      return;
    }
    const k = `${szF() ? 'Flask' : 'Charm'} ${SZ.n}`,
      q = fcG(),
      y = fcK(k),
      L = Array.isArray(q[y]) ? q[y] : [],
      z = szC();
    if (L.some(o => JSON.stringify(o) === JSON.stringify(z))) {
      say('이미 만들어 둔 목록에 있어요.');
      return;
    }
    if (L.length >= 12) {
      say('12개까지 넣을 수 있어요. 안 쓰는 것을 지우세요.');
      return;
    }
    fcP({ ...q, [y]: [...L, z] });
    szUp(f);
    say('만들어 둔 목록에 넣었어요. 장비 화면 오른쪽에서 낄 수 있어요.');
    return;
  }
  if (c === 'wr') {
    if (jw) {
      const ph = szPh(),
        nd = SZ.node;
      if (ph && SZ.u) {
        say('성구함에는 고유 주얼을 못 끼워요.');
        return;
      }
      const J = szSave();
      if (!J) return;
      SZ = null;
      if (ph) {
        jGo(() => {
          S.sj = jClean(J);
        });
        say(`${jnm(J)}: 성구함에 끼웠어요.`);
        return;
      }
      if (!jPut(J, nd ?? jWh(J.id)[0])) gUp();
      return;
    }
    const z = szC(),
      n = SZ.n;
    if (szF()) {
      if (!lvOk(flRq(z))) {
        lvSay(flNm(z), flRq(z));
        return;
      }
      SZ = null;
      flPut(n, z);
      say(`${flNm(z)}: 착용했어요.`);
    } else {
      if (!lvOk(chLv(z))) {
        lvSay(chBn(z.b), chLv(z));
        return;
      }
      SZ = null;
      chPut(n, z);
      say(`${chBn(z.b)}: 호신부 ${n}에 끼웠어요.`);
    }
  }
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-sz],[data-fcw],[data-fcx]');
  if (!b || b.disabled) return;
  const d = b.dataset;
  if (d.sz !== undefined) {
    if (SZ) szAct(d.sz);
    return;
  }
  const q = fcG(),
    y = fcK(gk),
    i = +(d.fcw ?? d.fcx),
    c = q[y]?.[i],
    n = +gk.slice(-1);
  if (!c) return;
  if (d.fcx !== undefined) {
    fcP({ ...q, [y]: q[y].filter((_, j) => j !== i) });
    gUp();
    return;
  }
  const f = y !== 'ch',
    lv = f ? flRq(c) : chLv(c),
    nm = f ? flNm(c) : chBn(c.b);
  if (!lvOk(lv)) {
    lvSay(nm, lv);
    return;
  }
  (f ? flPut : chPut)(n, JSON.parse(JSON.stringify(c)));
  say(`${nm}: 착용했어요.`);
});
let szT = 0;
document.addEventListener('input', e => {
  const t = e.target;
  if (SZ && t.id === 'szq') {
    szQ = t.value.trim();
    const p = t.selectionStart;
    document.querySelector('#szk .M').innerHTML = szMid();
    const q = $('szq');
    q.focus();
    q.setSelectionRange(p, p);
    return;
  }
  if (!SZ || t.value?.trim() === '') return;
  const lz = () => {
    clearTimeout(szT);
    szT = setTimeout(() => {
      if (!SZ || !$('rbh')) return;
      $('rbh').innerHTML = szHead();
      $('gvpv').innerHTML = szPv();
    }, 120);
  };
  if (t.id === 'sz-q') {
    SZ.q = Math.max(0, Math.min(szJw() || !SZ.c ? 20 : 23, Math.round(+t.value) || 0));
    lz();
    return;
  }
  const k = t.dataset?.szv;
  if (k === undefined) return;
  const v = Math.abs(+t.value || 0);
  if (!szJw()) {
    const z = SZ.L[+k],
      [a, b] = szA()
        .find(o => o.i === z[0])
        .R(z[1]);
    if (v >= a && v <= b) {
      z[2] = v;
      lz();
    }
    t.classList.toggle('bad', v < a || v > b);
    return;
  }
  const z = k === 'c' ? SZ.cl : SZ.L[+k],
    j = +t.dataset.rj,
    x = +t.dataset.rx2,
    o = numsOf(z.l[j])[x],
    g = z.o ? toks(z.o.l[j])[x] : null,
    bad = g && (v < Math.abs(g.lo) || v > Math.abs(g.hi));
  t.closest('.sl').classList.toggle('bad', !!bad);
  if (bad) return;
  z.l = z.l.map((l, i) => (i === j ? setNum(l, x, o < 0 ? -v : v) : l));
  lz();
});
document.addEventListener('change', e => {
  const t = e.target,
    d = t.dataset || {};
  if (!SZ) return;
  if (t.id === 'sz-q') {
    smLate(() => {
      if (SZ) szUp('#sz-q');
    });
    return;
  }
  if (t.id === 'sz-ct') {
    if (t.value && !SZ.ct && !SZ.q) SZ.q = 20;
    SZ.ct = t.value;
    szUp('#sz-ct');
    return;
  }
  if (d.szv !== undefined) {
    smLate(() => {
      if (SZ) szUp(`[data-szv="${d.szv}"]${d.rj !== undefined ? `[data-rj="${d.rj}"][data-rx2="${d.rx2}"]` : ''}`);
    });
    return;
  }
  if (t.id === 'sz-b') {
    SZ.b = t.value;
    if (szJw()) {
      SZ.L = SZ.L.filter(z => !z.o || jFit(z.o, SZ.b));
      szTrim();
      if (SZ.n0 && [...JBS, ...JTL].some(b => SZ.n0.endsWith(jbn(b)))) SZ.n0 = '';
    }
    szUp('#sz-b');
    return;
  }
  if (d.szt !== undefined || d.szp !== undefined) {
    const h = d.szt !== undefined,
      o = szA().find(o => o.i === (h ? SZ.L[+d.szt][0] : +d.szp)),
      k = +t.value;
    SZ.pk[o.i] = k;
    if (h) SZ.L[+d.szt] = [o.i, k, szMd(o, k)];
    szUp(`[data-sz${h ? 't' : 'p'}="${h ? d.szt : d.szp}"]`);
  }
});
// ---- 트리 지도
const cv = $('cv'),
  cx = cv.getContext('2d');
let vw = { x: 0, y: 0, z: 0.03, ok: 0 },
  sel = null,
  W = 0,
  H = 0;
function size() {
  const b = cv.getBoundingClientRect(),
    d = Math.min(2, devicePixelRatio || 1);
  if (!b.width) return;
  W = b.width;
  H = b.height;
  cv.width = W * d;
  cv.height = H * d;
  cx.setTransform(d, 0, 0, d, 0, 0);
}
function fit() {
  if (!W) return;
  const L = [
    r.T.start,
    ...(plE() ? plAll().map(o => o[0]) : nodes),
    ...(!plE() && SETS() ? WS.B : []),
    ...(IM && ADV?.tr?.part ? ADV.tr.part.add : [])
  ].map(i => E.N.get(i));
  const a = Math.min(...L.map(n => n.x)),
    b = Math.max(...L.map(n => n.x)),
    c = Math.min(...L.map(n => n.y)),
    d = Math.max(...L.map(n => n.y));
  const w9 = (plE() && innerWidth > 1180) || bvOn(),
    tp = w9 ? 50 : 0,
    bt = w9 ? 34 : 0,
    z = Math.min((W - 90 - tp) / Math.max(1, b - a), (H - 90 - tp - bt) / Math.max(1, d - c), 0.2);
  vw = { x: (a + b) / 2, y: (c + d) / 2 - (tp - bt) / 2 / z, z, ok: 1 };
  paint();
}
const sx = n => (n.x - vw.x) * vw.z + W / 2,
  sy = n => (n.y - vw.y) * vw.z + H / 2;
let raf = 0;
const paint = () => {
  if (!raf)
    raf = requestAnimationFrame(() => {
      raf = 0;
      render();
      plPop();
    });
};
function edge(n, m) {
  const A = arc(n, m);
  cx.moveTo(sx(n), sy(n));
  if (A) cx.arc(sx(A), sy(A), A.r * vw.z, A.p, A.p + A.d, A.d < 0);
  else cx.lineTo(sx(m), sy(m));
}
// 번호표: 주요 노드마다 하나. 서로 겹치면 밀어내고 원래 자리와 선으로 잇는다
let BD = [];
function badges(L) {
  BD = L.map((n, i) => ({ n, no: i + 1 }));
}
// 능력치 노드: 고른 능력치 색(힘 빨강, 민첩 녹색, 지능 파랑). 확대하면 글자도 넣는다
const ATC = ['#ff6b5e', '#4fd97a', '#5b9dff'],
  ATN = () => (S.lang === 'en' ? ['S', 'D', 'I'] : ['힘', '민', '지']),
  atOf = i => (plE() ? plAt1(i) : tset === 2 && WS?.q?.at?.[i] !== undefined ? WS.q.at[i] : (r.at[i] ?? S.gp?.at?.[i])) ?? gpAb();
// 안 찍은 노드 그림은 검게 덮어 어둡게 한다(숫자가 작을수록 어둡다)
const NDA = 0.36;
// 노드 크기: 찍었든 안 찍었든 지도와 함께 커지고 작아진다. 멀리서는 점으로 보일 만큼만 조금 키우고(nF), 찍은 노드는 거기에 조금 더(nG)
const RR = [34, 62, 86, 34, 60, 110],
  nF = z => 1.5 + 0.4 * Math.max(0, Math.min(1, (0.25 - z) / 0.17)),
  nG = z => 1 + 0.35 * Math.max(0, Math.min(1, (0.12 - z) / 0.08)),
  nR = (n, z, o) =>
    n.t === 1 || n.t === 2
      ? RR[n.t] * z * nF(z) * (o ? nG(z) : 1)
      : Math.max(
          o ? [1.5, 0, 0, 1.8, 3, 5][n.t] : [0.8, 0, 0, 0.8, 1.6, 3][n.t],
          RR[n.t] * z * (o ? 1 + (nF(z) - 1) * 0.6 : 1),
          o && n.t === 3 ? 60 * z : 0
        );
function render() {
  if (!r || !W) return;
  const ac = EC[r.P.mainEl],
    df = '#6fdcab',
    V0 = VN(),
    on = new Set([r.T.start, ...V0.slice(0, shown)]),
    all = new Set([r.T.start, ...V0]),
    z = vw.z,
    Q = SETS();
  if (Q) for (const i of Q[tset === 2 ? 1 : 2]) all.add(i);
  const PA = new Set(IM && tset === 1 && ADV?.tr?.part ? ADV.tr.part.add : []);
  for (const i of PA) all.add(i);
  const GV = gvNow();
  const sOf = i => (Q ? (Q[1].has(i) ? 1 : Q[2].has(i) ? 2 : 0) : 0),
    cross = (p, q) => sOf(p) && sOf(q) && sOf(p) !== sOf(q);
  cx.clearRect(0, 0, W, H);
  cx.imageSmoothingQuality = 'high';
  const vis = n => {
    const x = sx(n),
      y = sy(n);
    return x > -60 && x < W + 60 && y > -60 && y < H + 60;
  };
  const edges = (f, c, w) => {
    cx.strokeStyle = c;
    cx.lineWidth = w;
    cx.lineCap = 'round';
    cx.beginPath();
    for (const n of E.N.values())
      if (!n.hid)
        for (const j of n.a)
          if (j > n.id) {
            const m = E.N.get(j);
            if (m && !m.hid && f(n, m) && (vis(n) || vis(m))) edge(n, m);
          }
    cx.stroke();
  };
  if (!mine) edges((a, b) => a.t !== 5 && b.t !== 5 && !(on.has(a.id) && on.has(b.id)), '#2c343f', Math.max(0.6, 8 * z));
  edges(
    (a, b) => all.has(a.id) && all.has(b.id) && !(on.has(a.id) && on.has(b.id)) && !cross(a.id, b.id),
    '#5d6b7e',
    Math.max(1.2, 16 * z)
  );
  edges((a, b) => on.has(a.id) && on.has(b.id) && !sOf(a.id) && !sOf(b.id), '#cdb6ae', Math.max(1.5, 16 * z));
  if (Q)
    for (const k of [1, 2])
      edges((a, b) => on.has(a.id) && on.has(b.id) && (sOf(a.id) === k || sOf(b.id) === k), SETC[k], Math.max(2, 22 * z));
  for (const n of E.N.values()) {
    const gv = !on.has(n.id) && GV.has(n.id),
      h = gv || all.has(n.id),
      o = gv || on.has(n.id);
    if (n.hid || !vis(n) || (mine && !h)) continue;
    const x = sx(n),
      y = sy(n);
    if (PA.has(n.id)) {
      const q = nR(n, z, 1);
      cx.fillStyle = '#33404a';
      cx.strokeStyle = '#7fd0ff';
      cx.lineWidth = 2;
      cx.setLineDash([4, 3]);
      cx.beginPath();
      cx.arc(x, y, q, 0, 7);
      cx.fill();
      cx.stroke();
      cx.setLineDash([]);
      if (sel === n.id) {
        cx.strokeStyle = '#fff';
        cx.lineWidth = 3;
        cx.beginPath();
        cx.arc(x, y, q + 5, 0, 7);
        cx.stroke();
      }
      continue;
    }
    const kn = n.t === 1 || n.t === 2,
      q = nR(n, z, h),
      pc = kn && q >= 5 && (z >= 0.04 ? nicC(n.id) : nicP(n.id));
    cx.beginPath();
    if (n.t === 4 || (n.t === 2 && !pc && q >= 5)) {
      cx.moveTo(x, y - q);
      cx.lineTo(x + q, y);
      cx.lineTo(x, y + q);
      cx.lineTo(x - q, y);
      cx.closePath();
    } else cx.arc(x, y, q, 0, 7);
    cx.fillStyle = o
      ? n.t === 5
        ? '#fff6ee'
        : n.t === 3
          ? ATC[atOf(n.id)]
          : n.t === 4
            ? '#ff9ac2'
            : rcol(rolOf(n).ax)
      : h
        ? '#5d6b7e'
        : kn && q >= 5
          ? '#1a2028'
          : n.t
            ? '#4a5562'
            : '#333c47';
    cx.fill();
    if (kn && !pc && !o && q >= 5) {
      cx.strokeStyle = '#3c4652';
      cx.lineWidth = 1.5;
      cx.stroke();
    }
    if (o && n.t === 3) {
      cx.strokeStyle = '#fff';
      cx.lineWidth = Math.max(0.8, 8 * z);
      cx.stroke();
      if (q >= 7.5) {
        cx.fillStyle = '#0d1014';
        cx.textAlign = 'center';
        cx.textBaseline = 'middle';
        cx.font = `700 ${Math.round(q * 1.15)}px 'IBM Plex Sans KR',sans-serif`;
        cx.fillText(ATN()[atOf(n.id)], x, y + q * 0.06);
      }
    }
    {
      if (pc) {
        cx.fillStyle = '#000';
        cx.fill();
        cx.globalAlpha = o ? 1 : NDA;
        cx.drawImage(pc, x - q, y - q, q * 2, q * 2);
        cx.globalAlpha = 1;
        cx.strokeStyle = o ? rcol(rolOf(n).ax) : '#3c4652';
        cx.lineWidth = o ? Math.max(1.5, 9 * z) : Math.max(0.8, 6 * z);
        cx.beginPath();
        cx.arc(x, y, q, 0, 7);
        cx.stroke();
      }
    }
    if (gv) {
      cx.strokeStyle = '#ffd76a';
      cx.lineWidth = Math.max(2, 14 * z);
      cx.setLineDash([6, 4]);
      cx.beginPath();
      cx.arc(x, y, q + Math.max(4, 14 * z), 0, 7);
      cx.stroke();
      cx.setLineDash([]);
    }
    if (sOf(n.id)) {
      cx.globalAlpha = o ? 1 : 0.45;
      cx.strokeStyle = SETC[sOf(n.id)];
      cx.lineWidth = o ? Math.max(1.2, 14 * z) : 1;
      cx.beginPath();
      cx.arc(x, y, q + Math.max(1, 10 * z), 0, 7);
      cx.stroke();
      cx.globalAlpha = 1;
    }
    if (sel === n.id) {
      cx.strokeStyle = '#fff';
      cx.lineWidth = 3;
      cx.beginPath();
      cx.arc(x, y, q + 5, 0, 7);
      cx.stroke();
    }
  }
  if (plE()) {
    const v = plLv(),
      { f } = plR();
    if (!(plK() && v === f)) {
      cx.strokeStyle = '#fff';
      cx.lineWidth = 2.5;
      for (const o of plAll()) {
        const n = o[1] === v && E.N.get(o[0]);
        if (n && vis(n)) {
          cx.beginPath();
          cx.arc(sx(n), sy(n), nR(n, z, 1) + 4, 0, 7);
          cx.stroke();
        }
      }
    }
  }
  const B = BD.filter(b => all.has(b.n.id) && vis(b.n)),
    r0 = W < 420 ? 10 : 12;
  for (const b of B) {
    b.x = sx(b.n);
    b.y = sy(b.n);
    b.R = nR(b.n, z, 1);
  }
  if (FS) {
    cx.strokeStyle = '#ffd166';
    cx.lineWidth = 3;
    for (const i of FS) {
      const n = E.N.get(i);
      if (vis(n)) {
        cx.beginPath();
        cx.arc(sx(n), sy(n), (n.t ? 13 : 7) + z * 20, 0, 7);
        cx.stroke();
      }
    }
  }
  cx.textAlign = 'center';
  cx.textBaseline = 'middle';
  for (const b of B) {
    const pc = b.R >= 5 && nicC(b.n.id);
    if (!pc) continue;
    const o = on.has(b.n.id),
      R = b.R,
      k = rcol(rolOf(b.n).ax),
      sc = sOf(b.n.id);
    cx.fillStyle = '#000';
    cx.beginPath();
    cx.arc(b.x, b.y, R, 0, 7);
    cx.fill();
    cx.globalAlpha = o ? 1 : NDA;
    cx.drawImage(pc, b.x - R, b.y - R, R * 2, R * 2);
    cx.globalAlpha = 1;
    cx.strokeStyle = o ? k : '#5d6b7e';
    cx.lineWidth = Math.max(1.5, R * 0.13);
    cx.beginPath();
    cx.arc(b.x, b.y, R, 0, 7);
    cx.stroke();
    if (b.n.t === 2 && R >= 12) {
      cx.lineWidth = 1.5;
      cx.beginPath();
      cx.arc(b.x, b.y, R * 1.2, 0, 7);
      cx.stroke();
    }
    if (sc) {
      cx.strokeStyle = SETC[sc];
      cx.lineWidth = Math.max(1.5, R * 0.16);
      cx.beginPath();
      cx.arc(b.x, b.y, R * (b.n.t === 2 ? 1.36 : 1.22), 0, 7);
      cx.stroke();
    }
    if (sel === b.n.id) {
      cx.strokeStyle = '#fff';
      cx.lineWidth = 3;
      cx.beginPath();
      cx.arc(b.x, b.y, R + 7, 0, 7);
      cx.stroke();
    }
    if (R < 11) continue;
    const q = Math.max(5.5, Math.min(12, R * 0.42)),
      X1 = b.x + R * 0.74,
      Y1 = b.y + R * 0.74;
    cx.fillStyle = o ? k : '#5d6b7e';
    cx.strokeStyle = '#000';
    cx.lineWidth = Math.max(1, q * 0.17);
    cx.beginPath();
    cx.arc(X1, Y1, q, 0, 7);
    cx.fill();
    cx.stroke();
    cx.font = `700 ${Math.round(q * 1.3)}px 'IBM Plex Sans KR',sans-serif`;
    cx.fillStyle = '#111418';
    cx.fillText(b.no, X1, Y1 + 1);
  }
  for (const b of B) {
    const rad = b.R;
    if (rad >= 5 && nicC(b.n.id)) continue;
    const o = on.has(b.n.id),
      s = sel === b.n.id;
    cx.fillStyle = !o ? '#5d6b7e' : s ? '#fff6ee' : rcol(rolOf(b.n).ax);
    cx.strokeStyle = sOf(b.n.id) ? SETC[sOf(b.n.id)] : '#0f1216';
    cx.lineWidth = Math.max(0.8, rad * (sOf(b.n.id) ? 0.35 : 0.15));
    cx.beginPath();
    if (b.n.t === 2 && rad >= 5) {
      const q = rad;
      cx.rect(b.x - q, b.y - q, q * 2, q * 2);
    } else cx.arc(b.x, b.y, rad, 0, 7);
    cx.fill();
    cx.stroke();
    if (rad < 8) continue;
    cx.font = `600 ${Math.round(rad)}px 'IBM Plex Sans KR',sans-serif`;
    cx.fillStyle = '#111418';
    cx.fillText(b.no, b.x, b.y + 1);
  }
  for (const b of B) {
    const w = IM && tset === 1 && advKey('tree', b.n.id);
    if (!w) continue;
    const X0 = b.x + b.R * 0.8,
      Y0 = b.y - b.R * 0.8,
      q = Math.max(4.5, Math.min(r0 * 0.85, b.R * 0.7));
    cx.beginPath();
    cx.moveTo(X0, Y0 - q);
    cx.lineTo(X0 + q, Y0 + q * 0.75);
    cx.lineTo(X0 - q, Y0 + q * 0.75);
    cx.closePath();
    cx.fillStyle = w.lv === 2 ? '#ff3b3b' : '#ffd166';
    cx.strokeStyle = '#0f1216';
    cx.lineWidth = 1.5;
    cx.fill();
    cx.stroke();
    cx.fillStyle = w.lv === 2 ? '#fff' : '#111418';
    cx.font = `700 ${Math.round(q * 1.25)}px sans-serif`;
    cx.fillText('!', X0, Y0 + q * 0.12);
  }
}
const hit = (x, y) => {
  for (const q of BD) if (q.x !== undefined && VN().includes(q.n.id) && Math.hypot(q.x - x, q.y - y) < Math.max(14, q.R || 0)) return q.n;
  let b = null,
    d = 16;
  for (const n of E.N.values()) {
    if (
      n.hid ||
      n.t === 5 ||
      (mine &&
        !nodes.includes(n.id) &&
        !(plE() && VN().includes(n.id)) &&
        !SETS()?.[2].has(n.id) &&
        !(IM && ADV?.tr?.part?.add.includes(n.id)))
    )
      continue;
    const q = Math.hypot(sx(n) - x, sy(n) - y) - nR(n, vw.z);
    if (q < d) {
      d = q;
      b = n;
    }
  }
  return b;
};
const tipRole = (n, on, p, full) =>
  `${full ? `<h4>${on ? '제거 시 변화' : `할당 시 변화${p && p.length > 1 ? ` (가는 길 ${p.length - 1}점 포함)` : ''}`}</h4>${on ? axMini(nEff([n.id], []), 1) : p ? axMini(nEff([], p)) : '<p class="dim">지금 트리에서 이어지는 길이 없어요.</p>'}` : ''}<h4>${on ? '할당 이유' : '노드 역할'}</h4>${whyN(
    n,
    on
  )
    .map(t => `<p>${t}</p>`)
    .join('')}`;
function tip(n) {
  const no = n ? BD.find(b => b.n.id === n.id)?.no : 0;
  $('tno').textContent = no ? `${no}번 노드` : '';
  if (!n) {
    $('tip').innerHTML = '<p class="dim">트리나 목록에서 노드를 누르면 효과를 보여 줘요.</p>';
    return;
  }
  const aw = advKey('tree', n.id);
  const on = nodes.includes(n.id) || VN().includes(n.id),
    p = on ? null : path(n.id),
    left = r.T.pts - nodes.length,
    g = (tset === 2 && WS && WS.x ? NG2 : NG)[n.id],
    v = g ? Math.max(...g) : 0,
    sq = SETS(),
    sk = sq ? (sq[1].has(n.id) ? 1 : sq[2].has(n.id) ? 2 : 0) : 0;
  $('tip').innerHTML =
    `${nicH(n.id)}<b class="tpn">${esc(nm(n))}</b>${n.t < 3 ? ' ' + axTag(n) : ''}${sk ? ` ${tag2(sk)}` : on && sq ? ' <span class="tg">기본</span>' : IM && ADV?.tr?.part?.add.includes(n.id) ? ' <span class="tg t2">추천 노드</span>' : ''}${gvNow().has(n.id) ? ` <span class="tg t2">장비로 활성화: ${esc(gvNow().get(n.id))}</span>` : ''} ${v > 0.001 && !on ? `<span class="up">DPS ${pct(v)}</span>` : ''}<ul>${(n._s || n.s).map(i => `<li>${line(i)}</li>`).join('') || (n.t === 4 ? '<li class="jl0"></li>' : '')}${n.t === 3 && on ? `<li>추천: ${T(['힘', '민첩', '지능'][r.at[n.id] ?? 1], ['Strength', 'Dexterity', 'Intelligence'][r.at[n.id] ?? 1])}</li>` : ''}</ul>${n.t < 3 ? tipRole(n, on, p, sel === n.id) : ''}${aw ? `<div class="twn a1"><b>${esc(advTx(aw)[0].replace(nm(n) + ': ', ''))}</b><br>${esc(advTx(aw)[1])}</div>` : ''}${n.t === 4 ? jwTip(n, sel === n.id) : ''}${on ? `<button class="btn" data-a="del">${n.t === 4 ? '칸 빼기 (패시브 환불)' : '빼기'}</button>` : sk === 2 ? '<p class="dim">무기 세트 2에서만 찍는 노드예요.</p>' : tset === 2 && SETS() ? '<p class="dim">노드 추가는 무기 세트 1 화면에서 하세요. 세트 2는 거기에 맞춰 다시 골라요.</p>' : p ? `<button class="btn" data-a="add" ${p.length > left ? 'disabled' : ''}>찍기 (${p.length}포인트${p.length > left ? ', 남은 포인트 ' + left : ''})</button>` : ''}`;
}
function path(id) {
  const S0 = new Set([r.T.start, ...nodes]),
    pv = new Map([...S0].map(i => [i, 0])),
    q = [...S0];
  while (q.length) {
    const u = q.shift();
    if (u === id) {
      const o = [];
      for (let v = id; !S0.has(v); v = pv.get(v)) o.unshift(v);
      return o;
    }
    for (const v of E.N.get(u).a)
      if (!pv.has(v) && E.N.has(v) && E.N.get(v).t !== 5 && !E.N.get(v).hid) {
        pv.set(v, u);
        q.push(v);
      }
  }
  return null;
}
$('tip').onclick = e => {
  const a = e.target.dataset.a;
  if (!a) return;
  if (a === 'add') {
    const p = path(sel);
    p.forEach(i => {
      if (E.N.get(i).t === 3 && r.at[i] === undefined) r.at[i] = r.P.g.r.indexOf(Math.max(...r.P.g.r));
    });
    nodes.push(...p);
  } else {
    const s = new Set(nodes);
    s.delete(sel);
    const k = new Set([r.T.start]),
      q = [r.T.start];
    while (q.length)
      for (const v of E.N.get(q.pop()).a)
        if (s.has(v) && !k.has(v)) {
          k.add(v);
          q.push(v);
        }
    nodes = nodes.filter(i => k.has(i));
  }
  if (IM) {
    HS.push(snap());
    ES().nx = [...nodes];
    save();
  }
  shown = nodes.length;
  draw1();
  tip(E.N.get(sel));
  paint();
};
$('nf').onclick = e => {
  const f = e.target.closest('button');
  if (f) {
    nf = +f.dataset.v;
    $('nl').scrollTop = 0;
    info();
  }
};
$('nl').onclick = e => {
  const b = e.target.closest('.n');
  if (b) {
    pGo(+b.dataset.n, 1);
    if (innerWidth <= 860) $('t-tree').scrollIntoView();
  }
};
// 조건부 노드: 전직이나 앞 노드를 찍어 열렸을 때만 보인다
function ucUp() {
  const on = new Set([...nodes, ...VN(), ...r.A.order]);
  for (const n of E.N.values())
    if (n.e.uc) {
      const [a, L] = n.e.uc;
      n.hid = !on.has(n.id) && !((!a || a === S.asc) && L.every(i => on.has(i)));
    }
}
$('mine').onclick = () => {
  mine = !mine;
  $('mine').classList.toggle('on', mine);
  $('mine').setAttribute('aria-pressed', mine);
  paint();
};
const pts = new Map();
let mv = 0,
  pd = 0;
const at = e => {
  const b = cv.getBoundingClientRect();
  return [e.clientX - b.left, e.clientY - b.top];
};
const zoom = (f, x = W / 2, y = H / 2) => {
  const nz = Math.max(Math.min(0.03, Math.min(W, H) / 27500), Math.min(0.5, vw.z * f)),
    k = 1 / vw.z - 1 / nz;
  vw.x += (x - W / 2) * k;
  vw.y += (y - H / 2) * k;
  vw.z = nz;
  paint();
};
cv.onpointerdown = e => {
  cv.setPointerCapture(e.pointerId);
  pts.set(e.pointerId, at(e));
  if (pts.size === 1) mv = 0;
  pd = 0;
};
cv.onpointermove = e => {
  const p = at(e),
    o = pts.get(e.pointerId);
  if (!o) {
    if (e.pointerType === 'mouse' && r) {
      const n = hit(...p);
      cv.style.cursor = n ? 'pointer' : 'grab';
      if (!sel) tip(n);
    }
    return;
  }
  pts.set(e.pointerId, p);
  if (pts.size === 1) {
    mv += Math.abs(p[0] - o[0]) + Math.abs(p[1] - o[1]);
    vw.x -= (p[0] - o[0]) / vw.z;
    vw.y -= (p[1] - o[1]) / vw.z;
    paint();
  } else {
    const [a, b] = [...pts.values()],
      d = Math.hypot(a[0] - b[0], a[1] - b[1]);
    if (pd) zoom(d / pd, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
    pd = d;
    mv = 99;
  }
};
cv.onpointerup = cv.onpointercancel = e => {
  pts.delete(e.pointerId);
  pd = 0;
  if (mv < 6 && e.type === 'pointerup') {
    const n = hit(...at(e));
    sel = n && n.id !== sel ? n.id : null;
    info();
    tip(sel ? n : null);
    if (sel) pGo(sel);
    paint();
  }
};
cv.onpointerleave = () => {
  if (!sel && r) tip(null);
};
cv.addEventListener(
  'wheel',
  e => {
    e.preventDefault();
    zoom(e.deltaY < 0 ? 1.18 : 0.85, ...at(e));
  },
  { passive: false }
);
$('zi').onclick = () => zoom(1.4);
$('zo').onclick = () => zoom(0.7);
$('zf').onclick = fit;
new ResizeObserver(() => {
  if (r && S.tab === 'tree') {
    size();
    if (!vw.ok) fit();
    paint();
  }
}).observe(cv);
document.fonts?.ready.then(paint);
$('ord').oninput = e => {
  shown = +e.target.value;
  $('ordv').textContent = `${shown}/${VN().length}`;
  paint();
};
// ---- 가이드: 22레벨(4구간)부터 패시브를 공용, 세트 1, 세트 2로 나눠 찍는다
// 세트 1은 주력 스킬, 세트 2는 이 구간에 넣은 저주, 징표, 함성 같은 버프·디버프나 다른 공격 스킬
var SPL9 = 22;
const ws2Pick = () => {
  const F = r.F.filter(z => !z.par).map(z => z.g),
    u = S.ws.on && S.ws.sk2 && gyGem(S.ws.sk2);
  if (u && u !== r.P.g && (F.includes(u) || S.ws.pk)) return u;
  const sc = g => {
    if (g === r.P.g || g.sp > 0 || g.st.includes('Persistent') || g.st.includes('Travel')) return 0;
    const h = t => g.st.includes(t);
    return h('AppliesCurse')
      ? 6
      : h('Mark')
        ? 5
        : h('Warcry')
          ? 4
          : h('Offering') || h('Banner')
            ? 3
            : E.isMain(g) && K.parts(g).length
              ? 2
              : h('Buff')
                ? 1
                : 0;
  };
  return (
    F.map(g => [sc(g), g])
      .filter(z => z[0])
      .sort((a, b) => b[0] - a[0])[0]?.[1] || null
  );
};
// 세트 2를 켠다. 이미 고른 스킬과 무기는 그대로 둔다
function ws2On() {
  const g = ws2Pick();
  if (!g) return null;
  if (!(S.ws.on && S.ws.sk2 === g.n)) {
    const o = ZZ.build(r, nodes, { on: 1, sk2: g.n, gw: [[], []] }, WU, { boss: S.boss, q: S.q }),
      W = o ? o.c.W : [];
    S.ws = { ...S.ws, on: 1, sk2: g.n, w: W.includes(r.P.weapon) ? r.P.weapon : W[0], u: undefined, r: undefined, gw: S.ws.gw || [[], []] };
  } else if (!S.ws.gw) S.ws = { ...S.ws, gw: [[], []] };
  draw1();
  return WS ? g : null;
}
const NOS2 = '세트 2로 쓸 스킬이 이 구간에 없어요. 스킬 화면에서 저주, 징표, 함성 같은 스킬을 넣고 다시 누르세요.';
function spFill(only) {
  const g0 = gpNow(),
    av = lvW(S.lv),
    m = lvP(S.lv),
    g = av ? ws2On() : null;
  if (!g) {
    if (only) {
      say(av ? NOS2 : '아직 무기 세트 포인트가 없는 레벨이에요.');
      return;
    }
    nbF0('p');
    if (av) say('남은 패시브 포인트를 기본으로 채웠어요. ' + NOS2);
    return;
  }
  const R = E.make({ ...S, im: undefined, imN: undefined }),
    st = r.T.start,
    p = gyPrev(),
    fix = new Set([...(p?.ps || []), ...(p?.a || []), ...(p?.b || [])]);
  let C = [...g0.C],
    A = [...g0.A],
    B = [...g0.B];
  // 공용으로 다 찍어 둔 빌드는 끝 노드부터 세트 1로 옮겨서 자리를 만든다. 앞 구간에서 찍은 노드는 두고 간다
  while (C.length > m - av && A.length < av) {
    let i = -1;
    for (let k = C.length - 1; k >= 0; k--) {
      if (fix.has(C[k]) || E.N.get(C[k]).t === 4) continue;
      if (
        gpReach(
          C.filter(x => x !== C[k]),
          st
        ).size === C.length
      ) {
        i = k;
        break;
      }
    }
    if (i < 0) break;
    A.unshift(C[i]);
    C.splice(i, 1);
  }
  const k = Math.min(av, m - C.length),
    add = (L, on, n) => {
      for (let q = 1; q && L.length < n;) {
        q = 0;
        for (const i of R.T.order) {
          if (L.length >= n) break;
          if (on.has(i) || !E.N.get(i).a.some(v => v === st || on.has(v))) continue;
          on.add(i);
          L.push(i);
          q = 1;
        }
      }
    };
  if (k < 1) {
    say('세트로 나눌 포인트가 없어요. 이 구간에서 찍은 노드를 몇 개 빼고 다시 누르세요.');
    return;
  }
  add(C, new Set(C), m - k); // 주력이 가는 길에 세트 전용 노드가 있으면 공용으로 바꾼다
  const cut = () => {
    const c = new Set(C),
      a = new Set((A = A.filter(i => !c.has(i))));
    B = B.filter(i => !c.has(i) && !a.has(i));
    const kb = gpReach([...C, ...B], st);
    B = B.filter(i => kb.has(i));
  };
  cut();
  {
    const ka = gpReach([...C, ...A], st);
    A = A.filter(i => ka.has(i));
  }
  add(A, new Set([...C, ...A]), k);
  cut();
  {
    const a = new Set(A),
      f = WS.ut ? ZZ.uval(WS.c.g) : K.nodeVal(WS.mk(WS.L), E.lineScore),
      M = new Map(),
      val = i => {
        let v = M.get(i);
        if (v === undefined) {
          const n = E.N.get(i);
          v = n.t === 3 ? 0.3 : f ? f(n._s || n.s) : 0;
          M.set(i, v);
        }
        return v;
      };
    if (B.length < k) B = [...B, ...ZZ.grow([st, ...C, ...B], k - B.length, a, val)];
  }
  const at = { ...S.gp?.at },
    ab2 = WS.r2.P.g.r.indexOf(Math.max(...WS.r2.P.g.r));
  for (const [L, d] of [
    [C, -1],
    [A, -1],
    [B, ab2]
  ])
    for (const i of L) if (E.N.get(i).t === 3 && at[i] === undefined && r.at[i] === undefined) at[i] = d < 0 ? (R.at?.[i] ?? gpAb()) : d;
  const n0 = g0.C.length + g0.A.length + g0.B.length;
  if (C.length + A.length + B.length === n0 && A.length === g0.A.length) {
    say('남은 포인트로 더 채울 추천 노드가 없어요.');
    return;
  }
  nbPut('p', { C: g0.C, A: g0.A, B: g0.B }, { C, A, B });
  S.gp = { ...S.gp, at };
  gpCom(C, A, B);
  fit();
  paint();
  info();
  say(
    `기본 ${C.length}점, ${RM(1)} ${A.length}점(${gn(r.P.g)}), ${RM(2)} ${B.length}점(${gn(g)})으로 나눠 찍었어요. 노드를 누르면 기본이나 다른 세트로 바꿀 수 있어요.`
  );
}
const spJoin = () => {
  const g = gpNow(),
    C = [...g.C, ...g.A];
  nbPut('p', { C: g.C, A: g.A, B: g.B }, { C, A: [], B: [] });
  gpCom(C, [], []);
  info();
  paint();
  say(`${RM(1)} 노드를 기본으로 바꾸고 ${RM(2)} 노드는 뺐어요. 되돌리려면 뒤로가기를 누르세요.`);
};
const nbF0 = nbFill;
nbFill = function (k) {
  if (k === 'j') return spJoin();
  if (k === 's') return spFill(1);
  return k === 'p' && GM && !IM && !S.nm && S.lv >= SPL9 ? spFill(0) : nbF0(k);
};
// 가이드: 트리에서 노드를 누르면 바로 찍는다
{
  const up0 = cv.onpointerup;
  cv.onpointerup = cv.onpointercancel = function (e) {
    up0.call(this, e);
    if (!GM || gyV || gyE || plE() || !gpM || !sel || e.type !== 'pointerup' || mv >= 6) return;
    const n = E.N.get(sel);
    if (n && n.t !== 5 && !gpOf(sel)) {
      if (gpM === 2 && !WS) {
        say('세트 2로 쓸 스킬을 스킬 화면의 무기 세트에서 먼저 고르세요.');
        return;
      }
      gpSet(sel, gpM);
    }
  };
}
// 패시브 화면 오른쪽 위: 추천 패시브 채우기, 뒤로가기
{
  const i0 = info;
  info = function () {
    i0.apply(this, arguments);
    if (!r || S.nw) return;
    if (GM && (gyV || gyE)) {
      $('gpH').innerHTML = '';
      return;
    }
    if (plE()) {
      $('gpH').innerHTML = `<div class="nbar"><button class="btn go" data-nf="all">추천 패시브 채우기</button></div>`;
      return;
    }
    const g = GM ? gpNow() : null,
      full = (g ? g.C.length + Math.max(g.A.length, g.B.length) : nodes.length) >= lvP(S.lv);
    const nb = `<div class="nbar"><button class="btn" data-nf="p"${full || (GM && S.nm) ? ' disabled' : ''}>추천 패시브 채우기</button>${g && !IM && !S.nm && S.lv >= SPL9 ? (g.A.length || g.B.length ? '<button class="btn" data-nf="j">세트 합치기</button>' : '<button class="btn" data-nf="s">세트 1·2로 나누기</button>') : ''}${GM && gyG().op && !IM ? '<button class="btn" data-nf="m">단계로 합치기</button>' : ''}<button class="btn" data-nb="p"${nbHas('p') ? '' : ' disabled'}>뒤로가기</button></div>`;
    if (GM) $('gpH').innerHTML = nb;
    else $('tfx').querySelector('.pb')?.insertAdjacentHTML('afterbegin', nb);
  };
  const t0 = $('tip').onclick;
  $('tip').onclick = e => {
    const a = e.target.dataset.a,
      b = [...nodes];
    if (!a) return;
    t0(e);
    nbPut('p', { C: b }, { C: nodes });
    if (!IM) {
      S.gp = { at: {}, ...S.gp, n: [...nodes] };
      save();
    }
    info();
  };
}
// ---- 입력
// 오래 걸리는 계산은 '계산 중'을 먼저 그린 뒤에 한다
const later = f => {
  $('bz').hidden = false;
  document.body.classList.add('busy');
  requestAnimationFrame(() =>
    setTimeout(() => {
      try {
        f();
      } finally {
        $('bz').hidden = true;
        document.body.classList.remove('busy');
      }
    }, 0)
  );
};
const pickEl = (id, f) =>
  $(id).addEventListener('click', e => {
    const b = e.target.closest('button[data-v]');
    if (b && !b.disabled) f(b.dataset.v);
  });
pickEl('tabs', v => tabGo(v));
$('tabs').onkeydown = e => {
  const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 1, ArrowUp: -1 }[e.key];
  if (!d) return;
  e.preventDefault();
  const i = TABS.findIndex(t => t[0] === curT());
  let j = i;
  do j = (j + d + TABS.length) % TABS.length;
  while ($('b-' + TABS[j][0]).hidden);
  tabGo(TABS[j][0]).then(() => $('b-' + curT())?.focus());
};

const pop = o => {
  $('skp').hidden = !o;
  $('skb').setAttribute('aria-expanded', o);
  if (o) {
    $('skq').value = '';
    list();
    $('skq').focus();
  }
};
$('skb').onclick = () => pop($('skp').hidden);
document.addEventListener('pointerdown', e => {
  if (!e.target.closest('#skw,#ws1p')) pop(false);
});
$('skw').addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    pop(false);
    $('skb').focus();
  }
});
$('more').onclick = () => {
  const o = $('form').classList.toggle('open');
  $('more').setAttribute('aria-expanded', o);
};
// 창 뒤를 눌러도 포커스는 열린 창에 남긴다
document.addEventListener('mousedown', e => {
  const t = e.target;
  if (t.id === 'wsB' || t.id === 'gW' || t.classList?.contains('gv-ov') || (t.matches?.('dialog[open]') && t === document.activeElement?.closest('dialog'))) e.preventDefault();
});
// 창에 넣은 내용이 있으면 닫기 전에 묻는다
const lvDirty = new Set(),
  lvText = { dlg: 'dlgt', gyd: 'gyt', svd: 'svn' },
  lvOpen = () => [...document.querySelectorAll('dialog[open]')].pop(),
  lvHas = d => !!d && (lvText[d.id] ? !!$(lvText[d.id]).value.trim() : lvDirty.has(d) && (d.id !== 'amd' || !!d.querySelector('#am-t'))),
  lvStay = e => {
    if (!lvHas(lvOpen()) || window.confirm('창을 닫으면 입력한 내용이 사라집니다. 닫을까요?')) return;
    e.preventDefault();
    e.stopImmediatePropagation();
  };
for (const t of ['input', 'change', 'click'])
  document.addEventListener(
    t,
    e => {
      const d = e.target.closest?.('dialog');
      if (!d) return;
      if (d.id === 'aud' ? t !== 'click' && e.target.matches('input')
          : d.id === 'tbd' ? e.target.closest('#tbb,#tbi,#tbm,#tbr') : d.querySelector('[data-am]') && e.target.closest(t === 'click' ? '[data-am]:not([data-am="x"],[data-am="pw"])' : 'select,input,textarea'))
        lvDirty.add(d);
    },
    true
  );
document.addEventListener('close', e => lvDirty.delete(e.target), true);
window.addEventListener('click', e => e.target.closest?.('#dlgx,#gydx,#svx,[data-am="x"],[data-tbx],[data-aux]') && lvStay(e), true);
window.addEventListener('keydown', e => e.key === 'Escape' && lvStay(e), true);
window.addEventListener('beforeunload', e => lvHas(lvOpen()) && e.preventDefault());
const chg = (id, f) => {
  $(id).onchange = e => f(e.target.value);
};
const DEF = {
  Warrior: 'Earthquake',
  Duelist: 'Cyclone',
  Mercenary: 'Explosive Grenade',
  Ranger: 'Lightning Arrow',
  Huntress: 'Lightning Spear',
  Shadow: 'Viper Strike',
  Monk: 'Tempest Flurry',
  Witch: 'Essence Drain',
  Sorceress: 'Spark',
  Druid: 'Furious Slam'
};
// 고른 전직이 지금 스킬을 안 쓰면 그 전직이 가장 많이 쓰는 스킬로 바꾼다
function topSkill() {
  const c = D.C[S.cls].n,
    H = (E.HOME[c] || []).slice(0, 3),
    g = D.G[S.main];
  if (g && E.isMain(g) && E.weaponsFor(g, c, S.asc).some(w => H.includes(w))) return false;
  const i = D.G.findIndex(g => g.n === DEF[c]);
  if (i < 0 || i === S.main) return false;
  S.main = i;
  return true;
}
const swap = k => {
  S.weapon = '';
  if (GM && S.nm) {
    S.main = D.G.findIndex(g => g.n === DEF[D.C[S.cls].n]);
    form();
    later(() => gyGen(k));
    return;
  }
  const t = topSkill();
  form();
  later(() => {
    gyGen(k + (t ? ' skl' : ''));
    if (t) say(`${gn(r.P.g)} 스킬로 맞췄어요. 주력 스킬에서 바꿀 수 있어요.`);
  });
};
chg('cls', v => {
  if (S.nw) {
    if (v === '') return;
    S.nw = 2;
    S.cls = +v;
    S.asc = D.C[S.cls].as_[0][0];
    save();
    form();
    $('asc').focus();
    return;
  }
  S.cls = +v;
  S.asc = D.C[S.cls].as_[0][0];
  swap('cls');
});
chg('asc', v => {
  if (S.nw) {
    if (v === '') return;
    S.nw = 3;
    S.asc = v;
    const c = D.C[S.cls].n;
    S.main = Math.max(
      0,
      D.G.findIndex(g => g.n === DEF[c])
    );
    S.weapon = '';
    save();
    form();
    pop(true);
    return;
  }
  S.asc = v;
  swap('asc');
});
chg('sty', v => {
  S.style = v;
  later(() => (IM ? gen(1) : gyGen('sty')));
});
chg('lang', v => {
  S.lang = v;
  if (GM) {
    gyStore();
    try {
      localStorage.setItem('poe2gen', JSON.stringify({ ...JSON.parse(localStorage.getItem('poe2gen') || '{}'), lang: v }));
    } catch (e) {}
  } else save();
  try {
    sessionStorage.setItem('lgv', v);
  } catch (e) {}
  location.reload();
});
pickEl('skl', v => {
  if (!lvOk(gemLv(D.G[+v]))) {
    lvSay(gn(D.G[+v]), gemLv(D.G[+v]));
    return;
  }
  if (IM && !IM.mains.has(D.G[+v].n) && mnOk(D.G[+v]) && mnW(D.G[+v])) {
    ws1Back();
    pop(false);
    later(() => mainSet(D.G[+v].n));
    return;
  }
  const w1 = $('skp').parentNode.id === 'ws1p';
  ws1Back();
  pop(false);
  jcAsk(D.G[+v], () => {
    const k = IM && IM.mains.has(D.G[+v].n);
    S.main = +v;
    if (!k) S.weapon = GM && S.nm && S.ri?.['Weapon 1']?.on && wCan(D.G[+v], r.P.weapon) ? r.P.weapon : '';
    form();
    if (!w1) $('skb').focus();
    later(() => (k ? gen(1) : gyGen('skl')));
  });
});
$('skq').oninput = list;
$('wep').onchange = e => {
  const [w, d] = wVal(e.target.value);
  S.weapon = w;
  if (d !== undefined) S.du = d;
  later(() => {
    gyGen('wep');
    form();
  });
};
// 목표 레벨 목록: 20~100, 가이드 구간이 더 낮으면 그 레벨부터
function lvSet() {
  const e = $('lv'),
    a = Math.min(20, S.lv);
  if (+e.options[0]?.value !== a) e.innerHTML = Array.from({ length: 101 - a }, (_, i) => `<option>${a + i}</option>`).join('');
  e.value = S.lv;
}
$('lv').onchange = e => {
  S.lv = +e.target.value;
  later(() => gen(IM ? 1 : 0));
};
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
      if (l > s.f) put(l, 'g', sg(g, '사용 가능'));
    };
  if (!S.nm) add(r.P.g);
  Z.forEach(z => add(z.g));
  if (nx) put(nx.v, 'm', sg(nx.g, `사용 가능, ${gyQ + 2}구간 주력 스킬`));
  {
    const p = gyG().sg[gyQ + 1];
    if (p?.sm && p.st)
      for (const q of p.sm.sk) {
        const g = gyGem(q[0]);
        if (g && !seen.has(g.n) && g !== nx?.g && gemLv(g) > s.f) put(gemLv(g), 'g', sg(g, `사용 가능, ${gyQ + 2}구간에서 추가`));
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
      `<span class="ls-g">${sIc(q.s)}<b data-gt="${esc(q.s.n)}">${esc(gn(q.s))}</b><small>보조 젬 사용 가능 (${esc(q.w.join(', '))})</small></span>`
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
// 아직 못 쓰는 젬은 흐리게
function lsMark() {
  if (!lsOn() || !$('gL')) return;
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
  const z = { f: v, t: s.t, n: s.n, cm: c, alt: gyClone(s.alt || {}) };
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
    return GM && mnOk(g) && g !== r.P.g && lvOk(gemLv(g)) ? lsMain(g, () => m0(n, drop), S.nm ? null : r.P.g) : m0(n, drop);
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
// ---- 패시브 트리에서 노드를 더블클릭하면 안 찍은 노드는 찍고, 찍은 노드는 뺀다
// 첫 클릭에 화면이 움직일 수 있어서, 두 번째 클릭은 마우스 자리로만 견준다
{
  let L9 = null;
  const up0 = cv.onpointerup,
    isOn = i => (GM ? gpOf(i) > 0 : nodes.includes(i));
  const all9 = () => {
    if (!GM) return new Set(nodes);
    const g = gpNow();
    return new Set([...g.C, ...g.A, ...g.B]);
  };
  const act = (id, was) => {
    const n = E.N.get(id);
    if (!n || n.t === 5) return;
    const b = all9();
    sel = id;
    if (was) {
      if (!isOn(id)) return;
      if (GM) gpSet(id, 0);
      else $('tip').onclick({ target: { dataset: { a: 'del' } } });
      const a = all9(),
        c = [...b].filter(i => !a.has(i)).length;
      if (c)
        say(
          c > 1
            ? `${nm(n)}${wa(nm(n))} 이어진 노드까지 ${c}점을 뺐어요. ${plE() ? '되돌리기를' : '뒤로가기를'} 누르면 되돌아가요.`
            : `${nm(n)}: 뺐어요.`
        );
      return;
    }
    if (GM) {
      const w = plE() ? plMd : gpM || 3;
      if (plE() && w === 2 && !WS && !plP().ws?.sk2) {
        say('세트 2로 쓸 스킬이 없어요. 스킬 화면에서 저주나 함성 같은 스킬을 먼저 넣으세요.');
        return;
      }
      if (!isOn(id) && !(w === 2 && !WS)) gpSet(id, w);
      if (isOn(id)) say(`${nm(n)}: 찍었어요.`);
      return;
    }
    if (isOn(id)) return;
    if (tset === 2 && SETS()) {
      say('노드 추가는 무기 세트 1 화면에서 하세요.');
      return;
    }
    const p = path(id);
    if (!p) {
      say('지금 트리에서 이어지는 길이 없어요.');
      return;
    }
    const lf = r.T.pts - nodes.length;
    if (p.length > lf) {
      say(`패시브 포인트가 ${p.length - lf}점 모자라요.`);
      return;
    }
    $('tip').onclick({ target: { dataset: { a: 'add' } } });
    say(p.length > 1 ? `${nm(n)}까지 가는 길 포함 ${p.length}점을 찍었어요.` : `${nm(n)}: 찍었어요.`);
  };
  cv.onpointerup = cv.onpointercancel = function (e) {
    const p = at(e),
      t = Date.now(),
      ok = e.type === 'pointerup' && mv < 6 && !(e.button > 0) && r && !S.nw && !(GM && (gyV || gyE));
    if (ok && L9 && t - L9.t < 400 && Math.hypot(p[0] - L9.p[0], p[1] - L9.p[1]) < 14) {
      const q = L9;
      L9 = null;
      pts.delete(e.pointerId);
      pd = 0;
      act(q.id, q.on);
      info();
      tip(E.N.get(q.id));
      paint();
      return;
    }
    const n = ok ? hit(...p) : null;
    L9 = n ? { t, p, id: n.id, on: isOn(n.id) } : null;
    up0.call(this, e);
  };
}
// ---- 레벨링 가이드 패시브 단계: 패시브는 구간마다가 아니라, 주력 스킬이나 무기가 바뀌는 레벨에서만 나눈다
// 단계의 첫 구간에 pl = { n: [[노드, 3 공용·1 세트 1·2 세트 2, 2 직접 찍음(1은 예전 표시라 추천으로 본다)]...] 찍는 순서, at 능력치, ws 세트 2 설정, c 직업, au 자동으로 나눔, e 손댐 }을 적는다
// 구간마다의 패시브는 여기에서 그 구간 끝 레벨까지를 잘라 만든다. 구간의 np = 1은 "여기서 자동으로 나누지 않기"
var plV9 = null,
  plK9 = 0,
  plKq = '',
  plBz = 0,
  plU = [],
  plM9 = '',
  plWs = false;
function plOn(g = GM && gyL && gyG()) {
  return !!g && !g.nw && !g.op && !g.sg.some(z => z.st && z.st.pob !== undefined && z.st.pob !== '');
}
function plE() {
  return !!(GM && S.tab === 'tree' && r && !S.nw && plOn() && gyG().sg[0].pl);
}
const plStart = c => D.C[c]?.st ?? r.T.start,
  plCut = (L, i) => {
    while (i > 0 && !L[i].pl) i--;
    return i;
  },
  plEnd = (L, i) => {
    let e = i;
    while (L[e + 1] && !L[e + 1].pl) e++;
    return e;
  },
  plKs = L => L.map((z, i) => (z.pl ? i : -1)).filter(i => i >= 0);
// 지금 보는 단계(첫 구간의 번호)
function plK() {
  const L = gyG().sg,
    k = `${gyI}|${gyQ}`;
  if (k !== plKq || !L[plK9]?.pl) {
    plKq = k;
    plK9 = plCut(L, gyQ);
    plV9 = L[gyQ].t;
  }
  return plK9;
}
const plP = (k = plK()) => gyG().sg[k].pl,
  plR = (k = plK()) => {
    const L = gyG().sg;
    return { f: L[k].f, t: L[plEnd(L, k)].t };
  },
  plLv = () => {
    const { f, t } = plR();
    return plV9 === null ? t : Math.min(t, Math.max(f, plV9));
  };
// 노드마다 찍는 레벨: 퀘스트로 얻는 점수는 세트 전용 노드 몫으로 남겨 두고, 나머지는 적은 순서대로
const plC9 = new WeakMap();
function plO(p, t) {
  const c = plC9.get(p.n);
  if (c && c.t === t) return c.O;
  const s = plStart(p.c),
    Q = [0, [], [], []],
    O = [],
    on = [0, new Set(), new Set(), new Set([s])];
  for (const z of p.n) if (E.N.has(z[0])) Q[z[1]].push(z[0]);
  const T1 = Q[1].length,
    T2 = Q[2].length,
    T3 = (p.n3 || []).length,
    nb = (i, w) => E.N.get(i).a.some(v => on[3].has(v) || (w < 3 && on[w].has(v))),
    one = (w, l) => {
      const i = Q[w].findIndex(x => nb(x, w));
      if (i < 0) return 0;
      const x = Q[w].splice(i, 1)[0];
      on[w].add(x);
      O.push([x, l, w]);
      return 1;
    };
  for (let l = 1; l <= t; l++) {
    const W = lvW(l),
      m = lvP(l) - Math.max(Math.min(T1, W), Math.min(T2, W), Math.min(T3, W));
    while (on[3].size - 1 < m && one(3, l));
    for (const w of [1, 2]) while (on[w].size < W && one(w, l));
  }
  plC9.set(p.n, { t, O });
  return O;
}
// 어느 레벨까지 찍은 것
const plAtL = (i, lv) => {
    const L = gyG().sg,
      k = plCut(L, i),
      p = L[k].pl;
    return p ? plO(p, L[plEnd(L, k)].t).filter(o => o[1] <= lv) : [];
  },
  plSp = O => ({
    C: O.filter(o => o[2] === 3).map(o => o[0]),
    A: O.filter(o => o[2] === 1).map(o => o[0]),
    B: O.filter(o => o[2] === 2).map(o => o[0])
  }),
  plCA = O => O.filter(o => o[2] !== 2).map(o => o[0]);
const plAll = (k = plK()) => plO(plP(k), plR(k).t);
function plNow() {
  return plSp(plAll());
}
function plVN() {
  return plAll()
    .filter(o => o[2] === 3 || o[2] === (tset === 2 ? 2 : 1))
    .map(o => o[0]);
}
const plPrv = () => {
    const K = plKs(gyG().sg),
      j = K.indexOf(plK());
    return j > 0 ? plAll(K[j - 1]) : null;
  },
  plAt1 = i => plP().at?.[i] ?? r.at[i] ?? gpAb();
function plW(ws, p, g) {
  const h = g.A.length || g.B.length;
  if (!h) return ws?.gw ? { ...ws, gw: [[], []] } : ws;
  return { ...(ws?.on ? ws : { ...ws, ...(p.ws || {}), on: 1 }), gw: [g.A, g.B] };
}
// 빈 구간이 이어받을 패시브
function plIn(i) {
  const s = gyG().sg[i],
    k = plCut(gyG().sg, i),
    p = gyG().sg[k].pl,
    O = plAtL(i, s.t),
    g = plSp(O),
    prev = gyG()
      .sg.slice(0, i)
      .reverse()
      .find(z => z.st),
    ws = plW({ ...gyClone(prev?.st.ws || { on: 0 }), im: 0, u: undefined, r: undefined }, p, g);
  return { v3: gyG().v3 || 0, gp: { n: plCA(O), at: { ...p.at } }, ...(g.A.length || g.B.length ? { ws } : {}), ...(prev?.st.w3?.on ? { w3: { ...gyClone(prev.st.w3), im: 0, u: undefined, r: undefined } } : {}) };
}

// ---- 단계 나누기
const plKey = (i, cur) => {
    const st = cur && i === gyQ ? S : gyG().sg[i].st;
    return st && !st.nm ? [st.main, st.weapon || '', st.cls] : null;
  },
  plDf = (a, b) => (!a || !b ? '' : a[2] !== b[2] ? 'c' : a[0] !== b[0] ? 's' : a[1] && b[1] && a[1] !== b[1] ? 'w' : ''),
  plKo = (i, cur) => {
    for (let j = i - 1; j >= 0; j--) {
      const k = plKey(j, cur);
      if (k) return k;
    }
    return null;
  };
const plNew = (c, p, x) => ({
  n: p ? p.n.map(z => [z[0], z[1], 0]) : [],
  at: { ...p?.at },
  ...(p?.ws ? { ws: gyClone(p.ws) } : {}),
  ...(p?.w3 ? { w3: gyClone(p.w3) } : {}),
  ...(p?.n3 ? { n3: p.n3.map(z => [z[0], 0]) } : {}),
  c,
  e: 0,
  ...x
});
const plNc = (a, b) => {
  for (const k in a.cm || {}) if (k.startsWith('n:') && a.cm[k] && !b.cm?.[k]) b.cm = { ...b.cm, [k]: a.cm[k] };
};
function plAuto(cur) {
  const L = gyG().sg;
  for (let i = 1; i < L.length; i++) {
    const k = plKey(i, cur),
      o = plKo(i, cur),
      d = plDf(k, o),
      p = L[i].pl;
    if (d && !p && !L[i].np) {
      const j = plCut(L, i);
      L[i].pl = plNew(k[2], d === 'c' ? null : L[j].pl, { au: 1 });
      if (d !== 'c') plNc(L[j], L[i]);
    } else if (p && p.au && !p.e && k && !d) delete L[i].pl;
  }
  for (const i of plKs(L)) {
    let k = null;
    for (let j = i; j <= plEnd(L, i) && !k; j++) k = plKey(j, cur);
    if (k && k[2] !== L[i].pl.c) L[i].pl = plNew(k[2], null, L[i].pl.au ? { au: 1 } : {});
  }
}
// 구간마다 따로 찍어 둔 예전 가이드: 단계마다 마지막 구간의 트리로 합친다. 앞 구간에서 먼저 찍은 노드를 앞 순서에 둔다
function plMig(g) {
  const L = g.sg,
    B = [0];
  for (let i = 1; i < L.length; i++) {
    const k = plKey(i),
      o = plKo(i);
    if (plDf(k, o)) B.push(i);
  }
  const old = JSON.stringify(gyL.map(z => (z === g ? { ...z, op: 1 } : z)));
  let lost = 0,
    many = 0,
    pv = null;
  B.forEach((b, j) => {
    const Z = L.slice(b, B[j + 1] ?? L.length),
      F = Z.filter(z => z.st && z.sm?.ps),
      q = F[F.length - 1],
      c =
        Z.find(z => z.st)?.st.cls ??
        Math.max(
          0,
          D.C.findIndex(z => z.n === g.c)
        ),
      au = j ? { au: 1 } : {};
    if (!q || !(q.sm.ps.length || q.sm.b?.length)) {
      L[b].pl = plNew(c, pv, au);
      return;
    }
    const a = new Set(q.sm.a || []),
      W = new Map([...q.sm.ps.map(i => [i, a.has(i) ? 1 : 3]), ...(q.sm.b || []).map(i => [i, 2])]),
      O = [...new Set([...F.flatMap(z => [...z.sm.ps, ...(z.sm.b || [])]), ...W.keys()])].filter(i => W.has(i)),
      P = new Set(pv ? pv.n.map(z => z[0]) : []);
    if (F.length > 1 && (many = 1)) lost += new Set(F.flatMap(z => [...z.sm.ps, ...(z.sm.b || [])]).filter(i => !W.has(i))).size;
    const w = q.st.ws;
    L[b].pl = pv = {
      n: O.map(i => [i, W.get(i), 0]),
      at: { ...q.st.gp?.at, ...q.sm.at },
      ...(w?.on ? { ws: { on: 1, sk2: w.sk2, w: w.w } } : {}),
      c,
      e: 1,
      ...au
    };
    for (const z of Z.slice(1))
      if (z.cm) {
        plNc(z, L[b]);
        if (z.cm.tree?.trim()) L[b].cm = { ...L[b].cm, tree: [L[b].cm?.tree, z.cm.tree].filter(Boolean).join('\n') };
        for (const k of Object.keys(z.cm)) if (k === 'tree' || k.startsWith('n:')) delete z.cm[k];
      }
  });
  if (many) gyPush({ k: 'a', i: gyI, q: gyQ, L: old });
  if (lost) {
    plM9 = `구간마다 찍어 둔 패시브를 단계로 합쳤어요. 앞 구간에만 있던 노드 ${lost}개는 빠졌고, 되돌리기를 누르면 예전 방식으로 돌아가요.`;
    setTimeout(() => {
      if (plM9) {
        say(plM9);
        plM9 = '';
      }
    }, 900);
  }
}
// 저장된 구간들에 단계의 패시브를 적는다. 지금 열린 구간은 cur일 때 건너뛴다
function plPut9(cur) {
  const L = gyG().sg;
  L.forEach((s, i) => {
    if (!s.st || (cur && i === gyQ)) return;
    const p = L[plCut(L, i)].pl;
    if (s.st.cls !== p.c) return;
    const O = plAtL(i, s.t),
      g = plSp(O),
      n = plCA(O),
      at = { ...s.st.gp?.at, ...p.at };
    s.st.gp = { ...s.st.gp, n, at };
    s.st.ws = plW(s.st.ws, p, g);
    if (s.sm) {
      s.sm.ps = n;
      s.sm.a = g.A;
      s.sm.b = g.B;
      s.sm.at = Object.fromEntries([...n, ...g.B].filter(x => E.N.get(x)?.t === 3 && at[x] !== undefined).map(x => [x, at[x]]));
    }
  });
}
// 저장된 것만 맞춘다(구간을 열기 전)
function plSync() {
  if (!GM || !gyL || !E || !plOn()) return;
  const g = gyG();
  if (!g.sg[0].pl) plMig(g);
  plAuto();
  plPut9();
}
// 열려 있는 구간까지 맞춘다
function plFix() {
  if (plBz || !GM || !gyL || !r || gyE || gyB || gyFx || gyV || S.nw || !plOn()) return;
  plBz = 1;
  try {
    const g = gyG();
    if (!g.sg[0].pl) plMig(g);
    plAuto(1);
    plPut9(1);
    plLive();
  } finally {
    plBz = 0;
  }
}
function plLive(f) {
  const i = gyQ,
    L = gyG().sg,
    p = L[plCut(L, i)].pl,
    O = plAtL(i, L[i].t),
    g = plSp(O),
    n = plCA(O),
    G = S.ws.gw || [[], []],
    same = (a, b) => a.length === b.length && new Set([...a, ...b]).size === a.length;
  if (S.cls !== p.c || (S.lv !== L[i].t && !f)) return;
  if (!f && same(nodes, n) && same(G[0], g.A) && same(G[1], g.B)) return;
  S.ws = plW(S.ws, p, g);
  S.gp = { ...S.gp, n: [...n], at: { ...S.gp?.at, ...p.at } };
  nodes = [...n];
  if (!L[i].st && gyP0) gyP0 = gyNz(S);
  const b = plBz;
  plBz = 1;
  try {
    gpDone();
  } finally {
    plBz = b;
  }
}
{
  const f0 = gyFit;
  gyFit = function () {
    const v = f0.apply(this, arguments);
    plFix();
    return v;
  };
  const o0 = gyOpenSeg;
  gyOpenSeg = async function () {
    try {
      plSync();
    } catch (e) {
      console.error('pl', e);
    }
    return o0.apply(this, arguments);
  };
}

// ---- 찍고 빼기
const plSg = () =>
    gyG()
      .sg.map(z => `${z.f}-${z.t}`)
      .join(),
  plSnap = () => {
    gyAll();
    gyUT = Date.now();
    plU.push({ i: gyI, s: plSg(), p: JSON.stringify(gyG().sg.map(z => z.pl || 0)), v3: gyG().v3 });
    if (plU.length > 40) plU.shift();
  };
// 뒤 단계를 아직 손대지 않았으면 앞 단계를 그대로 따라간다
function plFol(k) {
  const L = gyG().sg,
    K = plKs(L);
  let p = L[k].pl;
  for (const j of K.filter(j => j > k)) {
    const q = L[j].pl;
    if (q.e || q.c !== p.c) break;
    L[j].pl = p = plNew(q.c, p, q.au ? { au: 1 } : {});
  }
}
function plDone(k) {
  plFol(k);
  plPut9(1);
  plLive(1);
  gyStore();
  info();
  guide();
  paint();
}
function plCommit(C, A, B) {
  const k = plK(),
    p = plP(k),
    v = plLv(),
    O = plAll(k),
    lv = new Map(O.map(o => [o[0], o[1]])),
    W = new Map([...C.map(i => [i, 3]), ...A.map(i => [i, 1]), ...B.map(i => [i, 2])]),
    had = new Set(p.n.map(z => z[0]).filter(i => lv.has(i)));
  plSnap();
  const N = p.n.filter(z => had.has(z[0]) && W.has(z[0])).map(z => (z[1] === W.get(z[0]) ? z : [z[0], W.get(z[0]), 2])),
    add = [...W.keys()].filter(i => !had.has(i));
  let x = N.length;
  if (v < plR(k).t) {
    x = 0;
    N.forEach((z, i) => {
      if (lv.get(z[0]) <= v) x = i + 1;
    });
  }
  N.splice(x, 0, ...add.map(i => [i, W.get(i), 2]));
  p.at = { ...p.at };
  for (const i of add) if (E.N.get(i).t === 3) p.at[i] = S.gp?.at?.[i] ?? p.at[i] ?? gpAb();
  for (const i in p.at) if (!W.has(+i)) delete p.at[i];
  p.n = N;
  p.e = 1;
  if ((A.length || B.length) && S.ws.sk2) p.ws = { on: 1, sk2: S.ws.sk2, w: S.ws.w };
  if (add.length) {
    const q = plAll(k).find(o => o[0] === add[add.length - 1]),
      l = q ? Math.max(plR(k).f, q[1]) : 0;
    if (l > v) {
      plV9 = l;
      setTimeout(() => say(`${v}레벨까지는 포인트를 다 써서 ${l}레벨에 찍어요.`), 0);
    }
  }
  plDone(k);
}
function plAtt(L, v) {
  const p = plP();
  plSnap();
  p.at = { ...p.at, ...Object.fromEntries(L.map(i => [i, v])) };
  p.e = 1;
  plDone(plK());
}
const plUok = () => {
  const z = plU[plU.length - 1];
  return !!z && z.i === gyI && z.s === plSg();
};
function plBack() {
  if (!plUok()) return;
  const z = plU.pop(),
    P = JSON.parse(z.p);
  if (!!z.v3 !== !!gyG().v3) for (const p of P) if (p) w3Pl(p);
  gyAll();
  gyUT = Date.now();
  gyG().sg.forEach((s, i) => {
    if (P[i]) s.pl = P[i];
    else delete s.pl;
  });
  plPut9(1);
  plLive(1);
  gyStore();
  info();
  guide();
  paint();
}

// ---- 추천으로 채우기. 직접 찍은 노드와 그 길은 두고, 나머지를 그 단계의 끝 레벨에 맞춰 다시 고른다
function plKeep(p, t) {
  const s = plStart(p.c),
    g = plSp(plO(p, t)),
    h = new Set(p.n.filter(z => z[2] === 2).map(z => z[0])),
    way = (L, base) => {
      const on = new Set(L),
        pv = new Map(base.map(i => [i, 0])),
        q = [...base];
      while (q.length) {
        const u = q.shift();
        for (const v of E.N.get(u).a)
          if (on.has(v) && !pv.has(v)) {
            pv.set(v, u);
            q.push(v);
          }
      }
      const o = new Set();
      for (const i of L) if (h.has(i)) for (let v = i; v && !o.has(v) && pv.get(v) !== 0; v = pv.get(v)) o.add(v);
      return o;
    };
  const a = way(g.A, [s, ...g.C]),
    b = way(g.B, [s, ...g.C]);
  for (const i of [...a, ...b])
    for (const v of E.N.get(i).a)
      if (g.C.includes(v) && !h.has(v)) {
        h.add(v);
        break;
      }
  const c = way(g.C, [s]);
  return { C: g.C.filter(i => c.has(i)), A: g.A.filter(i => a.has(i)), B: g.B.filter(i => b.has(i)) };
}
function plGen(K9) {
  const av = lvW(S.lv),
    m = lvP(S.lv),
    g = av && S.lv >= SPL9 ? ws2On() : null,
    R = E.make({ ...S, im: undefined, imN: undefined }),
    st = r.T.start;
  let C = [...K9.C],
    A = [...K9.A],
    B = [...K9.B];
  const add = (L, on, n) => {
      for (let q = 1; q && L.length < n;) {
        q = 0;
        for (const i of R.T.order) {
          if (L.length >= n) break;
          if (on.has(i) || !E.N.get(i).a.some(v => v === st || on.has(v))) continue;
          on.add(i);
          L.push(i);
          q = 1;
        }
      }
    },
    at = {};
  if (!g) {
    add(C, new Set([...C, ...A, ...B]), m - Math.max(A.length, B.length));
    {
      const k = gpReach(C, st);
      C = C.filter(i => k.has(i));
    }
  } else {
    const fix = new Set(K9.C.slice(0, Math.max(0, m - av)));
    while (C.length > m - av && A.length < av) {
      let i = -1;
      for (let k = C.length - 1; k >= 0; k--) {
        if (fix.has(C[k]) || E.N.get(C[k]).t === 4) continue;
        if (
          gpReach(
            C.filter(x => x !== C[k]),
            st
          ).size === C.length
        ) {
          i = k;
          break;
        }
      }
      if (i < 0) break;
      A.unshift(C[i]);
      C.splice(i, 1);
    }
    const k = Math.min(av, m - C.length);
    if (k > 0) {
      add(C, new Set(C), m - k);
      const cut = () => {
        const c = new Set(C),
          a = new Set((A = A.filter(i => !c.has(i))));
        B = B.filter(i => !c.has(i) && !a.has(i));
        const kb = gpReach([...C, ...B], st);
        B = B.filter(i => kb.has(i));
      };
      cut();
      {
        const ka = gpReach([...C, ...A], st);
        A = A.filter(i => ka.has(i));
      }
      add(A, new Set([...C, ...A]), k);
      cut();
      const a = new Set(A),
        f = WS.ut ? ZZ.uval(WS.c.g) : K.nodeVal(WS.mk(WS.L), E.lineScore),
        M = new Map(),
        val = i => {
          let v = M.get(i);
          if (v === undefined) {
            const n = E.N.get(i);
            v = n.t === 3 ? 0.3 : f ? f(n._s || n.s) : 0;
            M.set(i, v);
          }
          return v;
        };
      if (B.length < k) B = [...B, ...ZZ.grow([st, ...C, ...B], k - B.length, a, val)];
    }
  }
  const ab2 = g ? WS.r2.P.g.r.indexOf(Math.max(...WS.r2.P.g.r)) : 0;
  for (const [L, d] of [
    [C, -1],
    [A, -1],
    [B, ab2]
  ])
    for (const i of L) if (E.N.get(i).t === 3) at[i] = d < 0 ? (R.at?.[i] ?? gpAb()) : d;
  return { C: plOrd(C, A, B, st), A, B, at, ws: g ? { on: 1, sk2: S.ws.sk2, w: S.ws.w } : null };
}
// 공용 노드 순서: 세트 전용 노드를 찍을 수 있게, 그쪽으로 가는 길을 퀘스트 보상 레벨보다 먼저 놓는다
function plOrd(C, A, B, st) {
  const ok = new Set(C),
    got = new Set([st]),
    O = [],
    a = new Set(),
    b = new Set(),
    nx = i => E.N.get(i).a.some(v => got.has(v)),
    S9 = [
      [A, a],
      [B, b]
    ];
  let P = [];
  for (let l = 2; O.length < C.length && l < 400; l++) {
    P = P.filter(i => !got.has(i));
    const up = lvW(Math.min(100, l + 4));
    if (!P.length)
      for (const [L, g] of S9) {
        if (g.size >= Math.min(L.length, up) || L.some(i => !g.has(i) && E.N.get(i).a.some(v => got.has(v) || g.has(v)))) continue;
        const T9 = new Set(L.filter(i => !g.has(i))),
          q = C.filter(i => !got.has(i) && nx(i)).map(i => [i]),
          seen = new Set(q.map(z => z[0]));
        while (q.length && !P.length) {
          const z = q.shift(),
            u = z[z.length - 1];
          if (E.N.get(u).a.some(v => T9.has(v))) {
            P = z;
            break;
          }
          for (const v of E.N.get(u).a)
            if (ok.has(v) && !seen.has(v) && !got.has(v)) {
              seen.add(v);
              q.push([...z, v]);
            }
        }
        if (P.length) break;
      }
    const i = P.shift() ?? C.find(i => !got.has(i) && nx(i));
    if (i === undefined) break;
    got.add(i);
    O.push(i);
    const W = lvW(Math.min(100, l));
    for (const [L, g] of S9)
      for (let q = 1; q && g.size < W;) {
        q = 0;
        const x = L.find(i => !g.has(i) && E.N.get(i).a.some(v => got.has(v) || g.has(v)));
        if (x !== undefined) {
          g.add(x);
          q = 1;
        }
      }
  }
  return O;
}
const plSy = () => ({ off: '화력', bal: '균형', def: '생존' })[S.style] || '균형',
  plNow9 = p => p.n.map(z => z[0] + ':' + z[1]).sort();
async function plFill(all) {
  if (gyB || !plE()) return;
  const g = gyG(),
    L = g.sg,
    k0 = plK(),
    v0 = plV9,
    K9 = all ? plKs(L) : [k0],
    q0 = gyQ,
    s3 = !!S.v3, // 세트 3을 보던 중이면 세트 3을 채운다
    R = [];
  let no = 0,
    n = 0;
  const b9 = K9.map(k => JSON.stringify(plNow9(L[k].pl))).join();
  gyFlush();
  plSnap();
  const hand = JSON.parse(S0),
    sy = S.style;
  try {
    for (const k of K9) {
      const p = L[k].pl,
        { t } = plR(k);
      const e9 = plEnd(L, k);
      let i = e9;
      while (i >= k && !(L[i].st && L[i].sm?.sk?.length > 1)) i--;
      if (i < k) {
        i = e9;
        while (i > 0 && !L[i].st) i--;
      }
      const st = L[i].st;
      if (!st || st.nm || st.cls !== p.c) {
        no++;
        continue;
      }
      gyFx = 1;
      await gyState({
        ...hand,
        ...gyRaw(g, gyClone(st)),
        style: sy,
        lv: t,
        gp: { n: [], at: {} },
        ws: { ...gyClone(st.ws || { on: 0 }), ...(st.ws?.gw ? { gw: [[], []] } : {}) }
      });
      if (s3 && !S.v3 && w3On()) {
        w3Swap();
        if (S.ws.gw) S.ws = { ...S.ws, gw: [[], []] };
        gen(1);
      }
      gyB = 1;
      const h = new Set(p.n.filter(z => z[2] === 2).map(z => z[0])),
        z = plGen(plKeep(p, t)),
        w = (I, w) => I.map(i => [i, w, h.has(i) ? 2 : 0]);
      p.n = [...w(z.C, 3), ...w(z.A, 1), ...w(z.B, 2)];
      const at = {};
      for (const i in z.at) at[i] = h.has(+i) && p.at?.[i] !== undefined ? p.at[i] : z.at[i];
      p.at = at;
      if (z.ws) p.ws = z.ws;
      p.e = 1;
      n++;
      R.push([k, z]);
    }
  } catch (e) {
    console.error(e);
  } finally {
    gyFx = 0;
    gyB = 0;
  }
  for (const z of L) if (z.st) z.st.style = sy;
  gyQ = q0;
  await gyOpenSeg();
  if (s3 && !S.v3 && w3On()) {
    w3Swap();
    gen(1);
  }
  if (s3) {
    plPut9(1);
    plLive(1);
  }
  plK9 = k0;
  plKq = `${gyI}|${gyQ}`;
  plV9 = v0;
  gyFlush();
  info();
  guide();
  fit();
  paint();
  const z = R.length === 1 && R[0][1];
  const nc = n && b9 === K9.map(k => JSON.stringify(plNow9(gyG().sg[k].pl))).join();
  say(
    nc
      ? '포인트를 다 써서 더 채울 노드가 없어요. 새로 받으려면 시작점 옆 노드를 더블클릭해서 뺀 다음 누르세요.'
      : !n
        ? '주력 스킬이 없어서 채우지 못했어요. 스킬 화면에서 주력 스킬을 먼저 고르세요.'
        : z
          ? `${plSy()} 성향의 추천 패시브를 채웠어요. 직접 찍은 노드는 그대로예요.`
          : `${plSy()} 성향의 추천 패시브를 모든 구간에 채웠어요. 직접 찍은 노드는 그대로예요.${no ? ' 주력 스킬이 없는 구간은 비워 뒀어요.' : ''}`
  );
}
{
  const f0 = nbFill;
  nbFill = function (k) {
    if (k === 'm') {
      gyFlush();
      delete gyG().op;
      plU = [];
      gyOpenSeg();
      return;
    }
    if (!plE() || k === 'a') return f0(k);
    plFill(k === 'all');
  };
  const b0 = nbBack;
  nbBack = function (k) {
    return k === 'p' && plE() ? plBack() : b0(k);
  };
}

// ---- 노드 순서 막대: 가이드 전체 레벨을 한 막대로 보여 준다. 다른 구간의 레벨로 옮기면 그 구간이 열린다
const plWy = k => {
    const d = plDf(plKey(k), plKo(k));
    return d === 's'
      ? '주력 스킬이 바뀌는 레벨'
      : d === 'w'
        ? '무기가 바뀌는 레벨'
        : d === 'c'
          ? '직업이 바뀌는 레벨'
          : '트리가 바뀌는 레벨';
  },
  plNm = k => {
    const L = gyG().sg;
    let i = k;
    const e = plEnd(L, k);
    while (i < e && !L[i].st) i++;
    const q = plKey(i) || plKo(k);
    return q ? gn(D.G[q[0]]) : '';
  };
const plRg = () => {
    const L = gyG().sg;
    return { f: L[0].f, t: L[L.length - 1].t };
  },
  plTk = () => {
    const { f, t } = plRg(),
      v = plLv(),
      K9 = new Map(
        plKs(gyG().sg)
          .slice(1)
          .map(i => [gyG().sg[i].f, i])
      ),
      n = t - f || 1,
      Q = l => l > 1 && lvW(l) > lvW(l - 1),
      A = Array.from({ length: t - f + 1 }, (_, i) => f + i),
      pin = x => x === v || x === f || x === t || K9.has(x),
      nr = (a, b) => a !== b && Math.abs(a - b) / n < (innerWidth < 1500 ? 0.045 : 0.032),
      X = A.filter(l => pin(l) || Q(l) || n < 16 || l % 10 === 0).filter(
        l =>
          pin(l) || (!A.some(x => pin(x) && nr(x, l)) && (Q(l) ? !A.some(x => Q(x) && x > l && nr(x, l)) : !A.some(x => Q(x) && nr(x, l))))
      );
    return X.map(
      l =>
        `<button data-pv="${l}" style="left:${((l - f) / n) * 100}%" class="${l === v ? 'on' : ''}${K9.has(l) ? ' ks' : Q(l) ? ' ev' : ''}"${K9.has(l) ? ` title="${plWy(K9.get(l))}"` : Q(l) ? ' title="퀘스트로 무기 세트 패시브를 얻는 레벨"' : ''}>${l}</button>`
    ).join('');
  };
function plBar() {
  const { f, t } = plRg(),
    v = plLv();
  return `<div class="ls-t"><b class="ls-h">노드 순서</b><button class="btn" data-pv="${v - 1}" id="plD" aria-label="1레벨 아래"${v > f ? '' : ' disabled'}>◀</button><div class="ls-s"><input type="range" id="plr" min="${f}" max="${t}" step="1" value="${v}" aria-label="확인할 레벨" aria-valuetext="${v}레벨"><div class="ls-l" id="plT">${plTk()}</div></div><button class="btn" data-pv="${v + 1}" id="plN" aria-label="1레벨 위"${v < t ? '' : ' disabled'}>▶</button></div>`;
}
{
  const d0 = gyDraw;
  gyDraw = function () {
    const a = document.activeElement?.id === 'plr';
    d0.apply(this, arguments);
    const pb = $('plB'),
      on9 = plE() && !gyG().nw && S.tab === 'tree';
    pb.hidden = !on9;
    if (!on9) {
      pb.innerHTML = '';
      return;
    }
    pb.className = 'pl-l';
    pb.innerHTML = plBar();
    if (a) $('plr')?.focus({ preventScroll: true });
  };
}
const plSee = () => {
  shown = plVN().length ? plAll().filter(o => (o[2] === 3 || o[2] === (tset === 2 ? 2 : 1)) && o[1] <= plLv()).length : 0;
};
// 막대를 끄는 동안 막대 자체는 다시 만들지 않는다
let plT9 = 0;
function plGo(v) {
  const L = gyG().sg,
    { f, t } = plRg();
  v = Math.min(t, Math.max(f, v));
  const q = Math.max(
    0,
    L.findIndex(z => v >= z.f && v <= z.t)
  );
  plK();
  plK9 = plCut(L, q);
  plV9 = v;
  const i = $('plr');
  if (i) {
    i.value = v;
    i.setAttribute('aria-valuetext', `${v}레벨`);
    $('plT').innerHTML = plTk();
    $('plD').dataset.pv = v - 1;
    $('plN').dataset.pv = v + 1;
    $('plD').disabled = v <= f;
    $('plN').disabled = v >= t;
  }
  plSee();
  info();
  paint();
  clearTimeout(plT9);
  plT9 = setTimeout(plSeg, 350);
}
// 막대가 멈추면 그 레벨이 들어 있는 구간을 연다
async function plSeg() {
  if (!plE()) return;
  if (gyB) {
    plT9 = setTimeout(plSeg, 200);
    return;
  }
  const v = plLv(),
    L = gyG().sg,
    q = L.findIndex(z => v >= z.f && v <= z.t);
  if (q < 0 || q === gyQ || (gyV && !L[q].st)) return;
  sel = null;
  gyFlush();
  gyQ = q;
  const k = plCut(L, q),
    set = () => {
      plKq = `${gyI}|${gyQ}`;
      plK9 = k;
      plV9 = v;
    };
  set();
  await gyOpenSeg();
  if (gyQ !== q) return;
  set();
  plSee();
  info();
  guide();
  paint();
}
$('plB').addEventListener('input', e => {
  if (e.target.id === 'plr') plGo(+e.target.value);
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-pv]');
  if (!b || b.disabled || gyB || !plE()) return;
  say('');
  plGo(+b.dataset.pv);
});
// 구간을 지울 때 그 구간에 적힌 단계를 옆 구간으로 옮긴다
{
  const j0 = gyAct.join;
  gyAct.join = async d => {
    const L = gyG().sg,
      s = gySg(),
      n = L[gyQ + 1];
    if (plOn() && s.pl && n && !n.pl) {
      const p = s.pl;
      gyFlush();
      gyAll();
      n.pl = p;
      plNc(s, n);
      if (s.cm?.tree) n.cm = { ...n.cm, tree: s.cm.tree };
      if (s.np) n.np = 1;
      gyU.pop();
    }
    plU = [];
    return j0(d);
  };
  const u0 = gyAct.undo,
    e0 = gyAct.edit;
  gyAct.edit = async d => {
    const v = await e0(d);
    plSeg();
    return v;
  };
  gyAct.undo = async d => {
    plU = [];
    return u0(d);
  };
}

// ---- 오른쪽 목록
// 단계가 바뀌는 레벨에 뺄 노드와 찍을 노드
function plCard() {
  const P = plPrv();
  if (!P) return '';
  const { f } = plR(),
    K9 = plKs(gyG().sg),
    k = plK(),
    a = K9[K9.indexOf(k) - 1],
    O = plAll().filter(o => o[1] <= f),
    A = new Set(P.map(o => o[0])),
    B = new Set(O.map(o => o[0])),
    rm = P.filter(o => !B.has(o[0])),
    ad = O.filter(o => !A.has(o[0])),
    nl = L => {
      const G = L.map(o => E.N.get(o[0])),
        b = G.filter(n => n.t === 1 || n.t === 2 || n.t === 4),
        s = G.length - b.length;
      return `<ul>${b.map(n => `<li><button class="tn" data-tn="${n.id}">${esc(nm(n))}</button></li>`).join('')}${s ? `<li class="dim">작은 노드 ${s}개</li>` : ''}${G.length ? '' : '<li class="dim">없음</li>'}</ul>`;
    },
    x = plNm(a),
    y = plNm(k);
  return `<div class="pl-c"><h4>${x && y && x !== y ? `${f}레벨에 ${esc(x)}에서 ${esc(y)}${roj(y)} 바꿀 때` : `${f}레벨에 새 단계로 바꿀 때`} <span class="dim">그대로 두는 노드 ${O.length - ad.length}개</span></h4><div class="pl-2"><div><b class="dn">뺄 노드 ${rm.length}개</b>${nl(rm)}</div><div><b class="up">찍을 노드 ${ad.length}개</b>${nl(ad)}</div></div></div>`;
}
function plHead() {
  const v = plLv(),
    g = plSp(plAll().filter(o => o[1] <= v));
  $('tct').innerHTML = `<span>${v}레벨까지</span> <b>${g.C.length + Math.max(g.A.length, g.B.length)}/${lvP(v)}점</b>`;
}
// 트리 위쪽: 공용, 세트 1, 세트 2 가운데 하나만 고른다. 고른 쪽 트리를 보여 주고, 더블클릭하면 그쪽으로 찍는다
var plMd = 3;
function plTs() {
  const v = plLv(),
    g = plSp(plAll().filter(o => o[1] <= v)),
    W = lvW(v),
    pr = k => (k === 4 ? plMd === 2 && !!S.v3 : k === 2 ? plMd === 2 && !S.v3 : plMd === k);
  $('tsw').innerHTML = [
    [3, '기본', g.C.length],
    [1, '세트 1', `${g.A.length}/${W}`],
    ...(w3On()
      ? [2, 3].map(n => [
          n === 3 ? 4 : 2,
          W3N(n),
          `${(n === 3) === !!S.v3 ? g.B.length : Math.min(W, (plP().n3 || []).length)}/${W}`
        ])
      : [[2, '세트 2', `${g.B.length}/${W}`]])
  ]
    .map(
      ([k, t, n]) =>
        `<button data-p9="${k}" data-l3="1" class="s${k}${pr(k) ? ' on' : ''}" aria-pressed="${pr(k)}">${t} <small>${n}</small></button>`
    )
    .join('');
  // 지금 보는 트리에서 능력치 노드로 얻는 힘, 민첩, 지능 (노드 하나에 +5)
  let b = $('plS');
  if (!b) {
    b = document.createElement('div');
    b.id = 'plS';
    $('tsw').parentNode.append(b);
  }
  const q = [0, 0, 0];
  for (const i of [...g.C, ...(tset === 2 ? g.B : g.A)]) if (E.N.get(i).t === 3) q[plAt1(i)] += 5;
  b.title = '능력치 노드로 얻는 수치';
  b.innerHTML = [T('힘', 'Str'), T('민첩', 'Dex'), T('지능', 'Int')]
    .map((t, i) => `<span class="a${i}">${t} <b>+${q[i]}</b></span>`)
    .join('');
}
function plTg(k) {
  plMd = k;
  tset = k === 2 ? 2 : 1;
  sel = null;
  tip(null);
  info();
  paint();
  $('tsw').querySelector(`[data-p9="${k}"]`)?.focus();
}
// 가이드 보기에서 빈 구간을 보던 중에 패시브로 오면, 빌드가 있는 구간을 대신 연다
{
  const g0 = guide;
  guide = function () {
    const v = g0.apply(this, arguments);
    const on = plE();
    document.body.classList.toggle('gypl', on);
    if (on !== plWs) {
      plWs = on;
      if (on && !gyB) {
        plMd = tset === 2 ? 2 : 3;
        info();
        setTimeout(() => {
          if (plE() && W) fit();
        }, 0);
      }
    }
    if (on && gyE && gyV && !gyB) {
      const L = gyG().sg;
      let i = plEnd(L, plK());
      while (i > 0 && !L[i].st) i--;
      if (L[i].st && i !== gyQ) {
        const k = plK();
        gyQ = i;
        plKq = `${gyI}|${gyQ}`;
        plK9 = k;
        gyOpenSeg();
      }
    }
    return v;
  };
}

// ---- 능력치 노드를 누르면 그 자리에 힘, 민첩, 지능을 고르는 창을 띄운다. 고르면 바로 찍히고 창이 닫힌다
function plPop() {
  let b = $('plA');
  const n = sel ? E?.N.get(sel) : null,
    on = n && n.t === 3 && plE() && !gyV && !gyE && S.tab === 'tree';
  if (!on) {
    if (b) b.hidden = true;
    return;
  }
  if (!b) {
    b = document.createElement('div');
    b.id = 'plA';
    b.setAttribute('role', 'dialog');
    b.setAttribute('aria-label', '능력치 고르기');
    cv.parentNode.append(b);
  }
  const w = gpOf(n.id),
    c = w ? plAt1(n.id) : -1,
    k = `${n.id}|${w}|${c}|${S.lang}`;
  if (b.dataset.k !== k) {
    b.dataset.k = k;
    b.innerHTML =
      [T('힘', 'Str'), T('민첩', 'Dex'), T('지능', 'Int')]
        .map((t, i) => `<button data-pa="${i}" class="a${i}${c === i ? ' on' : ''}" aria-pressed="${c === i}">${t} +5</button>`)
        .join('') + (w ? '<button data-pa="x">빼기</button>' : '');
  }
  b.hidden = false;
  const x = sx(n),
    y = sy(n),
    bw = b.offsetWidth,
    bh = b.offsetHeight,
    up = y - bh - 20 > 4;
  if (x < 0 || y < 0 || x > W || y > H) {
    b.hidden = true;
    return;
  }
  b.style.left = Math.min(W - bw - 6, Math.max(6, x - bw / 2)) + 'px';
  b.style.top = (up ? y - bh - 20 : y + 20) + 'px';
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-pa]');
  if (!b || !sel || !plE()) return;
  const id = sel,
    v = b.dataset.pa;
  say('');
  if (v === 'x') gpSet(id, 0);
  else if (gpOf(id)) plAtt([id], +v);
  else {
    if (plMd === 2 && !WS && !plP().ws?.sk2) {
      say('세트 2로 쓸 스킬이 없어요. 스킬 화면에서 저주나 함성 같은 스킬을 먼저 넣으세요.');
      return;
    }
    S.gp = { ...S.gp, at: { ...S.gp?.at, [id]: +v } };
    gpSet(id, plMd);
    if (!gpOf(id)) return;
  }
  sel = null;
  tip(null);
  info();
  paint();
});
// ---- 분석: 전체 점검 결과 → 문제 부위 → 고쳐야 할 것 → 상세 설명. 빌드 보기와 레벨링 가이드가 같이 쓴다
const ANA = [
    ['res', '저항'],
    ['gear', '장비'],
    ['jewel', '주얼'],
    ['tree', '패시브'],
    ['asc', '전직'],
    ['gem', '스킬'],
    ['spi', '정신력'],
    ['ws', '무기 세트 2']
  ],
  AGO = { res: 'gear', gear: 'gear', jewel: 'gear', tree: 'tree', asc: 'asc', gem: 'gem', spi: 'gem', ws: 'gem' };
// 바꿨을 때의 DPS, 생존, 저항. q: 바꿀 장비 E, 고유 uni, 보조 젬 U, 노드 L
const anV = (q = {}) => {
  const uni = q.uni || WU,
    L = q.L || nodes,
    z = { ...r, ...(q.E ? { E: q.E } : {}), ...(q.U ? { U: q.U } : {}) },
    a = RR0.solve(z, [{ nodes: L, slots: z.E, uni }])[0],
    d = DFN(z, L, uni, a);
  z.at3 = DFN(z, L, uni, null);
  const x = X && K.calc(z, { boss: S.boss, q: S.q, uni, part }, L);
  return {
    d: x ? x.a.dps : 0,
    c: x ? x.b.dps : 0,
    s: K.surv.run(z, L, uni),
    r: a.v,
    m: a.v.reduce((p, v, i) => p + (i === 3 && a.imm ? 0 : Math.max(0, a.cap[i] - v) * (i === 3 ? 0.6 : 1)), 0),
    life: d.life,
    es: d.es || 0
  };
};
let anB0 = null;
const anB = () => {
  if (!anB0 || anB0.r !== r || anB0.X !== X) anB0 = { r, X, v: anV() };
  return anB0.v;
};
const anSg = (v, u = '') => `${v > 0 ? '+' : '−'}${Math.abs(v).toLocaleString()}${u}`,
  anPc = d => (Math.abs(d) < 0.0005 ? 0 : d);
// 수치 표: 바뀌는 것만. 줄마다 [이름, 지금, 바꾼 뒤, 차이, 좋아졌나]
function anT(v) {
  const b = anB(),
    O = [],
    p = (n, x, y) => {
      const d = x ? y / x - 1 : 0;
      if (anPc(d)) O.push([n, fm(x), fm(y), rPc(d), d > 0]);
    };
  if (X && !(GM && S.nm)) {
    p('DPS', b.d, v.d);
    if (Math.abs(b.c / Math.max(1, b.d) - v.c / Math.max(1, v.d)) > 0.005) p('조건 충족 시 DPS', b.c, v.c);
  }
  {
    const d = b.s ? v.s / b.s - 1 : 0;
    if (Math.abs(d) >= 0.005) O.push(['생존', '100%', `${Math.round((1 + d) * 100)}%`, rPc(d), d > 0]);
  }
  for (const [n, k] of [
    ['생명력', 'life'],
    ['에너지 보호막', 'es']
  ])
    if (Math.round(b[k]) !== Math.round(v[k]))
      O.push([
        n,
        Math.round(b[k]).toLocaleString(),
        Math.round(v[k]).toLocaleString(),
        anSg(Math.round(v[k]) - Math.round(b[k])),
        v[k] > b[k]
      ]);
  REL.forEach((n, i) => {
    if (b.r[i] !== v.r[i]) O.push([`${n} 저항`, `${b.r[i]}%`, `${v.r[i]}%`, anSg(v.r[i] - b.r[i], '%'), v.r[i] > b.r[i]]);
  });
  return O;
}
// 목록 오른쪽에 적는 값. 더 많이 좋아지는 쪽을 앞에 둔다
const anG = v => {
    const b = anB(),
      d = b.d ? v.d / b.d - 1 : 0,
      s = b.s ? v.s / b.s - 1 : 0,
      A = [
        ['DPS', d],
        ['생존', s]
      ]
        .filter(z => Math.abs(z[1]) >= 0.005)
        .sort((x, y) => y[1] - x[1]);
    return A.map(([n, x]) => `<span class="${x > 0 ? 'up' : 'dn'}">${n} ${rPc(x)}</span>`).join('');
  },
  anSc = v => {
    const b = anB();
    return (b.d ? v.d / b.d - 1 : 0) + (b.s ? v.s / b.s - 1 : 0) * 0.6 + ((b.m || 0) - (v.m || 0)) * 0.015;
  };
const anF = (t, s, v, o = {}) => ({ t, s, v, g: v ? anG(v) : '', ...o }),
  anLs = s => (s.im ? s.im.lines : s.mods.map(m => m[0])).map(koL),
  anNm = s => {
    const u = uOf(s);
    return u
      ? gn(u)
      : s.im?.rar === 'NONE'
        ? '비어 있음'
        : s.im && s.im.rar !== 'NONE'
          ? s.im.name && s.im.name !== 'Custom' && s.im.name !== s.im.base
            ? s.im.name
            : T(s.im.bk, s.im.base)
          : s.base
            ? bn(s.base)
            : sn(s);
  };
// 지금 끼운 희귀 장비의 옵션 하나를 바꾸거나 빈자리에 붙여 본다. 직접 만들 수 없는 것(고유, 타락)은 뺀다
function anAf(id, re, ty) {
  if (!AF || !KOI) return null;
  const s = r.E.find(s => s.id === id),
    im = s && s.im;
  if (!s || uOf(s) || (im && im.rar === 'NONE') || corOf(s)) return null;
  const base = im ? im.base : s.base?.[0];
  if (!base || !AF.B[base]) return null;
  const a = affs(base).find(
    a => !a.d && a.p === (ty === 'P') && a.top[1].length === 1 && re.test(a.top[1][0]) && a.t.some(t => t[0] <= S.lv)
  );
  if (!a) return null;
  const k = rbDef(a),
    line = midl(a.t[k][1][0]),
    R = rowsOf(s).filter(o => o.g === ty),
    L0 = im ? im.lines : s.mods.map(m => m[0]);
  if (R.some(o => o.L.some(z => re.test(z.src || z.l)))) return null;
  const put = del => {
    const L = [...L0.filter((_, i) => !del.includes(i)), line];
    return slotE(
      s,
      im
        ? {
            ...s,
            im: {
              ...im,
              lines: L,
              inf: im.inf
                ? [...im.inf.filter((_, i) => !del.includes(i)), { raw: [line], src: line, g: ty, tg: '', cs: 0 }].map((z, i) => ({
                    ...z,
                    i
                  }))
                : im.inf
            }
          }
        : { ...s, mods: L.map(l => [l, l]) }
    );
  };
  if (R.length < 3) return { s, a, k, line, v: anV({ E: put([]) }), del: null };
  const C = R.map(o => ({ o, i: o.L.map(z => z.i) }))
    .filter(z => z.i.every(i => i >= 0 && i < L0.length))
    .map(z => ({ ...z, v: anV({ E: put(z.i) }) }))
    .sort((x, y) => anSc(y.v) - anSc(x.v))[0];
  return C ? { s, a, k, line, v: C.v, del: C.i.map(i => L0[i]) } : null;
}
const anAFx = (id, re, ty, w) => {
  const z = anAf(id, re, ty);
  if (!z) return null;
  const n = sn(z.s),
    l = koL(z.line),
    b9 = anB(),
    lo = REL.map((q, i) => [q, z.v.r[i], b9.r[i]]).filter(q => q[1] < q[2] && q[1] < 75);
  return anF(z.del ? `${n}: 옵션 1개 바꾸기` : `${n}: 빈자리에 옵션 붙이기`, l, z.v, {
    free: !z.del,
    w: z.del
      ? `지금 옵션 가운데 빼도 손해가 가장 작은 것을 골랐어요. ${lo.length ? `대신 ${lo.map(q => `${q[0]} 저항`).join(', ')}이 내려가니 다른 부위에서 채워야 해요. ` : ''}${w}`
      : `${ty === 'P' ? '접두' : '접미'} 자리가 비어 있어서 다른 옵션을 안 빼도 돼요. ${w}`,
    f: [anNm(z.s), z.del ? z.del.map(koL) : [ty === 'P' ? '빈 접두' : '빈 접미']],
    o: [anNm(z.s), [l]],
    act: { sim: { id, a: z.a.i, k: z.k, line: z.line, del: z.del, ty } }
  });
};
const anBst = (L, n = 3) =>
  L.filter(Boolean)
    .sort((a, b) => anSc(b.v) - anSc(a.v))
    .slice(0, n);
const anRec = s => {
  if (!s.rec) return null;
  const o = { ...s, im: undefined, base: s.rec.base, mods: s.rec.mods },
    uni = { ...WU };
  delete uni[s.id];
  const v = anV({ E: slotE(s, o), uni });
  return anF(s.im?.rar === 'NONE' ? `${sn(s)}: 추천 희귀 끼우기` : `${sn(s)}: 추천 희귀로 바꾸기`, recMods(s), v, {
    w: '지금 레벨에서 이 부위에 노릴 만한 옵션이에요.',
    f: [anNm(s), anLs(s)],
    o: [bn(s.rec.base), s.rec.mods.map(EDC)],
    act: { ax: { rr: s.id } }
  });
};
const anUq = (s, u, p) =>
  anF(`${sn(s)}: ${gn(u)} 끼우기`, T(u.bk, u.b), anV({ uni: { ...WU, [s.id]: u } }), {
    w: p ? `유저 ${p}%가 쓰는 고유 아이템이에요.` : '이 빌드와 잘 맞는 고유 아이템이에요.',
    f: [anNm(s), s.im && s.im.rar === 'NONE' ? [] : anLs(s)],
    o: [fulN(u), u.m.slice(0, 6).map(i => jrg(T(D.S[i][1], D.S[i][0])))],
    act: { ax: { u: [s.id, u.n] } }
  });
const anRr = (s, n = 3) =>
  [
    anRec(s),
    ...(REC[s.id] || [])
      .filter(z => z.u !== uOf(s) && !z.x && lvOk(z.u.l))
      .slice(0, 4)
      .map(z => anUq(s, z.u, z.pct))
  ]
    .filter(z => z && anSc(z.v) > 0.005)
    .sort((a, b) => anSc(b.v) - anSc(a.v))
    .slice(0, n);
const anSup = del => {
  const U0 = r.U.main.filter(q => q.s !== del),
    nm0 = U0.map(q => q.s.n),
    run = z => anV({ U: { ...r.U, main: [...U0, z] } }),
    b = anB();
  return AV.supRank(r, SYN.near || SYN.on, z => run(z).d / Math.max(1, b.d) - 1)
    .filter(z => z.s !== del && !z.s.L && z.g > 0.005)
    .slice(0, 3)
    .map(z =>
      anF(
        del ? `${gn(del)} 빼고 ${gn(z.s)} 꽂기` : `빈 소켓에 ${gn(z.s)} 꽂기`,
        yT(z.y) ? `시너지: ${yT(z.y)}` : z.pct ? `유저 ${z.pct}%가 써요` : '',
        run(z),
        {
          w: [
            yT(z.y) ? `${gn(r.P.g)} 시너지: ${yT(z.y)}.` : '',
            z.pct ? `유저 ${z.pct}%가 써요.` : '',
            z.s.T ? `미가공 보조 젬 ${z.s.T}레벨로 만들어요.` : ''
          ]
            .filter(Boolean)
            .join(' '),
          f: del ? [gn(del), []] : ['빈 소켓', []],
          o: [gn(z.s), []],
          act: { ax: { gx: [...nm0, z.s.n] } }
        }
      )
    )
    .sort((x, y) => (SYN.on.size ? 0 : anSc(y.v) - anSc(x.v)));
};
const anGd = g => (S.lang === 'en' ? g.d : TIPS && TIPS.G[g.n]) || '',
  anNo = (t, s, w = '', o = {}) => anF(t, s, null, { w, ...o });
// 저항: 부위마다 붙이거나 바꿔 보고 가장 좋은 세 가지
const anRs = i => {
  const RX = [
      /^\+\([\d.-]+\)% to Fire Resistance$|^\+\d+% to Fire Resistance$/,
      /^\+\([\d.-]+\)% to Cold Resistance$|^\+\d+% to Cold Resistance$/,
      /^\+\([\d.-]+\)% to Lightning Resistance$|^\+\d+% to Lightning Resistance$/,
      /^\+\([\d.-]+\)% to Chaos Resistance$|^\+\d+% to Chaos Resistance$/
    ][i],
    O = [];
  if (i < 3 && RNS) {
    const q = rnFix(),
      k = Object.keys(q.R || {});
    if (k.length) {
      const z = anF(
        '룬으로 맞추기',
        k.map(id => sn(r.E.find(s => s.id === id))).join(', '),
        (E9 => {
          E9.swap = r.E.swap;
          return anV({ E: E9 });
        })(r.E.map(s => (q.R[s.id] ? rnPut({ ...s, rn: undefined }, q.R[s.id]) : s))),
        {
          w: '빈 룬 소켓이나 바꿔도 되는 룬에 저항 룬을 넣어요. 장비를 안 바꿔도 돼서 가장 싸요.',
          f: ['지금 룬', []],
          o: ['저항 룬', k.map(id => `${sn(r.E.find(s => s.id === id))}: ${q.R[id].map(n => T(KOI.R?.[n], n)).join(', ')}`)],
          act: { rf: 1 }
        }
      );
      if (z.v.r[i] > anB().r[i]) O.push(z);
    }
  }
  {
    const n = O.length,
      b = anB();
    O.push(
      ...r.E.filter(s => !/^Weapon/.test(s.id))
        .map(s => anAFx(s.id, RX, 'S', ''))
        .filter(z => z && z.v.m < b.m - 3)
    );
    O.splice(0, O.length, ...anBst(O, 3 + n));
  }
  const em = r.E.some(s => !WU[s.id] && s.im?.rar === 'NONE');
  return O.length
    ? O
    : em
      ? [
          anNo(
            '빈 장비부터 채우기',
            `${REL[i]} 저항이 붙은 걸로 고르세요`,
            '비어 있는 칸이 있어서 장비만 채워도 저항이 많이 올라요.',
            GM ? { act: { gd: 'recgear' } } : {}
          )
        ]
      : [anNo(`${REL[i]} 저항이 붙은 장비로 바꾸기`, '반지, 목걸이, 허리띠부터 보세요', '지금 장비에는 저항을 더 붙일 자리가 없어요.')];
};
// 빈 주얼 슬롯에 끼울 추천 주얼
const anJw = () =>
  !JD
    ? []
    : jRec()
        .slice()
        .reverse()
        .map(z => {
          const nd9 = jSock().find(i => !jAt(i)),
            l = z.l,
            x =
              X &&
              K.calc({ ...r, J: [...(r.J || []), { lines: l, tr: [], node: nd9 ?? 0 }] }, { boss: S.boss, q: S.q, uni: WU, part }, nodes),
            b = anB();
          return anF(
            `추천 ${jbn(z.b)} 끼우기 (옵션 ${z.n}개)`,
            l.slice(0, 2).map(jko).join(', '),
            { ...b, d: x ? x.a.dps : b.d, c: x ? x.b.dps : b.c },
            {
              w: '이 빌드의 DPS를 가장 많이 올리는 옵션 조합이에요. 수치는 가장 높은 값 기준이에요.',
              f: ['빈 주얼 슬롯', []],
              o: [jbn(z.b), l.map(jko)],
              act: { jw: { n: z.n, nd: nd9 } }
            }
          );
        });
// 불러온 캐릭터의 점검 결과를 부위별로 정리한다. F는 누를 때 계산한다
function anIm() {
  const W = ADV.W,
    O = [],
    put = (l, a, k, p, t, F, tab) => O.push({ l, a, k, p, t, F, tab, w: null }),
    S9 = id => r.E.find(s => s.id === id),
    part9 = ADV.tr?.part,
    pF = () => {
      const p = part9,
        big = L =>
          L.map(i => E.N.get(i))
            .filter(n => n.t === 1 || n.t === 2)
            .map(nm),
        b = anB(),
        v = { ...anV({ L: p.L }), d: b.d * (1 + p.d), s: b.s * (1 + p.sv) };
      return [
        anF(
          p.del.length ? `노드 ${p.del.length}점 옮기기` : `남은 ${p.add.length}점 찍기`,
          big(p.add).slice(0, 3).join(', ') || '작은 노드',
          v,
          {
            w: p.del.length
              ? '효율이 낮은 노드를 빼고 더 좋은 곳에 찍어요. 키스톤, 주얼 근처, 시너지 노드는 그대로 둬요.'
              : '남은 포인트를 이 빌드에 좋은 노드부터 찍어요.',
            f: [p.del.length ? `빼는 노드 ${p.del.length}점` : '안 찍은 포인트', big(p.del)],
            o: [`찍는 노드 ${p.add.length}점`, big(p.add)],
            act: { fx: 'part' }
          }
        )
      ];
    };
  let nd = 0;
  for (const w of W) {
    const m = w.m,
      k = m[0],
      s = w.t === 'gear' && S9(w.key),
      id = ckK(w),
      P = (a, p, t, F, tab) => put(w.lv, a, id, p, t, F, tab);
    if (k === 'res')
      for (const [i, d] of m[1]) put(i < 3 ? 2 : 1, 'res', 'res' + i, `${REL[i]} 저항`, `최대치까지 ${d}% 부족`, () => anRs(i));
    else if (k === 'node') {
      if (nd++) continue;
      const L = W.filter(q => q.m[0] === 'node');
      put(
        1,
        'tree',
        'node',
        '효율이 낮은 노드',
        `${L.slice(0, 3)
          .map(q => nm(E.N.get(q.key)))
          .join(', ')}${L.length > 3 ? ` 외 ${L.length - 3}개` : ''}`,
        pF
      );
    } else if (k === 'free')
      P(
        'tree',
        '패시브 포인트',
        `안 찍은 포인트 ${m[1]}점`,
        part9 ? pF : () => [anNo(`남은 ${m[1]}점 찍기`, `레벨 ${S.lv}과 캠페인 보상 기준`)]
      );
    else if (k === 'sock') P('jewel', '주얼 슬롯', `빈 슬롯 ${m[1]}개`, anJw, 'jewel');
    else if (k === 'key')
      P('tree', nm(E.N.get(m[1])), '쓰는 유저가 거의 없는 키스톤', () => {
        const L = nodes.filter(i => i !== m[1]);
        return [
          anF('이 키스톤 빼 보기', '패시브 화면에서 직접 빼세요', anV({ L }), {
            w: '노린 조합이 있으면 그대로 두세요.',
            f: [nm(E.N.get(m[1])), E.N.get(m[1]).s.map(i => T(D.S[i][1], D.S[i][0]))],
            o: ['키스톤 없음', []],
            go: m[1]
          })
        ];
      });
    else if (k === 'empty') P('gear', sn(s), '비어 있어요', () => (anRr(s).length ? anRr(s) : [anRec(s)].filter(Boolean)));
    else if (k === 'weak') P('gear', sn(s), m[1] && WU[s.id] ? `${gn(WU[s.id])}보다 좋은 장비가 있어요` : '옵션이 이 빌드에 안 맞아요', () => anRr(s));
    else if (k === 'uniq')
      P('gear', sn(s), `유저 ${m[2]}%가 ${gn(m[1])}${josa(gn(m[1])) === '이' ? '을' : '를'} 써요`, () => [anUq(s, m[1], m[2])]);
    else if (k === 'move')
      P('gear', sn(s), '이동 속도 옵션이 없어요', () => [
        anAFx('Boots', /increased Movement Speed$/, 'P', '피하기가 훨씬 쉬워져요.') ||
          anNo('이동 속도 붙은 장화로 바꾸기', '이동 속도 30% 이상', '피하기가 훨씬 쉬워져요.')
      ]);
    else if (k === 'pool')
      P('gear', sn(s), `${PLN[m[1]][2]} 옵션이 없어요`, () => [
        anAFx(
          s.id,
          [
            /^\+\([\d.-]+\) to maximum Life$|^\+\d+ to maximum Life$/,
            /^\+\([\d.-]+\) to maximum Energy Shield$|^\+\d+ to maximum Energy Shield$/,
            /^\+\([\d.-]+\) to maximum Mana$|^\+\d+ to maximum Mana$/
          ][m[1]],
          'P',
          plWhy()
        ) ||
          anNo(
            `${PLN[m[1]][2]} 붙은 ${sn(s)}${josa(sn(s)) === '이' ? '으로' : '로'} 바꾸기`,
            `${PLN[m[1]][2]} +${m[2]}이면 생존 ${rPc(m[3])}`,
            plWhy()
          )
      ]);
    else if (k === 'gb')
      P('gear', '양손 무기', '보조 장비와 같이 들 수 없어요', () => [
        anNo(
          '키스톤 거인의 피 찍기',
          '패시브에서 찍거나 장갑 나무손가락을 끼우세요',
          '이 키스톤이 있어야 양손 무기를 한 손에 들 수 있어요.'
        )
      ]);
    else if (k === 'lv')
      P('gem', gn(r.P.g), `젬 레벨 ${m[1]}, ${m[2]}까지 쓸 수 있어요`, () => [
        anNo(`${m[2]}레벨 젬으로 올리기`, '미가공 스킬 젬으로 올려요', '젬 레벨은 DPS에 가장 크게 들어가요.')
      ]);
    else if (k === 'few') P('gem', `${gn(r.P.g)} 보조 젬`, `빈 소켓 ${m[1]}개`, () => anSup(null));
    else if (k === 'swap') P('gem', `${gn(r.P.g)} 보조 젬`, `${gn(m[1])}: 효율이 낮아요`, () => anSup(m[1]));
    else if (k === 'miss')
      P('gem', gn(m[1]), `유저 ${m[2]}%가 쓰는데 없어요`, () => [anNo(`${gn(m[1])} 넣기`, '스킬 칸이 남으면 넣어 보세요')]);
    else if (k === 'left' || k === 'pop') {
      const z = k === 'left' ? m[3] : m[1],
        q = spUp().find(y => y.g === z.g),
        b = anB();
      P('spi', k === 'left' ? '남은 정신력' : gn(z.g), k === 'left' ? `${m[1]} 남아 있어요` : `유저 ${z.pct}%가 쓰는데 없어요`, () => [
        anF(
          `${gn(z.g)} 켜기`,
          k === 'pop' && m[2] > 0 ? `정신력 ${m[2]} 부족` : `정신력 ${z.c} 사용`,
          q ? { ...b, d: b.d * (1 + q.a), c: b.c * (1 + q.b) } : null,
          {
            w: anGd(z.g) || q?.k || '',
            f: [`정신력 ${r.S.spent} / ${r.S.tot}`, r.S.use.map(y => gn(y.g))],
            o: [`정신력 ${r.S.spent + z.c} / ${r.S.tot}`, [gn(z.g)]],
            ...(k === 'pop' && m[2] > 0 ? {} : { act: { ax: { sx: z.g.n } } })
          }
        )
      ]);
    } else if (k === 'over')
      P('spi', '정신력', `${m[1]} 모자라요 (${m[3]}/${m[2]})`, () => [
        anNo('정신력 스킬 하나 끄기', '스킬 화면에서 덜 중요한 것부터 꺼 보세요', advTx(w)[1])
      ]);
    else if (k === 'apt')
      P('asc', '전직 포인트', `안 찍은 포인트 ${m[1]}점`, () => [
        anNo('남은 전직 포인트 찍기', '순서는 전직 화면에 있어요', '전직 시련을 깨야 포인트를 얻어요.')
      ]);
    else if (k === 'anode') {
      const A = E.AN[S.asc];
      P('asc', nm(A.get(m[1])), `유저 ${m[2]}%만 찍어요`, () => [
        anNo(
          `${nm(A.get(m[3]))}${josa(nm(A.get(m[3]))) === '이' ? '과' : '와'} 비교하기`,
          '유저가 많이 찍는 노드',
          '일부러 고른 거라면 그대로 두세요.',
          {
            f: [nm(A.get(m[1])), A.get(m[1]).s.map(i => T(D.S[i][1], D.S[i][0]))],
            o: [nm(A.get(m[3])), A.get(m[3]).s.map(i => T(D.S[i][1], D.S[i][0]))]
          }
        )
      ]);
    } else if (k === 'free2' || k === 'b2')
      P(
        'ws',
        k === 'b2' ? '세트 2 패시브' : '세트 2 전용 포인트',
        k === 'b2' ? `${gn(WS.c.g)}에 더 좋은 노드가 있어요` : `${m[1]}점 남아 있어요`,
        () => {
          const [a, b] = advTx(w);
          return [
            anNo(
              k === 'b2' ? '세트 2 패시브 바꾸기' : '남은 포인트 찍기',
              a,
              k === 'b2' ? b : '세트 1에만 찍고 세트 2에는 안 찍은 포인트예요.',
              w.act ? { act: { ax: w.act } } : {}
            )
          ];
        }
      );
    else {
      const [a, b] = advTx(w);
      if (a) P(w.t === 'ws' ? 'ws' : w.t === 'spi' ? 'spi' : w.t, a, b, () => [anNo(a, b)]);
    }
  }
  {
    const n = anOv();
    if (n > 0)
      put(2, 'tree', 'ov', '패시브 포인트', `${S.lv}레벨보다 ${n}점 많아요`, () => [
        anNo(`넘는 ${n}점 빼기`, '효율이 낮은 노드부터 빼요', `${S.lv}레벨에 얻는 포인트보다 많이 찍혀 있어요. 레벨을 다시 올려도 돼요.`, {
          act: { cut: n }
        })
      ]);
  }
  return O;
}
// 불러온 캐릭터의 레벨을 낮췄을 때 그 레벨에서 못 찍는 포인트 수
const anOv = () =>
  IM ? Math.max(0, nodes.length - lvP(S.lv) - Math.max(0, IM.nodes.length - lvP(JSON.parse(S.p0 || '{}').lv || S.lv))) : 0;
// 직접 만든 빌드와 가이드: 빠뜨린 것 위주로 본다
function anMy() {
  const O = [],
    put = (l, a, k, p, t, F, tab) => O.push({ l, a, k, p, t, F, tab }),
    nm9 = GM && S.nm;
  if (nm9)
    put(2, 'gem', 'nm', '주력 스킬', '아직 없어요', () => [
      anNo('주력 스킬 고르기', '스킬 화면에서 이 레벨에 쓸 스킬을 고르세요', '주력 스킬이 있어야 DPS를 계산할 수 있어요.')
    ]);
  {
    const g = S.ws.gw || (WS && S.ws.on ? [WS.A, WS.B] : [[], []]),
      n = lvP(S.lv) - (nodes.length - g[0].length + Math.max(g[0].length, g[1].length));
    if (n > 0)
      put(1, 'tree', 'free', '패시브 포인트', `안 찍은 포인트 ${n}점`, () => [
        anNo(`남은 ${n}점 찍기`, `${S.lv}레벨까지 ${lvP(S.lv)}점을 얻어요`)
      ]);
  }
  {
    const n = aMax() - aCost(r.A.order);
    if (n > 0)
      put(1, 'asc', 'apt', '전직 포인트', `안 찍은 포인트 ${n}점`, () => [
        anNo(`남은 ${n}점 찍기`, `${S.lv}레벨이면 ${aMax()}점까지 쓸 수 있어요`)
      ]);
  }
  if (!nm9) {
    const mx = GM ? gsN(r.P.g) : Math.max(S.so?.[r.P.g.n] || 0, gsD(S.lv)),
      n = mx - r.U.main.length;
    if (n > 0)
      put(r.U.main.length ? 1 : 2, 'gem', 'few', `${gn(r.P.g)} 보조 젬`, `빈 소켓 ${n}개`, () => {
        const L = X ? anSup(null) : [];
        return L.length
          ? L
          : [
              anNo(
                `보조 젬 ${n}개 꽂기`,
                `${S.lv}레벨이면 보통 ${mx}개까지 끼워요`,
                '스킬 화면에서 빈 소켓을 누르면 이 레벨에 쓸 수 있는 보조 젬이 나와요.'
              )
            ];
      });
  }
  // 빈 장비 칸: 무기는 따로, 나머지는 한 줄로 묶는다
  const em = r.E.filter(s => !WU[s.id] && s.im?.rar === 'NONE'),
    ew = em.find(s => s.id === 'Weapon 1'),
    eo = em.filter(s => s !== ew);
  if (ew) put(2, 'gear', 'eWeapon 1', sn(ew), '비어 있어요', () => [anNo(`${sn(ew)} 넣기`, '무기가 없으면 DPS가 거의 안 나와요')], ew.id);
  if (eo.length)
    put(
      1,
      'gear',
      'empty',
      eo.length > 1 ? '빈 장비 칸' : sn(eo[0]),
      eo.length > 1 ? `${eo.length}곳 비어 있어요` : '비어 있어요',
      () => [anNo('장비 넣기', eo.map(sn).join(', '), eo.length > 2 ? '이 레벨에 맞는 장비를 끼우면 저항과 생존이 많이 올라요.' : '')],
      eo.length > 1 ? '' : eo[0].id
    );
  {
    const n = jSock().filter(i => !jAt(i)).length;
    if (n)
      put(
        1,
        'jewel',
        'sock',
        '주얼 슬롯',
        `빈 슬롯 ${n}개`,
        () => {
          const L = nm9 || !X ? [] : anJw();
          return L.length ? L : [anNo(`주얼 ${n}개 끼우기`, '주얼 화면에서 만들거나 보관함에서 넣으세요')];
        },
        'jewel'
      );
  }
  if (RSV) {
    const c = RSV[0],
      G = GM || S.lv < 65 ? GRC.find(z => S.lv <= z[0]) : null;
    const lk = [];
    REL.forEach((n, i) => {
      const t = Math.min(c.cap[i], G ? G[i === 3 ? 4 : 3] : i === 3 ? 0 : c.cap[i]),
        v = c.v[i];
      if (v < t && !(i === 3 && c.imm)) lk.push([n, v, t, i]);
    });
    if (lk.length && em.length > 2)
      put(1, 'res', 'res', '저항', `${lk.map(z => z[0]).join(', ')} 부족`, () => [
        anNo('빈 장비부터 채우기', `${lk.map(z => z[0]).join(', ')} 저항이 붙은 걸로 고르세요`, '장비 칸이 비어 있어서 저항이 낮아요.')
      ]);
    else
      for (const [n, v, t, i] of lk)
        put(S.lv >= 65 ? 2 : 1, 'res', 'res' + i, `${n} 저항`, `${v}%, 목표 ${t}%까지 ${t - v}% 부족`, () => anRs(i));
  }
  {
    const s = r.S;
    if (s.spent > s.tot)
      put(2, 'spi', 'over', '정신력', `${s.spent - s.tot} 모자라요`, () => [
        anNo('정신력 스킬 하나 끄기', `${s.tot} 중 ${s.spent}을 쓰고 있어요`, '정신력 스킬을 빼거나 장비로 채우세요.')
      ]);
    else if (s.tot - s.spent >= 30)
      put(1, 'spi', 'left', '남은 정신력', `${s.tot - s.spent} 남아 있어요`, () => {
        const b = anB(),
          L = spUp()
            .filter(z => !z.need && Math.max(z.a, z.b) >= 0.005)
            .slice(0, 3);
        return L.length
          ? L.map(z =>
              anF(
                `${gn(z.g)} 켜기`,
                `정신력 ${z.c} 사용`,
                { ...b, d: b.d * (1 + z.a), c: b.c * (1 + z.b) },
                { w: anGd(z.g) || z.k || '', act: { sp: z.g.n } }
              )
            )
          : [anNo('정신력 스킬 더 켜기', '스킬 화면에서 고르세요')];
      });
  }
  return O;
}
// 이상이 없을 때 적는 말
const anOk = a =>
  a === 'res'
    ? RSV
      ? RSV[0].imm
        ? '원소 저항 최대, 카오스 면역'
        : REL.map((n, i) => `${n} ${RSV[0].v[i]}%`).join(', ')
      : ''
    : a === 'gear'
      ? `${r.E.filter(s => WU[s.id] || s.im?.rar !== 'NONE').length}칸 착용`
      : a === 'jewel'
        ? jSock().length
          ? `슬롯 ${jSock().length}개 중 ${jSock().filter(jAt).length}개 사용`
          : '주얼 슬롯 없음'
        : a === 'tree'
          ? `노드 ${nodes.length}개`
          : a === 'asc'
            ? `${aCost(r.A.order)} / ${aMax()}점 사용`
            : a === 'gem'
              ? GM && S.nm
                ? ''
                : `보조 젬 ${r.U.main.length}개`
              : a === 'spi'
                ? `${r.S.spent} / ${r.S.tot} 사용`
                : WS
                  ? `${gn(WS.c.g)}${WS.x ? ` ${fm(WS.x.a.dps)}` : ''}`
                  : '안 쓰고 있어요';
// 제목 옆에 적는 부위 이름. 분석 화면은 알려 주기만 하고 빌드를 바꾸지 않는다
const anPt = (z, f) => {
  const x = f?.act?.ax || {},
    id = f?.act?.sim?.id || x.rr || x.u?.[0] || z.tab,
    s = r.E.find(s => s.id === id) || r.E.find(s => sn(s) === z.p);
  return f?.act?.rf ? '룬' : s ? sn(s) : z.a === 'res' ? '장비' : ANA.find(y => y[0] === z.a)[1];
};
let CK = '',
  anI = 0,
  anPop = 0,
  anL = [],
  anMm = null,
  anLd = 0,
  anGm = null,
  anRd = '';
const anUp = f => {
  chk();
  if (f) $('t-chk').querySelector(f)?.focus({ preventScroll: true });
};
function chk() {
  const el = $('t-chk');
  if (S.tab !== 'chk') {
    anGm = null;
    return;
  }
  if (!r || S.nw) {
    el.innerHTML = '';
    return;
  }
  if (IM && !ADV) {
    if (!el.firstElementChild) el.innerHTML = '<p class="dim">빌드를 점검하는 중…</p>';
    return;
  }
  if (!anLd && (!AF || !RNS || !JD || !ITM)) {
    anLd = 1;
    Promise.all([loadAF(), loadRN(), loadJD(), loadIT()])
      .then(() => {
        anLd = 2;
        anMm = null;
        anB0 = null;
        chk();
      })
      .catch(() => {
        anLd = 2;
        chk();
      });
  }
  if (!anMm || anMm.r !== r || anMm.X !== X || anMm.A !== ADV) anMm = { r, X, A: ADV, L: (IM ? anIm() : anMy()).sort((a, b) => b.l - a.l) };
  anL = anMm.L;
  const L = anL,
    vw = `${GM}|${GM ? gyQ : ''}|${!!IM}`;
  if (anGm !== vw) {
    anGm = vw;
    CK = '';
  }
  {
    const rd = L.filter(z => z.l === 2)
      .map(z => z.k)
      .join();
    if (rd !== anRd && rd && !L.some(z => z.k === CK && z.l === 2)) CK = '';
    anRd = rd;
  }
  if (!L.some(z => z.k === CK)) {
    CK = L[0]?.k || '';
    anI = 0;
  }
  const z = L.find(q => q.k === CK);
  if (z && !z.fx && anLd !== 1)
    try {
      z.fx = z.F();
    } catch (e) {
      console.error(e);
      z.fx = [];
    }
  const F = z?.fx || [],
    f = F[Math.min(anI, F.length - 1)],
    ro = GM && gyV;
  const n2 = L.filter(q => q.l === 2).length,
    n1 = L.length - n2,
    hd = (n, t, x = '') => `<div class="an-h"><h3><i>${n}</i>${t}</h3>${x}</div>`,
    on = SYN.L.filter(q => q.on).map(q => q.k),
    kp = [...el.querySelectorAll('[data-as]')].map(q => [q.dataset.as, q.scrollTop]),
    ky = el.dataset.k;
  const A = `<section class="an-p an-t">${hd(
    1,
    '전체 점검 결과',
    `<div class="an-s">${n2 ? `<i class="an-n r">${n2}</i>꼭 고칠 부위` : ''}${n1 ? `<i class="an-n y">${n1}</i>확인할 부위` : ''}${L.length ? '' : '<b class="up">문제없음</b>'}</div>${
      IM
        ? `<div class="an-y"><button class="btn" data-an="syn" aria-expanded="${!!anPop}">빌드 시너지: ${
            on
              .slice(0, 3)
              .map(k => E.COND[k])
              .join(', ') || '없음'
          }${on.length > 3 ? ` 외 ${on.length - 3}개` : ''} ▾</button>${anPop ? `<div class="an-o"><div>${SYK.map(k => `<button data-sy="${k}" aria-pressed="${SYN.on.has(k)}">${E.COND[k]}</button>`).join('')}</div><p>켜 두면 그 시너지에 필요한 노드, 젬, 장비는 빼라고 하지 않고, 추천할 때도 더 높게 쳐요.</p></div>` : ''}</div>`
        : ''
    }`
  )}<div class="an-g">${ANA.map(([k, t]) => {
    const q = L.filter(y => y.a === k),
      l = q.some(y => y.l === 2) ? 'r' : q.length ? 'y' : '',
      ms = q.length ? q.map(y => y.p).join(', ') : anOk(k);
    return `<div class="${l}" title="${esc(ms)}"><span>${t}<em>${l ? `문제 ${q.length}` : k === 'ws' && !WS ? '안 씀' : '이상 없음'}</em></span><small>${esc(ms)}</small></div>`;
  }).join('')}</div></section>`;
  const row = q =>
      `<button class="an-r ${q.l === 2 ? 'r' : 'y'}" data-ck="${esc(q.k)}" aria-pressed="${q.k === CK}"><i></i><span><b>${esc(q.p)}</b><small>${esc(q.t)}</small></span><small>${ANA.find(y => y[0] === q.a)?.[1] || ''}</small></button>`,
    sec = (c, t, h, n) => (n ? `<div class="an-c ${c}"><span>${t}</span><span>${n}곳</span></div>${h}` : '');
  const B = `<section class="an-p">${hd(2, '문제 부위')}<div class="an-w" data-as="b">${
    sec(
      'r',
      '꼭 고칠 부위',
      L.filter(q => q.l === 2)
        .map(row)
        .join(''),
      n2
    ) +
    sec(
      'y',
      '확인할 부위',
      L.filter(q => q.l === 1)
        .map(row)
        .join(''),
      n1
    ) +
    (L.length ? '' : '<div class="an-e"><b>문제 있는 부위가 없어요</b><span>장비나 패시브를 바꾸면 다시 점검해요.</span></div>')
  }</div></section>`;
  const C = `<section class="an-p">${hd(3, '고쳐야 할 것')}<div class="an-w" data-as="c">${z ? `<div class="an-q"><b>${esc(z.p)}</b><span>${esc(z.t)}</span></div>${z.fx ? F.map((q, i) => `<button class="an-r f" data-an="f:${i}" aria-pressed="${q === f}"><i></i><span><b>${esc(q.t)}</b><small>${esc(q.s)}</small></span><span class="v">${q.g}</span></button>`).join('') || '<p class="an-m">지금 장비에서 고칠 방법을 못 찾았어요.</p>' : '<p class="an-m">고칠 방법을 계산하는 중이에요.</p>'}${F.length > 1 ? '<p class="an-m">하나만 골라서 고치면 돼요. 위에 있을수록 먼저 해 볼 만해요.</p>' : ''}` : '<div class="an-e"><span>문제 부위를 누르면 고칠 방법이 나와요.</span></div>'}</div></section>`;
  const cd = (t, q, c) =>
    `<div class="${c}"><small>${t}</small><b>${esc(q[0])}</b>${
      q[1].length
        ? `<ul>${q[1]
            .slice(0, 9)
            .map(l => `<li>${esc(l)}</li>`)
            .join('')}</ul>`
        : ''
    }</div>`;
  const D9 = `<section class="an-p">${hd(4, '상세 설명')}${
    z
      ? `<div class="an-w" data-as="d"><div class="an-d">${f && !f.t.includes(anPt(z, f)) ? `<span class="an-o9">${esc(anPt(z, f))}</span>` : ''}${f ? `<h2>${esc(f.t)}</h2><p>${esc(f.s)}</p>` : `<h2>${esc(z.p)}</h2><p>${esc(z.t)}</p>`}</div>${f?.f ? `<div class="an-b">${cd('지금', f.f, '')}<span aria-hidden="true">▸</span>${cd('바꾼 뒤', f.o, 'n')}</div>` : ''}${
          f?.v && anT(f.v).length
            ? `<table class="an-v"><tr><th>수치</th><th>지금</th><th>바꾼 뒤</th><th>차이</th></tr>${anT(f.v)
                .map(
                  q =>
                    `<tr><td>${q[0]}</td><td>${q[1]}</td><td>${q[2]}</td><td class="${q[4] === null ? '' : q[4] ? 'up' : 'dn'}">${q[3]}</td></tr>`
                )
                .join('')}</table>`
            : ''
        }${f?.w ? `<p class="an-i"><b>이유</b> ${esc(f.w)}</p>` : ''}</div>`
      : '<div class="an-e"><span>고칠 방법을 누르면 바꾼 뒤 수치가 나와요.</span></div>'
  }</section>`;
  el.innerHTML = `${A}<div class="an-x">${B}${C}${D9}</div>`;
  el.dataset.k = CK;
  for (const [k, v] of kp)
    if (k === 'b' || ky === CK) {
      const q = el.querySelector(`[data-as="${k}"]`);
      if (q) q.scrollTop = v;
    }
}
document.addEventListener('click', e => {
  const b = e.target.closest('#t-chk [data-ck], #t-chk [data-an]');
  if (!b) {
    if (anPop && !e.target.closest?.('.an-y')) {
      anPop = 0;
      chk();
    }
    return;
  }
  if (b.disabled) return;
  const d = b.dataset;
  if (d.ck) {
    CK = d.ck;
    anI = 0;
    anUp(`[data-ck="${CSS.escape(CK)}"]`);
    return;
  }
  if (d.an === 'syn') {
    anPop = anPop ? 0 : 1;
    anUp('[data-an=syn]');
  } else if (d.an[0] === 'f') {
    anI = +d.an.slice(2);
    anUp(`[data-an="${d.an}"]`);
  }
});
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
const jcRt = (g, c, a) => {
  try {
    const q = E.make({ ...JSON.parse(S0), cls: c, asc: a, main: D.G.indexOf(g), lv: S.lv, style: S.style, weapon: '' }),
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
  const z = $('bz');
  z.hidden = false;
  document.body.classList.add('busy');
  const now = { c: S.cls, a: S.asc, now: 1 },
    A = [now, ...L];
  let i = 0;
  const step = () => {
    if (i < A.length) {
      A[i].x = jcRt(g, A[i].c, A[i].a);
      i++;
      setTimeout(step, 0);
      return;
    }
    z.hidden = true;
    document.body.classList.remove('busy');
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
    });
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
// ---- 빌드 보기의 패시브: 왼쪽에 큰 지도, 오른쪽 칸은 [노드 목록]과 [패시브 변경] 가운데 하나를 보여 준다
let bvK = 0;
function bvOn() {
  return !GM && !!r && !S.nw && S.tab === 'tree' && innerWidth > 1180;
}
function bvUp() {
  if (!GM) $('plB').hidden = true;
  const on = bvOn(),
    B = document.body.classList,
    was = B.contains('bvp');
  B.toggle('bvp', on);
  B.toggle('bvc', on && bvK === 1);
  const h = $('bvB'),
    t = $('mine').parentNode,
    L = [document.querySelector('label[for=ord]'), $('ord'), $('ordv')];
  if (on && L[1].parentNode !== h) h.append(...L);
  else if (!on && L[1].parentNode === h) $('mine').after(...L);
  if (on !== was) {
    h.hidden = $('bvT').hidden = !on;
    if (!on && !GM) gpPark();
    setTimeout(() => {
      if (W && S.tab === 'tree') fit();
    }, 0);
  }
  if (!on) return;
  const n = $('tfx').querySelectorAll('.pop [data-fx],.pop [data-prc="1"]').length;
  $('bvT').innerHTML = [
    ['노드 목록', pBig().length],
    ['패시브 변경', n]
  ]
    .map(
      ([x, c], i) =>
        `<button role="tab" data-bv="${i}" class="${bvK === i ? 'on' : ''}" aria-selected="${bvK === i}">${x}${c ? ` <small>${i ? `추천 ${c}` : c}</small>` : ''}</button>`
    )
    .join('');
  let b = $('plS');
  if (!b) {
    b = document.createElement('div');
    b.id = 'plS';
    t.append(b);
  }
  const q = [0, 0, 0];
  for (const i of VN()) if (E.N.get(i).t === 3) q[atOf(i)] += 5;
  b.title = '능력치 노드로 얻는 수치';
  b.innerHTML = [T('힘', 'Str'), T('민첩', 'Dex'), T('지능', 'Int')]
    .map((x, i) => `<span class="a${i}">${x} <b>+${q[i]}</b></span>`)
    .join('');
}
function bvGo(k) {
  bvK = k;
  bvUp();
  if (!k && sel) tip(E.N.get(sel));
}
$('bvT').addEventListener('click', e => {
  const b = e.target.closest('[data-bv]');
  if (b) {
    bvGo(+b.dataset.bv);
    $('bvT').querySelector('.on')?.focus();
  }
});
// 고른 노드의 효과는 목록의 그 줄 아래에 펼친다. 목록에 없는 노드는 목록 위에 보여 준다
{
  const t0 = tip;
  tip = function (n) {
    t0.apply(this, arguments);
    if (!bvOn()) return;
    const t = $('tip');
    if (!n) {
      gpPark();
      return;
    }
    const w = $('nl').querySelector(`.n[data-n="${n.id}"]`);
    if (w) {
      w.after(t);
      $('gpS').hidden = true;
      if (bvK === 0) {
        t.scrollIntoView({ block: 'nearest' });
        w.scrollIntoView({ block: 'nearest' });
      }
    } else {
      $('gpS').replaceChildren(t);
      $('gpS').hidden = false;
    }
    t.className = 'bvt';
  };
  const i0 = info;
  info = function () {
    const v = i0.apply(this, arguments);
    bvUp();
    if (bvOn() && sel) tip(E.N.get(sel));
    return v;
  };
  const p0 = pFix;
  pFix = function () {
    const v = p0.apply(this, arguments);
    bvUp();
    return v;
  };
  const g0 = guide;
  guide = function () {
    const v = g0.apply(this, arguments);
    bvUp();
    return v;
  };
}
cv.addEventListener('click', () => {
  if (bvOn() && sel && bvK) bvGo(0);
});
addEventListener('resize', () => {
  if (document.body.classList.contains('bvp') !== bvOn()) {
    bvUp();
    if (r && S.tab === 'tree') {
      info();
      if (sel) tip(E.N.get(sel));
    }
  }
});
// ---- 패시브 노드 코멘트: 목록에는 단추만 두고, 누르면 지도 쪽에 작은 창을 띄워 쓰고 본다
function gyCb(id) {
  const has = gpCmt(E.N.get(id));
  return gyV && !has
    ? ''
    : `<button type="button" class="btn cbt${has ? ' has' : ''}" data-cq="${id}" aria-haspopup="dialog" title="${has ? '코멘트가 있어요' : gyV ? '' : '아직 코멘트가 없어요'}">코멘트</button>`;
}
// 전직 화면도 같은 단추와 창을 쓴다. 표시 이름은 'a:노드', 전체 목록은 'asc'
const asHas = id => !!(gySg().cm?.['asc:' + id] || '').trim();
function asCb(id) {
  const has = asHas(id);
  return gyV && !has
    ? ''
    : `<button type="button" class="btn cbt${has ? ' has' : ''}" data-cq="a:${id}" aria-haspopup="dialog" title="${has ? '코멘트가 있어요' : '아직 코멘트가 없어요'}">코멘트</button>`;
}
const asIds = () => {
  const o = gySg().cm || {},
    p = r.A.order;
  return Object.keys(o)
    .filter(k => k.startsWith('asc:') && o[k].trim())
    .map(k => +k.slice(4))
    .filter(id => E.AN[S.asc].get(id))
    .sort((a, b) => (p.indexOf(a) + 1 || 99) - (p.indexOf(b) + 1 || 99));
};
function asBtn() {
  const n = asIds().length + ((gySg().cm?.asc || '').trim() ? 1 : 0);
  return gyV && !n
    ? ''
    : `<button type="button" class="btn cbl" data-cq="asc" aria-haspopup="dialog"><span>전직 코멘트</span><b>${n}</b></button>`;
}
function asOpen(q, b) {
  cbShut();
  cbN = q;
  cbV = cbSnap();
  const all = q === 'asc',
    X9 = '<button type="button" class="btn" data-cx="1" aria-label="닫기">✕</button>',
    cm = id => gyCm('asc:' + id, '코멘트', '이 노드를 찍는 이유'),
    nn = id => E.AN[S.asc].get(id);
  if (all) {
    const L = asIds(),
      t = (gySg().cm?.asc || '').trim();
    CB.innerHTML = `<div class="cbh"><h3 id="cbh">전직 코멘트</h3>${X9}</div><div class="cba">${t || !gyV ? `<div class="cbi cbt0">${gyCm('asc', '이 구간 전직 코멘트', '어떤 순서로 왜 찍는지 쓰세요')}</div>` : ''}${L.length || !gyV ? `<h4 class="cbs">노드 코멘트 ${L.length}</h4>` : ''}${L.map(id => `<div class="cbi"><div class="cbn">${nicH(id)}<b>${esc(nm(nn(id)))}</b>${r.A.order.includes(id) ? '' : '<i>지금은 안 찍은 노드</i>'}</div>${cm(id)}</div>`).join('')}${gyV || L.length ? '' : '<p class="dim">아직 코멘트를 적은 노드가 없어요. 노드 오른쪽의 코멘트 버튼을 눌러 쓰세요.</p>'}</div>${cbFoot()}`;
  } else {
    const id = +q.slice(2);
    if (!nn(id)) {
      cbN = 0;
      return;
    }
    CB.innerHTML = `<div class="cbh">${nicH(id)}<h3 id="cbh">${esc(nm(nn(id)))}</h3>${X9}</div>${cm(id)}${cbFoot()}`;
  }
  CB.className = all ? 'al' : '';
  CB.hidden = false;
  cbPut(b.getBoundingClientRect());
  cbFoc();
}
const cbAs = () => typeof cbN === 'string' && cbN[0] === 'a' && cbN !== 'all';
let cbN = 0,
  cbV = '';
const CB = document.createElement('div');
CB.id = 'cbp';
CB.hidden = true;
CB.setAttribute('role', 'dialog');
CB.setAttribute('aria-labelledby', 'cbh');
document.body.append(CB);
// 코멘트가 적힌 노드: 찍은 순서대로, 지금은 빠진 노드는 맨 뒤에
const cbSnap = () => JSON.stringify(cmS('n:').cm || {});
function cbIds() {
  const o = cmS('n:').cm || {},
    all = plE() ? plAll().map(q => q[0]) : [...gpNow().C, ...gpNow().A, ...gpNow().B],
    p = new Map(all.map((id, i) => [id, i]));
  return Object.keys(o)
    .filter(k => k.startsWith('n:') && o[k].trim())
    .map(k => +k.slice(2))
    .filter(id => E.N.get(id))
    .sort((a, b) => (p.get(a) ?? 1e9) - (p.get(b) ?? 1e9))
    .map(id => [id, p.has(id)]);
}
const cbTree = () => (cmS('tree').cm?.tree || '').trim();
function cbBtn() {
  const c = $('gyTc'),
    n = cbIds().length + (cbTree() ? 1 : 0),
    h =
      gyV && !n
        ? ''
        : `<button type="button" class="btn cbl" data-cq="all" aria-haspopup="dialog"><span>패시브 코멘트</span><b>${n}</b></button>`;
  if (c.dataset.h !== h || (!c.firstChild && h)) {
    c.innerHTML = h;
    c.dataset.h = h;
  }
}
function cbShut(f) {
  if (CB.hidden) return;
  const id = cbN,
    ch = cbSnap() !== cbV;
  CB.hidden = true;
  CB.innerHTML = '';
  cbN = 0;
  if (ch && r && GM && S.tab === 'tree') {
    info();
    if (sel) tip(E.N.get(sel));
  }
  if (f) document.querySelector(`[data-cq="${id}"]`)?.focus({ preventScroll: true });
}
function cbPut(q) {
  const l = (cbAs() ? document.querySelector('#t-asc .asl') : $('tL')).getBoundingClientRect(),
    w = CB.offsetWidth,
    h = CB.offsetHeight,
    x = l.left - w - 12;
  CB.style.left = Math.max(8, x > 8 ? x : (innerWidth - w) / 2) + 'px';
  CB.style.top = Math.max(8, Math.min(q.top - 12, innerHeight - h - 12)) + 'px';
}
const cbFoot = () =>
  gyV ? '' : '<div class="cbf"><span>쓰는 대로 저장돼요.</span><button type="button" class="btn on" data-cx="1">완료</button></div>';
function cbAll(b) {
  cbShut();
  cbN = 'all';
  cbV = cbSnap();
  const L = cbIds(),
    t = cbTree(),
    lv = new Map(plE() ? plAll().map(o => [o[0], Math.max(plR().f, o[1])]) : []);
  CB.innerHTML = `<div class="cbh"><h3 id="cbh">패시브 코멘트</h3><button type="button" class="btn" data-cx="1" aria-label="닫기">✕</button></div><div class="cba">${t || !gyV ? `<div class="cbi cbt0">${gyCm('tree', '패시브 코멘트', '어느 방향으로 찍는지 쓰세요')}</div>` : ''}${L.length || !gyV ? `<h4 class="cbs">노드 코멘트 ${L.length}</h4>` : ''}${L.map(([id, on]) => `<div class="cbi"><div class="cbn">${nicH(id)}<b>${esc(nm(E.N.get(id)))}</b>${on ? (lv.has(id) ? `<i>${lv.get(id)}레벨</i>` : '') : '<i>지금은 안 찍은 노드</i>'}</div>${gyCm('n:' + id, '코멘트', '이 노드를 찍는 이유')}</div>`).join('')}${gyV || L.length ? '' : '<p class="dim">아직 코멘트를 적은 노드가 없어요. 노드 오른쪽의 코멘트 버튼을 눌러 쓰세요.</p>'}</div>${cbFoot()}`;
  CB.className = 'al';
  CB.hidden = false;
  cbPut(b.getBoundingClientRect());
  cbFoc();
}
function cbFoc() {
  const t = CB.querySelector('gy-ed');
  if (!t) {
    CB.querySelector('[data-cx]').focus();
    return;
  }
  t.focus();
  const e = mLen(t);
  try {
    t.setSelectionRange(e, e);
  } catch (x) {}
}
function cbOpen(id, b) {
  cbShut();
  const n = E.N.get(id);
  if (!n) return;
  cbN = id;
  cbV = cbSnap();
  CB.className = '';
  CB.innerHTML = `<div class="cbh">${nicH(id)}<h3 id="cbh">${esc(nm(n))}</h3><button type="button" class="btn" data-cx="1" aria-label="닫기">✕</button></div>${gyCm('n:' + id, '코멘트', '이 노드를 찍는 이유')}${cbFoot()}`;
  CB.hidden = false;
  cbPut(b.getBoundingClientRect());
  const t = CB.querySelector('gy-ed');
  if (t) {
    t.focus();
    const e = mLen(t);
    try {
      t.setSelectionRange(e, e);
    } catch (x) {}
  } else CB.querySelector('[data-cx]').focus();
}
document.addEventListener('click', e => {
  if (e.target.closest('[data-cx]')) {
    cbShut(1);
    return;
  }
  const b = e.target.closest('[data-cq]');
  if (!b || !GM) return;
  e.stopPropagation();
  const c9 = b.dataset.cq,
    as9 = c9 === 'asc' || c9.startsWith('a:'),
    id = as9 || c9 === 'all' ? c9 : +c9;
  if (cbN === id) cbShut(1);
  else if (as9) asOpen(id, b);
  else if (id === 'all') cbAll(b);
  else cbOpen(id, document.querySelector(`#tL [data-cq="${id}"]`) || b);
});
document.addEventListener(
  'pointerdown',
  e => {
    if (!CB.hidden && !e.target.closest('#cbp,#mpop,[data-cq]')) cbShut();
  },
  true
);
CB.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    e.stopPropagation();
    cbShut(1);
  }
});
document.addEventListener('input', e => {
  if (CB.hidden || !CB.contains(e.target)) return;
  if (cbAs()) {
    for (const b of document.querySelectorAll('#t-asc [data-cq^="a:"]')) b.classList.toggle('has', asHas(+b.dataset.cq.slice(2)));
    const c = document.querySelector('#asTc b');
    if (c) c.textContent = asIds().length + ((gySg().cm?.asc || '').trim() ? 1 : 0);
    return;
  }
  for (const b of document.querySelectorAll('[data-cq]:not([data-cq="all"])')) b.classList.toggle('has', gpCmt(E.N.get(+b.dataset.cq)));
  cbBtn();
});
addEventListener('resize', () => cbShut());
{
  const g0 = guide;
  guide = function () {
    const v = g0.apply(this, arguments);
    if (!CB.hidden && !(GM && S.tab === (cbAs() ? 'asc' : 'tree'))) cbShut();
    return v;
  };
}
// ---- 새 가이드 작성-AI: 직업, 전직을 고르면 프롬프트를 만들어 주고, AI가 쓴 답을 읽어 9구간 가이드를 통째로 만든다
const amD = document.createElement('dialog');
amD.id = 'amd';
amD.className = 'dl';
amD.setAttribute('aria-labelledby', 'amh');
document.body.append(amD);
let amC = 'Witch',
  amA = '',
  amM = '',
  amPw = 0,
  amB = 0;
const amMx = [3, 3, 3, 3, 3, 3, 4, 4, 5],
  amW = g => E.weaponsFor(g, amC, amA),
  amMain = () => D.G0.filter(g => E.isMain(g) && !(g.sp > 0) && K.parts(g).length && amW(g).length),
  amIx = () => D.C.findIndex(c => c.n === amC);
// 전직마다 추천하는 주력 스킬 3가지. 공개된 1.0 빌드 순위에 나오는 것을 먼저 넣고, 모자라면 그 전직의 무기와 속성에 맞는 것으로 채웠다 (2026-12-25)
const AMR = {
  Deadeye: 'Ice Shot|Lightning Arrow|Tornado Shot',
  Pathfinder: 'Gas Arrow|Poisonburst Arrow|Toxic Growth',
  Amazon: 'Lightning Spear|Explosive Spear|Twister',
  'Spirit Walker': 'Lightning Spear|Twister|Primal Strikes',
  Ritualist: 'Lightning Spear|Whirling Slash|Explosive Spear',
  Titan: 'Sunder|Earthshatter|Boneshatter',
  Warbringer: 'Shield Wall|Earthquake|Boneshatter',
  'Smith of Kitava': 'Shield Wall|Molten Blast|Forge Hammer',
  'Master at Arms': 'Cyclone|Eviscerate|Worldcutter',
  Knight: 'Eviscerate|Perforate|Shield Wall',
  Tactician: 'Permafrost Bolts|Fragmentation Rounds|Stormblast Bolts',
  Witchhunter: 'Permafrost Bolts|Explosive Grenade|Gas Grenade',
  'Gemling Legionnaire': 'Oil Grenade|Incendiary Shot|Explosive Grenade',
  Oracle: 'Thrashing Vines|Entangle|Volcano',
  Shaman: 'Volcano|Rampage|Furious Slam',
  Infernalist: 'Essence Drain|Raise Zombie|Fireball',
  'Blood Mage': 'Bonestorm|Essence Drain|Comet',
  Lich: 'Essence Drain|Bonestorm|Hexblast',
  'Abyssal Lich': 'Essence Drain|Thrashing Vines|Bonestorm',
  Stormweaver: 'Spark|Comet|Arc',
  Chronomancer: 'Comet|Snap|Spark',
  'Disciple of Varashta': 'Thrashing Vines|Spark|Comet',
  Assassin: 'Viper Strike|Blade of Night|Ethereal Knives',
  Infiltrator: 'Concussive Trap|Cluster Trap|Poison Trap',
  'Martial Artist': 'Falling Thunder|Storm Wave|Tempest Flurry',
  Invoker: 'Ice Strike|Tempest Flurry|Falling Thunder',
  'Acolyte of Chayula': 'Poisonburst Arrow|Null Trap|Ice Strike'
};
const amRc = () => {
  const M = amMain();
  return (AMR[amA] || '')
    .split('|')
    .map(n => M.find(g => g.n === n))
    .filter(Boolean);
};
// 시작점에서 노드까지의 거리
function amDs(s) {
  const o = new Map([[s, 0]]),
    q = [s];
  while (q.length) {
    const u = q.shift();
    for (const v of E.N.get(u)?.a || []) {
      const n = E.N.get(v);
      if (!n || o.has(v) || n.t === 5 || (n.t === 2 && 0)) continue;
      o.set(v, o.get(u) + 1);
      if (n.t !== 2) q.push(v);
    }
  }
  return o;
}
// 직업마다 이름과 효과가 바뀌는 노드가 있다
const amNd = n => {
    const w = n.e?.w && (n.e.w[amC] || n.e.w[amA]);
    return w ? { n: w[0], k: w[2] || n.k, s: w[1] } : { n: n.n, k: n.k, s: n.s };
  },
  amNm = n => {
    const w = amNd(n);
    return T(w.k, w.n);
  };
// 고른 스킬과 상관없는 노드는 프롬프트에서 뺀다: 다른 속성, 못 쓰는 무기, 소환수
const AMX = [
    ['Fire', /fire|ignit|burn|flammab/i],
    ['Cold', /\bcold|freez|frozen|chill|\bice\b/i],
    ['Lightning', /lightning|shock|electrocut/i],
    ['Chaos', /chaos|wither|poison|decay/i],
    ['Physical', /physical|bleed|armour break|broken armour|break(s|ing)? .*armour|impal/i]
  ],
  AMW = [
    ['sceptre', /sceptre/i],
    ['staff', /\bsta(ff|ves)/i],
    ['mace', /\bmaces?\b|slam/i],
    ['quarterstaff', /quarterstaff|quarterstaves/i],
    ['bow', /\bbows?\b|quiver/i],
    ['spear', /spear/i],
    ['sword', /sword/i],
    ['dagger', /dagger/i],
    ['talisman', /talisman|shapeshift/i],
    ['crossbow', /crossbow|grenade|\bbolts?\b|reload/i],
    ['trap', /\btraps?\b/i],
    [
      'x',
      /\baxes?\b|\bflails?\b|\bclaws?\b|companion|warcr(y|ies)|\bthorns\b|parr(y|ied)|\bblock|raised|heavy stun|ballista|dodge roll|knock|\bpin/i
    ]
  ];
function amOk(n, wp, mg) {
  const t = amNd(n)
    .s.map(i => D.S[i]?.[0] || '')
    .join(' ; ');
  if (n.t === 2) return 1;
  if (
    AMW.some(
      ([w, x]) =>
        x.test(t.replace(/quarterstaff|crossbow/gi, m => (wp.some(q => m.toLowerCase() === q) ? '' : m))) && !wp.some(q => q.startsWith(w))
    )
  )
    return 0;
  if (!mg) return 1;
  const el = AMX.filter(z => z[1].test(t.replace(/(fire|cold|lightning|chaos) resistance/gi, ''))),
    h = k => mg.st.includes(k) || new RegExp(k).test(mg.g);
  if (el.length && !el.some(z => h(z[0]))) return 0;
  if (/minion/i.test(t) && !/spell|chaos|^[^;]*damage/i.test(t.replace(/[^;]*minion[^;]*/gi, '')) && !mg.st.some(k => /Minion/.test(k)))
    return 0;
  const at = mg.st.includes('Attack');
  if (
    at
      ? /spell|cast speed/i.test(t) && !/attack|skill speed/i.test(t)
      : /attack|accuracy|melee|weapon/i.test(t) && !/spell|cast|skill speed/i.test(t)
  )
    return 0;
  return 1;
}
const amSc = (n, mg) => {
  const t = amNd(n)
    .s.map(i => D.S[i]?.[0] || '')
    .join(' ; ');
  return (
    (mg && AMX.some(z => z[1].test(t) && mg.st.includes(z[0])) ? 3 : 0) +
    (/damage|skill speed|cast speed|attack speed|level of/i.test(t) ? 1.6 : 0) +
    (/level of all/i.test(t) ? 2 : 0) +
    (/maximum (life|energy shield)|energy shield|life regen|regenerate|evasion|\barmour\b/i.test(t) ? 1 : 0) +
    (/mana (regen|cost)/i.test(t) ? 0.5 : 0) -
    (/recently|if you|while |when |invocation|meta skill|trigger|remnant|sealed|archon|infusion|puppet|command/i.test(t) ? 1.6 : 0) +
    (n.t === 2 ? 0.4 : 0)
  );
};
function amPr() {
  const by = (L, lv, f) => {
    const m = new Map();
    for (const x of L) {
      const l = lv(x);
      if (!m.has(l)) m.set(l, []);
      m.get(l).push(f(x));
    }
    return [...m]
      .sort((a, b) => a[0] - b[0])
      .map(([l, z]) => `${l}레벨부터: ${z.join(', ')}`)
      .join('\n');
  };
  const ef = n => {
      const z = amNd(n).s.map(st).join(' / ');
      return z.length > 62 ? z.slice(0, 60) + '…' : z;
    },
    M = new Set(amMain()),
    A = D.G0.filter(g => !(g.sp > 0)),
    P = D.G0.filter(g => g.sp > 0),
    Z = D.P.filter(s => !s.L && !s.u),
    mg = gyGem(amM),
    an = E.AN[amA],
    s0 = [...an.values()].find(n => n.t === 5).id;
  const dA = new Map([[s0, []]]);
  {
    const q = [s0];
    while (q.length) {
      const u = q.shift();
      for (const v of an.get(u).a)
        if (an.has(v) && !dA.has(v)) {
          dA.set(v, [...dA.get(u), v]);
          q.push(v);
        }
    }
  }
  const asc = [...an.values()]
    .filter(n => (n.t === 1 || n.t === 2) && dA.has(n.id))
    .map(n => {
      const w = dA.get(n.id),
        pre = w
          .slice(0, -1)
          .map(i => an.get(i))
          .filter(q => q.t === 1 || q.t === 2);
      return `${nm(n)}: ${w.filter(i => !an.get(i).e?.f).length}점${pre.length ? `, 먼저 ${pre.map(nm).join(', ')}` : ''}. ${ef(n)}`;
    })
    .join('\n');
  const wp = mg ? amW(mg) : [...new Set(amMain().flatMap(amW))],
    ds = amDs(plStart(amIx())),
    pas = [...E.N.values()]
      .filter(n => (n.t === 1 || n.t === 2) && ds.get(n.id) <= 26 && amOk(n, wp, mg))
      .map(n => [n, amSc(n, mg) - ds.get(n.id) * 0.12])
      .sort((a, b) => b[1] - a[1])
      .slice(0, 100)
      .map(z => z[0])
      .sort((a, b) => ds.get(a.id) - ds.get(b.id))
      .map(n => `${amNm(n)}${n.t === 2 ? '(핵심)' : ''} ${ds.get(n.id)}: ${ef(n)}`)
      .join('\n');
  const S1 = gyS1(amC);
  return `너는 패스 오브 엑자일 2 레벨링 가이드 작가야. 아래 빌드의 1~100레벨 가이드를 Exile Sherpa 사이트가 읽을 수 있는 모양 그대로 써 줘.

직업: ${cn(amC)}
전직: ${cn(amA)}
주력 스킬: ${mg ? gn(mg) : ''}
방향: 처음 하는 사람도 따라 할 수 있게, 비싼 고유 없이

[먼저 할 일]
- 웹 검색을 할 수 있으면 최신 패치의 이 빌드 자료를 찾아 읽고 시작해. 지난 패치 자료는 쓰지 말고, 글은 베끼지 말고 네 말로 써.
- 확실하지 않은 수치나 효과는 지어내지 말고 빼.

[지킬 것]
- 구간은 9개로 고정: 1구간 1~5, 2구간 6~13, 3구간 14~21, 4구간 22~30, 5구간 31~40, 6구간 41~51, 7구간 52~64, 8구간 65~89, 9구간 90~100레벨. 각 구간의 끝 레벨까지 열리는 것만 써.
- 주력 스킬은 ${mg ? gn(mg) : ''}. 1구간 말고는 다른 스킬로 바꾸지 마.
- 스킬, 보조 젬, 전직, 패시브 이름은 맨 아래 목록에 있는 것만 글자 그대로 써. 목록에 없는 이름은 쓰지 마.
- 보조 젬은 그 스킬에 실제로 끼울 수 있는 것만. 스킬 하나에 1~6구간은 3개까지, 7~8구간은 4개까지, 9구간은 5개까지.
- 1구간 주력은 시작할 때 받는 ${S1 ? gn(S1) : '스킬'}. ${mg ? gn(mg) : ''} 스킬은 열리는 구간부터 주력으로 써.
- 정신력 스킬은 점유 정신력의 합이 2~3구간 30, 4~6구간 60, 7구간부터 100을 넘지 않게.
- 전직 점수는 누적으로 4~5구간 2점, 6구간 4점, 7구간 6점, 8구간부터 8점. 노드는 새로 찍는 구간에만 적어.
- 패시브 점수는 누적으로 구간 순서대로 4, 16, 26, 37, 49, 66, 85, 112, 123점. 목록의 숫자는 시작점에서 그 노드까지 드는 점수야. 가까운 노드끼리 이어서 찍고, 새로 찍는 주요 노드만 순서대로 적어. 사이의 작은 노드는 사이트가 자동으로 이어 줘.
- 장비는 옵션 수치를 쓰지 말고, 무엇을 먼저 챙기는지만 글로 써.
- 글은 짧고 쉬운 존댓말로. 글 안에 나오는 스킬, 노드 이름은 [ ] 안에 써.
- 아래 모양을 정확히 지켜. 한 항목은 한 줄에 쓰고, 칸은 | 로 나눠. 표, 굵은 글씨, 링크, 앞뒤 인사말은 쓰지 마.

[답 모양]
제목: (가이드 제목)
무기: (${wp.map(wn).join(', ')} 중 하나)
패시브 전체: (어느 방향으로 왜 찍는지 두 문장)

■ 1구간
설명: (이 구간의 목표와 주의할 점, 한두 문장)
주력: 스킬 이름 | 보조 젬, 보조 젬 | 채용 이유 | 운용 방법
스킬: 스킬 이름 | 보조 젬, 보조 젬 | 채용 이유 | 운용 방법
정신력: 스킬 이름 | 보조 젬 | 채용 이유 | 운용 방법
전직: 노드 이름 | 찍는 이유
패시브: 노드 이름, 노드 이름, 노드 이름
노드: 노드 이름 | 찍는 이유
장비: (이 구간에서 무엇부터 바꾸고 무엇을 챙길지)
부위: 무기 | (챙길 옵션과 이유)

(9구간까지 똑같이 반복. 스킬, 정신력, 전직, 노드, 부위 줄은 필요한 만큼 여러 줄 쓰고, 없으면 빼. 주력과 스킬, 정신력은 앞 구간과 같아도 매 구간 다시 적어. 다른 스킬을 안에 넣는 정신력 스킬은 "신성 모독(절망)"처럼 괄호에 적어. 노드 코멘트는 중요한 노드만. 부위는 무기, 보조 무기, 투구, 갑옷, 장갑, 장화, 목걸이, 반지, 허리띠 중에서)

■ 소개글
(어떤 빌드이고 누구에게 맞는지 두세 문장)
▶ 1~30레벨
(할 일 한두 문장)
▶ 31~64레벨
(할 일 한두 문장)
▶ 65레벨부터
(할 일 한두 문장)
■ 중요 포인트
▶ 스킬
- (세 줄 이하)
▶ 전직
- (세 줄 이하)
▶ 패시브
- (세 줄 이하)
▶ 장비
- (세 줄 이하)
■ 장점
- (다섯 줄 이하)
■ 단점
- (다섯 줄 이하)
■ 시작 전 준비
- (다섯 줄 이하)

[목록: 스킬. * 표시가 있는 것만 주력으로 쓸 수 있어. 이름에 *는 붙이지 마]
${by(A, gemLv, g => (M.has(g) ? '*' : '') + gn(g))}

[목록: 정신력 스킬(점유 정신력)]
${by(P, gemLv, g => `${gn(g)}(${g.sp})`)}

[목록: 보조 젬${mg ? `. + 표시는 ${gn(mg)}에 끼울 수 있는 것. 이름에 +는 붙이지 마` : ''}]
${by(Z, gsLv, s => (mg && E.fits(mg, s) ? '+' : '') + gn(s))}

[목록: ${cn(amA)} 전직 노드와 드는 점수]
${asc}

[목록: 패시브 주요 노드와 시작점에서 드는 점수]
${pas}
`;
}

// ---- 읽기
const amNz = s =>
  jamo(
    String(s || '')
      .replace(/[[\]"“”‘’*_`+]/g, '')
      .replace(/Ⅰ/g, 'I')
      .replace(/Ⅱ/g, 'II')
      .replace(/Ⅲ/g, 'III')
      .replace(/\s1$/, ' I')
      .replace(/\s2$/, ' II')
      .replace(/\s3$/, ' III')
      .trim()
  );
const amEd = (a, b) => {
  if (Math.abs(a.length - b.length) > 2) return 9;
  let p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const q = [i];
    for (let j = 1; j <= b.length; j++) q[j] = Math.min(q[j - 1] + 1, p[j] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    p = q;
  }
  return p[b.length];
};
function amFd(L, s) {
  const k = amNz(s);
  if (!k) return null;
  const h = L.find(z => z[1] === k || z[2] === k);
  if (h) return h[0];
  if (k.length < 9) return null;
  const mx = k.length > 15 ? 2 : 1;
  const C = L.map(z => [z[0], Math.min(amEd(z[1], k), amEd(z[2], k))])
    .filter(z => z[1] <= mx)
    .sort((a, b) => a[1] - b[1]);
  return C.length && (C.length < 2 || C[0][1] < C[1][1]) ? C[0][0] : null;
}
const amKw = [
  ['title', '제목|title'],
  ['wp', '무기|weapon'],
  ['tree', '패시브 전체|passive overview'],
  ['d', '설명|구간 설명|summary'],
  ['m', '주력|주력 스킬|main'],
  ['k', '스킬|보조 스킬|skill'],
  ['p', '정신력|정신력 스킬|spirit'],
  ['a', '전직|ascendancy'],
  ['t', '패시브|passives?'],
  ['n', '노드|node'],
  ['g', '장비|gear'],
  ['s', '부위|slot']
].map(([k, v]) => [k, new RegExp(`^(?:${v})\\s*[:：]\\s*(.*)$`, 'i')]);
function amRead(t) {
  const o = { sg: Array.from({ length: 9 }, () => ({ k: [], p: [], a: [], t: [], n: [], s: [] })), tail: '' };
  let c = -1,
    last = null;
  const L = t.replace(/\r/g, '').split('\n'),
    it = L.findIndex(l => /^[^\p{L}\d]*(소개글|introduction)\W*$/iu.test(l));
  if (it >= 0) o.tail = L.slice(it).join('\n');
  for (const l0 of it >= 0 ? L.slice(0, it) : L) {
    const l = l0
      .replace(/\*\*|__|`/g, '')
      .replace(/^[\s#■▶►➤•*·-]+/, '')
      .trim();
    if (!l) {
      last = null;
      continue;
    }
    const h = l.match(/^(\d)\s*구간(?!\s*(?:부터|까지|에|은|는|의))/) || l.match(/^range\s*(\d)/i);
    if (h && l.length < 40) {
      c = +h[1] - 1;
      last = null;
      continue;
    }
    const q = amKw.map(([k, x]) => [k, l.match(x)]).find(z => z[1]);
    if (!q) {
      if (last) last(l);
      continue;
    }
    const [k, m] = q,
      v = m[1].trim(),
      F = v.split(/\s*[|｜]\s*/);
    last = null;
    if (k === 'title' || k === 'tree' || (k === 'wp' && c < 0)) {
      o[k] = v;
      if (k === 'tree') last = x => (o.tree += '\n' + x);
      continue;
    }
    const s = o.sg[c];
    if (!s) continue;
    const no = /^(없음|없어요|none|-)?$/i.test(v);
    if (no) continue;
    if (k === 'd' || k === 'g') {
      s[k] = v;
      last = x => (s[k] += '\n' + x);
    } else if (k === 't') s.t.push(...v.split(/\s*(?:,|→|->|、)\s*/));
    else if (k === 'm') {
      s.m = F;
      last = x => (F[F.length - 1] += '\n' + x);
    } else if (s[k]) {
      s[k].push(F);
      if (F.length > 1) last = x => (F[F.length - 1] += '\n' + x);
    }
  }
  return o;
}
// 글 속의 [이름]을 아이콘으로 바꾼다
function amTx(t, M) {
  return String(t || '')
    .replace(/\[([^\][\n]{1,60})\]/g, (_, n) => M.get(amNz(n)) || n)
    .replace(/^\(|\)$/g, '')
    .trim()
    .slice(0, 2000);
}
const amSl = [
  ['Weapon 1', /^(주\s*)?무기|^weapon/i],
  ['Weapon 2', /보조|방패|집중구|화살통|off|shield|focus|quiver/i],
  ['Helmet', /투구|helm/i],
  ['Body Armour', /갑옷|body/i],
  ['Gloves', /장갑|glove/i],
  ['Boots', /장화|신발|boot/i],
  ['Amulet', /목걸이|amulet/i],
  ['Ring 1', /반지|ring/i],
  ['Belt', /허리띠|벨트|belt/i]
];

// ---- 만들기
async function amMake(o, say9) {
  const bad = [],
    miss = (i, s) => {
      const k = `${i + 1}구간: ${s}`;
      if (!bad.includes(k)) bad.push(k);
    },
    ci = amIx(),
    an = E.AN[amA],
    as0 = [...an.values()].find(n => n.t === 5).id,
    start = plStart(ci),
    ds = amDs(start),
    NX = (L, f = x => x) => L.map(x => [f(x), amNz(x.t !== undefined && x.a ? nm(x) : gn(x)), amNz(x._n || x.n)]);
  const G = NX(D.G0),
    P = NX(D.P.filter(s => !s.L && !s.u)),
    N = [...E.N.values()]
      .filter(n => (n.t === 1 || n.t === 2) && ds.has(n.id))
      .sort((a, b) => ds.get(a.id) - ds.get(b.id))
      .map(n => [n, amNz(amNm(n)), amNz(amNd(n).n)]),
    A = NX([...an.values()].filter(n => n.t === 1 || n.t === 2)),
    M = new Map();
  for (const [L, k, f] of [
    [NX(D.U.filter(u => !u.alt)), 'u', x => x.n],
    [N, 'p', x => x.id],
    [A, 'a', x => x.id],
    [P, 's', x => x.n],
    [G, 'g', x => x.n]
  ])
    for (const [x, a, b] of [...L].reverse()) {
      const v = `{{${k}:${f(x)}}}`;
      if (b) M.set(b, v);
      if (a) M.set(a, v);
    }
  const W = Object.keys(E.W).find(w => o.wp && amNz(o.wp).startsWith(amNz(wn(w)))),
    tx = t => amTx(t, M),
    nms = s =>
      String(s || '')
        .replace(/\([^)]*\)/g, '')
        .split(/\s*[,、]\s*/)
        .map(x => x.trim())
        .filter(x => x && !/^(없음|none|-)$/i.test(x));
  await gyAct.new();
  const g = gyG();
  if (!g.nw) throw new Error('full');
  g.n = String(o.title || '')
    .replace(/[[\]*]/g, '')
    .trim()
    .slice(0, 80);
  g.c = amC;
  g.a = amA;
  g.m = '';
  g.nw = 0;
  gyE = gyV = gyQ = 0;
  for (const s of g.sg.slice(1)) s.np = 1;
  S.tab = 'gem';
  let pv = null;
  const aP = [];
  const Ns = [],
    nC = {};
  const spl = (i, q, T9) => {
    // [스킬, 보조 젬...]
    const inn = String(q[0]).match(/\(([^)]*)\)/),
      x = amFd(G, String(q[0]).replace(/\([^)]*\)/g, ''));
    if (!x) {
      miss(i, `${q[0]} (없는 스킬 이름)`);
      return null;
    }
    if (gemLv(x) > T9) {
      miss(i, `${gn(x)} (${gemLv(x)}레벨부터)`);
      return null;
    }
    if (x.w && !amW(x).length) {
      miss(i, `${gn(x)} (무기가 안 맞음)`);
      return null;
    }
    const F = new Set(),
      U = [];
    for (const n of nms(q[1])) {
      const s = amFd(P, n);
      if (!s) {
        miss(i, `${n} (없는 보조 젬 이름)`);
        continue;
      }
      if (gsLv(s) > T9) {
        miss(i, `${gn(s)} (${gsLv(s)}레벨부터)`);
        continue;
      }
      if (!E.fits(x, s)) {
        miss(i, `${gn(x)}에 ${gn(s)} (끼울 수 없음)`);
        continue;
      }
      const f = s.f || s.n;
      if (F.has(f) || U.length >= amMx[i]) continue;
      F.add(f);
      U.push(s.n);
    }
    const K9 =
      inn && isMeta(x)
        ? nms(inn[1])
            .map(n => amFd(G, n))
            .filter(y => y && mtOk(x, y) && gemLv(y) <= T9)
            .map(y => y.n)
        : [];
    return { x, U, K9, why: tx(q[2]), how: tx(q[3]) };
  };
  for (let i = 0; i < 9; i++) {
    say9(`${i + 1}구간 스킬과 전직 넣는 중`);
    gyQ = i;
    const s = g.sg[i],
      q = o.sg[i],
      T9 = s.t,
      cm = {};
    await gyOpenSeg();
    gyE = 0;
    let m = q.m ? spl(i, q.m, T9) : null;
    if (m && !(E.isMain(m.x) && !(m.x.sp > 0) && amW(m.x).length)) {
      miss(i, `${gn(m.x)} (주력으로 못 씀)`);
      m = null;
    }
    if (!m) m = pv?.m || { x: gyS1(amC) || amMain().find(x => gemLv(x) <= T9), U: [], K9: [] };
    let R = [...q.k, ...q.p].map(z => spl(i, z, T9)).filter(z => z && z.x !== m.x);
    R = R.filter((z, j) => R.findIndex(y => y.x === z.x) === j);
    if (!q.k.length && !q.p.length && !q.m && pv) R = pv.R;
    pv = { m, R };
    const wl = amW(m.x);
    S.main = D.G.indexOf(m.x);
    S.weapon = wl.includes(W) ? W : wl.includes(S.weapon) ? S.weapon : wl[0];
    delete S.nm;
    S.gm = [...m.U];
    S.only = R.map(z => z.x.n);
    S.tb = null;
    S.ak = [];
    S.dk = [];
    S.gs = Object.fromEntries(R.map(z => [z.x.n, [...z.U]]));
    {
      const K0 = R.filter(z => z.K9.length).map(z => [z.x.n, z.K9]);
      if (K0.length) S.mg = Object.fromEntries(K0);
      else delete S.mg;
    }
    for (const [n, w] of q.a)
      for (const n1 of nms(n)) {
        const x = amFd(A, n1);
        if (!x) {
          miss(i, `${n1} (없는 전직 노드)`);
          continue;
        }
        const F = new Set([as0, ...aP]),
          pr = new Map([...F].map(v => [v, 0])),
          Q = [...F];
        while (Q.length && !pr.has(x.id)) {
          const u = Q.shift();
          for (const v of an.get(u)?.a || [])
            if (an.has(v) && !pr.has(v)) {
              pr.set(v, u);
              Q.push(v);
            }
        }
        const way = [];
        for (let v = x.id; v && !F.has(v); v = pr.get(v)) way.unshift(v);
        if (!pr.has(x.id)) continue;
        if (aP.filter(v => !an.get(v).e?.f).length + way.filter(v => !an.get(v).e?.f).length > 8) {
          miss(i, `${nm(x)} (전직 점수 초과)`);
          continue;
        }
        aP.push(...way);
        if (w) cm['asc:' + x.id] = tx(w);
      }
    {
      const L = [];
      for (const v of aP) {
        if (L.filter(z => !an.get(z).e?.f).length + (an.get(v).e?.f ? 0 : 1) > aMaxL(T9)) break;
        L.push(v);
      }
      S.aa = L;
    }
    S.hand = 1;
    gyP0 = '';
    gen(1);
    gyPut(1);
    gySum();
    for (const z of [m, ...R]) {
      const c9 = [z.why, z.how].filter(Boolean).join('\n');
      if (c9) cm['sk:' + z.x.n] = c9;
    }
    if (q.d) cm['sk:' + m.x.n] = [tx(q.d), cm['sk:' + m.x.n]].filter(Boolean).join('\n');
    if (q.g) cm.gear = tx(q.g);
    for (const [n, w] of q.s) {
      const b = String(n).trim(),
        id = /보조/.test(b) ? 'Weapon 2' : amSl.find(z => z[1].test(b))?.[0];
      if (id && w) cm['gear:' + id] = tx(w);
    }
    for (const n of q.t.flatMap(nms)) {
      const x = amFd(N, n);
      if (!x) miss(i, `${n} (없는 패시브 이름)`);
      else if (!Ns.includes(x)) Ns.push(x);
    }
    for (const [n, w] of q.n) {
      const x = amFd(N, n);
      if (x && w) nC['n:' + x.id] = tx(w);
    }
    s.cm = cm;
  }
  // 패시브: 적힌 순서대로 가장 가까운 길을 잇고, 남는 점수는 추천 노드로 채운다
  say9('패시브 잇는 중');
  {
    const on = new Set([start]),
      O = [],
      hand = new Set();
    for (const x of Ns) {
      if (on.has(x.id)) {
        hand.add(x.id);
        continue;
      }
      const pr = new Map([...on].map(v => [v, 0])),
        Q = [...on];
      while (Q.length && !pr.has(x.id)) {
        const u = Q.shift();
        for (const v of E.N.get(u).a) {
          const n = E.N.get(v);
          if (!n || pr.has(v) || n.t === 5 || ((n.t === 2 || n.t === 4) && v !== x.id)) continue;
          pr.set(v, u);
          Q.push(v);
        }
      }
      if (!pr.has(x.id)) continue;
      const way = [];
      for (let v = x.id; v && !on.has(v); v = pr.get(v)) way.unshift(v);
      if (O.length + way.length > 123) {
        miss(8, `${nm(x)} (패시브 점수 초과)`);
        continue;
      }
      for (const v of way) {
        on.add(v);
        O.push(v);
      }
      hand.add(x.id);
    }
    const z = plGen({ C: O, A: [], B: [] }),
      ex = new Set([start, ...O]),
      X9 = [...z.C, ...z.A].filter(v => !ex.has(v)).slice(0, 123 - O.length),
      at = {};
    for (const v of [...O, ...X9]) if (E.N.get(v).t === 3) at[v] = z.at[v] ?? gpAb();
    for (const s of g.sg.slice(1)) delete s.pl;
    g.sg[0].pl = { n: [...O.map(v => [v, 3, 2]), ...X9.map(v => [v, 3, 0])], at, c: ci, e: 1 };
    Object.assign(g.sg[0].cm, nC);
    if (o.tree) g.sg[0].cm.tree = tx(o.tree);
    plPut9(1);
    plLive(1);
    gyPut(1);
    gySum();
  }
  for (let i = 0; i < 9; i++) {
    say9(`${i + 1}구간 장비 고르는 중`);
    gyQ = i;
    await gyOpenSeg();
    await grGo();
  }
  if (o.tail) {
    const T8 = aiParse(o.tail);
    if (Object.keys(T8).length) g.it = T8;
  }
  g.tm = g.m;
  gyU = [];
  plU = [];
  gyQ = 0;
  S.tab = 'gin';
  await gyOpenSeg();
  gyFlush();
  return bad;
}

// ---- 창
function amOpen() {
  if (S.cls >= 0 && D.C[S.cls] && !gyG()?.nw) {
    amC = D.C[S.cls].n;
    amA = S.asc;
  }
  amPw = 0;
  amDraw();
  amD.showModal();
}
function amDraw(t = '') {
  const c = D.C.find(c => c.n === amC) || D.C[0];
  amC = c.n;
  if (!c.as_.some(a => a[0] === amA)) amA = c.as_[0][0];
  const L = amMain().sort((a, b) => gn(a).localeCompare(gn(b), 'ko'));
  if (!L.some(g => g.n === amM)) amM = '';
  const op = (v, n, on) => `<option value="${esc(v)}"${on ? ' selected' : ''}>${esc(n)}</option>`,
    ab = (h, n) => `<a class="btn on" data-am="cp" href="${h}" target="_blank" rel="noopener noreferrer">${n}</a>`;
  amD.innerHTML = `<div class="amt"><h2 id="amh">새 가이드 작성-AI</h2><button type="button" class="btn" data-am="x" aria-label="닫기">✕</button></div>
  <div class="ams"><b>1. 빌드 고르기</b><div class="amg"><label>직업<select id="am-c">${D.C.map(z => op(z.n, cn(z.n), z.n === amC)).join('')}</select></label><label>전직<select id="am-a">${c.as_.map(a => op(a[0], cn(a[0]), a[0] === amA)).join('')}</select></label><label>주력 스킬<select id="am-m">${op('', '아래 추천에서 고르기', !amM)}${L.map(g => op(g.n, gn(g), g.n === amM)).join('')}</select></label></div><p>${amM ? '추천 스킬이에요. 다른 것을 누르면 바뀌어요.' : `${esc(cn(amA))}에 추천하는 주력 스킬이에요. 하나를 고르세요.`}</p><div class="amr" role="group" aria-label="추천 주력 스킬">${amRc()
    .map(
      g =>
        `<button type="button" data-am="rc" data-v="${esc(g.n)}" class="${amM === g.n ? 'on' : ''}" aria-pressed="${amM === g.n}"><span class="amri">${gIc(g)}<b>${esc(gn(g))}</b></span><small>${gemLv(g)}레벨부터, ${esc(wn(amW(g)[0]))}</small><span>${esc((S.lang === 'en' ? g.d : TIPS?.G?.[g.n]) || g.d)}</span></button>`
    )
    .join('')}</div><p class="dn" id="am-n" role="alert"></p></div>
  <div class="ams"><b>2. AI에게 보내기</b><div class="gi-ab">${ab('https://chatgpt.com/', '챗GPT')}${ab('https://claude.ai/new', '클로드')}${ab('https://gemini.google.com/app', '제미나이')}<button type="button" class="btn" data-am="cp">복사만 하기</button><button type="button" class="btn" data-am="pw" aria-expanded="${!!amPw}">${amPw ? '프롬프트 접기' : '프롬프트 보기'}</button></div><p id="am-s" role="status">누르면 프롬프트가 복사되고 그 AI가 새 탭으로 열려요. 거기에 붙여 넣으세요.</p>${amPw && amM ? `<textarea id="am-p" spellcheck="false" aria-label="프롬프트">${esc(amPr())}</textarea>` : ''}</div>
  <div class="ams"><b>3. AI 답 붙여넣기</b><textarea id="am-t" spellcheck="false" placeholder="AI가 쓴 답을 통째로 붙여 넣으세요" aria-label="AI 답 붙여넣기">${esc(t)}</textarea><p class="dn" id="am-e" role="alert"></p><div class="gi-ab"><button type="button" class="btn on" data-am="go">가이드 만들기</button><button type="button" class="btn" data-am="x">닫기</button></div></div>`;
}
amD.addEventListener('change', e => {
  const v = e.target.value,
    i = e.target.id;
  if (!/^am-[cam]$/.test(i)) return;
  if (i === 'am-c') {
    amC = v;
    amA = amM = '';
  } else if (i === 'am-a') amA = v;
  else amM = v;
  amDraw($('am-t').value);
  $(i).focus();
});
amD.addEventListener('cancel', e => {
  if (amB) e.preventDefault();
});
amD.addEventListener('click', async e => {
  const b = e.target.closest('[data-am]'),
    k = b?.dataset.am;
  if (!b || amB) return;
  if (k === 'x') {
    amD.close();
    return;
  }
  if (k === 'pw' && amM) {
    amPw = !amPw;
    amDraw($('am-t').value);
    amD.querySelector('[data-am=pw]').focus();
    return;
  }
  if (k === 'rc') {
    amM = b.dataset.v;
    amDraw($('am-t').value);
    amD.querySelector(`[data-v="${amM}"]`)?.focus();
    return;
  }
  if (!amM && (k === 'cp' || k === 'pw')) {
    e.preventDefault();
    $('am-n').textContent = '주력 스킬을 먼저 고르세요. 고른 스킬에 맞춰 프롬프트를 만들어요.';
    $('am-n').scrollIntoView({ block: 'nearest' });
    amD.querySelector('[data-am=rc]')?.focus();
    return;
  }
  if (k === 'cp') {
    const t = $('am-p')?.value || amPr(),
      ok = () => {
        $('am-s').textContent = `프롬프트를 복사했어요 (${t.length.toLocaleString()}자). AI에 붙여 넣고, 받은 답을 3번 칸에 넣으세요.`;
      };
    try {
      await navigator.clipboard.writeText(t);
      ok();
    } catch (x) {
      amPw = 1;
      amDraw($('am-t').value);
      $('am-p').value = t;
      $('am-p').select();
      if (document.execCommand('copy')) ok();
      else $('am-s').textContent = '자동 복사가 안 돼요. 아래 프롬프트를 직접 복사하세요.';
    }
    return;
  }
  if (k !== 'go') return;
  const t = $('am-t').value,
    o = amRead(t),
    n = o.sg.filter(s => s.m || s.k.length || s.t.length).length;
  if (!t.trim()) {
    $('am-e').textContent = 'AI가 쓴 답을 먼저 붙여 넣으세요.';
    $('am-t').focus();
    return;
  }
  if (!n) {
    $('am-e').textContent =
      '답에서 구간을 찾지 못했어요. AI 답을 처음부터 끝까지 복사했는지, 위에서 복사한 프롬프트로 받은 답인지 확인하세요.';
    return;
  }
  if (gyL.length >= GYM && !gyL.some(gyMt)) {
    $('am-e').textContent = `가이드는 ${GYM}개까지 둘 수 있어요. 가이드 리스트에서 안 쓰는 것을 지우세요.`;
    return;
  }
  amB = 1;
  gyFlush();
  const old = [JSON.stringify(gyL), gyI, gyQ, S.tab, gyV];
  amD.innerHTML = '<div class="amt"><h2 id="amh">가이드 만드는 중</h2></div><p id="am-w" role="status" class="amw">준비하는 중</p>';
  let bad = null;
  try {
    bad = await amMake(o, x => {
      $('am-w').textContent = x;
    });
  } catch (x) {
    console.error('am', x);
    try {
      gyL = JSON.parse(old[0]);
      [, gyI, gyQ, S.tab, gyV] = old;
      await gyOpenSeg();
      gyFlush();
    } catch (y) {
      console.error(y);
    }
  }
  amB = 0;
  if (!bad) {
    amDraw(t);
    $('am-e').textContent = '가이드를 만들다가 멈췄어요. 쓰던 가이드는 그대로예요. AI 답을 다시 확인하고 한 번 더 눌러 주세요.';
    return;
  }
  say('AI 답으로 새 가이드를 만들었어요. 틀린 내용이 있을 수 있으니 읽어 보고 고치세요.');
  const mt = o.sg.map((s, i) => (s.m || s.k.length ? 0 : i + 1)).filter(Boolean);
  amD.innerHTML = `<div class="amt"><h2 id="amh">가이드를 만들었어요</h2></div><p class="amw">${esc(gyTtl(gyG()))}</p><div class="ams"><p>장비는 사이트의 추천 장비로 채웠어요. AI가 틀릴 수 있으니 스킬과 코멘트를 읽어 보고 고치세요.</p>${mt.length ? `<p class="dn">답에 스킬이 없던 구간은 앞 구간과 같게 넣었어요: ${mt.join(', ')}구간</p>` : ''}${bad.length ? `<b>답에 있었지만 못 넣은 것 ${bad.length}개</b><ul class="aml">${bad.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '<p>답에 있던 내용은 모두 넣었어요.</p>'}</div><div class="gi-ab"><button type="button" class="btn on" data-am="x">가이드 열기</button></div>`;
  amD.querySelector('.btn').focus();
});
gyAct.aimk = () => amOpen();
// ---- 스킬 화면(빌드 보기, 레벨링 가이드 같이 씀): 젬은 가운데 창에서 고르고, 오른쪽에는 창을 여는 단추와 이 스킬의 코멘트 한 칸만 둔다
// 예전에 나눠 적은 코멘트(채용 이유, 운용 방법, 보조 젬별, 바꿔 쓰는 순서)를 한 칸으로 합친다
function cmOne(cm) {
  const M = new Map(),
    add = (n, i, v) => {
      if (!M.has(n)) M.set(n, []);
      M.get(n).push([i, v]);
    };
  for (const k of Object.keys(cm)) {
    const a = k.match(/^sk:(.+):(why|how)$/),
      b = a ? null : k.match(/^sup:([^:]+):(.+)$/);
    if (!a && !b) continue;
    const v = cm[k].trim();
    delete cm[k];
    if (v) a ? add(a[1], a[2] === 'why' ? 0 : 1, v) : add(b[1], 2, `{{s:${b[2]}}}: ${v}`);
  }
  for (const [n, L] of M) cm['sk:' + n] = [cm['sk:' + n], ...L.sort((x, y) => x[0] - y[0]).map(z => z[1])].filter(Boolean).join('\n');
  if (cm.ws) {
    cm.ws2 = [cm.ws2, cm.ws].filter(Boolean).join('\n');
    delete cm.ws;
  }
  return cm;
}
// 구간 설명 칸은 없앴다. 적혀 있던 글은 그 구간 주력 스킬의 코멘트 맨 앞으로 옮긴다
function cmTop(s) {
  const d = s.cm.d?.trim();
  if (!d) {
    delete s.cm.d;
    return;
  }
  const n = s.st && !s.st.nm ? D.G[s.st.main]?.n : s.sm?.sk?.[0]?.[0];
  if (!n) return;
  const k = 'sk:' + n;
  s.cm[k] = [d, s.cm[k]].filter(Boolean).join('\n');
  delete s.cm.d;
}
const gFrm = () =>
  `<div class="glt"><button type="button" class="btn" data-wsq="1" aria-haspopup="dialog">무기 세트</button><div id="gLs"></div></div><aside id="gL" aria-label="장착 스킬"></aside><div id="gC"></div><aside id="gP" aria-label="젬 고르기와 코멘트"><div id="gtb" role="tablist"></div><div id="gsub"></div><div id="gW"><div id="gR" aria-label="젬 고르기"><div class="grh"><input type="search" id="gq" placeholder="젬 이름, 효과, 태그 검색" aria-label="젬 이름, 효과, 태그 검색" autocomplete="off"><div id="gfl" role="group" aria-label="속성 필터"></div><div id="gws"></div><div id="gtg" role="status"></div></div><div id="gls"></div></div></div><div id="gCm"></div></aside>`;
// 창은 지금 보는 화면(스킬, 장비) 영역 안에만 띄운다. 위쪽 메뉴, 왼쪽 메뉴, 구간 줄은 가리지 않는다. 영역이 너무 낮으면 위로만 조금 넓힌다
function wnFit() {
  const q = $(S.tab === 'gear' ? 't-gear' : 't-gem').getBoundingClientRect();
  if (!q.width) return;
  const b = Math.min(innerHeight, q.bottom),
    t = Math.max(0, Math.min(Math.max(0, q.top), b - 440)),
    l = Math.max(0, q.left),
    o = document.documentElement.style;
  for (const [k, v] of [
    ['x', l],
    ['y', t],
    ['w', Math.min(innerWidth, q.right) - l],
    ['h', b - t]
  ])
    o.setProperty('--wn' + k, Math.round(v) + 'px');
}
{
  const o = new ResizeObserver(wnFit);
  o.observe($('t-gem'));
  o.observe($('t-gear'));
}
addEventListener('resize', wnFit);
addEventListener(
  'scroll',
  () => {
    if (GU.ws || S.tab === 'gear') wnFit();
  },
  { passive: true }
);
// 젬 고르기는 오른쪽 칸에 늘 보인다. 가운데에서 누르면 그 칸의 검색 칸으로 간다
function gWin(on) {
  if (!on) {
    GU.slot = -1;
    GU.pend = '';
    GU.f = '';
    GU.mp = 0;
  }
  GU.q = '';
  if ($('gq')) $('gq').value = '';
  gems();
  if (on && $('gq')) {
    $('gP').scrollIntoView({ block: 'nearest' });
    $('gq').focus({ preventScroll: true });
  }
}
function gwDraw(c) {
  const vw = GM && gyV;
  GU.win = vw ? 0 : 1;
  $('gP').hidden = !!vw;
  if (vw) return;
  const nm = GM && S.nm && !c.z,
    mt = c.z && isMeta(c.g);
  if (GU.tab === 'in' && !mt && !nm) GU.tab = 'rec';
  gRight(c);
  gTabs(c);
  if (!GM) {
    const own = !c.z || c.g.sp > 0 || c.z.tb,
      h = own ? advBox('gem', w => w.m[0] !== 'few' && (!c.z || w.t === 'spi')) : '';
    $('gCm').dataset.l = '';
    $('gCm').innerHTML = `<h3>[ ${esc(gn(c.g))} ] 안내</h3><div class="gn-b">${h || '<p class="dim">지금 고칠 점이 없어요.</p>'}</div>`;
  } else {
    const b = $('gCm'),
      k = nm ? '' : 'sk:' + c.g.n,
      v = (k && gySg().cm?.[k]) || '',
      o = b.querySelector('gy-ed');
    if (!k) b.innerHTML = '';
    else if (!o || o.dataset.cm !== k || o.value !== v || b.dataset.l !== S.lang) {
      b.dataset.l = S.lang;
      b.innerHTML = `<h3>[ ${esc(gn(c.g))} ] 코멘트</h3>${gyEdH(`data-cm="${esc(k)}" aria-label="${esc(gn(c.g))} 코멘트"`, v, '왜 쓰는지, 어떻게 쓰는지 적으세요 (@를 치면 스킬 목록)')}`;
    }
  }
  const su = !GU.mp && ['rec', 'all', 'lin'].includes(GU.tab),
    p = GU.pend && D.P.find(s => s.n === GU.pend);
  $('gws').innerHTML = su
    ? `<b>${esc(gn(c.g))} ${c.L.length}/${c.max}</b>${c.L.map((q, i) => `<button type="button" ${p ? 'data-gpk' : 'data-gsw'}="${i}" aria-pressed="${!p && GU.slot === i}">${sIc(q.s)}${esc(gn(q.s))}</button>`).join('')}${Array.from({ length: Math.max(0, c.max - c.L.length) }, () => '<span>빈 칸</span>').join('')}`
    : '';
  $('gws').classList.toggle('pk', !!p);
  if (su) {
    $('gtg').hidden = !(p || GU.slot >= 0 || c.L.length >= c.max);
    $('gtg').innerHTML = p
      ? `<span><b>${esc(gn(p))}</b> 대신 뺄 젬을 위에서 누르세요.</span><button class="lk" data-gpx="1">취소</button>`
      : GU.slot >= 0
        ? `<span><b>${esc(gn(c.L[GU.slot].s))}</b> 대신 넣을 젬을 고르세요.</span><button class="lk" data-gpx="1">취소</button>`
        : '<span>칸이 다 찼어요. 위에서 뺄 젬을 누르고 새 젬을 고르세요.</span>';
  }
}
$('t-gem').addEventListener('click', e => {
  if (e.target.closest('[data-wsq]')) wsWin(1);
});
// 무기 세트 창: 원래 화면을 그대로 가운데 창으로 띄운다
const wsHd = () =>
  '<div class="gwh"><h3 id="wst">무기 세트</h3><button type="button" class="btn" data-wsx="1" aria-label="닫기">✕</button></div>';
const WSB = document.createElement('div');
WSB.id = 'wsB';
WSB.hidden = true;
$('t-ws').before(WSB);
function wsUp() {
  const on = !!(GU.ws && S.tab === 'gem' && r && !S.nw),
    t = $('t-ws');
  t.classList.toggle('wsw', on);
  WSB.hidden = !on;
  if (on) {
    wnFit();
    t.hidden = false;
    t.setAttribute('role', 'dialog');
    t.setAttribute('aria-labelledby', 'wst');
  } else if (S.tab !== 'ws') {
    t.hidden = true;
    t.setAttribute('role', 'tabpanel');
    t.removeAttribute('aria-labelledby');
  }
}
function wsWin(on) {
  GU.ws = on ? 1 : 0;
  ws1Back();
  if (on) sets();
  wsUp();
  if (on) {
    $('t-ws').scrollTop = 0;
    $('t-ws').querySelector('[data-wsx]').focus({ preventScroll: true });
  } else {
    gems();
    $('t-gem').querySelector('[data-wsq]')?.focus({ preventScroll: true });
  }
}
{
  const t0 = tabs;
  let gm0 = GM;
  tabs = function () {
    if (gm0 !== GM) {
      gm0 = GM;
      GU.ws = 0;
      GU.win = 0;
      GU.mp = 0;
    }
    if (S.tab === 'ws') {
      S.tab = 'gem';
      GU.ws = 1;
      if (r && !S.nw && !GM) sets();
    } else if (S.tab !== 'gem') {
      GU.ws = 0;
      GU.win = 0;
    }
    const v = t0.apply(this, arguments);
    wsUp();
    return v;
  };
}
$('t-ws').addEventListener('click', e => {
  if (e.target.closest('[data-wsx]')) wsWin(0);
  const b = e.target.closest('[data-wz]');
  if (b) ws2Pk(b.dataset.wz);
});
document.addEventListener(
  'keydown',
  e => {
    if (S.tab !== 'gem' || !(GU.ws || GU.slot >= 0 || GU.pend || GU.mp) || document.querySelector('dialog[open]') || ($('mpop') && $('mpop').offsetWidth)) return;
    if (e.key === 'Escape') {
      if (GU.ws && (($('wsp') && !$('wsp').hidden) || !$('skp').hidden)) return;
      e.preventDefault();
      GU.ws ? wsWin(0) : gWin(0);
      return;
    }
    if (e.key !== 'Tab' || !GU.ws) return;
    const L = [...$('t-ws').querySelectorAll('button,a[href],input,select,summary,gy-ed')].filter(
        x => !x.disabled && x.offsetWidth
      ),
      a = document.activeElement,
      i = L.indexOf(a);
    if (L.length && (i < 0 || (e.shiftKey ? !i : i === L.length - 1))) {
      e.preventDefault();
      L[e.shiftKey ? L.length - 1 : 0].focus();
    }
  },
  true
);
// ---- 장비 화면(빌드 보기, 레벨링 가이드 같이 씀): 위는 한 줄(탭, 저항, 단추), 아래는 장비 칸 / 고른 장비 / 코멘트 세 칸
// 예전 구간 장비, 호신부, 주얼 코멘트는 그 화면에서 처음 보이는 칸의 코멘트 맨 앞으로 옮긴다
function cmGr(cm) {
  for (const [a, b] of [
    ['gear', 'gear:Weapon 1'],
    ['gear:charm', 'gear:Charm 1'],
    ['gear:jewel', 'gear:Jewel 1']
  ]) {
    const v = cm[a]?.trim();
    if (v) cm[b] = [v, cm[b]].filter(Boolean).join('\n');
    delete cm[a];
  }
  return cm;
}
// 저항 한 줄: 목표는 한 번만 적고 모자란 값은 빨간색
function resN(nb, A9) {
  if (!RSV) return '<div class="gn-r"></div>';
  const [a, b] = A9 || RSV,
    C = S.hand && !IM ? GRC.find(z => S.lv <= z[0]) : null;
  const one = i => {
    const im = i === 3 && a.imm,
      tg = C ? C[i === 3 ? 4 : 3] : a.cap[i],
      bad = !im && (C ? a.t[i] < tg && a.v[i] < a.cap[i] : !a.ok[i] || (b && !b.ok[i])),
      t = im ? '면역' : bad ? `목표 ${tg}%까지 ${tg - a.t[i] > 0 ? tg - a.t[i] : tg - b.t[i]}% 부족` : '';
    return `<span style="color:${RCOL[i]}"${t ? ` title="${t}"` : ''}>${ek(RKEY[i])} <b class="${bad ? 'dn' : ''}">${im ? '면역' : `${a.v[i]}%`}</b></span>`;
  };
  return `<div class="gn-r" role="group" aria-label="저항"><span><b>저항</b>${C && C[3] ? ` <small>목표 ${C[3]}%</small>` : ''}</span>${[0, 1, 2, 3].map(one).join('')}${nb ? '' : '<button class="lk" data-gv="res" aria-haspopup="dialog">계산 내역</button>'}</div>`;
}
// 주얼 화면 위쪽: 활성화된 주얼 슬롯 수와 패시브에서 확인하는 단추
const gnJs = () => {
  const n = jSock().length;
  return `<div class="gn-j"><span>활성화 주얼 슬롯: <b>${n}개</b></span><button class="btn" data-gv="tree"${n ? '' : ' disabled title="활성화된 주얼 슬롯이 없어요"'}>패시브 노드 확인</button></div>`;
};
function gDollN() {
  const s2 = gset === 2,
    O = gOpen(),
    ad = id => !GM && advKey('gear', id)?.lv === 2,
    nC = chN(),
    mC = chMx(),
    wz = id => {
      if (!s2)
        return gIt(
          id,
          r.E.find(s => s.id === id)
        );
      const z = gS2(id);
      return gS2e(z)
        ? null
        : on2(() =>
            gIt(
              id,
              r.E.find(s => s.id === id)
            )
          );
    };
  const cs = Object.keys(GAREA)
    .filter(k => (k.startsWith('Coin') ? 0 : k === 'Ring 3' ? r.E.some(s => s.id === k) : k === 'Phyl' ? phOn() : k.startsWith('Tat') ? ttOn() : 1))
    .map(k =>
      gCell(
        k,
        gW(k)
          ? wz(k)
          : k.startsWith('Tat')
            ? ttCell(+k.slice(-1))
            : k === 'Phyl'
            ? gJw(phJ())
            : k === 'Body Armour' && gNoB()
              ? null
              : gIt(
                  k,
                  r.E.find(s => s.id === k)
                ),
        { lk: k === 'Body Armour' && gNoB() ? '갑옷 착용 불가' : '', c: ` a-${GAREA[k]}${gW(k) ? ' k' + gset : ''}`, w: !(gW(k) && s2) && ad(k) }
      )
    )
    .join('');
  // 아래 줄: 플라스크, 동전, 호신부 3열 2행, 동전, 플라스크. 동전은 어쌔신만 열린다
  const coC = n => {
    const s = r.E.find(s => s.id === 'Coin ' + n);
    return s ? gCell(s.id, gIt(s.id, s), { c: ' b-c' }) : '<span></span>';
  };
  const hd = s2 ? (WS ? (WS.sg ? '힘의 부적' : gn(WS.c.g)) : `${RM(2)} 꺼짐`) : GM && S.nm ? '주력 스킬 없음' : gn(r.P.g);
  return `<section class="gv-inv"><div class="gv-dh"><h2>장비</h2><span class="gr"></span><small>${esc(hd)}</small><div class="gv-seg" role="group" aria-label="무기 세트">${wsNs().map(n => `<button data-gs2="${n}" data-l3="1" class="s${n}" aria-pressed="${wsIs(gset, n)}">${W3N(n)}</button>`).join('')}</div></div><div class="gn-i"><div class="gv-grid">${cs}<div class="gv-bt">${gCell('Flask 1', gFl(1), { c: ' b-f' })}${coC(1)}<div class="gv-chr">${Array.from({ length: mC }, (_, i) => {
    const z = gCh(i + 1);
    return gCell('Charm ' + (i + 1), z, { lk: i + 1 > nC && !z ? '호신부 칸 없음' : '', w: i + 1 > nC && !!z });
  }).join('')}</div>${coC(2)}${gCell('Flask 2', gFl(2), { c: ' b-f' })}</div></div></div>${O.length ? `<p class="gv-why">${O.map(([a, b]) => `<b>${a}</b>: ${b}`).join('<br>')}</p>` : ''}${nC < chUse() ? `<p class="dn">호신부 칸은 ${nC}개예요. 넘치는 호신부는 효과를 못 받아요. 칸이 더 많은 허리띠로 바꾸세요.</p>` : ''}</section>`;
}
// 고른 칸의 추천 장비를 넣을 수 있는 부위. 세트 2 무기, 호신부, 플라스크, 주얼은 없다
const gnRs = () => (gtab === 'all' && !(gset === 2 && gW(gk)) ? r.E.find(z => z.id === gk) || null : null);
let gnB = '';
function gHdN(t, b, m) {
  const s = gnRs(),
    n = GM && s ? (gySg().alt?.[s.id] || []).length : 0,
    ln = /<a |class="trs/.test(b);
  gnB = ln ? '' : b;
  return `<div class="gv-dh"><h2>[ ${gtab === 'all' ? `${gW(gk) && (WS || gset === 2) ? RM(gset) + ' ' : ''}${esc(gKn(gk))}` : t} ]</h2><span class="gr"></span>${GM ? `<button class="btn cbk" data-gv="rec" aria-haspopup="dialog"${s ? '' : ' disabled title="이 칸은 추천 장비함을 쓸 수 없어요"'}>추천 장비함 <b>${n}</b></button>` : `<button class="btn" data-gv="swap" aria-haspopup="dialog"${s || gtab === 'etc' ? '' : ' disabled title="이 칸은 추천 장비가 없어요"'}>추천 장비</button>`}${GM && gyV ? '' : `${ln ? b : '<button class="btn gn-x" disabled>거래소</button>'}${m || '<button class="btn on" disabled>장비 메뉴 ▾</button>'}`}</div>`;
}
function gRecW() {
  const s = gnRs();
  if (!s) return null;
  return KOI && AF ? altBox(s) : ['추천 장비함', '<p class="dim">장비 정보를 불러오는 중이에요.</p>'];
}
// 빌드 보기: 코멘트 자리에 고칠 점, 추천 고유, 만들어 둔 장비를 둔다
function gnBld() {
  const R = $('t-gear'),
    eq = R.querySelector('.gv-eq'),
    s = $('gsd');
  if (!eq || !s) return;
  const all = gtab === 'all',
    id = s.dataset.key,
    nm = all ? `${gset === 2 && gW(id) ? RM(2) + ' ' : ''}${gKn(id)}` : `주얼 ${id.slice(6)}`;
  if (!all) eq.querySelector('.gv-inv').insertAdjacentHTML('afterbegin', '<div class="gv-dh"><h2>주얼</h2></div>');
  const c = R.querySelector('.gv-det .gv-card.g-em');
  if (c) c.outerHTML = `<div class="gn-e"><b>비어 있음</b>${gnB ? `<span>이 칸에 낄 장비를 고르세요.</span><div>${gnB}</div>` : ''}</div>`;
  const a = document.createElement('aside');
  a.className = 'gn-c gn-g';
  a.innerHTML = `<h3>[ ${esc(nm)} ] 안내</h3>`;
  if (!s.childNodes.length) s.innerHTML = '<p class="dim">지금 고칠 점이 없어요.</p>';
  a.append(s);
  eq.append(a);
}
function gnDeco() {
  const R = $('t-gear'),
    eq = R.querySelector('.gv-eq'),
    D9 = $('gsd');
  if (!eq || !D9) return;
  cmGr(gySg().cm);
  const id = D9.dataset.key,
    all = gtab === 'all',
    s2 = gset === 2 && gW(id) && all,
    p = gyPrev(),
    q = (gySg().sm?.gr || {})[id],
    a = p?.gr?.[id];
  if (all && !s2 && p && q?.[0])
    gyIns(R.querySelector('.gv-det .gv-dh h2'), gyTag(!a || !a[0] ? 'a' : a[0] === q[0] && a[1] === q[1] ? 'k' : 'x'));
  const nm9 = all ? `${s2 ? RM(2) + ' ' : ''}${gKn(id)}` : `주얼 ${id.slice(6)}`,
    k = 'gear:' + (s2 ? id + ':2' : id),
    v = gySg().cm?.[k] || '',
    alt = gySg().alt || {},
    cm = gySg().cm || {};
  if (!all) eq.querySelector('.gv-inv').insertAdjacentHTML('afterbegin', '<div class="gv-dh"><h2>주얼</h2></div>');
  const c = R.querySelector('.gv-det .gv-card.g-em');
  if (c)
    c.outerHTML = `<div class="gn-e"><b>비어 있음</b>${gyV ? (all && alt[id]?.length ? '<span>추천 장비함을 눌러 보세요.</span>' : '') : gnB ? `<span>이 칸에 낄 장비를 고르세요.</span><div>${gnB}</div>` : ''}</div>`;
  eq.insertAdjacentHTML(
    'beforeend',
    `<aside class="gn-c"><h3>[ ${esc(nm9)} ] 코멘트</h3>${gyV ? (v.trim() ? `<div class="gy-cm">${gyFm(v)}</div>` : '<p class="dim">적어 둔 코멘트가 없어요.</p>') : gyEdH(`data-cm="${esc(k)}" aria-label="${esc(nm9)} 코멘트"`, v, '챙길 옵션, 바꾸는 시점, 싸게 구하는 법 (@를 치면 스킬 목록)')}</aside>`
  );
  for (const b of R.querySelectorAll('[data-gk]'))
    if (cm['gear:' + b.dataset.gk + (gset === 2 && gW(b.dataset.gk) ? ':2' : '')]?.trim() || alt[b.dataset.gk]?.length)
      gyIns(b, '<i class="gv-cm" title="코멘트나 추천 장비 있음"></i>', 'beforeend');
}

// ---- 가이드 설명창: 제목 줄 없이 색깔 구분선으로만 나누고, 베이스 수치는 좌우 두 칸으로 놓는다
function gCardN(z, o, { L, rq, R, rw, xs, fx, rn, AF9 }) {
  const cl = (n, v, v0) =>
      `<div${String(v).replace(/<[^>]*>/g, '').length > 16 ? ' class="w"' : ''}><dt>${n}</dt><dd${v0 ? ' class="bl"' : ''}>${v}${v0 ? `<small title="옵션과 퀄리티를 더하기 전 수치">(${v0})</small>` : ''}</dd></div>`,
    ND = '<span class="no">-</span>',
    L1 = L.filter(q => q[1]),
    ct = CTN[z.ct],
    an = fx.find(y => y.an && emOf(y.an).length)?.an,
    B = [
      ...(z.ql || z.il
        ? [
            z.ql
              ? ct
                ? `<div class="w"><dt>기폭제 : ${esc(T(ct.replace(' (', '('), ct))}</dt><dd class="bl">${z.ql}%</dd></div>`
                : `<div><dt>퀄리티</dt><dd class="bl">+${z.ql}%</dd></div>`
              : cl('퀄리티', ND),
            z.K9 === 'n' || z.K9 === 'f' ? '' : cl('아이템 레벨', z.il || ND)
          ]
        : []),
      ...(z.K9 === 'w' && L1.length === 4 ? [L1[0], L1[2], L1[1], L1[3]] : L1).map(([n, v]) =>
        cl(S.lang === 'en' && GFTD[n] ? GFTD[n] : n, esc(String(v[0])), v[1] ? esc(String(v[1])) : '')
      )
    ].join('');
  const sec = (c, t, h) => (h ? `<section class="gn-s ${c}" aria-label="${t}" title="${t}">${h}</section>` : ''),
    ln = p =>
      R.filter(y => y.p === p)
        .map(rw)
        .join(''),
    rr = ['희귀', '추천 희귀', '마법', '일반'].includes(z.n2),
    row = (t, b) => `<div class="gv-ln"><span class="gv-tt"></span>${t}${b || '<span></span>'}</div>`;
  return `<article class="gv-card gn-k g-${z.rar}${xs.has('f') ? ' fr' : ''}${xs.has('d') ? ' ab' : ''}"><header class="gv-ct"><span class="gv-im">${gPic(z.u, z.b, '')}</span><div><b>${esc(z.n1)}</b><b>${esc(z.n2)}${rr ? ` ${esc(z.ty)}` : z.ty ? `<small>${esc(z.ty)}</small>` : ''}${z.cor ? ` <span class="gv-cor">${z.cor === 2 ? '더블 타락' : '타락함'}</span>` : ''}</b></div>${an ? emC(an) : ''}</header>${B ? `<dl>${B}</dl>` : ''}${rq ? `<p class="rq"><span class="dim">요구 사항:</span> ${rq}</p>` : ''}
  ${sec('i', '고정 옵션', fx.map(y => row(`<span class="gv-mt${y.c ? ' gv-cor' : y.e ? ' no' : y.bo ? ' bo' : ''}">${y.c ? '<em class="gv-tg c">타락</em> ' : y.f ? '<em class="gv-tg r">룬벼림</em> ' : ''}${esc(y.t)}${y.rg ? ` <small class="dim">[${y.rg}]</small>` : ''}</span>`)).join(''))}${sec('r', '룬 소켓', rn.map((y, i) => row(`<span class="gv-mt${y.e ? ' no' : ''}"${y.d ? ` title="${esc(y.t)}"` : ''}>${y.e ? '빈 룬 소켓' : esc(y.d || y.t)}</span>`, o.rune ? `<button class="stb" data-gv="rune" data-ri="${y.e ? -1 : i}">${y.e ? '룬 넣기' : '바꾸기'}</button>` : '')).join(''))}${z.wj ? sec('r', '박힌 주얼', [`박힌 주얼: ${z.wj.name}`, ...z.wj.tr.map(t => T(t[1], t[0]))].map((t, i) => row(`<span class="gv-mt${i ? '' : ' no'}">${esc(t)}</span>`)).join('')) : ''}${z.mr ? `<p class="dim">${esc(z.mr)}에서 투영한 옵션</p>` : ''}${sec('p', '접두', ln(1))}${sec('s', '접미', ln(0))}${sec('u', AF9 ? '기타 옵션' : z.u ? '고유 옵션' : '옵션', ln(undefined))}</article>`;
}
// ---- 내보내기
const copy = async (t, m) => {
  try {
    await navigator.clipboard.writeText(t);
    say(m);
  } catch (e) {
    const a = document.createElement('textarea');
    a.value = t;
    a.style.cssText = 'width:100%;height:120px';
    a.readOnly = true;
    $('msg').textContent = '자동 복사가 막혀 있어요. 아래 내용을 직접 복사하세요.';
    $('msg').append(a);
    a.select();
  }
};
const xws = () => (S.ws.on && WS ? { ...WS, set: g => ZZ.setOf(g, r, WS, S.ws) } : null);
let code = '';
async function pobNow() {
  await loadUR();
  await loadKO().catch(() => {});
  r.ch = chPob();
  const x = same0() && S.pob[0] !== '<' && !pbSp(S.pob)[1] ? S.pob : await pobCode(w3Nat((a, b) => pobXML(D, r, E, nodes, WU, a, b, ttPob())));
  return x;
}
$('pob').onclick = async () => copy(await pobNow(), 'PoB 코드가 복사되었습니다. PoB의 Import/Export Build 칸에 붙여 넣으십시오.');
// 디자인(색) 고르기: 기본 ↔ 골드
const thmName = () => {
  $('thm').textContent = document.documentElement.dataset.theme === 'gold' ? '디자인: 골드' : '디자인: 기본';
};
$('thm').onclick = () => {
  const d = document.documentElement.dataset,
    g = d.theme !== 'gold';
  if (g) d.theme = 'gold';
  else delete d.theme;
  try {
    localStorage.setItem('poe2theme', g ? 'gold' : '');
  } catch (e) {}
  thmName();
};
thmName();
$('rst').onclick = () => {
  $('rze').textContent = '';
  $('rzd').showModal();
};
$('rzx').onclick = () => $('rzd').close();
$('rzg').onclick = () => {
  $('rzd').close();
  nwGo();
};
$('rzs').onclick = () => {
  const n = svG().length;
  $('svn').value = '';
  $('svs').click();
  if (svG().length === n) {
    $('rze').textContent = $('sve').textContent || '저장하지 못했어요.';
    return;
  }
  $('rzd').close();
  nwGo();
  say('지금 빌드를 저장함에 넣었어요. 직업부터 고르세요.');
};
$('game').onclick = () => $('gmd').showModal();
$('gmx').onclick = () => $('gmd').close();
$('gmgo').onclick = async () => {
  const t = title().replace(/[^\p{L}\d ]/gu, ''),
    j = ($('gmd').close(), JSON.stringify)(gameBuild(D, r, E, nodes, t, WU, xws()), null, 1);
  if (!dl) return copy(j, '여기서는 파일 저장이 안 돼서 내용을 복사했어요. 메모장에 붙여 넣고 확장자를 .build로 저장하세요.');
  try {
    await dl.save({ filename: `${t}.zip`, data: zipOne(`${t}.build`, j) });
    say('압축을 풀어 BuildPlanner 폴더에 넣으면 게임 안 빌드 플래너에 떠요.');
  } catch (e) {
    say(e.code === 'declined' ? '저장을 취소했어요.' : '저장하지 못했어요. 잠시 뒤 다시 눌러 주세요.');
  }
};
$('txt').onclick = () =>
  copy(
    [
      `[${title()}] 레벨 ${S.lv}${X ? `, 예상 DPS ${fm(X.a.dps)} (조건 충족 시 ${fm(X.b.dps)}), ${foeN(S.boss)} 상대` : ''}`,
      `보조 젬: ${r.U.main.map(z => gn(z.s)).join(', ')}`,
      `전직: ${r.A.order
        .map(i => E.AN[S.asc].get(i))
        .filter(n => n.t === 1)
        .map(nm)
        .join(' → ')}`,
      `정신력(기본 ${r.S.budget} 중 ${r.S.spent}): ${r.S.use.map(z => gn(z.g)).join(', ')}`,
      `장비 정신력 추가 시: ${r.S.add.map(z => `+${z.need} ${gn(z.g)}`).join(', ')}`,
      ...(RSV
        ? [`저항(엔드게임): ${RKEY.map((k, i) => `${ek(k)} ${i === 3 && RSV[0].imm ? '면역' : RSV[0].v[i] + '%'}`).join(', ')}`]
        : []),
      `장비: ${r.E.map(z => `${sn(z)} ${WU[z.id] ? gn(WU[z.id]) : '희귀'}`).join(', ')}`,
      ...(xws()
        ? [
            `무기 세트 2: ${gn(WS.c.g)}, ${WS.IT.map(z => (z.u ? gn(z.u) : '희귀 ' + (z.s.base ? bn(z.s.base) : ''))).join(' + ')}${WS.x ? `, 예상 DPS ${fm(WS.x.a.dps)}` : ''}`,
            ...(WS.B.length
              ? [
                  `세트 1 전용 패시브: ${WS.A.map(i => E.N.get(i))
                    .filter(n => n.t === 1)
                    .map(nm)
                    .join(', ')}`,
                  `세트 2 전용 패시브: ${WS.B.map(i => E.N.get(i))
                    .filter(n => n.t === 1)
                    .map(nm)
                    .join(', ')}`
                ]
              : [])
          ]
        : []),
      `주요 패시브: ${nodes
        .map(i => E.N.get(i))
        .filter(n => n.t === 1 || n.t === 2)
        .map(nm)
        .join(', ')}`
    ].join('\n'),
    '빌드 요약을 복사했어요.'
  );
boot();
// ---- 종자(나이트 '존경받는 스승'): 장비 6칸, 젬 5칸, 능력치, 추정 DPS. 수치는 D.SQ(PoB에서 뽑음)
// S.sq = { g: { 칸: { u: 고유 이름 } | { b: 베이스, x: [[옵션 줄]] } }, gems: [젬 이름], m: 주 공격 }
const SQS = [
    ['w1', 'Weapon 1', '주 무기'],
    ['w2', 'Weapon 2', '보조 무기'],
    ['hm', 'Helmet', '투구'],
    ['bd', 'Body Armour', '갑옷'],
    ['gl', 'Gloves', '장갑'],
    ['bt', 'Boots', '장화']
  ],
  SQ = { k: 'w1', t: 'u', q: '', sel: 0, pc: 1 };
const sq = () => ({ g: {}, gems: [], ...(S.sq || {}) }),
  sqSlot = n => (n === '보조 무기' ? T(n, 'Off hand') : n);
const sqWhy = () =>
  S.asc !== 'Knight'
    ? '나이트 전직만 종자를 쓸 수 있어요'
    : !r.A.order.includes(D.SQ.node)
      ? "'존경받는 스승'을 찍으면 쓸 수 있어요"
      : '';
const sqSkill = n => D.G.find(g => g.n === n),
  sqSup = n => D.P.find(s => s.n === n),
  sqWarcry = g => g.st.includes('Warcry'),
  sqMark = g => g.st.includes('Mark'),
  sqAtk = g => g.ty === 'Attack' && g.st.includes('Melee') && !sqWarcry(g) && !/Talisman/.test(g.w || ''),
  sqCan = g => !g.par && (sqAtk(g) || sqWarcry(g) || sqMark(g));
// 무기 종류 키("Two Hand Mace|")로 근접 무기, 양손 무기를 가린다
const sqMelee = k => !!WKC[k] && /Mace|Sword|Axe|Spear|Warstaff|Dagger|Claw|Flail/.test(k),
  sqTwo = k => /Two Hand|Warstaff/.test(k);
const sqUni = z => z && z.u && D.U.find(u => u.n === z.u && !u.alt),
  sqUKey = u => `${u.ty}|${u.su || ''}`,
  sqKey = z => (z ? (z.u ? (sqUni(z) ? sqUKey(sqUni(z)) : '') : KOI?.B[z.b]?.[1] || '') : ''),
  sqLines = z => {
    if (!z) return [];
    const u = sqUni(z);
    return u ? u.m.map(i => D.S[i][0]) : [...baseImp(D, z.b).map(midl), ...(z.x || []).flat()];
  };
const sqName = z => {
  const u = sqUni(z);
  return u ? gn(u) : z ? T(KOI?.B[z.b]?.[0], z.b) : '';
};
// 내 패시브, 전직, 장비에서 동료와 소환수에게 걸리는 줄을 종자 것으로 바꾼다
function sqAlly() {
  const L = [];
  for (const i of nodes) for (const s of E.N.get(i).s) L.push(D.S[s][0]);
  for (const i of r.A.order) for (const s of E.AN[S.asc].get(i)?.s || []) L.push(D.S[s][0]);
  for (const s of r.E) {
    const u = WU[s.id],
      im = imOf(s, u);
    L.push(...(im ? im.lines : u ? u.m.map(i => D.S[i][0]) : s.mods.map(m => m[0])));
  }
  const re = /^(?:Minions|Companions|Allies in your Presence) (?:have |has |deal |gain )?/i;
  return L.filter(l => re.test(l)).map(l => l.replace(re, '').replace(/^(\S+ to \S+) added Attack (\w+) Damage$/i, 'Adds $1 $2 Damage'));
}
// 능력치: 소환 젬 레벨 값 + 퀄리티 + 넣은 젬마다(단일 능력치 젬은 2배) + 장비
function sqStat(z = sq()) {
  const Q = D.SQ,
    lv = Math.max(1, S.lv - Q.lvOff),
    glv = Math.min(Q.maxLv, Math.max(1, Q.lv.filter(x => x[0] <= S.lv).length)),
    a = [0, 1, 2].map(() => Q.lv[glv - 1][1] + (S.lv >= 65 ? 20 : 0));
  for (const n of z.gems) {
    const g = sqSkill(n),
      s = sqSup(n);
    if (g) {
      const used = g.r.filter(Boolean).length;
      g.r.forEach((v, i) => v && (a[i] += used === 1 ? Q.per * 2 : Q.per));
    } else if (s && s.c >= 1 && s.c <= 3) a[s.c - 1] += Q.per * 2;
  }
  const res = [Q.res, Q.res, Q.res];
  for (const [k] of SQS)
    for (const l of sqLines(z.g[k])) {
      const t = midl(l);
      let m;
      if ((m = t.match(/^\+(\d+) to (Strength|Dexterity|Intelligence|all Attributes)$/i)))
        [0, 1, 2].forEach(i => (/all/i.test(m[2]) || 'SDI'[i] === m[2][0].toUpperCase()) && (a[i] += +m[1]));
      if ((m = t.match(/^\+(\d+)% to (Fire|Cold|Lightning|all Elemental) Resistances?$/i)))
        [0, 1, 2].forEach(i => (/all/i.test(m[2]) || 'FCL'[i] === m[2][0].toUpperCase()) && (res[i] += +m[1]));
    }
  if (nodes.some(i => E.N.get(i).n === 'Sturdy Ally')) a[0] += Math.round(r.at3?.str || 0);
  return { lv, a, res };
}
// 종자 DPS. 공격 계산식에 종자의 장비와 젬만 넣고, 내 패시브는 동료용 줄만 쓴다
function sqCalc(z = sq()) {
  const skills = z.gems.map(sqSkill).filter(g => g && sqCan(g)),
    atk = skills.filter(sqAtk),
    g = atk.find(g => g.n === z.m) || atk[0];
  if (!g) return { no: '종자 젬에 근접 공격 스킬을 넣으면 계산돼요' };
  const w = z.g.w1,
    key = sqKey(w);
  if (!key) return { no: '주 무기를 끼우면 계산돼요' };
  const kind = WKC[key];
  if (!E.weaponsFor(g, 'Duelist', S.asc).includes(kind)) return { no: '주 공격 스킬을 이 무기로는 못 써요', g };
  const dual = !sqTwo(key) && !!sqKey(z.g.w2),
    o = { ...r.o, lv: Math.max(1, r.o.lv - D.SQ.lvOff), main: D.G.indexOf(g), weapon: kind, im: { du: dual, sh: false } },
    P = E.profile(o),
    uni = {},
    slots = [];
  for (const [k, id, name] of SQS) {
    const it = z.g[k];
    if (!it || (k === 'w2' && !dual)) continue;
    const u = sqUni(it),
      b = u ? u.b : it.b;
    if (u) uni[id] = u;
    slots.push({
      id,
      name,
      key: sqKey(it),
      base: [b, KOI?.B[b]?.[0] || b],
      mods: u ? [] : (it.x || []).flat().map(l => [l, l]),
      uni: []
    });
  }
  const at = sqStat(z),
    ally = sqAlly(),
    q = {
      ...r,
      o,
      P,
      E: slots,
      J: [],
      fx: [],
      bl: ally.length ? ally : null,
      U: { main: z.gems.map(sqSup).filter(s => s && !s.L && E.fits(g, s)).map(s => ({ s, v: 0, pct: 0 })), alt: [], lin: [] },
      S: { ...r.S, use: [] },
      F: skills.filter(x => x !== g && !sqAtk(x)).map(x => ({ g: x, sup: [], lin: [] })),
      A: { order: [], pick: () => null, hide: [] },
      at3: { str: at.a[0], dex: at.a[1], int: at.a[2], life: 0, mana: 0 },
      IM: null,
      pk: null,
      cry: null,
      gl: 0,
      nch: 0
    };
  const x = K.calc(q, { boss: S.boss, q: S.q, uni }, []);
  if (!x) return { no: '이 스킬은 아직 계산하지 못해요', g };
  const m = 1 + (D.SQ.dm / 100) * skills.length;
  return { g, a: x.a.dps * m, b: x.b.dps * m };
}
// ---- 장비 창
const SD = document.createElement('dialog');
SD.className = 'dl sqd';
SD.setAttribute('aria-label', '종자 장비');
const SC9 = document.createElement('dialog');
SC9.className = 'dl sqd';
SC9.setAttribute('aria-label', '종자 DPS 기여도');
document.body.append(SD, SC9);
const sqDps = x =>
  x.no
    ? `<b>종자 DPS</b><b class="sqn">-</b><small>${x.no}</small>`
    : `<b>종자 DPS</b><b class="sqn">검증 중</b><small>${esc(gn(x.g))} 기준. 값이 맞는지 확인하고 있어요.</small>`;
const sqHead = (t, a) =>
  `<div class="sqh"><h2>${t}</h2><button type="button" class="btn" data-sqx="1" aria-label="닫기"${a || ''}>✕</button></div>`;
function sqSet(f) {
  const z = sq();
  z.g = { ...z.g };
  z.gems = [...z.gems];
  f(z);
  S.sq = z;
  save();
  if (SD.open) sqDraw();
  if (S.tab === 'gem') gems();
}
const sqUList = k => {
  const nz = t => t.toLowerCase().replace(/\s/g, ''),
    q = nz(SQ.q),
    name = SQS.find(z => z[0] === k)[1];
  return D.U.filter(
    u =>
      !u.alt &&
      lvOk(u.l) &&
      (k[0] === 'w' ? sqMelee(sqUKey(u)) && (k === 'w1' || !sqTwo(sqUKey(u))) : u.ty === name) &&
      (!q || nz(`${u.k || ''} ${u.n} ${u.m.map(i => D.S[i].join(' ')).join(' ')}`).includes(q))
  );
};
const sqBases = k => {
  const name = SQS.find(z => z[0] === k)[1],
    L = [];
  for (const n in KOI.B) {
    const t = KOI.B[n][1];
    if (!AF.B[n] || RFX.test(n) || !/[가-힣]/.test(KOI.B[n][0]) || KOI.B[n][2] > S.lv - D.SQ.lvOff) continue;
    if (k[0] === 'w' ? sqMelee(t) && (k === 'w1' || !sqTwo(t)) && D.WB[n] : t.split('|')[0] === name) L.push(n);
  }
  return L.sort((a, b) => KOI.B[b][2] - KOI.B[a][2]);
};
// 옵션 목록: 종자 레벨에서 붙는 가장 높은 단계
const sqAffs = b =>
  affs(b)
    .map(a => {
      const t = a.t.filter(t => t[0] <= S.lv - D.SQ.lvOff).pop();
      return t && { p: a.p, x: t[1].map(midl) };
    })
    .filter(Boolean);
function sqEdit(z) {
  const k = SQ.k,
    nm = SQS.find(x => x[0] === k)[2],
    it = z.g[k],
    off = k === 'w2' && sqTwo(sqKey(z.g.w1));
  if (off) return `<h3>[ ${sqSlot(nm)} ]</h3><p class="dim">양손 무기를 들면 보조 무기를 못 껴요.</p>`;
  const cur = it
    ? `<div class="sqc"><b class="${it.u ? 'nl u' : ''}">${esc(sqName(it))}</b><button type="button" class="btn" data-sqr="1">빼기</button></div><ul class="sqm">${(it.u
        ? sqLines(it).map(l => [l])
        : it.x || []
      )
        .map(
          (l, i) =>
            `<li><span>${l.map(x => esc(koL(x))).join('<br>')}</span>${it.u ? '' : `<button type="button" class="btn" data-sqd="${i}" aria-label="빼기">✕</button>`}</li>`
        )
        .join('')}</ul>`
    : '<p class="dim">비어 있음</p>';
  const seg = `<div class="seg">${[
    ['u', '고유'],
    ['r', '희귀']
  ]
    .map(([v, t]) => `<button type="button" data-sqt="${v}" class="${SQ.t === v ? 'on' : ''}">${t}</button>`)
    .join('')}</div>`;
  let body;
  if (SQ.t === 'u')
    body = `<input type="search" data-sqq="1" value="${esc(SQ.q)}" placeholder="고유·효과 검색" aria-label="고유·효과 검색" autocomplete="off"><div class="sql">${sqUList(
      k
    )
      .map(
        u =>
          `<button type="button" class="sqo" data-squ="${esc(u.n)}"><b class="nl u">${esc(gn(u))}</b><small>${u.m.map(i => esc(jrg(T(D.S[i][1], D.S[i][0])))).join('<br>')}</small></button>`
      )
      .join('')}</div>`;
  else {
    const B = sqBases(k),
      b = it && !it.u ? it.b : '';
    body = `<label>베이스 <select data-sqb="1"><option value="">고르기</option>${B.map(n => `<option value="${esc(n)}"${n === b ? ' selected' : ''}>${esc(T(KOI.B[n][0], n))}</option>`).join('')}</select></label>`;
    if (b) {
      const A = sqAffs(b),
        have = (it.x || []).map(l => l.map(tkey).join()),
        nOf = p => A.filter(a => a.p === p && have.includes(a.x.map(tkey).join())).length;
      body += `<label>옵션 추가 <select data-sqa="1"><option value="">고르기</option>${[
        [true, '접두'],
        [false, '접미']
      ]
        .map(
          ([p, t]) =>
            `<optgroup label="${t} ${nOf(p)}/3">${A.map((a, i) => [a, i])
              .filter(([a]) => a.p === p && !have.includes(a.x.map(tkey).join()))
              .map(([a, i]) => `<option value="${i}"${nOf(p) >= 3 ? ' disabled' : ''}>${esc(a.x.map(koL).join(' / '))}</option>`)
              .join('')}</optgroup>`
        )
        .join('')}</select></label><p class="dim">수치는 종자 레벨에서 붙는 가장 높은 단계의 가운데 값이에요.</p>`;
    }
  }
  return `<h3>[ ${sqSlot(nm)} ]</h3>${cur}${seg}${body}`;
}
function sqDraw() {
  const z = sq(),
    st = sqStat(z),
    y = SD.querySelector('.sql')?.scrollTop,
    two = sqTwo(sqKey(z.g.w1)),
    row = (a, b) => `<div><span>${a}</span><b>${b}</b></div>`;
  SD.innerHTML = `${sqHead('종자 장비')}<div class="sqp">${sqDps(sqCalc(z))}</div><div class="sqg"><section class="sqs"><h3>종자 능력치</h3>${row('레벨', st.lv)}${row('힘', st.a[0])}${row('민첩', st.a[1])}${row('지능', st.a[2])}${row('화염 저항', `${st.res[0]}%`)}${row('냉기 저항', `${st.res[1]}%`)}${row('번개 저항', `${st.res[2]}%`)}${row('받는 피해', `${D.SQ.taken}% 감폭`)}</section><section class="sqe">${SQS.map(([k, , n]) => `<button type="button" class="sq-${k}${SQ.k === k ? ' on' : ''}" data-sqk="${k}"><small>${sqSlot(n)}</small>${k === 'w2' && two ? '양손 무기' : esc(sqName(z.g[k])) || '비어 있음'}</button>`).join('')}<p class="dim">목걸이, 반지, 허리띠, 주얼 칸은 없어요</p></section><section class="sqi">${sqEdit(z)}</section></div><div class="sqf"><small class="dim">장비가 주는 스킬은 종자가 쓰지 못해요.</small><button type="button" class="btn on" data-sqx="1">닫기</button></div>`;
  if (y) SD.querySelector('.sql') && (SD.querySelector('.sql').scrollTop = y);
}
async function sqOpen() {
  await loadAF();
  await loadKO();
  sqDraw();
  if (!SD.open) SD.showModal();
}
// 기여도: 하나씩 빼고 다시 계산한다
function sqConDraw() {
  const z = sq(),
    x = sqCalc(z),
    val = y =>
      x.no || y === null ? '-' : SQ.pc ? `${y.no ? '전부' : `${((x.a / y.a - 1) * 100).toFixed(1)}%`}` : fm(x.a - (y.no ? 0 : y.a)),
    col = (t, L) =>
      `<section><h3>${t}</h3>${L.map(([n, y]) => `<div><span>${n}</span><b>${val(y)}</b></div>`).join('') || '<p class="dim">없어요.</p>'}</section>`;
  const G = z.gems.map((n, i) => [
      esc(gn(sqSkill(n) || sqSup(n) || { n })),
      sqCalc({ ...z, gems: z.gems.filter((_, j) => j !== i) })
    ]),
    I = SQS.filter(([k]) => z.g[k]).map(([k, , n]) => {
      const g = { ...z.g };
      delete g[k];
      return [`${sqSlot(n)} <small>${esc(sqName(z.g[k]))}</small>`, sqCalc({ ...z, g })];
    });
  SC9.innerHTML = `${sqHead('종자 DPS 기여도')}<div class="sqp"><p><b>${SQ.pc ? '그 항목 덕분에 오른 비율이에요.' : '그 항목을 빼면 줄어드는 DPS예요.'}</b> <span class="dim">추정값, PoB와 대조 안 됨.</span></p><span class="gr"></span><div class="seg">${[
    [1, '% 증가'],
    [0, '개별 DPS']
  ]
    .map(([v, t]) => `<button type="button" data-sqpc="${v}" class="${SQ.pc === v ? 'on' : ''}">${t}</button>`)
    .join('')}</div></div><div class="sqg2">${col('종자 젬', G)}${col('종자 장비', I)}</div><div class="sqf"><span></span><button type="button" class="btn on" data-sqx="1">닫기</button></div>`;
}
for (const d of [SD, SC9])
  d.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const v = b.dataset;
    if (v.sqx) {
      d.close();
      if (S.tab === 'gem') gems();
    } else if (v.sqk) {
      SQ.k = v.sqk;
      SQ.q = '';
      const it = sq().g[SQ.k];
      SQ.t = it && !it.u ? 'r' : 'u';
      sqDraw();
    } else if (v.sqt) {
      SQ.t = v.sqt;
      sqDraw();
    } else if (v.squ)
      sqSet(z => {
        z.g[SQ.k] = { u: v.squ };
        if (SQ.k === 'w1' && sqTwo(sqKey(z.g.w1))) delete z.g.w2;
      });
    else if (v.sqr) sqSet(z => delete z.g[SQ.k]);
    else if (v.sqd !== undefined) sqSet(z => (z.g[SQ.k] = { ...z.g[SQ.k], x: z.g[SQ.k].x.filter((_, i) => i !== +v.sqd) }));
    else if (v.sqpc !== undefined) {
      SQ.pc = +v.sqpc;
      sqConDraw();
    }
  });
SD.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.sqb && t.value)
    sqSet(z => {
      z.g[SQ.k] = { b: t.value, x: [] };
      if (SQ.k === 'w1' && sqTwo(sqKey(z.g.w1))) delete z.g.w2;
    });
  else if (t.dataset.sqa && t.value !== '')
    sqSet(z => {
      const it = z.g[SQ.k];
      z.g[SQ.k] = { ...it, x: [...(it.x || []), sqAffs(it.b)[+t.value].x] };
    });
});
SD.addEventListener('input', e => {
  if (!e.target.dataset.sqq) return;
  SQ.q = e.target.value;
  sqDraw();
  const i = SD.querySelector('[data-sqq]');
  i.focus();
  i.setSelectionRange(i.value.length, i.value.length);
});
// ---- 스킬 화면: 왼쪽 '종자' 묶음과 가운데 젬 5칸
function sqCard() {
  const z = sq();
  return `<details class="gct" open><summary><b>종자</b><small></small></summary><button class="gcd${GU.sq ? ' on' : ''}" data-sqs="1"><span class="gr"><b>종자 소환</b><small>나이트 전직 스킬</small><small>레벨 ${S.lv - D.SQ.lvOff}, 종자 젬 ${z.gems.length}/${D.SQ.sockets}</small></span></button></details>`;
}
function sqPanel() {
  const z = sq(),
    have = new Set(z.gems),
    skills = D.G.filter(g => sqCan(g) && !have.has(g.n) && gemLv(g) <= S.lv),
    main = z.gems.map(sqSkill).filter(g => g && sqAtk(g)),
    sups = D.P.filter(s => !s.L && s.T > 0 && !have.has(s.n) && main.some(g => E.fits(g, s))),
    opt = (t, L) =>
      L.length
        ? `<optgroup label="${t}">${L.map(g => `<option value="${esc(g.n)}">${esc(gn(g))}</option>`)
            .sort()
            .join('')}</optgroup>`
        : '';
  const cur = main.find(g => g.n === z.m) || main[0];
  const rows = Array.from({ length: D.SQ.sockets }, (_, i) => {
    const n = z.gems[i];
    if (n) {
      const g = sqSkill(n),
        kind = !g ? '보조' : sqWarcry(g) ? '함성' : sqMark(g) ? '징표' : '공격';
      return `<li><span class="dim">${i + 1}</span><b>${esc(gn(g || sqSup(n) || { n }))} <small>${kind}</small></b>${g && sqAtk(g) && main.length > 1 ? `<button type="button" class="btn${g === cur ? ' on' : ''}" data-sqm="${esc(n)}">주 공격</button>` : ''}<button type="button" class="btn" data-sqg="${i}" aria-label="빼기">✕</button></li>`;
    }
    return i === z.gems.length
      ? `<li><span class="dim">${i + 1}</span><select data-sqn="1" aria-label="젬 넣기"><option value="">+ 젬 넣기</option>${opt('스킬젬', skills)}${opt('보조젬', sups)}</select></li>`
      : `<li class="dim"><span>${i + 1}</span>빈 칸</li>`;
  }).join('');
  return `<section class="gbx"><div class="row gbh"><h2 class="gr">종자 소환</h2><button type="button" class="btn on" data-sqo="1">종자 장비 열기</button></div></section><section class="gbx"><h3>종자 젬 ${z.gems.length}/${D.SQ.sockets}</h3><ul class="sqj">${rows}</ul><p class="dim">스킬과 보조 젬이 다섯 칸을 함께 써요. 근접 공격, 함성, 징표만 돼요.</p></section>`;
}
{
  const l0 = gLeft;
  gLeft = function () {
    let h = l0.apply(this, arguments);
    if (GM || sqWhy()) {
      GU.sq = 0;
      return h;
    }
    if (GU.sq) h = h.replace(/class="gcd on"/g, 'class="gcd"').replace(/aria-pressed="true"/g, 'aria-pressed="false"');
    const i = h.indexOf('</details>');
    return h.slice(0, i + 10) + sqCard() + h.slice(i + 10);
  };
  const m0 = gMid;
  gMid = function () {
    return GU.sq ? sqPanel() : m0.apply(this, arguments);
  };
}
{
  const g1 = gems;
  gems = function () {
    const v = g1.apply(this, arguments);
    if (GU.sq && !sqWhy() && $('gCm'))
      $('gCm').innerHTML = '<h3 class="gr">[ 종자 ] 안내</h3><p class="dim">무기를 끼워야 공격해요. 서로 다른 스킬을 쓸수록 피해가 늘어요.</p>';
    return v;
  };
}
$('t-gem').addEventListener(
  'click',
  e => {
    const b = e.target.closest('button');
    if (!b) return;
    const v = b.dataset;
    if (v.sqs) {
      GU.sq = 1;
      loadKO().then(gems);
    } else if (v.sqo) sqOpen();
    else if (v.sqm) sqSet(z => (z.m = v.sqm));
    else if (v.sqg !== undefined) sqSet(z => z.gems.splice(+v.sqg, 1));
  },
  true
);
// 다른 스킬을 누르면 원래 화면으로 돌아간다. 화면을 다시 그리기 전에 꺼야 해서 document에서 먼저 받는다
document.addEventListener(
  'click',
  e => {
    if (e.target.closest('#t-gem [data-gs], #t-gem [data-gmp]')) GU.sq = 0;
  },
  true
);
$('t-gem').addEventListener('change', e => {
  if (e.target.dataset.sqn && e.target.value) sqSet(z => z.gems.push(e.target.value));
});
// ---- 장비 화면의 단추와 DPS 분석의 종자 DPS 칸
{
  const g0 = gear;
  gear = function () {
    const v = g0.apply(this, arguments),
      row = $('t-gear').querySelector('.gn-r');
    if (row && !GM) {
      const w = sqWhy();
      row.insertAdjacentHTML(
        'beforeend',
        `<span title="${esc(w)}"><button type="button" class="btn${w ? '' : ' on'}" data-sqo="1"${w ? ' disabled' : ''}>종자 장비</button></span>`
      );
    }
    return v;
  };
  const d0 = dps0;
  dps0 = function () {
    const v = d0.apply(this, arguments),
      box = document.querySelector('.dp-l .dp-s');
    if (!GM && box && !box.querySelector('.sqx') && !sqWhy()) {
      const x = sqCalc(),
        h = box.querySelector('h4');
      const html = `<div class="sqx"><h4>종자 DPS</h4>${
        x.no
          ? `<p class="dim">${x.no}.</p>`
          : `<div class="zrdp"><b>검증 중</b></div><p class="dim">${esc(gn(x.g))} 기준. 값이 맞는지 확인하고 있어요.</p>`
      }</div>`;
      h ? h.insertAdjacentHTML('beforebegin', html) : box.insertAdjacentHTML('beforeend', html);
    }
    return v;
  };
}
document.addEventListener('click', async e => {
  if (e.target.closest('#t-gear [data-sqo]')) sqOpen();
  else if (e.target.closest('[data-sqc]')) {
    await loadKO();
    sqConDraw();
    SC9.showModal();
  }
});
// QR 코드(바이트 모드, 오류 정정 M, 버전 1~10)를 검은 칸 배열로 만든다. 표의 숫자는 QR 규격 값
function qrMake(str) {
  const data = [...new TextEncoder().encode(str)],
    TOT = [26, 44, 70, 100, 134, 172, 196, 242, 292, 346],
    ECC = [10, 16, 26, 18, 24, 16, 18, 22, 22, 26],
    BLK = [1, 1, 1, 2, 2, 4, 4, 4, 5, 5],
    ALN = [[], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
  const v = TOT.findIndex((t, i) => (t - ECC[i] * BLK[i]) * 8 >= 4 + (i < 9 ? 8 : 16) + data.length * 8) + 1;
  if (!v) return null;
  const cap = TOT[v - 1] - ECC[v - 1] * BLK[v - 1],
    bits = [],
    put = (x, n) => {
      for (let i = n - 1; i >= 0; i--) bits.push((x >> i) & 1);
    };
  put(4, 4);
  put(data.length, v < 10 ? 8 : 16);
  data.forEach(b => put(b, 8));
  put(0, Math.min(4, cap * 8 - bits.length));
  while (bits.length % 8) bits.push(0);
  const cw = [];
  for (let i = 0; i < bits.length; i += 8) cw.push(parseInt(bits.slice(i, i + 8).join(''), 2));
  for (let p = 0; cw.length < cap; p ^= 1) cw.push(p ? 17 : 236);
  const mul = (a, b) => {
    let r = 0;
    for (let i = 7; i >= 0; i--) r = (r << 1) ^ ((r >> 7) * 285) ^ (((b >> i) & 1) * a);
    return r;
  };
  let gen = [1];
  for (let i = 0, root = 1; i < ECC[v - 1]; i++, root = mul(root, 2)) {
    const next = [...gen, 0];
    gen.forEach((g, j) => (next[j + 1] ^= mul(g, root)));
    gen = next;
  }
  const blocks = [],
    n = BLK[v - 1],
    short = Math.floor(cap / n);
  for (let b = 0, at = 0; b < n; b++) {
    const d = cw.slice(at, (at += short + (b >= n - (cap % n) ? 1 : 0))),
      r = [...d, ...Array(ECC[v - 1]).fill(0)];
    for (let i = 0; i < d.length; i++) {
      const f = r[i];
      gen.forEach((g, j) => (r[i + j] ^= mul(g, f)));
    }
    blocks.push([d, r.slice(d.length)]);
  }
  const all = [];
  for (let i = 0; i <= short; i++) blocks.forEach(([d]) => i < d.length && all.push(d[i]));
  for (let i = 0; i < ECC[v - 1]; i++) blocks.forEach(([, e]) => all.push(e[i]));
  const size = 17 + 4 * v,
    m = Array.from({ length: size }, () => Array(size).fill(null)),
    set = (r, c, on) => (m[r][c] = on ? 1 : 0);
  for (const [r0, c0] of [[0, 0], [0, size - 7], [size - 7, 0]])
    for (let r = -1; r <= 7; r++)
      for (let c = -1; c <= 7; c++) {
        const y = r0 + r,
          x = c0 + c,
          d = Math.max(Math.abs(r - 3), Math.abs(c - 3));
        if (y >= 0 && x >= 0 && y < size && x < size) set(y, x, d !== 2 && d !== 4);
      }
  for (const y of ALN[v - 1])
    for (const x of ALN[v - 1])
      if (m[y][x] === null)
        for (let r = -2; r <= 2; r++) for (let c = -2; c <= 2; c++) set(y + r, x + c, Math.max(Math.abs(r), Math.abs(c)) !== 1);
  for (let i = 8; i < size - 8; i++) {
    set(6, i, i % 2 === 0);
    set(i, 6, i % 2 === 0);
  }
  const bch = (x, poly, len) => {
    let r = x << len;
    for (let i = 31 - Math.clz32(r); i >= len; i--) if ((r >> i) & 1) r ^= poly << (i - len);
    return (x << len) | r;
  };
  const fmt = bch(0, 1335, 10) ^ 21522;
  for (let i = 0; i < 15; i++) {
    const on = (fmt >> i) & 1;
    set(i < 6 ? i : i < 8 ? i + 1 : size - 15 + i, 8, on);
    set(8, i < 8 ? size - 1 - i : i < 9 ? 7 : 14 - i, on);
  }
  set(size - 8, 8, 1);
  if (v > 6)
    for (let i = 0, x = bch(v, 7973, 12); i < 18; i++) {
      set(Math.floor(i / 3), size - 11 + (i % 3), (x >> i) & 1);
      set(size - 11 + (i % 3), Math.floor(i / 3), (x >> i) & 1);
    }
  let k = 0;
  for (let right = size - 1, up = true; right > 0; right -= 2, up = !up) {
    if (right === 6) right--;
    for (let i = 0; i < size; i++)
      for (const c of [right, right - 1]) {
        const r = up ? size - 1 - i : i;
        if (m[r][c] !== null) continue;
        const bit = k < all.length * 8 ? (all[k >> 3] >> (7 - (k & 7))) & 1 : 0;
        k++;
        set(r, c, bit ^ ((r + c) % 2 === 0));
      }
  }
  return m;
}
// 흰 여백 4칸을 둔 SVG로 그린다
function qrSvg(str, label) {
  const m = qrMake(str);
  if (!m) return '';
  const d = m.map((row, y) => row.map((on, x) => (on ? `M${x + 4} ${y + 4}h1v1h-1z` : '')).join('')).join('');
  return `<svg class="au-qr" viewBox="0 0 ${m.length + 8} ${m.length + 8}" role="img" aria-label="${label}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
}
const auD = document.createElement('dialog');
auD.id = 'aud';
auD.className = 'dl au';
auD.setAttribute('aria-labelledby', 'auh');
document.body.append(auD);
const auForm = {};
let auUser = null,
  auCfg = {},
  auReg = null;
let auApi = async (path, body) => {
  const res = await fetch('/api/' + path, body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : {});
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.code || 'server_error');
  return data;
};
const auMsg = {
  bad_login: '아이디 또는 인증번호가 맞지 않습니다',
  bad_code: '인증번호가 맞지 않습니다',
  code_required: '인증번호가 필요합니다',
  code_used: '이미 사용한 번호입니다. 다음 번호를 기다려 주십시오',
  locked: '여러 번 틀려 잠겼습니다. 잠시 뒤에 다시 시도해 주십시오',
  id_taken: '이미 사용 중인 아이디입니다',
  nickname_taken: '사용할 수 없는 닉네임입니다',
  pc_only: '가입은 PC에서만 할 수 있습니다',
  signup_limited: '이 네트워크에서는 당분간 다시 가입할 수 없습니다',
  invalid: '입력한 내용을 확인해 주십시오',
  login_required: '로그인이 필요합니다',
  forbidden: '권한이 없습니다',
  banned: '작성이 차단된 계정입니다',
  not_found: '삭제되었거나 없는 글입니다',
  too_fast: '잠시 뒤에 다시 써 주십시오',
  nick_long: '닉네임은 한글 10자, 영문 15자까지입니다',
  captcha: '자동 입력 확인에 실패했습니다. 다시 확인해 주십시오',
  already_reported: '이미 신고했습니다'
};
// 닉네임 길이는 영문·숫자·_를 1, 그 밖의 글자를 1.5로 센다
const AU_NICK_MAX = 15,
  AU_NICK_WIDE = 1.5,
  auNickLen = s => [...s].reduce((n, c) => n + (c.charCodeAt(0) < 128 ? 1 : AU_NICK_WIDE), 0);
const auErr = e => {
  const p = auD.querySelector('.au-e');
  if (p) p.textContent = auMsg[e.message] || '서버에 연결하지 못했습니다. 잠시 뒤에 다시 시도해 주십시오';
};
// 상단 오른쪽: 로그인 전에는 로그인 버튼, 로그인 뒤에는 닉네임과 로그아웃
function auTop() {
  $('usr').hidden = false;
  $('usr').onclick = e => e.target.id === 'auad' && adOpen();
  $('usr').innerHTML = auUser
    ? `<div class="usr-card${auUser.isAdmin && auCfg.adminPanel ? ' ad3' : ''}"><b title="${esc(auUser.nickname)}">${esc(auUser.nickname)}</b><button type="button" class="btn" id="aum">내정보<i class="usr-new" title="새 소식이 있습니다" hidden>!</i></button>${auUser.isAdmin && auCfg.adminPanel ? '<button type="button" class="btn" id="auad">서버 관리</button>' : ''}<button type="button" class="btn" id="auo">로그아웃</button></div>`
    : '<button type="button" class="btn on" id="aui">로그인</button>';
  auFit();
  auNews();
}
// 긴 닉네임은 칸 폭을 재서 다 들어갈 만큼만 글씨를 줄인다
function auFit() {
  const b = $('usr').querySelector('b');
  if (!b) return;
  b.style.fontSize = '';
  if (!b.clientWidth || b.scrollWidth <= b.clientWidth) return;
  const c = window.getComputedStyle(b),
    pad = parseFloat(c.paddingLeft) + parseFloat(c.paddingRight);
  // 여백은 글씨와 함께 줄지 않으므로 빼고 비율을 구한다. 1px은 반올림 몫
  b.style.fontSize = `${Math.floor(((parseFloat(c.fontSize) * (b.clientWidth - pad - 1)) / (b.scrollWidth - pad)) * 10) / 10}px`;
}
// 내 앞으로 온 새 소식이 있으면 내정보에 표시한다. 서버가 news를 줄 때만 묻는다
let auUnread = 0;
async function auNews(ask) {
  if (!auUser || !auCfg.news) return;
  if (ask !== false) {
    try {
      auUnread = (await auApi('me/news')).unread;
    } catch (e) {
      return;
    }
  }
  const m = $('usr').querySelector('.usr-new');
  if (m) m.hidden = !auUnread;
}
window.addEventListener('resize', auFit);
document.fonts?.ready.then(auFit);
const auCodeIn = '<label for="au-code">인증 앱 6자리</label><input id="au-code" name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]{6}" placeholder="000000" required>';
const auHead = t => `<div class="au-h"><h2 id="auh">${t}</h2><button type="button" class="btn" data-aux="1" aria-label="닫기">✕</button></div>`;
// 가입한 브라우저에 끝나는 시각을 적어 두고, 그때까지는 가입 창을 열지 않는다
function auJoined(set) {
  try {
    if (set && auCfg.signupBlockSeconds) localStorage.setItem('poe2joined', Date.now() + auCfg.signupBlockSeconds * 1000);
    return Date.now() < +localStorage.getItem('poe2joined');
  } catch (e) {
    return false;
  }
}
// 창의 한 단계를 그린다. 닫기 확인에 쓰는 표시는 단계가 바뀔 때 지운다
function auShow(html, wide) {
  auD.classList.toggle('au-w', !!wide);
  auD.innerHTML = html;
  if (!auD.open) auD.showModal();
  auD.querySelector('input:not([type="checkbox"]),button.on')?.focus();
}
function auLogin() {
  lvDirty.delete(auD);
  auShow(`${auHead('로그인')}<form data-au="login"><label for="au-id">아이디</label><input id="au-id" name="loginId" autocomplete="username" required>${auCodeIn}<p class="au-e" role="alert"></p><button class="btn on au-go">로그인</button></form><button type="button" class="lk" data-au="join">가입하기</button>`);
}
function auJoin() {
  const c = auCfg,
    len = (a, b) => (a && b ? ` minlength="${a}" maxlength="${b}"` : '');
  auShow(`${auHead('가입 1/2')}<form data-au="agree"><label for="au-id">아이디</label><input id="au-id" name="loginId"${len(c.loginIdMin, c.loginIdMax)} pattern="[A-Za-z0-9_]+" autocomplete="off" required><small>${c.loginIdMin ? `${c.loginIdMin}~${c.loginIdMax}자, ` : ''}<span>영문, 숫자, _</span></small><label for="au-nick">닉네임 (글에 표시됩니다)</label><input id="au-nick" name="nickname"${len(c.nicknameMin, AU_NICK_MAX)} autocomplete="off" required><small><span>한글 10자, 영문 15자까지</span>, <span>글자, 숫자, _ (공백 불가)</span></small><label class="au-ck"><input type="checkbox" name="age" required> <span>만 14세 이상입니다</span></label><label class="au-ck"><input type="checkbox" name="terms" required> <span>이용약관과 개인정보 처리방침에 동의합니다</span></label><p class="au-e" role="alert"></p><button class="btn on au-go">QR 생성</button></form>`);
  for (const [k, v] of Object.entries(auForm)) {
    const i = auD.querySelector(`[name="${k}"]`);
    if (i) i[i.type === 'checkbox' ? 'checked' : 'value'] = v;
  }
}
function auAgree() {
  auShow(
    `<h2 id="auh">가입 전에 확인해 주십시오</h2><h3>받지 않는 항목</h3><p>이메일 · 이름 · 생년월일 · 주소 · 전화번호 · 비밀번호 · 하드웨어 정보</p><h3>저장하는 항목</h3><p>계정: 아이디 · 닉네임 · 인증 비밀값(암호화) · 가입일 · 차단 여부</p><p>작성한 것: 글 · 빌드 코드 · 댓글 · 문의와 답장 · 작성·수정 시각</p><p>운영: 신고 기록 · 경고 횟수 · 운영자 쪽지 (탈퇴하면 삭제)</p><p>삭제한 글·댓글: 분쟁 대응과 법령에 따른 수사 협조를 위해 최대 3개월 보관</p><p>보안: 로그인 상태 · 로그인 실패 횟수와 잠금 시각 · 마지막으로 쓴 인증번호의 시간 구간</p><p>가입 IP를 변환한 값 (중복 가입 방지용, 1주일 뒤 삭제)</p><p>탈퇴하면 아이디와 닉네임만 재사용할 수 없게 저장됩니다.</p><h3>꼭 알아 두십시오</h3><p class="au-warn">아이디를 잊거나 휴대폰 분실·파손으로 인하여 인증할 수 없으면 계정을 영구히 되찾을 수 없습니다.</p><p class="au-warn">이 경우 작성한 글은 남고 본인이 지울 수 없습니다.</p><p>가입하면 1주일 동안 다시 가입할 수 없습니다.</p><p class="au-e" role="alert"></p><div class="au-b"><button type="button" class="btn" data-au="back">동의 안 함</button><button type="button" class="btn on" data-au="start">동의하고 QR 생성</button></div>`,
    true
  );
}
function auQr() {
  auShow(`${auHead('가입 2/2')}<p>Google Authenticator 같은 인증 앱으로 QR을 찍어 주십시오. 캡처하거나 남에게 보내지 마십시오.</p>${qrSvg(auReg.otpauthUri, '인증 앱 등록 QR')}<form data-au="verify">${auCodeIn}<p><span>QR을 못 찍으면 직접 입력:</span> <code>${auReg.secret.match(/.{1,4}/g).join(' ')}</code></p><p class="au-e" role="alert"></p><button class="btn on au-go">가입 완료</button></form>`);
  lvDirty.add(auD);
}
function auDone() {
  lvDirty.delete(auD);
  auShow(`${auHead('가입이 끝났습니다')}<p><b>${esc(auUser.nickname)}</b> <span>님, 환영합니다. 지금 로그인된 상태입니다.</span></p><label>내 아이디</label><p><code class="au-id">${esc(auForm.loginId)}</code></p><p class="au-warn">아이디는 다시 찾을 수 없으니 적어 두십시오.</p><button type="button" class="btn on au-go" data-aux="1">확인</button>`);
}
auD.addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target,
    step = f.dataset.au,
    d = Object.fromEntries(new FormData(f)),
    b = f.querySelector('.au-go');
  if (step === 'agree') {
    Object.assign(auForm, { loginId: d.loginId.trim(), nickname: d.nickname.trim(), age: true, terms: true });
    if (auNickLen(auForm.nickname) > AU_NICK_MAX) return auErr(new Error('nick_long'));
    return auAgree();
  }
  b.disabled = true;
  try {
    if (step === 'login') {
      auUser = (await auApi('auth/login', { loginId: d.loginId.trim(), code: d.code })).user;
      lvDirty.delete(auD);
      auD.close();
    } else {
      auUser = (await auApi('auth/signup/verify', { token: auReg.token, code: d.code })).user;
      auReg = null;
      auJoined(true);
      auDone();
    }
    auTop();
    if (bdOn && !bdTyped) bdDraw();
  } catch (err) {
    auErr(err);
    b.disabled = false;
  }
});
auD.addEventListener('click', async e => {
  if (e.target.closest('[data-aux]')) return auD.close();
  const b = e.target.closest('button[data-au]'),
    k = b?.dataset.au;
  if (k === 'join') {
    if (auJoined()) return auErr(new Error('signup_limited'));
    lvDirty.delete(auD);
    auJoin();
  } else if (k === 'back') auJoin();
  else if (k === 'start') {
    b.disabled = true;
    try {
      auReg = await auApi('auth/signup/start', { loginId: auForm.loginId, nickname: auForm.nickname, agreeAge14: true, agreeTerms: true, agreeNotice: true });
      auQr();
    } catch (err) {
      auJoin();
      auErr(err);
    }
  }
});
auD.addEventListener('close', () => {
  auD.innerHTML = '';
  auReg = null;
  for (const k of Object.keys(auForm)) delete auForm[k];
});
async function auOut() {
  try {
    await auApi('logout', {});
    auUser = null;
    auTop();
    if (bdOn) bdGo({ board: bdV.board });
  } catch (err) {}
}
$('usr').addEventListener('click', e => {
  if (e.target.id === 'aui') auLogin();
  else if (e.target.id === 'auo') auOut();
  else if (e.target.id === 'aum') bdMe();
});
// 서버가 있을 때만 상단에 로그인 자리를 보여 준다. 규칙 값(/api/config)은 서버에 있으면 쓴다
(async () => {
  try {
    auUser = (await auApi('me')).user;
  } catch (e) {
    return;
  }
  auTop();
  try {
    auCfg = await auApi('config');
  } catch (e) {}
  auTop();
  if (bdOn && !bdTyped) bdDraw();
})();
// ---- 가이드 코드 → 구간을 모두 담은 PoB 코드 하나 (PoB의 Loadouts)
function gyMergePob(xml, names) {
  const P = xml.map(x => new DOMParser().parseFromString(x, 'application/xml')),
    base = P[P.length - 1],
    root = base.documentElement,
    one = (d, t) => d.documentElement.getElementsByTagName(t)[0],
    empty = e => {
      while (e.firstChild) e.firstChild.remove();
      return e;
    };
  const src = P.map(d => d.cloneNode(true)),
    S0 = empty(one(base, 'Skills')),
    I0 = empty(one(base, 'Items')),
    T0 = empty(one(base, 'Tree'));
  let C0 = one(base, 'Config'),
    n = 0;
  if (!C0 && src.some(d => one(d, 'Config'))) C0 = root.insertBefore(base.createElement('Config'), one(base, 'Notes'));
  if (C0) empty(C0);
  src.forEach((d, i) => {
    const id = String(i + 1),
      tag = (e, k) => {
        const q = base.importNode(e, true);
        if (k !== 'Spec') q.setAttribute('id', id);
        q.setAttribute('title', names[i]);
        return q;
      },
      map = {};
    for (const it of [...one(d, 'Items').children].filter(e => e.tagName === 'Item')) {
      const q = base.importNode(it, true);
      map[it.getAttribute('id')] = String(++n);
      q.setAttribute('id', String(n));
      I0.append(q);
    }
    const set = tag(one(d, 'ItemSet'), 'ItemSet'),
      sp = tag(one(d, 'Spec'), 'Spec'),
      cf = one(d, 'ConfigSet');
    for (const e of [...set.getElementsByTagName('Slot'), ...sp.getElementsByTagName('Socket')])
      if (map[e.getAttribute('itemId')]) e.setAttribute('itemId', map[e.getAttribute('itemId')]);
    I0.append(set);
    T0.append(sp);
    S0.append(tag(one(d, 'SkillSet'), 'SkillSet'));
    if (C0) {
      const c = cf ? tag(cf, 'ConfigSet') : base.createElement('ConfigSet');
      c.setAttribute('id', id);
      c.setAttribute('title', names[i]);
      C0.append(c);
    }
  });
  const last = String(src.length);
  T0.setAttribute('activeSpec', last);
  S0.setAttribute('activeSkillSet', last);
  I0.setAttribute('activeItemSet', last);
  if (C0) C0.setAttribute('activeConfigSet', last);
  return '<?xml version="1.0" encoding="UTF-8"?>\n' + new XMLSerializer().serializeToString(root);
}
// 가이드를 잠깐 화면에 올려 구간마다 XML을 만들고, 끝나면 보던 상태와 저장값을 그대로 되돌린다
let gyCv = null,
  gyInfo = null; // 마지막 구간의 직업·전직·스킬·DPS (빌드 소개 카드)
// step(끝난 구간 수, 전체 구간 수): 진행 표시용
function gyToPob(code, step) {
  return (gyCv ||= gyConvertPob(code, step).finally(() => (gyCv = null)));
}
async function gyConvertPob(code, step = () => {}) {
  const g = await gyDec(code),
    sg = g.sg.filter(s => s.st);
  if (!sg.length) throw new Error('no_build');
  if (GM) gyFlush();
  gyLoad();
  const keys = ['poe2gen', 'poe2guide2'],
    store = keys.map(k => localStorage.getItem(k)),
    was = { S: JSON.stringify(S), IM, PK, HS, RB, GM, gyL, gyI, gyQ, gyV, gyE, gyP0 };
  const xml = [];
  try {
    await loadUR();
    GM = 1;
    gyL = [g];
    gyI = 0;
    gyV = 1;
    gyE = 0;
    step(0, sg.length);
    for (const s of sg) {
      gyQ = g.sg.indexOf(s);
      await gyState(gyRaw(g, s.st));
      r.ch = chPob();
      xml.push(w3Nat((a, b) => pobXML(D, r, E, nodes, WU, a, b, ttPob())));
      step(xml.length, sg.length);
      gyInfo = { c: D.C[S.cls].n, a: S.asc, k: r.P.g.n, d: hX()?.a.dps || 0 };
    }
  } finally {
    clearTimeout(gyTm);
    gyTm = 0;
    ({ GM, gyL, gyI, gyQ, gyV, gyE, gyP0 } = was);
    const q = JSON.parse(was.S);
    IM = was.IM;
    PK = was.PK;
    Object.assign(S, { pob: q.pob, p0: q.p0 });
    await gyState(q);
    HS = was.HS;
    RB = was.RB;
    keys.forEach((k, i) => (store[i] === null ? localStorage.removeItem(k) : localStorage.setItem(k, store[i])));
    tabs();
  }
  return pobCode(
    xml.length < 2 ? xml[0] : gyMergePob(xml, sg.map((s, i) => `${i + 1}. Lv ${s.f}-${s.t}`))
  );
}
// 누른 직후에 복사를 걸어 두고 내용은 변환이 끝나면 채운다 (오래 걸려도 복사가 막히지 않는다)
async function gyCopyPob(code, say2) {
  const p = gyToPob(code);
  try {
    await navigator.clipboard.write([new ClipboardItem({ 'text/plain': p.then(t => new Blob([t], { type: 'text/plain' })) })]);
    say2();
  } catch (e) {
    await copy(await p, 'PoB 코드가 복사되었습니다. PoB의 Import/Export Build 칸에 붙여 넣으십시오.');
  }
}
// ---- 게시판·문의·내정보. 남이 쓴 글자는 모두 esc로 막고 넣는다
const BD_MENU = [
  ['cm', '커뮤니티', [['notice', '공지사항'], ['free', '자유게시판'], ['build', '빌드 소개'], ['qna', '빌드 Q&A']]],
  ['sp', '지원', [['bug', '버그 제보'], ['msg', '문의하기']]]
];
// 빌드 공지는 묶음 밖 맨 위의 단독 메뉴다
const BD_NAME = Object.fromEntries([['build_notice', '공지사항'], ...BD_MENU.flatMap(g => g[2])]),
  // 빌드 태그를 쓰는 게시판: 1이면 꼭 골라야 한다. 서버가 /api/config에 buildTag를 줄 때만 켠다
  BD_TAG = { free: 0, qna: 1 },
  BD_ST = { received: '접수', checking: '확인 중', working: '작업 중', fixed: '완료' };
const bdEl = document.createElement('section'),
  bdD = document.createElement('dialog'),
  bdOpen = { cm: 0, sp: 0 };
let bdOn = 0,
  bdV = null,
  bdTyped = 0,
  bdSeq = 0;
const BD_LC = new Map();
bdEl.id = 'bd';
bdEl.hidden = true;
$('main').append(bdEl);
bdD.className = 'dl au';
document.body.append(bdD);

async function bdApi(path, method, body) {
  const res = await fetch('/api/' + path, method ? { method, headers: { 'content-type': 'application/json' }, body: JSON.stringify(body || {}) } : {});
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.code || 'server_error');
  return data;
}
const bdWhy = e =>
  e.message === 'banned' && auUser?.bannedUntil ? `${bdDate(auUser.bannedUntil, 1)}까지 이용이 제한되었습니다` : auMsg[e.message] || '서버에 연결하지 못했습니다. 잠시 뒤에 다시 시도해 주십시오';
// 오늘 글은 시각, 올해 글은 월-일, 그 전은 연-월-일
function bdDate(iso, full) {
  const d = new Date(iso),
    p = n => String(n).padStart(2, '0'),
    day = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`,
    hm = `${p(d.getHours())}:${p(d.getMinutes())}`,
    now = new Date();
  if (full) return `${day} ${hm}`;
  if (d.toDateString() === now.toDateString()) return hm;
  return d.getFullYear() === now.getFullYear() ? day.slice(5) : day;
}
const bdWho = a => (a?.id ? esc(a.nickname) : '<span>탈퇴한 사용자</span>');
// 목록 칸의 날짜: 날짜와 시각을 두 줄로 나눠 보여 준다
function bdDateCell(iso) {
  const d = new Date(iso),
    p = n => String(n).padStart(2, '0');
  return `<span class="dt">${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}</span><span class="tm">${p(d.getHours())}:${p(d.getMinutes())}</span>`;
}

function bdMenu() {
  const box = $('tabs');
  box.querySelectorAll('.bd-ng').forEach(n => n.remove());
  for (const [k, name, items] of BD_MENU) {
    const cur = bdOn && items.some(i => i[0] === bdV.board),
      open = bdOpen[k],
      n = document.createElement('div');
    n.className = 'ng bd-ng' + (open ? '' : ' cl');
    n.setAttribute('role', 'presentation');
    n.innerHTML =
      `<button type="button" class="tgp${cur ? ' cur' : ''}" data-bdg="${k}" aria-expanded="${!!open}"><span>${name}</span><i class="mw"></i><i class="ch" aria-hidden="true"></i></button>` +
      items.map(([i, t]) => `<button type="button" role="tab" data-bd="${i}" aria-selected="${!!bdOn && bdV.board === i}">${t}</button>`).join('');
    // 커뮤니티는 도움말 위, 지원은 맨 아래
    box.insertBefore(n, (k === 'cm' && $('m-help')?.parentNode) || null);
  }
  box.insertAdjacentHTML('afterbegin', `<button type="button" role="tab" class="solo bd-ng" data-bd="build_notice" aria-selected="${!!bdOn && bdV.board === 'build_notice'}">${BD_NAME.build_notice}</button>`);
  if (bdOn) box.querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-selected', 'false'));
}
// 쓰던 내용이 있으면 화면을 옮기기 전에 묻는다
function bdLeave() {
  if (bdTyped && !window.confirm('화면을 옮기면 입력한 내용이 사라집니다. 옮길까요?')) return false;
  bdTyped = 0;
  return true;
}
function bdClose() {
  bdOn = 0;
  bdSeq++;
  mgL = '';
  bdEl.hidden = true;
  bdEl.innerHTML = '';
  bdEl.inert = false;
  $('main').classList.remove('bdm');
  bdMenu();
  if (/^#b=/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search);
}
// 새로고침하면 주소에 적힌 게시판으로 돌아온다
function bdBoot() {
  const h = new URLSearchParams(location.hash.slice(1)),
    board = h.get('b');
  if (BD_NAME[board]) bdGo({ board, id: +h.get('id') || undefined, page: +h.get('p') || undefined });
  // 첫 페이지에서 들어오면 맨 위 공지사항을 연다. 패치 노트로 온 때는 그대로 둔다
  else if (fromHome && S.tab !== 'news') bdGo({ board: 'build_notice' });
}
function bdGo(v) {
  // 게시판을 새로 열 때만 그 묶음을 펼친다. 그 뒤에는 누르는 대로 접고 편다
  if (!bdOn || v.board !== bdV.board) for (const [k, , items] of BD_MENU) bdOpen[k] = items.some(i => i[0] === v.board) ? 1 : 0;
  // 게시판을 열면 빌드 쪽 묶음은 접는다
  if (!bdOn || v.board !== bdV.board) {
    MG = {};
    mgL = mgOf(curT());
    mgS();
    mgUp();
  }
  bdOn = 1;
  bdV = v;
  bdTyped = 0;
  bdEl.hidden = false;
  history.replaceState(null, '', `${location.pathname}${location.search}#b=${v.board}${v.id && !v.form ? `&id=${v.id}` : ''}${v.page > 1 ? `&p=${v.page}` : ''}`);
  $('main').classList.add('bdm');
  bdMenu();
  auNews();
  return bdDraw();
}
const bdCode = '<label class="bd-cd"><span>인증 앱 6자리</span><input name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]{6}" placeholder="000000" required></label>';
const bdLoginBox = () => '<div class="bd-card bd-need"><b>로그인이 필요합니다</b><p class="dim">읽기는 로그인 없이, 쓰기는 로그인 후에 할 수 있습니다</p><button type="button" class="btn on" data-act="login">로그인</button></div>';
const bdPager = (page, count) =>
  count > 1
    ? `<div class="bd-pg">${Array.from({ length: count }, (_, i) => i + 1)
        .filter(n => n === 1 || n === count || Math.abs(n - page) < 5)
        .map(n => `<button type="button" class="btn${n === page ? ' on' : ''}" data-page="${n}">${n}</button>`)
        .join('')}</div>`
    : '';
const bdStatus = s => (BD_ST[s] ? `<i class="bd-st ${s}">${BD_ST[s]}</i>` : '');

async function bdDraw() {
  const seq = ++bdSeq,
    v = bdV,
    put = html => {
      if (seq !== bdSeq) return;
      bdEl.inert = false;
      bdEl.innerHTML = `<div class="bd-w">${html}</div>`;
    };
  // 새 화면을 받을 때까지 이전 화면을 두되 누를 수는 없게 한다
  bdEl.inert = true;
  try {
    if (v.board === 'msg') await bdMsg(v, put);
    else if (v.form) await bdForm(v, put);
    else if (v.id) await bdPost(v, put);
    else await bdList(v, put);
  } catch (e) {
    put(e.message === 'login_required' ? bdLoginBox() : `<p class="au-e">${bdWhy(e)}</p><button type="button" class="btn" data-act="list">목록</button>`);
  }
}
const bdBand = (name, extra, write) => `<div class="bd-h bd-bar"><h2>${name}</h2>${extra || ''}<span class="r">${write}</span></div>`,
  bdWrite = board =>
    (board === 'notice' || board === 'build_notice') && !auUser?.isAdmin ? '' : `<button type="button" class="btn on" data-act="new">${board === 'bug' ? '제보하기' : '글쓰기'}</button>`,
  bdNotice = board => board === 'notice' || board === 'build_notice',
  bdPublic = board => (board === 'bug' ? '<span class="dim">모두에게 공개됩니다</span>' : ''),
  bdQuery = v => (v.q ? `&q=${encodeURIComponent(v.q)}&by=${v.by}` : ''),
  bdSearch = v =>
    `<span class="bd-sr"><select data-find data-by aria-label="검색 대상">${[['title', '제목'], ['body', '내용'], ['who', '작성자']].map(([k, t]) => `<option value="${k}"${v.by === k ? ' selected' : ''}>${t}</option>`).join('')}</select><input type="search" data-find data-q maxlength="15" placeholder="검색어" aria-label="검색어" value="${esc(v.q || '')}"></span>`,
  bdChip = (key, text, on) => `<button type="button" class="btn${on ? ' on' : ''}" data-cls="${key}">${text}</button>`,
  // 댓글이 하나라도 있으면 답변이 달린 질문으로 본다
  bdAnswer = n => `<i class="bd-st${n ? ' fixed' : ' checking'}">${n ? '답변 완료' : '답변 대기'}</i>`,
  bdSkill = n => {
    const g = D.G.find(x => x.n === n);
    return g ? gn(g) : n;
  },
  bdKind = x => (x ? `${esc(cn(x.c))} · ${esc(cn(x.a))} · ${esc(bdSkill(x.k))}` : '직업 · 전직 · 스킬');
// 받은 목록은 기억해 두고 먼저 보여 준 뒤, 새로 받은 것이 다르면 바꾼다
async function bdList(v, put) {
  const path = `posts?board=${v.board}&page=${v.page || 1}${bdQuery(v)}`,
    old = BD_LC.get(path);
  if (old) bdRows(v, JSON.parse(old), put);
  const r = await bdApi(path),
    now = JSON.stringify(r);
  if (now === old) return;
  BD_LC.set(path, now);
  bdRows(v, r, put);
}
function bdRows(v, r, put) {
  const write = bdWrite(v.board),
    qna = v.board === 'qna';
  if (v.board === 'build') return bdCards(v, r, write, put);
  const row = p =>
    `<tr${p.pinned ? ' class="pin"' : ''} data-row data-who="${esc(p.author?.nickname || '')}" data-cls="${qna ? (p.commentCount ? 'done' : 'wait') : ''}"><td class="n">${p.pinned ? '<i class="bd-badge">고정</i>' : (p.no ?? p.id)}</td>${qna ? `<td class="c-st">${bdAnswer(p.commentCount)}</td>` : ''}<td>${bdStatus(p.status)}<button type="button" class="t" data-post="${p.id}">${esc(p.title)}</button>${p.commentCount ? `<b>[${p.commentCount}]</b>` : ''}</td>${qna ? `<td class="c-tg">${p.tag?.id ? `<button type="button" data-tag="${p.tag.id}">${esc(p.tag.title)}</button>` : '-'}</td>` : ''}<td class="s">${bdWho(p.author)}</td><td class="d">${bdDateCell(p.createdAt)}</td><td class="v">${p.views ?? 0}<td class="v">${p.likes ?? 0}</td></tr>`;
  put(
    bdBand(BD_NAME[v.board], bdPublic(v.board), write) +
      `<div class="bd-flt">${qna ? bdChip('', '전체', 1) + bdChip('wait', '답변 대기') + bdChip('done', '답변 완료') : ''}${bdSearch(v)}</div>` +
      `<table class="bd-t"><tr><th class="n">번호</th>${qna ? '<th class="c-st">상태</th>' : ''}<th>제목</th>${qna ? '<th class="c-tg">태그한 빌드</th>' : ''}<th class="s">글쓴이</th><th class="d">날짜</th><th class="v">조회</th><th class="v">추천</th></tr>${
        [...r.items].sort((a, b) => !!b.pinned - !!a.pinned).map(row).join('') || `<tr><td colspan="${qna ? 8 : 6}" class="e dim">${v.q ? '검색 결과가 없습니다' : '아직 글이 없습니다'}</td></tr>`
      }</table>` +
      (bdPager(r.page, r.pageCount) || '<div class="bd-pg"><button type="button" class="btn on" data-page="1">1</button></div>')
  );
}
// 가이드 코드가 있는 글의 빌드 카드
function bdBuild(b, ask) {
  if (!b?.buildCode) return '';
  const x = bdSplit(b.buildCode)[2],
    buttons = bdGuide(b.buildCode)
      ? `<button type="button" class="btn on" data-act="gopen">빌드 열기</button><button type="button" class="btn" data-act="gpob">PoB 코드</button>${ask ? '<button type="button" class="btn" data-act="ask">질문하기</button>' : ''}`
      : '<button type="button" class="btn" data-act="copy">코드 복사</button><button type="button" class="btn on" data-act="open">이 빌드 열기</button>';
  return `<div class="bd-bld"><div class="i"><small class="dim">${bdKind(x)}</small><b>${esc(b.title)}</b></div><div class="d"><b>${x?.d ? fm(x.d) : '-'}</b> <small class="dim">예상 DPS</small></div><div class="bt">${buttons}</div></div>`;
}
async function bdPost(v, put) {
  const { post: p, comments, near } = await bdApi(`posts/${v.id}${bdQuery(v).replace('&', '?')}`),
    qna = v.board === 'qna';
  v.post = p;
  // 질문 글은 태그한 빌드를 카드로 보인다
  v.build = v.board === 'build' ? p : p.tag?.id ? p.tag : null;
  const nav = k => (near?.[k] ? `data-post="${near[k]}"` : 'disabled');
  const info = bdSplit(v.build?.buildCode)[2],
    chip = v.board === 'build' && info ? `<i class="bd-st">${esc(cn(info.c))}</i>` : qna ? bdAnswer(comments.length) : p.pinned ? '<i class="bd-badge">고정</i>' : bdStatus(p.status),
    badge = c =>
      qna && c.author?.id && c.author.id === p.tag?.author?.id ? '<i class="bd-badge">빌드 작성자</i>' : c.author?.id && c.author.id === p.author?.id ? '<i class="bd-badge">작성자</i>' : '',
    count = qna ? '답변' : '댓글',
    other = auUser && p.author?.id !== auUser.id && !p.author?.isAdmin && !bdNotice(v.board); // 운영자 글은 서버가 신고를 거절한다
  put(
    bdBand(BD_NAME[v.board], bdPublic(v.board), bdWrite(v.board)) +
      `<article class="bd-box"><header class="bd-ph"><div class="h"><div class="tt">${chip}<h3>${esc(p.title)}</h3></div><p class="dim">${bdWho(p.author)} · ${bdDate(p.createdAt, 1)} · <span>조회</span> ${p.views ?? 0} · <span>추천</span> <span data-lk>${p.likes ?? 0}</span> · <span>${count}</span> ${comments.length}</p></div>
<div class="bd-nav"><button type="button" class="btn" ${nav('prev')}>‹ <span>이전글</span></button><button type="button" class="btn" data-act="list">목록</button><button type="button" class="btn" ${nav('next')}><span>다음글</span> ›</button></div></header><div class="bd-pb">` +
      (p.tag ? `<p class="bd-tag"><span>${p.tag.id ? '질문 대상' : '태그한 빌드'}</span>: ${p.tag.id ? `<b>@${bdWho(p.tag.author)}</b> · <button type="button" data-tag="${p.tag.id}">${esc(p.tag.title)}</button>` : '<span>삭제된 빌드</span>'}</p>` : '') +
      bdBuild(v.build, v.board === 'build') +
      (p.blind ? '<p class="au-warn">임시 블라인드된 글입니다.</p>' : '') +
      `<div class="bd-body">${esc(p.body)}</div>` +
      `<div class="bd-act"><button type="button" class="btn bd-like${p.liked ? ' on' : ''}" data-act="like">▲ <span>추천</span> <span data-lk>${p.likes ?? 0}</span></button><span class="r">${p.pinned && auUser?.isAdmin ? '<button type="button" class="btn" data-act="unpin">고정 해제</button>' : ''}${p.canEdit ? '<button type="button" class="btn" data-act="edit">수정</button><button type="button" class="btn" data-act="del">삭제</button>' : ''}${other ? `<button type="button" class="btn" data-report="posts/${p.id}">신고</button>` : ''}</span></div>` +
      (v.board === 'bug' && auUser?.isAdmin
        ? `<form data-bdf="status" class="bd-row"><select name="status">${Object.entries(BD_ST).map(([k, t]) => `<option value="${k}"${p.status === k ? ' selected' : ''}>${t}</option>`).join('')}</select><button class="btn">상태 바꾸기</button><p class="au-e" role="alert"></p></form>`
        : '') +
      `</div></article><section class="bd-box"><header class="bd-ph"><b><span>${count}</span> ${comments.length}</b></header><div class="bd-pb">${bdThread(
          comments,
          (c, sub) =>
            `<div class="bd-cm${sub ? ' re' : ''}"><p><b>${bdWho(c.author)}</b>${badge(c)}<small class="dim">${bdDate(c.createdAt, 1)}</small>${c.blind ? '<small class="dim">임시 블라인드</small>' : ''}<span class="r">${auUser && !sub ? `<button type="button" data-re="${c.id}">답글</button>` : ''}${c.canDelete ? `<button type="button" data-delc="${c.id}">삭제</button>` : ''}${auUser && c.author?.id !== auUser.id && !c.author?.isAdmin ? `<button type="button" data-report="comments/${c.id}">신고</button>` : ''}</span></p><div class="bd-b">${esc(c.body)}</div></div>`
        )}` +
      (auUser
        ? `<form data-bdf="comment" class="bd-cf"><textarea name="body" rows="2" maxlength="1000" placeholder="${qna ? '답변 입력' : '댓글 입력'}" required></textarea><button class="btn on">${qna ? '답변 등록' : '댓글 등록'}</button><p class="au-e" role="alert"></p></form>`
        : '<p class="dim">댓글은 로그인 후에 쓸 수 있습니다</p>') +
      '</div></section>'
  );
}
// 댓글 아래에 대댓글을 붙인다. 부모가 지워진 대댓글은 '삭제된 댓글' 아래에 모은다
function bdThread(list, draw) {
  const top = list.filter(c => !c.parentId),
    ids = new Set(top.map(c => c.id)),
    under = id => list.filter(c => c.parentId === id).map(c => draw(c, 1)).join(''),
    gone = [...new Set(list.filter(c => c.parentId && !ids.has(c.parentId)).map(c => c.parentId))];
  return [...top.map(c => [c.id, draw(c)]), ...gone.map(id => [id, '<div class="bd-cm"><p class="dim">삭제된 댓글</p></div>'])]
    .sort((a, b) => a[0] - b[0])
    .map(([id, html]) => html + under(id))
    .join('');
}
// 답글 입력칸은 한 번에 하나만 연다. 다시 누르면 닫는다
function bdReply(b) {
  const box = b.closest('.bd-cm'),
    open = bdEl.querySelector('.bd-rf'),
    same = open?.dataset.of === b.dataset.re;
  open?.remove();
  if (same) return;
  box.insertAdjacentHTML(
    'afterend',
    `<form data-bdf="comment" class="bd-cf bd-rf" data-of="${b.dataset.re}"><input type="hidden" name="parentId" value="${b.dataset.re}"><textarea name="body" rows="2" maxlength="1000" placeholder="답글 입력" required></textarea><button class="btn on">답글 등록</button><p class="au-e" role="alert"></p></form>`
  );
  box.nextElementSibling.querySelector('textarea').focus();
}
// 신고 사유를 고르는 창
function bdReport(path) {
  bdAsk('신고', '', '신고', () => bdSend(path + '/report', 'POST', { reason: bdD.querySelector('[name=reason]:checked').value }));
  bdD.querySelector('form').insertAdjacentHTML(
    'afterbegin',
    Object.entries(AD_REASON)
      .map(([k, t], i) => `<label><input type="radio" name="reason" value="${k}"${i ? '' : ' checked'}> <span>${t}</span></label>`)
      .join('') + '<p class="dim">이유 없이 반복 신고하면 이용이 제한될 수 있습니다.</p>'
  );
}
// 글쓰기 자동 입력 확인 (Turnstile)
let bdTs = null;
function bdCaptcha() {
  const box = bdEl.querySelector('#bd-cap');
  if (!box) return;
  bdTs ||= new Promise((ok, no) => {
    const s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    s.onload = ok;
    s.onerror = () => {
      bdTs = null;
      s.remove();
      no(new Error('captcha'));
    };
    document.head.append(s);
  });
  bdTs.then(() => box.isConnected && (box.dataset.w = window.turnstile.render(box, { sitekey: auCfg.captchaSiteKey, theme: 'dark' }))).catch(e => console.warn(e));
}
const bdGuide = c => /^\s*ESG\d+-/.test(c),
  // 저장 모양: 가이드 코드, INFO(카드 정보), POB(PoB 코드)
  bdSplit = c => {
    const [head, pob] = (c || '').split('\nPOB:'),
      [code, info] = head.split('\nINFO:');
    let i = null;
    try {
      i = JSON.parse(info || 'null');
    } catch (e) {}
    return [code, pob, i];
  };
// 빌드 소개 목록: 직업 단추, 제목 검색, 카드. 글이 없으면 빈 카드 한 칸
function bdCards(v, r, write, put) {
  const posts = r.items,
    info = posts.map(p => bdSplit(p.buildCode)[2]),
    card = (p, x) =>
      `<div class="bd-bcard" data-row data-who="${esc(p.author?.nickname || '')}" data-cls="${x ? esc(x.c) : ''}" data-asc="${x ? esc(x.a) : ''}"><small class="dim">${bdKind(x)}</small><button type="button" class="t" data-post="${p.id}">${esc(p.title)}</button><div class="m"><span><b>${x?.d ? fm(x.d) : '-'}</b> <small class="dim">예상 DPS</small></span><small class="dim">${bdWho(p.author)} · <span>조회</span> ${p.views ?? 0} · <span>추천</span> ${p.likes ?? 0} · <span>댓글</span> ${p.commentCount}</small></div></div>`,
    empty =
      `<div class="bd-bcard none"><small class="dim">직업 · 전직 · 스킬</small><span class="t dim">${v.q ? '검색 결과가 없습니다' : '아직 글이 없습니다'}</span><div class="m"><span><b>-</b> <small class="dim">예상 DPS</small></span></div></div>`;
  v.cards = posts;
  put(
    bdBand(BD_NAME[v.board], '', write) +
      `<div class="bd-flt"><button type="button" class="btn" data-ascbtn>전직 선택</button>${bdSearch(v)}</div>${bdAscPop()}` +
      `<div class="bd-grid">${posts.map((p, i) => card(p, info[i])).join('')}${empty}</div>${bdPager(r.page, r.pageCount)}`
  );
  bdFind();
}
// 직업마다 한 줄씩 전직을 늘어놓은 표
const bdAscPop = () =>
  `<div class="bd-popw"><div class="bd-pop" hidden><div><b></b><button type="button" data-pick="">전체</button></div>${D.C.map(c => `<div><b>${esc(cn(c.n))}</b>${c.as_.map(([a]) => `<button type="button" data-pick="${esc(a)}">${esc(cn(a))}</button>`).join('')}</div>`).join('')}</div></div>`;
// 고른 직업에 맞는 카드만 보이고, 하나도 없으면 빈 카드를 보인다
function bdFind() {
  const c = bdEl.querySelector('.bd-flt [data-cls].on')?.dataset.cls || '',
    a = bdEl.querySelector('[data-ascbtn]')?.dataset.v || '';
  let n = 0;
  bdEl.querySelectorAll('[data-row]').forEach(e => {
    e.hidden = (c && e.dataset.cls !== c) || (a && e.dataset.asc !== a);
    n += !e.hidden;
  });
  const none = bdEl.querySelector('.bd-bcard.none');
  if (none) none.hidden = n > 0;
}
const bdOpts = (list, cur) => list.map(i => `<option value="${i.id}"${i.id === cur ? ' selected' : ''}>${esc(i.title)} · ${esc(i.author?.nickname || '')}</option>`).join('');
async function bdForm(v, put) {
  if (!auUser) return put(bdLoginBox());
  const p = v.id ? v.post : null,
    msg = v.board === 'msg',
    tagged = auCfg.buildTag && v.board in BD_TAG;
  let tag = '';
  if (tagged) {
    const r = await bdApi('posts?board=build&page=1'),
      cur = p?.tag?.id || v.tag,
      list = cur && !r.items.some(i => i.id === cur) ? [p ? p.tag : v.tagPost, ...r.items] : r.items;
    v.tagPage = 1;
    tag = `<label for="bd-tg">빌드 태그</label><div class="bd-row top"><select id="bd-tg" name="tagId"${BD_TAG[v.board] ? ' required' : ''}><option value="">${BD_TAG[v.board] ? '태그할 빌드를 골라 주십시오' : '선택 안 함'}</option>${bdOpts(list, cur)}</select>${r.pageCount > 1 ? '<button type="button" class="btn" data-act="more">더 보기</button>' : ''}</div>`;
  }
  put(
    `<div class="bd-h"><h2><span>${BD_NAME[v.board]}</span> · <span>${p ? '수정' : '글쓰기'}</span></h2>${msg ? '<span class="dim">보낸 사람과 운영자만 볼 수 있습니다</span>' : ''}</div>
<form data-bdf="write" class="bd-card"><label for="bd-ti">제목</label><input id="bd-ti" name="title" maxlength="49" required value="${p ? esc(p.title) : ''}">${tag}<label for="bd-bo">내용</label><textarea id="bd-bo" name="body" rows="12" maxlength="10000" required>${p ? esc(p.body) : ''}</textarea>` +
      (v.board !== 'build' ? '' : `<label for="bd-bc">가이드 코드</label><div class="bd-row top"><textarea id="bd-bc" name="buildCode" rows="3" maxlength="100000" placeholder="ESG2-로 시작하는 가이드 코드 붙여넣기">${p ? esc(bdSplit(p.buildCode)[0]) : ''}</textarea></div>`) +
      (bdNotice(v.board) && auUser.isAdmin ? `<label class="bd-pin"><input type="checkbox" name="pinned"${p?.pinned ? ' checked' : ''}> <span>상단 고정</span></label>` : '') +
      (!p && auCfg.captchaSiteKey && ['free', 'build', 'qna'].includes(v.board) ? '<div id="bd-cap"></div>' : '') +
      `<div class="bd-row"><button type="button" class="btn" data-act="cancel">취소</button><button class="btn on">${p ? '저장' : '등록'}</button></div><p class="au-e" role="alert"></p></form>`
  );
  bdCaptcha();
}
async function bdMsg(v, put) {
  if (!auUser) return put(`<div class="bd-h"><h2>문의하기</h2></div>${bdLoginBox()}`);
  if (v.form) return bdForm(v, put);
  if (!v.id) {
    const r = await bdApi('messages?page=' + (v.page || 1));
    return put(
      bdBand('문의하기', '<span class="dim">보낸 사람과 운영자만 볼 수 있습니다</span>', '<button type="button" class="btn on" data-act="new">문의 쓰기</button>') +
        (r.items.length
          ? `<table class="bd-t"><tr><th class="mt">제목</th><th class="s">보낸 사람</th><th class="d">날짜</th></tr>${r.items
              .map(m => `<tr><td><button type="button" data-post="${m.id}">${esc(m.title)}</button>${m.replyCount ? `<b>[${m.replyCount}]</b>` : ''}</td><td class="s">${bdWho(m.author)}</td><td class="d">${bdDate(m.createdAt)}</td></tr>`)
              .join('')}</table>${bdPager(r.page, r.pageCount)}`
          : '<p class="bd-card dim">보낸 문의가 없습니다</p>')
    );
  }
  const { message: m, replies } = await bdApi('messages/' + v.id);
  put(
    bdBand('문의하기', '', '') +
      `<article class="bd-box"><header class="bd-ph"><div class="h"><div class="tt"><h3>${esc(m.title)}</h3></div><p class="dim">${bdWho(m.author)} · ${bdDate(m.createdAt, 1)}</p></div><div class="bd-nav"><button type="button" class="btn" data-act="list">목록</button></div></header><div class="bd-pb"><div class="bd-body">${esc(m.body)}</div></div></article>` +
      `<section class="bd-box"><header class="bd-ph"><b><span>답장</span> ${replies.length}</b></header><div class="bd-pb">${replies
        .map(c => `<div class="bd-cm"><p><b>${bdWho(c.author)}</b>${c.author.isAdmin ? '<i class="bd-badge">운영자</i>' : ''}<small class="dim">${bdDate(c.createdAt, 1)}</small></p><div class="bd-b">${esc(c.body)}</div></div>`)
        .join('')}<form data-bdf="reply" class="bd-cf"><textarea name="body" rows="3" maxlength="10000" placeholder="답장 입력" required></textarea><button class="btn on">답장 보내기</button><p class="au-e" role="alert"></p></form></div></section>`
  );
}
// 인증한 지 30분이 지나 서버가 번호를 달라고 할 때만 창을 띄워 받고 같은 요청을 다시 보낸다
async function bdSend(path, method, body) {
  BD_LC.clear();
  try {
    return await bdApi(path, method, body);
  } catch (err) {
    if (err.message !== 'code_required') throw err;
  }
  return new Promise((ok, no) => {
    const d = document.createElement('dialog');
    d.className = 'dl au';
    d.innerHTML = `<div class="au-h"><h2>인증</h2><button type="button" class="btn" data-x="1" aria-label="닫기">✕</button></div><form>${bdCode}<p class="au-e" role="alert"></p><button class="btn on au-go">확인</button></form>`;
    d.onclick = e => e.target.closest('[data-x]') && d.close();
    d.onclose = () => {
      d.remove();
      no(new Error('cancel'));
    };
    d.onsubmit = async e => {
      e.preventDefault();
      const b = d.querySelector('.au-go');
      b.disabled = true;
      try {
        ok(await bdApi(path, method, { ...body, code: e.target.code.value }));
        d.close();
      } catch (err) {
        d.querySelector('.au-e').textContent = bdWhy(err);
        b.disabled = false;
      }
    };
    document.body.append(d);
    d.showModal();
    d.querySelector('input').focus();
  });
}
// 확인하고 실행하는 창 (삭제, 탈퇴). 탈퇴는 항상 번호를 받는다
// 누른 버튼에 '처리 중' 표시. 돌려주는 함수로 되돌린다
function bdBusy(b) {
  const t = b.textContent;
  b.disabled = true;
  b.textContent = '처리 중…';
  return () => ((b.disabled = false), (b.textContent = t));
}
// 누르는 즉시 숫자를 바꾸고 서버 답에 맞춘다. 실패하면 되돌린다
function bdLike(v) {
  const p = v.post;
  if (p.liking) return;
  const was = [p.likes ?? 0, !!p.liked],
    show = (n, on) => {
      p.likes = n;
      p.liked = on;
      if (bdV !== v || v.post !== p) return;
      bdEl.querySelectorAll('[data-lk]').forEach(x => (x.textContent = n));
      bdEl.querySelector('.bd-like')?.classList.toggle('on', on);
    };
  p.liking = 1;
  show(was[0] + (was[1] ? -1 : 1), !was[1]);
  BD_LC.clear();
  bdSend(`posts/${v.id}/like`, 'POST')
    .then(
      r => show(r.likes, r.liked),
      err => (show(...was), say(bdWhy(err)))
    )
    .finally(() => (p.liking = 0));
}
function bdAsk(title, text, label, run, code) {
  bdD.className = 'dl au';
  bdD.innerHTML = `<div class="au-h"><h2>${title}</h2><button type="button" class="btn" data-x="1" aria-label="닫기">✕</button></div>${text}<form>${code ? bdCode : ''}<p class="au-e" role="alert"></p><button class="btn on au-go">${label}</button></form>`;
  bdD.onsubmit = async e => {
    e.preventDefault();
    const b = e.target.querySelector('.au-go'),
      free = bdBusy(b);
    try {
      await run(e.target.code?.value);
      bdD.close();
    } catch (err) {
      bdD.querySelector('.au-e').textContent = err.message === 'cancel' ? '' : bdWhy(err);
      free();
    }
  };
  bdD.showModal();
  bdD.querySelector('input')?.focus();
}
const BD_NEWS = { tag: '빌드 태그', comment: '댓글', reply: '답장', message: '새 문의', notice: '쪽지' };
function bdMe() {
  bdD.onsubmit = null;
  bdD.className = 'dl au au-me';
  const tabs = [['news', '새 소식'], ...(auCfg.mine ? [['posts', '내 글'], ['comments', '내 댓글']] : [])];
  bdD.innerHTML = `<div class="au-h"><h2>${esc(auUser.nickname)}</h2>${auUser.createdAt ? `<small class="dim"><span>가입</span> ${bdDate(auUser.createdAt, 1).slice(0, 10)}</small>` : ''}<button type="button" class="btn" data-x="1" aria-label="닫기">✕</button></div><div class="bd-tabs" role="tablist">${tabs.map(([k, t]) => `<button type="button" role="tab" data-tab="${k}"><span>${t}</span></button>`).join('')}</div><div class="bd-list"></div><div class="bd-foot"><button type="button" class="btn" data-me="msg">문의하기</button><button type="button" class="btn q" data-me="quit">탈퇴</button></div>`;
  bdD.showModal();
  bdTab('news');
}
const bdItem = (i, kind, sub, on) =>
  `<div class="bd-it${on ? ' new' : ''}">${kind ? `<span class="k">${kind}</span>` : ''}<div><button type="button" data-go="${i.id}" data-board="${i.board}">${esc(i.title)}</button><small class="dim">${sub}</small></div>${on ? '<i></i>' : ''}</div>`;
// 새 소식은 목록을 보여 준 뒤 읽음으로 바꾸고, 내 글·내 댓글은 쪽을 이어 붙인다
async function bdTab(tab, page = 1) {
  const box = bdD.querySelector('.bd-list');
  bdD.querySelectorAll('[data-tab]').forEach(n => n.setAttribute('aria-selected', n.dataset.tab === tab));
  box.dataset.on = tab;
  if (page === 1) box.innerHTML = '';
  const none = '<p class="dim">아직 없습니다</p>';
  try {
    if (tab === 'news') {
      if (!auCfg.news) return void (box.innerHTML = none);
      const r = await auApi('me/news');
      if (box.dataset.on !== tab) return;
      box.innerHTML = r.items.map(i => (i.type === 'notice' ? `<div class="bd-it${i.new ? ' new' : ''}"><span class="k">쪽지</span><div><b>${esc(i.note || '이용이 제한되었습니다')}</b><small class="dim"><span>운영자</span> · ${bdDate(i.createdAt)}${i.bannedUntil ? ` · <span>정지 끝</span> ${bdDate(i.bannedUntil, 1)}` : ''}</small></div></div>` : bdItem(i, BD_NEWS[i.type], `${bdWho(i.author)} · ${bdDate(i.createdAt)}${i.buildTitle ? ` · <span>태그한 빌드</span>: ${esc(i.buildTitle)}` : ''}`, i.new))).join('') || none;
      const n = bdD.querySelector('[data-tab="news"]');
      n.querySelector('em')?.remove();
      if (r.unread) n.insertAdjacentHTML('beforeend', `<em>${r.unread}</em>`);
      if (r.unread) await bdApi('me/news/read', 'POST');
      auUnread = 0;
      return auNews(false);
    }
    const r = await bdApi(`me/${tab}?page=${page}`);
    if (box.dataset.on !== tab) return;
    box.querySelector('[data-more]')?.remove();
    box.insertAdjacentHTML(
      'beforeend',
      r.items.map(i => bdItem(i, '', `${BD_NAME[i.board]} · ${bdDate(i.createdAt)}${i.body ? ` · ${esc(i.body.slice(0, 60))}` : ''}`)).join('') +
        (r.page < r.pageCount ? `<button type="button" class="btn" data-more="${r.page + 1}">더 보기</button>` : page === 1 && !r.items.length ? none : '')
    );
  } catch (e) {
    box.textContent = bdWhy(e);
  }
}
bdD.addEventListener('click', async e => {
  if (e.target.closest('[data-x]')) return bdD.close();
  const go = e.target.closest('[data-go]'),
    more = e.target.closest('[data-more]'),
    tab = e.target.closest('[data-tab]');
  if (tab) return bdTab(tab.dataset.tab);
  if (more) return bdTab(bdD.querySelector('.bd-list').dataset.on, +more.dataset.more);
  if (go) {
    bdD.close();
    if (bdLeave()) bdGo({ board: go.dataset.board, id: +go.dataset.go });
    return;
  }
  const k = e.target.closest('[data-me]')?.dataset.me;
  if (!k) return;
  bdD.close();
  if (k === 'msg') {
    if (bdLeave()) bdGo({ board: 'msg' });
  } else
    bdAsk(
      '탈퇴',
      '<p class="au-warn">탈퇴하면 되돌릴 수 없습니다.</p><p>글, 댓글, 문의는 남고 "탈퇴한 사용자"로 표시됩니다. 지우려는 글은 먼저 삭제해 주십시오.</p><p>아이디와 닉네임은 다시 사용할 수 없습니다.</p>',
      '탈퇴하기',
      async code => {
        await bdApi('me', 'DELETE', { code });
        auUser = null;
        auTop();
        if (bdOn) bdGo({ board: bdV.board });
      },
      true
    );
});

bdEl.addEventListener('click', e => {
  // 빌드 카드와 목록 줄은 빈 곳을 눌러도 글이 열린다
  const b = e.target.closest('button') || e.target.closest('.bd-bcard, .bd-t tr')?.querySelector('[data-post]');
  if (!b || b.form?.dataset.bdf && b.type === 'submit') return;
  const v = bdV,
    board = v.board;
  if (b.dataset.post) return bdGo({ board, id: +b.dataset.post, page: v.page, q: v.q, by: v.by });
  if (b.dataset.tag) return bdGo({ board: 'build', id: +b.dataset.tag });
  if (b.dataset.page) return bdGo({ board, page: +b.dataset.page, q: v.q, by: v.by });
  if (b.dataset.report) return bdReport(b.dataset.report);
  if (b.dataset.delc)
    return bdAsk('댓글 삭제', '<p>삭제하면 되돌릴 수 없습니다.</p>', '삭제', async () => {
      await bdSend('comments/' + b.dataset.delc, 'DELETE');
      bdDraw();
    });
  if (b.dataset.re) return bdReply(b);
  if (b.dataset.ascbtn !== undefined) {
    const pop = bdEl.querySelector('.bd-pop');
    pop.hidden = !pop.hidden;
    return;
  }
  if (b.dataset.pick !== undefined) {
    const top = bdEl.querySelector('[data-ascbtn]');
    top.dataset.v = b.dataset.pick;
    top.textContent = b.dataset.pick ? cn(b.dataset.pick) : '전직 선택';
    top.classList.toggle('on', !!b.dataset.pick);
    bdEl.querySelectorAll('[data-pick]').forEach(n => n.classList.toggle('on', n === b));
    bdEl.querySelector('.bd-pop').hidden = true;
    return bdFind();
  }
  if (b.dataset.cls !== undefined) {
    bdEl.querySelectorAll('.bd-flt .btn').forEach(n => n.classList.toggle('on', n === b));
    return bdFind();
  }
  if (b.dataset.open) v.build = v.cards.find(p => p.id === +b.dataset.open);
  const act = b.dataset.open ? 'gopen' : b.dataset.act;
  if (act === 'login') auLogin();
  else if (act === 'list') bdGo({ board, page: v.page, q: v.q, by: v.by });
  else if (act === 'new') (auUser ? bdGo({ board, form: 1 }) : auLogin());
  else if (act === 'cancel') {
    if (bdLeave()) bdGo(v.id ? { board, id: v.id } : { board });
  } else if (act === 'edit') bdGo({ board, id: v.id, post: v.post, form: 1 });
  else if (act === 'del')
    bdAsk('글 삭제', '<p>삭제하면 되돌릴 수 없습니다. 댓글도 함께 삭제됩니다.</p>', '삭제', async () => {
      await bdSend('posts/' + v.id, 'DELETE');
      bdGo({ board });
    });
  else if (act === 'unpin') {
    const free = bdBusy(b);
    bdSend('posts/' + v.id, 'PATCH', { title: v.post.title, body: v.post.body, buildCode: '', pinned: false }).then(
      () => bdDraw(),
      err => (free(), say(bdWhy(err)))
    );
  }
  else if (act === 'more') {
    bdApi('posts?board=build&page=' + ++v.tagPage)
      .then(r => {
        bdEl.querySelector('#bd-tg').insertAdjacentHTML('beforeend', bdOpts(r.items.filter(i => !bdEl.querySelector(`#bd-tg option[value="${i.id}"]`))));
        if (r.page >= r.pageCount) b.remove();
      })
      .catch(e => (bdEl.querySelector('.au-e').textContent = bdWhy(e)));
  } else if (act === 'copy') copy(v.build.buildCode, '빌드 코드를 복사했습니다.');
  else if (act === 'open') {
    bdClose();
    tabGo('asc').then(() => {
      $('imp').click();
      $('dlgt').value = v.build.buildCode;
      $('dlgo').click();
    });
  } else if (act === 'gopen') {
    const code = bdSplit(v.build.buildCode)[0];
    bdClose();
    tabGo('gin').then(async () => {
      gyDlg();
      $('gyt').value = code;
      await $('gyt').oninput();
      $('gyo').click();
    });
  } else if (act === 'gpob') {
    const [code, pob] = bdSplit(v.build.buildCode),
      done = 'PoB 코드가 복사되었습니다. PoB의 Import/Export Build 칸에 붙여 넣으십시오.';
    if (pob) copy(pob, done);
    else
      gyCopyPob(code, () => say(done)).catch(e => {
        console.warn(e);
        say('PoB 코드로 바꾸지 못했습니다');
      });
  } else if (act === 'ask') {
    if (!auUser) return auLogin();
    bdGo({ board: 'qna', form: 1, tag: v.build.id, tagPost: { id: v.build.id, title: v.build.title, author: v.build.author } });
  } else if (act === 'like') {
    if (!auUser) return auLogin();
    bdLike(v);
  }
});
bdEl.addEventListener('input', e => {
  if (e.target.dataset.find !== undefined) {
    return;
  }
  if (e.target.name !== 'code' && e.target.name !== 'status') bdTyped = 1;
});
// 검색어를 넣고 Enter를 누르거나 검색 대상을 바꾸면 게시판 전체에서 찾는다
bdEl.addEventListener('change', e => {
  if (e.target.dataset.find === undefined) return;
  const q = bdEl.querySelector('[data-q]').value.trim(),
    by = bdEl.querySelector('[data-by]').value;
  if (q || bdV.q) bdGo({ board: bdV.board, q, by });
});
// 실패하면 쓴 내용을 그대로 두고 이유만 보여 준다
bdEl.addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target,
    v = bdV,
    board = v.board,
    d = Object.fromEntries(new FormData(f)),
    b = f.querySelector('button.on') || f.querySelector('button:not([type])'),
    free = bdBusy(b);
  if (board === 'build' && d.buildCode !== undefined && d.buildCode.trim() && !bdGuide(d.buildCode) && !(v.id && d.buildCode === bdSplit(v.post.buildCode)[0])) {
    f.querySelector('.au-e').textContent = '가이드 코드를 넣어 주십시오. ESG2-로 시작합니다';
    free();
    return;
  }
  // 가이드 코드는 올릴 때 PoB 코드로 바꿔 같이 저장한다. 바꾸지 못하면 가이드 코드만 저장하고 누를 때 다시 바꾼다
  if (board === 'build' && bdGuide(d.buildCode || '')) {
    const code = d.buildCode.replace(/\s+/g, ''),
      note = f.querySelector('.au-e');
    const bar = document.createElement('dialog');
    bar.className = 'dl bd-prog';
    bar.innerHTML = '<span>PoB 코드로 변환 중…</span><b></b><progress></progress>';
    bar.oncancel = x => x.preventDefault();
    document.body.append(bar);
    bar.showModal();
    const
      step = (i, n) => {
        const p = bar.querySelector('progress');
        p.max = n;
        p.value = i;
        bar.querySelector('b').textContent = `${i}/${n}`;
      };
    note.textContent = '';
    try {
      const pob = await gyToPob(code, step),
        both = `${code}\nINFO:${JSON.stringify(gyInfo)}\nPOB:${pob}`;
      d.buildCode = both.length <= +bdEl.querySelector('#bd-bc').maxLength ? both : code;
    } catch (err) {
      console.warn(err);
      bar.remove();
      note.textContent = '가이드 코드를 읽지 못했습니다. 다시 복사해 주십시오';
      b.disabled = false;
      return;
    }
    bar.remove();
  }
  if (f.elements.pinned) d.pinned = f.elements.pinned.checked;
  if (d.parentId) d.parentId = +d.parentId;
  if ('tagId' in d) d.tagId = d.tagId ? +d.tagId : null;
  const cap = f.querySelector('#bd-cap');
  delete d['cf-turnstile-response'];
  if (cap) d.captcha = window.turnstile?.getResponse(cap.dataset.w) || '';
  try {
    let next = v;
    if (f.dataset.bdf === 'comment') await bdSend(`posts/${v.id}/comments`, 'POST', d);
    else if (f.dataset.bdf === 'reply') await bdSend(`messages/${v.id}/replies`, 'POST', d);
    else if (f.dataset.bdf === 'status') await bdSend(`posts/${v.id}/status`, 'PATCH', d);
    else if (board === 'msg') next = { board, id: (await bdSend('messages', 'POST', d)).id };
    else if (v.id) {
      await bdSend('posts/' + v.id, 'PATCH', { buildCode: '', ...d });
      next = { board, id: v.id };
    } else next = { board, id: (await bdSend('posts', 'POST', { board, buildCode: '', ...d })).id };
    if (bdV === v) bdGo(next);
  } catch (err) {
    f.querySelector('.au-e').textContent = err.message === 'cancel' ? '' : bdWhy(err);
    if (cap && window.turnstile) window.turnstile.reset(cap.dataset.w);
    free();
  }
});
$('tabs').addEventListener('click', e => {
  const g = e.target.closest('[data-bdg]'),
    b = e.target.closest('[data-bd]');
  if (g) {
    const open = g.getAttribute('aria-expanded') === 'true' ? 0 : 1;
    bdOpen.cm = bdOpen.sp = 0;
    bdOpen[g.dataset.bdg] = open;
    MG = {};
    mgS();
    mgUp();
    bdMenu();
  } else if (b) {
    if (bdLeave()) bdGo({ board: b.dataset.bd });
  }
});
// 다른 메뉴를 누르면 게시판을 닫는다. 메뉴가 바뀌기 전에 먼저 묻는다
$('tabs').addEventListener(
  'click',
  e => {
    if (!bdOn || !e.target.closest('[data-v]')) return;
    if (bdLeave()) bdClose();
    else e.stopImmediatePropagation();
  },
  true
);
window.addEventListener('beforeunload', e => bdTyped && e.preventDefault());
// ---- 서버 관리 패널 (운영자): 문의 · 신고 · 회원 · 버그 · 삭제 글
const adD = document.createElement('dialog');
adD.className = 'dl ad';
document.body.append(adD);
const AD_TAB = [['msg', '문의'], ['rep', '신고'], ['bug', '버그'], ['user', '회원'], ['del', '삭제 게시글'], ['stat', '통계']],
  AD_BOARD = { notice: '공지사항', build_notice: '빌드 공지', free: '자유게시판', build: '빌드 소개', qna: '빌드 Q&A', bug: '버그 제보' },
  AD_MSG = [['new', '미확인'], ['waiting', '답변 대기'], ['done', '답변 완료']],
  AD_REASON = { abuse: '욕설', ad: '광고', spam: '도배', etc: '기타' },
  AD_BUG = [['received', '접수'], ['checking', '확인 중'], ['working', '작업 중'], ['fixed', '완료']];
let adV = {},
  adList = [],
  adSeq = 0;
const adSum = { msg: 'newMessages', new: 'newMessages', waiting: 'waiting', done: 'done', post: 'reportPosts', comment: 'reportComments', received: 'bugReceived', checking: 'bugChecking', working: 'bugWorking', fixed: 'bugFixed' };
function adOpen() {
  adV = { tab: 'msg', sub: 'new', page: 1 };
  adC.clear();
  adHtml = adD.innerHTML = '';
  adD.showModal();
  adDraw();
}
const adBtn = (on, attr, label, cls = '') => `<button type="button" class="btn${on ? ' on' : ''}${cls}" ${attr}>${label}</button>`;
const adWarns = n => `<em class="ad-w${n ? ' hot' : ''}"><span>경고</span> ${n}</em>`;
const adActs = u => `${adBtn(0, `data-warn="${u.id}"`, '경고 주기')}${u.banned ? adBtn(0, `data-unban="${u.id}"`, '해제') : adBtn(0, `data-ban="${u.id}"`, '정지')}`;
// 이름표 → 내용 → 작성자·날짜 순
const adCm = (label, who, when, body, me) => `<div class="ad-cm${me ? ' me' : ''}"><b>${label}</b><div class="bd-b">${esc(body)}</div><small class="dim">${who} · ${bdDate(when, 1)}</small></div>`;
// 상자 하나: 윗줄 · 가운데(넘치면 스크롤) · 아랫줄
const adBox = (top, mid, foot = '') => `<div class="ad-box">${top ? `<div class="ad-h">${top}</div>` : ''}<div class="ad-m">${mid}</div>${foot ? `<div class="ad-f">${foot}</div>` : ''}</div>`;
// 받아 둔 응답. 같은 분류를 다시 누르면 먼저 보여 주고 새로 받아 바뀐 것만 다시 그린다
const adC = new Map(),
  adGet = u => bdApi(u).then(d => (adC.set(u, d), d));
let adHtml = '',
  adN = {};
function adShow(html) {
  const m = adD.querySelector('.ad-main');
  if (m) m.style.opacity = '';
  if (html === adHtml && m) return;
  // 쓰던 답장은 같은 항목이면 남긴다
  const old = adD.querySelector('textarea'),
    text = old?.value,
    at = old?.form.dataset.at;
  adD.innerHTML = adHtml = html;
  const t = adD.querySelector('textarea');
  if (t && text && t.form.dataset.at === at) t.value = text;
}
async function adDraw() {
  const seq = ++adSeq,
    { tab, sub, page } = adV;
  const url = { msg: `messages?state=${sub}&page=${page}`, rep: `admin/reports?kind=${sub}&page=${page}`, user: `admin/users?page=${page}`, bug: `posts?board=bug&status=${sub}&page=${page}`, del: `admin/deleted?${sub ? `kind=${sub}&` : ''}page=${page}`, stat: `admin/stats?${String(sub)[0] === 'm' ? `minutes=${String(sub).slice(1)}` : `days=${sub}`}` }[tab],
    detail = id => ({ msg: 'messages/', bug: 'posts/' })[tab] + id;
  const paint = (r, n) => {
    adList = r.items;
    const key = i => (tab === 'rep' ? i.kind + i.id : i.id),
      cur = adList.find(i => key(i) === adV.id) || adList[0];
    adV.id = cur && key(cur);
    const head = `<div class="au-h"><h2>서버 관리</h2><button type="button" class="btn" data-x="1" aria-label="닫기">✕</button></div><div class="bd-tabs" role="tablist">${AD_TAB.map(([k, t]) => {
      const c = k === 'msg' ? n.newMessages : k === 'rep' ? n.reportPosts + n.reportComments : 0;
      return `<button type="button" role="tab" data-t="${k}" aria-selected="${k === tab}"><span>${t}</span>${c ? `<em>${c}</em>` : ''}</button>`;
    }).join('')}</div>`;
    const pager = `<div class="ad-pg">${adBtn(0, `data-pg="${page - 1}"${page > 1 ? '' : ' disabled'}`, '‹')}<span>${page} / ${Math.max(1, r.pageCount)}</span>${adBtn(0, `data-pg="${page + 1}"${page < r.pageCount ? '' : ' disabled'}`, '›')}</div>`;
    if (tab === 'stat') return head + stView(adList, sub);
    if (tab === 'user') {
      return `${head}<div class="ad-main">${adBox('', `<table class="bd-t ad-u"><tr><th>닉네임</th><th>아이디</th><th>가입일</th><th>게시글</th><th>댓글</th><th>경고</th><th>상태</th><th class="a"></th></tr>${adList
        .map(u => `<tr><td>${esc(u.nickname)}</td><td>${esc(u.loginId)}</td><td>${bdDate(u.createdAt, 1).slice(0, 10)}</td><td>${u.postCount}</td><td>${u.commentCount}</td><td>${adWarns(u.warnings || 0)}</td><td>${u.isAdmin ? '운영자' : u.banned ? '정지' : '회원'}</td><td class="a">${u.isAdmin ? '' : adActs(u) + adBtn(0, `data-del="${u.id}"`, '계정 삭제', ' bad')}</td></tr>`)
        .join('')}</table>`, pager)}</div>`;
    }
    if (tab === 'del') {
      // 보기만 한다. 줄을 누르면 내용이 펼쳐진다
      const day = t => (t ? bdDate(t, 1).slice(0, 10) : '');
      return `${head}<div class="ad-main">${adBox(`<div class="ad-sub">${[['', '전체'], ['post', '게시글'], ['comment', '댓글']].map(([k, t]) => adBtn(k === sub, `data-sub="${k}"`, t)).join('')}</div>`, `<table class="bd-t ad-u ad-del"><tr><th>구분</th><th>게시판</th><th>제목</th><th>작성자</th><th>삭제 날짜</th><th>보관 만료</th></tr>${
        adList
          .map(i => {
            const k = i.kind + i.id,
              on = adV.open === k;
            return `<tr data-del-row="${k}"${on ? ' class="on"' : ''}><td>${i.kind === 'post' ? '게시글' : '댓글'}</td><td>${AD_BOARD[i.board] || esc(i.board || '–')}</td><td><button type="button" class="lk" title="${esc(i.title ?? i.body)}" aria-expanded="${on}">${on ? '▾' : '▸'} ${esc(i.title ?? i.body)}</button></td><td title="${esc(i.author?.nickname ?? '')}">${bdWho(i.author)}</td><td>${day(i.deletedAt)}</td><td>${day(i.expiresAt)}</td></tr>${on ? `<tr><td colspan="6"><div class="bd-b">${esc(i.body)}</div><small class="dim"><span>작성</span> ${day(i.createdAt)}${i.author?.loginId ? ` · <span>아이디</span> ${esc(i.author.loginId)}` : ''}</small></td></tr>` : ''}`;
          })
          .join('') || '<tr><td colspan="6" class="e dim">아직 없습니다</td></tr>'
      }</table>`, pager)}</div>`;
    }
    const subs = tab === 'msg' ? AD_MSG : tab === 'bug' ? AD_BUG : [['post', '게시글'], ['comment', '댓글']];
    const side = adBox(
      `<div class="ad-sub">${subs.map(([k, t]) => adBtn(k === sub, `data-sub="${k}"`, `<span>${t}</span> ${n[adSum[k]] ?? ''}`)).join('')}</div>`,
      adList
        .map(i => `<button type="button" class="ad-it${key(i) === adV.id ? ' on' : ''}" data-it="${key(i)}"><b>${esc(tab === 'rep' && i.kind === 'comment' ? i.body : i.title)}</b><small class="dim">${bdWho(i.author)} · ${tab === 'rep' ? `<span>신고</span> ${i.count} · ${bdDate(i.lastAt)}` : bdDate(i.createdAt)}</small></button>`)
        .join('') || '<p class="dim">아직 없습니다</p>',
      pager
    );
    let top = '<span class="dim">선택한 항목이 없습니다</span>',
      body = '',
      foot = '';
    const det = cur && tab !== 'rep' && adC.get(detail(cur.id));
    if (cur && tab !== 'rep' && !det) top = `<h3>${esc(cur.title)}</h3>`;
    else if (cur && tab === 'msg') {
      const { message: m, replies } = det;
      top = `<h3>${esc(m.title)}</h3>`;
      body = `${adCm('문의 내용', bdWho(m.author), m.createdAt, m.body)}${replies.map(c => adCm(c.author.isAdmin ? '운영자 답장' : '추가 문의', bdWho(c.author), c.createdAt, c.body, c.author.isAdmin)).join('')}`;
      foot = `<form data-f="reply" data-at="m${m.id}"><textarea name="body" rows="3" maxlength="10000" placeholder="답장 입력" required></textarea><button class="btn on">답장 보내기</button></form>`;
    } else if (cur && tab === 'bug') {
      const { post: p, comments } = det;
      top = `<h3>${esc(p.title)}</h3><div class="ad-foot">${AD_BUG.map(([k, t]) => adBtn(p.status === k, `data-st="${k}"`, t)).join('')}${adBtn(0, 'data-rm="1"', '게시글 삭제', ' bad')}</div>`;
      body = `${adCm('제보 내용', bdWho(p.author), p.createdAt, p.body)}${comments.map(c => adCm('댓글', bdWho(c.author), c.createdAt, c.body)).join('')}`;
      foot = `<form data-f="comment" data-at="b${p.id}"><textarea name="body" rows="3" maxlength="1000" placeholder="댓글 입력" required></textarea><button class="btn on">댓글 등록</button></form>`;
    } else if (cur) {
      const a = cur.author || {},
        row = (u, mid) => `<div class="ad-row"><span>${esc(u.nickname || '탈퇴한 사용자')} ${adWarns(u.warnings || 0)}</span>${mid}${u.id ? `<span>${adActs(u)}</span>` : ''}</div>`;
      top = `<h3>${cur.kind === 'post' ? '신고된 게시글' : '신고된 댓글'}</h3><div class="ad-foot">${adBtn(0, 'data-ok="1"', '문제 없음')}${adBtn(1, 'data-blind="1"', '블라인드')}${adBtn(0, 'data-rm="1"', '삭제', ' bad')}</div>`;
      body = `<div class="ad-cm"><button type="button" class="lk" data-go="${cur.postId}" data-board="${cur.board}">${esc(cur.title)}</button><div class="bd-b">${esc(cur.body)}</div></div><small class="dim">${cur.kind === 'post' ? '게시글 쓴 사람' : '댓글 쓴 사람'}</small>${row(a, '')}<small class="dim">신고한 사람</small>${cur.reporters.map(u => row(u, `<span>${AD_REASON[u.reason] || u.reason}</span><span class="dim">${bdDate(u.createdAt)}</span>`)).join('')}`;
    }
    return `${head}<div class="ad-main two">${side}${adBox(top, body, foot)}</div>`;
  };
  try {
    const got = adC.get(url),
      sum = adC.get('admin/summary') || adN;
    if (got) adShow(paint(got, sum));
    else {
      const m = adD.querySelector('.ad-main');
      if (m) m.style.opacity = '.45';
    }
    const det = tab === 'msg' || tab === 'bug',
      first = det && adV.id,
      // 고른 항목을 알면 내용도 목록과 같이 요청한다
      early = first ? adGet(detail(first)).catch(() => 0) : 0,
      count = adGet('admin/summary').then(n => (adN = n));
    count.catch(() => {});
    const r = await adGet(url);
    if (seq !== adSeq) return;
    // 목록을 먼저 띄우고 숫자와 내용을 이어서 채운다
    adShow(paint(r, adC.get('admin/summary') || adN));
    const body = async () => {
      if (!det || !adList.length) return;
      if (adV.id !== first || !(await early)) await adGet(detail(adV.id));
      if (seq === adSeq) adShow(paint(r, adC.get('admin/summary') || adN));
    };
    await Promise.all([
      body(),
      count.then(n => {
        if (seq === adSeq) adShow(paint(r, n));
      })
    ]);
  } catch (err) {
    if (seq !== adSeq) return;
    adShow(`<div class="au-h"><h2>서버 관리</h2><button type="button" class="btn" data-x="1" aria-label="닫기">✕</button></div><p class="au-e">${bdWhy(err)}</p>`);
  }
}
// 경고·정지·삭제를 확인받는 창
function adAsk(title, html, label, run) {
  bdAsk(title, '', label, async () => {
    await run(bdD.querySelector('form'));
    adC.clear();
    adDraw();
  });
  bdD.querySelector('form').insertAdjacentHTML('afterbegin', html);
}
const adNote = '<label>보낼 쪽지</label><textarea name="note" rows="3" maxlength="1000"></textarea>';
adD.addEventListener('click', async e => {
  const row = e.target.closest('[data-del-row]');
  if (row) return ((adV.open = adV.open === row.dataset.delRow ? '' : row.dataset.delRow), adDraw());
  const b = e.target.closest('button');
  if (!b || (b.form && b.type === 'submit')) return;
  const d = b.dataset;
  if (d.x) return adD.close();
  if (d.t) adD.querySelectorAll('[data-t]').forEach(x => x.setAttribute('aria-selected', x === b));
  if (d.sub !== undefined) adD.querySelectorAll('[data-sub]').forEach(x => x.classList.toggle('on', x === b));
  if (d.it) adD.querySelectorAll('[data-it]').forEach(x => x.classList.toggle('on', x === b));
  if (d.t || d.sub !== undefined || d.it) adHtml = '';
  if (d.t) {
    adV = { tab: d.t, sub: { msg: 'new', rep: 'post', bug: 'received', del: '', stat: '7' }[d.t], page: 1 };
    return adDraw();
  }
  if (d.sub !== undefined) return (Object.assign(adV, { sub: d.sub, page: 1, id: 0 }), adDraw());
  if (d.pg) return (Object.assign(adV, { page: +d.pg, id: 0 }), adDraw());
  if (d.it) return ((adV.id = adV.tab === 'rep' ? d.it : +d.it), adDraw());
  if (d.go) {
    adD.close();
    return bdGo({ board: d.board, id: +d.go });
  }
  const cur = adList.find(i => (adV.tab === 'rep' ? i.kind + i.id : i.id) === adV.id),
    kind = cur && (cur.kind === 'comment' ? 'comments' : 'posts'),
    name = id => [...adList.flatMap(i => [i, i.author, ...(i.reporters || [])])].find(u => u?.id === +id && u.nickname)?.nickname || '';
  if (d.warn)
    return adAsk(`${esc(name(d.warn))} <span>경고</span>`, adNote.replace('name="note"', 'name="note" required'), '경고하고 쪽지 보내기', f => bdSend(`admin/users/${d.warn}/warn`, 'POST', { note: f.note.value }));
  if (d.ban) {
    const days = [...(auCfg.banDays || []), 0];
    return adAsk(
      `${esc(name(d.ban))} <span>정지</span>`,
      `<div class="ad-days">${days.map((n, i) => `<label><input type="radio" name="days" value="${n}"${i ? '' : ' checked'}> <span>${n ? `${n}일` : '영구'}</span></label>`).join('')}</div>${adNote}<p class="au-warn">영구를 고르면 강제 탈퇴되며 되돌릴 수 없습니다.</p>`,
      '정지하기',
      f => bdSend(`admin/users/${d.ban}/ban`, 'POST', { days: +f.days.value, note: f.note.value })
    );
  }
  if (d.unban) return adAsk('정지 해제', '', '해제', () => bdSend(`admin/users/${d.unban}/ban`, 'DELETE'));
  if (d.del)
    return adAsk('계정 삭제', '<label><input type="checkbox" name="all"> <span>게시글·댓글도 지웁니다</span></label>', '삭제', f => bdSend('admin/users/' + d.del, 'DELETE', { deleteContent: f.all.checked }));
  if (d.ok) return adAsk('문제 없음', '', '확인', () => bdSend(`admin/${kind}/${cur.id}/restore`, 'POST'));
  if (d.blind) return adAsk('블라인드', '', '블라인드', () => bdSend(`admin/${kind}/${cur.id}/blind`, 'POST'));
  if (d.rm) return adAsk('삭제', '<p>삭제하면 되돌릴 수 없습니다.</p>', '삭제', () => bdSend(`${kind || 'posts'}/${cur.id}`, 'DELETE'));
  if (d.st) {
    const free = bdBusy(b);
    try {
      await bdSend(`posts/${cur.id}/status`, 'PATCH', { status: d.st });
      adC.clear();
      adDraw();
    } catch (err) {
      free();
      console.warn(err);
    }
  }
});
adD.addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target,
    b = f.querySelector('button'),
    text = f.body.value,
    free = bdBusy(b);
  try {
    await bdSend(f.dataset.f === 'reply' ? `messages/${adV.id}/replies` : `posts/${adV.id}/comments`, 'POST', { body: text });
    f.reset();
    free();
    adC.clear();
    adDraw();
  } catch (err) {
    free();
    if (err.message !== 'cancel') f.insertAdjacentHTML('beforeend', `<p class="au-e">${bdWhy(err)}</p>`);
  }
});
// ---- 익명 사용 통계: 정해 둔 버튼·메뉴 이름만 모았다가 화면을 벗어날 때 보낸다
const ST = new Map(),
  stAdd = (kind, name, ms, fail) => {
    const k = `${kind} ${name}`,
      v = ST.get(k) || { kind, name, count: 0, timed: 0, ms: 0, fails: 0 };
    v.count++;
    if (ms !== undefined) {
      v.timed++;
      v.ms += Math.round(ms);
    }
    if (fail) v.fails++;
    ST.set(k, v);
  };
// 통계 탭의 기간: m으로 시작하면 분, 아니면 일
const ST_PER = [
  ['m1', '1분'],
  ['m10', '10분'],
  ['m30', '30분'],
  ['m60', '1시간'],
  ['m720', '12시간'],
  ['1', '1일'],
  ['7', '7일'],
  ['30', '30일']
];
// 모은 기록을 보내는 간격(밀리초). 가장 짧은 조회 기간과 같게 둔다
const ST_EVERY = 60000;
// 누른 횟수를 세는 버튼: [기록 이름, 찾는 방법, 통계 탭에 보이는 이름]
const ST_BTN = [
  ['import.open', '#imp', 'PoB 불러오기'],
  ['import.run', '#dlgo', '불러오기 실행'],
  ['export.pob', '#pob', 'PoB 내보내기'],
  ['save.open', '#svb', 'PoB 저장'],
  ['save.slot', '#svs', '지금 빌드 저장'],
  ['build.file', '#game', '빌드 파일'],
  ['trade.open', 'a[href*="pathofexile.com/trade"], a[href*="poe.game.daum.net/trade"]', '거래소'],
  ['trade.settings', '#trb', '거래소 설정'],
  ['gear.rec', '[data-gv="swap"]', '추천 장비'],
  ['build.summary', '#txt', '빌드 요약 복사'],
  ['guide.load', '#gyo', '가이드 불러오기'],
  ['build.restore', '#org', '빌드 되돌리기'],
  ['build.reset', '#rst', '초기화']
];
// 서버에 저장하는 동작: 시간과 실패까지 잰다
const ST_API = [
  [/^posts$/, 'post.write', '글 등록'],
  [/^posts\/\d+\/comments$/, 'comment.write', '댓글 등록'],
  [/^reports$/, 'report.send', '신고'],
  [/^messages$/, 'message.send', '문의 보내기'],
  [/^login$/, 'login', '로그인'],
  [/^signup/, 'signup', '가입']
];
const stWrap = (run, path, write) => {
  const hit = write && ST_API.find(a => a[0].test(path));
  if (!hit) return run();
  const t = performance.now();
  return run().then(
    d => (stAdd('btn', hit[1], performance.now() - t), d),
    e => {
      // 인증번호를 묻는 첫 응답은 실패가 아니다
      if (e.message !== 'code_required') stAdd('btn', hit[1], performance.now() - t, 1);
      throw e;
    }
  );
};
{
  const bd0 = bdApi;
  bdApi = (path, method, body) => stWrap(() => bd0(path, method, body), path, method && method !== 'GET');
}
{
  const au0 = auApi;
  auApi = (path, body) => stWrap(() => au0(path, body), path, !!body);
}
const stHere = () => (bdOn ? `b.${bdV.board}` : curT());
let stAt = '';
const stMove = () => {
  const now = stHere();
  if (stAt && now && now !== stAt) stAdd('menu', `${stAt}>${now}`);
  stAt = now || stAt;
};
document.addEventListener(
  'click',
  e => {
    const hit = e.target.closest && ST_BTN.find(b => e.target.closest(b[1]));
    if (hit) stAdd('btn', hit[0]);
    stAt ||= stHere();
    setTimeout(stMove, 0);
  },
  true
);
addEventListener('popstate', () => setTimeout(stMove, 0));
const stSend = () => {
  if (!auCfg.stats || !ST.size) return;
  const all = [...ST.values()];
  ST.clear();
  for (let i = 0; i < all.length; i += 50)
    navigator.sendBeacon('/api/stats', new Blob([JSON.stringify({ events: all.slice(i, i + 50) })], { type: 'application/json' }));
};
document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && stSend());
setInterval(stSend, ST_EVERY);

// ---- 서버 관리의 '통계' 탭
const stName = n => ST_BTN.find(b => b[0] === n)?.[2] || ST_API.find(a => a[1] === n)?.[2] || n,
  stPlace = i => TABS.find(t => t[0] === i)?.[1] || BD_NAME[i.replace(/^b\./, '')] || i;
function stView(items, days) {
  const table = (head, rows) =>
      `<table class="bd-t ad-u ad-st"><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr>${
        rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('') ||
        `<tr><td colspan="${head.length}" class="e dim">아직 없습니다</td></tr>`
      }</table>`,
    of = k => items.filter(i => i.kind === k);
  return `<div class="ad-main two">${adBox(
    `<div class="ad-sub ad-per">${ST_PER.map(([k, t]) => adBtn(k === String(days), `data-sub="${k}"`, t)).join('')}</div>`,
    table(
      ['버튼', '횟수', '평균 시간', '실패'],
      of('btn').map(i => [esc(stName(i.name)), i.count, i.avgMs === null ? '–' : `${(i.avgMs / 1000).toFixed(1)}초`, i.fails])
    )
  )}${adBox(
    '<b>메뉴 이동</b>',
    table(
      ['어디서 → 어디로', '횟수'],
      of('menu').map(i => [esc(i.name.split('>').map(stPlace).join(' → ')), i.count])
    )
  )}</div>`;
}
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
    if (e.target.closest('#gtip') || !e.target.closest('#t-gem')) return;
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
      mb = on && g && mnOk(g) && g !== r.P.g ? `<button type="button" class="btn" data-gms="${esc(g.n)}">주력으로</button>` : '';
    return `<li class="grc${on || ward ? '' : ' far'}" data-sp="${esc(o.en)}" data-gt="${esc(o.en)}" tabindex="0"><i class="gic" style="--c:#d5b16c">${o.i ? `<img src="${skImg(o.i)}" alt="" loading="lazy" class="ok">` : ''}</i><div class="gr"><b>${esc(en ? o.en : o.n)}</b><p>${en ? '' : esc(o.t.join(', '))}</p></div><div class="grb"><small class="dim">${esc(src)}</small>${mb}</div></li>`;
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
}
