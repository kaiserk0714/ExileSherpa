// Blood로 쓴 패시브 나무 계산(engine/blood/tree.blood)이 이어진 나무를 점수 안에서 짜는지. 빌드 다음에 node tools/engine-test/tree-wasm.test.js
const test = require('node:test'), assert = require('node:assert'), path = require('path');
const { D, E } = require('../../engine/load.js').boot(path.resolve(__dirname, '../../../dist'));
for (const [a, s, lv] of [['Titan', 'Earthshatter', 95], ['Stormweaver', 'Spark', 30]])
  test(`${a} ${s} ${lv}레벨: 찍는 차례대로 이어지고 점수를 넘지 않는다`, () => {
    const cls = D.C.findIndex(c => c.as_.some(z => z[0] === a)), g = D.G0.find(z => z.n === s);
    const { T } = E.generate({ cls, asc: a, main: D.G.indexOf(g), lv, style: 'bal', weapon: E.weaponsFor(g, D.C[cls].n, a)[0], boost: [], uni: 1, qp: 1 });
    const on = new Set([T.start]);
    for (const i of T.order) {
      assert.ok(!on.has(i) && E.N.get(i).a.some(z => on.has(z)), `이어지지 않은 노드 ${i}`);
      on.add(i);
    }
    assert.ok(T.order.length > 10 && T.order.length <= T.pts);
  });
