// ---- 불러온 빌드 점검
let ADV = null, HS = [], advT = 0;
const RECK = { chk: '분석' }, tri = (lv, t) => `<svg class="tri t${lv}" viewBox="0 0 20 18" role="img" aria-label="${t || (lv === 2 ? '고쳐야 해요' : '확인해 보세요')}"><path d="M10 1 19 17H1Z"/><path class="bang" d="M10 6.5v5M10 13.4v1.4"/></svg>`;
const ES = () => S.ed || (S.ed = {}), EDC = z => T(z[1], z[0]), won = n => S.lang === 'en' ? n : n, eul = w => { const j = josa(w); return j === '이' ? '을' : j === '가' ? '를' : '을(를)'; };
const recMods = s => s.rec ? s.rec.mods.filter(m => !RR0.RL.test(m[0])).slice(0, 3).map(EDC).join(', ') : '';
// 경고 한 줄: [문제, 바꿀 방향]
const wa = w => { const j = josa(w); return j === '이' ? '과' : j === '가' ? '와' : '와(과)'; }, YN = { abreak: '방어구 파괴', expo: '저항 노출', channel: '집중 유지' }, yT = y => y && y.length ? y.map(k => YN[k] || E.COND[k]).join(', ') : '', yMini = y => yT(y) ? `<br><span class="ysm">시너지: ${yT(y)}</span>` : '', yTag = y => yT(y) ? ` <span class="tg t2">시너지: ${yT(y)}</span>` : '', spT = (w, s, p, y) => `${w.g > .005 ? `DPS ${spc(w.g)}. ` : ''}${yT(y) ? `${gn(r.P.g)} 시너지: ${yT(y)}. ` : ''}${p ? `유저 ${p}%가 써요. ` : ''}${s.T ? `미가공 보조 젬 ${s.T}레벨로 만들어요.` : ''}`;
function advTx(w) {
  const m = w.m, k = m[0], s = w.t === 'gear' && r.E.find(z => z.id === w.key), g = w.g > .005 ? ` (DPS ${spc(w.g)})` : '';
  if (k === 'free') return [`안 찍은 패시브 포인트가 ${m[1]}점 있어요`, `레벨 ${S.lv}과 캠페인 보상 기준이에요. 아래 교체 버튼을 누르면 좋은 노드부터 채워요.`];
  if (k === 'sock') return [`비어 있는 주얼 슬롯이 ${m[1]}개 있어요`, '주얼을 끼우세요. 추천 주얼은 장비 탭의 주얼에 있어요.'];
  if (k === 'node') { const n = E.N.get(m[1]), e = nEff([m[1]], []); return [`${nm(n)}: 재배치 추천`, `현재 효과: DPS ${rPc(1 / (1 + e.d) - 1)}, 생존 ${rPc(1 / (1 + e.s) - 1)}`]; }
  if (k === 'key') return [`키스톤 ${nm(E.N.get(m[1]))}${eul(nm(E.N.get(m[1])))} 쓰는 유저가 거의 없어요`, '노린 조합이 있는 게 아니라면 다시 확인하세요.'];
  if (k === 'empty') return [`${sn(s)} 칸이 비어 있어요`, recMods(s) ? `${recMods(s)}, 저항을 노리세요.` : '장비를 끼우세요.'];
  if (k === 'weak') return [`${sn(s)}: ${m[1] ? gn(WU[s.id]) : '지금 희귀'} 빼고 추천 희귀 끼우기${g}`, `노릴 옵션: ${recMods(s)}${m[1] ? '. 고유의 특수 효과 때문에 끼는 거라면 그대로 두세요.' : ''}`];
  if (k === 'gb') return ['양손 무기와 보조 장비를 같이 들 수 없어요', '키스톤 거인의 피가 필요해요. 장갑 나무손가락을 끼거나 패시브에서 거인의 피를 찍으세요.'];
  if (k === 'pool') return [`${sn(s)}: ${PLN[m[1]][2]} +${m[2]} 추가 시 생존 ${rPc(m[3])}`, `현재 이 부위의 생존 기여: ${rPc(m[4])}. ${plWhy()}`];
  if (k === 'move') return ['장화에 이동 속도가 없어요', '이동 속도 30% 이상이 붙은 장화로 바꾸세요.'];
  if (k === 'uniq') return [`${sn(s)}: 지금 희귀 빼고 ${gn(m[1])} 끼우기`, `유저 ${m[2]}%가 써요. 장비 탭에서 쓰는 이유를 먼저 보세요.`];
  if (k === 'res') return [`저항이 모자라요: ${m[1].map(([i, d]) => `${ek(RKEY[i])} ${d}%`).join(', ')}`, w.f.length ? `저항 옵션이 적은 ${w.f.map(sn).join(', ')}부터 바꾸거나 룬으로 채우세요.` : '룬과 주얼로 채우세요.'];
  if (k === 'lv') return [`${gn(r.P.g)} 젬이 ${m[1]}레벨이에요`, `지금 캐릭터 레벨이면 ${m[2]}레벨까지 쓸 수 있어요.`];
  if (k === 'few') return [`${gn(r.P.g)} 보조 젬: 빈 소켓에 ${gn(m[2])} 꽂기`, `빈 소켓이 ${m[1]}개 있어요. ${spT(w, m[2], m[3], m[4])}`];
  if (k === 'swap') return [`${gn(r.P.g)} 보조 젬: ${gn(m[1])} 빼고 ${gn(m[2])} 꽂기`, spT(w, m[2], m[4], m[5])];
  if (k === 'miss') return [`유저 ${m[2]}%가 쓰는 ${gn(m[1])}${josa(gn(m[1]))} 없어요`, '스킬 칸이 남으면 넣어 보세요.'];
  if (k === 'left') return [`남은 정신력 ${m[1]}: ${gn(m[3].g)} 켜기`, `정신력 ${m[3].c}을 써요. 이 빌드와 잘 맞아요.`];
  if (k === 'free2') return [`세트 2 전용 포인트가 ${m[1]}점 남아요`, '세트 1에만 찍고 세트 2에는 안 찍은 포인트예요. 아래 교체 버튼을 누르면 채워요.'];
  if (k === 'b2') { const b = m[1], nb = L => L.map(i => E.N.get(i)).filter(n => n.t === 1).map(nm).slice(0, 4).join(', '), d = nb(b.del), a = nb(b.add); return [WS.ut ? `세트 2 패시브를 바꾸면 ${gn(WS.c.g)}에 더 잘 맞아요${b.m1 && b.m1 / b.m0 - 1 > .005 ? ` (세트 1 ${gn(r.P.g)} DPS ${spc(b.m1 / b.m0 - 1)})` : ''}` : `세트 2 패시브를 바꾸면 ${gn(WS.c.g)} DPS ${spc(b.s1 / Math.max(1, b.s0) - 1)}`, `${d ? `제거: ${d}. ` : ''}${a ? `추가: ${a}.` : `작은 노드 ${b.add.length}개를 옮겨요.`}`]; }
  if (k === 'over') { const s0 = r.S, q = s0.sets && s0.sets[s0.at - 1]; return [`${s0.sets?.length > 1 ? `${RM(s0.at)} ` : ''}정신력이 ${m[1]} 모자라요 (${m[3]}/${m[2]})`, `${q ? `${q.l.map(z => `${gn(z.g)} ${z.c}`).join(' + ')}. ` : ''}게임에서 다 켜진다면 코드에 안 적힌 정신력이 있거나, 세트를 다르게 나눠 켠 거예요.`]; }
  if (k === 'pop') return [`유저 ${m[1].pct}%가 쓰는 ${gn(m[1].g)}${josa(gn(m[1].g))} 없어요`, m[2] > 0 ? `켜려면 정신력이 ${m[2]} 더 필요해요.` : '지금 정신력으로 켤 수 있어요.'];
  if (k === 'apt') return [`전직 포인트를 ${m[1]}점 덜 썼어요`, '전직 시련을 깨고 남은 포인트를 찍으세요. 순서는 전직 탭에 있어요.'];
  if (k === 'anode') { const A = E.AN[S.asc]; return [`${nm(A.get(m[1]))}: 유저 ${m[2]}%만 찍어요`, `유저가 많이 찍는 ${nm(A.get(m[3]))}${josa(nm(A.get(m[3]))) === '이' ? '과' : '와'} 비교해 보세요.`]; }
  return ['', ''];
}
const advOf = t => ADV ? ADV.W.filter(w => w.t === t || t === 'gem' && w.t === 'spi') : [] /* 정신력 경고는 스킬 탭에서 보여 준다 */, advKey = (t, k) => advOf(t).filter(w => String(w.key) === String(k)).sort((a, b) => b.lv - a.lv)[0], ABT = { rr: '추천 장비 적용', gx: '바꾸기', sx: '켜기', b2: '세트 2 패시브 교체', u: '장착해 보기' };
const advBtn = (w, i) => w.key === 'res' && w.m[1].some(z => z[0] < 3) ? '<button class="btn" data-rf="1">룬으로 맞추기</button>' : w.act ? `<button class="btn" data-ax="${i}">${ABT[Object.keys(w.act)[0]]}</button>` : '';
const advLi = (w, go) => { const [a, b] = advTx(w), i = ADV.W.indexOf(w); return `<li class="av a${w.lv}">${tri(w.lv)}<div class="gr"><b>${esc(a)}</b><span>${esc(b)}</span></div>${go ? `<button class="lk" data-ag="${i}">보기</button>` : ''}${advBtn(w, i)}</li>`; };
const advBox = (t, f) => { const L = advOf(t).filter(f || (() => 1)).sort((a, b) => b.lv - a.lv || b.g - a.g); return L.length ? `<ul class="avl">${L.map(w => advLi(w)).join('')}</ul>` : ''; };
const TN2 = { tree: '패시브', gear: '장비', gem: '스킬', spi: '정신력', asc: '전직', ws: '무기 세트' };
// 분석 탭: 왼쪽 고칠 것, 가운데 고른 항목, 오른쪽 지금 상태
let CK = ''; const ckK = w => `${w.t}|${Array.isArray(w.key) ? w.key.join() : w.key}|${w.m[0]}`;
function ckL() {
  const W = [...ADV.W].sort((a, b) => b.lv - a.lv || b.g - a.g), tn = W.filter(w => w.t === 'tree' && w.m[0] === 'node'), p = ADV.tr?.part, now = X ? X.a.dps : 0, O = [];
  for (const lv of [2, 1]) { const n = tn.filter(w => w.lv === lv); if (n.length) O.push({ k: 'node' + lv, lv, w: n[0], n, t: '패시브', a: `재배치 추천 패시브 ${n.length}개`, b: n.map(w => nm(E.N.get(w.key))).join(', '), g: p && now ? p.d : 0, sv: p ? p.sv : 0 }); }
  const pl = W.filter(w => w.m[0] === 'pool').sort((a, b) => b.m[3] - a.m[3]); if (pl.length) O.push({ k: 'pool', lv: 1, w: pl[0], t: '장비', a: `생존 옵션을 넣으면 좋은 부위 ${pl.length}곳`, b: '', g: 0, df: 1, pl });
  for (const w of W) if (!tn.includes(w) && !pl.includes(w)) { const [a, b] = advTx(w); O.push({ k: ckK(w), lv: w.lv, w, t: TN2[w.t], a: a.replace(/ \(DPS [^)]*\)$/, ''), b, g: w.g, df: ['res', 'pool', 'move'].includes(w.m[0]) }); } return O.sort((a, b) => b.lv - a.lv || b.g - a.g);
}
function ckD(z) {
  const w = z.w, i = ADV.W.indexOf(w), now = X ? X.a.dps : 0, p = ADV.tr?.part, see = `<button class="btn" data-ag="${i}">${z.t} 탭에서 보기</button>`; let h = `<div class="zrt">${esc(z.a)}</div>`, act = advBtn(w, i).replace('class="btn"', 'class="btn go"');
  if (z.g > .005 && now) h += `<div class="zrk k2">${rBig('현재 DPS', fm(now))}${rBig('변경 후', `${fm(now * (1 + z.g))} (${spc(z.g)})`, 'up')}</div>`;
  if (z.n) { const big = L => L.map(q => E.N.get(q)).filter(q => q.t === 1 || q.t === 2).map(nm).join(', '); h += z.n.map(q => { const [a, b] = advTx(q); return `<p><b>${esc(a)}</b><br><span class="dim">${esc(b)}</span></p>`; }).join(''); if (p) { act = `<button class="btn go" data-fx="part">${p.del.length ? '저효율 노드 교체' : '남은 포인트 할당'}</button>`; h += axRows({ d: now ? p.d : 0, s: p.sv, df: p.df }) + `<p class="dim">환불 ${p.del.length}점, 새로 ${p.add.length}점${big(p.add) ? `. 찍을 것: ${esc(big(p.add))}` : ''}</p>`; } } else if (z.pl) { h += `<p>${plWhy()}</p>${z.pl.map(q => rR(esc(sn(r.E.find(e => e.id === q.key))), `생존 ${rPc(q.m[3])}`, `${PLN[q.m[1]][2]} +${q.m[2]} 기준, 현재 기여 ${rPc(q.m[4])}`, 'up')).join('')}<p class="dim">DPS를 크게 올려 주는 부위와 이미 방어 옵션이 충분한 부위는 뺐어요.</p>`; } else h += `<p>${esc(z.b)}</p>`;
  return rP('선택 항목', z.t, `${h}<div class="zrbt">${act}${see}</div>`);
}
function chk() {
  const el = $('t-chk'); if (S.tab !== 'chk') return; if (!IM) { el.innerHTML = ''; return; } if (!ADV) { if (!el.firstElementChild) el.innerHTML = '<p class="dim">빌드를 점검하는 중…</p>'; return; }
  const O = ckL(), e = S.ed || {}, d = rDf(), x = hX(), H = hits(d)[0], s = r.S, sec = (lv, t) => { const L = O.filter(z => z.lv === lv); return L.length ? `<h4>${t} ${L.length}개</h4>${L.map(z => `<button class="ci c${lv}${z.k === CK ? ' on' : ''}" data-ck="${esc(z.k)}" aria-pressed="${z.k === CK}"><span class="gr"><b>${esc(z.a)}</b><small>${z.t}</small></span>${z.g > .005 ? `<b class="up">DPS ${spc(z.g)}</b>` : z.df ? '<b class="dim">생존</b>' : ''}</button>`).join('')}` : ''; };
  if (!O.some(z => z.k === CK)) CK = O.length ? O[0].k : ''; const z = O.find(q => q.k === CK), un = `<span class="zrbt"><button class="btn" data-un="1"${HS.length ? '' : ' disabled'}>되돌리기</button>${HS.length || Object.keys(e).length ? '<button class="btn" data-un="0">불러온 상태로</button>' : ''}</span>`;
  const A = `<section class="zrp"><div class="zrh"><h3>개선 항목</h3>${un}</div><div class="zrb">${O.length ? sec(2, '필수 개선') + sec(1, '검토 권장') + '<p class="dim">빨간색은 계산으로 확인되는 문제이고, 노란색은 취향이나 편의 때문일 수 있는 것이에요. 일부러 고른 것이면 넘어가도 돼요. 장비와 보조 젬 점검은 무기 세트 1의 주력 스킬 기준이에요.</p>' : '<p>고칠 곳을 찾지 못했어요.</p>'}</div></section>`;
  const C = rP('현재 상태', '', `<div class="zrk k2">${rBig('예상 DPS', x ? fm(x.a.dps) : '-')}${rBig('조건 충족 시', x ? fm(x.b.dps) : '-')}${rBig('최대 약점', `${H[0]} ${hv(H[1])}`, 'dn')}${rBig('정신력', `${s.spent}/${s.tot}`, s.spent >= s.tot ? 'wr' : '', s.sets?.length > 1 ? RM(s.at) : '')}</div>${WS && WS.x ? rR(`${tag2(2)} ${esc(gn(WS.c.g))}`, fm(WS.x.a.dps)) : ''}<h4>저항</h4>${resBars(d)}`) + synBox(), t = el.scrollTop;
  el.innerHTML = `<div class="zrc">${A}</div><div class="zrc">${z ? ckD(z) : ''}${spPan(4)}</div><div class="zrc">${C}</div>`; el.scrollTop = t;
}
document.addEventListener('click', e => { const b = e.target.closest('[data-ck]'); if (!b) return; CK = b.dataset.ck; chk(); [...document.querySelectorAll('[data-ck]')].find(q => q.dataset.ck === CK)?.focus({ preventScroll: true }); });
function marks() { for (const [i, t] of TABS) { const b = $('b-' + i); if (!b) continue; if (i === 'chk') b.hidden = !IM; const L = i === 'chk' || GM || gyOn(i) ? [] : advOf(i), red = L.filter(w => w.lv === 2).length; b.innerHTML = t + (L.length ? ` ${tri(red ? 2 : 1, `경고 ${red || L.length}개`)}<small class="tc${red ? '' : ' y'}">${red || L.length}</small>` : ''); } mgUp(); }
let SYN = { L: [], on: new Set(), near: new Set() };
const SYK = ['stun', 'warcry', 'rage', 'ignite', 'freeze', 'shock', 'bleed', 'poison', 'crit', 'block', 'charge', 'minion'];
function synBox() {
  const w = z => z.why.slice(0, 3).map(q => q[0] === 'n' ? nm(q[2]) : gn(q[2])).join(', '), on = SYN.L.filter(z => z.on), off = SYK.filter(k => !SYN.on.has(k));
  return rP('빌드 시너지', '누르면 켜고 꺼요', `<div class="zrsy">${on.map(z => `<button class="syb on" data-sy="${z.k}" aria-pressed="true"><b>${E.COND[z.k]}</b><small>${esc(w(z)) || '직접 켬'}</small></button>`).join('') || '<span class="dim">뚜렷한 시너지를 찾지 못했어요. 아래에서 골라 주세요.</span>'}</div><div class="zrsy">${off.map(k => `<button class="btn" data-sy="${k}" aria-pressed="false">${E.COND[k]}</button>`).join('')}</div><p class="dim">켜 둔 시너지에 필요한 노드, 보조 젬, 장비는 DPS가 낮아도 빼라고 하지 않고, 추천할 때도 더 높게 쳐요.</p>`);
}
function advise() {
  SYN = AV.themes(r, nodes, WU, S.syn); ADV = null; clearTimeout(advT); if (!IM) { if (S.tab === 'chk') { S.tab = 'dps'; tabs(); } marks(); chk(); gems(); return; }
  marks(); chk(); advT = setTimeout(() => { try { ADV = AV.check(r, nodes, WU, S, RSV, X, isD, WS, SYN); ADV.W.push(...plWarn()); } catch (e) { console.error(e); ADV = { W: [], tr: null }; } marks(); rDraw(); asc(); gems(); gear(); sets(); info(); paint(); }, 30);
}
const snap = () => JSON.stringify({ main: S.main, weapon: S.weapon, ed: S.ed || {}, uw: S.uw, ws: S.ws, xu: S.xu || {}, ak: S.ak || [], dk: S.dk || [], gs: S.gs || {}, mg: S.mg || {}, gq: S.gq || {}, sg: S.sg ?? null, ri: S.ri || {}, aa: S.aa || null, ap: S.ap || {}, rn: S.rn || {}, iv: S.iv || {}, sn: S.sn || {}, fg: S.fg || {}, jw: S.jw || {}, ch: S.ch || {}, fl: S.fl || null, jx: S.jx || [], sj: S.sj || null, mt: S.mt || {}, so: S.so || null });
function redo(f) { HS.push(snap()); if (HS.length > 30) HS.shift(); f(); const y = scrollY; gen(1); scrollTo(0, y); }
function advAct(d) {
  if (d.sy) { S.syn = { ...S.syn, [d.sy]: SYN.on.has(d.sy) ? 0 : 1 }; save(); advise(); return; }
  if (d.fx) { const z = ADV.tr[d.fx]; redo(() => { ES().nx = z.L; if (d.fx === 'full') { S.ed.rp = 1; S.ws = { ...S.ws, ns: 1 }; } }); say(`패시브를 바꿨어요. 환불 ${z.del.length}점, 새로 ${z.add.length}점.`); return; }
  if (d.prc !== undefined) { if (+d.prc) { const z = ADV.tr.rec; redo(() => { ES().nx = z.L; S.ed.rp = 1; S.ws = { ...S.ws, ns: 1 }; }); say(`패시브만 추천으로 바꿨어요. 환불 ${z.del.length}점, 새로 ${z.add.length}점.`); } else { redo(() => { S.ed = { ...S.ed }; delete S.ed.nx; delete S.ed.rp; S.ws = { ...S.ws }; delete S.ws.ns; }); say('패시브만 내 것으로 돌렸어요.'); } return; }
  if (d.un !== undefined) { if (+d.un) { const q = JSON.parse(HS.pop()); if (q.main !== S.main) { S.main = q.main; S.weapon = q.weapon; form(); } S.ed = q.ed; S.uw = q.uw; S.ws = q.ws; S.xu = q.xu; S.ak = q.ak; S.dk = q.dk; S.gs = q.gs; S.mg = q.mg || {}; S.gq = q.gq || {}; S.sg = q.sg; S.ri = q.ri; S.aa = q.aa; S.ap = q.ap; S.rn = q.rn; S.iv = q.iv; S.sn = q.sn; S.fg = q.fg; S.jw = q.jw; S.ch = q.ch; S.fl = q.fl; S.jx = q.jx; S.sj = q.sj; S.mt = q.mt; S.so = q.so; } else { HS.push(snap()); S.ch = {}; S.ed = {}; S.ak = []; S.dk = []; S.gs = {}; S.mg = {}; S.gq = {}; S.sg = null; S.aa = null; S.ap = {}; S.rn = {}; S.iv = {}; S.sn = {}; S.fg = {}; S.jw = {}; riOff(); S.uw = {}; for (const k in IM.slots) if (IM.slots[k].u && !/Swap/.test(k)) S.uw[k] = IM.slots[k].u.n; S.ws = { ...S.ws }; delete S.ws.ns; delete S.ws.b2; } gen(1); say(+d.un ? '한 단계 되돌렸어요.' : '처음 불러온 빌드로 돌아왔어요.'); return; }
  if (d.ag !== undefined) { const w = ADV.W[+d.ag]; const tb = w.t === 'spi' ? 'gem' : w.t; S.tab = tb; if (tb === 'gem') GU.sel = w.t === 'spi' && r.S.use[0] ? r.S.use[0].g.n : ''; if (w.t === 'gear') { gtab = 'all'; gShut(); gset = 1; gsl = -1; const i = r.E.findIndex(s => s.id === w.key); gsel = i >= 0 ? i : null; gear(); } if (w.t === 'tree') { tset = 1; shown = nodes.length; nf = advOf('tree').some(q => typeof q.key === 'number') ? 4 : 0; sel = typeof w.key === 'number' ? w.key : null; tip(sel ? E.N.get(sel) : null); info(); } if (w.t === 'asc' && typeof w.key === 'number') { asel = w.key; asc(); } save(); tabs(); marks(); $('b-' + tb).focus(); if (tb === 'tree' && sel) { size(); pGo(sel, 1); } if (w.t === 'gear') $('pan')?.scrollIntoView({ block: 'nearest' }); return; }
  if (d.ax !== undefined) { const w = ADV.W[+d.ax], a = w.act, m = advTx(w)[0]; redo(() => { if (a.rr) { ES().rr = { ...S.ed.rr, [a.rr]: 1 }; delete S.uw[a.rr]; } if (a.gx) ES().gx = a.gx; if (a.b2) S.ws = { ...S.ws, b2: a.b2 }; if (a.sx) { S.dk = (S.dk || []).filter(n => n !== a.sx); S.ak = [...(S.ak || []).filter(n => n !== a.sx), a.sx]; } if (a.u) { S.uw = { ...S.uw, [a.u[0]]: a.u[1] }; } }); say('바꿔서 다시 계산했어요. 되돌리기는 분석 탭에 있어요.'); }
}
document.addEventListener('click', e => { const b = e.target.closest('[data-prc],[data-fx],[data-un],[data-ag],[data-ax],[data-sy]'); if (b && !b.disabled) { e.stopPropagation(); advAct(b.dataset); } }, true);
