// ---- 스킬 탭: 왼쪽 장착 스킬, 가운데 선택한 스킬, 오른쪽 젬 찾기
// 화면 상태만 여기 둔다. 빌드 자료(S.gm, S.gs, S.ak, S.dk, S.ed)와 계산은 원래 함수를 그대로 쓴다
const GU = { sel: '', slot: -1, pend: '', tab: 'rec', q: '', f: '', n: 30, shut: {} }, GC = { x: null, s: null, m: new Map() };
const memo = (k, f) => { if (GC.x !== X || GC.s !== SYN) { GC.x = X; GC.s = SYN; GC.m.clear(); } if (!GC.m.has(k)) GC.m.set(k, f()); return GC.m.get(k); };
// 그림: 속성 색 바탕에 스킬 종류를 나타내는 기호
const GI = { atk: 'M5 19 16 8M14 4l6 0 0 6-4 4-6-6ZM4 15l5 5', bow: 'M6 3c8 2 12 8 13 15M6 3l13 15M4 20 14 10M14 10h-4M14 10v4', spell: 'M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2Z', cry: 'M4 10v4h3l5 4V6L7 10ZM15.5 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11', move: 'M5 6l6 6-6 6M13 6l6 6-6 6', def: 'M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6Z', mark: 'M12 5a7 7 0 1 0 .01 0ZM12 2v6M12 16v6M2 12h6M16 12h6', buff: 'M12 4a8 8 0 1 0 .01 0ZM12 8.500a3.500 3.500 0 1 0 .01 0Z', mini: 'M12 4a3.500 3.500 0 1 0 .01 0ZM5 20c0-5 3-8 7-8s7 3 7 8Z' };
const gKind = g => { const h = (...t) => t.some(x => g.st.includes(x)); return h('Travel') || /Travel/.test(g.g) ? 'move' : h('Warcry') ? 'cry' : h('CreatesMinion', 'Minion') ? 'mini' : h('Mark', 'AppliesCurse') ? 'mark' : gDef(g) ? 'def' : E.isMain(g) ? g.st.includes('RangedAttack') ? 'bow' : g.st.includes('Attack') ? 'atk' : 'spell' : 'buff'; };
// 젬 그림: GGG 이미지 서버 주소를 그대로 불러오고, 거기 주소가 없는 젬만 poe2db 주소를 쓴다(파일은 저장하지 않음). 주소가 없거나 못 불러오면 위 기호가 남는다
let ICN = null; fetch('icons.json').then(x => x.json()).then(x => { ICN = x; if (r) gems(); }).catch(() => {});
const ICS = new Map(), icImg = n => { const i = ICN?.g[n], v = i === undefined ? '' : ICN.u[i], u = !v || v.startsWith('https:') ? v : 'https://web.poecdn.com/gen/image/' + v, s = ICS.get(u); return !u || s === 0 ? '' : `<img src="${esc(u)}" alt="" width="47" height="47"${s ? ' class="ok" decoding="sync"' : ' loading="lazy"'}>`; };
for (const t of ['load', 'error']) document.addEventListener(t, e => { const i = e.target; if (i.tagName !== 'IMG' || !i.closest('.gic')) return; ICS.set(i.getAttribute('src'), t === 'load' ? 1 : 0); if (t === 'load') i.classList.add('ok'); else i.remove(); }, true);
const gIc = g => { const c = EC[elOf(g)]; return `<i class="gic" style="--c:${c}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${GI[gKind(g)]}"/></svg>${icImg(g.n)}</i>`; };
const sIc = s => `<i class="gic sp" style="--c:${SC[s.c] || SC[4]}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l8 6-3 12H7L4 8Z"/></svg><b>${s.L ? '★' : s.T || ''}</b>${icImg(s.n)}</i>`;
// 태그: 스킬은 자료의 태그, 보조 젬은 요구 조건과 효과 설명에 실제로 있는 것만
const DEFT = /energy shield|evasion|\bblock|damage taken|take less|\bguard|gain armour|leech|recover life|life regen|parry|deflect/i, gDef = g => !E.isMain(g) && DEFT.test(g.d) || g.st.includes('Guard');
const ELT = [['physical', /physical|bleed|armour break|impale/], ['fire', /\bfire|ignit|burn|flammab/], ['cold', /\bcold|freez|frozen|chill/], ['lightning', /lightning|shock|electrocut/], ['chaos', /chaos|poison|wither/]];
const gTags = z => memo('t' + z.n, () => {
  const sk = !!z.st, o = [], t = z.d.toLowerCase(); for (const [k, x] of ELT) if (sk ? z.st.includes(k[0].toUpperCase() + k.slice(1)) || elOf(z) === k && E.isMain(z) : x.test(t) || k !== 'physical' && /elemental/.test(t) && k !== 'chaos') o.push(k);
  const q = sk ? z.st : z.q; if (q.includes('Attack')) o.push('atk'); if (q.includes('Spell')) o.push('spell'); if (sk ? gDef(z) : DEFT.test(t)) o.push('def'); return o;
});
const TGQ = ['Attack', 'Spell', 'Melee', 'Projectile', 'Slam', 'Strike', 'Area', 'Warcry', 'Minion', 'Persistent', 'Duration', 'Buff', 'Curse', 'Mark', 'Totem', 'Grenade'], tgn = t => T(TGK[t], t);
const tagL = z => { const sk = !!z.st, q = sk ? z.g.split(/,\s*/).map(t => t === 'AoE' ? 'Area' : t) : z.q, L = TGQ.filter(t => q.includes(t) || sk && (t === 'Attack' || t === 'Spell') && z.st.includes(t)); return [...new Set(L.map(tgn))].slice(0, 4); };
const tagH = z => tagL(z).map(t => `<span class="gtg">${t}</span>`).join('');
const gSyn = y => yT(y) ? `<span class="gtg y">시너지: ${yT(y)}</span>` : '';
const FLT = () => [['', '전체'], ['physical', ek('physical')], ['fire', ek('fire')], ['cold', ek('cold')], ['lightning', ek('lightning')], ['chaos', ek('chaos')], ['atk', '공격'], ['spell', '주문'], ['def', '방어'], ['syn', '시너지'], ...(GU.tab === 'skill' ? [['spi', '정신력']] : [])];

