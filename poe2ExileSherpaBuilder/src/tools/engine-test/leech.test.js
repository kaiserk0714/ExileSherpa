// 생명력 흡수와 적중 시 생명력 (PoB CalcOffence 4750~4990, 5271~5435). 빌드 다음에 node tools/engine-test/leech.test.js
const test = require('node:test'), assert = require('node:assert'), path = require('path');
const X = require('../../engine/load.js').boot(path.resolve(__dirname, '../../../dist')), { D, E, K } = X;
const mk = (asc, skill) => {
  const cls = D.C.findIndex(c => c.as_.some(a => a[0] === asc)), g = D.G0.find(z => z.n === skill);
  const r = E.dress(E.generate({ cls, asc, main: D.G.indexOf(g), lv: 95, style: 'bal', weapon: E.weaponsFor(g, D.C[cls].n, asc)[0], boost: [], uni: 1, qp: 1 }));
  r.at3 = K.dfn(r, r.T.order, {}, null);
  K.calc(r, { boss: 1, q: 0.75, uni: {} }, r.T.order);
  return r;
};
const hammer = mk('Titan', 'Boneshatter'), spark = mk('Stormweaver', 'Spark'), bow = mk('Deadeye', 'Lightning Arrow');
const ux = (r, L) => { r.J = [{ lines: L, inf: [] }]; try { return K.dfn(r, r.T.order, {}, null).ux; } finally { delete r.J; } };
const surv = (r, L) => { r.J = [{ lines: L, inf: [] }]; try { return K.surv.run(r, r.T.order, {}); } finally { delete r.J; } };
const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a / b - 1) < e, `${a} ≠ ${b}`);
const L10 = 'Leech 10% of Physical Attack Damage as Life';
test('흡수량은 PoB 공식과 같다 (한 방 4만 상한, 79레벨 흡수 저항 91.44%, 가장 센 한 건만)', () => {
  const s = hammer.hitS, h = s.hit / (1 + s.cc * s.cb), cap = v => Math.min(40000, v), ca = 1 - Math.pow(1 - s.cc, Math.max(1, s.n));
  const share = (s.by.physical || 0) / s.hit;
  near(ux(hammer, [L10]).lk - ux(hammer, []).lk, 0.1 * share * (ca * cap(h * (1 + s.cb)) + (1 - ca) * cap(h)) * (1 - 0.9144) * Math.min(1, s.n));
});
test('물리 공격 피해 흡수는 주문에 붙지 않고, 주문 흡수는 공격에 붙지 않는다', () => {
  assert.strictEqual(ux(spark, [L10]).lk, ux(spark, []).lk);
  assert.ok(ux(spark, ['10% of Spell Damage Leeched as Life']).lk > 0);
  assert.strictEqual(ux(hammer, ['10% of Spell Damage Leeched as Life']).lk, ux(hammer, []).lk);
});
test('흡수량 증가와 다른 피해 기반 흡수를 읽는다', () => {
  near(ux(hammer, [L10, '50% increased amount of Life Leeched']).lk / ux(hammer, [L10]).lk, 1.5);
  assert.ok(ux(bow, [L10, 'Life Leech recovers based on your Elemental damage as well as Physical damage']).lk > ux(bow, [L10]).lk * 1.2);
});
test('적중 시 생명력은 초당 적중 횟수만큼 들어온다', () => near(ux(bow, ['Gain 25 Life per Enemy Hit with Attacks']).loh - ux(bow, []).loh, 25 * bow.hitS.n));
test('흡수와 적중 시 생명력이 생존력을 올리고, 흡수가 없으면 그대로다', () => {
  assert.ok(surv(hammer, [L10]) > surv(hammer, []));
  assert.ok(surv(bow, ['Gain 25 Life per Enemy Hit with Attacks']) > surv(bow, []));
  near(surv(spark, [L10]), surv(spark, []));
});
test('카오스 면역은 생명력 흡수가 소용없고, 보호막 흡수로 바뀌면 쓸모가 있다', () => {
  hammer.P.ci = true;
  try {
    near(surv(hammer, [L10]), surv(hammer, []));
    assert.ok(surv(hammer, [L10, 'Life Leech is Converted to Energy Shield Leech']) > surv(hammer, []));
  } finally { hammer.P.ci = false; }
});
test('고유의 흡수 문구를 읽은 것으로 본다', () => {
  for (const l of [L10, 'Leeches 10% of Physical Damage as Life', 'Gain 25 Life per Enemy Hit with Attacks']) assert.ok(X.reads(l, hammer), l);
});
test('장갑·반지의 흡수 접미도 후보로 보고, 저항 배분이 그 자리를 센다', () => {
  for (const l of [L10, 'Leeches 7% of Physical Damage as Life']) assert.ok(X.RES.KEEP.test(l), l);
  // 적중 시 생명력은 한 번에 5 안팎이라 저항 자리를 쓸 만한 값이 아니다
  for (const l of ['Gain 57 Life per enemy killed', 'Gain 5 Life per Enemy Hit with Attacks']) assert.ok(!X.RES.KEEP.test(l), l);
});
