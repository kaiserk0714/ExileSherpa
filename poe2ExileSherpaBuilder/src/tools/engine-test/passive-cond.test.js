// 패시브 조건 판단 검사. 빌드 다음에 node tools/engine-test/passive-cond.test.js
const test = require('node:test'), assert = require('node:assert'), path = require('path');
const SRC = path.resolve(__dirname, '../..');
const { D, E, K, M } = require('../../engine/load.js').boot(path.resolve(SRC, '../dist'));
const opts = (asc, main, more) => { const c = D.C.findIndex(z => z.as_.some(a => a[0] === asc)), g = D.G.find(z => z.n === main); return { cls: c, asc, main: D.G.indexOf(g), lv: 95, style: 'bal', weapon: E.weaponsFor(g, D.C[c].n, asc)[0], boost: [], uni: 1, qp: 1, ...more }; };
const needs = t => M.lineNeeds(t).map(g => [...g].sort().join('|')).sort();

// 문구가 요구하는 조건. 여러 묶음이면 모두, 묶음 안은 하나만 있으면 된다
for (const [t, want] of [
  ['15% increased Damage with [Hit|Hits] against [Blind|Blinded] Enemies', ['blind']],
  ['10% increased Poison Duration', ['poison']],
  ['+2 to Maximum Frenzy Charges', ['frenzy']],
  ['20% increased Damage if you\'ve consumed a Frenzy Charge in the past 8 seconds', ['frenzy']],
  ['Every Rage also grants 2% increased Stun Threshold', ['rage']],
  ['12% increased Damage with Hits against Enemies affected by Elemental Ailments', ['chill|electrocute|freeze|ignite|shock']],
  ['50% increased Damage against Immobilised Enemies while Shapeshifted', ['electrocute|freeze|hstun|pin', 'shapeshift']],
  ['10% increased Spell Damage if you have consumed an Elemental Infusion Recently', ['inf_cold|inf_fire|inf_light']],
  ['15% increased Damage while you have a Totem', ['totem']],
  ['10% increased Cast Speed while Chilled', ['self_ailment']],
  ['10% increased effect of [Archon|Archon] Buffs on you', ['archon']], ['Invocated Spells deal 15% increased Damage', ['invocation']], ['15% increased Archon Buff duration', ['archon']],
  ['10% increased Endurance, Frenzy and Power Charge Duration', ['endurance|frenzy|power']],
  // 일부러 만들 수 없는 나쁜 상태, 볼트를 쏘는 스킬만 쓰는 문구
  ['25% increased Attack Damage if you have been Heavy Stunned Recently', ['self_stun']],
  ['25% increased Attack Damage while you have no Life Flask uses left', ['no_flask']],
  ['15% increased Bolt Speed', ['bolt']], ["expend Ammunition if you've Reloaded Recently", ['bolt']], ['Bolts fired by Crossbow Attacks have 30% chance to not', ['bolt']],
  // 조건을 요구하지 않는 문구
  ["15% increased Stun Threshold if you've been Stunned Recently", []], ['12% increased Damage with Crossbows', []],
  ['Gain 3 Rage on Melee Hit', []], ['20% chance to Poison on Hit', []], ['50% chance to Poison on Hit against Enemies that are not Poisoned', []],
  ['Cannot be Blinded', []], ['20% reduced Poison Duration on you', []], ['30% increased Freeze Threshold', []], ['20% reduced Magnitude of Ignite on you', []], ['Immune to Poison', []], ['30% reduced effect of Curses on you', []], ['Unwithered enemies are Withered for 8 seconds when they enter your Presence', []], ['12% increased Attack Damage', []]
]) test(`필요 조건: ${t}`, () => assert.deepStrictEqual(needs(t), want.sort()));

