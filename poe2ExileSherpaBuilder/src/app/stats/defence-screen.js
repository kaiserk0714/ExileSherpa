// ---- 결과 탭(점검, DPS, 생존) 공통 조각
let DFN = null;
const defOf = () => DFN(r, nodes, WU, RSV && RSV[0]);
// 지금 계산하는 세트의 빌드
const rCx = () =>
    WS && WS.x && rset() === 2
      ? { q: WS.q, L: WS.L, u: WS.uni, s: RSV[1] || RSV[0], x: WS.x }
      : { q: r, L: nodes, u: WU, s: RSV && RSV[0], x: X },
  rDf = () => {
    const c = rCx();
    return DFN(c.q, c.L, c.u, c.s);
  };
const rP = (h, s, b, c = '') =>
    `<section class="zrp${c}"><div class="zrh"><h3>${h}</h3>${s ? `<small>${s}</small>` : ''}</div><div class="zrb">${b}</div></section>`,
  rR = (n, v, s = '', c = '') =>
    `<div class="zrr"><span class="gr">${n}${s ? `<small>${s}</small>` : ''}</span><b class="${c}">${v}</b></div>`,
  rBar = (w, c, x = '') => `<i class="zrbar"${x}><i style="width:${Math.max(0, Math.min(100, w))}%;background:${c}"></i></i>`,
  rBig = (t, v, c = '', s = '') => `<div><small>${t}</small><b class="${c}">${v}</b>${s ? `<small>${s}</small>` : ''}</div>`;
const REL = ['화염', '냉기', '번개', '카오스'],
  RCL = () => [EC.fire, EC.cold, EC.lightning, EC.chaos],
  hv = v => (v === Infinity ? '면역' : fm(Math.round(v)));
const hits = d =>
  [
    ['물리', d.ph, '#dce2ea', d.dr > 0.005 ? `방어도로 ${Math.round(d.dr * 100)}% 감소` : '방어도 없음'],
    ...REL.map((n, i) => [n, i < 3 ? d.hit[i] : d.ch, RCL()[i], i === 3 && d.ch === Infinity ? '카오스 면역' : `저항 ${d.res[i]}%`])
  ].sort((a, b) => a[1] - b[1]);
