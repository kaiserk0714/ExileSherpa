// PoB 대조 1단계: 주력으로 쓸 수 있는 모든 스킬의 빌드를 만들어 PoB 코드(xml)와 우리 계산값을 적는다
// 전직 효과, 보조 스킬, 버프를 빼고 주력만 남긴다 (PoB는 켜 둔 버프를 DPS에 더하고 우리는 따로 보여 주기 때문)
// 쓰기: (빌드 뒤) node tools/pob/check/export.js <결과 폴더>  →  python3 tools/pob/check/compare.py <PoB 폴더> <결과 폴더>
const fs = require('fs'), path = require('path'), SRC = path.resolve(__dirname, '../../..'), OUT = path.resolve(process.argv[2] || 'pob-check');
const { D, E, K, pobXML } = require(path.join(SRC, 'engine/load.js')).boot(path.resolve(SRC, '../dist'));
fs.mkdirSync(path.join(OUT, 'xml'), { recursive: true });
const boss = K.FOE.findIndex(f => f.k === 'PoB 설정 적'), out = [];
D.G0.filter(g => E.isMain(g)).forEach((g, i) => {
  let c = null;
  for (const k of D.C.keys()) {
    const C = D.C[(k + i) % D.C.length];
    for (const a of C.as_) if (E.weaponsFor(g, C.n, a[0]).length) { const sc = C.at[g.r.indexOf(Math.max(...g.r))]; if (!c || sc > c.sc) c = { C, a: a[0], sc }; }
  }
  if (!c) return;
  const w = E.weaponsFor(g, c.C.n, c.a)[0], r = E.generate({ cls: D.C.indexOf(c.C), asc: c.a, main: D.G.indexOf(g), lv: 90, style: 'bal', weapon: w, boost: [], uni: 0, qp: 0 });
  if (r.P.minion) return;
  const n = r.T.order;
  Object.assign(r, { F: [], S: { ...r.S, use: [], add: [] }, J: [], A: { ...r.A, order: r.A.order.filter(i => E.AN[c.a].get(i)?.t === 5) } });
  r.at3 = K.dfn(r, n, {}, null);
  r.dex = r.at3.dex;
  const parts = K.parts(r.P.g).map((p, j) => { const a = K.calc(r, { boss, q: 0.75, uni: 0, part: j }, n).a; return { l: p.l, hd: a.hd, hit: a.hit, rate: a.rate, cch: a.cch, hc: a.hc }; });
  const f = String(i).padStart(3, '0');
  fs.writeFileSync(path.join(OUT, 'xml', f + '.xml'), pobXML(D, r, E, n, {}, null, null, null));
  out.push({ f, skill: g.n, ko: g.k, asc: c.a, weapon: w, parts });
});
fs.writeFileSync(path.join(OUT, 'ours.json'), JSON.stringify(out));
console.log(`${out.length}개 스킬을 내보냈어요: ${OUT}`);
