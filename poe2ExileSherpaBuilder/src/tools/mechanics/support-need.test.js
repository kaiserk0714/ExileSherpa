// 보조젬 조건 판정 검사: 엔진 추천이 메카닉 자료의 '필요한 조건'과 어긋나지 않는지 본다. 빌드 다음에 실행
const test = require('node:test'), assert = require('node:assert');
const fs = require('fs'), path = require('path');
const SRC = path.resolve(__dirname, '../..'), ENG = require('../../engine/load.js');
Object.assign(global, ENG.loadEngine());
const M = makeMech(ENG.loadMechanics(path.resolve(SRC, '../dist')));
const D = require(path.join(SRC, 'engine', 'load.js')).loadData();
D.G0 = D.G; D.G = [...D.G, ...(D.GR || [])]; addGranted(D, M);
const E = makeEngine(D, D.ASC, D.SPI, M), K = makeCalc(D, E);
K.dfn = makeDef(D, E); E.opt.pickSup = K.pickSup; E.opt.nodeVal = K.nodeVal; E.opt.objective = K.objective;
const ok = (skill, sup, o) => M.supportNeed(skill, sup, o).ok;

test('조건을 못 만들면 막고, 만들면 허용한다', () => {
  assert.equal(ok('Boneshatter', 'Cold Exposure'), false); // 물리 타격은 얼리지 못함
  assert.equal(ok('Ice Strike', 'Cold Exposure'), true); // 냉기 타격은 얼릴 수 있음
  assert.equal(ok('Boneshatter', 'Cold Exposure', { el: { cold: 0.3 } }), true); // 장비 등으로 냉기 피해가 있음
  assert.equal(ok('Boneshatter', 'Deadly Poison I'), false);
  assert.equal(ok('Boneshatter', 'Deadly Poison I', { picked: ['Poison I'] }), true); // 먼저 고른 보조젬이 만듦
  assert.equal(ok('Boneshatter', 'Rageforged I', { team: new Set(['rage']) }), true); // 다른 스킬·패시브가 만듦
});
test('스스로 못 걸게 막는 보조젬은 밖에서 걸어 줄 때만 허용한다', () => {
  assert.equal(ok('Molten Blast', 'Wildfire'), true);
  assert.equal(ok('Molten Blast', "Innocence's Ambition"), false); // 이 스킬은 점화 불가가 됨
  assert.equal(ok('Molten Blast', "Innocence's Ambition", { team: new Set(['ignite']) }), true);
});
test('모두 필요한 보조젬은 하나만 있으면 막는다', () => {
  assert.equal(ok('Boneshatter', 'Frostfire', { team: new Set(['ignite']) }), false);
  assert.equal(ok('Boneshatter', 'Frostfire', { team: new Set(['ignite', 'freeze']) }), true);
});
test('모든 타격이 쌓는 기절, 내게 걸린 상태를 줄이는 보조젬은 막지 않는다', () => {
  assert.equal(ok('Boneshatter', 'Impact Shockwave'), true);
  for (const s of ['Warm Blooded', 'Cool Headed', 'Strong Hearted']) assert.equal(ok('Herald of Ash', s), true, s);
});
test('어둠은 은신을 주는 스킬이나 어둠을 만드는 노드가 있을 때만', () => {
  const r = (asc, F = []) => ({ T: { order: [] }, A: { order: [...E.AN[asc].values()].map(n => n.id) }, F, S: { use: [] }, E: [], J: [], o: { asc } });
  const stealth = D.G0.find(g => g.st.includes('GrantsStealth'));
  assert.equal(ok('Boneshatter', 'Inner Rage'), false);
  assert.ok(E.teamConds(r('Assassin')).has('darkness')); // Dark Fortune: 어둠 재생
  assert.ok(!E.teamConds(r('Titan')).has('darkness'));
  assert.ok(E.teamConds(r('Titan', [{ g: stealth, sup: [] }])).has('darkness'));
});
test('패시브·장비 문구는 실제로 걸거나 얻게 해 줄 때만 만드는 것으로 본다', () => {
  for (const [t, want] of [
    ['Immune to [Poison]', []], ['Consume Shock on Hit', []], ['Skills that have consumed a [Charges|Frenzy Charge] [Gain] 15% of Damage as Extra [Cold] Damage', []], ['10% increased [Poison] Duration', []], ['+2 to Maximum [Rage]', []], ['30% increased [FreezeThreshold|Freeze Threshold]', []],
    ['15% increased chance to [Shock]', []], ['15% increased effect of [ArmourBreak|Fully Broken Armour]', []], ['Gain 12% of Damage as Extra Cold Damage against [Freeze|Frozen] targets', ['chill']],
    ['Lightning damage from Hits does not Contribute to Shock Chance', []], ['20% chance to [Poison] on [Hit]', ['poison']], ['Gain 1 [Rage] on [Melee] [Hit]', ['rage']],
    ['20% chance to inflict Bleeding on Hit', ['bleed']], ['Gain 12% of Damage as Extra Fire Damage', ['ignite']], ['Adds 5 to 10 Cold Damage to Attacks', ['freeze', 'chill']], ['Minions have 10% chance to Poison on Hit', []]
  ]) assert.deepEqual(M.lineConds(t).slice().sort(), want.slice().sort(), t);
  assert.equal(M.skillConds('Pestilent Volley').includes('poison'), false);
  // 설명에는 없고 툴팁 옵션 줄에만 있는 것: "100% chance to Poison on Hit"
  for (const n of ['Toxic Growth', 'Toxic Domain']) assert.ok(M.skillConds(n).includes('poison'), n);
});
test('엔진에 보조젬 조건 자체 규칙이 남아 있지 않다', () => {
  const s = fs.readFileSync(path.join(SRC, 'engine/engine.js'), 'utf8');
  assert.ok(!/Consum\\w\+ Darkness|Freezing a target\|/.test(s));
});
test('만든 빌드의 모든 추천 보조젬이 메카닉 판정을 통과한다', () => {
  const bad = [], diff = [];
  let n = 0;
  D.C.forEach((c, ci) => c.as_.forEach((a, k) => {
    const L = D.G0.filter(g => E.isMain(g) && E.weaponsFor(g, c.n, a[0]).length);
    for (const j of [5, 17]) {
      const g = L[(j * (k + 2) + ci * 11) % L.length];
      const r = E.generate({ cls: ci, asc: a[0], main: D.G.indexOf(g), lv: 90, style: 'bal', weapon: E.weaponsFor(g, c.n, a[0])[0], boost: [], uni: 1, qp: 1 });
      const team = E.teamConds(r), sup = r.U.main.map(z => z.s.n);
      for (const z of [...r.F, ...r.S.use]) {
        const a = (z.sup || []).map(q => q.s.n).sort().join(), b = E.subSupOf(r, z.g).sup.map(q => q.s.n).sort().join();
        if (!z.main && a !== b) diff.push(`${a[0]} ${z.g.n}: ${a} / ${b}`);
      }
      for (const s of sup) { n++; const q = M.supportNeed(g.n, s, { el: r.P.el, team, picked: sup.filter(x => x !== s) }); if (!q.ok) bad.push(`${a[0]} ${g.n} + ${s}: ${q.why}`); }
      for (const z of [...r.F, ...r.S.use]) { const ss = (z.sup || []).map(q => q.s.n); for (const s of ss) { n++; const q = M.supportNeed(z.g.n, s, { el: r.P.el.cold > 0 ? { cold: 1 } : null, team: E.teamConds(r, z.g), picked: ss.filter(x => x !== s) }); if (!q.ok) bad.push(`${a[0]} [보조] ${z.g.n} + ${s}: ${q.why}`); } }
    }
  }));
  assert.ok(n > 500, String(n));
  assert.deepEqual(diff.slice(0, 10), [], `만들 때와 화면의 추천이 다름 ${diff.length}`);
  assert.deepEqual(bad.slice(0, 15), [], `${bad.length}/${n}`);
});
