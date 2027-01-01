// 처음 온 사람이 보는 기본 빌드를 미리 계산해 dist/made.json에 적는다: node made.js <dist 폴더>
const fs = require('fs'),
  vm = require('vm'),
  dir = process.argv[2] + '/';
const D = JSON.parse(fs.readFileSync(dir + 'data.json', 'utf8'))[0];
D.G0 = D.G;
D.G = [...D.G, ...(D.GR || [])];
// 엔진은 engine/files.txt 순서로 불러오고, 메카닉 자료를 먼저 읽는다 (사이트 app/core/base.js와 같은 순서)
const { loadEngine, loadMechanics } = require('../../engine/load.js');
const { makeMech, makeEngine, makeCalc, makeDef, makeSurv, makeRes, makeGearFill, addGranted } = loadEngine();
const MECH = makeMech(loadMechanics(process.argv[2]));
addGranted(D, MECH);
const E = makeEngine(D, D.ASC, D.SPI, MECH),
  K = makeCalc(D, E),
  DFN = (K.dfn = makeDef(D, E));
E.opt.pickSup = K.pickSup;
E.opt.nodeVal = K.nodeVal;
E.opt.objective = K.objective;
K.surv = makeSurv(DFN);
// 사이트(app/core/base.js)와 같은 평가·장비 고르기를 쓴다
E.opt.rate = (r, uni) => {
  const L = r.T.order;
  r.at3 = DFN(r, L, uni || {}, null);
  r.dex = r.at3.dex; // 명중 계산용 실제 민첩 (화면 계산과 같음)
  const x = K.calc(r, { boss: 1, q: 0.75, uni: uni || 0 }, L);
  return x && [K.mix(K.shocked(x.a), K.shocked(x.b), 0.4), K.surv.run(r, L, uni)];
};
const GF = makeGearFill(D, E, MECH, makeRes(D, E), K);
E.opt.resist = GF.resist;
E.opt.fill = GF.fill;
E.opt.uniques = GF.uniques;
for (const k in K.ON) delete K.ON[k];
// 값은 app/core/base.js의 S 첫 값과 같아야 한다. 다르면 화면이 새로 계산할 뿐 틀린 값이 나오지는 않는다
const main = D.G.findIndex(g => g.n === 'Lightning Arrow');
E.make({ cls: 0, asc: 'Deadeye', main, style: 'bal', lv: 90, weapon: 'bow', uni: 1, boost: [], qp: 0 });
fs.writeFileSync(dir + 'made.json', JSON.stringify(E.madeOut()));
