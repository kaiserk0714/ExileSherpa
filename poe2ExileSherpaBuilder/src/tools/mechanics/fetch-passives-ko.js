// Snapshots Korean passive-tree effect text and class-specific node variants from POE2DB.
// Usage: node fetch-passives-ko.js
const fs = require('fs');
const path = require('path');

const url = lang => `https://poe2db.tw/data/passive-skill-tree/1.0/data_${lang}.json`;
const load = async lang => {
  const response = await fetch(url(lang));
  if (!response.ok) throw new Error(`${url(lang)}: HTTP ${response.status}`);
  return response.json();
};

(async () => {
  const [ko, en] = await Promise.all([load('kr'), load('us')]);
  const nodes = {};
  for (const [id, node] of Object.entries(ko.nodes)) {
    if (!node.name && !node.stats?.length) continue;
    nodes[id] = { name: node.name, stats: node.stats || [] };
    if (node.variantEffects) nodes[id].variants = Object.fromEntries(node.variantEffects.map(v => [v.effect, v.stats || []]));
  }

  const overrides = {};
  ko.classes.forEach((koClass, classIndex) => {
    const enClass = en.classes[classIndex];
    const owners = [[koClass, enClass], ...(koClass.ascendancies || []).map((a, i) => [a, enClass.ascendancies[i]])];
    for (const [koOwner, enOwner] of owners) {
      for (const [nodeId, overrideId] of Object.entries(koOwner.overridePairs || {})) {
        const koNode = ko.skillOverrides[overrideId];
        const enNode = en.skillOverrides[overrideId];
        if (!koNode?.stats?.length || !enNode) continue;
        const list = overrides[nodeId] ||= [];
        let entry = list.find(x => x.override_id === overrideId);
        if (!entry) {
          entry = { override_id: overrideId, owners: [], name: enNode.name, name_ko: koNode.name, stats: enNode.stats, stats_ko: koNode.stats };
          list.push(entry);
        }
        entry.owners.push({ name: enOwner.name, name_ko: koOwner.name });
      }
    }
  });

  const out = { source_url: url('kr'), retrieved_at: new Date().toISOString().slice(0, 10), nodes, overrides };
  fs.writeFileSync(path.join(__dirname, 'poe2db-passives-ko.json'), JSON.stringify(out));
  console.log(`nodes ${Object.keys(nodes).length}, nodes with class variants ${Object.keys(overrides).length}`);
})();
