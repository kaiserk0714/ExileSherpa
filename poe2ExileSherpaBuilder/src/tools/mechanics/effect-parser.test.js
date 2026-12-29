const test = require('node:test');
const assert = require('node:assert');
const { parseEffect, parseStatement } = require('./effect-parser.js');

const rules = text => parseEffect(text).rules;
const mods = text => rules(text).map(r => [r.stat, r.operation, r.value]);

test('Blackflame Covenant becomes conversion, contribution and ailment override rules', () => {
  const effects = parseStatement('Fire Spells Convert 100% of Fire Damage to Chaos Damage\nChaos Damage from Fire Spells Contributes to Flammability and Ignite Magnitudes\nIgnite inflicted with Fire Spells deals Chaos Damage instead of Fire Damage');
  const scope = { skills: ['fire', 'spell'] };
  assert.deepStrictEqual(effects.map(e => e.rules[0]), [
    { type: 'conversion', from: 'fire', to: 'chaos', value: 100, unit: 'percent', scope },
    { type: 'contributes_to', damage_types: ['chaos'], to: ['flammability', 'ignite_magnitude'], scope },
    { type: 'ailment_damage_type_override', ailment: 'ignite', from: 'fire', to: 'chaos', scope }
  ]);
});

test('increased and reduced share a bucket, more and less another', () => {
  assert.deepStrictEqual(mods('12% reduced [Attack|Attack] Speed'), [['attack_speed', 'increased', -12]]);
  assert.deepStrictEqual(mods('30% less maximum Life'), [['maximum_life', 'more', -30]]);
});

test('scope, condition, scaling and limit are separate fields', () => {
  const [rule] = rules('Minions deal 5% increased Damage per 10 Tribute, up to 40%');
  assert.deepStrictEqual([rule.scope, rule.per, rule.limit], [{ actor: 'minion' }, { amount: 10, unit: 'Tribute' }, { value: 40, unit: 'percent' }]);
  assert.strictEqual(rules('20% increased Damage with Bows')[0].when[0].id, 'with_bows');
  assert.deepStrictEqual(rules('Herald Skills deal 20% increased Damage')[0].scope, { skills: ['herald'] });
});

test('compound stats expand to one rule each', () => {
  assert.deepStrictEqual(mods('+5 to Strength and Dexterity'), [['strength', 'add', 5], ['dexterity', 'add', 5]]);
});

test('sentences that are not fully understood carry no guessed rules', () => {
  const effect = parseEffect('Projectiles deal 0% more Hit damage to targets in the first 3.5 metres, scaling up to reach 20%');
  assert.deepStrictEqual([effect.parse_status, effect.rules], ['manual', []]);
});

test('surpassing chance is not a guaranteed modifier', () => {
  const [rule] = rules('+24% Surpassing chance to fire an additional Projectile');
  assert.deepStrictEqual([rule.type, rule.chance, rule.surpassing, rule.amount], ['chance', 24, true, 1]);
});

test('a condition after extra damage is not part of the damage type', () => {
  const [rule] = rules('Gain 5% of Damage as Extra Fire Damage while Shapeshifted');
  assert.deepStrictEqual([rule.type, rule.to, rule.when[0].id], ['gain_as_extra', 'fire_damage', 'while_shapeshifted']);
});

test('hand-mapped effects are marked as authored', () => {
  const effect = parseEffect('10% chance to Defend with 200% of Armour.');
  assert.deepStrictEqual([effect.parse_status, effect.rules[0].chance, effect.rules[0].value], ['authored', 10, 200]);
});

test('two effects on separate lines are split, a wrapped sentence is not', () => {
  assert.strictEqual(parseStatement('10% increased maximum Life\n5% increased maximum Mana').length, 2);
  assert.strictEqual(parseStatement("25% increased Mana Cost Efficiency if you've\nused a Mana Flask recently").length, 1);
});
