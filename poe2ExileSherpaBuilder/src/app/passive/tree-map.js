// ---- 트리 지도
const cv = $('cv'),
  cx = cv.getContext('2d');
let vw = { x: 0, y: 0, z: 0.03, ok: 0 },
  sel = null,
  W = 0,
  H = 0;
function size() {
  const b = cv.getBoundingClientRect(),
    // 휴대폰은 화면이 작아 1.5배면 충분하다. 2배 이상으로 그리면 끌 때 버벅인다
    d = Math.min(MOB() ? 1.5 : 2, devicePixelRatio || 1);
  if (!b.width) return;
  W = b.width;
  H = b.height;
  cv.width = W * d;
  cv.height = H * d;
  cx.setTransform(d, 0, 0, d, 0, 0);
}
function fit() {
  if (!W) return;
  const L = [
    r.T.start,
    ...(plE() ? plAll().map(o => o[0]) : nodes),
    ...(!plE() && SETS() ? WS.B : []),
    ...(IM && ADV?.tr?.part ? ADV.tr.part.add : [])
  ].map(i => E.N.get(i));
  const a = Math.min(...L.map(n => n.x)),
    b = Math.max(...L.map(n => n.x)),
    c = Math.min(...L.map(n => n.y)),
    d = Math.max(...L.map(n => n.y));
  const w9 = (plE() && innerWidth > 1180) || bvOn(),
    tp = w9 ? 50 : 0,
    bt = w9 ? 34 : 0,
    z = Math.min((W - 90 - tp) / Math.max(1, b - a), (H - 90 - tp - bt) / Math.max(1, d - c), 0.2);
  vw = { x: (a + b) / 2, y: (c + d) / 2 - (tp - bt) / 2 / z, z, ok: 1 };
  paint();
}
const sx = n => (n.x - vw.x) * vw.z + W / 2,
  sy = n => (n.y - vw.y) * vw.z + H / 2;
let raf = 0;
const paint = () => {
  if (!raf)
    raf = requestAnimationFrame(() => {
      raf = 0;
      render();
      plPop();
    });
};
function edge(n, m) {
  const A = arc(n, m);
  cx.moveTo(sx(n), sy(n));
  if (A) cx.arc(sx(A), sy(A), A.r * vw.z, A.p, A.p + A.d, A.d < 0);
  else cx.lineTo(sx(m), sy(m));
}
// 번호표: 주요 노드마다 하나. 서로 겹치면 밀어내고 원래 자리와 선으로 잇는다
let BD = [];
function badges(L) {
  BD = L.map((n, i) => ({ n, no: i + 1 }));
}
// 능력치 노드: 고른 능력치 색(힘 빨강, 민첩 녹색, 지능 파랑). 확대하면 글자도 넣는다
const ATC = ['#ff6b5e', '#4fd97a', '#5b9dff'],
  ATN = () => (S.lang === 'en' ? ['S', 'D', 'I'] : ['힘', '민', '지']),
  atOf = i => (plE() ? plAt1(i) : tset === 2 && WS?.q?.at?.[i] !== undefined ? WS.q.at[i] : (r.at[i] ?? S.gp?.at?.[i])) ?? gpAb();
// 안 찍은 노드 그림은 검게 덮어 어둡게 한다(숫자가 작을수록 어둡다)
const NDA = 0.36;
// 노드 크기: 찍었든 안 찍었든 지도와 함께 커지고 작아진다. 멀리서는 점으로 보일 만큼만 조금 키우고(nF), 찍은 노드는 거기에 조금 더(nG)
const RR = [34, 62, 86, 34, 60, 110],
  nF = z => 1.5 + 0.4 * Math.max(0, Math.min(1, (0.25 - z) / 0.17)),
  nG = z => 1 + 0.35 * Math.max(0, Math.min(1, (0.12 - z) / 0.08)),
  // 공식 그림일 때는 공식 아이콘 크기(일반 34, 주요 49, 키스톤 68, 주얼 테두리 60)를 그대로 쓰고, 너무 작으면 점 크기만 남긴다
  nR = (n, z, o) =>
    taOK()
      ? Math.max(o ? 2.5 : 1, [34, 49, 68, 34, 60, 0][n.t] * z)
      : n.t === 1 || n.t === 2
      ? RR[n.t] * z * nF(z) * (o ? nG(z) : 1)
      : Math.max(
          o ? [1.5, 0, 0, 1.8, 3, 5][n.t] : [0.8, 0, 0, 0.8, 1.6, 3][n.t],
          RR[n.t] * z * (o ? 1 + (nF(z) - 1) * 0.6 : 1),
          o && n.t === 3 ? 60 * z : 0
        );
