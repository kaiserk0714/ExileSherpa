// 레벨 구간 시뮬레이션: 한 직업·전직으로 레벨 1~95를 구간별로 나눠, 구간마다 그 레벨에 쓸 수 있는 주력 스킬 후보를 모두
// 빌드로 만들고(장비 판단 포함) 그 구간 지역(1~6장 지역, 엔드게임, 15티어 맵)에서 시뮬레이션한다. 후보마다 결과를 기록으로 쌓는다.
// Level-run simulation: for one class/ascendancy, build every main-skill candidate per level segment (with gear planning),
// simulate it in that segment's areas (acts 1-6, endgame, tier-15 maps) and append every result to the simulation log.
//
// 사용: (src에서) node tools/sim/level-run.js <직업> <전직> [구간 묶음 act|guide] [구간 번호들 예: 0,1,2] [시간 한도 초]
//   act: 장 단위 8구간, guide: 사이트 가이드의 9구간(1~5, 6~13 … 90~100). 예: node tools/sim/level-run.js Duelist Knight guide
// 기록: data/sim-log/YYYY-MM-DD.jsonl (한 줄에 후보 하나). 같은 실행 묶음·구간·후보가 이미 있으면 건너뛰어 이어서 돈다
// 구간별 선택 결과: data/sim-log/pick-<직업>-<전직>.json
const fs = require('fs'), vm = require('vm'), path = require('path');
const SRC = path.resolve(__dirname, '../..'), DIST = path.resolve(SRC, '../dist'), MECH = path.join(DIST, 'mechanics');
const LOG = path.join(SRC, 'data/sim-log');
const jl = f => fs.readFileSync(path.join(MECH, f), 'utf8').trim().split('\n').map(l => JSON.parse(l));
const [CLS = 'Duelist', ASC = 'Knight', PRESET = 'act', SEGS = '', LIMIT = '0'] = process.argv.slice(2);
const T0 = Date.now(), LIM = +LIMIT * 1000;
// 전직마다 꼭 찍을 노드(사람이 정한 빌드 방향). 나이트: 존경받는 스승(종자 소환)
const PIN = { Knight: ['Esteemed Mentor'] }[ASC] || null;

const D = JSON.parse(fs.readFileSync(path.join(SRC, 'data/data.json'), 'utf8'))[0];
D.G0 = D.G;
D.G = [...D.G, ...(D.GR || [])];
// 엔진은 engine/files.txt 순서로, 메카닉 자료를 먼저 읽는다
const ENG = require(path.join(SRC, 'engine', 'load.js'));
Object.assign(global, ENG.loadEngine());
const MX = makeMech(ENG.loadMechanics(path.resolve(SRC, '../dist')));
addGranted(D, MX);
const E = makeEngine(D, D.ASC, D.SPI, MX), K = makeCalc(D, E);
K.dfn = makeDef(D, E);
E.opt.pickSup = K.pickSup;
E.opt.nodeVal = K.nodeVal;
E.opt.objective = K.objective;
// 시뮬레이션 계산은 엔진 안에 있다(engine/sim-core.js, engine/gear-plan.js, engine/companion.js)
const SC = SimCore, GP = GearPlan;
const P = SC.prepare({ levels: jl('monster-levels.jsonl'), monsters: jl('monster-details.jsonl'), areas: jl('world-areas.jsonl'), rules: jl('monster-rules.jsonl'), waystone: jl('waystone-mods.jsonl'), modPool: jl('monster-mod-pool.jsonl'), players: jl('player-sources.jsonl'), calibration: JSON.parse(fs.readFileSync(path.join(MECH, 'manifest.json'))).counts.pinnacle_life_calibration });
const ctx = {
  D, E, K, RES: makeRes(D, E), A: JSON.parse(fs.readFileSync(path.join(DIST, 'affix.json'), 'utf8')),
  skillFx: new Map(jl('catalog.jsonl').filter(c => c.skill_effects).map(c => [c.name.en, c.skill_effects])),
  uniqFx: new Map(jl('equipment-sources.jsonl').map(c => [c.name.en, c]))
};
ctx.M = MX; // 반려수(종자) 계산은 엔진 Companion이 메카닉 자료 규칙으로 한다
ctx.charms = P.charmBases.filter(b => ['Thawing Charm', 'Staunching Charm', 'Silver Charm'].includes(b.name)).map(b => ({ name: b.name, event: b.trigger_event, used: b.values.charges_used, max: b.values.charges_max, duration: b.values.duration, buff: b.text.join(', ') }));