// 고른 스킬. 주력이면 z가 없다
const gCur = () => { const z = GU.sel && [...r.F, ...r.S.use].find(z => z.g.n === GU.sel); if (!z) GU.sel = ''; return z ? { z, g: z.g, L: [...(z.sup || []), ...(z.lin || [])], max: 5 } : { z: null, g: r.P.g, L: r.U.main, max: skMax() }; };
const isCry = g => /^(Infernal|Seismic) Cry$/.test(g.n), gPut = (c, L) => addGo(() => { GU.slot = -1; GU.pend = ''; if (c.z) S.gs = { ...S.gs, [c.g.n]: L }; else setSup(L); });
// 불러온 빌드의 추천은 평소와 조건 충족을 섞은 값(sc)으로 견주므로, 교체 숫자도 같은 기준으로 낸다
const gRun = q => { if (!IM) return addRun(q); const x = X && K.calc({ ...r, ...q }, { boss: S.boss, q: .75, uni: WU, part }, nodes); return x ? sc(x) / Math.max(1, sc(X)) - 1 : 0; };
// 넣거나 바꿨을 때 주력 DPS가 얼마나 변하는지 (원래 있던 계산). 보조 스킬은 계산에 들어가는 함성만 나온다
const gGain = (c, s, i) => c.z && !isCry(c.g) ? null : memo(`g${c.g.n}|${s.n}|${i}`, () => { const L = i < 0 ? [...c.L, { s, v: 0, pct: 0 }] : c.L.map((q, k) => k === i ? { s, v: 0, pct: 0 } : q); return c.z ? addRun({ F: r.F.map(q => q === c.z ? { ...q, sup: L, lin: [] } : q) }) : gRun({ U: { ...r.U, main: L } }); });
const dpsH = d => d === null || d === undefined ? '' : Math.abs(d) < .005 ? '<span class="gd dim">DPS 계산 제외</span>' : `<span class="gd ${d < 0 ? 'dn' : 'up'}">DPS ${spc(d)}</span>`;
// 추천 목록: 순서는 원래 추천 결과 그대로
const gRecL = c => c.z ? memo('r' + c.g.n, () => subRecL(c.z).L).map(q => ({ s: q.s, y: q.y, pct: 0, d: isCry(c.g) ? q.d : null })) : (IM ? ADV && ADV.more || [] : memo('rm', () => AV.supRank(r, SYN.near, z => addRun({ U: { ...r.U, main: [...r.U.main, z] } })))).map(z => ({ s: z.s, y: z.y, pct: z.pct, d: z.g }));

