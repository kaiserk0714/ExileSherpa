/* global makeMech, addGranted, makeEngine, makeCalc, makeDef, makeRes, makeSurv, makeGearFill */
// 엔진 부품을 이어 붙인다. 사이트(app/core/base.js), 뒤에서 계산하는 일꾼(engine-worker.js), 검사·도구(load.js, made.js)가 모두 이 함수를 쓴다
// 게임 자료에 메카닉 자료를 얹어 엔진이 읽을 모양으로 만든다. 전직·장비가 주는 스킬(gr)은 D.G 뒤에 붙고, 젬 목록에는 D.G0만 쓴다
function readyData(D, parts) {
  D.G0 = D.G;
  D.G = [...D.G, ...(D.GR || [])];
  const MECH = makeMech(parts, 'build'); // 몬스터 묶음은 빌드 계산에서 읽지 않는다
  addGranted(D, MECH);
  return MECH;
}
function wireEngine(D, MECH) {
  const E = makeEngine(D, D.ASC, D.SPI, MECH),
    K = makeCalc(D, E),
    DFN = (K.dfn = makeDef(D, E)),
    RES = makeRes(D, E);
  K.surv = makeSurv(DFN);
  Object.assign(E.opt, { pickSup: K.pickSup, nodeVal: K.nodeVal, objective: K.objective, softOf: K.softOf });
  E.opt.rate = (r, uni) => {
    const L = r.T.order;
    r.at3 = DFN(r, L, uni || {}, null);
    r.dex = r.at3.dex; // 명중 계산용 실제 민첩 (화면 계산과 같음)
    const x = K.calc(r, { boss: 1, q: 0.75, uni: uni || 0 }, L);
    if (!x) return x;
    Object.assign(r.at3.ux, r.at3.leech()); // 흡수는 방금 잰 DPS로 다시 잰다
    const s = K.surv.split(r, L, uni, r.at3);
    return [K.mix(K.shocked(x.a), K.shocked(x.b), 0.4), K.surv.join(s, r.P), s, x.a.dps];
  };
  const GF = makeGearFill(D, E, MECH, RES, K);
  Object.assign(E.opt, { resist: GF.resist, fill: GF.fill, uniques: GF.uniques });
  /* 추천 빌드는 켜 둔 조건이나 앞서 본 캐릭터의 설정과 상관없이 늘 같게 만든다 */
  for (const f of ['make', 'attempt', 'finish']) {
    const g = E[f];
    E[f] = (...a) => {
      const on = { ...K.ON };
      for (const k in K.ON) delete K.ON[k];
      try {
        return g(...a);
      } finally {
        Object.assign(K.ON, on);
      }
    };
  }
  return { E, K, DFN, RES, GF };
}
if (typeof module !== 'undefined') module.exports = { wireEngine, readyData };
