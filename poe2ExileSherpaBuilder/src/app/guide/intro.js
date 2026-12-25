// ---- 가이드 설명: 구간에 들어가기 전에 읽는 소개. g.it = { d, p, g, b, r }
const GYT = [
    ['d', '소개글', '어떤 빌드인지, 누구에게 맞는지, 이 가이드를 어떻게 보면 되는지 쓰세요'],
    ['p', '중요 포인트', '꼭 알고 시작해야 하는 것을 쓰세요. 줄 앞에 - 를 붙이면 목록이 돼요'],
    ['g', '장점', '이 빌드의 좋은 점'],
    ['b', '단점', '이 빌드의 아쉬운 점, 조심할 점'],
    ['r', '시작 전 준비', '미리 있으면 좋은 장비, 젬, 화폐']
  ],
  gyIt = g => GYT.some(([k]) => g.it?.[k]?.trim());
// 읽는 화면: ▶ 제목이 둘 이상이면 제목마다 묶어서 옆으로 나란히 놓는다
const gyGr = h => {
  const P = h.replace(/^<div class="gy-fm">|<\/div>$/g, '').split(/(?=<h4>)/),
    top = P[0].startsWith('<h4>') ? '' : P.shift();
  return P.length < 2 ? h : `<div class="gy-fm">${top}<div class="gy-gx">${P.map(x => `<div>${x}</div>`).join('')}</div></div>`;
};
// 한 칸. 읽는 화면에서는 적은 칸만 보여 준다
const gyBx = (g, k) => {
  const [, n, ph] = GYT.find(z => z[0] === k),
    v = g.it?.[k] || '';
  return gyV
    ? v.trim()
      ? `<section class="gbx gi-${k}"><h3>${n}</h3>${gyGr(gyFm(v))}</section>`
      : ''
    : `<div class="gbx gi-${k}"><h3>${n}</h3>${gyEdH(`data-it="${k}" aria-label="${n}"`, v, ph)}</div>`;
};
function gyIntro() {
  const t = $('t-gin'),
    g = gyG(),
    k = `${gyI}:${gyV}:${S.lang}:${gyL.length}`;
  if (aiAsk && t.dataset.k && t.dataset.k !== k) aiAsk = 0;
  if (!gyV && t.dataset.k === k && t.contains(document.activeElement)) return;
  t.dataset.k = k;
  t.innerHTML = `${gyV ? '' : aiBar() + '<p class="gi-h"><b>@와 이름을 치면</b> 등록된 스킬, 보조 젬, 고유 아이템, 패시브, 전직 노드가 전부 떠요. ↑↓와 Enter로 고르면 글에 들어가요. 예: @연쇄 번개</p>'}${gyV && !gyIt(g) ? '<section class="gbx"><p class="dim">작성자가 적은 가이드 설명이 없어요.</p></section>' : `<div class="gin">${gyBx(g, 'd')}${gyBx(g, 'r')}${gyBx(g, 'p')}<div class="gi-3">${gyBx(g, 'g')}${gyBx(g, 'b')}</div></div>`}`;
}
