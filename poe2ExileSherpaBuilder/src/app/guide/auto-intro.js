// ---- 가이드 설명 자동 작성: 구간마다 입력한 전직, 패시브, 스킬, 장비, 무기 세트를 모아 글로 옮긴다
let aiAsk = 0,
  aiOld = null;
const aiSeg = g =>
  g.sg
    .map((s, i) => ({ s, i, m: s.st && s.sm && (s.sm.sk?.some(q => q[0]) || s.sm.ps?.length || s.sm.as?.length) ? s.sm : null }))
    .filter(z => z.m);
function aiText(g) {
  const L = aiSeg(g),
    tk = (t, k) => `{{${t}:${k}}}`,
    no = z => `${z.i + 1}구간`,
    U = n => D.U.find(u => u.n === n),
    un = u => tk('u', u.n),
    big = a => a.map(i => E.N.get(i)).filter(n => n && (n.t === 1 || n.t === 2)),
    F = L[L.length - 1],
    main = z => z.m.sk[0]?.[0],
    li = (h, a, n = 99) => (a.length ? `- ${h}: ${a.slice(0, n).join(', ')}` : ''),
    J = a => a.filter(Boolean).join('\n');
  const s2 = z =>
      Object.entries(z.s.st.ws?.on ? z.s.st.ws.set || {} : {})
        .filter(([k, v]) => v === 2 && gyGem(k))
        .map(([k]) => k),
    uq = z => [
      ...new Set(
        Object.values(z.m.gr || {})
          .map(q => U(q[0]))
          .filter(Boolean)
      )
    ],
    asN = i => {
      const n = mAN(+i)?.[0];
      return n && (n.t === 1 || n.t === 2);
    };
  // 소개글
  const a = g.sg[0].f,
    b = g.sg[g.sg.length - 1].t,
    o = [
      `${main(F) ? `${tk('g', main(F))} 위주로 키우는 ` : ''}${cn(g.a)} 레벨링 가이드예요. ${a}레벨부터 ${b}레벨까지 ${g.sg.length}구간으로 나눴어요.`
    ];
  let p = null;
  for (const z of L) {
    const m = z.m,
      P = p?.m,
      on = new Set(P?.ps || []),
      oa = new Set(P?.as || []),
      os = new Set((P?.sk || []).map(q => q[0])),
      ou = new Set(p ? uq(p).map(u => u.n) : []),
      M = m.sk[0],
      w = z.s.st.nm ? '' : z.s.st.weapon,
      sup = M ? M[1].filter(gySup).map(n => tk('s', n)) : [],
      b2 = s2(z);
    o.push(
      '',
      `▶ ${no(z)} (${z.s.n ? `${z.s.n}, ` : ''}${gyNm(z.s)}레벨)`,
      J([
        M?.[0] ? `- 주력 스킬: ${tk('g', M[0])}${sup.length ? ` + ${sup.join(' ')}` : ''}` : '',
        li(
          P ? '새로 쓰는 스킬' : '같이 쓰는 스킬',
          m.sk
            .slice(1)
            .map(q => q[0])
            .filter(n => gyGem(n) && !os.has(n))
            .map(n => tk('g', n))
        ),
        li(
          '전직',
          m.as.filter(i => !oa.has(i) && asN(i)).map(i => tk('a', i))
        ),
        li(
          '패시브',
          big(m.ps.filter(i => !on.has(i))).map(n => tk('p', n.id)),
          8
        ),
        w && (w !== p?.s.st.weapon || p?.s.st.nm) ? `- 무기: ${wn(w)}` : '',
        li(
          '고유 장비',
          uq(z)
            .filter(u => !ou.has(u.n))
            .map(un)
        ),
        b2.length && (!p || s2(p).join() !== b2.join())
          ? li(
              '무기 세트 2',
              b2.map(n => tk('g', n))
            )
          : '',
        z.s.cm?.d?.trim() ? `- 메모: ${z.s.cm.d.trim().replace(/\n+/g, ' ')}` : ''
      ]) || '- 앞 구간과 같아요.'
    );
    p = z;
  }
  // 중요 포인트
  const q = [],
    first = f => L.find(f),
    ks = big(F.m.ps).filter(n => n.t === 2),
    sp = F.m.sk.map(z => gyGem(z[0])).filter(x => x && x.sp > 0),
    act = F.m.sk
      .slice(1)
      .map(z => gyGem(z[0]))
      .filter(x => x && !(x.sp > 0)),
    W2 = s2(F),
    ws = F.m.a?.length || F.m.b?.length;
  L.forEach((z, i) => {
    if (i && main(z) && main(L[i - 1]) && main(z) !== main(L[i - 1]))
      q.push(`- ${z.s.f}레벨에 주력 스킬 바꾸기: ${tk('g', main(L[i - 1]))} → ${tk('g', main(z))}`);
  });
  q.push(
    li(
      '전직 찍는 순서',
      F.m.as.filter(asN).map(i => tk('a', i))
    ),
    li(
      '꼭 찍는 핵심 노드',
      ks.map(n => tk('p', n.id))
    ),
    li(
      '늘 켜 두는 정신력 스킬',
      sp.map(x => tk('g', x.n))
    ),
    li(
      '무기 세트 2로 바꿔서 쓰는 스킬',
      W2.map(n => tk('g', n))
    )
  );
  if (ws) q.push(`- 무기 세트 전용 패시브: 세트 1에 ${F.m.a.length}점, ${W3N(S.v3 ? 3 : 2)}에 ${F.m.b.length}점`);
  const so = [3, 4, 5].map(n => [n, first(z => (z.m.sk[0]?.[1].length || 0) >= n)]).filter(z => z[1]);
  if (so.length) q.push(`- 주력 스킬 보조 젬: ${so.map(([n, z]) => `${n}칸은 ${no(z)}부터`).join(', ')}`);
  // 장점, 단점: 입력한 것에서 확인되는 것만
  const G = gyGem(main(F)),
    has = x => G && new RegExp(x).test(G.g),
    le = F.m.ps.length > 5 ? RO_.lean(F.m.ps) : null,
    pc = k => (le ? Math.round((le.c[k] / le.a) * 100) : 0),
    gr = le
      ? Object.values(RO_.groups(F.m.ps))
          .filter(z => RO_.meant(z))
          .sort((x, y) => y.L.length - x.L.length)
      : [],
    H = new Set(gr.map(z => z.t)),
    all = [...new Map(L.flatMap(uq).map(u => [u.n, u])).values()],
    el = G ? elOf(G) : '';
  const c = [
    has('AoE|Area') ? '- 범위 공격이라 여러 적을 한꺼번에 잡기 좋아요.' : '',
    has('Projectile') ? '- 멀리서 공격할 수 있어요.' : '',
    has('Chaining') ? '- 공격이 옆의 적으로 이어져서 사냥이 편해요.' : '',
    has('Minion') ? '- 소환수가 대신 싸워서 안전하게 플레이할 수 있어요.' : '',
    pc('d') >= 50 ? `- 패시브 ${pc('d')}%가 피해 쪽이라 화력에 힘을 줬어요.` : '',
    pc('s') >= 30 ? `- 패시브 ${pc('s')}%가 생존 쪽이라 튼튼한 편이에요.` : '',
    H.has('move') ? '- 이동 속도 노드를 챙겨서 움직임이 빨라요.' : '',
    H.has('mana') ? '- 마나 노드를 챙겨서 스킬을 계속 쓰기 편해요.' : '',
    H.has('cc') ? '- 적을 얼리거나 느리게 하는 등 적을 묶는 노드를 챙겼어요.' : '',
    L.length > 1 && !all.length && L.every(z => z.m.gr?.['Weapon 1']?.[0] && z.m.gr?.['Body Armour']?.[0])
      ? '- 꼭 필요한 고유 장비가 없어서 시작 비용이 적어요.'
      : '',
    L.length > 1 && main(F) && new Set(L.map(main)).size === 1 ? '- 처음부터 끝까지 같은 주력 스킬을 써서 바꿀 게 적어요.' : ''
  ];
  const x = [
    le && pc('s') <= 15 ? `- 생존 쪽 패시브가 ${pc('s')}%로 적어서 보스 공격을 잘 피해야 해요.` : '',
    le && pc('d') < 35 ? `- 피해 쪽 패시브가 ${pc('d')}%라 보스를 잡는 데 시간이 걸릴 수 있어요.` : '',
    el && el !== 'physical' ? `- ${ek(el)} 피해 위주라 ${ek(el)} 저항이 높은 적에게 약해요.` : '',
    act.length >= 3 ? `- 주력 말고도 직접 쓰는 스킬이 ${act.length}개라 손이 바빠요.` : '',
    W2.length ? '- 무기 세트를 바꿔 가며 써야 해서 익숙해질 시간이 필요해요.' : '',
    new Set(L.map(main).filter(Boolean)).size > 1 ? '- 중간에 주력 스킬을 바꿔야 해요.' : '',
    all.length >= 3 ? `- 고유 장비가 ${all.length}개 들어가서 비용이 들어요.` : ''
  ];
  // 시작 전 준비
  const y = [],
    gl9 = G ? gemLv(G) : 0;
  L.forEach((z, i) => {
    const m = main(z);
    if (m && (!i || main(L[i - 1]) !== m)) {
      const lv = gemLv(gyGem(m));
      y.push(`- ${tk('g', m)}: 캐릭터 ${lv}레벨부터 쓸 수 있어요.`);
    }
  });
  for (const u of all) {
    const z = first(z => uq(z).includes(u));
    y.push(`- ${un(u)}: ${no(z)}에서 써요${u.l > 1 ? ` (${u.l}레벨부터 착용)` : ''}`);
  }
  if (so.length) y.push(`- 쥬얼러 오브: ${so.map(([n]) => ({ 3: '하위 (3칸)', 4: '상위 (4칸)', 5: '완벽한 (5칸)' })[n]).join(', ')}`);
  return { d: o.join('\n').trim(), p: J(q), g: J(c), b: J(x), r: J(y) };
}
const aiBar = () => {
  const g = gyG(),
    L = aiSeg(g),
    h = gyIt(g);
  return `<div class="gi-m"><b>작성 방법</b>${aiAsk ? `<span>이미 쓴 글이 있어요. 어떻게 할까요?</span><button class="btn on" data-gai="fill">빈 칸만 채우기</button><button class="btn" data-gai="all">전부 새로 쓰기</button><button class="btn" data-gai="no">취소</button>` : `<button class="btn${aiPane ? '' : ' on'}" data-gai="go">자동 작성</button><button class="btn${aiPane ? ' on' : ''}" data-gai="ai" aria-expanded="${!!aiPane}">AI로 작성</button><button class="btn" data-gai="hand">직접 작성</button>${aiOld && aiOld.g === g ? '<button class="btn" data-gai="back">채우기 전으로</button>' : ''}<span>${L.length ? `자동 작성은 입력한 구간(${L.map(z => z.i + 1).join(', ')})의 전직, 패시브, 스킬, 장비, 무기 세트로 아래 칸을 채워요. 채운 글은 그대로 고칠 수 있어요.` : '자동 작성은 구간에 전직, 패시브, 스킬, 장비, 무기 세트를 먼저 입력해야 쓸 수 있어요.'}</span>`}</div>${aiPane ? aiPan() : ''}`;
};
const aiDraw = () => {
  $('t-gin').dataset.k = '';
  gyIntro();
};
$('t-gin').addEventListener('click', e => {
  const b = e.target.closest('[data-gai]');
  if (!b || !GM || gyV) return;
  const v = b.dataset.gai,
    g = gyG(),
    foc = () => {
      const t = $('t-gin').querySelector('gy-ed');
      t.focus();
      const n = mLen(t);
      t.setSelectionRange(n, n);
    };
  if (v === 'hand') {
    foc();
    return;
  }
  if (v === 'no') {
    aiAsk = 0;
    aiDraw();
    return;
  }
  if (v === 'back') {
    g.it = aiOld.it;
    aiOld = null;
    gyStore();
    aiDraw();
    say('채우기 전으로 되돌렸어요.');
    return;
  }
  const L = aiSeg(g);
  if (v === 'ai') {
    aiPane = aiPane ? 0 : 1;
    aiDraw();
    return;
  }
  if (!L.length || !L[L.length - 1].m.sk.length) {
    say('먼저 레벨링 가이드의 전직, 패시브, 스킬, 장비, 무기 세트를 입력하세요. 한 구간만 입력해도 돼요.');
    return;
  }
  if (v === 'go' && gyIt(g)) {
    aiAsk = 1;
    aiDraw();
    return;
  }
  const N = aiText(g),
    it = { ...g.it };
  aiOld = { g, it: g.it };
  for (const [k] of GYT) if (v !== 'fill' || !it[k]?.trim()) it[k] = N[k];
  g.it = it;
  aiAsk = 0;
  gyStore();
  aiDraw();
  const miss = g.sg.map((s, i) => i + 1).filter(i => !L.some(z => z.i + 1 === i));
  say(
    `자동으로 작성했어요. 읽어 보고 부족한 부분을 고치세요.${miss.length ? ` 아직 입력하지 않은 ${miss.join(', ')}구간은 빼고 썼어요.` : ''}`
  );
});