const resBars = d => {
  const c = rCx().s;
  if (!c) return '';
  return REL.map((n, i) => {
    const cap = c.cap[i],
      v = c.v[i],
      g = i === 3 && c.imm ? 0 : cap - v;
    return `<div class="zrr"><span class="zrn">${n}</span>${rBar((v / cap) * 100, RCL()[i])}<b class="zrv">${v}%</b><b class="zrg ${g > 0 ? 'dn' : 'up'}">${g > 0 ? `${g}% 부족` : i === 3 && c.imm ? '면역' : '최대'}</b></div>`;
  }).join('');
};
// 주력 스킬을 쓸 때 드는 것
function costRows(d) {
  const x = rCx().x,
    c = x && d.cost(x.a.glv);
  if (!c) return '';
  const P = r.P,
    g = P.g,
    bolt = !!D.BC[g.n],
    own = !P.minion && !P.k.totem && !bolt && !g.st.some(t => /Trap|Grenade|Mine/.test(t)),
    once = c.ps ? '' : bolt ? '한 번 장전' : P.minion ? '한 번 소환' : P.k.totem ? '한 번 설치' : '1회',
    rt = v => fm(v * (c.ps ? 1 : x.a.rate));
  let h = '';
  if (c.life > 0)
    h +=
      c.ps || own
        ? rR('초당 생명력 소모', rt(c.life), `${c.ps ? '쓰는 동안 계속 들어요' : `${once} ${fm(c.life)}`}`, 'dn')
        : rR('생명력 소모', fm(c.life), once);
  if (c.mana > 0)
    h +=
      c.ps || own
        ? rR(
            '초당 마나 소모',
            rt(c.mana),
            c.ps
              ? '쓰는 동안 계속 들어요'
              : `${once} ${fm(c.mana)}${d.mana ? `. 가득 찬 마나로 ${Math.floor(d.mana / c.mana)}번 (재생 빼고)` : ''}`
          )
        : rR('마나 소모', fm(c.mana), once);
  if (c.life > 0 || d.rg) {
    const lo = c.life > 0 && own && d.rg < c.life * (c.ps ? 1 : x.a.rate);
    h += rR(
      d.zo ? '초당 보호막 재생' : '초당 생명력 재생',
      +d.rg.toFixed(1),
      lo ? '소모가 더 커요. 흡수나 플라스크로 메워야 해요' : '',
      lo || d.rg < 0 ? 'dn' : ''
    );
  }
  return h;
}
// 스킬마다 한 번 쓸 때 드는 자원과 초당 소모
function costTab() {
  const c = rCx(),
    x = c.x,
    d = rDf(),
    q = c.q;
  if (!x) return '';
  const P = q.P,
    o = { boss: S.boss, q: S.q, uni: c.u, part },
    lp = K.lvPlus(q, o, c.L),
    l0 = Math.max(1, K.GL.filter(v => v <= q.o.lv).length),
    seen = new Set([P.g.n]),
    n1 = v => (v >= 100 ? fm(Math.round(v)) : String(+v.toFixed(1))),
    no = '<span class="no">-</span>';
  const Z = [
    { g: P.g, m: 1, l: x.a.glv, u: q.U.main },
    ...[...q.F, ...q.S.use]
      .filter(z => !z.off && !inPar(z) && !seen.has(z.g.n) && seen.add(z.g.n))
      .map(z => ({ g: z.g, l: (z.glv || l0) + lp(z.g), u: [...(z.sup || []), ...(z.lin || [])], sp: z.g.sp ? z.c : 0 }))
  ]
    .map(z => {
      const g = z.g,
        st = g.st,
        has = t => st.includes(t),
        t = has('SummonsTotem') || (z.m && P.k.totem),
        D9 = z.m
          ? d
          : DFN(
              { ...q, P: { ...P, g, k: { ...P.k, attack: has('Attack'), spell: has('Spell'), totem: t } }, U: { ...q.U, main: z.u } },
              c.L,
              c.u,
              c.s
            ),
        k = D9.cost(z.l) || { mana: 0, life: 0, ps: false, manaS: 0, lifeS: 0, ward: 0, rage: 0, rageS: 0, div: 0 },
        bolt = !!D.BC[g.n],
        cd = has('Mark') || !(g.c && g.c.cd >= 1) ? 0 : g.c.cd;
      const own = z.m && !P.minion && !t && !bolt && !st.some(w => /Trap|Grenade|Mine/.test(w)),
        per = own ? x.a.rate : cd ? 1 / cd : 0,
        S9 = f => (k.ps ? k[f] : k[f] * per) + (k[f + 'S'] || 0),
        sec = [
          ['마나', S9('mana')],
          ['생명력', S9('life')]
        ].filter(w => w[1] > 0.05),
        cell = f => {
          const L = [k[f] ? n1(k[f]) + (k.ps ? '/초' : '') : '', k[f + 'S'] > 0.05 ? `${n1(k[f + 'S'])}/초` : ''].filter(Boolean);
          return L.length ? L.join(' + ') : no;
        };
      const etc = [
        k.ward ? `룬 수호 ${k.ward}` : '',
        k.rage ? `격노 ${k.rage}` : '',
        k.rageS ? `격노 ${n1(k.rageS)}/초` : '',
        k.div ? `신성 ${k.div}` : '',
        z.sp ? `정신력 ${z.sp}` : ''
      ]
        .filter(Boolean)
        .join(', ');
      const when =
        k.ps || (!k.mana && k.manaS)
          ? '사용 중 지속'
          : z.sp
            ? '상시 점유'
            : own
              ? `초당 ${x.a.rate.toFixed(2)}번`
              : bolt
                ? '장전 시'
                : t
                  ? '설치 시'
                  : has('CreatesMinion')
                    ? '소환 시'
                    : cd
                      ? `재사용 대기 ${+cd.toFixed(1)}초`
                      : '사용 시';
      const lim = [
          [k.mana, d.mana],
          [k.life, d.life]
        ]
          .filter(w => w[0] > 0)
          .map(w => Math.floor(w[1] / w[0])),
        left = lim.length ? `${Math.min(...lim)}${k.ps ? '초' : '번'}` : no;
      return {
        z,
        sec,
        k,
        h: `<tr${z.m ? ' class="tot"' : ''}><td>${gl(g)}</td><td class="mn">${cell('mana')}</td><td class="lf">${cell('life')}</td><td>${no}</td><td>${etc || no}</td><td>${when}</td><td>${sec.length ? sec.map(w => `${w[0]} ${n1(w[1])}`).join(', ') : no}</td><td>${left}</td></tr>`,
        v: z.m ? 1e9 : z.sp ? -1 : k.mana + k.life + k.manaS
      };
    })
    .sort((a, b) => b.v - a.v);
  const m = Z.find(z => z.z.m),
    use = i => (m.sec.find(w => (i ? w[0] !== m0 : w[0] === m0)) || [0, 0])[1],
    m0 = '마나',
    rs = [
      ['마나', d.mana, d.mrg, use(0)],
      ['생명력', d.life, d.zo ? 0 : d.rg, use(1)],
      ['에너지 보호막', d.es, d.zo ? d.rg : 0, 0]
    ];
  return `<div class="dp-w cs"><h4 class="dp-h">스킬별 소모량</h4><table class="zrt2 cst"><tr><th>스킬</th><th>마나</th><th>생명력</th><th>에너지 보호막</th><th>기타</th><th>사용 주기</th><th>초당 소모</th><th>연속 사용</th></tr>${Z.map(z => z.h).join('')}</table><h4 class="dp-h">주력 스킬 연속 사용</h4><table class="zrt2 cst c2"><tr><th>자원</th><th>최대</th><th>초당 소모</th><th>초당 재생</th><th>지속 시간</th></tr>${rs.map(([n, t, g, u]) => `<tr><td>${n}</td><td>${fm(Math.round(t))}</td><td>${u ? n1(u) : no}</td><td>${Math.abs(g) > 0.05 ? n1(g) : no}</td><td>${!u ? no : g >= u ? '<b class="up">제한 없음</b>' : `<b class="${t / (u - g) < 10 ? 'dn' : ''}">${n1(t / (u - g))}초</b>`}</td></tr>`).join('')}</table><p class="dim">보조 젬의 소모 배율과 장비, 패시브의 소모 옵션까지 넣은 값이에요. 플라스크와 흡수는 빼고 계산했어요. 재사용 시간은 기본값이에요.</p></div>`;
}
// 장비에서 정신력을 챙기면 켤 수 있는 스킬. 기본 점유(보조 젬의 추가 점유 빼고)로 비교한다
const SPOK = {
  Archmage: () => r.P.k.spell,
  'Charge Regulation': () => SYN.on.has('charge'),
  Berserk: () => SYN.on.has('rage'),
  'Elemental Conflux': () => ['fire', 'cold', 'lightning'].some(e => r.P.el[e] > 0.4)
};
const spUp = () =>
  memo('spu' + rset(), () => {
    const c = rCx(),
      o = { boss: S.boss, q: S.q, uni: c.u, part },
      x0 = X && K.calc(c.q, o, c.L),
      use = new Set(r.S.use.map(z => z.g)),
      A = new Map(r.S.add.filter(z => !z.main).map(z => [z.g, z.k])),
      df = rDf(),
      LN = SPR.lines(c.q, c.L, c.q.E, c.u).L;
    for (const z of E.SPI) {
      const g = D.G.find(q => q.n === z.n);
      if (g && !A.has(g)) A.set(g, z.k);
    }
    const own = new Set(r.S.add.map(z => z.g)),
      L = [];
    for (const [g, k] of A) {
      if (
        use.has(g) ||
        g === r.P.g ||
        !(g.sp > 0) ||
        (g.st.includes('Minion') && !r.P.minion) ||
        (SPOK[g.n] && !SPOK[g.n]()) ||
        (g.n === 'Archmage' && !df.mana)
      )
        continue;
      const x = x0 && K.calc({ ...c.q, S: { ...c.q.S, use: [...r.S.use, { g, k: '', c: g.sp, sup: [], lin: [] }] } }, o, c.L),
        a = x ? x.a.dps / Math.max(1, x0.a.dps) - 1 : 0,
        b = x ? x.b.dps / Math.max(1, x0.b.dps) - 1 : 0;
      if (!own.has(g) && a < 0.02 && b < 0.05) continue;
      const v = r.S.add.find(z => z.g === g && !z.main)?.c ?? SPR.cost(g, [], LN);
      L.push({ g, k: k || roleOf(g), c: v, need: Math.max(0, v - (r.S.tot - r.S.spent)), a, b, w: a + b * 0.5 });
    }
    return L.sort((p, q) => q.w - p.w);
  });
