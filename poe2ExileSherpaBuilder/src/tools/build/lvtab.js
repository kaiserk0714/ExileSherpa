// 낮은 레벨 추천 장비용 자료를 data.json에 굽는다: 레벨별 베이스(BL)와 옵션이 레벨마다 가질 수 있는 가장 높은 수치(LT)
const fs = require('fs'), D0 = JSON.parse(fs.readFileSync('data.json')), D = D0[0], KO = JSON.parse(fs.readFileSync('../../dist/ko.json')), AF = JSON.parse(fs.readFileSync('affix.json'));
const tkey = l => l.replace(/[+-]?(?:\(-?[\d.]+-+[\d.]+\)|\d+(?:\.\d+)?)/g, '#').toLowerCase(), RFX = /^(Runeforged|Runemastered|Runefather's) /, BL = {}, LT = {};
for (const k in D.B) {
  if (/^(Jewel|Flask|Charm)/.test(k)) continue; const mn = Math.min(...D.B[k].map(b => b[2])), A = Object.keys(KO.B).filter(n => KO.B[n][1] === k && AF.B[n] && !RFX.test(n) && /[가-힣]/.test(KO.B[n][0]));
  const L = A.filter(n => KO.B[n][2] < mn).sort((a, b) => KO.B[b][2] - KO.B[a][2]).map(n => [n, KO.B[n][0], KO.B[n][2]]); if (L.length) BL[k] = L;
}
// 추천 장비가 쓰는 옵션 문구
const E = require('../../engine/engine.js')(D, fs.readFileSync('input/asc.txt', 'utf8'), fs.readFileSync('input/spirit.txt', 'utf8')), use = {};
for (let c = 0; c < D.C.length; c++) for (const a of [D.C[c].as_[0]]) D.G.forEach((g, i) => { if (!E.isMain(g) || (i + c) % 3) return; let r; try { r = E.make({ cls: c, asc: a[0], main: i, lv: 90, style: 'bal', q: 1 }); } catch (e) { return; } for (const s of r.E) for (const m of s.mods) (use[s.key] = use[s.key] || new Set()).add(tkey(m[0])); });
for (const k in use) {
  const b = [...(D.B[k] || []).map(b => b[0]), ...(BL[k] || []).map(b => b[0])].find(n => AF.B[n]); if (!b) continue; const T0 = new Set([...AF.B[b], 'default']), t0 = k.split('|')[0], O = {}; for (const x of ['genesis_tree_caster', 'genesis_tree_minion']) T0.delete(x);
  AF.G.forEach(g => { if (g[4] || g[5] && !g[5].includes(t0)) return; for (const t of g[2]) { if (t[1].length !== 1) continue; const w = AF.W[t[2]].find(w => T0.has(w[0])); if (!w || !(w[1] > 0)) continue; const key = tkey(t[1][0]); if (!use[k].has(key)) continue; const n = [...t[1][0].matchAll(/\((-?[\d.]+)-(-?[\d.]+)\)|\d+(?:\.\d+)?/g)].map(m => m[1] ? (+m[1] + +m[2]) / 2 : +m[0]).map(v => +v.toFixed(1)); (O[key] = O[key] || []).push([t[0], ...n]); } });
  for (const x in O) O[x].sort((a, b) => a[0] - b[0]); if (Object.keys(O).length) LT[k] = O;
}
D.BL = BL; D.LT = LT; fs.writeFileSync('data.json', JSON.stringify(D0)); const miss = Object.entries(use).flatMap(([k, S]) => [...S].filter(x => !LT[k]?.[x]).map(x => k + ' ' + x));
console.log('레벨별 자료', Object.keys(BL).length, Object.keys(LT).length, '없는 문구', miss.length); if (process.argv[2]) console.log(miss.join('\n'), JSON.stringify(LT['Two Hand Mace|']));
