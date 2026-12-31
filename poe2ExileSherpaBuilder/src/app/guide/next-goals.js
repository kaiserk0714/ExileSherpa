// ---- 육성 탭: 레벨 순서대로 할 일
// 가이드에서는 구간 끝 레벨까지 나오는 필수 퀘스트를 모두 끝낸 것으로 센다
// 패시브 +2를 주는 필수 퀘스트의 지역 레벨(게임에 정해진 값, 패치로 바뀔 때만 고침)
const QPT = [10, 12, 21, 28, 34, 44, 47, 47, 56, 59, 63, 65],
  gqW = L => QPT.filter(x => x <= L).length * 2,
  lvW = L => (GM ? gqW(L) : ZZ.avail(L)),
  lvP = L => (GM ? Math.min(123, L - 1 + gqW(L)) : Math.min(123, L - 1 + Math.round(24 * Math.min(1, L / 65)))),
  lvAt = k => {
    let L = 1;
    while (L < 100 && lvP(L) < k) L++;
    return L;
  },
  gemLv = g => K.GL[Math.max(1, g.T || 1) - 1] || 1,
  supLv = [1, 1, 16, 33, 45, 55];
// 주력 스킬을 쓰기 전까지 쓸 스킬: 같은 무기로, 더 일찍 쓸 수 있는 것
const UTL = new Set([
  'Shroud',
  'Engage',
  'Frost Bomb',
  'Frost Wall',
  'Toxic Growth',
  'Tempest Bell',
  'Rending Dash',
  'Shield Wall',
  'Leap Slam',
  'Storm Lance',
  'Perfect Strike',
  'Bone Cage',
  'Shadow Assault',
  'Cobra Lash',
  "Bloodhound's Mark",
  'Living Bomb',
  'Blood Hunt',
  'Dark Effigy',
  'Devour'
]);
function earlyOf(need) {
  const cls = D.C[S.cls].n,
    M = r.P.g,
    me = M.st.filter(t => /Slam|Strike|Channel|Minion|Lightning|Cold|Fire|Chaos|Physical/.test(t)),
    out = [];
  const L = D.G0.filter(
    g =>
      g !== M &&
      E.isMain(g) &&
      gemLv(g) < need &&
      !UTL.has(g.n) &&
      (g.n !== 'Shockwave Totem' || cls === 'Warrior') &&
      K.parts(g).length &&
      !g.sp &&
      !g.st.includes('Warcry') &&
      E.weaponsFor(g, cls, S.asc).includes(r.P.weapon)
  ).map(g => ({
    g,
    lv: gemLv(g),
    v: (g.w && !/Any/.test(g.w) ? 2 : 0) + (g.st.includes('Area') ? 1 : 0) + 3 * me.filter(t => g.st.includes(t)).length
  }));
  const best = (a, b) => L.filter(z => z.lv >= a && z.lv <= b).sort((x, y) => y.v - x.v || x.lv - y.lv)[0];
  const a = best(1, 6),
    b = best(10, need - 8);
  if (a) out.push(a);
  if (b && (!a || b.v > a.v - 2)) out.push(b);
  return out;
}
let LVD = null;
function lvl() {
  if (S.tab !== 'lvl') {
    LVD = null;
    return;
  }
  if (GM && gyL && gyG()) return gyLvl();
  if (LVD === r && $('t-lvl').dataset.k === nodes.length + S.lang) return;
  LVD = r;
  $('t-lvl').dataset.k = nodes.length + S.lang;
  const g = r.P.g,
    need = gemLv(g),
    A = E.AN[S.asc],
    ev = [],
    add = (lv, t, h, s = '') => ev.push({ lv, t, h, s }),
    now = IM ? S.lv : 1;
  if (!IM) {
    const e = earlyOf(need);
    if (need > 1) for (const z of e) add(z.lv, 'gem', `${gl(z.g)} 쓰기`, `주력 스킬을 쓰기 전까지 버티는 스킬이에요.`);
    add(need, 'gem', `주력 스킬 ${gl(g)} 쓰기`, `${skc(g)}`);
    const st = K.stages(r);
    for (const x of st.rows) add(x.lv, 'sup', `보조 젬 ${x.n}칸: ${x.g.map(q => gl(q.s)).join(', ')}`, `${ORB[x.n] || ''}`);
    r.T.order.forEach((i, k) => {
      const n = E.N.get(i);
      if (n.t === 1 || n.t === 2) add(lvAt(k + 1), 'node', `<b>${esc(nm(n))}</b>`, (n._s || n.s).slice(0, 3).map(line).join(', '));
    });
  } else {
    const M = IM,
      on = SYN.on,
      L0 = lvP(S.lv),
      o = { boss: S.boss, q: 0.75, uni: WU, part: X ? X.m : null, pts: lvP(Math.min(100, S.lv + 12)) };
    let P = null;
    try {
      P = AV.plan(r, nodes, o, M, S.ws.ns, on);
    } catch (x) {
      console.warn(x);
    }
    const ad = P?.part?.add || [];
    let k = 0;
    for (const i of ad) {
      k++;
      const n = E.N.get(i);
      if (n.t === 1 || n.t === 2)
        add(Math.max(now, lvAt(nodes.length + k)), 'node', `<b>${esc(nm(n))}</b>`, (n._s || n.s).slice(0, 3).map(line).join(', '));
    }
    const me = M.act.get(g.n),
      nx = K.GL.findIndex(x => x > S.lv);
    if (me && me.lv && nx > 0 && me.lv < 20)
      for (const i of [nx, nx + 1, nx + 2]) if (K.GL[i] && K.GL[i] <= 90) add(K.GL[i], 'gem', `${gl(g)} 젬 ${i + 1}레벨로 올리기`);
  }
  let used = 0;
  const ord = IM ? [...r.A.order, ...(r.R0?.A || []).filter(i => !r.A.order.includes(i))] : r.A.order,
    have = IM ? aCost(r.A.order) : 0;
  let tot = 0;
  const cap = [24, 45, 60, 75];
  for (const i of ord) {
    const n = A.get(i);
    if (!n) continue;
    if (!n.e.f) used++;
    if (used > 8) break;
    if (IM && r.A.order.includes(i)) continue;
    if (n.t === 1)
      add(
        Math.max(now, cap[Math.min(3, Math.floor(Math.max(0, used - 1) / 2))]),
        'asc',
        `전직 노드 <b>${esc(nm(n))}</b>${IM ? ' (전직 포인트가 남아 있거나 새로 얻었을 때)' : ''}`,
        n.s.slice(0, 2).map(line).join(', ')
      );
  }
  for (const s of r.E) {
    const q = REC[s.id]?.find(z => z.tier === 1 && !z.x) || null;
    if ((q && WU[s.id] !== q.u && (!IM || q.u.l > now)) || (q && !IM))
      add(Math.max(now, q.u.l || 1), 'gear', `${esc(sn(s))}에 고유 <span class="u">${esc(gn(q.u))}</span>`, `${esc(why1(q))}`);
  }
  if (!IM) {
    let sp = 0;
    for (const z of r.S.use) {
      sp += z.c;
      add(
        Math.max(gemLv(z.g), sp > 60 ? 55 : sp > 30 ? 30 : 14),
        'spi',
        `정신력 스킬 ${gl(z.g)} 켜기`,
        `정신력 ${z.c}. ${esc(S.lang === 'en' ? sRole(z.g) || '' : roleOf(z.g))}`
      );
    }
    add(65, 'gear', '원소 저항 75% 맞추기', '엔드게임에 들어가면 저항이 60% 깎여요. 룬과 반지, 장화로 채우세요.');
  }
  ev.sort((a, b) => a.lv - b.lv);
  const BR = IM
      ? [...new Set(ev.map(z => z.lv))].map(l => [l, l])
      : [
          [1, 11],
          [12, 23],
          [24, 35],
          [36, 47],
          [48, 59],
          [60, 74],
          [75, 100]
        ],
    TG = { gem: '스킬', sup: '보조 젬', node: '패시브', asc: '전직', gear: '장비', spi: '정신력' };
  const row = z =>
    `<li><span class="tg lt-${z.t}">${TG[z.t]}</span><div class="gr">${z.h}${z.s ? `<small class="ef">${z.s}</small>` : ''}</div>${IM ? '' : `<small class="dim">레벨 ${z.lv}</small>`}</li>`;
  $('t-lvl').innerHTML =
    `<h2 style="font-size:24px">${IM ? `레벨 ${S.lv} 다음에 할 일` : GM && gyL && gyG() ? esc(gyTtl(gyG())) : `${esc(cn(S.asc))} ${esc(gn(g))} 육성 순서`}</h2><p class="dim">${IM && S.lv >= 100 ? '' : IM ? '지금 찍은 패시브를 그대로 두고, 앞으로 얻을 포인트로 무엇을 찍으면 좋은지 계산했어요. 위에서부터 차례로 하세요.' : '이 빌드를 1레벨부터 키울 때 위에서부터 따라 하세요. 패시브 레벨은 캠페인 보상 포인트를 제때 받았을 때 기준이고, 전직 노드 레벨은 전직 시험을 보기 좋은 대략의 시점이에요.'}</p>${
      BR.map(([a, b]) => {
        const L = ev.filter(z => z.lv >= a && z.lv <= b);
        return L.length
          ? `<section class="lvb"><h3>${IM ? (a === now ? '지금 바로' : `레벨 ${a}`) : b === 100 ? `레벨 ${a} 이후` : `레벨 ${a}~${b}`}</h3><ol class="lvl">${L.map(row).join('')}</ol></section>`
          : '';
      }).join('') || `<p>${S.lv >= 100 ? '100레벨이라 새로 찍을 포인트가 없어요.' : '지금 레벨에서 더 할 일을 찾지 못했어요.'} 장비와 저항은 최종 분석에서 확인하세요.</p>`
    }`;
}
// 가이드 안 다음 목표: 자동 육성 순서 대신, 가이드 구간마다 저장된 빌드(구간 요약)를 그대로 보여 준다
// 첫 구간은 전부, 다음 구간부터는 앞 구간보다 새로 생기거나 바뀐 것만
function gyLvl() {
  LVD = null;
  if (typeof gySum === 'function') gySum();
  const g = gyG(),
    A = E.AN[g.a],
    TG = { gem: '스킬', sup: '보조 젬', node: '패시브', asc: '전직', gear: '장비' },
    gm = n => (gyGem(n) ? gl(gyGem(n)) : esc(n)),
    sp = n => (gySup(n) ? gl(gySup(n)) : esc(n)),
    slot = id => (/^Charm (\d)/.test(id) ? `호신부 ${id.slice(-1)}` : esc(sn(r.E.find(e => e.id === id) || { name: id }))),
    uni = n => D.U.find(u => u.n === n && !u.alt),
    row = z => `<li><span class="tg lt-${z.t}">${TG[z.t]}</span><div class="gr">${z.h}${z.s ? `<small class="ef">${z.s}</small>` : ''}</div></li>`;
  let p = null;
  const out = g.sg.map((z, i) => {
    const m = z.sm,
      L = [];
    if (m) {
      const pk = p ? new Map(p.sk.map(x => [x[0], x[1].join()])) : new Map();
      m.sk.forEach((x, k) => {
        if (!x[0] || pk.get(x[0]) === x[1].join()) return;
        const nw = !pk.has(x[0]);
        L.push({ t: 'gem', h: `${k ? '' : '주력 스킬 '}${gm(x[0])}${nw ? ' 쓰기' : ' 보조 젬 바꾸기'}`, s: x[1].length ? `보조 젬: ${x[1].map(sp).join(', ')}` : '' });
      });
      for (const id in m.gr) {
        const [n, h] = m.gr[id],
          o = p?.gr?.[id];
        if (!n || (o && o[0] === n && o[1] === h)) continue;
        const u = uni(n);
        if (u) L.push({ t: 'gear', h: `${slot(id)}에 고유 <span class="u">${esc(gn(u))}</span>` });
        else if (o) L.push({ t: 'gear', h: `${slot(id)} 장비 바꾸기` });
      }
      const pp = new Set(p?.ps || []);
      for (const id of m.ps) {
        const n = E.N.get(id);
        if (!pp.has(id) && n && (n.t === 1 || n.t === 2)) L.push({ t: 'node', h: `<b>${esc(nm(n))}</b>`, s: (n._s || n.s).slice(0, 3).map(line).join(', ') });
      }
      const pa = new Set(p?.as || []);
      for (const id of m.as) {
        const n = A?.get(id);
        if (!pa.has(id) && n && n.t === 1) L.push({ t: 'asc', h: `전직 노드 <b>${esc(nm(n))}</b>`, s: n.s.slice(0, 2).map(line).join(', ') });
      }
      p = m;
    }
    if (!m) return '';
    return `<section class="lvb"><h3>${i + 1}구간 · 레벨 ${gyNm(z)}${z.n ? ` · ${esc(z.n)}` : ''}</h3>${
      L.length ? `<ol class="lvl">${L.map(row).join('')}</ol>` : '<p class="dim">앞 구간과 같아요.</p>'
    }</section>`;
  });
  $('t-lvl').innerHTML = `<h2 style="font-size:24px">${esc(gyTtl(g))}</h2><p class="dim">가이드 구간마다 넣어 둔 빌드를 차례로 보여 줘요. 첫 구간은 전부, 다음 구간부터는 새로 생기거나 바뀐 것만 나와요.</p>${out.join('') || '<p class="dim">아직 빌드를 넣은 구간이 없어요.</p>'}`;
}
