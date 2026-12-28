// 처음 온 사람이 보는 기본 빌드를 미리 계산해 dist/made.json에 적는다: node made.js <dist 폴더>
const fs = require('fs'),
  vm = require('vm'),
  dir = process.argv[2] + '/';
const D = JSON.parse(fs.readFileSync(dir + 'data.json', 'utf8'))[0];
D.G0 = D.G;
D.G = [...D.G, ...(D.GR || [])];
const files = ['engine', 'calc', 'sets', 'resist', 'import', 'roles', 'advise', 'spirit', 'export', 'def'];
vm.runInThisContext(files.map(f => fs.readFileSync(`${dir}${f}.js`, 'utf8')).join('\n;'));
const [makeEngine, makeCalc, makeDef, makeSurv] = vm.runInThisContext('[makeEngine, makeCalc, makeDef, makeSurv]');
const E = makeEngine(D, D.ASC, D.SPI),
  K = makeCalc(D, E),
  DFN = (K.dfn = makeDef(D, E));
E.opt.pickSup = K.pickSup;
E.opt.nodeVal = K.nodeVal;
E.opt.objective = K.objective;
K.surv = makeSurv(DFN);
for (const k in K.ON) delete K.ON[k];
// 값은 app/core/base.js의 S 첫 값과 같아야 한다. 다르면 화면이 새로 계산할 뿐 틀린 값이 나오지는 않는다
const main = D.G.findIndex(g => g.n === 'Lightning Arrow');
E.make({ cls: 0, asc: 'Deadeye', main, style: 'bal', lv: 90, weapon: 'bow', uni: 1, boost: [], qp: 0 });
fs.writeFileSync(dir + 'made.json', JSON.stringify(E.madeOut()));