function render() {
  if (!r || !W) return;
  const ac = EC[r.P.mainEl],
    df = '#6fdcab',
    V0 = VN(),
    on = new Set([r.T.start, ...V0.slice(0, shown)]),
    all = new Set([r.T.start, ...V0]),
    z = vw.z,
    Q = SETS();
  if (Q) for (const i of tgen ? [...Q[1], ...Q[2]] : Q[tset === 2 ? 1 : 2]) all.add(i);
  const PA = new Set(IM && tset === 1 && ADV?.tr?.part ? ADV.tr.part.add : []);
  for (const i of PA) all.add(i);
  const RP = rpAct() ? rpCalc() : null;
  if (RP) for (const i of RP.add) all.add(i);
  const GV = gvNow();
  const sOf = i => (Q ? (Q[1].has(i) ? 1 : Q[2].has(i) ? 2 : 0) : 0),
    cross = (p, q) => sOf(p) && sOf(q) && sOf(p) !== sOf(q);
  cx.clearRect(0, 0, W, H);
  cx.imageSmoothingQuality = 'high';
  taLoad();
  const TO = taOK();
  if (TO) taBack(on, z);
  const vis = n => {
    const x = sx(n),
      y = sy(n);
    return x > -60 && x < W + 60 && y > -60 && y < H + 60;
  };
  const edges = (f, c, w) => {
    cx.strokeStyle = c;
    cx.lineWidth = w;
    cx.lineCap = 'round';
    cx.beginPath();
    for (const n of E.N.values())
      if (!n.hid)
        for (const j of n.a)
          if (j > n.id) {
            const m = E.N.get(j);
            if (m && !m.hid && n.t !== 5 && m.t !== 5 && f(n, m) && (vis(n) || vis(m))) edge(n, m);
          }
    cx.stroke();
  };
  if (TO) {
    // 공식 연결선: 안 찍음 → 찍을 수 있는 길 → 찍음 순서로 겹쳐 그린다
    const st = (a, b) => (on.has(a.id) && on.has(b.id) ? 'Active' : all.has(a.id) && all.has(b.id) ? 'Intermediate' : 'Normal');
    for (const s of ['Normal', 'Intermediate', 'Active']) {
      const far = z < (MOB() ? 0.1 : 0.06); // 휴대폰은 조금 더 가까이까지 연결선을 단순한 선으로 그린다(그림 선은 무겁다)
      if (far) {
        cx.strokeStyle = TAC[s];
        cx.lineWidth = Math.max(s === 'Normal' ? 0.6 : 1.2, 12 * z);
        cx.beginPath();
      }
      for (const n of E.N.values())
        if (!n.hid)
          for (const j of n.a)
            if (j > n.id) {
              const m = E.N.get(j);
              if (!m || m.hid || !(vis(n) || vis(m)) || st(n, m) !== s || n.t === 5 || m.t === 5 || (s === 'Normal' && mine)) continue;
              if (far) edge(n, m);
              else taEdge(n, m, s, z);
            }
      if (far) cx.stroke();
    }
    // 무기 세트 전용 노드에 닿는 찍은 선은 세트 색으로 덧칠한다(노드 테두리와 같은 색)
    if (Q) {
      const lw = Math.max(1.5, (TA.d.f.line['line:LineConnectorActive']?.[3] || 8) * z);
      for (const k of [1, 2]) edges((a, b) => on.has(a.id) && on.has(b.id) && (sOf(a.id) === k || sOf(b.id) === k), SETC[k], lw);
    }
  } else {
  if (!mine) edges((a, b) => a.t !== 5 && b.t !== 5 && !(on.has(a.id) && on.has(b.id)), '#2c343f', Math.max(0.6, 8 * z));
  edges(
    (a, b) => all.has(a.id) && all.has(b.id) && !(on.has(a.id) && on.has(b.id)) && !cross(a.id, b.id),
    '#5d6b7e',
    Math.max(1.2, 16 * z)
  );
  edges((a, b) => on.has(a.id) && on.has(b.id) && !sOf(a.id) && !sOf(b.id), '#cdb6ae', Math.max(1.5, 16 * z));
  if (Q)
    for (const k of [1, 2])
      edges((a, b) => on.has(a.id) && on.has(b.id) && (sOf(a.id) === k || sOf(b.id) === k), SETC[k], Math.max(2, 22 * z));
  }
  for (const n of E.N.values()) {
    const gv = !on.has(n.id) && GV.has(n.id),
      h = gv || all.has(n.id),
      o = gv || on.has(n.id);
    if (n.hid || !vis(n) || (mine && !h)) continue;
    const x = sx(n),
      y = sy(n);
    if (PA.has(n.id)) {
      const q = nR(n, z, 1);
      cx.fillStyle = '#33404a';
      cx.strokeStyle = '#7fd0ff';
      cx.lineWidth = 2;
      cx.setLineDash([4, 3]);
      cx.beginPath();
      cx.arc(x, y, q, 0, 7);
      cx.fill();
      cx.stroke();
      cx.setLineDash([]);
      if (sel === n.id) {
        cx.strokeStyle = '#fff';
        cx.lineWidth = 3;
        cx.beginPath();
        cx.arc(x, y, q + 5, 0, 7);
        cx.stroke();
      }
      continue;
    }
    const kn = n.t === 1 || n.t === 2,
      q = nR(n, z, h),
      pc = !TO && kn && q >= 5 && (z >= 0.04 ? nicC(n.id) : nicP(n.id));
    if (TO) taNode(n, x, y, q, o, h, atOf(n.id));
    else {
    cx.beginPath();
    if (n.t === 4 || (n.t === 2 && !pc && q >= 5)) {
      cx.moveTo(x, y - q);
      cx.lineTo(x + q, y);
      cx.lineTo(x, y + q);
      cx.lineTo(x - q, y);
      cx.closePath();
    } else cx.arc(x, y, q, 0, 7);
    cx.fillStyle = o
      ? n.t === 5
        ? '#fff6ee'
        : n.t === 3
          ? ATC[atOf(n.id)]
          : n.t === 4
            ? '#ff9ac2'
            : rcol(rolOf(n).ax)
      : h
        ? '#5d6b7e'
        : kn && q >= 5
          ? '#1a2028'
          : n.t
            ? '#4a5562'
            : '#333c47';
    cx.fill();
    if (kn && !pc && !o && q >= 5) {
      cx.strokeStyle = '#3c4652';
      cx.lineWidth = 1.5;
      cx.stroke();
    }
    if (o && n.t === 3) {
      cx.strokeStyle = '#fff';
      cx.lineWidth = Math.max(0.8, 8 * z);
      cx.stroke();
      if (q >= 7.5) {
        cx.fillStyle = '#0d1014';
        cx.textAlign = 'center';
        cx.textBaseline = 'middle';
        cx.font = `700 ${Math.round(q * 1.15)}px 'IBM Plex Sans KR',sans-serif`;
        cx.fillText(ATN()[atOf(n.id)], x, y + q * 0.06);
      }
    }
    {
      if (pc) {
        cx.fillStyle = '#000';
        cx.fill();
        cx.globalAlpha = o ? 1 : NDA;
        cx.drawImage(pc, x - q, y - q, q * 2, q * 2);
        cx.globalAlpha = 1;
        cx.strokeStyle = o ? rcol(rolOf(n).ax) : '#3c4652';
        cx.lineWidth = o ? Math.max(1.5, 9 * z) : Math.max(0.8, 6 * z);
        cx.beginPath();
        cx.arc(x, y, q, 0, 7);
        cx.stroke();
      }
    }
    }
    if (gv) {
      cx.strokeStyle = '#ffd76a';
      cx.lineWidth = Math.max(2, 14 * z);
      cx.setLineDash([6, 4]);
      cx.beginPath();
      cx.arc(x, y, q + Math.max(4, 14 * z), 0, 7);
      cx.stroke();
      cx.setLineDash([]);
    }
    if (sOf(n.id)) {
      cx.globalAlpha = o ? 1 : 0.45;
      cx.strokeStyle = SETC[sOf(n.id)];
      cx.lineWidth = o ? Math.max(1.2, 14 * z) : 1;
      cx.beginPath();
      cx.arc(x, y, q + Math.max(1, 10 * z), 0, 7);
      cx.stroke();
      cx.globalAlpha = 1;
    }
    if (sel === n.id) {
      // 고른 노드: 공식 그림이면 테두리 바깥에 밝은 고리 하나만
      cx.strokeStyle = TO ? '#fff3c4' : '#fff';
      cx.lineWidth = 3;
      if (TO) {
        cx.shadowColor = '#ffd76a';
        cx.shadowBlur = 10;
      }
      cx.beginPath();
      cx.arc(x, y, TO ? q * (n.t === 4 ? 1.25 : 1.6) + 3 : q + 5, 0, 7);
      cx.stroke();
      cx.shadowBlur = 0;
    }
  }
  // 추천 패시브에서 고른 교체: 빠지는 노드는 빨강, 새로 찍는 노드는 초록 고리
  if (RP)
    for (const [L, c] of [
      [RP.del, '#ff6b5e'],
      [RP.add, '#5fe08a']
    ]) {
      cx.strokeStyle = c;
      cx.lineWidth = 2.5;
      for (const i of L) {
        const n = E.N.get(i);
        if (!vis(n)) continue;
        cx.beginPath();
        cx.arc(sx(n), sy(n), nR(n, z, 1) * 1.6 + 1, 0, 7);
        cx.stroke();
      }
    }
  if (plE()) {
    const v = plLv(),
      { f } = plR();
    if (!(plK() && v === f)) {
      cx.strokeStyle = '#fff';
      cx.lineWidth = 2.5;
      for (const o of plAll()) {
        const n = o[1] === v && E.N.get(o[0]);
        if (n && vis(n)) {
          cx.beginPath();
          cx.arc(sx(n), sy(n), nR(n, z, 1) + 4, 0, 7);
          cx.stroke();
        }
      }
    }
  }
  const B = BD.filter(b => all.has(b.n.id) && vis(b.n)),
    r0 = W < 420 ? 10 : 12;
  for (const b of B) {
    b.x = sx(b.n);
    b.y = sy(b.n);
    b.R = nR(b.n, z, 1);
  }
  if (FS) {
    cx.strokeStyle = '#ffd166';
    cx.lineWidth = 3;
    for (const i of FS) {
      const n = E.N.get(i);
      if (vis(n)) {
        cx.beginPath();
        cx.arc(sx(n), sy(n), (n.t ? 13 : 7) + z * 20, 0, 7);
        cx.stroke();
      }
    }
  }
  cx.textAlign = 'center';
  cx.textBaseline = 'middle';
  // 공식 그림일 때 번호표는 노드 오른쪽 아래에 번호만 붙인다. 빌드 보기 패시브에서는 번호를 지도에 넣지 않는다(목록에 [번호])
  if (false)
    for (const b of B) {
      if (b.R < 5) continue;
      const o = on.has(b.n.id),
        q = Math.max(5.5, Math.min(12, b.R * 0.42)),
        X1 = b.x + b.R * 0.9,
        Y1 = b.y + b.R * 0.9;
      cx.fillStyle = o ? pCol(b.n) : '#5d6b7e';
      cx.strokeStyle = '#000';
      cx.lineWidth = Math.max(1, q * 0.17);
      cx.beginPath();
      cx.arc(X1, Y1, q, 0, 7);
      cx.fill();
      cx.stroke();
      cx.font = `700 ${Math.round(q * 1.3)}px 'IBM Plex Sans KR',sans-serif`;
      cx.fillStyle = '#111418';
      cx.fillText(b.no, X1, Y1 + 1);
    }
  for (const b of TO ? [] : B) {
    const pc = b.R >= 5 && nicC(b.n.id);
    if (!pc) continue;
    const o = on.has(b.n.id),
      R = b.R,
      k = pCol(b.n),
      sc = sOf(b.n.id);
    cx.fillStyle = '#000';
    cx.beginPath();
    cx.arc(b.x, b.y, R, 0, 7);
    cx.fill();
    cx.globalAlpha = o ? 1 : NDA;
    cx.drawImage(pc, b.x - R, b.y - R, R * 2, R * 2);
    cx.globalAlpha = 1;
    cx.strokeStyle = o ? k : '#5d6b7e';
    cx.lineWidth = Math.max(1.5, R * 0.13);
    cx.beginPath();
    cx.arc(b.x, b.y, R, 0, 7);
    cx.stroke();
    if (b.n.t === 2 && R >= 12) {
      cx.lineWidth = 1.5;
      cx.beginPath();
      cx.arc(b.x, b.y, R * 1.2, 0, 7);
      cx.stroke();
    }
    if (sc) {
      cx.strokeStyle = SETC[sc];
      cx.lineWidth = Math.max(1.5, R * 0.16);
      cx.beginPath();
      cx.arc(b.x, b.y, R * (b.n.t === 2 ? 1.36 : 1.22), 0, 7);
      cx.stroke();
    }
    if (sel === b.n.id) {
      cx.strokeStyle = '#fff';
      cx.lineWidth = 3;
      cx.beginPath();
      cx.arc(b.x, b.y, R + 7, 0, 7);
      cx.stroke();
    }
    if (R < 11) continue;
    const q = Math.max(5.5, Math.min(12, R * 0.42)),
      X1 = b.x + R * 0.74,
      Y1 = b.y + R * 0.74;
    cx.fillStyle = o ? k : '#5d6b7e';
    cx.strokeStyle = '#000';
    cx.lineWidth = Math.max(1, q * 0.17);
    cx.beginPath();
    cx.arc(X1, Y1, q, 0, 7);
    cx.fill();
    cx.stroke();
    cx.font = `700 ${Math.round(q * 1.3)}px 'IBM Plex Sans KR',sans-serif`;
    cx.fillStyle = '#111418';
    cx.fillText(b.no, X1, Y1 + 1);
  }
  for (const b of TO ? [] : B) {
    const rad = b.R;
    if (rad >= 5 && nicC(b.n.id)) continue;
    const o = on.has(b.n.id),
      s = sel === b.n.id;
    cx.fillStyle = !o ? '#5d6b7e' : s ? '#fff6ee' : pCol(b.n);
    cx.strokeStyle = sOf(b.n.id) ? SETC[sOf(b.n.id)] : '#0f1216';
    cx.lineWidth = Math.max(0.8, rad * (sOf(b.n.id) ? 0.35 : 0.15));
    cx.beginPath();
    if (b.n.t === 2 && rad >= 5) {
      const q = rad;
      cx.rect(b.x - q, b.y - q, q * 2, q * 2);
    } else cx.arc(b.x, b.y, rad, 0, 7);
    cx.fill();
    cx.stroke();
    if (rad < 8) continue;
    cx.font = `600 ${Math.round(rad)}px 'IBM Plex Sans KR',sans-serif`;
    cx.fillStyle = '#111418';
    cx.fillText(b.no, b.x, b.y + 1);
  }
  for (const b of B) {
    const w = IM && tset === 1 && advKey('tree', b.n.id);
    if (!w) continue;
    const X0 = b.x + b.R * 0.8,
      Y0 = b.y - b.R * 0.8,
      q = Math.max(4.5, Math.min(r0 * 0.85, b.R * 0.7));
    cx.beginPath();
    cx.moveTo(X0, Y0 - q);
    cx.lineTo(X0 + q, Y0 + q * 0.75);
    cx.lineTo(X0 - q, Y0 + q * 0.75);
    cx.closePath();
    cx.fillStyle = w.lv === 2 ? '#ff3b3b' : '#ffd166';
    cx.strokeStyle = '#0f1216';
    cx.lineWidth = 1.5;
    cx.fill();
    cx.stroke();
    cx.fillStyle = w.lv === 2 ? '#fff' : '#111418';
    cx.font = `700 ${Math.round(q * 1.25)}px sans-serif`;
    cx.fillText('!', X0, Y0 + q * 0.12);
  }
}
const hit = (x, y) => {
  for (const q of BD) if (q.x !== undefined && VN().includes(q.n.id) && Math.hypot(q.x - x, q.y - y) < Math.max(14, q.R || 0)) return q.n;
  let b = null,
    d = 16;
  const GV = gvNow();
  for (const n of E.N.values()) {
    if (
      n.hid ||
      n.t === 5 ||
      (mine &&
        !nodes.includes(n.id) &&
        !(plE() && VN().includes(n.id)) &&
        !SETS()?.[2].has(n.id) &&
        !GV.has(n.id) &&
        !(IM && ADV?.tr?.part?.add.includes(n.id)))
    )
      continue;
    const q = Math.hypot(sx(n) - x, sy(n) - y) - nR(n, vw.z);
    if (q < d) {
      d = q;
      b = n;
    }
  }
  return b;
};
const tipRole = (n, on, p, full) =>
  `${full ? `<h4>${on ? '제거 시 변화' : `할당 시 변화${p && p.length > 1 ? ` (가는 길 ${p.length - 1}점 포함)` : ''}`}</h4>${on ? axMini(nEff([n.id], []), 1) : p ? axMini(nEff([], p)) : '<p class="dim">지금 트리에서 이어지는 길이 없어요.</p>'}` : ''}<h4>${on ? '할당 이유' : '노드 역할'}</h4>${whyN(
    n,
    on
  )
    .map(t => `<p>${t}</p>`)
    .join('')}`;