// 기제 데이터의 condition_effects.uses가 적 상태·충전을 요구하는 노드라면, 그 노드의 어느 문구에서든 같은 조건을 읽어야 한다
const MAP = { 'enemy:Blinded': 'blind', 'enemy:Frozen': 'freeze', 'enemy:Ignited': 'ignite', 'enemy:Shocked': 'shock', 'enemy:Chilled': 'chill', 'enemy:Bleeding': 'bleed', 'enemy:Poisoned': 'poison', 'enemy:Electrocuted': 'electrocute', 'enemy:Dazed': 'daze', 'enemy:Pinned': 'pin', 'enemy:Maimed': 'maim', 'enemy:Hindered': 'hinder', 'enemy:HasExposure': 'exposure', 'enemy:ArmourFullyBroken': 'armbreak', 'enemy:HeavyStunned': 'hstun', 'enemy:Immobilised': 'pin', 'enemy:Marked': 'mark', 'enemy:Cursed': 'curse', RemovableFrenzyCharge: 'frenzy', RemovableEnduranceCharge: 'endurance', RemovablePowerCharge: 'power', Shapeshifted: 'shapeshift', InfusionConsumedRecently: 'inf_fire', HaveTotem: 'totem' };
test('기제 데이터가 조건을 요구한다고 적은 노드에서 같은 조건을 읽는다', () => {
  const miss = [];
  for (const x of M.raw.passiveNodes) for (const u of x.condition_effects?.uses || []) {
    const k = MAP[u]; if (!k) continue;
    const L = x.stats.flatMap(s => s.split('\n'));
    if (!L.some(l => M.lineNeeds(l).some(g => g.includes(k)) || M.lineConds(l).includes(k))) miss.push(u + ' | ' + L.join(' / '));
  }
  assert.deepStrictEqual(miss, []);
});

const met = (r, s) => E.lineMet(r, D.S[s][0]);
test('볼트 문구는 볼트를 쏘는 스킬에만 쓸모가 있고, 유탄에는 없다', () => {
  const l = '15% increased Bolt Speed';
  assert.ok(E.lineMet(E.generate(opts('Gemling Legionnaire', 'Galvanic Rounds')), l));
  assert.ok(!E.lineMet(E.generate(opts('Gemling Legionnaire', 'Voltaic Grenade')), l));
});
test('빌드가 만들 수 있는 조건에 주력 스킬의 속성과 보조 스킬이 들어간다', () => {
  const r = E.generate(opts('Stormweaver', 'Spark')), C = E.reach(r);
  assert.ok(C.has('shock'));
  assert.ok(!C.has('shapeshift'));
  assert.ok(E.lineMet(r, '20% increased Magnitude of Shock you inflict'));
  assert.ok(!E.lineMet(r, '20% increased Damage while Shapeshifted'));
});
for (const [a, g] of [['Stormweaver', 'Spark'], ['Deadeye', 'Lightning Arrow'], ['Titan', 'Boneshatter'], ['Invoker', 'Ice Strike'], ['Shaman', 'Furious Slam'], ['Infernalist', 'Fireball'], ['Pathfinder', 'Poisonburst Arrow']])
  test(`${a} ${g}: 추천 패시브에 쓸 문구가 하나도 없는 노드가 없다`, () => {
    const r = E.generate(opts(a, g)), bad = [];
    for (const i of r.T.order) { const n = E.N.get(i); if (n.t > 1) continue; const L = n._s || n.s, nb = r.T.order.filter(j => n.a.includes(j) || E.N.get(j).a.includes(i)).length; if (L.length && !L.some(s => met(r, s)) && (n.t === 1 || nb < 2)) bad.push(n.n + ': ' + L.map(s => D.S[s][0]).join(' / ')); }
    assert.deepStrictEqual(bad, []);
  });
test('만들 수 없는 조건의 피해 문구는 점수가 0이다', () => {
  const r = E.generate(opts('Stormweaver', 'Spark')), v = K.nodeVal(r, E.lineScore);
  const id = t => D.S.findIndex(s => s[0].replace(/\[(?:[^\]|]*\|)?([^\]]*)\]/g, '$1') === t);
  for (const t of ['50% increased Damage against Immobilised Enemies while Shapeshifted', '15% increased Damage with Hits against Blinded Enemies']) {
    assert.ok(id(t) >= 0);
    assert.strictEqual(v([id(t)]), 0, t);
  }
  assert.ok(v([id('30% increased Damage with Hits against Shocked Enemies')] ) > 0);
});
test('이미 찍은 조건부 노드의 값은 뺐을 때의 손해로 잰다 (맹공은 한 번만 세므로 둘째 노드의 값으로 재면 0이 된다)', () => {
  const r = E.generate(opts('Titan', 'Boneshatter')), i = [...E.N.values()].find(n => n.n === 'For Battle').id;
  const without = r.T.order.filter(x => x !== i);
  r.T = { ...r.T, order: without };
  const add = K.nodeVal(r, E.lineScore)(E.N.get(i).s);
  r.T = { ...r.T, order: [...without, i] };
  const have = K.nodeVal(r, E.lineScore)(E.N.get(i).s);
  assert.ok(add > 1 && Math.abs(have - add) < add * 0.3, `${add} ${have}`);
});
