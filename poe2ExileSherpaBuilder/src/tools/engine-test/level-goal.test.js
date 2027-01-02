// 어느 레벨을 골라도 95레벨 완성 나무를 목표로 삼는지. 빌드 다음에 node tools/engine-test/level-goal.test.js
const test = require('node:test'), assert = require('node:assert'), path = require('path');
const { D, E } = require('../../engine/load.js').boot(path.resolve(__dirname, '../../../dist'));
const mk = (asc, skill, lv, x) => {
  const cls = D.C.findIndex(c => c.as_.some(a => a[0] === asc)), g = D.G0.find(z => z.n === skill);
  return { cls, asc, main: D.G.indexOf(g), lv, style: 'bal', weapon: E.weaponsFor(g, D.C[cls].n, asc)[0], boost: [], uni: 1, qp: 0, ...x };
};
const out = (a, b) => a.T.order.filter(i => !b.T.order.includes(i)).length;
for (const [a, s] of [['Spirit Walker', 'Wolf Pack'], ['Chronomancer', 'Comet']])
  test(`${a} ${s}: 낮은 레벨은 95레벨 나무 안에서만 찍고 점수를 남기지 않으며, 높은 레벨은 더 찍기만 한다`, () => {
    const top = E.make(mk(a, s, E.GOAL));
    assert.strictEqual(top.T.order.length, 118);
    for (const [lv, n] of [[90, 113], [40, 54]]) {
      const r = E.make(mk(a, s, lv));
      assert.strictEqual(out(r, top), 0, `${lv}레벨`);
      assert.strictEqual(r.T.order.length, n, `${lv}레벨`);
      assert.strictEqual(r.o.lv, lv);
      assert.ok(!('within' in r.o));
      assert.strictEqual(r.sv.mode, top.sv.mode);
      assert.strictEqual(E.madeOut(mk(a, s, lv)).length, 1, '화면으로 보낼 결과가 없다');
    }
    const hi = E.make(mk(a, s, 100));
    assert.strictEqual(out(top, hi), 0);
    assert.strictEqual(hi.T.order.length, 123);
  });
test('가이드 구간(qp)은 그 레벨 그대로 만든다', () => {
  const r = E.attempt(mk('Chronomancer', 'Comet', 40, { qp: 1 }), 'base', [1]).r;
  assert.strictEqual(r.o.lv, 40);
  assert.strictEqual(r.T.order.length, 54);
});
