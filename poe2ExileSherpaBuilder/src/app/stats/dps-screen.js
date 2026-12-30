// 결과 탭은 보일 때만 그린다
// 페이스브레이커를 끼고 있나
const fbW = () => Object.values(WU || {}).some(u => u && u.n === 'Facebreaker') || !!(IM && Object.values(IM.slots || {}).some(q => q && q.name === 'Facebreaker'));
let rv = 0,
  inS2 = 0;
const rset = () => (!(WS && WS.x) ? 1 : rv || (pk2() ? 2 : 1));
// 세트 2로 볼 때는 세트 2의 스킬, 무기, 패시브로 바꿔 끼우고 그린다
const onSet = f => {
  if (rset() !== 2 || inS2) return f();
  const k = [r, X, WU, nodes, part];
  inS2 = 1;
  [r, X, WU, nodes, part] = [WS.q, WS.x, WS.uni, WS.L, null];
  try {
    return f();
  } finally {
    [r, X, WU, nodes, part] = k;
    inS2 = 0;
  }
};
const rSw = () => {
  if (!(WS && WS.x)) return '';
  const k = rset(),
    c = [0, [r.P.g, X && X.a.dps], [WS.c.g, WS.x.a.dps]],
    w = [0, r.E, WS.q.E].map(E0 => E0 && E0.find(s => s.id === 'Weapon 1')),
    wm = n => {
      const s = w[n],
        u = s && (n === 1 ? WU : WS.uni)['Weapon 1'];
      return u ? gn(u) : s && s.im && s.im.rar !== 'NONE' && !s.im.u && s.im.name ? rnm(s.im.name) : s && s.base ? bn(s.base) : '';
    };
  return `<div class="zrsets" role="group" aria-label="무기 세트">${[1, 2].map(n => `${n === 2 && S.v3 ? w3Rv() : ''}<button data-rv="${n === 2 && S.v3 ? 3 : n}" class="s${n === 2 && S.v3 ? 3 : n}${k === n ? ' on' : ''}" aria-pressed="${k === n}"><b>${RM(n)}</b><span>${esc(gn(c[n][0]))}<small>${esc(wm(n))}</small></span><b class="zrv">${c[n][1] ? fm(c[n][1]) : '-'}</b></button>`).join('')}${S.v3 ? '' : w3Rv()}</div>`;
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-dpt],[data-dft]');
  if (!b || b.disabled) return;
  const k = b.dataset.dpt === undefined ? 'dft' : 'dpt',
    v = +b.dataset[k];
  if (k === 'dpt') dpTb = v;
  else dfTb = v;
  rDraw();
  document.querySelector(`[data-${k}="${v}"]`)?.focus();
});
// DPS와 생존 화면의 같은 틀: 위 한 줄, 왼쪽 결과, 오른쪽 탭
// 패시브와 전직에서 얻는 피해 관련 효과를 같은 것끼리 적힌 수치 그대로 더한다. 노드 이름이나 DPS 비교는 넣지 않는다
function pfSum() {
  const c = rCx(),
    q = c.q,
    M = new Map(),
    sm = q.A.order.includes(30115) ? 1.5 : 1,
    num = /\d+(?:\.\d+)?/,
    add = (z, k, an) => {
      const [e0, k0] = D.S[z],
        rd = /^[\d.]+% reduced /.test(e0) && (!k0 || / 감소$/.test(k0)),
        en = rd ? e0.replace(' reduced ', ' increased ') : e0,
        ko = rd && k0 ? k0.replace(/ 감소$/, ' 증가') : k0,
        gs = e0.match(/^Grants Skill: (.+)$/),
        ms = gs && c.x.S.some(w => w.n === '전직' && w.id === gs[1]) ? [{ k: 'more', v: 1 }] : K.parse(e0, q.P);
      if (!ms || !ms.length || ms.every(m => m.v === 0)) return;
      const m = en.match(num),
        t = S.lang === 'en' || !ko ? en : ko,
        solo = !m || ms.some(w => w.k === 'more') || t.split(m[0]).length !== 2,
        key = solo ? en : en.replace(num, '#'),
        o = M.get(key) || {
          t,
          n: solo ? null : m[0],
          v: 0,
          x: 0,
          z: new Set(),
          an: new Set(),
          c: ms.some(w => w.c) || /\b(if|when|while|against|per|recently)\b/i.test(en)
        };
      o.v += m ? +m[0] * k * (rd ? -1 : 1) : 0;
      o.x++;
      o.z.add(z);
      if (an) o.an.add(an);
      M.set(key, o);
    };
  for (const i of c.L) {
    const n = E.N.get(i);
    for (const z of n._s || n.s) add(z, n.t === 0 ? sm : 1);
  }
  for (const i of q.A.order) {
    const n = E.AN[q.o.asc].get(i);
    if (!n) continue;
    const p = q.A.pick(i);
    for (const z of p !== null ? n.e.o[p][1] : n.s) add(z, 1, i);
  }
  const D9 = o => {
    if (!dpU || !c.x.lose) return null;
    const g = c.x.lose(m => o.z.has(m.ln) || o.an.has(m.an)),
      cd = g[0] < g[1] * 0.3;
    return { v: cd ? g[1] : g[0], c: cd };
  };
  const f = v => String(+v.toFixed(1)),
    row = o => {
      if (o.d) {
        const t = o.n === null ? o.t : o.t.replace(o.n, f(Math.abs(o.v)));
        return `<div class="pfr"><span>${esc(t)}${o.x > 1 && o.n === null ? ` ×${o.x}` : ''}</span><b>${dv9(o.d.v)}</b></div>`;
      }
      if (o.n === null) return `<div class="pfr w"><span>${esc(o.t)}</span>${o.x > 1 ? `<b>×${o.x}</b>` : ''}</div>`;
      const t = o.t.replace(o.n, f(Math.abs(o.v))),
        m = t.match(/^([^%]*?) ([\d.]+%) (증가|감소)$/) || t.match(/^([\d.]+%) (increased) ([^%]*)$/);
      if (!m) return `<div class="pfr w"><span>${esc(t)}</span></div>`;
      const E9 = /^[\d.]+%$/.test(m[1]);
      return `<div class="pfr"><span>${esc(E9 ? m[3] : m[1])}</span><b>${o.v < 0 || (!E9 && m[3] === '감소') ? '−' : ''}${E9 ? m[1] : m[2]}</b></div>`;
    };
  const Z = [...M.values()].filter(z => z.n === null || z.v).sort((a, b) => (a.n === null) - (b.n === null) || b.v - a.v),
    ds = dpU ? Z.map(z => ({ ...z, d: D9(z) })).sort((a, b) => b.d.v - a.d.v) : Z,
    A = ds.filter(z => !z.c && !(z.d && z.d.c)),
    B = ds.filter(z => z.c || (z.d && z.d.c));
  return (
    `${A.map(row).join('')}${B.length ? `<h5>조건부 효과</h5>${B.map(row).join('')}` : ''}` ||
    '<p class="dim">피해를 올리는 효과가 없어요.</p>'
  );
}
function dpDraw(el, top, B, T9, i9, key) {
  const y9 = [...el.querySelectorAll('.dp-s, .dp-q')].map(x => x.scrollTop),
    k9 = el.dataset.k;
  el.dataset.k = i9;
  el.innerHTML = `${top ? `<div class="dp-t">${top}</div>` : ''}<div class="dp-m">${B}<section class="zrp"><div class="dp-b" role="tablist" aria-label="자세히">${T9.map((z, i) => `<button role="tab" data-${key}="${i}" aria-selected="${i9 === i}"${z[2] ? '' : ' disabled'}>${z[0]}${z[1] ? `<i>${z[1]}</i>` : ''}</button>`).join('')}</div><div class="dp-s zrc" role="tabpanel">${T9[i9][2]}</div></section></div>`;
  el.querySelectorAll('.dp-s, .dp-q').forEach((x, i) => {
    if (y9[i] && (!i || k9 === String(i9))) x.scrollTop = y9[i];
  });
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-rv]');
  if (!b) return;
  rv = +b.dataset.rv;
  rDraw();
  document.querySelector(`#t-${S.tab} [data-rv="${rv}"]`)?.focus();
});
let dpU = 0, // DPS 기여도 단위: 0 %, 1 실제 DPS
  dpHd = '',
  dpTb = 0,
  dfTb = 0;
