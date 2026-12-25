// ---- 장비: 안쪽 탭
const RES = [
  ['생명력', /maximum life/i],
  ['화염 저항', /fire resistance|all elemental resist/i],
  ['냉기 저항', /cold resistance|all elemental resist/i],
  ['번개 저항', /lightning resistance|all elemental resist/i],
  ['카오스 저항', /chaos resistance/i],
  ['정신력', /to spirit$/i],
  ['이동 속도', /movement speed/i]
];
function lose(q) {
  const has = q.u.m.map(i => D.S[i][0]);
  return RES.filter(z => q.s.mods.some(m => z[1].test(m[0])) && !has.some(t => z[1].test(t) && !/^-|reduced|less/.test(t))).map(
    z => `${z[0]} ${(q.s.mods.find(m => z[1].test(m[0]))[0].match(/\+?\d+%?/) || [''])[0]}`
  );
}
const josa = w => {
  const c = w.charCodeAt(w.length - 1) - 44032;
  return c < 0 || c > 11171 ? '이(가)' : c % 28 ? '이' : '가';
};
function reason(q) {
  const o = [],
    C = E.COND,
    sk = gn(r.P.g),
    g = q.F.find(f => f.gs),
    tr = q.F.find(f => f.ty === 'trig');
  if (q.tier === 1)
    o.push(
      q.n
        ? `${esc(sk)} 유저 ${q.n.toLocaleString()}명 중 ${q.pct}%가 써요.`
        : `같은 스킬을 쓰는 ${esc(cn(r.P.U.sa))} 유저의 ${q.pct}%가 써요.`
    );
  else if (q.pct) o.push(`실제 사용률은 ${q.pct}%예요.`);
  if (g) {
    const G = D.GS[g.gs],
      h = K.granted(r, g.gs, { boss: S.boss, q: S.q, uni: { ...WU, [q.s.id]: q.u } }, nodes, IM?.gs?.[g.gs]),
      nn = T(G.k, g.gs);
    let kk = tr ? tr.k : [];
    if (kk.length > 1) kk = kk.filter(k => !['slam', 'attack', 'strike'].includes(k));
    o.push(
      tr
        ? `${kk.length ? kk.map(k => C[k]).join('·') + ' 조건을' : '조건을'} 채우면 <b>${esc(nn)}</b>${josa(nn)} 자동으로 발동해요.`
        : `<b>${esc(nn)}</b> 스킬을 줘요. 이 스킬을 쓰려고 끼는 고유예요.`
    );
    {
      const u = r.P.U.e,
        gp = u ? Math.max(E.pctOf(u.m, g.gs), E.pctOf(u.p, g.gs)) : 0;
      if (gp >= 5)
        o.push(
          `${esc(sk)} 유저의 ${gp}%가 <b>${esc(nn)}</b>${josa(nn) === '이' ? '을' : josa(nn) === '가' ? '를' : '을(를)'} 실제로 써요.`
        );
    }
    o.push(
      h && X
        ? `${tr ? '발동' : '사용'} 1회 피해는 약 <b>${fm(h.hit)}</b>이고, ${esc(sk)} ${(h.hit / Math.max(1, X.a.hit)).toFixed(1)}회분이에요.${h.cd ? ` 재사용 대기시간은 ${h.cd}초예요.` : ''} ${tr ? '발동' : '사용'} 횟수는 전투마다 달라서 위 DPS에는 더하지 않았어요.`
        : '이 스킬의 효과는 DPS에 포함되지 않았어요.'
    );
  }
  for (const f of q.F.filter(f => f.ty === 'key')) {
    const k = f.key,
      n = T(k.k, k.n),
      ks = k.s.map(line).join(', '),
      GB = k.n === "Giant's Blood";
    let cost = 0;
    if (!nodes.includes(k.id)) {
      const pa = path(k.id);
      cost = pa ? pa.length : 0;
    }
    o.push(
      `키스톤 <b>${esc(n)}</b>${josa(n) === '이' ? '을' : '를'} 패시브 포인트 없이 줘요${cost > 1 ? ` (트리에서 찍으려면 지금 빌드에서 ${cost}포인트 더 필요)` : nodes.includes(k.id) ? '. 끼면 트리에서 이 키스톤에 쓴 포인트를 다른 데 쓸 수 있어요' : ''}. <span class="dim">${esc(n)}: ${ks}</span>`
    );
    if (GB)
      o.push(
        `양손 무기를 한 손에 들 수 있어서 반대 손에 방패나 셉터, 두 번째 양손 무기를 낄 수 있어요.${q.u.m.some(i => /Ignore Strength Requirements/.test(D.S[i][0])) ? ' 능력치 요구사항이 3배가 되는 단점은 "주 무기의 힘 요구사항 무시"가 막아 줘요.' : ''}`
      );
    if (f.kp >= 5)
      o.push(
        `이 스킬 유저의 ${f.kp}%가 ${esc(n)}${josa(n) === '이' ? '을' : '를'} 써요${
          GB && r.P.U.s
            ? `. 가장 많은 무기 구성: ${r.P.U.s.w
                .slice(0, 2)
                .map(z => `${esc(cfgn(z[0]))} ${z[1]}%`)
                .join(', ')}`
            : '.'
        }`
      );
    if (/avatar of fire/i.test(k.n) && r.P.mainEl !== 'fire' && !q.swap)
      o.push('화염 외의 피해를 줄 수 없게 되니 화염 빌드가 아니면 주 무기로 끼지 마세요.');
  }
  if (q.hit.length) o.push(`이 빌드와 맞는 조건: ${q.hit.map(k => C[k]).join(', ')}`);
  for (const f of q.F.filter(f => f.ty === 'conv')) {
    const a = EKK[f.cv[0]] || '원소',
      b = EKK[f.cv[1]] || f.cv[1];
    o.push(`${a} 피해를 ${b} 피해로 ${f.cv[2]}% 바꿔요. ${a} 전용 패시브와 보조 젬은 ${b} 쪽으로 바꿔야 해요.`);
  }
  if (q.swap)
    o.push('무기 교체 칸(무기 세트 2)에 끼는 고유예요. 주 무기는 그대로 두고 이 고유의 스킬이나 효과만 꺼내 써요. DPS에는 넣지 않았어요.');
  if (!o.length) o.push('수치 옵션이 이 빌드와 맞아요.');
  return o;
}
const bkeys = q => q.hit.filter(k => E.BOOST[k] && (q.F.some(f => f.ty === 'trig' && f.k.includes(k)) || q.tier !== 3));
const UN = {
  Ring: '반지',
  Amulet: '목걸이',
  Belt: '허리띠',
  "Prospero's Coin": '동전',
  Boots: '장화',
  Gloves: '장갑',
  Helmet: '투구',
  'Body Armour': '갑옷',
  Quiver: '화살통',
  Shield: '방패',
  Buckler: '버클러',
  Focus: '집중구',
  Jewel: '주얼',
  Charm: '호신부',
  Bow: '활',
  Crossbow: '석궁',
  Spear: '창',
  Quarterstaff: '육척봉',
  'One Handed Mace': '한손 철퇴',
  'Two Handed Mace': '양손 철퇴',
  'One Handed Sword': '한손 검',
  'Two Handed Sword': '양손 검',
  Dagger: '단검',
  Talisman: '부적',
  Wand: '마법봉',
  Staff: '지팡이',
  Sceptre: '셉터',
  'Trap Tool': '덫 도구',
  Trap: '덫',
  Unarmed: '맨손',
  'One Handed Axe': '한손 도끼',
  'Two Handed Axe': '양손 도끼',
  Flail: '도리깨',
  Claw: '클로'
};
const cfgn = n =>
  T(
    n
      .split(' / ')
      .map(p => {
        const d = /^Dual /.test(p),
          k = p.replace(/^Dual /, ''),
          t = { 'Two Handed Sword': '양손 검', Sword: '한손 검', 'Two Handed Mace': '양손 철퇴', Mace: '한손 철퇴' }[k] || UN[k] || k;
        return d ? `${t} 2개` : t;
      })
      .join(' + '),
    n
  );