// 스킬 한 줄: 모자란 정신력(없으면 비움), 이름, 효과, 켜 보기
const spRow = z => {
  const v = z.a >= 0.005 ? z.a : z.b >= 0.005 ? z.b : 0;
  return `<div class="zrs"><span class="gr">${esc(gn(z.g))}<small>${esc(S.lang === 'en' ? z.g.d.split('. ')[0] : z.k)}</small></span><span class="zrsv"><b class="${v ? 'up' : ''}">${v ? `DPS ${spc(v)}` : '생존·유틸'}</b><small>${v ? (z.a >= 0.005 ? '지금 조건에서' : z.g.st.includes('Banner') ? '깃발을 꽂았을 때' : '조건 충족 시') : 'DPS 변화 없음'}</small></span><b class="spn${z.need ? '' : ' ok'}">${z.need ? `정신력 ${z.need} 부족` : '바로 켤 수 있음'}</b><button class="btn" data-ka="${esc(z.g.n)}">켜 보기</button></div>`;
};
// 정신력을 더 챙기면 켤 수 있는, DPS가 오르는 스킬
const spMore = n => {
  const T0 = spUp()
    .filter(z => z.need && z.w >= 0.02)
    .slice(0, n);
  return T0.length
    ? `${T0.map(spRow).join('')}<div class="zrbt">${spTr('accessory.amulet', '목걸이 거래소', T0)}${spTr('armour.chest', '갑옷 거래소', T0)}</div>`
    : '';
};
// DPS, 생존 화면의 정신력 탭: 지금 켜 둔 스킬, 추가하면 좋은 스킬. DPS 화면은 DPS가 많이 오르는 순, 생존 화면은 생존 스킬부터
// 어디에 좋은지: DPS가 오르면 얼마나, 아니면 방어 태그가 있으면 생존, 나머지는 유틸
const spSv = g =>
  gTags(g).includes('def') ||
  /recover[^.]*life|life[^.]*recover|regenerat[^.]*life|energy shield|\barmour\b|evasion|\bward\b|less damage taken|\bblock|heal you/i.test(
    g.d
  );
