// ---- 휴대폰 패시브: 고른 노드의 효과는 목록에서 그 노드 바로 아래에 펼친다. 목록에 없는 노드(트리에서 누른 작은 노드)는 지도 바로 아래에 보여 준다.
// 트리 성향은 추천 패시브에서 떼어 따로 상자로 보여 준다
const mtOn = () => MOB() && !GM && !!r && !S.nw;
function mtPlace(n) {
  const T0 = $('t-tree'),
    t = $('tip');
  T0.classList.remove('mts-out');
  if (!mtOn()) return;
  if (!n) {
    gpPark();
    return;
  }
  const w = $('nl').querySelector(`.n[data-n="${n.id}"]`);
  if (w) {
    w.after(t);
    t.className = 'pb mtip';
  } else {
    gpPark();
    T0.classList.add('mts-out');
  }
}
function mtLean() {
  let s = $('tln');
  if (!mtOn()) {
    s?.remove();
    return;
  }
  const ln = $('tfx').querySelector('.ln');
  if (!ln) return;
  if (!s) {
    s = document.createElement('section');
    s.className = 'pn';
    s.id = 'tln';
    s.innerHTML = '<div class="pb"></div>';
    $('tfx').after(s);
  }
  s.firstChild.replaceChildren(ln);
}
{
  const t0 = tip;
  tip = function (n) {
    const v = t0.apply(this, arguments);
    mtPlace(n);
    return v;
  };
  // 목록을 다시 그리기 전에 효과 칸을 원래 자리로 돌려 둔다(목록과 함께 지워지지 않게)
  const i0 = info;
  info = function () {
    if (mtOn()) gpPark();
    const v = i0.apply(this, arguments);
    if (mtOn() && sel) mtPlace(E.N.get(sel));
    return v;
  };
  const p0 = pFix;
  pFix = function () {
    const v = p0.apply(this, arguments);
    mtLean();
    return v;
  };
}
// 휴대폰: 펼친 노드를 한 번 더 누르면 닫는다
$('nl').addEventListener(
  'click',
  e => {
    const b = e.target.closest('.n');
    if (!b || !mtOn() || !b.classList.contains('on')) return;
    e.stopImmediatePropagation();
    sel = null;
    b.classList.remove('on');
    b.setAttribute('aria-pressed', 'false');
    tip(null);
    paint();
  },
  true
);