// 정신력: 막대, 총량, 얻는 곳
const spBar = () => { const s = r.S, pc = v => `width:${v / Math.max(s.tot, s.spent, 1) * 100}%`, L = [...(s.main ? [[`${gn(r.P.g)} ×${s.main.n}`, s.main.c]] : []), ...s.use.map(z => [gn(z.g), z.c])];
  return `<div class="gsp"><div class="gbr" aria-hidden="true">${L.map(([, v]) => `<i style="${pc(v)}"></i>`).join('')}</div><p>${s.spent > s.tot ? IM ? `<b class="dn">계산상 ${s.spent - s.tot} 넘겨요.</b>` : `<b class="dn">정신력이 ${s.spent - s.budget} 부족해요.</b> 이 레벨에는 장비 정신력이 있어야 켤 수 있어요.` : `<b>${s.left} 남음</b>`}</p><small>${IM ? `캠페인 ${s.budget} + 장비·패시브 ${s.gear} = 총 ${s.tot}` : '캠페인 보상만 계산했어요. 장비 없이도 켤 수 있어요.'}${s.main ? `. ${esc(gn(r.P.g))} ×${s.main.n}: ${s.main.c}` : ''}</small></div>`; };
function spGet() {
  const solar = T(D.X['Solar Amulet']?.[1], 'Solar Amulet'), nt = r.A.order.map(i => E.AN[S.asc].get(i).n), sr = [[T('갑옷', 'Body Armour'), '정신력 옵션 최대 +50 안팎'], [T('목걸이', 'Amulet'), `정신력 옵션 최대 +50 안팎, ${solar}은(는) 기본 +10~15`]];
  if (r.P.weapon === 'sceptre') sr.push([wn('sceptre'), '기본 정신력 100이 붙은 무기 (기본 100과 별도)']); if (r.P.weapon === 'spear') sr.push([wn('spear'), '일부 기본 유형에 +20']); if (nt.includes('Lead me through Grace...')) sr.splice(0, 9, ['전직 노드', '장비 정신력 대신 갑옷의 회피·에너지 보호막에 비례해 획득']); if (nt.includes("Beidat's Will")) sr.push(['전직 노드', '최대 생명력 25당 +1']);
  return `<div class="gspg"><b>정신력을 얻는 곳</b>${sr.map(z => `<p>${esc(z[0])}: <span class="dim">${esc(z[1])}</span></p>`).join('')}</div>`;
}
function gLeft(c) {
  const st = (g, z) => { const o = []; if (WS) { const v = ZZ.setOf(g, r, WS, S.ws); if (v < 3) o.push(RM(v)); } if (z && (S.ak || []).includes(g.n)) o.push('직접 추가'); return o; };
  const card = (g, z, sub, L) => { const on = c.g === g, e = st(g, z), a = !z && advOf('gem').filter(w => w.t === 'gem' && w.m[0] !== 'few')[0]; return `<button class="gcd${on ? ' on' : ''}" data-gs="${esc(z ? g.n : '')}" aria-pressed="${on}">${gIc(g)}<span class="gr"><b data-gt="${esc(g.n)}">${esc(gn(g))}</b><small>${sub}</small><small>레벨 ${gLv(g)}, 보조 젬 ${L.length}개${e.length ? `, ${e.join(', ')}` : ''}</small></span>${a ? tri(a.lv) : ''}</button>`; };
  const KN = { atk: '공격 스킬', bow: '공격 스킬', mark: '저주·징표', spell: '주문 스킬', cry: '함성', mini: '소환 스킬', def: '방어 스킬', move: '이동 스킬', buff: '버프·기타 스킬' }, OD = ['atk', 'bow', 'spell', 'mini', 'def', 'move', 'cry', 'mark', 'buff'], sup = z => [...(z.sup || []), ...(z.lin || [])], s = r.S, over = s.spent > s.tot, sa = advOf('spi')[0];
  const cat = (k, t, n, h) => `<details class="gct" data-gct="${k}"${GU.shut[k] ? '' : ' open'}><summary><b>${t}</b><small>${n}</small></summary>${h}</details>`;
  return cat('m', '주력 스킬', '', card(r.P.g, null, `${ek(r.P.mainEl)}, ${KN[gKind(r.P.g)]}`, r.U.main)) +
    cat('s', '보조 스킬', `${r.F.length}개`, [...r.F].sort((a, b) => OD.indexOf(gKind(a.g)) - OD.indexOf(gKind(b.g))).map(z => card(z.g, z, E.isMain(z.g) ? `${ek(elOf(z.g))}, ${KN[gKind(z.g)]}` : KN[gKind(z.g)], sup(z))).join('') || '<p class="dim">아직 없어요.</p>') +
    cat('p', '정신력 스킬', `${sa ? tri(sa.lv) + ' ' : ''}<span class="${over ? 'dn' : ''}">정신력 ${s.spent}/${s.tot}</span>`, spBar() + (s.use.map(z => card(z.g, z, `점유 ${z.c}, 켜 둠`, sup(z))).join('') || '<p class="dim">켜 둔 스킬이 없어요.</p>') + '<button class="btn gadd" data-gsp="1">정신력 스킬 추가</button>') +
    `<button class="btn gadd" data-gtab="skill">스킬 추가</button>`;
}
const gLv = g => { const me = IM && IM.act.get(g.n); return me && me.lv || (g === r.P.g && X ? X.a.glv : Math.max(1, K.GL.filter(x => x <= S.lv).length)); };

