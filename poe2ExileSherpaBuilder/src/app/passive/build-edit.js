// ---- 빌드 보기의 패시브: 왼쪽에 큰 지도, 오른쪽 칸은 [노드 목록]과 [패시브 변경] 가운데 하나를 보여 준다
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
    setTimeout(() => {
      if (W && S.tab === 'tree') fit();
    }, 0);
  }
  if (!on) return;
  const n = $('tfx').querySelectorAll('.pop [data-fx],.pop [data-prc="1"]').length;
  $('bvT').innerHTML = [
    ['노드 목록', pBig().length],
    ['패시브 변경', n]
  ]
    .map(
      ([x, c], i) =>
        `<button role="tab" data-bv="${i}" class="${bvK === i ? 'on' : ''}" aria-selected="${bvK === i}">${x}${c ? ` <small>${i ? `추천 ${c}` : c}</small>` : ''}</button>`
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
  if (!k && sel) tip(E.N.get(sel));
}
$('bvT').addEventListener('click', e => {
  const b = e.target.closest('[data-bv]');
  if (b) {
    bvGo(+b.dataset.bv);
    $('bvT').querySelector('.on')?.focus();
  }
});
// 고른 노드의 효과는 목록의 그 줄 아래에 펼친다. 목록에 없는 노드는 목록 위에 보여 준다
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
    if (w) {
      w.after(t);
      $('gpS').hidden = true;
      if (bvK === 0) {
        t.scrollIntoView({ block: 'nearest' });
        w.scrollIntoView({ block: 'nearest' });
      }
    } else {
      $('gpS').replaceChildren(t);
      $('gpS').hidden = false;
    }
    t.className = 'bvt';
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
