// ---- 젬 툴팁: 이름 위에 1초 머물면 한글 설명과 수치를 보여 준다 (클릭하면 그대로 poe2db)
let TIPS = null;
fetch(AT + 'tips.json')
  .then(x => x.json())
  .then(x => {
    TIPS = x;
    if (r) gems();
  })
  .catch(() => {
    TIPS = { P: {}, G: {} };
  });
const TGK = {
  Attack: '공격',
  Spell: '주문',
  Melee: '근접',
  Slam: '강타',
  Strike: '타격',
  AoE: '범위',
  Area: '범위',
  Duration: '지속시간',
  Projectile: '투사체',
  Fire: '화염',
  Cold: '냉기',
  Lightning: '번개',
  Physical: '물리',
  Chaos: '카오스',
  Warcry: '함성',
  Trigger: '발동',
  Nova: '폭발 파동',
  Minion: '소환수',
  Totem: '토템',
  Channelling: '집중 유지',
  Channel: '집중 유지',
  Buff: '버프',
  Curse: '저주',
  Mark: '징표',
  Herald: '전령',
  Aura: '오라',
  Persistent: '지속 효과',
  Grenade: '유탄',
  Ammunition: '탄약',
  Crossbow: '석궁',
  Bow: '활',
  Spear: '창',
  Travel: '이동',
  Critical: '치명타',
  Chaining: '연쇄',
  Detonator: '기폭',
  Companion: '동료',
  Shapeshift: '형태 변환',
  Bear: '곰',
  Wolf: '늑대',
  Werewolf: '늑대인간',
  Wyvern: '와이번',
  Banner: '깃발',
  Meta: '메타',
  Invocation: '기원',
  Offering: '공물',
  Orb: '구슬',
  Storm: '폭풍',
  Wall: '벽',
  Plant: '식물',
  Wind: '바람',
  Trap: '덫',
  Command: '명령',
  Remnant: '잔류물',
  Payoff: '마무리',
  Conditional: '조건부',
  Staged: '단계',
  Sustained: '연속',
  Barrageable: '연발 가능',
  Hazard: '위험 요소',
  Skeleton: '해골',
  Undead: '언데드',
  Hex: '저주',
  Shield: '방패',
  Quarterstaff: '육척봉'
};
const TNO = [
  [/cooldown/, '재사용 대기시간 회복 속도'],
  [/area_of_effect/, '범위'],
  [/projectile_speed/, '투사체 속도'],
  [/reload_speed/, '재장전 속도'],
  [/attack_and_cast_speed|skill_speed/, '스킬 속도'],
  [/attack_speed/, '공격 속도'],
  [/cast_speed/, '시전 속도'],
  [/critical_strike_chance/, '치명타 확률'],
  [/critical_strike_multiplier/, '치명타 피해'],
  [/accura/, '정확도'],
  [/knockback_distance/, '밀어내는 거리'],
  [/stun_multiplier|stun_damage/, '기절 축적'],
  [/freeze_multiplier/, '동결 축적'],
  [/pin_buildup|pin_damage/, '고정 축적'],
  [/armour_break_amount|armour_break_taken/, '방어구 파괴량'],
  [/chance_to_shock/, '감전 확률'],
  [/chance_to_ignite/, '점화 확률'],
  [/ignite_effect/, '점화 피해'],
  [/poison_effect/, '중독 피해'],
  [/bleed\w*_effect/, '출혈 피해'],
  [/damaging_ailment_effect/, '피해 상태 이상 효과'],
  [/shock_effect/, '감전 효과'],
  [/blind_effect/, '실명 효과'],
  [/curse_effect/, '저주 효과'],
  [/remnant_effect/, '잔류물 효과'],
  [/curse_delay/, '저주가 걸리는 시간'],
  [/ignite_duration/, '점화 지속시간'],
  [/shock_duration/, '감전 지속시간'],
  [/freeze_duration/, '동결 지속시간'],
  [/poison_duration/, '중독 지속시간'],
  [/pin_duration/, '고정 지속시간'],
  [/detonation_time/, '폭발까지 걸리는 시간'],
  [/_duration/, '지속시간'],
  [/minion_damage_taken/, '소환수가 받는 피해'],
  [/minion_life|companion_life/, '소환수 생명력'],
  [/totem_life/, '토템 생명력'],
  [/shade_maximum_life/, '그림자 생명력'],
  [/minion_damage/, '소환수 피해'],
  [/damage_over_time/, '지속 피해'],
  [/physical_damage_taken/, '적이 받는 물리 피해'],
  [/cold_and_lightning_damage/, '냉기와 번개 피해'],
  [/fire_and_lightning_damage/, '화염과 번개 피해'],
  [/cold_and_fire_damage/, '냉기와 화염 피해'],
  [/elemental_damage/, '원소 피해'],
  [/physical_damage/, '물리 피해'],
  [/spell_damage/, '주문 피해'],
  [/melee_damage/, '근접 피해'],
  [/projectile_damage/, '투사체 피해'],
  [/hit_damage/, '명중 피해'],
  [/area_damage/, '범위 피해'],
  [/thorns_damage/, '가시 피해'],
  [/mana_regeneration/, '마나 재생'],
  [/movement_speed_penalty/, '사용 중 이동 속도 감소량'],
  [/movement_speed/, '이동 속도'],
  [/energy_generated/, '에너지 획득'],
  [/pickup_range/, '줍는 거리'],
  [/life_recovery/, '생명력 회복량'],
  [/inspiration_cost|_cost_\+%/, '소모량'],
  [/damage/, '피해']
];
const TCO = [
  [/low_life/, '생명력 낮을 때'],
  [/consume_enemy_freeze|frozen/, '동결된 적'],
  [/fully_broken_armour/, '방어구 파괴된 적'],
  [/bleeding/, '출혈 중인 적'],
  [/from_distance/, '거리에 따라 최대'],
  [/per_second/, '1초마다'],
  [/per_combo_stack/, '연계 하나마다'],
  [/pierced/, '관통할 때마다'],
  [/after_chaining/, '연쇄할 때마다'],
  [/per_broken_seal/, '봉인 하나마다'],
  [/not_at_maximum_rage/, '격노가 최대가 아닐 때'],
  [/above_90/, '마나 90% 이상일 때'],
  [/past_8_seconds/, '최근 8초 조건'],
  [/with_momentum/, '충분히 움직였을 때'],
  [/unique_spells/, '다른 주문 하나마다'],
  [/matching_direction/, '방향이 맞을 때'],
  [/full_life/, '생명력 가득 찬 적'],
  [/below_1_second/, '1초 이하 효과'],
  [/ailment_consumed/, '상태 이상을 소모했을 때'],
  [/while_channelling/, '집중 유지 중'],
  [/_cap$/, '최대'],
  [/missing_mana/, '마나가 덜 찼을 때']
];
const TEX = [
  [/^number_of_additional_projectiles$/, v => `투사체 +${v}개`],
  [/^number_of_chains$/, v => `연쇄 +${v}회`],
  [/^base_chance_to_pierce_%/, v => `관통 확률 ${v}%`],
  [
    /%_to_gain_as_(\w+?)(_with.*)?$/,
    (v, m) =>
      `피해의 ${v}%만큼 ${{ fire: '화염', cold: '냉기', lightning: '번개', chaos: '카오스', physical: '물리' }[m[1]] || ''} 피해 추가`
  ],
  [/inflict_bleeding_%/, v => `출혈 확률 ${v}%`],
  [/chance_to_poison/, v => `중독 확률 ${v}%`],
  [/^gain_x_rage_on_melee_hit/, v => `적중 시 격노 +${v}`],
  [/slam_aftershock_chance/, v => `여진 확률 ${v}%`],
  [/penetrate_elemental/, v => `원소 저항 ${v}% 관통`],
  [/skill_gem_level_\+$/, v => `해당 스킬 레벨 +${v}`],
  [/^support_hourglass_display/, v => `재사용 대기시간 ${v / 1000}초`],
  [/^ancestral_slam_interval|^ancestral_call_.*interval/, v => `${v / 1000}초마다 선조의 힘 발동`],
  [/number_of_crossbow_bolts/, v => `볼트 +${v}발`],
  [/life_leech_from_physical.*permyriad/, v => `물리 피해의 ${v / 100}%를 생명력으로 흡수`],
  [/mana_leech_from_physical.*permyriad/, v => `물리 피해의 ${v / 100}%를 마나로 흡수`],
  [/gain_1_more_charge/, v => `충전 추가 획득 확률 ${v}%`],
  [/charge_skip_consume|rage_skip_consume/, v => `소모하지 않을 확률 ${v}%`],
  [/consumes_X_rage/, v => `격노 ${v} 소모`],
  [/ice_bite_buff_grant/, v => `냉기 피해 ${v}% 추가`],
  [/innervate_buff_grant|thrill.*lightning/, v => `번개 피해 ${v}% 추가`],
  [/inflict_exposure|apply_exposure/, v => `노출 ${v / 1000}초`],
  [/base_buff_duration$|buff_(base_)?duration_ms$/, v => `버프 지속시간 ${v / 1000}초`],
  [/number_of_additional_fissures/, v => `균열 +${v}개`],
  [/branching_fissures/, v => `갈라지는 균열 ${v}개`],
  [/chain_1_extra_time_from_terrain/, v => `지형에서 튕길 확률 ${v}%`],
  [/^warcry_grant_X_rage/, v => `적 위력 5마다 격노 +${v}`],
  [/chance_to_not_consume_ammo/, v => `볼트를 쓰지 않을 확률 ${v}%`],
  [/^faster_burn_%/, v => `점화 피해가 ${v}% 빨리 들어감`],
  [/base_maximum_seals/, v => `봉인 최대 ${v}개`],
  [/number_of_additional_poison/, v => `중독 중첩 +${v}`],
  [/maim_on_hit/, v => `불구 확률 ${v}%`],
  [/recover_%_maximum_life_on_(cull|kill)/, v => `생명력 ${v}% 회복`],
  [/recover_%_maximum_mana_on_cull/, v => `마나 ${v}% 회복`],
  [/minion_elemental_resistance/, v => `소환수 원소 저항 +${v}%`],
  [/totem_elemental_resistance/, v => `토템 원소 저항 +${v}%`],
  [/(minimum_added_fire)/, () => ''],
  [/^base_limit_\+$/, v => `최대 개수 +${v}`],
  [/number_of_combo_stacks/, v => `연계 ${v}번 필요`],
  [/create_additional_remnant/, v => `잔류물이 더 나올 확률 ${v}%`],
  [/refresh_ignite/, v => `점화 갱신 확률 ${v}%`],
  [/endurance_charge/, v => (/chance/.test('') ? '' : '')],
  [/chance_to_not_consume_corpse/, v => `시체를 남길 확률 ${v}%`],
  [/^skill_rapid_fire_repeats/, v => `봉인 하나마다 ${v}회 반복`],
  [/^base_critical_strike_multiplier_\+/, v => `치명타 피해 +${v}%`],
  [/support_critical.*_\+$/, v => `치명타 피해 +${v}%`]
];
function supNum(s) {
  const o = [];
  for (const [i, v] of s.s || []) {
    if (!v) continue;
    let t = '';
    const e = TEX.find(z => z[0].test(i));
    if (e) t = e[1](v, i.match(e[0]));
    else if (/\+%/.test(i)) {
      const c = TCO.find(z => z[0].test(i)),
        n = TNO.find(z => z[0].test(i));
      if (n && (c || !/(^|_)(if|while|vs|when|per|against|on)_/.test(i)))
        t = `${n[1]} ${Math.abs(v)}% ${/_final/.test(i) ? (v > 0 ? '증폭' : '감폭') : v > 0 ? '증가' : '감소'}${c ? ` (${c[1]})` : ''}`;
    }
    if (t && !o.includes(t)) o.push(t);
  }
  return o.slice(0, 6);
}
function gemTip(n) {
  if (n[0] === '#') return mTip(n);
  const s = D.P.find(q => q.n === n),
    g = s ? null : D.G.find(q => q.n === n),
    z = s || g;
  if (!z) return '';
  const L = [],
    B = [];
  const row = (a, b) => `<li><span>${a}</span><b>${b}</b></li>`;
  if (s) {
    const on = r.U.main.some(q => q.s === s),
      fit = E.fits(r.P.g, s),
      y = fit ? yT(AV.synOf(s, r, SYN.near)) : '',
      pc = ((r.P.U && r.P.U.s && r.P.U.s.g.find(q => q[0] === n)) || [])[1];
    let gv = 0;
    if (on && X) gv = Math.max(...X.gain(q => q.n === '보조 젬' && q.id === n));
    else if (fit && !r.U.main.some(q => (q.s.f || q.s.n) === (s.f || s.n)))
      gv = addRun({ U: { ...r.U, main: [...r.U.main, { s, v: 0, pct: 0 }] } });
    L.push(...supNum(s).map(t => `<li>${t}</li>`));
    if (fit) {
      if (Math.abs(gv) > 0.004) B.push(row(on ? `${esc(gn(r.P.g))} DPS (장착 중)` : `${esc(gn(r.P.g))}에 넣으면 DPS`, spc(gv)));
      else B.push(row(`${esc(gn(r.P.g))} DPS`, '계산 제외 효과'));
      if (y) B.push(row('시너지', y));
      if (pc) B.push(row('같은 빌드 유저', `${Math.round(pc)}%`));
    } else B.push(`<li class="dim">${esc(gn(r.P.g))}에는 꽂을 수 없는 젬이에요.</li>`);
    const use = [...r.F, ...r.S.use].filter(q => [...(q.sup || []), ...(q.lin || [])].some(p => p.s === s)).map(q => gn(q.g));
    if (use.length) B.push(row('꽂은 곳', esc(use.join(', '))));
  } else {
    const me = IM && IM.act.get(n),
      lv = (me && me.lv) || Math.max(1, K.GL.filter(x => x <= S.lv).length),
      c = g.c,
      p = c.p[0],
      tg = [
        ...new Set(
          g.g
            .split(/,\s*/)
            .map(t => TGK[t] || '')
            .filter(Boolean)
        )
      ];
    if (tg.length) L.push(`<li class="dim">${tg.join(', ')}</li>`);
    if (p && p.bm && p.at) L.push(row(`공격 피해 (${lv}레벨)`, `${Math.round(p.bm[Math.min(p.bm.length, lv) - 1] * 100)}%`));
    if (!(p && p.at) && c.ct && !g.st.includes('Warcry') && !g.sp) L.push(row('시전 시간', `${c.ct}초`));
    if (c.cd) L.push(row('재사용 대기시간', `${c.cd}초`));
    if (g.sp) L.push(row('정신력', g.sp));
    for (const t of qFx(g, gQ(g) || 20)) L.push(row(`퀄리티 ${gQ(g) || 20}%`, esc(t)));
    const y = g === r.P.g ? '' : yT(AV.synSk(g, r, SYN.near)),
      u = r.P.U && r.P.U.e,
      pc = u ? Math.max(E.pctOf(u.m, n), E.pctOf(u.p, n)) : 0;
    if (y) B.push(row(`${esc(gn(r.P.g))} 시너지`, y));
    if (pc) B.push(row('같은 빌드 유저', `${Math.round(pc)}%`));
  }
  const q = s ? (s.L ? '계보 보조 젬 (드롭·거래)' : `보조 젬${s.T ? `, 미가공 보조 ${s.T}레벨` : ''}`) : g.sp ? '정신력 스킬' : '스킬 젬';
  return `<div class="gth"><i class="gem" style="background:${s ? SC[s.c] || SC[4] : EC[elOf(g)] || 'var(--ac)'}"></i><b>${esc(gn(z))}</b><small>${q}</small></div><div class="gtb"><p>${esc(S.lang === 'en' ? z.d : (TIPS && TIPS[s ? 'P' : 'G'][n]) || '')}</p>${L.length ? `<ul>${L.join('')}</ul>` : ''}${B.length ? `<ul class="gtx">${B.join('')}</ul>` : ''}<small class="dim">이름을 누르면 poe2db에서 자세히 볼 수 있어요.</small></div>`;
}
const GT = document.createElement('div');
GT.id = 'gtip';
GT.setAttribute('role', 'tooltip');
GT.hidden = true;
document.body.append(GT);
let gtT = 0,
  gtPin = false,
  gtA = null,
  gtL = 0;
