// 종자(반려수) 젬 자동 구성 검사. 빌드 다음에 node tools/engine-test/companion-plan.test.js
const test = require('node:test'), assert = require('node:assert');
const fs = require('fs'), path = require('path');
const SRC = path.resolve(__dirname, '../..'), ENG = require('../../engine/load.js');
Object.assign(global, ENG.loadEngine());
const M = makeMech(ENG.loadMechanics(path.resolve(SRC, '../dist')));
const D = JSON.parse(fs.readFileSync(path.join(SRC, 'data/data.json'), 'utf8'))[0];
D.G0 = D.G; D.G = [...D.G, ...(D.GR || [])]; addGranted(D, M);
const E = makeEngine(D, D.ASC, D.SPI, M), K = makeCalc(D, E);
K.dfn = makeDef(D, E); E.opt.pickSup = K.pickSup; E.opt.nodeVal = K.nodeVal; E.opt.objective = K.objective;
const ctx = { D, E, K, M };
const mk = (cls, asc, main, lv) => { const c = D.C.findIndex(z => z.n === cls), g = D.G.find(z => z.n === main); return E.generate({ cls: c, asc, main: D.G.indexOf(g), lv, style: 'bal', weapon: E.weaponsFor(g, cls, asc)[0], boost: [], uni: 1, qp: 1 }); };
const withNode = lv => { const r = mk('Duelist', 'Knight', 'Blade of Night', lv); const id = [...E.AN.Knight.values()].find(n => n.n === 'Esteemed Mentor').id; if (!r.A.order.includes(id)) r.A.order.push(id); return r; };

for (const lv of [95, 70, 40])
  test(`나이트 ${lv}레벨: 젬 5칸을 규칙에 맞게 채운다`, () => {
    const t = Date.now(), p = Companion.plan(ctx, withNode(lv)), ms = Date.now() - t;
    assert.strictEqual(p.skills.length + p.sups.length, 5);
    assert.ok(p.skills.includes(p.main));
    assert.strictEqual(new Set([...p.skills, ...p.sups]).size, 5);
    const main = D.G0.find(g => g.n === p.main);
    for (const n of p.skills) {
      const g = D.G0.find(z => z.n === n);
      assert.ok(M.canSocketMeta('Summon Squire', n, g.st).ok, n);
      assert.ok((K.GL[Math.max(1, g.T || 1) - 1] || 1) <= lv, `${n} 레벨`);
      assert.ok(E.weaponsFor(g, 'Duelist', 'Knight').includes(p.weapon), `${n} 무기`);
    }
    for (const n of p.sups) assert.ok(M.canSupport(main.n, n).ok, n);
    assert.ok(!M.typeClash(p.sups.slice(1), p.sups[0]));
    assert.ok(p.src.length > 0 && p.dps > 0);
    assert.ok(ms < 4000, `${ms}ms`);
  });
test('노드를 안 찍었거나 다른 전직이면 만들지 않는다', () => {
  const r = withNode(95), id = [...E.AN.Knight.values()].find(n => n.n === 'Esteemed Mentor').id;
  r.A.order = r.A.order.filter(i => i !== id);
  assert.strictEqual(Companion.plan(ctx, r), null);
  assert.strictEqual(Companion.plan(ctx, mk('Warrior', 'Titan', 'Boneshatter', 90)), null);
});
