// 반려수에게 가는 효과 검사: 패시브·전직·장비·주얼의 반려수 문구가 빠짐없이 종자 계산에 들어가는지 본다. 빌드 다음에 실행
const test = require('node:test'), assert = require('node:assert');
const fs = require('fs'), path = require('path');
const SRC = path.resolve(__dirname, '../..'), ENG = require('../../engine/load.js');
Object.assign(global, ENG.loadEngine());
const M = makeMech(ENG.loadMechanics(path.resolve(SRC, '../dist')));
const D = require(path.join(SRC, 'engine', 'load.js')).loadData();
D.G0 = D.G; D.G = [...D.G, ...(D.GR || [])]; addGranted(D, M);
const E = makeEngine(D, D.ASC, D.SPI, M), K = makeCalc(D, E);
K.dfn = makeDef(D, E); E.opt.pickSup = K.pickSup; E.opt.nodeVal = K.nodeVal; E.opt.objective = K.objective;
const ctx = { D, E, K, M }, cls = D.C.findIndex(c => c.n === 'Duelist');
const mentor = [...E.AN.Knight.values()].find(n => n.n === 'Esteemed Mentor').id;
const R0 = E.generate({ cls, asc: 'Knight', main: D.G.findIndex(g => g.n === 'Blade of Night'), lv: 95, style: 'bal', weapon: 'dagger', boost: [], uni: 1, qp: 1 });
const base = (o = {}) => ({ ...R0, T: { ...R0.T, order: o.nodes || [] }, A: { ...R0.A, order: [mentor] }, E: o.gear ? [{ id: 'Amulet', mods: o.gear.map(t => [t, t]) }] : [], J: o.jewel ? [{ lines: o.jewel }] : [] });
const dps = o => Companion.companionDps(ctx, base(o)).dps;
const D0 = dps({});

// 문구마다: 종자 DPS가 실제로 올라야 한다
for (const t of ['Companions deal 50% increased Damage', 'Minions deal 50% increased Damage', 'Allies in your Presence deal 50% increased Damage', 'Companions have 20% increased Attack Speed',
  'Companions gain 12% Damage as Extra Cold Damage', 'Companions gain 12% Damage as Extra Chaos Damage', 'Allies in your Presence Gain 20% of Damage as Extra Fire Damage',
  'Allies in your Presence deal 20 to 40 added Attack Physical Damage', 'Allies in your Presence have 50% increased Critical Hit Chance', 'Minions have 50% increased Critical Damage Bonus', 'Minions have 20% increased Attack and Cast Speed'])
  test(`장비 문구가 반영된다: ${t}`, () => assert.ok(dps({ gear: [t] }) > D0 * 1.001, `${dps({ gear: [t] })} / ${D0}`));
test('주얼 문구도 반영된다', () => assert.ok(dps({ jewel: ['Companions deal 50% increased Damage'] }) > D0 * 1.001));
test('패시브 노드가 반영된다', () => {
  const n = [...E.N.values()].find(n => n.s.some(s => /^Companions deal \d+% increased Damage$/.test(D.S[s][0])));
  assert.ok(dps({ nodes: [n.id] }) > D0 * 1.001);
});
test('내 힘을 얻는 노드는 종자의 힘을 올린다', () => {
  const n = [...E.N.values()].find(n => n.s.some(s => D.S[s][0] === 'Companions gain your Strength'));
  const r = { ...base({ nodes: [n.id] }), at3: { str: 300 } };
  assert.equal(Companion.stat(ctx, r).a[0] - Companion.stat(ctx, base()).a[0], 300);
});
test('소환수 스킬 레벨이 종자 능력치에 반영된다', () => assert.ok(Companion.stat(ctx, base({ gear: ['+3 to Level of all Minion Skills'] })).a[0] > Companion.stat(ctx, base()).a[0]));
test('플레이어가 받는 효과는 종자에게 넣지 않는다', () => {
  const A = Companion.allies(ctx, base({ gear: ['12% increased Damage while your Companion is in your Presence', '25% increased Reservation Efficiency of Companion Skills', 'Increases and Reductions to Companion Damage also apply to you'] }));
  assert.deepEqual([A.lines, A.unread], [[], []]);
});
test('피해와 관련된 반려수 문구 가운데 못 읽는 것은 아는 목록뿐이다', () => {
  const all = new Set();
  for (const n of E.N.values()) for (const s of n.s) all.add(D.S[s][0]);
  for (const a in E.AN) for (const n of E.AN[a].values()) for (const s of n.s || []) all.add(D.S[s]?.[0] || '');
  for (const u of D.U) for (const i of u.m) all.add(D.S[i][0]);
  const walk = o => { if (typeof o === 'string') { if (/Minions|Companions|Allies in your/.test(o)) all.add(o); } else if (o && typeof o === 'object') for (const k in o) walk(o[k]); };
  for (const f of ['jewel', 'affix', 'runes']) walk(JSON.parse(fs.readFileSync(path.join(SRC, `data/${f}.json`), 'utf8')));
  const A = Companion.allies(ctx, base({ gear: [...all].filter(Boolean) }));
  assert.ok(A.lines.length > 30, String(A.lines.length));
  assert.deepEqual([...new Set(A.unread.map(t => t.replace(/[\d.]+/g, '#')))].sort(), Companion.KNOWN_UNREAD.slice().sort());
});
