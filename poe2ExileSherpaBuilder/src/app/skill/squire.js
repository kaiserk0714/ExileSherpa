// ---- 종자(나이트 '존경받는 스승'): 장비 6칸, 젬 5칸, 능력치, 추정 DPS. 수치는 D.SQ(PoB에서 뽑음)
// S.sq = { g: { 칸: { u: 고유 이름 } | { b: 베이스, x: [[옵션 줄]] } }, gems: [젬 이름], m: 주 공격 }
const SQS = [
    ['w1', 'Weapon 1', '주 무기'],
    ['w2', 'Weapon 2', '보조 무기'],
    ['hm', 'Helmet', '투구'],
    ['bd', 'Body Armour', '갑옷'],
    ['gl', 'Gloves', '장갑'],
    ['bt', 'Boots', '장화']
  ],
  SQ = { k: 'w1', t: 'u', q: '', sel: 0, pc: 1 };
// 직접 고르거나 불러온 젬(S.sq)이 없으면 엔진이 짠 구성(Companion.plan)을 쓴다. 불러온 빌드와 가이드에는 넣지 않는다
const sqAuto = () => {
  const p = S.sq || IM || GM || sqWhy() ? null : Companion.plan({ D, E, K, M: MECH }, r);
  return p && { gems: [...p.skills, ...p.sups], m: p.main };
};
const sq = () => ({ g: {}, gems: [], ...(S.sq || sqAuto() || {}) }),
  sqSlot = n => (n === '보조 무기' ? T(n, 'Off hand') : n);
const sqWhy = () =>
  S.asc !== 'Knight'
    ? '나이트 전직만 종자를 쓸 수 있어요'
    : !r.A.order.includes(D.SQ.node)
      ? "'존경받는 스승'을 찍으면 쓸 수 있어요"
      : '';
const sqSkill = n => D.G.find(g => g.n === n),
  sqSup = n => D.P.find(s => s.n === n),
  sqWarcry = g => g.st.includes('Warcry'),
  sqMark = g => g.st.includes('Mark'),
  sqAtk = g => g.ty === 'Attack' && g.st.includes('Melee') && !sqWarcry(g) && !/Talisman/.test(g.w || ''),
  sqCan = g => !g.par && (sqAtk(g) || sqWarcry(g) || sqMark(g));
// 무기 종류 키("Two Hand Mace|")로 근접 무기, 양손 무기를 가린다
const sqMelee = k => !!WKC[k] && /Mace|Sword|Axe|Spear|Warstaff|Dagger|Claw|Flail/.test(k),
  sqTwo = k => /Two Hand|Warstaff/.test(k);
const sqUni = z => z && z.u && D.U.find(u => u.n === z.u && !u.alt),
  sqUKey = u => `${u.ty}|${u.su || ''}`,
  sqKey = z => (z ? (z.u ? (sqUni(z) ? sqUKey(sqUni(z)) : '') : KOI?.B[z.b]?.[1] || '') : ''),
  sqLines = z => {
    if (!z) return [];
    const u = sqUni(z);
    return u ? u.m.map(i => D.S[i][0]) : [...baseImp(D, z.b).map(midl), ...(z.x || []).flat()];
  };
