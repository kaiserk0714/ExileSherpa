// 장비가 정해진 뒤 패시브를 다시 고르는 단계 검사. 빌드 다음에 node tools/engine-test/settle.test.js
const test = require('node:test'), assert = require('node:assert'), path = require('path');
const SRC = path.resolve(__dirname, '../..');
const X = require('../../engine/load.js').boot(path.resolve(SRC, '../dist')), { D, E } = X;
const opts = (asc, main, more) => { const c = D.C.findIndex(z => z.as_.some(a => a[0] === asc)), g = D.G.find(z => z.n === main); return { cls: c, asc, main: D.G.indexOf(g), lv: 95, style: 'bal', weapon: E.weaponsFor(g, D.C[c].n, asc)[0], boost: [], uni: 1, qp: 1, surv: 'base', ...more }; };
const score = r => { const v = E.opt.rate(r, r.uq?.uni); return r.P.offW * Math.log(v[0]) + r.P.svW * Math.log(v[1]); };
const L = [['Stormweaver', 'Spark'], ['Deadeye', 'Lightning Arrow'], ['Titan', 'Boneshatter'], ['Invoker', 'Ice Strike']].map(([a, g]) => {
  const before = E.dress(E.generate(opts(a, g))), s0 = score(before), n0 = before.T.order.length;
  const after = E.settle(E.dress(E.generate(opts(a, g))));
  return { a, g, s0, s1: score(after), before, after, n0 };
});
for (const z of L) {
  test(`${z.a} ${z.g}: 다시 고른 뒤 점수가 낮아지지 않는다 (${z.s0.toFixed(3)} → ${z.s1.toFixed(3)})`, () => assert.ok(z.s1 >= z.s0 - 1e-9));
  test(`${z.a} ${z.g}: 패시브 점수를 넘겨 쓰지 않고 저항 부족이 늘지 않는다`, () => {
    assert.ok(z.after.T.order.length <= z.n0 + 1, `${z.n0} → ${z.after.T.order.length}`);
    const gap = r => X.resist(r, r.E, r.uq?.uni || {}).gap;
    assert.ok(gap(z.after) <= gap(z.before) + 1e-9, `${gap(z.before)} → ${gap(z.after)}`);
  });
  test(`${z.a} ${z.g}: 몇 번 다시 골랐는지 남긴다`, () => assert.ok(z.after.st9 && z.after.st9.length >= 1));
}
test('네 빌드 가운데 하나 이상은 점수가 오른다', () => assert.ok(L.some(z => z.s1 > z.s0 + 0.005)));
const { K } = X;
for (const z of L) test(`${z.a} ${z.g}: 끝가지에 찍어도 아무 값이 없는 특화 노드가 없다`, () => {
  const r = z.after, v = K.nodeVal(r, E.lineScore, { boss: 1, q: 0.75, uni: r.uq?.uni || false }), T = new Set(r.T.order);
  const dead = r.T.order.filter(i => { const n = E.N.get(i); return n.t === 1 && n.a.filter(j => T.has(j)).length < 2 && v(n._s || n.s) < 1; }).map(i => E.N.get(i).n);
  assert.deepStrictEqual(dead, []);
});
test('다듬기: 이미 넘치는 관통처럼 값이 없는 끝가지를 걷어 내고 점수를 올린다', () => {
  const o = opts('Witchhunter', 'Stormblast Bolts', { lv: 90 }), r = E.generate(o), ob = () => E.opt.objective(r, E.lineScore);
  const a = ob(), n = r.T.order.length;
  E.polish(r);
  assert.ok(ob() > a + 1, `${a} → ${ob()}`);
  assert.ok(r.T.order.length <= n + 1);
});
