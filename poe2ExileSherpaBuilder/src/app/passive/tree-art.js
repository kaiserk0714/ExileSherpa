// ---- 패시브 지도 그림: GGG 공식 트리 export(treeart.json, tree/*.webp)의 노드 테두리·아이콘·연결선·마스터리·직업 그림으로 그린다. 다 받기 전에는 예전 그림으로 그린다
const TA = { d: null, im: {}, bg: {}, st: 0 };
const TAC0 = ['frame', 'line', 'skills', 'skills-disabled', 'group-background', 'background'];
const TAS = ['frame', 'line', 'skills', 'skills-disabled', 'group-background', 'mastery-effect-active', 'background', 'jewel-art', 'quest-art'];
function taLoad() {
  if (TA.st) return;
  TA.st = 1;
  fetch(AT + 'treeart.json')
    .then(x => x.json())
    .then(d => {
      TA.d = d;
      // 지도와 전직 판에 꼭 필요한 그림이 오면 바로 그린다. 나머지(마스터리 무늬·주얼·퀘스트 보상)는 오는 대로 덧그린다
      let n = 0;
      const go = () => {
        TA.st = 2;
        paint();
        if (r && S.tab === 'asc') asc();
        if (r && S.tab === 'tree') info();
      };
      const c = r && D.C[r.o.cls]?.n.toLowerCase();
      if (c && d.v['background-' + c]) new Image().src = `${AT}tree/background-${c}.webp?v=${d.v['background-' + c]}`; // 전직 판 배경을 같이 받아 둔다
      for (const k of TAS) {
        const i = new Image();
        i.decoding = 'async';
        i.onload = () => {
          TA.im[k] = i;
          if (TAC0.includes(k) && ++n === TAC0.length) go();
          else if (TA.st === 2) paint();
        };
        i.src = `${AT}tree/${k}.webp?v=${d.v[k]}`;
      }
    })
    .catch(() => (TA.st = 0));
}
const taOK = () => TA.st === 2;
// 그림 조각을 지도 좌표 (x, y) 가운데에 화면 크기 w(px)로 그린다
function taSpr(s, k, x, y, w) {
  const f = TA.d.f[s][k];
  if (!f || !TA.im[s]) return 0;
  cx.drawImage(TA.im[s], f[0], f[1], f[2], f[3], x - w / 2, y - (w * f[3]) / f[2] / 2, w, (w * f[3]) / f[2]);
  return 1;
}
const taCls = () => D.C[r.o.cls]?.n || '';
function taBg(i) {
  const c = taCls().toLowerCase();
  if (!TA.d.v['background-' + c]) return null;
  if (!TA.bg[c]) {
    TA.bg[c] = { i: null };
    const m = new Image();
    m.onload = () => {
      TA.bg[c].i = m;
      paint();
    };
    m.src = `${AT}tree/background-${c}.webp?v=${TA.d.v['background-' + c]}`;
  }
  return TA.bg[c].i;
}
// 바탕 무늬, 가운데 시작 원과 직업 그림, 찍은 그룹의 마스터리 무늬
function taBack(on, z) {
  const P = cx.createPattern(TA.im.background, 'repeat');
  cx.fillStyle = P;
  cx.fillRect(0, 0, W, H);
  const c = taCls(),
    o = TA.d.ci[c],
    b = taBg(),
    // PoB PassiveTreeView 701~713처럼 가운데 원(0, 0)에 맞춰 그리고, 전직을 골랐으면 그 전직 그림을 쓴다
    a = TA.d.ab[r.o.asc],
    f = b && TA.d.bg[c.toLowerCase()][(a && a[0] === c.toLowerCase() && a[1]) || 'class' + c + ':Class0'];
  if (f && o) {
    const w = f[2] * 2 * z;
    cx.drawImage(b, f[0], f[1], f[2], f[3], sx({ x: 0 }) - w / 2, sy({ y: 0 }) - w / 2, w, w);
  }
  taSpr('group-background', 'startNode:MainCircle', sx({ x: 0 }), sy({ y: 0 }), 4000 * z);
  for (const [x, y, i, g] of TA.d.m)
    if (g.some(k => on.has(+k))) {
      const k = 'masteryEffectActive:' + TA.d.ic[i],
        f = TA.d.f['mastery-effect-active'][k];
      if (f) taSpr('mastery-effect-active', k, sx({ x }), sy({ y }), f[2] * 2 * z);
    }
}
// 연결선: 직선은 띠 그림, 곡선은 궤도 조각(원의 왼쪽 위 1/4, 원 중심이 오른쪽 아래 모서리)을 각도·반지름 띠로 잘라 그린다. 너무 멀면 같은 색 선으로 그린다
const TAC = { Active: '#c9a45a', Intermediate: '#7d6c4c', Normal: '#3b382f' };
function taEdge(n, m, s, z) {
  const A = arc(n, m),
    L = TA.im.line;
  if (!A) {
    const f = TA.d.f.line['line:LineConnector' + s],
      dx = m.x - n.x,
      dy = m.y - n.y,
      d = Math.hypot(dx, dy),
      h = f[3] * 2 * z;
    cx.save();
    cx.translate(sx(n), sy(n));
    cx.rotate(Math.atan2(dy, dx));
    for (let a = 0; a < d; a += f[2] * 2) {
      const q = Math.min(f[2] * 2, d - a);
      cx.drawImage(L, f[0], f[1], q / 2, f[3], a * z, -h / 2, q * z, h);
    }
    cx.restore();
    return;
  }
  let k = 1;
  for (let i = 1; i < D.OR.length; i++) if (Math.abs(D.OR[i] - A.r) < Math.abs(D.OR[k] - A.r)) k = i;
  const f = TA.d.f.line['line:Orbit' + k + s];
  if (!f) return;
  const X = sx(A),
    Y = sy(A),
    R = A.r * z,
    t = Math.max(3, 14 * z),
    S = f[2] * 2 * z;
  cx.save();
  cx.beginPath();
  cx.arc(X, Y, R + t, A.p, A.p + A.d, A.d < 0);
  cx.arc(X, Y, Math.max(0, R - t), A.p + A.d, A.p, A.d >= 0);
  cx.closePath();
  cx.clip();
  cx.translate(X, Y);
  for (let i = 0; i < 4; i++) {
    cx.drawImage(L, f[0], f[1], f[2], f[3], -S, -S, S, S);
    cx.rotate(Math.PI / 2);
  }
  cx.restore();
}
// 노드: 아이콘(안 찍으면 어두운 그림)과 테두리. q는 지도에서 정한 아이콘 반지름(px)
const TAK = [
  ['normal', 'PSSkillFrame', 1.5],
  ['notable', 'NotableFrame', 1.55],
  ['keystone', 'KeystoneFrame', 1.6]
];
function taNode(n, x, y, q, o, h, at) {
  if (n.t === 5) return;
  if (n.t === 4) {
    taSpr('frame', 'frame:JewelFrame' + (o ? 'Allocated' : h ? 'CanAllocate' : 'Unallocated'), x, y, q * 2.5);
    // 끼운 주얼 그림(PoB와 같은 규칙: 고유는 이름, 그 밖은 베이스 이름)
    const J = o && jAt(n.id),
      A = TA.d.f['jewel-art'],
      k = J && ((J.rar === 'UNIQUE' && A[J.name] && J.name) || J.base);
    if (k && A[k]) taSpr('jewel-art', k, x, y, q * 2.5);
    return;
  }
  const [p, fr, k] = TAK[n.t === 1 || n.t === 2 ? n.t : 0],
    ov = TA.d.co[taCls()]?.[n.id],
    i = n.t === 3 && o && at !== undefined ? TA.d.at[['str', 'dex', 'int'][at]] : ov !== undefined && TA.d.ov[ov] !== undefined ? TA.d.ov[ov] : TA.d.n[n.id];
  if (i !== undefined && !taSpr(o ? 'skills' : 'skills-disabled', p + (o ? 'Active:' : 'Inactive:') + TA.d.ic[i], x, y, q * 2)) taSpr('skills', p + 'Active:' + TA.d.ic[i], x, y, q * 2);
  if (q < 3) return;
  if (p === 'normal') taSpr('frame', 'frame:' + (o ? 'PSSkillFrameActive' : h ? 'PSSkillFrameHighlighted' : 'PSSkillFrame'), x, y, q * 2 * k);
  else taSpr('frame', 'frame:' + fr + (o ? 'Allocated' : h ? 'CanAllocate' : 'Unallocated'), x, y, q * 2 * k);
}
// ---- 전직 판(SVG)용: 그림 조각을 잘라 SVG 문자열로 만든다. 그림 파일 s의 조각 f를 (x, y) 가운데에 폭 w로
function taSvF(s, f, x, y, w, u) {
  const h = (w * f[3]) / f[2],
    z = TA.d.sz[s];
  return `<svg x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" viewBox="${f.join(' ')}" preserveAspectRatio="none"><image href="${u || `${AT}tree/${s}.webp?v=${TA.d.v[s]}`}" width="${z[0]}" height="${z[1]}"/></svg>`;
}
const taSv = (s, k, x, y, w) => (TA.d.f[s][k] ? taSvF(s, TA.d.f[s][k], x, y, w) : '');
// 전직 연결선: 지도와 같은 방법(직선 띠, 궤도 조각을 각도·반지름 띠로 자름). k는 지도 좌표 1당 판 크기, P는 좌표를 판 위치로 바꾸는 함수, id는 자르기 이름
function taSvEdge(n, m, s, k, P, id) {
  const A = arc(n, m),
    a = P(n);
  if (!A) {
    const f = TA.d.f.line['line:LineConnector' + s],
      b = P(m),
      d = Math.hypot(b[0] - a[0], b[1] - a[1]),
      h = f[3] * 2 * k,
      L = f[2] * 2 * k;
    let o = `<g transform="translate(${a}) rotate(${(Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI})">`;
    for (let x = 0; x < d; x += L) {
      const q = Math.min(L, d - x);
      o += taSvF('line', [f[0], f[1], (f[2] * q) / L, f[3]], x + q / 2, 0, q);
    }
    return o + '</g>';
  }
  let j = 1;
  for (let i = 1; i < D.OR.length; i++) if (Math.abs(D.OR[i] - A.r) < Math.abs(D.OR[j] - A.r)) j = i;
  const f = TA.d.f.line['line:Orbit' + j + s];
  if (!f) return '';
  const [X, Y] = P(A),
    R = A.r * k,
    t = 14 * k,
    S = f[2] * 2 * k,
    e = A.p + A.d,
    w = A.d > 0 ? 1 : 0,
    pt = (r, g) => `${X + r * Math.cos(g)} ${Y + r * Math.sin(g)}`,
    r0 = Math.max(0, R - t);
  let o = `<clipPath id="${id}"><path d="M${pt(R + t, A.p)} A${R + t} ${R + t} 0 0 ${w} ${pt(R + t, e)} L${pt(r0, e)} A${r0} ${r0} 0 0 ${1 - w} ${pt(r0, A.p)} Z"/></clipPath><g clip-path="url(#${id})">`;
  for (let i = 0; i < 4; i++) o += `<g transform="translate(${X} ${Y}) rotate(${i * 90})">${taSvF('line', f, -S / 2, -S / 2, S)}</g>`;
  return o + '</g>';
}
// 목록용 주얼 그림: 끼운 주얼의 그림 조각을 40px 칸에 넣는다(지도와 같은 그림). 없으면 빈 문자열
function taJwH(id) {
  const J = taOK() && nodes.includes(id) && jAt(id),
    A = J && TA.d.f['jewel-art'],
    k = A && ((J.rar === 'UNIQUE' && A[J.name] && J.name) || J.base),
    f = k && A[k];
  if (!f) return '';
  const s = 40 / f[2],
    z = TA.d.sz['jewel-art'];
  return `<span class="nic jwa" style="--rc:#ff9ac2;background:url('${AT}tree/jewel-art.webp?v=${TA.d.v['jewel-art']}') ${-f[0] * s}px ${-f[1] * s}px / ${z[0] * s}px ${z[1] * s}px no-repeat"></span>`;
}
