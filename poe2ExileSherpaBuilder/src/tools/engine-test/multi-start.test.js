// 출발점이 다른 나무를 여러 개 짜서 같은 점수로 가장 좋은 것을 고르는지. 빌드 다음에 node tools/engine-test/multi-start.test.js
const test = require('node:test'), assert = require('node:assert'), path = require('path');
const { D, E } = require('../../engine/load.js').boot(path.resolve(__dirname, '../../../dist'));
const mk = (asc, skill) => {
  const cls = D.C.findIndex(c => c.as_.some(a => a[0] === asc)), g = D.G0.find(z => z.n === skill);
  return { cls, asc, main: D.G.indexOf(g), lv: 95, style: 'bal', weapon: E.weaponsFor(g, D.C[cls].n, asc)[0], boost: [], uni: 1, qp: 1 };
};
for (const [a, s] of [['Tactician', 'Glacial Lance'], ['Stormweaver', 'Comet']])
  test(`${a} ${s}: 출발점 가운데 점수가 가장 높은 것을 쓴다`, () => {
    const o = mk(a, s), L = E.TILT.map(t => E.attempt(o, 'base', [t])), best = E.attempt(o, 'base');
    assert.ok(E.TILT.length > 1 && E.TILT[0] === 1);
    assert.strictEqual(best.score, Math.max(...L.map(z => z.score)));
  });
test('점수는 모든 출발점을 원래 비중으로 잰다', () => {
  const o = mk('Tactician', 'Glacial Lance'), sv = E.generate(o).P.svW;
  for (const t of E.TILT) {
    const { r } = E.attempt(o, 'base', [t]);
    assert.strictEqual(r.P.svW, sv);
    assert.ok(!('tilt' in r.o));
  }
});