// 구간: 1~6장은 그 장 지역, 엔드게임은 8티어 맵(지역 레벨 72), 마지막은 15티어 맵
const SEG_ACT = [
  { n: '1장', f: 1, t: 15, act: 1 },
  { n: '2장', f: 16, t: 32, act: 2 },
  { n: '3장', f: 33, t: 45, act: 3 },
  { n: '4장', f: 46, t: 53, act: 4 },
  { n: '5장', f: 54, t: 60, act: 5 },
  { n: '6장', f: 61, t: 64, act: 6 },
  { n: '엔드게임 시작', f: 65, t: 80, tier: 8 },
  { n: '15티어 맵', f: 81, t: 95, tier: 15 }
];
// 사이트 가이드 9구간: 구간 끝 레벨의 장 지역에서 돈다(1장 1~15, 2장 16~32, 3장 33~45, 4장 46~53, 5장 54~60, 6장 61~64). 8·9구간은 15티어 맵
const SEG_GUIDE = [
  { n: '1장 시작', f: 1, t: 5, act: 1 },
  { n: '1장', f: 6, t: 13, act: 1 },
  { n: '1~2장', f: 14, t: 21, act: 2 },
  { n: '2장', f: 22, t: 30, act: 2 },
  { n: '2~3장', f: 31, t: 40, act: 3 },
  { n: '3~4장', f: 41, t: 51, act: 4 },
  { n: '4~6장', f: 52, t: 64, act: 6 },
  { n: '맵핑 시작', f: 65, t: 89, tier: 15 },
  { n: '엔드게임', f: 90, t: 95, tier: 15 }
];
const SEG = PRESET === 'guide' ? SEG_GUIDE : SEG_ACT;
const SEEDS = [11, 22, 33];
// 실행 묶음: 엔진·시뮬레이터·기제 데이터가 바뀌면 새 묶음으로 쌓인다
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36); };
const ENGINE_V = ENG.engineHash();
const DATA_V = JSON.parse(fs.readFileSync(path.join(MECH, 'manifest.json'))).exilesherpa_version;
const RUN = `${CLS}-${ASC}-${PRESET}${PIN ? '-pin' : ''}-${ENGINE_V}`;

// 사이트 레벨업 규칙: 그 레벨에 못 구하는 스킬은 빼고, 보조 젬은 구할 수 있는 단계와 칸 수로 줄인다 (app/core/compute.js와 같음)
const gemLv = g => K.GL[Math.max(1, g.T || 1) - 1] || 1;
const gsD = l => (l > 65 ? 5 : l > 45 ? 4 : l > 25 ? 3 : 2);
const supLv = [1, 1, 16, 33, 45, 55];
function trimLevel(r, lv) {
  if (lv >= 66) return r;
  const k = gsD(lv), tr = [1, 2, 3, 4, 5].filter(t => supLv[t] <= lv).pop();
  const ok = z => gemLv(z.g) <= lv;
  const dn = (L, g) => { const F = new Set(); return (L || []).map(q => ({ ...q, s: K.lower(q.s, tr, g) })).filter(q => q.s && !F.has(q.s.f || q.s.n) && F.add(q.s.f || q.s.n)); };
  const c = z => { const n = (z.lin || []).length; z.sup = (z.sup || []).slice(0, Math.max(0, k - n)); if (n) z.lin = z.lin.slice(0, k); };
  r.F = r.F.filter(ok);
  r.S.use = r.S.use.filter(z => ok(z) || ((r.S.spent -= z.c), 0));
  r.S.add = r.S.add.filter(z => z.main || ok(z));
  for (const z of [...r.F, ...r.S.use, ...r.S.add]) if (!z.main) z.sup = dn(z.sup, z.g);
  const R = K.stages(r).rows, w = R.filter(x => x.lv <= lv).pop() || R[0];
  r.U.main = w ? w.g.map(q => ({ s: q.s, v: 0, pct: 0 })) : dn(r.U.main, r.P.g).slice(0, k);
  r.U.alt = dn(r.U.alt, r.P.g).filter(q => !r.U.main.some(m => m.s === q.s));
  r.F.forEach(c); r.S.use.forEach(c); r.S.add.forEach(c);
  return r;
}