function tip(n) {
  const no = n ? BD.find(b => b.n.id === n.id)?.no : 0;
  $('tno').textContent = no ? `${no}번 노드` : '';
  if (!n) {
    $('tip').innerHTML = '<p class="dim">트리나 목록에서 노드를 누르면 효과를 보여 줘요.</p>';
    return;
  }
  if (rpAct()) {
    $('tip').innerHTML = rpTip();
    return;
  }
  const aw = advKey('tree', n.id);
  const on = nodes.includes(n.id) || VN().includes(n.id),
    gv = on ? undefined : gvNow().get(n.id), // 장비·주얼이 켜 준 노드
    p = on ? null : path(n.id),
    left = r.T.pts - nodes.length,
    g = (tset === 2 && WS && WS.x ? NG2 : NG)[n.id],
    v = g ? Math.max(...g) : 0,
    sq = SETS(),
    sk = sq ? (sq[1].has(n.id) ? 1 : sq[2].has(n.id) ? 2 : 0) : 0;
  $('tip').innerHTML =
    `${(n.t === 4 && taJwH(n.id)) || nicH(n.id)}<b class="tpn">${esc(nm(n))}</b>${n.t < 3 ? ' ' + axTag(n) : ''}${sk ? ` ${tag2(sk)}` : on && sq ? ' <span class="tg">기본</span>' : IM && ADV?.tr?.part?.add.includes(n.id) ? ' <span class="tg t2">추천 노드</span>' : ''}${gvNow().has(n.id) ? ` <span class="tg t2">장비로 활성화: ${esc(gvNow().get(n.id))}</span>` : ''} ${v > 0.001 && !on ? `<span class="up">DPS ${pct(v)}</span>` : ''}<ul>${(n._s || n.s).map(i => `<li>${line(i)}</li>`).join('') || (n.t === 4 ? '<li class="jl0"></li>' : '')}${n.t === 3 && on ? `<li>추천: ${T(['힘', '민첩', '지능'][r.at[n.id] ?? 1], ['Strength', 'Dexterity', 'Intelligence'][r.at[n.id] ?? 1])}</li>` : ''}</ul>${n.t < 3 ? tipRole(n, on, p, sel === n.id && gv === undefined) : ''}${aw ? `<div class="twn a1"><b>${esc(advTx(aw)[0].replace(nm(n) + ': ', ''))}</b><br>${esc(advTx(aw)[1])}</div>` : ''}${n.t === 4 ? jwTip(n, sel === n.id) : ''}${gv !== undefined && !GM ? '<p class="dim">장비가 켜 준 노드라 패시브 포인트를 쓰지 않아요.</p>' : on ? `<button class="btn" data-a="del">${n.t === 4 ? '패시브 환불' : '빼기'}</button>` : sk === 2 ? '<p class="dim">무기 세트 2에서만 찍는 노드예요.</p>' : tset === 2 && SETS() ? '<p class="dim">노드 추가는 무기 세트 1 화면에서 하세요. 세트 2는 거기에 맞춰 다시 골라요.</p>' : p ? `<button class="btn" data-a="add" ${p.length > left ? 'disabled' : ''}>찍기 (${p.length}포인트${p.length > left ? ', 남은 포인트 ' + left : ''})</button>` : ''}`;
}
function path(id) {
  const S0 = new Set([r.T.start, ...nodes]),
    pv = new Map([...S0].map(i => [i, 0])),
    q = [...S0];
  while (q.length) {
    const u = q.shift();
    if (u === id) {
      const o = [];
      for (let v = id; !S0.has(v); v = pv.get(v)) o.unshift(v);
      return o;
    }
    for (const v of E.N.get(u).a)
      if (!pv.has(v) && E.N.has(v) && E.N.get(v).t !== 5 && !E.N.get(v).hid) {
        pv.set(v, u);
        q.push(v);
      }
  }
  return null;
}
$('tip').onclick = e => {
  const a = e.target.dataset.a;
  if (!a) return;
  if (a === 'add') {
    const p = path(sel);
    p.forEach(i => {
      if (E.N.get(i).t === 3 && r.at[i] === undefined) r.at[i] = r.P.g.r.indexOf(Math.max(...r.P.g.r));
    });
    nodes.push(...p);
  } else {
    const s = new Set(nodes);
    s.delete(sel);
    const k = new Set([r.T.start]),
      q = [r.T.start];
    while (q.length)
      for (const v of E.N.get(q.pop()).a)
        if (s.has(v) && !k.has(v)) {
          k.add(v);
          q.push(v);
        }
    nodes = nodes.filter(i => k.has(i));
  }
  if (IM) {
    HS.push(snap());
    ES().nx = [...nodes];
    save();
  }
  shown = nodes.length;
  draw1();
  tip(E.N.get(sel));
  paint();
};
$('nf').onclick = e => {
  const f = e.target.closest('button');
  if (f) {
    nf = +f.dataset.v;
    $('nl').scrollTop = 0;
    info();
  }
};
$('nl').onclick = e => {
  const b = e.target.closest('.n');
  if (b) {
    pGo(+b.dataset.n, 1);
    if (innerWidth <= 860 && !MOB()) $('t-tree').scrollIntoView(); // 휴대폰은 트리가 위에 붙어 있어 화면을 옮기지 않는다
  }
};
// 조건부 노드: 전직이나 앞 노드를 찍어 열렸을 때만 보인다
function ucUp() {
  const on = new Set([...nodes, ...VN(), ...r.A.order]);
  for (const n of E.N.values())
    if (n.e.uc) {
      const [a, L] = n.e.uc;
      n.hid = !on.has(n.id) && !((!a || a === S.asc) && L.every(i => on.has(i)));
    }
}
$('mine').onclick = () => {
  mine = !mine;
  $('mine').classList.toggle('on', mine);
  $('mine').setAttribute('aria-pressed', mine);
  paint();
};
const pts = new Map();
let mv = 0,
  pd = 0;
