// ---- 분석(직접 만든 빌드, 레벨링 가이드): 빠뜨린 것을 찾아 준다. 불러온 캐릭터는 07-check.js가 따로 자세히 본다
function ckS() {
  const O = [], put = (lv, tab, a, b) => O.push({ lv, tab, a, b }), nm9 = GM && S.nm; if (nm9) put(2, 'gem', '주력 스킬이 없어요', '스킬 화면에서 이 레벨에 쓸 주력 스킬을 고르세요.');
  { const g = S.ws.gw || (WS && S.ws.on ? [WS.A, WS.B] : [[], []]), n = lvP(S.lv) - (nodes.length - g[0].length + Math.max(g[0].length, g[1].length)); if (n > 0) put(1, 'tree', `안 찍은 패시브 포인트가 ${n}점 있어요`, `${S.lv}레벨까지 ${lvP(S.lv)}점을 얻어요.`); }
  { const n = aMax() - aCost(r.A.order); if (n > 0) put(1, 'asc', `안 찍은 전직 포인트가 ${n}점 있어요`, `${S.lv}레벨이면 ${aMax()}점까지 쓸 수 있어요.`); }
  if (!nm9) { const mx = Math.max(S.so?.[r.P.g.n] || 0, gsD(S.lv)), n = mx - r.U.main.length; if (n > 0) put(r.U.main.length ? 1 : 2, 'gem', `${gn(r.P.g)}에 보조 젬 자리가 ${n}개 비었어요`, `${S.lv}레벨이면 보통 보조 젬을 ${mx}개까지 끼워요.`); }
  { const L = r.E.filter(s => !WU[s.id] && s.im?.rar === 'NONE'), w = L.some(s => s.id === 'Weapon 1'), q = L.filter(s => s.id !== 'Weapon 1'); if (w) put(2, 'gear', '무기가 비어 있어요', '무기가 없으면 DPS가 거의 안 나와요.'); if (q.length) put(1, 'gear', `빈 장비 부위 ${q.length}곳`, q.map(sn).join(', ')); }
  if (RSV) { const c = RSV[0], G = GM ? GRC.find(z => S.lv <= z[0]) : null, tg = i => Math.min(c.cap[i], G ? G[i === 3 ? 4 : 3] : i === 3 ? 0 : c.cap[i]), B = REL.map((n, i) => [n, c.v[i], tg(i), i]).filter(z => z[1] < z[2] && !(z[3] === 3 && c.imm)); if (B.length) put(S.lv >= 65 ? 2 : 1, 'gear', `저항이 모자라요: ${B.map(z => `${z[0]} ${z[2] - z[1]}%`).join(', ')}`, GM ? `이 레벨대 목표는 원소 ${G[3]}%${G[4] ? `, 카오스 ${G[4]}%` : ''}예요.` : '장비 옵션이나 룬으로 채우세요.'); }
  { const s = r.S; if (s.spent > s.tot) put(2, 'gem', `정신력이 ${s.spent - s.tot} 모자라요`, `${s.tot} 중 ${s.spent}을 쓰고 있어요. 정신력 스킬을 빼거나 장비로 채우세요.`); else if (s.tot - s.spent >= 30) put(1, 'gem', `정신력이 ${s.tot - s.spent} 남아요`, '정신력 스킬을 하나 더 켤 수 있는지 보세요.'); }
  return O.sort((a, b) => b.lv - a.lv);
}
function ckH(el) {
  if (!r || S.nw) { el.innerHTML = ''; return; } const O = ckS(), x = X && !(GM && S.nm) ? X : null, d = rDf(), H = hits(d)[0], s = r.S, sec = (lv, t) => { const L = O.filter(z => z.lv === lv); return L.length ? `<h4>${t} ${L.length}개</h4>${L.map(z => `<button class="ci c${lv}" data-ckt="${z.tab}"><span class="gr"><b>${esc(z.a)}</b><small>${esc(z.b)}</small></span><small>${TN2[z.tab]} 화면 보기</small></button>`).join('')}` : ''; };
  const A = rP(GM ? `${gyNm(gySg())}레벨에서 고칠 것` : '고칠 것', '', O.length ? sec(2, '꼭 고치기') + sec(1, '확인해 보기') : '<p class="pok">빠뜨린 것이 없어요.</p>');
  const M = GM ? rP('구간별 비교', '누르면 그 구간을 봐요', `<table class="zrt2 ck-t"><tr><th>구간</th><th>주력 스킬</th><th>패시브</th><th>DPS</th></tr>${gyG().sg.map((z, i) => { const m = z.sm, g = z.st && !z.st.nm ? D.G[z.st.main] : null; return `<tr class="${i === gyQ ? 'on' : ''}"><td><button class="tn" data-gd="seg" data-v="${i}">${gyNm(z)}</button></td><td>${g ? esc(gn(g)) : '-'}</td><td>${m && z.st ? m.ps.length - m.a.length + Math.max(m.a.length, m.b.length) : '-'}</td><td>${m?.v && z.st ? fm(m.v) : '-'}</td></tr>`; }).join('')}</table>`) : spPan(4);
  const C = rP('현재 상태', '', `<div class="zrk k2">${rBig('예상 DPS', x ? fm(x.a.dps) : '-')}${rBig('조건 충족 시', x ? fm(x.b.dps) : '-')}${rBig('최대 약점', `${H[0]} ${hv(H[1])}`, 'dn')}${rBig('정신력', `${s.spent}/${s.tot}`, s.spent > s.tot ? 'dn' : '')}</div><h4>저항</h4>${resBars(d)}`);
  el.innerHTML = `<div class="zrc">${A}</div><div class="zrc">${M}</div><div class="zrc">${C}</div>`;
}
document.addEventListener('click', e => { const b = e.target.closest('[data-ckt]'); if (b) tabGo((GM ? GTI[b.dataset.ckt] : 0) || b.dataset.ckt).then(() => $('b-' + curT())?.focus()); });
