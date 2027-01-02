/* global SimCore, Companion */
// ---- 맵 시뮬레이션: 직업·전직·주력 스킬을 검색해 고르고, 사이트 추천 빌드 그대로 맵 한 판을 돌린다 (계산은 engine/sim-core.js)
// 빌드 보기에서 보고 있는 빌드(S, r)는 건드리지 않는다. 고른 것과 결과는 SX에만 둔다
const SX = {
  q: '', // 검색어
  asc: null, // { cls 번호, a 전직 영어 이름 }
  main: null, // 주력 스킬 영어 이름
  lv: 95,
  tier: '15',
  map: '',
  mode: 'avg',
  ch: ['Thawing Charm', 'Staunching Charm', 'Silver Charm'],
  mine: 0, // 빌드 보기의 빌드를 가져왔는지
  B: null, // 돌릴 캐릭터
  R: null, // 결과
  view: 'sum',
  f: 'all', // 주요 장면 거르기
  err: '',
  kind: 'tier', // 지역 종류: act, tier, boss
  boss: '', // 최종 보스 id
  diff: 0, // 보스 난이도(생명력 자료 순서)
  mt: 0, // 맵 구조(실행마다 바뀐다)
  t: 0, // 이동 경로에서 보고 있는 시각
  timer: 0,
  gs: '' // 장비 화면에서 고른 칸
};
const SX_KEEP = ['asc', 'main', 'lv', 'tier', 'map', 'mode', 'ch', 'kind', 'boss', 'diff'];
try {
  const o = JSON.parse(localStorage.getItem('poe2sim') || '{}');
  for (const k of SX_KEEP) if (o[k] !== undefined) SX[k] = o[k];
} catch (e) {}
if (SX.tier[0] === 'a' && SX.kind === 'tier') SX.kind = 'act';
const sxSave = () => {
  try {
    localStorage.setItem('poe2sim', JSON.stringify(Object.fromEntries(SX_KEEP.map(k => [k, SX[k]]))));
  } catch (e) {}
};
// ---- 몬스터 자료와 한글 번역표: 시뮬레이션이나 분석을 열 때 한 번만 받는다
let sxKO = { text: {}, name: {} },
  sxP = null, // 시뮬레이션용으로 정리한 자료
  sxGot = null;
const sxLoad = () =>
  (sxGot ||= Promise.all([
    new Promise((ok, no) => {
      const s = document.createElement('script');
      s.src = AT + 'mechanics/mechanics-data-monster.js';
      s.onload = ok;
      s.onerror = no;
      document.head.append(s);
    }),
    fetch(AT + 'sim-ko.json').then(q => q.json())
  ])
    .then(([, ko]) => {
      const M = window.MECHANICS_DATA;
      sxKO = ko;
      for (const m of M.monsterModifiers) if (m.name.ko) ko.name[m.name.en] ||= m.name.ko;
      sxP = SimCore.prepare({
        levels: M.monsterLevels,
        monsters: M.monsterDetails,
        areas: M.worldAreas,
        rules: M.monsterRules,
        waystone: M.waystoneMods,
        modPool: M.monsterModPool,
        players: M.playerSources,
        calibration: M.manifest.counts?.pinnacle_life_calibration,
        pinnacle: M.pinnacleBosses
      });
    })
    .catch(e => {
      sxGot = null;
      throw e;
    }));
