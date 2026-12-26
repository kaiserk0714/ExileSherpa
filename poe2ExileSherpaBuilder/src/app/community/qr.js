// QR 코드(바이트 모드, 오류 정정 M, 버전 1~10)를 검은 칸 배열로 만든다. 표의 숫자는 QR 규격 값
function qrMake(str) {
  const data = [...new TextEncoder().encode(str)],
    TOT = [26, 44, 70, 100, 134, 172, 196, 242, 292, 346],
    ECC = [10, 16, 26, 18, 24, 16, 18, 22, 22, 26],
    BLK = [1, 1, 1, 2, 2, 4, 4, 4, 5, 5],
    ALN = [[], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
  const v = TOT.findIndex((t, i) => (t - ECC[i] * BLK[i]) * 8 >= 4 + (i < 9 ? 8 : 16) + data.length * 8) + 1;
  if (!v) return null;
  const cap = TOT[v - 1] - ECC[v - 1] * BLK[v - 1],
    bits = [],
    put = (x, n) => {
      for (let i = n - 1; i >= 0; i--) bits.push((x >> i) & 1);
    };
  put(4, 4);
  put(data.length, v < 10 ? 8 : 16);
  data.forEach(b => put(b, 8));
  put(0, Math.min(4, cap * 8 - bits.length));
  while (bits.length % 8) bits.push(0);
  const cw = [];
  for (let i = 0; i < bits.length; i += 8) cw.push(parseInt(bits.slice(i, i + 8).join(''), 2));
  for (let p = 0; cw.length < cap; p ^= 1) cw.push(p ? 17 : 236);
  const mul = (a, b) => {
    let r = 0;
    for (let i = 7; i >= 0; i--) r = (r << 1) ^ ((r >> 7) * 285) ^ (((b >> i) & 1) * a);
    return r;
  };
  let gen = [1];
  for (let i = 0, root = 1; i < ECC[v - 1]; i++, root = mul(root, 2)) {
    const next = [...gen, 0];
    gen.forEach((g, j) => (next[j + 1] ^= mul(g, root)));
    gen = next;
  }
  const blocks = [],
    n = BLK[v - 1],
    short = Math.floor(cap / n);
  for (let b = 0, at = 0; b < n; b++) {
    const d = cw.slice(at, (at += short + (b >= n - (cap % n) ? 1 : 0))),
      r = [...d, ...Array(ECC[v - 1]).fill(0)];
    for (let i = 0; i < d.length; i++) {
      const f = r[i];
      gen.forEach((g, j) => (r[i + j] ^= mul(g, f)));
    }
    blocks.push([d, r.slice(d.length)]);
  }
  const all = [];
  for (let i = 0; i <= short; i++) blocks.forEach(([d]) => i < d.length && all.push(d[i]));
  for (let i = 0; i < ECC[v - 1]; i++) blocks.forEach(([, e]) => all.push(e[i]));
  const size = 17 + 4 * v,
    m = Array.from({ length: size }, () => Array(size).fill(null)),
    set = (r, c, on) => (m[r][c] = on ? 1 : 0);
  for (const [r0, c0] of [[0, 0], [0, size - 7], [size - 7, 0]])
    for (let r = -1; r <= 7; r++)
      for (let c = -1; c <= 7; c++) {
        const y = r0 + r,
          x = c0 + c,
          d = Math.max(Math.abs(r - 3), Math.abs(c - 3));
        if (y >= 0 && x >= 0 && y < size && x < size) set(y, x, d !== 2 && d !== 4);
      }
  for (const y of ALN[v - 1])
    for (const x of ALN[v - 1])
      if (m[y][x] === null)
        for (let r = -2; r <= 2; r++) for (let c = -2; c <= 2; c++) set(y + r, x + c, Math.max(Math.abs(r), Math.abs(c)) !== 1);
  for (let i = 8; i < size - 8; i++) {
    set(6, i, i % 2 === 0);
    set(i, 6, i % 2 === 0);
  }
  const bch = (x, poly, len) => {
    let r = x << len;
    for (let i = 31 - Math.clz32(r); i >= len; i--) if ((r >> i) & 1) r ^= poly << (i - len);
    return (x << len) | r;
  };
  const fmt = bch(0, 1335, 10) ^ 21522;
  for (let i = 0; i < 15; i++) {
    const on = (fmt >> i) & 1;
    set(i < 6 ? i : i < 8 ? i + 1 : size - 15 + i, 8, on);
    set(8, i < 8 ? size - 1 - i : i < 9 ? 7 : 14 - i, on);
  }
  set(size - 8, 8, 1);
  if (v > 6)
    for (let i = 0, x = bch(v, 7973, 12); i < 18; i++) {
      set(Math.floor(i / 3), size - 11 + (i % 3), (x >> i) & 1);
      set(size - 11 + (i % 3), Math.floor(i / 3), (x >> i) & 1);
    }
  let k = 0;
  for (let right = size - 1, up = true; right > 0; right -= 2, up = !up) {
    if (right === 6) right--;
    for (let i = 0; i < size; i++)
      for (const c of [right, right - 1]) {
        const r = up ? size - 1 - i : i;
        if (m[r][c] !== null) continue;
        const bit = k < all.length * 8 ? (all[k >> 3] >> (7 - (k & 7))) & 1 : 0;
        k++;
        set(r, c, bit ^ ((r + c) % 2 === 0));
      }
  }
  return m;
}
// 흰 여백 4칸을 둔 SVG로 그린다
function qrSvg(str, label) {
  const m = qrMake(str);
  if (!m) return '';
  const d = m.map((row, y) => row.map((on, x) => (on ? `M${x + 4} ${y + 4}h1v1h-1z` : '')).join('')).join('');
  return `<svg class="au-qr" viewBox="0 0 ${m.length + 8} ${m.length + 8}" role="img" aria-label="${label}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
}
