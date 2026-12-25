// ---- 노드 연결 곡선: 게임 데이터의 반지름으로 원호를 구한다
function arc(a, b) {
  let o = D.K[a.id + '_' + b.id],
    n = a,
    m = b;
  if (!o) {
    o = D.K[b.id + '_' + a.id];
    if (o) {
      n = b;
      m = a;
    }
  }
  let x, y, r;
  if (o) {
    r = D.OR[Math.abs(o)];
    const dx = m.x - n.x,
      dy = m.y - n.y,
      d = Math.hypot(dx, dy);
    if (d >= 2 * r || !d) return null;
    const p = Math.sqrt(r * r - (d * d) / 4) * (o > 0 ? 1 : -1);
    x = n.x + dx / 2 + (p * dy) / d;
    y = n.y + dy / 2 - (p * dx) / d;
  } else {
    const s = a.e.c,
      t = b.e.c,
      g = s && t && s[0] === t[0] && s[1] === t[1] && s[1] && D.GC[s[0]];
    if (!g) return null;
    r = D.OR[s[1]];
    x = g[0];
    y = g[1];
  }
  const p = Math.atan2(a.y - y, a.x - x),
    q = Math.atan2(b.y - y, b.x - x),
    d = ((((q - p) % 6.283185) + 9.424778) % 6.283185) - 3.141593;
  return { x, y, r, p, d, cw: d > 0 };
}
