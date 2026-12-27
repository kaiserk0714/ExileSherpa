// ---- 부위 화면: 착용 중인 장비, 룬 소켓, 고유 찾기, 추천 장비 목록
// 아이템 등급 색: 고유 u, 희귀 ra, 마법 mg, 일반 no
const magS = s => {
  const z = S.ri?.[s.id];
  return z ? magZ(z) : s.im?.rar === 'MAGIC';
};
// 먼저 챙길 옵션 표시: S.os[부위] = 숫자를 뺀 옵션 문구
const osK = o => o.L.map(z => tkey(midl(z.src || z.l))).join('/'),
  osT = l => tkey(midl(l)),
  osH = (id, l) => GM && !!S.os?.[id]?.includes(osT(l)),
  osM = '<span class="mst">필수</span>',
  osB = (s, l) => {
    if (!GM) return '';
    const on = !!S.os?.[s.id]?.includes(l);
    return gyV
      ? on
        ? '<span class="stb on">필수</span>'
        : ''
      : `<button class="stb${on ? ' on' : ''}" data-os="${esc(s.id)}" data-ol="${esc(l)}" aria-pressed="${on}" title="${on ? '눌러서 필수 옵션 빼기' : '눌러서 필수 옵션으로 표시'}">필수</button>`;
  };
document.addEventListener('click', e => {
  const b = e.target.closest('[data-os]');
  if (!b) return;
  const { os: id, ol: k } = b.dataset,
    L = S.os?.[id] || [];
  rbGo(() => {
    S.os = { ...S.os, [id]: L.includes(k) ? L.filter(z => z !== k) : [...L, k] };
  });
  [...document.querySelectorAll('[data-os]')].find(z => z.dataset.ol === k)?.focus({ preventScroll: true });
});
const rqI = im =>
    im && im.rar ? (im.u || /^(UNIQUE|RELIC)$/.test(im.rar) ? 'u' : { MAGIC: 'mg', NORMAL: 'no', NONE: 'em' }[im.rar] || 'ra') : 'ra',
  rqS = (s, u = uOf(s)) => (u ? 'u' : s.cu ? (magS(s) ? 'mg' : 'ra') : rqI(imOf(s, u)));
const fulN = u => `${gn(u)} ${T(u.bk || u.b, u.b)}`,
  dlk = (n, h, c) => `<a class="nl ${c}" href="${esc(db(n))}" target="_blank" rel="noopener">${esc(h)}</a>`;
// 칼란드라의 손길: 반대쪽 반지에서 투영한 옵션
const mirOf = (s, u = uOf(s)) =>
  u && u.n === MIRN
    ? r.E.find(z => z !== s && /^Ring /.test(z.id) && uOf(z)?.n !== MIRN && !(z.im && z.im.rar === 'NONE' && !uOf(z) && !z.cu)) || 0
    : null;
