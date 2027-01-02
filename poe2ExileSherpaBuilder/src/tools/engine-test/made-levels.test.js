// 기록은 캐릭터(직업·전직·주력 스킬)로 묶고 그 안에 레벨별로 남긴다. 빌드 다음에 node tools/engine-test/made-levels.test.js
const test = require('node:test'), assert = require('node:assert'), path = require('path');
const { D, E } = require('../../engine/load.js').boot(path.resolve(__dirname, '../../../dist'));
const mk = (asc, skill, lv, x) => {
  const cls = D.C.findIndex(c => c.as_.some(a => a[0] === asc)), g = D.G0.find(z => z.n === skill);
  return { cls, asc, main: D.G.indexOf(g), lv, style: 'bal', weapon: E.weaponsFor(g, D.C[cls].n, asc)[0], boost: [], uni: 1, qp: 0, ...x };
};
const sig = r => JSON.stringify([r.T.order, r.at, r.A.order, r.U.main.map(z => z.s.n), r.E.map(s => [s.id, s.mods]), Object.entries(r.uq?.uni || {}).map(([k, u]) => [k, u.n]), r.F.map(z => [z.g.n, z.sup.map(q => q.s.n)]), r.sv, r.o.lv]);
const json = x => JSON.parse(JSON.stringify(x));
test('95레벨 기록이 있으면 다른 레벨은 그것을 바탕으로 만들고, 처음부터 만든 것과 같다', () => {
  for (const lv of [90, 100]) {
    const o = mk('Chronomancer', 'Comet', lv);
    E.forget();
    let t = Date.now();
    const a = sig(E.make(o)), slow = Date.now() - t;
    E.forget();
    E.make(E.goal(o));
    const rec = json(E.madeOut(E.goal(o)));
    assert.strictEqual(rec.length, 1);
    E.forget();
    E.madeIn(rec);
    t = Date.now();
    assert.strictEqual(sig(E.make(o)), a, `${lv}레벨`);
    assert.ok(Date.now() - t < slow * 0.7, `${lv}레벨: 95레벨 나무를 다시 짰다 (${Date.now() - t} / ${slow})`);
  }
});
test('한 캐릭터의 기록에 레벨이 쌓이고, 저장했다 꺼내도 바로 나온다', () => {
  E.forget();
  const o = lv => mk('Chronomancer', 'Comet', lv), a = [95, 90, 96].map(lv => sig(E.make(o(lv)))), c = [o(95).cls, o(95).asc, o(95).main].join('|');
  const L = json(E.madeOut(c));
  assert.deepStrictEqual(L.map(z => z[1].lv).sort(), [90, 95, 96]);
  assert.strictEqual(E.madeOut('0|Deadeye|0').length, 0);
  E.forget();
  E.madeIn(L);
  const t = Date.now();
  assert.deepStrictEqual([95, 90, 96].map(lv => sig(E.make(o(lv)))), a);
  assert.ok(Date.now() - t < 1000);
});
test('자리가 모자라면 오래된 레벨부터 지우고 95레벨은 남긴다. 캐릭터가 많아지면 오래된 캐릭터를 지우고 알린다', () => {
  const [[k, z]] = json(E.madeOut(mk('Chronomancer', 'Comet', 95))), gone = [];
  E.forget();
  E.onDrop = c => gone.push(c);
  E.madeIn([[k, z], ...Array.from({ length: 30 }, (_, i) => [k + i, { ...z, lv: 20 + i }])]);
  const lv = E.madeOut(z.c).map(x => x[1].lv);
  assert.ok(lv.length < 31 && lv.includes(95) && lv.includes(49) && !lv.includes(20));
  E.madeIn(Array.from({ length: 30 }, (_, i) => [k, { ...z, c: 'c' + i }]));
  delete E.onDrop;
  assert.strictEqual(gone[0], z.c);
  assert.strictEqual(E.madeOut(z.c).length, 0);
  assert.strictEqual(E.madeOut('c29').length, 1);
});
