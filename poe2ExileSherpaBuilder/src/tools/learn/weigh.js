// 모아 둔 후보로 10만점 표의 배분을 견준다: 기준 방식과 몇 개 맞는지, 지금 표보다 화력이 얼마나 달라지는지
//   node tools/learn/weigh.js <빌드 목록.txt> <후보 폴더> [화력 기본 회복 추가기제]   예: ... 31000 35000 23000 11000
// 배분을 안 적으면 항목마다 점수를 옮겨 가며 둘레의 표를 모두 재 본다. 빌드를 다시 만들지 않아 몇 초면 끝난다
const fs = require('fs'), path = require('path');
const [list, dir, ...num] = process.argv.slice(2);
const { E } = require('../../engine/load.js').boot(path.resolve(__dirname, '../../../dist'));
const T = fs.readdirSync(dir).filter(f => /^pool-\d+\.jsonl$/.test(f)).flatMap(f => fs.readFileSync(path.join(dir, f), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l))).filter(t => !t.no);
const kind = (ci, life, es) => (ci ? 'ci' : es >= 0.5 * life ? 'mix' : 'life');
const R = fs.readFileSync(list, 'utf8').split('\n').filter(Boolean).map(l => {
  const [asc, main, , ci, life, es] = l.split(':');
  return { want: kind(+ci >= 50, +life, +es), t: T.filter(t => t.asc === asc && t.main === main) };
}).filter(r => r.t.length);
const K4 = ['off', 'base', 'rec', 'aid'];
const pick = (r, B) => {
  E.opt.score = { bal: B };
  const P = E.points(r.t, 'bal');
  return r.t[P.reduce((m, p, i) => (p.total > P[m].total ? i : m), 0)];
};
const now = R.map(r => pick(r, E.SCORE.bal));
const line = B => {
  const L = R.map(r => pick(r, B)), d = L.map((t, i) => Math.log(t.dps / now[i].dps));
  return { B, ok: L.filter((t, i) => kind(t.ci, t.d.life, t.d.es) === R[i].want).length, dps: Math.exp(d.reduce((a, b) => a + b, 0) / d.length), low: d.filter(v => v < -0.3).length };
};
const show = z => console.log(K4.map(k => String(z.B[k]).padStart(6)).join(' '), `| 방식 일치 ${z.ok}/${R.length} | 화력 ${z.dps.toFixed(3)}배 | 크게 떨어진 빌드 ${z.low}`);
console.log('  화력   기본   회복 추가기제');
show(line(E.SCORE.bal));
if (num.length === 4) show(line(Object.fromEntries(K4.map((k, i) => [k, +num[i]]))));
else {
  const L = [];
  for (let base = 25000; base <= 45000; base += 5000) for (let rec = 10000; rec <= 35000; rec += 5000) for (let aid = 5000; aid <= 20000; aid += 5000) L.push(line({ off: 100000 - base - rec - aid, base, rec, aid }));
  L.filter(z => z.dps >= 0.97).sort((a, b) => b.ok - a.ok || b.dps - a.dps).slice(0, 12).forEach(show);
}
