// poe2db 몬스터·보스 수집본(src/data/input/poe2db/poe2db-monsters-structured.json.gz)을
// 기제 데이터용 몬스터 자료(poe2db-monster-details.json)로 정리한다.
// Normalizes the poe2db monster/boss scrape into poe2db-monster-details.json for export.js.
// 실행: node src/tools/mechanics/import-poe2db-structured.js (확인용으로 poe2db-monster-details.json을 씀)
// export.js는 이 파일의 build()를 바로 불러 쓴다. export.js calls build() directly.
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const SRC = path.resolve(__dirname, '../..');
const INPUT = path.join(SRC, 'data', 'input', 'poe2db', 'poe2db-monsters-structured.json.gz');
const OUTPUT = path.join(__dirname, 'poe2db-monster-details.json');


const PINNACLE = new Set([
  'The Arbiter of Ash', 'The Arbiter of Divinity', 'Xesht, We That Are One', 'The King in the Mists',
  'Vessel of Kulemak', 'The Bodach', 'The Aberration', 'The Raven Trickster'
]);
const ELEMENTS = ['fire', 'cold', 'lightning', 'chaos'];
const RARITIES = ['normal', 'magic', 'rare', 'unique'];
const AILMENTS = ['ignite', 'shock', 'freeze', 'chill', 'bleed', 'poison', 'stun', 'slow', 'blind', 'maim', 'hinder',
  'electrocute', 'pin', 'daze', 'exposure', 'wither', 'armour break', 'corrupted blood', 'curse'];

const num = v => {
  if (v == null) return null;
  const m = String(v).replace(/,/g, '').match(/-?\d+(?:\.\d+)?/);
  return m ? Number(m[0]) : null;
};
const pct = v => num(v);
const uniq = list => [...new Set(list.filter(Boolean))];
const splitList = v => uniq(String(v || '').split(',').map(x => x.trim()));
const stripHtml = h => h.replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#039;|&apos;/g, "'")
  .replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ');
const lines = h => stripHtml(h).split('\n').map(x => x.replace(/\s+/g, ' ').trim()).filter(Boolean);

function resistances(tips) {
  // 저항 칸 툴팁: "Normal 0% / Magic 0% / Rare 0% / Unique 0%" 가 화염·냉기·번개·혼돈 순서로 4개
  const list = (tips && tips['M:Resistance']) || [];
  if (list.length < 4) return null;
  const out = {};
  for (const r of RARITIES) out[r] = {};
  list.slice(0, 4).forEach((tip, i) => {
    for (const r of RARITIES) {
      const m = tip.match(new RegExp(`${r}\\s*(-?\\d+)%`, 'i'));
      out[r][ELEMENTS[i]] = m ? Number(m[1]) : null;
    }
  });
  return out;
}

function skill(s) {
  const out = { id: s.id, tags: [], damage: [], effects: [], stats: [] };
  for (const p of s.props) {
    let m;
    if (/^[A-Za-z]+(, [A-Za-z]+)*$/.test(p) && !out.tags.length && /,|^(Attack|Spell|Triggerable|Hit|Aura|Buff)$/.test(p)) out.tags = p.split(', ');
    else if ((m = p.match(/^Cast Time: ([\d.]+)/))) out.cast_time = Number(m[1]);
    else if ((m = p.match(/^Cooldown Time: ([\d.]+)/))) out.cooldown = Number(m[1]);
    else if ((m = p.match(/^Attack Time: ([\d.]+)/))) out.attack_time = Number(m[1]);
    else if ((m = p.match(/^Critical Hit Chance: ([\d.]+)/))) out.crit_chance = Number(m[1]);
    else if ((m = p.match(/^Base Damage: ([\d.,]+)\D+([\d.,]+)/))) out.base_damage = [num(m[1]), num(m[2])];
    else if ((m = p.match(/^Attack Damage: ([\d.]+)%/))) out.attack_damage_percent = Number(m[1]);
    else if (p) out.label = out.label || p;
  }
  for (const line of s.mods) {
    const m = line.match(/^Deals ([\d.,]*) to ([\d.,]*) (Physical|Fire|Cold|Lightning|Chaos) Damage/);
    if (m) { out.damage.push({ type: m[3].toLowerCase(), min: num(m[1]), max: num(m[2]) }); continue; }
    if (/\[[-\d., ]+\]$/.test(line)) out.stats.push(line);
    else out.effects.push(line);
  }
  out.ailments = uniq(AILMENTS.filter(a => [...out.effects, ...out.stats].some(t => new RegExp(`\\b${a}`, 'i').test(t))));
  return out;
}

