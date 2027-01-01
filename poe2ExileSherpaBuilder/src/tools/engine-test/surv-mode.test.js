// 생존 방식(생명력 / 생명력+보호막 / 카오스 면역) 결정 검사. 빌드 다음에 node tools/engine-test/surv-mode.test.js
const test = require('node:test'), assert = require('node:assert');
const path = require('path');
const SRC = path.resolve(__dirname, '../..'), ENG = require('../../engine/load.js');
Object.assign(global, ENG.loadEngine());
const M = makeMech(ENG.loadMechanics(path.resolve(SRC, '../dist')));
const D = ENG.loadData();
D.G0 = D.G; D.G = [...D.G, ...(D.GR || [])]; addGranted(D, M);
const E = makeEngine(D, D.ASC, D.SPI, M), K = makeCalc(D, E);
K.dfn = makeDef(D, E); E.opt.pickSup = K.pickSup; E.opt.nodeVal = K.nodeVal; E.opt.objective = K.objective; K.surv = makeSurv(K.dfn);
E.opt.rate = r => { const L = r.T.order; r.at3 = K.dfn(r, L, {}, null); const x = K.calc(r, { boss: 1, q: 0.75, uni: 0 }, L); return x && [K.mix(x.a.dps, x.b.dps, 0.4), K.surv.run(r, L)]; };
const opts = (asc, main, more) => { const c = D.C.findIndex(z => z.as_.some(a => a[0] === asc)), g = D.G.find(z => z.n === main); return { cls: c, asc, main: D.G.indexOf(g), lv: 95, style: 'bal', weapon: E.weaponsFor(g, D.C[c].n, asc)[0], boost: [], uni: 1, qp: 1, ...more }; };
const def = r => K.dfn(r, r.T.order, {}, null);
const has = (r, n) => r.T.order.some(i => E.N.get(i).n === n);

test('카오스 면역 방식: 핵심 노드를 찍고 장비에 생명력 대신 보호막을 쓴다', () => {
  const r = E.generate(opts('Stormweaver', 'Spark', { surv: 'ci' }));
  assert.ok(has(r, 'Chaos Inoculation'));
  assert.strictEqual(r.P.ci, true);
  assert.strictEqual(def(r).life, 1);
  assert.ok(!r.E.some(s => s.mods.some(m => /to maximum Life$/.test(m[0]))));
});
test('혼합 방식: 회피 직업도 보호막이 섞인 방어구를 쓴다', () => {
  const r = E.generate(opts('Deadeye', 'Lightning Arrow', { surv: 'mix' }));
  assert.match(r.E.find(s => s.id === 'Body Armour').key, /Evasion\/Energy Shield/);
  assert.ok(def(r).es > 500, `보호막 ${def(r).es}`);
});
// 그 부위에 실제로 붙는 보호막 옵션의 가장 높은 값 (dist/affix.json)
const A = JSON.parse(require('fs').readFileSync(path.resolve(SRC, '../dist/affix.json'), 'utf8'));
const topES = base => {
  const tags = [...A.B[base], 'default'];
  let top = 0;
  for (const g of A.G) if (!g[0].includes(':')) for (const [, lines, wi] of g[2]) {
    const w = (A.W[wi] || []).find(z => tags.includes(z[0]));
    if (w && w[1] > 0) for (const l of lines) { const m = l.match(/^\+(?:\((\d+)-(\d+)\)|(\d+)) to maximum Energy Shield$/); if (m) top = Math.max(top, +(m[2] || m[3])); }
  }
  return top;
};
for (const [a, g] of [['Stormweaver', 'Spark'], ['Deadeye', 'Lightning Arrow'], ['Titan', 'Boneshatter'], ['Knight', 'Eviscerate'], ['Invoker', 'Ice Strike'], ['Shaman', 'Furious Slam']])
  for (const surv of ['mix', 'ci'])
    test(`${a} ${surv}: 보호막 옵션은 그 부위에 실제로 붙는 수치를 넘지 않는다`, () => {
      for (const s of E.generate(opts(a, g, { surv })).E) for (const m of s.mods) {
        const v = m[0].match(/^\+(\d+) to maximum Energy Shield$/);
        if (v) assert.ok(+v[1] <= topES(s.base[0]), `${s.id} ${s.base[0]} 보호막 +${v[1]} (최대 ${topES(s.base[0])})`);
      }
    });
