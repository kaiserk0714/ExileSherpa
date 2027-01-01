const fs = require('fs');
const path = require('path');
const { createHash } = require('crypto');

const SRC = path.resolve(__dirname, '../..');
const MECH_PARTS = require('../../engine/mech.js').PARTS;
const DATA = path.join(SRC, 'data');
const DIST = path.resolve(process.argv[2] || path.join(SRC, '..', 'dist'));
const OUT = path.join(DIST, 'mechanics');
const read = f => JSON.parse(fs.readFileSync(path.join(DATA, f), 'utf8'));
const readLocal = f => JSON.parse(fs.readFileSync(path.join(__dirname, f), 'utf8'));
const hash = values => createHash('sha256').update(values.join('\0')).digest('hex').slice(0, 20);
const asText = v => (v == null ? '' : String(v));
const clean = v => asText(v).trim();

const core = read('data.json')[0];
const ko = read('skills.json');
const en = read('skills.en.json');
const passiveTree = read(path.join('ggg-tree', 'data.json'));
const pc = read(path.join('pob-mods', 'conds.json'));
const affixData = read('affix.json');
const monsterModifierDefinitions = readLocal('monster-modifiers.json');
const monsterModifierValues = readLocal('monster-modifier-values.json');
const monsterSnapshot = readLocal('poe2db-monsters.json');
const spectreSnapshot = readLocal('pob-spectres.json');
const monsterDetailSnapshot = require('./import-poe2db-structured.js').build();
const worldAreaSnapshot = read(path.join('pob-mods', 'world-areas.json'));
const pinnacleSnapshot = readLocal('pinnacle-bosses.json');
const modConds = read(path.join('pob-mods', 'mod-conds.json'));
const flaskCharm = read(path.join('pob-mods', 'flask-charm.json'));
const jewelData = read('jewel.json');
const runeData = read('runes.json');
const shrineData = readLocal('shrines.json');
const atlasTree = read(path.join('input', 'poe2db', 'poe2db-atlas-tree-1.0.json'));
const treeVersion = fs.readFileSync(path.join(DATA, 'ggg-tree', 'VERSION.txt'), 'utf8').trim();
const passiveSourceNodes = Object.entries(passiveTree.nodes).map(([key, raw]) => ({
  id: `passive-node:${key}`,
  source_key: key,
  name: raw.name || key,
  stats: Array.isArray(raw.stats) ? raw.stats : [],
  raw,
  analysis_status: 'not_started',
  source_refs: [{ file: '../ggg-tree/data.json', collection: '/nodes', record_id: key }]
}));

// Nodes with identical name, effect and behaviour are listed once, keeping every source node ID.
const passiveNameKo = read(path.join('input', 'p2db.json'))[0];
const passiveIdentityFields = ['ascendancyId', 'isNotable', 'isKeystone', 'isJewelSocket', 'isMastery', 'isAscendancyStart',
  'isMultipleChoice', 'isMultipleChoiceOption', 'isFree', 'classStartIndex', 'grantedSkill', 'variantEffects',
  'grantedPassivePoints', 'passivePointsGranted', 'weaponPassivePointsGranted', 'unlockConstraint'];