function gMid(c) {
  const g = c.g, z = c.z, x = z ? WS && WS.c.g === g ? WS.x : null : hX(), bg = z && X ? X.gain(s => s.n === '버프' && s.id === g.n) : null, bv = bg ? Math.max(...bg) : 0;
  const big = x ? `<b>${fm(x.a.dps)}</b><small>${z ? '세트 2 DPS' : '현재 DPS'}</small>` : bv > .005 ? `<b class="up">${spc(bv)}</b><small>${esc(gn(r.P.g))} DPS${bg[0] < bg[1] * .3 ? ', 조건부' : ''}</small>` : '';
  const own = !z ? 0 : g.sp > 0 ? 1 : 0, s1 = z ? AV.synSk(g, r, SYN.near) : [], why0 = z && why(z.k, g) || '', head = `<section class="gbx ghd"><div class="ghr">${gIc(g).replace('gic', 'gic xl')}<div class="gr"><h2>${gl(g)}</h2><p class="dim">레벨 ${gLv(g)}, ${z ? own ? `정신력 스킬, ${spc3(z)}` : '보조 스킬' : `주력 스킬, ${r.S.main ? `${r.S.main.n}마리 소환, ` : ''}${ek(r.P.mainEl)}, ${wn(r.P.weapon)}`}</p><div class="gts">${tagH(g)}${gSyn(s1)}${WS ? `<span class="gtg">${['', RM(1), RM(2), '세트 1·2 둘 다'][ZZ.setOf(g, r, WS, S.ws)]}</span>` : ''}${(S.ak || []).includes(g.n) ? '<span class="gtg">직접 추가</span>' : ''}</div></div><div class="gdp">${big}</div></div><div class="ghf"><p class="dim">${why0 ? `${why0}. ` : ''}${skc(g)}</p>${z ? `<button class="btn" data-kd="${esc(g.n)}">스킬 빼기</button>` : ''}</div></section>`;
  // 추천 빌드는 레벨 구간마다 꽂을 젬을 보여 준다
  let R = null, cur = 0, Q = null; if (!z && !IM) { Q = K.stages(r).rows; const n = Q.length; cur = stg >= 0 && stg < n ? stg : Math.max(0, Q.findIndex(x => S.lv >= x.lv && S.lv <= x.to)); if (cur < n - 1) R = Q[cur]; }
  const L = R ? R.g.map(q => ({ s: q.s, ch: q.ch })) : c.L, pm = new Map(r.U.main.map(q => [q.s.n, q])), ro = !!R, left = ro ? 0 : z ? c.L.length < 5 ? 1 : 0 : Math.max(0, c.max - c.L.length);
  const slot = (q, i) => { const s = q.s, y = AV.synOf(s, r, SYN.near, z ? g : undefined), a = !z && advKey('gem', s.n), gv = !z && X && pm.has(s.n) ? X.gain(k => k.n === '보조 젬' && k.id === s.n) : null, v = gv ? Math.max(...gv) > .005 ? Math.max(...gv) : Math.min(...gv) : null, on = GU.slot === i && !ro;
    return `<li class="gsl${on ? ' on' : ''}${GU.pend ? ' pk' : ''}"${ro ? '' : ` data-gsl="${i}"`}><span class="gno">${i + 1}</span>${sIc(s)}<div class="gr"><b>${gl(s)}${a ? ' ' + tri(a.lv) : ''}</b><div class="gts">${unc(s)}${spx(s)}${tagH(s)}${gSyn(y)}${q.ch && cur ? `<span class="gtg y">${q.ch === 1 ? '새로' : '교체'}</span>` : ''}</div></div>${v === null ? '' : `<div class="gdv">${dpsH(v)}${gv[0] < gv[1] * .3 && v > .005 ? '<small class="dim">조건부</small>' : ''}</div>`}${ro ? '' : GU.pend ? `<button class="btn on" data-gpk="${i}">여기로</button>` : `<div class="gsb"><button data-gmv="${i},-1" aria-label="${esc(gn(s))} 위로"${i ? '' : ' disabled'}>▲</button><button data-gmv="${i},1" aria-label="${esc(gn(s))} 아래로"${i < L.length - 1 ? '' : ' disabled'}>▼</button></div><div class="gsa"><button class="lk" data-gsw="${i}" aria-pressed="${on}" aria-label="${esc(gn(s))} 바꾸기">${on ? '취소' : '바꾸기'}</button><button class="lk" data-gx="${i}" aria-label="${esc(gn(s))} 빼기">빼기</button></div>`}</li>`; };
  const ps = GU.pend && D.P.find(s => s.n === GU.pend), stages = Q ? `<div class="row gst" role="group" aria-label="레벨 구간">${Q.map((x, i) => `<button class="lk${i === cur ? ' on' : ''}" data-st="${i}" aria-pressed="${i === cur}">${x.to >= 100 ? `${x.lv}+` : `${x.lv}~${x.to}`}</button>`).join('')}</div><p class="dim">보조 소켓 ${Q[cur].n}칸 (${ORB[Q[cur].n]}). 위에서부터 먼저 꽂으세요.${ro ? ' 젬을 바꾸려면 마지막 구간을 누르세요.' : ''}</p>` : '';
  const recs = left && !z && !GU.pend && gRecL(c).length;
  return `${z && !own ? '' : advBox('gem', w => w.m[0] !== 'few' && (!z || w.t === 'spi'))}${head}<section class="gbx"><div class="row gbh"><h3 class="gr">장착 보조 젬 <small class="dim">${L.length}${z || ro ? '개' : `/${c.max}칸`}</small></h3>${recs ? '<button class="btn" data-gfill="1">추천 젬으로 채우기</button>' : ''}${z && S.gs?.[g.n] ? `<button class="btn" data-gr="${esc(g.n)}">원래대로</button>` : ''}${IM && HS.length ? '<button class="btn" data-un="1">되돌리기</button>' : ''}${!z && IM ? `<label class="skl">소켓<select id="sokn">${opts([1, 2, 3, 4, 5].filter(n => n >= r.U.main.length).map(n => [n, `${n}개`]), skMax())}</select></label>` : ''}</div>
  ${stages}${ps ? `<div class="gpn" role="status"><span>${sIc(ps)}<b>${esc(gn(ps))}</b> 넣을 자리의 젬을 고르세요. 고른 젬은 빠져요.</span><button class="btn" data-gpx="1">취소</button></div>` : ''}<ol class="gsls">${L.map(slot).join('')}${Array.from({ length: left }, (_, i) => `<li><button class="gsl em" data-gem="1"><span class="gno">${L.length + i + 1}</span><i class="gic sp em">+</i><span class="gr"><b>빈 소켓</b><small>누르고 오른쪽에서 젬을 고르세요</small></span></button></li>`).join('')}</ol>
  ${z && !ro ? `<p class="dim gnt">${isCry(g) ? `오른쪽 DPS 숫자는 ${esc(gn(r.P.g))} DPS가 얼마나 변하는지예요.` : 'DPS는 주력 스킬만 계산해서 이 스킬의 보조 젬에는 숫자가 없어요.'}${IM ? ' 게임에서 뚫은 소켓 수에 맞춰 넣으세요.' : ''}</p>` : ''}${z?.inner?.length ? `<p class="gnt">안에 넣는 스킬: ${z.inner.map(q => gl(q.g)).join(', ')}</p>` : ''}${z ? spxs(z) : ''}</section>`;
}