const mirL = o => {
  const u = uOf(o),
    im = imOf(o, u),
    b = o.base?.[0];
  return [
    ...(!im && !u && RIMP[b] ? [koL(midl(RIMP[b]))] : []),
    ...(im || u ? rowsOf(o).flatMap(z => z.L.map(q => T(q.ko, q.l || q.ko))) : o.mods.map(m => T(m[1], m[0])))
  ];
};
const mirBox = (s, u) => {
  const o = mirOf(s, u);
  return o === null
    ? ''
    : o
      ? `<h4>${esc(sn(o))}에서 투영한 옵션</h4><ul class="p">${mirL(o)
          .map(l => `<li>${esc(l)}</li>`)
          .join('')}</ul><p class="dim">${esc(sn(o))}의 옵션이 한 번 더 적용돼요. DPS, 저항, 생존, 정신력에 모두 들어가요.</p>`
      : '<p class="dn">투영할 반지가 없어요. 반대쪽에 다른 반지를 끼우세요.</p>';
};
const corOf = s => {
  const u = uOf(s),
    im = ownW(s, u);
  return im && im.cor ? im.cor : skInfo(s)?.c || snOf(s)?.c || 0;
};
function wornBox(s) {
  const u = uOf(s),
    im = imOf(s, u),
    own = ownW(s, u),
    none = im && im.rar === 'NONE',
    c = corOf(s),
    ed = !!u || !!own || !!s.cu,
    R = none ? [] : rowsOf(s),
    n = t => R.filter(o => o.g === t),
    P = n('P'),
    Q = n('S'),
    iv = ivOf(s) && Object.keys(ivOf(s).v).length;
  const mc = s.cu && !u && magS(s) ? 1 : 3,
    chip = (h, k = '') => `<span class="chp ${k}">${h}</span>`,
    name = none ? '비어 있음' : u ? fulN(u) : s.base ? bn(s.base) : sn(s),
    ql = own ? own.qual : s.cu ? im.qual : null;
  const sec = (h, L, k, cap) =>
    L.length
      ? `<h4 class="${k}">${h}${cap ? ` ${L.length} / ${cap}` : ''}</h4>${L.map(o => rowH(o, ed, o.g === 'I' && R.some(q => q.g !== 'I' && tkey(q.L[0].l) === tkey(o.L[0].l)) ? 0 : s)).join('')}`
      : '';
  const U = n('U'),
    mv = U.filter(o => !/^Grants Skill/i.test(o.L[0].l) && toks(o.L[0].src || '').some(q => q.r)),
    fx = U.filter(o => !mv.includes(o));
  return `<section class="gb"><h3>착용 중인 장비</h3><div class="gi"><div class="chps">${chip(none ? esc(name) : dlk(u ? u.n : s.base?.[0] || '', name, rqS(s, u)), 'nm')}${none || skInfo(s) ? '' : own ? chip(c === 2 ? '더블 타락' : c ? '타락함' : '타락 안 함', c ? 'cor' : '') : `<button class="chp ${c ? 'cor' : ''}" data-cor="${esc(s.id)}" aria-pressed="${!!c}" title="눌러서 바꾸기">${c ? '타락함' : '타락 안 함'}</button>`}${ql !== null && !none ? chip(`퀄리티 ${ql}%`) : ''}${im && im.cat && !none ? chip(`촉매 ${im.cat[1]}%`) : ''}${(z => (z ? chip(`착용 레벨 ${z.w}`) + (z.i ? chip(`아이템 레벨 ${lvIt(z)}`) : '') : ''))(lvOf(s))}${rfOf(s, u) ? chip('룬벼림', 'fg') : ''}${!own && !none && !u ? chip(s.cu ? (GM ? rarn(s) : '시뮬레이션한 희귀') : '추천 목표') : ''}</div>${none || !skInfo(s) ? '' : skBar(s.id, skInfo(s))}
  ${sec('기본 옵션', n('I'), '')}${sec('액체 감정 주입', n('C').filter(o => isAn(o.L[0].l)), '')}${sec('타락 옵션', n('C').filter(o => !isAn(o.L[0].l)), 'cr')}${sec('접두', P, 'px', mc)}${sec('접미', Q, 'sx', mc)}${sec(u ? '' : '기타 옵션', n(''), '')}${mv.length ? `<h4>수치가 변하는 옵션</h4>${mv.map(o => rowH(o, 1, s)).join('')}` : ''}${fx.length ? `<h4>고정 효과</h4>${fx.map(o => rowH(o, 0, s)).join('')}` : ''}
  ${mirBox(s, u)}${none ? `<p class="dim">${GM ? '이 부위는 비어 있어요. 고유는 아래에서 찾아 끼우고, 마법과 희귀는 직접 만들어 끼우세요.' : '이 부위는 비어 있어요. 아래 추천 장비에서 골라 끼우세요.'}</p>` : `<p class="dim">${GM && !gyV ? '꼭 있어야 하는 옵션은 왼쪽 필수를 눌러 표시하세요. ' : ''}${u ? '' : AF ? 'T1이 가장 높은 티어예요. ' : '티어를 불러오는 중이에요. '}${ed ? '숫자를 고치면 DPS와 저항이 바로 다시 계산돼요.' : `추천 목표예요(완성도 100% 수치, DPS에는 ${Math.round(S.q * 100)}%로 계산). 숫자를 바꾸려면 장비 메뉴에서 장비 새로만들기를 누르세요.`}</p>`}${iv ? `<button class="lk" data-ivr="${esc(s.id)}">처음 수치로</button>` : ''}</div></section>`;
}
function runeBox(s) {
  const q = skInfo(s);
  if (!q || (s.im && s.im.rar === 'NONE' && !uOf(s) && !s.cu)) return '';
  const cur = rnCur(s),
    nmR = n => T(KOI?.R?.[n] || RNS?.get(n)?.[1], n),
    own = ownW(s) && !S.rn?.[s.id],
    sum = own ? (s.im.rl || []).filter(l => !/^Bonded: /i.test(l)) : s.rn || s.rnx || [],
    bond = own ? s.im.bond || [] : [],
    id = esc(s.id);
  const slotR = i => {
    const n = cur[i];
    return n
      ? `<li><span class="gr"><b class="rn">${esc(nmR(n))}</b><small>${
          RNS
            ? rnL(n, rkOf(s))
                .map(l => esc(koL(l)))
                .join('<br>')
            : ''
        }</small></span><button class="lk" data-nd="${i}" data-ns="${id}">빼기</button><button class="btn" data-nb="${id}" data-ni="${i}">바꾸기</button></li>`
      : `<li class="em"><span class="gr">빈 소켓</span><button class="btn" data-nb="${id}">룬 넣기</button></li>`;
  };
  return `<section class="gb" id="rnb"><div class="gh"><h3>룬 소켓 정보</h3><span>${q.n}개</span><span class="gr"></span><span>소켓은 장비 수정하기나 장비 새로만들기에서 추가해요.</span></div><div class="gi">${q.n ? `<ul class="rns">${Array.from({ length: Math.max(q.n, cur.length) }, (_, i) => slotR(i)).join('')}</ul>` : '<p class="dim">소켓이 없어요.</p>'}
  ${RO === s.id ? `<div class="rnf"><div class="row"><b class="gr">${RI >= 0 && cur[RI] ? `${esc(nmR(cur[RI]))} 자리에 넣을 룬` : '장착할 룬'}</b><button class="lk" data-nc="1">닫기</button></div><input id="roq" value="${esc(roQ)}" placeholder="룬·효과 검색" aria-label="룬 검색" autocomplete="off"><div class="axl" id="rol">${rnList(s)}</div></div>` : ''}
  ${sum.length ? `<p class="rsm">룬 합계: <b>${sum.map(l => esc(koL(l))).join(', ')}</b></p>` : ''}${bond.length ? `<p class="dim">결속 옵션(켜 주는 효과가 있을 때만): ${bond.map(l => esc(koL(l))).join(', ')}</p>` : ''}${!ownW(s) && cur.length && !S.rn?.[s.id] ? '<p class="dim">내 장비에 끼워 둔 룬을 그대로 옮긴 상태예요.</p>' : ''}${S.rn?.[s.id] ? `<button class="lk" data-nr="${id}">처음 룬으로</button>` : ''}</div></section>`;
}
// 옵션 줄 하나가 내 스킬 어디에 도움이 되는지
const LVT = {
    fire: 'Fire',
    cold: 'Cold',
    lightning: 'Lightning',
    chaos: 'Chaos',
    physical: 'Physical',
    melee: 'Melee',
    attack: 'Attack',
    spell: 'Spell',
    projectile: 'Projectile',
    minion: 'Minion',
    warcry: 'Warcry',
    trap: 'Trap',
    totem: 'Totem'
  },
  LVK = {
    fire: '화염',
    cold: '냉기',
    lightning: '번개',
    chaos: '카오스',
    physical: '물리',
    melee: '근접',
    attack: '공격',
    spell: '주문',
    projectile: '투사체',
    minion: '소환수',
    warcry: '함성',
    trap: '덫',
    totem: '토템'
  };
