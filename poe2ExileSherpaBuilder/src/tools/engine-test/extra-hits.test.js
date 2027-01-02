// 유탄 두 번째 폭발, 볼트 추가 장전, 반복이 DPS에 들어가는지. 빌드 다음에 node tools/engine-test/extra-hits.test.js
const test = require('node:test'), assert = require('node:assert'), path = require('path');
const { D, E, K } = require('../../engine/load.js').boot(path.resolve(__dirname, '../../../dist'));
const mk = (asc, skill) => {
  const cls = D.C.findIndex(c => c.as_.some(a => a[0] === asc)), g = D.G0.find(z => z.n === skill);
  const r = E.make({ cls, asc, main: D.G.indexOf(g), lv: 95, style: 'bal', weapon: E.weaponsFor(g, D.C[cls].n, asc)[0], boost: [], uni: 1, qp: 0, fast: 1 });
  r.U.main = [];
  r.A.order = []; // 전직 노드의 같은 효과가 섞이지 않게
  return r;
};
// 문구나 보조젬을 더했을 때 DPS가 몇 배가 되는지
const dps = r => E.opt.rate(r, {})[0];
// 한 번 쓸 때 나가는 횟수. DPS에는 겹치지 않는 점화 같은 것도 섞여 있어 확률 검사는 이것으로 한다
const times = r => K.calc(r, { boss: 1, q: 0.75, uni: {} }, []).a.sl; // 이미 찍은 패시브는 빼고 잰다
const line = (r, ...L) => ratio(r, dps, L), uses = (r, ...L) => ratio(r, times, L);
const ratio = (r, dps, L) => {
  const s = r.E.find(z => z.name === '무기'), m = s.mods, a = dps(r);
  s.mods = [...m, ...L.map(t => [t, t])];
  const b = dps(r);
  s.mods = m;
  return b / a;
};
const gem = (r, n) => {
  const a = dps(r);
  r.U.main = [{ s: D.P.find(p => p.n === n), v: 0, pct: 0 }];
  const b = dps(r);
  r.U.main = [];
  return b / a;
};
const near = (a, b, e = 0.002) => assert.ok(Math.abs(a - b) < e, `${a} ≠ ${b}`);
const TWICE = 'Grenades have 15% chance to activate a second time', BOLT = 'Loads an additional bolt', SPELL = 'Repeatable Spells have 20% chance to Repeat an additional time', ATTACK = 'Repeatable Attacks have 20% chance to Repeat an additional time';
test('유탄 두 번째 폭발: 확률만큼 늘고, 유탄이 아니면 그대로다', () => {
  const r = mk('Gemling Legionnaire', 'Explosive Grenade');
  near(uses(r, TWICE), 1.15);
  near(uses(r, TWICE, TWICE), 1.3);
  assert.ok(line(r, TWICE) > 1.05);
  near(uses(mk('Tactician', 'Armour Piercing Rounds'), TWICE), 1);
});
test('볼트 추가 장전과 재장전 보조젬: 재장전이 드물수록 오르고, 석궁 볼트 스킬에만 붙는다', () => {
  const r = mk('Tactician', 'Armour Piercing Rounds'), a = line(r, BOLT), b = line(r, BOLT, BOLT);
  assert.ok(a > 1.001 && b > a && b - a < a - 1 + 1e-9, `${a} ${b}`);
  assert.ok(gem(r, 'Double Barrel III') > 1.001);
  assert.ok(gem(r, 'Double Barrel III') > gem(r, 'Double Barrel I'));
  assert.ok(gem(r, 'Ammo Conservation II') > gem(r, 'Ammo Conservation I'));
  assert.ok(gem(r, 'Nimble Reload') > 1.001);
  assert.ok(line(r, 'Ammunition Skills load 125% increased number of Bolts') > a);
  near(line(mk('Deadeye', 'Ice Shot'), BOLT), 1);
});
test('반복: 확률만큼 더 나가고 그만큼 느려지며, 반복 가능 태그가 있는 공격·주문에만 붙는다', () => {
  const k = 1.2 / 1.01;
  near(uses(mk('Chronomancer', 'Comet'), SPELL), k);
  near(uses(mk('Chronomancer', 'Comet'), ATTACK), 1);
  near(uses(mk('Deadeye', 'Ice Shot'), ATTACK), k);
  near(uses(mk('Titan', 'Earthshatter'), ATTACK), 1);
});
