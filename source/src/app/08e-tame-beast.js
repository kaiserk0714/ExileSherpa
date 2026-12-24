// ---- 짐승 길들이기: 스킬을 추가할 때 창을 띄워 몬스터와 속성(최대 4개)을 고른다
// S.tb = { m: '영어 이름|점유%', x: [속성 영어 이름], l: 고른 스킬 젬 레벨 }
const TBN = 'Tame Beast', tbKey = b => `${b[0]}|${b[2]}`, tbGet = m => D.TB.B.find(b => tbKey(b) === m), tbMod = n => D.TB.M.find(m => m[0] === n), tbNm = z => T(z[1], z[0]), tbFx = m => T(m[3], m[2]);
// 나에게 적용되는 오라만 계산에 넣는다
const TBL = { 'Haste Aura': ['25% increased Attack Speed', '25% increased Cast Speed', '25% increased Movement Speed'], 'Extra Physical Damage Aura': ['40% increased Physical Damage'], 'Energy Shield Aura': ['Gain 30% of maximum Life as Extra maximum Energy Shield'], 'Elemental Resistance Aura': ['+35% to all Elemental Resistances'] };
const TBM = { 'Haste Aura': ['Minions have 25% increased Attack and Cast Speed'], 'Extra Physical Damage Aura': ['Minions deal 40% increased Physical Damage'] };
function tbPut() {
  r.bl = null; const b = S.tb && D.TB && tbGet(S.tb.m); if (!b) return; let z = r.S.use.find(z => z.g.n === TBN); if (!z) { z = r.F.find(z => z.g.n === TBN); if (!z) return; r.F = r.F.filter(q => q !== z); r.S.use.push(z); } const nd = q => !/Duration/.test(q.s.n); z.sup = (z.sup || []).filter(q => z.man || nd(q)); z.lin = (z.lin || []).filter(q => z.man || nd(q));
  const x = S.tb.x.map(tbMod).filter(Boolean); z.tb = { n: b[0], b, r: b[2], id: 'Metadata/Monsters/' + b[7], x }; const L = x.flatMap(m => [...(TBL[m[0]] || []), ...(r.P.minion && TBM[m[0]] || [])]); if (L.length) r.bl = L;
}
{ const m0 = manual; manual = function () { const v = m0.apply(this, arguments); tbPut(); return v; }; }
// 카드와 가운데 화면에 넣는 내용
const tbSub = z => z.tb ? `${esc(tbNm(z.tb.b))}, 점유 ${z.c}` : '';
function tbBox(g, z) {
  if (g.n !== TBN || !z) return ''; const q = z.tb, ed = gyV && GM ? '' : `<button class="btn${q ? '' : ' on'}" data-tbo="1">${q ? '몬스터·속성 바꾸기' : '몬스터 고르기'}</button>`; if (!q) return `<section class="gbx tbx"><div class="row gbh"><h3 class="gr">길들인 몬스터</h3>${ed}</div><p class="dim gnt">아직 몬스터를 안 골랐어요.</p></section>`;
  return `<section class="gbx tbx"><div class="row gbh"><h3 class="gr">길들인 몬스터: ${esc(tbNm(q.b))}</h3>${ed}</div><p class="dim gnt">정신력 ${q.r}% 점유, 생명력 ${q.b[3]}%, 피해 ${q.b[4]}%. ${esc(tbWhere(q.b, 3))}</p>${q.x.length ? `<ul class="tbl">${q.x.map(m => `<li><b>${esc(tbNm(m))}</b><span>${esc(tbFx(m))}</span>${TBL[m[0]] ? '<small class="up">내 능력치에 적용됨</small>' : ''}</li>`).join('')}</ul>` : '<p class="dim gnt">고른 속성이 없어요.</p>'}</section>`;
}
{ const m0 = gMid; gMid = function (c) { const h = m0.apply(this, arguments), b = tbBox(c.g, c.z); if (!b) return h; const i = h.lastIndexOf('<section class="gbx"><div class="row gbh">'); return i < 0 ? h + b : h.slice(0, i) + b + h.slice(i); }; }
const tbAct = a => a === 9 ? '맵' : a === 5 ? '막간' : `${a}장`;
function tbWhere(b, n = 1, lv) { let L = b[5].map(i => D.TB.Z[i]); if (lv) L = L.filter(z => z[3] <= lv); if (!L.length) return '지역 정보 없음'; const t = L.slice(0, n).map(z => z[0] === 'Found in Maps' ? '맵' : `${tbAct(z[2])} ${T(z[1], z[0])}`).join(', '); return L.length > n ? `${t} 외 ${L.length - n}곳` : t; }
// 창
let TQ = null; const TD = document.createElement('dialog'); TD.id = 'tbd'; TD.className = 'dl'; TD.setAttribute('aria-labelledby', 'tbh'); document.body.append(TD);
const tbMax = () => Math.max(7, K.GL.filter(x => x <= S.lv).length), tbCap = () => Math.min(S.lv, (K.GL[TQ.l] || 101) - 1);
const tbCan = b => b[5].length ? D.TB.Z[b[5][0]][3] <= tbCap() : tbCap() >= 65;
// 못 고르는 까닭. 빈 글이면 고를 수 있다
function tbNo(m) {
  const b = tbGet(TQ.m); if (b && b[6].includes(D.TB.M.indexOf(m))) return '이 몬스터에는 안 붙어요'; if (m[5] > tbCap()) return `${m[5]}레벨 지역부터 붙어요`; if (TQ.x.includes(m[0])) return ''; if (!b) return '몬스터를 먼저 고르세요';
  const s = TQ.x.map(tbMod).find(k => k && k[4] === m[4]); if (s) return m[4] === 'A' ? '오라는 하나만 붙어요' : `${tbNm(s)}${wa(tbNm(s))} 같이 못 붙어요`; return TQ.x.length > 3 ? '속성은 4개까지예요' : '';
}
function tbOpen() { if (!D.TB) return; const t = S.tb && tbGet(S.tb.m) ? S.tb : null, mx = tbMax(); TQ = { m: t?.m || '', x: [...(t?.x || [])], l: Math.min(mx, t?.l || mx), q: '' }; if (TQ.m && !tbCan(tbGet(TQ.m))) TQ.l = mx;
  TD.innerHTML = `<div class="tbt"><h2 id="tbh">짐승 길들이기</h2><button type="button" class="btn" data-tbx="1" aria-label="닫기">✕</button></div><div class="tbv"><label for="tbr">스킬 젬 레벨 <b id="tbn"></b></label><input type="range" id="tbr" min="7" max="${mx}" step="1" value="${TQ.l}"${mx > 7 ? '' : ' disabled'}><span id="tbs"></span></div><div class="tbg"><div class="tba"><input type="search" id="tbq" placeholder="몬스터 이름, 지역 검색" aria-label="몬스터 이름, 지역 검색" autocomplete="off"><div id="tbb"></div></div><div class="tbc"><div id="tbi"></div><div id="tbm"></div></div></div><div class="tbf"><span id="tbe" role="status"></span><button type="button" class="btn" data-tbx="1">닫기</button><button type="button" class="btn on" id="tbo"></button></div>`; tbDraw(); TD.showModal(); $('tbb').querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'center' }); }
