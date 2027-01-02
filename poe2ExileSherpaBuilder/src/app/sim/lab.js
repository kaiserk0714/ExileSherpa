/* global SimCore */
// ---- 분석: 모아 둔 메카닉 자료(window.MECHANICS_DATA)를 플레이어와 몬스터로 나눠 찾아본다
// 작업용 값(분류 상태, 규칙 번호, 내부 이름)은 보여 주지 않는다
const LB = { t: 'p', p: 'act', m: 'boss', q: '', id: '', n: 60 };
// 묶음: [제목, [[종류, 이름]…]]
const LB_P = () => [
    ['젬', [['act', T('스킬 젬', 'Skill gems')], ['sup', '보조 젬'], ['spi', '정신력 젬']]],
    ['받는 스킬', [['gasc', '전직이 주는 스킬'], ['gear', '장비가 주는 스킬']]],
    ['패시브', [['key', T('핵심 노드', 'Keystones')], ['not', '주요 노드'], ['asc', T('전직 노드', 'Ascendancy passives')], ['small', '일반 노드']]],
    ['장비', [['uni', '고유 장비'], ['imp', '기본 장비 고정 옵션']]],
    ['찾아보기', [['term', '용어']]]
  ],
  LB_M = () => [
    ['몬스터', [['boss', T('보스', 'Bosses')], ['pin', '최종 보스'], ['mob', T('일반 몬스터', 'Normal monsters')]]],
    ['수정자', [['mod', '희귀·마법 수정자']]],
    ['레벨과 지역', [['lvl', '레벨별 기본 수치'], ['area', T('지역', 'Areas')], ['way', '경로석 옵션']]]
  ];
