// ---- 무기 세트 전환(패시브 탭)
// tgen: 빌드 보기의 '일반' 보기(두 세트가 함께 쓰는 노드만)
let tgen = 0;
const VN = () => (plE() ? plVN() : tgen && SETS() ? nodes.filter(i => !SETS()[1].has(i)) : tset === 2 && SETS() ? WS.L : nodes);
function tsw() {
  if (plE()) return plTs();
  const Q = SETS(),
    n = k => (Q ? `<br><small>전용 ${Q[k].size}점</small>` : '');
  if (!wsHas(S.v3 ? 3 : 2)) {
    tgen = 0;
    tset = 1;
  }
  const two = [2, 3].some(wsHas) && (!GM || !!Q);
  $('tsw').innerHTML =
    (two ? `<button data-ts="0" data-l3="1" class="s0${tgen ? ' on' : ''}" aria-pressed="${!!tgen}">일반<br><small>${nodes.length - (Q ? Q[1].size : 0)}점</small></button>` : '') +
    wsNs()
      .filter(wsHas)
      .map(
        k =>
          `<button data-ts="${k}" data-l3="1" class="s${k}${!tgen && wsIs(tset, k) ? ' on' : ''}" aria-pressed="${!tgen && wsIs(tset, k)}">무기 ${W3N(k)}${k === 1 || wsIs(2, k) ? n(Math.min(k, 2)) : ''}</button>`
      )
      .join('');
}
$('tsw').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.p9) return plTg(+b.dataset.p9);
  tgen = b.dataset.ts === '0' ? 1 : 0;
  tset = tgen ? 1 : +b.dataset.ts;
  if (tset === 2 && !S.ws.on) {
    S.ws.on = 1;
    save();
    draw1();
    if (!WS) {
      S.ws.on = 0;
      tset = 1;
      save();
      say('이 빌드에는 세트 2로 쓸 공격 스킬이 없어요.');
    }
  }
  sel = null;
  tip(null);
  shown = VN().length;
  info();
  paint();
  $('tsw').querySelector(`[data-ts="${tgen ? 0 : tset}"]`).focus();
});
