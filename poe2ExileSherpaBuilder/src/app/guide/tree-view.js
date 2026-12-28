// ---- 레벨링 가이드 패시브: 왼쪽은 트리, 오른쪽은 찍은 노드와 코멘트를 한 줄에. 고른 노드의 설명(#tip)은 그 줄 안으로 옮겨 보여 준다
let gpL = '';
const gpCmt = n => !!cmS('n:').cm?.['n:' + n.id]?.trim();
function gpPark() {
  const t = $('tip');
  if (t.parentNode !== $('tsel')) {
    $('tsel').append(t);
    t.className = 'pb';
  }
  $('gpS').hidden = true;
}
// 작은 노드는 코멘트를 적은 것만 목록에 넣는다
const gpRows = big => {
  const on = new Set(big.map(n => n.id)),
    g = gpNow();
  return [...new Set([...VN(), ...g.C, ...g.A, ...g.B])]
    .map(i => E.N.get(i))
    .filter(n => n && (on.has(n.id) || (n.t !== 5 && n.t !== 1 && n.t !== 2 && gpCmt(n))));
};
function gpList(L, big) {
  const pe = plE(),
    p = pe ? plPrv() : gyPrev(),
    P = new Set(pe ? (p || []).map(o => o[0]) : [...(p?.ps || []), ...(p?.b || [])]),
    lv = new Map(pe ? plAll().map(o => [o[0], Math.max(plR().f, o[1])]) : []),
    v9 = pe ? plLv() : 0,
    no = new Map(big.map((n, i) => [n.id, i + 1]));
  return (
    (pe ? plCard() : '') +
    (L.map(n => {
      const c = pCol(n),
        k = pSet(n.id),
        on = sel === n.id,
        N = no.get(n.id),
        cm = gyCb(n.id);
      return `<div class="gpr nc${cm ? ' hc' : ''}${lv.get(n.id) > v9 ? ' pl-f' : ''}" data-r="${n.id}"><div class="gpl"><button class="n${on ? ' on' : ''}" data-n="${n.id}" style="--rc:${c}" aria-pressed="${on}">${N ? `<span class="pno">[${N}]</span>` : ''}${(n.t === 4 && taJwH(n.id)) || nicH(n.id) || '<span class="no"></span>'}<span class="nn">${lv.has(n.id) ? (P.has(n.id) && lv.get(n.id) === plR().f ? '<i class="pl-n k">유지</i>' : `<i class="pl-n">${lv.get(n.id)}레벨</i>`) : ''}${esc(nm(n))}${k ? ' ' + tag2(k) : ''} <span class="z">${n.t < 3 ? RAX[rolOf(n).ax][0] : n.t === 4 ? '주얼' : ''}</span>${p && !pe && !P.has(n.id) && gpOf(n.id) ? gyTag('a') : ''}<span class="ds">${n.t === 4 ? jwDs(n.id) : (n._s || n.s).map(line).join('<br>')}</span></span></button><div class="gps"></div></div>${cm}</div>`;
    }).join('') ||
      `<p class="dim">${gyV ? '이 구간에서 찍은 주요 노드가 없어요.' : '아직 찍은 주요 노드가 없어요. 왼쪽 트리에서 노드를 누르세요.'}</p>`)
  );
}
const gpRow = id => (S.tab === 'tree' && !FQ ? $('nl').querySelector(`.gpr[data-r="${id}"]`) : null);
// 고른 노드의 단추와 자세한 설명. 목록에 있으면 그 줄에, 없으면 목록 위에 둔다
function gpPut(row, ul) {
  const t = $('tip'),
    k = `${sel}:${row ? 1 : 0}`;
  if (sel === null || sel === undefined || (!row && plE() && !gyV && E.N.get(sel)?.t === 3)) {
    gpPark();
    gpL = '';
    return;
  }
  // 넓은 화면: 지도 오른쪽 팝업 (빌드 보기와 같게)
  if (innerWidth > 1180 && $('t-tree').querySelector('.cvb')) {
    $('t-tree').querySelector('.cvb').append(t);
    $('gpS').hidden = true;
    if (row && gpL !== k) row.scrollIntoView({ block: 'nearest' });
    t.className = 'bvt cvpop';
    gpL = k;
    return;
  }
  if (row) {
    if (ul) {
      const g = document.createRange();
      g.setStart(t, 0);
      g.setEndAfter(ul);
      g.deleteContents();
    }
    row.querySelector('.gps').append(t);
    $('gpS').hidden = true;
    if (gpL !== k) row.scrollIntoView({ block: 'nearest' });
  } else {
    const c = t.querySelector('.gy-cm');
    $('gpS').replaceChildren(t, ...(c ? [c] : []));
    $('gpS').hidden = false;
  }
  t.className = '';
  gpL = k;
}
function gpHead() {
  const pe = plE(),
    g = gpNow(),
    all = [...g.C, ...g.A, ...g.B],
    on = new Set(all),
    p = gyPrev(),
    P = new Set([...(p?.ps || []), ...(p?.b || [])]),
    lim = lvW(S.lv),
    m = pe ? 999 : IM ? Math.max(lvP(S.lv), S.lv >= IM.lv ? IM.nodes.length : 0) : lvP(S.lv),
    use = g.C.length + Math.max(g.A.length, g.B.length),
    at = [0, 0, 0],
    atL = all.filter(i => E.N.get(i).t === 3);
  for (const i of atL) at[pe ? plAt1(i) : (r.at[i] ?? gpAb())]++;
  const ab = [T('힘', 'Str'), T('민첩', 'Dex'), T('지능', 'Int')],
    out = [...P].filter(i => !on.has(i)),
    big = out.filter(i => [1, 2].includes(E.N.get(i)?.t)),
    z = RO_.lean(all),
    pc = k => Math.round((z.c[k] / z.a) * 100),
    x = n => (n > lim ? 'dn' : '');
  $('tct').innerHTML =
    `<b class="${use > m ? 'dn' : ''}">${use}/${m}점</b> <span>${tag2(1)} <span class="${x(g.A.length)}">${g.A.length}/${lim}</span></span> <span>${tag2(2)} <span class="${x(g.B.length)}">${g.B.length}/${lim}</span></span>`;
  if (pe) plHead();
  $('gpT').innerHTML =
    `${use > m ? `<p class="dn">${S.lv}레벨에 얻는 포인트보다 많아요.</p>` : ''}${all.length && !pe ? `<div class="gpb"><b>트리 성향</b><span class="gpx">${['d', 's', 'u'].map(k => `<i style="flex:${z.c[k]};background:${rcol(k)}"></i>`).join('')}</span><span>DPS ${pc('d')}%</span><span>생존 ${pc('s')}%</span><span>유틸 ${pc('u')}%</span></div>` : ''}${!pe && (atL.length || p) ? `<div class="gpb">${atL.length ? `<b>능력치 노드</b><span>${ab.map((t, i) => `${t} ${at[i]}`).join(', ')}</span>` : ''}${p ? `<b>앞 구간과 비교</b><span class="gy-st pl">추가 ${all.filter(i => !P.has(i)).length}</span><span class="gy-st k">유지 ${all.filter(i => P.has(i)).length}</span>${out.length ? `<span class="gy-st r">제외 ${out.length}</span>` : ''}` : ''}</div>` : ''}${big.length && !pe ? gyOut(big, i => nm(E.N.get(i))) : ''}`;
  $('gpB').hidden = !!gyV || pe;
  $('gpB').innerHTML =
    gyV || pe
      ? ''
      : `<b>노드를 누르면</b><div class="gy-sg9" role="group" aria-label="노드를 누르면">${[
          [3, '기본으로 찍기'],
          [1, `${RM(1)}만`],
          [2, `${RM(2)}만`],
          [0, '설명만']
        ]
          .map(([v, t]) => `<button data-gpm="${v}" class="${gpM === v ? 'on s' + v : ''}" aria-pressed="${gpM === v}">${t}</button>`)
          .join(
            ''
          )}</div>${atL.length ? `<div class="gpg"><b>능력치 노드</b><div class="gy-sg9" role="group" aria-label="능력치 노드 한꺼번에">${ab.map((t, i) => `<button data-gba="${i}">모두 ${t}</button>`).join('')}</div></div>` : ''}`;
  cbBtn();
  if (sel) tip(E.N.get(sel));
}
// 가이드에 들어오고 나갈 때 화면 틀을 바꾼다
{
  const g0 = guide;
  guide = function () {
    g0.apply(this, arguments);
    const on = !!GM;
    for (const i of ['gpT', 'gpH']) $(i).hidden = !on;
    if (!on) {
      $('gpB').hidden = true;
      gpPark();
      for (const i of ['gpT', 'gpH', 'gpB']) $(i).innerHTML = '';
    }
    $('tLh').textContent = on ? '패시브' : '할당 노드';
  };
}
