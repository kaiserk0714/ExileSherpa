// ---- 스킬 탭: 왼쪽 장착 스킬, 가운데 선택한 스킬, 오른쪽 젬 찾기
// 화면 상태만 여기 둔다. 빌드 자료(S.gm, S.gs, S.ak, S.dk, S.ed)와 계산은 원래 함수를 그대로 쓴다
const GU = { x: '', sel: '', slot: -1, pend: '', tab: 'rec', q: '', f: '', n: 30, shut: {} },
  GC = { x: null, s: null, m: new Map() };
const memo = (k, f) => {
  if (GC.x !== X || GC.s !== SYN) {
    GC.x = X;
    GC.s = SYN;
    GC.m.clear();
  }
  if (!GC.m.has(k)) GC.m.set(k, f());
  return GC.m.get(k);
};
// 그림: 속성 색 바탕에 스킬 종류를 나타내는 기호
const GI = {
  atk: 'M5 19 16 8M14 4l6 0 0 6-4 4-6-6ZM4 15l5 5',
  bow: 'M6 3c8 2 12 8 13 15M6 3l13 15M4 20 14 10M14 10h-4M14 10v4',
  spell: 'M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2Z',
  cry: 'M4 10v4h3l5 4V6L7 10ZM15.5 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11',
  move: 'M5 6l6 6-6 6M13 6l6 6-6 6',
  def: 'M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6Z',
  mark: 'M12 5a7 7 0 1 0 .01 0ZM12 2v6M12 16v6M2 12h6M16 12h6',
  buff: 'M12 4a8 8 0 1 0 .01 0ZM12 8.500a3.500 3.500 0 1 0 .01 0Z',
  mini: 'M12 4a3.500 3.500 0 1 0 .01 0ZM5 20c0-5 3-8 7-8s7 3 7 8Z'
};
const gKind = g => {
  const h = (...t) => t.some(x => g.st.includes(x));
  return h('Travel') || /Travel/.test(g.g)
    ? 'move'
    : h('Warcry')
      ? 'cry'
      : h('CreatesMinion', 'Minion')
        ? 'mini'
        : h('Mark', 'AppliesCurse')
          ? 'mark'
          : gDef(g)
            ? 'def'
            : E.isMain(g)
              ? g.st.includes('RangedAttack')
                ? 'bow'
                : g.st.includes('Attack')
                  ? 'atk'
                  : 'spell'
              : 'buff';
};
// 젬 그림: GGG 이미지 서버 주소를 그대로 불러오고, 거기 주소가 없는 젬만 PoE2DB에서 받아 둔 dist/img/ 를 쓴다. 주소가 없거나 못 불러오면 위 기호가 남는다
let ICN = null;
fetch(AT + 'icons.json')
  .then(x => x.json())
  .then(x => {
    ICN = x;
    if (r) gems();
    mcUp();
  })
  .catch(() => {});
const ICS = new Map(),
  icImg = n => {
    const i = ICN?.g[n] ?? ICN?.x?.[skKey(n)],
      v = i === undefined ? '' : ICN.u[i],
      u = !v
        ? ''
        : v.startsWith('https:')
          ? v.replace('https://cdn.poe2db.tw/image/', AT + 'img/')
          : 'https://web.poecdn.com/gen/image/' + v,
      s = ICS.get(u);
    return !u || s === 0
      ? ''
      : `<img src="${esc(u)}" alt="" width="47" height="47"${s ? ' class="ok" decoding="sync"' : ' loading="lazy"'}>`;
  };
for (const t of ['load', 'error'])
  document.addEventListener(
    t,
    e => {
      const i = e.target;
      if (i.tagName !== 'IMG' || !i.closest('.gic')) return;
      ICS.set(i.getAttribute('src'), t === 'load' ? 1 : 0);
      if (t === 'load') i.classList.add('ok');
      else i.remove();
    },
    true
  );
const gIc = g => {
  const c = EC[elOf(g)];
  return `<i class="gic" style="--c:${c}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${GI[gKind(g)]}"/></svg>${icImg(g.n)}</i>`;
};
const sIc = s =>
  `<i class="gic sp" style="--c:${SC[s.c] || SC[4]}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l8 6-3 12H7L4 8Z"/></svg><b>${s.L ? '★' : s.T || ''}</b>${icImg(s.n)}</i>`;
// 태그: 스킬은 자료의 태그, 보조 젬은 요구 조건과 효과 설명에 실제로 있는 것만
const DEFT = /energy shield|evasion|\bblock|damage taken|take less|\bguard|gain armour|leech|recover life|life regen|parry|deflect/i,
  gDef = g => (!E.isMain(g) && DEFT.test(g.d)) || g.st.includes('Guard');
const ELT = [
  ['physical', /physical|bleed|armour break|impale/],
  ['fire', /\bfire|ignit|burn|flammab/],
  ['cold', /\bcold|freez|frozen|chill/],
  ['lightning', /lightning|shock|electrocut/],
  ['chaos', /chaos|poison|wither/]
];
const gTags = z =>
  memo('t' + z.n, () => {
    const sk = !!z.st,
      o = [],
      t = z.d.toLowerCase();
    for (const [k, x] of ELT)
      if (
        sk
          ? z.st.includes(k[0].toUpperCase() + k.slice(1)) || (elOf(z) === k && E.isMain(z))
          : x.test(t) || (k !== 'physical' && /elemental/.test(t) && k !== 'chaos')
      )
        o.push(k);
    const q = sk ? z.st : z.q;
    if (q.includes('Attack')) o.push('atk');
    if (q.includes('Spell')) o.push('spell');
    if (sk ? gDef(z) : DEFT.test(t)) o.push('def');
    return o;
  });
const TGQ = [
    'Attack',
    'Spell',
    'Melee',
    'Projectile',
    'Slam',
    'Strike',
    'Area',
    'Warcry',
    'Minion',
    'Persistent',
    'Duration',
    'Buff',
    'Curse',
    'Mark',
    'Totem',
    'Grenade'
  ],
  tgn = t => T(TGK[t], t);
const tagL = z => {
  const sk = !!z.st,
    q = sk ? z.g.split(/,\s*/).map(t => (t === 'AoE' ? 'Area' : t)) : z.q,
    L = TGQ.filter(t => q.includes(t) || (sk && (t === 'Attack' || t === 'Spell') && z.st.includes(t)));
  return [...new Set(L.map(tgn))].slice(0, 4);
};
const tagH = z =>
  tagL(z)
    .map(t => `<span class="gtg">${t}</span>`)
    .join('');
const gSyn = y => (yT(y) ? `<span class="gtg y">시너지: ${yT(y)}</span>` : '');
const FLT = () => [
  ['', '전체'],
  ['physical', ek('physical')],
  ['fire', ek('fire')],
  ['cold', ek('cold')],
  ['lightning', ek('lightning')],
  ['chaos', ek('chaos')],
  ['atk', '공격'],
  ['spell', '주문'],
  ['def', '방어'],
  ['syn', '시너지']
];
const gSk = () => ['recs', 'skill', 'spi', 'ward', 'gr'].includes(GU.tab);

