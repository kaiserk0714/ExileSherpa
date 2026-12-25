// ---- 주얼 슬롯: 찍은 패시브 칸 순서대로 놓고, 칸이 모자란 주얼은 뒤에 붉은 테두리로 둔다
const jXL = () => [
    ...Object.keys(S.jw || {})
      .filter(k => S.jw[k] && !jSock().includes(+k) && !(IM && r.IM.B.includes(+k)))
      .map(k => ({ nd: +k, J: S.jw[k] })),
    ...(S.jx || []).map((J, i) => ({ x: i, J }))
  ],
  jCel = () => {
    const K0 = jSock(),
      L = K0.map(nd => {
        const q = jAt(nd);
        return { nd, on: 1, J: q ? jJ(q) : null };
      }),
      X9 = jXL();
    L.push(...X9);
    while (L.length < 3) L.push({ J: null });
    return L;
  },
  jSee = nd => {
    const i = jCel().findIndex(z => z.nd === nd);
    if (i >= 0) gJn = i;
  };
// 새로 찍은 빈 칸에는 자리가 없던 주얼을 앞에서부터 옮긴다
function jFill() {
  if (!S.jx?.length || !r) return;
  for (const nd of jSock()) {
    if (!S.jx.length) break;
    if (jAt(nd) || S.jw?.[nd] !== undefined) continue;
    const [J, ...L] = S.jx;
    S.jw = { ...S.jw, [nd]: J };
    S.jx = L;
    applyJw();
  }
}
const jPutX = J => {
  jGo(() => {
    const c = jCel()[gJn];
    if (c && c.x !== undefined) S.jx = S.jx.map((z, i) => (i === c.x ? jClean(J) : z));
    else S.jx = [...(S.jx || []), jClean(J)];
  });
  say(`${jnm(J)}: 넣었어요. 찍은 주얼 슬롯이 모자라서 DPS에는 안 들어가요.`);
  return 1;
};
const jOut = i => {
  const c = jCel()[i];
  if (!c?.J) return;
  GD = '';
  jGo(() => {
    if (c.x !== undefined) S.jx = S.jx.filter((z, k) => k !== c.x);
    else if (c.on) S.jw = { ...S.jw, [c.nd]: 0 };
    else {
      S.jw = { ...S.jw };
      delete S.jw[c.nd];
    }
  });
};
