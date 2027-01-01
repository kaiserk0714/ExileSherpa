// 추천 점수 10만점 표: 성향마다 합이 10만점이고, 정신력 스킬이 기본 생존과 따로 계산되는지. 빌드 다음에 node tools/engine-test/score-table.test.js
const test = require('node:test'), assert = require('node:assert'), path = require('path');
const { D, E, K } = require('../../engine/load.js').boot(path.resolve(__dirname, '../../../dist'));
const o = { cls: D.C.findIndex(c => c.as_.some(a => a[0] === 'Deadeye')), asc: 'Deadeye', main: D.G.findIndex(g => g.n === 'Lightning Arrow'), style: 'bal', lv: 90, weapon: 'bow', uni: 1, boost: [], qp: 0 };
const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${a} ≠ ${b}`);
test('성향마다 배분의 합이 100,000점이다', () => {
  for (const k of ['bal', 'off', 'def', 'off2', 'def2']) assert.strictEqual(Object.values(E.SCORE[k]).reduce((a, b) => a + b, 0), 100000, k);
});
const tries = E.MODES.map(m => E.attempt(o, m)).filter(Boolean);
test('점수표의 순위가 엔진이 고르는 순위와 같다', () => {
  const P = E.points(tries, 'bal');
  const by = f => tries.map((t, i) => i).sort((a, b) => f(b) - f(a));
  assert.deepStrictEqual(by(i => P[i].total), by(i => tries[i].score));
  for (const p of P) { near(p.total, p.off + p.base + p.rec + p.aid + p.res, 1e-3); for (const k of ['off', 'base', 'rec', 'aid']) assert.ok(p[k] <= E.SCORE.bal[k] + 1e-6); }
});
const r = tries[0].r, use = L => ({ ...r, F: [], S: { ...r.S, use: L.map(n => ({ g: D.G.find(z => z.n === n), c: 30 })) } });
test('정신력 스킬은 기본 생존과 회복을 바꾸지 않고 추가 기제만 올린다', () => {
  const a = K.surv.split(use([]), r.T.order, {}), b = K.surv.split(use(['Wind Dancer', 'Ghost Dance']), r.T.order, {});
  near(a[0], b[0]); near(a[1], b[1]); near(a[2], 0); assert.ok(b[2] > 0);
});
test('추가 기제 배분을 올리면 정신력 스킬이 있는 빌드만 생존력이 오른다', () => {
  const run = (L, wa) => { const q = use(L); q.P = { ...r.P, wa }; return K.surv.run(q, r.T.order, {}); };
  near(run([], 1), run([], 2)); assert.ok(run(['Wind Dancer'], 2) > run(['Wind Dancer'], 1));
});