const iname = n => {
  const m = n.match(/^(Rare|Magic|Normal) (.*)$/);
  return m ? T({ Rare: '희귀', Magic: '마법', Normal: '일반' }[m[1]] + ' ' + (UN[m[2]] || m[2]), n) : n;
};
const why1 = q => {
  const f = q.F.find(f => f.ty === 'trig' || f.gs) || q.F.find(f => f.ty === 'key') || q.F[0];
  return f ? uv(q.s, q.u, f.i) : q.u.m.length ? uv(q.s, q.u, q.u.m[0]) : '';
};
const wbtn = (q, on) =>
  q.swap
    ? '<span class="tg">무기 세트 2</span>'
    : `<button class="btn${on ? ' on' : ''}" data-w="${esc(q.u.n)}" data-sl="${esc(q.s.id)}" aria-pressed="${on}" aria-label="${esc(gn(q.u))} ${on ? '착용 중' : '착용'}">${on ? '착용 중' : '착용'}</button>`;
// 부위를 누르면 그 줄 바로 아래에 열리는 교체 칸
// 불러온 고유는 범위 대신 내 수치를 보여 준다
const uv = (s, u, i) => {
    const im = s && s.im && s.im.u === u ? s.im : null;
    if (!im) return st(i);
    const k = D.S[i][0].replace(/[+-]?(?:\(-?[\d.]+-+[\d.]+\)|\d+(?:\.\d+)?)/g, '#').toLowerCase(),
      j = im.lines.findIndex(l => l.replace(/[+-]?\d+(?:\.\d+)?/g, '#').toLowerCase() === k);
    const tr = (im.tr[j] || [])[1];
    return j < 0 || (S.lang !== 'en' && (!tr || tr === im.lines[j])) ? st(i) : T(tr, im.lines[j]);
  },
  ulin = (q, i) => {
    const a = uv(q.s, q.u, i),
      b = st(i);
    return a === b ? line(i) : esc(a);
  };
