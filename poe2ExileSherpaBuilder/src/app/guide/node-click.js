// 가이드: 트리에서 노드를 누르면 바로 찍는다
{
  const up0 = cv.onpointerup;
  cv.onpointerup = cv.onpointercancel = function (e) {
    up0.call(this, e);
    if (!GM || gyV || gyE || plE() || !gpM || !sel || e.type !== 'pointerup' || mv >= 6) return;
    const n = E.N.get(sel);
    if (n && n.t !== 5 && !gpOf(sel)) {
      if (gpM === 2 && !WS) {
        say('세트 2로 쓸 스킬을 스킬 화면의 무기 세트에서 먼저 고르세요.');
        return;
      }
      gpSet(sel, gpM);
    }
  };
}
