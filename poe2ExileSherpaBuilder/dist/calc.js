// DPS 추정기. 단일 대상, 명중 1회 기준. PoB 공식(증가 합산 → 증폭 곱 → 치명 → 저항)을 따른다
// 적: 원소 저항 [화염, 냉기, 번개, 카오스], 방어도·회피 증가 %, 레벨. 피나클 수치는 poe2db 1.0
const FOE = [
  { k: '15티어 맵 일반 몬스터', e: 'Tier 15 map monster', g: 0, r: [0, 0, 0, 0], a: 0, ev: 0, lv: 79, tier: 'none' },
  { k: '15티어 맵 보스', e: 'Tier 15 map boss', g: 0, r: [30, 30, 30, 0], a: 0, ev: 0, lv: 79, tier: 'boss' },
  { k: '재의 중재자', e: 'The Arbiter of Ash', g: 1, r: [45, -15, 0, 0], a: 20, ev: 0, lv: 74, tier: 'pinnacle' },
  { k: '신성의 중재자', e: 'The Arbiter of Divinity', g: 1, r: [-15, 0, 45, 0], a: 40, ev: 0, lv: 79, tier: 'pinnacle' },
  { k: '하나인 우리, 제쉬트', e: 'Xesht, We That Are One', g: 1, r: [15, 15, 15, 0], a: 0, ev: 0, lv: 79, tier: 'pinnacle' },
  { k: '연무 속의 왕', e: 'King in the Mists', g: 1, r: [0, 0, 0, 0], a: 20, ev: 40, lv: 80, tier: 'pinnacle' },
  { k: '쿨레막의 그릇', e: 'Vessel of Kulemak', g: 1, r: [0, 0, 0, 0], a: 50, ev: 0, lv: 79, tier: 'pinnacle' },
  { k: '보닥', e: 'The Bodach', g: 1, r: [0, 0, 0, 0], a: 75, ev: 0, lv: 79, tier: 'pinnacle' },
  { k: '변이', e: 'The Aberration', g: 1, r: [45, 45, 0, 0], a: 50, ev: 0, lv: 79, tier: 'pinnacle' },
  { k: '큰까마귀 협잡꾼', e: 'Raven Trickster', g: 1, r: [0, 0, 0, 0], a: 15, ev: 0, lv: 79, tier: 'pinnacle' },
  // PoB 설정 적: PoB 코드를 불러오면 그 설정값으로 채운다. 기본값은 PoB 기본 적(피나클 보스, ConfigOptions.lua 2071~2107, Data.lua bossStats)
  {
    k: 'PoB 설정 적',
    e: 'PoB enemy settings',
    g: 1,
    r: [50, 50, 50, 0],
    a: 50,
    ev: 24.909090909090907,
    lv: 82,
    pen: [3, 3, 3, 0],
    dt: 0,
    pob: 1,
    tier: 'pinnacle'
  }
];
// 적이 플레이어를 때리는 피해 추정(역방향). PoB ConfigOptions.lua "Is the enemy a Boss?" 드롭다운(None/Boss/Pinnacle/Uber)이
// 개별 보스 스킬 데이터 없이 "레벨 + 등급"만으로 산출하는 범용 placeholder 피해 배율. 실제 보스별 스킬 피해가 아니라 근사치임
const BOSS_DMG_MULT = { none: 0.22727272727272727, boss: 0.9090909090909091, pinnacle: 1.8181818181818181, uber: 2.3529411764705883 };
const BOSS_CHAOS_DIV = { none: 2.5, boss: 2.5, pinnacle: 2.5, uber: 4 }; // 카오스 피해는 물리/원소 placeholder의 1/2.5(우버는 1/4)
const BOSS_PEN = { none: 0, boss: 0, pinnacle: 3, uber: 8 }; // 원소 저항 관통(PoB bossMultipliers.*Pen)
const INEV = 0.5;
// PoB SkillStatMap 3222~3241: 시듦을 거는 스탯
const WSTAT = /^(withered_on_hit_chance_%|apply_x_wither_on_hit|withered_on_hit_for_2_seconds_%_chance|withered_on_chaos_damage_hit_chance_%|withered_on_hit_chance_%_for_every_100%_target_ailment_threshold_dealt_as_chaos_damage|wither_on_hit_chance_rollovercapped)$/;
function makeCalc(D, E) {
  const ELS = ['fire', 'cold', 'lightning'],
    TY = ['physical', 'fire', 'cold', 'lightning', 'chaos'];
  const STRICT = new Set([
    'none',
    'bow',
    'crossbow',
    'spear',
    'quarterstaff',
    'mace',
    'sword',
    'dagger',
    'shape',
    'unarmed',
    'twohand',
    'onehand',
    'dual',
    'shield',
    'parry',
    'focus',
    'minion',
    'companion',
    'totem',
    'trap',
    'hazard',
    'grenade',
    'plant',
    'channel',
    'meta',
    'fissure',
    'slam',
    'projectile',
    'spell',
    'attack',
    'melee',
    'herald',
    'banner',
    'dot',
    'darkness',
    'warcry',
    'detonator',
    'fragment'
  ]);
  // 통과 의례가 주는 아즈메리 혼백 효과 가운데 피해에 관련된 것 (1.0 기준)
  const AZM = {
    wolf: ['10% increased Skill Speed'],
    stag: ['10% increased Skill Speed', 'Gain 20% of Damage as Extra Lightning Damage'],
    serpent: ['Gain 20% of Damage as Extra Chaos Damage', '50% increased Magnitude of Poison you inflict', '30% increased Damage'],
    primate: ['Minions deal 30% increased Damage'],
    owl: ['30% increased Damage', 'Gain 20% of Damage as Extra Cold Damage'],
    cat: ['30% increased Critical Hit Chance', '10% increased Skill Speed'],
    boar: ['Gain 20% of Damage as Extra Physical Damage', '50% increased Magnitude of Bleeding you inflict']
  };
  const memo = new Map();
  const types = t => {
    const f = TY.filter(e => t.includes(e));
    return f.length ? f : /elemental/.test(t) ? ELS : null;
  };
  // 옵션 한 줄 → 계산용 항목. c=조건부
  // 조건부 옵션의 종류. ON에 켜 둔 종류는 기본 DPS에도 넣는다
  // 조건 문구(if, while, against …)가 같은 옵션끼리 한 조건으로 묶는다
  const xkOf = t =>
    'x:' +
    (t.match(/\b(?:if|while|when|against|per|for each|during|recently)\b.*$/i) || [t])[0]
      .toLowerCase()
      .replace(/\(?-?[\d.]+(?:-[\d.]+\))?/g, '#');
  const ON = {},
    CG = t =>
      /used? an? (?:life |mana )?flask|during any flask effect/i.test(t)
        ? 'flk'
        : /active charm|charm is used|used a charm/i.test(t)
          ? 'chm'
          : CG0(t),
    CG0 = t =>
      /unique (enem|target)|rare or unique|rare and unique/i.test(t) &&
      !/stunned|shocked|ignited|chilled|frozen|bleeding|poisoned|recently/i.test(t)
        ? 'boss'
        : /\brage\b/i.test(t)
          ? 'rage'
          : /stunned|heavy stun/i.test(t)
            ? 'hs'
            : /shocked|ignited|chilled|frozen|burning|bleeding|poisoned|ailment|jagged|sundered|broken armour/i.test(t)
              ? 'ail'
              : /critical(?:ly)?.*\brecently|\b(?:if|when|after|on)\b.*critical/i.test(t)
                ? 'crit'
                : /warcry|empower/i.test(t)
                  ? 'cry'
                  : 'etc';
  // PoB 설정(Config) 이름과 옵션 문구 잇기. 설정에서 켠 조건은 기본 DPS에 넣는다
  const CFK = [
    [/chilled an enemy recently/i, 'conditionChilledEnemyRecently'],
    [/ignited an enemy recently/i, 'conditionIgnitedEnemyRecently'],
    [/shocked an enemy recently/i, 'conditionShockedEnemyRecently'],
    [/frozen an enemy recently/i, 'conditionFrozenEnemyRecently'],
    [/dealt a critical hit|critical hits? recently|critically hit.*recently/i, 'conditionCritRecently'],
    [/used a warcry|warcr(y|ies).*recently/i, 'conditionUsedWarcryRecently'],
    [/bleeding/i, 'conditionEnemyBleeding'],
    [/chilled(?! an enemy)/i, 'conditionEnemyChilled'],
    [/ignited(?! an enemy)|burning/i, 'conditionEnemyIgnited'],
    [/shocked(?! an enemy)/i, 'conditionEnemyShocked'],
    [/frozen(?! an enemy)/i, 'conditionEnemyFrozen'],
    [/poisoned/i, 'conditionEnemyPoisoned'],
    [/heavy stunned/i, 'conditionEnemyHeavyStunned'],
    [/broken armour/i, 'conditionEnemyArmourBroken'],
    [/been hit recently/i, 'conditionBeenHitRecently'],
    [/killed.*recently/i, 'conditionKilledRecently'],
    [/while moving/i, 'conditionMoving'],
    [/while leeching/i, 'conditionLeeching'],
    [/on full life/i, 'conditionFullLife'],
    [/blinded/i, 'conditionEnemyBlinded'],
    [/hindered/i, 'conditionEnemyHindered'],
    [/immobilised/i, 'conditionEnemyImmobilised'],
    [/used a flask|during any flask/i, 'conditionUsingFlask'],
    [/used a life flask/i, 'conditionUsedLifeFlaskInPast8Sec'],
    [/used a mana flask/i, 'conditionUsedManaFlaskInPast8Sec'],
    [/active charm/i, 'conditionUsingCharm'],
    [/endurance charge/i, 'useEnduranceCharges'],
    [/frenzy charge/i, 'useFrenzyCharges'],
    [/power charge/i, 'usePowerCharges'],
    [/(affected by|while you have a|planted).*banner/i, 'bannerPlanted']
  ];
  const cfk = t => {
    const L = CFK.filter(z => z[0].test(t));
    return L.length === 1 ? L[0][1] : null;
  };
  // PoB가 읽지 않는 문구(ModCache nil, data.json PX)는 계산에 넣지 않는다
  const PXS = new Set(D.PX || []),
    pxNo = t => PXS.has(String(t).toLowerCase().replace(/[+-]?\d+(?:\.\d+)?/g, '#'));
  const parse = (txt, P) => {
    if (pxNo(txt)) return [];
    const L = parse0(txt, P);
    if (/haven't dealt a critical hit recently/i.test(txt)) for (const m of L) m.nq = 'conditionCritRecently';
    if (L.some(m => m.c)) {
      const hd = txt.match(/while affected by (?:a Herald|(Herald of \w+))$/i);
      if (hd) for (const m of L) m.hd = hd[1] || 'Herald of';
      const g = CG(txt),
        q = cfk(txt),
        per = q && /^use/.test(q) && /\bper\b/i.test(txt) ? 3 : 1;
      for (const m of L) {
        if (m.c && !m.g) m.g = g;
        if (m.c && q) {
          m.q = q;
          m.qn = per;
        }
      }
    }
    return L;
  };
  function parse0(txt, P) {
    if (P.ci) txt = txt.replace(/ (when|while) on Full Life$/i, '');
    if (/^(bonded|overgrown totems|first trap|second trap|third trap|red|green|blue): /i.test(txt)) return [];
    if (/^storm and plant spells: /i.test(txt)) {
      if (!P.g || !P.g.st.some(z => /^(Storm|Plant)$/i.test(z))) return [];
      txt = txt.slice(24);
    }
    let c0 = 0,
      t = txt.toLowerCase().replace(/\((-?[\d.]+)-([\d.]+)\)/g, (m, a, b) => String((+a + +b) / 2));
    const out = [];
    // 맹공: 공격과 시전 속도 20% 증가. 여러 곳에서 얻어도 한 번만 센다
    if (!P.minion && /^(?:you )?(?:gain|have) onslaught|^grants onslaught during|^[\d.]+% chance to gain onslaught/.test(t))
      return [{ k: 'ons', v: 1, c: 1 }];
    if (P.minion) {
      if (P.g && P.g.st.includes('Companion')) t = t.replace(/\bcompanions? (have|has|deals?|gains?) /, 'minions deal ');
      t = t.replace(/^allies in your presence (have|deal|gain) /, 'minions deal '); // 셉터의 오라 옵션
      if (!/minion/.test(t)) return out;
      t = t.replace(/minions (have|deal|gain) /, '');
    } else if (/^enemies in your presence have no elemental resistances$/.test(t)) {
      out.push({ k: 'nores', v: 1, c: P.k.melee ? 0 : 1 });
      return out;
    } else if (/^enemies you curse /.test(t)) {
      // 저주 걸린 적 (PoB ModParser 'enemies you curse'): 저주를 걸 때만 붙는다
      let q = t.match(/^enemies you curse have (-?[\d.]+)% to (\w+) resistance$/);
      if (q) return [{ k: 'crs', v: -q[1], t: types(q[2]) || [q[2]], c: 1, g: 'curse', ec: 1 }];
      q = t.match(/^enemies you curse take ([\d.]+)% (increased|reduced) damage$/);
      if (q) return [{ k: 'etk', v: q[2] === 'reduced' ? -q[1] : +q[1], c: 1, g: 'curse', ec: 1 }];
      return out;
    } else if (
      /^(minions|companions|allies in your presence|enemies|totems|herald skills|triggered|banner)/.test(t) &&
      !(P.k.totem && /^totems/.test(t))
    ) {
      const m = t.match(/enemies in your presence have -(\d+)% to (fire|cold|lightning)/);
      if (m) out.push({ k: 'pen', t: [m[2]], v: +m[1] });
      return out;
    }
    {
      let m;
      if (
        (m = t.match(
          /^([\d.]+)% (?:surpassing )?chance for .*slams?.* to cause an aftershock|^slams have ([\d.]+)% chance to cause an additional aftershock/
        ))
      ) {
        if (P.k.slam && !/empowered/.test(t) && !(/mace/.test(t) && !P.k.mace) && !(/shapeshift/.test(t) && !P.k.shape))
          out.push({ k: 'aft', v: +(m[1] || m[2]), c: 0 });
        return out;
      }
      if ((m = t.match(/^(hazards|traps) have ([\d.]+)% surpassing chance to rearm$/))) {
        if (P.g.st.includes(m[1] === 'traps' ? 'ThrowsTrap' : 'Hazard')) out.push({ k: 'rearm', v: +m[2], c: 0 });
        return out;
      }
      if (/^slam skills you use yourself cause an additional aftershock/.test(t)) {
        if (P.k.slam) out.push({ k: 'aft', v: 100, c: 0 });
        return out;
      }
      if (/^every second slam skill you use/.test(t)) {
        if (P.k.slam && !(/shapeshift/.test(t) && !P.k.shape)) out.push({ k: 'bup', v: 50, c: 0 });
        return out;
      }
      if ((m = t.match(/^ancestrally boosted attacks deal ([\d.]+)% increased damage/))) {
        if (P.k.slam && P.k.attack) out.push({ k: 'binc', v: +m[1], c: 0 });
        return out;
      }
      // PoB ModParser 2841: EmpoweredIncrease. 함성·선조의 강화 유지율만큼 공격 피해 증가로 들어간다
      if ((m = t.match(/^empowered attacks deal ([\d.]+)% increased damage$/))) {
        if (P.k.attack && !P.minion) out.push({ k: 'einc', v: +m[1], c: 0 });
        return out;
      }
    }
    if (/^(skills used|spells cast|attacks used) by totems have/.test(t)) {
      const q = t.match(/^(skills|spells|attacks) \w+ by totems have ([\d.]+)% (increased|more) (?:skill|cast|attack) speed$/);
      if (!q || !P.k.totem || (q[1] === 'spells' && !P.k.spell) || (q[1] === 'attacks' && !P.k.attack)) return [];
      return [{ k: q[3] === 'more' ? 'spdm' : 'spd', v: +q[2], c: 0 }];
    }
    if (P.k.totem) t = t.replace(/ while you have a totem$/, '');
    if (/^inevitable (attack )?critical hits$/.test(t)) return /attack/.test(t) && !P.k.attack ? [] : [{ k: 'inev', v: 1, c: 0 }];
    if (/^invocated spells/.test(t)) return [];
    if (/spells that cost life/.test(t) && P.g && P.g.gr) return []; // 장비가 주는 스킬은 마나를 안 써서 생명력으로 바뀔 소모도 없다
    {
      const q = t.match(/^([\d.]+)% (increased|reduced) projectile speed$/);
      if (q) return [{ k: 'psp', v: q[2] === 'reduced' ? -q[1] : +q[1], c: 0, nf: 'p' }];
      if (/^increases and reductions to projectile speed also apply to damage/.test(t) && !(/with bows/.test(t) && !P.k.bow))
        return [{ k: 'ps2d', v: 1, c: 0, nf: 'p' }];
    }
    if (/^boosted skills deal/.test(t)) c0 = 1;
    {
      const q = t.match(/^(?:you )?(?:can )?deal no (?:non-(\w+) damage|damage except (\w+))|^all damage is (\w+)/);
      if (q) {
        const e = q[1] || q[2];
        if (TY.includes(e)) return [{ k: 'zero', v: 1, t: TY.filter(z => z !== e), c: 0 }];
      }
    }
    if (/^deal no elemental damage$/.test(t)) return [{ k: 'zero', v: 1, t: ELS, c: 0 }];
    if (/^cannot load or fire ammunition$/.test(t)) return D.BC[P.g.n] ? [{ k: 'zero', v: 1, t: TY, c: 0 }] : [];
    if (/^cannot use projectile attacks$/.test(t)) return P.k.projectile && P.k.attack ? [{ k: 'zero', v: 1, t: TY, c: 0 }] : [];
    {
      const q = t.match(/^spells have \+([\d.]+) seconds to total cast time$/);
      if (q) return P.k.spell ? [{ k: 'tct', v: +q[1], c: 0 }] : [];
    }
    {
      const q = t.match(/^targets can be affected by \+?(\d+) of your poisons at the same time$/);
      if (q) return [{ k: 'pst', v: +q[1], c: 0 }];
    }
    {
      const q = t.match(
        /^(?:([\d.]+)% chance for )?(?:(physical|lightning|cold|fire|chaos|spell) )?damage with hits (?:to be|is) lucky( against heavy stunned enemies)?$/
      );
      if (q)
        return q[2] === 'spell' && !P.k.spell
          ? []
          : [{ k: 'lky', v: +(q[1] || 100), t: q[2] && q[2] !== 'spell' ? [q[2]] : null, c: q[3] ? 1 : 0, ...(q[3] ? { g: 'hs' } : {}) }];
    }
    {
      const q = t.match(/^gain ([\d.]+)% of damage as extra damage of a random element$/);
      if (q) return ELS.map(e => ({ k: 'gain', v: q[1] / 3, t: [e], f: null, c: 0 }));
    }
    {
      const q = t.match(/^([\d.]+)% more maximum (\w+) damage$/);
      if (q && TY.includes(q[2])) return [{ k: 'mx', v: +q[1], t: [q[2]], c: 0 }];
    }
    if (/^you deal no damage over time$/.test(t)) return [{ k: 'nodot', v: 1, c: 0 }]; // PoB DealNoDamageOverTime
    {
      let q;
      // 시듦 (PoB CalcPerform 2862, 929~941)
      q = t.match(/^([\d.]+)% (increased|reduced) (?:withered magnitude|effect of withered)$/);
      if (q) return [{ k: 'wie', v: q[2] === 'reduced' ? -q[1] : +q[1], c: 0 }];
      if (/inflicts? withered|are withered|withered on hit/.test(t)) return [{ k: 'canw', v: 1, c: 0 }];
      if (/^withered you inflict also increases chaos hit damage taken$/.test(t)) out.push({ k: 'wch', v: 1, c: 0 });
    }
    // 컬링 스트라이크 (PoB ModParser 5650~5659)
    if (/^(you have )?culling strike$/.test(t) || (/^(culling strike with melee weapons|melee weapon attacks have culling strike)$/.test(t) && P.k.melee && P.k.attack))
      return [{ k: 'cull', v: 1, c: 0 }];
    if (/^(your )?critical (hits|strikes) have culling strike$/.test(t)) return /strikes/.test(t) && !P.k.strike ? [] : [{ k: 'ccull', v: 1, c: 0 }];
    {
      const q = t.match(/^([\d.]+)% (increased|reduced) culling strike threshold$/);
      if (q) return [{ k: 'culli', v: q[2] === 'reduced' ? -q[1] : +q[1], c: 0 }];
    }
    if (/^(you have )?no critical damage bonus|critical hits deal no|have no critical damage bonus$/.test(t) && !/against you|enem/.test(t))
      return [{ k: 'cdm', v: -100, c: 0 }];
    if (/\brage\b/.test(t) && !P.minion) {
      let m;
      if ((m = t.match(/^([+-]?[\d.]+) (?:to )?maximum rage( while shapeshifted| while wielding an axe)?$/))) {
        if (!(m[2] && /shape/.test(m[2]) && !P.k.shape) && !(m[2] && /axe/.test(m[2]))) out.push({ k: 'rmax', v: +m[1], c: 0 });
        return out;
      }
      if (/^100% more maximum rage$/.test(t)) return [{ k: 'rmaxm', v: 100, c: 0 }];
      if (/^no rage effect$/.test(t)) return [{ k: 'reffm', v: -100, c: 0 }];
      if ((m = t.match(/^([\d.]+)% less effects of rage$/))) return [{ k: 'reffm', v: -m[1], c: 0 }];
      if (
        /^(gain [\d.]+ rage (on|when your|per second)|regenerate [\d.]+%? .*rage per second)/.test(t) &&
        !/axe/.test(t) &&
        !(/melee/.test(t) && !P.k.melee)
      )
        return [{ k: 'rsrc', v: 1, c: 1, g: 'rage' }];
      if ((m = t.match(/^every (?:(\d+|five) )?rage also grants (?:you )?(.*)$/)))
        return parse0(m[2], P).map(q => ({ ...q, c: 1, g: 'rage', rp: m[1] === 'five' ? 5 : +m[1] || 1 }));
    }
    {
      const q = t.match(/^hits have (\d+)% chance to treat enemy monster elemental resistance values as inverted$/);
      if (q) {
        out.push({ k: 'inv', v: +q[1], c: 0 });
        return out;
      }
    }
    if (/thorns|damage taken|against you|\bon you\b|you take|taken from|prevented|recouped/.test(t)) return out;
    let c = c0
      ? 1
      : /while (you are |you're )?not on low (mana|life)|for each type of ammunition fired|haven't dealt a critical hit recently|on targets within 2 metres$|when you reload a crossbow to be immediate/.test(t)
        ? 0
        : /\brecently\b|\bif you|\bwhile\b|\bagainst\b|\bwhen\b|past \d|\bvs\b|opening blow|ambush|consum|further than|within \d|after \d|up to|\bper\b|for each|affected by|targets with/.test(
              t
            )
          ? 1
          : 0;
    const nf = P.minion
        ? ''
        : [
            ['a', /\barea damage\b/],
            ['p', /projectile damage|damage with projectiles/],
            ['m', /\bmelee\b(?! weapons)/] // "양손 근접 무기"는 무기 조건이라 근접이 아닌 부분(투사체)에도 붙는다
          ]
            .filter(z => z[1].test(t))
            .map(z => z[0])
            .join(''),
      pf = P.pf || (P.pf = P.g.c && P.g.c.p ? P.g.c.p.map(z => z.fl || '').join('') : '');
    for (const [re, key] of E.GATES)
      if (
        STRICT.has(key) &&
        re.test(t) &&
        !P.k[key] &&
        !(/^(attack|spell)$/.test(key) && /attack and cast speed/.test(t)) &&
        !(key === 'herald' && /while affected by (a )?herald/.test(t)) &&
        !/to level of all/.test(t) &&
        !((key === 'projectile' && pf.includes('p')) || (key === 'melee' && pf.includes('m'))) &&
        !(P.minion && /attack|spell|melee|projectile|area/.test(key))
      )
        return out;
    if (P.lowL) t = t.replace(/ (while|when) on low life$/, ''); // PoB: 생명력 예약으로 낮은 생명력이면 켜짐
    if (/while (surrounded|sprinting|on low life)|(?<!not )on low life|ambush/.test(t)) return out;
    const ns = /\bspell damage\b|damage with spells/.test(t) ? 1 : 0,
      add = (k, v, x = {}) =>
        out.push(nf || ns ? { k, v, c, ...(nf ? { nf } : {}), ...(ns && /^(inc|more)$/.test(k) ? { ns } : {}), ...x } : { k, v, c, ...x });
    let m;
    // 무기에 붙은 관통. 그 무기로 하는 공격에만 붙는다
    if ((m = t.match(/^(?:hits|attacks) with this weapon penetrate (infinite|[\d.]+%) (\w+) resistances?(?: (?:of|against) .*)?$/))) {
      if (P.k.attack && !P.minion) out.push({ k: 'pen', v: m[1] === 'infinite' ? 200 : parseFloat(m[1]), t: types(m[2]) || ELS, c: / (of|against) /.test(t) ? 1 : 0 });
      return out;
    }
    if ((m = t.match(/^(attacks with this weapon )?gain ([\d.]+)% of (physical )?damage as extra damage of (all elements|each element|a random element)( while shapeshifted)?$/))) {
      if ((!m[1] || (P.k.attack && !P.minion)) && (!m[5] || P.k.shape))
        for (const e of ELS) out.push({ k: 'gain', v: /random/.test(m[4]) ? m[2] / 3 : +m[2], t: [e], f: m[3] ? 'physical' : null, c: 0 });
      return out;
    }
    if ((m = t.match(/^([\d.]+)% less (\w+ )?damage$/))) {
      add('more', -m[1], { t: types(m[2] || '') });
      return out;
    }
    if (P.minion && (m = t.match(/^([\d.]+) to ([\d.]+) (?:added |additional )attack (\w+) damage$/)))
      add('flat', (+m[1] + +m[2]) / 2, { t: [m[3]] });
    else if ((m = t.match(/adds ([\d.]+) to ([\d.]+) (\w+) damage/))) add('flat', (+m[1] + +m[2]) / 2, { t: [m[3]], lo: +m[1], hi: +m[2] });
    // 전직 노드(카루이 유물): 생명력 비용의 N%만큼 공격에 추가 물리 피해. PoB PercentStat LifeCost, 내림
    else if ((m = t.match(/^attacks gain added physical damage equal to ([\d.]+)% of their life cost$/))) {
      if (P.k.attack && !P.minion) add('flatLC', +m[1], { t: ['physical'] });
    }
    else if ((m = t.match(/^([\d.]+)% of damage converted to (\w+) damage$/))) {
      for (const f of TY) if (f !== m[2]) add('conv', +m[1], { t: [m[2]], f });
    } else if ((m = t.match(/^fire spells convert ([\d.]+)% of fire damage to chaos damage$/))) {
      if (P.k.spell && P.g.st.includes('Fire')) add('conv', +m[1], { t: ['chaos'], f: 'fire' });
    } else if ((m = t.match(/([\d.]+)% of (\w+) damage (?:is )?converted to (\w+)/))) {
      if (TY.includes(m[2]) || m[2] === 'elemental') add('conv', +m[1], { t: [m[3]], f: m[2] });
    } else if ((m = t.match(/gain (?:additional )?([\d.]+)% of (\w+ )?damage as extra (\w+)/))) {
      const f = TY.includes((m[2] || '').trim()) || (m[2] || '').trim() === 'elemental' ? m[2].trim() : null,
        e = m[3] === 'a' ? (P.mainEl === 'physical' || P.mainEl === 'chaos' ? 'fire' : P.mainEl) : m[3];
      if (TY.includes(e)) add('gain', +m[1], { t: [e], f });
    } else if ((m = t.match(/^(?:fragment )?skills fire (an?|\d+|two) additional projectiles?(?: if .*)?$/)))
      add('proj', m[1] === 'two' ? 2 : /^an?$/.test(m[1]) ? 1 : +m[1]);
    else if ((m = t.match(/penetrates ([\d.]+)%/))) add('pen', +m[1], { t: types(t.replace('penetrat', '')) || ELS });
    else if ((m = t.match(/\+([\d.]+) to level of all (.*)skill(?:s| gems)/))) {
      const q = m[2],
        g = P.g.g.toLowerCase();
      const need = q.split(/[ ,]+/).filter(z => z && z !== 'and' && z !== 'gem' && z !== 'corrupted');
      const rq = t.match(/with an? (strength|dexterity|intelligence)/);
      if (
        rq
          ? P.g.r[['strength', 'dexterity', 'intelligence'].indexOf(rq[1])] > 0
          : need.every(z =>
              z === 'spell' ? P.k.spell : z === 'minion' ? P.minion : z === 'attack' ? P.k.attack : g.includes(z) || (!TY.includes(z) && P.k[z])
            ) || q.trim() === P.g.n.toLowerCase()
      )
        add('lvl', +m[1], { nf: undefined });
    } else if ((m = t.match(/^([\d.]+)% (increased|reduced) (flammability magnitude|chance to ignite)$/)))
      add('flam', m[2] === 'reduced' ? -m[1] : +m[1]);
    else if (
      (m = t.match(
        /^(damaging ailments|ignites?|bleeding|poisons?)(?: you inflict)?(?: on \w+ targets)? deals? damage ([\d.]+)% faster(?: per .*)?$/
      ))
    ) {
      if (/ on \w+ targets/.test(t)) c = 1;
      add('fast', +m[2], { a: /^ign/.test(m[1]) ? 'ignite' : /^poi/.test(m[1]) ? 'poison' : m[1] === 'bleeding' ? 'bleed' : 'all' });
    } else if ((m = t.match(/^([\d.]+)% increased decay inflicted$/))) add('dcy', +m[1]);
    else if ((m = t.match(/^([\d.]+)% (increased|reduced) chance to shock$/))) add('shc', m[2] === 'reduced' ? -m[1] : +m[1]);
    else if ((m = t.match(/^([\d.]+)% (increased|reduced) shock duration$/))) add('adur', m[2] === 'reduced' ? -m[1] : +m[1], { a: 'shock' });
    else if (/^flammability magnitude is doubled$/.test(t)) add('flamm', 100);
    else if (
      /duration/.test(t) &&
      (m = t.match(
        /^([\d.]+)% (increased|reduced|more|less) (?:duration of )?(ignite, shock and chill|damaging ailments?|ailments|ignite|bleeding|poisons?)(?: duration)?(?: you inflict)?(?: on enemies)?(?: against .*)?$/
      ))
    ) {
      const v = /reduced|less/.test(m[2]) ? -m[1] : +m[1];
      add(/more|less/.test(m[2]) ? 'adum' : 'adur', v, {
        a: /^ignite/.test(m[3]) ? 'ignite' : /^poison/.test(m[3]) ? 'poison' : m[3] === 'bleeding' ? 'bleed' : 'all'
      });
    } else if ((m = t.match(/^([\d.]+)% (increased|reduced) (?:crossbow )?reload speed$/))) {
      if (P.weapon === 'crossbow') add('rls', m[2] === 'reduced' ? -m[1] : +m[1]);
    } else if ((m = t.match(/^([\d.]+)% chance when you reload a crossbow to be immediate$/))) {
      if (P.weapon === 'crossbow') add('irl', +m[1]);
    } else if (
      (m =
        t.match(/([\d.]+)% (increased|reduced) (?:magnitude of |effect of )(.*)/) ||
        t.match(/^([\d.]+)% (increased|reduced) (ignite|bleeding|poison) magnitude$/))
    ) {
      const v = m[2] === 'reduced' ? -m[1] : +m[1];
      for (const a of ['poison', 'bleeding', 'ignite'])
        if (m[3].includes(a) || /^(damaging )?ailments/.test(m[3])) add('mag', v, { a: a === 'bleeding' ? 'bleed' : a });
      // 감전 강도. 치명타로 건 감전만 해당하면 따로 센다. 화면 DPS에는 안 들어가고 추천 점수(shocked)에서만 쓴다
      if (/^shock\b|^(non-damaging |elemental )?ailments/.test(m[3]) && !/on you/.test(m[3])) add(/with critical hits/.test(m[3]) ? 'shmc' : 'shm', v);
    } else if ((m = t.match(/^your critical damage bonus is ([\d.]+)%$/))) out.push({ k: 'cdset', v: +m[1], c: 0 }); // PoB CritMultiplier OVERRIDE
    else if ((m = t.match(/^base critical hit chance for attacks with weapons is ([\d.]+)%$/))) {
      if (P.k.attack && !P.minion) out.push({ k: 'ccw', v: +m[1], c: 0 }); // PoB WeaponBaseCritChance OVERRIDE
    } else if (/^always hits$/.test(t)) {
      if (P.k.attack && !P.minion) out.push({ k: 'hit', v: 1 });
    } else if ((m = t.match(/^-([\d.]+) to accuracy rating$/))) add('acc', -m[1]);
    else if ((m = t.match(/\+?([\d.]+)% to critical hit chance/))) add('ccb', +m[1]);
    else if ((m = t.match(/\+([\d.]+)% to critical damage bonus/))) add('cdb', +m[1]);
    else if (/critical/.test(t) && (m = t.match(/([\d.]+)% (increased|reduced) (.*)/))) {
      const v = m[2] === 'reduced' ? -m[1] : +m[1];
      if (/^(attack |cast |skill |attack and cast )speed if /.test(m[3])) {
        if (/skill/.test(m[3]) || (/attack/.test(m[3]) && P.k.attack) || (/cast/.test(m[3]) && P.k.spell)) add('spd', v);
      } else if (/critical (\w+ )?damage bonus/.test(m[3])) add('cd', v);
      else if (/critical hit chance/.test(m[3])) add('cc', v);
      else if (/damage/.test(m[3]) && !/magnitude/.test(m[3])) add('inc', v, { t: types(m[3]) });
    } else if ((m = t.match(/([\d.]+)% (increased|reduced) (.*?)(speed)/))) {
      const v = m[2] === 'reduced' ? -m[1] : +m[1],
        w = m[3];
      if (/movement|projectile|warcry|reload|recharge/.test(w)) return out;
      const f = types(t.slice(t.indexOf('speed')));
      if (f && !f.some(e => [...P.g.st, ...String(P.g.g).split(', ')].some(z => z.toLowerCase() === e) || (P.el[e] || 0) >= 0.45))
        return out;
      if (/skill /.test(w) || (/attack/.test(w) && (P.k.attack || P.minion)) || (/cast/.test(w) && P.k.spell)) add('spd', v);
    } else if ((m = t.match(/^([\d.]+)% (more|less) (maximum|minimum) physical attack damage$/))) {
      if (P.k.attack) add('mm', (m[2] === 'less' ? -1 : 1) * m[1], { t: [m[3]] });
    } else if ((m = t.match(/([\d.]+)% more (.*)damage/))) add('more', +m[1], { t: types(m[2]) });
    else if (
      (m = t.match(/([\d.]+)% (increased|reduced) (.*?)damage(?! bonus)/)) &&
      !/buildup|chance|duration|threshold|magnitude|area of effect|radius|speed/.test(m[3])
    )
      add('inc', m[2] === 'reduced' ? -m[1] : +m[1], { t: types(m[3]) });
    else if ((m = t.match(/([\d.]+)% (increased|reduced) cooldown recovery/))) add('cdr', m[2] === 'reduced' ? -m[1] : +m[1]);
    else if ((m = t.match(/([\d.]+)% chance to poison/))) add('chp', +m[1]);
    else if ((m = t.match(/([\d.]+)% chance to inflict bleeding/))) add('chb', +m[1]);
    else if ((m = t.match(/\+([\d.]+) to accuracy/))) add('acc', +m[1]);
    else if ((m = t.match(/([\d.]+)% (increased|reduced) accuracy/))) add('acci', m[2] === 'reduced' ? -m[1] : +m[1]);
    else if (/accuracy rating is doubled/.test(t)) out.push({ k: 'hit', v: 1 });
    return out;
  }
  // 포위: PoB처럼 포위로 보는 적 수가 1명 이하로 줄었거나 설정에서 켰으면 '포위당한 동안' 옵션을 늘 넣는다
  const P1 = (txt, P) => {
    const m = P._m || (P._m = new Map()),
      t = P.sur ? txt.replace(/ while surrounded$/i, '') : txt;
    let r = m.get(t);
    if (!r) m.set(t, (r = parse(t, P)));
    return r;
  };
  const surOf = (r, o, nodes) => {
    let n = 5;
    for (const l of txt(r, o, nodes, r.E, o.uni)) {
      const q = l.match(/^Require (?:(\d+)|\((\d+)-(\d+)\)) fewer enemies to be Surrounded$/i);
      if (q) n -= q[1] ? +q[1] : (+q[2] + +q[3]) / 2;
    }
    return n <= 1 || !!r.IM?.cfg?.conditionSurrounded;
  };
  function supMods(s, P, nO = -1) {
    // nO: 같은 스킬에 꽂은 다른 보조 젬 수
    const o = [],
      G = (e, v, c) => {
        if (P.k.attack || !/attack/.test(e[1] || '')) o.push({ k: 'gain', v, t: [e[0]], f: null, c });
      };
    for (const [x, v] of s.s) {
      // 문구만으로 못 읽는 젬: PoB SkillStatMap과 같은 방식
      if (/^(cannot_inflict_elemental_ailments|never_ignite|active_skill_never_freeze_shock_ignite)$/.test(x))
        o.push({ k: 'noig', v: 1, c: 0 });
      else if (x === 'cannot_cause_bleeding') o.push({ k: 'nobl', v: 1, c: 0 });
      else if (x === 'slam_aftershock_chance_%' && P.k.slam) o.push({ k: 'aft', v, c: 0 });
      else if (x === 'ancestral_slam_interval_duration' && P.k.slam) o.push({ k: 'bcd', v: v / 1000, c: 0 });
      else if (x === 'double_ancestral_boost_effect') o.push({ k: 'beff', v: 1, c: 0 });
      else if (x === 'support_charged_shots_%_damage_to_gain_as_lightning') G(['lightning'], v / 3, 0);
      else if (/innervate_buff_grant|thrill_of_the_kill_buff_grant/.test(x)) G(['lightning', 'attack'], v, 1);
      else if (/ice_bite_buff_grant/.test(x)) G(['cold', 'attack'], v, 1);
      else if (/blazing_crits_gain/.test(x)) G(['fire', 'attack'], v, 1);
      else if (/static_charge_%_damage_gained_as_lightning/.test(x)) G(['lightning', 'attack'], v * 4, 1);
      else if (x === 'feeding_frenzy_minion_damage_+%_final' && P.minion) o.push({ k: 'more', v, t: null, c: 0 });
      else if (
        (/retreating_assault_projectile_damage/.test(x) && P.k.projectile) ||
        (/advancing_assault_melee_damage/.test(x) && P.k.melee)
      )
        o.push({ k: 'more', v, t: null, c: 1 });
      else if (/culmination_damage_\+%_final_per_combo/.test(x)) o.push({ k: 'more', v: v * 10, t: null, c: 1 });
      else if (x === 'gain_x_rage_on_melee_hit' && P.k.attack) o.push({ k: 'rsrc', v: 1, c: 1, g: 'rage' });
      else if (x === 'support_rage_attack_speed_+%_while_not_at_maximum_rage' && P.k.attack) o.push({ k: 'spd', v, c: 0 });
      // 조건부 효과: 켜진 상태를 "조건 충족 시"에 넣는다. PoB도 같은 stat을 DPS로 읽는다
      else if (
        (/^support_minion_pact_damage_|^support_executioner_damage_vs_enemies_on_low_life/.test(x) && !P.minion) ||
        (x === 'grenade_hit_damage_+%_final_per_500_ms_stopped_cap' && P.g.st.includes('Grenade'))
      )
        o.push({ k: 'more', v, t: null, c: 1 });
      else if (x === 'support_melee_damage_+%_final_vs_higher_percent_life_target' && P.k.melee)
        o.push({ k: 'more', v: -20, t: null, c: 0 }, { k: 'more', v: ((1 + v / 100) / 0.8 - 1) * 100, t: null, c: 1 }); // 격돌: 내 생명력 비율이 더 높으면 감폭
      else if (x === 'support_cast_speed_+%_per_num_unique_spells_cast_in_last_8_seconds' && P.k.spell)
        o.push({ k: 'spd', v: v * 2, c: 1 });
      else if (
        /^totem_skill_(attack|cast)_speed_\+%$/.test(x) &&
        P.g.st.includes('SummonsTotem') &&
        (/attack/.test(x) ? P.k.attack : P.k.spell)
      )
        o.push({ k: 'spd', v, c: 0 });
      else if (
        /^support_swift_affliction_non_ailment_damage_over_time|^support_chaotic_assassination_damage_over_time|^support_drained_ailment_damage_over_time/.test(
          x
        )
      )
        o.push({ k: 'dotm', v, c: 1 });
      else if (x === 'gain_%_damage_as_lighting_per_mana_flask_charge_consumed');
      // 암브로시아: PoB는 소모한 충전 수(ManaFlaskChargeConsumed)를 정하지 않아 계산하지 않음
      else if (x === 'gain_%_of_damage_as_physical_per_20_life_cost_up_to_40_%') o.push({ k: 'gainLC', v, t: ['physical'], f: null, c: 0 });
      else if (x === 'critical_strike_chance_+%_per_5_rage') o.push({ k: 'cc', v: v * 3, c: 1, g: 'rage' });
      else if (
        /^supported_active_skill_gem_level_\+_if_(no|one|two)_other/.test(x) &&
        nO === { no: 0, one: 1, two: 2 }[x.match(/_if_(no|one|two)/)[1]]
      )
        o.push({ k: 'lvl', v });
    }
    for (const [x, v] of s.s) {
      if (
        /forked_projectile_damage|after_chaining|culmination|retreating|advancing|feeding_frenzy|minion_pact|executioner|percent_life_target|unique_spells|totem_skill_|swift_affliction_non|chaotic_assassination_damage|drained_ailment|per_500_ms/.test(
          x
        )
      )
        continue;
      if (/^(base_)?deal_no_(elemental|chaos|physical|fire|cold|lightning)_damage$|^base_deal_no_chaos_damage$/.test(x)) {
        const q = x.match(/no_(\w+)_damage/)[1];
        o.push({ k: 'zero', v: 1, t: q === 'elemental' ? ELS : [q], c: 0 });
        continue;
      }
      if (!v) {
        if (/cannot_crit/.test(x)) o.push({ k: 'nocrit' });
        continue;
      }
      const c = /_if_|_when_|_vs_|_while_|against|_per_|consume|recent|enraged|perfect|distance|matching|momentum|after|unique_spells/.test(
        x
      )
        ? 1
        : 0;
      let m;
      if (/heft_maximum_physical/.test(x)) {
        o.push({ k: 'mx', v, t: ['physical'], c: 0 });
        continue;
      }
      if (/close_combat_attack_damage/.test(x)) {
        if (P.k.attack)
          o.push({ k: 'more', v: v * 0.6, t: null, c: 0 }, { k: 'more', v: ((1 + v / 100) / (1 + v * 0.006) - 1) * 100, t: null, c: 1 });
        continue;
      }
      // 지시 스킬에만 붙는 피해: 소환수의 평소 공격에는 안 들어간다
      if (x === 'support_command_skill_damage_+%_final') continue;
      if (
        /_final/.test(x) &&
        /damage/.test(x) &&
        !/_speed_\+%_final|critical_strike_chance/.test(x) &&
        !/pin_|stun|freeze_mult|taken|_life_|per_combo|per_stage|cap$|retreating|advancing|splinter|aftershock|echo|used_by|repeat_use|spectral|ailment_|effect/.test(
          x
        )
      ) {
        let t = /cold_and_lightning/.test(x)
          ? ['cold', 'lightning']
          : /fire_and_lightning/.test(x)
            ? ['fire', 'lightning']
            : /cold_and_fire|fire_and_cold/.test(x)
              ? ['cold', 'fire']
              : /elemental/.test(x)
                ? ELS
                : /chaos/.test(x)
                  ? ['chaos']
                  : /physical/.test(x)
                    ? ['physical']
                    : null;
        if (/damage_over_time/.test(x)) {
          o.push({ k: 'dotm', v, c });
          continue;
        }
        if (
          (/projectile/.test(x) && !P.k.projectile && !(P.g.c && P.g.c.p.some(z => /p/.test(z.fl || '')))) ||
          (/area/.test(x) && !P.k.area && !(P.g.c && P.g.c.p.some(z => /a/.test(z.fl || '')))) ||
          (/minion/.test(x) && !P.minion) ||
          (/melee/.test(x) && !P.k.melee)
        )
          continue;
        if (c && v < 0) continue;
        o.push({
          k: 'more',
          v: /_per_/.test(x) ? v * 3 : v,
          t,
          c,
          ...(/enraged|_rage/.test(x) ? { q: 'multiplierRage' } : {}),
          ...(/area|concentrat/.test(x) && !P.minion
            ? { nf: 'a' }
            : /projectile/.test(x) && !P.minion
              ? { nf: 'p' }
              : /melee/.test(x) && !P.minion
                ? { nf: 'm' }
                : {})
        });
      } else if ((m = x.match(/(poison|bleed\w*|ignite)_effect_\+%_final/)))
        o.push({ k: 'magm', a: m[1].slice(0, 5) === 'bleed' ? 'bleed' : m[1], v, c });
      else if (/speed_?\+%_final/.test(x) && /attack|cast|skill/.test(x) && !/cooldown|projectile/.test(x)) o.push({ k: 'spdm', v, c });
      else if (/^(base_)?(attack|cast|skill)_speed_\+%$/.test(x)) {
        if (/cast/.test(x) ? P.k.spell : /attack/.test(x) ? P.k.attack || P.minion : 1) o.push({ k: 'spd', v, c });
      } else if ((m = x.match(/^non_skill_base_(all|fire|cold|lightning|physical)_damage_%_to_gain_as_(\w+?)(_with_attacks.*)?$/))) {
        if (TY.includes(m[2])) o.push({ k: 'gain', v, t: [m[2]], f: m[1] === 'all' ? null : m[1], c: m[3] ? 1 : c });
      } else if (/critical_strike_chance_\+%_final/.test(x)) o.push({ k: 'ccm', v, c });
      else if (/critical_strike_chance_\+%$/.test(x)) o.push({ k: 'cc', v, c });
      else if (x === 'base_critical_strike_multiplier_+') o.push({ k: 'cd', v, c });
      else if (/critical_strike_multiplier_\+%_final$/.test(x) && !/inevit/.test(x)) o.push({ k: 'cdm', v, c });
      else if (/inevitable_criticals_critical_strike_chance_\+%_cap/.test(x)) o.push({ k: 'cc', v: v / 2, c: 1 });
      else if ((m = x.match(/penetrate_(\w+?)_resist/))) o.push({ k: 'pen', v, t: m[1] === 'elemental' ? ELS : [m[1]], c });
      else if ((m = x.match(/^supported_(\w+)_skill_gem_level_\+$/))) {
        if (m[1] === 'active' || P.k[m[1]] || m[1] === P.mainEl) o.push({ k: 'lvl', v });
      } else if (/chance_to_poison/.test(x)) o.push({ k: 'chp', v });
      else if (/chance_to_inflict_bleeding/.test(x)) o.push({ k: 'chb', v });
      else if (/additional_poison_stacks/.test(x)) o.push({ k: 'pst', v });
      else if (/^base_cooldown_speed_\+%$/.test(x)) o.push({ k: 'cdr', v });
      else if (/^base_cooldown_speed_\+%_final/.test(x)) o.push({ k: 'cdrm', v });
    }
    return o;
  }
  // 저주·표식·봉헌 젬의 레벨별 수치(PoB 스킬 자료). 버프 배율은 PoB ScaleAddList처럼 소수 둘째 자리 반올림 후 버림
  const CLv = (n, k, l) => D.CL?.[n]?.[k]?.[Math.min(D.CL[n][k].length, Math.max(1, l)) - 1],
    bScl = (v, e) => Math.trunc(Math.round(v * e * 100) / 100);
  const BL = (r, z) => (z.glv || Math.max(1, GL.filter(x => x <= r.o.lv).length)) + (z._lb || 0),
    bt = (k, l) => D.BT[k][Math.min(l, D.BT[k].length) - 1];
  const gb20 = (n, k, d) => D.GB?.[n]?.[k]?.[19] ?? d;
  const BUFF = {
    'War Banner': P =>
      P.k.attack && !P.minion
        ? [
            { k: 'more', v: 25, c: 1, g: 'ban' },
            { k: 'spd', v: 25, c: 1, g: 'ban' },
            { k: 'acci', v: 50, c: 1, g: 'ban' }
          ]
        : [],
    Berserk: (P, r, M, b, z) => [
      { k: 'reff', v: bt('rage', BL(r, z)) + qAt(z.g, 'skill_base_rage_effect_+%_to_apply', qOf(r, z.g)), c: 0 }
    ],
    'Eternal Rage': () => [{ k: 'rsrc', v: 1, c: 1, g: 'rage' }],
    // 장비·전직이 주는 스킬 (PoB SkillStatMap, 수치는 D.GB)
    'Unbound Avatar': () => [{ k: 'more', v: D.GB?.['Unbound Avatar']?.['ailment_bearer_elemental_damage_+%_final']?.[19] ?? 50, t: ELS, c: 1, g: 'etc' }],
    'Pinnacle of Power': () => [
      { k: 'more', v: 3 * (D.GB?.['Pinnacle of Power']?.['elemental_power_elemental_damage_+%_final_per_power_charge']?.[19] ?? 15), t: ELS, c: 1, q: 'usePowerCharges' }
    ],
    // 서 있는 동안·버프가 켜진 동안만 걸리는 부여 스킬 효과 (조건부, 수치는 D.GB 20레벨)
    'Oaksworn Flame': () => [{ k: 'gain', v: gb20('Oaksworn Flame', 'skill_leylines_all_damage_%_to_gain_as_fire', 50), t: ['fire'], c: 1, g: 'etc' }],
    'Blessing of Lunaris': P =>
      P.k.spell && !P.minion ? [{ k: 'gain', v: gb20('Blessing of Lunaris', 'blessing_of_lunaris_spell_damage_%_to_gain_as_cold_damage', 53), t: ['cold'], c: 1, g: 'etc' }] : [],
    'Archon of Chayula': () => [{ k: 'more', v: gb20('Archon of Chayula', 'archon_of_chayula_physical_and_chaos_damage_+%_final', 20), t: ['physical', 'chaos'], c: 1, g: 'etc' }],
    'Align Fate': P => (P.k.spell && !P.minion ? [{ k: 'more', v: gb20('Align Fate', 'spellflux_spell_damage_+%_final_if_matching_flux_cast', 30), c: 1, g: 'etc' }] : []),
    // 흘려보내기 디버프: 적이 받는 공격 피해 50% 증폭 (PoB SkillStatMap base_skill_applies_parry, 설정 'Enemy has Parry Debuff')
    Parry: P => (P.k.attack && !P.minion ? [{ k: 'more', v: 50, c: 1, g: 'parry' }] : []),
    'Freezing Mark': () => [{ k: 'gain', v: 30, t: ['cold'], c: 1, g: 'curse' }],
    Vulnerability: (P, r, M, b, z) => [{ k: 'ignA', v: bt('vul', BL(r, z)) * (b ? 0.5 : 1), c: 1, g: 'curse' }],
    'Withering Presence': () => [{ k: 'more', v: 50, t: ['chaos'], c: 1 }],
    Attrition: () => [{ k: 'more', v: 30, c: 1 }],
    'Elemental Conflux': (P, r, M, b, z) => [
      { k: 'more', v: 20 + qAt(z.g, 'skill_elemental_conflux_active_element_damage_+%_final', qOf(r, z.g)) / 3, t: ELS, c: 0 }
    ],
    'Charge Regulation': () => [
      { k: 'spd', v: 19, c: 1, q: 'useFrenzyCharges' },
      { k: 'cc', v: 30, c: 1, q: 'usePowerCharges' }
    ],
    Archmage: (P, r, M) =>
      !P.k.spell || P.g.st.includes('Channel')
        ? []
        : r.at3 && r.at3.mc
          ? [{ k: 'gain', v: 4, mg: 100, t: ['lightning'], c: 0 }]
          : [{ k: 'gain', v: (4 * M) / 100, t: ['lightning'] }],
    'Pain Offering': (P, r, M, b, z, ci) => {
      if (!P.minion) return [];
      const l = BL(r, z),
        e = ci(z, 2);
      return [
        { k: 'spd', v: bScl(CLv('Pain Offering', 'pain_offering_attack_and_cast_speed_+%', l) ?? Math.min(40, 19 + Math.ceil(l / 2)), e), c: 0 },
        { k: 'inc', v: bScl(CLv('Pain Offering', 'pain_offering_damage_+%', l) ?? 18 + 2 * l, e), c: 0 }
      ];
    },
    Barrage: (P, r, M, b, z) =>
      P.k.attack && P.k.projectile && !P.minion && /^(bow|spear)$/.test(P.weapon) && P.g.st.includes('Barrageable') ? [{ k: 'brg', v: BL(r, z), c: 0 }] : [],
    'Voltaic Mark': () => [{ k: 'gain', v: 30, t: ['lightning'], c: 1, g: 'curse' }],
    'Elemental Weakness': (P, r, M, b, z, ci) => [
      { k: 'crs', v: Math.round((CLv('Elemental Weakness', 'base_skill_buff_all_elements_resistance_%_to_apply', BL(r, z)) ?? 39 + BL(r, z)) * (b ? 0.5 : 1) * ci(z)), t: ELS, c: 1, g: 'curse' }
    ],
    Despair: (P, r, M, b, z, ci) => [
      { k: 'crs', v: Math.round((CLv('Despair', 'base_skill_buff_chaos_damage_resistance_%_to_apply', BL(r, z)) ?? 29 + BL(r, z)) * (b ? 0.5 : 1) * ci(z)), t: ['chaos'], c: 1, g: 'curse' }
    ],
    'Frost Bomb': (P, r, M, b) => [{ k: 'crs', v: b ? 15 : 30, t: ELS, c: 1, g: 'curse' }],
    "Sniper's Mark": (P, r, M, b, z, ci) => [
      {
        k: 'cdx',
        v: Math.round(((CLv("Sniper's Mark", 'enemy_additional_critical_strike_multiplier_against_self', BL(r, z)) ?? 17 + 3 * BL(r, z)) + qAt(z.g, 'enemy_additional_critical_strike_multiplier_against_self', qOf(r, z.g))) * ci(z, 1)),
        c: 1,
        g: 'curse'
      }
    ]
  };
  const ASC = {
    42416: [{ k: 'more', v: 20, c: 0 }],
    2516: [{ k: 'more', v: 40, c: 1 }],
    58932: [{ k: 'more', v: 30 }],
    26085: [{ k: 'gain', v: 30, t: ['chaos'] }],
    12799: [{ k: 'more', v: 15 }],
    35187: [{ k: 'spd', v: 40, c: 1 }],
    55796: [{ k: 'more', v: 25, c: 1 }],
    22050: [{ k: 'fast', a: 'poison', v: 30 }],
    29074: [{ k: 'pst2' }],
    37046: [{ k: 'more', v: 15, c: 1 }],
    46535: [{ k: 'more', v: 20, c: 1 }],
    59372: [{ k: 'more', v: 25, c: 1, g: 'hs' }],
    63713: [{ k: 'critres' }],
    26383: [{ k: 'ccset', v: 15 }],
    52001: [{ k: 'more', v: 20, c: 1 }],
    8867: [{ k: 'spd', v: 15 }]
  };
  const VAR = /Ignited Ground|Infused|Enhanced|Enraged|Empowered|Frenzy|Vs |Perfect|Third|Fourth|Final|Consum|Secondary/;
  // 함성: 강화 횟수와 재사용 대기시간으로 유지율을 구한다. r.cry = 함성을 쓰는 무기 세트의 패시브와 장비
  const CRYS = { 'Infernal Cry': 1, 'Seismic Cry': 1 };
  // 육중한 형체(타이탄): 능력치 노드를 뺀 소형 패시브 효과 +50%
  const SMALL = r => (r.A.order.includes(30115) ? 1.5 : 1),
    SCM = new WeakMap(),
    scm = m => {
      if (m.v === undefined) return m;
      let z = SCM.get(m);
      // PoB처럼 정수는 소수점을 버리고, 소수는 첫째 자리까지 남긴다
      if (!z) SCM.set(m, (z = { ...m, v: Number.isInteger(m.v) ? Math.trunc(Math.round(m.v * 150) / 100) : Math.floor(m.v * 15) / 10 }));
      return z;
    };
  function txt(r, o, nodes, E0, uni) {
    const Z = prep(D, E, r, nodes, E0, uni);
    E0 = Z.E;
    uni = Z.uni;
    nodes = Z.nodes;
    const sm = SMALL(r),
      L = [];
    for (const i of nodes) {
      const n = E.N.get(i);
      for (const s of n._s || n.s) L.push(sm > 1 && n.t === 0 ? D.S[s][0].replace(/\d+(?:\.\d+)?(?=%)/g, v => v * sm) : D.S[s][0]);
    }
    for (const i of Z.asc) {
      const n = E.AN[r.o.asc].get(i),
        p = r.A.pick(i);
      for (const s of p !== null ? n.e.o[p][1] : n.s) L.push(D.S[s][0]);
    }
    L.push(...Z.jl);
    for (const s of E0) {
      const u = uni && uni[s.id],
        im = imOf(s, u);
      L.push(...(im ? im.lines : u ? u.m.map(i => D.S[i][0]) : s.mods.map(m => m[0])), ...(rnOf(s, im, u) || []));
    }
    return L;
  }
  // 함성: PoB CalcPerform 2471~2485(강화 횟수), CalcOffence 3746~3775(지옥불 함성 유지율·화염 획득)
  // PoB 0.28.1은 지진·선조의 함성 강화 횟수를 NumSeismicExerts·NumAncestralExerts로 읽는데 저장은 Num...Empowers라 0회가 된다. 그대로 따른다
  function cry(r, o, nodes, z) {
    if (z.g.n !== 'Infernal Cry' || !r.P.k.attack || r.P.minion || (!r.P.g.st.includes('Melee') && !r.P.g.mt.includes('Melee'))) return null;
    const c = r.cry && r.cry.g === z.g.n ? r.cry : null,
      A = txt(r, o, c ? c.nodes : nodes, c ? c.E : r.E, c ? c.uni : o.uni),
      B = c ? txt(r, o, nodes, r.E, o.uni) : A,
      v = m => (+m[1] + +(m[2] || m[1])) / 2;
    let cdr = 0,
      spd = 0,
      pow = 0,
      ex = 0;
    const N0 = '\\(?([\\d.]+)(?:-([\\d.]+))?\\)?%';
    for (const l of A) {
      let m;
      if ((m = l.match(new RegExp('^' + N0 + ' increased (?:Warcry )?Cooldown Recovery Rate$', 'i')))) cdr += v(m);
      else if ((m = l.match(new RegExp('^' + N0 + ' increased (?:Warcry|Skill) Speed$', 'i')))) spd += v(m); // PoB: 스킬 속도는 함성 속도에도 붙음
      else if ((m = l.match(new RegExp('^' + N0 + ' increased total Power counted', 'i')))) pow += v(m);
      else if ((m = l.match(/^Warcries Empower (\d+) additional Attacks?$/i))) ex += +m[1];
      else if (/^Warcries Empower an additional Attack/i.test(l)) ex += 1;
      else if ((m = l.match(/^Warcries have (\d+)% chance to Empower (\d+) additional/i))) ex += (m[1] * m[2]) / 100;
    }
    let inc = 0;
    for (const l of B) {
      const m = l.match(/^Empowered Attacks deal \(?([\d.]+)(?:-([\d.]+))?\)?% increased Damage/i);
      if (m) inc += v(m);
    }
    const sup = [...(z.sup || []), ...(z.lin || [])].map(q => q.s),
      st = k => sup.reduce((a, s) => a + s.s.filter(q => q[0] === k).reduce((b, q) => b + q[1], 0), 0);
    cdr += st('support_cooldown_reduction_cooldown_recovery_+%');
    const cdM = sup.reduce((a, s) => a * s.s.filter(q => q[0] === 'base_cooldown_speed_+%_final').reduce((b, q) => b * (1 + q[1] / 100), 1), 1),
      addU = st('added_cooldown_count_if_not_instant'),
      W = D.CL?.[z.g.n] || {},
      per = W.warcry_empowers_per_X_monster_power?.[0],
      cap = W.warcry_empowers_per_X_monster_power_mp_cap?.[0],
      CF = ON.cf || {},
      // 위력: PoB 설정값, 없으면 보스 상대 20(ConfigOptions 2040), 그 밖은 0
      p0 = CF.multiplierWarcryPower > 0 ? CF.multiplierWarcryPower : o.boss > 0 ? 20 : 0,
      p = CF.multiplierWarcryPower > 0 ? p0 : p0 * (1 + pow / 100),
      base = per ? Math.floor(Math.min(p, cap ?? Infinity) / per) : 0,
      cnt = base > 0 ? base + ex : 0,
      TK = 1 / 0.033, // PoB data.misc.ServerTickRate
      cd0 = (z.g.c.cd || 0) / Math.max(0, (1 + cdr / 100) * cdM),
      cd = addU > 0 ? cd0 : Math.ceil(cd0 * TK) / TK, // PoB calcSkillCooldown: 추가 사용 횟수가 있으면 틱 올림 안 함
      cast = 1 / Math.min((1 / (z.g.cs || z.g.c.ct || 1)) * (1 + spd / 100), TK),
      gl = BL(r, z);
    if (!cnt) return null;
    return {
      k: 'cry',
      cnt,
      cyc: cd + cast,
      cd,
      cast,
      inc,
      gain: 29 + gl + qAt(z.g, 'infernal_cry_exerted_attack_all_damage_%_to_gain_as_fire_%', qOf(r, z.g)),
      v: 0
    };
  }  // "민첩 20당 1%"처럼 능력치에 비례하는 옵션은 실제 능력치로 바꿔서 센다
  function perStat(t, r) {
    const m = t.match(
      /^(.*?) per (?:(\d+) )?(strength|dexterity|intelligence|maximum life|maximum mana|spirit)(?:, up to a maximum of (\d+)%)?$/i
    );
    if (!m) return t;
    const at = D.C[r.o.cls].at,
      A = r.at3 || {
        str: at[0] + 5 * (r.cnt ? r.cnt[0] : 0),
        dex: at[1] + 5 * (r.cnt ? r.cnt[1] : 0),
        int: at[2] + 5 * (r.cnt ? r.cnt[2] : 0),
        life: 1800,
        mana: 600
      },
      k = m[3].toLowerCase(),
      v = k === 'spirit' ? (r.S && r.S.tot) || 100 : k === 'maximum life' ? A.life : k === 'maximum mana' ? A.mana : A[k.slice(0, 3)],
      n = Math.floor(v / (+m[2] || 1)),
      cap = m[4] ? +m[4] : Infinity;
    if (!(n > 0)) return '';
    return m[1]
      .replace(/\((-?[\d.]+)-(-?[\d.]+)\)/g, (q, a, b) => String((+a + +b) / 2))
      .replace(/\d+(?:\.\d+)?/g, q => String(+Math.min(cap, q * n).toFixed(2)));
  }
  // "최대 생명력의 N%만큼 공격에 추가 피해"처럼 생명력·마나에 비례하는 공격 피해를 실제 수치로 바꾼다 (PoB PercentStat)
  function ofStat(t, r) {
    const m = / of maximum /i.test(t) && t.match(/^Attacks (?:with this Weapon )?have added (maximum )?(\w+) damage equal to \(?([\d.]+)(?:-([\d.]+)\))?%(?: to \(?([\d.]+)(?:-([\d.]+)\))?%)? of maximum (Life|Mana)$/i);
    if (!m) return t;
    const S = (r.at3 && r.at3[m[7].toLowerCase()]) || (m[7] === 'Life' ? 1800 : 600),
      a = (S * (+m[3] + +(m[4] || m[3]))) / 200,
      b = m[5] ? (S * (+m[5] + +(m[6] || m[5]))) / 200 : a;
    return `Adds ${m[1] ? 0 : Math.round(a)} to ${Math.round(b)} ${m[2]} Damage to Attacks`;
  }
  function weap(s, u, im, L, q, wb) {
    const b = wb;
    const w = {
      d: {
        physical: (b[0][0] + b[0][1]) / 2,
        fire: (b[1][0] + b[1][1]) / 2,
        cold: (b[2][0] + b[2][1]) / 2,
        lightning: (b[3][0] + b[3][1]) / 2,
        chaos: (b[4][0] + b[4][1]) / 2
      },
      ip: 0,
      is: 0,
      lo: b[0][1] ? b[0][0] / (b[0][0] + b[0][1]) : 0.4,
      rg: { physical: [...b[0]], fire: [...b[1]], cold: [...b[2]], lightning: [...b[3]], chaos: [...b[4]] },
      r: b[5],
      cc: b[6],
      rl: b[7],
      n: u ? u.k || u.n : s.base[1]
    };
    L = L.filter(x => {
      const t = x.toLowerCase().replace(/\((-?[\d.]+)-([\d.]+)\)/g, (m, a, b) => String((+a + +b) / 2));
      let m;
      if ((m = t.match(/^adds ([\d.]+) to ([\d.]+) (\w+) damage$/))) {
        if (w.rg[m[3]]) {
          w.rg[m[3]][0] += +m[1];
          w.rg[m[3]][1] += +m[2];
        }
        w.d[m[3]] += ((+m[1] + +m[2]) / 2) * q;
        return false;
      }
      if ((m = t.match(/^([\d.]+)% increased physical damage$/))) {
        w.ip += m[1] * q;
        return false;
      }
      if ((m = t.match(/^([\d.]+)% (increased|reduced) attack speed$/))) {
        w.is += (m[2] === 'reduced' ? -m[1] : +m[1]) * q;
        return false;
      }
      if ((m = t.match(/^\+([\d.]+)% to critical hit chance$/))) {
        w.cc += m[1] * q;
        return false;
      }
      // 무기의 명중은 그 무기로 공격할 때만 (PoB 무기별 계산)
      if ((m = t.match(/^\+([\d.]+) to accuracy rating$/))) {
        w.acc = (w.acc || 0) + m[1] * q;
        return false;
      }
      if ((m = t.match(/^([\d.]+)% increased critical hit chance$/))) {
        w.cc *= 1 + m[1] / 100;
        return false;
      }
      if ((m = t.match(/^this weapon's critical hit chance is ([\d.]+)%$/))) {
        w.cset = +m[1];
        return false;
      }
      // 무기의 치명타 피해 보너스는 그 손으로 공격할 때만 (PoB Item.lua MainHandAttack/OffHandAttack). 쌍수일 때 run()에서 손마다 더한다
      if ((m = t.match(/^\+([\d.]+)% to critical damage bonus$/))) w.cdb = (w.cdb || 0) + m[1] * q;
      return true;
    });
    // PoB Item.lua: 무기 공격 속도·치명타 확률은 소수 둘째 자리 반올림
    w.r = Math.floor(w.r * (1 + w.is / 100) * 100 + 0.5) / 100;
    if (w.rl) w.rl = Math.floor((w.rl / (1 + w.is / 100)) * 100 + 0.5) / 100; // 무기 자체 공격 속도는 재장전도 빠르게 한다 (PoB Item.lua 2757)
    w.is = 0;
    w.cc = w.cset ?? Math.floor(w.cc * 100 + 0.5) / 100;
    // PoB Item.lua: 물리 최소·최대에 증가·퀄리티를 곱해 각각 반올림
    const pq = (1 + w.ip / 100) * (im ? 1 + im.qual / 100 : 1.2);
    w.rg.physical = w.rg.physical.map(v => Math.floor(v * pq + 0.5));
    w.d.physical = (w.rg.physical[0] + w.rg.physical[1]) / 2;
    return [w, L];
  }
  const twoW = (a, b) => {
    const R = w => w.r * (1 + w.is / 100),
      o = { ...a, d: {}, rg: {}, ip: (a.ip + b.ip) / 2, is: 0, r: 2 / (1 / R(a) + 1 / R(b)), cc: (a.cc + b.cc) / 2, lo: (a.lo + b.lo) / 2, acc: ((a.acc || 0) + (b.acc || 0)) / 2 , h: [{ ...a, hh: 1 }, { ...b, hh: 1 }] };
    for (const t in a.d) {
      o.d[t] = (a.d[t] + b.d[t]) / 2;
      o.rg[t] = [0, 1].map(i => (a.rg[t][i] + b.rg[t][i]) / 2);
    }
    return o;
  };
  const MPL = t => {
    let m;
    if ((m = t.match(/^\+\(?([\d.]+)(?:-([\d.]+)\))? to maximum Mana$/i))) return [{ k: 'mf', v: (+m[1] + +(m[2] || m[1])) / 2, c: 0 }];
    if ((m = t.match(/^\(?([\d.]+)(?:-([\d.]+)\))?% (increased|reduced) maximum Mana$/i)))
      return [{ k: 'mi', v: ((+m[1] + +(m[2] || m[1])) / 2) * (m[3][0] === 'r' ? -1 : 1), c: 0 }];
    if ((m = t.match(/^\+\(?(\d+)(?:-(\d+)\))? to Intelligence$/i))) return [{ k: 'mf', v: +m[1] + +(m[2] || m[1]), c: 0 }];
    if (/^Convert 100% of maximum Energy Shield to maximum Mana$/i.test(t)) return [{ k: 'eb', v: 1, c: 0 }];
    return null;
  };
  // 찍었거나 장비로 받은 노드인지
  const hasN = (r, o, nodes, n) =>
    nodes.some(i => E.N.get(i).n === n) || [...E.granted(r.E, o.uni, r.J).keys()].some(i => E.N.get(i).n === n);
  function sources(r, o, nodes) {
    const Z = prep(D, E, r, nodes, r.E, o.uni);
    nodes = Z.nodes;
    o = { ...o, uni: Z.uni };
    const P = r.P,
      MN = r.at3 && r.at3.mc && P.k.spell && !P.minion,
      _s = (P.sur = surOf(r, o, nodes)),
      PS = t => {
        const L = PS0(t);
        return L.some(m => m.c) ? L.map(m => (m.c ? { ...m, tx: t, xk: xkOf(t) } : m)) : L;
      },
      // "주문 피해 증가가 공격에도 적용", "소환수 피해 증가가 나에게도 적용" (PoB SpellDamageAppliesToAttacks, MinionDamageAppliesToPlayer)
      also = new Set(
        txt(r, o, nodes, r.E, o.uni).flatMap(l => {
          const m = l.match(/^Increases and Reductions to (Spell|Minion) damage also (?:apply to Attacks|affect you)$/i);
          return m ? [m[1].toLowerCase()] : [];
        })
      ),
      PS0 = t => {
        if (also.size && !P.minion) {
          if (also.has('spell') && P.k.attack && !P.k.spell && /increased (?:\w+ )?spell damage$/i.test(t)) t = t.replace(/spell damage/i, 'Damage');
          if (also.has('minion')) t = t.replace(/^Minions deal (.*increased (?:\w+ )?damage)$/i, '$1');
        }
        t = ofStat(t, r);
        // 마나에 비례하는 옵션은 mg(마나 몇 당)로 남겨 두고 run()에서 실제 마나로 계산한다
        if (r.nch && /active charm/i.test(t)) return [];
        if (MN) {
          const m = /per \d+ maximum mana$/i.test(t) && t.match(/^(.*?) per (\d+) maximum mana$/i);
          if (m) return P1(m[1], P).map(x => ({ ...x, mg: +m[2] }));
          const q = MPL(t);
          if (q) return q;
        }
        // 명중에 비례하는 옵션은 ag(명중 몇 당)로 남겨 run()에서 실제 명중으로 계산 (PoB PerStat Accuracy)
        const qa = t.match(/^(.*?) per (\d+) accuracy rating$/i);
        if (qa) return P1(qa[1], P).map(x => ({ ...x, ag: +qa[2] }));
        return P1(/ per /i.test(t) ? perStat(t, r) : t, P);
      },
      S = [],
      push = (n, id, L, q = 1) => {
        if (L.some(m => m.c && !m.xk)) L = L.map(m => (m.c && !m.xk ? { ...m, xk: 'x:' + n + ':' + id } : m));
        if (L.length) S.push({ n, id, L: q === 1 ? L : L.map(m => (m.v === undefined ? m : { ...m, v: m.v * q })) });
      };
    // o.tg: 어느 문구에서 왔는지 적어 둔다(lose에서 씀)
    const LN = (L, z) => (o.tg ? L.map(m => ({ ...m, ln: z })) : L),
      sm = SMALL(r);
    for (const i of nodes) {
      const n = E.N.get(i),
        M = (o.met ? o.met(n._s || n.s) : n._s || n.s).flatMap(z => LN(PS(D.S[z][0]), z));
      if (MN && n.t === 3 && (r.at[i] ?? P.g.r.indexOf(Math.max(...P.g.r))) === 2) M.push({ k: 'mf', v: 10, c: 0 });
      const gs = Z.gv.get(i);
      if (gs) push(gs === 'Jewel' ? '주얼' : '장비', gs === 'Jewel' ? 0 : gs, M);
      else push('패시브', i, sm > 1 && n.t === 0 ? M.map(scm) : M);
    }
    for (const i of Z.asc) {
      const n = E.AN[r.o.asc].get(i),
        p = r.A.pick(i);
      push('전직', i, [
        ...(ASC[i]
          ? i == 52001 && !P.k.trap && !P.k.grenade
            ? []
            : i == 42416
              ? P.k.projectile
                ? [{ k: 'more', v: 20, c: p === 1 ? 0 : 1, nf: 'p' }]
                : []
              : i == 2516 || i == 58932 || i == 26383
                ? P.k.spell
                  ? ASC[i]
                  : []
                : ASC[i]
          : (p !== null ? n.e.o[p][1] : n.s).flatMap(z => LN(PS(D.S[z][0]), z))).map(m => (o.tg && m.ln === undefined ? { ...m, an: i } : m))
      ]);
    }
    // 호신부와 고유 플라스크. 늘 걸려 있는 게 아니라서 모두 조건부로 넣는다
    for (const z of r.fx || []) {
      const M = [];
      for (const l of z.L) {
        // PoB ModCache: "Possessed by Spirit Of The ...", "Gain N Rage when Hit ... during effect", 맹공 부여는 읽지 않음. 격노 최대치 부여만 읽음
        const q = /^Grants up to your maximum Rage/i.test(l) ? (P.k.attack && !P.minion ? [{ k: 'rsrc', v: 1 }] : []) : [];
        M.push(...q.map(m => ({ ...m, c: 1, g: m.k === 'rsrc' ? 'rage' : z.n === 'Charm' ? 'chm' : 'flk', tx: l })));
        // 피의 요람 Bloodwell: 최대 충전(기본 × 증가) 중 소모한 충전 × 0.1%를 추가 물리 피해로 (PoB CalcPerform 876~880, Item.lua 2887)
        if (/grant Bloodwell/i.test(l) && D.FC?.[z.b]) {
          const inc = z.L.reduce((a, x) => a + +((x.match(/^(\d+)% increased maximum Charges$/i) || [0, 0])[1]), 0),
            flat = z.L.reduce((a, x) => a + +((x.match(/^\+(\d+) to maximum Charges$/i) || [0, 0])[1]), 0),
            mx = (D.FC[z.b] + flat) * (1 + inc / 100),
            ch = Math.min((ON.cf || {}).bloodwellChargesConsumed ?? mx, mx);
          M.push({ k: 'gain', v: Math.floor(ch * 0.1), t: ['physical'], f: null, c: 0, tx: l });
        }
      }
      push(z.n, z.id, M);
    }
    let W = null,
      W2 = null,
      FB = null; // 페이스브레이커: 맨손일 때 장갑의 피해를 무기 피해로 쓴다 (PoB CalcSetup 2314~2325, CalcOffence 2780)
    {
      const n = r.bl ? r.bl.length : 0,
        J = n ? Z.jl.slice(0, -n) : Z.jl;
      if (J.length)
        push(
          '주얼',
          0,
          J.flatMap(x => PS(x))
        );
      // 켜 둔 부여 스킬의 버프(덧없음의 스킬 속도 등). 앱이 PoB 수치로 만든 문구
      if (r.gbl?.length)
        push(
          '부여 스킬',
          0,
          r.gbl.flatMap(x => P1(x, P)) // 'per second' 같은 문구를 능력치 비례로 읽지 않게 바로 읽는다
        );
      if (n)
        push(
          '버프',
          'Tame Beast',
          r.bl.flatMap(x => PS(x))
        );
    }
    for (const s of Z.E) {
      if (s.name === '보조 무기') {
        const u2 = (o.uni && o.uni[s.id]) || null,
          i2 = imOf(s, u2),
          L2 = i2 ? i2.lines : u2 ? u2.m.map(z => D.S[z][0]) : s.mods.map(m => m[0]),
          q2 = u2 || i2 ? 1 : 1,
          R2 = rfOf(s, u2),
          b2 = (R2 && R2.w) || D.WB[u2 ? u2.b : s.base[0]] || D.WB[s.base[0]];
        if (P.k.attack && !P.minion && b2)
          W2 = weap(
            s,
            u2,
            i2,
            [...L2, ...(rnOf(s, i2, u2) || []).map(x => (q2 === 1 ? x : x.replace(/\d+(?:\.\d+)?/g, v => String(v / q2))))],
            q2,
            b2
          )[0];
        const M2 = [...L2, ...(rnOf(s, i2, u2) || [])]
          .filter(x => !(W2 && /^\+[\d.()-]+% to Critical Damage Bonus$/i.test(x)))
          .map(x => (/^(Hits|Attacks) with this Weapon Penetrate [\d(]/i.test(x) ? x.replace(/[\d.]+/g, v => String(v / 2)) : x))
          .filter(
            x =>
              !/^(adds [\d(].* damage$|[\d.()-]+% increased (physical damage|attack speed|critical hit chance)$|\+[\d.()-]+% to critical hit chance$|\+[\d.()-]+ to accuracy rating$)/i.test(
                x
              )
          )
          .flatMap(x => PS(x));
        if (P.k.bow && nodes.includes(55208)) {
          push(
            '장비',
            s.id,
            M2.map(m => ({ ...m, v: m.v * q2 * 0.5 }))
          );
          continue;
        }
        push('장비', s.id, q2 === 1 ? M2 : M2.map(m => (m.k === 'lvl' ? { ...m, v: Math.round(m.v * q2) } : { ...m, v: m.v * q2 })));
        continue;
      }
      const u = (o.uni && o.uni[s.id]) || null,
        wpn = s.id === 'Weapon 1';
      const im = imOf(s, u);
      let L = im ? im.lines : u ? u.m.map(z => D.S[z][0]) : s.mods.map(m => m[0]);
      const q = u || im ? 1 : 1;
      const R0 = rnOf(s, im, u);
      if (R0) L = [...L, ...(q === 1 ? R0 : R0.map(x => x.replace(/\d+(?:\.\d+)?/g, v => String(v / q))))];
      if (L.some(x => /^Unarmed Attacks that would use an Equipped One Hand Mace's damage use this Item's damage$/i.test(x))) {
        const fb = { min: 0, max: 0, t: 'physical', pmin: 0, pmax: 0, str: 0, sl: s.id };
        L = L.filter(x => {
          let m;
          if ((m = x.match(/^Has \(?([\d.]+)(?:-[\d.]+\))? to \(?([\d.]+)(?:-[\d.]+\))? (\w+) damage(?:, \+([\d.]+) to \+([\d.]+) per Boss's Face Broken)?$/i))) {
            Object.assign(fb, { min: +m[1], max: +m[2], t: m[3].toLowerCase(), pmin: +(m[4] || 0), pmax: +(m[5] || 0) });
            return false;
          }
          if ((m = x.match(/^([\d.]+)% more Unarmed Damage per ([\d.]+) Strength$/i))) {
            fb.str = +m[1] / +m[2];
            return false;
          }
          return !/^(Can Attack as though using a One Handed Mace while both of your hand slots are empty|Unarmed Attacks that would use an Equipped One Hand Mace's damage use this Item's damage)$/i.test(x);
        });
        FB = fb;
      }
      const RF = rfOf(s, u),
        wb = (RF && RF.w) || D.WB[u ? u.b : s.base[0]] || D.WB[s.base[0]];
      if (wpn && P.k.attack && !P.minion && wb) {
        [W, L] = weap(s, u, im, L, q, wb);
      }
      if (wpn && P.k.dual)
        L = L.filter(x => !(W && /^\+[\d.()-]+% to Critical Damage Bonus$/i.test(x))).map(x => (/^(Hits|Attacks) with this Weapon Penetrate [\d(]/i.test(x) ? x.replace(/[\d.]+/g, v => String(v / 2)) : x));
      const hv =
          s.id === 'Weapon 2' && nodes.includes(55208) && P.k.bow && /wand/i.test(im ? im.base || '' : u ? u.ty : s.base ? s.base[0] : '')
            ? 0.5
            : 1,
        lv = (hv === 1 ? L : L.map(x => x.replace(/\d+(?:\.\d+)?/g, v => String(v * hv)))).flatMap(x => PS(x));
      push(
        '장비',
        s.id,
        lv.map(m => (m.k === 'lvl' ? { ...m, v: Math.round(m.v * q) } : { ...m, v: m.v * q }))
      );
    }
    if (W && W2 && P.k.dual) W = twoW(W, W2);
    else if (W && P.k.dual) W = { ...W, hh: 1 };
    // 무기 칸이 비었을 때: 페이스브레이커를 끼고 한손 철퇴 스킬이면 장갑의 피해, 아니면 맨손
    if (P.k.attack && !P.minion && !W && FB && /One Hand Mace/.test(P.g.w || '')) {
      const f = r.fbf || 0,
        mn = FB.min + FB.pmin * f,
        mx = FB.max + FB.pmax * f,
        d = { physical: 0, fire: 0, cold: 0, lightning: 0, chaos: 0 },
        rg = { physical: [0, 0], fire: [0, 0], cold: [0, 0], lightning: [0, 0], chaos: [0, 0] };
      if (d[FB.t] !== undefined) {
        d[FB.t] = (mn + mx) / 2;
        rg[FB.t] = [mn, mx];
      }
      W = { d, rg, r: 1.65, cc: 5, is: 0, ip: 0, lo: mx ? mn / (mn + mx) : 0.4, n: '페이스브레이커' };
    }
    if (P.k.attack && !P.minion && !W) W = { d: { physical: r.o.lv >= 60 ? 60 : 4 + r.o.lv }, r: 1.65, cc: 5, is: 0, lo: 0.4, n: '맨손' };
    // 페이스브레이커: 힘 5마다 맨손 피해 1% 증폭 (맨손일 때)
    if (FB && FB.str && W && /^(맨손|페이스브레이커)$/.test(W.n)) {
      const str = (r.at3 && r.at3.str) || 0,
        v = Math.floor(str / (1 / FB.str));
      if (v > 0) push('장비', FB.sl || 'Gloves', [{ k: 'more', v, t: null, c: 0 }]);
    }
    r.U.main.forEach(z => push('보조 젬', z.s.n, supMods(z.s, P, r.U.main.length - 1).map(m => ({ ...m, sg: 1 }))));
    const mana = (34 + 4 * r.o.lv + 2 * (D.C[r.o.cls].at[2] + 5 * r.cnt[2] + 40) + 220 * o.q) * 1.3;
    let cl = null;
    const lvB = g => Math.round(lvSum((cl = cl || txt(r, o, nodes, r.E, o.uni)), g));
    const ci = (z, mk) => {
      cl = cl || txt(r, o, nodes, r.E, o.uni);
      let q = 0;
      for (const l of cl) {
        const m = l.match(
          mk === 2
            ? /^Offering Skills have \(?([\d.]+)(?:-([\d.]+)\))?% increased Buff effect$/i
            : mk
              ? /^\(?([\d.]+)(?:-([\d.]+)\))?% increased Effect of your Mark Skills$/i
              : /^\(?([\d.]+)(?:-([\d.]+)\))?% increased Curse Magnitudes$/i
        );
        if (m) q += (+m[1] + +(m[2] || m[1])) / 2;
      }
      q += mk ? qAt(z.g, 'mark_effect_+%', qOf(r, z.g)) : qAt(z.g, 'curse_effect_+%', qOf(r, z.g));
      for (const y of [...(z.sup || []), ...(z.lin || [])])
        for (const w of y.s.s) if ((!mk && w[0] === 'curse_effect_+%') || (mk === 2 && /^offering_spells_effect_\+%/.test(w[0]))) q += w[1];
      return 1 + q / 100;
    };
    // 그 젬에 연결한 보조 젬의 레벨 증가 (PoB supported_X_skill_gem_level_+)
    const supLv = z =>
      [...(z.sup || []), ...(z.lin || [])].reduce(
        (a, y) =>
          a +
          y.s.s.reduce((b, w) => {
            const m = w[0].match(/^supported_(\w+)_skill_gem_level_\+$/);
            return b + (m && (m[1] === 'active' || z.g.st.some(t => t.toLowerCase() === m[1])) ? w[1] : 0);
          }, 0),
        0
      );
    for (const z of [...r.S.use, ...r.F].filter(z => !z.off)) {
      const f = BUFF[z.g.n];
      if (f) {
        z._lb = lvB(z.g) + supLv(z);
        push('버프', z.g.n, f(P, r, mana, o.boss > 0, z, ci));
      }
      if (!P.minion && [...(z.sup || []), ...(z.lin || [])].some(q => q.s.s.some(w => /^(warcry_grant_X_rage|gain_x_rage)/.test(w[0]))))
        push('버프', z.g.n, [{ k: 'rsrc', v: 1, c: 1, g: 'rage' }]);
      if (CRYS[z.g.n] && r.F.includes(z)) {
        z._lb = lvB(z.g) + supLv(z);
        const q = cry(r, o, nodes, z);
        if (q) push('버프', z.g.n, [q]);
      }
    }
    // 주력이 서리 폭탄이면 폭발하기 전의 파동이 원소 노출을 건다
    if (P.g.n === 'Frost Bomb') push('버프', P.g.n, BUFF['Frost Bomb'](P, r, mana, o.boss > 0));
    // 전직과 무기가 주는 스킬 효과
    if (P.k.spell && !P.minion) {
      const cf = r.IM && r.IM.cfg,
        G = Z.asc.flatMap(i => E.AN[r.o.asc].get(i).s.map(z => D.S[z][0]));
      if (G.includes('Grants Skill: Pyromantic Pact') && !P.g.st.includes('Channel') && r.at3 && r.at3.mc)
        push('전직', 'Pyromantic Pact', [
          { k: 'gain', v: 4, mg: 100, t: ['fire'], c: 0 },
          { k: 'gain', v: 4, mg: 100, t: ['fire'], c: 1, g: 'etc' }
        ]);
      if (G.includes('Grants Skill: Demon Form') && !(cf && cf.inDemonForm === false))
        push('전직', 'Demon Form', [
          { k: 'more', v: 3 * (cf && cf.demonFormStacks > 0 ? cf.demonFormStacks : 10), t: null, c: cf ? 0 : 1, g: 'etc' },
          { k: 'spd', v: 25, c: cf ? 0 : 1, g: 'etc' }
        ]);
      if (cf && D.SGL) {
        const q = (() => {
            const w = r.E.find(s => s.id === 'Weapon 1'),
              u = (w && o.uni && o.uni[w.id]) || null,
              im = w && imOf(w, u),
              a = r.IM.sgs || ['Weapon 1', 'Weapon 1 Swap'].map(k => (r.IM.slots[k] || {}).lines || []);
            return [...(im ? im.lines : u ? u.m.map(z => D.S[z][0]) : w ? w.mods.map(m => m[0]) : []), ...a[r.s2 ? 0 : 1]];
          })()
            .map(l => l.match(/^Grants Skill: Level (\d+) Sigil of Power/i))
            .find(Boolean),
          n = r.sg ?? cf.sigilOfPowerStages ?? 1;
        if (q && n > 0)
          push('장비', 'Sigil of Power', [
            {
              k: 'more',
              v:
                D.SGL[Math.min(D.SGL.length, +q[1] + lvB({ g: 'Spell, AoE, Duration', st: ['Spell', 'Area', 'Duration'] })) - 1] *
                Math.min(4, n),
              t: null,
              c: 0
            }
          ]);
      }
    }
    return { S, W };
  }
  const GL = [1, 3, 6, 10, 14, 18, 22, 26, 31, 36, 41, 46, 52, 58, 64, 66, 72, 78, 84, 90];
  // 지금 켜진 옵션으로 최대 마나를 구해 mg 옵션을 실제 수치로 바꾼다
  function manaMods(r, L) {
    const c = r.at3 && r.at3.mc;
    if (!c || !L.some(m => m.mg)) return L;
    let f = 0,
      i = 0,
      e = 0;
    for (const m of L)
      if (m.k === 'mf') f += m.v;
      else if (m.k === 'mi') i += m.v;
      else if (m.k === 'eb') e = 1;
    if (!c.b) c.b = { f: c.f - f, i: c.i - i, x: c.t - (c.f + c.eb) * (1 + c.i / 100) * c.m };
    const M = c.no ? 0 : (c.b.f + f + (e ? c.eb : 0)) * (1 + (c.b.i + i) / 100) * c.m + c.b.x;
    return L.map(m => (m.mg ? { ...m, v: (m.v * M) / m.mg } : m));
  }
  // 젬 퀄리티: 자료에는 20% 기준 값이 들어 있어서 다른 퀄리티면 그만큼 다시 맞춘다
  const PQ = new WeakMap(),
    qOf = (r, g) => (r.gq ? r.gq(g) : 20),
    // 재사용 대기시간은 서버 간격(0.033초)으로 올림한다. 여러 번 쌓아 두는 스킬은 그대로 (PoB calcSkillCooldown)
    tick = (s, us) => (us > 1 ? s : Math.ceil(s / 0.033 - 1e-9) * 0.033),
    qAt = (g, s, q) => Math.trunc(((g.ql || []).find(z => z[0] === s) || [0, 0])[1] * q + 1e-9);
  function pq(p, q) {
    if (q === 20) return p;
    let m = PQ.get(p);
    if (!m) PQ.set(p, (m = {}));
    return (
      m[q] ||
      (m[q] = {
        ...p,
        k: p.k.map(z => (z[2] === 'q' ? [z[0], (z[1] / 20) * q] : z)),
        ...(p.px ? { px: p.px.map(z => (z[3] ? [z[0], z[1] - z[3] + Math.trunc((z[3] / 20) * q + 1e-9), z[2]] : z)) } : {})
      })
    );
  }
  function run(r, o, L, W, part, cond) {
    if (part.p.wt) W = { lo: 0.4 };
    const HZ = r.S.use
        .concat(r.F)
        .filter(z => !z.off)
        .map(z => z.g.n),
      CF0 = ON.cf || null,
      // PoB CalcPerform 1951~1964: 켜 둔 플라스크가 있으면 플라스크 사용 조건이 켜진다
      FLB = [
        ...(r.IM && r.IM.slots ? ['Flask 1', 'Flask 2'].filter(k => r.IM.slots[k] && !(r.IM.off || []).includes(k)).map(k => r.IM.slots[k].base || '') : []),
        ...(r.fx || []).filter(z => z.n === 'Flask').map(z => z.b || '')
      ],
      FLQ = {
        conditionUsingFlask: FLB.length > 0,
        conditionUsedLifeFlaskInPast8Sec: FLB.some(b => /Life Flask/.test(b)),
        conditionUsedManaFlaskInPast8Sec: FLB.some(b => /Mana Flask/.test(b))
      },
      P = r.P,
      g = P.g,
      c = part.min ? g.c.m.g : g.das && P.k.dual ? { ...g.c, as: g.das } : g.c,
      p = pq(part.p, qOf(r, g)),
      PF = p.fl === undefined ? null : p.fl,
      PX = (p.px || []).map(z => ({ k: z[0], v: z[1], t: z[2] || (z[0] === 'gain' ? ELS : null), f: null, c: 0 })),
      M00 = [
        ...L.filter(
          m =>
            !(m.nq && CF0 && CF0[m.nq]) &&
            (!m.hd || HZ.some(z => z.startsWith(m.hd)) || (m.xk && ON[m.xk])) &&
            (cond ||
              !m.c ||
              (m.hd && HZ.some(z => z.startsWith(m.hd))) ||
              ON[m.g || 'etc'] ||
              (m.xk && ON[m.xk]) ||
              (CF0 && ((m.q && CF0[m.q]) || (m.g === 'ban' && CF0.bannerPlanted) || (m.g === 'rage' && CF0.multiplierRage > 0))) ||
              (m.g === 'curse' && ON.curse === undefined) ||
              (m.g === 'boss' && o.boss > 0) ||
              (m.q === 'conditionFullLife' && P.ci) || // PoB CalcDefence 135: 혼돈 접종이면 늘 생명력 가득
              (m.q && FLQ[m.q])) &&
            !(m.nf && PF !== null && (m.nf.length === 1 ? !PF.includes(m.nf) : [...m.nf].some(z => !PF.includes(z))))
        ),
        ...PX
      ],
      M0 = manaMods(r, M00),
      S1 = k => M0.reduce((s, m) => s + (m.k === k ? m.v : 0), 0),
      P1m = k => M0.reduce((s, m) => s * (m.k === k ? 1 + m.v / 100 : 1), 1),
      // 격노: PoB CalcPerform처럼 최대치(기본 × 증폭)와 설정값 중 작은 것에 격노 효과를 곱해 내림
      RG = M0.some(m => m.k === 'rsrc')
        ? Math.floor(
            Math.min(CF0 && CF0.multiplierRage > 0 && !ON.rage ? CF0.multiplierRage : 1e9, Math.max(0, 30 + S1('rmax')) * P1m('rmaxm')) *
              (1 + S1('reff') / 100) *
              P1m('reffm')
          )
        : 0,
      M1 =
        RG || M0.some(m => m.rp)
          ? [
              ...M0.filter(m => !m.rp || RG).map(m => (m.rp ? { ...m, v: m.v * Math.floor(RG / m.rp) } : m)),
              ...(RG && r.P.k.attack && !r.P.minion ? [{ k: 'more', v: RG, t: null, c: 0 }] : [])
            ]
          : M0,
      M = M1.some(m => m.k === 'ons') ? [...M1, { k: 'spd', v: 20, c: 0 }] : M1;
    if (CF0)
      for (let i = 0; i < M.length; i++) {
        const m = M[i];
        if (m.qn > 1 && CF0[m.q]) M[i] = { ...m, v: m.v * m.qn };
      }
    const BK = {},
      NO = [];
    for (const m of M) (BK[m.k] ||= []).push(m);
    const sum = (k, t) => {
        let v = 0;
        for (const m of BK[k] || NO) if (!t || !m.t || m.t.includes(t)) v += m.v;
        return v;
      },
      mul = (k, t) => {
        let v = 1;
        for (const m of BK[k] || NO) if (!t || !m.t || m.t.includes(t)) v *= Math.max(0.05, 1 + m.v / 100);
        return v;
      },
      // 피해 증폭: PoB ModList MoreInternalMulti처럼 옵션 목록(보조 젬 / 캐릭터)과 이름(피해 종류)마다 곱해 소수 둘째 자리 반올림 후 곱한다
      mulM = t => {
        const G = new Map();
        for (const m of BK.more || NO)
          if (!t || !m.t || m.t.includes(t)) {
            const q = (m.sg ? 'S' : 'O') + '|' + (m.t ? m.t.join() : '');
            G.set(q, (G.get(q) ?? 1) * Math.max(0.05, 1 + m.v / 100));
          }
        let v = 1;
        for (const x of G.values()) v *= Math.floor(x * 100 + 0.5) / 100;
        return v;
      };
    const glv = Math.min(40, Math.max(1, Math.round((r.gl || Math.max(1, GL.filter(x => x <= r.o.lv).length)) + sum('lvl')))),
      at = a => a[Math.min(glv, a.length) - 1] || 0,
      K = n => p.k.filter(z => z[0] === n).reduce((a, z) => a + z[1], 0);
    // 생명력 비용에 따라 붙는 피해: 주력 스킬 한 번의 생명력 비용 (생존 계산과 같은 값)
    let lc = null;
    const lcOf = () => {
      if (lc === null) lc = LC?.get(glv) ?? null;
      if (lc === null) {
        lc = (api.dfn && CN ? api.dfn(r, CN, o.uni || {}, null).cost(glv)?.life : 0) || 0;
        LC?.set(glv, lc);
      }
      return lc;
    };
    for (const m of BK.flatLC || NO) {
      const f = { k: 'flat', v: Math.floor((lcOf() * m.v) / 100 + 1e-6), t: m.t, c: 0 };
      M.push(f);
      (BK.flat ||= []).push(f);
    }
    const dmg = { physical: 0, fire: 0, cold: 0, lightning: 0, chaos: 0 };
    let rate,
      cc,
      wpn = false;
    if (part.min) {
      const m = g.c.m,
        bv = D.AD[Math.min(100, glv * 2) - 1] * m.dm * (m.ig ? 1 : m.at);
      if (p.at) {
        const b = p.bm ? at(p.bm) : 1;
        dmg.physical = bv * b;
        for (const t of TY) dmg[t] += sum('flat', t) * +M.some(m => m.k === 'flat' && m.t.includes(t)) * b;
        rate = 1 / m.at;
      } else {
        for (const t in p.d) dmg[t] += (at(p.d[t][0]) + at(p.d[t][1])) / 2;
        rate = 1 / (c.ct || 1);
      }
      cc = m.cc;
    } else if (p.wt) {
      // 혼합물: 무기 대신 스킬이 정한 피해와 공격 시간을 쓴다
      wpn = true;
      for (const t of TY) dmg[t] = ((p.wd[t] ? (at(p.wd[t][0]) + at(p.wd[t][1])) / 2 : 0) + sum('flat', t) * +M.some(m => m.k === 'flat' && m.t.includes(t))) * at(p.bm);
      // 방패 공격: 방패 방어도 15당 물리 피해가 더해진다 (def.js part.s: 보조 손 방어구)
      if (p.sha) dmg.physical += Math.floor(((r.at3 && r.at3.part && r.at3.part.s[0]) || 0) / 15) * ((at(p.sha[0]) + at(p.sha[1])) / 2) * at(p.bm);
      rate = (1 / p.wt) * (1 + c.as / 100);
      cc = p.cc || 5;
    } else if (p.bm && W) {
      wpn = true;
      const b = at(p.bm);
      for (const t of TY) dmg[t] = ((W.d[t] || 0) + sum('flat', t) * +M.some(m => m.k === 'flat' && m.t.includes(t))) * b;
      for (const t in p.d) dmg[t] += (at(p.d[t][0]) + at(p.d[t][1])) / 2;
      rate = p.pt ? 1 / p.pt : W.r * (1 + W.is / 100) * (1 + c.as / 100);
      cc = W.cc;
    } else {
      for (const t in p.d) if (p.d[t][0].length) dmg[t] += (at(p.d[t][0]) + at(p.d[t][1])) / 2;
      // 시체 폭발: 몬스터 최대 생명력의 일부를 물리 피해로 더한다
      if (p.cl && D.ML) {
        const f = FOE[o.boss] || FOE[1];
        dmg.physical += (D.ML[(!f.g && r.o.lv < 65 ? r.o.lv : f.lv) - 1] * at(p.cl)) / 1000;
      }
      rate = 1 / (p.ct || c.ct || 1);
      cc = p.cc || 0;
    }
    // 최소·최대 피해 (PoB처럼 따로 계산해 상태 이상 굴림에 쓴다). 무기 공격과 스킬 기본 피해만
    const fl = (t, i) => (BK.flat || NO).reduce((a, m) => a + (m.t && m.t.includes(t) ? (i ? m.hi ?? m.v : m.lo ?? m.v) : 0), 0);
    let dMM = null;
    if (!part.min && !p.wt && p.bm && W && W.rg)
      dMM = [0, 1].map(i => {
        const d = {};
        for (const t of TY) d[t] = ((W.rg[t] ? W.rg[t][i] : 0) + fl(t, i)) * at(p.bm);
        for (const t in p.d) if (p.d[t][0].length) d[t] += at(p.d[t][i]);
        return d;
      });
    else if (!part.min && !p.wt && !p.bm && !p.cl) dMM = [0, 1].map(i => Object.fromEntries(TY.map(t => [t, p.d[t] && p.d[t][0].length ? at(p.d[t][i]) : 0])));
    const cv = {};
    let ct = 0;
    for (const t of [...ELS, 'chaos']) {
      cv[t] = K('active_skill_base_physical_damage_%_to_convert_to_' + t);
      ct += cv[t];
    }
    if (ct) {
      const ph = dmg.physical,
        f = ct > 100 ? 100 / ct : 1;
      for (const t in cv) {
        dmg[t] += (ph * cv[t] * f) / 100;
      }
      dmg.physical = ph * (1 - Math.min(100, ct) / 100);
      if (dMM)
        for (const d of dMM) {
          const q = d.physical;
          for (const t in cv) d[t] += (q * cv[t] * f) / 100;
          d.physical = q * (1 - Math.min(100, ct) / 100);
        }
    }
    const CV = M.filter(m => m.k === 'conv' && TY.includes(m.t[0]));
    if (CV.length) {
      const s0 = { ...dmg };
      for (const f of TY) {
        const L = CV.filter(m => m.f === f || (m.f === 'elemental' && ELS.includes(f))),
          q = L.reduce((a, m) => a + m.v, 0);
        if (!q || !s0[f]) continue;
        const z = q > 100 ? 100 / q : 1;
        for (const m of L) {
          dmg[f] -= (s0[f] * m.v * z) / 100;
          dmg[m.t[0]] += (s0[f] * m.v * z) / 100;
        }
      }
      if (dMM)
        for (const d of dMM) {
          const s1 = { ...d };
          for (const f of TY) {
            const L = CV.filter(m => m.f === f || (m.f === 'elemental' && ELS.includes(f))),
              q = L.reduce((a, m) => a + m.v, 0);
            if (!q || !s1[f]) continue;
            const z = q > 100 ? 100 / q : 1;
            for (const m of L) {
              d[f] -= (s1[f] * m.v * z) / 100;
              d[m.t[0]] += (s1[f] * m.v * z) / 100;
            }
          }
        }
    }
    // 함성으로 강화된 공격의 평균: 유지율만큼만 반영
    let aftC = 0,
      incC = 0,
      exU = 0,
      bU = 0,
      bEff = 1;
    const CR = M.filter(m => m.k === 'cry'),
      GC = [],
      WMX = !!(CF0 && CF0.warcryMode === 'MAX');
    // 최종 공격 속도(PoB globalOutput.Speed). 아래 공격 속도 계산과 같은 순서
    const rFin = () => {
      let x = rate;
      const eR = g.n === 'Eviscerate' && (cond || (CF0 && CF0.useFrenzyCharges)) ? 12 / (1 + 12 / 5.8) : 1;
      if (g.n === 'Infernal Step') {
        const n = 2 + 3 * ((CF0 && CF0.multiplierSacrificialFlame) || 3);
        x *= n / (1 + (n - 1) / 2.13);
      }
      if (c.aa) x = 1 / (1 / x + c.aa / (1 + c.as / 100));
      x *= Math.floor((1 + sum('spd') / 100) * mul('spdm') * eR * 100 + 0.5) / 100;
      if (sum('tct')) x = 1 / (1 / x + sum('tct'));
      if (wpn && W.rl && (D.BC[g.n] || g.n === 'Crossbow Shot')) {
        const L0 = D.BC[g.n] || D.BC['Basic Bolt'],
          n = (L0[Math.min(glv, L0.length) - 1] || 1) + K('base_number_of_crossbow_bolts'),
          rt = (W.rl / Math.max(0.1, 1 + (sum('spd') + sum('rls')) / 100) / (1 + K('active_skill_reload_speed_+%_final') / 100) / mul('spdm')) * (1 - Math.min(100, sum('irl')) / 100);
        x = n / (n / x + rt);
      }
      if (p.hr) x *= p.hr;
      if (c.cd && !p.nc) x = Math.min(x, 1 / tick(c.cd / ((1 + sum('cdr') / 100) * mul('cdrm')), c.us));
      return x;
    };
    // 슬램 선조의 강화: PoB CalcOffence 3615~3660(calcAncestralBoost, calcCombinedAncestralBoost), 3955~3975
    if (P.k.slam && !part.min) {
      const bcd = M.find(m => m.k === 'bcd'),
        ae = sum('bup') > 0,
        sp = rFin(),
        uF = bcd ? Math.min(1, 1 / Math.max(0.01, sp) / bcd.v) : 0;
      if (ae || bcd) {
        bU = WMX ? 1 : ae ? Math.min(1, 0.5 + uF) : uF;
        bEff = 1 + 0.3 * (1 + sum('beff')) * bU;
      }
    }
    exU = bU;
    if (CR.length && !part.min) {
      // 재사용 대기시간이 긴 공격은 그만큼 드물게 쓰므로 강화 횟수가 오래간다
      const s0 = rFin();
      for (const m of CR) {
        // PoB: 설정에서 함성 최대 효과(Condition:WarcryMaxHit)를 켰을 때만 유지율 100%
        const up = CF0 && CF0.warcryMode === 'MAX' ? 1 : Math.min(1, m.cnt / Math.max(0.01, s0) / m.cyc);
        if (!cond) m.up1 = up;
        if (m.gain) GC.push(['fire', m.gain * up]);
        exU = Math.max(exU, up);
      }
    }
    // PoB 4015~4060: 강화 공격 피해 증가 × 강화 유지율, 선조의 강화 피해 증가 × 선조의 강화 유지율 (공격 피해 증가로 더함)
    incC = sum('einc') * exU + sum('binc') * bU;
    const b0 = { ...dmg },
      tot = TY.reduce((a, t) => a + b0[t], 0);
    // 아탈루이의 사혈: 생명력 비용 20당 v%, 합계 최대 40% (PoB PerStat LifeCost, limitTotal)
    for (const m of M) if (m.k === 'gainLC') dmg[m.t[0]] += (tot * Math.min(40, m.v * Math.floor(lcOf() / 20 + 0.0001))) / 100;
    for (const m of M) if (m.k === 'gain') dmg[m.t[0]] += ((m.f === 'elemental' ? b0.fire + b0.cold + b0.lightning : m.f ? b0[m.f] : tot) * m.v) / 100;
    // 폭발 화살: 단계마다 피해의 일부를 화염으로 추가 획득. 화살은 한 단계만 넣고, 폭발은 최대 단계에서만 생기므로 최대 단계(4 + 퀄리티)를 넣는다
    {
      const v = K('detonating_arrow_all_damage_%_to_gain_as_fire_per_stage');
      if (v) GC.push(['fire', v * (/Explosion/.test(p.l) ? 4 + qAt(g, 'detonating_arrow_max_number_of_stages', qOf(r, g)) : 1)]);
    }
    for (const [t, v] of GC) dmg[t] += (tot * v) / 100;
    if (dMM)
      for (const d of dMM) {
        const c0 = { ...d },
          t0 = TY.reduce((a, t) => a + c0[t], 0);
        for (const m of M) if (m.k === 'gainLC') d[m.t[0]] += (t0 * Math.min(40, m.v * Math.floor(lcOf() / 20 + 0.0001))) / 100;
        for (const m of M) if (m.k === 'gain') d[m.t[0]] += ((m.f === 'elemental' ? c0.fire + c0.cold + c0.lightning : m.f ? c0[m.f] : t0) * m.v) / 100;
        for (const [t, v] of GC) d[t] += (t0 * v) / 100;
      }
    let fin = 1;
    if (!p.px) for (const [k, v] of p.k) if (/^(active_skill_damage|support_\w+_damage)_\+%_final$/.test(k)) fin *= 1 + v / 100;
    if (!p.px && P.k.dual && K('active_skill_damage_+%_final_while_dual_wielding'))
      fin *= 1 + K('active_skill_damage_+%_final_while_dual_wielding') / 100;
    const SG = p.sg
        ? (p.sg + M.reduce((s, m) => s + (m.k === 'proj' && !PX.includes(m) ? m.v : 0), 0)) * (p.sgd && P.k.dual ? p.sgd : 1) // PoB: 투사체 수는 소수 그대로
        : 0,
      both = SG ? Math.min(ON.ph || 1, SG) : 1, // PoB: 한 적에게 맞는 투사체는 1발(동시 적중 수 설정이 있을 때만 그만큼)
      sg = SG;
    const pre = {};
    for (const t of TY)
      pre[t] = dmg[t] * (p.cf || 1) * Math.max(0, 1 + (sum('inc', t) + incC + (sum('ps2d') ? sum('psp') : 0)) / 100) * mulM(t) * fin;
    if (wpn && !!BK.mm) pre.physical *= W.lo * (1 + sum('mm', 'minimum') / 100) + (1 - W.lo) * (1 + sum('mm', 'maximum') / 100);
    for (const m of M) if (m.k === 'zero') for (const t of m.t) pre[t] = 0;
    if (r.nomin && part.min) for (const t of TY) pre[t] = 0;
    for (const t of TY) {
      const v = sum('mx', t),
        lk = Math.min(100, sum('lky', t));
      if (pre[t] && (v || lk)) {
        const q =
            p.d[t] && p.d[t][0].length
              ? [at(p.d[t][0]), at(p.d[t][1])]
              : (wpn && W.rg && W.rg[t]) || [(W && W.lo) || 0.4, 1 - ((W && W.lo) || 0.4)],
          hi = q[1] / Math.max(1e-9, q[0] + q[1]),
          a = 1 - hi,
          b = hi * (1 + v / 100);
        pre[t] *= (a + b) * (1 - lk / 100) + (2 * (a / 3 + (2 * b) / 3) * lk) / 100;
      }
    }
    const accOf = () => {
      const prc = r.S.use.filter(z => !z.off).reduce((a, z) => a + [...(z.sup || []), ...(z.lin || [])].reduce((b, q) => b + q.s.s.filter(w => w[0] === 'support_precision_accuracy_rating_+%').reduce((c, w) => c + w[1], 0), 0), 0),
        dex = r.dex ?? D.C[r.o.cls].at[1] + 5 * r.cnt[1] + 20;
      return Math.floor((6 * (r.o.lv - 1) + 6 * dex + sum('acc') + ((W && W.acc) || 0)) * (1 + (sum('acci') + prc) / 100));
    };
    if (M.some(m => m.ag)) {
      const ac = accOf();
      for (const k in BK) if (BK[k].some(m => m.ag)) BK[k] = BK[k].map(m => (m.ag ? { ...m, v: m.v * Math.floor(ac / m.ag + 1e-4) } : m));
    }
    if (!!BK.ccset && P.k.spell) cc = Math.max(cc, 15);
    if (BK.ccw && wpn) cc = BK.ccw[0].v;
    let hc = 1;
    if (wpn) {
      // PoB: 명중 = 6×(레벨-1) + 민첩×6 + 추가 명중, 증가·정밀(보조 젬 버프) 적용 후 내림. 명중률은 % 단위 반올림(CalcDefence.lua 33)
      const fo = FOE[o.boss] || FOE[1],
        acc = accOf(),
        ev = fo.EV ?? Math.round(D.ME[(!fo.g && r.o.lv < 65 ? r.o.lv : fo.lv) - 1] * (1 + fo.ev / 100));
      hc = !!BK.hit || K('global_always_hit') ? 1 : Math.max(5, Math.min(100, Math.floor(((acc * 1.25) / (acc + ev * 0.3)) * 100 + 0.5))) / 100;
    }
    const no = !!BK.nocrit || !!r.nocrit;
    // PoB CalcOffence 4152~4163: 치명타 확률은 둘째 자리 반올림 후 상한, 치명타도 명중 판정을 한 번 더 하므로 명중률을 곱한다
    let cch = no ? 0 : (Math.min(100, Math.floor((cc + sum('ccb')) * (1 + sum('cc') / 100) * mul('ccm') * 100 + 0.5) / 100) / 100) * hc,
      cb = ((100 + sum('cdb') + (W && W.hh ? W.cdb || 0 : 0)) * (1 + sum('cd') / 100) * mul('cdm')) / 100 + sum('cdx') / 100;
    if (BK.cdset) cb = Math.max(...BK.cdset.map(m => m.v)) / 100 + sum('cdx') / 100;
    if (cch > 0 && !!BK.inev) {
      let q = 0;
      for (let i = 0; i < 100; i++) {
        const b = 1 - INEV * i;
        if (b <= 0) break;
        q += b * Math.pow(1 - cch, i) * cch;
      }
      cb *= q;
      cch = 1;
    }
    const cm = 1 + cch * cb;
    const foe = FOE[o.boss] || FOE[1],
      rs = { fire: foe.r[0], cold: foe.r[1], lightning: foe.r[2], chaos: foe.r[3] },
      CS = TY.forEach(t => {
        if (t !== 'physical') rs[t] -= sum('crs', t);
      }),
      NR =
        !!BK.nores &&
        ELS.forEach(t => {
          rs[t] = Math.min(0, rs[t]);
        }),
      lvE = !foe.g && r.o.lv < 65 ? r.o.lv : foe.lv;
    // 적출 광란 소모 증폭: PoB 스킬 증폭이라 방어도 계산과 상태 이상 원천 피해에도 들어간다 (스킬 목록 증폭 곱은 둘째 자리 반올림)
    // 저주 걸린 적 옵션은 저주를 걸 때만 (PoB Condition:Cursed)
    if (!M.some(m => m.g === 'curse' && !m.ec)) for (const k of ['crs', 'etk']) if (BK[k]) BK[k] = BK[k].filter(m => !m.ec);
    // 적이 받는 피해 증가: 저주(etk), 시듦(중첩당 floor(5×(1+시듦 효과 증가)), PoB 설정 중첩 수, 최대 10)
    const etk = sum('etk'),
      wStk = CF0 ? Math.min(10, Math.max(0, +CF0.multiplierWitheredStackCount || 0)) : 0,
      canW =
        !!BK.canw ||
        [...r.S.use, ...r.F]
          .filter(z => !z.off)
          .some(
            z =>
              (z.g.c && z.g.c.p.some(q => (q.k || []).some(w => WSTAT.test(w[0])))) ||
              [...(z.sup || []), ...(z.lin || [])].some(y => y.s.s.some(w => WSTAT.test(w[0])))
          ),
      wEff = canW && wStk ? Math.floor(5 * (1 + sum('wie') / 100) + 1e-9) * wStk : 0,
      DTK = 1 + (etk + wEff) / 100;
    const EVM = g.n === 'Eviscerate' && (cond || (CF0 && CF0.useFrenzyCharges)) ? Math.floor((1 + (12 - 1) * 0.025) * 100 + 0.5) / 100 : 1;
    let hit = 0;
    const by = {};
    const cr = !!BK.critres;
    for (const t of TY) {
      let f;
      if (t === 'physical') {
        const A = Math.max(0, (foe.A ?? Math.round(D.MA[lvE - 1] * (1 + foe.a / 100))) - sum('ignA')); // PoB: 적 방어도 기본값은 반올림
        // 방어도는 한 방이 클수록 덜 막으므로 치명타를 따로 계산한다
        const red = q => (q > 0 ? q * (1 - A / (A + 10 * q)) : 0),
          E = EVM;
        by[t] = (red(pre[t] * E) * (1 - cch) + red(pre[t] * E * (1 + cb)) * cch) / E;
        f = pre[t] ? by[t] / pre[t] / cm : 1;
      } else {
        const R = rs[t],
          iv = t === 'chaos' ? 0 : Math.min(100, sum('inv')) / 100,
          e = (1 - iv) * (1 - Math.max(Math.min(0, R), R - sum('pen', t)) / 100) + iv * (1 + R / 100);
        f = e;
        by[t] = cr && t !== 'chaos' ? pre[t] * (e * (1 - cch) + (1 - Math.min(0, R) / 100) * cch * (1 + cb)) : pre[t] * f * cm;
      }
      hit += by[t];
    }
    // 적이 받는 피해 증감(PoB 우버 보스 DamageTaken -70% 등)
    if (foe.dt) {
      hit *= 1 + foe.dt / 100;
      for (const t in by) by[t] *= 1 + foe.dt / 100;
    }
    if (etk || (BK.wch && wEff)) {
      hit = 0;
      for (const t in by) {
        by[t] *= 1 + (etk + (t === 'chaos' && BK.wch ? wEff : 0)) / 100;
        hit += by[t];
      }
    }
    const sh = cond && by.lightning > hit * 0.3 ? 1.2 : 1;
    hit *= sh;
    let evR = 1;
    if (g.n === 'Eviscerate' && (cond || (CF0 && CF0.useFrenzyCharges))) {
      const n = 12;
      evR = n / (1 + n / 5.8);
      const ev = EVM;
      hit *= ev;
      for (const t in by) by[t] *= ev;
    }
    // 지옥불 걸음: 희생의 불길마다 타격 3회 추가, 둘째 타격부터 공격 속도 113% 증폭. 피해 증폭은 불길 3개를 기준으로 자료(px)에 들어 있다
    if (g.n === 'Infernal Step') {
      const f = (CF0 && CF0.multiplierSacrificialFlame) || 3,
        n = 2 + 3 * f;
      rate *= n / (1 + (n - 1) / 2.13);
    }
    if (c.aa) rate = 1 / (1 / rate + c.aa / (1 + c.as / 100));
    rate *= Math.floor((1 + sum('spd') / 100) * mul('spdm') * evR * 100 + 0.5) / 100; // PoB CalcOffence 3171: 속도 증가×증폭(광란 소모 포함)은 둘째 자리 반올림
    if (sum('tct')) rate = 1 / (1 / rate + sum('tct'));
    let lim = '';
    if (wpn && W.rl && (D.BC[g.n] || g.n === 'Crossbow Shot')) {
      const L0 = D.BC[g.n] || D.BC['Basic Bolt'],
        n = (L0[Math.min(glv, L0.length) - 1] || 1) + K('base_number_of_crossbow_bolts'),
        rt =
          (W.rl / Math.max(0.1, 1 + (sum('spd') + sum('rls')) / 100) / (1 + K('active_skill_reload_speed_+%_final') / 100) / mul('spdm')) *
          (1 - Math.min(100, sum('irl')) / 100);
      rate = n / (n / rate + rt);
      lim = ['볼트', n, rt.toFixed(2)];
    }
    if (p.hr) rate *= p.hr;
    const spd = rate;
    if (c.cd && !p.nc) {
      const u = 1 / tick(c.cd / ((1 + sum('cdr') / 100) * mul('cdrm')), c.us);
      if (u < rate) {
        rate = u;
        lim = '재사용 대기시간';
      }
    }
    const eq = K('base_number_of_earthquakes_allowed');
    if (eq && /After/.test(p.l)) {
      const u = eq / (K('base_skill_detonation_time') / 1000);
      if (u < rate) {
        rate = u;
        lim = '균열 개수 제한';
      }
    }
    // 정해진 간격으로 때리는 스킬은 속도와 재사용 대기시간이 초당 명중 횟수를 바꾸지 않는다
    if (p.hf) {
      // 최소 집중 시간이 있는 스킬은 그보다 빨라지지 않을 뿐, 느린 무기로는 느려진다
      rate = p.hm ? Math.min(rate, p.hf) : p.hf;
      lim = '';
    }
    // 여진과 선조의 강화(강타 전용): 기본 30% 증폭, 전쟁의 주먹 III은 효과 2배, 발동 주기만큼만 반영
    let sl = 1,
      // PoB CalcOffence 1458: 양손 무기로 적중하는 스킬(display_skill_hits_with_both_weapons_when_dual_wielding)은 DPS 2배
      dw2 = P.k.dual && P.k.attack && !part.min && W && p.k.some(z => z[0] === 'display_skill_hits_with_both_weapons_when_dual_wielding') ? 2 : 1;
    if (P.k.slam && !part.min) {
      // PoB 0.28.1: 선조의 강화 증폭(FistOfWar·AncestralEmpowermentCombinedDamageEffect)은 적중 계산의 allMult(CalcOffence 4537)에 1로 들어가 DPS에 반영되지 않는다. 그대로 따른다
      void bEff;
      if (g.n !== 'Earthquake' || /Aftershock/.test(p.l)) sl *= 1 + (sum('aft') + aftC + qAt(g, 'slam_aftershock_chance_%', qOf(r, g))) / 100;
    }
    {
      const B = BK.brg;
      if (B && (PF === null || PF.includes('p'))) {
        const l = Math.min(40, B[0].v),
          cdp = l <= 20 ? 6 - 0.1 * (l - 1) : Math.max(2.6, 4.1 - 0.1 * (l - 20)),
          up = 1 / (1 + cdp + 0.7 * spd);
        sl *= 1 + 2 * 0.55 * up;
      }
    }
    // 위험 재무장: 확률만큼 한 번 더 터진다 (PoB Chance To Rearm)
    if ((g.st || []).includes('Hazard')) sl *= 1 + (sum('rearm') + qAt(g, 'hazard_rearm_surpassing_%_chance', qOf(r, g))) / 100;
    sl *= dw2;
    const nh = p.nh || p.nh1 || p.fk || K('display_statset_no_hit_damage') > 0,
      cloud = nh && /Gas Cloud/.test(p.l),
      burst = nh && /Poison Burst/.test(p.l),
      grd = /Ignited Ground/.test(p.l),
      mult = nh || grd ? 0 : sl,
      dps = hit * rate * hc * both * mult,
      x = {},
      xi = {};
    const av = { p: (pre.physical + pre.chaos) * cm, b: pre.physical * cm, i: pre.fire * cm };
    // PoB와 같은 순서: 확률 x 지속시간 x 명중 횟수로 평균 중첩을 구하고, 겹칠수록 큰 피해와 치명타 쪽으로 당긴다
    const lot = t => {
        if (dMM && dMM[1][t] > 0) return dMM[0][t] / (dMM[0][t] + dMM[1][t]);
        const q = wpn && W.rg && W.rg[t];
        return q && q[1] > 0 ? q[0] / (q[0] + q[1]) : wpn ? W.lo : 0.4;
      },
      am = (k, a) => M.reduce((s, m) => s + (m.k === k && (m.a === a || m.a === 'all') ? m.v : 0), 0) / 100,
      amm = (k, a) => M.reduce((s, m) => s * (m.k === k && (m.a === a || m.a === 'all') ? 1 + m.v / 100 : 1), 1);
    const ail = (a, base, per, dur0, ch, n, one) => {
      if (ch <= 0 || base <= 0 || (a === 'ignite' && sum('noig') > 0) || (a === 'bleed' && sum('nobl') > 0)) return;
      const mg = 1 + am('mag', a),
        mm = amm('magm', a) * (1 + (a === 'ignite' ? K('active_skill_ignite_effect_+%_final') : 0) / 100),
        fast = 1 + am('fast', a),
        dur = (dur0 * Math.max(0, 1 + am('adur', a)) * amm('adum', a)) / fast,
        ev = rate * hc * both * (mult || sl),
        st = one ? 1 : ch * ev * dur,
        sp = st / n,
        roll = sp > 1 ? (st - (n - 1) / 2) / (st + 1) : 0.5,
        lo = lot(a === 'ignite' ? 'fire' : 'physical'),
        rg = 2 * (lo + (1 - 2 * lo) * roll),
        cc2 = 1 - Math.pow(1 - cch, Math.max(sp, 1));
      xi[a] = { dur, st: Math.min(st, n), n, per: (rate * hc * both * (mult || sl) * ch) };
      x[a] =
        base *
        EVM *
        rg *
        (1 + cc2 * cb) *
        per *
        mg *
        mm *
        fast *
        Math.min(st, n) *
        DTK *
        (a === 'ignite' ? 1 - rs.fire / 100 : a === 'poison' ? 1 - rs.chaos / 100 : 1);
    };
    if (grd || (p.fk && !cloud && !burst)) ail('ignite', pre.fire, 0.2, 5, 1, 1, grd);
    else if (cloud || burst) {
      let n = 1 + sum('pst');
      if (!!BK.pst2) n *= 2;
      ail('poison', (pre.physical + pre.chaos) * (1 + K('active_skill_poison_effect_+%_final') / 100), 0.2, !!BK.pst2 ? 2 : 4, 1, n, cloud);
    }
    if (!nh && !grd) {
      const pc = K('global_poison_on_hit') ? 1 : Math.min(1, (sum('chp') + K('base_chance_to_poison_on_hit_%')) / 100);
      let n = 1 + sum('pst') + (P.k.dual ? K('number_of_additional_poison_stacks_while_dual_wielding') : 0);
      if (!!BK.pst2) n *= 2;
      if (K('poisons_you_inflict_can_stack_infintely') || K('display_fake_attack_hit_stacking_poison')) n = Infinity;
      const pe = 1 + K('active_skill_poison_effect_+%_final') / 100;
      ail('poison', (pre.physical + pre.chaos) * pe, 0.2, !!BK.pst2 ? 2 : 4, pc, n);
      ail(
        'bleed',
        pre.physical * (1 + K('active_skill_bleeding_effect_+%_final') / 100) * (1 + K('base_aggravate_bleeding_on_attack_hit_chance_%') / 100),
        0.3,
        8,
        Math.min(
          1,
          (K('global_bleed_on_hit')
            ? 100
            : 0 + sum('chb') + K('base_chance_to_inflict_bleeding_%') + (K('attacks_inflict_bleeding_on_hit') ? 100 : 0)) / 100
        ),
        1
      );
      if (pre.fire > 0 && !K('never_ignite')) {
        const f1 = q => (q / D.AT[lvE - 1]) * 20 * (1 + sum('flam') / 100) * mul('flamm'),
          av1 = f1(pre.fire * cm),
          oth = av1 * Math.max(rate * hc * both * mult * 8 - 1, 0);
        ail(
          'ignite',
          pre.fire,
          0.2,
          5,
          (Math.min(100, f1(pre.fire) + oth) * (1 - cch) + Math.min(100, f1(pre.fire * (1 + cb)) + oth) * cch) / 100,
          1
        );
      }
    }
    // 감전: 적이 받는 피해 증가. 확률·강도·지속시간은 PoB Data/Misc.lua (ShockChanceMultiplier 25, BaseShockMagnitude 20, BaseShockDuration 8)
    // 걸려 있는 시간 비율 = 지속시간 안의 타격 가운데 하나라도 감전을 걸 확률
    let shk = 1;
    if (!nh && !grd && pre.lightning > 0) {
      const c1 = q => Math.max(0, Math.min(1, ((q / D.AT[lvE - 1]) * 25 * (1 + sum('shc') / 100)) / 100)),
        hits = rate * hc * both * (mult || sl) * 8 * Math.max(0, 1 + am('adur', 'shock')),
        n0 = c1(pre.lightning),
        n1 = c1(pre.lightning * (1 + cb)),
        up = 1 - Math.pow(1 - (n0 * (1 - cch) + n1 * cch), hits),
        uc = 1 - Math.pow(1 - n1 * cch, hits);
      shk = 1 + Math.min(1, (20 * Math.max(0, up * (1 + sum('shm') / 100) + (uc * sum('shmc')) / 100)) / 100);
    }
    // 부패를 먹는 스킬: 같이 쓰는 스킬이 거는 부패가 먹는 양을 채우는 만큼만 추가 피해가 붙는다
    let dcy = 0;
    if (p.yd) {
      const U = [...r.S.use, ...r.F].filter(z => !z.off && z.g.c && !z.g.c.m),
        lv = (L, z) => L[Math.min(L.length, BL(r, z)) - 1] || 0,
        inf =
          U.reduce((s, z) => s + Math.max(0, ...z.g.c.p.map(q => (q.yi ? lv(q.yi, z) : 0))), 0) +
          Math.max(0, ...U.map(z => ([...(z.sup || []), ...(z.lin || [])].some(q => q.s.n === 'Decaying Hex') ? lv(D.PD, z) : 0)));
      dcy = Math.min(1, (inf * (1 + sum('dcy') / 100)) / at(p.yc)) * at(p.yd);
    }
    // 지속 피해 증폭: PoB ModList MoreInternal처럼 목록(보조 젬 / 캐릭터)마다 곱해 소수 둘째 자리 반올림
    const dotMore = t => {
      const G = { S: 1, O: 1 };
      for (const m of BK.more || NO)
        if ((!m.t || m.t.includes(t)) && !((m.nf && m.nf.includes('a')) || (m.ns && PF !== null && !PF.includes('d')))) G[m.sg ? 'S' : 'O'] *= Math.max(0.05, 1 + m.v / 100);
      for (const m of BK.dotm || NO) G[m.sg ? 'S' : 'O'] *= Math.max(0.05, 1 + m.v / 100);
      return (Math.floor(G.S * 100 + 0.5) / 100) * (Math.floor(G.O * 100 + 0.5) / 100);
    };
    for (const t in p.dot)
      if (p.dot[t].length) {
        const v = (at(p.dot[t]) + (t === 'chaos' ? dcy : 0)) / 60;
        x.dot =
          (x.dot || 0) +
          ((v *
            (p.cf || 1) *
            (1 +
              (sum('inc', t) -
                M.reduce(
                  (s, m) =>
                    s +
                    (m.k === 'inc' &&
                    ((m.nf && m.nf.includes('a')) || (m.ns && PF !== null && !PF.includes('d'))) &&
                    (!m.t || m.t.includes(t))
                      ? m.v
                      : 0),
                  0
                )) /
                100) *
            dotMore(t))) *
            DTK *
            (t === 'chaos' ? 1 - rs.chaos / 100 : t === 'physical' ? 1 : 1 - Math.max(Math.min(0, rs[t]), rs[t] - sum('pen', t)) / 100);
      }
    if (BK.nodot) for (const k in x) delete x[k];
    const cnt = g.n === 'Wolf Pack' ? 3 + Math.floor((glv - 1) / 6) : part.min && r.S.main ? r.S.main.n : 1,
      ex = Object.values(x).reduce((a, b) => a + b, 0);
    // 컬링 DPS: PoB CalcOffence 4363~4376, 6983 (적 등급 기준치 gameConstants CullingStrike*Threshold: 일반 35, 고유 5)
    const cuT = o.boss > 0 ? 5 : 35,
      cuC = BK.ccull ? Math.min(cuT, cuT * (1 - Math.pow(1 - cch, hc * rate * both * mult))) : 0,
      cu = mult > 0 ? Math.max(cuC, BK.cull ? cuT : 0) * (1 + sum('culli') / 100) : 0,
      cuM = 100 / (100 - cu);
    return { cu, sg, sl, hit, dps: (dps + ex) * cnt * cuM, hd: dps * cnt, x, xi, cch, cb, rate, spd, hc, glv, lim, by, sh, cnt, both, shk, lvE, hn: rate * hc * both * mult };
  }
  // 감전까지 넣은 DPS. 추천 점수에만 쓴다 (화면 DPS와 PoB 대조에는 넣지 않는다)
  const shocked = x => x.dps * (x.shk || 1);
  const mix = (a, b, w) => (a > 0 && b > 0 ? Math.pow(a, 1 - w) * Math.pow(b, w) : a * (1 - w) + b * w);
  function parts(g) {
    if (g.c.m) return g.c.m.g.p.map(p => ({ min: 1, p, l: g.c.m.n }));
    return g.c.p.filter(p => p.bm || Object.keys(p.d).some(t => p.d[t][0].length) || Object.keys(p.dot).length).map(p => ({ p, l: p.l }));
  }
  // 쌍수: PoB처럼 손마다 따로 계산해 평균 피해는 평균, 속도는 조화 평균으로 합친다 (CalcOffence combineStat)
  const cmb = (a, b) => {
    const A = a.rate,
      B = b.rate,
      w = (u, v) => (A + B > 0 ? (u * B + v * A) / (A + B) : (u + v) / 2),
      mn = (u, v) => (u + v) / 2,
      hm = (u, v) => (u > 0 && v > 0 ? 2 / (1 / u + 1 / v) : mn(u, v)),
      ob = (f, X, Y) => Object.fromEntries([...new Set([...Object.keys(X), ...Object.keys(Y)])].map(k => [k, f(X[k] || 0, Y[k] || 0)]));
    // 상태 이상: PoB CHANCE_AILMENT — 중첩이 가득 차는 비율만큼 센 손의 피해를 쓴다
    const x = ob(w, a.x, b.x);
    for (const k in a.xi || {})
      if (k in a.x && k in b.x) {
        const q = Math.min(1, a.xi[k].st / a.xi[k].n);
        x[k] = Math.max(a.x[k], b.x[k]) * q + Math.min(a.x[k], b.x[k]) * (1 - q);
      }
    const hd = w(a.hd, b.hd),
      cu = Math.max(a.cu || 0, b.cu || 0);
    return { ...a, cu, shk: mn(a.shk || 1, b.shk || 1), hit: mn(a.hit, b.hit), dps: (hd + Object.values(x).reduce((s, v) => s + v, 0) * a.cnt) * (100 / (100 - cu)), hd, x, cch: mn(a.cch, b.cch), cb: mn(a.cb, b.cb), rate: hm(A, B), spd: hm(a.spd, b.spd), hc: mn(a.hc, b.hc), by: ob(mn, a.by, b.by) };
  };
  const runW = (r, o, L, W, p, c) => (W && W.h && !p.min ? cmb(run(r, o, L, W.h[0], p, c), run(r, o, L, W.h[1], p, c)) : run(r, o, L, W, p, c));
  let CN = null; // 지금 계산 중인 노드 (생명력 비용 계산용)
  // 같은 빌드로 여러 번 계산할 때 생명력 비용(젬 레벨마다 하나)을 한 번만 구한다
  let LC = null;
  const lcKeep = nodes => {
    const m = new Map();
    return f => {
      const a = CN,
        b = LC;
      CN = nodes;
      LC = m;
      try {
        return f();
      } finally {
        CN = a;
        LC = b;
      }
    };
  };
  function calc(r, o, nodes) {
    CN = nodes;
    const kp = lcKeep(nodes);
    r.nocrit = hasN(r, o, nodes, 'Resolute Technique');
    r.nomin = /^Skeletal/.test(r.P.g.n) && hasN(r, o, nodes, 'Umbral Well');
    const { S, W } = sources(r, o, nodes),
      L = S.flatMap(s => s.L),
      ps = parts(r.P.g);
    if (!ps.length) return null;
    const Q0 = r.pk && r.pk.g === r.P.g.n ? r.pk : null,
      kx = x => {
        if (Q0) {
          const k = Q0.k;
          x.dps *= k;
          x.hit *= k;
          x.hd *= k;
          for (const t in x.by) x.by[t] *= k;
          for (const t in x.x) x.x[t] *= k;
        }
        return x;
      },
      c0 = !!(Q0 && Q0.c),
      k0 = Q0 ? Q0.k : 1;
    const R = kp(() => ps.map((p, i) => ({ i, l: p.l, a: kx(runW(r, o, L, W, p, c0)), b: kx(runW(r, o, L, W, p, true)) })));
    let m = o.part != null && R[o.part] ? o.part : R.reduce((b, x) => (x.a.dps > R[b].a.dps && !VAR.test(x.l) ? x.i : b), 0);
    const X = R[m];
    // 생명력 흡수와 적중 시 생명력 계산용 (def.js leechPs): 한 방 피해, 유형별 비율, 치명타, 초당 적중, 적 레벨
    r.hitS = { hit: X.a.hit, by: X.a.by, cc: X.a.cch, cb: X.a.cb, n: X.a.hn || 0, lv: X.a.lvE };
    let TG = null;
    const wo = f => {
      const Q = S.filter(s => !f(s)).flatMap(s => s.L);
      return kp(() => [runW(r, o, Q, W, ps[m], c0).dps * k0, runW(r, o, Q, W, ps[m], true).dps * k0]);
    };
    return {
      R,
      m,
      a: X.a,
      b: X.b,
      W,
      S,
      gain: f => {
        const [p, q] = wo(f);
        return [X.a.dps / Math.max(1, p) - 1, X.b.dps / Math.max(1, q) - 1];
      },
      // 패시브와 전직에서 고른 문구들(ln)이나 전직 노드(an)만 뺐을 때 줄어드는 DPS
      lose: f => {
        if (!TG) {
          TG = sources(r, { ...o, tg: 1 }, nodes);
          TG.v = TG.S.flatMap(s => s.L);
          TG.b = [runW(r, o, TG.v, W, ps[m], c0).dps, runW(r, o, TG.v, W, ps[m], true).dps];
        }
        const Q = TG.S.flatMap(s => (s.n === '패시브' || s.n === '전직' ? s.L.filter(m => !f(m)) : s.L));
        return [(TG.b[0] - runW(r, o, Q, W, ps[m], c0).dps) * k0, (TG.b[1] - runW(r, o, Q, W, ps[m], true).dps) * k0];
      }
    };
  }
  // 단계별 보조 젬: 소켓 수(쥬얼러 오브 25/45/65)와 미가공 보조 젬 드롭 레벨(1/16/33/45/55)로 나눈다
  const STG = [
      [1, 2, 1],
      [16, 2, 2],
      [25, 3, 2],
      [33, 3, 3],
      [45, 4, 4],
      [55, 4, 5],
      [65, 5, 5]
    ],
    root = n => n.replace(/ (I|II|III|IV|V)$/, '').replace(/^Pure /, '');
  function lower(s, tier, g) {
    if (s.L) return null;
    if (s.T > 0 && s.T <= tier) return s;
    const L = D.P.filter(q => q.f === s.f && !q.L && q.T > 0 && q.T <= tier && root(q.n) === root(s.n) && E.fits(g, q));
    return L.sort((a, b) => b.T - a.T)[0] || null;
  }
  function stages(r) {
    const g = r.P.g,
      need = GL[Math.max(0, (g.T || 1) - 1)],
      o = { boss: 1, q: 0.75, uni: false },
      nodes = r.T.order,
      r0 = { ...r, U: { main: [], alt: [], lin: [] } },
      ps = parts(g);
    let f = () => 1,
      base = [];
    if (ps.length) {
      r.nocrit = hasN(r, o, nodes, 'Resolute Technique');
      const { S, W } = sources(r0, o, nodes);
      base = S.flatMap(s => s.L);
      const m = ps
        .map((p, i) => [VAR.test(p.l) && ps.length > 1 ? -1 : run(r, o, base, W, p, false).dps, i])
        .sort((a, b) => b[0] - a[0])[0][1];
      f = L => mix(run(r, o, L, W, ps[m], false).dps, run(r, o, L, W, ps[m], true).dps, 0.4) || 1;
    }
    const pick = (cand, n) => {
      const out = [],
        F = new Set();
      let L = base,
        cur = f(L);
      while (out.length < n) {
        let b = null,
          bs = -1e9;
        for (const z of cand) {
          const k = z.s.f || z.s.n;
          if (F.has(k)) continue;
          const M = supMods(z.s, r.P),
            v = Math.min(80, (f([...L, ...M]) / cur - 1) * 100),
            sc = v + (z.pct || 0) * 0.25 + (z.fin ? 25 : 0);
          if (sc > bs) {
            bs = sc;
            b = { ...z, M };
          }
        }
        if (!b) break;
        F.add(b.s.f || b.s.n);
        out.push(b);
        L = [...L, ...b.M];
        cur = f(L);
      }
      return out;
    };
    const last = pick(
        r.U.main.map(z => ({ ...z, fin: 1 })),
        5
      ),
      pool = [...r.U.main.map(z => ({ ...z, fin: 1 })), ...r.U.alt],
      rows = [];
    let prev = [];
    for (let i = 0; i < STG.length; i++) {
      const [lv, n, t] = STG[i],
        end = STG[i + 1] ? STG[i + 1][0] - 1 : 100;
      if (end < need) continue;
      const cand = [];
      for (const z of pool) {
        const q = lower(z.s, t, g);
        if (q && !cand.some(c => c.s.f === q.f)) cand.push({ s: q, pct: z.pct, fin: z.fin });
      }
      let sel =
        i === STG.length - 1 && cand.filter(c => c.fin).length >= last.length
          ? last.map(z => ({ s: lower(z.s, t, g) || z.s }))
          : pick(cand, n);
      if (sel.length < n) {
        const F = new Set(sel.map(z => z.s.f));
        const more = D.P.filter(s => !s.L && s.T > 0 && s.T <= t && !F.has(s.f) && E.fits(g, s) && E.canUse(g, s, { el: r.P.el, team: E.teamConds(r), picked: sel.map(z => z.s) }))
          .map(s => ({ s, v: E.supScore(s, r.P, g), pct: 0 }))
          .filter(z => z.v > 8)
          .sort((a, b) => b.v - a.v)
          .slice(0, 10);
        sel = [...sel, ...pick(more, n - sel.length)];
      }
      const st = sel.map(z => ({ s: z.s, ch: !prev.some(p => p.s.n === z.s.n) ? (prev.some(p => p.s.f === z.s.f) ? 2 : 1) : 0 }));
      if (rows.length && st.length === prev.length && st.every(z => !z.ch)) {
        rows[rows.length - 1].to = end;
        continue;
      }
      rows.push({ lv: Math.max(lv, need), to: end, n, t, g: st });
      prev = st;
    }
    return { need, rows, order: last };
  }
  // 고유가 주는 스킬의 1회 피해. 발동 빈도는 알 수 없어 DPS에 더하지 않는다
  function granted(r, name, o, nodes, me) {
    const G = D.GS[name];
    if (!G || !G.c.p.length) return null;
    const g = { n: name, g: G.g, st: G.st, d: G.d, w: '', ty: '', mt: [], r: [0, 0, 0], sp: 0, c: G.c };
    const P = E.profile(r.o, g);
    if (P.minion) return null;
    P.weapon = r.P.weapon;
    P.crit = r.P.crit;
    const q = {
      ...r,
      P,
      gl: me && me.lv > 1 ? me.lv : 0,
      U: { main: (me ? me.sup : []).filter(s => !s.L).map(s => ({ s, v: 0, pct: 0 })), alt: [], lin: [] }
    };
    const x = calc(q, o, nodes);
    // 광휘처럼 '준 것처럼 점화'만 하는 스킬(fk)은 명중 피해 대신 점화 초당 피해를 넘긴다
    const fk = G.c.p.some(p => p.fk);
    return x && x.a.hit > 0
      ? { hit: x.a.hit * x.a.hc, cd: G.c.cd || 0, by: x.a.by, b: x.b.hit * x.b.hc, sl: x.a.sl, glv: x.a.glv, ...(fk ? { fk: 1, ig: x.a.x?.ignite || 0, igb: x.b.x?.ignite || 0 } : {}) }
      : null;
  }
  // 보조 젬을 실제 DPS 증가량으로 다시 고른다
  function pickSup(r) {
    const ps = parts(r.P.g);
    if (!ps.length) return null;
    const o = { boss: 1, q: 0.75, uni: false },
      nodes = r.T.order,
      keep = r.U;
    r.U = { main: [], alt: [], lin: [] };
    r.nocrit = hasN(r, o, nodes, 'Resolute Technique');
    const { S, W } = sources(r, o, nodes),
      base = S.flatMap(s => s.L);
    const f = L => Math.max(...ps.map(p => mix(run(r, o, L, W, p, false).dps, run(r, o, L, W, p, true).dps, 0.26)));
    const team = E.teamConds(r),
      can = (s, L) => E.canUse(r.P.g, s, { el: r.P.el, team, picked: L.map(q => q.s) });
    const C = D.P.filter(s => !s.L && s.T > 0 && E.fits(r.P.g, s))
        .map(s => ({ s, v: E.supScore(s, r.P, r.P.g), M: supMods(s, r.P) }))
        .map(z => ({ ...z, cd: z.M.some(m => m.c) && !z.M.some(m => !m.c && m.v > 0) }))
        .filter(z => z.v > 3)
        .sort((a, b) => b.v - a.v)
        .filter((z, i, A) => can(z.s, []) || A.some(q => q !== z && can(z.s, [q]))) // 혼자 되거나, 다른 보조젬 하나가 조건을 만들어 주는 것
        .slice(0, 26),
      F = new Set(),
      out = [];
    let L = base,
      cur = f(L);
    if (!(cur > 0)) {
      r.U = keep;
      return null;
    }
    while (out.length < 8) {
      let b = null,
        bs = -1;
      for (const z of C) {
        const fm = z.s.f || z.s.n;
        if (
          F.has(fm) ||
          (z.cd && out.filter(q => q.cd).length >= 1 && out.length < 5) ||
          (/Attunement/.test(z.s.n) && out.some(q => /Attunement/.test(q.s.n))) ||
          !can(z.s, out) ||
          out.some(q => !can(q.s, [...out, z])) // 이 젬이 막는 조건 때문에 앞에서 고른 젬이 못 쓰게 되면 안 됨
        )
          continue;
        const g = (f([...L, ...z.M]) / cur - 1) * E.PRAC(z.s),
          sc = g * 100 * 0.8 + z.v * 0.2 * E.PRAC(z.s);
        if (z.v > -5 && sc > bs) {
          bs = sc;
          b = z;
        }
      }
      if (!b || bs < 1) break;
      F.add(b.s.f || b.s.n);
      out.push(b);
      if (out.length <= 5) {
        L = [...L, ...b.M];
        cur = f(L);
      }
    }
    // 앞 5개만 실제로 꽂으므로, 뒤쪽 대안이 만들어 주던 조건에 기대지 않는지 다시 본다
    const main = out.slice(0, 5).filter((z, i, A) => can(z.s, A));
    return { main, alt: out.slice(5, 8).filter(z => can(z.s, main)), lin: keep.lin.filter(z => can(z.s, main)) };
  }
  // 옵션 묶음 하나를 더했을 때의 가치: DPS 증가율 + 방어·유틸 점수
  function nodeVal(r, lineScore, o1) {
    const ps = parts(r.P.g);
    if (!ps.length) return null;
    const met = E.metLines(r),
      o = { ...(o1 || { boss: 1, q: 0.75, uni: false }), met },
      P = r.P,
      nodes = r.T.order;
    r.nocrit = hasN(r, o, nodes, 'Resolute Technique');
    const { S, W } = sources(r, o, nodes),
      base = S.flatMap(s => s.L),
      kp = lcKeep(nodes);
    const m = kp(() => ps.map((p, i) => [run(r, o, base, W, p, false).dps, i]))
        .filter(z => !VAR.test(ps[z[1]].l))
        .sort((a, b) => b[0] - a[0])[0],
      p = ps[m ? m[1] : 0],
      f = L => kp(() => mix(shocked(run(r, o, L, W, p, false)), shocked(run(r, o, L, W, p, true)), 0.4)),
      cur = f(base);
    if (!(cur > 0)) return null;
    const sm = SMALL(r),
      sv = svOf(r, nodes),
      have = new Set(nodes.map(i => (E.N.get(i)._s || E.N.get(i).s).join())),
      memo = new Map();
    return st => {
      const k = st.join();
      let v = memo.get(k);
      if (v !== undefined) return v;
      v = 0;
      const M = [],
        TXT = new Map();
      const SL = [];
      // 이 빌드가 만들 수 없는 조건을 요구하는 문구는 값이 없다
      for (const i of met(st)) {
        const L = P1(D.S[i][0], P);
        if (L.length) {
          M.push(...L);
          for (const x of L) TXT.set(x, D.S[i][0]);
        } else if (sv && sv.on(i)) SL.push(i);
        else v += lineScore(D.S[i][0], P);
      }
      if (SL.length) v += 460 * P.svW * sv.gain(SL);
      if (M.length) {
        let g;
        if (have.has(k)) {
          const B = base.slice();
          let ok = 1;
          for (const x of M) {
            let j = B.indexOf(x);
            if (j < 0 && SCM.has(x)) j = B.indexOf(SCM.get(x));
            // 조건부 옵션은 sources()가 문구(tx)를 붙여 복사해 두므로 문구로 찾는다
            if (j < 0 && x.c) j = B.findIndex(y => y.tx === TXT.get(x) && y.k === x.k && (y.v === x.v || sm > 1));
            if (j < 0) ok = 0;
            else B.splice(j, 1);
          }
          g = ok ? cur / Math.max(1, f(B)) - 1 : f([...base, ...M]) / cur - 1;
        } else g = f([...base, ...M]) / cur - 1;
        v += g * 100 * 4.6 * P.offW;
      }
      memo.set(k, v);
      return v;
    };
  }
  // 생존 옵션은 실제로 버티는 양이 얼마나 느는지로 값을 매긴다. 조건부처럼 계산이 안 되는 옵션은 lineScore로 남긴다
  function svOf(r, nodes) {
    if (!api.surv) return null;
    const P = r.P,
      B = P._sv || (P._sv = new Map()),
      run = L => {
        r.xL = L;
        try {
          return api.surv.run(r, nodes);
        } finally {
          delete r.xL;
        }
      },
      base = run(null),
      G = new Map();
    const g1 = i => {
        let v = G.get(i);
        if (v === undefined) {
          v = Math.log(run([D.S[i][0]]) / base);
          G.set(i, v);
        }
        return v;
      },
      gain = L => L.reduce((a, i) => a + g1(i), 0);
    return {
      base,
      gain,
      on: i => {
        let v = B.get(i);
        if (v === undefined) {
          // 플라스크 회복은 생존력 계산이 읽으므로, 더 늘지 않으면(한 번에 가득 참, 카오스 면역) 그대로 0이다
          v = /^[\d.]+% increased Life (?:and Mana )?Recovery from Flasks$/i.test(D.S[i][0].replace(/\[(?:[^\]|]*\|)?([^\]]*)\]/g, '$1')) || (/life|mana|armour|evasion|energy shield|block|threshold|strength/i.test(D.S[i][0]) && Math.abs(g1(i)) > 1e-5);
          B.set(i, v);
        }
        return v;
      }
    };
  }
  function objective(r, lineScore, o1) {
    const ps = parts(r.P.g);
    if (!ps.length) return null;
    const met = E.metLines(r),
      o = { ...(o1 || { boss: 1, q: 0.75, uni: false }), met },
      P = r.P,
      nodes = r.T.order;
    r.nocrit = hasN(r, o, nodes, 'Resolute Technique');
    const { S, W } = sources(r, o, nodes),
      L = S.flatMap(s => s.L);
    let b = 0;
    lcKeep(nodes)(() =>
      ps.forEach(p => {
        if (!VAR.test(p.l) || ps.length === 1) b = Math.max(b, mix(shocked(run(r, o, L, W, p, false)), shocked(run(r, o, L, W, p, true)), 0.4));
      })
    );
    if (!(b > 0)) return null;
    let d = 0;
    const sv = svOf(r, nodes);
    for (const i of nodes) {
      const n = E.N.get(i);
      if (n.t === 4) d += 14;
      else if (n.t !== 3) for (const s of met(n._s || n.s)) if (!P1(D.S[s][0], P).length && !(sv && sv.on(s))) d += lineScore(D.S[s][0], P);
    }
    return 460 * (P.offW * Math.log(b) + (sv ? P.svW * Math.log(sv.base) : 0)) + d;
  }
  // 스킬별로 장비와 노드가 올려 주는 젬 레벨. 젬 태그(lt)를 낱말 단위로 맞춘다
  const lvSum = (L, g) => {
    const W = new Set(g.lt || (g.g + ', ' + g.st.join(', ')).toLowerCase().split(/[ ,]+/));
    return L.reduce((a, l) => {
      const m = l.match(/^\+\(?(\d+)(?:-(\d+)\))? to Level of all (.*?) ?Skill(?:s| Gems)$/i);
      return m &&
        m[3]
          .toLowerCase()
          .split(/[ ,]+/)
          .every(w => !w || w === 'and' || W.has(w))
        ? a + (+m[1] + +(m[2] || m[1])) / 2
        : a;
    }, 0);
  };
  const lvPlus = (r, o, nodes) => {
    const L = txt(r, o, nodes, r.E, o.uni);
    return g => Math.round(lvSum(L, g));
  };
  // 적이 플레이어를 때리는 평균 피해 추정치(역방향). monsterDamageTable(D.MD) × 등급 배율 기반
  // 개별 보스 스킬 데이터가 아닌 "레벨+등급" 범용 근사치이며, def.js의 ph/hit/ch(생존 가능 최대 피해)와 비교하는 용도
  function foeHit(foe, lv = foe.lv) {
    if (!D.MD) return null;
    const tier = foe.tier || (foe.g ? 'pinnacle' : 'none'),
      i = Math.max(0, Math.min(D.MD.length - 1, Math.round(lv) - 1)),
      base = D.MD[i] * 1.5 * (BOSS_DMG_MULT[tier] ?? BOSS_DMG_MULT.none);
    return {
      tier,
      dmg: Math.round(base), // 물리/원소 공통(PoB는 보스 등급별 placeholder를 단일 피해량으로 취급)
      chaos: Math.round(base / (BOSS_CHAOS_DIV[tier] ?? 2.5)),
      pen: BOSS_PEN[tier] ?? 0
    };
  }
  const api = { shocked, lvPlus, lvSum, lower, ON, mix, cry, FOE, GL, parts, stages, granted, objective, nodeVal, calc, pickSup, parse, P1, supMods, foeHit };
  return api;
}
if (typeof module !== 'undefined') module.exports = makeCalc;