// 고른 스킬. 주력이면 z가 없다
const gCur = () => {
  const x = GU.x && IM?.xs?.find(z => z.n === GU.x);
  if (x) {
    const z = gXz(x),
      L = z.sup,
      nK = kidsOf(z).length;
    return { z, g: z.g, L, max: Math.max(L.length, (S.so?.[x.n] ?? 5) - nK) };
  }
  GU.x = '';
  const z = GU.sel && [...r.F, ...r.S.use].find(z => z.g.n === GU.sel && !inPar(z));
  if (!z) GU.sel = '';
  return z
    ? { z, g: z.g, L: [...(z.sup || []), ...(z.lin || [])], max: Math.max(0, gsN(z.g) - kidsOf(z).length) }
    : { z: null, g: r.P.g, L: r.U.main, max: skMax() };
};
const isCry = g => /^(Infernal|Seismic) Cry$/.test(g.n),
  gPut = (c, L) =>
    addGo(() => {
      GU.slot = -1;
      GU.pend = '';
      if (c.z) S.gs = { ...S.gs, [c.g.n]: L };
      else setSup(L);
    });
// 불러온 빌드의 추천은 평소와 조건 충족을 섞은 값(sc)으로 견주므로, 교체 숫자도 같은 기준으로 낸다
const gRun = q => {
  if (!IM) return addRun(q);
  const x = X && K.calc({ ...r, ...q }, { boss: S.boss, q: 0.75, uni: WU, part }, nodes);
  return x ? sc(x) / Math.max(1, sc(X)) - 1 : 0;
};
// 넣거나 바꿨을 때 주력 DPS가 얼마나 변하는지 (원래 있던 계산). 보조 스킬은 계산에 들어가는 함성만 나온다
const gGain = (c, s, i) =>
  c.z && !isCry(c.g)
    ? null
    : memo(`g${c.g.n}|${s.n}|${i}`, () => {
        const L = i < 0 ? [...c.L, { s, v: 0, pct: 0 }] : c.L.map((q, k) => (k === i ? { s, v: 0, pct: 0 } : q));
        return c.z ? addRun({ F: r.F.map(q => (q === c.z ? { ...q, sup: L, lin: [] } : q)) }) : gRun({ U: { ...r.U, main: L } });
      });
const dpsH = d =>
  d === null || d === undefined
    ? ''
    : Math.abs(d) < 0.005
      ? '<span class="gd dim">DPS 계산 제외</span>'
      : `<span class="gd ${d < 0 ? 'dn' : 'up'}">DPS ${spc(d)}</span>`;
// 추천 목록: 순서는 원래 추천 결과 그대로
// 소켓 수는 스킬마다 직접 고른다(S.so). 안 고르면 가이드는 3칸, 불러온 빌드는 5칸, 만든 빌드는 레벨에 맞는 칸 수이고, 이미 꽂은 젬보다 적어지지는 않는다
const gsD = l => (l > 65 ? 5 : l > 45 ? 4 : l > 25 ? 3 : 2),
  gsN = g => {
    const z = g === r.P.g ? null : [...r.F, ...r.S.use].find(q => q.g === g),
      n = z ? (z.sup || []).length + (z.lin || []).length + kidsOf(z).length : g === r.P.g ? r.U.main.length : 0;
    return Math.min(5, Math.max(S.so?.[g.n] ?? (IM ? 5 : GM ? 3 : gsD(S.lv)), n));
  },
  gsLv = s => (s.L ? 65 : supLv[s.T] || 1),
  gsOk = s => (GM || gsLv(s) <= S.lv) && (s.L || s.T > 0);
const gsFit = (L, g) => {
  const F = new Set(),
    O = [];
  for (const s0 of L) {
    const s = gsOk(s0) ? s0 : K.lower(s0, [1, 2, 3, 4, 5].filter(t => supLv[t] <= S.lv).pop(), g),
      f = s && (s.f || s.n);
    if (!s || F.has(f)) continue;
    F.add(f);
    O.push(s);
  }
  return O;
};
const gRecL = c => {
  const L = gRecL0(c);
  if (!GM || IM) return L;
  const m = new Map(L.map(q => [q.s, q])),
    on = new Set(c.L.map(q => q.s.f || q.s.n));
  return gsFit(
    L.map(q => q.s),
    c.g
  )
    .filter(s => !on.has(s.f || s.n))
    .map(s => m.get(s) || { s, y: AV.synOf(s, r, SYN.near, c.z ? c.g : undefined), pct: 0, d: gGain(c, s, -1) });
};
const gRecL0 = c =>
  c.z
    ? memo('r' + c.g.n, () => subRecL(c.z).L).map(q => ({ s: q.s, y: q.y, pct: 0, d: isCry(c.g) ? q.d : null }))
    : (IM
        ? (ADV && ADV.more) || []
        : memo('rm', () => AV.supRank(r, SYN.near, z => addRun({ U: { ...r.U, main: [...r.U.main, z] } })))
      ).map(z => ({ s: z.s, y: z.y, pct: z.pct, d: z.g }));

