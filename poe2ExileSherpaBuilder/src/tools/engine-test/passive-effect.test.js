// 계산이 못 읽던 패시브 효과(감전 강도, 플라스크 회복, 추가 투사체 확률)의 값 검사. 빌드 다음에 node tools/engine-test/passive-effect.test.js
const test = require('node:test'), assert = require('node:assert'), path = require('path');
const SRC = path.resolve(__dirname, '../..');
const { D, E, K, M } = require('../../engine/load.js').boot(path.resolve(SRC, '../dist'));
const opts = (asc, main, more) => { const c = D.C.findIndex(z => z.as_.some(a => a[0] === asc)), g = D.G.find(z => z.n === main); return { cls: c, asc, main: D.G.indexOf(g), lv: 95, style: 'bal', weapon: E.weaponsFor(g, D.C[c].n, asc)[0], boost: [], uni: 1, qp: 1, surv: 'base', ...more }; };
const plain = t => t.replace(/\[(?:[^\]|]*\|)?([^\]]*)\]/g, '$1');
const id = re => { const i = D.S.findIndex(s => re.test(plain(s[0]))); assert.ok(i >= 0, String(re)); return i; };
const spark = E.generate(opts('Stormweaver', 'Spark')), sv = K.nodeVal(spark, E.lineScore);

test('감전 강도 증가는 번개 주력에서 피해 증가로 계산된다', () => {
  const i = id(/^15% increased Magnitude of Shock you inflict$/), L = K.P1(D.S[i][0], spark.P);
  assert.ok(L.length > 0, '계산이 읽어야 한다');
  // 감전은 받는 피해 20% 증가이므로 강도 15% 증가는 피해를 최대 3% 올린다 (점수는 1%당 4.6)
  const v = sv([i]), top = 3 * 4.6 * spark.P.offW;
  assert.ok(v > 0 && v <= top + 1e-6, `감전 강도 ${v}, 상한 ${top}`);
});
test('치명타로 건 감전의 강도는 그냥 강도보다 크지 않다', () => {
  const a = sv([id(/^15% increased Magnitude of Non-Damaging Ailments you inflict with Critical Hits$/)]), b = sv([id(/^15% increased Magnitude of Shock you inflict$/)]);
  assert.ok(a > 0 && a <= b + 1e-6, `${a} ${b}`);
});
test('번개를 안 쓰는 빌드에서는 감전 강도가 0이다', () => {
  const r = E.generate(opts('Titan', 'Boneshatter')), v = K.nodeVal(r, E.lineScore);
  assert.strictEqual(v([id(/^15% increased Magnitude of Shock you inflict$/)]), 0);
});
test('플라스크 생명력 회복은 생존력을 올리고, 카오스 면역(생명력 1)에서는 값이 없다', () => {
  const i = id(/^\d+% increased Life Recovery from Flasks$/), run = (r, x) => { r.xL = x; try { return K.surv.run(r, r.T.order); } finally { delete r.xL; } };
  assert.ok(run(spark, [D.S[i][0]]) > run(spark, null) * 1.002);
  const ci = E.generate(opts('Stormweaver', 'Spark', { surv: 'ci' }));
  assert.ok(Math.abs(run(ci, [D.S[i][0]]) / run(ci, null) - 1) < 1e-3);
  assert.ok(Math.abs(K.nodeVal(ci, E.lineScore)([i])) < 0.1);
});
test('추가 투사체 확률은 확률만큼만 값을 준다', () => {
  const P = spark.P, full = E.lineScore('Skills fire an additional Projectile', P), part = E.lineScore('4% chance for Spell Skills to fire 2 additional Projectiles', P);
  assert.ok(part > 0 && Math.abs(part / full - 0.08) < 0.01, `${part} / ${full}`);
});
test('소환수 주력에 플레이어의 저항 관통은 거의 값이 없다', () => {
  const r = E.generate(opts('Ritualist', 'Skeletal Storm Mage'));
  assert.ok(E.lineScore('Damage Penetrates 15% Lightning Resistance', r.P) < 5);
});
test('흡수하는 것이 없으면 흡수량 증가는 쓸모가 없다', () => {
  assert.deepStrictEqual(M.lineNeeds('20% increased amount of Life Leeched'), [['leech']]);
  assert.ok(M.lineConds('Leeches 6% of Physical Damage as Life').includes('leech'));
});