const sqName = z => {
  const u = sqUni(z);
  return u ? gn(u) : z ? T(KOI?.B[z.b]?.[0], z.b) : '';
};
// 내 패시브, 전직, 장비에서 동료와 소환수에게 걸리는 줄을 종자 것으로 바꾼다
function sqAlly() {
  const L = [];
  for (const i of nodes) for (const s of E.N.get(i).s) L.push(D.S[s][0]);
  for (const i of r.A.order) for (const s of E.AN[S.asc].get(i)?.s || []) L.push(D.S[s][0]);
  for (const s of r.E) {
    const u = WU[s.id],
      im = imOf(s, u);
    L.push(...(im ? im.lines : u ? u.m.map(i => D.S[i][0]) : s.mods.map(m => m[0])));
  }
  const re = /^(?:Minions|Companions|Allies in your Presence) (?:have |has |deal |gain )?/i;
  return L.filter(l => re.test(l)).map(l => l.replace(re, '').replace(/^(\S+ to \S+) added Attack (\w+) Damage$/i, 'Adds $1 $2 Damage'));
}
// 능력치: 소환 젬 레벨 값 + 퀄리티 + 넣은 젬마다(단일 능력치 젬은 2배) + 장비
function sqStat(z = sq()) {
  const Q = D.SQ,
    lv = Math.max(1, S.lv - Q.lvOff),
    glv = Math.min(Q.maxLv, Math.max(1, Q.lv.filter(x => x[0] <= S.lv).length)),
    a = [0, 1, 2].map(() => Q.lv[glv - 1][1] + (S.lv >= 65 ? 20 : 0));
  for (const n of z.gems) {
    const g = sqSkill(n),
      s = sqSup(n);
    if (g) {
      const used = g.r.filter(Boolean).length;
      g.r.forEach((v, i) => v && (a[i] += used === 1 ? Q.per * 2 : Q.per));
    } else if (s && s.c >= 1 && s.c <= 3) a[s.c - 1] += Q.per * 2;
  }
  const res = [Q.res, Q.res, Q.res];
  for (const [k] of SQS)
    for (const l of sqLines(z.g[k])) {
      const t = midl(l);
      let m;
      if ((m = t.match(/^\+(\d+) to (Strength|Dexterity|Intelligence|all Attributes)$/i)))
        [0, 1, 2].forEach(i => (/all/i.test(m[2]) || 'SDI'[i] === m[2][0].toUpperCase()) && (a[i] += +m[1]));
      if ((m = t.match(/^\+(\d+)% to (Fire|Cold|Lightning|all Elemental) Resistances?$/i)))
        [0, 1, 2].forEach(i => (/all/i.test(m[2]) || 'FCL'[i] === m[2][0].toUpperCase()) && (res[i] += +m[1]));
    }
  if (nodes.some(i => E.N.get(i).n === 'Sturdy Ally')) a[0] += Math.round(r.at3?.str || 0);
  return { lv, a, res };
}
// 종자 DPS. 공격 계산식에 종자의 장비와 젬만 넣고, 내 패시브는 동료용 줄만 쓴다
function sqCalc(z = sq()) {
  const skills = z.gems.map(sqSkill).filter(g => g && sqCan(g)),
    atk = skills.filter(sqAtk),
    g = atk.find(g => g.n === z.m) || atk[0];
  if (!g) return { no: '종자 젬에 근접 공격 스킬을 넣으면 계산돼요' };
  const w = z.g.w1,
    key = sqKey(w);
  if (!key) return { no: '주 무기를 끼우면 계산돼요' };
  const kind = WKC[key];
  if (!E.weaponsFor(g, 'Duelist', S.asc).includes(kind)) return { no: '주 공격 스킬을 이 무기로는 못 써요', g };
  const dual = !sqTwo(key) && !!sqKey(z.g.w2),
    o = { ...r.o, lv: Math.max(1, r.o.lv - D.SQ.lvOff), main: D.G.indexOf(g), weapon: kind, im: { du: dual, sh: false } },
    P = E.profile(o),
    uni = {},
    slots = [];
  for (const [k, id, name] of SQS) {
    const it = z.g[k];
    if (!it || (k === 'w2' && !dual)) continue;
    const u = sqUni(it),
      b = u ? u.b : it.b;
    if (u) uni[id] = u;
    slots.push({
      id,
      name,
      key: sqKey(it),
      base: [b, KOI?.B[b]?.[0] || b],
      mods: u ? [] : (it.x || []).flat().map(l => [l, l]),
      uni: []
    });
  }
  const at = sqStat(z),
    ally = sqAlly(),
    q = {
      ...r,
      o,
      P,
      E: slots,
      J: [],
      fx: [],
      bl: ally.length ? ally : null,
      U: { main: z.gems.map(sqSup).filter(s => s && !s.L && E.fits(g, s)).map(s => ({ s, v: 0, pct: 0 })), alt: [], lin: [] },
      S: { ...r.S, use: [] },
      F: skills.filter(x => x !== g && !sqAtk(x)).map(x => ({ g: x, sup: [], lin: [] })),
      A: { order: [], pick: () => null, hide: [] },
      at3: { str: at.a[0], dex: at.a[1], int: at.a[2], life: 0, mana: 0 },
      IM: null,
      pk: null,
      cry: null,
      gl: 0,
      nch: 0
    };
  const x = K.calc(q, { boss: S.boss, q: S.q, uni }, []);
  if (!x) return { no: '이 스킬은 아직 계산하지 못해요', g };
  const m = 1 + (D.SQ.dm / 100) * skills.length;
  return { g, a: x.a.dps * m, b: x.b.dps * m };
}
// ---- 장비 창
const SD = document.createElement('dialog');
SD.className = 'dl sqd';
SD.setAttribute('aria-label', '종자 장비');
const SC9 = document.createElement('dialog');
SC9.className = 'dl sqd';
SC9.setAttribute('aria-label', '종자 DPS 기여도');
document.body.append(SD, SC9);
const sqDps = x =>
  x.no
    ? `<b>종자 DPS</b><b class="sqn">-</b><small>${x.no}</small>`
    : `<b>종자 DPS</b><b class="sqn">검증 중</b><small>${esc(gn(x.g))} 기준. 값이 맞는지 확인하고 있어요.</small>`;
