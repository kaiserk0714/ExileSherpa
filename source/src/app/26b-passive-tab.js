const isD = n => { const t = n._s.map(i => D.S[i][0]).join(' ').toLowerCase(); return /armour|evasion|energy shield|maximum life|resistance|block|threshold|deflect|life regen|recoup|life recovery/.test(t) && !/damage(?! taken)|critical|attack speed|penetrat/.test(t); };
// ---- 패시브 탭: 왼쪽 찍은 노드, 가운데 트리, 오른쪽 고른 노드와 패시브 바꾸기
const pBig = () => VN().map(i => E.N.get(i)).filter(n => n.t === 1 || n.t === 2), pSet = i => { const Q = SETS(); return Q ? Q[1].has(i) ? 1 : Q[2].has(i) ? 2 : 0 : 0; };
function pRow(n, no, x, ds) {
  const w = advKey('tree', n.id), g = (tset === 2 && SETS() ? NG2 : NG)[n.id], v = g ? Math.max(...g) : 0, k = pSet(n.id);
  return `<button class="n${isD({ _s: n._s || n.s }) ? ' df' : ''}${sel === n.id ? ' on' : ''}" data-n="${n.id}" aria-pressed="${sel === n.id}">${no ? `<span class="no">${no}</span>` : ''}<span class="nn">${esc(nm(n))}</span>${w ? tri(w.lv) : ''}${k ? tag2(k) : ''}<span class="${v > .001 ? 'g' : 'z'}">${x ?? (v > .001 ? pct(v) : isD(n) ? '방어' : '-')}</span>${ds ? `<span class="ds">${(n._s || n.s).map(line).join('<br>')}</span>` : ''}</button>`;
}
function info() {
  tsw(); const Q = SETS(), S2 = tset === 2 && Q, V0 = VN(), big = pBig(), bad = n => !!advKey('tree', n.id), own = n => Q && Q[tset].has(n.id), F = [[0, '전체', () => true], [1, '공격', n => !isD(n)], [2, '방어', isD], ...(Q ? [[3, `${RM(tset)} 전용`, own]] : []), ...(big.some(bad) ? [[4, '경고', bad]] : [])];
  if (!F.some(z => z[0] === nf)) nf = 0; const f = F.find(z => z[0] === nf)[2];
  $('tct').textContent = `${V0.length}/${r.T.pts}점`;
  $('nf').innerHTML = FQ ? '' : F.map(z => { const c = big.filter(z[2]).length; return `<button data-v="${z[0]}" class="${nf === z[0] ? 'on' : ''}" aria-pressed="${nf === z[0]}"${c ? '' : ' disabled'}>${z[1]} ${c}</button>`; }).join('');
  $('tsn').innerHTML = FQ ? '' : Q ? `${esc(gn(S2 ? WS.c.g : r.P.g))}${S2 && !WS.x ? '' : ` DPS <b>${S2 ? fm(WS.x.a.dps) : X ? fm(X.a.dps) : '-'}</b>`}. 공용 ${nodes.length - WS.A.length}점, ${RM(tset)} 전용 ${(S2 ? WS.B : WS.A).length}점` : S.ws.on && WS ? '두 세트의 스킬이 같은 패시브를 써서 세트 2도 똑같이 찍으면 돼요.' : '';
  $('tsn').hidden = !$('tsn').innerHTML; if (!FQ) FS = null; const st = $('nl').scrollTop;
  $('nl').innerHTML = FQ ? treeFind() : big.map((n, i) => f(n) ? pRow(n, i + 1) : '').join('') || '<p class="dim">아직 찍은 주요 노드가 없어요.</p>'; $('nl').scrollTop = st;
  $('lga').hidden = !(IM && ADV?.tr?.part); shown = Math.min(shown, V0.length); $('ord').max = V0.length; $('ord').value = shown; $('ordv').textContent = `${shown}/${V0.length}`; $('lgs').hidden = !Q; badges(big); pFix(); if (!sel) tip(null);
}
// 노드를 골라 트리 가운데로 옮긴다
function pGo(id, mv) { const n = E.N.get(id); sel = id; if (mv) vw = { x: n.x, y: n.y, z: Math.max(vw.z, .09), ok: 1 }; tip(n); $('nl').querySelectorAll('.n').forEach(b => { const on = +b.dataset.n === id; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); $('nl').querySelector('.n.on')?.scrollIntoView({ block: 'nearest' }); paint(); }
function pFix() {
  const el = $('tfx'); el.hidden = !IM; if (!IM) { el.innerHTML = ''; return; }
  const t = ADV && ADV.tr, on = !!S.ed?.rp, now = X ? X.a.dps : 0, big = L => L.map(i => E.N.get(i)).filter(n => n.t === 1 || n.t === 2), nl = (h, L) => { const B = big(L); return B.length ? `<p>${h}: ${B.map(n => `<button class="tn" data-tn="${n.id}">${esc(nm(n))}</button>`).join(', ')}</p>` : ''; };
  const op = (h, z, b, p) => { const d = now ? z.x.a.dps / now - 1 : 0; return `<div class="pop"><div class="pt"><b>${h}</b><span class="${d < 0 ? 'dn' : 'up'}">${fm(z.x.a.dps)} (${pcD(d)})</span></div><p>환불 ${z.del.length}점, 새로 ${z.add.length}점</p>${b}<button class="btn${p}</div>`; };
  let h = ''; const W = advOf('tree').filter(w => typeof w.key !== 'number'), wl = W.length ? `<ul class="avl">${W.map(w => advLi(w)).join('')}</ul>` : '', back = '<div class="pop"><div class="pt"><b>추천 패시브를 쓰는 중이에요</b></div><p>장비와 스킬은 내 것 그대로예요.</p><button class="btn" data-prc="0">내 패시브로 돌아가기</button></div>';
  if (!ADV) h = '<p class="dim">바꿀 곳을 계산하는 중…</p>';
  else if (tset === 2) h = (advBox('ws') || '<p class="dim">세트 2 패시브는 바꿀 곳이 없어요.</p>') + (on ? back : '');
  else {
    const p = t && t.part, f = t && t.rec, same = f && !f.del.length && !f.add.length, jw = f ? f.L.filter(i => E.N.get(i).t === 4).length - r.J.length : 0, good = t && t.full;
    h = wl + `<p class="pnw">지금 DPS <b>${fm(now)}</b></p>` + (p ? op(p.del.length ? '문제 노드만 바꾸기' : '남은 포인트 찍기', p, nl('뺄 것', p.del) + nl('찍을 것', p.add) + (t.kept ? `<p>시너지 노드 ${t.kept}개는 그대로 지켜요.</p>` : ''), ' go" data-fx="part">적용</button>') : on ? '' : '<p class="pok">문제 노드가 없어요.</p>')
      + (on ? back : !f ? '<p class="dim">이 빌드는 추천 패시브를 만들지 못했어요.</p>' : same ? '<p class="dim">지금 패시브가 추천 패시브와 같아요.</p>' : op('추천 트리로 전부 바꾸기', f, '<p>장비와 스킬은 그대로예요.</p>' + (jw > 0 ? `<p>빈 주얼 칸 ${jw}개가 생겨요. 주얼을 끼우면 DPS가 더 올라요.</p>` : ''), `${!p && good ? ' go' : ''}" data-prc="1">적용</button>`))
      + (t && t.rad ? `<p class="dim">반경 주얼 근처 노드 ${t.rad}개는 효과를 계산할 수 없어서 그대로 뒀어요.</p>` : '');
  }
  el.innerHTML = `<div class="ph"><h3>패시브 바꾸기</h3><button class="btn" data-un="1"${HS.length ? '' : ' disabled'}>되돌리기</button></div><div class="pb">${h}</div>`;
}
$('t-tree').addEventListener('click', e => { const b = e.target.closest('[data-tn]'); if (b) pGo(+b.dataset.tn, 1); });
