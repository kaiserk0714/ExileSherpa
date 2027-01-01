// 방어용 정신력 스킬(혼의 춤, 바람의 무희, 마그마 장벽)이 생존력에 들어가는지 검사. 빌드 다음에 node tools/engine-test/guard-skill.test.js
const test = require('node:test'), assert = require('node:assert'), path = require('path');
const { D, E, K } = require('../../engine/load.js').boot(path.resolve(__dirname, '../../../dist'));
const c = D.C.findIndex(z => z.as_.some(a => a[0] === 'Deadeye')), g = D.G.find(z => z.n === 'Lightning Arrow');
const make = surv => E.generate({ cls: c, asc: 'Deadeye', main: D.G.indexOf(g), lv: 95, style: 'bal', weapon: 'bow', boost: [], uni: 1, qp: 1, surv });
const es = make('es'), use = (r, L) => ({ ...r, S: { ...r.S, use: L.map(n => ({ g: D.G.find(z => z.n === n), c: 30 })) } }), run = (r, L) => K.surv.run(use(r, L), r.T.order);
test('혼의 춤: 회피와 보호막이 같이 있으면 생존력이 오른다', () => assert.ok(run(es, ['Ghost Dance']) > run(es, []), `${run(es, [])} → ${run(es, ['Ghost Dance'])}`));
test('혼의 춤: 보호막이 없으면 값이 없다', () => {
  const d = { ...K.dfn(es, es.T.order, {}, null), es: 0, rc: { ps: 0, delay: 4 } };
  assert.strictEqual(K.surv.guard(use(es, ['Ghost Dance']), d).rg, d.rg);
});
test('바람의 무희: 회피가 오르되 최대치(30%)를 넘지 않는다', () => {
  const d = K.dfn(es, es.T.order, {}, null), q = K.surv.guard(use(es, ['Wind Dancer']), d);
  assert.ok(q.ev > d.ev * 1.05 && q.ev <= d.ev * 1.3 + 1e-6, `${d.ev} → ${q.ev}`);
});
test('마그마 장벽: 막기가 있을 때만 막기가 는다', () => {
  const d = K.dfn(es, es.T.order, {}, null);
  assert.strictEqual(K.surv.guard(use(es, ['Magma Barrier']), { ...d, blk: 40 }).blk, 50);
  assert.strictEqual(K.surv.guard(use(es, ['Magma Barrier']), { ...d, blk: 0 }).blk, 0);
});
test('꺼 둔 스킬은 세지 않는다', () => {
  const r = use(es, ['Wind Dancer']); r.S.use[0].off = true;
  const d = K.dfn(es, es.T.order, {}, null);
  assert.strictEqual(K.surv.guard(r, d).ev, d.ev);
});