function gRight(c) {
  if (GU.tab !== 'skill' && GU.f === 'spi') GU.f = '';
  const q = nzt(GU.q), sk = GU.tab === 'skill', full = c.L.length >= c.max, sw = GU.slot >= 0 && GU.slot < c.L.length, fam = s => s.f || s.n, F = new Map(c.L.filter((_, i) => !(sw && i === GU.slot)).map(z => [fam(z.s), z.s])), tags = z => tagL(z).concat(gTags(z).map(k => (FLT().find(f => f[0] === k) || [])[1])).join(' '), hit = z => !q || nzt(`${z.k || ''} ${z.n} ${tags(z)}`).includes(q), sy = z => sk ? AV.synSk(z, r, SYN.near) : AV.synOf(z, r, SYN.near, c.z ? c.g : undefined), ft = (z, f) => !f || (f === 'spi' ? z.sp > 0 : f === 'syn' ? sy(z).length > 0 : gTags(z).includes(f));
  let A = [], B = [], SA = [], no = [], h = '', sum = '';
  if (sk) { const have = new Set([r.P.g, ...[...r.F, ...r.S.use].map(z => z.g)]); SA = r.S.add.filter(z => z.main ? !q : hit(z.g)); const sA = new Set(SA.filter(z => !z.main).map(z => z.g)); A = memo('sk', recSkL).filter(z => hit(z.g) && !sA.has(z.g)); const inA = new Set([...A.map(z => z.g), ...sA]); B = D.G.filter(g => !have.has(g) && !inA.has(g) && hit(g)).sort((a, b) => gn(a).localeCompare(gn(b), 'ko')); }
  else { A = gRecL(c).filter(z => !F.has(fam(z.s)) && hit(z.s)); if (sw) { const w = c.L[GU.slot].s; A = A.filter(z => z.s !== w); } B = D.P.filter(s => (s.L || s.T > 0) && !F.has(fam(s)) && !(sw && s === c.L[GU.slot].s) && E.fits(c.g, s) && hit(s)).sort((a, b) => gn(a).localeCompare(gn(b), 'ko')); if (q) no = D.P.filter(s => (s.L || s.T > 0) && hit(s) && (F.has(fam(s)) || !E.fits(c.g, s))).slice(0, 8); }
  const nA = A.length, nB = B.length, pool = sk ? [...A.map(z => z.g), ...SA.filter(z => !z.main).map(z => z.g), ...B] : GU.tab === 'rec' ? A.map(z => z.s) : B, cnt = f => pool.some(z => ft(z, f)), FL = FLT(); if (GU.f && !cnt(GU.f) && !q) GU.f = '';
  const sc = (s, d, y, i, dis) => `<li class="grc${dis ? ' off' : ''}">${i ? `<span class="gno">${i}</span>` : ''}${sIc(s)}<div class="gr"><b>${gl(s)}</b><p>${esc((S.lang === 'en' ? s.d : TIPS && TIPS.P[s.n]) || '') || sRole(s)}</p><div class="gts">${unc(s)}${spx(s)}${gSyn(y)}</div></div>${dis ? `<small class="dim gst0">${dis}</small>` : `<div class="grb">${dpsH(d)}<button class="btn" data-gin="${esc(s.n)}">${sw || full ? '바꾸기' : '넣기'}</button></div>`}</li>`;
  const gc = (g, d, y, i, w) => `<li class="grc">${i ? `<span class="gno">${i}</span>` : ''}${gIc(g)}<div class="gr"><b>${gl(g)}</b><p>${esc((S.lang === 'en' ? g.d : TIPS && TIPS.G[g.n]) || roleOf(g))}</p><div class="gts">${g.sp ? `<span class="uc">${w ? spc3(w) : `정신력 ${g.sp}`}</span>` : ''}${tagH(g)}${gSyn(y)}</div>${w && [...w.sup, ...w.lin].length ? `<p class="dim">보조 젬도 같이: ${[...w.sup, ...w.lin].map(q => esc(gn(q.s))).join(', ')}</p>` : ''}</div><div class="grb">${w ? `<span class="need">장비 +${w.need}</span>` : ''}${Math.abs(d || 0) >= .005 ? dpsH(d) : ''}<button class="btn" data-ka="${esc(g.n)}">추가</button></div></li>`;
  const spc4 = (z, i) => z.main ? `<li class="grc off"><span class="gno">${i + 1}</span>${gIc(z.g)}<div class="gr"><b>${esc(gn(z.g))}</b><p>${esc(z.k)}</p></div><span class="need">장비 +${z.need}</span></li>` : gc(z.g, null, sy(z.g), i + 1, z);
  const more = n => n > GU.n ? `<button class="btn gmr" data-gmr="1">${n - GU.n}개 더 보기</button>` : '';
  if (sk) { const a = A.filter(z => ft(z.g, GU.f)), sa = SA.filter(z => z.main ? !GU.f || GU.f === 'spi' : ft(z.g, GU.f)), b = B.filter(g => ft(g, GU.f)), sh = sa.length || GU.f === 'spi' && !q ? `<h4>추천 정신력 스킬</h4><p class="dim">위에서부터 차례로 켜세요. 숫자는 기본 ${r.S.budget}에 더해 필요한 누적 정신력이에요. DPS에는 넣지 않았어요.</p><ol>${sa.map(spc4).join('')}</ol>${sa.length ? '' : '<p class="dim">더 추천할 스킬이 없어요.</p>'}${spGet()}` : ''; h = `${GU.f === 'spi' ? sh : ''}${a.length ? `<h4>추천 스킬</h4><p class="dim">이 빌드와의 시너지와 DPS 변화로 고른 순서예요.</p><ol>${a.map((z, i) => gc(z.g, z.d, sy(z.g), i + 1)).join('')}</ol>` : ''}${GU.f === 'spi' ? '' : sh}${b.length ? `<h4>전체 스킬 <small class="dim">${b.length}개</small></h4><ul>${b.slice(0, GU.n).map(g => gc(g, null, sy(g), 0)).join('')}</ul>${more(b.length)}` : ''}`; if (!a.length && !b.length && !sh) h = '<p class="dim gno0">맞는 스킬이 없어요. 검색어나 필터를 바꿔 보세요.</p>'; }
  else if (GU.tab === 'rec') { const a = A.filter(z => ft(z.s, GU.f)); h = a.length ? `<p class="dim">${c.z ? `이 스킬의 효과와 ${gn(r.P.g)}${wa(gn(r.P.g))}의 시너지${isCry(c.g) ? ', DPS' : ''}로 고른 순서예요.` : `DPS, ${gn(r.P.g)}${wa(gn(r.P.g))}의 시너지를 합쳐서 고른 순서예요.${IM ? ' DPS는 평소와 조건을 다 채웠을 때를 함께 본 값이에요.' : ''}`}</p><ol>${a.map((z, i) => sc(z.s, sw ? gGain(c, z.s, GU.slot) : z.d, z.y, A.indexOf(z) + 1)).join('')}</ol>` : `<p class="dim gno0">${!c.z && IM && !ADV ? '추천 젬을 계산하고 있어요.' : q || GU.f ? '추천 젬 중에는 없어요.' : '추천하는 보조 젬은 이미 다 있어요.'}</p>${nB ? `<button class="btn gmr" data-gtab="all">전체 보조 젬에서 찾기</button>` : ''}`; }
  else { const b = B.filter(s => ft(s, GU.f)); h = `${b.length ? `<ul>${b.slice(0, GU.n).map(s => sc(s, gGain(c, s, sw ? GU.slot : -1), sy(s), 0)).join('')}</ul>${more(b.length)}` : '<p class="dim gno0">맞는 보조 젬이 없어요. 검색어나 필터를 바꿔 보세요.</p>'}${no.length ? `<h4>지금은 못 넣는 젬</h4><ul>${no.map(s => sc(s, null, [], 0, F.get(fam(s)) === s ? '장착 중' : F.has(fam(s)) ? '같은 계열 장착 중' : '이 스킬에 안 맞음')).join('')}</ul>` : ''}`; }
  sum = sk ? '빌드에 넣을 스킬을 고르세요.' : sw ? `<b>${esc(gn(c.g))}</b> ${GU.slot + 1}번 <b>${esc(gn(c.L[GU.slot].s))}</b> 자리에 넣을 젬을 고르세요.` : full ? `<b>${esc(gn(c.g))}</b> 소켓이 다 찼어요. 바꾸기를 누르고 뺄 젬을 고르세요.` : c.z ? `<b>${esc(gn(c.g))}</b>에 넣어요.` : `<b>${esc(gn(c.g))}</b>에 넣어요. 빈 소켓 ${c.max - c.L.length}개.`;
  $('gtb').innerHTML = [['rec', '추천 보조 젬', nA], ['all', '전체 보조 젬', nB], ['skill', '스킬 추가', 0]].map(([k, t, n]) => `<button role="tab" data-gtab="${k}" aria-selected="${GU.tab === k}">${t}${!sk && k !== 'skill' ? ` <small>${n}</small>` : ''}</button>`).join('');
  $('gfl').innerHTML = FL.map(([k, t]) => `<button data-gf="${k}" class="${GU.f === k ? 'on' : ''}" aria-pressed="${GU.f === k}"${!k || GU.f === k || cnt(k) ? '' : ' disabled'}>${t}</button>`).join('');
  $('gtg').innerHTML = `<span>${sum}</span>${sw ? '<button class="lk" data-gpx="1">취소</button>' : ''}`; $('gls').innerHTML = h;
}

