// 메카닉 묶음 나누기 검사: 빌드(build.sh) 다음에 node tools/mechanics/mech-parts.test.js
const test = require('node:test'), assert = require('node:assert');
const fs = require('fs'), path = require('path'), vm = require('vm');
const DIST = path.resolve(__dirname, '../../../dist');
const makeMech = require('../../engine/mech.js');
const { loadMechanics } = require('../../engine/load.js');
const LIMIT = 25 * 1024 * 1024; // Cloudflare 파일 하나의 최대 크기
const read = names => {
  const box = { window: {} };
  vm.createContext(box);
  for (const n of names) vm.runInContext(fs.readFileSync(path.join(DIST, 'mechanics', `mechanics-data-${n}.js`), 'utf8'), box);
  return box.window.MECHANICS_DATA;
};

test('dist의 모든 파일이 25MiB보다 작다', () => {
  for (const f of fs.readdirSync(DIST, { recursive: true })) {
    const s = fs.statSync(path.join(DIST, f));
    if (s.isFile()) assert.ok(s.size < LIMIT, `${f} ${s.size}`);
  }
});
test('예전 합본은 남지 않는다', () => assert.ok(!fs.existsSync(path.join(DIST, 'mechanics/mechanics-data.js'))));
test('나눈 묶음의 내용이 jsonl 원본과 같다', () => {
  const M = makeMech(loadMechanics(DIST));
  for (const [k, f] of Object.entries(M.FILE)) {
    const want = fs.readFileSync(path.join(DIST, 'mechanics', f), 'utf8').trim().split('\n').map(l => JSON.parse(l));
    assert.deepStrictEqual(JSON.parse(JSON.stringify(M.raw[k])), want, k);
  }
});
test('빌드 화면은 스킬·장비 묶음만으로 시작하고, 몬스터 자료를 부르면 멈춘다', () => {
  const M = makeMech(read(['skill', 'gear']), 'build');
  assert.ok(M.granted().length > 0);
  assert.throws(() => M.env, /몬스터/);
});
test('시뮬레이션은 몬스터 묶음이 없으면 시작하지 않는다', () => assert.throws(() => makeMech(read(['skill', 'gear'])), /monsterDetails/));
test('빌드 화면도 스킬·장비 묶음이 없으면 시작하지 않는다', () => {
  assert.throws(() => makeMech(read(['skill']), 'build'), /passiveNodes/);
  assert.throws(() => makeMech(undefined, 'build'), /메카닉 자료/);
});
test('사이트와 뷰어가 읽는 묶음', () => {
  const has = (f, n) => fs.readFileSync(path.join(DIST, f), 'utf8').includes(`mechanics-data-${n}.js?v=`);
  for (const f of ['index.html', '../../poe2.html']) assert.deepStrictEqual(['skill', 'gear', 'monster'].map(n => has(f, n)), [true, true, false], f);
  assert.deepStrictEqual(['skill', 'gear', 'monster'].map(n => has('mechanics/index.html', n)), [true, true, true]);
});
