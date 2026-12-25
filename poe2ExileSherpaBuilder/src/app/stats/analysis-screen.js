// ---- 분석: 전체 점검 결과 → 문제 부위 → 고쳐야 할 것 → 상세 설명. 빌드 보기와 레벨링 가이드가 같이 쓴다
const ANA = [
    ['res', '저항'],
    ['gear', '장비'],
    ['jewel', '주얼'],
    ['tree', '패시브'],
    ['asc', '전직'],
    ['gem', '스킬'],
    ['spi', '정신력'],
    ['ws', '무기 세트 2']
  ],
  AGO = { res: 'gear', gear: 'gear', jewel: 'gear', tree: 'tree', asc: 'asc', gem: 'gem', spi: 'gem', ws: 'gem' };
// 바꿨을 때의 DPS, 생존, 저항. q: 바꿀 장비 E, 고유 uni, 보조 젬 U, 노드 L
const anV = (q = {}) => {
  const uni = q.uni || WU,
    L = q.L || nodes,
    z = { ...r, ...(q.E ? { E: q.E } : {}), ...(q.U ? { U: q.U } : {}) },
    a = RR0.solve(z, [{ nodes: L, slots: z.E, uni }])[0],
    d = DFN(z, L, uni, a);
  z.at3 = DFN(z, L, uni, null);
  const x = X && K.calc(z, { boss: S.boss, q: S.q, uni, part }, L);
  return {
    d: x ? x.a.dps : 0,
    c: x ? x.b.dps : 0,
    s: K.surv.run(z, L, uni),
    r: a.v,
    m: a.v.reduce((p, v, i) => p + (i === 3 && a.imm ? 0 : Math.max(0, a.cap[i] - v) * (i === 3 ? 0.6 : 1)), 0),
    life: d.life,
    es: d.es || 0
  };
};
let anB0 = null;
const anB = () => {
  if (!anB0 || anB0.r !== r || anB0.X !== X) anB0 = { r, X, v: anV() };
  return anB0.v;
};
const anSg = (v, u = '') => `${v > 0 ? '+' : '−'}${Math.abs(v).toLocaleString()}${u}`,
  anPc = d => (Math.abs(d) < 0.0005 ? 0 : d);
// 수치 표: 바뀌는 것만. 줄마다 [이름, 지금, 바꾼 뒤, 차이, 좋아졌나]
function anT(v) {
  const b = anB(),
    O = [],
    p = (n, x, y) => {
      const d = x ? y / x - 1 : 0;
      O.push([n, fm(x), fm(y), anPc(d) ? rPc(d) : '-', anPc(d) ? d > 0 : null]);
    };
  if (X && !(GM && S.nm)) {
    p('DPS', b.d, v.d);
    if (Math.abs(b.c / Math.max(1, b.d) - v.c / Math.max(1, v.d)) > 0.005) p('조건 충족 시 DPS', b.c, v.c);
  }
  {
    const d = b.s ? v.s / b.s - 1 : 0;
    O.push(['생존', '100%', `${Math.round((1 + d) * 100)}%`, anPc(d) ? rPc(d) : '-', anPc(d) ? d > 0 : null]);
  }
  for (const [n, k] of [
    ['생명력', 'life'],
    ['에너지 보호막', 'es']
  ])
    if (Math.round(b[k]) !== Math.round(v[k]))
      O.push([
        n,
        Math.round(b[k]).toLocaleString(),
        Math.round(v[k]).toLocaleString(),
        anSg(Math.round(v[k]) - Math.round(b[k])),
        v[k] > b[k]
      ]);
  REL.forEach((n, i) => {
    if (b.r[i] !== v.r[i]) O.push([`${n} 저항`, `${b.r[i]}%`, `${v.r[i]}%`, anSg(v.r[i] - b.r[i], '%'), v.r[i] > b.r[i]]);
  });
  return O;
}
// 목록 오른쪽에 적는 값. 더 많이 좋아지는 쪽을 앞에 둔다
const anG = v => {
    const b = anB(),
      d = b.d ? v.d / b.d - 1 : 0,
      s = b.s ? v.s / b.s - 1 : 0,
      A = [
        ['DPS', d],
        ['생존', s]
      ]
        .filter(z => Math.abs(z[1]) >= 0.005)
        .sort((x, y) => y[1] - x[1]);
    return A.map(([n, x]) => `<span class="${x > 0 ? 'up' : 'dn'}">${n} ${rPc(x)}</span>`).join('');
  },
  anSc = v => {
    const b = anB();
    return (b.d ? v.d / b.d - 1 : 0) + (b.s ? v.s / b.s - 1 : 0) * 0.6 + ((b.m || 0) - (v.m || 0)) * 0.015;
  };
const anF = (t, s, v, o = {}) => ({ t, s, v, g: v ? anG(v) : '', ...o }),
  anLs = s => (s.im ? s.im.lines : s.mods.map(m => m[0])).map(koL),
  anNm = s => {
    const u = uOf(s);
    return u
      ? gn(u)
      : s.im?.rar === 'NONE'
        ? '비어 있음'
        : s.im && s.im.rar !== 'NONE'
          ? s.im.name && s.im.name !== 'Custom' && s.im.name !== s.im.base
            ? s.im.name
            : T(s.im.bk, s.im.base)
          : s.base
            ? bn(s.base)
            : sn(s);
  };