// 찍은 전직 노드가 주는 스킬(종자 소환 등)을 장착한다. 스킬 창 9칸은 쓰지 않는다. 계산 자료가 없으면 피해·생존에는 아직 안 들어간다
function equipGranted(r) {
  const an = E.AN[ASC];
  for (const i of r.A.order)
    for (const s of (an && an.get(i)?.s) || []) {
      const m = (D.S[s]?.[0] || '').match(/^Grants Skill: (?:Level \(?[\d-]+\)? )?(.+)$/);
      const g = m && D.G.find(q => q.n === m[1]);
      if (g && g !== r.P.g && !r.F.some(z => z.g === g)) r.F.push({ g, sup: [], lin: [], v: 0, k: '전직 부여 스킬', role: 'granted' });
    }
  return r;
}
// 결과 점수: 클리어 시간을 기본으로, 한 방에 풀의 40%를 넘게 맞거나 저항이 비면 손해를 준다 (작을수록 좋음)
const score = m => m.clear * (1 + Math.max(0, m.big - 0.4) * 2) * (1 + m.gap / 100);

fs.mkdirSync(LOG, { recursive: true });
const day = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
const logFile = path.join(LOG, day + '.jsonl');
const done = new Set();
for (const f of fs.readdirSync(LOG).filter(f => f.endsWith('.jsonl')))
  for (const l of fs.readFileSync(path.join(LOG, f), 'utf8').split('\n')) if (l) { try { const o = JSON.parse(l); if (o.run === RUN) done.add(o.seg + '|' + o.main); } catch (e) {} }

const cls = D.C.findIndex(c => c.n === CLS), c = D.C[cls];
const want = SEGS ? SEGS.split(',').map(Number) : SEG.map((_, i) => i);
// 반려수 메타 젬을 주는 전직 노드: 메카닉 자료(부여 관계 + 메타·반려수 태그)로 가린다
const COMP_NODES = new Set(MX.granted().filter(g => MX.isMeta(g.name) && MX.isCompanion(g.name)).flatMap(g => g.from.filter(f => f.type === 'ascendancy_node').map(f => f.name)));
const squire = id => COMP_NODES.has(((E.AN[ASC] && E.AN[ASC].get(id)) || {}).n);
let stop = false;
for (const si of want) {
  const sg = SEG[si], L = sg.t;
  ctx.runOpt = sg.act ? { act: sg.act, level: L } : {};
  const tier = sg.tier || 15;
  const mains = D.G0.filter(g => E.isMain(g) && gemLv(g) <= L && E.weaponsFor(g, CLS, ASC).length);
  process.stderr.write(`[${sg.n} 레벨 ${sg.f}~${L}] 후보 ${mains.length}개, 이미 기록 ${mains.filter(g => done.has(si + '|' + g.n)).length}개\n`);
  for (const g of mains) {
    if (done.has(si + '|' + g.n)) continue;
    if (LIM && Date.now() - T0 > LIM) { stop = true; break; }
    const t0 = Date.now();
    const row = { ts: new Date().toISOString(), run: RUN, kind: 'level-run', preset: PRESET, pin: PIN, engine: ENGINE_V, data: DATA_V, assume: SC.ASSUME, cls: CLS, asc: ASC, seg: si, segName: sg.n, from: sg.f, lv: L, area: sg.act ? `${sg.act}장` : `${tier}티어 맵`, main: g.n, mainKo: g.k, seeds: SEEDS };
    try {
      const opt = { cls, asc: ASC, main: D.G.indexOf(g), lv: L, style: 'bal', weapon: E.weaponsFor(g, CLS, ASC)[0], boost: [], uni: 1, qp: 1, pin: PIN };
      const CT = GP.chooseTree(ctx, opt);
      const r = equipGranted(trimLevel(CT.r, L));
      const plan = GP.plan(ctx, r, P, SC, { tier, seeds: SEEDS });
      const M = plan.after;
      Object.assign(row, {
        weapon: r.P.weapon, defense: plan.dt.type, treeLabel: CT.tries.find(t => t.chosen)?.label,
        dps: Math.round(M.dps), life: M.life, es: M.es, res: M.res, resGap: M.gap,
        clear: Math.round(M.clear), taken: Math.round(M.taken), big: +M.big.toFixed(3), score: Math.round(score(M)),
        sup: (r.U.main || []).map(q => q.s.n), helpers: (r.F || []).map(z => [z.g.n, (z.sup || []).map(q => q.s.n)]),
        spirit: (r.S.use || []).map(z => z.g.n), uniques: Object.entries(plan.uni).map(([k, u]) => [k, u.n]),
        asc: r.A.order.length, squire: r.F.some(z => MX.isMeta(z.g.n) && MX.isCompanion(z.g.n)), squireCalc: !!M.squire,
        tree: [...r.T.order], ascNodes: [...r.A.order], gearSlots: plan.gear.map(e => [e.id, e.sl, e.key || '']),
        sq: M.squire ? { skill: M.squire.skill, weapon: M.squire.weapon, sup: M.squire.sup, base: Math.round(M.squire.base), mult: +M.squire.mult.toFixed(3), dps: Math.round(M.squire.dps) } : null,
        passives: r.T.order.length, gains: (M.gains || []).map(e => [e.k, +e.gain.toFixed(3)])
      });
    } catch (e) {
      row.error = String(e && e.message || e);
    }
    row.ms = Date.now() - t0;
    fs.appendFileSync(logFile, JSON.stringify(row) + '\n');
    done.add(si + '|' + g.n);
    process.stderr.write(`  ${g.k} ${row.error ? '오류 ' + row.error : `클리어 ${row.clear}초 점수 ${row.score}`} (${row.ms}ms)\n`);
  }
  if (stop) break;
}

