// 고른 언어에 맞는 화면 코드를 미리 받아 두고, 나머지 코드가 다 실행된 뒤 붙인다
// AT: 이 파일이 있는 폴더 주소. 화면 주소(/poe2)와 파일 위치가 달라서 자료는 모두 AT를 앞에 붙여 받는다
window.AT = document.currentScript.src.replace(/[^/]*$/, '');
(() => {
  // 언어: 예전 주소의 #en, #ko → 전에 고른 언어 → 브라우저 언어
  let g = {};
  try {
    g = JSON.parse(localStorage.getItem('poe2gen') || '{}') || {};
  } catch (e) {}
  const h = (location.hash.match(/^#(en|ko)$/) || [])[1],
    l = h || g.lang || (/^ko/i.test(navigator.language || 'ko') ? 'ko' : 'en');
  if (h) {
    try {
      localStorage.setItem('poe2gen', JSON.stringify({ ...g, lang: h }));
    } catch (e) {}
    history.replaceState(history.state, '', location.pathname + location.search);
  }
  window.LG = l;
  // 고른 디자인은 그리기 전에 붙여 깜빡임을 막는다
  try {
    if (localStorage.getItem('poe2theme') === 'gold') document.documentElement.dataset.theme = 'gold';
  } catch (e) {}
  document.documentElement.lang = l;
  // 화면 코드를 기다리지 않고 가입자 정보, 설정, 처음 열릴 게시판 목록을 한꺼번에 부른다. 받는 쪽은 community/auth.js의 apiGet
  const ask = p => {
    const q = fetch('/api/' + p);
    q.catch(() => {});
    window.API1[p] = q;
  };
  window.API1 = {};
  ask('me');
  ask('config');
  try {
    const s = history.state?.bd,
      ref = document.referrer && new URL(document.referrer),
      home = ref && ref.host === location.host && /^\/(index\.html)?$/.test(ref.pathname) && performance.getEntriesByType('navigation')[0].type === 'navigate';
    if (s?.board && s.board !== 'msg' && !s.id) ask(`posts?board=${s.board}&page=${s.page || 1}`);
    else if (!s && home && !/[?&]news\b/.test(location.search)) ask('posts?board=build_notice&page=1');
  } catch (e) {}
  const u = AT + (l === 'en' ? 'app.en.js?v=45c8ee9f' : 'app.js?v=19fbc298'),
    k = document.createElement('link');
  k.rel = 'preload';
  k.as = 'script';
  k.href = u;
  document.head.append(k);
  document.addEventListener('DOMContentLoaded', () => {
    const s = document.createElement('script');
    s.src = u;
    document.body.append(s);
  });
})();
