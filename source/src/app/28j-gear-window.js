// ---- 레벨링 가이드 장비 화면: 위는 한 줄(탭, 저항, 단추), 아래는 장비 칸 / 고른 장비 / 코멘트 세 칸
// 예전 구간 장비, 호신부, 주얼 코멘트는 그 화면에서 처음 보이는 칸의 코멘트 맨 앞으로 옮긴다
function cmGr(cm) { for (const [a, b] of [['gear', 'gear:Weapon 1'], ['gear:charm', 'gear:Charm 1'], ['gear:jewel', 'gear:Jewel 1']]) { const v = cm[a]?.trim(); if (v) cm[b] = [v, cm[b]].filter(Boolean).join('\n'); delete cm[a]; } return cm; }
// 저항 한 줄: 목표는 한 번만 적고 모자란 값은 빨간색
function resN() {
  if (!RSV) return '<div class="gn-r"></div>'; const [a, b] = RSV, C = S.hand && !IM ? GRC.find(z => S.lv <= z[0]) : null;
  const one = i => { const im = i === 3 && a.imm, tg = C ? C[i === 3 ? 4 : 3] : a.cap[i], bad = !im && (C ? a.t[i] < tg && a.v[i] < a.cap[i] : !a.ok[i] || b && !b.ok[i]), t = im ? '면역' : bad ? `목표 ${tg}%까지 ${tg - a.t[i] > 0 ? tg - a.t[i] : tg - b.t[i]}% 부족` : ''; return `<span style="color:${RCOL[i]}"${t ? ` title="${t}"` : ''}>${ek(RKEY[i])} <b class="${bad ? 'dn' : ''}">${im ? '면역' : `${a.v[i]}%`}</b></span>`; };
  return `<div class="gn-r" role="group" aria-label="저항"><span><b>저항</b>${C && C[3] ? ` <small>목표 ${C[3]}%</small>` : ''}</span>${[0, 1, 2, 3].map(one).join('')}<button class="lk" data-gv="res" aria-haspopup="dialog">계산 내역</button></div>`;
}
function gDollN() {
  const s2 = gset === 2, O = gOpen(), nC = chN(), mC = Math.min(6, Math.max(3, nC, chUse())), wz = id => { if (!s2) return gIt(id, r.E.find(s => s.id === id)); const z = gS2(id); return gS2e(z) ? null : on2(() => gIt(id, r.E.find(s => s.id === id))); };
  const cs = Object.keys(GAREA).filter(k => k === 'Ring 3' ? r.E.some(s => s.id === 'Ring 3') : k === 'Phyl' ? phOn() : 1).map(k => gCell(k, gW(k) ? wz(k) : k === 'Phyl' ? gJw(phJ()) : gIt(k, r.E.find(s => s.id === k)), { c: ` a-${GAREA[k]}${gW(k) ? ' k' + gset : ''}` })).join('');
  const hd = s2 ? WS ? WS.sg ? '힘의 부적' : gn(WS.c.g) : `${RM(2)} 꺼짐` : S.nm ? '주력 스킬 없음' : gn(r.P.g);
  return `<section class="gv-inv"><div class="gv-dh"><h2>장비</h2><span class="gr"></span><small>${esc(hd)}</small><div class="gv-seg" role="group" aria-label="무기 세트">${[1, 2].map(n => `<button data-gs2="${n}" class="s${n}" aria-pressed="${gset === n}">${RM(n)}</button>`).join('')}</div></div><div class="gn-i"><div class="gv-grid">${cs}${[1, 2].map(k => gCell('Flask ' + k, gFl(k), { c: ` a-f${k}` })).join('')}<div class="gv-chr${mC > 3 ? ' m' : ''}">${Array.from({ length: mC }, (_, i) => { const z = gCh(i + 1); return gCell('Charm ' + (i + 1), z, { lk: i + 1 > nC && !z ? '호신부 칸 없음' : '', w: i + 1 > nC && !!z }); }).join('')}</div></div></div>${O.length ? `<p class="gv-why">${O.map(([a, b]) => `<b>${a}</b>: ${b}`).join('<br>')}</p>` : ''}${nC < chUse() ? `<p class="dn">호신부 칸은 ${nC}개예요. 넘치는 호신부는 효과를 못 받아요. 칸이 더 많은 허리띠로 바꾸세요.</p>` : ''}</section>`;
}
// 고른 칸의 추천 장비를 넣을 수 있는 부위. 세트 2 무기, 호신부, 플라스크, 주얼은 없다
const gnRs = () => gtab === 'all' && !(gset === 2 && gW(gk)) ? r.E.find(z => z.id === gk) || null : null;
let gnB = '';
function gHdN(t, b, m) {
  const s = gnRs(), n = s ? (gySg().alt?.[s.id] || []).length : 0, ln = /<a |class="trs/.test(b); gnB = ln ? '' : b;
  return `<div class="gv-dh"><h2>[ ${gtab === 'all' ? `${gW(gk) && (WS || gset === 2) ? RM(gset) + ' ' : ''}${esc(gKn(gk))}` : t} ]</h2><span class="gr"></span><button class="btn cbk" data-gv="rec" aria-haspopup="dialog"${s ? '' : ' disabled title="이 칸에는 추천 장비를 넣을 수 없어요"'}>추천 장비 <b>${n}</b></button>${gyV ? '' : `${ln ? b : '<button class="btn gn-x" disabled>거래소</button>'}${m || '<button class="btn on" disabled>장비 메뉴 ▾</button>'}`}</div>`;
}
function gRecW() {
  const s = gnRs(); if (!s) return null; const L = gySg().alt?.[s.id] || [], z = gIt(gk, s), on = z && !L.some(q => altKy(q.o) === altKy(altO(s.id)));
  return [`[ ${esc(gKn(gk))} ] 추천 장비`, `${gyV ? '' : `<div class="gn-a"><button class="btn" data-gal="add" data-s="${esc(s.id)}"${on ? '' : ' disabled'}>지금 장비 추가</button></div>`}${altBox(s) || '<p class="dim">추천 장비가 없어요.</p>'}`];
}
function gnDeco() {
  const R = $('t-gear'), eq = R.querySelector('.gv-eq'), D9 = $('gsd'); if (!eq || !D9) return; cmGr(gySg().cm); const id = D9.dataset.key, all = gtab === 'all', s2 = gset === 2 && gW(id) && all, p = gyPrev(), q = (gySg().sm?.gr || {})[id], a = p?.gr?.[id];
  if (all && !s2 && p && q?.[0]) gyIns(R.querySelector('.gv-det .gv-dh h2'), gyTag(!a || !a[0] ? 'a' : a[0] === q[0] && a[1] === q[1] ? 'k' : 'x'));
  const nm9 = all ? `${s2 ? RM(2) + ' ' : ''}${gKn(id)}` : `주얼 ${id.slice(6)}`, k = 'gear:' + (s2 ? id + ':2' : id), v = gySg().cm?.[k] || '', alt = gySg().alt || {}, cm = gySg().cm || {};
  if (!all) eq.querySelector('.gv-inv').insertAdjacentHTML('afterbegin', '<div class="gv-dh"><h2>주얼</h2></div>');
  const c = R.querySelector('.gv-det .gv-card.g-em'); if (c) c.outerHTML = `<div class="gn-e"><b>비어 있음</b>${gyV ? all && alt[id]?.length ? '<span>추천 장비를 눌러 보세요.</span>' : '' : gnB ? `<span>이 칸에 낄 장비를 고르세요.</span><div>${gnB}</div>` : ''}</div>`;
  eq.insertAdjacentHTML('beforeend', `<aside class="gn-c"><h3>[ ${esc(nm9)} ] 코멘트</h3>${gyV ? v.trim() ? `<div class="gy-cm">${gyFm(v)}</div>` : '<p class="dim">적어 둔 코멘트가 없어요.</p>' : gyEdH(`data-cm="${esc(k)}" aria-label="${esc(nm9)} 코멘트"`, v, '챙길 옵션, 바꾸는 시점, 싸게 구하는 법 (@를 치면 스킬 목록)')}</aside>`);
  for (const b of R.querySelectorAll('[data-gk]')) if (cm['gear:' + b.dataset.gk + (gset === 2 && gW(b.dataset.gk) ? ':2' : '')]?.trim() || alt[b.dataset.gk]?.length) gyIns(b, '<i class="gv-cm" title="코멘트나 추천 장비 있음"></i>', 'beforeend');
}
