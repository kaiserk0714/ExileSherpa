// ---- 켜 둘 조건
const CNL = {
  rage: ['격노 최대', '격노를 최대로 유지'],
  hs: ['적 강력 기절', '강력 기절 상태의 적'],
  ail: ['적 상태 이상', '점화, 냉각, 감전, 출혈 등에 걸린 적'],
  crit: ['최근 치명타', '최근 치명타나 치명타 관련 조건'],
  cry: ['함성·강화 공격', '함성을 쓴 뒤, 강화된 공격'],
  ban: ['깃발 설치', '전쟁 깃발을 꽂아 둔 상태'],
  flk: ['플라스크 사용', '최근 8초 안에 플라스크를 쓴 상태'],
  chm: ['호신부 발동', '호신부 효과가 걸린 상태'],
  curse: ['저주·징표·고사', '적에게 저주, 징표, 고사가 걸린 상태'],
  parry: ['흘려보내기 디버프', '적에게 흘려보내기 디버프가 걸린 상태'],
  etc: ['그 밖의 조건', '최근 처치, 근접한 적, 버프 등']
};
// 옵션 문구들을 같은 것끼리 더해 우리말 줄로. L: [영어 문구, 개수 배율]
const cnSum = L => {
  const M = new Map();
  for (const t of L) {
    const pc = t.match(/\d+(?:\.\d+)?%/g) || [],
      nu = t.match(/\d+(?:\.\d+)?/g) || [],
      m = pc.length === 1 ? [pc[0].slice(0, -1)] : !pc.length && nu.length === 1 ? [nu[0]] : null,
      u9 = pc.length ? '%' : '',
      k = m ? t.replace(m[0] + u9, '#' + u9) : t,
      o = M.get(k) || { t, n: m ? m[0] + u9 : null, u: u9, v: 0, x: 0 };
    o.v += m ? +m[0] : 0;
    o.x++;
    M.set(k, o);
  }
  return [...M.values()].map(o => {
    const z = D.S.find(q => q[0] === o.t),
      ko = S.lang === 'en' ? o.t : (z && z[1]) || IP.ko(o.t) || o.t;
    return o.n !== null && o.x > 1 && ko.split(o.n).length === 2
      ? ko.replace(o.n, +o.v.toFixed(1) + o.u)
      : ko + (o.x > 1 ? ` ×${o.x}` : '');
  });
};
// 문구가 없는 효과(보조 젬, 버프)는 계산에 쓰는 수치로 적는다
const cnMod = m => {
  const v = +m.v.toFixed(1),
    e = m.t && m.t.length === 1 ? ek(m.t[0]) + ' ' : '';
  return m.k === 'more'
    ? `${e}피해 ${v}% 증폭`
    : m.k === 'inc'
      ? `${e}피해 ${v}% 증가`
      : m.k === 'gain'
        ? m.mg
          ? `마나 ${m.mg}당 피해의 ${v}%를 추가 ${e}피해로 획득`
          : `피해의 ${v}%를 추가 ${e}피해로 획득`
        : m.k === 'spd'
          ? `${r.P.k.attack ? '공격' : '시전'} 속도 ${v}% 증가`
          : m.k === 'acci'
            ? `정확도 ${v}% 증가`
            : m.k === 'cc'
              ? `치명타 확률 ${v}% 증가`
              : m.k === 'rsrc'
                ? '격노 획득'
                : '';
};
const cnSrc = (n, id) =>
  n === '패시브'
    ? '패시브'
    : n === '전직'
      ? '전직'
      : n === '주얼'
        ? '주얼'
        : fxN(n, id)
          ? fxN(n, id)
          : n === '장비'
            ? sn(r.E.find(e => e.id === id))
            : n === '보조 젬'
              ? gn(r.U.main.find(z => z.s.n === id).s)
              : gn(D.G.find(g => g.n === id) || { n: id });
