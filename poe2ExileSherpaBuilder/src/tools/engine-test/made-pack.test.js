// 만들어 둔 빌드를 저장하고 다시 꺼내는 검사. 저장이 실패하면 첫 화면과 다시 열 때 매번 새로 계산한다. 빌드 다음에 node tools/engine-test/made-pack.test.js
const test = require('node:test'), assert = require('node:assert'), path = require('path'), fs = require('fs');
const { D, E } = require('../../engine/load.js').boot(path.resolve(__dirname, '../../../dist'));
const o = { cls: 0, asc: 'Deadeye', main: D.G.findIndex(g => g.n === 'Lightning Arrow'), style: 'bal', lv: 90, weapon: 'bow', uni: 1, boost: [], qp: 0 };
const sig = r => JSON.stringify([r.T.order, r.A.order, r.U.main.map(z => z.s.n), r.E.map(s => [s.id, s.mods]), Object.entries(r.uq.uni).map(([k, u]) => [k, u.n]), r.F.map(z => z.g.n), r.S.use.map(z => z.g.n), r.sv]);
test('만든 빌드가 저장되고, 꺼내 쓰면 새로 만든 것과 같다', () => {
  const r = E.make(o), out = JSON.parse(JSON.stringify(E.madeOut()));
  assert.strictEqual(out.length, 2); // 90레벨과 바탕이 된 95레벨
  const a = sig(r);
  E.forget();
  E.madeIn(out);
  const t = Date.now(), q = E.make(o);
  assert.ok(Date.now() - t < 1000, '저장한 것을 안 쓰고 다시 만들었다');
  assert.strictEqual(sig(q), a);
});
test('미리 계산해 둔 첫 화면 빌드(dist/made.json)가 비어 있지 않다', () => assert.ok(JSON.parse(fs.readFileSync(path.resolve(__dirname, '../../../dist/made.json'), 'utf8')).length > 0));
