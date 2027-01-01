// 무작위 빌드 일괄 점검: 직업·전직·주력을 무작위로 골라 빌드를 만들고 장비 판단과 맵 시뮬레이션을 돌려
// 이상한 항목(저항 부족, 방어 방식과 안 맞는 방어, 보조 스킬·정신력 부족, 너무 긴 클리어, 위험한 한 방 등)을 뽑는다.
// Batch check: random class/ascendancy/main builds through gear planning and map simulation, flagging anomalies.
// 사용: (src에서) node tools/sim/batch-check.js [빌드 수=30] [씨앗=1] > 결과.json
const fs = require('fs'), vm = require('vm'), path = require('path');
const SRC = path.resolve(__dirname, '../..'), DIST = path.resolve(SRC, '../dist'), MECH = path.join(DIST, 'mechanics');
const N = +(process.argv[2] || 30), SEED = +(process.argv[3] || 1);
const jl = f => fs.readFileSync(path.join(MECH, f), 'utf8').trim().split('\n').map(l => JSON.parse(l));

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
ctx.charms = P.charmBases.filter(b => ['Thawing Charm', 'Staunching Charm', 'Silver Charm'].includes(b.name)).map(b => ({ name: b.name, event: b.trigger_event, used: b.values.charges_used, max: b.values.charges_max, duration: b.values.duration, buff: b.text.join(', ') }));
const SPR = makeSpirit(D, E);

let s = SEED >>> 0;
const R = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
const pick = a => a[Math.floor(R() * a.length)];

const out = [];
for (let i = 0; i < N; i++) {
  const cls = Math.floor(R() * D.C.length), c = D.C[cls], asc = pick(c.as_)[0];
  const mains = D.G0.filter(g => E.isMain(g) && E.weaponsFor(g, c.n, asc).length);
  const g = pick(mains), main = D.G.indexOf(g);
  const row = { i, cls: c.n, asc, main: g.n, mainKo: g.k };
  const t0 = Date.now();
  try {
    const CT = GP.chooseTree(ctx, { cls, asc, main, lv: 95, style: 'bal', weapon: E.weaponsFor(g, c.n, asc)[0], boost: [], uni: 1, qp: 0 });
    const r = CT.r;
    const plan = GP.plan(ctx, r, P, SC, { tier: 15 });
    const M = plan.after;
    // 사이트처럼 장비 정신력을 더한 실제 정신력 예산
    let spirit = null;
    try { const z = { ...r, E: plan.gear }; SPR.apply(z, r.T.order, plan.uni); spirit = { budget: z.S.budget, tot: z.S.tot, used: z.S.spent }; } catch (e) { spirit = { err: e.message }; }
    const gearSpirit = plan.gear.flatMap(e => (e.mods || []).filter(m => /to Spirit$/.test(m[0])).map(m => e.sl));
    row.defense = plan.dt.type;
    row.weapon = (plan.gear.find(e => e.sl === '무기') || {}).key;
    row.offhand = !!plan.gear.find(e => e.sl === '보조');
    row.life = M.life; row.es = M.es; row.res = M.res; row.resGap = M.gap;
    row.dps = Math.round(M.dps);
    row.helpers = (r.F || []).map(z => z.g.n);
    row.helperSup = (r.F || []).map(z => (z.sup || []).length);
    row.spiritGems = ((r.S && r.S.use) || []).map(z => z.g.n);
    row.spirit = spirit; row.gearSpirit = gearSpirit;
    row.uniques = Object.entries(plan.uni).map(([k, u]) => `${k}:${u.n}:${(plan.rows.find(z => z.slotId === k && z.u === u) || {}).basis || ''}`);
    row.clear = Math.round(M.clear); row.taken = Math.round(M.taken); row.big = Math.round(M.big * 100);
    // 이상 항목
    const f = [];
    if (!M.dps) f.push('DPS 0');
    if (M.gap > 0) f.push(`저항 부족 ${Math.round(M.gap)}`);
    if (row.defense === 'es' && M.es < 4750) f.push(`보호막 빌드인데 보호막 ${M.es}`);
    if (row.defense === 'life' && M.life < 3000) f.push(`생명력 ${M.life}`);
    if (row.helpers.length < 3) f.push(`보조 스킬 ${row.helpers.length}개`);
    if (row.helperSup.some(n => n === 0)) f.push('보조젬 없는 보조 스킬');
    if (row.spiritGems.length < 2) f.push(`정신력 젬 ${row.spiritGems.length}개`);
    if (spirit && spirit.tot > (spirit.used || 0) + 29) f.push(`정신력 남음 ${spirit.tot - spirit.used}`);
    if (M.clear > 600) f.push(`클리어 ${Math.round(M.clear / 60)}분`);
    if (M.big > 0.6) f.push(`큰 한 방 풀의 ${Math.round(M.big * 100)}%`);
    row.flags = f;
  } catch (e) {
    row.error = e.message;
    row.flags = ['오류'];
  }
  row.ms = Date.now() - t0;
  out.push(row);
  process.stderr.write(`${i + 1}/${N} ${row.cls}/${row.asc} ${row.main} ${row.ms}ms ${row.flags.join(', ')}\n`);
}
process.stdout.write(JSON.stringify(out, null, 1));
