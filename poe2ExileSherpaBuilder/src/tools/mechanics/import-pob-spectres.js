const fs = require('fs');
const path = require('path');
const { createHash } = require('crypto');

const input = process.argv[2];
if (!input) throw new Error('Usage: node import-pob-spectres.js <Spectres.lua>');
const commit = 'cce19dded62c037ef570ebbcb7080dc18adb83cb';
const sourceUrl = `https://github.com/PathOfBuildingCommunity/PathOfBuilding-PoE2/blob/${commit}/src/Data/Spectres.lua`;
const source = fs.readFileSync(input, 'utf8');
const starts = [...source.matchAll(/^minions\["([^"]+)"\]\s*=\s*\{/gm)];
if (!starts.length) throw new Error('No spectre records found');
const numericFields = [
  'life', 'damage', 'armour', 'evasion', 'energyShield', 'fireResist', 'coldResist',
  'lightningResist', 'chaosResist', 'companionFireResist', 'companionColdResist',
  'companionLightningResist', 'companionChaosResist', 'damageSpread', 'attackTime',
  'attackRange', 'accuracy', 'critChance', 'baseMovementSpeed', 'spectreReservation',
  'companionReservation'
];
const records = starts.map((match, index) => {
  const block = source.slice(match.index, starts[index + 1]?.index ?? source.length);
  const name = block.match(/^\s*name\s*=\s*"([^"]+)"/m)?.[1];
  if (!name) throw new Error(`Missing name for ${match[1]}`);
  const numeric = {};
  for (const field of numericFields) {
    const result = block.match(new RegExp(`^\\s*${field}\\s*=\\s*(-?\\d+(?:\\.\\d+)?)\\s*,`, 'm'));
    if (result) numeric[field] = Number(result[1]);
  }
  const list = key => {
    const value = block.match(new RegExp(`^\\s*${key}\\s*=\\s*\\{([^}]*)\\}`, 'm'));
    return value ? [...value[1].matchAll(/"([^"]+)"/g)].map(entry => entry[1]) : null;
  };
  return {
    id: `pob-spectre-row:${index + 1}`,
    metadata_id: match[1],
    name,
    numeric,
    skill_ids: list('skillList'),
    monster_tags: list('monsterTags'),
    spawn_locations: list('spawnLocation')
  };
});
if (new Set(records.map(row => row.id)).size !== records.length) throw new Error('Duplicate spectre IDs');
const output = {
  source_url: sourceUrl,
  commit,
  sha256: createHash('sha256').update(source).digest('hex'),
  game_patch: null,
  note: 'PoB spectre/tamed source rows, not automatically equivalent to wild monster base values; omitted values are unknown. Duplicate metadata IDs are retained as source rows; later Lua assignments override earlier ones.',
  records
};
fs.writeFileSync(path.join(__dirname, 'pob-spectres.json'), `${JSON.stringify(output, null, 2)}\n`);
console.log(`Imported ${records.length} PoB spectre/tamed records`);