// 지금 끼운 희귀 장비의 옵션 하나를 바꾸거나 빈자리에 붙여 본다. 직접 만들 수 없는 것(고유, 타락)은 뺀다
function anAf(id, re, ty) {
  if (!AF || !KOI) return null;
  const s = r.E.find(s => s.id === id),
    im = s && s.im;
  if (!s || uOf(s) || (im && im.rar === 'NONE') || corOf(s)) return null;
  const base = im ? im.base : s.base?.[0];
  if (!base || !AF.B[base]) return null;
  const a = affs(base).find(
    a => !a.d && a.p === (ty === 'P') && a.top[1].length === 1 && re.test(a.top[1][0]) && a.t.some(t => t[0] <= S.lv)
  );
  if (!a) return null;
  const k = rbDef(a),
    line = midl(a.t[k][1][0]),
    R = rowsOf(s).filter(o => o.g === ty),
    L0 = im ? im.lines : s.mods.map(m => m[0]);
  if (R.some(o => o.L.some(z => re.test(z.src || z.l)))) return null;
  const put = del => {
    const L = [...L0.filter((_, i) => !del.includes(i)), line];
    return slotE(
      s,
      im
        ? {
            ...s,
            im: {
              ...im,
              lines: L,
              inf: im.inf
                ? [...im.inf.filter((_, i) => !del.includes(i)), { raw: [line], src: line, g: ty, tg: '', cs: 0 }].map((z, i) => ({
                    ...z,
                    i
                  }))
                : im.inf
            }
          }
        : { ...s, mods: L.map(l => [l, l]) }
    );
  };
  if (R.length < 3) return { s, a, k, line, v: anV({ E: put([]) }), del: null };
  const C = R.map(o => ({ o, i: o.L.map(z => z.i) }))
    .filter(z => z.i.every(i => i >= 0 && i < L0.length))
    .map(z => ({ ...z, v: anV({ E: put(z.i) }) }))
    .sort((x, y) => anSc(y.v) - anSc(x.v))[0];
  return C ? { s, a, k, line, v: C.v, del: C.i.map(i => L0[i]) } : null;
}
const anAFx = (id, re, ty, w) => {
  const z = anAf(id, re, ty);
  if (!z) return null;
  const n = sn(z.s),
    l = koL(z.line),
    b9 = anB(),
    lo = REL.map((q, i) => [q, z.v.r[i], b9.r[i]]).filter(q => q[1] < q[2] && q[1] < 75);
  return anF(z.del ? `${n}: 옵션 1개 바꾸기` : `${n}: 빈자리에 옵션 붙이기`, l, z.v, {
    free: !z.del,
    w: z.del
      ? `지금 옵션 가운데 빼도 손해가 가장 작은 것을 골랐어요. ${lo.length ? `대신 ${lo.map(q => `${q[0]} 저항`).join(', ')}이 내려가니 다른 부위에서 채워야 해요. ` : ''}${w}`
      : `${ty === 'P' ? '접두' : '접미'} 자리가 비어 있어서 다른 옵션을 안 빼도 돼요. ${w}`,
    f: [anNm(z.s), z.del ? z.del.map(koL) : [ty === 'P' ? '빈 접두' : '빈 접미']],
    o: [anNm(z.s), [l]],
    b: '장비 시뮬레이션에서 보기',
    act: { sim: { id, a: z.a.i, k: z.k, line: z.line, del: z.del, ty } }
  });
};
const anBst = (L, n = 3) =>
  L.filter(Boolean)
    .sort((a, b) => anSc(b.v) - anSc(a.v))
    .slice(0, n);
const anRec = s => {
  if (!s.rec) return null;
  const o = { ...s, im: undefined, base: s.rec.base, mods: s.rec.mods },
    uni = { ...WU };
  delete uni[s.id];
  const v = anV({ E: slotE(s, o), uni });
  return anF(s.im?.rar === 'NONE' ? `${sn(s)}: 추천 희귀 끼우기` : `${sn(s)}: 추천 희귀로 바꾸기`, recMods(s), v, {
    w: '지금 레벨에서 이 부위에 노릴 만한 옵션이에요.',
    f: [anNm(s), anLs(s)],
    o: [bn(s.rec.base), s.rec.mods.map(EDC)],
    b: '추천 장비 끼워 보기',
    act: { ax: { rr: s.id } }
  });
};
const anUq = (s, u, p) =>
  anF(`${sn(s)}: ${gn(u)} 끼우기`, T(u.bk, u.b), anV({ uni: { ...WU, [s.id]: u } }), {
    w: p ? `유저 ${p}%가 쓰는 고유 아이템이에요.` : '이 빌드와 잘 맞는 고유 아이템이에요.',
    f: [anNm(s), s.im && s.im.rar === 'NONE' ? [] : anLs(s)],
    o: [fulN(u), u.m.slice(0, 6).map(i => jrg(T(D.S[i][1], D.S[i][0])))],
    b: '장착해 보기',
    act: { ax: { u: [s.id, u.n] } }
  });
const anRr = (s, n = 3) =>
  [
    anRec(s),
    ...(REC[s.id] || [])
      .filter(z => z.u !== uOf(s) && !z.x && lvOk(z.u.l))
      .slice(0, 4)
      .map(z => anUq(s, z.u, z.pct))
  ]
    .filter(z => z && anSc(z.v) > 0.005)
    .sort((a, b) => anSc(b.v) - anSc(a.v))
    .slice(0, n);