function skSyn(lines, s) {
  const SK = [...new Set([r.P.g, ...r.F.map(z => z.g), ...r.S.use.map(z => z.g)])],
    on = AV.themes(r, nodes, WU, SYN).on,
    wp = /^Weapon/.test(s.id),
    O = [];
  for (const g of SK) {
    const W = new Set(),
      has = t => g.st.includes(t),
      at = has('Attack') && !has('NonWeaponAttack'),
      el = elOf(g),
      hit = has('Attack') || has('Spell') || has('Minion');
    for (const l0 of lines) {
      const l = midl(l0).toLowerCase();
      let m;
      if (/\b(reduced|less)\b/.test(l) && !/reduced.*(cooldown|cost)/.test(l)) continue;
      if ((m = l.match(/^\+(\d+) to level of all (.*?) ?skills?$/))) {
        const w = m[2].split(' ').filter(t => LVT[t]);
        if (!m[2] || (w.length && w.every(t => has(LVT[t]) || el === t)))
          W.add(`${w.map(t => LVK[t]).join(' ') || '모든'} 스킬 레벨 +${m[1]}`);
        continue;
      }
      if (wp && (/% increased physical damage$/.test(l) || /^adds .* damage$/.test(l))) {
        if (at && s.name !== '보조 무기') W.add('이 무기 피해로 때림');
        continue;
      }
      if (/% increased attack speed$/.test(l)) {
        if (at && !has('Herald')) W.add('공격 속도');
        continue;
      }
      if (has('Spell') && /% increased cast speed$/.test(l)) {
        W.add('시전 속도');
        continue;
      }
      if (/^to spirit$|^\+\d+ to spirit$/.test(l) && has('HasReservation')) {
        W.add('정신력');
        continue;
      }
      if (
        hit &&
        (m = l.match(/% increased (fire|cold|lightning|chaos|physical|elemental|melee|attack|spell|projectile) (?:attack )?damage$/)) &&
        (el === m[1] || has(LVT[m[1]] || '-') || (m[1] === 'elemental' && /fire|cold|lightning/.test(el)))
      ) {
        W.add(`${m[1] === 'elemental' ? '원소' : LVK[m[1]]} 피해 증가`);
        continue;
      }
      if (at && !wp && /^adds .* damage to attacks$/.test(l)) {
        W.add('공격에 추가 피해');
        continue;
      }
      if (/area of effect/.test(l) && has('Area')) W.add('효과 범위');
      if (/warcry|warcries/.test(l) && (has('Warcry') || (g === r.P.g && on.has('warcry')))) W.add('함성');
      if (/additional projectile|projectile speed/.test(l) && has('Projectile')) W.add('투사체');
      if (/cooldown recovery/.test(l) && has('Cooldown')) W.add('재사용 대기시간');
      for (const k in E.BOOST)
        if (
          E.BOOST[k].test(l) &&
          !/threshold|on you|against you/.test(l) &&
          (k === 'crit'
            ? hit && r.P.crit
            : g === r.P.g
              ? on.has(k) || (k === 'stun' && has('Slam'))
              : AV.synSk(g, r, new Set([k])).includes(k) || (k === 'stun' && has('Slam') && at))
        )
          W.add(k === 'stun' ? '기절 축적' : E.COND[k]);
    }
    if (W.size) O.push([g, [...W].slice(0, 4)]);
  }
  return O.slice(0, 4);
}
// 이 부위만 바꿔 껴 본 DPS와 저항
const slotE = (s, o) => {
    const E2 = r.E.map(z => (z === s || (s.fk && z.id === s.id) ? o : z));
    E2.swap = r.E.swap;
    return E2;
  },
  cUni = (s, u) => {
    const m = { ...WU };
    delete m[s.id];
    if (u) m[s.id] = u;
    return m;
  };