const spGd = z => {
  const v = z.a >= 0.005 ? z.a : z.b >= 0.005 ? z.b : 0,
    D9 = spSv(z.g);
  return `${v ? `<b class="sg d">DPS ${spc(v)}</b>${z.a >= 0.005 ? '' : `<small>${z.g.st.includes('Banner') ? '깃발을 꽂았을 때' : '조건 충족 시'}</small>`}` : ''}${D9 ? '<b class="sg v">생존</b>' : ''}${v || D9 ? '' : '<b class="sg u">유틸</b>'}`;
};
// m: 1이면 사용 중인 젬만, 2면 추천만, 없으면 둘 다(DPS 화면)
function spTab(df, m) {
  const s = r.S,
    q = s.sets?.[rset() - 1] || s.sets?.[0] || { t: s.tot, s: s.spent, l: s.use.map(z => ({ g: z.g, c: z.c })) },
    tx = g => esc((S.lang === 'en' ? g.d : TIPS && TIPS.G[g.n]) || roleOf(g)),
    ef = g => {
      const x = rCx().x,
        v = x && x.S.some(z => z.n === '버프' && z.id === g.n) ? Math.max(...x.gain(z => z.n === '버프' && z.id === g.n)) : 0;
      return `${tx(g)}${v > 0.005 ? ` <b class="up">DPS ${pct(v)}</b>` : ''}`;
    },
    on = [...q.l.map(z => [gl(z.g), z.c, ef(z.g)]), ...(s.sa ? [['그 밖', s.sa, '']] : [])],
    left = q.t - q.s,
    U9 = spUp(),
    dg = z => (spSv(z.g) ? 1 : 0),
    W9 = [...U9].sort((p, q) => (df ? dg(q) - dg(p) || p.need - q.need : q.w - p.w || p.need - q.need)).slice(0, 5);
  const H1 = `${on.length ? `<table class="spu"><tr><th>스킬</th><th>점유량</th><th>효과</th></tr>${on.map(z => `<tr><td>${z[0]}</td><td>${z[1]}</td><td>${z[2]}</td></tr>`).join('')}<tr class="tot"><td>합계</td><td class="${left < 0 ? 'dn' : ''}">${q.s} / ${q.t}</td><td>${left >= 0 ? `${left} 남음` : `<span class="dn">${-left} 모자라요. 켜 둔 스킬을 줄이세요</span>`}</td></tr></table>` : '<p class="dim">사용 중인 정신력 스킬 젬이 없어요.</p>'}${Object.keys(S.ws.sp || {}).length ? `<p class="dim">PoB 코드에는 전부 두 세트 공용이라 합계가 ${s.all}이에요. 게임에서 다 켤 수 없는 값이라 세트별로 나눠 켠 것으로 계산했어요. 무기 세트 탭에서 바꿀 수 있어요.</p>` : ''}`,
    H2 = `${W9.length ? `${m ? '' : '<h4 class="dp-h">추가하면 좋은 정신력 스킬 젬</h4>'}<table class="spu s2"><tr><th>스킬</th><th>추가 필요 정신력</th><th>효과</th><th>증가 효과</th><th></th></tr>${W9.map(z => `<tr><td>${gl(z.g)}</td><td>${z.need ? `${z.need}${left > 0 ? `<small>점유량 ${z.c}</small>` : ''}` : '<span class="up">바로 추가 가능</span>'}</td><td>${tx(z.g)}</td><td>${spGd(z)}</td><td><button class="btn" data-ka="${esc(z.g.n)}">추가해 보기</button></td></tr>`).join('')}</table><div class="zrbt">${spTr('accessory.amulet', '정신력 목걸이 거래소', W9)}${spTr('armour.chest', '정신력 갑옷 거래소', W9)}</div>` : m ? '<p class="dim">추천할 정신력 젬이 없어요.</p>' : ''}`;
  // DPS 화면: 탭 위 전체 정신력, 추천은 바꿔 끼우기
  const H0 = df ? '' : `<div class="sptt"><span>전체 정신력</span><b class="${left < 0 ? 'dn' : ''}">${q.s} / ${q.t}</b><small>퀘스트 ${s.budget} + 장비·패시브 ${q.t - s.budget}</small><b>${left >= 0 ? `${left} 남음` : `${-left} 모자람`}</b></div>`;
  if (m === 3) return `<div class="dp-w">${spSwT(left)}</div>`;
  return `<div class="dp-w">${m === 2 ? '' : `${m ? H0 : '<h4 class="dp-h">사용 중인 정신력 스킬 젬</h4>'}${H1}`}${m === 1 ? '' : H2}</div>`;
}
// 켜 둔 정신력 젬을 빼고 대신 넣었을 때 DPS가 오르는 젬. 남은 정신력으로 바로 넣을 수 있는 것도 함께
const spSw = () =>
  memo('spsw' + rset(), () => {
    const c = rCx(),
      o = { boss: S.boss, q: S.q, uni: c.u, part },
      x0 = X && K.calc(c.q, o, c.L),
      left = r.S.tot - r.S.spent,
      L = [];
    if (!x0) return L;
    const run = use => {
      const x = K.calc({ ...c.q, S: { ...c.q.S, use } }, o, c.L);
      return x ? [x.a.dps / Math.max(1, x0.a.dps) - 1, x.b.dps / Math.max(1, x0.b.dps) - 1] : [0, 0];
    };
    for (const z of spUp()) {
      const nw = { g: z.g, k: '', c: z.c, sup: [], lin: [] };
      if (z.c <= left) L.push({ e: null, z, a: z.a, b: z.b });
      for (const e of r.S.use) {
        if (z.c > left + e.c) continue;
        const [a, b] = run([...r.S.use.filter(u => u !== e), nw]);
        if (a >= 0.005 || b >= 0.005) L.push({ e, z, a, b });
      }
    }
    // 젬마다 가장 좋은 자리 하나. 같으면 정신력을 덜 빼는 쪽
    const B = new Map();
    for (const w of L) {
      const p = B.get(w.z.g),
        v = w.a + w.b * 0.5;
      if (!p || v > p.v + 0.0005 || (Math.abs(v - p.v) <= 0.0005 && (w.e ? w.e.c : 0) < (p.e ? p.e.c : 0))) B.set(w.z.g, { ...w, v });
    }
    return [...B.values()].sort((p, q) => q.v - p.v).slice(0, 6);
  });
