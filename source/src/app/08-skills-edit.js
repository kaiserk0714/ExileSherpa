// ---- 스킬·보조 젬 직접 추가
const nzt = t => t.toLowerCase().replace(/\s/g, ''), addQ = { f: '', p: '', s: '', g: '' }; let gOpen = '';
const manTag = n => (S.ak || []).includes(n) ? ' <span class="tg">직접 추가</span>' : '', delBtn = n => ` <button class="lk" data-kd="${esc(n)}">빼기</button>`;
// 생성된 빌드에 직접 더하고 뺀 것을 얹는다
function manual() {
  const dk = new Set(S.dk || []); r.F = r.F.filter(z => !dk.has(z.g.n)); r.S.use = r.S.use.filter(z => !dk.has(z.g.n));
  for (const n of S.ak || []) { const g = D.G.find(g => g.n === n); if (!g || g === r.P.g || [...r.F, ...r.S.use].some(z => z.g === g)) continue; const o = r.S.add.find(z => z.g === g && !z.main), z = o || { g, k: '', c: g.sp, ...E.subSup(S.asc, g) }; r.S.add = r.S.add.filter(q => q !== o); (g.sp > 0 ? r.S.use : r.F).push(z); }
  for (const z of [...r.F, ...r.S.use]) { const L = S.gs?.[z.g.n]; if (!L) continue; const P = L.map(n => D.P.find(s => s.n === n)).filter(Boolean).map(s => ({ s, pct: 0 })); z.sup = P.filter(q => !q.s.L); z.lin = P.filter(q => q.s.L); z.man = 1; z.sn = z.sn || 1; }
  if (S.gm) { const all = [...r.U.main, ...r.U.alt, ...r.U.lin], L = S.gm.map(n => D.P.find(s => s.n === n)).filter(Boolean), F = new Set(L.map(s => s.f || s.n)); r.U = { main: L.map(s => all.find(z => z.s === s) || { s, v: 0, pct: 0 }), alt: all.filter(z => !z.s.L && !F.has(z.s.f || z.s.n)).slice(0, 4), lin: r.U.lin.filter(z => !L.includes(z.s)) }; }
}
const addRun = q => { const x = X && K.calc({ ...r, ...q }, { boss: S.boss, q: S.q, uni: WU, part }, nodes); return x ? x.a.dps / Math.max(1, X.a.dps) - 1 : 0; }, addD = d => Math.abs(d) >= .005 ? ` <small class="${d < 0 ? 'dn' : 'up'}">지금보다 DPS ${spc(d)}</small>` : '';
function addList(k) {
  const q = nzt(addQ[k]), hit = (o, x) => !q || nzt(`${o.k || ''} ${o.n} ${x}`).includes(q), more = n => n > 15 ? `${n}개 중 15개만 보여요. 더 입력하면 좁혀져요` : n ? `${n}개` : '검색 결과가 없어요';
  if (k === 'g') {
    const z = [...r.F, ...r.S.use].find(z => z.g.n === gOpen); if (!z) return ''; const cur = [...(z.sup || []), ...(z.lin || [])], F = new Set(cur.map(q => q.s.f || q.s.n)), full = cur.length >= 5, js = E.subSup(S.asc, z.g), pc = new Map([...js.sup, ...js.lin].map(q => [q.s, q.pct])), cr = /^(Infernal|Seismic) Cry$/.test(z.g.n), L = D.P.filter(s => (s.L || s.T > 0) && !F.has(s.f || s.n) && E.fits(z.g, s) && hit(s, '')).sort((a, b) => (pc.get(b) || 0) - (pc.get(a) || 0) || gn(a).localeCompare(gn(b), 'ko'));
    return `<p class="dim">${full ? `보조 젬은 5개까지예요. 지금 ${cur.length}개라 ${cur.length - 4}개를 빼면 꽂을 수 있어요. ` : ''}${more(L.length)}</p>` + L.slice(0, 15).map(s => `<div class="opt"><div class="gr"><b>${gl(s)}</b>${pc.get(s) ? ` <small class="dim">유저 ${Math.round(pc.get(s))}%</small>` : ''}${cr && !full ? addD(addRun({ F: r.F.map(q => q === z ? { ...z, sup: [...z.sup, { s, pct: 0 }] } : q) })) : ''}<small class="ef">${unc(s)}${spx(s)}</small></div><button class="btn" data-ga="${esc(s.n)}"${full ? ' disabled' : ''}>넣기</button></div>`).join('');
  }
  const sp = k === 'p', have = new Set([...r.F, ...r.S.use].map(z => z.g)), u = r.P.U.e, pct = g => u ? Math.max(E.pctOf(u.m, g.n), E.pctOf(u.p, g.n)) : 0, L = D.G.filter(g => g !== r.P.g && !have.has(g) && (g.sp > 0) === sp && hit(g, elOf(g) + EKK[elOf(g)] + g.g)).sort((a, b) => pct(b) - pct(a) || gn(a).localeCompare(gn(b), 'ko'));
  return `<p class="dim">${more(L.length)}</p>` + L.slice(0, 15).map(g => { const z = { g, k: '', c: g.sp, sup: [], lin: [], ...E.subSup(S.asc, g) }, d = addRun(sp ? { S: { ...r.S, use: [...r.S.use, z] } } : { F: [...r.F, z] }), p = pct(g); return `<div class="opt"><div class="gr"><b>${gl(g)}</b> <small style="color:${EC[elOf(g)]}">${ek(elOf(g))}</small>${sp ? ` <small class="dim">정신력 ${g.sp}</small>` : ''}${p ? ` <small class="dim">유저 ${p}%</small>` : ''}${addD(d)}<small class="ef">${skc(g)}</small></div><button class="btn" data-ka="${esc(g.n)}">추가</button></div>`; }).join('');
}
// 추천 보조 스킬: 시너지와 DPS 변화로 고른다
const ROLE = [['Warcry', '함성으로 다음 공격을 강화해요'], ['Mark', '한 적에게 징표를 걸어요'], ['AppliesCurse', '적에게 저주를 걸어 약하게 해요'], ['Banner', '깃발을 세워 능력을 올려요'], ['Herald', '적을 처치할 때 주변까지 터뜨려요'], ['Offering', '소환수를 강화해요'], ['SummonsTotem', '토템이 대신 공격해요'], ['Travel', '거리를 좁히거나 피할 때 써요'], ['GrantsStealth', '은신으로 위험을 피해요'], ['CreatesFissure', '균열을 만들어 강타와 이어 써요'], ['ConsumesFullyBrokenArmour', '방어구가 파괴된 적에게 강해요'], ['Persistent', '켜 두면 계속 효과를 줘요'], ['Buff', '일정 시간 나를 강화해요'], ['Area', '여러 적을 한 번에 때려요']];
const roleOf = g => { const k = [...r.F, ...r.S.use, ...r.S.add, ...(r.R0 ? [...r.R0.F, ...r.R0.S.use, ...r.R0.S.add] : [])].find(z => z.g === g)?.k || (E.FRIEND.find(f => f[0] === g.n) || [])[2] || (E.SPI.find(z => z.n === g.n) || {}).k; if (k) return k; const t = ROLE.find(z => g.st.includes(z[0])); return t ? t[1] : ''; };
function recSkL() {
  const u = r.P.U.e, have = new Set([...r.F, ...r.S.use].map(z => z.g)), M = new Map(); if (u) for (const [n, p] of [...u.m, ...u.p]) { const g = D.G.find(g => g.n === n); if (g && g !== r.P.g && p >= 3) M.set(g, Math.max(M.get(g) || 0, p)); }
  for (const f of E.FRIEND) { const g = D.G.find(g => g.n === f[0]); if (g && g !== r.P.g && !M.has(g) && f[1](r.P) >= 8) M.set(g, 0); }
  return [...M].map(([g, p]) => { const on = have.has(g), z = { g, k: '', c: g.sp, sup: [], lin: [], ...E.subSup(S.asc, g) }, d = on ? (() => { const v = X ? X.gain(s => s.n === '버프' && s.id === g.n) : [0, 0]; return v[0]; })() : addRun(g.sp > 0 ? { S: { ...r.S, use: [...r.S.use, z] } } : { F: [...r.F, z] }); return { g, p, on, d }; }).map(z => ({ ...z, sy: AV.sMatch(z.g, SYN.on) || (z.g.st.includes('Warcry') && SYN.on.has('warcry') ? 'warcry' : '') })).sort((a, b) => (b.p + Math.max(0, b.d) * 200 + (b.sy ? 15 : 0)) - (a.p + Math.max(0, a.d) * 200 + (a.sy ? 15 : 0))).filter(z => !z.on).slice(0, 12);
}
const addBox = (k, t, ph) => `<div class="ux"><h3>${t}</h3><input data-aq="${k}" value="${esc(addQ[k])}" placeholder="${ph}" aria-label="${t}" autocomplete="off"><div class="axl" id="ax-${k}">${addQ[k] ? addList(k) : ''}</div></div>`;
const addGo = f => { if (IM) { HS.push(snap()); if (HS.length > 30) HS.shift(); } f(); const y = scrollY, sc = TABS.map(([i]) => [i, $('t-' + i).scrollTop]); gen(1); for (const [i, v] of sc) $('t-' + i).scrollTop = v; scrollTo(0, y); };
const setSup = L => { if (IM) ES().gx = L; else S.gm = L; };
document.addEventListener('input', e => { const k = e.target.dataset?.aq; if (!k) return; addQ[k] = e.target.value.trim(); e.target.closest('.ux').querySelector('.axl').innerHTML = addList(k); });
document.addEventListener('focusin', e => { const k = e.target.dataset?.aq; const b = k && e.target.closest('.ux').querySelector('.axl'); if (b && !b.innerHTML) b.innerHTML = addList(k); });
document.addEventListener('click', e => {
  const b = e.target.closest('[data-ka],[data-kd],[data-ga],[data-gd],[data-go2],[data-gr]'); if (!b || b.disabled) return; const d = b.dataset;
  const re = () => { gems(); spi(); }, names2 = n => { const z = [...r.F, ...r.S.use].find(z => z.g.n === n); return z ? [...(z.sup || []), ...(z.lin || [])].map(q => q.s.n) : []; }, put = (n, L) => addGo(() => { S.gs = { ...S.gs }; if (L) S.gs[n] = L; else delete S.gs[n]; });
  if (d.go2) { gRec = ''; gOpen = gOpen === d.go2 ? '' : d.go2; addQ.g = ''; re(); document.querySelector('.tp:not([hidden]) [data-aq="g"]')?.focus(); return; }
  if (d.ga) { addQ.g = ''; put(gOpen, [...names2(gOpen), d.ga]); return; } if (d.gd) { put(d.gz, names2(d.gz).filter(n => n !== d.gd)); return; } if (d.gr) { put(d.gr, null); return; }
  if (d.ka) { addQ.f = addQ.p = ''; addGo(() => { S.dk = (S.dk || []).filter(n => n !== d.ka); S.ak = [...(S.ak || []).filter(n => n !== d.ka), d.ka]; }); }
  else if (d.kd) addGo(() => { S.ak = (S.ak || []).filter(n => n !== d.kd); S.dk = [...(S.dk || []).filter(n => n !== d.kd), d.kd]; if (S.ed?.sx) S.ed.sx = S.ed.sx.filter(n => n !== d.kd); });
});
