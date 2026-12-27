// ---- 익명 사용 통계: 정해 둔 버튼·메뉴 이름만 모았다가 화면을 벗어날 때 보낸다
const ST = new Map(),
  stAdd = (kind, name, ms, fail) => {
    const k = `${kind} ${name}`,
      v = ST.get(k) || { kind, name, count: 0, timed: 0, ms: 0, fails: 0 };
    v.count++;
    if (ms !== undefined) {
      v.timed++;
      v.ms += Math.round(ms);
    }
    if (fail) v.fails++;
    ST.set(k, v);
  };
// 누른 횟수를 세는 버튼: [기록 이름, 찾는 방법, 통계 탭에 보이는 이름]
const ST_BTN = [
  ['import.open', '#imp', 'PoB 불러오기'],
  ['import.run', '#dlgo', '불러오기 실행'],
  ['export.pob', '#pob', 'PoB 내보내기'],
  ['save.open', '#svb', 'PoB 저장'],
  ['save.slot', '#svs', '지금 빌드 저장'],
  ['build.file', '#game', '빌드 파일'],
  ['trade.open', 'a[href*="pathofexile.com/trade"], a[href*="poe.game.daum.net/trade"]', '거래소'],
  ['trade.settings', '#trb', '거래소 설정'],
  ['gear.rec', '[data-gv="swap"]', '추천 장비'],
  ['build.summary', '#txt', '빌드 요약 복사'],
  ['guide.load', '#gyo', '가이드 불러오기'],
  ['build.restore', '#org', '빌드 되돌리기'],
  ['build.reset', '#rst', '초기화']
];
// 서버에 저장하는 동작: 시간과 실패까지 잰다
const ST_API = [
  [/^posts$/, 'post.write', '글 등록'],
  [/^posts\/\d+\/comments$/, 'comment.write', '댓글 등록'],
  [/^reports$/, 'report.send', '신고'],
  [/^messages$/, 'message.send', '문의 보내기'],
  [/^login$/, 'login', '로그인'],
  [/^signup/, 'signup', '가입']
];
const stWrap = (run, path, write) => {
  const hit = write && ST_API.find(a => a[0].test(path));
  if (!hit) return run();
  const t = performance.now();
  return run().then(
    d => (stAdd('btn', hit[1], performance.now() - t), d),
    e => {
      stAdd('btn', hit[1], performance.now() - t, 1);
      throw e;
    }
  );
};
{
  const bd0 = bdApi;
  bdApi = (path, method, body) => stWrap(() => bd0(path, method, body), path, method && method !== 'GET');
}
{
  const au0 = auApi;
  auApi = (path, body) => stWrap(() => au0(path, body), path, !!body);
}
const stHere = () => (bdOn ? `b.${bdV.board}` : curT());
let stAt = '';
const stMove = () => {
  const now = stHere();
  if (stAt && now && now !== stAt) stAdd('menu', `${stAt}>${now}`);
  stAt = now || stAt;
};
document.addEventListener(
  'click',
  e => {
    const hit = e.target.closest && ST_BTN.find(b => e.target.closest(b[1]));
    if (hit) stAdd('btn', hit[0]);
    stAt ||= stHere();
    setTimeout(stMove, 0);
  },
  true
);
addEventListener('popstate', () => setTimeout(stMove, 0));
const stSend = () => {
  if (!auCfg.stats || !ST.size) return;
  const all = [...ST.values()];
  ST.clear();
  for (let i = 0; i < all.length; i += 50)
    navigator.sendBeacon('/api/stats', new Blob([JSON.stringify({ events: all.slice(i, i + 50) })], { type: 'application/json' }));
};
document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && stSend());

// ---- 서버 관리의 '통계' 탭
const stName = n => ST_BTN.find(b => b[0] === n)?.[2] || ST_API.find(a => a[1] === n)?.[2] || n,
  stPlace = i => TABS.find(t => t[0] === i)?.[1] || BD_NAME[i.replace(/^b\./, '')] || i;
function stView(items, days) {
  const table = (head, rows) =>
      `<table class="bd-t ad-u ad-st"><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr>${
        rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('') ||
        `<tr><td colspan="${head.length}" class="e dim">아직 없습니다</td></tr>`
      }</table>`,
    of = k => items.filter(i => i.kind === k);
  return `<div class="ad-main two">${adBox(
    `<div class="ad-sub ad-per">${['1분', '10분', '30분', '1시간', '12시간'].map(t => adBtn(0, `disabled title="${'서버 준비 중입니다'}"`, t)).join('')}${[1, 7, 30].map(d => adBtn(d === +days, `data-sub="${d}"`, `${d}일`)).join('')}</div>`,
    table(
      ['버튼', '횟수', '평균 시간', '실패'],
      of('btn').map(i => [esc(stName(i.name)), i.count, i.avgMs === null ? '–' : `${(i.avgMs / 1000).toFixed(1)}초`, i.fails])
    )
  )}${adBox(
    '<b>메뉴 이동</b>',
    table(
      ['어디서 → 어디로', '횟수'],
      of('menu').map(i => [esc(i.name.split('>').map(stPlace).join(' → ')), i.count])
    )
  )}</div>`;
}
