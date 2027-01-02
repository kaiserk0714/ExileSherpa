// ---- 맵 시뮬레이션의 이동 경로: 실행마다 가상 맵(동굴형·광장형·통로형)을 만들고 계산한 시각대로 따라간다. 게임의 실제 지형이 아니다
function sxMapGen(seed, type) {
  const W = 100,
    H = 64;
  let s = seed >>> 0;
  const R = () => {
      s = (s + 0x6d2b79f5) >>> 0;
      let x = Math.imul(s ^ (s >>> 15), s | 1);
      x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    },
    int = (a, b) => a + Math.floor(R() * (b - a + 1)),
    floor = new Uint8Array(W * H),
    F = (x, y) => x >= 0 && x < W && y >= 0 && y < H && floor[y * W + x] === 1,
    set = (x, y, v) => {
      if (x > 0 && x < W - 1 && y > 0 && y < H - 1) floor[y * W + x] = v;
    },
    disc = (x, y, r, v = 1) => {
      for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) if (i * i + j * j <= r * r + 1) set(x + i, y + j, v);
    },
    rect = (x, y, w, h) => {
      for (let i = x - w; i <= x + w; i++) for (let j = y - h; j <= y + h; j++) set(i, j, 1);
    },
    wander = (a, b, r) => {
      let [x, y] = a;
      while (x !== b[0] || y !== b[1]) {
        const dx = Math.sign(b[0] - x),
          dy = Math.sign(b[1] - y);
        if (dx && (!dy || R() < Math.abs(b[0] - x) / (Math.abs(b[0] - x) + Math.abs(b[1] - y)))) x += dx;
        else y += dy;
        disc(x, y, r);
        if (R() < 0.3) disc(x + int(-2, 2), y + int(-2, 2), 1);
      }
    },
    elbow = (a, b) => {
      const c = R() < 0.5 ? [b[0], a[1]] : [a[0], b[1]];
      let [x, y] = a;
      for (const g of [c, b])
        while (x !== g[0] || y !== g[1]) {
          x += Math.sign(g[0] - x);
          y += Math.sign(g[1] - y);
          rect(x, y, 1, 1);
        }
    },
    clampY = v => Math.max(9, Math.min(H - 10, v)),
    stops = [],
    optional = [],
    branchTo = (p, len, make) => {
      const tip = [Math.max(8, Math.min(72, p[0] + int(-8, 8))), p[1] < H / 2 ? Math.min(H - 9, p[1] + len) : Math.max(8, p[1] - len)];
      make(tip);
      optional.push(tip);
      return tip;
    };
  let last;
  if (type === 0) {
    const main = [];
    let y = int(20, 44);
    for (let i = 0; i < 8; i++) {
      main.push([7 + i * 10, y]);
      y = clampY(y + int(-17, 17));
    }
    main.forEach((p, i) => {
      for (let n = int(1, 3); n > 0; n--) disc(p[0] + int(-4, 4), p[1] + int(-4, 4), int(2, 5));
      if (i) wander(main[i - 1], p, int(1, 2));
    });
    for (let n = 0; n < 3; n++) {
      const i = int(0, 5),
        m = [main[i][0] + 10, clampY(main[i + 1][1] + (R() < 0.5 ? -1 : 1) * int(12, 18))];
      wander(main[i], m, 1);
      wander(m, main[i + 2], 1);
      disc(m[0], m[1], int(3, 5));
    }
    const at = [int(1, 3), int(4, 6)];
    main.forEach((p, i) => {
      stops.push(p);
      if (!at.includes(i)) return;
      const t = branchTo(p, int(18, 24), q => {
        wander(p, q, 1);
        disc(q[0], q[1], 4);
      });
      stops.push(t, p);
    });
    for (let n = 0; n < 2; n++) {
      const add = [];
      for (let j = 1; j < H - 1; j++)
        for (let i = 1; i < W - 1; i++) if (!F(i, j) && (F(i - 1, j) || F(i + 1, j) || F(i, j - 1) || F(i, j + 1)) && R() < 0.22) add.push(j * W + i);
      add.forEach(k => (floor[k] = 1));
    }
    last = main[7];
  } else if (type === 1) {
    const a = int(12, 18),
      b = int(60, 70),
      top = int(10, 16),
      bot = int(46, 54);
    rect((a + b) >> 1, (top + bot) >> 1, (b - a) >> 1, (bot - top) >> 1);
    for (let n = int(2, 3); n > 0; n--) {
      const x = int(a + 6, b - 6),
        up = R() < 0.5;
      rect(x, up ? top - 3 : bot + 3, int(4, 9), int(3, 5));
    }
    const start = [5, int(20, 44)];
    elbow(start, [a + 2, start[1]]);
    disc(start[0], start[1], 3);
    for (let n = int(6, 9); n > 0; n--) {
      const x = int(a + 8, b - 8),
        y = int(top + 8, bot - 8);
      for (let m = int(2, 5); m > 0; m--) disc(x + int(-3, 3), y + int(-3, 3), int(1, 3), 0);
    }
    stops.push(start);
    for (let i = 0; i < 4; i++) {
      const x = Math.round(a + 3 + (i * (b - a - 6)) / 3),
        ys = i % 2 ? [bot - 3, top + 3] : [top + 3, bot - 3];
      for (const y of ys) {
        disc(x, y, 2);
        stops.push([x, y]);
      }
    }
    for (const x of [int(a + 10, a + 18), int(b - 20, b - 8)]) {
      const up = stops.length % 2 === 0 ? x < 40 : x > 40,
        from = [x, up ? top + 2 : bot - 2],
        tip = [Math.min(74, x + int(4, 10)), up ? 5 : H - 6];
      elbow(from, tip);
      disc(tip[0], tip[1], 3);
      disc(from[0], from[1], 2);
      optional.push(tip);
      let i = 1;
      stops.forEach((p, j) => {
        if (j && Math.hypot(p[0] - from[0], p[1] - from[1]) < Math.hypot(stops[i][0] - from[0], stops[i][1] - from[1])) i = j;
      });
      stops.splice(i + 1, 0, from, tip, from);
    }
    last = stops[stops.length - 1];
  } else {
    const main = [];
    let y = int(18, 46);
    for (let i = 0; i < 10; i++) {
      main.push([6 + i * 8 + int(-1, 1), y]);
      y = clampY(y + (R() < 0.5 ? -1 : 1) * int(6, 14));
    }
    main.forEach((p, i) => {
      rect(p[0], p[1], int(2, 4), int(2, 4));
      if (i) elbow(main[i - 1], p);
    });
    const at = [int(1, 2), int(3, 5), int(6, 8)];
    main.forEach((p, i) => {
      stops.push(p);
      if (!at.includes(i)) return;
      const t = branchTo(p, int(13, 19), q => {
        elbow(p, q);
        rect(q[0], q[1], int(2, 4), int(2, 4));
      });
      stops.push(t, p);
    });
    last = main[9];
  }
  const boss = [91, clampY(last[1] + int(-10, 10))];
  elbow(last, [boss[0] - 6, boss[1]]);
  if (type === 0) disc(boss[0], boss[1], 7);
  else rect(boss[0], boss[1], 6, 6);
  stops.push(boss);
  const D8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  for (const p of stops) disc(p[0], p[1], 1);
  // 벽에서 떨어진 길을 우선하는 최단 경로
  const path = (a, b) => {
    const cost = new Float64Array(W * H).fill(1e9),
      prev = new Int32Array(W * H).fill(-1),
      heap = [],
      push = (c, k) => {
        let i = heap.push([c, k]) - 1;
        while (i) {
          const p = (i - 1) >> 1;
          if (heap[p][0] <= heap[i][0]) break;
          [heap[p], heap[i]] = [heap[i], heap[p]];
          i = p;
        }
      },
      pop = () => {
        const top = heap[0],
          end = heap.pop();
        if (heap.length) {
          heap[0] = end;
          for (let i = 0; ; ) {
            let m = i;
            for (const j of [2 * i + 1, 2 * i + 2]) if (j < heap.length && heap[j][0] < heap[m][0]) m = j;
            if (m === i) break;
            [heap[m], heap[i]] = [heap[i], heap[m]];
            i = m;
          }
        }
        return top;
      },
      A = a[1] * W + a[0],
      B = b[1] * W + b[0];
    cost[A] = 0;
    push(0, A);
    while (heap.length) {
      const [c, k] = pop();
      if (k === B) break;
      if (c > cost[k]) continue;
      const x = k % W,
        y = Math.floor(k / W);
      for (const [dx, dy] of D8) {
        if (!F(x + dx, y + dy) || (dx && dy && !(F(x + dx, y) && F(x, y + dy)))) continue;
        const nk = (y + dy) * W + x + dx,
          near = D8.some(e => !F(x + dx + e[0], y + dy + e[1])),
          v = c + (dx && dy ? 1.41 : 1) + (near ? 3 : 0);
        if (v < cost[nk]) {
          cost[nk] = v;
          prev[nk] = k;
          push(v, nk);
        }
      }
    }
    const p = [];
    for (let k = B; k >= 0; k = prev[k]) {
      p.unshift([k % W, Math.floor(k / W)]);
      if (k === A) break;
    }
    return p;
  };
  const clear = (a, b) => {
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 2);
    for (let i = 0; i <= n; i++) if (!F(Math.round(a[0] + ((b[0] - a[0]) * i) / n), Math.round(a[1] + ((b[1] - a[1]) * i) / n))) return false;
    return true;
  };
  const route = [stops[0]];
  for (let i = 1; i < stops.length; i++) {
    const p = path(stops[i - 1], stops[i]);
    for (let j = 0; j < p.length - 1; ) {
      let k = p.length - 1;
      while (k > j + 1 && !clear(p[j], p[k])) k--;
      route.push(p[k]);
      j = k;
    }
  }
  // 게임 지도처럼 비스듬히 돌려 1000×600에 맞춘다
  const ang = (R() < 0.5 ? -1 : 1) * (0.5 + R() * 0.12),
    cos = Math.cos(ang),
    sin = Math.sin(ang),
    mirror = R() < 0.5 ? -1 : 1,
    rot = (x, y) => [mirror * (x * cos - y * sin), x * sin + y * cos];
  let minX = 1e9,
    minY = 1e9,
    maxX = -1e9,
    maxY = -1e9;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++)
      if (F(x, y)) {
        const [u, v] = rot(x + 0.5, y + 0.5);
        minX = Math.min(minX, u);
        maxX = Math.max(maxX, u);
        minY = Math.min(minY, v);
        maxY = Math.max(maxY, v);
      }
  const Z = Math.min(940 / (maxX - minX), 550 / (maxY - minY)),
    ox = (1000 - Z * (maxX + minX)) / 2,
    oy = (600 - Z * (maxY + minY)) / 2,
    px = (x, y) => {
      const [u, v] = rot(x, y);
      return [Math.round((ox + Z * u) * 10) / 10, Math.round((oy + Z * v) * 10) / 10];
    },
    mid = c => px(c[0] + 0.5, c[1] + 0.5),
    raw = route.map(mid),
    pt = [raw[0]];
  for (let i = 1; i < raw.length; i++) {
    const a = raw[i - 1],
      b = raw[i],
      n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 6));
    for (let j = 1; j <= n; j++) pt.push([Math.round(a[0] + ((b[0] - a[0]) * j) / n), Math.round(a[1] + ((b[1] - a[1]) * j) / n)]);
  }
  const next = new Map(),
    edge = (a, b) => {
      const k = a.join();
      if (!next.has(k)) next.set(k, []);
      next.get(k).push(b);
    };
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++)
      if (F(x, y)) {
        if (!F(x, y - 1)) edge([x, y], [x + 1, y]);
        if (!F(x + 1, y)) edge([x + 1, y], [x + 1, y + 1]);
        if (!F(x, y + 1)) edge([x + 1, y + 1], [x, y + 1]);
        if (!F(x - 1, y)) edge([x, y + 1], [x, y]);
      }
  let shape = '';
  for (const [start, outs] of next)
    while (outs.length) {
      let loop = [start.split(',').map(Number)],
        q = outs.pop();
      while (q.join() !== start) {
        loop.push(q);
        q = next.get(q.join()).pop();
      }
      for (let n = 0; n < (type === 0 ? 3 : 0); n++)
        loop = loop.flatMap((a, i) => {
          const b = loop[(i + 1) % loop.length];
          return [
            [a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25],
            [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]
          ];
        });
      shape += 'M' + loop.map(p => px(p[0], p[1]).join(' ')).join('L') + 'Z';
    }
  const list = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (F(x, y) && (Math.abs(x - boss[0]) > 9 || Math.abs(y - boss[1]) > 9)) list.push([x, y]);
  const spot = (c, rad) => {
      for (let n = 0; n < 60; n++) {
        const x = c[0] + (R() * 2 - 1) * rad,
          y = c[1] + (R() * 2 - 1) * rad;
        if (F(Math.floor(x), Math.floor(y))) return [x, y];
      }
      return c;
    },
    show = p => px(p[0], p[1]).map(Math.round);
  // 무리 자리를 경로 순서로 놓고, 계산한 무리를 그 순서대로 채운다
  const place = packs => {
    const spots = packs
      .map(() => {
        const c = list[int(0, list.length - 1)],
          centre = spot([c[0] + 0.5, c[1] + 0.5], 0.5),
          sc = show(centre);
        let i = 0,
          d = 1e9;
        pt.forEach((p, j) => {
          const v = (p[0] - sc[0]) ** 2 + (p[1] - sc[1]) ** 2;
          if (v < d) {
            d = v;
            i = j;
          }
        });
        return { i, centre };
      })
      .sort((a, b) => a.i - b.i);
    return packs.map((p, j) => {
      const { i, centre } = spots[j],
        big = p.k === 'normal' ? 0 : p.n,
        small = p.k === 'normal' ? p.n : p.esc;
      return { ...p, i, big: Array.from({ length: big }, () => show(spot(centre, 0.8))), small: Array.from({ length: small }, () => show(spot(centre, 1.1))) };
    });
  };
  const b = mid(boss);
  return { pt, shape, start: mid(stops[0]), optional: optional.map(mid), room: [b[0], b[1], Math.round(8.5 * Z)], place };
}
const SX_MT = () => [T('동굴형', 'Cave'), T('광장형', 'Field'), T('통로형', 'Corridor')];
// 지금 결과에 맞는 맵. 결과가 바뀔 때만 새로 만든다
let sxMM = null;
function sxMap() {
  const R = SX.R;
  if (sxMM?.R !== R) {
    const m = sxMapGen(R.seed, SX.mt),
      packs = m.place(R.track.filter(p => p.k !== 'unique')),
      N = m.pt.length - 1,
      boss = R.track.find(p => p.k === 'unique'),
      at = [[0, 0]];
    for (const p of packs) at.push([p.t0, p.i], [p.t, p.i]);
    if (boss) at.push([boss.t0, N], [R.total, N]);
    sxMM = { R, m, packs, boss, at };
    SX.t = 0;
  }
  return sxMM;
}
const sxStop = () => {
  clearInterval(SX.timer);
  SX.timer = 0;
};
const SX_DOT = [
  ['normal', 1.8],
  ['magic', 3.4],
  ['rare', 5.5]
];
function sxRouteSvg() {
  const { m } = sxMap(),
    label = (p, t) => `<text x="${p[0]}" y="${p[1] - 14}" class="sx-tag">${t}</text>`,
    [bx, by, br] = m.room;
  return `<svg viewBox="0 0 1000 600" class="sx-map" role="img" aria-label="${'가상 맵과 이동 경로'}"><path d="${m.shape}" fill="#14566f" fill-rule="evenodd" stroke="#2b93b3" stroke-width="1.5"/><polyline points="${m.pt.join(' ')}" fill="none" stroke="#ef8a3a" stroke-width="2"/>${SX_DOT.map(([k, r]) => `<path data-d="${k}x" stroke="${SX_COL[k === 'rare' ? 'rare' : k]}" stroke-width="${r * 2}" stroke-linecap="round" fill="none" opacity=".18"/>`).join('')}${SX_DOT.map(([k, r]) => `<path data-d="${k}" stroke="${SX_COL[k]}" stroke-width="${r * 2}" stroke-linecap="round" fill="none"/>`).join('')}<polyline data-walk fill="none" stroke="#2fbf71" stroke-width="3"/><path d="M${m.start[0] - 7} ${m.start[1] + 9}v-12l7 -8l7 8v12z" fill="#ef8a3a"/><circle cx="${bx}" cy="${by}" r="${br}" fill="none" stroke="#ef6a3a" stroke-width="2" stroke-dasharray="8 5"/><text x="${bx}" y="${by - br < 24 ? by + br + 18 : by - br - 7}" class="sx-tag boss">${'보스방'}</text><circle data-boss cx="${bx}" cy="${by}" r="17" fill="${SX_COL.unique}"/>${label(m.start, '시작')}${m.optional.map(p => label(p, '선택 구역')).join('')}<circle data-me r="10" fill="#fff" stroke="#2fbf71" stroke-width="4"/></svg>`;
}
// 시각 SX.t에 맞게 그림과 처치 수를 고친다
function sxSeek(t) {
  const R = SX.R,
    el = $('t-sim').querySelector('.sx-map');
  if (!el || !R) return;
  const { m, packs, at } = sxMap(),
    N = m.pt.length - 1;
  SX.t = Math.max(0, Math.min(R.total, t));
  let j = 1;
  while (j < at.length - 1 && at[j][0] < SX.t) j++;
  const [t0, i0] = at[j - 1],
    [t1, i1] = at[j],
    f = i0 + (i1 - i0) * (t1 > t0 ? Math.max(0, Math.min(1, (SX.t - t0) / (t1 - t0))) : 1),
    i = Math.min(N, Math.floor(f)),
    a = m.pt[i],
    b = m.pt[Math.min(N, i + 1)],
    me = [a[0] + (b[0] - a[0]) * (f - i), a[1] + (b[1] - a[1]) * (f - i)];
  const d = {},
    dead = { normal: 0, magic: 0, rare: 0 },
    all = { normal: 0, magic: 0, rare: 0 },
    put = (k, L) => {
      for (const p of L) d[k] = (d[k] || '') + `M${p[0]} ${p[1]}h0`;
    };
  for (const p of packs) {
    const x = p.t <= SX.t ? 'x' : '';
    put('normal' + x, p.small);
    if (p.big.length) put(p.k + x, p.big);
    all.normal += p.small.length;
    if (p.big.length) all[p.k] += p.big.length;
    if (x) {
      dead.normal += p.small.length;
      if (p.big.length) dead[p.k] += p.big.length;
    }
  }
  for (const [k] of SX_DOT) for (const x of ['', 'x']) el.querySelector(`[data-d="${k}${x}"]`).setAttribute('d', d[k + x] || '');
  el.querySelector('[data-walk]').setAttribute('points', [...m.pt.slice(0, i + 1), me.map(Math.round)].join(' '));
  const dot = el.querySelector('[data-me]');
  dot.setAttribute('cx', me[0]);
  dot.setAttribute('cy', me[1]);
  const done = SX.t >= R.total;
  el.querySelector('[data-boss]').setAttribute('opacity', done ? 0.25 : 1);
  const page = $('t-sim');
  page.querySelector('[data-rt]').value = SX.t;
  page.querySelector('[data-rc]').textContent = sxClock(SX.t);
  const n = v => v.toLocaleString();
  page.querySelector('[data-rk]').textContent =
    `처치: 일반 ${n(dead.normal)} / ${n(all.normal)} · 마법 ${dead.magic} / ${all.magic} · 희귀 ${dead.rare} / ${all.rare} · 보스 ${done && sxMM.boss ? 1 : 0} / ${sxMM.boss ? 1 : 0}`;
}
function sxPlay() {
  const btn = () => $('t-sim').querySelector('[data-sx=play]');
  if (SX.timer) {
    sxStop();
    if (btn()) btn().textContent = '재생';
    return;
  }
  if (SX.t >= SX.R.total) SX.t = 0;
  btn().textContent = '멈춤';
  SX.timer = setInterval(() => {
    if (S.tab !== 'sim' || !btn()) return sxStop();
    sxSeek(SX.t + 2);
    if (SX.t >= SX.R.total) sxPlay();
  }, 100);
}
