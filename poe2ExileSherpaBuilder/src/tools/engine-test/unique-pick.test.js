// 고유를 고르는 계산: 불리한 문구 판정, 문구 읽기, 고유에 맞춘 재구성. 빌드 다음에 node tools/engine-test/unique-pick.test.js
const test = require('node:test'), assert = require('node:assert'), path = require('path');
const X = require('../../engine/load.js').boot(path.resolve(__dirname, '../../../dist')), { D, E, K } = X;
const mk = (asc, skill, more) => {
  const cls = D.C.findIndex(c => c.as_.some(a => a[0] === asc)), g = D.G0.find(z => z.n === skill);
  return { cls, asc, main: D.G.indexOf(g), lv: 95, style: 'bal', weapon: E.weaponsFor(g, D.C[cls].n, asc)[0], boost: [], uni: 1, qp: 1, ...more };
};
const r = E.dress(E.generate(mk('Titan', 'Sunder'))), bow = E.dress(E.generate(mk('Deadeye', 'Lightning Arrow')));
const near = (a, b, e = 0.02) => assert.ok(Math.abs(a / b - 1) < e, `${a} ≠ ${b}`);
test('이로운 문구를 불리하다고 보지 않는다', () => {
  for (const l of ['Cannot be Blinded', 'Cannot be Light Stunned', 'Cannot be Knocked Back', '40% reduced Shock duration on you', '25% of Damage taken Recouped as Life', 'You are Immune to Bleeding', '20% less Damage taken if you have not been Hit Recently', '12.5% reduced Flask Charges used', 'Presence Radius is doubled', 'Targets Blinded by you cannot inflict Damaging Ailments'])
    assert.strictEqual(X.harm(l, r), false, l);
});
test('계산 못 하는 불리한 문구는 막는다', () => {
  for (const l of ["Can't use other Rings", 'You are Blind', 'You are Cursed with Despair', 'You have no Spirit', 'Life Recovery other than Flasks cannot Recover Life to above Low Life']) assert.strictEqual(X.harm(l, r), true, l);
});
const dps = (q, L) => { q.at3 = K.dfn(q, q.T.order, {}, null); q.J = [{ lines: L, inf: [] }]; try { return K.calc(q, { boss: 1, q: 0.75, uni: {} }, q.T.order).a; } finally { delete q.J; } };
test('최대 생명력에 비례하는 공격 추가 피해를 읽는다', () => {
  const v = Math.round(r.at3 ? r.at3.life * 0.03 : K.dfn(r, r.T.order, {}, null).life * 0.03);
  near(dps(r, ['Attacks have added Physical damage equal to 3% of maximum Life']).dps, dps(r, [`Adds ${v} to ${v} Physical Damage to Attacks`]).dps);
});
test('최대 마나에 비례하는 번개 피해를 읽는다', () => assert.ok(dps(bow, ['Attacks have Added maximum Lightning Damage equal to 10% of maximum Mana']).dps > dps(bow, []).dps));
test('치명타 피해 보너스를 정해진 값으로 바꾼다', () => assert.ok(dps(bow, ['Your Critical Damage Bonus is 400%']).dps > dps(bow, ['Your Critical Damage Bonus is 250%']).dps));
test('주문 피해 증가가 공격에도 붙는 문구를 읽는다', () => {
  const on = 'Increases and Reductions to Spell damage also apply to Attacks', inc = '100% increased Spell Damage';
  near(dps(bow, [inc]).dps, dps(bow, []).dps, 1e-9);
  assert.ok(dps(bow, [on, inc]).dps > dps(bow, [on]).dps * 1.05);
});
const surv = (q, L) => { q.J = [{ lines: L, inf: [] }]; try { return K.surv.run(q, q.T.order, {}); } finally { delete q.J; } };
test('굴절, 피격 안 했을 때의 감소, 회복 전환을 생존력에 넣는다', () => {
  const b = surv(bow, []);
  for (const l of ['Gain Deflection Rating equal to 50% of Evasion Rating', '20% less Damage taken if you have not been Hit Recently', '25% of Damage taken Recouped as Life', 'Evasion Rating is doubled if you have not been Hit Recently', '20% chance to Avoid Physical Damage from Hits']) assert.ok(surv(bow, [l]) > b * 1.005, l);
});
test('최대 저항이 오르면 점수가 오른다', () => {
  const pts = L => { bow.J = [{ lines: L, inf: [] }]; try { return X.resist(bow, bow.E, {}).pts; } finally { delete bow.J; } };
  assert.ok(pts(['+5% to all Maximum Resistances', '+5% to all Elemental Resistances']) > pts([]));
});
test('고유를 낀 빌드는 그 고유에 맞춰 다시 짠 것이고, 다시 짜기 전보다 낮지 않다', () => {
  const q = E.make(mk('Stormweaver', 'Spark'));
  assert.ok(q.ad9 && q.ad9.to >= q.ad9.from - 1e-6);
  for (const id in q.uq.uni) assert.ok(!q.uq.un?.[id]?.some(l => X.harm(l, q)), id);
});
test('이득이 거의 없는 고유가 부위를 먼저 차지하지 않는다 (차례마다 가장 좋은 것 하나를 낀다)', () => {
  const X = require('../../engine/load.js').boot(require('path').resolve(__dirname, '../../../dist')), D = X.D, E = X.E;
  const cls = D.C.findIndex(c => c.as_.some(a => a[0] === 'Gemling Legionnaire')), g = D.G0.find(z => z.n === 'Voltaic Grenade');
  const r = E.make({ cls, asc: 'Gemling Legionnaire', main: D.G.indexOf(g), lv: 95, style: 'bal', weapon: 'crossbow', boost: [], uni: 1, qp: 1 });
  const L = r.ad9.log.slice(0, 5), top = L.reduce((a, b) => (b[2] > a[2] ? b : a));
  assert.ok(top[2] > 0.05, JSON.stringify(L));
  assert.ok(Object.values(r.uq.uni).some(u => u.n === top[0]), top[0]);
});
