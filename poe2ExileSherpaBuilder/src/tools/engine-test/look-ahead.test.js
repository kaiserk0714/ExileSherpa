// 여러 수를 내다보고 가지를 옮기는 단계(lookAhead). 빌드 다음에 node tools/engine-test/look-ahead.test.js
const test = require('node:test'), assert = require('node:assert'), path = require('path');
const { D, E } = require('../../engine/load.js').boot(path.resolve(__dirname, '../../../dist'));
const mk = (asc, skill) => {
  const cls = D.C.findIndex(c => c.as_.some(a => a[0] === asc)), g = D.G0.find(z => z.n === skill);
  return { cls, asc, main: D.G.indexOf(g), lv: 95, style: 'bal', weapon: E.weaponsFor(g, D.C[cls].n, asc)[0], boost: [], uni: 1, qp: 1 };
};
const score = r => {
  const U = r.uq?.uni, x = E.opt.rate(r, U);
  return r.P.offW * Math.log(x[0]) + r.P.svW * Math.log(x[1]) + E.opt.resist(r, r.E, U).pts;
};
// 출발점에서 모든 노드에 길이 닿는지
const joined = r => {
  const T = new Set(r.T.order), seen = new Set([r.T.start]), q = [r.T.start];
  while (q.length) for (const y of E.N.get(q.pop()).a) if (T.has(y) && !seen.has(y)) { seen.add(y); q.push(y); }
  return r.T.order.every(x => seen.has(x));
};
for (const [a, s] of [['Tactician', 'Glacial Lance'], ['Chronomancer', 'Comet']])
  test(`${a} ${s}: 여러 수를 내다보면 점수가 오르고, 점수를 더 쓰지 않으며, 나무가 이어져 있다`, () => {
    const r = E.attempt(mk(a, s), 'base', [1]).r, s0 = score(r), n0 = r.T.order.length;
    const keep = { T: r.T, at: r.at, cnt: r.cnt };
    E.lookAhead(r, { ...E.LOOK, width: 1, depth: 1 });
    const s1 = score(r);
    Object.assign(r, keep);
    E.lookAhead(r);
    const s2 = score(r);
    assert.ok(s1 >= s0 - 1e-9 && s2 >= s0 - 1e-9);
    assert.ok(s2 > s1, `한 수 앞 ${s1 - s0}, 여러 수 앞 ${s2 - s0}`);
    assert.ok(r.T.order.length <= n0);
    assert.strictEqual(new Set(r.T.order).size, r.T.order.length);
    assert.ok(joined(r));
  });
