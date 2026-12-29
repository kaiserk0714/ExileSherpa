const fs = require('fs');
const path = require('path');

const input = process.argv[2];
if (!input) throw new Error('Usage: node import-poe2db-monsters.js <saved Monster page HTML>');
const html = fs.readFileSync(input, 'utf8');
const sourceUrl = 'https://poe2db.tw/us/Monster';

function decode(text) {
  return text.replace(/&#(x[0-9a-f]+|\d+);|&(amp|quot|apos|lt|gt|nbsp);/gi, (match, code, name) => {
    if (code) return String.fromCodePoint(code[0].toLowerCase() === 'x' ? parseInt(code.slice(1), 16) : Number(code));
    return { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: ' ' }[name.toLowerCase()];
  });
}
function table(section) {
  const start = html.indexOf(`id="${section}" class="tab-pane`);
  if (start < 0) throw new Error(`Missing ${section} section`);
  const next = html.indexOf('</table>', start);
  if (next < 0) throw new Error(`Missing ${section} table`);
  const markup = html.slice(start, next);
  const body = markup.match(/<tbody\b[^>]*>([\s\S]*)/i);
  if (!body) throw new Error(`Missing ${section} body`);
  return [...body[1].matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)].map(row =>
    [...row[1].matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map(cell => cell[1])
  );
}
function text(value) {
  return decode(value.replace(/<[^>]*>/g, '')).trim();
}
function number(value, where) {
  const raw = text(value).replace(/,/g, '');
  if (!raw || !/^-?\d+(?:\.\d+)?$/.test(raw)) throw new Error(`Invalid number in ${where}: ${raw}`);
  return Number(raw);
}

const monsters = table('Monster').map((cells, index) => {
  if (cells.length !== 4) throw new Error(`Unexpected monster row ${index + 1}`);
  const link = cells[0].match(/<a\b[^>]*\bhref="([^"]+)"[^>]*>/i);
  const name = text(cells[0]);
  if (!link || !name || !link[1].startsWith('/us/')) throw new Error(`Invalid monster link in row ${index + 1}`);
  return {
    id: `poe2db-monster-row:${index + 1}`,
    name,
    source_url: `https://poe2db.tw${decode(link[1])}`,
    damage_percent: number(cells[1], `monster row ${index + 1}`),
    life_percent: number(cells[2], `monster row ${index + 1}`),
    spectre_listed: /fa-check/.test(cells[3])
  };
});
const levels = table('MonsterStats').map((cells, index) => {
  if (cells.length !== 9) throw new Error(`Unexpected level row ${index + 1}`);
  const values = cells.map(cell => number(cell, `level row ${index + 1}`));
  const [level, damage, evasion, accuracy, life, armour, experience, minion_life, minion_damage] = values;
  if (level !== index + 1) throw new Error(`Unexpected monster level ${level}`);
  return { level, damage, evasion, accuracy, life, armour, experience, minion_life, minion_damage };
});
if (!monsters.length || levels.length !== 100) throw new Error('Incomplete monster or level table');
const snapshot = {
  source_url: sourceUrl,
  retrieved_at: new Date().toISOString(),
  game_patch: null,
  note: 'Source table percentages and level values, not verified per-monster final stats. Duplicate names and links can represent distinct rows.',
  monsters,
  levels
};
const output = path.join(__dirname, 'poe2db-monsters.json');
fs.writeFileSync(output, `${JSON.stringify(snapshot, null, 2)}\n`);
console.log(`Imported ${monsters.length} monster table rows and ${levels.length} level rows to ${output}`);
