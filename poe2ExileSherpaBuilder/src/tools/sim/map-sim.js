// 15티어 희귀 맵 한 판 시뮬레이터 (1차 판, 컨텐츠 없음). 사이트에는 아직 연결하지 않은 확인용 도구
// 15-tier rare map run simulator (first version, no league content). Prototype tool, not wired into the site.
//
// 실행: node src/tools/sim/map-sim.js [빌드 수] [반복 수]   (src/ 기준 엔진과 dist/mechanics 기제 데이터를 읽음)
//
// 빌드: 사이트 엔진(E.generate)이 직업·전직·주력 스킬로 만든 빌드. DPS는 K.calc, 방어·이동 속도는 K.dfn
// 맵: PoB 지역 자료의 맵 177곳 중 하나를 골라 그 맵에 나오는 몬스터(poe2db 능력치)를 쓴다. 지역 레벨 79
// 몬스터 수: 평균(일반 1,500~2,000, 마법 20~30, 희귀 약 10)과 최대(일반 3,000~4,000, 마법 40~50, 희귀 약 20) 사이를
//   경로석 희귀 수량(40~60% 무작위, 최대 모드는 80%)과 경로석 옵션의 팩 크기·마법·희귀 증가로 정한다 (cowork/checkRule.md)
// 경로석: 옵션 6개를 무작위로 뽑아 몬스터 생명력·피해·유효성·저항·관통·속도·추가 피해, 플레이어 최대 저항·회복 감소에 반영
// 희귀: 등급 배수(poe2db) + 희귀 수정자 6개 무작위. 맵 보스: 고유 등급, 생명력은 피나클과 같은 보정 배수
// 성소: 맵당 3~4개(최대 5~6개), 효과·지속시간은 shrines.json, 아틀라스 성소 노드(지속시간·효과 +50%) 적용
// 플레이어 조건: 엔진이 묶는 조건부 효과(치명타·상태 이상·저주·기타 문구)를 맵에서 계산한 유지 비율로 켠다
// 가정값(아직 실제 기록으로 맞추지 않음): 맵 이동 경로 시간, 범위 공격이 한 번에 맞히는 수, 몬스터가 공격하는 비율
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const SRC = path.resolve(__dirname, '../..');
const MECH = path.resolve(SRC, '../dist/mechanics');
const jl = f => fs.readFileSync(path.join(MECH, f), 'utf8').trim().split('\n').map(l => JSON.parse(l));
const NB = +process.argv[2] || 8;
const RUNS = +process.argv[3] || 200;

// ---- 엔진 ----
const D = JSON.parse(fs.readFileSync(path.join(SRC, 'data', 'data.json'), 'utf8'))[0];
D.G0 = D.G;
D.G = [...D.G, ...(D.GR || [])];
// 엔진은 engine/files.txt 순서로, 메카닉 자료를 먼저 읽는다
const ENG = require(path.join(SRC, 'engine', 'load.js'));
Object.assign(global, ENG.loadEngine());
const MX = makeMech(ENG.loadMechanics(path.resolve(SRC, '../dist')));
addGranted(D, MX);
const E = makeEngine(D, D.ASC, D.SPI, MX), K = makeCalc(D, E);
K.dfn = makeDef(D, E); E.opt.pickSup = K.pickSup; E.opt.nodeVal = K.nodeVal; E.opt.objective = K.objective; K.surv = makeSurv(K.dfn);

// ---- 기제 데이터 ----
const LV = new Map(jl('monster-levels.jsonl').map(r => [r.level, r]));
const monsters = new Map(jl('monster-details.jsonl').map(m => [m.id, m]));
const maps = jl('world-areas.jsonl').filter(a => a.stage === 'map' && a.monster_ids.length);
const rules = jl('monster-rules.jsonl');
const rarity = Object.fromEntries(rules.filter(r => r.rule_type === 'rarity_stats').map(r => [r.key, r.values]));
const waystone = jl('waystone-mods.jsonl').filter(w => w.pool === 'waystone');
const rareMods = jl('monster-mod-pool.jsonl').filter(m => m.record_type === 'rare_monster_mod');
const shrines = jl('player-sources.jsonl').filter(p => p.source_kind === 'shrine' && p.group === 'normal');
const pinnacleCal = JSON.parse(fs.readFileSync(path.join(MECH, 'manifest.json'), 'utf8')).counts.pinnacle_life_calibration;
const AREA_LV = 79;
const L79 = LV.get(AREA_LV);