// 정신력: 막대, 총량, 얻는 곳
const spBar = () => {
  const s = r.S,
    pc = v => `width:${(v / Math.max(s.tot, s.spent, 1)) * 100}%`,
    L = [...(s.main ? [[`${gn(r.P.g)} ×${s.main.n}`, s.main.c]] : []), ...s.use.map(z => [gn(z.g), z.c]), ...(s.sa > 0 ? [['그 밖', s.sa]] : [])];
  return `<div class="gsp"><div class="gbr" aria-hidden="true">${L.map(([, v]) => `<i style="${pc(v)}"></i>`).join('')}</div><p>${s.spent > s.tot ? (IM ? `<b class="dn">계산상 ${s.spent - s.tot} 넘겨요.</b>` : `<b class="dn">정신력이 ${s.spent - s.tot} 부족해요.</b> 이 레벨에는 장비 정신력이 있어야 켤 수 있어요.`) : `<b>${s.left} 남음</b>`}</p><small>${`캠페인 ${s.budget} + 장비·패시브 ${s.gear} = 총 ${s.tot}`}${s.main ? `. ${esc(gn(r.P.g))} ×${s.main.n}: ${s.main.c}` : ''}</small>${spLs()}</div>`;
};
function spGet() {
  const solar = T(D.X['Solar Amulet']?.[1], 'Solar Amulet'),
    nt = r.A.order.map(i => E.AN[S.asc].get(i).n),
    sr = [
      [T('갑옷', 'Body Armour'), '정신력 옵션 최대 +50 안팎'],
      [T('목걸이', 'Amulet'), `정신력 옵션 최대 +50 안팎, ${solar}은(는) 기본 +10~15`]
    ];
  if (r.P.weapon === 'sceptre') sr.push([wn('sceptre'), '기본 정신력 100이 붙은 무기 (기본 100과 별도)']);
  if (r.P.weapon === 'spear') sr.push([wn('spear'), '일부 기본 유형에 +20']);
  if (nt.includes('Lead me through Grace...')) sr.splice(0, 9, ['전직 노드', '장비 정신력 대신 갑옷의 회피·에너지 보호막에 비례해 획득']);
  if (nt.includes("Beidat's Will")) sr.push(['전직 노드', '최대 생명력 25당 +1']);
  return `<div class="gspg"><b>정신력 출처</b>${sr.map(z => `<p>${esc(z[0])}: <span class="dim">${esc(z[1])}</span></p>`).join('')}</div>`;
}
// 젬 자료에 없는 전직·장비 스킬. PoB의 태그·설명을 옮겨 다른 스킬처럼 젬을 장착하게 한다. dot은 레벨별 분당 피해(PoB 값)
const GXD = {
  'Sand of the Dunes': {
    lt: ['area', 'attack', 'duration', 'sustained', 'trigger'],
    k: '사구의 모래',
    g: 'Trigger, AoE, Sustained, Duration',
    st: ['Attack', 'Hit', 'Area', 'Triggered', 'Triggerable', 'InbuiltTrigger', 'Duration', 'Sustained', 'CreatesSandDisk'],
    t: '대상을 강타 기절시키면 모래 원반이 발동합니다'
  },
  'Blood Pool': {
    lt: ['area', 'duration', 'physical', 'trigger'],
    k: '피 웅덩이',
    g: 'AoE, Physical, Duration',
    st: ['Physical', 'Triggerable', 'Triggered', 'InbuiltTrigger', 'Area', 'Duration', 'CreatesGroundEffect', 'DamageOverTime'],
    t: '모래 원반이 만료될 때 모래 원반의 크기에 따라 일정 범위에 피의 지대를 생성합니다',
    dot: [
      550, 804, 1172, 1597, 2089, 2659, 3319, 4083, 4968, 5995, 7188, 8573, 10185, 12063, 14252, 16809, 19797, 23296, 27398, 32214, 37878,
      44547, 52413, 61706, 72703, 85738, 101215, 119624, 141558, 167739, 199047, 236556, 281578, 335720, 400956, 479711, 574977, 690445,
      830681, 1001346
    ]
  },
  'Enduring Legacy': {
    lt: ['buff', 'meta', 'persistent'],
    k: '오래 남는 유산',
    g: 'Persistent, Meta',
    st: ['Buff', 'HasReservation', 'OngoingSkill', 'Persistent', 'Meta'],
    t: '장착한 깃발 스킬의 오라를 깃발을 꽂지 않고 계속 적용합니다'
  },
  'Cast on Block': {
    lt: ['buff', 'meta', 'persistent', 'trigger'],
    k: '막기 시 시전',
    g: 'Persistent, Trigger, Meta',
    st: ['HasReservation', 'OngoingSkill', 'Meta', 'Persistent', 'Buff', 'GeneratesEnergy', 'TriggersOtherSkill'],
    t: '막기에 성공하면 에너지를 얻고, 가득 차면 장착한 주문이 발동합니다'
  },
  'Ezomyte Standard': {
    lt: ['buff', 'meta', 'persistent'],
    k: '에조미어 전기',
    g: 'Persistent, Meta',
    st: ['HasReservation', 'OngoingSkill', 'Meta', 'Persistent', 'Buff', 'IsBlasphemy'],
    t: '세운 배너 깃발이 장착한 저주 스킬을 범위 안의 모든 적에게 겁니다'
  },
  'Karui Standard': {
    lt: ['area', 'duration', 'persistent', 'physical'],
    k: '카루이 전기',
    g: 'AoE, Duration, Persistent',
    st: ['HasReservation', 'OngoingSkill', 'Persistent', 'Buff', 'Duration'],
    t: '세운 배너 깃발이 주기적으로 땅에서 흙더미를 밀어 올립니다. 그 근처에서 함성을 쓰면 흙더미가 부서지며 주변 적을 가격하고 동료를 강화합니다'
  },
  'Maraketh Standard': {
    lt: ['area', 'duration', 'persistent'],
    k: '마라케스 전기',
    g: 'AoE, Duration, Persistent',
    st: ['HasReservation', 'OngoingSkill', 'Persistent', 'Buff', 'Duration'],
    t: '세운 배너 깃발이 주기적으로 회오리를 일으켜 범위 안의 적을 느리게 하고 실명시킵니다. 회오리에 들어가거나 나오면 회오리가 무너지며 피해를 주고 넉백시키며 동료를 강화합니다'
  },
  'Vaal Standard': {
    lt: ['area', 'duration', 'persistent', 'physical'],
    k: '바알 전기',
    g: 'AoE, Duration, Persistent',
    st: ['HasReservation', 'OngoingSkill', 'Persistent', 'Buff', 'Duration'],
    t: '세운 배너 깃발이 주기적으로 피의 지대를 만들어 범위 안의 적에게 지속 피해를 주고, 들어온 동료를 잠시 강화합니다'
  },
  'Kalguuran Standard': {
    lt: ['area', 'duration', 'persistent', 'lightning'],
    k: '칼구르 전기',
    g: 'AoE, Duration, Persistent',
    st: ['HasReservation', 'OngoingSkill', 'Persistent', 'Buff', 'Duration'],
    t: '세운 배너 깃발이 주기적으로 바닥에 룬 표식을 남깁니다. 적이 다가오면 표식이 터지며 무기와 무관한 공격 피해를 주고 감전 누적을 걸며, 동료를 강화합니다'
  }
};
const GXG = new Map(),
  gXg = n => {
    if (!GXG.has(n)) {
      const x = GXD[n] || {},
        st = x.st || [];
      GXG.set(n, {
        n,
        lt: x.lt,
        k: x.k || E.gsk(n) || n,
        g: x.g || '',
        st,
        ty: '',
        w: '',
        r: [0, 0, 0],
        T: 0,
        mt: [],
        d: '',
        sp: 0,
        c: { p: [] },
        ql: [],
        gr: {},
        xs: x
      });
    }
    return GXG.get(n);
  };