const dv9 = v => (Math.abs(v) < 1 ? '-' : `${v < 0 ? '−' : '+'}${fm(Math.abs(v))}`);
document.addEventListener('click', e => {
  const b = e.target.closest('[data-dpu]');
  if (!b) return;
  dpU = +b.dataset.dpu;
  rDraw();
  document.querySelector(`[data-dpu="${dpU}"]`)?.focus();
});
const rDraw = () => {
  if (!r || S.nw) return;
  const t = S.tab;
  if (t === 'def' || t === 'dps') {
    const h = rSw();
    dpHd = h;
    onSet(t === 'def' ? defv : dps0);
  } else if (t === 'chk') chk();
};
function dps() {
  if (S.tab !== 'chk') rDraw();
  lvl();
} // 분석 탭은 점검이 끝난 뒤 advise()가 그린다
// 상태 이상: 명중 피해와 따로 보여 준다
const alBox = (a, AL) => {
  const L = Object.entries(a.x).filter(z => z[1] > a.dps * 0.001);
  if (!L.length) return '';
  const p = v => (v < 1 ? '1% 미만' : `${Math.round(v)}%`),
    hd = a.hd || 0;
  return `<h4>피해 종류</h4><div class="alb"><div class="alr"><b>명중 피해</b><b>${hd > 0 ? fm(hd) : '없음'}</b><small>${hd > 0 ? p((hd / a.dps) * 100) : ''}</small></div>${L.map(([k, v]) => {
    const i = a.xi && a.xi[k],
      n = i && (i.n === Infinity ? `평균 ${i.st.toFixed(1)}중첩, 한도 없음` : i.n > 1 ? `평균 ${i.st.toFixed(1)}중첩, 최대 ${i.n}` : '');
    return `<div class="alr"><b>${AL[k]}</b><b>${fm(v * a.cnt)}</b><small>${p(((v * a.cnt) / a.dps) * 100)}</small>${i ? `<span>지속시간 ${i.dur.toFixed(1)}초${n ? `, ${n}` : ''}</span>` : ''}</div>`;
  }).join('')}</div>`;
};
// PoB와 다르게 나올 수 있는 스킬: tools/pob-check/gap.md에서 까닭을 확인한 것만
const PGF = ['Bloodied Blade', 'Cluster Trap', 'Devour', 'Flame Breath', 'Flash Grenade', 'Frost Bomb', 'Incendiary Shot', 'Incinerate', 'Oil Grenade', 'Shield Wall', 'Shred'];
function pgWhy() {
  if (IM && r.pk && r.pk.g === r.P.g.n) return [];
  const g = r.P.g.n,
    sp = r.U.main.map(z => z.s),
    use = [...r.S.use, ...r.F].filter(z => !z.off),
    o = [];
  for (const n of ['Deliberation', 'Overchannel']) {
    const s = sp.find(z => z.n === n);
    if (s) o.push(`${gn(s)}의 피해를 PoB는 계산하지 않아요`);
  }
  if (/^(Infernal Step|Fangs of Agnar)$/.test(g) && use.some(z => z.g.n === 'Infernal Cry')) o.push('함성 보조 젬이 늘리는 강화 횟수를 PoB는 계산하지 않아요');
  if (/^(Acidic|Bleeding|Fulminating|Shattering|Explosive) Concoction$/.test(g) && nodes.includes(64601)) o.push('PoB는 공허의 손아귀 공격 속도를 더해요');
  if (/^(Ice Shot|Perfect Squall|Toxic Growth|Poisonburst Arrow)$/.test(g) && use.some(z => z.g.n === 'Barrage')) o.push('연발 사격을 쓰는 횟수를 PoB와 다르게 봐요');
  if (g === 'Dark Effigy') o.push('PoB는 적이 카오스 약화 효과에 걸렸다고 봐요');
  if (/^(Blazing Vortex|Unearth)$/.test(g)) o.push('이 스킬의 피해를 PoB는 계산하지 않아요');
  if (PGF.includes(g)) o.push('차이를 줄이는 중이에요');
  return o;
}
const pgBox = () => {
  const L = pgWhy();
  return L.length ? `<p class="pgb"><b>PoB와 다를 수 있음</b>${L.map(z => `<span>${z}</span>`).join('')}</p>` : '';
};
const SKN = { 'Pyromantic Pact': '화염술의 맹약', 'Demon Form': '악마 형상', 'Sigil of Power': '힘의 부적' };
function dps0() {
  if (GM && S.nm) {
    $('t-dps').innerHTML = '<p>이 구간에는 주력 스킬이 없어요. 스킬 화면에서 먼저 고르세요.</p>';
    return;
  }
  if (!X) {
    $('t-dps').innerHTML = '<p>이 스킬은 자체 피해 수치가 없어서 DPS를 계산할 수 없어요.</p>';
    return;
  }
  const a = X.a,
    b = X.b,
    by = Object.entries(a.by)
      .filter(z => z[1] > a.hit * 0.005)
      .sort((p, q) => q[1] - p[1]),
    AL = { poison: T('중독', 'Poison'), bleed: T('출혈', 'Bleeding'), ignite: T('점화', 'Ignite'), dot: '스킬 지속 피해' };
  const ids0 = (s, n) => (SKN[s.id] || X.S.some(q => q.n === '전직' && SKN[q.id] && T(SKN[q.id], q.id) === n) ? n : s.id);
  const src = {};
  for (const s of X.S) {
    const n = SKN[s.id]
      ? T(SKN[s.id], s.id)
      : s.n === '장비'
        ? s.id === 'Weapon 1' && r.P.k.attack && !r.P.minion
          ? '무기 부가 옵션'
          : sn(r.E.find(e => e.id === s.id))
        : s.n === '보조 젬'
          ? gn(r.U.main.find(z => z.s.n === s.id).s)
          : s.n === '전직'
            ? nm(E.AN[S.asc].get(s.id))
            : s.n === '주얼'
              ? '주얼'
              : fxN(s.n, s.id)
                ? fxN(s.n, s.id)
                : s.n === '버프'
                  ? gn(D.G.find(g => g.n === s.id))
                  : '패시브 전체';
    const k = s.n === '패시브' ? 'P' : s.n === '전직' ? '전직' + ids0(s, n) : s.n + s.id,
      ids =
        s.n === '전직'
          ? X.S.filter(
              q =>
                q.n === '전직' &&
                (SKN[q.id] ? T(SKN[q.id], q.id) : nm(E.AN[S.asc].get(q.id))) === n &&
                (q.id === s.id || SKN[q.id] || SKN[s.id])
            ).map(q => q.id)
          : [s.id];
    if (!src[k])
      src[k] = { n, id: s.id, t: s.n, g: X.gain(q => (s.n === '패시브' ? q.n === '패시브' : q.n === s.n && ids.includes(q.id))) };
  }
  const L = Object.values(src)
    .map(z => ({ ...z, v: Math.max(z.g[0], z.g[1]), c: z.g[0] < z.g[1] * 0.3 }))
    .filter(z => z.v > 0.005)
    .sort((p, q) => q.v - p.v)
    .slice(0, 40);
  const F = K.FOE,
    f = F[S.boss],
    grp = g =>
      F.map((z, i) => [i, z])
        .filter(z => z[1].g === g)
        .map(([i]) => [i, foeN(i)]),
    ELn = ['fire', 'cold', 'lightning'];
  // 공격 스킬의 무기는 빼면 때릴 수 없으니, 옵션이 없는 같은 베이스의 무기와 비교한다
  const wpG = s => {
      const u = WU[s.id],
        b = u ? u.b : s.base?.[0];
      if (!b || !D.WB[b] || !r.P.k.attack || r.P.minion) return null;
      const U = { ...WU };
      delete U[s.id];
      const x = K.calc(
        { ...r, E: r.E.map(e => (e === s ? { id: s.id, name: s.name, base: u ? [u.b, u.b] : s.base, mods: [] } : e)) },
        { boss: S.boss, q: S.q, uni: U, part },
        nodes
      );
      return x ? [a.dps / Math.max(1, x.a.dps) - 1, b0(x)] : null;
    },
    b0 = x => X.b.dps / Math.max(1, x.b.dps) - 1;
  // 장비는 부위 순서대로 늘 다 보여 준다. DPS에 영향이 없으면 -
  const GE = [
    ...r.E.map(s => {
      const w = wpG(s),
        z = L.find(q => q.t === '장비' && q.id === s.id),
        g = w || (z ? z.g : [0, 0]),
        v = Math.max(g[0], g[1]);
      return { n: sn(s), t: '장비', v: Math.abs(v) > 0.005 ? v : 0, c: v > 0.005 && g[0] < g[1] * 0.3, w: !!w, e: gNone(s), g };
    }),
    ...L.filter(q => q.t === '장비' && !r.E.some(e => e.id === q.id)),
    ...L.filter(q => q.t === 'Charm' || q.t === 'Flask'),
    L.find(q => q.t === '주얼') || { n: '주얼', t: '주얼', v: 0 }
  ];
  const z0 = (n, k) => ({ n, v: 0, id: k }),
    hv9 = (n, g, x) => ({ n, v: Math.max(g[0], g[1]), c: g[0] < g[1] * 0.3, ...x }),
    bs = z => z.sort((p, q) => q.v - p.v);
  // 스킬과 보조 젬: 주력 스킬의 보조 젬 전부와 켜 둔 스킬 전부
  const SK = bs([
    ...L.filter(z => z.t === '보조 젬' || z.t === '버프'),
    ...r.U.main.filter(z => !L.some(q => q.t === '보조 젬' && q.id === z.s.n)).map(z => z0(gn(z.s))),
    ...[...r.F, ...r.S.use].filter(z => !L.some(q => q.t === '버프' && q.id === z.g.n)).map(z => z0(gn(z.g)))
  ]);
  // 실제 DPS로 볼 때: 그 항목을 뺐을 때 줄어드는 DPS. 막대와 순서도 그 값을 따른다
  const dvO = z => (z.g && z.v ? (z.c ? (b.dps * z.g[1]) / (1 + z.g[1]) : (a.dps * z.g[0]) / (1 + z.g[0])) : 0),
    dvM = Math.max(1, ...[...SK, ...GE].map(dvO));
  if (dpU) SK.sort((p, q) => dvO(q) - dvO(p));
  const d = rDf(),
    oth = f.r[0] === f.r[1] && f.r[1] === f.r[2],
    row = z =>
      !z.v
        ? `<div class="zrr ze"><span class="gr">${esc(z.n)}</span><span></span><b class="zrv">${z.e ? '비어 있음' : '-'}</b></div>`
        : `<div class="zrr"${z.w ? ' title="옵션 없는 같은 베이스의 무기와 비교한 값이에요"' : ''}><span class="gr">${esc(z.n)}${z.c ? ' <span class="gtg">조건부</span>' : ''}</span>${rBar(dpU ? (dvO(z) / dvM) * 100 : (Math.min(z.v, 1) / mx2) * 100, z.c ? '#8b8378' : 'var(--ac)')}<b class="zrv">${dpU && z.g ? dv9(dvO(z)) : pct(z.v)}</b></div>`,
    G = [
      ['스킬과 보조 젬', SK],
      ['장비와 주얼', GE],
      ['패시브와 전직', 0]
    ],
    mx2 = Math.max(0.01, ...[...SK, ...GE].filter(z => z.k !== 'P').map(z => Math.min(z.v, 1))),
    dead = r.U.main.filter(z => supC(z.s.n) || !Object.values(src).some(q => q.t === '보조 젬' && q.n === gn(z.s) && Math.max(q.g[0], q.g[1]) > 0.005));
  // 위: 무기 세트와 계산 조건 한 줄(빌드에 해당하는 것만). 왼쪽: 늘 보이는 결과. 오른쪽: 탭
  const ctl = `<div class="dset"><label>전투 대상<select id="d-boss"><optgroup label="${S.lv < 65 ? '지금 레벨 지역' : '15티어 맵'}">${opts(grp(0), S.boss)}</optgroup><optgroup label="피나클 보스">${opts(grp(1), S.boss)}</optgroup></select></label>${phBox()}${
      sgW()
        ? `<label>힘의 부적<select id="d-sg">${opts(
            [0, 1, 2, 3, 4].map(n => [n, n ? `${n}단계` : '안 깖']),
            sgN()
          )}</select></label>`
        : ''
    }${
      fbW()
        ? `<label title="월드 화면에 해골 표시가 있는 캠페인 고유 보스를 잡은 수. 1마다 페이스브레이커 피해 +3~+4">부순 보스 얼굴<select id="d-fbf">${opts(
            Array.from({ length: 41 }, (_, n) => [n, `${n}개`]),
            S.fbf || 0
          )}</select></label>`
        : ''
    }${
      IM || GM
        ? ''
        : `<label class="rg">희귀 장비 완성도 <span><input type="range" id="d-q" min="30" max="100" step="5" value="${Math.round(S.q * 100)}"><output id="d-qv">${Math.round(S.q * 100)}%</output></span></label><label>고유 아이템<select id="d-uni">${opts(
            [
              [1, '핵심 고유만'],
              [0, '전부 희귀'],
              [2, '장비 탭 선택대로']
            ],
            S.uni
          )}</select></label>`
    }</div>`,
    foe = [
      ...(oth ? [['원소 저항', `${f.r[0]}%`]] : ELn.map((t, i) => [`${ek(t)} 저항`, `${f.r[i]}%`])),
      ['카오스 저항', `${f.r[3]}%`],
      ...(f.a ? [['방어도 증가', `${f.a}%`]] : []),
      ...(f.ev ? [['회피 증가', `${f.ev}%`]] : []),
      ...(f.g || S.lv >= 65 ? [['몬스터 레벨', f.lv]] : [])
    ];
  const limT = v =>
    Array.isArray(v)
      ? `볼트 ${v[1]}발, 재장전 ${v[2]}초 포함`
      : v === '재사용 대기시간'
        ? '재사용 대기시간'
        : v === '균열 개수 제한'
          ? '균열 개수 제한'
          : '';
  const N1 = [
    ['1회 피해', fm(a.hit)],
    [a.lim ? '초당 사용' : r.P.k.attack ? '초당 공격' : '초당 시전', a.rate.toFixed(2), limT(a.lim)],
    ['명중률', `${(a.hc * 100).toFixed(0)}%`],
    ['치명타 확률', `${(a.cch * 100).toFixed(0)}%`],
    ['치명타 배율', a.cch ? (1 + a.cb).toFixed(2) + '배' : '-'],
    ['젬 레벨', a.glv],
    ...(a.sl > 1.01 ? [['추가 타격', `×${a.sl.toFixed(2)}`]] : []),
    ...(a.cnt > 1 ? [['소환수', `${a.cnt}마리`]] : []),
    ...(IM?.cfg?.multiplierRage ? [['격노', IM.cfg.multiplierRage, 'PoB 설정']] : [])
  ];
  const kv = L9 =>
      `<div class="dp-k">${L9.map(z => `<div><span>${z[0]}${z[2] ? ` <small>${z[2]}</small>` : ''}</span><b>${z[1]}</b></div>`).join('')}</div>`,
    body = h => h.replace(/^<section class="zrp"><div class="zrh">[^]*?<\/div><div class="zrb">/, '').replace(/<\/div><\/section>$/, ''),
    cb = '"최근 치명타", "감전된 적" 같은 조건부 옵션과 징표·저주, 감전 20%가 모두 켜졌을 때의 값이에요. 실전 값은 두 숫자 사이로 보세요.';
  const B = `<section class="zrp dp-l"><div class="zrh"><h3>${r.pk && r.pk.g === r.P.g.n ? 'PoB 기준 DPS' : '예상 DPS'}</h3><small>${esc(foeN(S.boss))} 상대</small></div><div class="dp-s"><div class="zrdp"><b>${fm(a.dps)}</b><small>기본</small><span class="gr"></span><small>조건 충족 시</small><b class="up">${fm(b.dps)}</b></div>${rBar((a.dps / Math.max(1, b.dps)) * 100, 'var(--ac)')}${pgBox()}<h4>핵심 수치</h4>${kv(N1)}<h4>피해 구성</h4><i class="zrmix">${by.map(([t, v]) => `<i style="width:${(v / a.hit) * 100}%;background:${EC[t]}"></i>`).join('')}</i><p>${by.map(([t, v]) => `<span class="zrkey"><i style="background:${EC[t]}"></i>${ek(t)} ${((v / a.hit) * 100).toFixed(0)}%</span>`).join('')}</p>${alBox(a, AL)}<h4>적의 방어</h4>${kv(foe)}</div></section>`;
  const nt = `${IM ? '불러온 장비의 실제 옵션으로 계산했어요.' : GM ? '장비 화면에 넣은 옵션 그대로 계산했어요.' : '희귀 장비 완성도는 장비 탭에 적힌 목표 옵션 수치의 몇 %를 갖췄는지예요.'}${X.R.length > 1 && !inS2 ? ` 이 스킬은 따로 맞는 공격이 ${X.R.length}종류라 하나씩 골라 봐요.` : ''}${r.pk && r.pk.g === r.P.g.n ? ' DPS는 PoB 코드에 저장된 값에 맞췄어요. 바꾼 만큼의 차이는 이 사이트가 계산해요.' : ''}`;
  const cnB = body(cnBox()),
    noB = body(noBox(dead)),
    T9 = [
      [
        'DPS 비중',
        '',
        `<div class="dp-u"><p>${dpU ? `<b>항목마다 따로 계산한 DPS예요.</b> 효과끼리 서로 곱해져서, 다 더해도 전체 DPS(${fm(a.dps)})와 같지 않아요.` : '<b>그 항목 덕분에 오른 비율이에요.</b> 패시브와 전직은 노드에 적힌 수치를 같은 효과끼리 더한 값이에요.'}</p><div class="seg" role="group" aria-label="단위">${['% 증가', '개별 DPS'].map((t, i) => `<button data-dpu="${i}" class="${dpU === i ? 'on' : ''}" aria-pressed="${dpU === i}">${t}</button>`).join('')}</div></div><div class="dp-g">${G.map(z => `<div><h4>${z[0]}</h4><div class="dp-q" tabindex="0" role="group" aria-label="${z[0]}">${z[1] ? z[1].map(row).join('') : pfSum()}</div></div>`).join('')}</div><p class="dim">${nt}</p>`
      ],
      ['자원 소모량', '', costTab()],
      ['상시 적용 효과', '', cnB && `<div class="dp-w">${cnB}<p class="dim">조건 충족 시 DPS는 ${cb}</p></div>`],
      ['정신력 젬', '', spTab(0, 1)],
      ['추천 정신력 젬', '', spTab(0, 3)],
      ['DPS 계산 제외', noB ? String((noB.match(/class="zrr[ "]/g) || []).length) : '', noB && `<div class="dp-w">${noB}</div>`]
    ];
  if (!T9[dpTb][2]) dpTb = 0;
  dpDraw($('t-dps'), dpHd + ctl, B, T9, dpTb, 'dpt');
  const re = i => {
    save();
    draw1();
    paint();
    $(i)?.focus();
  };
  $('d-boss').onchange = e => {
    S.boss = +e.target.value;
    re('d-boss');
  };
  if ($('d-fbf'))
    $('d-fbf').onchange = e => {
      S.fbf = +e.target.value;
      re('d-fbf');
    };
  if ($('d-uni'))
    $('d-uni').onchange = e => {
      S.uni = +e.target.value;
      gen(1);
      $('d-uni')?.focus();
    };
  if (!$('d-q')) {
    if ($('d-part'))
      $('d-part').onchange = e => {
        part = +e.target.value;
        re('d-part');
      };
    return;
  }
  $('d-q').oninput = e => {
    $('d-qv').textContent = e.target.value + '%';
  };
  $('d-q').onchange = e => {
    S.q = e.target.value / 100;
    gen(1);
    $('d-q')?.focus();
  };
  if ($('d-part'))
    $('d-part').onchange = e => {
      part = +e.target.value;
      re('d-part');
    };
}
const why = (k, g) => (S.lang === 'en' ? esc(g.g) : esc(k));
// 미가공 보조 젬 레벨 = 젬 등급. 계보 젬은 새기지 못하고 완제품으로 얻는다
const unc = s =>
    s.L
      ? '<span class="uc l">계보 (드롭·거래)</span>'
      : s.T > 0
        ? `<span class="uc">미가공 보조 ${s.T}레벨</span>`
        : '<span class="uc l">지금은 새로 못 만듦</span>',
  spx = s => (s.a ? ` <span class="uc sx">정신력 +${s.a}</span>` : s.rm > 0 ? ` <span class="uc sx">점유 ${s.rm}% 증폭</span>` : ''),
  spc3 = z => (z.c === z.b || z.b === undefined ? `정신력 ${z.c}` : `정신력 ${z.c} (기본 ${z.b} + 보조 젬 ${z.c - z.b})`),
  spxs = z =>
    z.xs?.length
      ? `<p class="sbn">정신력이 더 있으면: ${z.xs.map(q => `${gl(q.s)} <span class="uc sx">정신력 +${q.c}</span>`).join(', ')}</p>`
      : '';
const skc = g => {
  if (g.kg) return '칼구르 젬';
  const t = Math.max(1, g.T || 1);
  if (g.gr)
    return grOn(g)
      ? g.gr.u
        ? '장비가 주는 스킬'
        : g.gr.a
          ? '전직이 주는 스킬'
          : '무기의 기본 공격'
      : `<b class="dn">${g.gr.a ? '이 스킬을 주는 전직 노드를 찍지 않았어요.' : '이 스킬을 주는 장비를 끼지 않았어요.'}</b>`;
  return `${g.sp ? '미가공 정신력 젬' : '미가공 스킬 젬'} ${t}레벨 이상, 캐릭터 레벨 ${K.GL[t - 1]}부터`;
};
const ORB = { 2: '기본 2칸', 3: '하위 쥬얼러 오브로 3칸', 4: '상위 쥬얼러 오브로 4칸', 5: '완벽한 쥬얼러 오브로 5칸' };
let stg = -1;