const gtHide = () => {
  clearTimeout(gtT);
  gtA?.removeAttribute('aria-describedby');
  gtA = null;
  gtPin = false;
  GT.hidden = true;
  GT.classList.remove('sp');
};
function gtShow(a) {
  if (!a.isConnected || !r) return;
  const wait = S.lang !== 'en' && !SKD,
    o = S.lang !== 'en' && SKD && skOf(a.dataset.gt),
    h = wait ? '<p class="dim">불러오는 중…</p>' : o ? skPop(o) : gemTip(a.dataset.gt);
  if (!h) return;
  GT.classList.toggle('sp', !!o);
  GT.classList.toggle('wide', !!o && !!(o.tb || o.x));
  GT.innerHTML = h;
  GT.hidden = false;
  a.setAttribute('aria-describedby', 'gtip');
  const b = a.getBoundingClientRect(),
    w = GT.offsetWidth,
    H = GT.offsetHeight,
    // 설명창은 누른 곳의 왼쪽에 먼저 띄운다
    x = o && b.left - w - 14 > 0 ? b.left - w - 14 : Math.max(8, Math.min(innerWidth - w - 8, b.left)),
    up = b.bottom + 8 + H > innerHeight && b.top - 8 - H > 0;
  GT.style.left = x + 'px';
  GT.style.top =
    Math.max(8, o && x + w < b.left ? Math.min(b.top, innerHeight - H - 8) : up ? b.top - 8 - H : Math.min(b.bottom + 8, innerHeight - H - 8)) +
    'px';
  if (wait)
    skLoad().then(ok => {
      if (gtA !== a || GT.hidden) return;
      if (ok) gtShow(a);
      else GT.innerHTML = '<p class="dim">불러오지 못했어요. 다시 눌러 주세요.</p>';
    });
}
const gtArm = (a, ms) => {
    if (gtA === a) {
      clearTimeout(gtL);
      return;
    }
    gtHide();
    gtA = a;
    gtT = setTimeout(() => gtShow(a), ms);
  },
  gtOf = e => e.target.closest?.('[data-gt]');
