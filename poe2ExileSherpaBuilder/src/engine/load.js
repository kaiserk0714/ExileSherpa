// node 도구에서 엔진을 불러온다: engine/files.txt 순서대로 이어 붙여 전역에 올린다
// 사이트는 index.html이 같은 순서로 script를 붙인다
const fs = require('fs'), path = require('path'), vm = require('vm');
const DIR = __dirname;
const FILES = fs.readFileSync(path.join(DIR, 'files.txt'), 'utf8').split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#'));
function loadEngine() {
  if (!global.__engineLoaded) {
    vm.runInThisContext(FILES.map(f => fs.readFileSync(path.join(DIR, f + '.js'), 'utf8')).join('\n;'));
    global.__engineLoaded = true;
  }
  return vm.runInThisContext('({ makeWeapons, makeMech, makeEngine, makeCalc, makeDef, makeSurv, makeSets, makeRes, makeGearFill, makeImport, makeRoles, makeAdvise, makeSpirit, pobXML, gameBuild, addGranted, Companion, SimCore, GearPlan })');
}
// 메카닉 자료 묶음(dist/mechanics/mechanics-data-*.js)을 전부 읽는다. 하나라도 없으면 멈춘다
function loadMechanics(dist) {
  const box = vm.createContext({ window: {} });
  for (const p of Object.keys(require('./mech.js').PARTS)) {
    const f = path.join(dist, 'mechanics', `mechanics-data-${p}.js`);
    if (!fs.existsSync(f)) throw new Error(`메카닉 자료가 없어 엔진을 시작할 수 없어요: ${f}`);
    vm.runInContext(fs.readFileSync(f, 'utf8'), box);
  }
  return box.window.MECHANICS_DATA;
}
// 게임 자료. 사이트(dist/data.json)와 같게 종자 기본값(D.SQ)을 붙인다 (build.sh와 같음)
const loadData = () => {
  const d = path.join(DIR, '../data'), D = JSON.parse(fs.readFileSync(path.join(d, 'data.json'), 'utf8'))[0];
  D.SQ = JSON.parse(fs.readFileSync(path.join(d, 'squire.json'), 'utf8'));
  return D;
};
// 사이트(app/core/base.js)와 같은 순서로 엔진을 세운다. 검사와 도구가 같이 쓴다
function boot(dist) {
  const L = loadEngine(), D = loadData(), M = L.makeMech(loadMechanics(dist));
  D.G0 = D.G;
  D.G = [...D.G, ...(D.GR || [])];
  L.addGranted(D, M);
  const E = L.makeEngine(D, D.ASC, D.SPI, M), K = L.makeCalc(D, E), RES = L.makeRes(D, E);
  K.dfn = L.makeDef(D, E);
  K.surv = L.makeSurv(K.dfn);
  Object.assign(E.opt, { pickSup: K.pickSup, nodeVal: K.nodeVal, objective: K.objective });
  E.opt.rate = (r, uni) => {
    const n = r.T.order;
    r.at3 = K.dfn(r, n, uni || {}, null);
    r.dex = r.at3.dex; // 명중 계산용 실제 민첩 (화면 계산과 같음)
    const x = K.calc(r, { boss: 1, q: 0.75, uni: uni || 0 }, n);
    return x && [K.mix(K.shocked(x.a), K.shocked(x.b), 0.4), K.surv.run(r, n, uni)];
  };
  const GF = L.makeGearFill(D, E, M, RES, K);
  E.opt.resist = GF.resist;
  E.opt.fill = GF.fill;
  E.opt.uniques = GF.uniques;
  return { ...L, D, M, E, K, RES, ...GF };
}
const engineHash = () => require('crypto').createHash('sha1').update(FILES.map(f => fs.readFileSync(path.join(DIR, f + '.js'), 'utf8')).join('\n')).digest('hex').slice(0, 8);
module.exports = { FILES, loadEngine, loadMechanics, loadData, boot, engineHash };
