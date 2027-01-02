// 일꾼이 나눠 만든 빌드(attempt → finish)가 한 번에 만든 것(make)과 같은지. 다르면 브라우저에 따라 추천이 달라진다. 빌드 다음에 node tools/engine-test/split-make.test.js
const test = require('node:test'), assert = require('node:assert'), path = require('path');
const { D, E } = require('../../engine/load.js').boot(path.resolve(__dirname, '../../../dist'));
const sig = r => JSON.stringify([r.T.order, r.A.order, r.U.main.map(z => z.s.n), r.E.map(s => [s.id, s.mods]), r.F.map(z => z.g.n), r.S.use.map(z => z.g.n), r.sv]);
const mk = (asc, skill, style) => {
  const cls = D.C.findIndex(c => c.as_.some(a => a[0] === asc)), g = D.G0.find(z => z.n === skill);
  return { cls, asc, main: D.G.indexOf(g), lv: 90, style, weapon: E.weaponsFor(g, D.C[cls].n, asc)[0], boost: [], uni: 1, qp: 0 };
};
for (const [a, s, t] of [['Titan', 'Boneshatter', 'bal'], ['Stormweaver', 'Spark', 'off'], ['Deadeye', 'Lightning Arrow', 'def']])
  test(`${a} ${s} ${t}: 나눠 만든 결과가 같다`, () => {
    const o = mk(a, s, t), one = sig(E.make(o));
    E.forget();
    const T = E.MODES.map(m => E.attempt(o, m)).filter(Boolean), r = E.finish(o, E.bestOf(T).r, T);
    assert.strictEqual(sig(r), one);
    assert.strictEqual(E.madeOut(o).length, 2, '화면으로 보낼 결과(고른 레벨과 바탕이 된 95레벨)가 없다');
  });
test('빠른 빌드는 저장하지 않고, 정식 빌드와 섞이지 않는다', () => {
  const o = mk('Titan', 'Boneshatter', 'bal');
  E.forget();
  E.make({ ...o, fast: 1 });
  assert.strictEqual(E.has(o), false);
  assert.strictEqual(E.madeOut().length, 0);
});
test('생존 방식을 직접 고르면(want) 그 방식으로 만들고, 네 방식의 점수와 추천도 같이 남긴다', () => {
  const o = mk('Titan', 'Boneshatter', 'bal');
  E.forget();
  const a = E.make(o), other = a.sv.tries.find(t => t.mode !== a.sv.best).mode, w = { ...o, want: other };
  assert.strictEqual(a.sv.mode, a.sv.best);
  assert.strictEqual(E.has(w), false);
  const b = E.make(w);
  assert.strictEqual(b.sv.mode, other);
  assert.strictEqual(b.sv.best, a.sv.best);
  assert.deepStrictEqual(b.sv.tries, a.sv.tries);
  for (const t of b.sv.tries) assert.ok(t.show.dps > 0 && t.show.life > 0);
});
test('이 레벨에서 못 만드는 방식을 고르면 추천 방식으로 만든다', () => {
  const o = { ...mk('Titan', 'Boneshatter', 'bal'), lv: 20, want: 'ci' }, r = E.make(o);
  if (!r.sv.tries.some(t => t.mode === 'ci')) assert.strictEqual(r.sv.mode, r.sv.best);
  else assert.strictEqual(r.sv.mode, 'ci');
});