// 이름, 수치, 그리고 언제 걸리는지 설명 한 줄. 전직 노드는 노드에 적힌 문구를 그대로 쓴다
const cnRow = (s, t) => {
  if (s.n === '전직' && !SKN[s.id]) {
    const n = E.AN[S.asc].get(s.id),
      p = r.A.pick(s.id);
    return `<b>${esc(nm(n))}</b><small>${(p !== null ? n.e.o[p][1] : n.s).map(z => esc(st(z))).join('<br>')}</small>`;
  }
  const sp = s.n === '보조 젬' && r.U.main.find(z => z.s.n === s.id),
    g = s.n === '버프' && D.G.find(q => q.n === s.id),
    d = sp ? (S.lang === 'en' ? sp.s.d : TIPS && TIPS.P[s.id]) : g ? (S.lang === 'en' ? g.d : TIPS && TIPS.G[s.id]) : '';
  return `<b>${esc(SKN[s.id] ? T(SKN[s.id], s.id) : cnSrc(s.n, s.id))}</b>: ${esc(t.join(', '))}${d ? `<small>${esc(d)}</small>` : ''}`;
};
// 보조 젬에 붙은 조건부 효과의 스위치 키, 켜짐 여부, 켜고 끌 때 DPS 변화
const supK = n => {
  const x = rCx().x,
    s = x && x.S.find(q => q.n === '보조 젬' && q.id === n);
  return s ? [...new Set(s.L.filter(m => m.c).map(m => (!m.g || m.g === 'etc' ? m.xk : m.g)))].filter(k => k && k !== 'boss' && k !== 'curse') : [];
};
// DPS 계산 제외 탭에서 켠 뒤에도 남길 보조 젬: 효과가 전부 조건부이고 그 조건을 켜 둠
const supC = n => {
  const x = rCx().x,
    s = x && x.S.find(q => q.n === '보조 젬' && q.id === n);
  return !!s && supK(n).some(cnOn) && !s.L.some(m => !m.c);
};
const cnOn = k => !!(S.cn || {})[k] || (k.startsWith('x:') && !!(S.cn || {}).etc);
const cnGain = (k, on) => {
  const c = rCx(),
    cur = c.x.a.dps,
    o = K.ON[k],
    e = K.ON.etc;
  if (on) delete K.ON[k];
  else K.ON[k] = 1;
  if (on && k.startsWith('x:')) delete K.ON.etc;
  const x = K.calc(c.q, { boss: S.boss, q: S.q, uni: c.u, part }, c.L),
    v = x ? x.a.dps : 0;
  if (o) K.ON[k] = o;
  else delete K.ON[k];
  if (e) K.ON.etc = e;
  return on ? cur / Math.max(1, v) - 1 : v / Math.max(1, cur) - 1;
};
// 내 캐릭터에 있는 조건부 효과를 조건마다 한 줄로. 켰을 때 오르는 DPS와 스위치
function cnBox() {
  if (!X) return '';
  const c = rCx(),
    A = new Map(),
    cn = S.cn || {};
  for (const s of c.x.S)
    for (const m of s.L)
      if (m.c) {
        const g = m.g || 'etc',
          k = g === 'etc' ? m.xk : g,
          o = A.get(k) || { k, g, T: [], M: [], F: new Set() };
        if (m.tx) {
          const u = m.tx + '|' + s.n + s.id;
          if (!o.F.has(u)) {
            o.F.add(u);
            o.T.push(m.tx);
          }
        } else {
          const t = cnMod(m);
          if (t) o.M.push([s, t]);
        }
        (o.src ??= new Map()).set(s.n === '패시브' ? 'p' : s.n + s.id, s);
        A.set(k, o);
      }
  for (const k in cn) if (cn[k] && CNL[k] && k !== 'etc' && k !== 'curse' && !A.has(k)) A.set(k, { k, g: k, T: [], M: [], src: new Map() });
  if (!A.size) return '';
  const cur = c.x.a.dps,
    run = (k, v) => {
      const o = K.ON[k],
        e = K.ON.etc;
      if (v) K.ON[k] = 1;
      else delete K.ON[k];
      const x = K.calc(c.q, { boss: S.boss, q: S.q, uni: c.u, part }, c.L);
      if (o) K.ON[k] = o;
      else delete K.ON[k];
      if (e) K.ON.etc = e;
      return x ? x.a.dps : 0;
    };
  const R = [...A.values()]
    .map(o => {
      const auto = o.g === 'curse' || (o.g === 'boss' && S.boss > 0),
        on = !!cn[o.k] || (o.g === 'etc' && !!cn.etc),
        d = auto || o.g === 'boss' ? 0 : on ? cur / Math.max(1, run(o.k, 0)) - 1 : run(o.k, 1) / Math.max(1, cur) - 1,
        inc = !on && !auto && Math.abs(d) < 0.0005,
        by = {};
      for (const [s, t] of o.M) (by[s.n + s.id] ??= [s, []])[1].push(t);
      const L = [...cnSum(o.T).map(esc), ...Object.values(by).map(([s, t]) => cnRow(s, t))],
        src = [
          ...new Set(
            [...o.src.values()].map(s =>
              by[s.n + s.id] ? (s.n === '보조 젬' ? '보조 젬' : s.n === '버프' ? '스킬 젬' : '전직') : cnSrc(s.n, s.id)
            )
          )
        ].join(', ');
      return {
        o,
        on,
        auto,
        inc,
        d,
        h: `<tr><td>${CNL[o.g] && o.g !== 'etc' ? `<b class="cnh">${CNL[o.g][0]}</b>` : o.g === 'boss' ? '<b class="cnh">희귀·고유 적</b>' : ''}${L.map(t => `<div>${t}</div>`).join('') || `<div>${CNL[o.g]?.[1] || ''}</div>`}</td><td>${esc(src) || '-'}</td><td>${auto || inc ? '' : `<b class="up">${spc(d)}</b>`}</td><td>${auto ? '<span class="dim">상시 적용</span>' : inc ? `<span class="dim">${IM?.cfg ? 'PoB에서 켬' : '변화 없음'}</span>` : o.g === 'boss' ? '<span class="dim">보스 상대만</span>' : `<button class="btn zrsw${on ? ' on' : ''}" data-cn="${esc(o.k)}" aria-pressed="${on}">${on ? '켜짐' : '켜기'}</button>`}</td></tr>`
      };
    })
    .sort((a, b) => a.auto - b.auto || a.inc - b.inc || b.d - a.d);
  return rP(
    '상시 적용 조건',
    '적용 시 DPS',
    `<table class="cnt"><tr><th>조건부 효과</th><th>출처</th><th>DPS 증가</th><th></th></tr>${R.map(z => z.h).join('')}</table><p class="dim">전투 중 늘 채우고 있는 조건만 켜세요. 켜면 예상 DPS와 추천에 바로 들어가요.</p>`
  );
}
const phBox = () => {
  const n = X && X.a.sg;
  if (!(n > 1)) return '';
  const O = [...new Set([1, Math.ceil(n / 4), Math.ceil(n / 2), Math.ceil(n * 0.75), n])],
    v = Math.min(S.ph || 1, n);
  return `<label>동시 적중 수<select id="d-ph">${opts(
    O.map(k => [
      k,
      k === n ? `${n}발 전부 (붙어서 쏠 때)` : k === 1 ? '1발 (기본, PoB와 같음)' : k === Math.ceil(n / 2) ? `${k}발 (절반)` : `${k}발`
    ]),
    O.includes(v) ? v : O[0]
  )}</select></label>`;
};
document.addEventListener('change', e => {
  if (e.target.id !== 'd-ph') return;
  S.ph = +e.target.value;
  save();
  draw1();
  $('d-ph')?.focus();
});
// 호신부와 플라스크의 이름
const fxN = (n, id) =>
  /^(Charm|Flask)$/.test(n) ? (n === 'Charm' ? ((c, u) => (u ? gn(u) : chNm(c)))(chAt(id), chU(chAt(id)?.u)) : fxFn(id)) : '';