const at = e => {
  const b = cv.getBoundingClientRect();
  return [e.clientX - b.left, e.clientY - b.top];
};
const zoom = (f, x = W / 2, y = H / 2, q) => {
  const nz = Math.max(Math.min(0.03, Math.min(W, H) / 27500), Math.min(0.5, vw.z * f)),
    k = 1 / vw.z - 1 / nz;
  vw.x += (x - W / 2) * k;
  vw.y += (y - H / 2) * k;
  vw.z = nz;
  q ? tqQ() : paint();
};
// 손가락으로 끌거나 벌리는 동안에는 트리를 새로 그리지 않고, 누른 순간의 그림(tqS)을 옮기고 늘려서 보여 준다.
// 손을 떼거나 잠깐 멈추면 그때 한 번 제대로 그린다. 트리 전체를 매번 그리면 휴대폰에서 끊긴다
let tqS = null,
  tqV = null,
  tqR = 0,
  tqT = 0;
const tqShot = () => {
    if (tqS || !cv.width) return;
    tqS = document.createElement('canvas');
    tqS.width = cv.width;
    tqS.height = cv.height;
    tqS.getContext('2d').drawImage(cv, 0, 0);
    tqV = { ...vw };
  },
  tqFull = () => {
    clearTimeout(tqT);
    if (!tqS) return;
    tqS = null;
    paint();
  },
  tqQ = () => {
    clearTimeout(tqT);
    tqT = setTimeout(tqFull, 160);
    if (!tqS) return paint();
    if (!tqR)
      tqR = requestAnimationFrame(() => {
        tqR = 0;
        if (!tqS) return;
        const k = vw.z / tqV.z,
          dx = (-W / 2) * k + (tqV.x - vw.x) * vw.z + W / 2,
          dy = (-H / 2) * k + (tqV.y - vw.y) * vw.z + H / 2;
        cx.fillStyle = '#0b0d16'; // 그림 밖으로 드러난 곳은 트리 배경색으로
        cx.fillRect(0, 0, W, H);
        cx.imageSmoothingQuality = 'low';
        cx.drawImage(tqS, dx, dy, W * k, H * k);
      });
  };