function variant(page, v, index) {
  const lv = v.lvl || {};
  const mult = v.mult || {};
  const info = v.info || {};
  const meta = String(mult.Metadata || '').trim();
  const stats = {};
  for (const line of v.ai || []) {
    for (const m of line.matchAll(/([a-z0-9_+%]+)\s*=\s*(-?[\d.]+)/gi)) stats[m[1]] = Number(m[2]);
  }
  return {
    variant_id: `${page.key}#${meta || index}`,
    tab: v.tab,
    type: String(mult.Type || '').trim() || null,
    metadata: meta || null,
    spectre_override: info['Spectre Override'] || null,
    tags: splitList(info.Tags),
    areas: splitList(info.Area),
    packs: info.Packs || null,
    multipliers: {
      life: pct(mult.Life), damage: pct(mult.Damage), accuracy: pct(mult.Accuracy),
      armour: mult.Armour != null ? pct(mult.Armour) : null, evasion: mult.Evasion != null ? pct(mult.Evasion) : null,
      energy_shield_from_life: mult['Energy Shield From Life'] != null ? pct(mult['Energy Shield From Life']) : null,
      crit_chance: pct(mult['Critical Hits Chance']), crit_damage_bonus: pct(mult['Critical Damage Bonus']),
      attack_time: num(mult['Attack Time']), damage_spread: pct(mult['Damage Spread']),
      attack_distance: mult['Attack Distance'] || null, experience: pct(mult.Experience)
    },
    resistances: resistances(v.tips),
    sample_level: lv.Level ? {
      level: num(lv.Level), life: num(lv.Life), armour: num(lv.Armour), evasion: num(lv['Evasion Rating']),
      energy_shield: lv['Energy Shield'] != null ? num(lv['Energy Shield']) : null,
      damage: num(lv.Damage), spell_damage: num(lv['Spell Damage']), accuracy: num(lv.Accuracy),
      attack_time: num(lv['Attack Time']), experience: num(lv.Experience)
    } : null,
    skills: (v.skills || []).map(skill),
    ai_stats: stats
  };
}