// ---- 가정값 (기준 빌드로 맞출 값) ----
const ASSUME = {
  travelAt100: 110, // 이동 속도 100%일 때 맵 경로를 다 걷는 시간(초)
  aoeTargets: { area: 4, projectile: 2.5, single: 1.2 }, // 한 번에 맞히는 몬스터 수(팩 크기 한도 안에서)
  attackersShare: 0.5, // 싸우는 동안 공격 중인 몬스터 비율
  bossUptime: 0.7, // 맵 보스전에서 실제로 공격하는 시간 비율
  shrineAtlas: 1.5 // 아틀라스 성소 노드: 지속시간·효과 +50%
};

const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const num = s => { const m = String(s).match(/(-?[\d.]+)\s*[—–-]\s*(-?[\d.]+)/); return m ? rnd(+m[1], +m[2]) : +(String(s).match(/-?[\d.]+/) || [0])[0]; };

// 몬스터 한 종(첫 형태)의 79레벨 능력치와 공격
function foeStats(m) {
  const v = m.variants.find(x => x.sample_level) || m.variants[0];
  const mu = v.multipliers || {};
  const sl = v.sample_level || { damage: 1, level: AREA_LV };
  const scale = L79.damage / Math.max(1, sl.damage);
  const hits = v.skills.map(s => {
    const dmg = s.damage.filter(d => d.min && d.max).map(d => ({ type: d.type, avg: (d.min + d.max) / 2 * scale }));
    if (s.base_damage) dmg.push({ type: 'physical', avg: (s.base_damage[0] + s.base_damage[1]) / 2 * scale });
    return { dmg, every: Math.max(s.attack_time || s.cast_time || 1.5, s.cooldown || 0), ail: s.ailments };
  }).filter(h => h.dmg.length);
  return {
    name: m.name,
    life: L79.life * (mu.life || 100) / 100,
    res: v.resistances || null,
    ev: L79.evasion * (mu.evasion ? 1 + mu.evasion / 100 : 1),
    acc: L79.accuracy * (mu.accuracy || 100) / 100,
    hits: hits.length ? hits : [{ dmg: [{ type: 'physical', avg: L79.damage * (mu.damage || 100) / 100 }], every: 1.5, ail: [] }]
  };
}

// 경로석 옵션 6개
function rollWaystone() {
  const pre = waystone.filter(w => w.affix === 'prefix' && (w.level || 1) <= AREA_LV);
  const suf = waystone.filter(w => w.affix === 'suffix' && (w.level || 1) <= AREA_LV);
  const chosen = [];
  for (let i = 0; i < 3; i++) chosen.push(pick(pre), pick(suf));
  const W = { pack: 0, magicRare: 0, rareInc: 0, life: 0, eff: 0, dmgInc: 0, extra: 0, monRes: 0, pen: 0, speed: 0, maxRes: 0, recovery: 0, rareMods: 0 };
  for (const w of chosen) for (const t of w.text) {
    if (/% more Pack size/.test(t)) W.pack += num(t);
    else if (/more Magic and Rare Monsters/.test(t)) W.magicRare += num(t);
    else if (/increased Rare Monsters/.test(t)) W.rareInc += num(t);
    else if (/more Monster Life/.test(t)) W.life += num(t);
    else if (/more Effectiveness/.test(t)) W.eff += num(t);
    else if (/increased Monster Damage/.test(t)) W.dmgInc += num(t);
    else if (/of Damage as Extra/.test(t)) W.extra += num(t);
    else if (/Monster Elemental Resistances/.test(t)) W.monRes += num(t);
    else if (/Penetrates .* Elemental Resistances/.test(t)) W.pen += num(t);
    else if (/increased Attack, Cast and Movement Speed/.test(t)) W.speed += num(t);
    else if (/maximum Player Resistances/.test(t)) W.maxRes += num(t);
    else if (/less Recovery Rate/.test(t)) W.recovery += num(t);
    else if (/Rare Monsters have \d+ additional Modifiers/.test(t)) W.rareMods += num(t);
  }
  return { W, names: chosen.map(w => w.text[0]) };
}