const gXset = z => (!/^Weapon/.test(z.sl || '') ? 0 : /Set 3/.test(z.sl) ? 3 : /Swap/.test(z.sl) ? 2 : 1);
// 스킬이 연결된 장비나 전직 노드 이름
const gXsrc = z => {
  if (z.src === 'a') {
    const n = E.AN[S.asc]?.get(+z.at),
      p = n?.e.o ? r.A.pick(n.id) : null,
      o = p === null ? null : n.e.o[p];
    return n ? `전직 노드: ${nm(n)}${o ? ` → ${T(o[3], o[0])}` : ''}` : '전직이 주는 스킬';
  }
  if (z.src !== 'i') return 'DPS 계산 제외';
  const i = (z.at || '').lastIndexOf(', '),
    u = i > 0 && D.U.find(q => q.n === z.at.slice(0, i)),
    b = (z.at || '').slice(i + 2),
    w = gXset(z);
  return b ? `장비: ${u ? gn(u) : T(KOI?.B[b]?.[0], b)}${w ? `, ${RM(w)}` : ''}` : '장비가 주는 스킬';
};
// 화면용 스킬 줄. 직접 바꾼 젬(S.gs, S.mg)이 있으면 그것을 쓴다
const gXz = x => {
  const g = gXg(x.n);
  g.lv = x.lv || 1;
  g.src = gXsrc(x);
  g.set = gXset(x);
  return {
    g,
    k: '',
    c: 0,
    x: 1,
    sup: (S.gs?.[x.n] || x.sup)
      .map(n => D.P.find(s => s.n === n))
      .filter(Boolean)
      .map(s => ({ s, pct: 0 })),
    lin: [],
    inner: (S.mg?.[x.n] || x.in || [])
      .map(n => D.G.find(q => q.n === n))
      .filter(Boolean)
      .map(q => ({ g: q }))
  };
};
const gXnote = g => {
  const v = g.xs.dot?.[Math.min(g.xs.dot.length, g.lv) - 1];
  return `${esc(g.src)}. ${g.xs.t || ''}${v ? `. 1초마다 ${(v / 60).toFixed(1)}의 물리 피해` : ''}`;
};
const GXN = { 'Demon Magus': '악마 신관' };
function gLeft(c) {
  const st = (g, z) => {
    const o = [];
    if (WS) {
      const v = ZZ.setOf(g, r, WS, S.ws);
      if (v < 3) o.push(RM(v));
    }
    if (z && (S.ak || []).includes(g.n)) o.push('직접 추가');
    return o;
  };
  const card = (g, z, sub, L) => {
    const on = c.g === g,
      e = st(g, z),
      a = !z && advOf('gem').filter(w => w.t === 'gem' && w.m[0] !== 'few')[0];
    return `<button class="gcd${on ? ' on' : ''}" data-gs="${esc(z ? g.n : '')}" aria-pressed="${on}">${gIc(g)}<span class="gr"><b data-gt="${esc(g.n)}">${esc(gn(g))}${lvFr(gemLv(g))}</b><small>${sub}</small><small>레벨 ${gLv(g)}, 퀄리티 ${gB(g)}%, 보조 젬 ${L.length}개${e.length ? `, ${e.join(', ')}` : ''}</small>${
      kidsOf(z).length
        ? `<span class="kchs">${kidsOf(z)
            .map(k => `<i class="kch">${esc(gn(k))}</i>`)
            .join('')}</span>`
        : ''
    }</span>${a ? tri(a.lv) : ''}</button>`;
  };
  const KN = {
      atk: '공격 스킬',
      bow: '공격 스킬',
      mark: '저주·징표',
      spell: '주문 스킬',
      cry: '함성',
      mini: '소환 스킬',
      def: '방어 스킬',
      move: '이동 스킬',
      buff: '버프·기타 스킬'
    },
    OD = ['atk', 'bow', 'spell', 'mini', 'def', 'move', 'cry', 'mark', 'buff'],
    sup = z => [...(z.sup || []), ...(z.lin || [])],
    s = r.S,
    over = s.spent > s.tot,
    sa = advOf('spi')[0],
    F1 = r.F.filter(z => !z.par),
    FX = [...new Set(r.F.filter(z => z.px).map(z => z.par))];
  const cat = (k, t, n, h) =>
    `<details class="gct" data-gct="${k}"${GU.shut[k] ? '' : ' open'}><summary><b>${t}</b><small>${n}</small></summary>${h}</details>`;
  return (
    cat(
      'm',
      '주력 스킬',
      '',
      GM && S.nm
        ? gyV
          ? '<p class="dim">이 구간에는 주력 스킬이 없어요.</p>'
          : `<button class="gcd${GU.sel ? '' : ' on'}" data-gmp="1"><span class="gr"><b>주력 스킬 고르기</b><small>아직 안 정했어요</small></span></button>`
        : card(r.P.g, null, `${ek(r.P.mainEl)}, ${KN[gKind(r.P.g)]}`, r.U.main)
    ) +
    cat(
      's',
      '보조 스킬',
      `${F1.length}개`,
      [...F1]
        .sort((a, b) => OD.indexOf(gKind(a.g)) - OD.indexOf(gKind(b.g)))
        .map(z => card(z.g, z, E.isMain(z.g) ? `${ek(elOf(z.g))}, ${KN[gKind(z.g)]}` : KN[gKind(z.g)], sup(z)))
        .join('') || '<p class="dim">아직 없어요.</p>'
    ) +
    FX.map(n =>
      cat(
        'x' + n,
        `${esc(T(GXN[n] || E.gsk(n) || n, n))}에 장착된 스킬`,
        '',
        r.F.filter(z => z.px && z.par === n)
          .map(z => card(z.g, z, E.isMain(z.g) ? `${ek(elOf(z.g))}, ${KN[gKind(z.g)]}` : KN[gKind(z.g)], sup(z)))
          .join('')
      )
    ).join('') +
    cat(
      'p',
      '정신력 스킬',
      `${sa ? tri(sa.lv) + ' ' : ''}<span class="${over ? 'dn' : ''}">정신력 ${s.spent}/${s.tot}</span>`,
      spBar() +
        (s.use
          .map(z =>
            card(
              z.g,
              z,
              z.tb ? `${tbSub(z)}, 켜 둠` : `점유 ${z.c}${z.g.per ? `, ${mtK(z.g)[0]} ${kidsOf(z).length}개` : ''}, 켜 둠`,
              sup(z)
            )
          )
          .join('') || '<p class="dim">켜 둔 스킬이 없어요.</p>')
    ) +
    (IM?.xs?.length
      ? cat(
          'g',
          '전직·장비 스킬',
          `${IM.xs.length}개`,
          IM.xs
            .map(x => {
              const z = gXz(x);
              return card(z.g, z, esc(gXsrc(x)), sup(z)).replace('data-gs="', 'data-gxs="');
            })
            .join('')
        )
      : '')
  );
}
// 퀄리티 효과 문구. q에 맞는 실제 수치로 채운다
const qFx = (g, q) =>
  (g.ql || [])
    .map(([s, per]) => {
      const e = D.QS[s];
      if (!e) return '';
      const v = Math.abs(Math.trunc(per * q + (per > 0 ? 1e-9 : -1e-9))) / e[2];
      return v ? T(e[0], e[1]).replace('{}', +v.toFixed(2)) : '';
    })
    .filter(Boolean);
// 점유 효율은 정신력을 덜 쓰게 해 준다: 100 / 1.1 = 91
const qSp = (g, q) => {
  const e = (g.ql || []).find(z => z[0] === 'base_reservation_efficiency_+%'),
    k = r.S.use.find(z => z.g === g),
    b = g.sp * (g.per && k ? kidsOf(k).length : 1);
  if (!e || !b || !q) return '';
  const v = Math.round(b / (1 + Math.trunc(e[1] * q + 1e-9) / 100));
  return v < b ? `정신력 점유 ${b} → ${v}로 감소` : '';
};
const qBox = g => {
  if (!g) return '';
  if (g.gr) return '<div class="gqb gq0"><!--gq--></div>';
  const q = gQ(g),
    L = qFx(g, q),
    M = gB(g) < 20 ? qFx(g, 20 + gX(g)) : [];
  let up = 0;
  if (gB(g) < 20 && X) {
    const x = K.calc({ ...r, gq: k => (k === g ? 20 + gX(g) : gQ(k)) }, { boss: S.boss, q: S.q, uni: WU, part }, nodes);
    if (x) up = x.a.dps / Math.max(1, X.a.dps) - 1;
  }
  return `<div class="gqb"><label>퀄리티<span><input type="number" id="gqn"${GM && gyV ? ' disabled' : ''} data-gq="${esc(g.n)}" min="0" max="23" step="1" value="${gB(g)}" inputmode="numeric"> %${gX(g) ? ` <small class="up">+${gX(g)}% 추가</small>` : ''}</span></label><div class="gr gq1">${L.length ? `<b>${L.map(esc).join(', ')}</b>` : ''}${qSp(g, q) ? `<small class="up">${qSp(g, q)}</small>` : ''}${M.length && M.join() !== L.join() ? `<small>20%면 ${M.map(esc).join(', ')}${qSp(g, 20) ? `, ${qSp(g, 20)}` : ''}${up > 0.0005 ? ` <span class="up">DPS ${spc(up)}</span>` : ''}</small>` : L.length ? '' : '<small>퀄리티 효과 없음</small>'}</div><!--gq--></div>`;
};
document.addEventListener('change', e => {
  const n = e.target.dataset?.gq;
  if (n === undefined) return;
  const v = Math.max(0, Math.min(23, Math.round(+e.target.value) || 0));
  addGo(() => {
    S.gq = { ...S.gq, [n]: v };
  });
  $('gqn')?.focus({ preventScroll: true });
});
const gLv = g => {
  if (g.xs) return g.lv + K.lvPlus(r, { boss: S.boss, q: S.q, uni: WU, part }, nodes)(g);
  const me = IM && IM.act.get(g.n),
    n = K.GL.filter(x => x <= (lsOn() ? lsAt() : S.lv)).length;
  if (g === r.P.g && X) return X.a.glv - (!me && lsOn() ? K.GL.filter(x => x > lsAt() && x <= S.lv).length : 0);
  // 다른 스킬도 그 스킬이 든 무기 세트의 장비·패시브 보너스를 더해 보여 준다
  const z = [...r.F, ...r.S.use].find(z => z.g === g),
    s2 = !!WS && ZZ.setOf(g, r, WS, S.ws) === 2,
    plus = K.lvPlus(s2 ? WS.q : r, { boss: S.boss, q: S.q, uni: s2 ? WS.uni : WU, part }, s2 ? WS.L : nodes);
  // 세트 3 전용 스킬은 세트 1 무기 대신 세트 3 무기의 보너스를 받는다
  const w = k =>
      K.lvSum(
        [1, 2].flatMap(i => IM.slots[`Weapon ${i}${k}`]?.lines || []),
        g
      ),
    s3 = me && me.o3 && !S.v3 ? Math.round(w(' Set 3') - w('')) : 0;
  return ((me && me.lv) || (z && z.glv) || Math.max(1, n)) + plus(g) + s3;
};

