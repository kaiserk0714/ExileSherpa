// Prints parse coverage and writes samples for review: node effect-report.js [outDir]
const fs = require('fs');
const os = require('os');
const path = require('path');

const source = path.resolve(__dirname, '../../../dist/mechanics/passive-nodes.jsonl');
const out = process.argv[2] || os.tmpdir();
const effects = fs.readFileSync(source, 'utf8').trim().split('\n').map(JSON.parse).flatMap(node => node.effects);

const count = items => items.reduce((all, key) => ({ ...all, [key]: (all[key] || 0) + 1 }), {});
console.log('effects', effects.length, count(effects.map(e => e.parse_status)));
console.log('rule types', count(effects.flatMap(e => e.rules.map(r => r.type))));
const unique = list => [...new Set(list)].sort((a, b) => a.localeCompare(b));
const manual = unique(effects.filter(e => e.parse_status === 'manual').map(e => e.text));
console.log('unique manual', manual.length);
fs.writeFileSync(path.join(out, 'manual.txt'), manual.join('\n'));
const parsed = unique(effects.filter(e => e.parse_status === 'parsed').map(e => `${e.text} => ${JSON.stringify(e.rules)}`));
fs.writeFileSync(path.join(out, 'parsed.txt'), parsed.join('\n'));
const authored = unique(effects.filter(e => e.parse_status === 'authored').map(e => `${e.text} => ${JSON.stringify(e.rules)}`));
console.log('unique authored', authored.length);
