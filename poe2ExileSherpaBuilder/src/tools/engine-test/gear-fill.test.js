// 장비 옵션 고르기(engine/gear-fill.js) 검사. 빌드 다음에 node tools/engine-test/gear-fill.test.js
const test = require('node:test'), assert = require('node:assert');
const path = require('path');
const SRC = path.resolve(__dirname, '../..'), ENG = require('../../engine/load.js');
const X = ENG.boot(path.resolve(SRC, '../dist')), { D, E, K, M } = X;
const A = JSON.parse(require('fs').readFileSync(path.resolve(SRC, '../dist/affix.json'), 'utf8'));
const opts = (asc, main, more) => { const c = D.C.findIndex(z => z.as_.some(a => a[0] === asc)), g = D.G.find(z => z.n === main); return { cls: c, asc, main: D.G.indexOf(g), lv: 95, style: 'bal', weapon: E.weaponsFor(g, D.C[c].n, asc)[0], boost: [], uni: 1, qp: 1, ...more }; };
const N = /\(-?[\d.]+-[\d.]+\)|-?\d+(?:\.\d+)?/g, key = l => l.replace(/[+-]?(?:\([\d.]+-[\d.]+\)|\d+(?:\.\d+)?)/g, '#');
const hi = l => Math.max(...(l.match(/[\d.]+/g) || [0]).map(Number));
// 그 베이스에 붙는 옵션: 문구 → [접두·접미, 가장 큰 값, 묶음]
const allow = base => {
  const tags = [...A.B[base], 'default'], o = new Map();
  for (const g of A.G) if (!g[0].includes(':') && !g[4]) for (const [lv, lines, wi] of g[2]) {
    const w = (A.W[wi] || []).find(z => tags.includes(z[0]));
    if (!w || w[1] <= 0) continue;
    for (const l of lines) { const k = key(l), q = o.get(k) || { types: new Set(), max: 0 }; q.types.add(g[1]); q.max = Math.max(q.max, hi(l)); o.set(k, q); }
  }
  return o;
};
const CASES = [['Stormweaver', 'Spark', 95], ['Deadeye', 'Lightning Arrow', 95], ['Titan', 'Boneshatter', 95], ['Knight', 'Eviscerate', 95], ['Infernalist', 'Fireball', 70], ['Invoker', 'Ice Strike', 40], ['Titan', 'Boneshatter', 12]];
for (const [a, g, lv] of CASES) {
  const r = E.generate(opts(a, g, { lv, surv: 'base' })), f = X.fill(r), rate = e => { const v = E.opt.rate({ ...r, E: e }); return r.P.offW * Math.log(v[0]) + r.P.svW * Math.log(v[1]); };
  test(`${a} ${g} ${lv}: 그 베이스에 붙는 옵션만, 접두 3·접미 3 안에서 고른다`, () => {
    for (const s of f.E) {
      const ok = allow(s.base[0]), z = f.log.filter(q => q.slot === s.id);
      assert.ok(z.filter(q => q.type === 'P').length <= 3 && z.filter(q => q.type === 'S').length <= 3, s.id);
      assert.strictEqual(new Set(z.map(q => q.group)).size, z.length, `${s.id} 같은 묶음이 두 번`);
      for (const m of s.mods) {
        const q = ok.get(key(m[0]));
        assert.ok(q, `${s.id} ${s.base[0]}에 안 붙는 옵션: ${m[0]}`);
        assert.ok(hi(m[0]) <= q.max, `${s.id} ${m[0]} 최대 ${q.max}`);
        assert.match(m[1], /[가-힣]/, `한글 없음: ${m[0]}`);
      }
    }
  });
  test(`${a} ${g} ${lv}: 저항을 기본 틀만큼 채우고 점수는 더 높다`, () => {
    const solve = e => { const z = { ...r, E: Object.assign(e.map(s => ({ ...s, m0: undefined, mods: s.mods.map(m => [...m]) })), { swap: r.E.swap }) }; return X.RES.solve(z, [{ nodes: r.T.order, slots: z.E, uni: {} }])[0]; };
    const gap = q => q.cap.reduce((n, c, i) => n + Math.max(0, c - q.t[i]), 0);
    assert.ok(gap(solve(f.E)) <= gap(solve(r.E)) + 1, `부족 ${gap(solve(f.E))} / 틀 ${gap(solve(r.E))}`);
    // 15레벨까지는 기본 틀이 마법 등급에 접두를 두 개 붙여(불가능한 장비) 비교하지 않는다
    if (lv > 15) assert.ok(rate(f.E) > rate(r.E), `${rate(f.E)} / ${rate(r.E)}`);
  });
  test(`${a} ${g} ${lv}: 정신력이 필요하면 그만큼 남긴다`, () => {
    const sp = e => e.reduce((n, s) => n + s.mods.reduce((k, m) => k + +(m[0].match(/^\+(\d+) to Spirit$/) || [0, 0])[1], 0), 0);
    assert.ok(sp(f.E) >= sp(r.E), `${sp(f.E)} / ${sp(r.E)}`);
  });
}