function tbDraw(k) {
  const y = [$('tbb').scrollTop, $('tbm').scrollTop], lv = tbCap(), b = tbGet(TQ.m), q = nzt(TQ.q); $('tbn').textContent = TQ.l; $('tbs').textContent = `소환 레벨 ${TQ.l * 2}, ${lv}레벨 지역까지`;
  const L = D.TB.B.filter(z => tbCan(z) && (!q || nzt(`${z[1]} ${z[0]} ${z[5].map(i => D.TB.Z[i].slice(0, 2).join(' ')).join(' ')}`).includes(q))).sort((x, y) => tbNm(x).localeCompare(tbNm(y), 'ko'));
  $('tbb').innerHTML = L.map(z => `<button type="button" class="tbo" data-tbm="${esc(tbKey(z))}" aria-pressed="${z === b}"><b>${esc(tbNm(z))}</b><i>정신력 ${z[2]}%</i><small>${esc(tbWhere(z, 1, lv))}</small></button>`).join('') || '<p class="dim">맞는 몬스터가 없어요.</p>';
  $('tbi').innerHTML = (b ? `<h3>${esc(tbNm(b))}</h3><p class="dim">정신력 ${b[2]}% 점유, 생명력 ${b[3]}%, 피해 ${b[4]}%</p><p class="dim">${esc(tbWhere(b, 4, lv))}</p>` : '<h3>몬스터를 고르세요</h3><p class="dim">왼쪽 목록에서 길들일 몬스터를 누르세요.</p>') + `<div class="tbk">${[0, 1, 2, 3].map(i => { const m = TQ.x[i] && tbMod(TQ.x[i]); return m ? `<button type="button" class="on" data-tbp="${esc(m[0])}" aria-label="${esc(tbNm(m))} 빼기"><b>${esc(tbNm(m))}</b><i>×</i></button>` : `<span>속성 ${i + 1}</span>`; }).join('')}</div>`;
  $('tbm').innerHTML = ['오라', '공격', '방어', '특수'].map((t, i) => `<h4>${t}</h4><div class="tbw">${D.TB.M.filter(m => m[6] === i).map(m => { const w = tbNo(m), on = TQ.x.includes(m[0]), h = b && b[6].includes(D.TB.M.indexOf(m)) || m[5] > lv; return `<button type="button" data-tbp="${esc(m[0])}" aria-pressed="${on}" class="${w && b && !on ? 'off' : ''}"${w && !on ? ' aria-disabled="true"' : ''}><b>${esc(tbNm(m))}</b><small>${esc(h ? w : tbFx(m))}</small></button>`; }).join('')}</div>`).join('');
  $('tbo').textContent = [...r.F, ...r.S.use].some(z => z.g.n === TBN) ? '적용' : '스킬에 추가'; [$('tbb').scrollTop, $('tbm').scrollTop] = y; if (k) TD.querySelector(k)?.focus({ preventScroll: true });
}
const tbFit = () => { const b = tbGet(TQ.m); TQ.x = TQ.x.filter(n => { const m = tbMod(n); return m && m[5] <= tbCap() && !(b && b[6].includes(D.TB.M.indexOf(m))); }); };
TD.addEventListener('input', e => { if (e.target.id === 'tbq') { TQ.q = e.target.value.trim(); tbDraw(); } else if (e.target.id === 'tbr') { TQ.l = +e.target.value; const b = tbGet(TQ.m); if (b && !tbCan(b)) { TQ.m = ''; TQ.x = []; } tbFit(); tbDraw(); } });
TD.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset, er = t => { $('tbe').textContent = t; }; er('');
  if (d.tbx) TD.close();
  else if (d.tbm) { TQ.m = d.tbm; const n = TQ.x.length; tbFit(); tbDraw(`[data-tbm="${CSS.escape(d.tbm)}"]`); if (TQ.x.length < n) er('이 몬스터에 안 붙는 속성은 뺐어요.'); }
  else if (d.tbp) { const m = tbMod(d.tbp), on = TQ.x.includes(d.tbp), w = on ? '' : tbNo(m); if (w) { er(w); return; } TQ.x = on ? TQ.x.filter(n => n !== d.tbp) : [...TQ.x, d.tbp]; tbDraw(`#tbm [data-tbp="${CSS.escape(d.tbp)}"]`); }
  else if (b.id === 'tbo') { if (!TQ.m) { er('몬스터를 먼저 고르세요.'); return; } const q = { m: TQ.m, x: [...TQ.x], l: TQ.l }; TD.close(); addGo(() => { S.tb = q; S.dk = (S.dk || []).filter(n => n !== TBN); if (![...r.F, ...r.S.use].some(z => z.g.n === TBN)) S.ak = [...(S.ak || []).filter(n => n !== TBN), TBN]; GU.q = ''; if ($('gq')) $('gq').value = ''; GU.sel = TBN; GU.tab = 'rec'; GU.slot = -1; }); }
});
document.addEventListener('click', e => { const b = e.target.closest(`[data-ka="${TBN}"],[data-tbo]`); if (!b || b.disabled || gyV && GM) return; e.preventDefault(); e.stopImmediatePropagation(); tbOpen(); }, true);
