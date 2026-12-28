// ---- 패시브 탭: 왼쪽 찍은 노드, 가운데 트리, 오른쪽 고른 노드와 패시브 바꾸기
const pBig = () =>
    VN()
      .map(i => E.N.get(i))
      .filter(n => n.t === 1 || n.t === 2 || n.t === 4),
  pSet = i => {
    const Q = SETS();
    return Q ? (Q[1].has(i) ? 1 : Q[2].has(i) ? 2 : 0) : 0;
  };
// 주얼 슬롯 줄: 끼운 주얼 이름(비었으면 칸 이름)과 '주얼'
const pJw = n => {
  const q = jAt(n.id),
    J = q && jJ(q);
  return J ? `<span class="nn ${jcl(J)}">${esc(jnm(J))}</span>` : `<span class="nn">${esc(nm(n))}</span>`;
};
// 주얼 홈 줄: 끼운 주얼의 이름과 옵션을 보여 준다
const jwDs = id => {
  const q = jAt(id),
    J = q && jJ(q);
  return J ? `<b>${esc(jnm(J))}</b><br>${jLs(J)}` : '비어 있음';
};
function pRow(n, no, x, ds) {
  if (n.t === 4) return `<button class="n${sel === n.id ? ' on' : ''}" data-n="${n.id}" style="--rc:#ff9ac2" aria-pressed="${sel === n.id}">${no ? `<span class="pno">[${no}]</span>` : ''}${taJwH(n.id) || nicH(n.id)}${pJw(n)}<span class="z">주얼</span></button>`;
  const w = advKey('tree', n.id),
    k = pSet(n.id);
  return `<button class="n${sel === n.id ? ' on' : ''}" data-n="${n.id}" style="--rc:${rcol(rolOf(n).ax)}" aria-pressed="${sel === n.id}">${no ? `<span class="pno">[${no}]</span>` : ''}${nicH(n.id)}<span class="nn">${esc(nm(n))}</span>${w ? tri(w.lv) : ''}${k ? tag2(k) : ''}<span class="z">${x ?? RAX[rolOf(n).ax][0]}</span>${ds ? `<span class="ds">${n.t === 4 ? jwDs(n.id) : (n._s || n.s).map(line).join('<br>')}</span>` : ''}</button>`;
}
function info() {
  gpPark();
  const pe = plE();
  if (pe) plSee();
  tsw();
  const Q = SETS(),
    S2 = tset === 2 && Q,
    V0 = VN(),
    big = pBig(),
    bad = n => !!advKey('tree', n.id),
    own = n => Q && Q[tset].has(n.id),
    F = [
      [0, '전체', () => true],
      [1, 'DPS', n => n.t !== 4 && rolOf(n).ax === 'd'],
      [2, '생존', n => n.t !== 4 && isD(n)],
      [5, '유틸', n => n.t !== 4 && rolOf(n).ax === 'u'],
      [8, '주얼', n => n.t === 4],
      ...(Q && !tgen ? [[3, RM(tset), own]] : []),
      ...(big.some(bad) ? [[4, '교체 후보', bad]] : []),
      ...(GM ? [[6, '코멘트 있음', gpCmt]] : []),
      ...(pe ? [[7, '작은 노드까지', () => true]] : [])
    ],
    cl = pe && nf === 7 ? VN().map(i => E.N.get(i)) : GM ? gpRows(big) : big;
  if (!F.some(z => z[0] === nf) || (pe && (nf === 3 || nf === 6))) nf = 0;
  const f = F.find(z => z[0] === nf)[2];
  $('tct').textContent = `${V0.length}/${r.T.pts}점`;
  $('nf').innerHTML = FQ
    ? ''
    : F.filter(z => !pe || ![3, 6].includes(z[0]))
        .map(z => {
          const c = (z[0] === 7 ? VN().map(i => E.N.get(i)) : z[0] === 6 ? cl : big).filter(z[2]).length;
          return `<button data-v="${z[0]}" class="${nf === z[0] ? 'on' : ''}" aria-pressed="${nf === z[0]}"${c ? '' : ' disabled'}>${z[1]}${z[0] === 3 ? ' :' : ''} ${c}</button>`;
        })
        .join('');
  $('tsn').innerHTML =
    FQ || pe
      ? ''
      : Q
        ? tgen
          ? `두 세트가 함께 쓰는 기본 노드 ${nodes.length - WS.A.length}점`
          : `${esc(gn(S2 ? WS.c.g : r.P.g))}${S2 && !WS.x ? '' : ` DPS <b>${S2 ? fm(WS.x.a.dps) : X ? fm(X.a.dps) : '-'}</b>`}. 기본 ${nodes.length - WS.A.length}점, ${RM(tset)} 전용 ${(S2 ? WS.B : WS.A).length}점`
        : S.ws.on && WS
          ? `${WS.x ? `${esc(gn(tset === 2 ? WS.c.g : r.P.g))} DPS <b>${fm((tset === 2 ? WS.x : X)?.a.dps || 0)}</b> 기준이에요. ` : ''}두 세트가 같은 패시브를 써요.`
          : '';
  $('tsn').hidden = !$('tsn').innerHTML;
  if (!FQ && !thOn) FS = null;
  if (FQ) thOn = '';
  const st = $('nl').scrollTop;
  $('nl').innerHTML = FQ
    ? treeFind()
    : GM
      ? gpList(cl.filter(f), big)
      : big.map((n, i) => (f(n) ? pRow(n, i + 1) : '')).join('') || '<p class="dim">아직 찍은 주요 노드가 없어요.</p>';
  $('nl').scrollTop = st;
  $('lga').hidden = !(IM && ADV?.tr?.part);
  shown = Math.min(shown, V0.length);
  $('ord').max = ordMx();
  ordUp();
  $('lgs').hidden = !Q;
  badges(big);
  pFix();
  if (!sel) tip(null);
}
// 노드를 골라 트리 가운데로 옮긴다
function pGo(id, mv) {
  const n = E.N.get(id);
  sel = id;
  if (mv) vw = { x: n.x, y: n.y, z: Math.max(vw.z, 0.09), ok: 1 };
  tip(n);
  $('nl')
    .querySelectorAll('.n')
    .forEach(b => {
      const on = +b.dataset.n === id;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on);
    });
  $('nl').querySelector('.n.on')?.scrollIntoView({ block: 'nearest' });
  paint();
}
const keptT = t => {
  const W = t && t.why ? Object.entries(t.why) : [];
  return W.length
    ? `<p>테마 노드 유지: ${W.map(
        ([k, L]) =>
          `${thn(k)} (${L.slice(0, 3)
            .map(i => esc(nm(E.N.get(i))))
            .join(', ')}${L.length > 3 ? ` 외 ${L.length - 3}개` : ''})`
      ).join(', ')}</p>`
    : '';
};
function pFix() {
  const el = $('tfx');
  if (!IM) {
    el.hidden = false;
    el.innerHTML = `${rpOn() ? '' : '<div class="ph"><h3>추천 패시브</h3></div>'}<div class="pb">${leanBox()}</div>`;
    return;
  }
  el.hidden = false;
  const t = ADV && ADV.tr,
    on = !!S.ed?.rp,
    now = X ? X.a.dps : 0,
    big = L => L.map(i => E.N.get(i)).filter(n => n.t === 1 || n.t === 2),
    nl = (h, L) => {
      const B = big(L);
      return B.length ? `<p class="tnh">${h} ${B.length}</p><div class="tnl">${B.map((n, i) => `<button class="tnr${sel === n.id ? ' on' : ''}" data-tn="${n.id}"><span class="pno">[${i + 1}]</span>${nicH(n.id)}<span class="nn">${esc(nm(n))}</span></button>`).join('')}</div>` : '';
    };
  const op = (h, z, b, p) => {
    return `<div class="pop"><div class="pt"><b>${h}</b><span>${fm(now * (1 + z.d))}</span></div><p>환불 ${z.del.length}점, 새로 ${z.add.length}점</p>${axRows({ d: now ? z.d : 0, s: z.sv, df: z.df })}${b}<button class="btn${p}</div>`;
  };
  let h = '';
  const W = advOf('tree').filter(w => typeof w.key !== 'number'),
    wl = W.length ? `<ul class="avl">${W.map(w => advLi(w)).join('')}</ul>` : '',
    back =
      '<div class="pop"><div class="pt"><b>추천 패시브를 쓰는 중이에요</b></div><p>장비와 스킬은 내 것 그대로예요.</p><button class="btn" data-prc="0">내 패시브로 돌아가기</button></div>';
  if (rpOn()) {
    el.innerHTML = rpView(t, on, now, back);
    return;
  }
  if (!ADV) h = '<p class="dim">바꿀 곳을 계산하는 중…</p>';
  else if (tset === 2) h = (advBox('ws') || '<p class="dim">세트 2 패시브는 바꿀 곳이 없어요.</p>') + (on ? back : '');
  else {
    const p = t && t.part,
      f = t && t.rec,
      same = f && !f.del.length && !f.add.length,
      jw = f ? f.L.filter(i => E.N.get(i).t === 4).length - r.J.filter(q => !q.sin).length : 0,
      good = t && t.full;
    h =
      leanBox() +
      `<p class="dim">추천 방향은 위쪽 성향 메뉴를 따라요. 지금은 ${{ off: '화력', bal: '균형', def: '생존' }[S.style] || '균형'}이에요.${S.boss ? '' : ' 일반 몬스터를 골랐어도 추천은 보스 기준으로 계산해요.'}</p>` +
      wl +
      `<p class="pnw">지금 DPS <b>${fm(now)}</b></p>` +
      (p
        ? op(
            p.del.length ? '저효율 노드 교체' : '남은 포인트 할당',
            p,
            nl('제거', p.del) + nl('추가', p.add) + keptT(t),
            ' go" data-fx="part">적용</button>'
          )
        : on
          ? ''
          : '<p class="pok">지금 노드를 그대로 두는 게 좋아요.</p>' + keptT(t)) +
      (on
        ? back
        : !f
          ? '<p class="dim">이 빌드는 추천 패시브를 만들지 못했어요.</p>'
          : same
            ? '<p class="dim">지금 패시브가 추천 패시브와 같아요.</p>'
            : f.d <= 0.005 && f.sv <= 0.01
              ? '<p class="pok">처음부터 다시 짠 추천 트리보다 지금 트리가 더 좋아요.</p>'
              : op(
                  '추천 트리로 교체',
                  f,
                  nl('제거', f.del) +
                    nl('추가', f.add) +
                    '<p>장비와 스킬은 그대로예요.</p>' +
                    (f.df.reduce((a, z) => a + (z.t === 'mana' ? z.v : 0), 0) < -20 && AV.thirsty(r)
                      ? '<p class="dn">마나 회복이 크게 줄어서 스킬을 계속 못 쓸 수 있어요.</p>'
                      : '') +
                    (jw > 0 ? `<p>빈 주얼 슬롯 ${jw}개가 생겨요. 주얼을 끼우면 DPS가 더 올라요.</p>` : ''),
                  `${!p && good ? ' go' : ''}" data-prc="1">적용</button>`
                )) +
      (t && t.rad ? `<p class="dim">반경 주얼 근처 노드 ${t.rad}개는 효과를 계산할 수 없어서 그대로 뒀어요.</p>` : '');
  }
  el.innerHTML = `<div class="ph"><h3>추천 패시브</h3><button class="btn" data-un="1"${HS.length ? '' : ' disabled'}>되돌리기</button></div><div class="pb">${h}</div>`;
}
$('t-tree').addEventListener('click', e => {
  const b = e.target.closest('[data-tn]');
  if (b) pGo(+b.dataset.tn, 1);
});
// ---- 빌드 보기 추천 패시브: 뒤로가기, 트리 성향, [저효율 노드 교체 | 추천 노드 교체] 탭, 제거·추가 노드 두 줄 목록. 노드를 누르면 지도 오른쪽 팝업에 교체 결과와 [교체]
let rpK = 0;
// 빌드 보기 넓은 화면(bvOn과 같되, 탭을 바꾸는 중에도 맞게 S.tab은 보지 않는다)
const rpOn = () => !GM && !!r && !S.nw && innerWidth > 1180;
const rpZ = t => {
  const p = t && t.part,
    f = t && t.rec,
    fOk = f && (f.del.length || f.add.length) && !(f.d <= 0.005 && f.sv <= 0.01);
  return [p ? { z: p, h: '저효율 노드 교체', a: 'data-fx="part"' } : null, fOk ? { z: f, h: '추천 노드 교체', a: 'data-prc="1"' } : null];
};
// 고른 노드: 제거(d)와 추가(a). 목록의 노드를 누를 때마다 고르거나 푼다
const RS = { d: new Set(), a: new Set() };
const rpAct = () => rpOn() && bvK === 1 && !!ADV && tset !== 2 && !S.ed?.rp && !!rpZ(ADV.tr)[rpK] && RS.d.size + RS.a.size > 0;
// 고른 노드만 바꿨을 때: 딸려 빠지는 노드, 추가 노드까지 가는 길, 바뀐 뒤 노드 목록과 모자란 포인트
const rpCalc = () => memo(`rp${rpK}|${S.ws.on}|${[...RS.d].join()}|${[...RS.a].join()}`, rpRun);
// 시작점에서 이어진 노드
const pReach = S0 => {
  const k = new Set([r.T.start]),
    q = [r.T.start];
  while (q.length)
    for (const v of E.N.get(q.pop()).a)
      if (S0.has(v) && !k.has(v)) {
        k.add(v);
        q.push(v);
      }
  return k;
};
// 세트 전용 노드가 정해져 있는지(PoB에서 불러왔거나 직접 정함). 아니면 바꿀 때마다 저절로 다시 나눈다
const setFix = () => !!S.ws.gw || !!(IM && S.ws.im && !S.ws.ns);
// 할당 포인트 막대의 전체 길이: 지금 보는 노드 + 아직 안 쓴 포인트
const ordMx = () => VN().length + (GM ? 0 : setCut(nodes).left0),
  ordUp = () => {
    $('ord').value = shown;
    $('ordv').textContent = `${shown}/${$('ord').max}`;
  };
