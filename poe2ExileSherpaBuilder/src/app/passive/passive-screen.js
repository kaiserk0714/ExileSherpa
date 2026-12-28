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
function pRow(n, no, x, ds) {
  if (n.t === 4) return `<button class="n${sel === n.id ? ' on' : ''}" data-n="${n.id}" style="--rc:#ff9ac2" aria-pressed="${sel === n.id}">${no ? `<span class="pno">[${no}]</span>` : ''}${taJwH(n.id) || nicH(n.id)}${pJw(n)}<span class="z">주얼</span></button>`;
  const w = advKey('tree', n.id),
    k = pSet(n.id);
  return `<button class="n${sel === n.id ? ' on' : ''}" data-n="${n.id}" style="--rc:${rcol(rolOf(n).ax)}" aria-pressed="${sel === n.id}">${no ? `<span class="pno">[${no}]</span>` : ''}${nicH(n.id)}<span class="nn">${esc(nm(n))}</span>${w ? tri(w.lv) : ''}${k ? tag2(k) : ''}<span class="z">${x ?? RAX[rolOf(n).ax][0]}</span>${ds ? `<span class="ds">${(n._s || n.s).map(line).join('<br>')}</span>` : ''}</button>`;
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
  $('ord').max = V0.length;
  $('ord').value = shown;
  $('ordv').textContent = `${shown}/${V0.length}`;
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
// 교체에 더 필요한 패시브 포인트(모자라면 양수)
const rpShort = z => z.add.length - z.del.length - (r.T.pts - nodes.length);
function rpView(t, on, now, back) {
  const Z = rpZ(t);
  if (!Z[rpK] && Z[1 - rpK]) rpK = 1 - rpK;
  const c = Z[rpK],
    big = L => L.map(i => E.N.get(i)).filter(n => n.t === 1 || n.t === 2 || n.t === 4),
    col = (h, L, k, w) =>
      `<div class="rpc ${k}"><h6>${h} <span class="${k === 'del' ? 'dn' : 'up'}">${L.length}</span><small>${w}</small></h6>${L.map(n => `<button class="rpr${sel === n.id ? ' on' : ''}" data-tn="${n.id}" title="${esc(nm(n))}">${(n.t === 4 && taJwS(n.id)) || nicH(n.id)}<span class="nn">${esc(nm(n))}</span></button>`).join('')}</div>`;
  let b = '';
  if (!ADV) b = '<p class="dim">바꿀 곳을 계산하는 중…</p>';
  else if (tset === 2) b = `<div>${advBox('ws') || '<p class="dim">세트 2 패시브는 바꿀 곳이 없어요.</p>'}${on ? back : ''}</div>`;
  else if (on) b = back;
  else if (!c) b = '<p class="pok">지금 노드를 그대로 두는 게 좋아요.</p>' + keptT(t);
  else {
    const z = c.z,
      sh = rpShort(z),
      D0 = big(z.del),
      A0 = big(z.add);
    b = `<div class="rps"><span>DPS ${fm(now)} → ${fm(now * (1 + z.d))} <b class="${rCl(z.d)}">${rPc(z.d)}</b></span><span>생존 <b class="${rCl(z.sv)}">${rPc(z.sv)}</b></span></div>${sh > 0 ? `<p class="rpw">패시브 포인트가 ${sh}점 모자라요</p>` : ''}<div class="rpcs" style="--n:${Math.max(D0.length, A0.length, 1)}">${col('제거', D0, 'del', `환불 ${z.del.length}점`)}${col('추가', A0, 'add', `새로 ${z.add.length}점`)}</div>`;
  }
  return `<div class="pb rpv">${leanBox()}<div class="rpk"><div role="tablist">${(ADV && tset !== 2 ? Z : []).map((q, i) => `<button role="tab" data-rpk="${i}" class="${q ? 'rpa' : ''}${rpK === i ? ' on' : ''}" aria-selected="${rpK === i}"${q ? '' : ' disabled'}>${['저효율 노드 교체', '추천 노드 교체'][i]}</button>`).join('')}</div><button class="btn" data-un="1"${HS.length ? '' : ' disabled'}>뒤로가기</button></div>${b}</div>`;
}
// 추천 패시브 탭에서 고른 노드가 지금 탭의 제거·추가에 있으면 [교체안, '제거'|'추가'], 아니면 null
function rpHit(n) {
  if (!rpOn() || bvK !== 1 || !ADV || tset === 2 || S.ed?.rp) return null;
  const c = rpZ(ADV.tr)[rpK],
    k = c && (c.z.del.includes(n.id) ? '제거' : c.z.add.includes(n.id) ? '추가' : '');
  return k ? [c, k] : null;
}
// 추천 패시브 팝업: 노드 효과, 교체 결과(DPS·생존·유틸), [교체]만 한 화면에 넣는다
function rpTip(n, [c, k]) {
  const z = c.z,
    sh = rpShort(z),
    U = z.df.filter(q => q.ax === 'u' || (q.ax === 's' && Math.abs(z.sv) < 0.0005)),
    l = (h, L) => (L.length ? `<p class="rpo"><b>${h}</b> ${L.slice(0, 3).map(q => esc(dfT(q))).join(', ')}${L.length > 3 ? ` 외 ${L.length - 3}개` : ''}</p>` : ''),
    box = (a, h, v) => `<div><span><i style="background:${rcol(a)}"></i>${h}</span>${v}</div>`,
    J = n.t === 4 && k === '제거' ? jwTip(n, 0) : '';
  return `<div class="rph">${(n.t === 4 && taJwH(n.id)) || nicH(n.id)}<b class="tpn">${esc(nm(n))}</b><span class="tg ${k === '제거' ? 'del' : 'add'}">${k}</span></div>${J || `<ul>${(n._s || n.s).map(i => `<li>${line(i)}</li>`).join('')}</ul>`}<div class="rpx"><h5>${c.h} 결과</h5><div class="rpb">${box('d', 'DPS', `<b class="${rCl(z.d)}">${rPc(z.d)}</b>`)}${box('s', '생존', `<b class="${rCl(z.sv)}">${rPc(z.sv)}</b>`)}${box('u', '유틸', `<b class="dim">${U.length ? `옵션 ${U.length}개` : '변화 없음'}</b>`)}</div>${l('잃는 옵션', U.filter(q => q.v < 0))}${l('얻는 옵션', U.filter(q => q.v > 0))}${sh > 0 ? `<p class="rpw">패시브 포인트가 ${sh}점 모자라요. 교체할 수 없어요</p>` : ''}<button class="btn go" ${c.a}${sh > 0 ? ' disabled' : ''}>교체</button></div>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-rpk]');
  if (b && !b.disabled) {
    rpK = +b.dataset.rpk;
    pFix();
    if (sel) tip(E.N.get(sel));
  }
});