// 구간별로 가장 좋은 후보를 고른다 (지금까지 쌓인 이 실행 묶음 기록 전체에서)
const rows = [];
for (const f of fs.readdirSync(LOG).filter(f => f.endsWith('.jsonl')))
  for (const l of fs.readFileSync(path.join(LOG, f), 'utf8').split('\n')) if (l) { try { const o = JSON.parse(l); if (o.run === RUN && !o.error && o.score > 0) rows.push(o); } catch (e) {} }
const pick = SEG.map((sg, i) => {
  const R = rows.filter(o => o.seg === i).sort((a, b) => a.score - b.score);
  return { ...sg, n: sg.n, total: R.length, best: R[0] || null, top: R.slice(0, 10).map(o => [o.mainKo, o.score, o.clear]) };
});
// 구간 1등 빌드는 같은 조건으로 다시 만들어 장비를 그대로 남긴다(가이드에 시뮬레이터 장비를 넣기 위해). 고유를 낀 칸은 고유 이름만
for (const [i, z] of pick.entries()) {
  if (!z.best) continue;
  const sg = SEG[i], g = D.G.find(q => q.n === z.best.main);
  ctx.runOpt = sg.act ? { act: sg.act, level: sg.t } : {};
  try {
    const opt = { cls, asc: ASC, main: D.G.indexOf(g), lv: sg.t, style: 'bal', weapon: E.weaponsFor(g, CLS, ASC)[0], boost: [], uni: 1, qp: 1, pin: PIN };
    const CT = GP.chooseTree(ctx, opt), r = equipGranted(trimLevel(CT.r, sg.t)), plan = GP.plan(ctx, r, P, SC, { tier: sg.tier || 15, seeds: SEEDS });
    z.gear = plan.gear.filter(e => !plan.uni[e.id] && e.base).map(e => ({ id: e.id, b: Array.isArray(e.base) ? e.base[0] : e.base, l: (e.mods || []).map(m => m[0]) }));
    z.uni = Object.fromEntries(Object.entries(plan.uni).map(([k, u]) => [k, u.n]));
    z.check = { dps: Math.round(plan.after.dps), clear: Math.round(plan.after.clear) };
  } catch (e) {
    z.gearError = String(e && e.message || e);
  }
}
fs.writeFileSync(path.join(LOG, `pick-${CLS}-${ASC}-${PRESET}.json`), JSON.stringify({ run: RUN, engine: ENGINE_V, data: DATA_V, at: new Date().toISOString(), segments: pick }, null, 1));
process.stderr.write(stop ? `시간 한도로 멈춤. 다시 실행하면 이어서 돌아요\n` : `끝\n`);