function gMid(c) {
  const g = c.g,
    z = c.z,
    x = z ? (WS && WS.c.g === g ? WS.x : null) : hX(),
    bg = z && X ? X.gain(s => s.n === '버프' && s.id === g.n) : null,
    bv = bg ? Math.max(...bg) : 0;
  const big = x
    ? `<b>${fm(x.a.dps)}</b><small>${z ? '세트 2 DPS' : '현재 DPS'}</small>`
    : bv > 0.005
      ? `<b class="up">${spc(bv)}</b><small>${esc(gn(r.P.g))} DPS${bg[0] < bg[1] * 0.3 ? ', 조건부' : ''}</small>`
      : '';
  const own = !z ? 0 : g.sp > 0 || z.tb ? 1 : 0,
    s1 = z ? AV.synSk(g, r, SYN.near) : [],
    why0 = (z && why(z.k, g)) || '',
    bt = z
      ? g.xs
        ? ''
        : `${mnOk(g) ? `<button class="btn" data-gms="${esc(g.n)}">주력으로 바꾸기</button>` : ''}<button class="btn" data-kd="${esc(g.n)}">스킬 빼기</button>`
      : `<button class="btn" data-gmp="1">주력 스킬 바꾸기</button>${GM && !gyV && !IM ? '<button class="btn" data-gmx="1" title="주력 스킬 없이 쓰는 구간이면 빼 두세요">주력 스킬 빼기</button>' : ''}`,
    head = `<section class="gbx ghd"><div class="ghr">${gIc(g).replace('gic', 'gic xl')}<div class="gr gh1"><h2>${gl(g)}</h2><div class="gh2"><span class="dim">레벨 ${gLv(g)}, ${z ? (own ? `정신력 스킬, ${spc3(z)}` : '보조 스킬') : `주력 스킬, ${r.S.main ? `${r.S.main.n}마리 소환, ` : ''}${ek(r.P.mainEl)}, ${wn(r.P.weapon)}`}</span><div class="gts">${tagH(g)}${gSyn(s1)}${g.xs ? (g.set ? `<span class="gtg">${RM(g.set)}</span>` : '') : WS ? `<span class="gtg">${['', RM(1), RM(2), '세트 1·2 공용'][ZZ.setOf(g, r, WS, S.ws)]}</span>` : ''}${(S.ak || []).includes(g.n) ? '<span class="gtg">직접 추가</span>' : ''}</div></div></div><div class="gdp">${big}</div></div>${qBox(g).replace('<!--gq-->', () => `<div class="gqr">${bt}</div>`)}<p class="dim gsc">${why0 ? `${why0}. ` : ''}${g.xs ? gXnote(g) : skc(g)}</p></section>`;
  const L = c.L,
    pm = new Map(r.U.main.map(q => [q.s.n, q])),
    ro = false,
    kids = kidsOf(z),
    mt = z && isMeta(g),
    left = ro ? 0 : z ? (c.L.length < c.max ? 1 : 0) : Math.max(0, c.max - c.L.length);
  const slot = (q, i) => {
    const s = q.s,
      a = !z && advKey('gem', s.n),
      gv = !z && X && pm.has(s.n) ? X.gain(k => k.n === '보조 젬' && k.id === s.n) : null,
      v = gv ? (Math.max(...gv) > 0.005 ? Math.max(...gv) : Math.min(...gv)) : null,
      on = GU.slot === i;
    return `<li class="gsl${on ? ' on' : ''}${GU.pend ? ' pk' : ''}" data-gsl="${i}">${sIc(s)}<div class="gr"><b>${gl(s)}${lvFr(gsLv(s))}${a ? ' ' + tri(a.lv) : ''}</b> ${unc(s)}${spx(s)}<p class="gsd">${esc((S.lang === 'en' ? s.d : TIPS && TIPS.P[s.n]) || '') || sRole(s)}</p></div>${v === null ? '' : `<div class="gdv">${dpsH(v)}${gv[0] < gv[1] * 0.3 && v > 0.005 ? '<small class="dim">조건부</small>' : ''}</div>`}${GU.pend ? `<button class="btn on" data-gpk="${i}">여기로</button>` : `<div class="gsa"><button class="gib" data-gsw="${i}" aria-pressed="${on}" aria-label="${esc(gn(s))} 바꾸기" title="바꾸기"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 5h11M10 2l3 3-3 3M14 11H3M6 8l-3 3 3 3"/></svg></button><button class="gib" data-gx="${i}" aria-label="${esc(gn(s))} 빼기" title="빼기"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13"/></svg></button></div>`}</li>`;
  };
  const ps = GU.pend && D.P.find(s => s.n === GU.pend);
  const nK = kids.length,
    all5 = IM && !z ? skMax() : c.max + nK,
    em = all5 - nK - L.length;
  return `${head}<section class="gbx"><div class="row gbh"><h3 class="gr">${mt ? '장착 젬' : '보조 젬'} ${nK + L.length}/${all5}</h3>${z && S.gs?.[g.n] ? `<button class="btn" data-gr="${esc(g.n)}">원래대로</button>` : ''}${IM && (!GM || HS.length) ? `<button class="btn" data-un="1"${HS.length ? '' : ' disabled'}>되돌리기</button>` : ''}${gyV && GM ? '' : `<label class="gso">보조 젬 슬롯 <select id="gson">${[2, 3, 4, 5].map(n => `<option value="${n}"${n === all5 ? ' selected' : ''}>${n}</option>`).join('')}</select></label>`}</div>${ps ? `<div class="gpn" role="status"><span>${sIc(ps)}<b>${esc(gn(ps))}</b> 넣을 자리의 젬을 고르세요. 고른 젬은 빠져요.</span><button class="btn" data-gpx="1">취소</button></div>` : ''}
  ${mt ? `<p class="dim gnt">${g.per ? `안에 장착한 저주 스킬 젬 1개마다 정신력을 ${g.sp}씩 점유해요. 지금 ${nK}개, 보조 젬과 효율까지 계산하면 ${z.c}이에요.` : `${mtK(g)[0]} 스킬 젬을 장착해서 쓰는 젬이에요.`}</p>` : ''}<ol class="gsls">${kids
    .map(
      (k, i) =>
        `<li class="gsl kid">${gIc(k)}<div class="gr"><b>${gl(k)}</b><div class="gts"><span class="gtg y">스킬 젬</span><span class="gtg">레벨 ${gLv(k)}</span><span class="gtg">퀄리티 ${gB(k)}%</span>${qFx(
          k,
          gQ(k)
        )
          .map(t => `<span class="gtg y">${esc(t)}</span>`)
          .join(
            ''
          )}${g.per ? `<span class="uc sx">정신력 ${g.sp}</span>` : ''}</div></div>${(k === r.P.g && r.mpar === g.n) || (gyV && GM) ? '' : `<div class="gsa"><button class="lk" data-kout="${esc(k.n)}" aria-label="${esc(gn(k))} 빼기">빼기</button></div>`}</li>`
    )
    .join(
      ''
    )}${L.map(slot).join('')}${em > 0 && !(gyV && GM) ? `<li class="gsl em"><button class="btn" ${mt ? 'data-gtab="in"' : 'data-gem="1"'}>${mt ? '보조 장착 스킬젬 고르기' : '보조 젬 고르기'}</button><span class="dim">빈 칸 ${em}개</span></li>` : ''}</ol>
  ${z ? `<p class="dim gnt">${isCry(g) ? `오른쪽 DPS 숫자는 ${esc(gn(r.P.g))} DPS가 얼마나 변하는지예요.` : 'DPS는 주력 스킬만 계산해서 이 스킬의 보조 젬에는 숫자가 없어요.'}${IM ? ' 게임에서 뚫은 소켓 수에 맞춰 넣으세요.' : ''}</p>` : ''}${!mt && z?.inner?.length ? `<p class="gnt">장착 스킬: ${z.inner.map(q => gl(q.g)).join(', ')}</p>` : ''}${z ? spxs(z) : ''}</section>`;
}