const sqHead = (t, a) =>
  `<div class="sqh"><h2>${t}</h2><button type="button" class="btn" data-sqx="1" aria-label="닫기"${a || ''}>✕</button></div>`;
function sqSet(f) {
  const z = sq();
  z.g = { ...z.g };
  z.gems = [...z.gems];
  f(z);
  S.sq = z;
  save();
  if (SD.open) sqDraw();
  if (S.tab === 'gem') gems();
}
const sqUList = k => {
  const nz = t => t.toLowerCase().replace(/\s/g, ''),
    q = nz(SQ.q),
    name = SQS.find(z => z[0] === k)[1];
  return D.U.filter(
    u =>
      !u.alt &&
      lvOk(u.l) &&
      (k[0] === 'w' ? sqMelee(sqUKey(u)) && (k === 'w1' || !sqTwo(sqUKey(u))) : u.ty === name) &&
      (!q || nz(`${u.k || ''} ${u.n} ${u.m.map(i => D.S[i].join(' ')).join(' ')}`).includes(q))
  );
};
const sqBases = k => {
  const name = SQS.find(z => z[0] === k)[1],
    L = [];
  for (const n in KOI.B) {
    const t = KOI.B[n][1];
    if (!AF.B[n] || RFX.test(n) || !/[가-힣]/.test(KOI.B[n][0]) || KOI.B[n][2] > S.lv - D.SQ.lvOff) continue;
    if (k[0] === 'w' ? sqMelee(t) && (k === 'w1' || !sqTwo(t)) && D.WB[n] : t.split('|')[0] === name) L.push(n);
  }
  return L.sort((a, b) => KOI.B[b][2] - KOI.B[a][2]);
};
// 옵션 목록: 종자 레벨에서 붙는 가장 높은 단계
const sqAffs = b =>
  affs(b)
    .map(a => {
      const t = a.t.filter(t => t[0] <= S.lv - D.SQ.lvOff).pop();
      return t && { p: a.p, x: t[1].map(midl) };
    })
    .filter(Boolean);
