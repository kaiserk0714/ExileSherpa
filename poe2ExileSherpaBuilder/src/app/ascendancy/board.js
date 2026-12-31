// ---- 전직 판
function asc() {
  const m = E.AN[S.asc],
    M = [...m.values()].filter(n => !n.e.m),
    pickd = new Set(r.A.order),
    ju = r.P.U.e || r.P.U.a,
    st0 = M.find(n => n.t === 5),
    big = r.A.order.map(i => m.get(i)).filter(n => n && n.t === 1);
  let c = 0;
  const ptAt = {};
  if (r.A.order.some(i => !m.has(i))) return;
  for (const i of r.A.order) {
    if (!m.get(i).e.f) c++;
    ptAt[i] = c;
  }
  // 게임 좌표를 그대로 쓰고(가로세로 같은 비율), 이름표만 빈 곳을 찾아 놓는다. 공식 그림을 받았으면 공식 배경·테두리·연결선으로 그리고 이름은 마우스를 올렸을 때만 보인다
  taLoad();
  const mob = innerWidth <= 860,
    W0 = mob ? 460 : 820,
    H0 = mob ? 540 : taOK() ? 820 : 570, // 공식 그림은 테두리까지 정사각형으로 크게
    vis = M.filter(n => !n.e.v),
    xs = vis.map(n => n.x),
    ys = vis.map(n => n.y),
    x0 = Math.min(...xs),
    x1 = Math.max(...xs),
    y0 = Math.min(...ys),
    y1 = Math.max(...ys),
    k = Math.min((W0 - (mob ? 110 : 260)) / Math.max(1, x1 - x0), (H0 - 84) / Math.max(1, y1 - y0)),
    px = n => W0 / 2 + (n.x - (x0 + x1) / 2) * k,
    py = n => H0 / 2 + (n.y - (y0 + y1) / 2) * k - 4,
    pc = n => (ju ? E.pctOf(ju.A, n.n) : 0),
    pcs = !!NIC,
    rad = n => (n === st0 ? 8 : n.t === 1 ? (pcs ? 23 : 14) : pcs ? 12 : 6);
  const V = new Set(vis.map(n => n.id)),
    seen = new Set(),
    pts = [];
  let ln = '',
    nd = '',
    tx = '';
  for (const n of vis)
    for (const j of n.a)
      if (V.has(j) && !seen.has(j + '_' + n.id)) {
        seen.add(n.id + '_' + j);
        const q = m.get(j),
          on = (pickd.has(n.id) || n === st0) && (pickd.has(j) || q === st0),
          A = arc(n, q),
          a = [px(n), py(n)],
          b = [px(q), py(q)];
        ln += `<path d="M${a} ${A ? `A${A.r * k} ${A.r * k} 0 0 ${A.cw ? 1 : 0} ${b}` : `L${b}`}" class="${on ? 'on' : ''}"/>`;
        for (let i = 1; i < 14; i++) {
          const f = i / 14;
          if (A) {
            const g = A.p + A.d * f;
            pts.push([px({ x: A.x + A.r * Math.cos(g) }), py({ y: A.y + A.r * Math.sin(g) })]);
          } else pts.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]);
        }
      }
  const box = vis.map(n => {
      const R = rad(n) + 2;
      return [px(n) - R, py(n) - R, px(n) + R, py(n) + R];
    }),
    FS = 14,
    tw = t => [...t].reduce((a, c) => a + (/[가-힣]/.test(c) ? FS * 0.93 : FS * 0.56), 0),
    over = (p, q) => Math.max(0, Math.min(p[2], q[2]) - Math.max(p[0], q[0])) * Math.max(0, Math.min(p[3], q[3]) - Math.max(p[1], q[1]));
  for (const n of [...vis].sort((a, b) => pickd.has(b.id) - pickd.has(a.id))) {
    const on = pickd.has(n.id),
      x = px(n),
      y = py(n),
      b = n.t === 1,
      R = rad(n);
    nd += `<g class="an${on ? ' on' : ''}${asel === n.id ? ' sel' : ''}${n === st0 ? ' st' : ''}" data-a="${n.id}" ${n !== st0 ? `tabindex="0" role="button" aria-label="${esc(nm(n))}"` : ''}><circle cx="${x}" cy="${y}" r="${R + 7}" class="hit"/><circle cx="${x}" cy="${y}" r="${R}"/>${n !== st0 && nicU(n.id) ? `<image href="${nicU(n.id)}" x="${x - R}" y="${y - R}" width="${R * 2}" height="${R * 2}"/><circle cx="${x}" cy="${y}" r="${R}" class="rg"/>` : ''}${b && on ? (pcs && nicU(n.id) ? `<circle cx="${x + R * 0.74}" cy="${y + R * 0.74}" r="9.5" class="nb"/><text x="${x + R * 0.74}" y="${y + R * 0.74 + 4.5}" class="no nbt">${big.indexOf(n) + 1}</text>` : `<text x="${x}" y="${y + 5}" class="no">${big.indexOf(n) + 1}</text>`) : ''}</g>`;
    if (!b) continue;
    const t = nm(n),
      p = !on && pc(n) >= 1 ? ` ${Math.round(pc(n))}%` : '',
      w = tw(t + p) + 4,
      h = 17;
    let best = null,
      bs = 1e9;
    for (const [i, [dx, dy]] of [
      [R + 5, -h / 2],
      [-R - 5 - w, -h / 2],
      [-w / 2, R + 4],
      [-w / 2, -R - 4 - h],
      [R + 1, R - 2],
      [-R - 1 - w, R - 2],
      [R + 1, -R - h + 2],
      [-R - 1 - w, -R - h + 2]
    ].entries()) {
      const q = [x + dx, y + dy, x + dx + w, y + dy + h];
      let s = i * 3;
      if (q[0] < 2 || q[2] > W0 - 2 || q[1] < 2 || q[3] > H0 - 2) s += 5000;
      for (const u of box) s += over(q, u) * 4;
      for (const u of pts) if (u[0] > q[0] - 2 && u[0] < q[2] + 2 && u[1] > q[1] - 1 && u[1] < q[3] + 1) s += 45;
      if (s < bs) {
        bs = s;
        best = q;
      }
    }
    box.push(best);
    tx += `<text x="${best[0] + 2}" y="${best[1] + 13}" class="nm${on ? ' on' : ''}">${esc(t)}<tspan class="pc">${p}</tspan></text>`;
  }
  const bg = D.BG[S.asc] || [(x0 + x1) / 2, (y0 + y1) / 2],
    RC = [px({ x: bg[0] }), py({ y: bg[1] })];
  const c0 = m.get(asel),
    cur = c0 && c0.t !== 5 && !pickd.has(asel) && aCost(aAdd(r.A.order, asel) || []) > aMax() ? c0 : null; // 포인트가 모자라서 못 찍은 노드
  $('t-asc').innerHTML =
    `<div class="board"><svg viewBox="0 0 ${W0} ${H0}" role="group" aria-label="${esc(cn(S.asc))} 전직 판">${taOK() ? ascTA(m, vis, pickd, st0, big, W0, H0) : `<circle cx="${RC[0]}" cy="${RC[1]}" r="${1490 * k}" class="plate"/><circle cx="${RC[0]}" cy="${RC[1]}" r="${1455 * k}" class="plate2"/>${ln}${nd}`}</svg><div class="zoom"><button class="btn" data-az="1.4" aria-label="확대">+</button><button class="btn" data-az=".7" aria-label="축소">−</button><button class="btn" data-az="0" aria-label="전체 보기">⤢</button></div></div>
  <div class="asl"><div class="row ash"><h2 class="gr">${esc(cn(S.asc))} <small><b>${aCost(r.A.order)}/${aMax()}</b>포인트</small></h2>${r.A.man && IM ? '<button class="lk" data-xr="1">불러온 대로 되돌리기</button>' : ''}${GM && gyV ? '' : `<button class="btn" data-nf="a"${aCost(r.A.order) >= aMax() ? ' disabled' : ''}>추천 전직 채우기</button><button class="btn" data-nb="a"${nbHas('a') ? '' : ' disabled'}>뒤로가기</button>`}</div>${advBox('asc')}<p class="dim">${aMax() ? (MOB() ? '위 그림에서 노드를 누르면 찍히고, 한 번 더 누르면 빠져요.' : '왼쪽에서 노드를 누르면 찍히고, 한 번 더 누르면 빠져요. 마우스를 올리면 효과가 보여요.') : '전직 포인트는 레벨 24부터 반영돼요.'}</p>${cur ? `<div class="ui wear"><b>${esc(nm(cur))}</b>${aAct(cur)}</div>` : ''}<ol class="ord ac2l">${big
    .map((n, i) => {
      const p = r.A.pick(n.id);
      return `<li><button data-a="${n.id}" class="${asel === n.id ? 'on' : ''}"><span class="ac2h"><span class="pno">[${i + 1}]</span>${nicH(n.id)}<b>${esc(nm(n))}</b>${p !== null ? ` → ${esc(T(n.e.o[p][3], n.e.o[p][0]))}` : ''} <small class="dim">${n.e.f ? '무료 선택' : `누적 ${ptAt[n.id]}점`}${pc(n) ? `, <span class="up">${pc(n)}%</span>` : ''}</small></span><span class="ds">${(p !== null && !n.s.length ? n.e.o[p][1] : n.s).map(line).join('<br>')}</span></button>${n.e.o ? `<div class="aop" role="group" aria-label="선택지">${n.e.o.map((q, k) => `<button data-xo="${n.id}" data-xi="${k}" class="${k === p ? 'on' : ''}" aria-pressed="${k === p}" title="${esc(q[1].map(z => T(D.S[z][1], D.S[z][0])).join('\n'))}">${esc(T(q[3], q[0]))}</button>`).join('')}</div>` : ''}</li>`;
    })
    .join('')}</ol></div>`;
  avInit(W0, H0);
}
// 공식 그림 전직 판: 전직 배경(직업 그림의 ClassN), 공식 좌표, 전직 테두리·아이콘, 공식 연결선. 이름은 그리지 않는다(마우스를 올리면 설명창)
// 무기 숙련을 고른 세트: 불러온 빌드는 PoB 세트, 아니면 고른 순서(세트 1, 2, 3)
// 고르는 노드의 선택지(유물 등): 길로 잇지 않고 고른 것만 밝게
const aOpt = n => !!(TA.d.an[n.id]?.[1] & 4);
const wmSet = i => IM?.wa?.[i] || aWm(r.A.order).indexOf(i) + 1;
function ascTA(m, vis, pickd, st0, big, W0, H0) {
  const c = TA.d.ab[S.asc],
    bf = c && TA.d.bg[c[0]][c[1]],
    BW = bf ? bf[2] * 2 : 3000,
    C = c ? [c[2], c[3]] : D.BG[S.asc] || [0, 0],
    k = Math.min(W0, H0) / (BW * (4 / 3)), // 가운데 원 테두리(지도와 같은 공식 그림, 그림의 4/3 크기)까지 들어가게
    P = n => [W0 / 2 + (n.x - C[0]) * k, H0 / 2 + (n.y - C[1]) * k],
    ok = n => pickd.has(n.id) || n === st0,
    V = new Set(vis.map(n => n.id)),
    seen = new Set(),
    ST = ['Normal', 'Intermediate', 'Active'],
    L = [[], [], []];
  let o = (bf ? taSvF('background-' + c[0], bf, W0 / 2, H0 / 2, BW * k) : '') + taSv('group-background', 'startNode:MainCircle', W0 / 2, H0 / 2, BW * (4 / 3) * k),
    q = 0;
  for (const n of vis)
    for (const j of n.a)
      if (V.has(j) && !seen.has(j + '_' + n.id)) {
        seen.add(n.id + '_' + j);
        const e = m.get(j),
          s = ok(n) + ok(e);
        // 무기 숙련은 길로 잇지 않고 세트 색 테두리로만 보여 준다(게임·PoB와 같음)
        if (n.e.wm || e.e.wm || aOpt(n) || aOpt(e)) continue;
        L[s].push(taSvEdge(n, e, ST[s], k, P, 'ae' + q++));
      }
  o += L.flat().join('');
  for (const n of [...vis].sort((a, b) => pickd.has(a.id) - pickd.has(b.id))) {
    const on = ok(n),
      h = !on && n.a.some(j => m.get(j) && ok(m.get(j))),
      [x, y] = P(n),
      a = TA.d.an[n.id],
      st = on ? 'Allocated' : h ? 'CanAllocate' : 'Unallocated',
      nb = n.t === 1,
      fk = n === st0 ? 'frame:AscendancyStartNode' : a && a[1] & 2 ? `frame:OracleFrame${nb ? 'Notable' : ''}${st}` : `frame:AscendancyFrame${a && a[1] & 1 ? 'Multichoice' : nb ? 'Notable' : 'Normal'}${st}`,
      ff = TA.d.f.frame[fk],
      ic = a && n !== st0 ? TA.d.ic[a[0]] : '',
      ik = (nb ? 'notable' : 'normal') + (on ? 'Active:' : 'Inactive:') + ic,
      is = on ? 'skills' : 'skills-disabled',
      fi = ic && (TA.d.f[is][ik] || TA.d.f.skills[(nb ? 'notable' : 'normal') + 'Active:' + ic]),
      R = (ff ? ff[2] : 51) * k,
      IR = fi ? fi[2] * k : 0;
    o += `<g class="an ta${on ? ' on' : ''}${asel === n.id ? ' sel' : ''}${n === st0 ? ' st' : ''}" data-a="${n.id}" ${n !== st0 ? `tabindex="0" role="button" aria-label="${esc(nm(n))}"` : ''}><circle cx="${x}" cy="${y}" r="${R}" class="hit"/>${fi ? taSvF(TA.d.f[is][ik] ? is : 'skills', fi, x, y, IR * 2) : ''}${ff ? taSvF('frame', ff, x, y, R * 2) : ''}${aOpt(n) && on ? `<circle cx="${x}" cy="${y}" r="${R * 0.93}" class="wms" style="fill:none;stroke:#ffd36a;stroke-width:${Math.max(2.5, R * 0.16)}px"/>` : ''}${n.e.wm && on ? `<circle cx="${x}" cy="${y}" r="${R * 0.93}" class="wms" style="fill:none;stroke:${SC[wmSet(n.id)] || SC[1]};stroke-width:${Math.max(2.5, R * 0.16)}px"/>` : ''}${asel === n.id ? `<circle cx="${x}" cy="${y}" r="${R}" class="sl"/>` : ''}</g>`;
  }
  return o;
}

// 마우스로 누를 때는 노드에 포커스를 주지 않는다(다시 그려질 때 포커스 테두리가 번쩍이지 않게)
$('t-asc').addEventListener('mousedown', e => {
  if (e.target.closest('.board g.an')) e.preventDefault();
});