const passiveType = node => {
  const raw = node.raw;
  if (node.attribute_tier) return 'attribute';
  if (raw.isKeystone) return 'keystone';
  if (raw.isJewelSocket) return 'jewel_socket';
  if (raw.isMastery) return 'mastery';
  if (raw.classStartIndex || raw.isAscendancyStart) return 'start';
  if (raw.ascendancyId) return 'ascendancy';
  if (raw.isNotable) return 'notable';
  return node.stats.length ? 'small' : 'no_effect';
};
const attributeStat = /^\+(\d+) to (?:any |all )?\[(?:Attributes|Strength|Dexterity|Intelligence)(?:\|[^\]]+)?\](?: and \[(?:Strength|Dexterity|Intelligence)(?:\|[^\]]+)?\])?$/;
const attributeTier = value => value <= 5 ? 'basic' : value < 10 ? 'low' : value < 20 ? 'mid' : 'high';
const passiveKo = readLocal('poe2db-passives-ko.json');
const { parseStatement } = require('./effect-parser.js');
// Effects that are not in a node's own stats: selectable options and class-specific replacements.
for (const node of passiveSourceNodes) {
  const koNode = passiveKo.nodes[node.source_key];
  if (koNode?.stats.length) node.stats_ko = koNode.stats;
  const choices = (node.raw.variantEffects || []).map(variant => ({
    stats: variant.stats || [],
    stats_ko: koNode?.variants?.[variant.effect] || []
  }));
  if (node.raw.isMultipleChoice) {
    for (const id of node.raw.out || []) {
      const child = passiveTree.nodes[id];
      if (!child?.isMultipleChoiceOption) continue;
      choices.push({ node_id: String(id), name: child.name, name_ko: passiveKo.nodes[id]?.name,
        stats: child.stats || [], stats_ko: passiveKo.nodes[id]?.stats || [] });
    }
  }
  if (choices.length) node.choices = choices;
  if (passiveKo.overrides[node.source_key]) node.class_variants = passiveKo.overrides[node.source_key];
}
const passiveGroups = new Map();
for (const node of passiveSourceNodes) {
  const key = JSON.stringify([node.name, node.stats, node.choices ?? null, node.class_variants ?? null,
    ...passiveIdentityFields.map(field => node.raw[field] ?? null)]);
  const group = passiveGroups.get(key);
  if (group) {
    group.node_ids.push(node.source_key);
    group.node_count += 1;
    group.source_refs.push(...node.source_refs);
    continue;
  }
  const record = { ...node, source_refs: [...node.source_refs], node_ids: [node.source_key], node_count: 1 };
  const nameKo = passiveKo.nodes[node.source_key]?.name || passiveNameKo[node.name];
  if (nameKo && nameKo !== node.name) record.name_ko = nameKo;
  const matches = node.stats.map(stat => attributeStat.exec(stat));
  if (matches.length && matches.every(Boolean)) {
    record.attribute_value = Math.max(...matches.map(match => Number(match[1])));
    record.attribute_tier = attributeTier(record.attribute_value);
  }
  record.node_type = passiveType(record);
  passiveGroups.set(key, record);
}
const passiveNodes = [...passiveGroups.values()];
const attributeRecords = passiveNodes.filter(row => row.attribute_tier);
const monsterBases = monsterSnapshot.monsters;
const monsterLevels = monsterSnapshot.levels.map(row => ({ id: `monster-level:${row.level}`, ...row }));
// poe2db 상세 페이지 몬스터·보스와 등급 배수, 수정자, 경로석 옵션, PoB 지역별 출현 목록
const monsterDetails = monsterDetailSnapshot.monsters;
const monsterIdsByName = new Map();
for (const m of monsterDetails) {
  if (!monsterIdsByName.has(m.name)) monsterIdsByName.set(m.name, []);
  monsterIdsByName.get(m.name).push(m.id);
}
const poe2dbAreaMonsters = new Map();
for (const m of monsterDetails) {
  for (const area of new Set(m.variants.flatMap(v => v.areas))) {
    if (!poe2dbAreaMonsters.has(area)) poe2dbAreaMonsters.set(area, new Set());
    poe2dbAreaMonsters.get(area).add(m.id);
  }
}
const worldAreas = worldAreaSnapshot.areas.map(a => {
  const pobIds = [...a.monsters, ...a.bosses].flatMap(n => monsterIdsByName.get(n) || []);
  const poe2dbIds = [...(poe2dbAreaMonsters.get(a.base_name) || [])];
  return {
    id: `world-area:${a.id}`,
    name: a.name,
    base_name: a.base_name,
    stage: a.is_map ? 'map' : a.act <= 6 ? `act${a.act}` : 'endgame',
    act: a.act,
    level: a.level,
    is_map: a.is_map,
    tags: a.tags,
    pob_monsters: a.monsters,
    pob_bosses: a.bosses,
    monster_ids: [...new Set([...pobIds, ...poe2dbIds])].sort(),
    unmatched_names: [...a.monsters, ...a.bosses].filter(n => !monsterIdsByName.has(n))
  };
});
const monsterModPool = [
  ...monsterDetailSnapshot.monster_mod_pool.map(row => ({ ...row, record_type: 'monster_mod', text: [row.text] })),
  ...monsterDetailSnapshot.rare_monster_mods.map(row => ({ ...row, record_type: 'rare_monster_mod', source_type: 'Archnemesis', level: null }))
];
const waystoneMods = monsterDetailSnapshot.waystone_mods;
// 아틀라스 패시브 노드: 맵 시뮬레이션에 쓰는 효과(몬스터 수·희귀·마법·성소·수정자·보스)에 표시를 붙인다
const ATLAS_TAGS = [
  ['shrine', /shrine/i], ['rare_monsters', /rare monster/i], ['magic_monsters', /magic monster/i],
  ['pack_size', /pack size|additional (?:monster )?packs?|packs of (?:random )?monsters/i], ['monster_modifiers', /monster modifier/i],
  ['map_boss', /map boss/i], ['waystone', /waystone/i], ['monster_power', /effectiveness|monster (?:life|damage)|more difficult/i]
];
const ATLAS_BIOMES = ['forest', 'swamp', 'mountain', 'grass', 'water', 'desert', 'city'];
const atlasText = t => String(t).replace(/\[(?:[^\]|]*\|)?([^\]|]*)\]/g, '$1').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const ATLAS_TREES = { Abyss: 'abyss', Breach: 'breach', Delirium: 'delirium', Expedition: 'expedition', Incursion: 'temple', Ritual: 'ritual' };
const atlasPassives = Object.entries(atlasTree.data.nodes).filter(([, n]) => n.name).map(([key, n]) => {
  const idName = String(n.id || '');
  const m = idName.match(/^Atlas([A-Z][a-z]+)/);
  const tree = (m && ATLAS_TREES[m[1]]) || 'atlas';
  const tier = (idName.match(/^Atlas(Red|White|Yellow)/) || [])[1];
  const text = (n.stats || []).map(atlasText);
  const variants = (n.variantEffects || []).map(v => (v.stats || []).map(atlasText));
  const all = [...text, ...variants.flat()].join(' ');
  const biome = ATLAS_BIOMES.find(b => new RegExp(`\\bin ${b} areas\\b`, 'i').test(all) || new RegExp(`^${b} adept$`, 'i').test(n.name)) || null;
  return {
    id: `atlas-passive:${key}`,
    node_key: key,
    name: n.name,
    tree,
    tier: tier ? tier.toLowerCase() : null,
    node_type: /Start/.test(idName) ? 'start' : n.isKeystone ? 'keystone' : n.isNotable ? 'notable' : 'small',
    multiple_choice: !!n.isMultipleChoiceVariant,
    icon: n.icon ? String(n.icon).replace(/^.*AtlasTrees\//, '').replace(/\.png$/, '') : null,
    text,
    choices: variants,
    effect_tags: ATLAS_TAGS.filter(([, re]) => re.test(all)).map(([tag]) => tag),
    biome
  };
}).sort((a, b) => a.tree.localeCompare(b.tree) || a.name.localeCompare(b.name) || a.node_key.localeCompare(b.node_key));
// 피나클 보스: 측정 생명력이 있으면 그 값, 없으면 레벨 표 생명력 × 보스 배수 × 보정 배수(측정값이 있는 보스의 중앙값)
const monsterLifeByLevel = new Map(monsterLevels.map(row => [row.level, row.life]));
const monsterById = new Map(monsterDetails.map(m => [m.id, m]));
const pinnacleBase = boss => {
  const m = monsterById.get(boss.monster_id);
  if (!m) throw new Error(`Unknown pinnacle monster ${boss.monster_id}`);
  const lifeMult = Math.max(...m.variants.map(v => v.multipliers.life || 0)) / 100;
  const level = boss.levels.repeat || Math.max(...Object.values(boss.levels));
  return { level, lifeMult, base: monsterLifeByLevel.get(level) * lifeMult };
};
const calibration = pinnacleSnapshot.bosses.filter(b => b.life_known.length).map(b => b.life_known[0].life / pinnacleBase(b).base).sort((a, b) => a - b);
const pinnacleCalibration = calibration[Math.floor(calibration.length / 2)];
const pinnacleBosses = pinnacleSnapshot.bosses.map(boss => {
  const { level, lifeMult, base } = pinnacleBase(boss);
  return {
    id: `pinnacle-boss:${boss.name}`,
    name: boss.name,
    monster_id: boss.monster_id,
    levels: boss.levels,
    life_multiplier: lifeMult,
    life_known: boss.life_known,
    life_estimate: Math.round(base * pinnacleCalibration),
    life_basis: boss.life_known.length ? 'known' : 'estimated',
    life_note: boss.life_note || null,
    phases: boss.phases,
    sources: [...boss.life_sources, ...boss.sources]
  };
});
const monsterRules = [
  ...['magic', 'rare', 'unique'].map(r => ({ id: `monster-rule:rarity-${r}`, rule_type: 'rarity_stats', key: r, values: monsterDetailSnapshot.rarity[r] })),
  { id: 'monster-rule:default-stats', rule_type: 'default_stats', key: 'default', values: monsterDetailSnapshot.rarity.default },
  ...monsterDetailSnapshot.waystone_tiers.map(t => ({ id: `monster-rule:waystone-tier-${t.tier}`, rule_type: 'waystone_tier', key: String(t.tier), values: { area_level: t.area_level } })),
  ...monsterDetailSnapshot.player_resist_penalty.map(r => ({ id: `monster-rule:player-resist-penalty-${r.from_level}`, rule_type: 'player_resist_penalty', key: String(r.from_level), values: { from_level: r.from_level, resist_penalty: r.resist_penalty } }))
];
const spectreRecords = spectreSnapshot.records;
const monsterModifierIds = new Set(monsterModifierDefinitions.map(row => row.id));
for (const id of Object.keys(monsterModifierValues)) {
  if (!monsterModifierIds.has(id)) throw new Error(`Numeric values reference unknown monster modifier ${id}`);
}
// 무기 규칙만 쓴다(엔진 전체는 메카닉 자료가 있어야 돌기 때문에, 메카닉 자료를 만드는 여기서는 무기 규칙 파일만 부른다)
const weaponRule = require(path.join(SRC, 'engine', 'weapons.js'))();
const engineData = { ...core, G: [...core.G, ...core.GR] };
const skillEngine = { needW: weaponRule.needW, weaponsFor: (g, cls) => weaponRule.weapons0(g, cls) };
const skillRecordByName = new Map(engineData.G.map(skill => [skill.n, skill]));
const catalog = [];
const tooltipLines = [];
const equipmentSources = [];
const gearEffects = [];
const affixSources = [];
const monsterModifiers = monsterModifierDefinitions.map(row => ({
  ...row,
  numeric_effects: monsterModifierValues[row.id] || [],
  entity_type: 'monster',
  classification_status: 'candidate',
  transfer_status: 'not_individually_verified',
  classification_note: 'Grouped from a community summary; numeric values are transcribed from that summary and not individually verified in-game. The full in-game modifier pool and individual Headhunter transfer behavior are not verified.'
}));
const grantedSkillLinks = [];
const termMap = new Map();
const tagLinks = new Map();
const issues = { tagCountMismatches: 0 };
const externalTooltipPages = new Map([
  ['Metadata/Items/Gem/SkillGemAscendancyPoisonousConcoction', 'https://poe2db.tw/kr/Acidic_Concoction']
]);

function sourceRef(file, collection, recordId, extra = {}) {
  return { file, collection, record_id: recordId, ...extra };
}

function popupRefs(group, name, extra = {}) {
  const refs = [];
  const koPopup = findPopup(ko, 'ko', group, name);
  const enPopup = findPopup(en, 'en', group, name);
  if (koPopup) refs.push(sourceRef('../skills.json', `/${group}`, koPopup.key, extra));
  if (enPopup) refs.push(sourceRef('../skills.en.json', `/${group}`, enPopup.key, extra));
  return refs;
}

const normalizeSkillName = value => clean(value).toLowerCase().replace(/[^a-z0-9]/g, '');
function indexPopupKeys(dictionary) {
  return new Map(Object.entries(dictionary).map(([group, records]) => {
    const index = new Map();
    for (const key of Object.keys(records)) {
      const normalized = normalizeSkillName(key);
      if (!index.has(normalized)) index.set(normalized, []);
      index.get(normalized).push(key);
    }
    return [group, index];
  }));
}
const popupKeyIndexes = { ko: indexPopupKeys(ko), en: indexPopupKeys(en) };
function findPopup(dictionary, language, group, name) {
  const records = dictionary[group] || {};
  if (Object.prototype.hasOwnProperty.call(records, name)) return { key: name, record: records[name] };
  const matches = popupKeyIndexes[language].get(group)?.get(normalizeSkillName(name));
  if (matches?.length !== 1) return null;
  const key = matches[0];
  return { key, record: records[key] };
}
const ascendancyById = new Map(
  passiveTree.classes.flatMap(characterClass =>
    (characterClass.ascendancies || []).map(ascendancy => [
      ascendancy.id,
      { class_name: characterClass.name, ascendancy_name: ascendancy.name }
    ])
  )
);
const ascendancyNodesBySkill = new Map();
for (const node of Object.values(passiveTree.nodes)) {
  const nodeSkills = [node.grantedSkill, ...(node.variantEffects || []).map(effect => effect.grantedSkill)].filter(Boolean);
  for (const skill of nodeSkills) {
    const key = normalizeSkillName(skill.typeLine || skill.name || skill.baseType);
    if (!key) continue;
    if (!ascendancyNodesBySkill.has(key)) ascendancyNodesBySkill.set(key, []);
    ascendancyNodesBySkill.get(key).push(node);
  }
}
function ascendancySourceDetails(skillName, sourceNodeIds = []) {
  const directNodes = sourceNodeIds.map(id => passiveTree.nodes[String(id)]).filter(Boolean);
  const matchingNodes = ascendancyNodesBySkill.get(normalizeSkillName(skillName)) || [];
  const nodes = [...new Map([...directNodes, ...matchingNodes].map(node => [node.id, node])).values()];
  return nodes.map(node => {
    const owner = ascendancyById.get(node.ascendancyId);
    return {
      node_id: Number.isInteger(node.skill) ? node.skill : null,
      tree_node_id: node.id || null,
      node_name: node.name || null,
      class_name: owner?.class_name || null,
      ascendancy_id: node.ascendancyId || null,
      ascendancy_name: owner?.ascendancy_name || null,
      source_kind: node.ascendancyId ? 'ascendancy' : 'passive'
    };
  });
}
function ascendancySourceRefs(sources) {
  return sources
    .filter(source => source.tree_node_id)
    .map(source => sourceRef('../ggg-tree/data.json', '/nodes', source.tree_node_id));
}
const weaponRequirementTerms = [
  'Any Martial Weapon', 'Armoured Shield', 'One Hand Sword', 'Two Hand Sword',
  'One Hand Mace', 'Two Hand Mace', 'Quarterstaff', 'Crossbow', 'Spear', 'Dagger',
  'Talisman', 'Unarmed', 'Bow', 'Shield'
];
const equipmentRestrictionCache = new Map();
function equipmentRestrictions(skillName, entity, koPopup, enPopup) {
  const skill = entity || skillRecordByName.get(skillName);
  const popupRequirements = [...(koPopup?.p || []), ...(enPopup?.p || [])]
    .filter(([label]) => /requires|요구 사항/i.test(label))
    .map(([, value]) => clean(value))
    .filter(Boolean);
  const popupWeaponTypes = [...new Set(popupRequirements.flatMap(text =>
    weaponRequirementTerms.filter(term => new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i').test(text))
  ))].filter(term => !weaponRequirementTerms.some(other =>
    other.length > term.length && other.toLowerCase().includes(term.toLowerCase()) &&
    popupRequirements.some(text => text.toLowerCase().includes(other.toLowerCase()))
  ));
  if (!skill) {
    return {
      status: popupWeaponTypes.length ? 'weapon_dependent' : 'unavailable',
      source: popupWeaponTypes.length ? 'tooltip_requirement' : 'not_available',
      required_weapon_text: popupWeaponTypes.join(', ') || null,
      required_weapon_types: popupWeaponTypes,
      requirement_texts: popupRequirements,
      allowed_weapon_types_by_class: []
    };
  }
  const cacheKey = skill.id || skill.n;
  const cached = equipmentRestrictionCache.get(cacheKey);
  if (cached) return { ...cached, requirement_texts: popupRequirements };
  const weaponDependent = skillEngine.needW(skill);
  const rawRequirement = clean(skill.w);
  const allowedWeaponTypesByClass = weaponDependent
    ? core.C.map(characterClass => ({
        class_name: characterClass.n,
        weapon_types: skillEngine.weaponsFor(skill, characterClass.n, '')
      }))
    : [];
  const result = {
    status: weaponDependent ? 'weapon_dependent' : 'weapon_independent',
    source: rawRequirement ? 'core_weapon_requirement' : 'engine_skill_compatibility',
    required_weapon_text: rawRequirement || (popupWeaponTypes.join(', ') || null),
    required_weapon_types: rawRequirement
      ? rawRequirement.split(/\s*,\s*/).filter(Boolean)
      : popupWeaponTypes,
    requirement_texts: popupRequirements,
    allowed_weapon_types_by_class: allowedWeaponTypesByClass
  };
  equipmentRestrictionCache.set(cacheKey, result);
  return result;
}

const impactTaxonomy = [
  { id: 'dps', label: 'DPS', subcategories: [
    { id: 'direct_damage', label: '직접 피해' }, { id: 'damage_over_time', label: '지속 피해·피해 상태' },
    { id: 'critical_strikes', label: '치명타' }, { id: 'hit_chance', label: '명중·정확도' },
    { id: 'attack_speed', label: '공격 속도' }, { id: 'cast_speed', label: '시전 속도' },
    { id: 'skill_speed', label: '스킬 속도' },
    { id: 'skill_scaling', label: '스킬 레벨·계수' }, { id: 'attack_coverage', label: '투사체·타격 수' },
    { id: 'enemy_debuffs', label: '적 약화·저항 감소' }, { id: 'minion_offense', label: '소환수 공격' },
    { id: 'retaliation', label: '반격 피해' }, { id: 'offensive_state', label: '공격 강화 상태' }
  ] },
  { id: 'survival', label: '생존', subcategories: [
    { id: 'life_pool', label: '생명력' }, { id: 'energy_shield', label: '에너지 보호막' },
    { id: 'armour', label: '방어도' }, { id: 'evasion', label: '회피' },
    { id: 'resistance', label: '저항' }, { id: 'block_deflection', label: '막기·튕겨내기' },
    { id: 'ward', label: '수호' }, { id: 'stun_threshold', label: '기절 한계치' },
    { id: 'damage_mitigation', label: '피해 완화' }, { id: 'recovery', label: '회복·흡수' },
    { id: 'ailment_protection', label: '상태 이상 방어' }, { id: 'debuff_protection', label: '디버프 방어' }
  ] },
  { id: 'utility', label: '유틸리티', subcategories: [
    { id: 'movement', label: '이동' }, { id: 'range_and_coverage', label: '사거리·투사체 형태' },
    { id: 'area_and_presence', label: '범위·주변 효과' }, { id: 'ground_effects', label: '지면 효과' },
    { id: 'cooldown_and_duration', label: '재사용·지속 시간' },
    { id: 'resources', label: '자원' }, { id: 'attributes', label: '능력치' },
    { id: 'charges_and_stacks', label: '충전·중첩' }, { id: 'control_effects', label: '군중 제어' },
    { id: 'skill_grants', label: '스킬 부여' }, { id: 'skill_limits', label: '스킬 한도' },
    { id: 'passive_tree', label: '패시브 트리' }, { id: 'activation_triggers', label: '발동 조건' },
    { id: 'conditional_modifiers', label: '조건부 효과' }, { id: 'minion_companion', label: '소환수·동료 관리' },
    { id: 'equipped_item_interactions', label: '장착 장비 상호작용' },
    { id: 'socketed_item_interactions', label: '소켓 아이템 상호작용' },
    { id: 'auras', label: '오라' }, { id: 'curses', label: '저주' },
    { id: 'buff_effects', label: '버프·강화 효과' },
    { id: 'loot_and_progression', label: '획득·진행' }
  ] },
  { id: 'other', label: '기타', subcategories: [
    { id: 'item_state_and_crafting', label: '아이템 상태·제작' }, { id: 'restrictions', label: '사용 제한' },
    { id: 'cosmetic', label: '시각 효과' }, { id: 'fishing', label: '낚시' }
  ] }
];
const impactRules = [
  { id: 'dps-direct-damage', category: 'dps', subcategory: 'direct_damage', pattern: /\bdamage\b(?!\s+taken)|\bdamaging\b|\bdeal(?:s|t)?\b.*\bdamage\b|\badds?\b.*\bdamage\b/i },
  { id: 'dps-damage-over-time', category: 'dps', subcategory: 'damage_over_time', pattern: /\bpoisons?\b|\bignites?\b|\bbleed(?:ing)?\b|\bdecay\b|\bdamage over time\b|\bailment damage\b|\bmagnitude of (?:poison|ignite|bleed|ailment)/i },
  { id: 'dps-critical', category: 'dps', subcategory: 'critical_strikes', pattern: /\bcritical\b|\bcrit(?:s|ical)?\b/i },
  { id: 'dps-aimed-shot-critical', category: 'dps', subcategory: 'critical_strikes', pattern: /^aimed shot$/i },
  { id: 'dps-hit-chance', category: 'dps', subcategory: 'hit_chance', pattern: /\baccuracy\b|\bchance to hit\b|\balways hits\b|\bnever miss\b/i },
  { id: 'dps-attack-speed', category: 'dps', subcategory: 'attack_speed', pattern: /\battack speed\b|\bweapon speed\b|\breload speed\b/i },
  { id: 'dps-cast-speed', category: 'dps', subcategory: 'cast_speed', pattern: /\bcast speed\b|\bcasting speed\b|\btotal cast time\b/i },
  { id: 'dps-skill-speed', category: 'dps', subcategory: 'skill_speed', pattern: /\bskill speed\b|\bwarcry speed\b|\buse speed\b/i },
  { id: 'dps-skill-scaling', category: 'dps', subcategory: 'skill_scaling', pattern: /\blevel of (?:all )?.{0,30}\bskills?\b|\bskill gem levels?\b/i },
  { id: 'dps-attack-coverage', category: 'dps', subcategory: 'attack_coverage', pattern: /\badditional projectiles?\b|\badditional (?:arrows?|bolts?|attacks?)\b|\bprojectiles? (?:return|split|fork|chain|pierce)\b|\battacks? repeat\b|\bfissures?\b|\bempower an additional attack\b/i },
  { id: 'dps-enemy-debuffs', category: 'dps', subcategory: 'enemy_debuffs', pattern: /\bpenetrat(?:e|es|ion)\b|\bexposure\b|\bwithered\b|\bflammability\b.{0,25}\b(?:magnitude|effect|increased|reduced)\b|\bcurses? you inflict\b|\bmark skills?\b|\bhits? inflict\b|\bimpale(?:s|d)?\b|\b(?:enemy|enemies).{0,45}\b(?:armou?r|resistances?|damage taken)\b|\b(?:armou?r|resistances?).{0,35}\b(?:reduced|lower|less|exposure)\b|\bweakness(?:es)? against\b/i },
  { id: 'dps-minion-offense', category: 'dps', subcategory: 'minion_offense', pattern: /\bminions?\s+(?:deal|explode|inflict|hit)\b|\bminions?\s+(?:gain|have).{0,30}\bunholy might\b|\b(?:damage|explode|unholy might).{0,40}\bminions?\b/i },
  { id: 'dps-retaliation', category: 'dps', subcategory: 'retaliation', pattern: /\bthorn(?:s)?\b|\bretaliat(?:e|es|ion)\b|\bthorns?\b/i },
  { id: 'dps-offensive-state', category: 'dps', subcategory: 'offensive_state', pattern: /\bonslaught\b|\bculling strike\b|\bunblockable\b|\bcrush(?:es|ed)?\b|\baftershock\b|\bwind blade\b|\bspectral fire\b/i },
  { id: 'survival-life-pool', category: 'survival', subcategory: 'life_pool', pattern: /\b(?:maximum |maximum )?life\b|\bhealth\b/i },
  { id: 'survival-energy-shield', category: 'survival', subcategory: 'energy_shield', pattern: /\benergy shield\b|\bes recharge\b/i },
  { id: 'survival-armour', category: 'survival', subcategory: 'armour', pattern: /\barmou?r\b/i },
  { id: 'survival-evasion', category: 'survival', subcategory: 'evasion', pattern: /\bevasion\b|\bevade\b/i },
  { id: 'survival-resistance', category: 'survival', subcategory: 'resistance', pattern: /\bresistances?\b/i },
  { id: 'survival-block-deflection', category: 'survival', subcategory: 'block_deflection', pattern: /\bblock(?:ing)?\b|\bdeflection\b|\bdeflect\b|\bparried\b/i },
  { id: 'survival-ward', category: 'survival', subcategory: 'ward', pattern: /\bward\b/i },
  { id: 'survival-stun-threshold', category: 'survival', subcategory: 'stun_threshold', pattern: /\bstun threshold\b/i },
  { id: 'survival-damage-mitigation', category: 'survival', subcategory: 'damage_mitigation', pattern: /\bdamage taken\b|\b(?:less|reduced) damage\b|\bmitigat(?:e|es|ion)\b|\bguard\b|\bdamaged\b/i },
  { id: 'survival-recovery', category: 'survival', subcategory: 'recovery', pattern: /\bleech\b|\brecoup\b|\bamount recovered\b|\brecovery rate\b|\b(?:life|energy shield|mana|ward).{0,35}\b(?:regenerat\w*|recover\w*|restore\w*)\b|\b(?:regenerat\w*|recover\w*|restore\w*).{0,35}\b(?:life|energy shield|mana|ward)\b/i },
  { id: 'survival-ailment-protection', category: 'survival', subcategory: 'ailment_protection', pattern: /\bimmune\b|\bcannot be (?:chilled|frozen|stunned|blinded|poisoned|shocked|ignited|slowed)\b|\bchance to be poisoned\b|\bpoisoned when hit\b|\bailment threshold\b|\bavoid death\b|\b(?:less|reduced) effect of (?:shock|chill|freeze|ailments?) on you\b/i },
  { id: 'survival-debuff-protection', category: 'survival', subcategory: 'debuff_protection', pattern: /\bdebuffs? on you expire\b|\bcannot be .* on you\b|\bcursed with\b/i },
  { id: 'utility-movement', category: 'utility', subcategory: 'movement', pattern: /\bmovement speed\b|\bdodge roll\b|\bsprint\b|\bknockback direction\b|\bknocked back\b/i },
  { id: 'utility-range-coverage', category: 'utility', subcategory: 'range_and_coverage', pattern: /\b(?:arrow|bolt|projectile) speed\b|\bprojectile range\b|\blight radius\b|\bstrike range\b|\b(?:melee )?range\b|\bprojectiles?\b|\bchain\b|\bpierce\b|\bfork\b|\bsplit\b|\b(?:additional )?arrows?\b|\b(?:additional )?bolts?\b|\bammunition\b|\bfissures?\b/i },
  { id: 'utility-area-presence', category: 'utility', subcategory: 'area_and_presence', pattern: /\barea of effect\b|\bpresence radius\b|\bpresence area\b/i },
  { id: 'utility-ground-effects', category: 'utility', subcategory: 'ground_effects', pattern: /\bground\b|\belemental ground surfaces?\b/i },
  { id: 'utility-cooldown-duration', category: 'utility', subcategory: 'cooldown_and_duration', pattern: /\bcooldowns?\b|\bduration\b|\bactivation delay\b|\bskill speed\b|\b(?:performed|repeated) twice\b|\brepeatable\b|\balternating\b|\btiming window\b|\bdetonation time\b|\bseconds?\b.{0,50}\bevery\b/i },
  { id: 'utility-resources', category: 'utility', subcategory: 'resources', pattern: /\b(?:mana|spirit|rage|glory|power|darkness|divinity|tailwind)\b/i },
  { id: 'utility-attributes', category: 'utility', subcategory: 'attributes', pattern: /\b(?:attributes?|strength|dexterity|intelligence|stats?)\b/i },
  { id: 'utility-charges-stacks', category: 'utility', subcategory: 'charges_and_stacks', pattern: /\b(?:combo|infusions?|remnants?|charges?|stacks?|wind blades?|souls?|blood-soaked|maximum rage|maximum darkness)\b/i },
  { id: 'utility-control-effects', category: 'utility', subcategory: 'control_effects', pattern: /\b(?:stun\w*|freez\w*|chill\w*|shock\w*|blind\w*|immobili[sz]\w*|pin\w*|daze\w*|slow\w*|hinder\w*|maim\w*|intimidat\w*|pacif\w*|surrounded|empowered|boosted|buildup|stances?|purif\w*|knockback|ailments?)\b/i },
  { id: 'utility-skill-grants', category: 'utility', subcategory: 'skill_grants', pattern: /\bgrants? skill\b|\bgranted skill\b/i },
  { id: 'utility-skill-limits', category: 'utility', subcategory: 'skill_limits', pattern: /\b(?:skills?|bells?|traps?|totems?|mark skills?).{0,30}\blimit\b|\blimit\b.{0,30}\b(?:skills?|bells?|traps?|totems?|mark skills?)\b|\badditional .* slots?\b/i },
  { id: 'utility-passive-tree', category: 'utility', subcategory: 'passive_tree', pattern: /\bpassives?\b|\bkeystone\b|\ballocate(?:d)?\b|\bpassive tree\b/i },
  { id: 'utility-activation-triggers', category: 'utility', subcategory: 'activation_triggers', pattern: /\b(?:gain|generate|trigger|used when|on kill|on hit|when hit|when a party member|killed by anyone|count as being killed|cannot be used manually|consum(?:e|es|ing)|copy a random|reflects?)\b/i },
  { id: 'utility-conditional-modifiers', category: 'utility', subcategory: 'conditional_modifiers', pattern: /\b(?:if you've|if you have|while|recently|every \d|per power|per second|when you|stay within|shapeshift\w*|arcane surge|archmage|skills? which (?:empower|create))\b/i },
  { id: 'utility-minion-companion', category: 'utility', subcategory: 'minion_companion', pattern: /\bminions?\b|\bcompanions?\b|\btotems?\b|\bsummon(?:ed|s)?\b|\bshades?\b|\bzombies?\b/i },
  { id: 'utility-equipped-item-interactions', category: 'utility', subcategory: 'equipped_item_interactions', pattern: /\bquiver\b|\bequipped ring\b|\bweapon\b|\bwield\b|\bcan attack as though\b|\bhand slots?\b|\bper equipped item\b|\bleft equipped\b|\bright equipped\b/i },
  { id: 'utility-socketed-item-interactions', category: 'utility', subcategory: 'socketed_item_interactions', pattern: /\bsocket\w*\b|\brunes?\b|\bsoul cores?\b|\bcharms?\b|\bflasks?\b|\bjewels?\b|\baugment\b|\baffinity\b|\binstilled modifiers?\b|\bmodifier magnitudes?\b|\brandom .* modifiers?\b/i },
  { id: 'utility-auras', category: 'utility', subcategory: 'auras', pattern: /\bauras?\b|\breservation\b|\bshrine\b|\bconsecrated ground\b/i },
  { id: 'utility-curses', category: 'utility', subcategory: 'curses', pattern: /\bcurses?\b|\bcursed\b|\bhexproof\b/i },
  { id: 'utility-buff-effects', category: 'utility', subcategory: 'buff_effects', pattern: /\bbuff effects?\b|\boffering skills?\b|\bwarcr\w*\b|\bempower(?:ed)? an additional attack\b|\bbenefits granted by\b/i },
  { id: 'utility-loot-progression', category: 'utility', subcategory: 'loot_and_progression', pattern: /\b(?:experience|rarity|quantity|gold|remembrancing|glorifying)\b/i },
  { id: 'other-item-state-crafting', category: 'other', subcategory: 'item_state_and_crafting', pattern: /\bcorrupted\b(?!\s+blood)|\b(?:desecration|desecrated|bejewelled|bejeweled|historic|legacy|feral|raven-touched|quality|catalyst|can roll|prefix modifiers?|suffix modifiers?|mirrored|base type id)\b/i },
  { id: 'other-restrictions', category: 'other', subcategory: 'restrictions', pattern: /\b(?:cannot|can't) use\b|\bonly .* can be socketed\b|\bcannot use other rings\b|\bcan't use other rings\b|\bcannot use shield skills\b|\bcannot load or fire\b/i },
  { id: 'other-fishing', category: 'other', subcategory: 'fishing', pattern: /\bfishing\w*\b|\bhook\b|\blure\b/i },
  { id: 'other-cosmetic', category: 'other', subcategory: 'cosmetic', pattern: /\b(?:extra gore|extra blood)\b/i },
  { id: 'passive-eldritch-battery-energy-shield', category: 'survival', subcategory: 'energy_shield', pattern: /\beldritch battery\b/i },
  { id: 'passive-eldritch-battery-resources', category: 'utility', subcategory: 'resources', pattern: /\beldritch battery\b/i },
  { id: 'passive-runic-influx-mitigation', category: 'survival', subcategory: 'damage_mitigation', pattern: /\brunic influx\b/i },
  { id: 'passive-runic-influx-conditional', category: 'utility', subcategory: 'conditional_modifiers', pattern: /\brunic influx\b/i },
  { id: 'passive-executioner-damage', category: 'dps', subcategory: 'direct_damage', pattern: /\bexecutioner\b/i },
  { id: 'passive-executioner-offense', category: 'dps', subcategory: 'offensive_state', pattern: /\bexecutioner\b/i },
  { id: 'passive-executioner-conditional', category: 'utility', subcategory: 'conditional_modifiers', pattern: /\bexecutioner\b/i },
  { id: 'passive-zealots-oath-energy-shield', category: 'survival', subcategory: 'energy_shield', pattern: /\bzealot'?s oath\b/i },
  { id: 'passive-zealots-oath-recovery', category: 'survival', subcategory: 'recovery', pattern: /\bzealot'?s oath\b/i },
  { id: 'passive-blood-magic-life', category: 'survival', subcategory: 'life_pool', pattern: /\bblood magic\b/i },
  { id: 'passive-blood-magic-resources', category: 'utility', subcategory: 'resources', pattern: /\bblood magic\b/i },
  { id: 'passive-ancestral-bond-totems', category: 'utility', subcategory: 'minion_companion', pattern: /\bancestral bond\b/i },
  { id: 'passive-ancestral-bond-limits', category: 'utility', subcategory: 'skill_limits', pattern: /\bancestral bond\b/i },
  { id: 'passive-ancestral-bond-resources', category: 'utility', subcategory: 'resources', pattern: /\bancestral bond\b/i },
  { id: 'passive-giants-blood-equipment', category: 'utility', subcategory: 'equipped_item_interactions', pattern: /\bgiant'?s blood\b/i },
  { id: 'passive-giants-blood-attributes', category: 'utility', subcategory: 'attributes', pattern: /\bgiant'?s blood\b/i },
  { id: 'passive-giants-blood-life', category: 'survival', subcategory: 'life_pool', pattern: /\bgiant'?s blood\b/i },
  { id: 'passive-wayfarer-armour', category: 'survival', subcategory: 'armour', pattern: /\bwayfarer\b/i },
  { id: 'passive-wayfarer-evasion', category: 'survival', subcategory: 'evasion', pattern: /\bwayfarer\b/i },
  { id: 'passive-wayfarer-resistance', category: 'survival', subcategory: 'resistance', pattern: /\bwayfarer\b/i },
  { id: 'passive-wayfarer-progression', category: 'utility', subcategory: 'loot_and_progression', pattern: /\bwayfarer\b/i },
  { id: 'passive-wayfarer-conditional', category: 'utility', subcategory: 'conditional_modifiers', pattern: /\bwayfarer\b/i },
  { id: 'passive-avatar-of-fire-damage', category: 'dps', subcategory: 'direct_damage', pattern: /\bavatar of fire\b/i },
  { id: 'passive-whispers-of-doom-curses', category: 'utility', subcategory: 'curses', pattern: /\bwhispers of doom\b/i },
  { id: 'passive-whispers-of-doom-delay', category: 'utility', subcategory: 'cooldown_and_duration', pattern: /\bwhispers of doom\b/i },
  { id: 'passive-everlasting-sacrifice-energy-shield', category: 'survival', subcategory: 'energy_shield', pattern: /\beverlasting sacrifice\b/i },
  { id: 'passive-everlasting-sacrifice-resistance', category: 'survival', subcategory: 'resistance', pattern: /\beverlasting sacrifice\b/i },
  { id: 'passive-everlasting-sacrifice-conditional', category: 'utility', subcategory: 'conditional_modifiers', pattern: /\beverlasting sacrifice\b/i },
  { id: 'passive-packleader-companions', category: 'utility', subcategory: 'minion_companion', pattern: /\bpackleader\b/i },
  { id: 'passive-packleader-limits', category: 'utility', subcategory: 'skill_limits', pattern: /\bpackleader\b/i },
  { id: 'passive-packleader-offense', category: 'dps', subcategory: 'minion_offense', pattern: /\bpackleader\b/i },
  { id: 'passive-packleader-conditional', category: 'utility', subcategory: 'conditional_modifiers', pattern: /\bpackleader\b/i },
  { id: 'passive-pain-attunement-damage', category: 'dps', subcategory: 'direct_damage', pattern: /\bpain attunement\b/i },
  { id: 'passive-pain-attunement-vulnerability', category: 'survival', subcategory: 'damage_mitigation', pattern: /\bpain attunement\b/i },
  { id: 'passive-pain-attunement-conditional', category: 'utility', subcategory: 'conditional_modifiers', pattern: /\bpain attunement\b/i },
  { id: 'passive-vaal-pact-recovery', category: 'survival', subcategory: 'recovery', pattern: /\bvaal pact\b/i },
  { id: 'passive-chaos-incarnate-hit', category: 'dps', subcategory: 'direct_damage', pattern: /\bchaos incarnate\b/i },
  { id: 'passive-chaos-incarnate-dot', category: 'dps', subcategory: 'damage_over_time', pattern: /\bchaos incarnate\b/i }
];
function classifyImpact(value) {
  const text = (Array.isArray(value) ? value.join(' ') : String(value || '')).toLocaleLowerCase();
  const matched = impactRules
    .filter(rule => rule.pattern.test(text))
    .filter(rule => !(rule.id === 'survival-recovery' && /\bcooldown recovery\b/.test(text)));
  const grouped = {};
  for (const rule of matched) {
    if (!grouped[rule.category]) grouped[rule.category] = [];
    if (!grouped[rule.category].includes(rule.subcategory)) grouped[rule.category].push(rule.subcategory);
  }
  const impactSubcategories = {};
  for (const category of impactTaxonomy) {
    const matchedIds = grouped[category.id];
    if (matchedIds) impactSubcategories[category.id] = category.subcategories.map(x => x.id).filter(id => matchedIds.includes(id));
  }
  const categories = impactTaxonomy.filter(category => impactSubcategories[category.id]).map(category => category.id);
  return {
    classification_status: categories.length ? 'candidate' : 'unresolved',
    impact_categories: categories,
    impact_subcategories: impactSubcategories,
    classification_rules: matched.map(rule => rule.id),
    classification_note: categories.length
      ? 'Provisional text-rule match; verify the mechanic and its skill applicability.'
      : 'No text rule matched; a definition or manual review is required.'
  };
}
for (const node of passiveNodes) {
  // One row per effect. Only one "choice" applies; a "class_variant" replaces the base effects for its owners.
  const parsed = (source, index, row) => row.stats.flatMap((stat, line) =>
    parseStatement(stat, row.stats_ko?.[line]).map(effect => ({ source, ...(index === null ? {} : { option: index }), ...effect })));
  node.effects = [
    ...parsed('base', null, node),
    ...(node.choices || []).flatMap((choice, index) => parsed('choice', index, choice)),
    ...(node.class_variants || []).flatMap((variant, index) => parsed('class_variant', index, variant))
  ];
  const effects = [node.stats, ...(node.choices || []).map(x => x.stats), ...(node.class_variants || []).map(x => x.stats)];
  const text = effects.flat().map(stat => stat
    .replace(/<\w+>\{([^}]*)\}/g, '$1')
    .replace(/\[(?:[^\]|]*\|)?([^\]|]*)\]/g, '$1'));
  Object.assign(node, classifyImpact(text));
  if (text.length && (node.choices || node.class_variants))
    node.classification_note += ' Categories cover every selectable option and class variant; only one applies at a time.';
  const ascendancyName = ascendancyById.get(node.raw.ascendancyId)?.ascendancy_name;
  if (ascendancyName) node.ascendancy_name = ascendancyName;
  if (!text.length) {
    node.classification_status = 'not_applicable';
    node.classification_note = 'The node has no effect text to classify.';
  }
}
function collectText(value) {
  if (typeof value === 'string') return [value];
  if (Array.isArray(value)) return value.flatMap(collectText);
  if (value && typeof value === 'object') return Object.values(value).flatMap(collectText);
  return [];
}

function addLine(entityId, group, name, sectionId, sectionTitle, field, ordinal, textKo, textEn, labelKo, labelEn) {
  const koText = asText(textKo);
  const enText = asText(textEn);
  const koLabel = asText(labelKo);
  const enLabel = asText(labelEn);
  if (!koText && !enText && !koLabel && !enLabel) return;
  const lineId = `tooltip:${hash([entityId, sectionId, field, String(ordinal), enLabel || koLabel, enText || koText])}`;
  tooltipLines.push({
    id: lineId,
    entity_id: entityId,
    section_id: sectionId,
    section_title: sectionTitle,
    field,
    ordinal,
    label: { en: enLabel || null, ko: koLabel || null },
    text: { en: enText || null, ko: koText || null },
    analysis_status: 'not_started',
    source_refs: popupRefs(group, name, { field, ordinal })
  });
}

function addTextList(entityId, group, name, sectionId, sectionTitle, field, koValues, enValues) {
  const count = Math.max(koValues?.length || 0, enValues?.length || 0);
  for (let i = 0; i < count; i++) {
    addLine(entityId, group, name, sectionId, sectionTitle, field, i, koValues?.[i], enValues?.[i]);
  }
}

function addProperties(entityId, group, name, sectionId, sectionTitle, koValues, enValues) {
  const count = Math.max(koValues?.length || 0, enValues?.length || 0);
  for (let i = 0; i < count; i++) {
    const kp = koValues?.[i] || [];
    const ep = enValues?.[i] || [];
    addLine(entityId, group, name, sectionId, sectionTitle, 'property', i, kp[1], ep[1], kp[0], ep[0]);
  }
}

const equipmentIdsByLabel = new Map();
function registerEquipmentLabel(label, id) {
  const key = clean(label).normalize('NFC').toLowerCase();
  if (!key) return;
  if (!equipmentIdsByLabel.has(key)) equipmentIdsByLabel.set(key, new Set());
  equipmentIdsByLabel.get(key).add(id);
}
function equipmentIdsForLabels(labels) {
  return [...new Set(labels.flatMap(label => [...(equipmentIdsByLabel.get(clean(label).normalize('NFC').toLowerCase()) || [])]))].sort();
}
for (let i = 0; i < core.U.length; i++) {
  const u = core.U[i];
  const id = `equipment:unique:${hash([u.n.normalize('NFC').toLowerCase(), String(i)])}`;
  registerEquipmentLabel(u.n, id);
  registerEquipmentLabel(u.k, id);
  equipmentSources.push({
    id,
    kind: 'unique_item',
    identity_status: 'generated_from_name',
    name: { en: u.n, ko: u.k || null },
    base: { en: u.b || null, ko: u.bk || null },
    slot: u.sl || null,
    mod_ids: u.m || [],
    raw_item_text: u.raw || null,
    lifecycle_status: 'unclassified',
    analysis_status: 'not_started',
    source_refs: [sourceRef('../data.json', '/0/U', u.n, { index: i })]
  });
  for (let j = 0; j < (u.m || []).length; j++) {
    const modId = u.m[j];
    const mod = core.S[modId];
    if (!Array.isArray(mod)) throw new Error(`Unique item ${u.n} references missing mod ${modId}`);
    gearEffects.push({
      id: `effect:unique:${hash([id, String(modId), String(j)])}`,
      kind: 'unique_item_modifier',
      source_item_id: id,
      source_mod_id: modId,
      ordinal: j,
      raw_text: { en: mod[0], ko: mod[1] || null },
      skill_relation_status: 'not_started',
      ...classifyImpact([mod[0], mod[1]]),
      analysis_status: 'not_started',
      source_refs: [
        sourceRef('../data.json', '/0/U', u.n, { field: 'm', ordinal: j }),
        sourceRef('../data.json', '/0/S', String(modId))
      ]
    });
  }
}
for (const [group, records] of Object.entries(affixData)) {
  for (const [key, raw] of Object.entries(records)) {
    const recordType = { G: 'explicit_modifier', I: 'implicit_modifier', B: 'base_item_tags', W: 'affix_spawn_weights' }[group];
    const classification = group === 'G' || group === 'I'
      ? classifyImpact(collectText(raw))
      : {
          classification_status: 'not_applicable',
          impact_categories: [],
          impact_subcategories: {},
          classification_rules: [],
          classification_note: group === 'B' ? 'Base-item tags, not an effect modifier.' : 'Spawn-weight data, not an effect modifier.'
        };
    const classificationSourceRefs = group === 'I' && key === 'Dedalian Crossbow' && raw.includes('Aimed Shot')
      ? [
          sourceRef('https://github.com/PathOfBuildingCommunity/PathOfBuilding-PoE2/blob/cce19dded62c037ef570ebbcb7080dc18adb83cb/src/Data/Bases/crossbow.lua', '/Dedalian Crossbow', 'Aimed Shot'),
          sourceRef('https://github.com/PathOfBuildingCommunity/PathOfBuilding-PoE2/blob/cce19dded62c037ef570ebbcb7080dc18adb83cb/src/Data/KeywordPopups.lua', '/Aimed Shot', 'Aimed Shot')
        ]
      : [];
    affixSources.push({
      id: `affix-source:${group}:${hash([key])}`,
      group,
      key,
      label: Array.isArray(raw) && typeof raw[0] === 'string' ? raw[0] : key,
      record_type: recordType,
      raw,
      ...classification,
      analysis_status: 'not_started',
      skill_relation_status: 'not_started',
      source_refs: [sourceRef('../affix.json', `/${group}`, key), ...classificationSourceRefs]
    });
  }
}

function addTerm(entityId, kind, group, name, ordinal, textKo, textEn) {
  const k = clean(textKo);
  const e = clean(textEn);
  if (!k && !e) return;
  const canonical = (e || k).normalize('NFC').toLowerCase();
  const id = `term-tag:${hash([canonical])}`;
  let term = termMap.get(id);
  if (!term) {
    term = {
      id,
      canonical_name: { en: e || null, ko: k || null },
      ko_names: [],
      skill_ids: [],
      support_ids: [],
      related_entity_ids: [],
      definition_status: 'not_linked',
      analysis_status: 'not_started',
      source_refs: []
    };
    termMap.set(id, term);
  }
  if (k && !term.ko_names.includes(k)) term.ko_names.push(k);
  const target = kind === 'active_skill_gem' || kind === 'spirit_gem' ? term.skill_ids : kind === 'support_gem' ? term.support_ids : term.related_entity_ids;
  if (!target.includes(entityId)) target.push(entityId);
  term.source_refs.push(...popupRefs(group, name, { field: 't', ordinal }));
  const edgeKey = `${entityId}\0${id}`;
  if (!tagLinks.has(edgeKey)) {
    tagLinks.set(edgeKey, {
      id: `tag-link:${hash([entityId, id])}`,
      from: entityId,
      relation: 'has_tooltip_tag',
      to: id,
      status: 'candidate',
      source_refs: popupRefs(group, name, { field: 't', ordinal })
    });
  }
}

function addPopupData(entityId, kind, group, name, koPopup, enPopup) {
  const kp = koPopup || {};
  const ep = enPopup || {};
  const tagsKo = kp.t || [];
  const tagsEn = ep.t || [];
  if (tagsKo.length !== tagsEn.length) issues.tagCountMismatches++;
  for (let i = 0; i < Math.max(tagsKo.length, tagsEn.length); i++) {
    addTerm(entityId, kind, group, name, i, tagsKo[i], tagsEn[i]);
  }

  addProperties(entityId, group, name, 'main', null, kp.p, ep.p);
  for (const field of ['d', 'm', 'q', 'x']) addTextList(entityId, group, name, 'main', null, field, kp[field], ep[field]);

  const tabCount = Math.max(kp.tb?.length || 0, ep.tb?.length || 0);
  for (let i = 0; i < tabCount; i++) {
    const kt = kp.tb?.[i] || {};
    const et = ep.tb?.[i] || {};
    const title = { en: et.t || null, ko: kt.t || null };
    const sectionId = `tab:${i}`;
    addLine(entityId, group, name, sectionId, title, 'section_title', i, kt.t, et.t);
    addProperties(entityId, group, name, sectionId, title, kt.p, et.p);
    for (const field of ['d', 'm', 'q']) addTextList(entityId, group, name, sectionId, title, field, kt[field], et[field]);
  }
}

function addPopup(entity, kind, group, index) {
  const name = entity.n;
  const entityId = entity.id || `unresolved-id:${kind}:${hash([name.normalize('NFC').toLowerCase()])}`;
  const koMatch = findPopup(ko, 'ko', group, name);
  const enMatch = findPopup(en, 'en', group, name);
  const koPopup = koMatch?.record;
  const enPopup = enMatch?.record;
  const popupStatus = koPopup && enPopup ? 'present' : koPopup || enPopup ? 'partial' : 'missing';
  const externalUrl = externalTooltipPages.get(entityId);
  const tooltipStatus = popupStatus === 'missing' && externalUrl ? 'external' : popupStatus;
  const refs = [sourceRef('../data.json', `/0/${group}`, entity.id || name, { index })];
  if (koMatch) refs.push(sourceRef('../skills.json', `/${group}`, koMatch.key));
  if (enMatch) refs.push(sourceRef('../skills.en.json', `/${group}`, enMatch.key));
  const gemMetadata = kind === 'spirit_gem'
    ? { gem_category_basis: 'spirit_reservation_cost', spirit_reservation_cost: entity.sp }
    : kind === 'active_skill_gem'
      ? { gem_category_basis: 'skill_gem_catalog', spirit_reservation_cost: entity.sp || 0 }
      : kind === 'support_gem'
        ? { gem_category_basis: 'support_gem_catalog', spirit_reservation_cost: null }
        : {};
  catalog.push({
    id: entityId,
    kind,
    name: { en: name, ko: entity.k || null },
    ...gemMetadata,
    ...(group === 'G' ? { equipment_restrictions: equipmentRestrictions(name, entity, koPopup, enPopup) } : {}),
    ascendancy_sources: [],
    identity_status: entity.id ? 'poe2_metadata' : 'generated_from_name',
    lifecycle_status: 'unclassified',
    analysis_status: 'not_started',
    tooltip_status: tooltipStatus,
    ...(tooltipStatus === 'external' ? { external_tooltip_url: externalUrl } : {}),
    source_refs: refs
  });
  if (koPopup || enPopup) addPopupData(entityId, kind, group, name, koPopup, enPopup);
}

for (let i = 0; i < core.G.length; i++)
  addPopup(core.G[i], core.G[i].sp > 0 ? 'spirit_gem' : 'active_skill_gem', 'G', i);
for (let i = 0; i < core.P.length; i++) addPopup(core.P[i], 'support_gem', 'P', i);
const popupKinds = { u: 'unique_item_granted_skill', a: 'ascendancy_or_passive_skill', b: 'base_equipment_skill', w: 'weapon_base_skill', r: 'rune_ward_skill' };
const coreGrantedByName = new Map();
const coreGrantedByNormalizedName = new Map();
for (let i = 0; i < core.GR.length; i++) {
  const g = core.GR[i];
  coreGrantedByName.set(g.n, { g, i });
  const normalized = normalizeSkillName(g.n);
  if (!coreGrantedByNormalizedName.has(normalized)) coreGrantedByNormalizedName.set(normalized, { g, i });
  else coreGrantedByNormalizedName.set(normalized, null);
}
for (const [name, popup] of Object.entries(ko.G)) {
  if (popup.c === 'g') continue;
  const kind = popupKinds[popup.c];
  if (!kind) throw new Error(`Unknown skill popup category ${popup.c} for ${name}`);
  const grant = coreGrantedByName.get(name) || coreGrantedByNormalizedName.get(normalizeSkillName(name));
  const entityId = grant?.g.id || `popup:${popup.c}:${hash([name.normalize('NFC').toLowerCase()])}`;
  const enPopup = findPopup(en, 'en', 'G', name)?.record;
  const labels = [popup.fr, enPopup?.fr].filter(Boolean);
  const sourceItemIds = equipmentIdsForLabels(labels);
  const ascendancySources = kind === 'ascendancy_or_passive_skill'
    ? ascendancySourceDetails(name, grant?.g.gr?.a || [])
    : [];
  const sourceNodeIds = [...new Set([...(grant?.g.gr?.a || []), ...ascendancySources.map(source => source.node_id).filter(Number.isInteger)])];
  const refs = popupRefs('G', name);
  if (grant) refs.push(sourceRef('../data.json', '/0/GR', grant.g.id || name, { index: grant.i }));
  refs.push(...ascendancySourceRefs(ascendancySources));
  catalog.push({
    id: entityId,
    kind,
    name: { en: name, ko: popup.n || null },
    equipment_restrictions: equipmentRestrictions(name, grant?.g, popup, enPopup),
    ascendancy_sources: ascendancySources,
    identity_status: grant?.g.id ? 'poe2_metadata' : 'popup_name_key',
    source_category: popup.c,
    source_labels: { en: enPopup?.fr || null, ko: popup.fr || null },
    source_item_ids: sourceItemIds,
    source_node_ids: sourceNodeIds,
    source_mapping_status: popup.c === 'a'
      ? ascendancySources.length || sourceNodeIds.length ? 'node_linked' : labels.length ? 'unmapped' : 'not_provided'
      : labels.length ? (sourceItemIds.length ? 'candidate' : 'unmapped') : 'not_provided',
    lifecycle_status: 'unclassified',
    analysis_status: 'not_started',
    tooltip_status: popup && enPopup ? 'present' : 'partial',
    source_refs: refs
  });
  addPopupData(entityId, kind, 'G', name, popup, enPopup);
}
const catalogIds = new Set(catalog.map(x => x.id));
for (let i = 0; i < core.GR.length; i++) {
  const g = core.GR[i];
  if (catalogIds.has(g.id)) continue;
  const id = g.id || `unresolved-id:granted_skill:${hash([g.n.normalize('NFC').toLowerCase()])}`;
  const sourceNames = g.gr?.u || [];
  const ascendancySources = ascendancySourceDetails(g.n, g.gr?.a || []);
  const sourceNodeIds = [...new Set([...(g.gr?.a || []), ...ascendancySources.map(source => source.node_id).filter(Number.isInteger)])];
  const sourceCategory = sourceNames.length ? 'u' : sourceNodeIds.length || ascendancySources.length ? 'a' : g.gr?.d ? 'w' : null;
  const kind = sourceCategory === 'a'
    ? 'ascendancy_or_passive_skill'
    : sourceCategory === 'u'
      ? 'unique_item_granted_skill'
      : 'granted_skill';
  const sourceItemIds = equipmentIdsForLabels(sourceNames);
  const externalUrl = externalTooltipPages.get(id);
  catalog.push({
    id,
    kind,
    name: { en: g.n, ko: g.k || null },
    equipment_restrictions: equipmentRestrictions(g.n, g),
    ascendancy_sources: ascendancySources,
    source_category: sourceCategory,
    identity_status: g.id ? 'poe2_metadata' : 'generated_from_name',
    source_labels: { en: sourceNames.join(' / ') || null, ko: null },
    source_item_ids: sourceItemIds,
    source_node_ids: sourceNodeIds,
    source_mapping_status: sourceNames.length
      ? (sourceItemIds.length ? 'candidate' : 'unmapped')
      : sourceNodeIds.length
        ? 'node_linked'
        : g.gr?.d
          ? 'category_linked'
          : 'not_provided',
    lifecycle_status: 'unclassified',
    analysis_status: 'not_started',
    tooltip_status: externalUrl ? 'external' : 'missing',
    ...(externalUrl ? { external_tooltip_url: externalUrl } : {}),
    source_refs: [
      sourceRef('../data.json', '/0/GR', g.id || g.n, { index: i }),
      ...ascendancySourceRefs(ascendancySources)
    ]
  });
  catalogIds.add(id);
}
const catalogIdBySkillName = new Map(catalog.map(x => [x.name.en, x.id]));
for (let i = 0; i < core.GR.length; i++) {
  const g = core.GR[i];
  const sourceNames = g.gr?.u || [];
  const sourceItemIds = equipmentIdsForLabels(sourceNames);
  const ascendancySources = ascendancySourceDetails(g.n, g.gr?.a || []);
  const sourceNodeIds = [...new Set([...(g.gr?.a || []), ...ascendancySources.map(source => source.node_id).filter(Number.isInteger)])];
  grantedSkillLinks.push({
    id: `grant-link:${hash([g.id || g.n, String(i)])}`,
    skill_id: g.id || null,
    catalog_id: catalogIdBySkillName.get(g.n) || null,
    skill_name: { en: g.n, ko: g.k || null },
    ascendancy_sources: ascendancySources,
    source_category: sourceNames.length ? 'u' : sourceNodeIds.length || ascendancySources.length ? 'a' : g.gr?.d ? 'w' : null,
    source_labels: sourceNames,
    source_item_ids: sourceItemIds,
    source_node_ids: sourceNodeIds,
    source_mapping_status: sourceNames.length
      ? (sourceItemIds.length ? 'candidate' : 'unmapped')
      : sourceNodeIds.length || ascendancySources.length
        ? 'node_linked'
        : g.gr?.d
          ? 'category_linked'
        : 'not_provided',
    analysis_status: 'not_started',
    source_refs: [
      sourceRef('../data.json', '/0/GR', g.id || g.n, { index: i }),
      ...ascendancySourceRefs(ascendancySources)
    ]
  });
}

const consumers = new Map();
const conditionTaxonomy = {
  subjects: [
    { id: 'player', label: '플레이어' },
    { id: 'enemy', label: '적' },
    { id: 'ally_minion', label: '아군·소환수' },
    { id: 'combat', label: '전투 이력' },
    { id: 'equipment', label: '장비 구성' },
    { id: 'skill', label: '스킬 구성·사용' },
    { id: 'environment', label: '전투 공간·거리' },
    { id: 'build', label: '빌드·계산값' },
    { id: 'unknown', label: '미분류 주체' }
  ],
  dimensions: [
    { id: 'state', label: '현재 상태' },
    { id: 'event_history', label: '전투 행동·최근 이력' },
    { id: 'resource_threshold', label: '자원·충전' },
    { id: 'status_effect', label: '상태 이상·버프·디버프' },
    { id: 'equipment_configuration', label: '장비·소켓 구성' },
    { id: 'skill_configuration', label: '스킬 유형·사용 조건' },
    { id: 'spatial_presence', label: '거리·주변·존재' },
    { id: 'build_configuration', label: '레벨·패시브·설정' },
    { id: 'calculated_value', label: '계산된 수치' },
    { id: 'other', label: '기타·미분류' }
  ],
  subcategories: [
    { id: 'player.vitals', label: '플레이어 생명력·마나·보호막' },
    { id: 'player.movement_form', label: '이동·형태·자세' },
    { id: 'player.charges', label: '충전·격노·연계' },
    { id: 'player.effects', label: '플레이어 버프·디버프' },
    { id: 'enemy.ailment', label: '적 상태 이상' },
    { id: 'enemy.control', label: '적 제어·방어 약화' },
    { id: 'enemy.mark_weakness', label: '적 표식·저주·약점' },
    { id: 'enemy.state', label: '적 생명력·희귀도·기타 상태' },
    { id: 'ally.presence', label: '아군·동료·토템·소환수' },
    { id: 'combat.hit_crit', label: '명중·치명타' },
    { id: 'combat.kill', label: '처치·사망' },
    { id: 'combat.guard', label: '막기·회피·튕겨내기' },
    { id: 'combat.skill_event', label: '공격·시전·발동·사용 이력' },
    { id: 'equipment.weapon', label: '무기·방패 장착' },
    { id: 'equipment.flask_charm', label: '플라스크·참 사용' },
    { id: 'equipment.sockets', label: '소켓·아이템 구성' },
    { id: 'skill.type_support', label: '스킬·보조 젬 유형' },
    { id: 'skill.form_channel', label: '변신·정신 집중·사용 자세' },
    { id: 'skill.activation_state', label: '스킬 활성화·강화 상태' },
    { id: 'skill.special_mechanic', label: '스킬·보조 젬 특수 기제' },
    { id: 'environment.proximity', label: '주변 적·거리·범위' },
    { id: 'environment.ground', label: '지면 효과' },
    { id: 'build.level_passive', label: '레벨·패시브 할당' },
    { id: 'build.numeric', label: '빌드 계산 수치' },
    { id: 'build.configuration', label: '빌드·전투 설정' },
    { id: 'other.unclassified', label: '미분류 조건' }
  ]
};
const conditionRules = [
  { id: 'enemy-ailment', pattern: /^enemy:.*(?:bleeding|blinded|chilled|ignited|shocked|frozen|poisoned|scorched|brittle|sapped|electrocuted|burning)/i, subject: 'enemy', dimension: 'status_effect', subcategory: 'enemy.ailment' },
  { id: 'enemy-control', pattern: /^enemy:.*(?:stunned|pinned|immobilised|hindered|maimed|dazed|armourfullybroken|armourbroken|heavyStunned)/i, subject: 'enemy', dimension: 'status_effect', subcategory: 'enemy.control' },
  { id: 'enemy-weakness', pattern: /^enemy:.*(?:marked|weakness|exposure|curse)/i, subject: 'enemy', dimension: 'status_effect', subcategory: 'enemy.mark_weakness' },
  { id: 'enemy-heavy-stun', pattern: /^alwaysHeavyStunning$/i, subject: 'enemy', dimension: 'status_effect', subcategory: 'enemy.control' },
  { id: 'enemy-armour-broken', pattern: /^armourFullyBroken$/i, subject: 'enemy', dimension: 'status_effect', subcategory: 'enemy.control' },
  { id: 'enemy-marked', pattern: /^marked$/i, subject: 'enemy', dimension: 'status_effect', subcategory: 'enemy.mark_weakness' },
  { id: 'enemy-state', pattern: /enemy/i, subject: 'enemy', dimension: 'state', subcategory: 'enemy.state' },
  { id: 'ally-presence', pattern: /ally|companion|minion|totem/i, subject: 'ally_minion', dimension: 'spatial_presence', subcategory: 'ally.presence' },
  { id: 'combat-hit-crit', pattern: /hit|crit|criticalStrike/i, subject: 'combat', dimension: 'event_history', subcategory: 'combat.hit_crit' },
  { id: 'combat-kill', pattern: /killed|enemyKilled|minionsDied/i, subject: 'combat', dimension: 'event_history', subcategory: 'combat.kill' },
  { id: 'combat-guard', pattern: /blocked|parried|dodgeRolled/i, subject: 'combat', dimension: 'event_history', subcategory: 'combat.guard' },
  { id: 'combat-skill-event', pattern: /triggered|cast|attacked|used|summoned|consumed|warcry|recently|past\\d+sec/i, subject: 'combat', dimension: 'event_history', subcategory: 'combat.skill_event' },
  { id: 'equipment-weapon', pattern: /usingShield|usingTwoHanded|usingMeleeWeapon|usingFocus|dualWielding|usingMartialWeapon|usingQuarterstaff|usingDagger|usingAxe/i, subject: 'equipment', dimension: 'equipment_configuration', subcategory: 'equipment.weapon' },
  { id: 'equipment-flask-charm', pattern: /flask|charm/i, subject: 'equipment', dimension: 'equipment_configuration', subcategory: 'equipment.flask_charm' },
  { id: 'equipment-sockets', pattern: /socket|IdolsInEquipment|AugmentsInEquipment|Helmet.*(?:Armour|Evasion)/i, subject: 'equipment', dimension: 'equipment_configuration', subcategory: 'equipment.sockets' },
  { id: 'skill-support-type', pattern: /supportGems|commandableSkill|invocationSkill|ballistaSkill|redSupport|blueSupport|greenSupport/i, subject: 'skill', dimension: 'skill_configuration', subcategory: 'skill.type_support' },
  { id: 'skill-form-channel', pattern: /shapeshift|channelling|readyStance|inDodgeRoll/i, subject: 'skill', dimension: 'skill_configuration', subcategory: 'skill.form_channel' },
  { id: 'skill-activation-state', pattern: /bannerPlanted|^empowered$/i, subject: 'skill', dimension: 'state', subcategory: 'skill.activation_state' },
  { id: 'skill-special-mechanic', pattern: /eldritchEmpowermentSacrifice/i, subject: 'skill', dimension: 'skill_configuration', subcategory: 'skill.special_mechanic' },
  { id: 'combat-ammo-event', pattern: /differentAmmoFired/i, subject: 'combat', dimension: 'event_history', subcategory: 'combat.skill_event' },
  { id: 'environment-proximity', pattern: /nearby|presence|distance|surrounded/i, subject: 'environment', dimension: 'spatial_presence', subcategory: 'environment.proximity' },
  { id: 'environment-ground', pattern: /ground/i, subject: 'environment', dimension: 'state', subcategory: 'environment.ground' },
  { id: 'player-vitals', pattern: /life|mana|energyShield/i, subject: 'player', dimension: 'resource_threshold', subcategory: 'player.vitals' },
  { id: 'player-charges', pattern: /charge|rage|comboStack|glory|infusion/i, subject: 'player', dimension: 'resource_threshold', subcategory: 'player.charges' },
  { id: 'player-movement', pattern: /sprinting|stationary|moving|stealth|shapeshift|readied/i, subject: 'player', dimension: 'state', subcategory: 'player.movement_form' },
  { id: 'player-effects', pattern: /affectedBy|curseOnSelf|arcaneSurge|herald/i, subject: 'player', dimension: 'status_effect', subcategory: 'player.effects' },
  { id: 'player-ailment', pattern: /^(?:blinded|bleeding|chilled|cursed|electrocuted|frozen|ignited|poisoned|shocked)$/i, subject: 'player', dimension: 'status_effect', subcategory: 'player.effects' },
  { id: 'player-leech', pattern: /^leeching(?:life)?$/i, subject: 'player', dimension: 'resource_threshold', subcategory: 'player.vitals' },
  { id: 'build-level-passive', pattern: /level|allocatedConnectedNotable/i, subject: 'build', dimension: 'build_configuration', subcategory: 'build.level_passive' },
  { id: 'build-calculated', pattern: /averageResourceGain|maxResourceGain|excessHitChance|enemyDistance|minionPresenceCount/i, subject: 'build', dimension: 'calculated_value', subcategory: 'build.numeric' },
  { id: 'build-configuration', pattern: /doubled|majority|mostNumerous|openingBlow|armourMax|armourAvg/i, subject: 'build', dimension: 'build_configuration', subcategory: 'build.configuration' }
];
function classifyCondition(key, sourceDomain) {
  const matched = conditionRules.filter(rule => rule.pattern.test(key));
  const subjects = [...new Set(matched.map(rule => rule.subject))];
  const dimensions = [...new Set(matched.map(rule => rule.dimension))];
  const subcategories = [...new Set(matched.map(rule => rule.subcategory))];
  if (!subjects.length) subjects.push('unknown');
  if (!dimensions.length) dimensions.push('other');
  if (!subcategories.length) subcategories.push('other.unclassified');
  return {
    condition_subjects: subjects,
    condition_dimensions: dimensions,
    condition_subcategories: subcategories,
    condition_classification_status: matched.length ? 'candidate' : 'unresolved',
    condition_classification_rules: matched.map(rule => rule.id),
    condition_classification_note: matched.length
      ? '키 이름 규칙으로 제안한 분류이며 조건 생성자와 실제 효과는 별도 검증이 필요합니다.'
      : `현재 조건 분류 규칙과 일치하지 않음 (원본 도메인: ${sourceDomain}).`
  };
}

for (const [nodeId, keys] of Object.entries(pc.node || {})) {
  for (const key of keys) {
    if (!consumers.has(key)) consumers.set(key, []);
    consumers.get(key).push(nodeId);
  }
}
const conditionUsage = Object.entries(pc.kind || {}).map(([key, kind]) => ({
  id: `condition:${key}`,
  key,
  classification: kind,
  ...classifyCondition(key, kind),
  consumer_node_ids: consumers.get(key) || [],
  provider_mapping_status: 'not_started',
  analysis_status: 'not_started',
  source_refs: [
    sourceRef('../data.json', '/0/PC/kind', key),
    sourceRef('../data.json', '/0/PC/node', key)
  ]
}));
// 패시브는 안 쓰고 장비·주얼·룬·호신부 문구에만 나오는 조건도 목록에 넣는다 (pob-mods/mod-conds.json)
const itemConditionKeys = new Set([
  ...Object.values(modConds.lines).flatMap(x => [...(x.pu || []), ...(x.pm || [])]),
  // 문구 규칙(condtext)의 지대·약점 코드가 가리키는 조건
  'enemy:OnChilledGround', 'enemy:OnShockedGround', 'enemy:OnIgnitedGround', 'OnChilledGround', 'OnShockedGround', 'OnIgnitedGround',
  'EnemyHasOpenWeakness', 'OpenWeaknessEnemyPresence'
]);
const itemConditionKind = key => {
  const v = key.replace(/^enemy:/, '');
  if (/^(Using|DualWielding)/.test(v)) return 'gear';
  if (/(Skill|SkillTypes?|SupportGems)$/.test(v)) return 'skill';
  if (/Charge$/.test(v)) return 'charge';
  return 'other';
};
for (const key of [...itemConditionKeys].sort()) {
  if (pc.kind && pc.kind[key]) continue;
  const kind = itemConditionKind(key);
  conditionUsage.push({
    id: `condition:${key}`,
    key,
    classification: kind,
    ...classifyCondition(key, kind),
    consumer_node_ids: [],
    provider_mapping_status: 'not_started',
    analysis_status: 'not_started',
    source_refs: [sourceRef('../pob-mods/mod-conds.json', '/lines', key)]
  });
}

// 스킬 효과(pob-mods/skill-fx.json)를 이름으로 catalog에 붙인다: 만드는·걸 수도 있는·쓰는 조건, 돕는 역할, 키워드
const skillFx = read(path.join('pob-mods', 'skill-fx.json'));
const keywordDefs = read(path.join('pob-mods', 'keywords.json'));
// 게임 설명을 읽고 바로잡은 값(tools/pob/skill-fx-review.json)을 먼저 적용한다
for (const [name, rv] of Object.entries(JSON.parse(fs.readFileSync(path.join(__dirname, '../pob/skill-fx-review.json'), 'utf8')))) {
  if (name === '_') continue;
  const fx = skillFx[name];
  if (!fx || !rv.not.every(k => (fx.m || []).includes(k))) throw new Error(`스킬 검수표가 자료와 안 맞음: ${name}`);
  fx.m = fx.m.filter(k => !rv.not.includes(k));
  fx.u = [...new Set([...(fx.u || []), ...rv.u])];
}
const fxKey = s => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
const FX_ALIAS = { skeletalwarriorminion: 'skeletalwarrior', composerequiem: 'requiem', spiritsofngamahu: 'spiritofngamahu' };
const catalogByFxKey = new Map(catalog.filter(x => x.kind !== 'support_gem').map(x => [fxKey(x.name.en), x]));
const skillFxUnmatched = [];
for (const [name, fx] of Object.entries(skillFx)) {
  const row = catalogByFxKey.get(FX_ALIAS[fxKey(name)] || fxKey(name));
  if (!row) { skillFxUnmatched.push(name); continue; }
  row.skill_effects = {
    makes: fx.m || [],
    may_make: fx.p || [],
    uses: fx.u || [],
    helps: (fx.h || []).map(([role, targets]) => ({ role, targets })),
    keyword_ids: fx.kw || [],
    status: 'candidate'
  };
}
skillFxUnmatched.sort();

// 보조젬 효과(pob-mods/support-fx.json)를 support_gem에 붙인다. 효과는 끼운 스킬에만 적용된다
const supportFx = read(path.join('pob-mods', 'support-fx.json'));
const supportRows = catalog.filter(x => x.kind === 'support_gem');
const supportById = new Map(supportRows.map(x => [x.id, x]));
const supportByName = new Map(supportRows.map(x => [fxKey(x.name.en), x]));
const supportFxUnmatched = [];
for (const [name, fx] of Object.entries(supportFx)) {
  const row = supportById.get(fx.id) || supportByName.get(fxKey(name));
  if (!row) { supportFxUnmatched.push(name); continue; }
  row.support_effects = {
    supports: fx.to,
    excludes: fx.not || [],
    ignore_sub_types: !!fx.im,
    uses_all: !!fx.all,
    makes: [...(fx.m || [])].sort(),
    uses: [...(fx.u || [])].sort(),
    blocks: [...(fx.n || [])].sort(),
    keyword_ids: fx.kw || [],
    applies_to: 'supported_skill',
    status: 'candidate'
  };
}
supportFxUnmatched.sort();

// 스킬 유형: own은 스킬 자신, sub는 그 스킬이 부르는 것(소환수, 토템, 발동 타격)의 유형. 보조젬 판정이 쓴다
for (const g of core.G) {
  const row = catalog.find(x => (x.kind === 'active_skill_gem' || x.kind === 'spirit_gem') && x.name.en === g.n);
  if (!row) throw new Error(`catalog에 없는 스킬: ${g.n}`);
  row.skill_types = { own: g.st, sub: g.mt || [] };
}

// 조건마다 만드는 쪽을 잇는다: 스킬·보조젬의 조건 이름 → PoB 조건 키
const COND_KEYS = {
  bleed: ['enemy:Bleeding'], ignite: ['enemy:Ignited', 'enemy:Burning', 'IgnitedEnemyRecently'], shock: ['enemy:Shocked', 'ShockedEnemyRecently'],
  chill: ['enemy:Chilled', 'ChilledEnemyRecently'], freeze: ['enemy:Frozen', 'enemy:Immobilised'], electrocute: ['enemy:Electrocuted', 'enemy:Immobilised'],
  hstun: ['enemy:HeavyStunned', 'enemy:Stunned', 'StunnedEnemyRecently', 'enemy:Immobilised'], pin: ['enemy:Pinned', 'PinnedEnemyRecently', 'enemy:Immobilised'],
  daze: ['enemy:Dazed'], poison: ['enemy:Poisoned', 'PoisonAppliedRecently'], blind: ['enemy:Blinded'], maim: ['enemy:Maimed'], hinder: ['enemy:Hindered'],
  armbreak: ['enemy:ArmourFullyBroken', 'ArmourFullyBroken'], exposure: ['enemy:HasExposure'], curse: ['enemy:Cursed'], mark: ['enemy:Marked', 'CastMarkRecently'],
  parried: ['ParriedRecently'], endurance: ['RemovableEnduranceCharge'], frenzy: ['RemovableFrenzyCharge'], power: ['RemovablePowerCharge', 'GainedPowerChargeRecently'],
  rage: ['Rage', 'RageEffect'], combo: ['ComboStacks'], shapeshift: ['Shapeshifted', 'ShapeshiftToAnimal'], totem: ['HaveTotem', 'SummonedTotemRecently'],
  warcry: ['WarcryUsedRecently'], channel: ['Channelling'], companion: ['CompanionInPresence'], banner: ['BannerPlanted'], empower: ['Empowered'],
  gr_chill: ['enemy:OnChilledGround'], gr_shock: ['enemy:OnShockedGround'], gr_ignite: ['enemy:OnIgnitedGround'],
  sgr_chill: ['OnChilledGround'], sgr_shock: ['OnShockedGround'], sgr_ignite: ['OnIgnitedGround'],
  weakness: ['EnemyHasOpenWeakness', 'OpenWeaknessEnemyPresence']
};
// 소모해서 생기는 조건
const COND_KEYS_FROM_USE = { corpse: ['ConsumedCorpseRecently'], inf_fire: ['InfusionConsumedRecently'], inf_cold: ['InfusionConsumedRecently'], inf_light: ['InfusionConsumedRecently'], glory: ['UsedGlorySkillInPast20Sec'] };
const conditionByKey = new Map(conditionUsage.map(x => [x.key, x]));
// 장비·주얼·룬·호신부 문구의 조건(pob-mods/mod-conds.json, PoB ModParser 해석 + condtext 규칙)
const conditionEffects = rec => {
  if (!rec) return null;
  const makes = [...new Set([...(rec.pm || []), ...(rec.m || []).flatMap(c => COND_KEYS[c] || [])])].sort();
  const uses = [...new Set(rec.pu || [])].sort();
  if (!makes.length && !uses.length && !(rec.m || []).length && !(rec.u || []).length) return null;
  return { makes, uses, enemy_states_made: rec.m || [], enemy_states_used: rec.u || [], status: 'candidate' };
};
const lineConditionEffects = line => conditionEffects(modConds.lines[line]);
for (const row of equipmentSources) {
  const fx = conditionEffects(modConds.sources[`unique:${row.name.en}`]);
  if (fx) row.condition_effects = fx;
}
for (const row of gearEffects) {
  const fx = lineConditionEffects(row.raw_text.en);
  if (fx) row.condition_effects = fx;
}
for (const row of passiveNodes) {
  const merged = {};
  for (const nid of row.node_ids) {
    const rec = modConds.sources[`passive:${nid}`];
    if (!rec) continue;
    for (const k of ['pu', 'pm', 'm', 'u']) for (const v of rec[k] || []) (merged[k] = merged[k] || new Set()).add(v);
  }
  // 어둠을 만들어 주는 노드 (최대치만 늘리는 노드는 만드는 것이 아님)
  if ((row.stats || []).some(t => /(?:Regenerate|[Gg]ain|[Gg]rants?) [^.]*\[?Darkness\b/.test(t))) (merged.m = merged.m || new Set()).add('darkness');
  const fx = conditionEffects(Object.fromEntries(Object.entries(merged).map(([k, v]) => [k, [...v].sort()])));
  if (fx) row.condition_effects = fx;
}
for (const row of affixSources) {
  if (row.group !== 'G' && row.group !== 'I') continue;
  const fx = conditionEffects(modConds.sources[row.group === 'G' ? `affix:G:${row.raw[0]}` : `affix:I:${row.key}`]);
  if (fx) row.condition_effects = fx;
}
// 희귀 주얼 옵션, 룬·영혼 핵, 호신부·플라스크(기본 유형·옵션·와일드우드 강화)
const CHARM_EVENTS = [
  [/become Frozen/, 'Frozen'], [/start Bleeding/, 'Bleeding'], [/become Poisoned/, 'Poisoned'], [/become Ignited/, 'Ignited'],
  [/become Shocked/, 'Shocked'], [/become Stunned/, 'Stunned'], [/affected by a Slow/, 'Slowed'], [/become Cursed/, 'Cursed'],
  [/kill a Rare or Unique/, 'KilledRareOrUnique'], [/take (\w+) damage from a Hit/, m => `HitBy${m[1]}`]
];
const charmEvent = text => {
  for (const [re, ev] of CHARM_EVENTS) {
    const m = String(text || '').match(re);
    if (m) return typeof ev === 'function' ? ev(m) : ev;
  }
  return null;
};
const playerSources = [];
const pushPlayer = (row, condKey, lines) => {
  playerSources.push({
    ...row,
    text: lines,
    ...classifyImpact(lines),
    condition_effects: conditionEffects(modConds.sources[condKey]),
    analysis_status: 'not_started'
  });
};
const jewelGroup = { M: 'jewel_affix', H: 'jewel_affix_greater', X: 'jewel_radius_affix' };
for (const g of ['M', 'H', 'X']) {
  jewelData[g].forEach((r, i) => pushPlayer({
    id: `player-source:jewel:${g}:${r[3]}:${i}`, source_kind: jewelGroup[g], name: r[3], name_ko: null, slot: 'jewel',
    affix_type: r[0] === 'P' ? 'prefix' : r[0] === 'S' ? 'suffix' : String(r[0]), level: null, values: {},
    source_ref: sourceRef('../jewel.json', `/${g}`, r[3], { index: i })
  }, `jewel:${g}:${r[3]}`, r[1]));
}
for (const [name, nameKo, slots] of runeData) {
  for (const sl of slots) pushPlayer({
    id: `player-source:rune:${hash([name, sl[0]])}`, source_kind: String(sl[3]).replace(/([a-z])([A-Z])/g, '$1_$2').toLowerCase(), name, name_ko: nameKo || null,
    slot: sl[0], affix_type: null, level: typeof sl[2] === 'number' ? sl[2] : null, values: {},
    source_ref: sourceRef('../runes.json', '/', name, { field: sl[0] })
  }, `rune:${name}:${sl[0]}`, sl[1]);
}
for (const b of flaskCharm.bases) {
  const charm = b.type === 'Charm';
  const lines = charm ? [...b.buff] : (b.implicit ? [b.implicit] : []);
  pushPlayer({
    id: `player-source:${charm ? 'charm' : 'flask'}:${b.name}`, source_kind: charm ? 'charm_base' : 'flask_base', name: b.name, name_ko: null,
    slot: charm ? 'charm' : 'flask', affix_type: null, level: b.level,
    values: Object.fromEntries(Object.entries({ duration: b.duration, charges_used: b.charges_used, charges_max: b.charges_max, life: b.life, mana: b.mana }).filter(([, v]) => typeof v === 'number')),
    ...(charm ? { trigger_text: b.trigger, trigger_event: charmEvent(b.trigger) } : { sub_type: b.sub_type }),
    source_ref: sourceRef('../pob-mods/flask-charm.json', '/bases', b.id)
  }, `${charm ? 'charm' : 'flask'}:${b.name}`, lines);
}
for (const [pool, list] of [['charm', flaskCharm.charm_mods], ['flask', flaskCharm.flask_mods]]) {
  for (const m of list) pushPlayer({
    id: `player-source:${pool}_mod:${m.id}`, source_kind: `${pool}_mod`, name: m.affix || m.id, name_ko: null, slot: pool,
    affix_type: m.affix_type, level: m.level, values: {}, group: m.group,
    source_ref: sourceRef(`../pob-mods/flask-charm.json`, `/${pool}_mods`, m.id)
  }, `${pool}_mod:${m.id}`, m.text);
}
for (const sh of shrineData.shrines) pushPlayer({
  id: `player-source:shrine:${sh.name}`, source_kind: 'shrine', name: sh.name, name_ko: null, slot: 'shrine', affix_type: null, level: null,
  values: { duration: sh.duration, ...(shrineData.long_duration_variants[sh.name] ? { long_duration: shrineData.long_duration_variants[sh.name] } : {}) },
  group: sh.pool, source_ref: sourceRef('../../tools/mechanics/shrines.json', '/shrines', sh.name)
}, `shrine:${sh.name}`, sh.text.length ? sh.text : [sh.description]);
for (const [name, lines] of Object.entries(flaskCharm.charm_empowerments)) pushPlayer({
  id: `player-source:charm_empowerment:${name}`, source_kind: 'charm_empowerment', name, name_ko: null, slot: 'charm',
  affix_type: null, level: null, values: {}, source_ref: sourceRef('../pob-mods/flask-charm.json', '/charm_empowerments', name)
}, `charm_empowerment:${name}`, lines);
const addProvider = (keys, via, id) => {
  for (const key of keys || []) {
    const row = conditionByKey.get(key);
    if (!row) continue;
    row.provider_ids = row.provider_ids || { makes: [], may_make: [], consumes: [] };
    if (!row.provider_ids[via].includes(id)) row.provider_ids[via].push(id);
  }
};
for (const row of catalog) {
  const fx = row.skill_effects || row.support_effects;
  if (!fx) continue;
  for (const c of fx.makes) addProvider(COND_KEYS[c], 'makes', row.id);
  for (const c of fx.may_make || []) addProvider(COND_KEYS[c], 'may_make', row.id);
  for (const c of fx.uses) addProvider(COND_KEYS_FROM_USE[c], 'consumes', row.id);
}
const addItemLinks = (fx, id) => {
  if (!fx) return;
  addProvider(fx.makes, 'makes', id);
  for (const key of [...fx.uses, ...fx.enemy_states_used.flatMap(c => COND_KEYS[c] || [])]) {
    const row = conditionByKey.get(key);
    if (!row) continue;
    row.item_consumer_ids = row.item_consumer_ids || [];
    if (!row.item_consumer_ids.includes(id)) row.item_consumer_ids.push(id);
  }
};
for (const row of equipmentSources) addItemLinks(row.condition_effects, row.id);
for (const row of affixSources) addItemLinks(row.condition_effects, row.id);
for (const row of playerSources) addItemLinks(row.condition_effects, row.id);
for (const row of passiveNodes) {
  if (!row.condition_effects) continue;
  addProvider(row.condition_effects.makes, 'makes', row.id);
  // PoB가 못 읽은 줄에서 문구 규칙으로 찾은 '쓰는 조건'도 패시브 사용 목록에 더한다
  const fx = row.condition_effects;
  for (const key of [...fx.uses, ...fx.enemy_states_used.flatMap(c => COND_KEYS[c] || [])]) {
    const cond = conditionByKey.get(key);
    if (!cond) continue;
    for (const nid of row.node_ids) if (!cond.consumer_node_ids.includes(nid)) cond.consumer_node_ids.push(nid);
  }
}
for (const row of conditionUsage) {
  if (row.item_consumer_ids) row.item_consumer_ids.sort();
  if (!row.provider_ids) continue;
  for (const v of Object.values(row.provider_ids)) v.sort();
  row.provider_mapping_status = 'partial';
}
catalog.sort((a, b) => a.kind.localeCompare(b.kind) || a.id.localeCompare(b.id));
equipmentSources.sort((a, b) => a.id.localeCompare(b.id));
gearEffects.sort((a, b) => a.id.localeCompare(b.id));
affixSources.sort((a, b) => a.id.localeCompare(b.id));
grantedSkillLinks.sort((a, b) => a.id.localeCompare(b.id));
tooltipLines.sort((a, b) => a.entity_id.localeCompare(b.entity_id) || a.id.localeCompare(b.id));
const terms = [...termMap.values()]
  .map(t => {
    t.ko_names.sort();
    t.skill_ids.sort();
    t.support_ids.sort();
    t.related_entity_ids.sort();
    t.source_refs.sort((a, b) => a.record_id.localeCompare(b.record_id) || a.ordinal - b.ordinal);
    return t;
  })
  .sort((a, b) => (a.canonical_name.en || a.canonical_name.ko).localeCompare(b.canonical_name.en || b.canonical_name.ko));
// 툴팁 태그 용어를 게임 키워드 정의(pob-mods/keywords.json)와 이름으로 잇는다
const keywordByName = new Map();
for (const [id, k] of Object.entries(keywordDefs)) {
  for (const n of [id, k.en, k.en.replace(/s$/, ''), k.ko]) if (n && !keywordByName.has(fxKey(n) || n)) keywordByName.set(fxKey(n) || n, id);
}
const TERM_ALIAS = { chaining: 'Chain', channelling: 'Channelling', shapeshift: 'Shapeshift', duration: 'DurationSkill', bone: 'BoneSkill', repeatable: 'Repeat' };
for (const t of terms) {
  const en = t.canonical_name.en || '';
  const id = TERM_ALIAS[fxKey(en)] || keywordByName.get(fxKey(en)) || keywordByName.get(t.canonical_name.ko || '');
  if (!id) continue;
  t.keyword = { id, name: { en: keywordDefs[id].en, ko: keywordDefs[id].ko }, definition_en: keywordDefs[id].def };
  t.definition_status = 'in_progress';
}
const relations = [...tagLinks.values()].sort((a, b) => a.from.localeCompare(b.from) || a.to.localeCompare(b.to));
conditionUsage.sort((a, b) => a.key.localeCompare(b.key));
const dataPoolIssues = catalog.flatMap(row => {
  if (row.tooltip_status !== 'missing') return [];
  return [{
    id: `issue:${hash([row.id, 'tooltip_missing'])}`,
    entity_id: row.id,
    issue_type: 'tooltip_missing',
    status: 'unresolved',
    detail: '현재 로컬 스킬 자료에서 한국어·영어 툴팁을 찾지 못했습니다.',
    source_refs: row.source_refs
  }];
});

const ids = new Set();
for (const row of catalog) {
  if (!row.id || ids.has(row.id)) throw new Error(`Missing or duplicate catalog ID: ${row.id}`);
  ids.add(row.id);
}
if (equipmentSources.length !== core.U.length) throw new Error('Equipment catalog does not cover every unique item.');
const equipmentIds = new Set(equipmentSources.map(x => x.id));
if (equipmentIds.size !== equipmentSources.length) throw new Error('Equipment catalog contains duplicate IDs.');
if (gearEffects.some(x => !equipmentIds.has(x.source_item_id))) throw new Error('Gear effect references an unknown equipment source.');
if (grantedSkillLinks.some(x => x.catalog_id && !ids.has(x.catalog_id))) throw new Error('Granted skill references an unknown catalog entry.');
const termIds = new Set(terms.map(x => x.id));
for (const relation of relations) {
  if (!ids.has(relation.from)) throw new Error(`Unknown tag source: ${relation.from}`);
  if (!termIds.has(relation.to)) throw new Error(`Unknown tag target: ${relation.to}`);
}
for (const term of terms) {
  if ([...term.skill_ids, ...term.support_ids, ...term.related_entity_ids].some(id => !ids.has(id))) throw new Error(`Unknown entity in term ${term.id}`);
}
for (const line of tooltipLines) {
  if (!ids.has(line.entity_id)) throw new Error(`Unknown tooltip owner: ${line.entity_id}`);
  if (!line.source_refs.length) throw new Error(`Tooltip line without a source: ${line.id}`);
}

fs.mkdirSync(OUT, { recursive: true });
const writeJson = (name, value) => fs.writeFileSync(path.join(OUT, name), `${JSON.stringify(value, null, 2)}\n`);
const writeJsonl = (name, rows) => fs.writeFileSync(path.join(OUT, name), rows.length ? `${rows.map(x => JSON.stringify(x)).join('\n')}\n` : '');
const sourceRefSchema = {
  type: 'object',
  required: ['file', 'collection', 'record_id'],
  properties: {
    file: { type: 'string' },
    collection: { type: 'string' },
    record_id: { type: 'string' },
    field: { type: 'string' },
    ordinal: { type: 'integer', minimum: 0 },
    index: { type: 'integer', minimum: 0 }
  },
  additionalProperties: false
};
const conditionEffectsSchema = {
  type: 'object',
  required: ['makes', 'uses', 'enemy_states_made', 'enemy_states_used', 'status'],
  properties: {
    makes: { type: 'array', items: { type: 'string' }, uniqueItems: true },
    uses: { type: 'array', items: { type: 'string' }, uniqueItems: true },
    enemy_states_made: { type: 'array', items: { type: 'string' }, uniqueItems: true },
    enemy_states_used: { type: 'array', items: { type: 'string' }, uniqueItems: true },
    status: { const: 'candidate' }
  },
  additionalProperties: false
};
const localeTextSchema = {
  type: 'object',
  required: ['en', 'ko'],
  properties: {
    en: { type: ['string', 'null'] },
    ko: { type: ['string', 'null'] }
  },
  additionalProperties: false
};
const impactSubcategoriesSchema = {
  type: 'object',
  properties: Object.fromEntries(impactTaxonomy.map(category => [
    category.id,
    { type: 'array', uniqueItems: true, items: { enum: category.subcategories.map(x => x.id) } }
  ])),
  additionalProperties: false
};
const equipmentRestrictionsSchema = {
  type: 'object',
  required: ['status', 'source', 'required_weapon_text', 'required_weapon_types', 'requirement_texts', 'allowed_weapon_types_by_class'],
  properties: {
    status: { enum: ['weapon_dependent', 'weapon_independent', 'unavailable'] },
    source: { enum: ['core_weapon_requirement', 'engine_skill_compatibility', 'tooltip_requirement', 'not_available'] },
    required_weapon_text: { type: ['string', 'null'] },
    required_weapon_types: { type: 'array', items: { type: 'string' }, uniqueItems: true },
    requirement_texts: { type: 'array', items: { type: 'string' }, uniqueItems: true },
    allowed_weapon_types_by_class: {
      type: 'array',
      items: {
        type: 'object',
        required: ['class_name', 'weapon_types'],
        properties: {
          class_name: { type: 'string' },
          weapon_types: { type: 'array', items: { type: 'string' }, uniqueItems: true }
        },
        additionalProperties: false
      }
    }
  },
  additionalProperties: false
};
writeJson('schema.json', {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'mechanics-schema-v10',
  title: 'ExileSherpa mechanics JSONL record definitions',
  schema_version: 10,
  record_files: {
    'catalog.jsonl': 'Segmented skill sources with weapon compatibility, ascendancy ownership, and bilingual popup records. skill_effects (from pob-mods/skill-fx.json) lists the conditions a skill makes, may make, and uses, and how it helps other skills. support_effects (from pob-mods/support-fx.json) lists which skills a support gem can support and the conditions it makes, uses, or blocks for the supported skill.',
    'tooltip-lines.jsonl': 'Raw bilingual properties, descriptions, modifier lines, quality lines, extra text, and tooltip sections.',
    'term-candidates.jsonl': 'Underlined popup tags collected as candidate terms; where the name matches, the game keyword definition from pob-mods/keywords.json is linked (definition_status in_progress).',
    'tag-links.jsonl': 'Skill/support-to-tag links from popup data; these are not verified mechanic relationships.',
    'equipment-sources.jsonl': 'Unique item records with the original modifier IDs and item text.',
    'gear-effects.jsonl': 'Per-item unique modifier records with provisional text-rule impact categories.',
    'affix-sources.jsonl': 'Explicit and implicit modifier records with provisional categories, plus base tags and spawn weights.',
    'monster-modifiers.jsonl': 'Monster modifier summaries with source-listed numeric effects, grouped by effect form and target.',
    'monster-details.jsonl': 'PoE2DB monster and boss pages (src/data/input/poe2db): per-variant multipliers, resistances by rarity, sample-level stats, tags, areas, packs and skills with damage types, cooldowns and ailments. Values exclude map, buff and atlas bonuses.',
    'monster-mod-pool.jsonl': 'PoE2DB monster modifier table (monster_mod) and rare monster (Archnemesis) modifiers (rare_monster_mod).',
    'waystone-mods.jsonl': 'PoE2DB waystone and desecrated waystone modifiers by level and affix.',
    'world-areas.jsonl': 'PoB world areas (src/data/pob-mods/world-areas.json) by act or map with area level, PoB monster and boss names, and matched monster-details IDs (PoB names plus PoE2DB spawn areas).',
    'monster-rules.jsonl': 'Monster rarity stat tables, default monster stats, waystone tier area levels and player resistance penalty by area level.',
    'atlas-passives.jsonl': 'PoE2DB atlas passive tree for game patch 1.0 (src/data/input/poe2db/poe2db-atlas-tree-1.0.json): the core Atlas tree and the Abyss, Breach, Delirium, Expedition, Temple (Incursion) and Ritual trees, with node type, multiple-choice options and effect tags for map simulation (pack size, rare and magic monsters, shrines, monster modifiers, map boss, waystones, monster power) and the biome they are limited to.',
    'player-sources.jsonl': 'Player-side sources not covered by the item files: map shrine buffs (src/tools/mechanics/shrines.json), rare jewel affixes (src/data/jewel.json), runes, soul cores, idols and abyssal eyes per slot (src/data/runes.json), charm and flask bases, mods and charm empowerments (src/data/pob-mods/flask-charm.json). Each has provisional impact categories, PoB-parsed condition_effects (pob-mods/mod-conds.json) and, for charms, the trigger event.',
    'pinnacle-bosses.jsonl': 'Pinnacle boss fights (src/tools/mechanics/pinnacle-bosses.json): community-measured life where known, otherwise level-table life × boss life multiplier × a calibration factor from the measured bosses; phases with life thresholds and abilities summarized from community guides (no damage numbers).',
    'passive-nodes.jsonl': 'Local passive tree nodes; identical name, effect and behaviour are listed once with every source node ID, node type and provisional text-rule impact categories. Effects and game version are not independently validated.',
    'monster-bases.jsonl': 'PoE2DB monster table rows; percentage columns are source values, not calculated final monster stats.',
    'monster-levels.jsonl': 'PoE2DB monster level base-stat table; relationship to individual monsters is not yet validated.',
    'pob-spectres.jsonl': 'PoB spectre and tamed creature source rows; not necessarily wild monster stats.',
    'granted-skills.jsonl': 'Skill grant-source relations from the core skill catalog, including equipment labels and passive-node IDs.',
    'condition-usage.jsonl': 'PoB condition keys with candidate subject, signal, and subcategory labels plus passive-node consumers.',
    'data-pool-issues.jsonl': 'Unresolved local tooltip records; generated internal identities are tracked in manifest counts.'
  },
  record_schemas: {
    'catalog.jsonl': { $ref: '#/$defs/catalogRecord' },
    'tooltip-lines.jsonl': { $ref: '#/$defs/tooltipLine' },
    'term-candidates.jsonl': { $ref: '#/$defs/termCandidate' },
    'tag-links.jsonl': { $ref: '#/$defs/tagLink' },
    'equipment-sources.jsonl': { $ref: '#/$defs/equipmentSource' },
    'gear-effects.jsonl': { $ref: '#/$defs/gearEffect' },
    'affix-sources.jsonl': { $ref: '#/$defs/affixSource' },
    'monster-modifiers.jsonl': { $ref: '#/$defs/monsterModifier' },
    'monster-details.jsonl': { $ref: '#/$defs/monsterDetail' },
    'monster-mod-pool.jsonl': { $ref: '#/$defs/monsterModPool' },
    'waystone-mods.jsonl': { $ref: '#/$defs/waystoneMod' },
    'world-areas.jsonl': { $ref: '#/$defs/worldArea' },
    'monster-rules.jsonl': { $ref: '#/$defs/monsterRule' },
    'pinnacle-bosses.jsonl': { $ref: '#/$defs/pinnacleBoss' },
    'player-sources.jsonl': { $ref: '#/$defs/playerSource' },
    'atlas-passives.jsonl': { $ref: '#/$defs/atlasPassive' },
    'passive-nodes.jsonl': { $ref: '#/$defs/passiveNode' },
    'monster-bases.jsonl': { $ref: '#/$defs/monsterBase' },
    'monster-levels.jsonl': { $ref: '#/$defs/monsterLevel' },
    'pob-spectres.jsonl': { $ref: '#/$defs/pobSpectre' },
    'granted-skills.jsonl': { $ref: '#/$defs/grantedSkillLink' },
    'condition-usage.jsonl': { $ref: '#/$defs/conditionUsage' },
    'data-pool-issues.jsonl': { $ref: '#/$defs/dataPoolIssue' }
  },
  $defs: {
    sourceRef: sourceRefSchema,
    passiveNode: {
      type: 'object',
      required: ['id', 'source_key', 'name', 'stats', 'raw', 'analysis_status', 'source_refs', 'node_ids', 'node_count', 'node_type', 'classification_status', 'impact_categories', 'impact_subcategories', 'classification_rules', 'classification_note'],
      properties: {
        id: { type: 'string' }, source_key: { type: 'string' }, name: { type: 'string' }, name_ko: { type: 'string' }, ascendancy_name: { type: 'string' },
        node_type: { enum: ['attribute', 'keystone', 'notable', 'small', 'ascendancy', 'jewel_socket', 'mastery', 'start', 'no_effect'] },
        classification_status: { enum: ['candidate', 'unresolved', 'not_applicable'] },
        impact_categories: { type: 'array', items: { enum: ['dps', 'survival', 'utility', 'other'] }, uniqueItems: true },
        impact_subcategories: impactSubcategoriesSchema,
        classification_rules: { type: 'array', items: { type: 'string' }, uniqueItems: true },
        classification_note: { type: 'string' },
        stats: { type: 'array', items: { type: 'string' } }, raw: { type: 'object' },
        stats_ko: { type: 'array', items: { type: 'string' } },
        choices: { type: 'array', minItems: 1, items: { type: 'object' } },
        class_variants: { type: 'array', minItems: 1, items: { type: 'object' } },
        effects: {
          type: 'array',
          items: {
            type: 'object',
            required: ['source', 'text', 'parse_status', 'rules'],
            properties: {
              parse_status: { enum: ['parsed', 'authored', 'manual'] },
              source: { enum: ['base', 'choice', 'class_variant'] },
              rules: { type: 'array', items: { type: 'object', required: ['type'] } }
            }
          }
        },
        analysis_status: { const: 'not_started' },
        source_refs: { type: 'array', minItems: 1, items: { $ref: '#/$defs/sourceRef' } },
        attribute_value: { type: 'integer' },
        attribute_tier: { enum: ['basic', 'low', 'mid', 'high'] },
        node_ids: { type: 'array', minItems: 1, items: { type: 'string' } },
        condition_effects: conditionEffectsSchema,
        node_count: { type: 'integer', minimum: 1 }
      },
      additionalProperties: false
    },
    monsterBase: {
      type: 'object',
      required: ['id', 'name', 'source_url', 'damage_percent', 'life_percent', 'spectre_listed'],
      properties: {
        id: { type: 'string' }, name: { type: 'string' }, source_url: { type: 'string' },
        damage_percent: { type: 'number' }, life_percent: { type: 'number' }, spectre_listed: { type: 'boolean' }
      },
      additionalProperties: false
    },
    monsterDetail: {
      type: 'object',
      required: ['id', 'name', 'kind', 'source_url', 'header', 'variants'],
      properties: {
        id: { type: 'string' }, name: { type: 'string' }, kind: { enum: ['monster', 'boss', 'pinnacle_boss'] },
        source_url: { type: 'string' }, header: { type: 'array', items: { type: 'string' } },
        variants: {
          type: 'array',
          items: {
            type: 'object',
            required: ['variant_id', 'multipliers', 'resistances', 'sample_level', 'skills', 'tags', 'areas'],
            properties: {
              variant_id: { type: 'string' }, tab: { type: 'string' }, type: { type: ['string', 'null'] }, metadata: { type: ['string', 'null'] },
              spectre_override: { type: ['string', 'null'] }, tags: { type: 'array', items: { type: 'string' } },
              areas: { type: 'array', items: { type: 'string' } }, packs: { type: ['string', 'null'] },
              multipliers: { type: 'object' }, resistances: { type: ['object', 'null'] }, sample_level: { type: ['object', 'null'] },
              skills: { type: 'array', items: { type: 'object', required: ['id', 'tags', 'damage', 'effects', 'stats', 'ailments'] } },
              ai_stats: { type: 'object', additionalProperties: { type: 'number' } }
            },
            additionalProperties: false
          }
        }
      },
      additionalProperties: false
    },
    monsterModPool: {
      type: 'object',
      required: ['id', 'record_type', 'source_type', 'level', 'name', 'text'],
      properties: {
        id: { type: 'string' }, record_type: { enum: ['monster_mod', 'rare_monster_mod'] }, source_type: { type: 'string' },
        level: { type: ['integer', 'null'] }, name: { type: 'string' }, text: { type: 'array', items: { type: 'string' } }
      },
      additionalProperties: false
    },
    waystoneMod: {
      type: 'object',
      required: ['id', 'pool', 'level', 'affix', 'text'],
      properties: {
        id: { type: 'string' }, pool: { enum: ['waystone', 'desecrated'] }, level: { type: ['integer', 'null'] },
        affix: { enum: ['prefix', 'suffix'] }, text: { type: 'array', items: { type: 'string' } }
      },
      additionalProperties: false
    },
    worldArea: {
      type: 'object',
      required: ['id', 'name', 'base_name', 'stage', 'act', 'level', 'is_map', 'tags', 'pob_monsters', 'pob_bosses', 'monster_ids', 'unmatched_names'],
      properties: {
        id: { type: 'string' }, name: { type: 'string' }, base_name: { type: 'string' },
        stage: { enum: ['act1', 'act2', 'act3', 'act4', 'act5', 'act6', 'map', 'endgame'] },
        act: { type: 'integer' }, level: { type: 'integer' }, is_map: { type: 'boolean' },
        tags: { type: 'array', items: { type: 'string' } }, pob_monsters: { type: 'array', items: { type: 'string' } },
        pob_bosses: { type: 'array', items: { type: 'string' } }, monster_ids: { type: 'array', items: { type: 'string' } },
        unmatched_names: { type: 'array', items: { type: 'string' } }
      },
      additionalProperties: false
    },
    atlasPassive: {
      type: 'object',
      required: ['id', 'node_key', 'name', 'tree', 'tier', 'node_type', 'multiple_choice', 'icon', 'text', 'choices', 'effect_tags', 'biome'],
      properties: {
        id: { type: 'string' }, node_key: { type: 'string' }, name: { type: 'string' },
        tree: { enum: ['atlas', 'abyss', 'breach', 'delirium', 'expedition', 'temple', 'ritual'] }, tier: { enum: ['red', 'white', 'yellow', null] },
        node_type: { enum: ['start', 'small', 'notable', 'keystone'] }, multiple_choice: { type: 'boolean' },
        icon: { type: ['string', 'null'] }, text: { type: 'array', items: { type: 'string' } },
        choices: { type: 'array', items: { type: 'array', items: { type: 'string' } } },
        effect_tags: { type: 'array', items: { enum: ['shrine', 'rare_monsters', 'magic_monsters', 'pack_size', 'monster_modifiers', 'map_boss', 'waystone', 'monster_power'] }, uniqueItems: true },
        biome: { enum: ['forest', 'swamp', 'mountain', 'grass', 'water', 'desert', 'city', null] }
      },
      additionalProperties: false
    },
    playerSource: {
      type: 'object',
      required: ['id', 'source_kind', 'name', 'name_ko', 'slot', 'affix_type', 'level', 'values', 'text', 'classification_status', 'impact_categories', 'impact_subcategories', 'classification_rules', 'classification_note', 'condition_effects', 'analysis_status', 'source_ref'],
      properties: {
        id: { type: 'string' },
        source_kind: { enum: ['jewel_affix', 'jewel_affix_greater', 'jewel_radius_affix', 'rune', 'soul_core', 'idol', 'abyssal_eye', 'congealed_mist', 'charm_base', 'flask_base', 'charm_mod', 'flask_mod', 'charm_empowerment', 'shrine'] },
        name: { type: 'string' }, name_ko: { type: ['string', 'null'] }, slot: { type: 'string' },
        affix_type: { type: ['string', 'null'] }, level: { type: ['integer', 'null'] }, group: { type: 'string' }, sub_type: { type: ['string', 'null'] },
        values: { type: 'object', additionalProperties: { type: 'number' } },
        trigger_text: { type: 'string' }, trigger_event: { type: ['string', 'null'] },
        text: { type: 'array', items: { type: 'string' } },
        classification_status: { enum: ['candidate', 'unresolved', 'not_applicable'] },
        impact_categories: { type: 'array', items: { enum: ['dps', 'survival', 'utility', 'other'] }, uniqueItems: true },
        impact_subcategories: impactSubcategoriesSchema,
        classification_rules: { type: 'array', items: { type: 'string' }, uniqueItems: true },
        classification_note: { type: 'string' },
        condition_effects: { anyOf: [conditionEffectsSchema, { type: 'null' }] },
        analysis_status: { const: 'not_started' },
        source_ref: { $ref: '#/$defs/sourceRef' }
      },
      additionalProperties: false
    },
    pinnacleBoss: {
      type: 'object',
      required: ['id', 'name', 'monster_id', 'levels', 'life_multiplier', 'life_known', 'life_estimate', 'life_basis', 'life_note', 'phases', 'sources'],
      properties: {
        id: { type: 'string' }, name: { type: 'string' }, monster_id: { type: 'string' },
        levels: { type: 'object', additionalProperties: { type: 'integer' } }, life_multiplier: { type: 'number' },
        life_known: { type: 'array', items: { type: 'object', required: ['label', 'life'] } },
        life_estimate: { type: 'integer' }, life_basis: { enum: ['known', 'estimated'] }, life_note: { type: ['string', 'null'] },
        phases: { type: 'array', items: { type: 'object', required: ['phase', 'trigger', 'abilities'] } },
        sources: { type: 'array', items: { type: 'string' } }
      },
      additionalProperties: false
    },
    monsterRule: {
      type: 'object',
      required: ['id', 'rule_type', 'key', 'values'],
      properties: {
        id: { type: 'string' }, rule_type: { enum: ['rarity_stats', 'default_stats', 'waystone_tier', 'player_resist_penalty'] },
        key: { type: 'string' }, values: { type: 'object', additionalProperties: { type: 'number' } }
      },
      additionalProperties: false
    },
    monsterLevel: {
      type: 'object',
      required: ['id', 'level', 'damage', 'evasion', 'accuracy', 'life', 'armour', 'experience', 'minion_life', 'minion_damage'],
      properties: {
        id: { type: 'string' }, level: { type: 'integer' }, damage: { type: 'number' }, evasion: { type: 'number' },
        accuracy: { type: 'number' }, life: { type: 'number' }, armour: { type: 'number' }, experience: { type: 'number' },
        minion_life: { type: 'number' }, minion_damage: { type: 'number' }
      },
      additionalProperties: false
    },
    pobSpectre: {
      type: 'object',
      required: ['id', 'metadata_id', 'name', 'numeric', 'skill_ids', 'monster_tags', 'spawn_locations'],
      properties: {
        id: { type: 'string' }, metadata_id: { type: 'string' }, name: { type: 'string' },
        numeric: { type: 'object', additionalProperties: { type: 'number' } },
        skill_ids: { type: ['array', 'null'], items: { type: 'string' } },
        monster_tags: { type: ['array', 'null'], items: { type: 'string' } },
        spawn_locations: { type: ['array', 'null'], items: { type: 'string' } }
      },
      additionalProperties: false
    },
    ascendancySource: {
      type: 'object',
      required: ['node_id', 'tree_node_id', 'node_name', 'class_name', 'ascendancy_id', 'ascendancy_name', 'source_kind'],
      properties: {
        node_id: { type: ['integer', 'null'] },
        tree_node_id: { type: ['string', 'null'] },
        node_name: { type: ['string', 'null'] },
        class_name: { type: ['string', 'null'] },
        ascendancy_id: { type: ['string', 'null'] },
        ascendancy_name: { type: ['string', 'null'] },
        source_kind: { enum: ['ascendancy', 'passive'] }
      },
      additionalProperties: false
    },
    catalogRecord: {
      type: 'object',
      required: ['id', 'kind', 'name', 'identity_status', 'lifecycle_status', 'analysis_status', 'tooltip_status', 'source_refs'],
      properties: {
        id: { type: 'string', minLength: 1 },
        kind: { enum: ['active_skill_gem', 'support_gem', 'spirit_gem', 'unique_item_granted_skill', 'ascendancy_or_passive_skill', 'base_equipment_skill', 'weapon_base_skill', 'rune_ward_skill', 'granted_skill'] },
        name: { type: 'object', required: ['en', 'ko'], properties: { en: { type: 'string' }, ko: { type: ['string', 'null'] } }, additionalProperties: false },
        equipment_restrictions: equipmentRestrictionsSchema,
        gem_category_basis: { enum: ['skill_gem_catalog', 'support_gem_catalog', 'spirit_reservation_cost'] },
        spirit_reservation_cost: { type: ['number', 'null'], minimum: 0 },
        identity_status: { enum: ['poe2_metadata', 'generated_from_name', 'popup_name_key'] },
        lifecycle_status: { enum: ['unclassified', 'live', 'removed', 'unimplemented', 'unknown'] },
        analysis_status: { enum: ['not_started', 'in_progress', 'verified', 'unresolved'] },
        tooltip_status: { enum: ['present', 'partial', 'missing', 'external'] },
        external_tooltip_url: { type: 'string', format: 'uri' },
        source_category: { enum: ['u', 'a', 'b', 'w', 'r', null] },
        ascendancy_sources: { type: 'array', items: { $ref: '#/$defs/ascendancySource' }, uniqueItems: true },
        source_labels: { $ref: '#/$defs/localeText' },
        source_item_ids: { type: 'array', items: { type: 'string' }, uniqueItems: true },
        source_node_ids: { type: 'array', items: { type: 'integer' }, uniqueItems: true },
        source_mapping_status: { enum: ['candidate', 'partial', 'unmapped', 'node_linked', 'category_linked', 'not_provided'] },
        support_effects: {
          type: 'object',
          required: ['supports', 'excludes', 'makes', 'uses', 'blocks', 'keyword_ids', 'applies_to', 'status'],
          properties: {
            supports: { type: 'string' },
            excludes: { type: 'array', items: { type: 'string' }, description: 'PoB 후위식. 순서가 뜻을 정한다' },
            ignore_sub_types: { type: 'boolean' },
            uses_all: { type: 'boolean', description: 'true면 uses가 모두 있어야 효과가 남, false면 하나라도' },
            makes: { type: 'array', items: { type: 'string' }, uniqueItems: true },
            uses: { type: 'array', items: { type: 'string' }, uniqueItems: true },
            blocks: { type: 'array', items: { type: 'string' }, uniqueItems: true },
            keyword_ids: { type: 'array', items: { type: 'string' }, uniqueItems: true },
            applies_to: { const: 'supported_skill' },
            status: { enum: ['candidate', 'verified'] }
          },
          additionalProperties: false
        },
        skill_effects: {
          type: 'object',
          required: ['makes', 'may_make', 'uses', 'helps', 'keyword_ids', 'status'],
          properties: {
            makes: { type: 'array', items: { type: 'string' }, uniqueItems: true },
            may_make: { type: 'array', items: { type: 'string' }, uniqueItems: true },
            uses: { type: 'array', items: { type: 'string' }, uniqueItems: true },
            helps: { type: 'array', items: { type: 'object', required: ['role', 'targets'], properties: { role: { enum: ['buff', 'emp', 'trig', 'weak'] }, targets: { type: 'string' } }, additionalProperties: false } },
            keyword_ids: { type: 'array', items: { type: 'string' }, uniqueItems: true },
            status: { enum: ['candidate', 'verified'] }
          },
          additionalProperties: false
        },
        source_refs: { type: 'array', minItems: 1, items: { $ref: '#/$defs/sourceRef' } }
      },
      additionalProperties: false
    },
    tooltipLine: {
      type: 'object',
      required: ['id', 'entity_id', 'section_id', 'section_title', 'field', 'ordinal', 'label', 'text', 'analysis_status', 'source_refs'],
      properties: {
        id: { type: 'string' },
        entity_id: { type: 'string' },
        section_id: { type: 'string' },
        section_title: { oneOf: [{ type: 'null' }, { type: 'object', required: ['en', 'ko'], properties: { en: { type: ['string', 'null'] }, ko: { type: ['string', 'null'] } }, additionalProperties: false }] },
        field: { enum: ['property', 'd', 'm', 'q', 'x', 'section_title'] },
        ordinal: { type: 'integer', minimum: 0 },
        label: { $ref: '#/$defs/localeText' },
        text: { $ref: '#/$defs/localeText' },
        analysis_status: { enum: ['not_started', 'in_progress', 'verified', 'unresolved'] },
        source_refs: { type: 'array', minItems: 1, items: { $ref: '#/$defs/sourceRef' } }
      },
      additionalProperties: false
    },
    termCandidate: {
      type: 'object',
      required: ['id', 'canonical_name', 'ko_names', 'skill_ids', 'support_ids', 'related_entity_ids', 'definition_status', 'analysis_status', 'source_refs'],
      properties: {
        id: { type: 'string' },
        canonical_name: { $ref: '#/$defs/localeText' },
        ko_names: { type: 'array', items: { type: 'string' }, uniqueItems: true },
        skill_ids: { type: 'array', items: { type: 'string' }, uniqueItems: true },
        support_ids: { type: 'array', items: { type: 'string' }, uniqueItems: true },
        related_entity_ids: { type: 'array', items: { type: 'string' }, uniqueItems: true },
        definition_status: { enum: ['not_linked', 'in_progress', 'verified', 'unresolved'] },
        keyword: {
          type: 'object',
          required: ['id', 'name', 'definition_en'],
          properties: { id: { type: 'string' }, name: { $ref: '#/$defs/localeText' }, definition_en: { type: 'string' } },
          additionalProperties: false
        },
        analysis_status: { enum: ['not_started', 'in_progress', 'verified', 'unresolved'] },
        source_refs: { type: 'array', minItems: 1, items: { $ref: '#/$defs/sourceRef' } }
      },
      additionalProperties: false
    },
    tagLink: {
      type: 'object',
      required: ['id', 'from', 'relation', 'to', 'status', 'source_refs'],
      properties: {
        id: { type: 'string' },
        from: { type: 'string' },
        relation: { const: 'has_tooltip_tag' },
        to: { type: 'string' },
        status: { enum: ['candidate', 'verified'] },
        source_refs: { type: 'array', minItems: 1, items: { $ref: '#/$defs/sourceRef' } }
      },
      additionalProperties: false
    },
    equipmentSource: {
      type: 'object',
      required: ['id', 'kind', 'identity_status', 'name', 'base', 'slot', 'mod_ids', 'raw_item_text', 'lifecycle_status', 'analysis_status', 'source_refs'],
      properties: {
        id: { type: 'string' },
        kind: { const: 'unique_item' },
        identity_status: { const: 'generated_from_name' },
        name: { type: 'object', required: ['en', 'ko'], properties: { en: { type: 'string' }, ko: { type: ['string', 'null'] } }, additionalProperties: false },
        base: { type: 'object', required: ['en', 'ko'], properties: { en: { type: ['string', 'null'] }, ko: { type: ['string', 'null'] } }, additionalProperties: false },
        slot: { type: ['string', 'null'] },
        mod_ids: { type: 'array', items: { type: 'integer' } },
        raw_item_text: { type: ['string', 'null'] },
        condition_effects: conditionEffectsSchema,
        lifecycle_status: { enum: ['unclassified', 'live', 'removed', 'unimplemented', 'unknown'] },
        analysis_status: { enum: ['not_started', 'in_progress', 'verified', 'unresolved'] },
        source_refs: { type: 'array', minItems: 1, items: { $ref: '#/$defs/sourceRef' } }
      },
      additionalProperties: false
    },
    gearEffect: {
      type: 'object',
      required: ['id', 'kind', 'source_item_id', 'source_mod_id', 'ordinal', 'raw_text', 'skill_relation_status', 'classification_status', 'impact_categories', 'impact_subcategories', 'classification_rules', 'classification_note', 'analysis_status', 'source_refs'],
      properties: {
        id: { type: 'string' },
        kind: { const: 'unique_item_modifier' },
        source_item_id: { type: 'string' },
        source_mod_id: { type: 'integer' },
        ordinal: { type: 'integer', minimum: 0 },
        raw_text: { $ref: '#/$defs/localeText' },
        condition_effects: conditionEffectsSchema,
        skill_relation_status: { enum: ['not_started', 'partial', 'complete'] },
        classification_status: { enum: ['candidate', 'unresolved'] },
        impact_categories: { type: 'array', items: { enum: ['dps', 'survival', 'utility', 'other'] }, uniqueItems: true },
        impact_subcategories: impactSubcategoriesSchema,
        classification_rules: { type: 'array', items: { type: 'string' }, uniqueItems: true },
        classification_note: { type: 'string' },
        analysis_status: { enum: ['not_started', 'in_progress', 'verified', 'unresolved'] },
        source_refs: { type: 'array', minItems: 1, items: { $ref: '#/$defs/sourceRef' } }
      },
      additionalProperties: false
    },
    affixSource: {
      type: 'object',
      required: ['id', 'group', 'key', 'label', 'record_type', 'raw', 'classification_status', 'impact_categories', 'impact_subcategories', 'classification_rules', 'classification_note', 'analysis_status', 'skill_relation_status', 'source_refs'],
      properties: {
        id: { type: 'string' },
        group: { enum: ['G', 'W', 'B', 'I'] },
        key: { type: 'string' },
        label: { type: 'string' },
        record_type: { enum: ['explicit_modifier', 'implicit_modifier', 'base_item_tags', 'affix_spawn_weights'] },
        condition_effects: conditionEffectsSchema,
        raw: {},
        classification_status: { enum: ['candidate', 'unresolved', 'not_applicable'] },
        impact_categories: { type: 'array', items: { enum: ['dps', 'survival', 'utility', 'other'] }, uniqueItems: true },
        impact_subcategories: impactSubcategoriesSchema,
        classification_rules: { type: 'array', items: { type: 'string' }, uniqueItems: true },
        classification_note: { type: 'string' },
        analysis_status: { enum: ['not_started', 'in_progress', 'verified', 'unresolved'] },
        skill_relation_status: { enum: ['not_started', 'partial', 'complete'] },
        source_refs: { type: 'array', minItems: 1, items: { $ref: '#/$defs/sourceRef' } }
      },
      additionalProperties: false
    },
    monsterModifier: {
      type: 'object',
      required: ['id', 'entity_type', 'name', 'source_group', 'effect_form', 'targets', 'summary', 'numeric_effects', 'classification_status', 'transfer_status', 'classification_note', 'source_refs'],
      properties: {
        id: { type: 'string' },
        entity_type: { const: 'monster' },
        name: { $ref: '#/$defs/localeText' },
        source_group: { enum: ['defensive', 'offensive', 'on_hit', 'area_trap', 'aura_effects', 'group_empowerment', 'other'] },
        effect_form: { type: 'string' },
        targets: { type: 'array', items: { enum: ['monster_self', 'nearby_enemies', 'nearby_allies', 'minions_in_group', 'ground', 'loot'] }, minItems: 1, uniqueItems: true },
        summary: { type: 'string' },
        numeric_effects: {
          type: 'array',
          items: {
            type: 'object',
            required: ['metric', 'value', 'unit', 'operation', 'target', 'label_ko', 'source_text'],
            properties: {
              metric: { type: 'string' },
              value: { type: 'number' },
              unit: { type: 'string' },
              operation: { type: 'string' },
              target: { type: 'string' },
              label_ko: { type: 'string' },
              source_text: { type: 'string' }
            },
            additionalProperties: false
          }
        },
        classification_status: { enum: ['candidate', 'verified', 'unresolved'] },
        transfer_status: { enum: ['not_individually_verified', 'verified', 'not_transferable', 'unknown'] },
        classification_note: { type: 'string' },
        source_refs: { type: 'array', minItems: 1, items: { $ref: '#/$defs/sourceRef' } }
      },
      additionalProperties: false
    },
    grantedSkillLink: {
      type: 'object',
      required: ['id', 'skill_id', 'catalog_id', 'skill_name', 'source_category', 'ascendancy_sources', 'source_labels', 'source_item_ids', 'source_node_ids', 'source_mapping_status', 'analysis_status', 'source_refs'],
      properties: {
        id: { type: 'string' },
        skill_id: { type: ['string', 'null'] },
        catalog_id: { type: ['string', 'null'] },
        skill_name: { $ref: '#/$defs/localeText' },
        source_category: { enum: ['u', 'a', 'w', null] },
        ascendancy_sources: { type: 'array', items: { $ref: '#/$defs/ascendancySource' }, uniqueItems: true },
        source_labels: { type: 'array', items: { type: 'string' } },
        source_item_ids: { type: 'array', items: { type: 'string' }, uniqueItems: true },
        source_node_ids: { type: 'array', items: { type: 'integer' }, uniqueItems: true },
        source_mapping_status: { enum: ['candidate', 'unmapped', 'node_linked', 'category_linked', 'not_provided'] },
        analysis_status: { enum: ['not_started', 'in_progress', 'verified', 'unresolved'] },
        source_refs: { type: 'array', minItems: 1, items: { $ref: '#/$defs/sourceRef' } }
      },
      additionalProperties: false
    },
    conditionUsage: {
      type: 'object',
      required: ['id', 'key', 'classification', 'condition_subjects', 'condition_dimensions', 'condition_subcategories', 'condition_classification_status', 'condition_classification_rules', 'condition_classification_note', 'consumer_node_ids', 'provider_mapping_status', 'analysis_status', 'source_refs'],
      properties: {
        id: { type: 'string' },
        key: { type: 'string' },
        classification: { enum: ['config', 'calc', 'gear', 'skill', 'charge', 'other'] },
        condition_subjects: { type: 'array', items: { enum: conditionTaxonomy.subjects.map(x => x.id) }, uniqueItems: true },
        condition_dimensions: { type: 'array', items: { enum: conditionTaxonomy.dimensions.map(x => x.id) }, uniqueItems: true },
        condition_subcategories: { type: 'array', items: { enum: conditionTaxonomy.subcategories.map(x => x.id) }, uniqueItems: true },
        condition_classification_status: { enum: ['candidate', 'unresolved'] },
        condition_classification_rules: { type: 'array', items: { type: 'string' }, uniqueItems: true },
        condition_classification_note: { type: 'string' },
        consumer_node_ids: { type: 'array', items: { type: 'string' }, uniqueItems: true },
        item_consumer_ids: { type: 'array', items: { type: 'string' }, uniqueItems: true },
        provider_mapping_status: { enum: ['not_started', 'partial', 'complete'] },
        provider_ids: {
          type: 'object',
          required: ['makes', 'may_make', 'consumes'],
          properties: {
            makes: { type: 'array', items: { type: 'string' }, uniqueItems: true },
            may_make: { type: 'array', items: { type: 'string' }, uniqueItems: true },
            consumes: { type: 'array', items: { type: 'string' }, uniqueItems: true }
          },
          additionalProperties: false
        },
        analysis_status: { enum: ['not_started', 'in_progress', 'verified', 'unresolved'] },
        source_refs: { type: 'array', minItems: 1, items: { $ref: '#/$defs/sourceRef' } }
      },
      additionalProperties: false
    },
    dataPoolIssue: {
      type: 'object',
      required: ['id', 'entity_id', 'issue_type', 'status', 'detail', 'source_refs'],
      properties: {
        id: { type: 'string' },
        entity_id: { type: 'string' },
        issue_type: { const: 'tooltip_missing' },
        status: { const: 'unresolved' },
        detail: { type: 'string' },
        source_refs: { type: 'array', minItems: 1, items: { $ref: '#/$defs/sourceRef' } }
      },
      additionalProperties: false
    },
    localeText: localeTextSchema
  },
  statuses: {
    identity_status: ['poe2_metadata', 'generated_from_name', 'popup_name_key'],
    lifecycle_status: ['unclassified', 'live', 'removed', 'unimplemented', 'unknown'],
    analysis_status: ['not_started', 'in_progress', 'verified', 'unresolved'],
    classification_status: ['candidate', 'unresolved', 'not_applicable'],
    tooltip_status: ['present', 'partial', 'missing', 'external'],
    definition_status: ['not_linked', 'in_progress', 'verified', 'unresolved']
  },
  relation_types: ['has_tooltip_tag'],
  formula_representation: {
    status: 'not_started',
    requirement: 'Use typed declarative operations with explicit inputs, units, conditions, order, and evidence. Do not evaluate formula strings.'
  }
});
// ── 빈칸 채우기 (2027-01-01): PoB(PoE2) 원본 젬 정의로 태그·젬 계열(유형)·스킬 유형을 붙이고, granted-skills에 빠진 전직 부여 스킬을 연결한다 ──
// 원본: src/data/pob-mods/gem-tags.json (tools/pob/gem-tags.py가 PoB 저장소 Data/Gems.lua, Data/Skills/*.lua에서 만듦). 근거 링크는 PoB 커밋 기준
{
  const GT = read(path.join('pob-mods', 'gem-tags.json'));
  const gk = id => String(id || '').replace(/^Metadata\/Items\/Gems?\//, '').toLowerCase();
  const byGame = new Map(), byName = new Map();
  for (const g of GT.gems) {
    if (g.gameId) byGame.set(gk(g.gameId), g);
    byGame.set(gk(g.key), g);
    const nk = String(g.name || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
    if (nk && !byName.has(nk)) byName.set(nk, g);
  }
  const pobRef = (g, what) => ({ file: g.link, collection: what, record_id: g.key });
  // 젬이 아닌 스킬(소환수 스킬 등)은 PoB Data/Skills/*.lua 이름으로 찾는다
  const skillByName = new Map();
  for (const [k, v] of Object.entries(GT.skillTypes)) {
    const nk = String(v.name || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
    if (nk && !skillByName.has(nk)) skillByName.set(nk, { id: k, ...v });
  }
  let tagged = 0;
  for (const x of catalog) {
    const g = byGame.get(gk(x.id)) || byName.get(String(x.name?.en || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, ''));
    if (!g) {
      const sk = skillByName.get(String(x.name?.en || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, ''));
      x.pob_gem = sk
        ? { key: null, skill_id: sk.id, kind: 'pob_skill_only', tags: [], tag_string: '', gem_type: null, gem_family: null, skill_types: sk.types, game_has_no_tags: null, source_refs: [{ file: sk.link, collection: sk.file, record_id: sk.id }] }
        : { kind: 'not_in_pob_source', note: `PoB(PoE2) ${GT.source.commit.slice(0, 8)}의 Gems.lua와 Skills/*.lua에 이름이 없음`, source_refs: [{ file: `${GT.source.repo}/tree/${GT.source.commit}/src/Data`, collection: 'src/Data/Gems.lua, src/Data/Skills/*.lua', record_id: x.name?.en || x.id }] };
      continue;
    }
    const st = GT.skillTypes[g.grantedEffectId];
    x.pob_gem = {
      key: g.key, game_id: g.gameId || null, granted_effect_id: g.grantedEffectId || null,
      tags: g.tags, tag_string: g.tagString ?? '', gem_type: g.gemType || null, gem_family: g.gemFamily || null,
      tier: g.Tier ?? null, req: { str: g.reqStr ?? 0, dex: g.reqDex ?? 0, int: g.reqInt ?? 0 }, weapon_requirements: g.weaponRequirements || null,
      skill_types: st ? st.types : [],
      // 게임 툴팁에 태그 줄이 없는 젬(tagString 빈칸)은 태그가 없는 것이 원본 그대로다
      game_has_no_tags: !(g.tagString || '').trim(),
      source_refs: [pobRef(g, 'src/Data/Gems.lua'), ...(st ? [{ file: st.link, collection: st.file, record_id: g.grantedEffectId }] : [])]
    };
    tagged++;
  }
  // granted-skills에 빠진 전직 부여 스킬: 패시브 노드 "Grants Skill:", catalog의 전직 출처, PoB 젬 variantId와 노드 이름이 같은 경우 순으로 연결
  const linked = new Set(grantedSkillLinks.map(l => String(l.skill_name?.en || '').toLowerCase()));
  const alnum = t => String(t || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const nodeGrant = new Map();
  for (const n of passiveNodes)
    for (const s of n.stats || []) {
      const m = /^Grants Skill:\s*(?:Level\s*\(?[\d~-]+\)?\s*)?(.+)$/i.exec(String(s).replace(/<[^>]*>/g, '').replace(/[{}]/g, '').trim());
      if (m) { const k = m[1].trim().toLowerCase(); (nodeGrant.get(k) || nodeGrant.set(k, []).get(k)).push(n); }
    }
  // 여러 갈래 중 고르는 노드(variantEffects)의 "Grants Skill"·"Grants Item"도 연결한다
  const nodeItem = new Map();
  for (const n of passiveNodes)
    for (const e of n.effects || [])
      for (const r of e.rules || []) {
        if (r.type === 'grant_skill' && r.name) { const k = String(r.name).toLowerCase(); const L = nodeGrant.get(k) || nodeGrant.set(k, []).get(k); if (!L.includes(n)) L.push(n); }
        if (r.type === 'grant_item' && r.name) { const k = alnum(r.name); const L = nodeItem.get(k) || nodeItem.set(k, []).get(k); if (!L.includes(n)) L.push(n); }
      }
  const nodeNum = n => Number(n.raw?.skill ?? n.source_key);
  let added = 0;
  for (const x of catalog.filter(x => x.kind === 'ascendancy_or_passive_skill')) {
    const name = x.name?.en;
    if (!name || linked.has(name.toLowerCase())) continue;
    const viaStat = nodeGrant.get(name.toLowerCase()) || [];
    const viaAsc = (x.ascendancy_sources || []).map(a => a.node_id).filter(Number.isInteger);
    const pg = x.pob_gem;
    // 노드가 아이템을 주고 그 아이템이 스킬을 주는 경우: PoB 젬 variantId와 아이템 이름이 같음 (예: The Grand Heist → Maligaro's Perfection → Maligaro's Extraction)
    const vId = pg && (GT.gems.find(g => g.key === pg.key)?.variantId || String(pg.key || '').replace(/^.*SkillGem/, ''));
    const viaVariant = viaStat.length || viaAsc.length || !vId ? [] : [...(nodeItem.get(alnum(vId)) || []), ...passiveNodes.filter(n => alnum(n.name) === alnum(vId))];
    const nodes = [...new Set([...viaStat.map(nodeNum), ...viaAsc, ...viaVariant.map(nodeNum)])].filter(Number.isFinite);
    grantedSkillLinks.push({
      id: `grant-link:${hash([x.id, 'asc-fill'])}`,
      skill_id: pg?.game_id || x.id,
      catalog_id: x.id,
      skill_name: { en: name, ko: x.name?.ko || null },
      ascendancy_sources: x.ascendancy_sources || [],
      source_category: 'a',
      source_labels: [...new Set([...viaStat, ...viaVariant].map(n => n.name))],
      source_item_ids: [],
      source_node_ids: nodes,
      source_mapping_status: viaStat.length ? 'node_linked' : viaAsc.length ? 'node_linked' : viaVariant.length ? 'pob_variant_name_match' : 'unmapped',
      analysis_status: 'not_started',
      source_refs: [
        sourceRef('catalog.jsonl', '/ascendancy_or_passive_skill', x.id),
        ...viaStat.map(n => sourceRef('passive-nodes.jsonl', '/stats', n.id)),
        ...(viaVariant.length && pg ? pg.source_refs.slice(0, 1) : [])
      ]
    });
    linked.add(name.toLowerCase());
    added++;
  }
  grantedSkillLinks.sort((a, b) => a.id.localeCompare(b.id));
  console.log(`gap fill: PoB gem data on ${tagged} catalog entries, ${added} ascendancy granted-skill links added (PoB ${GT.source.commit.slice(0, 8)})`);
}
writeJsonl('catalog.jsonl', catalog);
writeJsonl('tooltip-lines.jsonl', tooltipLines);
writeJsonl('term-candidates.jsonl', terms);
writeJsonl('tag-links.jsonl', relations);
writeJsonl('equipment-sources.jsonl', equipmentSources);
writeJsonl('gear-effects.jsonl', gearEffects);
writeJsonl('affix-sources.jsonl', affixSources);
writeJsonl('monster-modifiers.jsonl', monsterModifiers);
writeJsonl('passive-nodes.jsonl', passiveNodes);
writeJsonl('monster-bases.jsonl', monsterBases);
writeJsonl('monster-levels.jsonl', monsterLevels);
writeJsonl('monster-details.jsonl', monsterDetails);
writeJsonl('monster-mod-pool.jsonl', monsterModPool);
writeJsonl('waystone-mods.jsonl', waystoneMods);
writeJsonl('world-areas.jsonl', worldAreas);
writeJsonl('monster-rules.jsonl', monsterRules);
writeJsonl('pinnacle-bosses.jsonl', pinnacleBosses);
writeJsonl('player-sources.jsonl', playerSources);
writeJsonl('atlas-passives.jsonl', atlasPassives);
writeJsonl('pob-spectres.jsonl', spectreRecords);
writeJsonl('granted-skills.jsonl', grantedSkillLinks);
writeJsonl('condition-usage.jsonl', conditionUsage);
writeJsonl('data-pool-issues.jsonl', dataPoolIssues);

const affixEffects = affixSources.filter(x => x.record_type === 'explicit_modifier' || x.record_type === 'implicit_modifier');
const classificationSummary = impactTaxonomy.map(category => ({
  category_id: category.id,
  label: category.label,
  gear_effect_count: gearEffects.filter(x => (x.impact_subcategories[category.id] || []).length).length,
  affix_effect_count: affixEffects.filter(x => (x.impact_subcategories[category.id] || []).length).length,
  subcategories: category.subcategories.map(subcategory => ({
    id: subcategory.id,
    label: subcategory.label,
    gear_effect_count: gearEffects.filter(x => (x.impact_subcategories[category.id] || []).includes(subcategory.id)).length,
    affix_effect_count: affixEffects.filter(x => (x.impact_subcategories[category.id] || []).includes(subcategory.id)).length
  }))
}));
const conditionSummary = {
  subjects: conditionTaxonomy.subjects.map(subject => ({
    id: subject.id,
    label: subject.label,
    count: conditionUsage.filter(row => row.condition_subjects.includes(subject.id)).length
  })),
  dimensions: conditionTaxonomy.dimensions.map(dimension => ({
    id: dimension.id,
    label: dimension.label,
    count: conditionUsage.filter(row => row.condition_dimensions.includes(dimension.id)).length
  })),
  subcategories: conditionTaxonomy.subcategories.map(subcategory => ({
    id: subcategory.id,
    label: subcategory.label,
    count: conditionUsage.filter(row => row.condition_subcategories.includes(subcategory.id)).length
  }))
};
const manifest = {
  dataset: 'ExileSherpa mechanics data pool',
  schema_version: 10,
  exilesherpa_version: fs.existsSync(path.join(SRC, 'version.txt')) ? fs.readFileSync(path.join(SRC, 'version.txt'), 'utf8').trim() : null,
  source_versions: { pob_commit: null, game_patch: null, status: 'not_pinned', passive_tree_source_version: treeVersion, monster_source_url: monsterSnapshot.source_url, monster_retrieved_at: monsterSnapshot.retrieved_at, monster_game_patch: monsterSnapshot.game_patch, monster_detail_source_url: monsterDetailSnapshot._source, monster_detail_retrieved_at: monsterDetailSnapshot._retrieved_at, world_area_source: worldAreaSnapshot._source, spectre_pob_commit: spectreSnapshot.commit, spectre_source_url: spectreSnapshot.source_url, spectre_source_sha256: spectreSnapshot.sha256 },
  scope_status: 'player_sources_segmented; monster_modifier_summary_grouped; monster_coverage_partial; effect_interactions_and_formulas_not_analyzed',
  classification_policy: {
    status: 'candidate_only',
    matching: 'case_insensitive_text_rules',
    categories: impactTaxonomy,
    rules: impactRules.map(rule => ({ id: rule.id, category: rule.category, subcategory: rule.subcategory, pattern: rule.pattern.source }))
  },
  classification_summary: classificationSummary,
  condition_policy: {
    status: 'candidate_only',
    flow: 'provider → condition key → passive-node consumers',
    source_domain: 'Original PoB condition kind (config/calc/gear/skill/charge/other)',
    taxonomy: conditionTaxonomy,
    rules: conditionRules.map(rule => ({
      id: rule.id,
      subject: rule.subject,
      dimension: rule.dimension,
      subcategory: rule.subcategory,
      pattern: rule.pattern.source
    })),
    summary: conditionSummary
  },
  skill_effect_policy: {
    status: 'candidate_only',
    source: 'src/data/pob-mods/skill-fx.json (src/tools/pob/skill-fx.py)',
    condition_keys: 'makes: the skill reliably creates it; may_make: its damage type can create it; uses: it needs or consumes it',
    help_roles: { buff: 'buff', emp: 'empowers next skills', trig: 'triggers extra effects', weak: 'weakens enemies' },
    unmatched_skill_names: skillFxUnmatched,
    support_scope: 'support_effects apply only to the supported skill; conditions it makes are made by that skill and count for the whole build',
    support_blocks: 'blocks: the supported skill can no longer create this condition',
    unmatched_support_names: supportFxUnmatched,
    condition_provider_policy: 'condition-usage provider_ids: catalog entries whose skill_effects or support_effects make (makes), may make by damage type (may_make), or consume (consumes) a condition. Name-level mapping, not verified in calculations.'
  },
  counts: {
    active_skill_gems: core.G.filter(x => !(x.sp > 0)).length,
    support_gems: core.P.length,
    spirit_gems: core.G.filter(x => x.sp > 0).length,
    ascendancy_passive_skill_popups: catalog.filter(x => x.kind === 'ascendancy_or_passive_skill').length,
    ascendancy_source_mapped: catalog.filter(x => x.kind === 'ascendancy_or_passive_skill' && x.ascendancy_sources.length).length,
    equipment_granted_skill_popups: catalog.filter(x => ['unique_item_granted_skill', 'base_equipment_skill', 'weapon_base_skill', 'rune_ward_skill', 'granted_skill'].includes(x.kind)).length,
    weapon_dependent_skill_sources: catalog.filter(x => x.equipment_restrictions?.status === 'weapon_dependent').length,
    weapon_independent_skill_sources: catalog.filter(x => x.equipment_restrictions?.status === 'weapon_independent').length,
    contextual_skill_popups: Object.values(ko.G).filter(x => x.c !== 'g').length,
    granted_skill_links: grantedSkillLinks.length,
    unique_equipment_sources: equipmentSources.length,
    unique_equipment_effects: gearEffects.length,
    gear_effects_classified: gearEffects.filter(x => x.classification_status === 'candidate').length,
    gear_effects_unresolved: gearEffects.filter(x => x.classification_status === 'unresolved').length,
    affix_source_records: affixSources.length,
    affix_effect_records: affixEffects.length,
    affix_effects_classified: affixSources.filter(x => x.classification_status === 'candidate').length,
    affix_effects_unresolved: affixSources.filter(x => x.classification_status === 'unresolved').length,
    base_item_tag_records: affixSources.filter(x => x.record_type === 'base_item_tags').length,
    implicit_modifier_records: affixSources.filter(x => x.record_type === 'implicit_modifier').length,
    implicit_modifier_classified: affixSources.filter(x => x.record_type === 'implicit_modifier' && x.classification_status === 'candidate').length,
    implicit_modifier_unresolved: affixSources.filter(x => x.record_type === 'implicit_modifier' && x.classification_status === 'unresolved').length,
    affix_spawn_weight_records: affixSources.filter(x => x.record_type === 'affix_spawn_weights').length,
    non_effect_affix_records: affixSources.filter(x => x.classification_status === 'not_applicable').length,
    monster_modifier_records: monsterModifiers.length,
    passive_node_records: passiveSourceNodes.length,
    passive_nodes_with_stats: passiveSourceNodes.filter(x => x.stats.length).length,
    passive_list_records: passiveNodes.length,
    passive_type_records: Object.fromEntries(['attribute', 'keystone', 'notable', 'small', 'ascendancy', 'jewel_socket', 'mastery', 'start', 'no_effect']
      .map(type => [type, passiveNodes.filter(row => row.node_type === type).length])),
    passive_records_classified: passiveNodes.filter(row => row.classification_status === 'candidate').length,
    passive_records_unresolved: passiveNodes.filter(row => row.classification_status === 'unresolved').length,
    passive_attribute_source_nodes: attributeRecords.reduce((count, row) => count + row.node_count, 0),
    passive_attribute_records: attributeRecords.length,
    monster_base_records: monsterBases.length,
    monster_level_records: monsterLevels.length,
    monster_detail_records: monsterDetails.length,
    monster_detail_variants: monsterDetails.reduce((n, m) => n + m.variants.length, 0),
    monster_detail_bosses: monsterDetails.filter(m => m.kind !== 'monster').length,
    monster_detail_pinnacle_bosses: monsterDetails.filter(m => m.kind === 'pinnacle_boss').length,
    monster_detail_skills: monsterDetails.reduce((n, m) => n + m.variants.reduce((k, v) => k + v.skills.length, 0), 0),
    monster_mod_pool_records: monsterModPool.length,
    rare_monster_mod_records: monsterModPool.filter(x => x.record_type === 'rare_monster_mod').length,
    waystone_mod_records: waystoneMods.length,
    world_area_records: worldAreas.length,
    world_areas_with_monsters: worldAreas.filter(a => a.monster_ids.length).length,
    monster_rule_records: monsterRules.length,
    pinnacle_boss_records: pinnacleBosses.length,
    player_source_records: playerSources.length,
    atlas_passive_records: atlasPassives.length,
    atlas_passives_by_tree: Object.fromEntries([...new Set(atlasPassives.map(x => x.tree))].sort().map(t => [t, atlasPassives.filter(x => x.tree === t).length])),
    atlas_points_total: atlasTree.data.points ? atlasTree.data.points.totalPoints : null,
    atlas_passives_for_map_simulation: atlasPassives.filter(x => x.effect_tags.some(t => t !== 'waystone' && t !== 'map_boss')).length,
    player_sources_by_kind: Object.fromEntries([...new Set(playerSources.map(x => x.source_kind))].sort().map(k => [k, playerSources.filter(x => x.source_kind === k).length])),
    player_sources_with_conditions: playerSources.filter(x => x.condition_effects).length,
    unique_items_with_conditions: equipmentSources.filter(x => x.condition_effects).length,
    unique_effects_with_conditions: gearEffects.filter(x => x.condition_effects).length,
    affix_records_with_conditions: affixSources.filter(x => x.condition_effects).length,
    conditions_with_item_consumers: conditionUsage.filter(x => x.item_consumer_ids).length,
    passive_records_with_conditions: passiveNodes.filter(x => x.condition_effects).length,
    passive_records_making_conditions: passiveNodes.filter(x => x.condition_effects && x.condition_effects.makes.length).length,
    pinnacle_boss_life_known: pinnacleBosses.filter(x => x.life_basis === 'known').length,
    pinnacle_life_calibration: Math.round(pinnacleCalibration * 100) / 100,
    pob_spectre_records: spectreRecords.length,
    monster_modifier_groups: [...new Set(monsterModifiers.map(x => x.source_group))].length,
    monster_modifiers_classified: monsterModifiers.filter(x => x.classification_status === 'candidate').length,
    monster_modifiers_with_numeric_effects: monsterModifiers.filter(x => x.numeric_effects.length).length,
    monster_numeric_effects: monsterModifiers.reduce((count, row) => count + row.numeric_effects.length, 0),
    popup_present: catalog.filter(x => x.tooltip_status === 'present').length,
    popup_partial: catalog.filter(x => x.tooltip_status === 'partial').length,
    popup_missing: catalog.filter(x => x.tooltip_status === 'missing').length,
    popup_external: catalog.filter(x => x.tooltip_status === 'external').length,
    tooltip_lines: tooltipLines.length,
    term_candidates: terms.length,
    term_definitions_linked: terms.filter(x => x.keyword).length,
    skill_effects_linked: catalog.filter(x => x.skill_effects).length,
    skill_effects_unmatched: skillFxUnmatched.length,
    support_effects_linked: catalog.filter(x => x.support_effects).length,
    support_effects_unmatched: supportFxUnmatched.length,
    condition_providers_linked: conditionUsage.filter(x => x.provider_ids).length,
    tag_links: relations.length,
    condition_keys: conditionUsage.length,
    condition_classified: conditionUsage.filter(x => x.condition_classification_status === 'candidate').length,
    condition_unresolved: conditionUsage.filter(x => x.condition_classification_status === 'unresolved').length,
    condition_consumer_nodes: Object.keys(pc.node || {}).length,
    data_pool_issues: dataPoolIssues.length,
    generated_identity_count: catalog.filter(x => x.identity_status === 'generated_from_name').length + equipmentSources.length,
    tag_count_mismatches: issues.tagCountMismatches
  },
  entity_types: [
    { id: 'player', label: '플레이어', views: ['passive-nodes', 'skill-gems', 'support-gems', 'spirit-gems', 'ascendancy-skills', 'equipment-skills', 'equipment', 'gear-effects', 'affixes', 'implicit-options', 'terms', 'conditions', 'issues', 'weights', 'unclassified'] },
    { id: 'monster', label: '몬스터', views: ['monster-bases', 'monster-levels', 'pob-spectres', 'monster-modifiers'], coverage_status: 'partial_reference_summary' }
  ],
  generated_from: ['src/data/data.json', 'src/data/skills.json', 'src/data/skills.en.json', 'src/data/ggg-tree/data.json', 'src/data/ggg-tree/VERSION.txt', 'src/data/input/p2db.json', 'src/data/pob-mods/conds.json', 'src/data/pob-mods/skill-fx.json', 'src/data/pob-mods/support-fx.json', 'src/data/pob-mods/keywords.json', 'src/data/affix.json', 'src/engine/weapons.js', 'src/tools/mechanics/monster-modifiers.json', 'src/tools/mechanics/monster-modifier-values.json', 'src/tools/mechanics/poe2db-monsters.json', 'src/tools/mechanics/pob-spectres.json', 'src/data/input/poe2db/poe2db-monsters-structured.json.gz', 'src/data/pob-mods/world-areas.json', 'src/tools/mechanics/pinnacle-bosses.json', 'src/data/jewel.json', 'src/data/runes.json', 'src/data/pob-mods/flask-charm.json', 'src/data/pob-mods/mod-conds.json', 'src/tools/mechanics/shrines.json', 'src/data/input/poe2db/poe2db-atlas-tree-1.0.json', 'src/data/pob-mods/gem-tags.json'],
  files: ['index.html', ...Object.keys(MECH_PARTS).map(p => `mechanics-data-${p}.js`), 'schema.json', 'manifest.json', 'catalog.jsonl', 'tooltip-lines.jsonl', 'term-candidates.jsonl', 'tag-links.jsonl', 'equipment-sources.jsonl', 'gear-effects.jsonl', 'affix-sources.jsonl', 'monster-modifiers.jsonl', 'passive-nodes.jsonl', 'monster-bases.jsonl', 'monster-levels.jsonl', 'pob-spectres.jsonl', 'granted-skills.jsonl', 'condition-usage.jsonl', 'data-pool-issues.jsonl', 'monster-details.jsonl', 'monster-mod-pool.jsonl', 'waystone-mods.jsonl', 'world-areas.jsonl', 'monster-rules.jsonl', 'pinnacle-bosses.jsonl', 'player-sources.jsonl', 'atlas-passives.jsonl']
};
writeJson('manifest.json', manifest);
const bundledData = {
  manifest,
  catalog,
  tooltipLines,
  terms,
  tagLinks: relations,
  equipmentSources,
  gearEffects,
  affixes: affixSources,
  monsterModifiers,
  passiveNodes,
  monsterBases,
  monsterLevels,
  spectreRecords,
  grantedSkills: grantedSkillLinks,
  conditions: conditionUsage,
  issues: dataPoolIssues,
  // 시뮬레이션이 쓰는 맵·몬스터·환경 자료도 넣는다. 어느 파일에 들어가는지는 engine/mech.js의 MECH_PARTS가 정한다
  monsterDetails,
  monsterModPool,
  waystoneMods,
  worldAreas,
  monsterRules,
  pinnacleBosses,
  playerSources,
  atlasPassives
};
// 묶음을 파일 여러 개로 나눠 쓴다. 빠진 자료가 있거나 한 파일이 Cloudflare 한도(25MiB)를 넘으면 멈춘다
const inParts = Object.values(MECH_PARTS).flat();
for (const k of Object.keys(bundledData)) if (!inParts.includes(k)) throw new Error(`묶음(MECH_PARTS)에 없는 자료: ${k}`);
const partHash = {};
for (const [p, keys] of Object.entries(MECH_PARTS)) {
  const text = `window.MECHANICS_DATA=Object.assign(window.MECHANICS_DATA||{},${JSON.stringify(Object.fromEntries(keys.map(k => [k, bundledData[k]])))});\n`;
  const size = Buffer.byteLength(text);
  if (size >= 25 * 1024 * 1024) throw new Error(`mechanics-data-${p}.js가 25MiB를 넘어요: ${size}. MECH_PARTS를 더 나눠야 해요`);
  fs.writeFileSync(path.join(OUT, `mechanics-data-${p}.js`), text);
  partHash[p] = require('crypto').createHash('md5').update(text).digest('hex').slice(0, 8);
  console.log(`mechanics-data-${p}.js ${(size / 1e6).toFixed(1)}MB`);
}
fs.rmSync(path.join(OUT, 'mechanics-data.js'), { force: true }); // 나누기 전 합본은 지운다
const viewerPath = path.join(__dirname, 'viewer.html');
const viewerTemplate = fs.readFileSync(viewerPath, 'utf8');
if (viewerTemplate.includes('__MECHANICS_DATA__')) throw new Error('Viewer template must load data files from the selected folder.');
// 시뮬레이션 화면 파일은 내용이 바뀌면 브라우저가 새로 받도록 주소에 내용 값을 붙인다. 계산 파일은 엔진(../*.js)을 쓴다
const simHash = f => require('crypto').createHash('sha1').update(fs.readFileSync(f)).digest('hex').slice(0, 8);
const engineV = require('crypto').createHash('sha1').update(require(path.join(SRC, 'engine', 'load.js')).FILES.map(f => fs.readFileSync(path.join(SRC, 'engine', f + '.js'), 'utf8')).join('\n')).digest('hex').slice(0, 8);
fs.writeFileSync(path.join(OUT, 'index.html'), viewerTemplate
  .replace('<script src="mechanics-data.js"></script>', Object.keys(partHash).map(p => `<script src="mechanics-data-${p}.js?v=${partHash[p]}"></script>`).join('\n    '))
  .replace('<script src="sim-viewer.js"></script>', `<script>window.SIM_ENGINE_V = ${JSON.stringify(engineV)};</script>\n    <script src="sim-viewer.js?v=${simHash(path.join(__dirname, 'viewer-sim.js'))}"></script>`));
fs.copyFileSync(path.join(__dirname, 'viewer-sim.js'), path.join(OUT, 'sim-viewer.js'));
// 예전에 뷰어 옆에 두던 계산 파일 사본은 지운다 (엔진 파일 하나만 쓴다)
for (const f of ['sim-core.js', 'gear-plan.js']) if (fs.existsSync(path.join(OUT, f))) fs.unlinkSync(path.join(OUT, f));
console.log(`mechanics data pool: ${catalog.length} skill sources, ${equipmentSources.length} unique items, ${gearEffects.length} unique effects, ${affixSources.length} affix records`);