const mkIm = (s, L, base, u) => ({
  ...s,
  cu: 1,
  im: u ? s.im : { u: null, name: '', base: base?.[0], lines: L, tr: L.map(l => [l, l]), qual: 20, rl: [], rn: [], rar: 'RARE' },
  imu: u ? { u, lines: L, tr: [], qual: 20, rl: [], rn: [], base: u.b, raw: '' } : undefined,
  base: base || s.base,
  rn: S.rn?.[s.id] ? s.rn : undefined
});
const dTry = (s, o, u) => {
  const x = K.calc({ ...r, E: slotE(s, o) }, { boss: S.boss, q: S.q, uni: cUni(s, u), part }, nodes);
  return x ? x.a.dps : 0;
};
const rTry = (s, o, u) => {
  const E2 = slotE(s, o),
    a = RR0.solve({ ...r, E: E2 }, [{ nodes, slots: E2, uni: cUni(s, u) }])[0];
  return [0, 1, 2, 3].map(i => (i === 3 && a.imm ? 0 : Math.max(0, a.cap[i] - a.t[i])));
};
const pcD = d =>
    `${d > 0 ? '+' : '−'}${Math.abs(d * 100)
      .toFixed(Math.abs(d) < 0.1 ? 1 : 0)
      .replace(/\.0$/, '')}%`,
  dpT = d => (Math.abs(d) < 0.005 ? '' : `<b class="${d < 0 ? 'dn' : 'up'} dv">DPS ${pcD(d)}</b>`);
const linU = (s, u) => (s.im && s.im.u === u ? s.im.lines.filter((l, i) => s.im.inf?.[i]?.g !== 'R') : u.m.map(i => midl(D.S[i][0])));
// 고유 옵션 하나씩 빼 보고 DPS를 많이 올리는 옵션을 찾는다
function carry(s, u) {
  const L = linU(s, u),
    a = dTry(s, mkIm(s, L, s.base, u), u);
  if (!a) return [];
  return L.map((l, i) => ({
    l,
    d:
      1 -
      dTry(
        s,
        mkIm(
          s,
          L.filter((x, j) => j !== i),
          s.base,
          u
        ),
        u
      ) /
        a
  }))
    .filter(z => z.d >= 0.03)
    .sort((p, q) => q.d - p.d)
    .slice(0, 3);
}
const DEFL = /maximum life|resistance|maximum energy shield|armour|evasion|block chance|life regeneration|stun threshold|deflect/i;
const jo = (L, n = 3) =>
  L.slice(0, n)
    .map(l => esc(koL(l)))
    .join(', ');