const anSup = del => {
  const U0 = r.U.main.filter(q => q.s !== del),
    nm0 = U0.map(q => q.s.n),
    run = z => anV({ U: { ...r.U, main: [...U0, z] } }),
    b = anB();
  return AV.supRank(r, SYN.near || SYN.on, z => run(z).d / Math.max(1, b.d) - 1)
    .filter(z => z.s !== del && !z.s.L && z.g > 0.005)
    .slice(0, 3)
    .map(z =>
      anF(
        del ? `${gn(del)} 빼고 ${gn(z.s)} 꽂기` : `빈 소켓에 ${gn(z.s)} 꽂기`,
        yT(z.y) ? `시너지: ${yT(z.y)}` : z.pct ? `유저 ${z.pct}%가 써요` : '',
        run(z),
        {
          w: [
            yT(z.y) ? `${gn(r.P.g)} 시너지: ${yT(z.y)}.` : '',
            z.pct ? `유저 ${z.pct}%가 써요.` : '',
            z.s.T ? `미가공 보조 젬 ${z.s.T}레벨로 만들어요.` : ''
          ]
            .filter(Boolean)
            .join(' '),
          f: del ? [gn(del), []] : ['빈 소켓', []],
          o: [gn(z.s), []],
          b: del ? '바꾸기' : '꽂기',
          act: { ax: { gx: [...nm0, z.s.n] } }
        }
      )
    )
    .sort((x, y) => (SYN.on.size ? 0 : anSc(y.v) - anSc(x.v)));
};
const anNo = (t, s, w = '', o = {}) => anF(t, s, null, { w, ...o });
// 저항: 부위마다 붙이거나 바꿔 보고 가장 좋은 세 가지
const anRs = i => {
  const RX = [
      /^\+\([\d.-]+\)% to Fire Resistance$|^\+\d+% to Fire Resistance$/,
      /^\+\([\d.-]+\)% to Cold Resistance$|^\+\d+% to Cold Resistance$/,
      /^\+\([\d.-]+\)% to Lightning Resistance$|^\+\d+% to Lightning Resistance$/,
      /^\+\([\d.-]+\)% to Chaos Resistance$|^\+\d+% to Chaos Resistance$/
    ][i],
    O = [];
  if (i < 3 && RNS) {
    const q = rnFix(),
      k = Object.keys(q.R || {});
    if (k.length)
      O.push(
        anF(
          '룬으로 맞추기',
          k.map(id => sn(r.E.find(s => s.id === id))).join(', '),
          (E9 => {
            E9.swap = r.E.swap;
            return anV({ E: E9 });
          })(r.E.map(s => (q.R[s.id] ? rnPut({ ...s, rn: undefined }, q.R[s.id]) : s))),
          {
            w: '빈 룬 소켓이나 바꿔도 되는 룬에 저항 룬을 넣어요. 장비를 안 바꿔도 돼서 가장 싸요.',
            f: ['지금 룬', []],
            o: ['저항 룬', k.map(id => `${sn(r.E.find(s => s.id === id))}: ${q.R[id].map(n => T(KOI.R?.[n], n)).join(', ')}`)],
            b: '룬으로 맞추기',
            act: { rf: 1 }
          }
        )
      );
  }
  {
    const n = O.length,
      b = anB();
    O.push(
      ...r.E.filter(s => !/^Weapon/.test(s.id))
        .map(s => anAFx(s.id, RX, 'S', ''))
        .filter(z => z && z.v.m < b.m - 3)
    );
    O.splice(0, O.length, ...anBst(O, 3 + n));
  }
  const em = r.E.some(s => !WU[s.id] && s.im?.rar === 'NONE');
  return O.length
    ? O
    : em
      ? [
          anNo(
            '빈 장비부터 채우기',
            `${REL[i]} 저항이 붙은 걸로 고르세요`,
            '비어 있는 칸이 있어서 장비만 채워도 저항이 많이 올라요.',
            GM ? { b: '장비 자동 채우기', act: { gd: 'recgear' } } : {}
          )
        ]
      : [anNo(`${REL[i]} 저항이 붙은 장비로 바꾸기`, '반지, 목걸이, 허리띠부터 보세요', '지금 장비에는 저항을 더 붙일 자리가 없어요.')];
};
// 불러온 캐릭터의 점검 결과를 부위별로 정리한다. F는 누를 때 계산한다
function anIm() {
  const W = ADV.W,
    O = [],
    put = (l, a, k, p, t, F, tab) => O.push({ l, a, k, p, t, F, tab, w: null }),
    S9 = id => r.E.find(s => s.id === id),
    part9 = ADV.tr?.part,
    pF = () => {
      const p = part9,
        big = L =>
          L.map(i => E.N.get(i))
            .filter(n => n.t === 1 || n.t === 2)
            .map(nm),
        b = anB(),
        v = { ...anV({ L: p.L }), d: b.d * (1 + p.d), s: b.s * (1 + p.sv) };
      return [
        anF(
          p.del.length ? `노드 ${p.del.length}점 옮기기` : `남은 ${p.add.length}점 찍기`,
          big(p.add).slice(0, 3).join(', ') || '작은 노드',
          v,
          {
            w: p.del.length
              ? '효율이 낮은 노드를 빼고 더 좋은 곳에 찍어요. 키스톤, 주얼 근처, 시너지 노드는 그대로 둬요.'
              : '남은 포인트를 이 빌드에 좋은 노드부터 찍어요.',
            f: [p.del.length ? `빼는 노드 ${p.del.length}점` : '안 찍은 포인트', big(p.del)],
            o: [`찍는 노드 ${p.add.length}점`, big(p.add)],
            b: p.del.length ? '한 번에 바꾸기' : '한 번에 찍기',
            act: { fx: 'part' }
          }
        )
      ];
    };
  let nd = 0;
  for (const w of W) {
    const m = w.m,
      k = m[0],
      s = w.t === 'gear' && S9(w.key),
      id = ckK(w),
      P = (a, p, t, F, tab) => put(w.lv, a, id, p, t, F, tab);
    if (k === 'res')
      for (const [i, d] of m[1]) put(i < 3 ? 2 : 1, 'res', 'res' + i, `${REL[i]} 저항`, `최대치까지 ${d}% 부족`, () => anRs(i));
    else if (k === 'node') {
      if (nd++) continue;
      const L = W.filter(q => q.m[0] === 'node');
      put(
        1,
        'tree',
        'node',
        '효율이 낮은 노드',
        `${L.slice(0, 3)
          .map(q => nm(E.N.get(q.key)))
          .join(', ')}${L.length > 3 ? ` 외 ${L.length - 3}개` : ''}`,
        pF
      );
    } else if (k === 'free')
      P(
        'tree',
        '패시브 포인트',
        `안 찍은 포인트 ${m[1]}점`,
        part9 ? pF : () => [anNo(`남은 ${m[1]}점 찍기`, `레벨 ${S.lv}과 캠페인 보상 기준`)]
      );
    else if (k === 'sock')
      P(
        'jewel',
        '주얼 슬롯',
        `빈 슬롯 ${m[1]}개`,
        () =>
          !JD
            ? []
            : jRec()
                .slice()
                .reverse()
                .map(z => {
                  const nd9 = jSock().find(i => !jAt(i)),
                    l = z.l,
                    x =
                      X &&
                      K.calc(
                        { ...r, J: [...(r.J || []), { lines: l, tr: [], node: nd9 ?? 0 }] },
                        { boss: S.boss, q: S.q, uni: WU, part },
                        nodes
                      ),
                    b = anB();
                  return anF(
                    `추천 ${jbn(z.b)} 끼우기 (옵션 ${z.n}개)`,
                    l.slice(0, 2).map(jko).join(', '),
                    { ...b, d: x ? x.a.dps : b.d, c: x ? x.b.dps : b.c },
                    {
                      w: '이 빌드의 DPS를 가장 많이 올리는 옵션 조합이에요. 수치는 가장 높은 값 기준이에요.',
                      f: ['빈 주얼 슬롯', []],
                      o: [jbn(z.b), l.map(jko)],
                      b: '끼워 보기',
                      act: { jw: { n: z.n, nd: nd9 } }
                    }
                  );
                }),
        'jewel'
      );
    else if (k === 'key')
      P('tree', nm(E.N.get(m[1])), '쓰는 유저가 거의 없는 키스톤', () => {
        const L = nodes.filter(i => i !== m[1]);
        return [
          anF('이 키스톤 빼 보기', '패시브 화면에서 직접 빼세요', anV({ L }), {
            w: '노린 조합이 있으면 그대로 두세요.',
            f: [nm(E.N.get(m[1])), E.N.get(m[1]).s.map(i => T(D.S[i][1], D.S[i][0]))],
            o: ['키스톤 없음', []],
            go: m[1]
          })
        ];
      });
    else if (k === 'empty') P('gear', sn(s), '비어 있어요', () => (anRr(s).length ? anRr(s) : [anRec(s)].filter(Boolean)));
    else if (k === 'weak') P('gear', sn(s), m[1] ? `${gn(WU[s.id])}보다 좋은 장비가 있어요` : '옵션이 이 빌드에 안 맞아요', () => anRr(s));
    else if (k === 'uniq')
      P('gear', sn(s), `유저 ${m[2]}%가 ${gn(m[1])}${josa(gn(m[1])) === '이' ? '을' : '를'} 써요`, () => [anUq(s, m[1], m[2])]);
    else if (k === 'move')
      P('gear', sn(s), '이동 속도 옵션이 없어요', () => [
        anAFx('Boots', /increased Movement Speed$/, 'P', '피하기가 훨씬 쉬워져요.') ||
          anNo('이동 속도 붙은 장화로 바꾸기', '이동 속도 30% 이상', '피하기가 훨씬 쉬워져요.')
      ]);
    else if (k === 'pool')
      P('gear', sn(s), `${PLN[m[1]][2]} 옵션이 없어요`, () => [
        anAFx(
          s.id,
          [
            /^\+\([\d.-]+\) to maximum Life$|^\+\d+ to maximum Life$/,
            /^\+\([\d.-]+\) to maximum Energy Shield$|^\+\d+ to maximum Energy Shield$/,
            /^\+\([\d.-]+\) to maximum Mana$|^\+\d+ to maximum Mana$/
          ][m[1]],
          'P',
          plWhy()
        ) ||
          anNo(
            `${PLN[m[1]][2]} 붙은 ${sn(s)}${josa(sn(s)) === '이' ? '으로' : '로'} 바꾸기`,
            `${PLN[m[1]][2]} +${m[2]}이면 생존 ${rPc(m[3])}`,
            plWhy()
          )
      ]);
    else if (k === 'gb')
      P('gear', '양손 무기', '보조 장비와 같이 들 수 없어요', () => [
        anNo(
          '키스톤 거인의 피 찍기',
          '패시브에서 찍거나 장갑 나무손가락을 끼우세요',
          '이 키스톤이 있어야 양손 무기를 한 손에 들 수 있어요.'
        )
      ]);
    else if (k === 'lv')
      P('gem', gn(r.P.g), `젬 레벨 ${m[1]}, ${m[2]}까지 쓸 수 있어요`, () => [
        anNo(`${m[2]}레벨 젬으로 올리기`, '미가공 스킬 젬으로 올려요', '젬 레벨은 DPS에 가장 크게 들어가요.')
      ]);
    else if (k === 'few') P('gem', `${gn(r.P.g)} 보조 젬`, `빈 소켓 ${m[1]}개`, () => anSup(null));
    else if (k === 'swap') P('gem', `${gn(r.P.g)} 보조 젬`, `${gn(m[1])}: 효율이 낮아요`, () => anSup(m[1]));
    else if (k === 'miss')
      P('gem', gn(m[1]), `유저 ${m[2]}%가 쓰는데 없어요`, () => [anNo(`${gn(m[1])} 넣기`, '스킬 칸이 남으면 넣어 보세요')]);
    else if (k === 'left' || k === 'pop') {
      const z = k === 'left' ? m[3] : m[1],
        q = spUp().find(y => y.g === z.g),
        b = anB();
      P('spi', k === 'left' ? '남은 정신력' : gn(z.g), k === 'left' ? `${m[1]} 남아 있어요` : `유저 ${z.pct}%가 쓰는데 없어요`, () => [
        anF(
          `${gn(z.g)} 켜기`,
          k === 'pop' && m[2] > 0 ? `정신력 ${m[2]} 부족` : `정신력 ${z.c} 사용`,
          q ? { ...b, d: b.d * (1 + q.a), c: b.c * (1 + q.b) } : null,
          {
            w: q && q.a < 0.005 && q.b >= 0.005 ? `조건을 채우면 DPS ${spc(q.b)}예요.` : q?.k || '',
            f: [`정신력 ${r.S.spent} / ${r.S.tot}`, r.S.use.map(y => gn(y.g))],
            o: [`정신력 ${r.S.spent + z.c} / ${r.S.tot}`, [gn(z.g)]],
            ...(k === 'pop' && m[2] > 0 ? {} : { b: '켜기', act: { ax: { sx: z.g.n } } })
          }
        )
      ]);
    } else if (k === 'over')
      P('spi', '정신력', `${m[1]} 모자라요 (${m[3]}/${m[2]})`, () => [
        anNo('정신력 스킬 하나 끄기', '스킬 화면에서 덜 중요한 것부터 꺼 보세요', advTx(w)[1])
      ]);
    else if (k === 'apt')
      P('asc', '전직 포인트', `안 쓴 포인트 ${m[1]}점`, () => [
        anNo('남은 전직 포인트 찍기', '순서는 전직 화면에 있어요', '전직 시련을 깨야 포인트를 얻어요.')
      ]);
    else if (k === 'anode') {
      const A = E.AN[S.asc];
      P('asc', nm(A.get(m[1])), `유저 ${m[2]}%만 찍어요`, () => [
        anNo(
          `${nm(A.get(m[3]))}${josa(nm(A.get(m[3]))) === '이' ? '과' : '와'} 비교하기`,
          '유저가 많이 찍는 노드',
          '일부러 고른 거라면 그대로 두세요.',
          {
            f: [nm(A.get(m[1])), A.get(m[1]).s.map(i => T(D.S[i][1], D.S[i][0]))],
            o: [nm(A.get(m[3])), A.get(m[3]).s.map(i => T(D.S[i][1], D.S[i][0]))]
          }
        )
      ]);
    } else if (k === 'free2' || k === 'b2')
      P(
        'ws',
        k === 'b2' ? '세트 2 패시브' : '세트 2 전용 포인트',
        k === 'b2' ? `${gn(WS.c.g)}에 더 좋은 노드가 있어요` : `${m[1]}점 남아 있어요`,
        () => {
          const [a, b] = advTx(w);
          return [
            anNo(
              k === 'b2' ? '세트 2 패시브 바꾸기' : '남은 포인트 찍기',
              a,
              b,
              w.act ? { b: '세트 2 패시브 교체', act: { ax: w.act } } : {}
            )
          ];
        }
      );
    else {
      const [a, b] = advTx(w);
      if (a) P(w.t === 'ws' ? 'ws' : w.t === 'spi' ? 'spi' : w.t, a, b, () => [anNo(a, b)]);
    }
  }
  {
    const n = anOv();
    if (n > 0)
      put(2, 'tree', 'ov', '패시브 포인트', `${S.lv}레벨보다 ${n}점 많아요`, () => [
        anNo(`넘는 ${n}점 빼기`, '효율이 낮은 노드부터 빼요', `${S.lv}레벨에 얻는 포인트보다 많이 찍혀 있어요. 레벨을 다시 올려도 돼요.`, {
          b: '넘는 노드 빼기',
          act: { cut: n }
        })
      ]);
  }
  return O;
}
// 불러온 캐릭터의 레벨을 낮췄을 때 그 레벨에서 못 찍는 포인트 수
const anOv = () =>
  IM ? Math.max(0, nodes.length - lvP(S.lv) - Math.max(0, IM.nodes.length - lvP(JSON.parse(S.p0 || '{}').lv || S.lv))) : 0;