// 추천 목록에 붙이는 종류. 전직 스킬은 젬이 아니라 전직 노드가 준다
const gTy = k => `<span class="gty t${k}">${['일반스킬', '정신력스킬', '전직스킬'][k]}</span>`;
const ascSk = () =>
  [...(E.AN[S.asc]?.values() || [])]
    .flatMap(n => {
      const s = n.s.map(i => D.S[i]),
        g = s.find(t => /^Grants Skill: /.test(t[0]));
      if (!g) return [];
      const cl = t => t.replace(/^[^:]*: */, ''),
        d = s
          .filter(t => t !== g)
          .slice(0, 2)
          .map(t => T(t[1], t[0]))
          .join(', ');
      return [{ n: cl(g[0]), k: cl(g[1]), d: d || `${nm(n)} 노드가 주는 스킬이에요.`, on: r.A.order.includes(n.id) }];
    })
    .sort((a, b) => b.on - a.on);
function gRight(c) {
  const inn0 = GU.tab === 'in' && c.z && isMeta(c.g),
    q = nzt(GU.q),
    sk = gSk(),
    full = c.L.length >= c.max,
    sw = GU.slot >= 0 && GU.slot < c.L.length,
    fam = s => s.f || s.n,
    F = new Map(c.L.filter((_, i) => !(sw && i === GU.slot)).map(z => [fam(z.s), z.s])),
    tags = z =>
      tagL(z)
        .concat(gTags(z).map(k => (FLT().find(f => f[0] === k) || [])[1]))
        .join(' '),
    hit = z => !q || nzt(`${z.k || ''} ${z.n} ${tags(z)}`).includes(q) || (z.n === TBN && tbAll(GU.q)),
    sy = z => (sk || inn0 ? AV.synSk(z, r, SYN.near) : AV.synOf(z, r, SYN.near, c.z ? c.g : undefined)),
    ft = (z, f) => !f || (f === 'spi' ? z.sp > 0 : f === 'syn' ? sy(z).length > 0 : gTags(z).includes(f));
  const mt = c.z && isMeta(c.g);
  if (GU.tab === 'in' && !mt) GU.tab = 'rec';
  const inn = GU.tab === 'in';
  let A = [],
    B = [],
    SA = [],
    no = [],
    h = '',
    sum = '';
  if (inn) {
    const K1 = new Set(kidsOf(c.z));
    B = D.G0.filter(g => (g !== r.P.g || !r.mpar) && !K1.has(g) && mtOk(c.g, g) && lvG(gemLv(g)) && hit(g)).sort((a, b) =>
      gn(a).localeCompare(gn(b), 'ko')
    );
  } else if (sk) {
    const by = (a, b) => gn(a).localeCompare(gn(b), 'ko'),
      ok = g => lvG(gemLv(g)) && hit(g),
      have = new Set([r.P.g, ...[...r.F, ...r.S.use].map(z => z.g)]),
      sp = g => g.sp > 0,
      on = new Set();
    // DPS가 많이 오르는 것부터. 순서가 바뀌면 누적 정신력도 다시 센다
    {
      const W = new Map(spUp().map(z => [z.g, z.w])),
        mn = r.S.add.filter(z => z.main),
        ot = r.S.add.filter(z => !z.main).sort((a, b) => (W.get(b.g) || 0) - (W.get(a.g) || 0));
      let n = mn.length ? 0 : r.S.spent - r.S.tot;
      SA = [...mn, ...(mn.length ? ot : ot.map(z => ({ ...z, need: Math.max(0, (n += z.c)) })))].filter(z =>
        z.main ? !q && GU.tab === 'spi' : ok(z.g)
      );
    }
    if (GU.tab === 'recs') {
      const O = new Map(),
        put = (g, d, w) => {
          if (g !== r.P.g && ok(g) && !O.has(g)) O.set(g, { g, d, w, on: have.has(g) });
        };
      for (const z of r.Rx || []) put(z.g, null);
      for (const z of memo('sk', recSkL)) put(z.g, z.d);
      for (const z of SA) if (!z.main) put(z.g, null, z);
      A = [...O.values()].sort((a, b) => a.on - b.on);
      SA = [];
    } else
      B = D.G0.filter(g => !have.has(g) && sp(g) === (GU.tab === 'spi') && ok(g) && !(GU.tab === 'spi' && SA.some(z => z.g === g))).sort(by);
  } else {
    A = gRecL(c).filter(z => !z.s.u && !F.has(fam(z.s)) && hit(z.s) && lvG(gsLv(z.s)));
    if (sw) {
      const w = c.L[GU.slot].s;
      A = A.filter(z => z.s !== w);
    }
    B = D.P.filter(
      s => (s.L || s.T > 0 || s.u) && (GU.tab !== 'lin' || s.L) && !F.has(fam(s)) && !(sw && s === c.L[GU.slot].s) && E.fits(c.g, s) && lvG(gsLv(s)) && hit(s)
    ).sort((a, b) => gn(a).localeCompare(gn(b), 'ko'));
    if (q) no = D.P.filter(s => (s.L || s.T > 0 || s.u) && hit(s) && (F.has(fam(s)) || !E.fits(c.g, s))).slice(0, 8);
  }
  const nA = A.length,
    nB = B.length,
    pool = sk ? [...A.map(z => z.g), ...SA.filter(z => !z.main).map(z => z.g), ...B] : GU.tab === 'rec' ? A.map(z => z.s) : B,
    cnt = f => pool.some(z => ft(z, f)),
    FL = FLT();
  if (GU.f && !cnt(GU.f) && !q) GU.f = '';
  const sc = (s, d, y, i, dis) =>
    `<li class="grc${dis ? ' off' : ''}">${i ? `<span class="gno">${i}</span>` : ''}${sIc(s)}<div class="gr"><b>${gl(s)}</b><p>${esc((S.lang === 'en' ? s.d : TIPS && TIPS.P[s.n]) || '') || sRole(s)}</p><div class="gts">${unc(s)}${spx(s)}${gSyn(y)}</div></div>${dis ? `<small class="dim gst0">${dis}</small>` : `<div class="grb">${dpsH(d)}<button class="btn" data-gin="${esc(s.n)}">${sw || full ? '바꾸기' : '넣기'}</button></div>`}</li>`;
  const gc = (g, d, y, i, w, tg, on) =>
    `<li class="grc">${i ? `<span class="gno">${i}</span>` : ''}${gIc(g)}<div class="gr"><b>${gl(g)}</b>${tg || ''}<p>${esc((S.lang === 'en' ? g.d : TIPS && TIPS.G[g.n]) || roleOf(g))}</p><div class="gts">${g.sp ? `<span class="uc">${w ? spc3(w) : `정신력 ${g.sp}`}</span>` : ''}${tagH(g)}${gSyn(y)}</div>${w && [...w.sup, ...w.lin].length ? `<p class="dim">보조 젬도 같이: ${[...w.sup, ...w.lin].map(q => esc(gn(q.s))).join(', ')}</p>` : ''}</div><div class="grb">${w && w.need > 0 ? `<span class="need">장비 +${w.need}</span>` : ''}${Math.abs(d || 0) >= 0.005 ? dpsH(d) : ''}${on ? '<span class="dim gon">넣음</span>' : `<button class="btn" data-ka="${esc(g.n)}">추가</button>`}</div></li>`;
  const spc4 = (z, i) =>
    z.main
      ? `<li class="grc off"><span class="gno">${i + 1}</span>${gIc(z.g)}<div class="gr"><b>${esc(gn(z.g))}</b><p>${esc(z.k)}</p></div><span class="need">장비 +${z.need}</span></li>`
      : gc(z.g, null, sy(z.g), i + 1, z);
  const more = n => (n > GU.n ? `<button class="btn gmr" data-gmr="1">${n - GU.n}개 더 보기</button>` : '');
  if (GU.tab === 'recs') {
    const a = A.filter(z => ft(z.g, GU.f)),
      as = GU.f ? [] : ascSk().filter(z => !q || nzt(`${z.k} ${z.n} ${z.d} 전직스킬`).includes(q)),
      rest = a.some(z => !z.on);
    let n = 0;
    const li = z => gc(z.g, z.on ? null : z.d, sy(z.g), z.on ? 0 : ++n, z.w, gTy(z.g.sp > 0 ? 1 : 0), z.on);
    h =
      a.length || as.length
        ? `<div class="row glh"><p class="dim gr">${GM ? `${S.lv}레벨까지 나오는 추천 스킬이에요.` : '이 빌드와의 시너지와 DPS 변화로 고른 순서예요.'}</p>${GM && !IM && rest && !q && !GU.f ? '<button class="btn" data-gd="rec" title="보조 젬까지 같이 채워요">모두 추가</button>' : ''}</div><ol>${a
            .filter(z => !z.on)
            .map(li)
            .join(
              ''
            )}${as.map(z => `<li class="grc as"><i class="gic" style="--c:#d5b16c"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${GI.buff}"/></svg></i><div class="gr"><b>${esc(T(z.k, z.n))}</b>${gTy(2)}<p>${esc(z.d)}</p></div><small class="dim gst0">${z.on ? '넣음' : '전직 노드를 찍으면 자동'}</small></li>`).join('')}${a
            .filter(z => z.on)
            .map(li)
            .join('')}</ol>`
        : `<p class="dim gno0">추천 스킬 중에는 없어요.</p><button class="btn gmr" data-gtab="skill">스킬젬에서 찾기</button>`;
  } else if (sk) {
    const b = B.filter(g => ft(g, GU.f)),
      sp = GU.tab === 'spi',
      sa = sp ? SA.filter(z => (z.main ? !GU.f : ft(z.g, GU.f))) : [],
      o = q && !b.length && !sa.length ? D.G0.filter(g => g.sp > 0 !== sp && lvG(gemLv(g)) && hit(g)).length : 0;
    h = `${sa.length ? `<h4>추천 순서</h4><p class="dim">위에서부터 차례로 켜세요. 숫자는 지금 정신력 ${r.S.tot}에 더해 필요한 누적 정신력이에요. DPS에는 넣지 않았어요.</p><ol>${sa.map(spc4).join('')}</ol>` : ''}${
      b.length
        ? `<h4>${sp ? '정신력 스킬' : '스킬'} <small class="dim">${b.length}개</small></h4><ul>${b
            .slice(0, GU.n)
            .map(g => gc(g, null, sy(g), 0))
            .join('')}</ul>${more(b.length)}`
        : ''
    }${sp && !q ? spGet() : ''}`;
    if (!b.length && !sa.length)
      h = `<p class="dim gno0">맞는 스킬이 없어요. 검색어나 필터를 바꿔 보세요.</p>${o ? `<button class="btn gmr" data-gtab="${sp ? 'skill' : 'spi'}">${sp ? '스킬젬' : '정신력스킬젬'}에 ${o}개 있어요</button>` : ''}${h}`;
  } else if (inn) {
    const b = B.filter(g => ft(g, GU.f));
    h = b.length
      ? `<ul>${b
          .slice(0, GU.n)
          .map(g => gc(g, null, sy(g), 0).replace(`data-ka="${esc(g.n)}">추가`, `data-kin="${esc(g.n)}"${full ? ' disabled' : ''}>넣기`))
          .join('')}</ul>${more(b.length)}`
      : '<p class="dim gno0">맞는 스킬이 없어요. 검색어나 필터를 바꿔 보세요.</p>';
  } else if (GU.tab === 'rec') {
    const a = A.filter(z => ft(z.s, GU.f));
    h = a.length
      ? `<div class="row glh"><p class="dim gr">${c.z ? `이 스킬의 효과와 ${gn(r.P.g)}${wa(gn(r.P.g))}의 시너지${isCry(c.g) ? ', DPS' : ''}로 고른 순서예요.` : `DPS, ${gn(r.P.g)}${wa(gn(r.P.g))}의 시너지를 합쳐서 고른 순서예요.${IM ? ' DPS는 평소와 조건을 다 채웠을 때를 함께 본 값이에요.' : ''}`}</p>${full || sw || q || GU.f ? '' : `<button class="btn" data-gfill="1">빈 칸 채우기</button>`}</div><ol>${a.map((z, i) => sc(z.s, sw ? gGain(c, z.s, GU.slot) : z.d, z.y, A.indexOf(z) + 1)).join('')}</ol>`
      : `<p class="dim gno0">${!c.z && IM && !ADV ? '추천 젬을 계산하고 있어요.' : q || GU.f ? '추천 젬 중에는 없어요.' : '추천하는 보조 젬은 이미 다 있어요.'}</p>${nB ? `<button class="btn gmr" data-gtab="all">보조젬에서 찾기</button>` : ''}`;
  } else {
    const b = B.filter(s => ft(s, GU.f));
    h = `${
      b.length
        ? `<ul>${b
            .slice(0, GU.n)
            .map(s => sc(s, gGain(c, s, sw ? GU.slot : -1), sy(s), 0))
            .join('')}</ul>${more(b.length)}`
        : '<p class="dim gno0">맞는 보조 젬이 없어요. 검색어나 필터를 바꿔 보세요.</p>'
    }${no.length ? `<h4>지금은 못 넣는 젬</h4><ul>${no.map(s => sc(s, null, [], 0, F.get(fam(s)) === s ? '장착 중' : F.has(fam(s)) ? '같은 계열 장착 중' : '이 스킬에 안 맞음')).join('')}</ul>` : ''}`;
  }
  sum = inn
    ? full
      ? `<b>${esc(gn(c.g))}</b> 소켓이 다 찼어요. 먼저 젬을 하나 빼세요.`
      : `<b>${esc(gn(c.g))}</b>에 장착할 ${mtK(c.g)[0]} 스킬 젬을 고르세요.${c.g.per ? ` 1개마다 정신력을 ${c.g.sp} 점유해요.` : ''}`
    : sk
      ? ''
      : sw
        ? `<b>${esc(gn(c.g))}</b> ${GU.slot + 1}번 <b>${esc(gn(c.L[GU.slot].s))}</b> 자리에 넣을 젬을 고르세요.`
        : full
          ? `<b>${esc(gn(c.g))}</b> 소켓이 다 찼어요. 바꾸기를 누르고 뺄 젬을 고르세요.`
          : c.z
            ? `<b>${esc(gn(c.g))}</b>에 넣어요.`
            : `<b>${esc(gn(c.g))}</b>에 넣어요. 빈 소켓 ${c.max - c.L.length}개.`;
  $('gfl').innerHTML = FL.map(
    ([k, t]) =>
      `<button data-gf="${k}" class="${GU.f === k ? 'on' : ''}" aria-pressed="${GU.f === k}"${!k || GU.f === k || cnt(k) ? '' : ' disabled'}>${t}</button>`
  ).join('');
  $('gtg').hidden = !sum;
  $('gtg').innerHTML = `<span>${sum}</span>${sw ? '<button class="lk" data-gpx="1">취소</button>' : ''}`;
  $('gls').innerHTML = h;
}

const gKey = a => {
  if (!a || !$('t-gem').contains(a)) return '';
  if (a.id) return '#' + a.id;
  const d = [...a.attributes].find(x => x.name.startsWith('data-'));
  return d ? `[${d.name}="${CSS.escape(d.value)}"]` : '';
};
function gems() {
  const t = $('t-gem'),
    md = '1';
  if (!r || S.nw || S.tab !== 'gem') return;
  if (!$('gL') || t.dataset.m !== md) ((t.dataset.m = md), (t.innerHTML = gFrm()));
  const f = gKey(document.activeElement),
    P = ['gL', 'gC', 'gls'].map(i => [i, $(i).scrollTop]),
    c0 = GU.sel,
    c = gCur();
  if (c0 !== GU.sel || GU.slot >= c.L.length) {
    GU.slot = -1;
    GU.pend = '';
  }
  $('gL').innerHTML = gLeft(c);
  $('gC').innerHTML =
    GM && S.nm && !c.z
      ? `<section class="gbx ghd"><h2>${gyV ? '이 구간에는 주력 스킬이 없어요' : '주력 스킬을 아직 안 정했어요'}</h2>${gyV ? '' : `<p class="dim">${S.lv}레벨에 쓸 수 있는 스킬을 고르세요. 원하는 주력 스킬을 아직 못 쓰면 비워 두고, 쓸 수 있는 구간에서 고르면 돼요.</p><button class="btn on" data-gmp="1">주력 스킬 고르기</button>`}</section>`
      : gMid(c);
  gwDraw(c);
  for (const [i, y] of P) $(i).scrollTop = y;
  if (f && f !== '#gq') {
    const a = t.querySelector(f);
    if (a && !a.disabled) a.focus({ preventScroll: true });
    else if (GU.win) $('gq').focus({ preventScroll: true });
    else {
      const b = $('gC').querySelector('h2 a');
      b?.focus({ preventScroll: true });
    }
  }
}
$('t-gem').addEventListener(
  'toggle',
  e => {
    const k = e.target.dataset?.gct;
    if (k) GU.shut[k] = !e.target.open;
  },
  true
);
$('t-gem').addEventListener('input', e => {
  if (e.target.id !== 'gq') return;
  GU.q = e.target.value.trim();
  GU.n = 30;
  $('gls').scrollTop = 0;
  gRight(gCur());
});
$('t-gem').addEventListener(
  'click',
  e => {
    const b = e.target.closest('button,a,select,summary,input'),
      t = b || e.target.closest('.grc,[data-gsl]');
    if (!t || t.disabled) return;
    if (!b) {
      if (t.dataset.gsl !== undefined) t.querySelector('[data-gpk],[data-gsw]')?.click();
      else t.querySelector('[data-gin],[data-ka]')?.click();
      return;
    }
    if (t.dataset.gxs !== undefined) {
      GU.x = t.dataset.gxs;
      GU.sel = '';
      GU.slot = -1;
      GU.pend = '';
      GU.tab = isMeta(gXg(GU.x)) ? 'in' : 'all';
      GU.n = 30;
      $('gls').scrollTop = 0;
      $('gC').scrollTop = 0;
      gems();
      return;
    }
    if (t.dataset.gs !== undefined || t.dataset.gmp !== undefined) GU.x = '';
    const d = t.dataset,
      c = gCur(),
      N = c.L.map(q => q.s.n),
      top = () => {
        GU.n = 30;
        $('gls').scrollTop = 0;
      };
    if (d.gs !== undefined) {
      GU.mp = 0;
      GU.sel = d.gs;
      GU.slot = -1;
      GU.pend = '';
      {
        const z = [...r.F, ...r.S.use].find(z => z.g.n === d.gs);
        if (gSk() || GU.tab === 'in') GU.tab = 'rec';
        if (z && isMeta(z.g)) GU.tab = 'in';
      }
      top();
      $('gC').scrollTop = 0;
      gems();
    } else if (d.gtab) {
      GU.mp = 0;
      GU.tab = d.gtab;
      GU.pend = '';
      if (gSk()) GU.slot = -1;
      top();
      gWin(1);
      return;
    } else if (d.gf !== undefined) {
      GU.f = d.gf;
      top();
      gRight(c);
      $('gfl').querySelector(`[data-gf="${d.gf}"]`).focus({ preventScroll: true });
    } else if (d.gmr) {
      GU.n += 60;
      gRight(c);
    } else if (d.gsw !== undefined && !t.closest('#gR')) {
      GU.slot = +d.gsw;
      GU.tab = 'rec';
      top();
      gWin(1);
    } else if (d.gsw !== undefined) {
      GU.slot = GU.slot === +d.gsw ? -1 : +d.gsw;
      if (gSk()) GU.tab = 'rec';
      top();
      gems();
    } else if (d.gem) {
      GU.slot = -1;
      GU.tab = 'rec';
      top();
      gWin(1);
      return;
    } else if (d.gpx) {
      GU.pend = '';
      GU.slot = -1;
      gems();
    } else if (d.gx !== undefined) {
      if (gSk()) GU.tab = 'rec';
      gPut(
        c,
        N.filter((_, i) => i !== +d.gx)
      );
    } else if (d.gpk !== undefined)
      gPut(
        c,
        N.map((n, i) => (i === +d.gpk ? GU.pend : n))
      );
    else if (d.gmv) {
      const [i, k] = d.gmv.split(',').map(Number);
      [N[i], N[i + k]] = [N[i + k], N[i]];
      gPut(c, N);
      $('gC')
        .querySelector(`[data-gmv="${i + k},${k}"]:not(:disabled)`)
        ?.focus({ preventScroll: true });
    } else if (d.gin) {
      if (GU.slot >= 0)
        gPut(
          c,
          N.map((n, i) => (i === GU.slot ? d.gin : n))
        );
      else if (c.L.length < c.max) gPut(c, [...N, d.gin]);
      else {
        GU.pend = d.gin;
        gems();
        $('gC').querySelector('[data-gpk]')?.focus({ preventScroll: true });
        return;
      }
    } else if (d.gfill && !gRecL(c).length) return;
    else if (d.gfill) {
      const F = new Set(c.L.map(q => q.s.f || q.s.n)),
        A = [];
      for (const z of gRecL(c)) {
        if (!lvG(gsLv(z.s))) continue;
        const f = z.s.f || z.s.n;
        if (F.has(f) || N.length + A.length >= c.max) continue;
        F.add(f);
        A.push(z.s.n);
      }
      gPut(c, [...N, ...A]);
    } else if (d.ka) GU.sel = d.ka;
    else if (d.kd) GU.sel = '';
  },
  true
);