function sqEdit(z) {
  const k = SQ.k,
    nm = SQS.find(x => x[0] === k)[2],
    it = z.g[k],
    off = k === 'w2' && sqTwo(sqKey(z.g.w1));
  if (off) return `<h3>[ ${sqSlot(nm)} ]</h3><p class="dim">양손 무기를 들면 보조 무기를 못 껴요.</p>`;
  const cur = it
    ? `<div class="sqc"><b class="${it.u ? 'nl u' : ''}">${esc(sqName(it))}</b><button type="button" class="btn" data-sqr="1">빼기</button></div><ul class="sqm">${(it.u
        ? sqLines(it).map(l => [l])
        : it.x || []
      )
        .map(
          (l, i) =>
            `<li><span>${l.map(x => esc(koL(x))).join('<br>')}</span>${it.u ? '' : `<button type="button" class="btn" data-sqd="${i}" aria-label="빼기">✕</button>`}</li>`
        )
        .join('')}</ul>`
    : '<p class="dim">비어 있음</p>';
  const seg = `<div class="seg">${[
    ['u', '고유'],
    ['r', '희귀']
  ]
    .map(([v, t]) => `<button type="button" data-sqt="${v}" class="${SQ.t === v ? 'on' : ''}">${t}</button>`)
    .join('')}</div>`;
  let body;
  if (SQ.t === 'u')
    body = `<input type="search" data-sqq="1" value="${esc(SQ.q)}" placeholder="고유·효과 검색" aria-label="고유·효과 검색" autocomplete="off"><div class="sql">${sqUList(
      k
    )
      .map(
        u =>
          `<button type="button" class="sqo" data-squ="${esc(u.n)}"><b class="nl u">${esc(gn(u))}</b><small>${u.m.map(i => esc(jrg(T(D.S[i][1], D.S[i][0])))).join('<br>')}</small></button>`
      )
      .join('')}</div>`;
  else {
    const B = sqBases(k),
      b = it && !it.u ? it.b : '';
    body = `<label>베이스 <select data-sqb="1"><option value="">고르기</option>${B.map(n => `<option value="${esc(n)}"${n === b ? ' selected' : ''}>${esc(T(KOI.B[n][0], n))}</option>`).join('')}</select></label>`;
    if (b) {
      const A = sqAffs(b),
        have = (it.x || []).map(l => l.map(tkey).join()),
        nOf = p => A.filter(a => a.p === p && have.includes(a.x.map(tkey).join())).length;
      body += `<label>옵션 추가 <select data-sqa="1"><option value="">고르기</option>${[
        [true, '접두'],
        [false, '접미']
      ]
        .map(
          ([p, t]) =>
            `<optgroup label="${t} ${nOf(p)}/3">${A.map((a, i) => [a, i])
              .filter(([a]) => a.p === p && !have.includes(a.x.map(tkey).join()))
              .map(([a, i]) => `<option value="${i}"${nOf(p) >= 3 ? ' disabled' : ''}>${esc(a.x.map(koL).join(' / '))}</option>`)
              .join('')}</optgroup>`
        )
        .join('')}</select></label><p class="dim">수치는 종자 레벨에서 붙는 가장 높은 단계의 가운데 값이에요.</p>`;
    }
  }
  return `<h3>[ ${sqSlot(nm)} ]</h3>${cur}${seg}${body}`;
}
function sqDraw() {
  const z = sq(),
    st = sqStat(z),
    y = SD.querySelector('.sql')?.scrollTop,
    two = sqTwo(sqKey(z.g.w1)),
    row = (a, b) => `<div><span>${a}</span><b>${b}</b></div>`;
  SD.innerHTML = `${sqHead('종자 장비')}<div class="sqp">${sqDps(sqCalc(z))}</div><div class="sqg"><section class="sqs"><h3>종자 능력치</h3>${row('레벨', st.lv)}${row('힘', st.a[0])}${row('민첩', st.a[1])}${row('지능', st.a[2])}${row('화염 저항', `${st.res[0]}%`)}${row('냉기 저항', `${st.res[1]}%`)}${row('번개 저항', `${st.res[2]}%`)}${row('받는 피해', `${D.SQ.taken}% 감폭`)}</section><section class="sqe">${SQS.map(([k, , n]) => `<button type="button" class="sq-${k}${SQ.k === k ? ' on' : ''}" data-sqk="${k}"><small>${sqSlot(n)}</small>${k === 'w2' && two ? '양손 무기' : esc(sqName(z.g[k])) || '비어 있음'}</button>`).join('')}<p class="dim">목걸이, 반지, 허리띠, 주얼 칸은 없어요</p></section><section class="sqi">${sqEdit(z)}</section></div><div class="sqf"><small class="dim">장비가 주는 스킬은 종자가 쓰지 못해요.</small><button type="button" class="btn on" data-sqx="1">닫기</button></div>`;
  if (y) SD.querySelector('.sql') && (SD.querySelector('.sql').scrollTop = y);
}
async function sqOpen() {
  await loadAF();
  await loadKO();
  sqDraw();
  if (!SD.open) SD.showModal();
}
// 기여도: 하나씩 빼고 다시 계산한다
function sqConDraw() {
  const z = sq(),
    x = sqCalc(z),
    val = y =>
      x.no || y === null ? '-' : SQ.pc ? `${y.no ? '전부' : `${((x.a / y.a - 1) * 100).toFixed(1)}%`}` : fm(x.a - (y.no ? 0 : y.a)),
    col = (t, L) =>
      `<section><h3>${t}</h3>${L.map(([n, y]) => `<div><span>${n}</span><b>${val(y)}</b></div>`).join('') || '<p class="dim">없어요.</p>'}</section>`;
  const G = z.gems.map((n, i) => [
      esc(gn(sqSkill(n) || sqSup(n) || { n })),
      sqCalc({ ...z, gems: z.gems.filter((_, j) => j !== i) })
    ]),
    I = SQS.filter(([k]) => z.g[k]).map(([k, , n]) => {
      const g = { ...z.g };
      delete g[k];
      return [`${sqSlot(n)} <small>${esc(sqName(z.g[k]))}</small>`, sqCalc({ ...z, g })];
    });
  SC9.innerHTML = `${sqHead('종자 DPS 기여도')}<div class="sqp"><p><b>${SQ.pc ? '그 항목 덕분에 오른 비율이에요.' : '그 항목을 빼면 줄어드는 DPS예요.'}</b> <span class="dim">추정값, PoB와 대조 안 됨.</span></p><span class="gr"></span><div class="seg">${[
    [1, '% 증가'],
    [0, '개별 DPS']
  ]
    .map(([v, t]) => `<button type="button" data-sqpc="${v}" class="${SQ.pc === v ? 'on' : ''}">${t}</button>`)
    .join('')}</div></div><div class="sqg2">${col('종자 젬', G)}${col('종자 장비', I)}</div><div class="sqf"><span></span><button type="button" class="btn on" data-sqx="1">닫기</button></div>`;
}
for (const d of [SD, SC9])
  d.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const v = b.dataset;
    if (v.sqx) {
      d.close();
      if (S.tab === 'gem') gems();
    } else if (v.sqk) {
      SQ.k = v.sqk;
      SQ.q = '';
      const it = sq().g[SQ.k];
      SQ.t = it && !it.u ? 'r' : 'u';
      sqDraw();
    } else if (v.sqt) {
      SQ.t = v.sqt;
      sqDraw();
    } else if (v.squ)
      sqSet(z => {
        z.g[SQ.k] = { u: v.squ };
        if (SQ.k === 'w1' && sqTwo(sqKey(z.g.w1))) delete z.g.w2;
      });
    else if (v.sqr) sqSet(z => delete z.g[SQ.k]);
    else if (v.sqd !== undefined) sqSet(z => (z.g[SQ.k] = { ...z.g[SQ.k], x: z.g[SQ.k].x.filter((_, i) => i !== +v.sqd) }));
    else if (v.sqpc !== undefined) {
      SQ.pc = +v.sqpc;
      sqConDraw();
    }
  });