cv.onpointerdown = e => {
  cv.setPointerCapture(e.pointerId);
  pts.set(e.pointerId, at(e));
  if (pts.size === 1) mv = 0;
  pd = 0;
  if (e.pointerType === 'touch') tqShot();
};
cv.onpointermove = e => {
  const p = at(e),
    o = pts.get(e.pointerId);
  if (!o) {
    if (e.pointerType === 'mouse' && r) {
      const n = hit(...p);
      cv.style.cursor = n ? 'pointer' : 'grab';
      if (!sel) tip(n);
    }
    return;
  }
  pts.set(e.pointerId, p);
  if (pts.size === 1) {
    mv += Math.abs(p[0] - o[0]) + Math.abs(p[1] - o[1]);
    vw.x -= (p[0] - o[0]) / vw.z;
    vw.y -= (p[1] - o[1]) / vw.z;
    tqS ? tqQ() : paint();
  } else {
    const [a, b] = [...pts.values()],
      d = Math.hypot(a[0] - b[0], a[1] - b[1]);
    if (pd) zoom(d / pd, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, !!tqS);
    pd = d;
    mv = 99;
  }
};
cv.onpointerup = cv.onpointercancel = e => {
  pts.delete(e.pointerId);
  pd = 0;
  if (!pts.size) tqFull();
  if (mv < 6 && e.type === 'pointerup') {
    const n = hit(...at(e));
    sel = n && n.id !== sel ? n.id : null;
    info();
    tip(sel ? n : null);
    if (sel) pGo(sel);
    paint();
  }
};
cv.onpointerleave = () => {
  if (!sel && r) tip(null);
};
cv.addEventListener(
  'wheel',
  e => {
    e.preventDefault();
    zoom(e.deltaY < 0 ? 1.18 : 0.85, ...at(e));
  },
  { passive: false }
);
$('zi').onclick = () => zoom(1.4);
$('zo').onclick = () => zoom(0.7);
$('zf').onclick = fit;
new ResizeObserver(() => {
  const b = cv.getBoundingClientRect();
  // 이미 그 크기로 맞춰 그렸으면 다시 그리지 않는다(탭을 열 때 한 번만 그리게)
  if (r && S.tab === 'tree' && (b.width !== W || b.height !== H)) {
    size();
    if (!vw.ok) fit();
    paint();
  }
}).observe(cv);
document.fonts?.ready.then(paint);
$('ord').oninput = e => {
  shown = Math.min(+e.target.value, VN().length);
  ordUp();
  paint();
};
