// 피해 계산이 PoB(PoE2)와 같은지 보는 검사. 기준값은 PoB 27afeca에서 같은 빌드를 돌려 확인한 규칙. node tools/engine-test/calc-pob.test.js
const test = require('node:test'), assert = require('node:assert');
const path = require('path');
const SRC = path.resolve(__dirname, '../..'), X = require('../../engine/load.js').boot(path.resolve(SRC, '../dist')), { D, E, K } = X;
const boss = K.FOE.findIndex(f => f.k === 'PoB 설정 적');
const mk = (asc, main) => { const c = D.C.findIndex(z => z.as_.some(a => a[0] === asc)), g = D.G.find(z => z.n === main); return E.generate({ cls: c, asc, main: D.G.indexOf(g), lv: 90, style: 'bal', weapon: E.weaponsFor(g, D.C[c].n, asc)[0], boost: [], uni: 0, qp: 0 }); };
const run = (r, part = 0) => K.calc(r, { boss, q: 0.75, uni: 0, part }, r.T.order).a;

test('항상 명중하는 스킬은 명중률이 100%다 (global_always_hit)', () => {
  const r = mk('Titan', 'Hammer of the Gods');
  r.E = Object.assign(r.E.map(s => ({ ...s, mods: [] })), { swap: r.E.swap });
  assert.strictEqual(run(r).hc, 1);
});
for (const [n, asc, el] of [['Stormblast Bolts', 'Witchhunter', 'lightning'], ['Wave of Frost', 'Invoker', 'cold']])
  test(`${n}: 퀄리티의 저항 관통 20%를 읽고 퀄리티에 맞춰 바뀐다`, () => {
    const r = mk(asc, n);
    r.T = { ...r.T, order: [] }; // 패시브의 관통과 겹쳐 적 저항을 넘으면 차이가 안 보이므로 뺀다
    const a = run({ ...r, U: { ...r.U, main: [] } }).by[el], b = run({ ...r, U: { ...r.U, main: [] }, gq: () => 0 }).by[el];
    assert.ok(a > b * 1.05, `${a} / ${b}`);
  });
test('빌드를 고를 때의 명중은 실제 민첩으로 계산한다', () => {
  const r = mk('Titan', 'Boneshatter');
  E.opt.rate(r);
  assert.strictEqual(r.dex, K.dfn(r, r.T.order, {}, null).dex);
});
