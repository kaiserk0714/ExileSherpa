// 보조젬 판정 검사: 메카닉 자료의 판정이 게임 원본 조건(data.json의 PoB 후위식)과 모든 조합에서 같은지 본다. 빌드 다음에 실행
const test = require('node:test'), assert = require('node:assert');
const fs = require('fs'), path = require('path');
const SRC = path.resolve(__dirname, '../..'), DIST = path.resolve(SRC, '../dist');
const makeMech = require('../../engine/mech.js');
const { loadMechanics } = require('../../engine/load.js');
const D = JSON.parse(fs.readFileSync(path.join(SRC, 'data/data.json'), 'utf8'))[0];
const M = makeMech(loadMechanics(DIST));
// 기준: PoB calcLib.canGrantedEffectSupportActiveSkill과 같은 순서 계산
const rpn = (L, T) => {
  const s = [];
  for (const x of L) {
    if (x === 'OR') { const b = s.pop(), a = s.pop(); s.push(a || b); }
    else if (x === 'AND') { const b = s.pop(), a = s.pop(); s.push(a && b); }
    else if (x === 'NOT') s.push(!s.pop());
    else s.push(T.has(x));
  }
  return s.some(Boolean);
};
const want = (g, s) => !(s.x.length && rpn(s.x, new Set(g.st))) && (!s.q.length || rpn(s.q, new Set(s.im ? g.st : [...g.st, ...g.mt])));

test('제외 조건의 순서가 원본과 같다', () => {
  for (const p of D.P) assert.deepStrictEqual([...(M.find(p.n, 'support_gem').support_effects.excludes || [])], p.x, p.n);
});
test('모든 스킬×보조젬 판정이 원본 조건과 같다', () => {
  const bad = [];
  let n = 0;
  for (const g of D.G) for (const p of D.P) { n++; if (M.canSupport(g.n, p.n).ok !== want(g, p)) bad.push(`${g.n} + ${p.n}`); }
  assert.ok(n > 100000, String(n));
  assert.deepStrictEqual(bad.slice(0, 10), [], `${bad.length}/${n}`);
});
test('엔진의 fits가 메카닉 판정을 쓴다', () => {
  const { loadEngine } = require('../../engine/load.js');
  const { makeEngine, addGranted } = loadEngine();
  D.G0 = D.G; D.G = [...D.G, ...(D.GR || [])]; addGranted(D, M);
  let used = 0;
  const E = makeEngine(D, D.ASC, D.SPI, { ...M, canSupport: (...a) => (used++, M.canSupport(...a)) });
  assert.strictEqual(E.fits(D.G.find(g => g.n === 'Ancestral Cry'), D.P.find(p => p.n === 'Armour Implosion')), true);
  assert.ok(used > 0);
});