const mineS = s => !!(s.im && !s.im.u),
  rarn = s =>
    s.cu
      ? GM
        ? magS(s)
          ? '마법'
          : '희귀'
        : '내 희귀'
      : mineS(s)
        ? { MAGIC: '마법', NORMAL: '일반', NONE: '비어 있음' }[s.im.rar] || '희귀'
        : '희귀';
// 부위에 낄 수 있는 모든 고유를 이름·기본 아이템·효과로 찾는다
let uq = '';
const uWk = u => (/Weapon|무기|보조/.test(u.sl) || WOF.test(u.ty) ? wpKey(u.ty + '|' + (u.su || '')) : '');
const canU = (u, s) => {
  if (u.alt || u.sl !== s.sl) return false;
  const n = s.name;
  if (s.id === 'Weapon 1' || n === '보조 무기') return u.ty + '|' + (u.su || '') === s.key;
  if (n === '화살통') return u.ty === 'Quiver';
  if (n === '집중구') return u.ty === 'Focus';
  if (n === '방패') return u.ty === 'Shield' && u.su !== 'Evasion';
  if (n === '버클러') return u.ty === 'Shield' && u.su === 'Evasion';
  return true;
};
function uFind(s) {
  const nz = t => t.toLowerCase().replace(/\s/g, ''),
    q = nz(uq),
    P = E.pctOf,
    wA = gW(s.id),
    A = D.U.filter(
      u =>
        (canU(u, s) ||
          (wA &&
            !(gset === 2 && S.tab === 'gear') &&
            uWk(u) &&
            (s.id === 'Weapon 1' ? !WOF.test(uWk(u)) : WOF.test(uWk(u)) && wpFit(uWk(u), r.P.weapon)))) &&
        !u.alt &&
        lvOk(u.l)
    ),
    hit = u => {
      if (nz(`${u.k || ''} ${u.n} ${u.bk || ''} ${u.b}`).includes(q)) return 2;
      return u.m.some(i => nz(`${D.S[i][1] || ''} ${D.S[i][0]}`).includes(q)) ? 1 : 0;
    };
  const L = A.map(u => ({ u, h: q ? hit(u) : 1, p: P(s.use, u.n) }))
      .filter(z => z.h)
      .sort((a, b) => b.h - a.h || b.p - a.p || gn(a.u).localeCompare(gn(b.u), 'ko')),
    dU = u => {
      if (WU[s.id] === u) return 0;
      if (!X || !canU(u, s)) return -9;
      const x = K.calc(r, { boss: S.boss, q: S.q, part, uni: { ...WU, [s.id]: u } }, nodes);
      return x ? x.a.dps / Math.max(1, X.a.dps) - 1 : 0;
    },
    M = L.slice(0, 40)
      .map(z => ({ ...z, d: dU(z.u) }))
      .sort((a, b) => b.h - a.h || Math.round((b.d - a.d) * 200) || b.p - a.p)
      .slice(0, 20);
  return `<p class="dim">${q ? `${L.length}개 찾았어요` : `${sn(s)}에 낄 수 있는 고유 ${L.length}개`}${L.length > 20 ? ', 20개만 보여요. 더 입력하면 좁혀져요' : ''}</p>${M.map(
    ({ u, p, d: d9 }) => {
      const on = WU[s.id] === u,
        ow = !canU(u, s),
        x = !on && X && !ow,
        d = ow ? 0 : d9,
        m = q ? u.m.filter(i => nz(`${D.S[i][1] || ''} ${D.S[i][0]}`).includes(q)) : [],
        ef = [...new Set([...m, ...E.effects(u).map(f => f.i), ...u.m])].slice(0, 3);
      return `<div class="opt${on ? ' on' : ''}">${gTh(u.n, 'u', u.b)}<div class="gr"><b class="u">${esc(gn(u))}</b> <small class="dim">${ow ? `${wpNm(uWk(u))}, ` : ''}${esc(T(u.bk, u.b))}${u.l > S.lv ? `, <span class="dn">레벨 ${u.l} 필요</span>` : ''}${p ? `, 유저 ${p}%` : ''}</small>${x && Math.abs(d) >= 0.005 ? ` <small class="${d < 0 ? 'dn' : 'up'}">지금보다 DPS ${spc(d)}</small>` : ''}<small class="ef">${ef.map(i => esc(st(i))).join('<br>')}</small></div>${tuA(u)}<button class="btn${on ? ' on' : ''}" data-w="${esc(u.n)}" data-sl="${esc(s.id)}" data-ua="1" aria-pressed="${on}">${on ? '착용 중' : '착용'}</button></div>`;
    }
  ).join('')}`;
}
let uop = null,
  rop = false;