// 희귀 수정자 6개 (+경로석 추가 수정자)
function rollRareMods(n) {
  const R = { life: 0, dmg: 0, speed: 0, res: 0 };
  for (let i = 0; i < n; i++) {
    const t = pick(rareMods).text.join(' ');
    if (/of Damage as Extra/.test(t)) R.dmg += num(t);
    if (/increased (?:Attack and Cast|Attack, Cast and Movement) Speed/.test(t)) R.speed += num(t);
    if (/more Life|increased maximum Life|Life as Extra/.test(t)) R.life += num(t);
    if (/Resistances?/.test(t) && /\+/.test(t)) R.res += num(t);
  }
  return R;
}

// 빌드의 조건부 효과: 조건 묶음마다 켰을 때 DPS 이득
function conditionGains(r, o, nodes, x) {
  const groups = new Map();
  for (const s of x.S) for (const m of s.L) if (m.c) {
    const g = m.g || 'etc', k = g === 'etc' ? 'x:' + m.xk : g;
    const e = groups.get(k) || { k, g, text: new Set() };
    if (m.tx) e.text.add(m.tx);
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

// 조건 문구 → 맵에서 계산한 유지 비율의 이름
function uptimeKey(e) {
  if (e.g === 'crit') return 'critRecently';
  if (e.g === 'ail') return 'ailment';
  if (e.g === 'curse') return 'curse';
  const t = [...e.text].join(' ').toLowerCase() + ' ' + e.k.toLowerCase();
  if (/\brage\b/.test(t)) return 'rage';
  if (/stationary|haven't moved/.test(t)) return 'stationary';
  if (/moving|sprint/.test(t)) return 'moving';
  if (/killed recently|kill/.test(t)) return 'killedRecently';
  if (/been hit|hit recently/.test(t)) return 'beenHit';
  if (/full life/.test(t)) return 'fullLife';
  if (/low life/.test(t)) return 'lowLife';
  if (/rare or unique|unique/.test(t)) return 'rareUnique';
  if (/boss/.test(t)) return 'boss';
  return 'other';
}

function simulate(b, mode) {
  const { r, x, d, gains } = b;
  const tags = r.P.g.st || [];
  const has = re => tags.some(t => re.test(t));
  const targets = has(/^(Area|AreaSpell|Nova|Trap|ThrowsTrap|Hazard|Mine|Totem|Orb|Storm|CreatesGroundEffect)$/) ? ASSUME.aoeTargets.area : has(/^(Projectile|Chains|Chaining|Rain)$/) ? ASSUME.aoeTargets.projectile : ASSUME.aoeTargets.single;
  const byTot = Object.values(x.a.by || {}).reduce((a, v) => a + v, 0) || 1;
  const share = Object.fromEntries(Object.entries(x.a.by || {}).map(([k, v]) => [k, v / byTot]));
  const out = [];
  for (let run = 0; run < RUNS; run++) {
    const map = pick(maps);
    const pool = map.monster_ids.map(id => monsters.get(id)).filter(m => m && m.kind === 'monster');
    const bossPool = map.monster_ids.map(id => monsters.get(id)).filter(m => m && m.kind !== 'monster');
    if (!pool.length) continue;
    const { W } = rollWaystone();
    const q = mode === 'max' ? 0.8 : rnd(0.4, 0.6);
    const f = Math.min(1, q / 0.8 + (W.pack + W.magicRare) / 200);
    const cnt = {
      normal: rnd(1500, 2000) + (rnd(3000, 4000) - 1750) * f * (mode === 'max' ? 1 : 0.5),
      magic: rnd(20, 30) + 20 * f * (mode === 'max' ? 1 : 0.5) * (1 + W.magicRare / 100),
      rare: 10 + 10 * f * (mode === 'max' ? 1 : 0.5) * (1 + (W.magicRare + W.rareInc) / 100)
    };
    const lifeMul = (1 + W.life / 100) * (1 + W.eff / 100);
    const dmgMul = (1 + W.dmgInc / 100) * (1 + W.eff / 100) * (1 + W.extra / 100) * (1 + W.speed / 100);
    const foes = pool.map(foeStats);
    const avgFoe = k => foes.reduce((a, x) => a + k(x), 0) / foes.length;

    // 플레이어의 몬스터 상대 유효 DPS (저항·경로석 저항 반영)
    const effDps = (rar, extraRes, dpsBase) => {
      let m = 0;
      for (const [t, s] of Object.entries(share)) {
        const res = t === 'physical' ? 0 : avgFoe(fx => (fx.res && fx.res[rar] && fx.res[rar][t]) || 0) + (t === 'chaos' ? 0 : W.monRes + extraRes);
        m += s * (1 - Math.min(75, res) / 100);
      }
      return dpsBase * m;
    };
    // 받는 피해: 공격 한 번 평균과 초당 피해 (플레이어 저항·방어도·회피 반영)
    const playerRes = t => t === 'physical' ? 0 : Math.min(75 - W.maxRes, (d.res[{ fire: 0, cold: 1, lightning: 2, chaos: 3 }[t]] || 0)) - W.pen;
    const incoming = (fx, mul) => {
      let perSec = 0, biggest = 0;
      const hitChance = Math.max(0.05, Math.min(1, fx.acc * 1.25 / (fx.acc + Math.max(0, d.ev) * 0.3)));
      for (const h of fx.hits) {
        let one = 0;
        for (const dd of h.dmg) {
          const raw = dd.avg * mul;
          one += dd.type === 'physical' ? raw * (1 - (d.ar / (d.ar + 10 * raw))) : raw * (1 - playerRes(dd.type) / 100);
        }
        biggest = Math.max(biggest, one);
        perSec += one * hitChance * (1 - (d.blk || 0) / 100) / h.every / fx.hits.length;
      }
      return { perSec, biggest };
    };

    // 조건 유지 비율(1차 추정 후 반복해서 맞춤)
    let up = { moving: 0.5, stationary: 0.5, killedRecently: 0.8, beenHit: 0.5, fullLife: 0.5, lowLife: 0, rareUnique: 0.1, boss: 0.05, rage: 0.7, critRecently: Math.min(1, (x.a.cch || 0) / 100 * (x.a.rate || 1) * 4), ailment: 0.6, curse: 0.85, other: 0.5 };
    let T, last;
    const shrineN = mode === 'max' ? Math.round(rnd(5, 6.5)) : Math.round(rnd(3, 4.4));
    const shrineList = Array.from({ length: shrineN }, () => pick(shrines));
    for (let it = 0; it < 4; it++) {
      const dpsMul = gains.reduce((a, e) => a * (1 + e.gain * (up[uptimeKey(e)] ?? 0.5)), 1);
      // 성소: 유지 시간만큼 화력·이동 속도
      const shrineTime = shrineList.length * 45 * ASSUME.shrineAtlas;
      const runGuess = last ? last.total : 150;
      const shrineUp = Math.min(1, shrineTime / runGuess / Math.max(1, shrineList.length)) ;
      let sDps = 0, sMs = 0;
      for (const s of shrineList) {
        const t = s.text.join(' ');
        const g = (t.match(/Gain (\d+)% of Damage as Extra/) || [])[1];
        if (g) sDps += (+g / 100) * ASSUME.shrineAtlas * shrineUp;
        const m = (t.match(/(\d+)% increased Movement Speed/) || [])[1];
        if (m) sMs += (+m / 100) * ASSUME.shrineAtlas * shrineUp;
        if (/always deal Critical/.test(t)) sDps += 0.5 * shrineUp;
      }
      const dps = x.a.dps * dpsMul * (1 + sDps);
      const ms = Math.max(0.3, d.ms + sMs);
      const travel = ASSUME.travelAt100 * (0.6 + 0.4 * (cnt.normal / 1750)) / ms;
      const normalLife = avgFoe(fx => fx.life) * lifeMul;
      const tNormal = cnt.normal * normalLife / (effDps('normal', 0, dps) * targets);
      const magicLife = normalLife * (1 + (rarity.magic['monster_life_+%_final_from_rarity'] || 148) / 100);
      const tMagic = cnt.magic * magicLife / (effDps('magic', 0, dps) * Math.min(targets, 2.5));
      const rm = rollRareMods(6 + W.rareMods);
      const rareLife = normalLife * (1 + (rarity.rare['monster_life_+%_final_from_rarity'] || 700) / 100) * (1 + rm.life / 100);
      const tRare = cnt.rare * rareLife / effDps('rare', rm.res, dps);
      let tBoss = 0, bossBig = 0, bossIn = 0;
      if (bossPool.length) {
        const bf = foeStats(pick(bossPool));
        tBoss = bf.life * pinnacleCal * lifeMul / (effDps('unique', 0, dps) * ASSUME.bossUptime);
        const bi = incoming(bf, dmgMul * (1 + (rarity.unique['monster_rarity_damage_+%_final'] || -35) / 100));
        bossBig = bi.biggest; bossIn = bi.perSec;
      }
      const fight = tNormal + tMagic + tRare;
      const total = travel + fight + tBoss;
      // 받는 피해
      const nIn = foes.reduce((a, fx) => a + incoming(fx, dmgMul).perSec, 0) / foes.length;
      const rareIn = foes.reduce((a, fx) => a + incoming(fx, dmgMul * (1 + rm.dmg / 100) * (1 + rm.speed / 100)).perSec, 0) / foes.length;
      const rareBig = Math.max(...foes.map(fx => incoming(fx, dmgMul * (1 + rm.dmg / 100)).biggest));
      const packSize = 7;
      const dmgNormal = nIn * packSize * ASSUME.attackersShare * tNormal / Math.max(1, targets / packSize * packSize);
      const dmgRare = rareIn * 3 * ASSUME.attackersShare * tRare;
      const pool = d.life + d.es;
      const recov = Math.max(0, d.rg || 0) * (1 - W.recovery / 100);
      // 조건 유지 비율 다시 계산
      const packs = cnt.normal / packSize + cnt.magic / 2.5 + cnt.rare;
      const gap = travel / packs;
      const killEvery = fight / packs;
      up = {
        moving: (travel + fight * (tags.includes('UsableWhileMoving') ? 0.4 : 0)) / total,
        stationary: (fight * (tags.includes('UsableWhileMoving') ? 0.6 : 1) + tBoss * 0.5) / total,
        killedRecently: Math.min(1, (travel + fight) / total * Math.min(1, 4 / Math.max(0.1, gap + killEvery))),
        beenHit: Math.min(1, (fight + tBoss) / total * Math.min(1, (nIn * ASSUME.attackersShare * 4) / Math.max(1, pool * 0.05))),
        fullLife: Math.max(0, 1 - Math.min(1, (fight + tBoss) / total * 0.6)),
        lowLife: 0,
        rareUnique: (tRare + tBoss) / total,
        boss: tBoss / total,
        rage: Math.min(1, (fight + tBoss + travel * 0.4) / total),
        critRecently: up.critRecently,
        ailment: up.ailment,
        curse: up.curse,
        other: 0.5
      };
      last = {
        map: map.base_name, total, travel, tNormal, tMagic, tRare, tBoss, dps, ms, cnt,
        dmgTaken: dmgNormal + dmgRare + bossIn * tBoss * 0.3,
        rareBig, bossBig, pool, recov, up, shrines: shrineList.map(s => s.name)
      };
    }
    out.push(last);
  }
  return out;
}

// ---- 표본 빌드: 직업마다 주력 스킬 여러 개로 만들어 보고 시트 DPS가 가장 높은 것 ----
function builds(n) {
  const o = { boss: 0, q: 0, uni: {} };
  const out = [], used = new Set();
  D.C.forEach((c, cls) => {
    const asc = c.as_[0][0];
    const mains = D.G0.filter(g => !used.has(g.n) && E.isMain(g) && !g.st.includes('Warcry') && !(g.sp > 0) && E.weaponsFor(g, c.n, asc).length && K.parts(g).length);
    const step = Math.max(1, Math.floor(mains.length / 12));
    let best = null;
    for (let i = 0; i < mains.length; i += step) {
      const g = mains[i];
      try {
        const w = E.weaponsFor(g, c.n, asc)[0];
        const r = E.generate({ cls, asc, main: D.G.indexOf(g), lv: 90, style: 'bal', weapon: w, boost: [], uni: 1, qp: 0 });
        for (const k of Object.keys(K.ON)) delete K.ON[k];
        const x = K.calc(r, o, r.T.order);
        if (x && (!best || x.a.dps > best.x.a.dps)) best = { name: `${c.n}/${asc} ${g.n}`, r, x };
      } catch (e) { /* 만들 수 없는 조합은 건너뜀 */ }
    }
    if (best) {
      used.add(best.r.P.g.n);
      const nodes = best.r.T.order;
      for (const k of Object.keys(K.ON)) delete K.ON[k];
      best.d = K.dfn(best.r, nodes, {}, null);
      best.gains = conditionGains(best.r, o, nodes, best.x);
      out.push(best);
    }
  });
  return out.slice(0, n);
}

const med = a => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
const p90 = a => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length * 0.9)]; };
const fmt = v => (v >= 1e6 ? (v / 1e6).toFixed(2) + 'M' : v >= 1e3 ? (v / 1e3).toFixed(1) + 'k' : v.toFixed(0));
const B = builds(NB);
const report = [];
for (const b of B) {
  for (const mode of ['avg', 'max']) {
    const R = simulate(b, mode);
    const row = {
      build: b.name, mode,
      dps_sheet: Math.round(b.x.a.dps), dps_all_conditions: Math.round(b.x.b.dps), dps_map: Math.round(med(R.map(x => x.dps))),
      move_speed: +med(R.map(x => x.ms)).toFixed(2),
      clear_sec: Math.round(med(R.map(x => x.total))), clear_sec_p90: Math.round(p90(R.map(x => x.total))),
      travel_sec: Math.round(med(R.map(x => x.travel))), normal_sec: Math.round(med(R.map(x => x.tNormal))),
      magic_sec: Math.round(med(R.map(x => x.tMagic))), rare_sec: Math.round(med(R.map(x => x.tRare))), boss_sec: Math.round(med(R.map(x => x.tBoss))),
      pool: Math.round(b.d.life + b.d.es), max_hit: Math.round(b.d.ph),
      rare_biggest_hit_p90: Math.round(p90(R.map(x => x.rareBig))), boss_biggest_hit_p90: Math.round(p90(R.map(x => x.bossBig))),
      uptime: Object.fromEntries(Object.entries(R[0].up).map(([k]) => [k, +med(R.map(x => x.up[k])).toFixed(2)])),
      conditions: b.gains.map(e => ({ key: e.k, uptime_as: uptimeKey(e), gain: +e.gain.toFixed(3) }))
    };
    report.push(row);
    console.log(`${row.build} [${mode}] 시트 DPS ${fmt(row.dps_sheet)} → 맵 DPS ${fmt(row.dps_map)} | 이동 ${row.move_speed} | 클리어 ${row.clear_sec}s (90% ${row.clear_sec_p90}s) = 이동 ${row.travel_sec} + 일반 ${row.normal_sec} + 마법 ${row.magic_sec} + 희귀 ${row.rare_sec} + 보스 ${row.boss_sec} | 풀 ${fmt(row.pool)} 최대 한 방 ${fmt(row.max_hit)} | 희귀 큰 한 방 ${fmt(row.rare_biggest_hit_p90)} 보스 ${fmt(row.boss_biggest_hit_p90)}`);
  }
}
const OUT = process.env.SIM_OUT;
if (OUT) fs.writeFileSync(OUT, JSON.stringify({ assume: ASSUME, runs: RUNS, report }, null, 1));