SD.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.sqb && t.value)
    sqSet(z => {
      z.g[SQ.k] = { b: t.value, x: [] };
      if (SQ.k === 'w1' && sqTwo(sqKey(z.g.w1))) delete z.g.w2;
    });
  else if (t.dataset.sqa && t.value !== '')
    sqSet(z => {
      const it = z.g[SQ.k];
      z.g[SQ.k] = { ...it, x: [...(it.x || []), sqAffs(it.b)[+t.value].x] };
    });
});
SD.addEventListener('input', e => {
  if (!e.target.dataset.sqq) return;
  SQ.q = e.target.value;
  sqDraw();
  const i = SD.querySelector('[data-sqq]');
  i.focus();
  i.setSelectionRange(i.value.length, i.value.length);
});
// ---- 스킬 화면: 왼쪽 '종자' 묶음과 가운데 젬 5칸
function sqCard() {
  const z = sq();
  return `<details class="gct" open><summary><b>종자</b><small></small></summary><button class="gcd${GU.sq ? ' on' : ''}" data-sqs="1"><span class="gr"><b>종자 소환</b><small>나이트 전직 스킬</small><small>레벨 ${S.lv - D.SQ.lvOff}, 종자 젬 ${z.gems.length}/${D.SQ.sockets}</small></span></button></details>`;
}
function sqPanel() {
  const z = sq(),
    have = new Set(z.gems),
    skills = D.G.filter(g => sqCan(g) && !have.has(g.n) && (GM || gemLv(g) <= S.lv)),
    main = z.gems.map(sqSkill).filter(g => g && sqAtk(g)),
    sups = D.P.filter(s => !s.L && s.T > 0 && !have.has(s.n) && main.some(g => E.fits(g, s))),
    opt = (t, L) =>
      L.length
        ? `<optgroup label="${t}">${L.map(g => `<option value="${esc(g.n)}">${esc(gn(g))}</option>`)
            .sort()
            .join('')}</optgroup>`
        : '';
  const cur = main.find(g => g.n === z.m) || main[0];
  const rows = Array.from({ length: D.SQ.sockets }, (_, i) => {
    const n = z.gems[i];
    if (n) {
      const g = sqSkill(n),
        kind = !g ? '보조' : sqWarcry(g) ? '함성' : sqMark(g) ? '징표' : '공격';
      return `<li><span class="dim">${i + 1}</span><b>${esc(gn(g || sqSup(n) || { n }))} <small>${kind}</small></b>${g && sqAtk(g) && main.length > 1 ? `<button type="button" class="btn${g === cur ? ' on' : ''}" data-sqm="${esc(n)}">주 공격</button>` : ''}<button type="button" class="btn" data-sqg="${i}" aria-label="빼기">✕</button></li>`;
    }
    return i === z.gems.length
      ? `<li><span class="dim">${i + 1}</span><select data-sqn="1" aria-label="젬 넣기"><option value="">+ 젬 넣기</option>${opt('스킬젬', skills)}${opt('보조젬', sups)}</select></li>`
      : `<li class="dim"><span>${i + 1}</span>빈 칸</li>`;
  }).join('');
  return `<section class="gbx"><div class="row gbh"><h2 class="gr">종자 소환</h2><button type="button" class="btn on" data-sqo="1">종자 장비 열기</button></div></section><section class="gbx"><h3>종자 젬 ${z.gems.length}/${D.SQ.sockets}</h3><ul class="sqj">${rows}</ul><p class="dim">스킬과 보조 젬이 다섯 칸을 함께 써요. 근접 공격, 함성, 징표만 돼요.</p></section>`;
}
{
  const l0 = gLeft;
  gLeft = function () {
    let h = l0.apply(this, arguments);
    if (GM || sqWhy()) {
      GU.sq = 0;
      return h;
    }
    if (GU.sq) h = h.replace(/class="gcd on"/g, 'class="gcd"').replace(/aria-pressed="true"/g, 'aria-pressed="false"');
    const i = h.indexOf('</details>');
    return h.slice(0, i + 10) + sqCard() + h.slice(i + 10);
  };
  const m0 = gMid;
  gMid = function () {
    return GU.sq ? sqPanel() : m0.apply(this, arguments);
  };
}
{
  const g1 = gems;
  gems = function () {
    const v = g1.apply(this, arguments);
    if (GU.sq && !sqWhy() && $('gCm')) {
      $('gCm').innerHTML = '<h3 class="gr">[ 종자 ] 안내</h3><p class="dim">무기를 끼워야 공격해요. 서로 다른 스킬을 쓸수록 피해가 늘어요.</p>';
      cmFold('');
    }
    return v;
  };
}
$('t-gem').addEventListener(
  'click',
  e => {
    const b = e.target.closest('button');
    if (!b) return;
    const v = b.dataset;
    if (v.sqs) {
      GU.sq = 1;
      loadKO().then(gems);
    } else if (v.sqo) sqOpen();
    else if (v.sqm) sqSet(z => (z.m = v.sqm));
    else if (v.sqg !== undefined) sqSet(z => z.gems.splice(+v.sqg, 1));
  },
  true
);
// 다른 스킬을 누르면 원래 화면으로 돌아간다. 화면을 다시 그리기 전에 꺼야 해서 document에서 먼저 받는다
document.addEventListener(
  'click',
  e => {
    if (e.target.closest('#t-gem [data-gs], #t-gem [data-gmp]')) GU.sq = 0;
  },
  true
);
$('t-gem').addEventListener('change', e => {
  if (e.target.dataset.sqn && e.target.value) sqSet(z => z.gems.push(e.target.value));
});
// ---- 장비 화면의 단추와 DPS 분석의 종자 DPS 칸
{
  const g0 = gear;
  gear = function () {
    const v = g0.apply(this, arguments),
      row = $('t-gear').querySelector('.gn-r');
    if (row && !GM) {
      const w = sqWhy();
      row.insertAdjacentHTML(
        'beforeend',
        `<span title="${esc(w)}"><button type="button" class="btn${w ? '' : ' on'}" data-sqo="1"${w ? ' disabled' : ''}>종자 장비</button></span>`
      );
    }
    return v;
  };
  const d0 = dps0;
  dps0 = function () {
    const v = d0.apply(this, arguments),
      box = document.querySelector('.dp-l .dp-s');
    if (!GM && box && !box.querySelector('.sqx') && !sqWhy()) {
      const x = sqCalc(),
        h = box.querySelector('h4');
      const html = `<div class="sqx"><h4>종자 DPS</h4>${
        x.no
          ? `<p class="dim">${x.no}.</p>`
          : `<div class="zrdp"><b>검증 중</b></div><p class="dim">${esc(gn(x.g))} 기준. 값이 맞는지 확인하고 있어요.</p>`
      }</div>`;
      h ? h.insertAdjacentHTML('beforebegin', html) : box.insertAdjacentHTML('beforeend', html);
    }
    return v;
  };
}
document.addEventListener('click', async e => {
  if (e.target.closest('#t-gear [data-sqo]')) sqOpen();
  else if (e.target.closest('[data-sqc]')) {
    await loadKO();
    sqConDraw();
    SC9.showModal();
  }
});
