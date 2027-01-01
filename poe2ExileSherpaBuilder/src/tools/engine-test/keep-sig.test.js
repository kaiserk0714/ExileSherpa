// 브라우저에 남겨 둔 계산 결과를 버리는 기준(keepSig)이 엔진 파일과 메카닉 자료를 모두 보는지 검사한다. 빌드 다음에 실행
const test = require('node:test'), assert = require('node:assert');
const fs = require('fs'), path = require('path');
const SRC = path.resolve(__dirname, '../..');
test('엔진 파일이나 메카닉 자료가 하나라도 바뀌면 남겨 둔 결과를 쓰지 않는다', () => {
  const src = fs.readFileSync(path.join(SRC, 'app/core/base.js'), 'utf8');
  const fn = src.slice(src.indexOf('const keepSig ='), src.indexOf('const keepDb ='));
  const html = fs.readFileSync(path.join(SRC, '../dist/index.html'), 'utf8');
  const urls = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => 'https://x/' + m[1]);
  const sig = list => new Function('document', 'DURL', 'E', fn + '; return keepSig(0);')({ scripts: list.map(s => ({ src: s })) }, '', { opt: { rate: 0 } });
  const base = sig(urls), need = urls.filter(u => !/boot\.js/.test(u));
  assert.ok(need.length >= 17, String(need.length));
  for (const u of need) assert.notEqual(sig(urls.map(x => (x === u ? x.replace(/v=\w+/, 'v=00000000') : x))), base, u);
});
