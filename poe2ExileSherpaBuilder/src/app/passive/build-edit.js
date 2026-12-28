// ---- 빌드 보기의 패시브: 왼쪽에 큰 지도, 오른쪽 칸은 [노드 목록]과 [추천 패시브] 가운데 하나를 보여 준다
let bvK = 0;
function bvOn() {
  return !GM && !!r && !S.nw && S.tab === 'tree' && innerWidth > 1180;
}
function bvUp() {
  if (!GM) $('plB').hidden = true;
  const on = bvOn(),
    B = document.body.classList,
    was = B.contains('bvp');
  B.toggle('bvp', on);
  B.toggle('bvc', on && bvK === 1);
  const h = $('bvB'),
    t = $('mine').parentNode,
    L = [document.querySelector('label[for=ord]'), $('ord'), $('ordv')];
  if (on && L[1].parentNode !== h) h.append(...L);
  else if (!on && L[1].parentNode === h) $('mine').after(...L);
  if (on !== was) {
    h.hidden = $('bvT').hidden = !on;
    if (!on && !GM) gpPark();
    // 지도 칸 크기가 바뀌었으니 바로 크기를 다시 재고 맞춘다(따로 미루면 한 번 더 그리게 됨)
    if (W && S.tab === 'tree') {
      size();
      fit();
    }
  }
  if (!on) return;
  const n = $('tfx').querySelectorAll('.pop [data-fx],.pop [data-prc="1"],.rpk .rpa').length;
  $('bvT').innerHTML = [
    ['노드 목록', pBig().length],
    ['추천 패시브', n]
  ]
    .map(
      ([x, c], i) =>
        `<button role="tab" data-bv="${i}" class="${bvK === i ? 'on' : ''}" aria-selected="${bvK === i}">${x}${c ? ` <small>${c}</small>` : ''}</button>`
    )
    .join('');
  let b = $('plS');
  if (!b) {
    b = document.createElement('div');
    b.id = 'plS';
    t.append(b);
  }
  const q = [0, 0, 0];
  for (const i of VN()) if (E.N.get(i).t === 3) q[atOf(i)] += 5;
  b.title = '능력치 노드로 얻는 수치';
  b.innerHTML = [T('힘', 'Str'), T('민첩', 'Dex'), T('지능', 'Int')]
    .map((x, i) => `<span class="a${i}">${x} <b>+${q[i]}</b></span>`)
    .join('');
}
function bvGo(k) {
  bvK = k;
  bvUp();
  if (sel) tip(E.N.get(sel));
  paint();
}
$('bvT').addEventListener('click', e => {
  const b = e.target.closest('[data-bv]');
  if (b) {
    bvGo(+b.dataset.bv);
    $('bvT').querySelector('.on')?.focus();
  }
});
// 고른 노드의 효과는 지도 오른쪽 위 팝업으로 보여 준다(목록 칸이 늘어나지 않게)
{
  const t0 = tip;
  tip = function (n) {
    t0.apply(this, arguments);
    if (!bvOn()) return;
    const t = $('tip');
    if (!n) {
      gpPark();
      return;
    }
    const w = $('nl').querySelector(`.n[data-n="${n.id}"]`);
    $('t-tree').querySelector('.cvb').append(t);
    $('gpS').hidden = true;
    if (w && bvK === 0) w.scrollIntoView({ block: 'nearest' });
    t.className = 'bvt cvpop';
  };
  const i0 = info;
  info = function () {
    const v = i0.apply(this, arguments);
    bvUp();
    if (bvOn() && sel) tip(E.N.get(sel));
    return v;
  };
  const p0 = pFix;
  pFix = function () {
    const v = p0.apply(this, arguments);
    bvUp();
    return v;
  };
  const g0 = guide;
  guide = function () {
    const v = g0.apply(this, arguments);
    bvUp();
    return v;
  };
}
cv.addEventListener('click', () => {
  if (bvOn() && sel && bvK) bvGo(0);
});
addEventListener('resize', () => {
  if (document.body.classList.contains('bvp') !== bvOn()) {
    bvUp();
    if (r && S.tab === 'tree') {
      info();
      if (sel) tip(E.N.get(sel));
    }
  }
});