function build() {
  const raw = JSON.parse(zlib.gunzipSync(fs.readFileSync(INPUT)).toString('utf8'));
  const monsters = [];
  for (const [key, page] of Object.entries(raw.monsters)) {
    const isBoss = key.startsWith('B:');
    const name = isBoss ? key.slice(2) : decodeURIComponent(key.replace(/^M:\/us\//, '')).replace(/_/g, ' ');
    if (isBoss && name === 'King in the Mists') continue; // The King in the Mists와 같은 보스
    const variants = page.variants.map((v, i) => variant({ key }, v, i)).filter(v => v.sample_level || v.skills.length);
    monsters.push({
      id: `poe2db-monster:${key.slice(2).replace(/^\/us\//, '')}`,
      name,
      kind: PINNACLE.has(name) ? 'pinnacle_boss' : isBoss ? 'boss' : 'monster',
      source_url: `https://poe2db.tw${page.url && page.url.startsWith('/') ? page.url : '/us/' + encodeURIComponent(name.replace(/ /g, '_'))}`,
      header: (page.header || []).filter(Boolean),
      variants
    });
  }

  const L = raw.extra['LIST:/us/Monster'];
  const rarityTable = rows => Object.fromEntries(rows.slice(1).map(r => [r[0], Number(r[1])]));
  const rarity = {
    magic: rarityTable(L.MonsterMagicStats), rare: rarityTable(L.MonsterRareStats), unique: rarityTable(L.MonsterUniqueStats),
    default: Object.fromEntries(L.MonsterDefault.slice(1).map(r => [r[1], Number(r[2])]))
  };
  const modPool = L.MonsterMods.slice(1).map((r, i) => ({ id: `poe2db-monster-mod:${i + 1}`, source_type: r[0], level: Number(r[1]), name: r[2], text: r[3] }));

  const mm = raw.extra['X:/us/Monster_Modifiers'];
  const archHtml = (mm.html.find(h => h.id === 'ArchnemesisMods') || {}).html || '';
  const seen = new Set();
  const rareMods = [];
  for (const m of archHtml.matchAll(/<div class="strong">([\s\S]*?)<\/div>([\s\S]*?)<\/div><\/div><\/div>/g)) {
    const name = stripHtml(m[1]).trim();
    const text = lines(m[2].replace(/<i [^>]*><\/i>/g, ''));
    const k = name + '|' + text.join('|');
    if (seen.has(k)) continue;
    seen.add(k);
    rareMods.push({ id: `poe2db-rare-mod:${rareMods.length + 1}`, name, text });
  }

  const ws = raw.extra['X:/us/Waystones'];
  const table = id => {
    const h = (ws.html.find(x => x.id === id) || {}).html || '';
    return [...h.matchAll(/<tr><td>([\s\S]*?)<\/td><td>([\s\S]*?)<\/td><td>([\s\S]*?)<\/td><\/tr>/g)].map(m => [stripHtml(m[1]).trim(), stripHtml(m[2]).trim(), lines(m[3])]);
  };
  const waystoneMods = [
    ...table('WaystonesMods').map(r => ({ pool: 'waystone', level: num(r[0]), affix: r[1].toLowerCase(), text: r[2] })),
    ...table('DesecratedWaystoneMods').map(r => ({ pool: 'desecrated', level: num(r[0]), affix: r[1].toLowerCase(), text: r[2] }))
  ].filter(r => r.text.length).map((r, i) => ({ id: `poe2db-waystone-mod:${i + 1}`, ...r }));
  const penaltyPane = ws.panes.find(p => p.id === 'LevelResistPenalty');
  const resistPenalty = penaltyPane.rows.slice(1).map(r => ({ from_level: Number(r[0]), resist_penalty: Number(r[1]) }));
  const waystoneTiers = Array.from({ length: 16 }, (_, i) => ({ tier: i + 1, area_level: 65 + i }));

  const out = {
    _source: raw.meta.source,
    _retrieved_at: raw.meta.retrieved_at,
    _note: 'poe2db 몬스터·보스 상세 페이지 수집본을 정리한 자료. 능력치는 각 페이지 기본 레벨 값(sample_level)과 배수이며 맵·버프·아틀라스 보너스는 포함하지 않음.',
    monsters, rarity, monster_mod_pool: modPool, rare_monster_mods: rareMods,
    waystone_mods: waystoneMods, waystone_tiers: waystoneTiers, player_resist_penalty: resistPenalty
  };
  return out;
}

module.exports = { build };

if (require.main === module) {
  const out = build();
  fs.writeFileSync(OUTPUT, JSON.stringify(out) + '\n');
  const vs = out.monsters.flatMap(m => m.variants);
  console.log(`monsters ${out.monsters.length} (boss ${out.monsters.filter(m => m.kind === 'boss').length}, pinnacle ${out.monsters.filter(m => m.kind === 'pinnacle_boss').length}) variants ${vs.length}`);
  console.log(`with level ${vs.filter(v => v.sample_level).length}, with resist ${vs.filter(v => v.resistances).length}, skills ${vs.reduce((a, v) => a + v.skills.length, 0)}`);
  console.log(`rare mods ${out.rare_monster_mods.length}, monster mods ${out.monster_mod_pool.length}, waystone mods ${out.waystone_mods.length}, resist penalty ${out.player_resist_penalty.length}`);
}