const fxFn = k => {
  const u = fxFu(k);
  return u ? gn(u) : '플라스크';
};
const fxFu = k => {
  const c = S.fl?.[k],
    q = IM?.slots?.['Flask ' + k];
  if (c === 0) return null;
  const n = c ? c.u : q && (q.u?.n || (q.uq ? q.name : ''));
  return (n && (D.U.find(u => u.n === n && !u.alt) || D.U.find(u => u.n === n))) || null;
};
// ---- 켜 둔 부여 스킬(장비·전직이 주는 유지형 버프)의 효과를 계산용 영어 문구로 넘긴다. 수치는 PoB 레벨별 자료(D.GB)
// 레벨: 끼운 장비의 'Grants Skill: Level N' (범위면 가장 높은 값), 전직 스킬이나 못 찾으면 20
const glLv = n => {
  const re = new RegExp('^Grants Skill: Level \\(?([\\d-]+)\\)? ' + n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$', 'i');
  for (const s of r.E || []) {
    const u = WU[s.id],
      im = typeof imOf === 'function' ? imOf(s, u) : null,
      L = im ? im.lines : u ? u.m.map(i => D.S[i][0]) : [];
    for (const l of L) {
      const m = re.exec(l);
      if (m) return Math.max(...m[1].split('-').map(Number).filter(x => x > 0));
    }
  }
  return 20;
};
const GLX = {
  'Purity of Fire': v => [`+${v('base_skill_buff_fire_damage_resistance_%_to_apply')}% to Fire Resistance`],
  'Purity of Ice': v => [`+${v('base_skill_buff_cold_damage_resistance_%_to_apply')}% to Cold Resistance`],
  'Purity of Lightning': v => [`+${v('base_skill_buff_lightning_damage_resistance_%_to_apply')}% to Lightning Resistance`],
  Impurity: v => [`+${v('base_skill_buff_chaos_damage_resistance_%_to_apply')}% to Chaos Resistance`],
  Discipline: v => [`+${v('base_skill_buff_total_maximum_energy_shield_+_to_apply')} to total maximum Energy Shield`],
  Transience: v => [
    `${v('base_skill_aura_buff_cooldown_recovery_speed_+%_to_apply')}% increased Cooldown Recovery Rate`,
    `${v('base_skill_aura_buff_skill_speed_+%_to_apply')}% increased Skill Speed`
  ],
  Warmth: v => [`${+(v('base_skill_buff_life_regeneration_rate_per_minute_to_apply') / 60).toFixed(1)} Life Regeneration per second`]
};
const glUp = () => {
  const L = [],
    // 지금 끼운 장비나 찍은 전직이 주는 스킬만 (장비를 빼면 효과도 빠진다)
    hv = typeof skHave === 'function' && typeof skKey === 'function' ? skHave() : null;
  for (const z of [...(r.F || []), ...(r.S?.use || [])]) {
    if (z.off || !GLX[z.g.n] || !D.GB?.[z.g.n] || (hv && !hv.has(skKey(z.g.n)))) continue;
    const lv = glLv(z.g.n),
      B = D.GB[z.g.n],
      v = k => B[k]?.[Math.min(40, Math.max(1, lv)) - 1] ?? 0;
    L.push(...GLX[z.g.n](v));
  }
  r.gbl = L;
};
// 끼운 호신부와 고유 플라스크를 계산에 넘긴다(PoB처럼 켜 둔 칸은 효과가 늘 걸린 것으로 본다). 열린 칸 수를 넘는 호신부는 뺀다
const fxUp = () => {
  const L = [],
    ln = (im, u) => (im ? im.lines : u ? u.m.map(i => D.S[i][0]) : []),
    no = [...nodes.map(i => E.N.get(i)), ...r.A.order.map(i => E.AN[S.asc].get(i))].some(z =>
      z?.s?.some(i => /^(?:Cannot use Charms|Charms cannot be Used)$/i.test(D.S[Array.isArray(i) ? i[0] : i]?.[0] || ''))
    );
  let n = 0;
  if (!no)
    for (let k = 1; k <= chN(); k++) {
      const c = chAt(k);
      if (!c) continue;
      n++;
      if (IM?.off?.includes('Charm ' + k)) continue;
      const b = chB(c.u ? chU(c.u)?.b : c.b);
      L.push({ n: 'Charm', id: k, L: ln(c.im, c.u && chU(c.u)), ef: b ? [b[5]] : [] });
    }
  for (const k of [1, 2]) {
    const u = fxFu(k),
      c = S.fl?.[k];
    if (u && !IM?.off?.includes('Flask ' + k)) L.push({ n: 'Flask', id: k, L: ln(c ? c.im : IM?.slots?.['Flask ' + k], u), b: u.b, q: (c ? c.im : IM?.slots?.['Flask ' + k])?.qual || 0 });
  }
  r.fx = L;
  glUp();
  r.nch = !n;
  r.fla = [1, 2].filter(k => (S.fl?.[k] || IM?.slots?.['Flask ' + k]) && !IM?.off?.includes('Flask ' + k)).length;
};
const cnSync = () => {
  if (S.cn && typeof S.cn !== 'object') delete S.cn;
  // 예전에 따로 켜 둔 플라스크, 호신부 조건은 새 묶음으로 옮긴다
  for (const k in S.cn || {})
    if (/^x:.*(used an? (life |mana )?flask|active charm)/.test(k) && S.cn[k]) {
      S.cn = { ...S.cn, [/charm/.test(k) ? 'chm' : 'flk']: 1 };
      delete S.cn[k];
    }
  for (const k in K.ON) delete K.ON[k];
  for (const k in S.cn || {}) if (S.cn[k]) K.ON[k] = 1;
  K.ON.ph = S.ph || 0;
  K.ON.cf = IM && IM.cfg && Object.keys(IM.cfg).length ? IM.cfg : null;
};