// 끝에 달린 노드 가운데 DPS와 생존에 덜 보탬이 되는 것부터 n점 뺀다. 키스톤과 주얼 자리는 남긴다
function anCut(n) {
  const f = K.nodeVal(r, E.lineScore),
    m = new Map(),
    v = i => {
      if (!m.has(i)) {
        const q = E.N.get(i);
        m.set(i, q.t === 3 ? 0.5 : f ? f(q._s || q.s) : 1);
      }
      return m.get(i);
    },
    o = new Set(ZZ.prune(new Set([r.T.start, ...nodes]), r.T.start, n, v).out),
    L = nodes.filter(i => !o.has(i));
  return L.length > nodes.length - n ? gyTrim(nodes, nodes.length - n) : L;
}
// 직접 만든 빌드와 가이드: 빠뜨린 것 위주로 본다
function anMy() {
  const O = [],
    put = (l, a, k, p, t, F, tab) => O.push({ l, a, k, p, t, F, tab }),
    nm9 = GM && S.nm,
    fill = GM ? { b: '장비 자동 채우기', act: { gd: 'recgear' } } : {};
  if (nm9)
    put(2, 'gem', 'nm', '주력 스킬', '아직 없어요', () => [
      anNo('주력 스킬 고르기', '스킬 화면에서 이 레벨에 쓸 스킬을 고르세요', '주력 스킬이 있어야 DPS를 계산할 수 있어요.')
    ]);
  {
    const g = S.ws.gw || (WS && S.ws.on ? [WS.A, WS.B] : [[], []]),
      n = lvP(S.lv) - (nodes.length - g[0].length + Math.max(g[0].length, g[1].length));
    if (n > 0)
      put(1, 'tree', 'free', '패시브 포인트', `안 찍은 포인트 ${n}점`, () => [
        anNo(`남은 ${n}점 찍기`, `${S.lv}레벨까지 ${lvP(S.lv)}점을 얻어요`)
      ]);
  }
  {
    const n = aMax() - aCost(r.A.order);
    if (n > 0)
      put(1, 'asc', 'apt', '전직 포인트', `안 찍은 포인트 ${n}점`, () => [
        anNo(`남은 ${n}점 찍기`, `${S.lv}레벨이면 ${aMax()}점까지 쓸 수 있어요`)
      ]);
  }
  if (!nm9) {
    const mx = Math.max(S.so?.[r.P.g.n] || 0, gsD(S.lv)),
      n = mx - r.U.main.length;
    if (n > 0)
      put(r.U.main.length ? 1 : 2, 'gem', 'few', `${gn(r.P.g)} 보조 젬`, `빈 소켓 ${n}개`, () => [
        anNo(
          `보조 젬 ${n}개 꽂기`,
          `${S.lv}레벨이면 보통 ${mx}개까지 끼워요`,
          '스킬 화면에서 빈 소켓을 누르면 이 레벨에 쓸 수 있는 보조 젬이 나와요.'
        )
      ]);
  }
  for (const s of r.E)
    if (!WU[s.id] && s.im?.rar === 'NONE') {
      const w = s.id === 'Weapon 1';
      put(
        w ? 2 : 1,
        'gear',
        'e' + s.id,
        sn(s),
        '비어 있어요',
        () => [
          anNo(
            `${sn(s)} 넣기`,
            w ? '무기가 없으면 DPS가 거의 안 나와요' : '이 레벨에 맞는 장비를 끼우세요',
            GM ? '자동 채우기는 비어 있는 칸에 이 레벨에 맞는 장비를 넣어요.' : '',
            fill
          )
        ],
        s.id
      );
    }
  {
    const n = jSock().filter(i => !jAt(i)).length;
    if (n)
      put(
        1,
        'jewel',
        'sock',
        '주얼 슬롯',
        `빈 슬롯 ${n}개`,
        () => [anNo(`주얼 ${n}개 끼우기`, '주얼 화면에서 만들거나 보관함에서 넣으세요')],
        'jewel'
      );
  }
  if (RSV) {
    const c = RSV[0],
      G = GM ? GRC.find(z => S.lv <= z[0]) : null;
    REL.forEach((n, i) => {
      const t = Math.min(c.cap[i], G ? G[i === 3 ? 4 : 3] : i === 3 ? 0 : c.cap[i]),
        v = c.v[i];
      if (v < t && !(i === 3 && c.imm))
        put(S.lv >= 65 ? 2 : 1, 'res', 'res' + i, `${n} 저항`, `${v}%, 목표 ${t}%까지 ${t - v}% 부족`, () => anRs(i));
    });
  }
  {
    const s = r.S;
    if (s.spent > s.tot)
      put(2, 'spi', 'over', '정신력', `${s.spent - s.tot} 모자라요`, () => [
        anNo('정신력 스킬 하나 끄기', `${s.tot} 중 ${s.spent}을 쓰고 있어요`, '정신력 스킬을 빼거나 장비로 채우세요.')
      ]);
    else if (s.tot - s.spent >= 30)
      put(1, 'spi', 'left', '남은 정신력', `${s.tot - s.spent} 남아 있어요`, () => {
        const b = anB(),
          L = spUp()
            .filter(z => !z.need && Math.max(z.a, z.b) >= 0.005)
            .slice(0, 3);
        return L.length
          ? L.map(z =>
              anF(
                `${gn(z.g)} 켜기`,
                z.a >= 0.005 ? '항상 적용' : '조건을 채웠을 때 적용',
                { ...b, d: b.d * (1 + z.a), c: b.c * (1 + z.b) },
                { w: z.k || '', b: '켜기', act: { sp: z.g.n } }
              )
            )
          : [anNo('정신력 스킬 더 켜기', '스킬 화면에서 고르세요')];
      });
  }
  return O;
}
// 이상이 없을 때 적는 말
const anOk = a =>
  a === 'res'
    ? RSV
      ? RSV[0].imm
        ? '원소 저항 최대, 카오스 면역'
        : REL.map((n, i) => `${n} ${RSV[0].v[i]}%`).join(', ')
      : ''
    : a === 'gear'
      ? `${r.E.filter(s => WU[s.id] || s.im?.rar !== 'NONE').length}칸 착용`
      : a === 'jewel'
        ? jSock().length
          ? `슬롯 ${jSock().length}개 중 ${jSock().filter(jAt).length}개 사용`
          : '주얼 슬롯 없음'
        : a === 'tree'
          ? `노드 ${nodes.length}개`
          : a === 'asc'
            ? `${aCost(r.A.order)} / ${aMax()}점 사용`
            : a === 'gem'
              ? GM && S.nm
                ? ''
                : `보조 젬 ${r.U.main.length}개`
              : a === 'spi'
                ? `${r.S.spent} / ${r.S.tot} 사용`
                : WS
                  ? `${gn(WS.c.g)}${WS.x ? ` ${fm(WS.x.a.dps)}` : ''}`
                  : '안 쓰고 있어요';