// 지금 낀 것과 바꾸면 없어지는 것
function loseL(s, L1, u1) {
  const u0 = WU[s.id],
    im = imOf(s, u0),
    own = im && im === s.im ? im.lines.filter((l, i) => im.inf?.[i]?.g !== 'R') : im ? im.lines : u0 ? linU(s, u0) : s.mods.map(m => m[0]),
    k = new Map(L1.map(l => [tkey(l), numsOf(l)[0] || 0])),
    eff = new Set(u0 ? E.effects(u0).map(f => tkey(D.S[f.i][0])) : []),
    O = [];
  if (u0)
    for (const f of E.effects(u0))
      if (f.gs) {
        const n = T(D.GS[f.gs]?.k, f.gs);
        O.push([9, f.ty === 'trig' || E.effects(u0).some(q => q.ty === 'trig') ? `${n}${josa(n)} 자동으로 나가는 효과` : `${n} 스킬 사용`]);
        break;
      }
  for (const l0 of own) {
    const l = midl(l0),
      q = tkey(l),
      v = numsOf(l)[0] || 0,
      w = k.get(q);
    if (/^grants skill|^trigger /i.test(l) || /\b(reduced|less)\b/i.test(l) || (w !== undefined && w >= v)) continue;
    const p = eff.has(q)
      ? /:$/.test(l) || O.filter(z => z[0] === 8).length > 1
        ? 0
        : 8
      : /level of all/i.test(l)
        ? 7
        : /spirit$/i.test(l)
          ? 6
          : /maximum life/i.test(l)
            ? 5
            : /resistance/i.test(l)
              ? 4
              : /movement speed/i.test(l)
                ? 5
                : 0;
    if (p) O.push([p, w ? `${koL(l)} (바꾸면 ${fmN(w)})` : koL(l)]);
  }
  const bad = L1.filter(
    l =>
      /\b(reduced|less)\b|^-|can't|cannot use/i.test(l) &&
      !/reduced.*(cost|duration on you|effect on you|charges used|attribute requirements)/i.test(l)
  ).map(l => '붙는 단점: ' + koL(midl(l)));
  return [
    ...new Set([
      ...O.sort((a, b) => b[0] - a[0])
        .map(z => z[1])
        .slice(0, 5),
      ...bad.slice(0, 2)
    ])
  ];
}
// 희귀 목표 옵션: 필수, 타협 가능
function rareOpt(s, base, M) {
  const o1 = L => mkIm(s, L, base),
    L = M.map(m => m[0]),
    full = dTry(s, o1(L)),
    A = AF && AF.B[base[0]] ? affs(base[0]) : [],
    R0 = IM ? rTry(s, o1(L)) : [0, 0, 0, 0],
    rows = L.map((l, i) => {
      const d = full ? 1 - dTry(s, o1(L.filter((x, j) => j !== i))) / full : 0,
        h = affT(A, [{ l, src: '' }], ''),
        rs = /resistance/i.test(l),
        low = l.toLowerCase(),
        life = /to maximum life$|increased maximum life$/.test(low),
        mv = /movement speed/.test(low),
        sp = /to spirit$/.test(low),
        es = /energy shield/.test(low),
        v = numsOf(l)[0] || 0;
      const m1 = rs && IM ? rTry(s, o1(L.filter((x, j) => j !== i))).map((x, j) => x - R0[j]) : null,
        need = m1 && m1.some(x => x > 0),
        ms = / to maximum mana$/.test(low) && defOf().mom >= 20,
        must =
          d >= 0.12 || (life && !r.P.ci) || / to maximum energy shield$/.test(low) || mv || need || (rs && !IM) || (es && r.P.ci) || ms;
      const w = d >= 0.12 ? 100 * d + 50 : must ? 45 : d * 100;
      const step = must ? 1 : 2;
      let cp = '';
      if (h && h.i > 0) {
        const t = h.a.t[Math.max(0, h.i - step)],
          T0 = toks(t[1][0]);
        let n = 0;
        const l2 = l.replace(NUMR, x => {
            const q = T0[n++];
            return q ? String(Math.sign(+x || 1) * Math.abs(q.lo)) : x;
          }),
          d2 = full && d > 0.004 ? 1 - dTry(s, o1(L.map((x, j) => (j === i ? l2 : x)))) / full : 0;
        cp = { l: l2, t: h.n + Math.min(step, h.i), d: d2, of: h.of };
      }
      let up = null;
      if (!must && h && h.n > 2 && d >= 0.01) {
        const t = h.a.t[h.a.t.length - 2],
          l3 = midl(t[1][0]),
          d3 = dTry(s, o1(L.map((x, j) => (j === i ? l3 : x)))) / full - 1;
        if (d3 >= 0.08) up = { l: l3, d: d3 };
      }
      return {
        l,
        ko: koL(l),
        d,
        h,
        must,
        w,
        cp,
        up,
        loss:
          d >= 0.005
            ? `DPS ${pcD(-d)}`
            : need
              ? m1
                  .map((x, j) => (x > 0 ? `${['화염', '냉기', '번개', '카오스'][j]} 저항 ${x}% 모자람` : ''))
                  .filter(Boolean)
                  .join(', ')
              : life
                ? '생존력이 크게 줄어요'
                : mv
                  ? '이동 속도가 느려져요'
                  : rs
                    ? '저항 75%를 채우기 어려워요'
                    : sp
                      ? '정신력이 줄어요'
                      : DEFL.test(l)
                        ? '방어만 줄어요'
                        : 'DPS 변화 없음'
      };
    }).sort((a, b) => b.must - a.must || b.w - a.w);
  const mst = rows.filter(z => z.must && z.d >= 0.12),
    mn = mst.length ? dTry(s, o1(mst.map(z => (z.cp ? z.cp.l : z.l)))) : 0;
  return { full, rows, mn, nm: mst.length };
}
function rareTab(q) {
  const tv = h => (h ? ` <small class="dim">T${h.n} [T1~T${h.of}]</small>` : '');
  return `<div class="rtw"><table class="rot"><thead><tr><th>중요도</th><th>옵션</th><th>타협선</th><th>아예 없으면</th></tr></thead><tbody>${q.rows
    .map(
      z =>
        `<tr class="${z.must ? 'm' : ''}"><td><b class="pr ${z.must ? 'a' : 'b'}">${z.must ? '필수' : '타협 가능'}</b></td><th scope="row">${esc(z.ko)}${tv(z.h)}</th><td>${
          z.cp
            ? `${z.must ? '' : '없어도 돼요. 낮은 티어면 '}${esc(
                `${/^\+/.test(z.cp.l) ? '+' : ''}${numsOf(z.cp.l)
                  .map(v => fmN(Math.abs(v)))
                  .join('~')}${/\d%/.test(z.cp.l) ? '%' : ''}`
              )} <small class="dim">T${z.cp.t}</small>${z.cp.d >= 0.005 ? ` (DPS ${pcD(-z.cp.d)})` : ''}`
            : z.must
              ? '낮추지 마세요'
              : '없어도 돼요'
        }${z.up ? `<br><small>${esc(koL(z.up.l))}까지 붙으면 DPS ${pcD(z.up.d)}</small>` : ''}</td><td class="${z.d >= 0.005 || z.must ? 'dn' : 'dim'}">${esc(z.loss)}</td></tr>`
    )
    .join('')}</tbody></table></div>`;
}
const addM = (L, ls) => {
    if (ls.length && !L.some(z => z[0] === r.P.g)) L.unshift([r.P.g, [`피해가 올라요 (${koL(ls[0])})`]]);
    return L;
  },
  synH = L =>
    L.length
      ? L.map(([g, w]) => `<span class="sy"><b>${esc(gn(g))}</b> ${esc(w.join(', '))}</span>`).join('')
      : '<span class="dim">스킬을 직접 키우는 옵션은 없어요. 특수 효과나 생존 때문에 써요.</span>';