// 게임 자료의 영어 문구를 한글로: 숫자를 #로 바꿔 번역표에서 찾는다. 없으면 영어 그대로
const sxNum = /\d[\d.]*(?:\s*[—–]\s*\d[\d.]*)?/g,
  sxT = t => {
    if (S.lang === 'en') return t;
    if (sxKO.name[t]) return sxKO.name[t];
    const L = [],
      k = t.replace(/\((\d[\d.]*)[—–-](\d[\d.]*)\)/g, '$1~$2').replace(/\d[\d.]*(?:~\d[\d.]*)?/g, m => (L.push(m), '#')),
      v = sxKO.text[k];
    return v ? v.replace(/#/g, () => L.shift() ?? '') : t;
  },
  // 게임 안에서만 쓰는 이름(영어 소문자나 [DNT]로 시작)은 보여 주지 않는다
  sxOkMod = n => !!n && !/^([a-z]|\[)|%$/.test(n);
const sxSec = v => `${v.toFixed(1)}${T('초', 's')}`,
  sxClock = v => `${Math.floor(v / 60)}:${String(Math.floor(v % 60)).padStart(2, '0')}`,
  sxPct = v => Math.round(v * 100) + '%';
// ---- 검색
let sxPool = null;
const sxLow = t => String(t || '').toLowerCase().replace(/\s/g, ''),
  sxFind = () => {
    if (!sxPool)
      sxPool = {
        asc: D.C.flatMap((c, i) => c.as_.map(a => ({ cls: i, a: a[0], c: c.n, t: sxLow(c.n + D.CN[c.n] + a[0] + D.CN[a[0]]) }))),
        g: D.G0.filter(g => E.isMain(g))
          .map(g => ({ g, t: sxLow((g.k || '') + g.n) }))
          .sort((x, y) => gn(x.g).localeCompare(gn(y.g), S.lang === 'en' ? 'en' : 'ko'))
      };
    return sxPool;
  },
  sxCan = (z, g) => E.weaponsFor(g, D.C[z.cls].n, z.a).length > 0,
  sxTag = g =>
    [
      g.st.includes('Attack') ? '공격' : g.st.includes('Spell') ? '주문' : '',
      g.st.includes('Projectile') ? '투사체' : '',
      g.st.includes('Area') ? '범위' : '',
      g.st.includes('Minion') || g.st.includes('CreatesMinion') ? '소환수' : ''
    ].filter(Boolean);
const sxGem = () => D.G0.find(g => g.n === SX.main) || null;
function sxList() {
  const { asc, g } = sxFind(),
    w = SX.q.toLowerCase().split(/\s+/).filter(Boolean),
    all = w.join(''),
    hit = z => z.t.includes(all) || w.every(x => z.t.includes(x)),
    O = [],
    row = (v, a, b) => `<button type="button" class="sx-row" data-sx="pick" data-v="${esc(v)}"><b>${esc(a)}</b><small>${esc(b)}</small></button>`,
    sub = q => [T(q.n, q.k || q.n), ...sxTag(q)].join(' · '),
    aRow = z => row(`${z.cls}|${z.a}|`, `${cn(z.c)} · ${cn(z.a)}`, T(z.a, D.CN[z.a])),
    gRow = z => row(`||${z.g.n}`, gn(z.g), sub(z.g)),
    put = (t, L) => {
      if (L.length) O.push(`<div class="sx-gh"><b>${t}</b><span>${`${L.length}개`}</span></div><div class="sx-rows">${L.join('')}</div>`);
    },
    have = SX.asc && SX.main;
  const mine = sxGem(),
    A = asc.filter(z => !mine || sxCan(z, mine)),
    G = g.filter(z => !SX.asc || sxCan(SX.asc, z.g));
  if (!w.length) {
    if (!SX.asc) put('직업 · 전직', A.map(aRow));
    if (!SX.main) put('주력 스킬', G.map(gRow));
    if (have) return `<p class="sx-none">${'플레이어를 골랐어요. 다른 것으로 바꾸려면 위에 새로 검색하세요.'}</p>`;
  } else {
    const C = [];
    if (w.length > 1)
      for (const z of asc) {
        const rest = w.filter(x => !z.t.includes(x));
        if (!rest.length || rest.length === w.length) continue;
        for (const s of g)
          if ((s.t.includes(rest.join('')) || rest.every(x => s.t.includes(x))) && sxCan(z, s.g))
            C.push(row(`${z.cls}|${z.a}|${s.g.n}`, `${cn(z.a)} + ${gn(s.g)}`, [cn(z.c), sub(s.g)].join(' · ')));
      }
    put('한 번에 고르기', C.slice(0, 60));
    put('직업 · 전직', asc.filter(hit).map(aRow));
    put('주력 스킬', g.filter(hit).map(gRow));
  }
  return O.join('') || `<p class="sx-none">${'맞는 것이 없어요. 글자를 줄이거나 영어 이름으로 찾아 보세요.'}</p>`;
}
// ---- 고르는 화면
const sxOpt = (L, v) => L.map(([k, t]) => `<option value="${esc(k)}"${String(k) === String(v) ? ' selected' : ''}>${esc(t)}</option>`).join('');
const SX_ACT = [
  ['a1', '1~15'],
  ['a2', '16~32'],
  ['a3', '33~45'],
  ['a4', '46~53'],
  ['a5', '54~60'],
  ['a6', '61~64']
];
const sxArea = v => (v[0] === 'a' ? `${v.slice(1)}장 지역 (${SX_ACT.find(z => z[0] === v)[1]}레벨)` : `${v}티어 맵 (지역 레벨 ${64 + +v})`);
// 화면 한 칸: 제목 줄과 따로 스크롤되는 본문
const sxBox = (t, body, cls = '', tool = '') => `<section class="sx-box ${cls}"><div class="sx-bh"><h3>${t}</h3>${tool}</div><div class="sx-bb">${body}</div></section>`;
// 남은 화면 높이를 다 쓴다
const sxPage = html => {
  const el = $('t-sim');
  el.innerHTML = `<div class="sx-page">${html}</div>`;
  const page = el.firstElementChild;
  page.style.height = `${Math.max(700, innerHeight - page.getBoundingClientRect().top - scrollY)}px`;
};
const SX_LIFE = l => {
    const n = l.match(/difficulty (\d)/),
      s = l.match(/(\d+) splinters/);
    return n ? `난이도 ${+n[1] + 1}` : s ? `조각 ${s[1]}개` : l === 'uber' ? '우버' : '일반';
  },
  sxMil = v => `${(v / 1e6).toFixed(2)}M`,
  sxBossOf = () => sxP?.pinnacle.find(b => b.id === SX.boss) || null;
function sxArea9() {
  const kinds = [
      ['act', '장 지역'],
      ['tier', '티어 맵'],
      ['boss', '최종 보스']
    ],
    seg = `<div class="sx-kind">${kinds.map(([k, t]) => `<button type="button" class="btn${SX.kind === k ? ' on' : ''}" aria-pressed="${SX.kind === k}" data-sx="kind" data-v="${k}">${t}</button>`).join('')}</div>`,
    item = (on, k, v, a, b) => `<button type="button" class="sx-it${on ? ' on' : ''}" aria-pressed="${on}" data-sx="${k}" data-v="${esc(v)}"><b>${esc(a)}</b><small>${esc(b)}</small></button>`;
  let list = '';
  if (SX.kind === 'act') list = SX_ACT.map(([v, l]) => item(SX.tier === v, 'tier', v, `${v.slice(1)}장 지역`, `${l}레벨`)).join('');
  else if (SX.kind === 'tier')
    list = `<div class="sx-grid3">${Array.from({ length: 15 }, (_, i) => String(15 - i))
      .map(v => item(SX.tier === v, 'tier', v, `${v}티어`, `지역 레벨 ${64 + +v}`))
      .join('')}</div>`;
  else
    list = sxP
      ? sxP.pinnacle
          .map(b =>
            item(
              SX.boss === b.id,
              'boss',
              b.id,
              b.name,
              `레벨 ${b.levels.repeat || b.levels.full_power} · ` + (b.life_known.length ? b.life_known.map(k => `${SX_LIFE(k.label)} ${sxMil(k.life)}`).join(' / ') : `생명력 ${sxMil(b.life_estimate)} (추정)`)
            )
          )
          .join('')
      : `<p class="dim">${'불러오는 중'}</p>`;
  return seg + list;
}
const SX_MODE = () => [
  ['max', '상'],
  ['avg', '중'],
  ['low', '하']
];
function sxPick() {
  const g = sxGem(),
    slot = (on, t, v, k) =>
      `<div class="sx-slot${on ? ' on' : ''}"><div><small>${t}</small><b>${on ? esc(v) : '아직 안 골랐어요'}</b></div>${on ? `<button type="button" class="btn" data-sx="clear" data-v="${k}">${'다시 고르기'}</button>` : ''}</div>`,
    ready = SX.asc && g && (SX.kind !== 'boss' || sxBossOf()),
    maps = sxP ? [...sxP.maps].sort((a, b) => a.base_name.localeCompare(b.base_name)).map(m => [m.id, m.base_name]) : [],
    charms = [['', '없음'], ...CHB.map(c => [c[0], `${chBn(c[0])}: ${T(c[7], c[1])}`])],
    pin = sxBossOf(),
    player = `<div class="sx-slots">${slot(!!SX.asc, '직업 · 전직', SX.asc ? `${cn(D.C[SX.asc.cls].n)} · ${cn(SX.asc.a)}` : '', 'asc')}${slot(!!g, '주력 스킬', g ? gn(g) : '', 'main')}</div>
<button type="button" class="btn sx-mine" data-sx="mine"${!r || S.nw ? ' disabled' : ''}>${'지금 보는 빌드 가져오기'}</button>
<label for="sxq">${'직업, 전직, 주력 스킬 검색'}</label><input type="search" id="sxq" autocomplete="off" placeholder="${'한글이나 영어로 입력. 예: 데드아이 번개'}" value="${esc(SX.q)}"><div id="sxl" aria-live="polite">${sxList()}</div>`,
    cond = `<div class="sx-set">
${SX.kind === 'boss' && pin && pin.life_known.length > 1 ? `<label>${'난이도'}<select data-sxs="diff">${sxOpt(pin.life_known.map((k, i) => [i, `${SX_LIFE(k.label)} (${sxMil(k.life)})`]), SX.diff)}</select></label>` : ''}
<label>${'캐릭터 레벨'}<select data-sxs="lv"${SX.mine ? ' disabled' : ''}>${sxOpt(
      Array.from({ length: 81 }, (_, i) => [100 - i, 100 - i]),
      SX.lv
    )}</select></label>
${SX.kind === 'tier' ? `<label>${'맵'}<select data-sxs="map">${sxOpt([['', `무작위 (${maps.length}곳)`], ...maps], SX.map)}</select></label>` : ''}
${SX.kind !== 'boss' ? `<label>${'몬스터 수'}<select data-sxs="mode">${sxOpt(SX_MODE(), SX.mode)}</select></label>` : ''}</div>
<h4>${'호신부'}</h4>${[0, 1, 2].map(i => `<label class="sx-ch"><span>${i + 1}</span><select data-sxc="${i}">${sxOpt(charms, SX.ch[i])}</select></label>`).join('')}
<div class="sx-go">${SX.err ? `<p class="sx-err" role="alert">${esc(SX.err)}</p>` : ''}<button type="button" class="btn sx-run" data-sx="run"${ready ? '' : ' disabled'}>${ready ? '시뮬레이션 시작' : !SX.asc || !g ? '플레이어를 먼저 골라 주세요' : '최종 보스를 골라 주세요'}</button></div>`;
  return `<div class="sx-bar"><h2>${'맵 시뮬레이션'}</h2><p class="dim">${'고른 캐릭터로 맵이나 최종 보스를 돌려 봐요.'}</p></div>
<div class="sx-body sx-pick">${sxBox('① 플레이어', player)}${sxBox('② 지역 · 최종 보스', sxArea9())}${sxBox('③ 조건', cond)}</div>`;
}
// ---- 돌리기
// 빌드 q를 시뮬레이션이 읽는 값으로. 조건부 효과는 모두 끈 DPS를 기본으로 두고, 켜졌을 때의 이득은 묶음마다 따로 잰다
function sxChar(q, L, uni, name) {
  const on = { ...K.ON };
  for (const k in K.ON) delete K.ON[k];
  try {
    const z = { ...q };
    z.at3 = DFN(z, L, uni, null);
    const d = DFN(z, L, uni, RR0.solve(z, [{ nodes: L, slots: z.E, uni }])[0]),
      o = { boss: 0, q: S.q, uni, part: null };
    z.dex = d.dex;
    let x = K.calc(z, o, L);
    if (!x || !(x.a.dps > 0)) return null;
    const gains = SimCore.conditionGains(K, z, o, L, x),
      sq = Companion.companionDps(sqCtx(), z, z.E);
    if (sq) x = Companion.merge(x, sq);
    return { ...name, gear: sxGear(z, L, uni), x, d, gains, tags: z.P.g.st || [], rate: x.a.rate || 1, sup: (z.U?.main || []).map(s => s.s.n), uq: Object.values(uni || {}).map(u => u.n), pts: L.length };
  } finally {
    Object.assign(K.ON, on);
  }
}
// 착용 장비: 장비 화면과 같은 방식으로 읽어 이름과 옵션만 담는다
const SX_SLOT = ['Weapon 1', 'Helmet', 'Weapon 2', 'Body Armour', 'Gloves', 'Boots', 'Ring 1', 'Belt', 'Amulet', 'Ring 2'];
function sxGear(q, L, uni) {
  const keep = [r, nodes, WU];
  try {
    [r, nodes, WU] = [q, L, { ...uni }];
    return SX_SLOT.map(k => {
      const s = q.E.find(e => e.id === k);
      let z = null;
      try {
        z = s && gIt(k, s);
      } catch (e) {
        console.error(e);
      }
      return {
        k,
        kn: gKn(k),
        z: z && { rar: z.rar, n1: z.n1, n2: z.n2, pic: gPic(z.u, z.b, z.n1), lines: [...z.fx.map(y => y.t), ...z.rn.filter(y => !y.e).map(y => y.d || y.t), ...z.rows.filter(y => !y.e).map(y => y.t)].filter(Boolean) }
      };
    }).filter(x => x.z || q.E.some(e => e.id === x.k));
  } finally {
    [r, nodes, WU] = keep;
  }
}
const sxCharms = () =>
  SX.ch
    .map(n => sxP.charmBases.find(b => b.name === n))
    .filter(Boolean)
    .map(b => ({ name: b.name, event: b.trigger_event, used: b.values.charges_used, max: b.values.charges_max, duration: b.values.duration, buff: b.text.join(', ') }));
// 사이트 추천 빌드와 같은 조건. 성향은 균형, 무기와 생존 방식은 추천
const sxBuild = () => {
  const c = D.C[SX.asc.cls],
    g = sxGem();
  return { ...JSON.parse(S0), cls: SX.asc.cls, asc: SX.asc.a, main: D.G.indexOf(g), lv: +SX.lv, weapon: E.weaponsFor(g, c.n, SX.asc.a)[0], want: '', qp: 0 };
};
// 빌드 보기 화면이 빌드를 받은 뒤 하는 손질(장비의 생명력·보호막·마나 줄 맞추기, 남는 정신력 채우기)을 똑같이 한다
// 그 함수들이 지금 보는 빌드를 읽으므로 잠깐 바꿔 두었다가 되돌린다
function sxTune(q) {
  const keep = [r, nodes, WU];
  try {
    [r, nodes, WU] = [q, q.T.order, { ...q.uq?.uni }];
    q.at3 = DFN(q, nodes, WU, null);
    plTune();
    SPR.apply(q, nodes, WU);
    if (SPR.fill(q, [])) SPR.apply(q, nodes, WU);
  } finally {
    [r, nodes, WU] = keep;
  }
}
async function sxGo(again) {
  SX.err = '';
  busy(1);
  try {
    await sxLoad();
    if (!again || !SX.B) {
      if (SX.mine) SX.B = sxChar(r, nodes, WU, { asc: SX.asc, main: SX.main, lv: S.lv });
      else {
        const o = sxBuild();
        await bgReady(o, () => S.tab === 'sim');
        if (S.tab !== 'sim') return;
        const q = E.make(o);
        sxTune(q);
        SX.B = sxChar(q, q.T.order, q.uq?.uni || {}, { asc: SX.asc, main: SX.main, lv: o.lv });
        // 노드 이름은 직업마다 달라서, 만들면서 바뀐 것을 보고 있던 빌드에 맞게 되돌린다
        if (r) E.label(r.o);
      }
    }
    if (!SX.B) SX.err = '이 스킬은 피해를 계산하지 못해서 돌릴 수 없어요. 다른 주력 스킬을 골라 주세요.';
    else {
      SX.B.charms = sxCharms();
      const a = SX.kind === 'act',
        seed = (Math.random() * 1e9) | 0;
      sxStop();
      SX.mt = (SX.mt + 1) % 3;
      SX.R = SimCore.run(
        SX.B,
        sxP,
        {
          ...(SX.kind === 'boss' ? { boss: SX.boss, diff: +SX.diff } : a ? { act: +SX.tier.slice(1), level: SX.B.lv } : { tier: +SX.tier, mapId: SX.map || null }),
          mode: SX.mode,
          seed
        }
      );
      SX.R.seed = seed;
      SX.view = again ? SX.view : 'sum';
      if (SX.R.boss && SX.view === 'map') SX.view = 'sum';
    }
  } catch (e) {
    console.error(e);
    SX.err = '시뮬레이션을 돌리지 못했어요. 잠시 뒤에 다시 시도해 주세요.';
  } finally {
    busy(-1);
  }
  sxDraw();
}
// ---- 결과 화면
const SX_RAR = () => ({ normal: T('일반', 'Normal'), magic: T('마법', 'Magic'), rare: T('희귀', 'Rare'), unique: T('맵 보스', 'Map boss') }),
  SX_COL = { move: '#6b7a90', normal: '#c9d1dc', magic: '#6fb0ff', rare: '#dcc08a', unique: '#d9743f' },
  SX_ST = () => ({
    critRecently: '최근 치명타',
    ailment: '적 상태 이상',
    curse: '저주·표식',
    rage: T('격노', 'Rage'),
    stationary: '멈춰 있는 동안',
    moving: '이동 중',
    killedRecently: '최근 처치',
    beenHit: '최근 피격',
    fullLife: '생명력 가득',
    lowLife: '낮은 생명력',
    rareUnique: '희귀·고유 적 상대',
    other: '기타 조건'
  }),
  sxGround = { '냉각된 바닥': 'Chilled Ground', '점화된 바닥': 'Ignited Ground', '감전된 바닥': 'Shocked Ground' };
const sxAil = { ignite: ['점화', 'Ignite'], freeze: ['동결', 'Freeze'], shock: ['감전', 'Shock'], poison: ['중독', 'Poison'], bleed: ['출혈', 'Bleeding'], stun: ['기절', 'Stun'], slow: ['감속', 'Slow'], curse: ['저주', 'Curse'], chill: ['냉각', 'Chill'] };
// 진행 기록 한 줄: [색, 제목, 설명, 묶음]
function sxLine(e) {
  const m = L => {
    const O = L.filter(sxOkMod).map(sxT);
    return O.length ? `수정자: ${O.join(', ')}` : '';
  };
  switch (e.k) {
    case 'in':
      return ['normal', '맵 입장', `일반 ${e.normal.toLocaleString()} · 마법 ${e.magic} · 희귀 ${e.rare} · 맵 보스 ${e.boss}`];
    case 'normal':
      return ['normal', `일반 ${e.packs}무리 처치`, `${e.n}마리를 ${e.t.toFixed(1)}초에. 지금까지 ${e.all.toLocaleString()}마리`];
    case 'magic':
      return ['magic', '마법 무리 처치', [`마법 ${e.n}마리와 일반 ${e.esc}마리를 ${e.t.toFixed(1)}초에`, m(e.mods)].filter(Boolean).join('. ')];
    case 'rare':
      return ['rare', `희귀 몬스터 조우: ${e.name}`, m(e.mods), 'big'];
    case 'rareEnd':
      return ['rare', '희귀 몬스터 처치', `${e.t.toFixed(1)}초 걸림`, 'big'];
    case 'boss':
      return ['unique', SX.R.boss ? `보스 조우: ${e.name}` : `맵 보스 조우: ${e.name}`, `생명력 ${fm(e.life)}`, 'big'];
    case 'bossEnd':
      return ['unique', SX.R.boss ? '보스 처치' : '맵 보스 처치', `${e.t.toFixed(1)}초 걸림`, 'big'];
    case 'phase':
      return ['unique', `${e.n}페이즈`, e.names.join(', '), 'big'];
    case 'hit':
      return ['hit', `큰 피해 ${Math.round(e.v).toLocaleString()}`, `${e.name}: ${e.skill === '기본 공격' ? T('기본 공격', 'Basic attack') : e.skill}. 생명력의 ${sxPct(e.pct)}`, 'hit'];
    case 'shrine':
      return ['shrine', `성소 발동: ${sxT(e.name)}`, `${e.text.map(sxT).join(', ')}. ${Math.round(e.t)}초 동안`];
    case 'charm':
      return ['shrine', `호신부 발동: ${chBn(e.name)}`, `${e.t}초 동안`];
  }
  return null;
}
// 같은 순간의 큰 피해는 가장 큰 것 하나만 남긴다
function sxScenes(big) {
  const O = [];
  for (const l of SX.R.log) {
    if (!l.ev || (big && l.ev.k === 'normal' && l.ev.packs < 6)) continue;
    const p = O[O.length - 1];
    if (l.ev.k === 'hit' && p?.ev.k === 'hit' && p.t === l.t) {
      if (l.ev.v > p.ev.v) O[O.length - 1] = l;
      continue;
    }
    O.push(l);
  }
  return O.map(l => [l.t, ...sxLine(l.ev)]);
}
const sxLog = L =>
  `<ol class="sx-log">${L.map(([t, c, a, b]) => `<li><time>${t}</time><i class="${c}"></i><div><b>${esc(a)}</b>${b ? `<small>${esc(b)}</small>` : ''}</div></li>`).join('')}</ol>`;
const sxTable = (H, R) =>
  `<table class="sx-t"><thead><tr>${H.map((h, i) => `<th scope="col"${i ? ' class="n"' : ''}>${h}</th>`).join('')}</tr></thead><tbody>${R.map(w => `<tr><th scope="row">${w[0]}</th>${w.slice(1).map(x => `<td class="n">${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
function sxSum() {
  const R = SX.R,
    N = SX_RAR(),
    ST = SX_ST(),
    st = Object.entries(R.stats).filter(([, s]) => s.n),
    G = new Map();
  for (const e of SX.B.gains) {
    const k = SimCore.stateOf(e);
    if (k === 'other') continue;
    G.set(k, (1 + (G.get(k) || 0)) * (1 + e.gain) - 1);
  }
  const L = sxScenes(1).filter(z => SX.f === 'all' || z[4] === SX.f || (SX.f === 'big' && z[1] === 'unique')),
    F = [
      ['all', '전체'],
      ['big', '희귀·보스'],
      ['hit', '큰 피해']
    ],
    fight =
      sxTable(
        ['등급', '처치', '싸운 시간', '마리당', '받은 피해'],
        st.map(([k, s]) => [N[k], s.n.toLocaleString(), sxSec(s.t), (s.t / s.n).toFixed(2) + T('초', 's'), fm(s.dmg)])
      ) +
      `<h4>${'조건부 효과가 켜져 있던 시간'}</h4>` +
      ([...G]
        .sort((a, b) => b[1] - a[1])
        .map(([k, v]) => {
          const p = R.uptime[k] || 0;
          return `<div class="sx-m"><div><span>${ST[k]}</span><b>${sxPct(p)}</b></div><i><u style="width:${sxPct(p)}"></u></i><small>${`켜져 있으면 DPS ${sxPct(v)} 증가`}</small></div>`;
        })
        .join('') || `<p class="dim">${'이 빌드에는 조건부 피해 효과가 없어요.'}</p>`),
    danger = R.biggest.v
      ? `<p><b>${esc(`${N[R.biggest.rar]} · ${R.biggest.name}`)}</b></p><p class="dim">${esc(R.biggest.skill === '기본 공격' ? T('기본 공격', 'Basic attack') : R.biggest.skill)}</p><p>${`한 번에 ${Math.round(R.biggest.v).toLocaleString()} 피해. 생명력과 보호막 합계의 ${sxPct(R.biggest.v / R.pool)}예요.`}</p>`
      : `<p class="dim">${'맞은 공격이 없어요.'}</p>`,
    filters = `<div class="sx-f" role="group" aria-label="${'장면 고르기'}">${F.map(([k, t]) => `<button type="button" class="btn${SX.f === k ? ' on' : ''}" aria-pressed="${SX.f === k}" data-sx="filter" data-v="${k}">${t}</button>`).join('')}</div>`;
  return `<div class="sx-body sx-3">${sxBox('① 전투 결과', fight)}${sxBox('② 주요 장면', sxLog(L), '', filters)}<div class="sx-col">${sxBox(R.boss ? '③ 보스 정보' : '③ 이번 맵 옵션', R.boss ? sxBossInfo() : sxWay(), 'grow')}${sxBox('④ 가장 위험했던 공격', danger)}</div></div>`;
}
function sxBossInfo() {
  const b = sxP.pinnacle.find(x => x.name === SX.R.map),
    k = b.life_known[SX.diff];
  return `<ul class="sx-ul"><li><small>${'보스'}</small>${esc(b.name)}</li><li><small>${'지역 레벨'}</small>${SX.R.level}</li><li><small>${'생명력'}</small>${k ? `${SX_LIFE(k.label)} ${sxMil(k.life)}` : `${sxMil(b.life_estimate)} (추정)`}</li></ul><p class="dim sx-tip">${'보스의 패턴 회피와 무적 시간은 실제 기록으로 맞추지 않은 가정값이에요.'}</p>`;
}
function sxRoute() {
  const R = SX.R,
    logs = sxScenes().filter(z => z[4] === 'big' || z[1] === 'magic' || z[1] === 'rare' || z[1] === 'unique'),
    sec = t => t.split(':').reduce((a, v) => a * 60 + +v, 0),
    list = `<ol class="sx-log">${logs.map(([t, c, a, b]) => `<li><button type="button" data-sx="jump" data-v="${sec(t)}"><time>${t}</time><i class="${c}"></i><div><b>${esc(a)}</b>${b ? `<small>${esc(b)}</small>` : ''}</div></button></li>`).join('')}</ol>`;
  if (R.boss) return `<div class="sx-body">${sxBox('진행 기록', sxLog(sxScenes()))}</div>`;
  const lv = `<div class="sx-f" role="group" aria-label="${'몬스터 수'}"><span class="dim">${'몬스터 수'}</span>${SX_MODE()
      .map(([k, t]) => `<button type="button" class="btn${SX.mode === k ? ' on' : ''}" aria-pressed="${SX.mode === k}" data-sx="mode" data-v="${k}">${t}</button>`)
      .join('')}</div><div class="sx-lg">${['normal', 'magic', 'rare', 'unique'].map(k => `<span><i style="background:${SX_COL[k]}"></i>${SX_RAR()[k]}</span>`).join('')}</div>`,
    map = `${sxRouteSvg()}<div class="sx-ctl"><button type="button" class="btn sx-run" data-sx="play">${'재생'}</button><input type="range" data-rt min="0" max="${R.total}" step="0.1" aria-label="${'시각'}"><b data-rc></b></div><p class="dim" data-rk></p><p class="dim sx-tip">${`${SX_MT()[SX.mt]} 가상 맵이에요. 게임의 실제 지형과 동선이 아니에요.`}</p>`;
  return `<div class="sx-body sx-route">${sxBox('① 이동 경로', map, '', lv)}${sxBox('② 진행 기록 (누르면 그 시각으로 이동)', list)}</div>`;
}
const sxWay = () => (SX.R.waystone.length ? `<ul class="sx-ul">${SX.R.waystone.map(t => `<li>${esc(sxT(t))}</li>`).join('')}</ul>` : `<p class="dim">${'옵션이 없는 지역이에요.'}</p>`);
function sxTrig() {
  const R = SX.R,
    sec = t => (t.sec ? `${Math.round(t.sec)}${T('초', 's')}` : '-'),
    of = f => R.triggers.filter(f),
    box = (t, L, H = ['이름', '횟수', '켜져 있던 시간']) => sxBox(t, L.length ? sxTable(H, L) : `<p class="dim">${'없음'}</p>`);
  return `<div class="sx-body sx-eq">${box(
    '내 호신부',
    of(t => t.source === '호신부').map(t => [esc(chBn(t.name)), t.count, sec(t)])
  )}${box(
    '성소와 바닥',
    of(t => t.kind === 'map').map(t => [esc(sxGround[t.name] ? T(t.name, sxGround[t.name]) : sxT(t.name)), t.count, sec(t)])
  )}${box(
    '몬스터',
    of(t => t.kind === 'foe' && (sxAil[t.name] || sxOkMod(t.name))).map(t => [esc(sxAil[t.name] ? T(...sxAil[t.name]) : sxT(t.name)), t.count]),
    ['이름', '횟수']
  )}</div>`;
}
function sxUse() {
  const B = SX.B,
    gem = n => D.P.find(p => p.n === n),
    d = B.d,
    f = (a, b) => `<div><dt>${a}</dt><dd>${b}</dd></div>`,
    sel = B.gear.find(x => x.k === SX.gs && x.z) || B.gear.find(x => x.z),
    grid = `<div class="sx-gear">${B.gear
      .map(
        x =>
          `<button type="button" class="sx-g g-${x.z ? x.z.rar : 'em'}${sel === x ? ' on' : ''}" style="grid-area:${GAREA[x.k]}" data-sx="gear" data-v="${esc(x.k)}"><small>${esc(T(x.kn, x.k))}</small>${x.z ? `<span class="sx-pic">${x.z.pic}</span><b>${esc(x.z.n1)}</b>` : `<b class="dim">${'비어 있음'}</b>`}</button>`
      )
      .join('')}</div><h4>${'호신부'}</h4><p>${B.charms.map(c => esc(chBn(c.name))).join(', ') || '없음'}</p>`,
    det = sel
      ? `<p class="sx-gn g-${sel.z.rar}"><b>${esc(sel.z.n1)}</b></p><p class="dim">${esc(sel.z.n2)}</p><ul class="sx-ul">${sel.z.lines.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`
      : `<p class="dim">${'착용한 장비가 없어요.'}</p>`,
    stats = `<dl class="sx-dl">${f('일반 몬스터 상대 DPS', fm(B.x.a.dps))}${f('초당 사용', (B.rate || 0).toFixed(2))}${f('생명력', fm(d.life))}${f('보호막', fm(d.es))}${f('방어도', fm(d.ar))}${f('회피', fm(d.ev))}${f('이동 속도', sxPct(d.ms))}${f('저항', d.res.map(v => Math.round(v) + '%').join(' / '))}${f('패시브', `${B.pts}점`)}</dl><ul class="sx-ul"><li><small>${'주력 스킬'}</small>${esc(gn(D.G0.find(g => g.n === B.main) || { n: B.main }))} <span class="dim">${`이번 판 ${SX.R.mainUses.toLocaleString()}번 사용`}</span></li><li><small>${'보조 젬'}</small>${
      B.sup
        .map(gem)
        .filter(Boolean)
        .map(g => esc(gn(g)))
        .join(', ') || '없음'
    }</li></ul>`;
  return `<div class="sx-body sx-eq">${sxBox('① 착용 장비', grid)}${sxBox('② 장비 옵션', det)}${sxBox('③ 능력치 · 스킬', stats)}</div>`;
}
function sxMapV() {
  const R = SX.R;
  return `<div class="sx-body sx-2c">${sxBox('이번 맵 옵션', sxWay())}${sxBox(
    '맵 정보',
    `<ul class="sx-ul"><li><small>${'지역 레벨'}</small>${R.level}</li><li><small>${'몬스터 수'}</small>${`일반 ${R.cnt.normal.toLocaleString()} · 마법 ${R.cnt.magic} · 희귀 ${R.cnt.rare}`}</li><li><small>${'성소'}</small>${R.shrines.map(n => esc(sxT(n))).join(', ') || '없음'}</li></ul>
<p class="dim sx-tip">${'이동 시간, 한 번에 맞히는 몬스터 수, 보스를 때리는 시간 비율은 실제 기록으로 맞추지 않은 가정값이에요. 다른 빌드와 견줄 때 쓰고, 시간 자체는 참고로만 보세요.'}</p>`
  )}</div>`;
}
function sxRes() {
  const R = SX.R,
    B = SX.B,
    N = SX_RAR(),
    seg = [['move', '이동', Math.max(0, R.total - R.fight)], ...Object.entries(R.stats).map(([k, s]) => [k, N[k], s.t])].filter(z => z[2] > 0.05),
    V = [
      ['sum', '한눈에 보기'],
      ['log', R.boss ? '진행 기록' : '진행 기록 · 이동 경로'],
      ['trig', '발동한 효과'],
      ['use', '스킬과 장비'],
      ...(R.boss ? [] : [['map', '맵 옵션']])
    ],
    stat = (a, b, c) => `<div><small>${a}</small><b>${b}</b><small>${c}</small></div>`,
    area = R.boss ? '최종 보스' : sxArea(SX.tier),
    mode = R.boss ? '' : `몬스터 수 ${SX_MODE().find(m => m[0] === R.mode)?.[1] || ''}`;
  return `<div class="sx-bar sx-rb"><div><h2>${esc(`${cn(D.C[B.asc.cls].n)} · ${cn(B.asc.a)}, ${gn(D.G0.find(g => g.n === B.main) || { n: B.main })}`)}</h2><p class="dim">${esc([`${B.lv}레벨`, R.map.replace(/ \(Map\)$/, ''), area, mode].filter(Boolean).join(' · '))}</p></div><div class="sx-btn"><button type="button" class="btn" data-sx="back">${'플레이어와 맵 바꾸기'}</button><button type="button" class="btn sx-run" data-sx="again">${'같은 조건으로 다시 돌리기'}</button></div></div>
${
  SX.view === 'sum'
    ? `<section class="sx-card sx-top"><div class="sx-time"><small>${R.boss ? '보스를 잡은 시간' : '맵을 깬 시간'}</small><b>${sxClock(R.total)}</b></div><div class="sx-seg"><div class="sx-sb" role="img" aria-label="${esc(seg.map(z => `${z[1]} ${sxSec(z[2])}`).join(', '))}">${seg.map(([k, , v]) => `<i style="flex-grow:${v.toFixed(2)};background:${SX_COL[k]}"></i>`).join('')}</div><div class="sx-lg">${seg.map(([k, t, v]) => `<span><i style="background:${SX_COL[k]}"></i>${t} <b>${sxSec(v)}</b></span>`).join('')}</div></div>
<div class="sx-st">${stat('DPS', fm(B.x.a.dps), '일반 몬스터 상대')}${stat('생명력', fm(B.d.life), B.d.es > 0 ? `보호막 ${fm(B.d.es)}` : '보호막 없음')}${stat('가장 큰 한 방', fm(R.biggest.v), `합계의 ${sxPct(R.biggest.v / R.pool)}`)}</div></section>`
    : ''
}
<div class="sx-tabs" role="group" aria-label="${'결과 보기'}">${V.map(([k, t]) => `<button type="button" aria-pressed="${SX.view === k}" data-sx="view" data-v="${k}">${t}</button>`).join('')}</div>
${{ sum: sxSum, log: sxRoute, trig: sxTrig, use: sxUse, map: sxMapV }[SX.view]()}`;
}
function sxDraw() {
  const el = $('t-sim');
  if (S.tab !== 'sim' || !D || !E) return;
  sxStop();
  sxPage(SX.R ? sxRes() : sxPick());
  if (SX.R && SX.view === 'log' && !SX.R.boss) sxSeek(sxMM?.R === SX.R ? SX.t : 0);
  if (!sxP)
    sxLoad()
      .then(() => S.tab === 'sim' && !SX.R && document.activeElement?.id !== 'sxq' && sxDraw())
      .catch(() => {});
}
$('t-sim').addEventListener('input', e => {
  if (e.target.dataset.rt !== undefined) {
    if (SX.timer) sxPlay();
    return sxSeek(+e.target.value);
  }
  if (e.target.id !== 'sxq') return;
  SX.q = e.target.value;
  $('sxl').innerHTML = sxList();
  $('sxl').scrollTop = 0;
});
$('t-sim').addEventListener('keydown', e => {
  // 엔터: 맨 위 결과를 고른다
  if (e.target.id === 'sxq' && e.key === 'Enter' && SX.q.trim() && !e.isComposing) $('sxl').querySelector('.sx-row')?.click();
});
$('t-sim').addEventListener('change', e => {
  const { sxs, sxc } = e.target.dataset;
  if (!sxs && !sxc) return;
  if (sxs) SX[sxs] = sxs === 'lv' ? +e.target.value : e.target.value;
  else SX.ch[sxc] = e.target.value;
  if (sxs === 'lv') SX.B = null;
  sxSave();
});
$('t-sim').addEventListener('click', e => {
  const b = e.target.closest('[data-sx]');
  if (!b || b.disabled) return;
  const v = b.dataset.v;
  switch (b.dataset.sx) {
    case 'pick': {
      const [c, a, g] = v.split('|');
      if (a) SX.asc = { cls: +c, a };
      if (g) SX.main = g;
      // 먼저 고른 것과 같이 쓸 수 없으면 먼저 고른 쪽을 비운다
      if (SX.asc && sxGem() && !sxCan(SX.asc, sxGem())) SX[a ? 'main' : 'asc'] = null;
      SX.q = '';
      SX.mine = 0;
      SX.B = null;
      SX.err = '';
      sxSave();
      sxDraw();
      $(SX.asc && SX.main ? 't-sim' : 'sxq').focus?.();
      return;
    }
    case 'clear':
      SX[v] = null;
      SX.mine = 0;
      SX.B = null;
      SX.q = '';
      sxSave();
      sxDraw();
      $('sxq').focus();
      return;
    case 'mine':
      SX.asc = { cls: S.cls, a: S.asc };
      SX.main = r.P.g.n;
      SX.lv = S.lv;
      SX.mine = 1;
      SX.B = null;
      SX.q = '';
      sxDraw();
      return;
    case 'run':
      return void sxGo();
    case 'again':
      return void sxGo(1);
    case 'back':
      SX.R = null;
      return sxDraw();
    case 'kind':
      SX.kind = v;
      if (v === 'act' && SX.tier[0] !== 'a') SX.tier = 'a6';
      if (v === 'tier' && SX.tier[0] === 'a') SX.tier = '15';
      sxSave();
      return sxDraw();
    case 'tier':
      SX.tier = v;
      sxSave();
      return sxDraw();
    case 'boss':
      SX.boss = v;
      SX.diff = 0;
      sxSave();
      return sxDraw();
    case 'mode':
      SX.mode = v;
      sxSave();
      return void sxGo(1);
    case 'play':
      return sxPlay();
    case 'jump':
      if (SX.timer) sxPlay();
      return sxSeek(+v);
    case 'gear':
      SX.gs = v;
      return sxDraw();
    case 'view':
      SX.view = v;
      return sxDraw();
    case 'filter':
      SX.f = v;
      return sxDraw();
  }
});