// 노드 목록을 L로 바꾸면 세트 1·2 전용 노드가 얼마나 빠지는지(a, b)와 포인트. 쓰는 포인트 = 공용 + 세트 1·2 가운데 많은 쪽
function setCut(L) {
  const Q = SETS(),
    A = Q ? Q[1] : new Set(),
    B = Q ? [...Q[2]] : [],
    S1 = new Set(L),
    com = L.filter(i => !A.has(i)),
    c1 = new Set(com),
    k0 = pReach(new Set([...nodes.filter(i => !A.has(i)), ...B])),
    k1 = pReach(new Set([...com, ...B])),
    B2 = B.filter(i => !c1.has(i) && (k1.has(i) || !k0.has(i))),
    a = [...A].filter(i => !S1.has(i)),
    b = B.filter(i => !c1.has(i) && !B2.includes(i)),
    a1 = L.length - com.length,
    fx = setFix(),
    use0 = fx ? nodes.length - A.size + Math.max(A.size, B.length) : nodes.length,
    pts = Math.max(r.T.pts, use0);
  return { a, b, A1: [...A].filter(i => S1.has(i)), B2, n1: [A.size, a1], n2: [B.length, B2.length], fx, left0: pts - use0, left: pts - (fx ? com.length + Math.max(a1, B2.length) : L.length) };
}
// 세트 전용 노드 목록을 바꾼 뒤의 것으로 맞춘다. 저절로 나누는 세트는 다시 계산되므로 그대로 둔다
function setKeep(c) {
  if (S.ws.gw) S.ws = { ...S.ws, gw: [c.A1, c.B2] };
  else if (c.fx && c.n2[0] !== c.n2[1]) S.ws = { ...S.ws, b2: c.B2 };
}
const setNm = L => {
    const B = L.map(i => E.N.get(i)).filter(n => n.t === 1 || n.t === 2 || n.t === 4),
      k = L.length - B.length;
    return [...B.slice(0, 6).map(n => esc(nm(n))), ...(B.length > 6 ? [`주요 노드 ${B.length - 6}개 더`] : []), ...(k ? [`작은 노드 ${k}개`] : [])].join(', ');
  },
  setMsg = (c, by) =>
    [
      [1, c.a.filter(i => !by.has(i)), c.n1],
      [2, c.b, c.n2]
    ]
      .filter(x => x[1].length)
      .map(([k, L, n]) => `<li><b class="s${k}">세트 ${k} 전용 ${L.length}개</b> ${setNm(L)}${c.fx ? ` <small>(${n[0]}점 → ${n[1]}점)</small>` : ''}</li>`)
      .join('');
