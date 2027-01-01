// 점수표 학습용 후보 모으기: 빌드마다 생존 방식 네 가지를 화력·생존 배분 세 가지로 만들어 항목별 값을 적는다
//   node tools/learn/pool.js <빌드 목록.txt> <결과 폴더> [몇 번째 0~] [몇 개로 나눔]
// 빌드 목록은 한 줄에 "전직:주력 스킬:레벨:카오스 면역 비율%:생명력:보호막". 뒤의 세 수치는 견줄 기준이며, 외부 통계 수치는 저장소에 넣지 않는다
const fs = require('fs'), path = require('path');
const [list, out, part = 0, of = 1] = process.argv.slice(2);
const { D, E, K } = require('../../engine/load.js').boot(path.resolve(__dirname, '../../../dist'));
const F = path.join(out, `pool-${part}.jsonl`), B = E.SCORE.bal;
const done = new Set(fs.existsSync(F) ? fs.readFileSync(F, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l).k) : []);
const nums = d => ({ ...Object.fromEntries(Object.entries(d).filter(z => typeof z[1] === 'number').map(([k, v]) => [k, v === Infinity ? 1e9 : v])), rc: d.rc });
let i = 0;
for (const w of [1, 0.55, 1.75])
  for (const l of fs.readFileSync(list, 'utf8').split('\n').filter(Boolean))
    for (const mode of E.MODES) {
      if (i++ % of !== +part) continue;
      const [asc, main] = l.split(':'), k = [asc, main, w, mode].join('|');
      if (done.has(k)) continue;
      E.opt.score = { bal: { off: B.off, base: B.base * w, rec: B.rec * w, aid: B.aid * w } };
      const cls = D.C.findIndex(c => c.as_.some(a => a[0] === asc)), g = D.G0.find(z => z.n === main), weapon = E.weaponsFor(g, D.C[cls].n, asc)[0];
      const z = E.attempt({ cls, asc, main: D.G.indexOf(g), lv: 95, style: 'bal', weapon, boost: [], uni: 1, qp: 1 }, mode);
      const d = z && K.dfn(z.r, z.r.T.order, z.r.uq?.uni || {}, null);
      fs.appendFileSync(F, JSON.stringify(z ? { k, asc, main, w, mode, ci: !!z.r.P.ci, dps: z.dps, x: z.x, d: nums(d), g: nums(K.surv.guard(z.r, d)) } : { k, no: 1 }) + '\n');
    }
