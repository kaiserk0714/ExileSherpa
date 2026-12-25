// ---- 무기 세트 전환(패시브 탭)
const VN = () => (plE() ? plVN() : tset === 2 && SETS() ? WS.L : nodes);
function tsw() {
  if (plE()) return plTs();
  const Q = SETS(),
    n = k => (Q ? `<br><small>전용 ${Q[k].size}점</small>` : '');
  $('tsw').innerHTML = wsNs()
    .map(
      k =>
        `<button data-ts="${k}" data-l3="1" class="s${k}${wsIs(tset, k) ? ' on' : ''}" aria-pressed="${wsIs(tset, k)}">무기 ${W3N(k)}${k === 1 || wsIs(2, k) ? n(Math.min(k, 2)) : ''}</button>`
    )
    .join('');
}
$('tsw').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.p9) return plTg(+b.dataset.p9);
  tset = +b.dataset.ts;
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
  $('tsw').querySelector(`[data-ts="${tset}"]`).focus();
});