// 세트 전용 노드가 같이 빠지면 확인 창을 띄우고, 눌러야 go를 부른다. by: 직접 고른 노드
function setAsk(c, by, go, n) {
  const m = setMsg(c, by);
  if (!m) return go();
  let d = $('setD');
  if (!d) {
    d = document.createElement('dialog');
    d.id = 'setD';
    d.className = 'dl';
    document.body.append(d);
  }
  d.innerHTML = `<h2>세트 전용 노드가 같이 빠져요</h2><p>빼려는 노드 뒤에 무기 세트 전용 노드가 이어져 있어요.</p>${n > 1 ? `<p>이어진 노드까지 모두 ${n}개가 빠져요.</p>` : ''}<ul class="stw">${m}</ul>${c.fx ? '' : '<p class="dim">세트 전용 노드는 바꾼 뒤 남은 노드로 다시 나눠요.</p>'}<div class="row"><button type="button" class="btn" value="0">취소</button><button type="button" class="btn go" value="1">그래도 빼기</button></div>`;
  d.onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    d.close();
    if (b.value === '1') go();
  };
  d.showModal();
  d.querySelector('button').focus();
}
function rpRun() {
  const z = rpZ(ADV.tr)[rpK].z,
    D0 = RS.d,
    st0 = r.T.start,
    Q0 = setFix() ? SETS() : null,
    A = Q0 ? Q0[1] : new Set(),
    B = Q0 ? Q0[2] : new Set(),
    com = S0 => new Set([...S0].filter(i => !A.has(i))),
    all = new Set(nodes),
    old = pReach(all),
    oldC = pReach(com(all)),
    left = new Set(nodes.filter(i => !D0.has(i))),
    k1 = pReach(left),
    kC = pReach(com(left)),
    ok = i => (A.has(i) ? k1.has(i) || !old.has(i) : kC.has(i) || !oldC.has(i)),
    zd = new Set(z.del),
    L = new Set([...left].filter(ok));
  // 뺀 노드로 가는 길만 남은 작은 노드(추천에서도 빼는 것)는 끝에서부터 함께 뺀다. 세트 2 전용 노드가 이어져 있으면 남긴다
  const q = nodes.filter(i => !L.has(i)).flatMap(i => E.N.get(i).a);
  while (q.length) {
    const i = q.pop(),
      n = E.N.get(i);
    if (!L.has(i) || !zd.has(i) || (n.t !== 0 && n.t !== 3) || n.a.filter(v => L.has(v) || B.has(v) || v === st0).length > 1) continue;
    L.delete(i);
    q.push(...n.a);
  }
  // 새 길은 공용 노드에서만 이어 간다(세트 전용 노드를 지나면 다른 세트에서 끊긴다)
  const way = (id, jw) => {
    const pv = new Map([...com(L), st0].map(i => [i, 0])),
      Q = [...pv.keys()];
    for (let h = 0; h < Q.length; h++) {
      if (Q[h] === id || id.has?.(Q[h])) {
        const o = [];
        for (let v = Q[h]; pv.get(v); v = pv.get(v)) o.push(v);
        return o;
      }
      for (const v of E.N.get(Q[h]).a) {
        const n = E.N.get(v);
        if (!n || pv.has(v) || n.t === 5 || n.hid || D0.has(v) || A.has(v) || (n.t === 4 && !jw)) continue;
        pv.set(v, Q[h]);
        Q.push(v);
      }
    }
    return null;
  };
  // 길목을 빼서 끊어진 묶음은 다른 길로 다시 잇는다. 잇는 데 드는 점수가 묶음보다 크면 함께 뺀다
  const cut = new Set([...left].filter(i => !L.has(i) && !ok(i)));
  for (const i0 of [...cut]) {
    if (!cut.has(i0)) continue;
    const G = [i0];
    cut.delete(i0);
    for (let h = 0; h < G.length; h++)
      for (const v of E.N.get(G[h]).a)
        if (cut.delete(v)) G.push(v);
    if (G.every(i => A.has(i) || (zd.has(i) && [0, 3].includes(E.N.get(i).t)))) continue;
    const H = new Set(G),
      w = way(H, 1);
    if (w && w.filter(i => !H.has(i)).length < G.length) [...w, ...G].forEach(i => L.add(i));
  }
  const W = new Set(RS.a),
    no = [];
  while (W.size) {
    const P = [...W].map(i => [i, L.has(i) ? [] : way(i) || way(i, 1)]),
      ok1 = P.filter(x => x[1]).sort((a, b) => a[1].length - b[1].length)[0];
    if (!ok1) {
      no.push(...W);
      break;
    }
    ok1[1].forEach(i => L.add(i));
    W.delete(ok1[0]);
  }
  const N1 = [...nodes.filter(i => L.has(i)), ...[...L].filter(i => !all.has(i))],
    del = nodes.filter(i => !L.has(i)),
    c = setCut(N1);
  return { del, add: N1.filter(i => !all.has(i)), no, L: N1, c, sh: -c.left, ex: del.filter(i => !A.has(i) && E.N.get(i).t && E.N.get(i).t !== 3 && !D0.has(i)) };
}
function rpView(t, on, now, back) {
  const Z = rpZ(t);
  if (!Z[rpK] && Z[1 - rpK]) rpK = 1 - rpK;
  const c = Z[rpK],
    big = L => L.map(i => E.N.get(i)).filter(n => n.t === 1 || n.t === 2),
    jw = L => L.filter(i => E.N.get(i).t === 4).length,
    col = (h, L, k) =>
      `<div class="rpc ${k === 'd' ? 'del' : 'add'}"><h6>${h} <span class="${k === 'd' ? 'dn' : 'up'}">${L.length}</span><small>${RS[k].size ? `${RS[k].size}개 고름` : ''}</small></h6>${L.map(n => `<button class="rpr${RS[k].has(n.id) ? ' on' : ''}" data-rps="${k}${n.id}" aria-pressed="${RS[k].has(n.id)}" title="${esc(nm(n))}">${nicH(n.id)}<span class="nn">${esc(nm(n))}</span></button>`).join('')}</div>`;
  let b = '';
  if (!ADV) b = '<p class="dim">바꿀 곳을 계산하는 중…</p>';
  else if (tset === 2) b = `<div>${advBox('ws') || '<p class="dim">세트 2 패시브는 바꿀 곳이 없어요.</p>'}${on ? back : ''}</div>`;
  else if (on) b = back;
  else if (!c) b = '<p class="pok">지금 노드를 그대로 두는 게 좋아요.</p>' + keptT(t);
  else {
    const z = c.z,
      D0 = big(z.del),
      A0 = big(z.add),
      j0 = jw(z.del),
      j1 = jw(z.add);
    for (const [k, L] of [
      ['d', D0],
      ['a', A0]
    ])
      for (const i of [...RS[k]]) if (!L.some(n => n.id === i)) RS[k].delete(i);
    b = `<div class="rps"><span>모두 바꾸면 DPS <b class="${rCl(z.d)}">${rPc(z.d)}</b> · 생존 <b class="${rCl(z.sv)}">${rPc(z.sv)}</b></span><button class="btn" ${c.a}${z.add.length - z.del.length > r.T.pts - nodes.length ? ' disabled' : ''} title="${`환불 ${z.del.length}점, 새로 ${z.add.length}점`}">모두 교체</button></div>${j0 || j1 ? `<p class="dim rpj">모두 교체하면 주얼 슬롯도 ${j0}개 빠지고 ${j1}개 생겨요</p>` : ''}<div class="rpcs" style="--n:${Math.max(D0.length, A0.length, 1)}">${col('제거', D0, 'd')}${col('추가', A0, 'a')}</div>`;
  }
  return `<div class="pb rpv">${leanBox()}<div class="rpk"><div role="tablist">${(ADV && tset !== 2 ? Z : []).map((q, i) => `<button role="tab" data-rpk="${i}" class="${q ? 'rpa' : ''}${rpK === i ? ' on' : ''}" aria-selected="${rpK === i}"${q ? '' : ' disabled'}>${['저효율 노드 교체', '추천 노드 교체'][i]}</button>`).join('')}</div><button class="btn" data-un="1"${HS.length ? '' : ' disabled'}>뒤로가기</button></div>${b}</div>`;
}
// 추천 패시브 팝업: 고른 제거·추가 노드와 그것만 바꿨을 때의 변경점, [교체]
function rpTip() {
  const c = rpCalc(),
    e = nEff(c.del, c.add),
    now = X ? X.a.dps : 0,
    one = Math.max(RS.d.size, RS.a.size) <= 2,
    U = e.df.filter(q => q.ax === 'u' || (q.ax === 's' && Math.abs(e.s) < 0.0005)),
    l = (h, L) => (L.length ? `<p class="rpo"><b>${h}</b> ${L.slice(0, 3).map(q => esc(dfT(q))).join(', ')}${L.length > 3 ? ` 외 ${L.length - 3}개` : ''}</p>` : ''),
    box = (a, h, v, x) => `<div><span><i style="background:${rcol(a)}"></i>${h}</span>${v}${x ? `<small>${x}</small>` : ''}</div>`,
    side = (h, k) =>
      `<div class="rpc ${k === 'd' ? 'del' : 'add'}${one ? '' : ' mn'}"><h6>${h} ${RS[k].size || ''}</h6>${
        [...RS[k]]
          .slice(-8)
          .map(i => E.N.get(i))
          .map(n => `<div class="rpn">${nicH(n.id)}<b>${esc(nm(n))}</b></div>${one ? `<ul>${(n._s || n.s).map(q => `<li>${line(q)}</li>`).join('')}</ul>` : ''}`)
          .join('') + (RS[k].size > 8 ? `<p class="dim">외 ${RS[k].size - 8}개</p>` : '') || `<p class="dim">${k === 'd' ? '제거할 노드를 고르세요' : '추가할 노드를 고르세요'}</p>`
      }</div>`,
    bad = c.no.length
      ? `${c.no.map(i => esc(nm(E.N.get(i)))).join(', ')}: 이어지는 길이 없어요`
      : c.sh > 0
        ? `패시브 포인트가 ${c.sh}점 모자라요. 제거할 노드를 더 고르세요`
        : '';
  return `<div class="rpx"><div class="rpp">${side('제거', 'd')}${side('추가', 'a')}</div><div class="rpb">${box('d', 'DPS', `<b class="${rCl(e.d)}">${rPc(e.d)}</b>`, `${fm(now)} → ${fm(now * (1 + e.d))}`)}${box('s', '생존', `<b class="${rCl(e.s)}">${rPc(e.s)}</b>`)}${box('u', '유틸', `<b class="dim">${U.length ? `옵션 ${U.length}개` : '변화 없음'}</b>`)}</div>${l('잃는 옵션', U.filter(q => q.v < 0))}${l('얻는 옵션', U.filter(q => q.v > 0))}${setMsg(c.c, RS.d) ? `<div class="rpw"><b>세트 전용 노드가 같이 빠져요</b><ul class="stw">${setMsg(c.c, RS.d)}</ul></div>` : ''}${c.ex.length ? `<p class="rpo"><b class="dn">같이 빠지는 노드</b> ${c.ex.slice(0, 5).map(i => (jAt(i) ? esc(jnm(jJ(jAt(i)))) : esc(nm(E.N.get(i))))).join(', ')}${c.ex.length > 5 ? ` 외 ${c.ex.length - 5}개` : ''}</p>` : ''}<p class="rpo dim">길까지 합쳐 ${c.del.length}개 빼고 ${c.add.length}개 찍어요. 남은 포인트 ${c.c.left0}점 → ${Math.max(0, c.c.left)}점</p>${bad ? `<p class="rpw">${bad}</p>` : ''}<button class="btn go" data-rpg="1"${bad || !RS.a.size ? ' disabled' : ''}>교체</button></div>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-rps],[data-rpg]');
  if (!b || b.disabled) return;
  if (b.dataset.rpg) {
    const c = rpCalc();
    setAsk(c.c, new Set(RS.d), () => {
      RS.d.clear();
      RS.a.clear();
      sel = null;
      redo(() => {
        ES().nx = c.L;
        setKeep(c.c);
      });
      say(`패시브를 바꿨어요. ${c.del.length}개 빼고 ${c.add.length}개 찍었어요.`);
    }, c.del.length);
    return;
  }
  const s = RS[b.dataset.rps[0]],
    id = +b.dataset.rps.slice(1),
    on = !s.has(id);
  on ? s.add(id) : s.delete(id);
  sel = on ? id : ([...RS.a, ...RS.d].pop() ?? null);
  pFix();
  if (on) {
    pGo(id, 1);
    // 고른 노드가 팝업에 가리지 않게 지도를 왼쪽으로 비켜 놓는다
    vw.x += ($('tip').offsetWidth + W - cv.parentNode.clientWidth) / 2 / vw.z;
    paint();
  }
  else {
    tip(sel ? E.N.get(sel) : null);
    paint();
  }
  $('tfx').querySelector(`[data-rps="${b.dataset.rps}"]`)?.focus({ preventScroll: true });
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-rpk]');
  if (b && !b.disabled) {
    rpK = +b.dataset.rpk;
    RS.d.clear();
    RS.a.clear();
    sel = null;
    pFix();
    tip(null);
    paint();
  }
});
