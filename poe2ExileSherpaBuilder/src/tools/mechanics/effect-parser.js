// Turns an English passive effect line into calculation rules.
// Contract: "parsed" (by pattern) and "authored" (mapped by hand in effect-overrides.js) lines are
// fully represented by their rules. Anything else is "manual" and carries no guessed numbers.

const { findOverride } = require('./effect-overrides');

const clean = text => String(text)
  .replace(/<\w+>\{([^}]*)\}/g, '$1')
  .replace(/\[(?:[^\]|]*\|)?([^\]|]*)\]/g, '$1');

const slug = text => String(text).toLowerCase().replace(/'/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
const re = source => new RegExp(`^${source.replace(/#/g, '(\\d+(?:\\.\\d+)?)')}$`, 'i');

const ELEMENTS = ['fire', 'cold', 'lightning'];
const DAMAGE_TYPES = ['physical', ...ELEMENTS, 'chaos'];
const ATTRIBUTES = ['strength', 'dexterity', 'intelligence'];
// Phrases that name several stats at once.
const STAT_LISTS = {
  'Attack and Cast Speed': ['attack_speed', 'cast_speed'],
  'Armour and Evasion': ['armour', 'evasion_rating'],
  'Armour and Evasion Rating': ['armour', 'evasion_rating'],
  'Armour and Energy Shield': ['armour', 'maximum_energy_shield'],
  'Evasion and Energy Shield': ['evasion_rating', 'maximum_energy_shield'],
  'Evasion Rating and Energy Shield': ['evasion_rating', 'maximum_energy_shield'],
  'Armour, Evasion and Energy Shield': ['armour', 'evasion_rating', 'maximum_energy_shield'],
  'maximum Life, Mana and Energy Shield': ['maximum_life', 'maximum_mana', 'maximum_energy_shield'],
  'Endurance, Frenzy and Power Charge Duration': ['endurance_charge_duration', 'frenzy_charge_duration', 'power_charge_duration'],
  'Duration of Ignite, Shock and Chill on Enemies': ['ignite_duration', 'shock_duration', 'chill_duration'],
  'all Elemental Resistances': ELEMENTS.map(type => `${type}_resistance`),
  'all Attributes': ATTRIBUTES,
  'any Attribute': ['any_attribute'],
  'Strength and Dexterity': ['strength', 'dexterity'],
  'Strength and Intelligence': ['strength', 'intelligence'],
  'Dexterity and Intelligence': ['dexterity', 'intelligence']
};
const STAT_ALIASES = {
  'Evasion': 'evasion_rating', 'maximum Evasion': 'evasion_rating', 'Energy Shield': 'maximum_energy_shield'
};

// Words that show a phrase is a clause rather than a stat name.
const CLAUSE = /\b(you|your|is|are|was|were|be|been|have|has|had|deal|deals|gain|gains|take|takes|grant|grants|can|cannot|instead|equal|which|that|as|when|then|also|but|not)\b|[.:;•\d]/i;

function statKeys(phrase) {
  const text = phrase.trim();
  if (STAT_LISTS[text]) return STAT_LISTS[text];
  const m = /^(Magnitude|Duration) of (.+?)(?: you (?:inflict|create|grant))?$/i.exec(text);
  if (m) return CLAUSE.test(m[2]) || /,| and /.test(m[2]) ? null : [`${slug(m[2])}_${m[1].toLowerCase()}`];
  if (!text || CLAUSE.test(text) || text.includes(',')) return null;
  return [STAT_ALIASES[text] || slug(text)];
}

const splitCondition = phrase => {
  const match = /^(.*?)\s+((?:while|if|when|whenever|against|during|after|on|with|for|from|at|to Enemies|in your|in the past|near|within|per|used(?= )|that)\b.*)$/i.exec(phrase);
  return match ? { stat: match[1], condition: match[2] } : { stat: phrase, condition: null };
};
const condition = text => ({ id: slug(text), text });
const when = (...texts) => {
  const list = texts.filter(Boolean).map(condition);
  return list.length ? { when: list } : {};
};

// "Fire Spells" -> skill tags, "Minions" -> actor.
const ACTORS = { minions: 'minion', companions: 'companion', totems: 'totem', allies: 'ally', enemies: 'enemy', shades: 'shade', offerings: 'offering' };
const SUBJECT = /^((?:[A-Z][A-Za-z-]* )*?(?:Skills|Spells|Attacks|Minions|Companions|Totems|Projectiles|Arrows|Bolts|Offerings|Shades|Hazards|Traps|Grenades|Fragments|Warcries|Debuffs|Sand Disks|Stags|Banners|Charms|Flasks|Blows|Parry))((?: (?:you (?:use yourself|create|inflict|place)|used by (?:Totems|Ballistas)|used while Readied|which [Cc]reate Fissures|which require Glory|with One-Handed Weapons|Cast by Totems|in your Presence|applied to you|of Cascadable Spells))*) (?=(?:have|has|deal|deals|gain|gains|Gain|cause|take|fire|Fire)\b)/;

function subjectScope(phrase, qualifier = '') {
  const words = phrase.split(' ');
  const last = words[words.length - 1].toLowerCase();
  const scope = {};
  if (ACTORS[last] && words.length === 1) scope.actor = ACTORS[last];
  else {
    const tags = words.filter(w => !/^(Skills|Flasks)$/.test(w)).map(w => slug(w).replace(/ies$/, 'y').replace(/s$/, ''));
    if (tags.length) scope.skills = tags;
  }
  if (qualifier.trim()) scope.qualifier = slug(qualifier);
  return scope;
}

function scopeOf(phrase) {
  if (!phrase) return {};
  if (/^Allies in your Presence$/i.test(phrase)) return { actor: 'ally' };
  const match = SUBJECT.exec(`${phrase} have `);
  return match ? subjectScope(match[1], match[2]) : { subject: slug(phrase) };
}

const damageKeys = word => /^elemental$/i.test(word) ? ELEMENTS : /^damage$/i.test(word) ? DAMAGE_TYPES : [word.toLowerCase()];
const effectList = text => text.split(/,? and |, /).map(part => slug(part.replace(/ Magnitudes$/i, ' Magnitude')));
const signed = (value, word) => /slower|reduced|less/i.test(word) ? -value : +value;

function conditionOrPer(text) {
  if (!text) return {};
  const per = /^(?:for each|per) (.+)$/i.exec(text);
  return per ? { per: { amount: 1, unit: per[1] } } : when(text);
}

// "N% chance to X when Y": the trigger and the action are kept apart.
function chanceRule(m) {
  const [, value, perUnit, joiner, rest] = m;
  const gainMaximum = /^if you would gain (.+?)(?: on (.+?))?, you instead gain up to (?:your )?maximum (?:number of )?(.+)$/i.exec(rest);
  const rule = { type: 'chance', chance: +value, unit: 'percent', ...(/Surpassing/i.test(m[0]) ? { surpassing: true } : {}), ...(perUnit ? { per: { amount: 1, unit: perUnit } } : {}) };
  if (joiner === 'that') return gainMaximum && [{ ...rule, action: `gain_maximum_${slug(gainMaximum[3])}`, trigger: slug(`gain ${gainMaximum[1]} ${gainMaximum[2] ? `on ${gainMaximum[2]}` : ''}`) }];
  if (/\binstead\b|[•:%]|, dealing|\. |, up to|\bLose\b/.test(rest)) return null;
  let text = rest;
  const duration = / for (\d+(?:\.\d+)?) seconds?/i.exec(text);
  if (duration) {
    rule.duration_seconds = +duration[1];
    text = text.replace(duration[0], '');
  }
  const action = phrase => {
    const count = /\b(\d+|an) additional\b/i.exec(phrase);
    const times = /\b(two)\b/i.test(phrase) ? 2 : null;
    return { action: slug(phrase), ...(count ? { amount: count[1].toLowerCase() === 'an' ? 1 : +count[1] } : times ? { amount: times } : {}) };
  };
  const pair = /^(.+?) to (.+)$/.exec(text);
  if (joiner === 'when' || joiner === 'on') return pair && [{ ...rule, trigger: slug(pair[1]), ...action(pair[2]) }];
  if (joiner === 'for') return pair && [{ ...rule, subject: slug(pair[1]), ...action(pair[2]) }];
  const split = /^(.+?)(?: (when|if|whenever|on|against|while) (.+))?$/i.exec(text);
  return [{ ...rule, ...action(split[1]), ...(split[2] ? { trigger: slug(`${split[2]} ${split[3]}`) } : {}) }];
}

// "Damage as Extra X" may carry a trailing condition or scaling clause.
function extraDamage(m) {
  const scope = scopeOf(m[1]);
  const scaling = /^for every (.+)$/i.exec(m[6] || '');
  return [{
    type: 'gain_as_extra', from: slug(m[3]), to: m[5] ? 'random_elemental_damage' : `${slug(m[4])}_damage`, value: +m[2], unit: 'percent',
    ...(Object.keys(scope).length ? { scope } : {}),
    ...(scaling ? { per: { amount: 1, unit: scaling[1] } } : when(m[6]))
  }];
}

const modifier = (stat, operation, value, unit, extra = {}) => ({ type: 'modifier', stat, operation, value: +value, unit, ...extra });

// Whole-line mechanics. Each returns an array of rules, or a falsy value to fall through.
const MECHANICS = [
  [re('(?:(.+?) )?Convert #% of (\\w+) Damage to (\\w+) Damage'),
    m => [{ type: 'conversion', from: slug(m[3]), to: slug(m[4]), value: +m[2], unit: 'percent', scope: scopeOf(m[1]) }]],
  [re('#% of Damage Converted to (\\w+) Damage Deal no Non-\\w+ Damage'),
    m => [{ type: 'conversion', from: 'all', to: slug(m[2]), value: +m[1], unit: 'percent' }, { type: 'restriction', action: 'deal_damage', except: slug(m[2]) }]],
  [re('Convert #% of (maximum Energy Shield) to (maximum Mana) Mana Costs are Doubled'),
    m => [{ type: 'conversion', from: slug(m[2]), to: slug(m[3]), value: +m[1], unit: 'percent' }, { type: 'multiply', stat: 'mana_cost', factor: 2 }]],
  [re('Converts all (.+) to (.+)'), m => [{ type: 'conversion', from: slug(m[1]), to: slug(m[2]), value: 100, unit: 'percent' }]],
  [re('#% of (Spell Mana Cost|Skill Mana Costs|Maximum Life) Converted to (Life Costs?|Energy Shield)(?: (if .+))?'),
    m => [{ type: 'conversion', from: slug(m[2]).replace(/costs$/, 'cost'), to: slug(m[3]).replace(/costs$/, 'cost'), value: +m[1], unit: 'percent', ...when(m[4]) }]],
  [re('(Physical|Fire|Cold|Lightning|Chaos|Elemental) Damage(?: from (Hits)| from (.+?(?:Spells|Attacks)))?(?: against (.+?))? (?:also )?Contributes to (.+)'),
    m => [{ type: 'contributes_to', damage_types: damageKeys(m[1]), to: effectList(m[5]), ...(m[2] ? { scope: { source: 'hits' } } : m[3] ? { scope: scopeOf(m[3]) } : {}), ...when(m[4] && `against ${m[4]}`) }]],
  [re('All Damage from Hits Contributes to (.+)'),
    m => [{ type: 'contributes_to', damage_types: DAMAGE_TYPES, to: effectList(m[1]), scope: { source: 'hits' } }]],
  [re('(\\w+) damage from Hits does not Contribute to (.+)'),
    m => [{ type: 'does_not_contribute_to', damage_types: damageKeys(m[1]), to: effectList(m[2]) }]],
  [re('(Ignite|Bleeding|Poison) inflicted with (.+?) deals (\\w+) Damage instead of (\\w+) Damage'),
    m => [{ type: 'ailment_damage_type_override', ailment: slug(m[1]), from: slug(m[4]), to: slug(m[3]), scope: scopeOf(m[2]) }]],
  [re('(Body Armour grants )?\\+?#% of Armour also applies to (\\w+) Damage(?: (while .+))?'),
    m => [{ type: 'defence_applies_to', defence: 'armour', damage_types: damageKeys(m[3]), value: +m[2], unit: 'percent', ...(m[1] ? { source_slot: 'body_armour' } : {}), ...when(m[4]) }]],
  [re('#% of Evasion Rating also grants Elemental Damage reduction'),
    m => [{ type: 'defence_applies_to', defence: 'evasion_rating', damage_types: ELEMENTS, value: +m[1], unit: 'percent' }]],
  [re('(Attack )?Damage Penetrates #% (?:of )?(?:Enemy )?(Fire|Cold|Lightning|Elemental) Resistances?(?: (.+))?'),
    m => [{ type: 'penetration', damage_types: damageKeys(m[3]), value: +m[2], unit: 'percent', ...(m[1] ? { scope: { skills: ['attack'] } } : {}), ...conditionOrPer(m[4]) }]],
  [re('#% of (?:(Physical|Elemental) )?Damage (?:[Tt]aken )?(?:(from Deflected Hits) )?Recouped as (Life|Mana|Energy Shield|Life, Mana and Energy Shield)(?: (while .+))?'),
    m => [{ type: 'recoup', from: m[2] ? `${slug(m[2])}_damage_taken` : 'damage_taken', resources: m[4].split(/, | and /).map(slug), value: +m[1], unit: 'percent', ...when(m[3], m[5]) }]],
  [re('(Minions )?Recoup #% of Damage taken as Life'),
    m => [{ type: 'recoup', from: 'damage_taken', resources: ['life'], value: +m[2], unit: 'percent', ...(m[1] ? { scope: { actor: 'minion' } } : {}) }]],
  [re('You Recoup #% of damage taken by your Shades as Life'),
    m => [{ type: 'recoup', from: 'shade_damage_taken', resources: ['life'], value: +m[1], unit: 'percent' }]],
  [re('#% of Physical Damage prevented Recouped as (Life|Energy Shield)'),
    m => [{ type: 'recoup', from: 'physical_damage_prevented', resources: [slug(m[2])], value: +m[1], unit: 'percent' }]],
  [re('#% of (?:(Spell|Thorns) )?Damage Leeched as Life'),
    m => [{ type: 'leech', from: m[2] ? `${slug(m[2])}_damage` : 'damage', resource: 'life', value: +m[1], unit: 'percent' }]],
  [re('Leech (Life|Mana) #% (faster|slower)'), m => [modifier(`${slug(m[1])}_leech_speed`, 'increased', signed(m[2], m[3]), 'percent')]],
  [re('#% of Damage(?: from Hits)? is taken from (Mana|your .+?) before (?:Life|you)(?: (if .+))?'),
    m => [{ type: 'damage_redirect', to: slug(m[2].replace(/^your |'s Life$/g, '')), value: +m[1], unit: 'percent', ...when(m[3]) }]],
  [re('#% of Elemental Damage is taken from Mana before Life'),
    m => [{ type: 'damage_redirect', to: 'mana', damage_types: ELEMENTS, value: +m[1], unit: 'percent' }]],
  [re('#% of Damage taken bypasses Energy Shield'), m => [{ type: 'bypass', defence: 'energy_shield', value: +m[1], unit: 'percent' }]],
  [re('#% of (Life|Mana) Recovery from Flasks also applies to (Life|Mana)'),
    m => [{ type: 'recovery_also_applies', from: `${slug(m[2])}_flask_recovery`, to: slug(m[3]), value: +m[1], unit: 'percent' }]],
  [re('(?:(.+?) )?Gain #% (?:of )?((?:\\w+ )?Damage) as Extra (?:(\\w+) )?Damage( of a random Element)?(?: ((?:while|if|against|for every) .+))?'), extraDamage],
  [re('(?:(.+?) )?[Gg]ain added (?:(\\w+) )?(Attack )?[Dd]amage equal to #% of (.+)'),
    m => [{ type: 'gain_as_extra', from: slug(m[5]), to: `added_${m[2] ? `${slug(m[2])}_` : ''}${m[3] ? 'attack_' : ''}damage`, value: +m[4], unit: 'percent', scope: scopeOf(m[1]) }]],
  [re('Add #% of (.+?) to your (.+)'), m => [{ type: 'gain_as_extra', from: slug(m[2]), to: slug(m[3]), value: +m[1], unit: 'percent' }]],
  [re('Gain #% of (.+?) as [Ee]xtra ((?:(?! (?:while|if|against|for|when|per) ).)+)'), m => [{ type: 'gain_as_extra', from: slug(m[2]), to: slug(m[3]), value: +m[1], unit: 'percent' }]],
  [re('Gain (Accuracy Rating|Deflection Rating|additional maximum Life|additional Stun Threshold|Armour|Physical Thorns damage) equal to (?:#% of )?((?!the lowest).+?)(?: (while .+))?'),
    m => [{ type: 'gain_as_extra', from: slug(m[3]), to: slug(m[1].replace(/^additional /, '')), value: m[2] ? +m[2] : 100, unit: 'percent', ...when(m[4]) }]],
  [re('Gain (Ailment Threshold|Stun Threshold) equal to the lowest of Evasion and Armour on your (\\w+)'),
    m => [{ type: 'gain_as_extra', from: `lowest_of_${slug(m[2])}_evasion_and_armour`, to: slug(m[1]), value: 100, unit: 'percent' }]],
  [re('(Immune to|Unaffected by) (.+?)(?: (while|if) (.+))?'),
    m => m[2].split(/ and /).map(x => ({ type: 'immunity', to: slug(x), ...when(m[3] && `${m[3]} ${m[4]}`) }))],
  [re('(?:You )?[Cc]annot be (Blinded|Light Stunned|Heavy Stunned|Critically Hit|Electrocuted)(?: (while|if) (.+))?'),
    m => [{ type: 'immunity', to: slug(m[1]), ...when(m[2] && `${m[2]} ${m[3]}`) }]],
  [re('(?:You )?[Cc]annot (gain|use|inflict|Recover) ([^.]+?)'),
    m => /\b(cannot|does|are|is)\b|[•:%]/i.test(m[2]) ? null : [{ type: 'restriction', action: slug(`${m[1]}_${m[2]}`) }]],
  [re('Maximum (Block chance|Chance to Evade|Physical Damage Reduction) is #%'), m => [{ type: 'set', stat: `maximum_${slug(m[1])}`, value: +m[2], unit: 'percent' }]],
  [re('Base Critical Hit Chance for Spells is #%'), m => [{ type: 'set', stat: 'base_critical_hit_chance', value: +m[1], unit: 'percent', scope: { skills: ['spell'] } }]],
  [re('No (Inherent loss of Rage|inherent Mana Regeneration)'), m => [{ type: 'set', stat: slug(m[1]), value: 0, unit: 'flat' }]],
  [re('(?:Your )?(.+?) (?:is|are) (doubled|halved)'), m => CLAUSE.test(m[1]) ? null : [{ type: 'multiply', stat: slug(m[1]), factor: m[2].toLowerCase() === 'doubled' ? 2 : 0.5 }]],
  [re('#% chance for (.+?) to be (Lucky|Unlucky)'), m => [{ type: 'luck', roll: slug(m[2]), mode: m[3].toLowerCase(), chance: +m[1] }]],
  [re('([^%•]+?) (?:is|are) (Lucky|Unlucky)(?: (against .+))?'),
    m => /\b(Chance to Deflect|to be)\b/.test(m[1]) ? null : [{ type: 'luck', roll: slug(m[1]), mode: m[2].toLowerCase(), chance: 100, ...when(m[3]) }]],
  [re('(Ignites|Poisons) you (?:cause|inflict) deal [Dd]amage #% faster'), m => [modifier(`${slug(m[1]).replace(/s$/, '')}_damage_rate`, 'increased', m[2], 'percent')]],
  [re('(Bleeding|Damaging Ailments)(?: you inflict)? deals? damage #% faster'), m => [modifier(`${slug(m[1])}_damage_rate`, 'increased', m[2], 'percent')]],
  [re('(Debuffs|Buffs) on you expire #% (faster|slower)'), m => [modifier(`${slug(m[1])}_expiry_rate`, 'increased', signed(m[2], m[3]), 'percent')]],
  [re('Minions Revive #% faster(?: (if .+))?'), m => [modifier('revive_speed', 'increased', m[1], 'percent', { scope: { actor: 'minion' }, ...when(m[2]) })]],
  [re('#% (faster|slower) (start of Energy Shield Recharge|Curse Activation)(?: (while|when|if) (.+))?'),
    m => [modifier(`${slug(m[3].replace(/^start of /, ''))}_${/^start/i.test(m[3]) ? 'start_' : ''}speed`, 'increased', signed(m[1], m[2]), 'percent', when(m[4] && `${m[4]} ${m[5]}`))]],
  [re('Inherent loss of Rage is #% slower'), m => [modifier('inherent_rage_loss_rate', 'increased', -m[1], 'percent')]],
  [re('Archon recovery period expires #% (faster|slower)'), m => [modifier('archon_recovery_expiry_rate', 'increased', signed(m[1], m[2]), 'percent')]],
  [re('#% (?:Surpassing )?[Cc]hance(?: per (.+?))? (to|for|that|when|on) (.+)'), chanceRule],
  [re('\\+#% Surpassing [Cc]hance(?: per (.+?))? (to|for|that|when|on) (.+)'), chanceRule],
  [re('Regenerate #(%?)(?: of)?(?: your)?(?: maximum)? (Life|Mana|Energy Shield|Rage|Darkness) per [Ss]econd(?: (if|while) (.+))?'),
    m => [{ type: 'regenerate', resource: slug(m[3]), value: +m[1], unit: m[2] ? 'percent_of_maximum' : 'flat', per_seconds: 1, ...when(m[4] && `${m[4]} ${m[5]}`) }]],
  [re('Regenerate #% of maximum Life over # seconds? when Stunned'),
    m => [{ type: 'regenerate', resource: 'life', value: +m[1], unit: 'percent_of_maximum', per_seconds: +m[2], trigger: 'stunned' }]],
  [re('Allies in your Presence Regenerate #(%?)(?: of your Maximum)? (Life|Rage) per second(?: (if .+))?'),
    m => [{ type: 'regenerate', resource: slug(m[3]), value: +m[1], unit: m[2] ? 'percent_of_your_maximum' : 'flat', per_seconds: 1, scope: { actor: 'ally' }, ...when(m[4]) }]],
  [re('Minions Regenerate #% of maximum Life per second'),
    m => [{ type: 'regenerate', resource: 'life', value: +m[1], unit: 'percent_of_maximum', per_seconds: 1, scope: { actor: 'minion' } }]],
  [re('Totems Regenerate #% of maximum Life per second'),
    m => [{ type: 'regenerate', resource: 'life', value: +m[1], unit: 'percent_of_maximum', per_seconds: 1, scope: { actor: 'totem' } }]],
  [re('Recover #(%?)(?: of)?(?: your)?(?: maximum)? (Life|Mana|Energy Shield) (?:when|on) (.+)'),
    m => [{ type: 'recover', resource: slug(m[3]), value: +m[1], unit: m[2] ? 'percent_of_maximum' : 'flat', trigger: slug(m[4]) }]],
  [re('# (Life|Mana) gained when you Block'), m => [{ type: 'recover', resource: slug(m[2]), value: +m[1], unit: 'flat', trigger: 'block' }]],
  [re('Gain # (Life|Mana|Rage|Energy Shield) when (.+)'), m => [{ type: 'recover', resource: slug(m[2]), value: +m[1], unit: 'flat', trigger: slug(m[3]) }]],
  [re('Adds # to # (\\w+) damage to Attacks'), m => [{ type: 'added_damage', damage_type: slug(m[3]), min: +m[1], max: +m[2], scope: { skills: ['attack'] } }]],
  [re('(Charms|Mana Flasks|Life Flasks) gain # charges per Second(?: (while .+))?'),
    m => [{ type: 'periodic_gain', stat: `${slug(m[1])}_charges`, value: +m[2], per_seconds: 1, ...when(m[3]) }]],
  [re('(?:Skills which require Glory )?[Gg]enerate # Glory (?:every # seconds|when you kill an enemy)'),
    m => [{ type: 'periodic_gain', stat: 'glory', value: +m[1], ...(m[2] ? { per_seconds: +m[2] } : { trigger: 'kill' }) }]],
  [re('([^%]+?) [Ff]ire (an|#) additional Projectiles?(?: (if .+))?'),
    m => [modifier('additional_projectiles', 'add', m[2] === 'an' ? 1 : m[2], 'flat', { scope: scopeOf(m[1]), ...when(m[4]) })]],
  [re('(Arrows Pierce|.+? Chains|Fissures Branch) an additional (?:time|Target)'),
    m => { const [verb, ...subject] = m[1].split(' ').reverse(); return [modifier(`additional_${slug(verb)}`, 'add', 1, 'flat', { scope: { subject: slug(subject.reverse().join(' ')) } })]; }],
  [re('You can apply (?:\\+#|an additional) (?:Maximum )?(Impales|Curse)(?: on targets)?'),
    m => [modifier(`maximum_${slug(m[2]).replace(/s$/, '')}s`, 'add', m[1] || 1, 'flat')]],
  [re('Targets can be affected by (?:\\+#|two) of your (Poisons|Chills|Shocks) at the same time'),
    m => [modifier(`maximum_${slug(m[2])}_per_target`, 'add', 1, 'flat')]],
  [re('(.+?) (?:has|have) \\+# (?:to )?(Limit|Cooldown [Uu]se)'), m => [modifier(slug(m[3]), 'add', m[2], 'flat', { scope: scopeOf(m[1]) })]],
  [re('(?:(.+?) (?:have|has) )?(Culling Strike)(?: (against .+))?'),
    m => [{ type: 'grant_property', property: slug(m[2]), scope: scopeOf(m[1]), ...when(m[3]) }]],
  [re('You have (Arcane Surge|Onslaught|Stolen Sight)(?: (while .+))?'), m => [{ type: 'grant_buff', buff: slug(m[1]), ...when(m[2]) }]],
  [re('Gain (Onslaught|Arcane Surge|Tailwind|Elemental Archon|an Endurance Charge|a Power Charge|a stack of Jade|a Vivid Wisp|Champion of \\w+)(?: for # seconds)? (when|on|after|every) (.+)'),
    m => [{ type: 'grant_buff', buff: slug(m[1].replace(/^(a stack of|an?) /, '')), trigger: slug(`${m[3]} ${m[4]}`), ...(m[2] ? { duration_seconds: +m[2] } : {}) }]],
  [re('Remove (?:a |all )?(Curse|Bleeding|Chill|Shock|Poison|Ignite|Corrupted Blood|Damaging Ailments)(?: from you| on you)? (when|after) (.+)'),
    m => [{ type: 'remove_effect', effect: slug(m[1]), trigger: slug(`${m[2]} ${m[3]}`) }]],
  [re('Trigger (.+?) (when|on) (.+)'), m => [{ type: 'trigger', skill: slug(m[1]), trigger: slug(`${m[2]} ${m[3]}`) }]]
];

// "value + stat" lines, after scope and qualifiers have been removed.
function parseModifier(core) {
  let m;
  if ((m = /^(\d+(?:\.\d+)?)% (increased|reduced|more|less) (.+)$/i.exec(core))) {
    const word = m[2].toLowerCase();
    return { operation: word === 'more' || word === 'less' ? 'more' : 'increased', value: signed(+m[1], word), unit: 'percent', phrase: m[3] };
  }
  if ((m = /^(\d+(?:\.\d+)?)% additional (.+)$/i.exec(core))) return { operation: 'add', value: +m[1], unit: 'percent', phrase: m[2] };
  if ((m = /^([+-]\d+(?:\.\d+)?)(%| metres?| seconds?)? (?:to )?(.+)$/i.exec(core))) {
    const unit = m[2] === '%' ? 'percent' : m[2] ? m[2].trim().replace(/s?$/, 's') : 'flat';
    return { operation: 'add', value: +m[1], unit, phrase: m[3].replace(/^maximum number of /i, 'maximum ') };
  }
  return null;
}

const SECOND_EFFECT = /\b(increased|reduced|more|less) \w|%.*%|[•:]|\b(to reach|then|instead)\b/i;

function genericRules(line) {
  let text = line;
  let m;
  if ((m = /^Body Armour grants (.+)$/i.exec(text))) {
    const inner = parseRules(m[1].replace(/^\w/, c => c.toUpperCase()));
    return inner && inner.map(rule => ({ ...rule, source_slot: 'body_armour' }));
  }
  if ((m = /^Every (?:(\d+|five) )?Rage also grants(?: you)? (.+)$/i.exec(text))) {
    const inner = parseRules(m[2]);
    return inner && inner.map(rule => ({ ...rule, per: { amount: m[1] === 'five' ? 5 : Number(m[1] || 1), unit: 'Rage' } }));
  }

  const shared = {};
  let scope = {};
  if ((m = /^Allies in your Presence (?=(?:have|deal|gain)\b)/.exec(text))) scope = { actor: 'ally' };
  else if ((m = /^Enemies (you [A-Za-z ]+?|in your Presence|\w+ by you|in Jagged Ground you create|standing on \w+ Ground) (?=(?:have|take|deal)\b)/.exec(text))) scope = { actor: 'enemy', qualifier: slug(m[1]) };
  else if ((m = /^Hits against you (?=have )/.exec(text))) scope = { actor: 'enemy', qualifier: 'hitting_you' };
  else if ((m = SUBJECT.exec(text))) scope = subjectScope(m[1], m[2]);
  if (m) text = text.slice(m[0].length);
  const verb = /^(have|has|deal|deals|gain|gains|take|takes|cause|causes) (?=[+\d])/i.exec(text);
  if (verb) {
    text = text.slice(verb[0].length);
    if (/^take/i.test(verb[1])) shared.applies_to = 'damage_taken';
  }

  const peel = (pattern, apply) => {
    const match = pattern.exec(text);
    if (!match) return;
    apply(match);
    text = (text.slice(0, match.index) + text.slice(match.index + match[0].length)).trim();
  };
  peel(/,? up to(?: a)?(?: maximum of)? (\d+(?:\.\d+)?)(%?)$/i, x => { shared.limit = { value: +x[1], unit: x[2] ? 'percent' : 'flat' }; });
  peel(/ for (\d+(?:\.\d+)?) seconds?$/i, x => { shared.duration_seconds = +x[1]; });
  peel(/,? (?:per|for each|for every) (.+)$/i, x => {
    const [, amount, unit] = /^(\d+(?:\.\d+)?)?%? ?(.*)$/.exec(x[1]);
    shared.per = { amount: amount ? +amount : 1, unit };
  });
  if (shared.per && SECOND_EFFECT.test(shared.per.unit)) return null;

  const core = parseModifier(text);
  if (!core) return null;
  const split = splitCondition(core.phrase);
  const stats = statKeys(split.stat);
  if (!stats) return null;
  if (split.condition) {
    // A second effect hiding in the condition cannot be represented here.
    if (SECOND_EFFECT.test(split.condition)) return null;
    Object.assign(shared, when(split.condition));
  }
  if (Object.keys(scope).length) shared.scope = scope;
  return stats.map(stat => modifier(stat, core.operation, core.value, core.unit, shared));
}

function parseRules(line) {
  for (const [pattern, build] of MECHANICS) {
    const match = pattern.exec(line);
    if (!match) continue;
    const rules = build(match);
    if (rules) return rules;
  }
  return genericRules(line);
}

function parseEffect(raw) {
  const text = clean(raw).replace(/\s*\n\s*/g, ' ').trim();
  const line = text.replace(/\.$/, '');
  const grant = /^Grants (Skill|Item): (.+)$/i.exec(line) || /^Grants (\d+) (Passive Skill Points?)$/i.exec(line);
  if (grant) {
    const rule = /^\d+$/.test(grant[1])
      ? { type: 'grant_passive_points', amount: +grant[1] }
      : { type: `grant_${grant[1].toLowerCase()}`, name: grant[2] };
    return { text, parse_status: 'parsed', rules: [rule] };
  }
  const authored = findOverride(line);
  if (authored) return { text, parse_status: 'authored', rules: authored };
  const rules = parseRules(line);
  return rules ? { text, parse_status: 'parsed', rules } : { text, parse_status: 'manual', rules: [] };
}

// A source statement may hold several effects on separate lines, or be one wrapped sentence.
function parseStatement(raw, korean) {
  const lines = String(raw).split('\n').map(line => line.trim()).filter(Boolean);
  const koLines = String(korean || '').split('\n').map(line => line.trim()).filter(Boolean);
  const whole = () => [{ ...parseEffect(raw), ...(korean ? { text_ko: clean(koLines.join(' ')) } : {}) }];
  if (lines.length < 2 || parseEffect(raw).parse_status === 'authored') return whole();
  const parts = lines.map(parseEffect);
  const understood = part => part.parse_status !== 'manual';
  // A wrapped sentence continues in lower case and must stay together.
  if (lines.slice(1).some(line => /^[a-z]/.test(clean(line))) || !parts.some(understood)) return whole();
  if (!parts.every(understood) && understood(parseEffect(raw))) return whole();
  return parts.map((part, index) => ({ ...part, ...(koLines.length === lines.length ? { text_ko: clean(koLines[index]) } : {}) }));
}

module.exports = { parseEffect, parseStatement };