for (const [a, g] of [['Stormweaver', 'Spark'], ['Deadeye', 'Lightning Arrow'], ['Titan', 'Boneshatter']])
  test(`${a} ${g}: 후보 중 평가가 가장 높은 방식을 고르고 근거를 남긴다`, () => {
    const r = E.make(opts(a, g));
    assert.ok(r.sv && r.sv.tries.length >= 2);
    const top = Math.max(...r.sv.tries.map(t => t.score));
    assert.strictEqual(r.sv.tries.find(t => t.mode === r.sv.mode).score, top);
    assert.strictEqual(r.P.ci, has(r, 'Chaos Inoculation'));
    console.log('  ', a, g, r.sv.mode, JSON.stringify(r.sv.tries.map(t => [t.mode, Math.round(t.dps), Math.round(t.surv), +t.score.toFixed(3)])));
  });
test('같은 조건을 다시 부르면 같은 방식이 나온다', () => {
  const o = opts('Stormweaver', 'Spark');
  assert.strictEqual(E.make(o).sv.mode, E.make(o).sv.mode);
});

// 재충전: 메카닉 자료 키워드 ESRecharge (잃은 뒤 4초부터 초당 12.5%)
const withL = (r, L) => { r.xL = L; try { return def(r); } finally { delete r.xL; } };
const line = t => [D.S.findIndex(s => s[0] === t) >= 0 ? t : (() => { throw new Error('자료에 없는 문구 ' + t); })()];
test('보호막 재충전: 기본값과 문구를 읽는다', () => {
  const r = E.generate(opts('Stormweaver', 'Spark', { surv: 'ci' })), a = def(r);
  const rate = D.S.map(s => s[0]).find(t => /^\d+% increased Energy Shield Recharge Rate$/.test(t)), fast = D.S.map(s => s[0]).find(t => /^\d+% faster start of Energy Shield Recharge$/.test(t));
  assert.ok(a.rc && a.rc.ps > 0 && a.rc.delay > 0);
  const b = withL(r, line(rate)), c = withL(r, line(fast));
  assert.ok(Math.abs(b.rc.ps - a.rc.ps - a.es * 0.125 * parseFloat(rate) / 100) < 1, `${a.rc.ps} → ${b.rc.ps}`);
  assert.ok(c.rc.delay < a.rc.delay);
  assert.ok(K.surv.of(b, 95, true) > K.surv.of(a, 95, true));
  assert.ok(K.surv.of(c, 95, true) > K.surv.of(a, 95, true));
});
test('보호막 재충전: 보호막이 없으면 생존력이 달라지지 않는다', () => {
  const r = E.generate(opts('Titan', 'Boneshatter', { surv: 'base' })), a = def(r);
  assert.strictEqual(a.rc.ps, 0);
});
test('보호막 재충전: 회피가 높을수록 값어치가 커진다', () => {
  const d = { ...def(E.generate(opts('Deadeye', 'Lightning Arrow', { surv: 'mix' }))) };
  const gain = ev => K.surv.of({ ...d, ev }, 95, false) / K.surv.of({ ...d, ev, rc: { ps: 0, delay: 4 } }, 95, false);
  assert.ok(gain(12000) > gain(0));
});

test('카오스 면역이면 생명력을 보호막으로 전환하는 문구가 보호막을 늘리지 않는다 (PoB CalcDefence: 최대 생명력 1이 전환보다 먼저)', () => {
  const t = ['35% of Maximum Life Converted to Energy Shield'], ci = E.generate(opts('Stormweaver', 'Spark', { surv: 'ci' })), b = E.generate(opts('Stormweaver', 'Spark', { surv: 'base' }));
  assert.ok(Math.abs(withL(ci, t).es - def(ci).es) <= 1, `${def(ci).es} → ${withL(ci, t).es}`);
  assert.ok(withL(b, t).es > def(b).es);
});

// 보호막을 먼저 쌓는 혼합(es): 방어구 접두는 보호막, 허리띠와 장신구는 생명력
const X2 = ENG.boot(path.resolve(SRC, '../dist'));
for (const [a, g] of [['Deadeye', 'Lightning Arrow'], ['Invoker', 'Ice Strike'], ['Pathfinder', 'Poisonburst Arrow']])
  test(`${a} ${g} es: 보호막이 생명력 이상이고 생명력도 남긴다`, () => {
    const r = X2.E.settle(X2.E.dress(X2.E.generate(opts(a, g, { surv: 'es' })))), d = X2.K.dfn(r, r.T.order, {}, null);
    assert.ok(d.es >= d.life, `생명력 ${d.life} 보호막 ${d.es}`);
    assert.ok(d.life > 1200, `생명력 ${d.life}`);
    assert.ok(!r.T.order.some(i => X2.E.N.get(i).n === 'Chaos Inoculation'));
  });
test('생존 방식 후보에 es가 들어간다', () => {
  const r = X2.E.make(opts('Deadeye', 'Lightning Arrow'));
  assert.ok(r.sv.tries.some(t => t.mode === 'es'), r.sv.tries.map(t => t.mode).join());
});