const labC = t =>
    String(t ?? '')
      .replace(/<\w+>\{([^}]*)\}|\{variant:[^}]*\}/g, '$1')
      .replace(/\[(?:[^\]|]*\|)?([^\]]*)\]/g, '$1'),
  labN = z => labC(T(z?.ko || z?.en, z?.en || z?.ko)),
  labUl = L => (L.length ? `<ul class="sx-ul">${L.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''),
  labBox = (t, h) => (h ? `<div><h4>${t}</h4>${h}</div>` : ''),
  labDl = L => `<dl class="sx-dl">${L.filter(z => z[1]).map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`,
  labTags = L => (L.length ? `<div class="sx-tg">${L.map(t => `<span>${esc(t)}</span>`).join('')}</div>` : ''),
  labTop = (a, b, x = '') => `<div class="sx-hd"><div><h3 class="sx-big">${esc(a)}</h3><p class="dim">${b}</p></div>${x}</div>`;
const LB_EL = () => ({ physical: '물리', fire: '화염', cold: '냉기', lightning: '번개', chaos: '카오스' });
const LB_ST = { shock: ['감전', 'Shock'], ignite: ['점화', 'Ignite'], chill: ['냉각', 'Chill'], freeze: ['동결', 'Freeze'], bleed: ['출혈', 'Bleeding'], poison: ['중독', 'Poison'], stun: ['기절', 'Stun'], pin: ['고정', 'Pin'], electrocute: ['전기 처형', 'Electrocute'] };
// 종류마다 목록을 처음 볼 때 한 번 만든다. 항목: { id, a 이름, b 둘째 줄, s 찾을 글자, d() 자세히 }
const labMade = {};
let labTip = null;
// 스킬·젬 설명 줄을 대상별로 묶는다
const labTips = id => {
  if (!labTip) {
    labTip = new Map();
    for (const t of window.MECHANICS_DATA.tooltipLines) (labTip.get(t.entity_id) || labTip.set(t.entity_id, []).get(t.entity_id)).push(t);
  }
  return labTip.get(id) || [];
};
let labTg = null;
const labTagOf = id => {
  if (!labTg) {
    const N = new Map(window.MECHANICS_DATA.terms.map(t => [t.id, t]));
    labTg = new Map();
    for (const l of window.MECHANICS_DATA.tagLinks) {
      const t = N.get(l.to);
      if (t) (labTg.get(l.from) || labTg.set(l.from, []).get(l.from)).push(labN(t.canonical_name));
    }
  }
  return [...new Set(labTg.get(id) || [])];
};
function labSkill(c) {
  const L = labTips(c.id),
    by = new Map(),
    pr = L.filter(t => t.field === 'property' && labN(t.label).length > 1).map(t => [esc(labN(t.label)), esc(labN(t.text))]),
    g = D.G0.find(g => g.n === c.name.en);
  for (const t of L) {
    if (t.field === 'property' || t.field === 'd') continue;
    const z = by.get(t.section_id) || { t: '', m: [], q: [] };
    if (t.field === 'section_title') z.t = labN(t.text);
    else (t.field === 'q' ? z.q : z.m).push(labN(t.text));
    by.set(t.section_id, z);
  }
  const Z = [...by.values()],
    q = [...new Set(Z.flatMap(z => z.q))],
    st = [...new Set([...(c.skill_effects?.makes || []), ...(c.skill_effects?.may_make || [])])].filter(k => LB_ST[k]).map(k => T(...LB_ST[k]));
  return `${labTop(labN(c.name), esc([T(c.name.en, c.name.ko), labKind(c.kind)].filter(Boolean).join(' · ')), g && E.isMain(g) ? `<button type="button" class="btn" data-lb="sim" data-v="${esc(g.n)}">${'이 스킬로 시뮬레이션'}</button>` : '')}
${L.filter(t => t.field === 'd')
  .map(t => `<p class="sx-d">${esc(labN(t.text))}</p>`)
  .join('')}${labTags(labTagOf(c.id))}${pr.length ? labDl(pr) : ''}<div class="sx-2">${Z.map(z => labBox(esc(z.t) || '효과', labUl(z.m))).join('')}${labBox('퀄리티', labUl(q))}${labBox('적에게 걸 수 있는 상태', labUl(st))}</div>`;
}
const labKind = k =>
  ({
    active_skill_gem: '스킬 젬',
    support_gem: '보조 젬',
    spirit_gem: '정신력 젬',
    ascendancy_or_passive_skill: '전직이 주는 스킬',
    unique_item_granted_skill: '고유 장비가 주는 스킬',
    base_equipment_skill: '기본 장비가 주는 스킬',
    weapon_base_skill: '무기 기본 공격',
    rune_ward_skill: '룬 수호 스킬'
  })[k] || '';
const labCat = (...K) =>
  window.MECHANICS_DATA.catalog
    .filter(c => K.includes(c.kind) && (c.name.ko || c.name.en))
    .map(c => ({
      id: c.id,
      a: labN(c.name),
      b: K.length > 1 ? labKind(c.kind) : T(c.name.en, c.name.ko),
      s: [c.name.ko, c.name.en, ...labTips(c.id).flatMap(t => [t.text?.ko, t.text?.en])].join(' '),
      d: () => labSkill(c)
    }));
// 같은 이름의 패시브는 효과가 달라도 따로 보여 준다
const labNode = (t, k) =>
  window.MECHANICS_DATA.passiveNodes
    .filter(n => n.node_type === k && n.stats?.length)
    .map(n => {
      const a = n.raw?.ascendancyId && D.C.flatMap(c => c.as_).find(z => z[1] === n.raw.ascendancyId)?.[0],
        L = (S.lang === 'en' ? n.stats : n.stats_ko || n.stats).map(labC);
      return {
        id: n.id,
        a: labC(T(n.name_ko || n.name, n.name)),
        b: a ? cn(a) : L[0],
        s: [n.name_ko, n.name, ...(n.stats_ko || []), ...n.stats].map(labC).join(' '),
        d: () =>
          `${labTop(labC(T(n.name_ko || n.name, n.name)), esc([T(n.name, n.name_ko), t, a ? cn(a) : ''].filter(Boolean).join(' · ')))}${labBox('효과', labUl(L))}${n.node_count > 1 ? `<p class="dim">${`패시브 트리에 같은 노드가 ${n.node_count}개 있어요.`}</p>` : ''}`
      };
    });
// ---- 몬스터
const labX = v => (v === undefined || v === null ? '' : Math.round(v).toLocaleString()),
  labMul = v => (v ? (v === 100 ? '같음' : `${+(v / 100).toFixed(2)}배`) : '');
function labMonD(m, at = 0) {
  const V = m.variants,
    v = V[at] || V[0],
    s = v.sample_level || {},
    u = v.multipliers || {},
    El = LB_EL(),
    R = v.resistances,
    N = SX_RAR(),
    seen = new Set(),
    H = v.skills
      .flatMap(k => {
        const D9 = k.damage.filter(d => d.min && d.max).map(d => [d.type, d.min, d.max]);
        if (k.base_damage) D9.push(['physical', k.base_damage[0], k.base_damage[1]]);
        return D9.length ? [{ n: k.label || SimCore.skillName(k.id), t: D9.map(d => El[d[0]] || d[0]), a: D9.reduce((p, d) => p + d[1], 0), b: D9.reduce((p, d) => p + d[2], 0), cd: k.cooldown }] : [];
      })
      .sort((x, y) => y.b - x.b)
      .filter(z => !seen.has(z.n + Math.round(z.b)) && seen.add(z.n + Math.round(z.b)))
      .slice(0, 12),
    kind = m.kind === 'monster' ? T('일반 몬스터', 'Normal monster') : T('보스', 'Boss'),
    where = [...new Set(V.flatMap(z => z.areas || []))].slice(0, 6).join(', ');
  return `${labTop(m.name, esc([kind, sxT(m.header?.[0] || ''), where].filter(Boolean).join(' · ')), V.length > 1 ? `<label class="sx-lv">${'종류'}<select data-lbv="1">${sxOpt(V.map((z, i) => [i, `${i + 1}. ${z.sample_level ? `${z.sample_level.level}레벨` : '레벨 자료 없음'}`]), at)}</select></label>` : '')}
${s.level ? labDl([['레벨', s.level], ['생명력', labX(s.life)], ['보호막', labX(s.energy_shield)], ['한 번 때리는 피해', labX(s.damage)], ['방어도', labX(s.armour)], ['회피', labX(s.evasion)], ['정확도', labX(s.accuracy)], ['공격 시간', s.attack_time ? `${s.attack_time}${T('초', 's')}` : '']]) : ''}
<div class="sx-2">${R ? labBox('저항', sxTable(['등급', El.fire, El.cold, El.lightning, El.chaos], ['normal', 'magic', 'rare', 'unique'].filter(k => R[k]).map(k => [k === 'unique' ? '고유' : N[k], ...['fire', 'cold', 'lightning', 'chaos'].map(e => `${R[k][e] || 0}%`)]))) : ''}${labBox(
    '같은 레벨 기본 수치와 비교',
    sxTable(['항목', '배율'], [['생명력', labMul(u.life)], ['피해', labMul(u.damage)], ['정확도', labMul(u.accuracy)], ['경험치', labMul(u.experience)]].filter(z => z[1]))
  )}</div>${H.length ? labBox('센 공격부터', sxTable(['공격', '피해 종류', '피해', '재사용 대기시간'], H.map(z => [esc(z.n), [...new Set(z.t)].join(', '), `${labX(z.a)}~${labX(z.b)}`, z.cd ? z.cd + T('초', 's') : '-']))) : `<p class="dim">${'피해 수치가 적힌 공격 자료가 없어요.'}</p>`}`;
}
const labMon = f =>
  window.MECHANICS_DATA.monsterDetails.filter(f).map(m => {
    const w = [...new Set(m.variants.flatMap(v => v.areas || []))];
    return { id: m.id, a: m.name, b: w.slice(0, 3).join(', ') || sxT(m.header?.[0] || ''), s: [m.name, ...w].join(' '), d: at => labMonD(m, at) };
  });
const LB_GET = {
  act: () => labCat('active_skill_gem'),
  sup: () => labCat('support_gem'),
  spi: () => labCat('spirit_gem'),
  gasc: () => labCat('ascendancy_or_passive_skill'),
  gear: () => labCat('unique_item_granted_skill', 'base_equipment_skill', 'weapon_base_skill', 'rune_ward_skill'),
  key: () => labNode(T('핵심 노드', 'Keystone'), 'keystone'),
  not: () => labNode(T('주요 노드', 'Notable'), 'notable'),
  asc: () => labNode('전직 노드', 'ascendancy'),
  small: () => labNode(T('일반 노드', 'Small passive'), 'small'),
  uni: () =>
    window.MECHANICS_DATA.equipmentSources.map(u => {
      const L = u.mod_ids.map(i => D.S[i]).filter(Boolean),
        sl = T(u.slot, SE[u.slot]);
      return {
        id: u.id,
        a: labN(u.name),
        b: `${labN(u.base)} · ${sl}`,
        s: [u.name.ko, u.name.en, u.base.ko, u.base.en, ...L.flat()].join(' '),
        d: () => `${labTop(labN(u.name), esc([T(u.name.en, u.name.ko), labN(u.base), sl].filter(Boolean).join(' · ')))}${labBox('옵션', labUl(L.map(l => labC(T(l[1], l[0])))))}`
      };
    }),
  imp: () => {
    const KO9 = new Map(D.S.map(l => [l[0], l[1]]));
    return window.MECHANICS_DATA.affixes
      .filter(a => a.record_type === 'implicit_modifier')
      .map(a => {
        const n = T(jbk(a.key) || a.key, a.key),
          L = a.raw.filter(t => typeof t === 'string');
        return { id: a.id, a: n, b: labC(T(KO9.get(L[0]) || L[0], L[0])), s: [n, a.key, ...L, ...L.map(t => KO9.get(t))].join(' '), d: () => `${labTop(n, esc(T(a.key, n)))}${labBox('고정 옵션', labUl(L.map(t => labC(T(KO9.get(t) || t, t)))))}` };
      });
  },
  term: () => {
    const C = new Map(window.MECHANICS_DATA.catalog.map(c => [c.id, c]));
    return window.MECHANICS_DATA.terms.map(t => {
      const f = I => [...new Set(I.map(i => C.get(i)).filter(Boolean).map(c => labN(c.name)))],
        sk = f(t.skill_ids),
        su = f(t.support_ids),
        en = t.keyword?.definition_en;
      return {
        id: t.id,
        a: labN(t.canonical_name),
        b: `스킬 ${sk.length}개, 보조 젬 ${su.length}개`,
        s: [t.canonical_name.ko, t.canonical_name.en, en].join(' '),
        d: () =>
          `${labTop(labN(t.canonical_name), esc(T(t.canonical_name.en, t.canonical_name.ko) || ''))}${en ? labBox(S.lang === 'en' ? 'In-game text' : '게임 설명 (영어 자료만 있음)', `<p class="sx-d sx-pre">${esc(en)}</p>`) : ''}${labBox('이 태그가 붙은 스킬', labTags(sk))}${labBox('이 태그가 붙은 보조 젬', labTags(su))}`
      };
    });
  },
  boss: () => labMon(m => m.kind === 'boss'),
  mob: () => labMon(m => m.kind === 'monster'),
  pin: () =>
    window.MECHANICS_DATA.pinnacleBosses.map(b => {
      const El = LB_EL();
      return {
        id: b.id,
        a: b.name,
        b: `생명력 약 ${fm(b.life_estimate)}`,
        s: b.name,
        d: () =>
          `${labTop(b.name, T('최종 보스', 'Pinnacle boss'))}${labDl([[b.life_basis === 'known' ? '생명력' : '생명력 (어림값)', fm(b.life_estimate)], ['레벨', [...new Set(Object.values(b.levels))].join(', ')]])}${b.phases.map(p => labBox(`${p.phase}단계`, sxTable(['공격', '피해 종류', '위험'], p.abilities.map(a => [esc(a.name), a.types.map(t => El[t] || t).join(', ') || '-', a.big_hit ? T('큰 피해', 'Big hit') : '-'])))).join('')}`
      };
    }),
  mod: () =>
    window.MECHANICS_DATA.monsterModifiers.map(m => {
      const L = (m.numeric_effects || []).map(e => T(e.label_ko || e.source_text, e.source_text)).filter(Boolean);
      return { id: m.id, a: labN(m.name), b: T(m.name.en, m.name.ko), s: [m.name.ko, m.name.en, m.summary].join(' '), d: () => `${labTop(labN(m.name), esc(T(m.name.en, m.name.ko) || ''))}${labBox('수치', labUl(L))}${labBox(S.lang === 'en' ? 'What it does' : '설명 (영어 자료만 있음)', `<p class="sx-d">${esc(m.summary)}</p>`)}` };
    }),
  lvl: () =>
    window.MECHANICS_DATA.monsterLevels.map(l => ({
      id: l.id,
      a: `${l.level}레벨`,
      b: `생명력 ${l.life.toLocaleString()} · 피해 ${labX(l.damage)}`,
      s: String(l.level),
      d: () => `${labTop(`${l.level}레벨 몬스터`, '종류별 배율을 곱하기 전의 값')}${labDl([['생명력', labX(l.life)], ['피해', labX(l.damage)], ['방어도', labX(l.armour)], ['회피', labX(l.evasion)], ['정확도', labX(l.accuracy)], ['경험치', labX(l.experience)]])}`
    })),
  area: () =>
    window.MECHANICS_DATA.worldAreas.map(a => {
      const t = a.is_map ? '맵' : /^act\d/.test(a.stage) ? `${a.act}장` : '그 밖의 지역',
        M = [...new Set([...a.pob_bosses.map(n => `${n} (${T('보스', 'Boss')})`), ...a.pob_monsters])];
      return { id: a.id, a: a.base_name, b: `${t} · 지역 레벨 ${a.level}`, s: [a.name, ...M].join(' '), d: () => `${labTop(a.base_name, `${t} · 지역 레벨 ${a.level}`)}${M.length ? labBox('나오는 몬스터', labTags(M)) : `<p class="dim">${'몬스터 자료가 없어요.'}</p>`}` };
    }),
  way: () =>
    window.MECHANICS_DATA.waystoneMods
      .map(w => ({ w, L: w.text.filter(t => !/\[-?[\d.]+\]$/.test(t)).map(sxT) }))
      .filter(z => z.L.length)
      .map(({ w, L }) => ({
        id: w.id,
        a: L[0],
        b: `${w.affix === 'prefix' ? '접두' : '접미'} · 지역 레벨 ${w.level}부터`,
        s: [...w.text, ...L].join(' '),
        d: () => `${labTop(L[0], `${w.affix === 'prefix' ? '접두' : '접미'} · 지역 레벨 ${w.level}부터`)}${labBox('함께 붙는 효과', labUl(L))}`
      }))
};
const labAll = k => {
  const c = k + S.lang;
  if (!labMade[c]) {
    labMade[c] = LB_GET[k]();
    for (const z of labMade[c]) z.s = labC(z.s).toLowerCase();
    if (!/^(lvl|way)$/.test(k)) labMade[c].sort((x, y) => x.a.localeCompare(y.a, S.lang === 'en' ? 'en' : 'ko'));
  }
  return labMade[c];
};
// 검색: 낱말이 모두 들어 있는 것. 이름에 들어 있는 것을 앞에 둔다
const labHit = k => {
  const w = LB.q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!w.length) return labAll(k);
  const L = labAll(k).filter(z => w.every(x => z.s.includes(x))),
    n = z => (w.every(x => z.a.toLowerCase().includes(x)) ? 0 : 1);
  return L.map((z, i) => [n(z), i, z])
    .sort((x, y) => x[0] - y[0] || x[1] - y[1])
    .map(z => z[2]);
};
function labBody() {
  const k = LB[LB.t],
    L = labHit(k),
    cur = L.find(z => z.id === LB.id) || L[0],
    G = LB.t === 'p' ? LB_P() : LB_M(),
    name = G.flatMap(g => g[1]).find(z => z[0] === k)[1];
  LB.id = cur?.id || '';
  return `<nav class="sx-card sx-cat" aria-label="${'자료 종류'}">${G.map(([t, I]) => `<h4>${t}</h4>${I.map(([i, n]) => `<button type="button" data-lb="cat" data-v="${i}" aria-current="${i === k}"><span>${n}</span><small>${labHit(i).length.toLocaleString()}</small></button>`).join('')}`).join('')}</nav>
<section class="sx-card sx-li" aria-label="${'목록'}"><div class="sx-gh"><b>${name}</b><span>${`${L.length.toLocaleString()}개`}</span></div><div class="sx-ls">${L.slice(0, LB.n)
    .map(z => `<button type="button" class="sx-row" data-lb="item" data-v="${esc(z.id)}" aria-current="${z === cur}"><b>${esc(z.a)}</b><small>${esc(z.b || '')}</small></button>`)
    .join('')}${L.length > LB.n ? `<button type="button" class="btn sx-mr" data-lb="more">${'더 보기'}</button>` : ''}${L.length ? '' : `<p class="sx-none">${'맞는 것이 없어요. 왼쪽에서 숫자가 있는 종류를 골라 보세요.'}</p>`}</div></section>
<section class="sx-card sx-dt" aria-live="polite">${cur ? cur.d() : ''}</section>`;
}
function labDraw() {
  const el = $('t-lab');
  if (S.tab !== 'lab' || !D || !E) return;
  const ok = LB.t === 'p' || sxP,
    tab = (k, t) => `<button type="button" aria-pressed="${LB.t === k}" data-lb="tab" data-v="${k}">${t}</button>`;
  el.innerHTML = `<div class="sx-bar"><h2>${'분석'}</h2><div class="sx-sg" role="group" aria-label="${'플레이어와 몬스터'}">${tab('p', '플레이어')}${tab('m', '몬스터')}</div><p class="dim">${LB.t === 'p' ? '젬, 패시브, 장비가 실제로 무엇을 하는지 찾아봐요.' : '몬스터의 생명력, 저항, 공격을 찾아봐요. 몬스터 이름은 영어 자료만 있어요.'}</p><input type="search" id="lbq" autocomplete="off" aria-label="${'이름이나 효과로 검색'}" placeholder="${LB.t === 'p' ? '이름이나 효과로 검색. 예: 번개, 연쇄' : '이름이나 지역으로 검색'}" value="${esc(LB.q)}"></div><div class="sx-lab" id="lbb">${ok ? labBody() : `<p class="sx-none" role="status">${'몬스터 자료를 불러오는 중이에요.'}</p>`}</div>`;
  if (!ok)
    sxLoad()
      .then(labDraw)
      .catch(() => {
        if ($('lbb')) $('lbb').innerHTML = `<p class="sx-none" role="alert">${'몬스터 자료를 불러오지 못했어요. 메뉴를 다시 눌러 주세요.'}</p>`;
      });
}
let labT = 0;
$('t-lab').addEventListener('input', e => {
  if (e.target.id !== 'lbq') return;
  LB.q = e.target.value;
  clearTimeout(labT);
  labT = setTimeout(() => {
    LB.n = 60;
    LB.id = '';
    if (LB.t === 'p' || sxP) $('lbb').innerHTML = labBody();
  }, 150);
});
$('t-lab').addEventListener('change', e => {
  if (e.target.dataset.lbv) $('t-lab').querySelector('.sx-dt').innerHTML = labAll(LB[LB.t]).find(z => z.id === LB.id).d(+e.target.value);
});
$('t-lab').addEventListener('click', e => {
  const b = e.target.closest('[data-lb]');
  if (!b) return;
  const v = b.dataset.v;
  switch (b.dataset.lb) {
    case 'tab':
      LB.t = v;
      LB.q = LB.id = '';
      LB.n = 60;
      labDraw();
      $('t-lab').querySelector(`[data-lb=tab][data-v=${v}]`).focus();
      return;
    case 'cat':
      LB[LB.t] = v;
      LB.id = '';
      LB.n = 60;
      $('lbb').innerHTML = labBody();
      $('t-lab').querySelector(`[data-lb=cat][data-v=${v}]`).focus();
      return;
    case 'item':
      LB.id = v;
      for (const x of $('t-lab').querySelectorAll('[data-lb=item]')) x.setAttribute('aria-current', x === b);
      $('t-lab').querySelector('.sx-dt').innerHTML = labAll(LB[LB.t]).find(z => z.id === v).d();
      $('t-lab').querySelector('.sx-dt').scrollTop = 0;
      return;
    case 'more': {
      const y = $('t-lab').querySelector('.sx-ls').scrollTop;
      LB.n += 200;
      $('lbb').innerHTML = labBody();
      $('t-lab').querySelector('.sx-ls').scrollTop = y;
      return;
    }
    case 'sim':
      SX.main = v;
      if (SX.asc && !sxCan(SX.asc, sxGem())) SX.asc = null;
      SX.mine = 0;
      SX.B = SX.R = null;
      SX.q = '';
      sxSave();
      return void tabGo('sim');
  }
});
// 시뮬레이션 묶음에서는 빌드용 위쪽 줄(직업·스킬 칸, 빌드 제목)을 숨긴다
{
  const t0 = tabs;
  tabs = function () {
    t0.apply(this, arguments);
    const on = S.tab === 'sim' || S.tab === 'lab';
    $('main').classList.toggle('sxm', on);
    document.body.classList.toggle('sxb', on);
    if (S.tab === 'sim') sxDraw();
    if (S.tab === 'lab') labDraw();
  };
}