document.addEventListener('pointerover', e => {
  if (e.pointerType === 'touch') return;
  const a = gtOf(e);
  if (gtPin) return;
  if (a) gtArm(a, S.lang !== 'en' ? 350 : 1000);
  else if (gtA && !e.target.closest?.('#gtip')) {
    clearTimeout(gtL);
    gtL = setTimeout(gtHide, GT.hidden ? 0 : 180);
  } else clearTimeout(gtL);
});
document.addEventListener('focusin', e => {
  const a = gtOf(e);
  if (a && a.matches(':focus-visible')) gtArm(a, 1000);
  else if (!gtPin && !e.target.closest?.('#gtip')) gtHide();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !GT.hidden) gtHide();
});
addEventListener('scroll', e => GT.contains(e.target) || gtHide(), true);
addEventListener('resize', gtHide);
let gtP = 0;
document.addEventListener('pointerdown', e => {
  if (e.target.closest?.('#gtip')) return;
  gtHide();
  gtP = 0;
  const a = gtOf(e);
  if (a && e.pointerType === 'touch') {
    gtA = a;
    gtT = setTimeout(() => {
      gtP = 1;
      gtShow(a);
    }, 550);
  }
});
document.addEventListener('pointercancel', () => {
  if (GT.hidden) gtHide();
});
document.addEventListener('pointerup', () => {
  if (GT.hidden) clearTimeout(gtT);
});
document.addEventListener('contextmenu', e => {
  if (gtP && gtOf(e)) e.preventDefault();
});
document.addEventListener(
  'click',
  e => {
    if (gtP && gtOf(e)) {
      e.preventDefault();
      gtP = 0;
    }
  },
  true
);