let CK = '',
  anI = 0,
  anPop = 0,
  anL = [],
  anDn = [],
  anMm = null,
  anLd = 0,
  anGm = null,
  anRd = '';
const anUp = f => {
  chk();
  if (f) $('t-chk').querySelector(f)?.focus({ preventScroll: true });
};
function chk() {
  const el = $('t-chk');
  if (S.tab !== 'chk') {
    anGm = null;
    return;
  }
  if (!r || S.nw) {
    el.innerHTML = '';
    return;
  }
  if (IM && !ADV) {
    if (!el.firstElementChild) el.innerHTML = '<p class="dim">빌드를 점검하는 중…</p>';
    return;
  }
  if (!anLd && (!AF || !RNS || !JD || !ITM)) {
    anLd = 1;
    Promise.all([loadAF(), loadRN(), loadJD(), loadIT()])
      .then(() => {
        anLd = 2;
        anMm = null;
        anB0 = null;
        chk();
      })
      .catch(() => {
        anLd = 2;
        chk();
      });
  }
  if (!anMm || anMm.r !== r || anMm.X !== X || anMm.A !== ADV) anMm = { r, X, A: ADV, L: (IM ? anIm() : anMy()).sort((a, b) => b.l - a.l) };
  anL = anMm.L;
  if (anDn.length && (!IM || HS.length < anDn[anDn.length - 1].n)) anDn = IM ? anDn.filter(z => z.n <= HS.length) : [];
  const L = anL,
    vw = `${GM}|${GM ? gyQ : ''}|${!!IM}`;
  if (anGm !== vw) {
    anGm = vw;
    CK = '';
  }
  {
    const rd = L.filter(z => z.l === 2)
      .map(z => z.k)
      .join();
    if (rd !== anRd && rd && !L.some(z => z.k === CK && z.l === 2)) CK = '';
    anRd = rd;
  }
  if (!L.some(z => z.k === CK)) {
    CK = L[0]?.k || '';
    anI = 0;
  }
  const z = L.find(q => q.k === CK);
  if (z && !z.fx && anLd !== 1)
    try {
      z.fx = z.F();
    } catch (e) {
      console.error(e);
      z.fx = [];
    }
  const F = z?.fx || [],
    f = F[Math.min(anI, F.length - 1)],
    ro = GM && gyV;
  const n2 = L.filter(q => q.l === 2).length,
    n1 = L.length - n2,
    hd = (n, t, x = '') => `<div class="an-h"><h3><i>${n}</i>${t}</h3>${x}</div>`,
    on = SYN.L.filter(q => q.on).map(q => q.k),
    kp = [...el.querySelectorAll('[data-as]')].map(q => [q.dataset.as, q.scrollTop]),
    ky = el.dataset.k;
  const A = `<section class="an-p an-t">${hd(
    1,
    '전체 점검 결과',
    `<div class="an-s">${n2 ? `<i class="an-n r">${n2}</i>꼭 고칠 부위` : ''}${n1 ? `<i class="an-n y">${n1}</i>확인할 부위` : ''}${L.length ? '' : '<b class="up">문제없음</b>'}</div>${
      IM
        ? `<div class="an-y"><button class="btn" data-an="syn" aria-expanded="${!!anPop}">빌드 시너지: ${
            on
              .slice(0, 3)
              .map(k => E.COND[k])
              .join(', ') || '없음'
          }${on.length > 3 ? ` 외 ${on.length - 3}개` : ''} ▾</button>${anPop ? `<div class="an-o"><div>${SYK.map(k => `<button data-sy="${k}" aria-pressed="${SYN.on.has(k)}">${E.COND[k]}</button>`).join('')}</div><p>켜 두면 그 시너지에 필요한 노드, 젬, 장비는 빼라고 하지 않고, 추천할 때도 더 높게 쳐요.</p></div>` : ''}</div>`
        : ''
    }`
  )}<div class="an-g">${ANA.map(([k, t]) => {
    const q = L.filter(y => y.a === k),
      l = q.some(y => y.l === 2) ? 'r' : q.length ? 'y' : '',
      ms = q.length ? q.map(y => y.p).join(', ') : anOk(k);
    return `<div class="${l}" title="${esc(ms)}"><span>${t}<em>${l ? `문제 ${q.length}` : k === 'ws' && !WS ? '안 씀' : '이상 없음'}</em></span><small>${esc(ms)}</small></div>`;
  }).join('')}</div></section>`;
  const row = q =>
      `<button class="an-r ${q.l === 2 ? 'r' : 'y'}" data-ck="${esc(q.k)}" aria-pressed="${q.k === CK}"><i></i><span><b>${esc(q.p)}</b><small>${esc(q.t)}</small></span><small>${ANA.find(y => y[0] === q.a)?.[1] || ''}</small></button>`,
    sec = (c, t, h, n) => (n ? `<div class="an-c ${c}"><span>${t}</span><span>${n}곳</span></div>${h}` : '');
  const B = `<section class="an-p">${hd(2, '문제 부위')}<div class="an-w" data-as="b">${
    sec(
      'r',
      '꼭 고칠 부위',
      L.filter(q => q.l === 2)
        .map(row)
        .join(''),
      n2
    ) +
    sec(
      'y',
      '확인할 부위',
      L.filter(q => q.l === 1)
        .map(row)
        .join(''),
      n1
    ) +
    (L.length ? '' : '<div class="an-e"><b>문제 있는 부위가 없어요</b><span>장비나 패시브를 바꾸면 다시 점검해요.</span></div>') +
    sec(
      'd',
      '고친 부위',
      anDn
        .map(
          q =>
            `<div class="an-r d"><i></i><span><b>${esc(q.p)}</b><small>${esc(q.t)}</small></span><small>${ANA.find(y => y[0] === q.a)?.[1] || ''}</small></div>`
        )
        .join(''),
      anDn.length
    )
  }</div></section>`;
  const un = !IM
    ? ''
    : `<button class="btn" data-un="1"${HS.length ? '' : ' disabled'}>되돌리기</button>${HS.length || Object.keys(S.ed || {}).length ? '<button class="btn" data-un="0">불러온 상태로</button>' : ''}`;
  const C = `<section class="an-p">${hd(3, '고쳐야 할 것', un)}<div class="an-w" data-as="c">${z ? `<div class="an-q"><b>${esc(z.p)}</b><span>${esc(z.t)}</span></div>${z.fx ? F.map((q, i) => `<button class="an-r f" data-an="f:${i}" aria-pressed="${q === f}"><i></i><span><b>${esc(q.t)}</b><small>${esc(q.s)}</small></span><span class="v">${q.g}</span></button>`).join('') || '<p class="an-m">지금 장비에서 바로 고칠 방법을 못 찾았어요. 아래 화면에서 직접 바꿔 보세요.</p>' : '<p class="an-m">고칠 방법을 계산하는 중이에요.</p>'}${F.length > 1 ? '<p class="an-m">하나만 골라서 고치면 돼요. 위에 있을수록 먼저 해 볼 만해요.</p>' : ''}` : '<div class="an-e"><span>문제 부위를 누르면 고칠 방법이 나와요.</span></div>'}</div></section>`;
  const cd = (t, q, c) =>
      `<div class="${c}"><small>${t}</small><b>${esc(q[0])}</b>${
        q[1].length
          ? `<ul>${q[1]
              .slice(0, 9)
              .map(l => `<li>${esc(l)}</li>`)
              .join('')}</ul>`
          : ''
      }</div>`,
    go = z
      ? `<button class="btn${f?.act && !ro ? '' : ' on'}" data-an="go">${z.a === 'jewel' ? '주얼' : TN2[AGO[z.a]]} 화면 열기</button>`
      : '';
  const D9 = `<section class="an-p">${hd(4, '상세 설명')}${
    z
      ? `<div class="an-w" data-as="d"><div class="an-d">${f ? `<h2>${esc(f.t)}</h2><p>${esc(f.s)}</p>` : `<h2>${esc(z.p)}</h2><p>${esc(z.t)}</p>`}</div>${f?.f ? `<div class="an-b">${cd('지금', f.f, '')}<span aria-hidden="true">▸</span>${cd('바꾼 뒤', f.o, 'n')}</div>` : ''}${
          f?.v
            ? `<table class="an-v"><tr><th>수치</th><th>지금</th><th>바꾼 뒤</th><th>차이</th></tr>${anT(f.v)
                .map(
                  q =>
                    `<tr><td>${q[0]}</td><td>${q[1]}</td><td>${q[2]}</td><td class="${q[4] === null ? '' : q[4] ? 'up' : 'dn'}">${q[3]}</td></tr>`
                )
                .join('')}</table>`
            : ''
        }${f?.w ? `<p class="an-i"><b>이유</b> ${esc(f.w)}</p>` : ''}</div><div class="an-f">${f?.act && !ro ? `<button class="btn on" data-an="ok">${f.b}</button>` : ''}${go}</div>`
      : '<div class="an-e"><span>고칠 방법을 누르면 바꾼 뒤 수치가 나와요.</span></div>'
  }</section>`;
  el.innerHTML = `${A}<div class="an-x">${B}${C}${D9}</div>`;
  el.dataset.k = CK;
  for (const [k, v] of kp)
    if (k === 'b' || ky === CK) {
      const q = el.querySelector(`[data-as="${k}"]`);
      if (q) q.scrollTop = v;
    }
}
// 해당 화면을 열고, 가능하면 그 부위를 골라 둔다
async function anGo(z) {
  const t = AGO[z.a],
    id = z.tab && r.E.some(s => s.id === z.tab) ? z.tab : r.E.find(s => sn(s) === z.p)?.id,
    n = z.fx?.[anI]?.go,
    set = () => {
      if (t === 'gear') {
        gShut();
        gtab = z.a === 'jewel' ? 'etc' : 'all';
        gset = 1;
        if (id) {
          gk = id;
          gsel = gsl = null;
        }
      }
      if (t === 'tree') tset = 1;
      if (t === 'gem') GU.sel = '';
    };
  set();
  await tabGo((GM ? GTI[t] : 0) || t);
  if (t === 'gear') {
    set();
    gUp();
  }
  if (t === 'tree' && n) {
    sel = n;
    tip(E.N.get(n));
    info();
    size();
    pGo(n, 1);
  }
  $('b-' + curT())?.focus();
}
async function anDo(f, z) {
  const a = f.act;
  if (a.gd) {
    document.querySelector(`[data-gd="${a.gd}"]`)
      ? document.querySelector(`[data-gd="${a.gd}"]`).click()
      : grGo(document.createElement('button'));
    return;
  }
  if (a.sim) {
    const q = a.sim;
    await anGo({ ...z, tab: q.id, a: 'gear' });
    try {
      await Promise.all([loadAF(), loadRN(), loadIT(), loadJD()]);
    } catch (e) {
      return;
    }
    const s = r.E.find(s => s.id === q.id);
    rbInit(s);
    if (q.del) {
      const D0 = q.del.map(tkey);
      RB.L = RB.L.filter(y => !y.l.every(l => D0.includes(tkey(l))));
    }
    const o = rbA().find(y => y.i === q.a);
    if (o) RB.L.push({ l: [q.line], ty: q.ty, g: o.i, top: o.top[1], k: q.k });
    RB.cat = q.ty === 'P' ? 1 : 0;
    gUp();
    say(`${sn(s)}: 바꾼 옵션을 넣어 뒀어요. 마음에 들면 착용을 누르세요.`);
    return;
  }
  const lg = { p: z.p, a: z.a, t: f.t, n: HS.length + 1 };
  if (a.cut) {
    const L = anCut(a.cut);
    redo(() => {
      ES().nx = L;
    });
  } else if (a.sp)
    addGo(() => {
      S.dk = (S.dk || []).filter(n => n !== a.sp);
      S.ak = [...(S.ak || []).filter(n => n !== a.sp), a.sp];
    });
  else if (a.rf) {
    const b = document.createElement('button');
    b.dataset.rf = '1';
    b.hidden = true;
    document.body.append(b);
    b.click();
    setTimeout(() => b.remove(), 1500);
  } else if (a.fx) advAct({ fx: a.fx });
  else if (a.jw) {
    const j = jRec().find(q => q.n === a.jw.n);
    if (a.jw.nd === undefined || !j) return;
    redo(() => {
      S.jw = { ...S.jw, [a.jw.nd]: { id: `g${a.jw.nd}`, n: '', b: j.b, l: [...j.l] } };
    });
  } else actRun(a.ax);
  if (IM) {
    anDn = [...anDn.filter(q => q.p !== lg.p), lg];
    anI = 0;
    if (!a.rf) say(`${f.t}: 적용했어요. 마음에 안 들면 되돌리기를 누르세요.`);
  }
}
document.addEventListener('click', e => {
  const b = e.target.closest('#t-chk [data-ck], #t-chk [data-an]');
  if (!b) {
    if (anPop && !e.target.closest?.('.an-y')) {
      anPop = 0;
      chk();
    }
    return;
  }
  if (b.disabled) return;
  const d = b.dataset;
  if (d.ck) {
    CK = d.ck;
    anI = 0;
    anUp(`[data-ck="${CSS.escape(CK)}"]`);
    return;
  }
  const z = anL.find(q => q.k === CK),
    f = z?.fx?.[anI];
  if (d.an === 'syn') {
    anPop = anPop ? 0 : 1;
    anUp('[data-an=syn]');
  } else if (d.an[0] === 'f') {
    anI = +d.an.slice(2);
    anUp(`[data-an="${d.an}"]`);
  } else if (d.an === 'go' && z) anGo(z);
  else if (d.an === 'ok' && f?.act) anDo(f, z);
});