const NKR = ['화염', '냉기', '번개', '카오스'],
  RCOL = ['#ff7a4a', '#7fd0ff', '#ffe45e', '#d58bff'],
  RKEY = ['fire', 'cold', 'lightning', 'chaos'],
  sg0 = v => (v > 0 ? '+' + v : v < 0 ? '−' + -v : '0');
// 저항 네 칸: 착용 장비 맨 위
function resBox() {
  if (!RSV) return '';
  const [a, b] = RSV,
    miss = [0, 1, 2, 3].map(i => (a.ok[i] ? (b && !b.ok[i] ? b.cap[i] - b.t[i] : 0) : a.cap[i] - a.t[i]));
  const card = i => {
    const im = i === 3 && a.imm,
      C = GM && S.hand && !IM ? GRC.find(z => S.lv <= z[0]) : null,
      tg = C ? C[i === 3 ? 4 : 3] : 0,
      bad = C ? a.t[i] < tg && a.v[i] < a.cap[i] : miss[i] > 0;
    return `<span class="rb" style="--e:${RCOL[i]}"><em>${ek(RKEY[i])}</em><b>${im ? '면역' : `${a.v[i]}%`}</b>${im ? '' : `<small class="${bad ? 'dn' : 'dim'}">${C && a.t[i] < a.cap[i] ? (bad ? `구간 목표 ${tg}%까지 ${tg - a.t[i]}% 부족` : tg ? `구간 목표 ${tg}% 충족` : '') : bad ? `${a.ok[i] ? RM(2) + '에서 ' : ''}${miss[i]}% 부족` : a.t[i] > a.cap[i] ? `${a.t[i] - a.cap[i]}% 초과` : '최대'}</small>`}</span>`;
  };
  const rows = x => [
      [r.gy && S.lv < 66 ? '캠페인 페널티' : '엔드게임 페널티', x.R.pen],
      [IM && IM.q.length ? '캠페인 보상' : '캠페인 고정 보상', x.R.quest],
      ['패시브', x.R.tree],
      ['전직', x.R.asc],
      ['고유 장비', x.R.uniq],
      ['장비 기본 옵션', x.R.base],
      [IM ? '희귀·마법 장비 옵션' : '희귀 장비 옵션', x.gear],
      ...(x.R.jew ? [['주얼', x.R.jew]] : []),
      ...(x.R.ban ? [['깃발', x.R.ban]] : []),
      ...(x.R.bst ? [['길들인 몬스터', x.R.bst]] : [])
    ],
    sum = x => rows(x).reduce((q, z) => q.map((v, i) => v + z[1][i]), [0, 0, 0, 0]);
  const tb = x => {
    const s = sum(x),
      d = x.t.map((v, i) => v - s[i]);
    return `<div class="rtw"><table class="rt"><thead><tr><th></th>${RKEY.map((k, i) => `<th style="color:${RCOL[i]}">${ek(k)}</th>`).join('')}</tr></thead><tbody>${[...rows(x), ...(d.some(Boolean) ? [['특수 효과', d]] : [])].map(([n, v]) => `<tr><th>${n}</th>${v.map(q => `<td${q ? '' : ' class="dim"'}>${sg0(q)}</td>`).join('')}</tr>`).join('')}<tr class="sum"><th>합계</th>${x.t.map(v => `<td>${v}%</td>`).join('')}</tr><tr><th>최대치</th>${x.cap.map(v => `<td>${v}%</td>`).join('')}</tr></tbody></table></div>`;
  };
  const why = b
    ? [0, 1, 2, 3]
        .filter(i => miss[i] > 0 && a.ok[i])
        .map(i => {
          const g = x => x.R.uniq[i] + x.R.base[i] + x.gear[i],
            w = g(a) - g(b),
            t = x => x.R.tree[i],
            p = t(a) - t(b),
            L = [...(w > 0 ? [`무기·방패와 거기 낀 룬에서 ${w}%`] : []), ...(p > 0 ? [`전용 패시브에서 ${p}%`] : [])];
          return L.length ? `<p class="dim">${NKR[i]} 저항이 세트 2에서 낮은 이유: 세트 1보다 ${L.join(', ')} 적어요.</p>` : '';
        })
        .join('')
    : '';
  const el = miss.slice(0, 3).some(v => v > 0),
    ch = miss[3] > 0 && !a.imm,
    note = IM
      ? el || ch
        ? '불러온 장비로는 저항이 모자라요. 부족한 만큼 장비 옵션, 룬, 주얼로 채우세요.'
        : ''
      : S.hand
        ? ''
        : el
          ? '고유가 많아서 희귀 장비 칸만으로는 다 못 채워요. 고유 하나를 희귀로 바꾸거나 룬과 주얼로 채우세요.'
          : ch
            ? '원소 저항부터 채웠고, 카오스는 남은 칸만큼만 넣었어요.'
            : '';
  return `<section class="resw" aria-label="저항"><details id="rsd"${rop ? ' open' : ''}><summary><strong>저항</strong>${[0, 1, 2, 3].map(card).join('')}<u>계산 내역</u></summary>${why}${b ? `<h3>${tag2(1)}</h3>` : ''}${tb(a)}${b ? `<h3 style="margin-top:14px">${tag2(2)}</h3>${tb(b)}` : ''}<p class="dim">${IM ? `불러온 장비에 실제로 붙은 수치예요. ${IM.q.length ? '호신부와 조건부 옵션은' : '호신부, 조건부 옵션과 캠페인 선택 보상은'}` : '희귀 장비를 각 부위에 적힌 저항 수치대로 맞췄을 때예요. 룬, 주얼, 호신부, 조건부 옵션과 캠페인 선택 보상은'} 넣지 않았어요. 스킬 젬이 주는 저항은 깃발처럼 잠깐 켜지는 효과뿐이라 역시 뺐어요.</p></details>${
    advOf('gear').some(z => z.key === 'res')
      ? `<ul class="avl">${advOf('gear')
          .filter(z => z.key === 'res')
          .map(z => advLi(z))
          .join('')}</ul>`
      : note
        ? `<p class="dim">${note}</p>`
        : ''
  }</section>`;
}
// 세트 2 장비 시뮬레이션
const rb2 = () => (RB && RB.set === 2 ? on2(() => rbBox(rbS())) : '');
$('t-gear').addEventListener('change', e => {
  const b = e.target.dataset.w2,
    v = e.target.value;
  if (!b) return;
  GD = '';
  const u = { ...S.ws.u };
  if (v === '@') delete u[b];
  else u[b] = v.startsWith('u:') ? v.slice(2) : v;
  S.ws = { ...S.ws, u };
  const y = $('t-gear').scrollTop,
    w = scrollY;
  save();
  draw1();
  paint();
  $('t-gear').scrollTop = y;
  scrollTo(0, w);
  $('t-gear').querySelector(`[data-w2="${b}"]`)?.focus({ preventScroll: true });
});
$('t-gear').addEventListener(
  'toggle',
  e => {
    if (e.target.id === 'rsd') rop = e.target.open;
  },
  true
);
$('t-gear').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  const d = b.dataset,
    R = $('t-gear'),
    foc = q => R.querySelector(q)?.focus({ preventScroll: true }),
    see = () => [...R.querySelectorAll('.opt')].pop()?.scrollIntoView({ block: 'nearest' });
  if (d.g) {
    gShut();
    gtab = d.g;
    gear();
    R.scrollTop = 0;
    foc(`[data-g=${d.g}]`);
  } else if (d.orr) {
    GD = '';
    mtOff(d.orr);
    redo(() => {
      const q = { ...S.ed.rr };
      delete q[d.orr];
      S.ed.rr = q;
      const u = IM.slots[d.orr]?.u;
      if (u) S.uw[d.orr] = u.n;
    });
  } else if (d.ur) {
    const m = {};
    for (const k in WU) m[k] = WU[k].n;
    if (m[d.us] === d.ur) {
      delete m[d.us];
      S.uni = 2;
      S.uw = m;
    }
    S.xu = { ...S.xu, [d.us]: (S.xu?.[d.us] || []).filter(n => n !== d.ur) };
    const y = scrollY;
    gen(1);
    gear();
    scrollTo(0, y);
    foc('#uxq');
  } else if (d.w !== undefined) {
    const id = d.sl;
    if (gset === 2 && gW(id) && S.tab === 'gear') {
      gShut();
      S.ws = { ...S.ws, u: { ...S.ws.u, [id]: d.w } };
      save();
      draw1();
      paint();
      return;
    }
    {
      const u = gW(id) && d.w && D.U.find(q => q.n === d.w && !q.alt),
        z = u && r.E.find(q => q.id === id),
        k = u ? uWk(u) : '';
      if (u && k && (!z || !canU(u, z))) {
        gShut();
        wpGo(
          id,
          u.b,
          () => {
            mtOff(id);
            S.uni = 2;
            S.uw = { ...Object.fromEntries(Object.entries(WU).map(([k, q]) => [k, q.n])), [id]: u.n };
            S.xu = { ...S.xu, [id]: [u.n] };
            if (S.ri?.[id]) S.ri = { ...S.ri, [id]: { ...S.ri[id], on: 0 } };
          },
          k
        );
        return;
      }
    }
    const mt9 = S.mt?.[id],
      on = (WU[id]?.n || '') === d.w;
    GD = '';
    uq = guQ = '';
    mtOff(id);
    const cu = S.ri?.[id]?.on;
    if (on && !d.w && !cu && !mt9) return;
    if (cu) S.ri = { ...S.ri, [id]: { ...S.ri[id], on: 0 } };
    if (d.ua && !on && !REC[id].some(z => z.u.n === d.w)) S.xu = { ...S.xu, [id]: [...(S.xu?.[id] || []), d.w] };
    const n = on ? '' : d.w,
      m = {};
    for (const k in WU) m[k] = WU[k].n;
    if (n) m[id] = n;
    else delete m[id];
    const B = new Set();
    for (const s of r.E)
      for (const z of REC[s.id])
        if (m[s.id] === z.u.n && !(z === REC[s.id][0] && z.tier === 1 && z.pct >= 40)) bkeys(z).forEach(k => B.add(k));
    const y = scrollY;
    S.uni = 2;
    S.uw = m;
    S.boost = [...B];
    gen(1);
    gear();
    scrollTo(0, y);
    foc(`[data-sl="${CSS.escape(id)}"][data-w="${CSS.escape(n)}"]`);
  }
});
// 판의 노드는 누를 때마다 찍거나 뺀다. 목록은 판에서 어디인지 보여 주기만 한다
const apick = e => {
  const g = e.target.closest('[data-a]');
  if (!g || g.classList.contains('st')) return;
  const id = +g.dataset.a,
    bt = g.tagName === 'BUTTON';
  if (bt) {
    asel = asel === id ? null : id;
    asc();
  } else {
    if (GM && gyV) return;
    const L = r.A.order;
    if (L.includes(id)) {
      aSet(aCut(L, id));
    } else {
      const N = aAdd(L, id);
      if (!N) return;
      if (aCost(N) > aMax()) {
        asel = asel === id ? null : id;
        asc();
      } else aSet(N);
    }
  }
  if (bt || e.type === 'keydown')
    $('t-asc')
      .querySelector(`${bt ? 'button' : 'g'}[data-a="${id}"]`)
      ?.focus();
};
$('t-asc').addEventListener('click', apick);
$('t-asc').addEventListener('keydown', e => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.tagName === 'g') {
    e.preventDefault();
    apick(e);
  }
});
