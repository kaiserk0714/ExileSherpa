// ---- 패시브 트리에서 노드를 더블클릭하면 안 찍은 노드는 찍고, 찍은 노드는 뺀다
// 첫 클릭에 화면이 움직일 수 있어서, 두 번째 클릭은 마우스 자리로만 견준다
{
  let L9 = null;
  const up0 = cv.onpointerup,
    isOn = i => (GM ? gpOf(i) > 0 : nodes.includes(i));
  const all9 = () => {
    if (!GM) return new Set(nodes);
    const g = gpNow();
    return new Set([...g.C, ...g.A, ...g.B]);
  };
  const act = (id, was) => {
    const n = E.N.get(id);
    if (!n || n.t === 5) return;
    const b = all9();
    sel = id;
    if (was) {
      if (!isOn(id)) return;
      if (GM) gpSet(id, 0);
      else $('tip').onclick({ target: { dataset: { a: 'del' } } });
      const a = all9(),
        c = [...b].filter(i => !a.has(i)).length;
      if (c)
        say(
          c > 1
            ? `${nm(n)}${wa(nm(n))} 이어진 노드까지 ${c}점을 뺐어요. ${plE() ? '되돌리기를' : '뒤로가기를'} 누르면 되돌아가요.`
            : `${nm(n)}: 뺐어요.`
        );
      return;
    }
    if (GM) {
      const w = plE() ? plMd : gpM || 3;
      if (plE() && w === 2 && !WS && !plP().ws?.sk2) {
        say('세트 2로 쓸 스킬이 없어요. 스킬 화면에서 저주나 함성 같은 스킬을 먼저 넣으세요.');
        return;
      }
      if (!isOn(id) && !(w === 2 && !WS)) gpSet(id, w);
      if (isOn(id)) say(`${nm(n)}: 찍었어요.`);
      return;
    }
    if (isOn(id)) return;
    if (tset === 2 && SETS()) {
      say('노드 추가는 무기 세트 1 화면에서 하세요.');
      return;
    }
    const p = path(id);
    if (!p) {
      say('지금 트리에서 이어지는 길이 없어요.');
      return;
    }
    const lf = r.T.pts - nodes.length;
    if (p.length > lf) {
      say(`패시브 포인트가 ${p.length - lf}점 모자라요.`);
      return;
    }
    $('tip').onclick({ target: { dataset: { a: 'add' } } });
    say(p.length > 1 ? `${nm(n)}까지 가는 길 포함 ${p.length}점을 찍었어요.` : `${nm(n)}: 찍었어요.`);
  };
  cv.onpointerup = cv.onpointercancel = function (e) {
    const p = at(e),
      t = Date.now(),
      ok = e.type === 'pointerup' && mv < 6 && !(e.button > 0) && r && !S.nw && !(GM && (gyV || gyE));
    if (ok && L9 && t - L9.t < 400 && Math.hypot(p[0] - L9.p[0], p[1] - L9.p[1]) < 14) {
      const q = L9;
      L9 = null;
      pts.delete(e.pointerId);
      pd = 0;
      act(q.id, q.on);
      info();
      tip(E.N.get(q.id));
      paint();
      return;
    }
    const n = ok ? hit(...p) : null;
    L9 = n ? { t, p, id: n.id, on: isOn(n.id) } : null;
    up0.call(this, e);
  };
}
