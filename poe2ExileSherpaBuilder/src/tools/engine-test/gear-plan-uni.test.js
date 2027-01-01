// 고유 장비와 보조 세트 무기 고르기 검사. 빌드 다음에 node tools/engine-test/gear-plan-uni.test.js
const test = require('node:test'), assert = require('node:assert');
const path = require('path');
const SRC = path.resolve(__dirname, '../..'), X = require('../../engine/load.js').boot(path.resolve(SRC, '../dist')), { D, E } = X;
const mk = (asc, main, lv = 95) => { const c = D.C.findIndex(z => z.as_.some(a => a[0] === asc)), g = D.G.find(z => z.n === main); return E.make({ cls: c, asc, main: D.G.indexOf(g), lv, style: 'bal', weapon: E.weaponsFor(g, D.C[c].n, asc)[0], boost: [], uni: 1, qp: 1 }); };
const CASES = [['Deadeye', 'Lightning Arrow'], ['Deadeye', 'Ice Shot'], ['Stormweaver', 'Spark'], ['Titan', 'Boneshatter'], ['Knight', 'Eviscerate'], ['Infernalist', 'Fireball', 70], ['Invoker', 'Ice Strike', 40]];
const R = CASES.map(([a, g, lv]) => { const r = mk(a, g, lv); return { n: `${a} ${g} ${lv || 95}`, r, p: X.uniques(r, {}) }; });
for (const { n, r, p } of R) {
  test(`${n}: 고른 고유는 레벨과 부위가 맞고 점수를 올린다`, () => {
    for (const [id, u] of Object.entries(p.uni)) {
      const s = r.E.find(z => z.id === id);
      assert.strictEqual(u.sl, s.sl);
      assert.ok((u.l || 0) <= r.o.lv && !u.alt);
    }
    assert.ok(p.score >= p.rare - 1e-9, `${p.score} / ${p.rare}`);
    assert.strictEqual(new Set(Object.values(p.uni).map(u => u.n)).size, Object.keys(p.uni).length);
  });
  test(`${n}: 읽지 못하는 불리한 문구가 있는 고유는 자동으로 끼우지 않는다`, () => {
    for (const u of Object.values(p.uni)) assert.deepStrictEqual(p.rows.find(z => z.u === u).risk, []);
  });
}
test('활 투사체 빌드: The Flame of Hope는 주 무기가 아니라 보조 세트로 추천한다', () => {
  for (const { n, p } of R.slice(0, 2)) {
    assert.notStrictEqual(p.uni['Weapon 1']?.n, 'The Flame of Hope', n);
    assert.ok(p.swap.some(z => z.u.n === 'The Flame of Hope' && z.why), n);
  }
});
test('근접·주문 빌드에는 활을 보조 세트로 추천하지 않는다', () => {
  for (const { n, p } of R.slice(2)) assert.ok(!p.swap.some(z => z.u.ty === 'Bow'), n);
});
test('먼저 정한 고유와 고정한 부위는 그대로 둔다', () => {
  const r = R[3].r, u = D.U.find(z => z.n === 'Mageblood' && !z.alt), p = X.uniques(r, { uni: { Belt: u } }), f = X.fill(r, { uni: { Belt: u }, only: new Set(['Helmet']) });
  assert.strictEqual(p.uni.Belt, u);
  for (const s of f.E) if (s.id !== 'Helmet') assert.strictEqual(s.mods, r.E.find(z => z.id === s.id).mods);
});
for (const { n, p } of R) console.log('  ', n, '|', Object.entries(p.uni).map(([k, u]) => k + ':' + u.n).join(', ') || '고유 없음', '| 보조', p.swap.map(z => z.u.n + '(' + z.why + ')').join(', ') || '없음', '|', p.rare.toFixed(2), '→', p.score.toFixed(2));
test('장비를 고른 뒤에도 보조 스킬의 추천 보조젬이 화면 추천과 같다', () => {
  const bad = [];
  // 크로노맨서 천둥의 도약 90: 장비가 냉기 조건을 만들어 함성 3개의 추천이 어긋났던 빌드
  for (const { n, r } of [...R, { n: 'Chronomancer Thunderous Leap 90', r: mk('Chronomancer', 'Thunderous Leap', 90) }]) for (const z of [...r.F, ...r.S.use]) {
    if (!z.sup || z.im || !E.subSupOf) continue;
    const a = z.sup.map(q => q.s.n).sort().join(), b = (E.subSupOf(r, z.g).sup || []).map(q => q.s.n).sort().join();
    if (a !== b) bad.push(`${n} ${z.g.n}: ${a} / ${b}`);
  }
  assert.deepStrictEqual(bad, []);
});
