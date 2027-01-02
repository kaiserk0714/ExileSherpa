// 맵 한 판 시뮬레이션 계산 (엔진 일부. 기제 뷰어 시뮬레이션 탭과 시뮬레이션 도구가 같이 쓴다)
// Map run simulation core, shared by the mechanics viewer's simulation tab and the map-sim.js tool.
//
// 한 판을 팩 단위 사건으로 진행한다: 이동 → 팩 조우 → 처치 → 다음 이동 … → 맵 보스
// 빌드(엔진 결과)는 바깥에서 받는다: { name, x(K.calc 결과), d(K.dfn 결과), gains(조건 묶음별 DPS 이득), tags, charms, rate }
// 기제 데이터는 prepare()로 한 번 정리한다: 몬스터, 맵, 등급 배수, 경로석 옵션, 희귀 수정자, 성소, 호신부 발동 사건
// 가정값(ASSUME)은 아직 실제 기록으로 맞추지 않은 값이다
(function (root) {
  const ASSUME = {
    travelAt100: 110, // 이동 속도 100%일 때 맵 경로를 다 걷는 시간(초)
    aoeTargets: { area: 4, projectile: 2.5, single: 1.2 }, // 한 번에 맞히는 몬스터 수(팩 크기 한도 안)
    attackersShare: 0.5, // 싸우는 동안 공격 중인 몬스터 비율
    bossUptime: 0.7, // 맵 보스전에서 실제로 공격하는 시간 비율
    shrineAtlas: 1.5, // 아틀라스 성소 노드: 지속시간·효과 +50%
    recentSec: 4, // '최근' 조건 시간
    groundChance: 0.25, // 경로석 지대가 있을 때 이동 구간마다 지대를 밟을 확률
    chargePerKill: { normal: 0.5, magic: 1, rare: 4, unique: 8 }, // 호신부 충전(처치마다)
    actCount: { normal: [250, 400], magic: [8, 14], rare: [2, 4], shrine: [0, 1.2] } // 장(액트) 지역 하나의 몬스터 수·성소 수(평균 가정)
  };
  const ELS = ['fire', 'cold', 'lightning', 'chaos'];
  const KO = { normal: '일반', magic: '마법', rare: '희귀', unique: '맵 보스' };

  function prepare(src) {
    const LV = new Map(src.levels.map(r => [r.level, r]));
    const monsters = new Map(src.monsters.map(m => [m.id, m]));
    const maps = src.areas.filter(a => a.stage === 'map' && a.monster_ids.length);
    // 장(액트) 지역: 1~6장. 레벨업 구간 시뮬레이션에 쓴다
    const acts = src.areas.filter(a => /^act[1-6]$/.test(a.stage) && a.monster_ids.length);
    const rarity = Object.fromEntries(src.rules.filter(r => r.rule_type === 'rarity_stats').map(r => [r.key, r.values]));
    return {
      LV, monsters, maps, acts, rarity,
      waystone: src.waystone.filter(w => w.pool === 'waystone'),
      rareMods: src.modPool.filter(m => m.record_type === 'rare_monster_mod').map(m => ({ ...m, name: m.name || (m.text[0] || '').replace(/\s*\[.*$/, '') })).filter(m => m.name),
      shrines: src.players.filter(p => p.source_kind === 'shrine' && p.group === 'normal'),
      charmBases: src.players.filter(p => p.source_kind === 'charm_base'),
      calibration: src.calibration || 15,
      pinnacle: src.pinnacle || []
    };
  }

  // 무작위 (시드를 주면 같은 판을 다시 만든다)
  function rng(seed) {
    let s = seed >>> 0 || 1;
    return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  }

  // 몬스터 스킬 ID를 읽기 쉽게: MPSTwilightSorcerorFireball → Twilight Sorceror Fireball
  function skillName(id) {
    return String(id).replace(/^(?:MPS|GS|EAS|EDS|MAS|EGS|GPS|MMS|CGE|GT|SSM|EA|EG|MDS|TC|DTT|AS)(?=[A-Z])/, '').replace(/([a-z])([A-Z])/g, '$1 $2').replace(/_+/g, ' ').trim() || String(id);
  }
  function foeStats(m, L) {
    const v = m.variants.find(x => x.sample_level) || m.variants[0];
    const mu = v.multipliers || {};
    const sl = v.sample_level || { damage: L.damage };
    const scale = L.damage / Math.max(1, sl.damage);
    const hits = v.skills.map(s => {
      const dmg = s.damage.filter(d => d.min && d.max).map(d => ({ type: d.type, avg: ((d.min + d.max) / 2) * scale }));
      if (s.base_damage) dmg.push({ type: 'physical', avg: ((s.base_damage[0] + s.base_damage[1]) / 2) * scale });
      return { id: s.id, label: skillName(s.id), dmg, every: Math.max(s.attack_time || s.cast_time || 1.5, s.cooldown || 0), ail: s.ailments || [] };
    }).filter(h => h.dmg.length);
    return {
      name: m.name,
      life: (L.life * (mu.life || 100)) / 100,
      res: v.resistances || null,
      acc: (L.accuracy * (mu.accuracy || 100)) / 100,
      hits: hits.length ? hits : [{ id: 'melee', label: '기본 공격', dmg: [{ type: 'physical', avg: (L.damage * (mu.damage || 100)) / 100 }], every: 1.5, ail: [] }]
    };
  }

  const noWaystone = () => ({ pack: 0, magicRare: 0, rareInc: 0, life: 0, eff: 0, dmgInc: 0, extra: {}, monRes: 0, pen: 0, speed: 0, maxRes: 0, recovery: 0, rareMods: 0, ground: [], text: [] });
  function rollWaystone(P, lv, R) {
    const pick = a => a[Math.floor(R() * a.length)];
    const pre = P.waystone.filter(w => w.affix === 'prefix' && (w.level || 1) <= lv);
    const suf = P.waystone.filter(w => w.affix === 'suffix' && (w.level || 1) <= lv);
    const chosen = [];
    for (let i = 0; i < 3; i++) chosen.push(pick(pre), pick(suf));
    const num = t => { const m = String(t).match(/(-?[\d.]+)\s*[—–-]\s*(-?[\d.]+)/); return m ? +m[1] + R() * (+m[2] - +m[1]) : +(String(t).match(/-?[\d.]+/) || [0])[0]; };
    const W = { pack: 0, magicRare: 0, rareInc: 0, life: 0, eff: 0, dmgInc: 0, extra: {}, monRes: 0, pen: 0, speed: 0, maxRes: 0, recovery: 0, rareMods: 0, ground: [], text: [] };
    for (const w of chosen) for (const t0 of w.text) {
      const t = String(t0);
      let used = true;
      if (/% more Pack size/.test(t)) W.pack += num(t);
      else if (/more Magic and Rare Monsters/.test(t)) W.magicRare += num(t);
      else if (/increased Rare Monsters/.test(t)) W.rareInc += num(t);
      else if (/more Monster Life/.test(t)) W.life += num(t);
      else if (/more Effectiveness/.test(t)) W.eff += num(t);
      else if (/increased Monster Damage/.test(t)) W.dmgInc += num(t);
      else if (/of Damage as Extra (\w+)/.test(t)) { const e = t.match(/Extra (\w+)/)[1].toLowerCase(); W.extra[e] = (W.extra[e] || 0) + num(t); }
      else if (/Monster Elemental Resistances/.test(t)) W.monRes += num(t);
      else if (/Penetrates .* Elemental Resistances/.test(t)) W.pen += num(t);
      else if (/increased Attack, Cast and Movement Speed/.test(t)) W.speed += num(t);
      else if (/maximum Player Resistances/.test(t)) W.maxRes += Math.abs(num(t));
      else if (/less Recovery Rate/.test(t)) W.recovery += num(t);
      else if (/Rare Monsters have \d+ additional Modifiers/.test(t)) W.rareMods += num(t);
      else if (/patches of (Ignited|Chilled|Shocked) Ground/.test(t)) W.ground.push(t.match(/(Ignited|Chilled|Shocked)/)[1].toLowerCase());
      else used = false;
      if (used || !/Waystones found|Rarity of Items/.test(t)) if (!/\[\d+\]$/.test(t)) W.text.push(t.replace(/(\d+\.\d)\d+/g, '$1'));
    }
    return W;
  }

  function rollRare(P, n, R) {
    const mods = [];
    const out = { life: 0, dmg: 0, speed: 0, res: 0, names: mods };
    for (let i = 0; i < n; i++) {
      const m = P.rareMods[Math.floor(R() * P.rareMods.length)];
      mods.push(m.name);
      const t = m.text.join(' ');
      const v = +(t.match(/(\d+)%/) || [0, 0])[1];
      if (/of Damage as Extra/.test(t)) out.dmg += v;
      if (/increased (?:Attack and Cast|Attack, Cast and Movement) Speed/.test(t)) out.speed += v;
      if (/more Life|increased maximum Life|Life as Extra/.test(t)) out.life += v || 30;
      if (/Resistances?/.test(t) && /\+/.test(t)) out.res += v;
    }
    return out;
  }

  // 조건 묶음 → 맵 상태의 이름
  function stateOf(e) {
    if (e.g === 'crit') return 'critRecently';
    if (e.g === 'ail') return 'ailment';
    if (e.g === 'curse') return 'curse';
    const t = (e.text || []).join(' ').toLowerCase() + ' ' + String(e.k).toLowerCase();
    if (/\brage\b/.test(t)) return 'rage';
    if (/stationary|haven't moved/.test(t)) return 'stationary';
    if (/moving|sprint/.test(t)) return 'moving';
    if (/kill/.test(t)) return 'killedRecently';
    if (/been hit|hit recently/.test(t)) return 'beenHit';
    if (/full life/.test(t)) return 'fullLife';
    if (/low life/.test(t)) return 'lowLife';
    if (/rare or unique|unique|boss/.test(t)) return 'rareUnique';
    return 'other';
  }
  const STATE_KO = {
    critRecently: '최근 치명타', ailment: '적 상태 이상', curse: '저주·표식', rage: '분노', stationary: '정지', moving: '이동 중',
    killedRecently: '최근 처치', beenHit: '최근 피격', fullLife: '생명력 가득', lowLife: '낮은 생명력', rareUnique: '희귀·고유 적', other: '기타 조건'
  };

  function run(B, P, opt = {}) {
    const R = rng(opt.seed || Date.now());
    const pick = a => a[Math.floor(R() * a.length)];
    const rnd = (a, b) => a + R() * (b - a);
    // 장 지역(opt.area 또는 opt.act)이면 경로석·아틀라스 없이 그 지역 레벨로 돈다
    const actPick = () => {
      const all = P.acts.filter(a => a.act === opt.act);
      const near = all.filter(a => !opt.level || Math.abs(a.level - opt.level) <= 3);
      return (near.length ? near : all).length ? pick(near.length ? near : all) : null;
    };
    // 최종 보스(opt.boss): 맵 없이 보스 하나와 싸운다
    const pin = opt.boss ? P.pinnacle.find(b => b.id === opt.boss) : null;
    const actArea = pin ? null : opt.area || (opt.act ? actPick() : null);
    const tier = actArea || pin ? 0 : opt.tier || 15;
    const lv = pin ? pin.levels.repeat || pin.levels.full_power || 82 : actArea ? actArea.level : 64 + tier;
    const L = P.LV.get(lv);
    const mode = opt.mode || 'avg';
    const map = actArea || (opt.mapId ? P.maps.find(m => m.id === opt.mapId) || pick(P.maps) : pick(P.maps));
    const pool = map.monster_ids.map(id => P.monsters.get(id)).filter(m => m && m.kind === 'monster');
    const bossPool = map.monster_ids.map(id => P.monsters.get(id)).filter(m => m && m.kind !== 'monster');
    const foes = pin ? [foeStats(P.monsters.get(pin.monster_id), L)] : (pool.length ? pool : [...P.monsters.values()].filter(m => m.kind === 'monster').slice(0, 20)).map(m => foeStats(m, L));
    const W = actArea || pin ? noWaystone() : rollWaystone(P, lv, R);
    const sAtl = actArea ? 1 : ASSUME.shrineAtlas;
    const q = mode === 'max' ? 0.8 : rnd(0.4, 0.6);
    const f = Math.min(1, q / 0.8 + (W.pack + W.magicRare) / 200) * (mode === 'max' ? 1 : 0.5);
    const AC = ASSUME.actCount;
    const cnt = pin
      ? { normal: 0, magic: 0, rare: 0 }
      : mode === 'low'
      ? { normal: Math.round(rnd(800, 1000)), magic: Math.round(rnd(12, 14)), rare: 5 }
      : actArea
      ? { normal: Math.round(rnd(...AC.normal)), magic: Math.round(rnd(...AC.magic)), rare: Math.round(rnd(...AC.rare)) }
      : {
          normal: Math.round(rnd(1500, 2000) + (rnd(3000, 4000) - 1750) * f),
          magic: Math.round(rnd(20, 30) + 20 * f * (1 + W.magicRare / 100)),
          rare: Math.round(10 + 10 * f * (1 + (W.magicRare + W.rareInc) / 100))
        };
    const lifeMul = (1 + W.life / 100) * (1 + W.eff / 100);
    const extraTot = Object.values(W.extra).reduce((a, v) => a + v, 0);
    const dmgMul = (1 + W.dmgInc / 100) * (1 + W.eff / 100) * (1 + extraTot / 100) * (1 + W.speed / 100);

    // 플레이어
    const x = B.x, d = B.d;
    const tags = B.tags || [];
    // 속성별 피해 비율. 지속 피해만 주는 스킬(회오리, 정수 흡수 등)은 엔진의 타격 비율이 비어 있으므로 스킬 속성 태그로 나눈다
    const byTot = Object.values(x.a.by || {}).reduce((a, v) => a + v, 0);
    let share;
    if (byTot > 0) share = Object.fromEntries(Object.entries(x.a.by).map(([k, v]) => [k, v / byTot]));
    else {
      const els = ['physical', 'fire', 'cold', 'lightning', 'chaos'].filter(e => tags.some(t => t.toLowerCase() === e));
      share = Object.fromEntries((els.length ? els : ['physical']).map(e => [e, 1 / (els.length || 1)]));
    }
    const has = re => tags.some(t => re.test(t));
    const targets = has(/^(Area|AreaSpell|Nova|Trap|ThrowsTrap|Hazard|Mine|Totem|Orb|Storm|CreatesGroundEffect)$/) ? ASSUME.aoeTargets.area : has(/^(Projectile|Chains|Chaining|Rain)$/) ? ASSUME.aoeTargets.projectile : ASSUME.aoeTargets.single;
    const moveCast = tags.includes('UsableWhileMoving');
    const pool0 = Math.max(1, d.life + d.es);
    const resIdx = { fire: 0, cold: 1, lightning: 2, chaos: 3 };
    const playerRes = t => (t === 'physical' ? 0 : Math.min(75 - W.maxRes, d.res[resIdx[t]] || 0) - W.pen);
    const effDps = (rar, extraRes, dps) => {
      let m = 0;
      for (const [t, s] of Object.entries(share)) {
        const avgRes = foes.reduce((a, fx) => a + ((fx.res && fx.res[rar] && fx.res[rar][t]) || 0), 0) / foes.length;
        const res = t === 'physical' ? 0 : avgRes + (t === 'chaos' ? 0 : W.monRes + extraRes);
        m += s * (1 - Math.min(75, res) / 100);
      }
      return Math.max(1, dps * m);
    };
    const hitOn = (h, mul) => {
      let one = 0;
      const types = [];
      for (const dd of h.dmg) {
        const raw = dd.avg * mul;
        types.push(dd.type);
        one += dd.type === 'physical' ? raw * (1 - d.ar / (d.ar + 10 * raw)) : raw * (1 - playerRes(dd.type) / 100);
      }
      for (const [e, v] of Object.entries(W.extra)) { const raw = (h.dmg.reduce((a, dd) => a + dd.avg, 0) * mul * v) / 100 / (1 + extraTot / 100); one += raw * (1 - playerRes(e) / 100); if (!types.includes(e)) types.push(e); }
      return { one, types };
    };
    const hitChance = fx => Math.max(0.05, Math.min(1, (fx.acc * 1.25) / (fx.acc + Math.max(0, d.ev) * 0.3))) * (1 - (d.blk || 0) / 100);

    // 상태
    const st = { t: 0, lastKill: -99, lastHit: -99, lastCrit: 0, rage: 0, shrines: [], charges: {}, slowUntil: -1 };
    const up = {}; // 상태별 켜진 시간
    const addUp = (k, sec) => { up[k] = (up[k] || 0) + sec; };
    const stats = { normal: { n: 0, t: 0, dmg: 0 }, magic: { n: 0, t: 0, dmg: 0 }, rare: { n: 0, t: 0, dmg: 0 }, unique: { n: 0, t: 0, dmg: 0 } };
    const trig = new Map(); // 이름 → { kind, name, source, count, sec }
    const fire = (kind, name, source, sec = 0) => { const k = kind + '|' + name; const o = trig.get(k) || { kind, name, source, count: 0, sec: 0 }; o.count++; o.sec += sec; trig.set(k, o); };
    const log = [];
    const mm = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
    const say = (cls, text, ev) => log.push({ t: mm(st.t), cls, text, ...(ev ? { ev } : {}) }); // ev: 사이트 화면이 읽는 값 (문구 대신 숫자와 이름만)
    let biggest = { v: 0, src: '' };
    const charms = (B.charms || []).map(c => ({ ...c, charge: c.max || 40 }));

    // 조건 이득을 지금 상태로 곱한다
    const active = s => {
      switch (s) {
        case 'killedRecently': return st.t - st.lastKill <= ASSUME.recentSec ? 1 : 0;
        case 'beenHit': return st.t - st.lastHit <= ASSUME.recentSec ? 1 : 0;
        case 'moving': return moveCast ? 0.4 : 0;
        case 'stationary': return moveCast ? 0.6 : 1;
        case 'fullLife': return st.t - st.lastHit > 3 ? 1 : 0.3;
        case 'lowLife': return 0;
        case 'rage': return Math.min(1, st.rage / 30);
        case 'critRecently': return Math.min(1, ((x.a.cch || 0) / 100) * (B.rate || 1) * ASSUME.recentSec);
        case 'ailment': return 0.6;
        case 'curse': return 0.9;
        case 'rareUnique': return st.vsRare ? 1 : 0;
        default: return 0.5;
      }
    };
    const shrineBuff = () => {
      st.shrines = st.shrines.filter(s => s.until > st.t);
      let dps = 0, ms = 0;
      for (const s of st.shrines) { dps += s.dps; ms += s.ms; }
      return { dps, ms };
    };
    const dpsNow = () => {
      let m = 1;
      for (const e of B.gains) m *= 1 + e.gain * active(stateOf(e));
      return x.a.dps * m * (1 + shrineBuff().dps);
    };
    const msNow = () => Math.max(0.3, (d.ms || 1) + shrineBuff().ms - (st.t < st.slowUntil ? 0.3 : 0));
    const charmEvent = (ev, label) => {
      for (const c of charms) {
        if (c.event !== ev || c.charge < c.used || (c.until || -1) > st.t) continue;
        c.charge -= c.used;
        c.until = st.t + c.duration;
        fire('mine', c.name, '호신부', c.duration);
        say('ev-mine', `${c.name} 발동 (${label}) → ${c.buff} ${c.duration}초`, { k: 'charm', name: c.name, t: c.duration });
      }
    };
    const gainCharges = rar => { for (const c of charms) c.charge = Math.min(c.max, c.charge + ASSUME.chargePerKill[rar]); };

    const track = []; // 화면의 이동 경로가 쓰는 값: 싸움마다 시작·끝 시각
    const result = () => {
      const total = st.t;
      const uptime = {};
      for (const s of new Set([...B.gains.map(stateOf), 'moving', 'killedRecently'])) uptime[s] = Math.min(1, (up[s] || 0) / total);
      for (const e of B.gains) fire('mine', STATE_KO[stateOf(e)] || stateOf(e), `조건부 효과 (DPS +${Math.round(e.gain * 100)}%)`, (uptime[stateOf(e)] || 0) * total);
      return {
        map: pin ? pin.name : map.name || map.base_name, act: actArea ? actArea.act : null, tier, level: lv, mode, waystone: W.text, cnt, total,
        travel: up.travel || 0, fight: up.fight || 0,
        stats, biggest, pool: pool0, uptime, stateKo: STATE_KO,
        triggers: [...trig.values()].sort((a, b) => (a.kind > b.kind ? 1 : a.kind < b.kind ? -1 : b.count - a.count)),
        log, mainUses: Math.round((up.fight || 0) * (B.rate || 1)),
        shrines: [...trig.values()].filter(t => t.source === '성소').map(t => t.name),
        track, boss: !!pin
      };
    };
    if (pin) {
      const bf = foes[0];
      const known = pin.life_known[opt.diff || 0];
      const life = known ? known.life : pin.life_estimate;
      say('', `${pin.name} 조우`, { k: 'boss', name: pin.name, life });
      const mul = 1 + (P.rarity.unique['monster_rarity_damage_+%_final'] || -35) / 100;
      const parts = 20; // 보스전을 나눠 계산해 공격이 여러 번 섞이게 한다
      let phase = 1;
      for (let i = 0; i < parts; i++) {
        const left100 = 100 - (i * 100) / parts;
        for (const ph of pin.phases || [])
          if (ph.trigger === 'life' && ph.phase > phase && left100 <= ph.from_pct) {
            phase = ph.phase;
            say('', `${phase}페이즈`, { k: 'phase', n: phase, names: ph.abilities.map(a => a.name) });
          }
        fight('unique', [{ fx: bf, life: life / parts, mul, label: pin.name }]);
      }
      stats.unique.n = 1;
      track.push({ k: 'unique', t0: 0, t: st.t });
      say('', `보스 처치`, { k: 'bossEnd', name: pin.name, t: st.t });
      return result();
    }

    // 팩 목록
    const packs = [];
    let left = cnt.normal, magicLeft = cnt.magic;
    while (magicLeft > 0) { const n = Math.min(magicLeft, Math.round(rnd(2, 3))); const escort = Math.round(rnd(0, 3)); packs.push({ kind: 'magic', n, escort }); magicLeft -= n; left -= escort; }
    for (let i = 0; i < cnt.rare; i++) { const escort = Math.round(rnd(3, 5)); packs.push({ kind: 'rare', n: 1, escort }); left -= escort; }
    while (left > 0) { const n = Math.min(left, Math.round(rnd(6, 8))); packs.push({ kind: 'normal', n }); left -= n; }
    for (let i = packs.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [packs[i], packs[j]] = [packs[j], packs[i]]; }
    const shrineN = actArea ? Math.round(rnd(...AC.shrine)) : mode === 'max' ? Math.round(rnd(5, 6.5)) : Math.round(rnd(3, 4.4));
    const shrineAt = new Set(Array.from({ length: shrineN }, () => Math.floor(R() * packs.length)));
    const travelTotal = (ASSUME.travelAt100 * (0.6 + (0.4 * cnt.normal) / 1750));
    const seg = travelTotal / (packs.length + 1);

    say('', `${actArea ? `${actArea.act}장 지역 입장 · ${map.name || map.base_name}` : `맵 입장 · ${map.base_name} (${tier}티어`}, 지역 레벨 ${lv}) · 일반 ${cnt.normal} / 마법 ${cnt.magic} / 희귀 ${cnt.rare} / 맵 보스 ${bossPool.length ? 1 : 0}`, { k: 'in', boss: bossPool.length ? 1 : 0, ...cnt });
    if (st.t === 0 && B.charms && B.charms.length) say('ev-mine', `호신부: ${B.charms.map(c => c.name).join(', ')}`);
    const groundSeen = {};
    let normalLogged = 0, normalBatch = { packs: 0, n: 0, t: 0 };
    const flushNormal = force => {
      if (normalBatch.packs && (force || normalBatch.packs >= 25)) {
        say('', `일반 팩 ${normalBatch.packs}개 처치 · ${normalBatch.n}마리 (${normalBatch.t.toFixed(1)}초) · 누적 일반 ${stats.normal.n}마리`, { k: 'normal', ...normalBatch, all: stats.normal.n });
        normalBatch = { packs: 0, n: 0, t: 0 };
      }
    };

    const fight = (rar, list, extra = {}) => {
      // list: [{fx, life, mul}] 이번 팩 몬스터
      st.vsRare = rar === 'rare' || rar === 'unique';
      const dps = dpsNow();
      const tgt = rar === 'unique' || rar === 'rare' ? 1 : Math.min(targets, list.length);
      const hp = list.reduce((a, m) => a + m.life, 0);
      const e = effDps(rar, extra.res || 0, dps) * (rar === 'unique' ? ASSUME.bossUptime : 1);
      const time = hp / (e * tgt) + (rar === 'normal' ? 0 : 0);
      // 받는 피해
      let taken = 0;
      for (const m of list) {
        const h = pick(m.fx.hits);
        const { one, types } = hitOn(h, m.mul);
        const n = (time * ASSUME.attackersShare * hitChance(m.fx)) / h.every;
        taken += one * n;
        if (n >= 0.5 || R() < n) { // 짧은 싸움은 기대 횟수가 1보다 작다. 그만큼의 확률로 한 번 맞는다
          st.lastHit = st.t + time * 0.5;
          if (one > biggest.v) biggest = { v: one, src: `${m.label || m.fx.name} · ${h.label}`, rar, name: m.fx.name, skill: h.label };
          if (one > pool0 * 0.25) say('ev-hit', `${m.label || m.fx.name}의 ${h.label}: ${Math.round(one).toLocaleString()} 피해 (풀의 ${Math.round((one / pool0) * 100)}%)`, { k: 'hit', name: m.fx.name, skill: h.label, v: one, pct: one / pool0 });
          for (const tp of types) if (tp !== 'physical') charmEvent('HitBy' + tp[0].toUpperCase() + tp.slice(1), `${tp === 'fire' ? '화염' : tp === 'cold' ? '냉기' : tp === 'lightning' ? '번개' : '카오스'} 명중`);
          for (const a of h.ail) {
            const ev = { ignite: 'Ignited', freeze: 'Frozen', shock: 'Shocked', poison: 'Poisoned', bleed: 'Bleeding', stun: 'Stunned', slow: 'Slowed', curse: 'Cursed' }[a];
            if (ev && R() < 0.35) { fire('foe', a, `${m.fx.name} 스킬`); charmEvent(ev, `${a} 걸림`); }
          }
        }
      }
      // 시간 진행과 상태
      for (const s of new Set(B.gains.map(stateOf))) addUp(s, time * active(s));
      addUp('fight', time);
      if (moveCast) addUp('moving', time * 0.4);
      st.rage = Math.min(30, st.rage + time * 5);
      st.t += time;
      st.lastKill = st.t;
      stats[rar].t += time;
      stats[rar].dmg += taken;
      return { time, taken, dps: e };
    };

    for (let i = 0; i < packs.length; i++) {
      // 이동
      const ms = msNow();
      const tr = seg / ms;
      if (W.ground.length && R() < ASSUME.groundChance) {
        const g = pick(W.ground);
        const name = { chilled: '냉각된 바닥', ignited: '점화된 바닥', shocked: '감전된 바닥' }[g];
        const n = (groundSeen[g] = (groundSeen[g] || 0) + 1);
        if (n <= 2) say('ev-map', `${name} 위 이동${g === 'chilled' ? ' · 이동·행동 속도 감소' : ''}${n === 2 ? ' (이후 횟수만 셈)' : ''}`);
        fire('map', name, '경로석 지대');
        if (g === 'chilled') { st.slowUntil = st.t + 4; charmEvent('Slowed', '감속'); }
        if (g === 'ignited') charmEvent('Ignited', '점화');
        if (g === 'shocked') charmEvent('Shocked', '감전');
      }
      addUp('moving', tr);
      addUp('killedRecently', Math.min(tr, Math.max(0, ASSUME.recentSec - (st.t - st.lastKill))));
      st.rage = Math.max(0, st.rage - tr * 2);
      st.t += tr;
      addUp('travel', tr);
      // 성소
      if (shrineAt.has(i)) {
        const s = pick(P.shrines);
        const txt = s.text.join(' ');
        const dps = (+(txt.match(/Gain (\d+)% of Damage as Extra/) || [0, 0])[1] / 100) * sAtl + (/always deal Critical/.test(txt) ? 0.5 : 0);
        const msB = (+(txt.match(/(\d+)% increased Movement Speed/) || [0, 0])[1] / 100) * sAtl;
        const dur = (s.values.duration || 45) * sAtl;
        st.shrines.push({ name: s.name, until: st.t + dur, dps, ms: msB });
        fire('map', s.name, '성소', dur);
        say('ev-map', `${s.name} · ${s.text.join(', ')} (${Math.round(dur)}초${actArea ? '' : ', 아틀라스 효과 +50%'})`, { k: 'shrine', name: s.name, text: s.text, t: dur });
      }
      const p = packs[i];
      const normalLife = () => pick(foes);
      const t0 = st.t;
      track.push({ k: p.kind, n: p.n, esc: p.escort || 0, t0, t: t0 });
      const done = () => (track[track.length - 1].t = st.t);
      if (p.kind === 'normal') {
        const list = Array.from({ length: p.n }, () => { const fx = normalLife(); return { fx, life: fx.life * lifeMul, mul: dmgMul }; });
        const r = fight('normal', list);
        done();
        stats.normal.n += p.n; gainCharges('normal');
        normalBatch.packs++; normalBatch.n += p.n; normalBatch.t += r.time;
        if (normalLogged < 2) { normalLogged++; say('', `일반 팩 ${p.n}마리 처치 (${r.time.toFixed(1)}초)${B.gains.some(e => stateOf(e) === 'killedRecently') ? ' · 최근 처치 켜짐' : ''}`, { k: 'normal', packs: 1, n: p.n, t: r.time, all: stats.normal.n }); normalBatch = { packs: 0, n: 0, t: 0 }; }
        flushNormal(false);
        continue;
      }
      flushNormal(true);
      if (p.kind === 'magic') {
        const mods = Array.from({ length: p.n }, () => pick(P.rareMods).name);
        const list = [
          ...Array.from({ length: p.n }, (_, k) => { const fx = normalLife(); return { fx, life: fx.life * lifeMul * (1 + (P.rarity.magic['monster_life_+%_final_from_rarity'] || 148) / 100), mul: dmgMul, label: `마법 ${fx.name}` }; }),
          ...Array.from({ length: p.escort }, () => { const fx = normalLife(); return { fx, life: fx.life * lifeMul, mul: dmgMul }; })
        ];
        const r = fight('magic', list);
        done();
        stats.magic.n += p.n; stats.normal.n += p.escort; gainCharges('magic');
        for (const m of mods) fire('foe', m, '마법 수정자');
        say('', `마법 팩 ${p.n}마리${p.escort ? ` + 일반 ${p.escort}` : ''} 처치 (${r.time.toFixed(1)}초) · <span class="ev-foe">수정자: ${[...new Set(mods)].join(', ')}</span>`, { k: 'magic', n: p.n, esc: p.escort, t: r.time, mods: [...new Set(mods)] });
        continue;
      }
      // 희귀
      const rm = rollRare(P, 6 + W.rareMods, R);
      const fx = normalLife();
      say('', `희귀 ${fx.name} 조우 · <span class="ev-foe">수정자: ${rm.names.join(', ')}</span>`, { k: 'rare', name: fx.name, mods: [...rm.names] });
      for (const m of rm.names) fire('foe', m, '희귀 수정자');
      const rareLife = fx.life * lifeMul * (1 + (P.rarity.rare['monster_life_+%_final_from_rarity'] || 700) / 100) * (1 + rm.life / 100);
      const list = [
        { fx, life: rareLife, mul: dmgMul * (1 + rm.dmg / 100) * (1 + rm.speed / 100), label: `희귀 ${fx.name}` },
        ...Array.from({ length: p.escort }, () => { const e = normalLife(); return { fx: e, life: e.life * lifeMul, mul: dmgMul }; })
      ];
      const r = fight('rare', list, { res: rm.res });
      done();
      stats.rare.n += 1; stats.normal.n += p.escort; gainCharges('rare');
      charmEvent('KilledRareOrUnique', '희귀 처치');
      if (B.gains.some(e => stateOf(e) === 'rareUnique')) fire('mine', '희귀·고유 적 상대 효과', '조건부 효과', r.time);
      say('', `희귀 처치 (${r.time.toFixed(1)}초)`, { k: 'rareEnd', name: fx.name, t: r.time });
    }
    flushNormal(true);
    // 맵 보스
    if (bossPool.length) {
      const bm = pick(bossPool);
      const bf = foeStats(bm, L);
      // 장 지역 보스는 고유 등급 생명력 배수, 맵 보스는 피나클과 같은 보정 배수
      const life = actArea ? bf.life * (1 + (P.rarity.unique['monster_life_+%_final_from_rarity'] || 0) / 100) : bf.life * P.calibration * lifeMul;
      st.t += seg / msNow();
      addUp('moving', seg / msNow());
      say('', `${actArea ? '지역 보스' : '맵 보스'} ${bm.name} 조우 · 생명력 ${(life / 1e6).toFixed(2)}M · 패턴 회피로 공격 시간 ${Math.round(ASSUME.bossUptime * 100)}%`, { k: 'boss', name: bm.name, life });
      const b0 = st.t;
      const r = fight('unique', [{ fx: bf, life, mul: dmgMul * (1 + (P.rarity.unique['monster_rarity_damage_+%_final'] || -35) / 100), label: bm.name }]);
      track.push({ k: 'unique', t0: b0, t: st.t });
      stats.unique.n = 1; gainCharges('unique');
      charmEvent('KilledRareOrUnique', '맵 보스 처치');
      say('', `맵 보스 처치 (${r.time.toFixed(1)}초) · 클리어 ${mm(st.t)}`, { k: 'bossEnd', name: bm.name, t: r.time });
    } else say('', `맵 보스 없음 · 클리어 ${mm(st.t)}`);

    return result();
  }

  // 엔진 결과에서 조건 묶음별 DPS 이득
  function conditionGains(K, r, o, nodes, x) {
    const groups = new Map();
    for (const s of x.S) for (const m of s.L) if (m.c) {
      const g = m.g || 'etc', k = g === 'etc' ? 'x:' + m.xk : g;
      const e = groups.get(k) || { k, g, text: [] };
      if (m.tx && !e.text.includes(m.tx)) e.text.push(m.tx);
      groups.set(k, e);
    }
    const base = x.a.dps;
    for (const e of groups.values()) {
      const prev = K.ON[e.k];
      K.ON[e.k] = 1;
      const y = K.calc(r, o, nodes);
      if (prev) K.ON[e.k] = prev; else delete K.ON[e.k];
      e.gain = y ? y.a.dps / Math.max(1, base) - 1 : 0;
    }
    return [...groups.values()].filter(e => e.gain > 0.001);
  }

  const api = { ASSUME, prepare, run, conditionGains, stateOf, STATE_KO, skillName };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.SimCore = api;
})(typeof window !== 'undefined' ? window : globalThis);