const gKey = a => { if (!a || !$('t-gem').contains(a)) return ''; if (a.id) return '#' + a.id; const d = [...a.attributes].find(x => x.name.startsWith('data-')); return d ? `[${d.name}="${CSS.escape(d.value)}"]` : ''; };
function gems() {
  const t = $('t-gem'); if (!r || S.nw || S.tab !== 'gem') return;
  if (!$('gL')) t.innerHTML = `<aside id="gL" aria-label="장착 스킬"></aside><div id="gC"></div><aside id="gR" aria-label="보조 젬과 스킬 찾기"><div class="grh"><input type="search" id="gq" placeholder="보조 젬, 스킬, 태그 검색" aria-label="보조 젬, 스킬, 태그 검색" autocomplete="off"><div id="gtb" role="tablist"></div><div id="gfl" role="group" aria-label="속성 필터"></div><div id="gtg" role="status"></div></div><div id="gls"></div></aside>`;
  const f = gKey(document.activeElement), P = ['gL', 'gC', 'gls'].map(i => [i, $(i).scrollTop]), c0 = GU.sel, c = gCur(); if (c0 !== GU.sel || GU.slot >= c.L.length) { GU.slot = -1; GU.pend = ''; }
  $('gL').innerHTML = gLeft(c); $('gC').innerHTML = gMid(c); gRight(c); for (const [i, y] of P) $(i).scrollTop = y;
  if (f && f !== '#gq') { const a = t.querySelector(f); if (a && !a.disabled) a.focus({ preventScroll: true }); else { const b = $('gC').querySelector('h2 a'); b?.focus({ preventScroll: true }); } }
}
$('t-gem').addEventListener('toggle', e => { const k = e.target.dataset?.gct; if (k) GU.shut[k] = !e.target.open; }, true);
$('t-gem').addEventListener('input', e => { if (e.target.id !== 'gq') return; GU.q = e.target.value.trim(); GU.n = 30; $('gls').scrollTop = 0; gRight(gCur()); });
$('t-gem').addEventListener('click', e => {
  const b = e.target.closest('button,a,select,summary,input'), t = b || e.target.closest('.grc,[data-gsl]'); if (!t || t.disabled) return;
  if (!b) { if (t.dataset.gsl !== undefined) t.querySelector('[data-gpk],[data-gsw]')?.click(); else t.querySelector('[data-gin],[data-ka]')?.click(); return; }
  const d = t.dataset, c = gCur(), N = c.L.map(q => q.s.n), top = () => { GU.n = 30; $('gls').scrollTop = 0; };
  if (d.gs !== undefined) { GU.sel = d.gs; GU.slot = -1; GU.pend = ''; if (GU.tab === 'skill') GU.tab = 'rec'; top(); $('gC').scrollTop = 0; gems(); }
  else if (d.gtab) { GU.tab = d.gtab; GU.pend = ''; if (d.gtab === 'skill') GU.slot = -1; top(); gems(); $('gtb').querySelector('[aria-selected=true]').focus({ preventScroll: true }); if (innerWidth <= 1180) $('gR').scrollIntoView({ block: 'start' }); }
  else if (d.gsp) { GU.tab = 'skill'; GU.f = 'spi'; GU.slot = -1; GU.pend = ''; GU.q = $('gq').value = ''; top(); gems(); $('gtb').querySelector('[aria-selected=true]').focus({ preventScroll: true }); if (innerWidth <= 1180) $('gR').scrollIntoView({ block: 'start' }); }
  else if (d.gf !== undefined) { GU.f = d.gf; top(); gRight(c); $('gfl').querySelector(`[data-gf="${d.gf}"]`).focus({ preventScroll: true }); }
  else if (d.gmr) { GU.n += 60; gRight(c); }
  else if (d.st !== undefined) { stg = +d.st; GU.slot = -1; GU.pend = ''; gems(); }
  else if (d.gsw !== undefined) { GU.slot = GU.slot === +d.gsw ? -1 : +d.gsw; if (GU.tab === 'skill') GU.tab = 'rec'; top(); gems(); }
  else if (d.gem) { GU.slot = -1; if (GU.tab === 'skill') GU.tab = 'rec'; gems(); $('gR').classList.remove('hi'); void $('gR').offsetWidth; $('gR').classList.add('hi'); $('gq').focus(); }
  else if (d.gpx) { GU.pend = ''; GU.slot = -1; gems(); }
  else if (d.gx !== undefined) { if (GU.tab === 'skill') GU.tab = 'rec'; gPut(c, N.filter((_, i) => i !== +d.gx)); }
  else if (d.gpk !== undefined) gPut(c, N.map((n, i) => i === +d.gpk ? GU.pend : n));
  else if (d.gmv) { const [i, k] = d.gmv.split(',').map(Number); [N[i], N[i + k]] = [N[i + k], N[i]]; gPut(c, N); $('gC').querySelector(`[data-gmv="${i + k},${k}"]:not(:disabled)`)?.focus({ preventScroll: true }); }
  else if (d.gin) { if (!c.z && !IM) stg = K.stages(r).rows.length - 1; if (GU.slot >= 0) gPut(c, N.map((n, i) => i === GU.slot ? d.gin : n)); else if (c.L.length < c.max) gPut(c, [...N, d.gin]); else { GU.pend = d.gin; gems(); $('gC').querySelector('.gpn')?.scrollIntoView({ block: 'nearest' }); $('gC').querySelector('[data-gpk]')?.focus({ preventScroll: true }); } }
  else if (d.gfill) { const F = new Set(c.L.map(q => q.s.f || q.s.n)), A = []; for (const z of gRecL(c)) { const f = z.s.f || z.s.n; if (F.has(f) || N.length + A.length >= c.max) continue; F.add(f); A.push(z.s.n); } gPut(c, [...N, ...A]); }
  else if (d.ka) GU.sel = d.ka;
  else if (d.kd) GU.sel = '';
}, true);