function recRow(o) {
  return `<article class="rc${o.on ? ' on' : ''}"><div class="rch">${o.th || ''}<span class="gr">${o.name}${o.d !== undefined && !o.on ? ' ' + dpT(o.d) : ''}${o.pct ? ` <span class="us">${o.pct}</span>` : ''}${o.tag || ''}</span>${o.btn}</div><dl><dt>추천 이유</dt><dd class="w">${o.why.join('<br>')}</dd><dt>시너지 스킬</dt><dd>${synH(o.syn)}</dd>${o.lose && o.lose.length ? `<dt>감소 옵션</dt><dd>${o.lose.map(esc).join(', ')}</dd>` : ''}</dl>${o.tab || ''}</article>`;
}
function gRecBox(s) {
  const og = s.og || s,
    w = WU[s.id],
    now = X ? X.a.dps : 0,
    rel = v => (now ? v / now - 1 : 0),
    L = [],
    own0 = mineS(og) && og.im.rar !== 'NONE' && !og.im0,
    tgt = og.im && !og.im0 ? og.rec : { base: og.base, mods: og.mods },
    rty = 'Rare ' + (og.key || '').split('|')[0].replace(' Hand ', ' Handed '),
    ru = s.use.find(z => z[0] === rty) || s.use.filter(z => /^Rare/.test(z[0])).sort((a, b) => b[1] - a[1])[0];
  if (tgt && tgt.base && tgt.base[0] && tgt.mods.length) {
    const q = rareOpt(s, tgt.base, tgt.mods),
      Ls = tgt.mods.map(m => m[0]),
      on = !w && !s.cu && !own0 && !(s.im && s.im.rar === 'NONE'),
      d = rel(q.full),
      top = q.rows.filter(z => z.d >= 0.03).slice(0, 2);
    const why = [
      top.length
        ? `필요한 옵션만 골라 담을 수 있어요. DPS를 가장 많이 올리는 옵션: ${top.map(z => `<b>${esc(z.ko)}</b>`).join(', ')}`
        : (L => `DPS보다 생존용 부위예요.${L ? ` 챙길 옵션: <b>${L}</b>` : ''}`)(jo(q.rows.filter(z => z.must).map(z => z.l)))
    ];
    if (q.mn && !on && rel(q.mn) >= 0.01) why.push(`필수 옵션 ${q.nm}개만 타협선으로 맞춰도 지금보다 DPS가 ${pcD(rel(q.mn))}예요.`);
    L.push({
      sc: 100 * Math.min(1.5, d) + (ru ? ru[1] : 0) * 0.5,
      on,
      d,
      th: gTh(tgt.base[0], 'ra'),
      name: dlk(tgt.base[0], bn(tgt.base), 'ra'),
      pct: ru ? `유저 ${ru[1]}%가 ${esc(iname(ru[0]))} 착용` : '',
      why,
      syn: addM(
        skSyn(Ls, s),
        top.map(z => z.l)
      ),
      lose: on ? [] : loseL(s, Ls),
      tab: rareTab(q),
      btn: `${trBtn(s)}<button class="btn" data-rbs="${esc(s.id)}">시뮬레이션</button>${on ? '<button class="btn on" aria-pressed="true">착용 중</button>' : own0 || (og.im && og.im.u) ? `<button class="btn" data-orw="${esc(s.id)}">착용</button>` : `<button class="btn" data-w="" data-sl="${esc(s.id)}">착용</button>`}`
    });
  }
  for (const q of [...REC[s.id], ...(s === r.E[0] ? REC.Swap : [])]) {
    const on = !q.swap && w === q.u,
      Lu = linU(s, q.u),
      alt = s.name === '보조 무기',
      d = q.swap || alt ? undefined : rel(dTry(s, mkIm(s, Lu, s.base, q.u), q.u)),
      cr = q.swap || alt ? [] : carry(s, q.u),
      R = reason(q).filter(
        t =>
          !/^실제 사용률은|actually use it\.$|^Used by |명 중 [\d.]+%가 써요|유저의 [\d.]+%가 써요\.$/.test(t) &&
          t !== '수치 옵션이 이 빌드와 맞아요.'
      ),
      df = Lu.filter(l => DEFL.test(l) && !/\b(reduced|less)\b|broken|break|threshold.*you/i.test(l)),
      sy = addM(
        skSyn(Lu, s),
        cr.map(z => z.l)
      );
    if (cr.length) R.push(`DPS를 올리는 옵션: ${cr.map(z => `<b>${esc(koL(z.l))}</b> (없으면 ${pcD(-z.d)})`).join(', ')}`);
    if (R.length < 2 && df.length) R.push(`버티는 옵션: ${jo(df)}`);
    const fxL = q.F.filter(f => f.ty === 'rule').map(f => uv(s, q.u, f.i));
    if (R.length < 2 && fxL.length) R.push(`특수 효과: ${fxL.slice(0, 2).map(esc).join(', ')}`);
    if (!R.length) R.push(`주는 옵션: ${jo(Lu)}`);
    L.push({
      sc:
        (q.tier === 1 ? 200 : 0) + 100 * Math.min(1.5, d || 0) + q.pct * 0.5 + sy.length * 4 + (q.tier === 2 ? 10 : 0) - (q.swap ? 300 : 0),
      on,
      d,
      th: gTh(q.u.n, 'u', q.u.b),
      name: dlk(q.u.n, fulN(q.u), 'u'),
      pct: q.pct ? `유저 ${q.pct}%` : '',
      tag: q.x
        ? ` <span class="tg">직접 추가</span>`
        : q.swap
          ? ' <span class="tg">무기 세트 2</span>'
          : q.tier === 1
            ? ' <span class="tg t1">필수급</span>'
            : '',
      why: R,
      syn: sy,
      lose: on || q.swap ? [] : loseL(s, Lu, q.u),
      btn: `${q.x ? `<button class="btn" data-ur="${esc(q.u.n)}" data-us="${esc(s.id)}">목록에서 빼기</button>` : ''}${tuA(q.u).replace('class="lk', 'class="btn')}${wbtn(q, on)}`
    });
  }
  if (own0 || s.cu || s.im0) {
    const on = own0 && !w && !s.cu;
    if (!on) {
      const im = og.im0 || og.im,
        Lo = (im?.lines || []).filter((l, i) => im.inf?.[i]?.g !== 'R');
      if (own0 || (s.im0 && !s.im0.u))
        L.push({
          sc: 900,
          on,
          th: gTh(im.base, rqI(im)),
          name: dlk(im.base, T(im.bk, im.base), rqI(im)),
          tag: ' <span class="tg">불러온 내 장비</span>',
          d: rel(dTry(s, { ...og, im, im0: undefined, cu: undefined, og: undefined }, null)),
          why: [`원래 끼고 있던 장비예요. ${jo(Lo, 4)}`],
          syn: skSyn(Lo, s),
          btn:
            s.im0 && !w
              ? `<button class="btn" data-orr="${esc(s.id)}">착용</button>`
              : `<button class="btn" data-w="" data-sl="${esc(s.id)}">착용</button>`
        });
    }
  }
  L.sort((a, b) => b.sc - a.sc);
  return `<section class="gb"><div class="gh"><h3>추천 장비 목록</h3><span>DPS는 지금 낀 장비와 비교한 값이에요.${rnCur(s).length ? ' 룬은 쓰던 것을 그 장비 소켓 수만큼 옮겨 끼웠어요.' : ''}</span></div>${L.map(recRow).join('') || '<p class="gi dim">이 부위는 추천할 장비가 없어요. 위에서 고유를 찾아 끼우세요.</p>'}</section>`;
}
let afT = 0;
document.addEventListener('click', e => {
  const b = e.target.closest('[data-orw]');
  if (!b) return;
  const id = b.dataset.orw;
  GD = '';
  rbGo(() => {
    mtOff(id);
    const m = {};
    for (const k in WU) if (k !== id) m[k] = WU[k].n;
    S.uni = 2;
    S.uw = m;
    if (S.ri?.[id]) S.ri = { ...S.ri, [id]: { ...S.ri[id], on: 0 } };
    ES().rr = { ...S.ed.rr, [id]: 1 };
  });
});
// 보조 젬이 하는 일 한 줄
const SROLE = [
  [/preventing them from dealing critical/, '피해 증가, 치명타 불가'],
  [/seals are broken/, '주문이 연달아 반복됨'],
  [/spend rage/, '격노를 써서 피해 증가'],
  [/extra uses of that cooldown/, '사용 횟수 추가'],
  [/gain a power charge/, '충전 획득'],
  [/shocked ground/, '감전 지대 생성'],
  [/additional charge/, '충전 추가 획득'],
  [/cost of cast speed/, '피해 증가, 시전 속도 감소'],
  [/curse skills, magnifying/, '저주 효과 증가'],
  [/\bcascade/, '주문이 옆으로 번짐'],
  [/energy significantly faster|refund a portion of energy/, '에너지 수급 증가'],
  [/armour break it inflicts to be stronger|sand disks to break armour/, '방어구 파괴 강화'],
  [/living lightning/, '번개를 불러내 추가 피해'],
  [/increasing that limit/, '개수 제한 증가'],
  [/areas which curse/, '저주 지대 생성'],
  [/projectiles in a circle/, '투사체가 원형으로 퍼짐'],
  [/time before detonation/, '더 빨리 폭발'],
  [/surfaces to grow/, '지대가 점점 커짐'],
  [/remnants/, '잔류물 활용 강화'],
  [/move faster while using/, '사용 중 이동 속도 증가'],
  [/move slower while using/, '피해 증가, 사용 중 이동 속도 감소'],
  [/not be consumed the first/, '징표가 한 번 더 유지됨'],
  [/extra projectiles/, '투사체 추가, 속도와 피해 감소'],
  [/impale/, '꿰뚫기 추가'],
  [/\bcull/, '생명력이 낮은 적 처형'],
  [/final strike/, '마지막 타격 두 번'],
  [/briefly slowed/, '주변 적 둔화'],
  [/place totems much more quickly/, '토템 설치 빨라짐'],
  [/travel more slowly but deal more/, '피해 증가, 투사체 느려짐'],
  [/smaller but/, '범위는 줄고 피해 증가'],
  [/echo/, '함성이 여러 번 울림'],
  [/not to lower the empowerment/, '함성 강화 횟수 유지'],
  [/attack faster/, '공격 속도 증가'],
  [/cast faster/, '시전 속도 증가'],
  [/physical damage at the cost of attack speed/, '물리 피해 증가, 공격 속도 감소'],
  [/maximum physical damage/, '물리 최대 피해 증가'],
  [/aftershock/, '여진으로 한 번 더 타격'],
  [/every third|fist of war|ancestral/, '선조의 강화로 피해와 범위 증가'],
  [/additional fissures|many additional/, '균열이 더 많이 생김'],
  [/accuracy/, '정확도 증가'],
  [/boosting its physical damage|more physical damage/, '물리 피해 증가'],
  [/critical/, '치명타 강화'],
  [/penetrat/, '저항 관통'],
  [/elemental damage/, '원소 피해 증가'],
  [/exposure/, '적 저항 감소'],
  [/\brage\b/, '격노 획득'],
  [/ignite/, '점화 강화'],
  [/freez|frozen/, '동결 강화'],
  [/\bshock(?!wave)/, '감전 강화'],
  [/poison/, '중독 강화'],
  [/bleed/, '출혈 강화'],
  [/stun/, '기절 강화'],
  [/combust|explosion/, '추가 폭발'],
  [/cooldown/, '재사용 대기시간 감소'],
  [/duration longer|longer duration/, '지속시간 증가'],
  [/increasing the affected area|area.*larger|making it larger/, '범위 증가'],
  [/additional level/, '젬 레벨 증가'],
  [/into a life cost/, '마나 대신 생명력 소모'],
  [/cost (less|multiplier)|less mana|cheaper|reducing.*cost|cost efficiency/, '소모 감소'],
  [/additional projectile/, '투사체 추가'],
  [/pierc/, '관통'],
  [/\bchain/, '연쇄'],
  [/\bfork/, '분기'],
  [/damage over time/, '지속 피해 증가'],
  [/close they are|close range/, '가까운 적에게 피해 증가'],
  [/charge/, '충전 활용'],
  [/gain.*(fire|cold|lightning|chaos) damage|damage as extra/, '속성 피해 추가'],
  [/more damage|deal more|harder/, '피해 증가']
];
const sRole = s => {
  const t = s.d.toLowerCase(),
    z = SROLE.find(q => q[0].test(t));
  return z ? ` <small class="dim">${z[1]}</small>` : '';
};
// 보조 스킬마다: 그 스킬이 하는 일에 맞는 보조 젬 가운데 아직 없는 것
function subRecL(z) {
  const cur = [...(z.sup || []), ...(z.lin || [])],
    F = new Set(cur.map(q => q.s.f || q.s.n)),
    // 공격은 장비에 냉기 피해가 있으면 동결할 수 있다
    cold =
      r.P.el.cold > 0 ||
      (z.g.st.includes('Attack') && !!IM && Object.values(IM.slots).some(s => s.lines.some(l => /(Adds|Gain).*Cold/i.test(l)))),
    J = E.subSup(S.asc, z.g, 16, cold),
    full = cur.length >= 5,
    cr = /^(Infernal|Seismic) Cry$/.test(z.g.n),
    L = [...J.sup, ...J.lin]
      .filter(q => !F.has(q.s.f || q.s.n))
      .map(q => ({
        ...q,
        y: AV.synOf(q.s, r, SYN.near, z.g),
        d: cr && !full ? addRun({ F: r.F.map(y => (y === z ? { ...z, sup: [...z.sup, { s: q.s, pct: 0 }] } : y)) }) : 0
      }))
      .sort((a, b) => AV.recSc(b.d, b.pct, b.y) - AV.recSc(a.d, a.pct, a.y))
      .slice(0, 6);
  return { L };
}
// 검색 목록은 검색 칸 밖을 누르거나 Tab, Esc로 벗어나면 닫는다
const AXQ = {
  roq: [
    'rol',
    () => {
      roQ = '';
    },
    () => rnList(r.E.find(s => s.id === RO))
  ]
};
const axAll = () => [...Object.entries(AXQ).map(([id, z]) => [$(id), $(z[0]), z[1]])].filter(z => z[0] && z[1]);
function axShut(...keep) {
  for (const [f, l, z] of axAll()) {
    if (keep.some(k => k && (k === f || k.closest?.('.axl,#uxl')?.id === l.id || l.contains(k)))) continue;
    if (l.innerHTML) l.innerHTML = '';
    f.value = '';
    z();
  }
}
document.addEventListener('focusin', e => {
  const z = AXQ[e.target.id];
  if (z && z[0] !== 'uxl' && !$(z[0]).innerHTML) $(z[0]).innerHTML = z[2]();
});
document.addEventListener('click', e => axShut(document.activeElement, e.target));
document.addEventListener('keydown', e => {
  if (e.key === 'Tab') setTimeout(() => axShut(document.activeElement));
  else if (e.key === 'Escape' && axAll().some(z => z[0] === document.activeElement || z[1].contains(document.activeElement))) {
    axShut();
    document.activeElement.blur();
  }
});
// 장착 보조 젬 소켓 수
const skMax = () => (IM ? Math.min(5, r.skN || r.U.main.length) : gsN(r.P.g)),
  skFull = () => r.U.main.length >= skMax();
document.addEventListener('change', e => {
  if (e.target.id !== 'sokn') return;
  const n = +e.target.value;
  redo(() => {
    ES().sk = n;
  });
  $('sokn')?.focus();
});