const spSwT = left => {
  const L = spSw(),
    U9 = L.map(w => w.z);
  return `${L.length ? `<p class="dim">켜 둔 정신력 젬을 빼고 그 자리에 넣었을 때 DPS가 더 오르는 젬이에요.</p><table class="spu s3"><tr><th>장착 중</th><th>바꿀 젬</th><th>정신력</th><th>효과</th><th>DPS 변화</th><th></th></tr>${L.map(w => `<tr><td>${w.e ? `${gl(w.e.g)}<small>${w.e.c}</small>` : `<span class="dim">남은 정신력 ${left}</span>`}</td><td>${gl(w.z.g)}</td><td>${w.z.c}<small>${left + (w.e ? w.e.c : 0) - w.z.c} 남음</small></td><td>${esc((S.lang === 'en' ? w.z.g.d : TIPS && TIPS.G[w.z.g.n]) || roleOf(w.z.g))}</td><td>${spGd({ ...w, g: w.z.g })}</td><td>${w.e ? `<button class="btn" data-ksw="${esc(w.e.g.n + '|' + w.z.g.n)}">바꿔 보기</button>` : `<button class="btn" data-ka="${esc(w.z.g.n)}">추가해 보기</button>`}</td></tr>`).join('')}</table>` : '<p class="dim">지금 켜 둔 젬보다 DPS가 더 오르는 정신력 젬이 없어요.</p>'}<h4 class="dp-h">정신력이 붙는 장비 찾기</h4><div class="zrbt">${spTr('armour.chest', '정신력 갑옷 거래소', U9.length ? U9 : [{ need: 30 }])}${spTr('accessory.amulet', '정신력 목걸이 거래소', U9.length ? U9 : [{ need: 30 }])}</div>`;
};
const spLs = () => {
  const s = r.S;
  if (!s.sets) return '';
  return `<div class="spls">${s.sets.map((q, i) => `<div><span>${s.sets.length > 1 ? tag2(i + 1) : ''}</span><b class="${q.s > q.t ? 'dn' : ''}">${q.s}/${q.t}</b><small>${[...q.l.map(z => `${esc(gn(z.g))} ${z.c}`), ...(s.sa ? [`그 밖 ${s.sa}`] : [])].join(' + ') || '켠 스킬 없음'}</small></div>`).join('')}</div>${Object.keys(S.ws.sp || {}).length ? `<p class="dim">PoB 코드에는 전부 두 세트 공용이라 합계가 ${s.all}이에요. 게임에서 다 켤 수 없는 값이라 세트별로 나눠 켠 것으로 계산했어요. 무기 세트 탭에서 바꿀 수 있어요.</p>` : ''}`;
};
const spTr = (cat, t, L) => {
  const v = Math.min(...L.map(z => z.need || 30)),
    Z = trS();
  return `<a class="btn" target="_blank" rel="noopener noreferrer" href="${esc(turl({ status: { option: Z.st }, stats: [{ type: 'and', filters: [{ id: 'explicit.stat_3981240776', value: { min: Math.max(30, Math.min(50, v)) } }] }], filters: { type_filters: { filters: { category: { option: cat }, rarity: { option: 'nonunique' } } }, ...trPr() } }))}">${t}</a>`;
};
// 전투 대상이 때릴 때 평균 피해 추정(역방향, monsterDamageTable 기반 레벨+등급 placeholder. 개별 보스 스킬 데이터 아님)
const foeHitBlock = d => {
  const foe = K.FOE[S.boss];
  if (!foe) return '';
  const lv = !foe.g && S.lv < 65 ? S.lv : foe.lv,
    fh = K.foeHit(foe, lv);
  if (!fh) return '';
  const weak = Math.min(d.ph, ...d.hit),
    ndR = weak ? Math.round((fh.dmg / weak) * 100) : 0,
    chR = d.ch === Infinity ? 0 : Math.round((fh.chaos / d.ch) * 100),
    danger = ndR >= 100 || chR >= 100;
  return `<p class="dim">${esc(foeN(S.boss))}의 평균 공격 추정(레벨 ${lv}, ${foe.tier === 'pinnacle' ? '피나클' : foe.tier === 'boss' ? '맵 보스' : '일반 몬스터'} 등급으로 추정, 개별 스킬 데이터 아님): 비카오스 ${fm(fh.dmg)}<small>(버티는 한계의 ${ndR}%)</small>${fh.chaos ? `, 카오스 ${fm(fh.chaos)}<small>(${d.ch === Infinity ? '면역' : `${chR}%`})</small>` : ''}${danger ? ' <b class="dn">한 번에 버티기 어려워요.</b>' : ''}</p>`;
};
// ---- 생존 탭
function defv() {
  const d = rDf(),
    c = rCx().s,
    H = hits(d),
    fin = H.filter(z => z[1] !== Infinity),
    mx = Math.max(...fin.map(z => z[1])),
    low = fin[0],
    n = v => fm(Math.round(v)),
    pn2 = { h: '투구', b: '갑옷', g: '장갑', t: '장화', s: (r.E.find(s => s.id === 'Weapon 2') || {}).key === 'Focus|' ? '집중구' : '방패' },
    ks = Object.keys(pn2).filter(k => d.part[k].some(v => v)),
    cols = [
      ['방어도', 0],
      ['회피', 1],
      ['에너지 보호막', 2]
    ].filter(z => ks.some(k => d.part[k][z[1]])),
    cr = costRows(d),
    ms = Math.round((d.ms - 1) * 1000) / 10;
  const sg = v => (v ? (v > 0 ? '+' : '−') + Math.abs(v) : '0'),
    src = c
      ? [
          ['캠페인 감소', c.R.pen],
          ['퀘스트 보상', c.R.quest],
          ['패시브', c.R.tree],
          ['전직', c.R.asc],
          ['고유 장비', c.R.uniq],
          ['장비 기본 옵션', c.R.base],
          ['장비 옵션', c.gear],
          ['깃발', c.R.ban || [0, 0, 0, 0]],
          ['호신부·플라스크', c.R.chm || [0, 0, 0, 0]],
          ['부여 스킬', c.R.gsk || [0, 0, 0, 0]]
        ].filter(z => z[1].some(v => v))
      : [],
    sum = [0, 1, 2, 3].map(i => src.reduce((a, z) => a + z[1][i], 0)),
    oth = c ? c.t.map((v, i) => v - sum[i]) : [];
  const kv = Z =>
    `<div class="dp-k">${Z.filter(Boolean)
      .map(
        z =>
          `<div${z[4] ? ' class="w"' : ''}${z[2] ? ` title="${z[2]}"` : ''}><span>${z[0]}</span><b class="${z[3] || ''}">${z[1]}</b></div>`
      )
      .join('')}</div>`;
  const B = `<section class="zrp dp-l"><div class="zrh"><h3>최대 피격 한계</h3><small>한 번에 버티는 피해</small></div><div class="dp-s">${H.map(z => `<div class="dp-x"><span>${z[0]}</span><small title="${z[3]}">${z[3].replace(/^방어도로 /, '')}</small>${rBar(z[1] === Infinity ? 100 : (z[1] / mx) * 100, z[2])}<b>${hv(z[1])}</b></div>`).join('')}${low ? `<p class="dp-y"><b>${low[0]} 피해에 가장 약해요.</b> ${low === H.find(z => z[0] === low[0]) && low[2] === '#dce2ea' ? '생명력이나 방어도를 먼저 올리세요.' : low[2] === RCL()[3] ? '카오스 저항이나 생명력을 올리세요.' : `${low[0]} 저항을 75%까지 채우세요.`}</p>` : ''}${foeHitBlock(d)}
  <h4>생존력</h4>${kv([
    ['생명력', n(d.life), d.life > 1 && d.incL ? `증가 ${d.incL}%` : ''],
    ['막기 확률', `${d.blk || 0}%`, d.blk ? `최대 ${d.blx}%${d.blo ? `, ${d.blo}% 넘침` : ''}` : ''],
    ['방어도', n(d.ar), d.dr > 0.005 ? `물리 ${Math.round(d.dr * 100)}% 감소 (버티는 한계 피해 기준)` : ''],
    ['회피', n(d.ev)],
    ['에너지 보호막', n(d.es)],
    ['룬 수호', n(d.ward || 0)]
  ])}
  <h4>이동·상태 이상</h4>${kv([
    [
      '이동 속도',
      `${ms > 0 ? '+' : ms < 0 ? '−' : ''}${Math.abs(ms)}%`,
      [d.pen ? `방어구 무게 −${d.pen}%` : '', d.msi ? `옵션 ${d.msi > 0 ? '+' : '−'}${Math.abs(d.msi)}%` : '이동 속도 옵션 없음']
        .filter(Boolean)
        .join(', '),
      ms < 0 ? 'dn' : ms >= 20 ? 'up' : ''
    ],
    ['기절 한계치', n(d.stn), '높을수록 덜 기절해요'],
    ['상태 이상 한계치', n(d.ail), '높을수록 덜 얼고 감전돼요']
  ])}
  <h4>자원</h4>${kv([
    ['마나', d.mana ? n(d.mana) : '없음'],
    ['힘 / 민첩 / 지능', `${d.str} / ${d.dex} / ${d.int}`, '', '', 1]
  ])}${cr}</div></section>`;
  const w = IM && ADV ? ADV.W.find(q => q.key === 'res') : null;
  const rt = c
    ? `<table class="zrt2"><tr><th></th>${REL.map(t => `<th>${t}</th>`).join('')}</tr>${[...src, ...(oth.some(v => v) ? [['그 밖', oth]] : [])].map(([t, v]) => `<tr><td>${t}</td>${v.map(q => `<td>${sg(q)}</td>`).join('')}</tr>`).join('')}<tr class="tot"><td>합계</td>${c.t.map(v => `<td>${v}</td>`).join('')}</tr><tr><td>최대까지</td>${c.t
        .map((v, i) => {
          const g = c.cap[i] - v;
          return i === 3 && c.imm
            ? '<td class="up">면역</td>'
            : `<td class="${g > 0 ? 'dn' : 'up'}">${g > 0 ? `${g} 부족` : g ? `${-g} 남음` : '최대'}</td>`;
        })
        .join(
          ''
        )}</tr></table>${w && w.m[1].some(z => z[0] < 3) ? '<div class="zrbt"><button class="btn go" data-rf="1">룬으로 맞추기</button></div>' : ''}`
    : '';
  // 방어: 부위 다섯 줄과 방어도·회피·에너지 보호막·룬 수호 네 칸은 값이 없어도 늘 같은 자리에 둔다
  const PK = ['h', 'b', 'g', 't', 's'],
    gs = [0, 1, 2, 3].map(i => PK.reduce((a, k) => a + (d.part[k][i] || 0), 0)),
    fx = [d.ar, d.ev, d.es, d.ward || 0].map(v => Math.round(v)),
    ds = v => (v ? v.toLocaleString() : '<span class="no">-</span>'),
    dg = v => (v ? `${v > 0 ? '+' : '−'}${Math.abs(v).toLocaleString()}` : '<span class="no">-</span>'),
    tr9 = (t, V, c = '') => `<tr${c ? ` class="${c}"` : ''}><td>${t}</td>${V.map(v => `<td>${v}</td>`).join('')}</tr>`;
  const at = `<table class="zrt2 dfx"><tr><th>부위</th><th>방어도</th><th>회피</th><th>에너지 보호막</th><th>룬 수호</th></tr>${PK.map(k =>
    tr9(
      pn2[k],
      [0, 1, 2, 3].map(i => ds(d.part[k][i]))
    )
  ).join('')}${tr9(
    '패시브와 그 밖',
    fx.map((v, i) => dg(v - gs[i]))
  )}${tr9(
    '최종',
    fx.map(v => v.toLocaleString()),
    'tot'
  )}</table>${d.mc?.eb ? '<p>핵심 노드 효과로 에너지 보호막이 전부 마나로 바뀌어서 최종이 0이에요.</p>' : ''}<p class="dim">부위 수치는 퀄리티와 그 장비의 옵션까지 넣은 값이에요.${IM || GM ? '' : ' 추천 장비 기준이라 실제 장비와 다를 수 있어요.'}</p>${
    d.cond.length
      ? `<p class="dim">조건부라 뺀 것: ${[...new Set(d.cond)]
          .slice(0, 5)
          .map(l => esc(T((D.S.find(z => z[0] === l) || [])[1], l)))
          .join(', ')}</p>`
      : ''
  }`;
  const T9 = [
    ['저항', '', rt && `<div class="dp-w">${rt}</div>`],
    [
      '방어',
      '',
      `<div class="dp-w">${at}<p class="dim">최대 피격 한계는 생명력${d.es ? '과 에너지 보호막이' : '이'} 가득 찬 상태에서 한 번에 버티는 피해예요. 막기, 회피, 피해 감소 버프와 조건부 옵션은 넣지 않았어요.</p></div>`
    ],
    ['사용 중인 정신력 젬', `${r.S.spent}/${r.S.tot}`, spTab(1, 1)],
    ['추가 추천 정신력 젬', '', spTab(1, 2)]
  ];
  if (!T9[dfTb][2]) dfTb = 1;
  dpDraw($('t-def'), `${dpHd}${c ? resN(1, [c]) : ''}`, B, T9, dfTb, 'dft');
}
