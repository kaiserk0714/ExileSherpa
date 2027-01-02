// 전직·장비가 주는 스킬 가운데 엔진 스킬 목록에 없는 것을 부여 스킬(D.GU)로 붙인다. 사이트와 시뮬레이션 도구가 같이 쓴다
// 메카닉 자료(M)가 1순위: 부여 관계(노드·장비 → 스킬)와 태그(메타·반려수 등)는 M에서 가져온다 (cowork/rule.md)
// 게임 자료(D.S 문구)에서만 찾은 부여 스킬도 빠뜨리지 않고 붙이되, 근거에 '메카닉 자료에 없음'으로 표시하고 D.GUgap에 남긴다
// 계산 자료가 없는 부여 스킬(광휘, 온기 같은 유지형·버프)은 빈 계산 자료로 붙인다. DPS·생존 계산에는 안 들어간다
function addGranted(D, M) {
  if (!M) throw new Error('메카닉 자료가 없어 부여 스킬을 만들 수 없어요 (addGranted)');
  const kz = t => String(t).toLowerCase().replace(/[^a-z0-9]/g, ''),
    had = new Set(D.G.map(g => kz(g.n))),
    R9 = /^Grants Skill: (?:Level \(?[\d-]+\)? )?(.+)$/,
    nk = t => String(t || '').replace(/^스킬 부여: (?:레벨 \(?[\d-]+\)? |\(?[\d-]+\)?레벨 )?/, ''),
    Z = new Map(),
    put = (n, k, v, ko, src) => {
      if (!n || had.has(kz(n))) return;
      const key = kz(n);
      const z = Z.get(key) || { n, k: ko || n, gr: {}, src: [] };
      if (ko && z.k === z.n) z.k = ko;
      (z.gr[k] = z.gr[k] || []).includes(v) || z.gr[k].push(v);
      if (src) z.src.push(src);
      Z.set(key, z);
    };
  // 1) 메카닉 자료: 노드·장비가 주는 스킬
  for (const g of M.granted())
    for (const f of g.from) put(g.name, f.type === 'item' ? 'u' : 'a', f.type === 'item' ? f.name : f.name, g.name_ko, f.src);
  // 2) 게임 자료 문구에서만 찾은 것 (메카닉 자료에 없음)
  const gap = [];
  const fromD = (i, k, v) => {
    const m = R9.exec(D.S[i]?.[0] || '');
    if (!m || had.has(kz(m[1]))) return;
    if (!Z.has(kz(m[1]))) gap.push({ n: m[1], k, v });
    put(m[1], k, v, nk(D.S[i][1]), { file: 'data.json', id: k === 'u' ? `U/${v}` : `A/${v}`, field: 'S', note: Z.has(kz(m[1])) ? '' : '메카닉 자료에 없음' });
  };
  for (const u of D.U) for (const i of u.m) fromD(i, 'u', u.n);
  for (const L of Object.values(D.A || {})) for (const n of L) for (const i of n[6] || []) fromD(i, 'a', n[0]);
  D.GUgap = gap;
  const dm = c => !!c?.p?.some(p => p.bm || Object.keys(p.d || {}).length || Object.keys(p.dot || {}).length);
  D.GU = [...Z.values()].map(z => {
    const G = D.GS?.[z.n],
      ok = dm(G?.c),
      T = M.tags(z.n),
      types = [...new Set([...(G?.st || []), ...M.ownTypes(z.n)])],
      minion = types.includes('Minion') || types.includes('Companion');
    return {
      n: z.n,
      k: z.k,
      id: 'Granted/' + z.n,
      ty: ok ? (G.st.includes('Attack') ? 'Attack' : G.st.includes('Spell') ? 'Spell' : 'Buff') : minion ? 'Minion' : 'Buff',
      g: (ok && G.g) || '',
      w: '',
      r: [0, 0, 0],
      T: 1,
      // 스킬 유형: 게임 계산 자료 + 메카닉 태그·PoB 스킬 유형. 반려수(종자 등)는 메타·반려수·소환수로 들어온다
      st: ok ? [...new Set([...G.st, ...T.filter(t => t === 'Meta' || t === 'Companion')])] : minion ? types : ['Buff', 'Persistent', ...(T.includes('Meta') ? ['Meta'] : [])],
      mt: [],
      d: G?.d || '',
      sp: 0,
      cs: 0,
      cc: 0,
      v: '',
      e: '',
      c: ok ? JSON.parse(JSON.stringify(G.c)) : { ct: 0, as: 0, aa: 0, cd: 0, us: 1, p: [] },
      gr: z.gr,
      ut: 1,
      src: z.src
    };
  });
  D.GR = [...(D.GR || []), ...D.GU];
  D.G = [...D.G, ...D.GU];
}
// 부위에 실제로 낀 아이템: 수치를 고친 고유, 불러온 내 장비 순. 없으면 null
function imOf(s, u) {
  return u && s.imu && s.imu.u === u ? s.imu : s.im && (u ? s.im.u === u : !s.im.u) ? s.im : null;
}
// 칼란드라의 손길: 반대쪽 반지를 그대로 한 번 더 낀 것으로 본다. 둘 다 칼란드라면 투영할 게 없다
const MIRN = "Kalandra's Touch";
function mirE(E, uni) {
  uni = uni || {};
  const s = E.find(s => /^Ring [12]$/.test(s.id) && uni[s.id] && uni[s.id].n === MIRN),
    o = s && E.find(z => z !== s && /^Ring [12]$/.test(z.id));
  if (!s || !o || (uni[o.id] && uni[o.id].n === MIRN)) return { E, uni };
  const u = { ...uni };
  if (uni[o.id]) u[s.id] = uni[o.id];
  else delete u[s.id];
  const E2 = E.map(z => (z === s ? { ...o, id: s.id, name: s.name, mir: o.id } : z));
  E2.swap = E.swap;
  return { E: E2, uni: u };
}
// 옵션 줄 풀어 쓰기: 노드 할당, 소켓당 옵션, 촉매, 친화, 마법사의 유산 (PoB와 같은 규칙)
const AFFI = {
  'greater aegis affinity': [
    'energy_shield',
    [
      '15% of Elemental Damage taken Recouped as Energy Shield',
      '+100 to maximum Energy Shield',
      '20% increased Energy Shield Recharge Rate',
      '16% faster start of Energy Shield Recharge',
      '-0.3 seconds to Energy Shield Recharge delay if all Equipped Armour Items grant Energy Shield',
      '70% increased Energy Shield from Equipped Body Armour',
      '3% increased Energy Shield Recharge Rate per 5% missing Energy Shield'
    ]
  ],
  'greater agility affinity': [
    'speed',
    [
      '15% increased Slowing Potency of Debuffs on You',
      'Debuffs on you expire 20% faster',
      '4% increased Movement Speed',
      'Buffs on you expire 20% faster',
      'Ignore all Movement Penalties from Armour',
      '6% increased Skill Speed',
      'When you stop Sprinting, gain Onslaught for 4 seconds if you were Sprinting for at least 4 seconds'
    ]
  ],
  'greater anima affinity': [
    'mana',
    [
      '+60 to maximum Mana',
      '20% of Damage taken Recouped as Mana',
      '12% of Damage is taken from Mana before Life',
      '3% increased Mana Regeneration Rate per 10% missing Mana',
      '6% increased maximum Mana',
      '20% increased Mana Recovery rate',
      'Gain Arcane Surge for 8 seconds after spending a total of 100% of your maximum Mana'
    ]
  ],
  'greater arcana affinity': [
    'caster',
    [
      '16% increased Spell Damage',
      '16% increased Cost Efficiency of Spells',
      '8% increased Cast Speed',
      '16% increased Skill Effect Duration',
      "4% increased Cast Speed for each different Spell you've Cast in the last eight seconds",
      'Every 7 seconds the next Spell you cast yourself ignores upfront Costs',
      '+1 to Level of all Spell Skills'
    ]
  ],
  'greater assault affinity': [
    'attack',
    [
      '16% increased Attack Damage',
      '16% increased Cost Efficiency of Attacks',
      '20% increased Accuracy Rating',
      '12% increased Area of Effect for Attacks',
      '1% increased Attack per Attack used Recently, up to a maximum of 12%',
      'Cannot be Light Stunned while Attacking',
      '+1 to Level of all Attack Skills'
    ]
  ],
  'greater bewitchment affinity': [
    'curse',
    [
      '15% increased Mana Cost Efficiency of Curses',
      '35% reduced effect of Curses on you',
      '12% increased Curse Magnitudes',
      'Corpses of enemies you Curse are Destroyed on kill',
      '18% increased Area of Effect of Curses',
      'Curses have no Activation Delay while you are on Low Mana',
      '+1 to Level of all Curse Skills'
    ]
  ],
  'greater defiance affinity': [
    'resistance',
    [
      '+12% to all Elemental Resistances',
      '20% increased Elemental Ailment Threshold',
      '+1% to all maximum Resistances',
      '30% reduced duration of Ailments on you',
      'Your Elemental Resistances cannot be lowered by Curses',
      '33% increased Elemental Resistances',
      '5% of Physical Damage from Hits taken as Damage of a Random Element'
    ]
  ],
  'greater elusion affinity': [
    'evasion',
    [
      '30% increased Blind Effect',
      '+200 to Evasion Rating',
      '10% increased Deflection Rating',
      'Prevent +2% of Damage from Deflected Hits',
      '5% increased Movement Speed if all Equipped Armour Items grant Evasion Rating',
      '50% increased Evasion Rating from Equipped Body Armour',
      "+400 to Evasion Rating if you've Deflected a Hit Recently"
    ]
  ],
  'greater entropy affinity': [
    'chaos',
    [
      '11% increased Withered Magnitude',
      '+17% to Chaos Resistance',
      '+1% to Maximum Chaos Resistance',
      'Gain 11% of Damage as Extra Chaos Damage',
      '37% increased Decay inflicted',
      'Chaos Resistance of Enemies in your Presence is 0',
      '+1 to Level of all Chaos Skills'
    ]
  ],
  'greater fulmination affinity': [
    'lightning',
    [
      '+20% to Lightning Resistance',
      '33% reduced effect of Shock on you',
      '+1% to Maximum Lightning Resistance',
      'Gain 10% of Damage as Extra Lightning Damage',
      'Hits Ignore enemy Lightning Resistance',
      'Lightning Damage is Lucky against Electrocuted targets',
      '+1 to Level of all Lightning Skills'
    ]
  ],
  'greater glacial affinity': [
    'cold',
    [
      '+20% to Cold Resistance',
      '33% reduced Freeze Duration on you',
      '+1% to Maximum Cold Resistance',
      'Gain 10% of Damage as Extra Cold Damage',
      'Hits Ignore enemy Cold Resistance',
      'Enemies Frozen by you take 12% increased Damage',
      '+1 to Level of all Cold Skills'
    ]
  ],
  'greater impact affinity': [
    'physical',
    [
      '50% increased Duration of Bleeding on You',
      '40% increased Stun Buildup',
      '20% increased Global Physical Damage',
      'Gain 10% of Damage as Extra Physical Damage',
      'Hits have 20% chance to ignore Enemy Monster Physical Damage Reduction',
      '30% increased Stun Threshold',
      '+1 to Level of all Physical Skills'
    ]
  ],
  'greater influence affinity': [
    'aura',
    [
      'Allies in your Presence have 50% reduced duration of Ailments on them',
      '20% increased Presence Area of Effect',
      'Allies in your Presence have 50% increased Stun and Ailment Threshold',
      '8% increased Reservation Efficiency of Aura Skills',
      'Allies in your Presence have +2% to maximum Elemental Resistances',
      'Aura Skills have 16% increased Magnitudes',
      '+1 to Level of all Aura Skills'
    ]
  ],
  'greater leadership affinity': [
    'minion',
    [
      'Minions have +20% to all Elemental Resistances',
      'Minions have 16% increased maximum Life',
      'Minions deal 18% increased Damage',
      'Minions Revive 12% faster',
      "Minions don't die until 4 seconds after their Life is reduced to 0",
      '6% increased Reservation Efficiency of Minion Skills',
      'Your Minions are Gigantic'
    ]
  ],
  'greater menace affinity': [
    'critical',
    [
      'Hits against you have 25% reduced Critical Damage Bonus',
      '12% increased Critical Hit Chance',
      '20% increased Accuracy Rating',
      '12% increased Critical Damage Bonus',
      '1% increased Critical Damage Bonus per 333 Accuracy Rating',
      '+2% to Critical Hit Chance',
      'Critical Strikes have Culling Strike'
    ]
  ],
  'greater molten affinity': [
    'fire',
    [
      '+20% to Fire Resistance',
      '33% reduced Magnitude of Ignite on you',
      '+1% to Maximum Fire Resistance',
      'Gain 10% of Damage as Extra Fire Damage',
      '',
      'Fire Skills Cover Enemies in Ash for 4 seconds on Hit',
      '+1 to Level of all Fire Skills'
    ]
  ],
  'greater resilience affinity': [
    'armour',
    [
      '+20% of Armour also applies to Chaos Damage',
      '+200 to Armour',
      'Ignore all Movement Penalties from Armour',
      '+300 to Stun Threshold',
      '20% of Armour also applies to Elemental Damage for each of your Elemental Resistances which is below 50%',
      '50% increased Armour from Equipped Body Armour',
      'Gain 6% of the total Armour on your Equipped Items as Guard for 8 seconds every 8 seconds'
    ]
  ],
  'greater vitae affinity': [
    'life',
    [
      '+60 to maximum Life',
      '12% of Damage taken Recouped as Life',
      'Regenerate 1% of maximum Life per second',
      '3% increased Life Recovery rate per 5% missing Unreserved Life',
      '6% increased maximum Life',
      '2% chance to Recover all Life when you Kill an Enemy',
      'Recover 100% of your maximum Life on reaching Low Life, no more than once every 30 seconds'
    ]
  ],
  'greater wasting affinity': [
    'ailment',
    [
      '18% reduced duration of Ailments on you',
      'Damaging Ailments deal damage 10% faster',
      '12% increased Duration of Damaging Ailments on Enemies',
      '20% increased chance to inflict Ailments against Rare or Unique Enemies',
      '33% increased Magnitude of Damaging Ailments you inflict with Opening Blows',
      'Remove all Damaging Ailments when you reach Low Life',
      '33% increased Magnitude of Damaging Ailments you inflict on targets which are on Low Life'
    ]
  ],
  'lesser aegis affinity': [
    'energy_shield',
    ['12% increased maximum Energy Shield', '+50 to maximum Energy Shield', '8% faster start of Energy Shield Recharge']
  ],
  'lesser agility affinity': ['speed', ['4% increased Skill Speed', '2% increased Movement Speed', '8% increased Cooldown Recovery Rate']],
  'lesser anima affinity': ['mana', ['+30 to maximum Mana', '8% of Damage taken Recouped as Mana', '20% increased Mana Regeneration Rate']],
  'lesser arcana affinity': ['caster', ['2% increased Cast Speed', '8% increased Spell Damage', '8% increased Cost Efficiency of Spells']],
  'lesser assault affinity': [
    'attack',
    ['8% increased Attack Damage', '2% increased Attack Speed', '8% increased Cost Efficiency of Attacks']
  ],
  'lesser bewitchment affinity': [
    'curse',
    ['25% reduced effect of Curses on you', '8% faster Curse Activation', '10% increased Area of Effect of Curses']
  ],
  'lesser defiance affinity': [
    'resistance',
    ['+8% to all Elemental Resistances', '14% increased Elemental Ailment Threshold', '+11% to Chaos Resistance']
  ],
  'lesser elusion affinity': [
    'evasion',
    ['12% increased Evasion Rating', '+100 to Evasion Rating', 'Gain Deflection Rating equal to 12% of Evasion Rating']
  ],
  'lesser entropy affinity': [
    'chaos',
    ['+11% to Chaos Resistance', '+1% to Maximum Chaos Resistance', '5% of Physical Damage from Hits taken as Chaos Damage']
  ],
  'lesser fulmination affinity': [
    'lightning',
    ['10% increased Lightning Damage', '+12% to Lightning Resistance', '+1% to Maximum Lightning Resistance']
  ],
  'lesser glacial affinity': ['cold', ['10% increased Cold Damage', '+12% to Cold Resistance', '+1% to Maximum Cold Resistance']],
  'lesser impact affinity': [
    'physical',
    ['12% increased Global Physical Damage', '20% increased Stun Buildup', 'Opening Blows Crush targets']
  ],
  'lesser influence affinity': [
    'aura',
    [
      '12% increased Presence Area of Effect',
      '4% increased Reservation Efficiency of Aura Skills',
      'Aura Skills have 8% increased Magnitudes'
    ]
  ],
  'lesser leadership affinity': [
    'minion',
    ['Minions have +12% to all Elemental Resistances', 'Minions deal 12% increased Damage', 'Minions Revive 8% faster']
  ],
  'lesser menace affinity': [
    'critical',
    ['10% increased Critical Damage Bonus', 'Hits against you have 15% reduced Critical Damage Bonus', '8% increased Critical Hit Chance']
  ],
  'lesser molten affinity': ['fire', ['10% increased Fire Damage', '+12% to Fire Resistance', '+1% to Maximum Fire Resistance']],
  'lesser resilience affinity': ['armour', ['12% increased Armour', '+100 to Armour', '2% of Physical Damage prevented Recouped as Life']],
  'lesser vitae affinity': [
    'life',
    ['+30 to maximum Life', '8% of Damage taken Recouped as Life', 'Regenerate 0.2% of maximum Life per second']
  ],
  'lesser wasting affinity': [
    'ailment',
    [
      '12% increased Duration of Damaging Ailments on Enemies',
      '8% increased chance to inflict Ailments',
      'Damaging Ailments deal damage 6% faster'
    ]
  ],
  'moderate adjuration affinity': [
    'minion',
    [
      'Minions deal 20% increased Damage with Command Skills',
      '20% increased Duration of each Puppet Master stack',
      '35% Surpassing Chance to gain a Puppet Master stack whenever you use a Command Skill',
      'Minions deal 12% increased Damage with Command Skills',
      '+1 maximum stacks of Puppet Master'
    ]
  ],
  'moderate aegis affinity': [
    'energy_shield',
    [
      '12% faster start of Energy Shield Recharge',
      '16% increased maximum Energy Shield',
      'Add 20% of maximum Energy Shield to your Ailment Threshold',
      'Add 20% of maximum Energy Shield to your Stun Threshold',
      '10% of Physical Damage taken Recouped as Energy Shield'
    ]
  ],
  'moderate agility affinity': [
    'speed',
    [
      '3% increased Movement Speed',
      'Buffs on you expire 10% faster',
      'Remove a random Ailment when you start Sprinting',
      '8% increased Movement Speed while Sprinting',
      "Cannot be Heavy Stunned while Sprinting if you've been Hit Recently"
    ]
  ],
  'moderate alacrity affinity': [
    'speed',
    [
      '3% increased Movement Speed',
      '10% increased Slowing Potency of Debuffs on You',
      '10% increased Cooldown Recovery Rate',
      "5% increased Cooldown Recovery Rate per different Skill with a Cooldown you've used Recently",
      '10% increased Damage with Hits per different Skill on Cooldown'
    ]
  ],
  'moderate anemia affinity': [
    'ailment',
    [
      'Bleeding you inflict deals damage 8% faster',
      '12% increased Bleeding Duration',
      '8% increased Magnitude of Bleeding you inflict',
      '12% reduced duration of Ailments on you',
      '20% chance to Aggravate Bleeding on targets you Hit with Attacks'
    ]
  ],
  'moderate anima affinity': [
    'mana',
    [
      '12% increased Mana Cost Efficiency',
      '4% increased maximum Mana',
      '8% of Damage is taken from Mana before Life',
      '8% increased Mana Recovery rate',
      'You count as on Full Mana while you are on Low Mana'
    ]
  ],
  'moderate arctic affinity': [
    'cold',
    [
      '+1% to Maximum Cold Resistance',
      '20% reduced Effect of Chill on you',
      '20% increased Chill Duration on Enemies',
      '30% increased Magnitude of Chill you inflict',
      "Enemies permanently take 2% increased Damage for each second they've ever been Chilled by you, up to a maximum of 10%"
    ]
  ],
  'moderate bastion affinity': [
    'attack',
    [
      '15% increased Block chance',
      'Your Heavy Stun buildup empties 25% faster',
      '4% increased Attack Speed',
      '+1% to maximum Block chance',
      "30% increased Attack Damage if you've Blocked a Hit with a Blocking Skill Recently"
    ]
  ],
  'moderate berserk affinity': [
    'attack',
    [
      'Gain 5 Rage when Hit by an Enemy',
      'Gain 2 Rage on Hit',
      '6% chance that if you would gain Rage on Hit, you instead gain up to your maximum Rage',
      '+3 to Maximum Rage',
      '6% increased Skill Speed while at maximum Rage'
    ]
  ],
  'moderate bewitchment affinity': [
    'curse',
    [
      '12% increased Mana Cost Efficiency of Curses',
      'Curse Skills have 12% increased Cast Speed',
      'Enemies you Curse have -5% to all Resistances',
      '12% increased Curse Magnitudes',
      'You can apply an additional Curse'
    ]
  ],
  'moderate boast affinity': [
    'attack',
    [
      'Empowered Attacks deal 20% increased Damage',
      '12% increased total Power counted by Warcries',
      'Warcries Empower an additional Attack',
      'Warcry Skills have 20% increased Area of Effect',
      'Empowered Attacks Gain 8% of Damage as Extra Physical Damage'
    ]
  ],
  'moderate bond affinity': [
    'minion',
    [
      'Companions have 5% increased Movement Speed',
      'Companions have +22% to all Elemental Resistances',
      'Companions have 30% increased maximum Life',
      '18% increased Reservation Efficiency of Companion Skills',
      'Recover 15% of your maximum Life over 4 seconds when a Companion Revives'
    ]
  ],
  'moderate charged affinity': [
    'lightning',
    [
      '+1% to Maximum Lightning Resistance',
      '20% reduced effect of Shock on you',
      '20% increased Elemental Infusion duration',
      '12% increased Lightning Damage',
      '+1 to maximum Lightning Infusions'
    ]
  ],
  'moderate conduction affinity': [
    'resistance',
    [
      '+15% to Lightning Resistance',
      '+1% to Maximum Lightning Resistance',
      '30% reduced effect of Shock on you',
      '16% increased Elemental Ailment Threshold',
      '5% of Fire and Cold Damage taken as Lightning'
    ]
  ],
  'moderate crushing affinity': [
    'physical',
    [
      'Break 30% increased Armour',
      '12% increased Global Physical Damage',
      '30% increased Stun Buildup',
      '20% increased effect of Fully Broken Armour',
      'Break 33% of Armour on Heavy Stunning an Enemy'
    ]
  ],
  'moderate dispersion affinity': [
    'resistance',
    [
      '+15% to Fire Resistance',
      '+1% to Maximum Fire Resistance',
      '30% reduced Magnitude of Ignite on you',
      '16% increased Elemental Ailment Threshold',
      '5% of Cold and Lightning Damage taken as Fire'
    ]
  ],
  'moderate elusion affinity': [
    'evasion',
    [
      'Gain Deflection Rating equal to 16% of Evasion Rating',
      '16% increased Evasion Rating',
      'Prevent +1% of Damage from Deflected Hits',
      '30% increased Evasion Rating from Equipped Body Armour',
      'Recover 2% of the total Evasion Rating on your Equipped Items as Life over 4 seconds when you Deflect a Hit'
    ]
  ],
  'moderate enhancement affinity': [
    'attack',
    [
      '14% increased Attack Damage',
      '+0.1 metres to Melee Strike Range',
      '4% increased Attack Speed',
      '+0.2 metres to Melee Strike Range',
      'Strikes deal Splash Damage'
    ]
  ],
  'moderate entropy affinity': [
    'chaos',
    [
      '+1% to Maximum Chaos Resistance',
      '+13% to Chaos Resistance',
      '23% increased Decay inflicted',
      '11% increased Withered Magnitude',
      'Withered you inflict has infinite Duration'
    ]
  ],
  'moderate flow affinity': [
    'attack',
    [
      'Skills lose Combo 20% faster',
      '20% chance to build an additional Combo on Hit',
      '4% increased Attack Speed',
      'Skills deal 4% increased Damage per Combo consumed',
      'Recover 1% of maximum Life over 4 seconds per Combo expended for skill use'
    ]
  ],
  'moderate fulmination affinity': [
    'lightning',
    [
      '+1% to Maximum Lightning Resistance',
      '20% reduced effect of Shock on you',
      '5% increased Attack and Cast Speed with Lightning Skills',
      '12% increased Lightning Damage',
      '+5 to Evasion Rating per 50 Lightning Damage taken from Hits Recently'
    ]
  ],
  'moderate gelid affinity': [
    'cold',
    [
      '+1% to Maximum Cold Resistance',
      '20% reduced Freeze Duration on you',
      '20% increased Elemental Infusion duration',
      '12% increased Cold Damage',
      '+1 to maximum Cold Infusions'
    ]
  ],
  'moderate glacial affinity': [
    'cold',
    [
      '+1% to Maximum Cold Resistance',
      '20% reduced Freeze Duration on you',
      '20% increased Freeze Buildup',
      '12% increased Freeze Duration on Enemies',
      "Recover 1% of maximum Mana per second if you've Frozen a target in the past 8 seconds"
    ]
  ],
  'moderate horde affinity': [
    'minion',
    [
      '20% increased Minion Duration',
      'Minions have 12% increased Movement Speed',
      'Temporary Minion Skills have +1 to Limit of Minions summoned',
      'Minions deal 20% increased Damage',
      'Temporary Minion Skills have +2 to Limit of Minions summoned'
    ]
  ],
  'moderate hunger affinity': [
    'life',
    [
      '33% increased amount of Life Leeched',
      '4% increased maximum Life',
      'Recover 2% of maximum Life on Kill',
      '30% increased Damage while Leeching Life',
      'Leech Life 12% faster'
    ]
  ],
  'moderate idolatry affinity': [
    'caster',
    [
      '12% increased Cost Efficiency of Spells',
      'Spells Cast by Totems have 6% increased Cast Speed',
      '6% increased Cast Speed while you have a Totem',
      '12% increased Spell Damage while you have a Totem',
      '+1 to maximum number of Summoned Totems which cast Spells'
    ]
  ],
  'moderate infernal affinity': [
    'fire',
    [
      '+1% to Maximum Fire Resistance',
      '20% reduced Magnitude of Ignite on you',
      '20% increased Elemental Infusion duration',
      '12% increased Fire Damage',
      '+1 to maximum Fire Infusions'
    ]
  ],
  'moderate influence affinity': [
    'aura',
    [
      '6% increased Reservation Efficiency of Aura Skills',
      'Aura Skills have 12% increased Magnitudes',
      'Allies in your Presence have +11% to Chaos Resistance',
      '16% increased Presence Area of Effect',
      'Allies in your Presence have +12% to all Elemental Resistances'
    ]
  ],
  'moderate initiative affinity': [
    'critical',
    [
      'Opening Blows have 15% increased Critical Damage Bonus',
      'Hits against you have 20% reduced Critical Damage Bonus',
      'Opening Blows have 12% increased Critical Hit Chance',
      '15% increased Critical Damage Bonus',
      'Opening Blows have +2% to Critical Hit Chance'
    ]
  ],
  'moderate insulation affinity': [
    'resistance',
    [
      '+15% to Cold Resistance',
      '+1% to Maximum Cold Resistance',
      '30% reduced Effect of Chill on you',
      '16% increased Elemental Ailment Threshold',
      '5% of Fire and Lightning Damage taken as Cold'
    ]
  ],
  'moderate lancing affinity': [
    'physical',
    [
      'Maim targets you Extract Impale from for 0 seconds',
      '12% increased Global Physical Damage',
      '12% increased Impale Magnitude',
      'You can apply +3 Maximum Impales on targets',
      '50% Surpassing chance to extract an additional Impale'
    ]
  ],
  'moderate leadership affinity': [
    'minion',
    [
      'Minions have 12% increased maximum Life',
      'Minions have 15% additional Physical Damage Reduction',
      'Minions Regenerate 0.05% of maximum Life per second',
      'Minions have +11% to Chaos Resistance',
      '12% increased Reservation Efficiency of Minion Skills'
    ]
  ],
  'moderate liturgy affinity': [
    'curse',
    [
      '12% increased Mana Cost Efficiency of Curses',
      '12% increased Area of Effect of Curses',
      'Curse Skills have +1 to Limit',
      '12% increased Curse Magnitudes',
      'You have Arcane Surge while on Cursed Ground'
    ]
  ],
  'moderate marksman affinity': [
    'critical',
    [
      '15% increased Effect of your Mark Skills',
      'Hits against you have 20% reduced Critical Damage Bonus',
      '15% increased Critical Damage Bonus',
      '+1% to Critical Hit Chance against Marked enemies',
      'Your Marked targets take 7% increased Damage from Critical Hits'
    ]
  ],
  'moderate molten affinity': [
    'fire',
    [
      '+1% to Maximum Fire Resistance',
      '20% reduced Magnitude of Ignite on you',
      '5% increased Attack and Cast Speed with Fire Skills',
      '12% increased Fire Damage',
      '1% of Fire Damage prevented Recouped as Life'
    ]
  ],
  'moderate monument affinity': [
    'attack',
    [
      '12% increased Cost Efficiency of Attacks',
      'Attacks used by Totems have 6% increased Attack Speed',
      '',
      '12% increased Attack Damage while you have a Totem',
      '+1 to maximum number of Summoned Totems which use Attacks'
    ]
  ],
  'moderate morale affinity': [
    'aura',
    [
      '6% increased Reservation Efficiency of Aura Skills',
      'Aura Skills have 12% increased Magnitudes',
      '50% increased Mana Regeneration Rate while an Ally is in your Presence',
      '16% increased Presence Area of Effect',
      'Allies in your Presence have 50% increased Mana Regeneration Rate'
    ]
  ],
  'moderate order affinity': [
    'resistance',
    [
      '+13% to Chaos Resistance',
      '+1% to Maximum Chaos Resistance',
      '30% reduced effect of Withered on you',
      '16% increased Elemental Ailment Threshold',
      '5% of Chaos Damage from Hits taken as Damage of a random Element'
    ]
  ],
  'moderate osteomancy affinity': [
    'physical',
    [
      '10% increased Defiler Magnitude',
      '12% increased Global Physical Damage',
      '12% increased Damage with Bone Skills',
      '+2 to maximum Defiler',
      '10% chance to gain 1 Defiler when you Hit a Rare or Unique target with a Bone Skill'
    ]
  ],
  'moderate principle affinity': [
    'caster',
    [
      'Meta Skills gain 12% increased Energy',
      'Invocation Spells have 12% increased Critical Damage Bonus',
      'Invocated Spells have 20% chance to consume half as much Energy',
      'Invocated Spells deal 12% increased Damage',
      'Invocated skills have 20% increased Maximum Energy'
    ]
  ],
  'moderate reaper affinity': [
    'critical',
    [
      '15% increased Critical Damage Bonus if you have Culled an Enemy Recently',
      'Hits against you have 20% reduced Critical Damage Bonus',
      '15% increased Critical Hit Chance if you have Culled an Enemy Recently',
      '12% increased Culling Strike Threshold',
      '1% increased Critical Damage Bonus per 5% increased Culling Strike Threshold'
    ]
  ],
  'moderate resilience affinity': [
    'armour',
    [
      '+12% of Armour also applies to Elemental Damage',
      '16% increased Armour',
      '30% increased Stun Threshold',
      '30% increased Armour from Equipped Body Armour',
      'Defend with 150% of Armour while on Low Life'
    ]
  ],
  'moderate root affinity': [
    'physical',
    [
      '12% increased Skill Effect Duration for Plant Skills',
      '12% increased Global Physical Damage',
      '12% increased Damage with Plant Skills',
      'Plants have a 12% chance to immediately Overgrow',
      'Physical Damage with Plant Skills is Pinning'
    ]
  ],
  'moderate ruination affinity': [
    'curse',
    [
      '15% faster Curse Activation',
      'Curse Skills have 12% increased Cast Speed',
      '20% less Curse Duration',
      '12% increased Curse Magnitudes',
      'Recover 1% of your maximum Mana per second if you inflicted a Curse Recently'
    ]
  ],
  'moderate sanguimancy affinity': [
    'life',
    [
      '25% of Spell Mana Cost Converted to Life Cost',
      '4% increased maximum Life',
      '10% of Damage taken Recouped as Life',
      '25% increased Life Regeneration rate',
      '20% increased Life Cost Efficiency'
    ]
  ],
  'moderate satiety affinity': [
    'mana',
    [
      '33% increased amount of Mana Leeched',
      '4% increased maximum Mana',
      'Recover 2% of maximum Mana on Kill',
      '30% increased Damage while Leeching Mana',
      'Leech Mana 12% faster'
    ]
  ],
  'moderate scorching affinity': [
    'fire',
    [
      '+1% to Maximum Fire Resistance',
      '20% reduced Magnitude of Ignite on you',
      'Ignites you inflict deal Damage 12% faster',
      '12% increased Ignite Duration on Enemies',
      'Enemies Ignited by you have -5% to Fire Resistance'
    ]
  ],
  'moderate siege affinity': [
    'caster',
    [
      'Spell Skills have 12% increased Area of Effect',
      '4% increased Cast Speed',
      'Area Skills have 20% chance to Knock Enemies Back on Hit',
      '12% increased Spell Area Damage',
      "Spells have 30% increased Area of Effect if you haven't Cast a Spell Recently"
    ]
  ],
  'moderate skulking affinity': [
    'critical',
    [
      '15% increased Critical Damage Bonus with Ambushing Skills',
      'Hits against you have 20% reduced Critical Damage Bonus',
      '15% increased Critical Hit chance with Ambushing Skills',
      '12% increased Critical Damage Bonus',
      '+2% to Critical Hit chance with Ambushing Skills'
    ]
  ],
  'moderate slinger affinity': [
    'caster',
    [
      '15% increased Projectile Speed for Spell Skills',
      '4% increased Cast Speed',
      '15% chance for Spell Skills to fire 2 additional Projectiles',
      '12% increased Spell Damage',
      'Projectiles from Spells Chain +1 times'
    ]
  ],
  'moderate static affinity': [
    'lightning',
    [
      '+1% to Maximum Lightning Resistance',
      '20% reduced effect of Shock on you',
      '20% increased chance to Shock',
      '20% increased Magnitude of Shock you inflict',
      'Enemies you Shock are Blinded for 4 seconds'
    ]
  ],
  'moderate subdual affinity': [
    'physical',
    [
      'Enemies are Maimed for 4 seconds after becoming Unpinned',
      '12% increased Global Physical Damage',
      '33% increased Pin Buildup',
      '12% increased Pin Duration',
      'Damage with Critical Hits against Pinned targets is Lucky'
    ]
  ],
  'moderate thirst affinity': [
    'life',
    [
      '20% increased Life Recovery from Flasks',
      '4% increased maximum Life',
      '33% increased Life Flask Charges gained',
      '25% increased Life Regeneration rate',
      'Life Flasks gain 1 charges per Second'
    ]
  ],
  'moderate tumble affinity': [
    'speed',
    [
      '3% increased Movement Speed',
      "12% faster Dodge Roll if you haven't Dodge Rolled Recently",
      "Remove a random Ailment when you Dodge Roll if you haven't Dodge Rolled Recently",
      "+1 metre to Dodge Roll distance if you haven't Dodge Rolled Recently",
      'Your speed is unaffected by Slows while Dodge Rolling'
    ]
  ],
  'moderate vigour affinity': [
    'aura',
    [
      '6% increased Reservation Efficiency of Aura Skills',
      'Aura Skills have 12% increased Magnitudes',
      'Regenerate 1% of maximum Life per second while an Ally is in your Presence',
      '16% increased Presence Area of Effect',
      'Allies in your Presence Regenerate 1% of their Maximum Life per second'
    ]
  ],
  'moderate virulence affinity': [
    'ailment',
    [
      '20% chance to Poison on Hit',
      '12% increased Poison Duration',
      '8% increased Magnitude of Poison you inflict',
      '12% reduced duration of Ailments on you',
      'Targets can be affected by +1 of your Poisons at the same time'
    ]
  ],
  'moderate viscera affinity': [
    'physical',
    [
      '25% chance for Attacks to Maim on Hit against Bleeding Enemies',
      '12% increased Global Physical Damage',
      '12% increased Magnitude of Bleeding you inflict',
      'Bleeding you inflict deals damage 12% faster',
      'Bleeding you inflict on Low Life targets is Aggravated'
    ]
  ],
  'moderate vitae affinity': [
    'life',
    [
      'Regenerate 0.5% of maximum Life per second',
      '4% increased maximum Life',
      '10% of Damage taken Recouped as Life',
      '25% increased Life Regeneration rate',
      'You count as on Full Life while you are on Low Life'
    ]
  ],
  'moderate welling affinity': [
    'mana',
    [
      '20% increased Mana Recovery from Flasks',
      '4% increased maximum Mana',
      '33% increased Mana Flask Charges gained',
      '30% increased Mana Regeneration Rate',
      'Mana Flasks gain 1 charges per Second'
    ]
  ]
};
const CONQ = {
    vorana: ['Gain no inherent bonus from Strength', '1% increased Energy Shield per 2 Strength'],
    medved: ['Gain no inherent bonus from Dexterity', '1% increased Armour per 2 Dexterity'],
    olroth: ['Gain no inherent bonus from Intelligence', '1% increased Evasion Rating per 2 Intelligence'],
    amanamu: [
      'When taking damage from Hits, 20% of Life Loss is prevented, then 150% of Life Loss prevented this way is Lost over 4 seconds'
    ],
    kulemak: ['You deal 1% more Damage per 2 total Power of your Undead Minions', 'Undead Minions have 25% less maximum Life'],
    kurgal: ['Mana Recovery from Regeneration Overflows maximum Mana', '50% less Mana Regeneration Rate'],
    tecrod: ['Regenerate 1 Life per second per 16 Life spent in the past 4 seconds', '20% more Life Cost of Skills'],
    ulaman: [
      'Projectiles do one of the following at random:',
      'Fork an additional time',
      'Chain an additional time',
      'Chain from Terrain an additional time',
      'Cannot collide with targets'
    ]
  },
  // 주얼 반경 (PoB Data.lua jewelRadii × Misc.lua PassiveTreeJewelDistanceMultiplier 0.84)
  JRAD = { small: 1000, medium: 1150, large: 1300, 'very large': 1500 },
  JDM = 0.84;
const LEGA = {
  amethyst: [['+#% to Chaos Resistance', 45]],
  basalt: [['#% increased Armour', 150]],
  bismuth: [['+#% to all Elemental Resistances', 45]],
  diamond: [['#% increased Critical Hit Chance', 75]],
  granite: [['+# to Armour', 2000]],
  jade: [['+# to Evasion Rating', 2000]],
  quicksilver: [['#% increased Movement Speed', 30]],
  ruby: [
    ['+#% to Fire Resistance', 60],
    ['+#% to Maximum Fire Resistance', 5]
  ],
  sapphire: [
    ['+#% to Cold Resistance', 60],
    ['+#% to Maximum Cold Resistance', 5]
  ],
  silver: [['#% increased Skill Speed', 30]],
  stibnite: [['#% increased Evasion Rating', 150]],
  sulphur: [['#% increased Damage', 60]],
  topaz: [
    ['+#% to Lightning Resistance', 60],
    ['+#% to Maximum Lightning Resistance', 5]
  ]
};
const SPL = /^Allocates |per Socket filled$|Affinity$|^Legacy of |^Remembrancing |^Glorifying the defilement|Modifier magnitudes$/i,
  // PoB ItemTools formatValue: ModScalability 틀이 있으면 값마다 정밀도·배율 여부·표시 자릿수를 따른다
  rSym = (x, n = 0) => (Math.sign(x) * Math.floor(Math.abs(x) * 10 ** n + 0.5)) / 10 ** n,
  mulL = (l, k) => {
    const E = k !== 1 && MSC ? MSC[l.toLowerCase().replace(/\+?\d+(?:\.\d+)?/g, '#')] : null;
    if (!E) return l.replace(/\d+(?:\.\d+)?/g, v => String(Math.floor(v * k + 0.001)));
    let i = 0;
    return l.replace(/\d+(?:\.\d+)?/g, q => {
      const [sc, p, dp, ir] = E[i++] || [1, 1, -1, 0];
      if (!sc) return q;
      let v = rSym(+q * p);
      v = (Math.sign(v) * Math.floor(Math.abs(v * k) + 1e-9)) / p;
      if (dp >= 0) v = rSym(v, dp);
      return dp >= 0 && !ir ? v.toFixed(dp) : String(rSym(v, dp >= 0 ? dp : Math.min(2, Math.floor(Math.log10(p) + 0.001))));
    });
  };
let MSC = null;
// 장비가 주는 노드(목걸이 부여, 고유의 키스톤): 줄 → 노드 번호. 효과는 prep에서 찍은 노드처럼 한 번만 더한다
let NOTA = null,
  KEYA = null;
const gvOf = l => {
  const m = l.match(/^Allocates (.+)$/i);
  if (m) return NOTA?.get(m[1].toLowerCase()) ?? KEYA?.get(m[1].toLowerCase());
  return KEYA?.get(l.toLowerCase());
};
// 노드 번호 → 주는 부위
function granted(D, E0, uni, J) {
  const o = new Map(),
    add = (L, id) => {
      for (const l of L) {
        const i = gvOf(l);
        if (i !== undefined && !o.has(i)) o.set(i, id);
      }
    };
  for (const s of E0) {
    const u = uni && uni[s.id],
      im = imOf(s, u);
    if (im) add(im.lines, s.id);
    if (u) add(u.m.map(i => D.S[i][0]).filter(l => KEYA?.has(l.toLowerCase())), s.id);
    if (im?.wj) add(im.wj.lines, s.id);
  }
  for (const q of J || []) add(q.lines, 'Jewel');
  return o;
}
function xLines(L, inf, n, cnt) {
  if (!L.some(l => SPL.test(l) || gvOf(l) !== undefined) && !(inf && inf.some(z => z.cs))) return L;
  const out = [],
    G = {};
  let eff = 0;
  L.forEach((l0, i) => {
    const k = inf && inf[i] && inf[i].cs,
      l = k ? mulL(l0, k) : l0;
    let m;
    if (gvOf(l) !== undefined) return;
    if (/ Modifier magnitudes$/i.test(l)) return;
    if (/ per Socket filled$/i.test(l)) {
      if (n)
        out.push(mulL(l.replace(/\((-?[\d.]+)-(-?[\d.]+)\)/g, (q, a, b) => String((+a + +b) / 2)).replace(/ per Socket filled$/i, ''), n));
      return;
    }
    if ((m = l.match(/^Grants (\w+ \w+ Affinity)$/i))) {
      const q = AFFI[m[1].toLowerCase()];
      if (q) {
        const c = cnt ? cnt(q[0]) : 9;
        out.push(...q[1].filter((z, j) => j < c));
      }
      return;
    }
    if ((m = l.match(/^Legacy of (\w+)$/i))) {
      const k = m[1].toLowerCase();
      G[k] = (G[k] || 0) + 1;
      return;
    }
    if ((m = l.match(/^All Mage's Legacies have \(?(\d+)(?:-(\d+)\)?)?% increased effect per duplicate/i)))
      eff = (+m[1] + +(m[2] || m[1])) / 2;
    out.push(l);
  });
  const dup = Object.values(G).reduce((a, v) => a + v - 1, 0),
    g = 1 + (dup * eff) / 100;
  for (const k in G) for (const [t, v] of LEGA[k] || []) out.push(t.replace('#', Math.floor(g * v + 1e-9)));
  return out;
}
const filled = (s, im) =>
  im ? (s.rn && s.rnn ? s.rnn : im === s.im && !s.cu ? im.rn || [] : s.rnn || s.rnxn || []).length : (s.rnn || s.rnxn || []).length;
function xSlot(s, u, D, cnt) {
  const im = imOf(s, u);
  if (im) {
    const L = xLines(im.lines, im.inf, filled(s, im), cnt);
    if (L === im.lines) return s;
    const i2 = { ...im, lines: L };
    return im === s.imu ? { ...s, imu: i2 } : { ...s, im: i2 };
  }
  if (!u) return s;
  const L0 = u.m.map(i => D.S[i][0]),
    L = xLines(L0, null, filled(s, null), cnt);
  return L === L0 ? s : { ...s, imu: { u, name: u.n, base: u.b, lines: L, tr: [], qual: 20, rl: [], rn: [], raw: '' } };
}
// 오래된 주얼: 반경 안에 찍은 소형·주요 패시브 수만큼 옵션을 받고, '패시브 효과 증가'는 그 노드의 수치에 더한다 (PoB와 같은 반경)
const RADG = /^(Small|Notable) Passive Skills in Radius also grant (.+)$/i,
  RADE = /^([\d.]+)% (increased|reduced) Effect of (Small|Notable) Passive Skills in Radius$/i;
function radJ(q, E, nodes, D) {
  if (!q.lines.some(l => RADG.test(l) || RADE.test(l))) return q;
  const a = E.N.get(q.node),
    up = q.lines.map(l => l.match(/^Upgrades Radius to (Medium|Large|Very Large)$/i)).find(Boolean),
    R = JDM * (JRAD[(up ? up[1] : ((q.raw || '').match(/^Radius: (.+)$/m) || [0, 'small'])[1]).trim().toLowerCase()] || 1000);
  const H = a ? nodes.map(i => E.N.get(i)).filter(n => n && n.t < 2 && (n.x - a.x) ** 2 + (n.y - a.y) ** 2 <= R * R) : [],
    C = [H.filter(n => n.t === 0), H.filter(n => n.t === 1)],
    out = [],
    L = q.inf ? q.lines.map((l, i) => (q.inf[i]?.cs ? mulL(l, q.inf[i].cs) : l)) : q.lines;
  for (const l of L) {
    let m = l.match(RADG);
    if (m) {
      const k = C[/^n/i.test(m[1]) ? 1 : 0].length,
        n = m[2].match(/\d+(?:\.\d+)?/g) || [];
      if (k) {
        if (n.length === 1) out.push(m[2].replace(n[0], String(+(n[0] * k).toFixed(2))));
        else for (let i = 0; i < k; i++) out.push(m[2]);
      }
      continue;
    }
    m = l.match(RADE);
    if (m) {
      const v = ((m[2] === 'reduced' ? -1 : 1) * m[1]) / 100;
      for (const n of C[/^n/i.test(m[3]) ? 1 : 0])
        for (const z of n._s || n.s) {
          const t = D.S[z][0],
            x = t.match(/\d+(?:\.\d+)?/g) || [];
          if (x.length !== 1 || !/^\+?[\d.]+%? |(increased|reduced) /.test(t)) continue;
          const w = +(x[0] * Math.abs(v)).toFixed(2),
            t2 = t.replace(x[0], String(w));
          if (v > 0) out.push(t2);
          else if (/increased|reduced/.test(t))
            out.push(t2.replace(/increased|reduced/, s => (s === 'increased' ? 'reduced' : 'increased')));
        }
      continue;
    }
    out.push(l);
  }
  return { ...q, lines: out, inf: null };
}
// 친화력: 태그가 맞는 옵션이 붙은 장비 수. 불러온 장비는 PoB 태그로, 직접 고른 장비는 문구로 센다
const AFRE = {
  ailment: 'ignite|shock|chill|freeze|bleed|poison|ailment',
  aura: 'aura|in your presence|allies',
  caster: 'spell|cast speed',
  critical: 'critical',
  curse: 'curse',
  energy_shield: 'energy shield',
  resistance: 'resistance',
  fire: 'fire|all elemental resist',
  cold: 'cold|all elemental resist',
  lightning: 'lightning|all elemental resist',
  attack: 'attack|accuracy'
};
function affCnt(D, E1, uni) {
  const TG = {};
  return t =>
    (TG[t] ??= E1.filter(s => {
      const u = uni[s.id],
        im = imOf(s, u);
      if (im && im.inf && im.inf.some(z => z.tg)) return im.inf.some(z => (z.tg || '').split(',').includes(t));
      const re = new RegExp(AFRE[t] || t, 'i');
      return (im ? im.lines : u ? u.m.map(i => D.S[i][0]) : s.mods.map(m => m[0])).some(l => re.test(l));
    }).length);
}
// 계산에 넣기 전에 장비, 주얼, 노드를 실제로 적용되는 모습으로 바꾼다
// 갑옷을 못 입게 하는 고유(비를 부르는 자)를 꼈는지. 그 고유를 돌려준다
const noBody = (D, slots, uni) => {
  const s = slots.find(s => {
    const u = uni?.[s.id],
      im = imOf(s, u);
    return (im ? im.lines : u ? u.m.map(i => D.S[i][0]) : []).some(l => /^Can't use Body Armour/.test(l));
  });
  return s ? uni?.[s.id] || s.im : null;
};
// 추천 희귀 장비의 고정 옵션. 스킬을 주는 줄과 갈래가 있는 줄은 뺀다
let BIM = null;
const baseImp = (D, b) => {
  if (!BIM) {
    BIM = { 'Solar Amulet': ['+(10-15) to Spirit'] };
    for (const k in D.B)
      for (const z of D.B[k])
        if (z[5]) BIM[z[0]] = z[5].split('\n').filter(l => !/^\{|^Grants |Charm Slot|Modifiers? allowed|allocated|Socket|Bejewelled|Catalysts/i.test(l));
    for (const k in RIMP) BIM[k] = [RIMP[k]];
  }
  return BIM[b] || [];
};
// 부위 효과 증가: "장착한 화살통에서 얻는 보너스 #% 증가"처럼 그 부위 옵션의 수치를 키우는 줄
const BON = /^\(?([\d.]+)(?:-([\d.]+)\)?)?% (increased|reduced) bonuses gained from (?:(left|right) )?Equipped (Quiver|Rings? and Amulets?|Ring|Focus)$/i,
  bonNode = new WeakMap(),
  isQv = (s, u, im) => /quiver/i.test((im ? im.base : u ? u.b : s.base && s.base[0]) || ''),
  isFc = s => s.id === 'Weapon 2' && s.name === '집중구';
function bonus(D, E, nodes, AL, E1, uni, jl) {
  let H = bonNode.get(E);
  if (!H) {
    H = new Set([...E.N].filter(([, n]) => n.s.some(i => D.S[i][0].includes('bonuses gained from'))).map(z => z[0]));
    bonNode.set(E, H);
  }
  const L = [...AL, ...jl].filter(l => l.includes('bonuses gained from'));
  for (const i of nodes) if (H.has(i)) L.push(...(E.N.get(i)._s || E.N.get(i).s).map(z => D.S[z][0]));
  for (const s of E1) {
    const u = uni[s.id],
      im = imOf(s, u);
    for (const l of im ? im.lines : u ? u.m.map(i => D.S[i][0]) : s.mods.map(m => m[0])) if (l.includes('bonuses gained from')) L.push(l);
  }
  const o = { q: 0, f: 0, r1: 0, r2: 0, a: 0 };
  for (const l of L) {
    const m = l.match(BON);
    if (!m) continue;
    const v = (((+m[1] + +(m[2] || m[1])) / 2) * (m[3].toLowerCase() === 'reduced' ? -1 : 1)) / 100,
      k = m[5].toLowerCase();
    if (k === 'quiver') o.q += v;
    else if (k === 'focus') o.f += v;
    else {
      if (m[4]?.toLowerCase() !== 'right') o.r1 += v;
      if (m[4]?.toLowerCase() !== 'left') o.r2 += v;
      if (/amulet/.test(k)) o.a += v;
    }
  }
  return o.q || o.f || o.r1 || o.r2 || o.a ? o : null;
}
function bonSlot(s, u, D, o) {
  const im = imOf(s, u),
    v = s.id === 'Ring 1' ? o.r1 : s.id === 'Amulet' ? o.a : /^Ring/.test(s.id) ? o.r2 : isFc(s) ? o.f : o.q && isQv(s, u, im) ? o.q : 0;
  if (!v) return s;
  const k = Math.max(0, 1 + v);
  if (im) {
    const i2 = { ...im, lines: im.lines.map(l => mulL(l, k)) };
    return im === s.imu ? { ...s, imu: i2 } : { ...s, im: i2 };
  }
  if (u) return { ...s, imu: { u, name: u.n, base: u.b, lines: u.m.map(i => mulL(D.S[i][0], k)), tr: [], qual: 20, rl: [], rn: [], raw: '' } };
  return { ...s, mods: s.mods.map(m => [mulL(m[0], k), ...m.slice(1)]) };
}
// 갑옷이 부여하는 전직 옵션(키타바의 대장장이). 화염 저항은 저항 계산에서 따로 읽는다
const BAG = /^Body Armour grants (?=regenerate |[\d.]+% increased (?:Spirit|Strength|maximum Life)$)/i;
function prep(D, E, r, nodes, E0, uni0) {
  const { E: E1, uni } = mirE(E0, uni0),
    cnt = affCnt(D, E1, uni);
  const E2 = E1.map(s => xSlot(s, uni[s.id], D, cnt));
  E2.swap = E0.swap;
  let N2 = nodes;
  const gv = granted(D, E1, uni, r.J);
  for (const i of nodes) gv.delete(i);
  const jl = [];
  for (const q0 of r.J || []) {
    const q = radJ(q0, E, nodes, D),
      c = q.lines.map(l => l.match(/(?:by the line of|in tribute to) (\w+)/i)).find(Boolean);
    jl.push(
      ...xLines(q.lines, q.inf, 0, cnt).flatMap(l => {
        // 친화: 해당 태그의 옵션이 붙은 장비 수만큼 앞에서부터 효과를 받는다
        const a = D.AF && l.match(/^Grants (.+ Affinity)$/i),
          f = a && D.AF[a[1].toLowerCase()];
        if (!f) return [l];
        const re = new RegExp(f[0].replace(/_/g, ' '), 'i');
        const n = E1.filter(s => {
          const u = uni[s.id],
            im = imOf(s, u);
          return im && im.inf && im.inf.some(z => z.tg)
            ? im.inf.some(z => (z.tg || '').split(',').includes(f[0]))
            : (im ? im.lines : u ? u.m.map(i => D.S[i][0]) : s.mods.map(m => m[0])).some(x => re.test(x));
        }).length;
        return f[1].slice(0, n);
      })
    );
    if (c && E.N.get(q.node) && CONQ[c[1].toLowerCase()]) {
      const a = E.N.get(q.node),
        R = JDM * (JRAD[((q.raw || '').match(/^Radius: (.+)$/m) || [0, 'very large'])[1].trim().toLowerCase()] || 1500),
        H = nodes.filter(i => {
          const n = E.N.get(i);
          return n.t === 2 && (n.x - a.x) ** 2 + (n.y - a.y) ** 2 <= R * R;
        });
      if (H.length) {
        const h = new Set(H);
        N2 = N2.filter(i => !h.has(i));
        for (const i of H) jl.push(...CONQ[c[1].toLowerCase()]);
      }
    }
  }
  for (const s of E1) {
    const w = imOf(s, uni[s.id])?.wj;
    if (w) jl.push(...xLines(w.lines, w.inf, 0, cnt));
  }
  if (r.bl) jl.push(...r.bl);
  const E3 = (noBody(D, E2, uni) ? E2.filter(s => s.id !== 'Body Armour') : E2).map(s => {
    const L = uni[s.id] || s.im || s.imu ? [] : baseImp(D, s.base?.[0]);
    return L.length ? { ...s, mods: [...L.map(l => [l, l]), ...s.mods] } : s;
  });
  if (gv.size) N2 = [...N2, ...gv.keys()];
  const hd = E.ascHide(r, r.A.ws || 1),
    asc = hd.length ? r.A.order.filter(i => !hd.includes(i)) : r.A.order,
    AL = asc.flatMap(i => {
      const n = E.AN[r.o.asc].get(i),
        p = r.A.pick(i);
      return (p !== null ? n.e.o[p][1] : n.s).map(z => D.S[z][0]);
    }),
    bo = bonus(D, E, N2, AL, E3, uni, jl),
    E4 = bo ? E3.map(s => bonSlot(s, uni[s.id], D, bo)) : E3;
  E4.swap = E0.swap;
  const xl = E4.some(s => s.id === 'Body Armour') ? AL.filter(l => BAG.test(l)).map(l => l.replace(BAG, '').replace(/^r/, 'R')) : [];
  return { E: E4, uni, gv, nodes: N2, jl, xl, asc };
}
// 룬벼림: 베이스가 바뀐 장비. 지금 낀 것과 이름이 같을 때만 쓴다
function rfKey(s, u) {
  const im = imOf(s, u);
  return im && im === s.im && !s.cu && im.rar !== 'NONE' ? im.name + '|' + im.base : u ? 'u:' + u.n : s.cu ? 'ri' : 'rec';
}
function rfOf(s, u) {
  return s.rf && s.rf.k === rfKey(s, u) ? s.rf : null;
}
// 내 장비의 옵션 줄에는 룬이 이미 들어 있다. 다른 장비로 바꿔 끼면 쓰던 룬을 옮겨 끼운 것으로 본다
function rnOf0(s, im) {
  return s.rn || (im && im === s.im && !s.cu ? null : s.rnx) || null;
}
function rnOf(s, im, u) {
  const a = rnOf0(s, im),
    f = rfOf(s, u);
  return f && f.x.length ? [...(a || []), ...f.x] : a;
}
// 빌드 추천 엔진: D(게임 데이터) → generate({cls,asc,main,lv,style,weapon})
function makeEngine(D, ASC, SPI, M) {
  // 메카닉 자료가 1순위. 없으면 엔진을 시작하지 않는다 (cowork/rule.md)
  if (!M || typeof M.find !== 'function') throw new Error('메카닉 자료(makeMech 결과)가 없어 엔진을 시작할 수 없어요');
  const N = new Map(
    D.N.map(n => [n[0], { id: n[0], x: n[1], y: n[2], t: n[3], n: n[4], k: n[5], s: n[6], a: n[7], i: n[8], e: n[9] || {} }])
  );
  KEYA = new Map();
  for (const n of N.values())
    if (n.t === 2)
      KEYA.set(n.n.toLowerCase(), n.id);
  MSC = D.MSC || null;
  NOTA = new Map();
  for (const n of N.values())
    if (n.t === 1)
      NOTA.set(n.n.toLowerCase(), n.id);
  const AN = {};
  for (const a in D.A)
    AN[a] = new Map(
      D.A[a].map(n => [n[0], { id: n[0], x: n[1], y: n[2], t: n[3], n: n[4], k: n[5], s: n[6], a: n[7], i: n[8], e: n[9] || {} }])
    );
  // 무기 숙련(마스터리): 인게임처럼 판 위에 노드로 직접 보이게, 숨김 처리를 벗긴다
  const WMK = {
    'Weapon Mastery: Malice': '무기 숙련: 악의',
    'Weapon Mastery: Conviction': '무기 숙련: 확신',
    'Weapon Mastery: Consideration': '무기 숙련: 숙고',
    'Weapon Mastery: Bombardment': '무기 숙련: 폭격',
    'Weapon Mastery: Ruin': '무기 숙련: 파멸',
    'Weapon Mastery: Determination': '무기 숙련: 결단',
    'Weapon Mastery: Pinpoint': '무기 숙련: 정밀'
  };
  for (const m of Object.values(AN))
    for (const n of m.values())
      if (n.e.m && WMK[n.n]) {
        delete n.e.m;
        n.e.wm = 1;
        n.k = WMK[n.n];
      }
  // 마스터 앳 암즈의 무기 숙련·유물 노드도 공식 좌표 그대로 둔다(예전에는 부채꼴로 벌렸음)
  const wt = {};
  for (const l of ASC.trim().split('\n')) {
    const [i, w, k] = l.split('|');
    wt[i] = { w, k };
  }
  const sp = SPI.trim()
    .split('\n')
    .map(l => {
      const [n, w, k, r] = l.split('|');
      return { n, w, k, r };
    });
  const EL = ['Physical', 'Fire', 'Cold', 'Lightning', 'Chaos'];
  // 무기 규칙은 engine/weapons.js 한 곳에 둔다(메카닉 자료 내보내기도 같이 씀)
  const { W, HOME, needW, weapons0 } = makeWeapons();
  const DEFENCE = {
    Warrior: ['ar'],
    Ranger: ['ev'],
    Huntress: ['ev'],
    Witch: ['es'],
    Sorceress: ['es'],
    Mercenary: ['ar', 'ev'],
    Duelist: ['ar', 'ev'],
    Druid: ['ar', 'es'],
    Monk: ['ev', 'es'],
    Shadow: ['ev', 'es']
  };

  const isMain = g => {
    const s = new Set(g.st);
    if (g.c && !g.c.m && g.c.p.length && g.c.p.every(p => p.k.some(k => k[0] === 'base_deal_no_damage'))) return false;
    if (/^(Skeletal|Raise Zombie|Wolf Pack)/.test(g.n) && g.n !== 'Skeletal Cleric') return true;
    if (g.sp || s.has('Meta') || s.has('Mark') || s.has('AppliesCurse') || s.has('Warcry') || s.has('Banner') || s.has('Offering'))
      return false;
    if (['Buff', 'Blocking', 'Mark', 'Warcry', 'Link', 'Banner', 'Command', 'Trigger', 'Meta', 'Shapeshift'].includes(g.ty)) return false;
    if (g.ty === 'Totem') return !/Warrior Totem|Spell Totem|Mortar/.test(g.n);
    if (s.has('SummonsTotem') && !/Warrior Totem|Spell Totem|Mortar/.test(g.n)) return true;
    return s.has('Attack') || (s.has('Spell') && (s.has('Hit') || s.has('DamageOverTime')));
  };
  // 유저 사용률은 쓰지 않는다(poe.ninja 빌드 자료는 외부 사용 금지). 추천은 계산과 시너지로만 한다
  const J = { a: {} },
    MINN = 30;
  function usage(asc, name) {
    const A = J.a[asc] || {},
      ok = z => (z && z.n >= MINN ? z : null);
    let s = null,
      sa = null;
    for (const k in J.a) {
      const z = ok(J.a[k][name]);
      if (z && (!s || z.n > s.n)) {
        s = z;
        sa = k;
      }
    }
    const e = ok(A[name]);
    return { e, s: e || s, sa: e ? asc : sa, a: ok(A['']) };
  }
  const CF = {
    'Two Handed Sword': 'sword2',
    Sword: 'sword1',
    'Two Handed Mace': 'mace2',
    Mace: 'mace1',
    Dagger: 'dagger',
    Bow: 'bow',
    Crossbow: 'crossbow',
    Spear: 'spear',
    Quarterstaff: 'quarterstaff',
    Staff: 'staff',
    Wand: 'wand',
    Sceptre: 'sceptre',
    Talisman: 'talisman',
    Unarmed: 'unarmed',
    Trap: 'trap',
    'Trap Tool': 'trap'
  };
  const cfg = n => {
    const p = n.split(' / '),
      d = /^Dual /.test(p[0]);
    return { w: CF[p[0].replace(/^Dual /, '')], dual: d, shield: /Shield|Buckler/.test(p[1] || '') };
  };
  const pctOf = (L, n) => {
    const z = (L || []).find(z => z[0] === n);
    return z ? z[1] : 0;
  };
  // 한 손 무기의 반대 손: s 방패, d 쌍수
  const hands = (g, w) =>
    !/^(sword1|mace1)$/.test(w) ? [] : /Shield/.test(g.w || '') ? ['s'] : /Dual/.test(g.w || '') ? ['d'] : ['s', 'd'];
  const weaponsFor = (g, cls, asc) => {
    const L = weapons0(g, cls),
      u = asc && usage(asc, g.n).s;
    if (!u) return L;
    const s = {};
    for (const [n, p] of u.w) {
      const c = cfg(n);
      if (c.w) s[c.w] = (s[c.w] || 0) + p;
    }
    return [...L].sort((a, b) => (s[b] || 0) - (s[a] || 0));
  };

  function profile(o, g0) {
    const g = g0 || D.G[o.main],
      U = usage(o.asc, g0 ? D.G[o.main].n : g.n),
      cls = D.C[o.cls].n,
      s = new Set(g.st),
      k = {},
      tags = g.g.split(', ');
    const on = (t, v = 1) => {
      k[t] = Math.max(k[t] || 0, v);
    };
    const map = {
      Attack: 'attack',
      Spell: 'spell',
      Melee: 'melee',
      Projectile: 'projectile',
      Area: 'area',
      SummonsTotem: 'totem',
      Slam: 'slam',
      Strike: 'strike',
      Grenade: 'grenade',
      Channel: 'channel',
      ThrowsTrap: 'trap',
      Hazard: 'hazard',
      Minion: 'minion',
      CreatesMinion: 'minion',
      Companion: 'companion',
      Cooldown: 'cooldown',
      GeneratesRemnants: 'remnant',
      GeneratesInfusion: 'infusion',
      ConsumesInstillment: 'infusion',
      Limit: 'limit',
      CreatesFissure: 'fissure',
      Shapeshift: 'shape',
      UsableWhileShapeshifted: 'shape',
      Wolf: 'shape',
      Bear: 'shape',
      Wyvern: 'shape',
      Plant: 'plant',
      DamageOverTime: 'dot',
      ConsumesCharges: 'charge',
      GeneratesCharges: 'charge',
      SkillConsumesPowerChargesOnUse: 'charge',
      SkillConsumesFrenzyChargesOnUse: 'charge',
      Detonator: 'detonator',
      Triggers: 'trigger'
    };
    for (const t in map) if (s.has(t)) on(map[t]);
    if (tags.includes('Fragment') || s.has('Fragment')) on('fragment');
    if (s.has('UsableWhileShapeshifted') && !['Wolf', 'Bear', 'Wyvern', 'Shapeshift'].some(z => s.has(z))) delete k.shape;
    const minion = !!k.minion && g.ty === 'Minion';
    if (!minion) delete k.minion;
    else {
      for (const z of ['attack', 'spell', 'melee', 'projectile', 'area']) delete k[z];
    }
    if (g.ty === 'Totem') on('totem');
    // 토템이 주문을 쓰면 주문 옵션을 받는다(어둠의 제웅)
    if (k.totem && g.mt.includes('Spell')) {
      on('spell');
      on('area');
      if (g.mt.includes('Projectile')) on('projectile');
    }
    if (k.totem && g.mt.includes('Attack')) {
      on('attack');
      if (g.mt.includes('Projectile')) on('projectile');
      if (g.mt.includes('Melee')) on('melee');
      if (g.mt.includes('Slam')) on('slam');
    }
    const el = {};
    const te = tags.filter(t => EL.includes(t)).concat(EL.filter(e => s.has(e) && !tags.includes(e)));
    te.forEach((e, i) => (el[e.toLowerCase()] = i ? 0.45 : 1));
    if (!te.length) el.physical = 1;
    const mainEl = (te[0] || 'Physical').toLowerCase();
    if (k.attack && !el.physical) el.physical = 0.3;
    for (const e in el) if (el[e] >= 0.45) on(e, el[e]);
    const elem = ['fire', 'cold', 'lightning'].some(e => el[e] >= 0.45);
    if (elem) on('elem', el.fire === 1 || el.cold === 1 || el.lightning === 1 ? 1 : 0.5);
    if (['fire', 'cold', 'lightning'].filter(e => el[e] >= 0.4).length > 1) on('multi');
    const d = g.d.toLowerCase() + ' ' + g.g.toLowerCase();
    if (/poison/.test(d)) on('poison');
    if (/bleed|blood loss|haemorrhage/.test(d)) on('bleed');
    if (/ignit/.test(d) || mainEl === 'fire') on('ignite', /ignit/.test(d) ? 1 : 0.5);
    if (mainEl === 'lightning') on('shock', 0.8);
    if (mainEl === 'cold') {
      on('chill', 0.7);
      on('freeze', 0.8);
    }
    if (/electrocut/.test(d)) on('electrocute');
    if (/pin/.test(d) && /\bpin(s|ned|ning)?\b/.test(d)) on('pin');
    if (/ rage/.test(d) || k.shape) on('rage');
    if (/combo/.test(d)) on('combo');
    if (/stun/.test(d) || k.slam) on('stun', 0.8);
    if (/infusion/.test(d)) on('infusion');
    if (/ charge/.test(d)) on('charge', 0.6);
    if (/trap/.test(d)) on('trap');
    if (/corpse/.test(d)) on('corpse');
    if (/impale/.test(d)) on('impale');
    if (/darkness/.test(d)) on('darkness');
    if (/armour/.test(d) && k.attack) on('abreak', 0.8);
    const opts = weaponsFor(g0 ? D.G[o.main] : g, cls, o.asc),
      weapon = (o.im && o.weapon) || (opts.includes(o.weapon) || (o.weapon && !needW(g0 ? D.G[o.main] : g)) ? o.weapon : opts[0]);
    const cf = U.s && U.s.w.map(z => ({ ...cfg(z[0]), n: z[0], p: z[1] })).find(z => z.w === weapon && z.p >= 3);
    // 무기 피해를 안 쓰는 공격(전도성 룬, 혼합물 투척)은 활 스킬, 맨손 공격 같은 옵션을 못 받는다
    if (!s.has('NonWeaponAttack') && !(g.c && g.c.p && g.c.p.some(p => p.wt))) on(weapon.replace(/[12]$/, ''));
    if (/mace2|sword2|staff|quarterstaff|bow|crossbow|talisman/.test(weapon)) on('twohand');
    else if (weapon !== 'unarmed') on('onehand');
    const du = !o.im && o.du && hands(g, weapon).includes('d'),
      shield = o.im
        ? o.im.sh
        : du
          ? false
          : /Shield/.test(g.w) || (cf ? cf.shield && weapon !== 'spear' : weapon === 'mace1' || (weapon === 'sword1' && !/Dual/.test(g.w))),
      dual = o.im ? o.im.du : du || (!shield && (cf ? cf.dual : /dagger|sword1/.test(weapon)));
    if (shield) on('shield');
    else if (dual) on('dual');
    if (!['wand', 'staff', 'sceptre'].includes(weapon)) on('martial');
    // 생존 방식(o.surv): mix는 직업 방어에 보호막을 섞고, es는 섞되 방어구 접두를 보호막부터 채우고(gear-fill.js), ci는 카오스 면역을 찍고 생명력 대신 보호막을 쓴다
    const def = /^(mix|es|ci)$/.test(o.surv) && !DEFENCE[cls].includes('es') ? [DEFENCE[cls][0], 'es'] : DEFENCE[cls];
    def.forEach(z => on(z));
    if (def.includes('ev') && def.includes('es')) on('evES');
    if (def.includes('ar') && def.includes('es')) on('arES');
    const dotMain = k.dot && !s.has('Hit') && !k.attack;
    const ail = k.poison === 1 || k.bleed === 1;
    const crit =
      !minion &&
      !dotMain &&
      (U.s && U.s.c !== null ? U.s.c >= 50 : !ail && !k.slam && !['Warrior'].includes(cls) && !/mace/.test(weapon) && !k.totem && !k.shape);
    const ci = o.surv ? o.surv === 'ci' : pctOf(U.s && U.s.K, 'Chaos Inoculation') >= 50;
    if (crit) on('crit');
    if (crit && elem) on('critelem');
    if (k.spell && elem) on('spellelem');
    if (k.spell && el.fire >= 0.45) on('firespell');
    if (crit && k.spell) on('critspell');
    if (k.melee && el.physical === 1) on('physicalmelee');
    if (minion && /Undead/.test(g.g)) on('undead');
    if (k.spell && !minion) on('mana', 0.5);
    if (dotMain) on('dot');
    else if (!ail) delete k.dot;
    const st = o.style || 'bal';
    const { offW, defW, svW, wr, wa } = weigh(st);
    if (ci) on('es');
    return { U, cf, dual, ci, sv: o.surv, g, cls, k, el, mainEl, minion, crit, weapon, opts, shield, def, offW, defW, svW, wr, wa, dotMain, ail };
  }
  // 추천 점수 10만점 표: 성향마다 화력(off), 기본 생존(base), 회복(rec), 생존 추가 기제(aid, 정신력 스킬)에 나눠 주는 점수
  // off2, def2는 성향이 잘 안 드러날 때 한쪽에 더 힘을 실어 다시 짜는 표. 가중치를 바꿀 때는 이 표만 고친다
  const SCORE = {
    bal: { off: 31000, base: 35000, rec: 23000, aid: 11000 },
    off: { off: 69000, base: 16000, rec: 10000, aid: 5000 },
    def: { off: 20000, base: 40000, rec: 27000, aid: 13000 },
    off2: { off: 92000, base: 4000, rec: 2500, aid: 1500 },
    def2: { off: 10000, base: 45500, rec: 30000, aid: 14500 }
  };
  // 만점에서 0점까지의 폭(로그). 같은 직업·스킬로 만든 후보끼리 보통 이만큼 차이 난다 (후보 401개로 잼, 2027-01-02)
  // 항목 점수 = 배분 × (1 - (후보 중 가장 좋은 값 - 내 값) / 폭)
  // 생존 쪽 폭은 굴절·피해 회피·최대 저항을 세기 시작하면서 30% 넓혔다. 그대로 두면 화력이 평균 15% 줄고, 넓히면 화력이 전과 같다 (35개 빌드, 2027-01-02)
  // 생명력 흡수를 세기 시작하면서 생존 쪽 값을 다시 0.93배로 낮췄다(폭을 나눔). 평균 화력 1.02배, 생존 0.99배로 1.77.1과 같은 균형 (35개 빌드, 2027-01-02)
  const SPAN = { off: 1.06, base: 1.03 / 0.93, rec: 0.68 / 0.93, aid: 0.325 / 0.93 };
  // 문구만 보고 매기는 점수에 쓰는 화력·방어의 세기
  const TXW = { off: [1.5, 0.6], bal: [1, 0.9], def: [0.9, 1.2], off2: [2.2, 0.4], def2: [0.8, 1.4] };
  // 표의 점수를 계산에 쓰는 비중으로 바꾼다. svW: 기본 생존 1%의 값, wr·wa: 기본 생존에 견준 회복·추가 기제의 값. opt.score로 표를 바꿔 끼울 수 있다 (학습 도구)
  const scoreOf = st => (opt.score && opt.score[st]) || SCORE[st] || SCORE.bal;
  const weigh = st => {
    const B = scoreOf(st),
      [offW, defW] = TXW[st] || TXW.bal,
      g = k => B[k] / SPAN[k];
    return { offW, defW, svW: (offW * g('base')) / g('off'), wr: g('rec') / g('base'), wa: g('aid') / g('base') };
  };
  // 후보들의 점수표. 항목마다 후보 중 가장 좋은 값이 만점이고, 저항이 모자라면 깎는다(res). 합계 순위는 엔진이 고르는 순위와 같다
  const points = (tries, st = 'bal') => {
    const B = scoreOf(st),
      K4 = ['off', 'base', 'rec', 'aid'],
      top = K4.map((_, i) => Math.max(...tries.map(t => t.x[i])));
    return tries.map(t => {
      const q = Object.fromEntries(K4.map((k, i) => [k, B[k] * (1 - (top[i] - t.x[i]) / SPAN[k])]));
      q.res = (t.x[4] * B.off) / SPAN.off / weigh(st).offW;
      return { mode: t.mode, ...q, total: q.off + q.base + q.rec + q.aid + q.res };
    });
  };
  const evalW = (w, P) => {
    let r = 0;
    for (const p of w.split(' ')) {
      const [t, v] = p.split('*');
      r += v === undefined ? +t : (P.k[t] || 0) * +v;
    }
    return r;
  };

  // 옵션 한 줄 점수. gate: 조건 단어가 현재 빌드에 없으면 배율로 깎는다
  const G = (re, key, off = 0) => [re, key, off];
  const GATES = [
    G(/\bbows?\b/, 'bow'),
    G(/crossbow|\bbolts?\b|reload|ammunition/, 'crossbow'),
    G(/\bspears?\b/, 'spear'),
    G(/quarterstaff|quarterstaves/, 'quarterstaff'),
    G(/\bmaces?\b/, 'mace'),
    G(/\bswords?\b|buried blade|readied|\bstances?\b/, 'sword'),
    G(/\bdaggers?\b/, 'dagger'),
    G(/\baxes?\b|\bflails?\b|\bclaws?\b/, 'none'),
    G(/talisman|shapeshift|animal form/, 'shape'),
    G(/unarmed/, 'unarmed'),
    G(/two.handed/, 'twohand'),
    G(/one.handed/, 'onehand'),
    G(/dual wield/, 'dual'),
    G(/\bshields?\b|\bblock/, 'shield'),
    G(/energy shield/, 'es', 0.12),
    G(/buckler|parr(y|ied)/, 'parry'),
    G(/\bfocus\b/, 'focus'),
    G(/\bminions?\b/, 'minion'),
    G(/companions?/, 'companion'),
    G(/\btotems?\b|ballista/, 'totem'),
    G(/warcr(y|ies)|empowered/, 'warcry', 0.1),
    G(/offering/, 'none'),
    G(/curse/, 'curse', 0.1),
    G(/\bmarks?\b|marked/, 'mark', 0.15),
    G(/herald/, 'herald', 0.25),
    G(/banner|glory/, 'banner', 0.1),
    G(/\btraps?\b/, 'trap'),
    G(/hazard/, 'hazard'),
    G(/grenade/, 'grenade'),
    G(/\bplants?\b|thorny|overgrow/, 'plant'),
    G(/channell/, 'channel'),
    G(/trigger|meta skill|invocation|energy gain|gain.* energy$/, 'meta'),
    G(/parry/, 'parry'),
    G(/fissure/, 'fissure'),
    G(/\bslams?\b|aftershock|ancestrally/, 'slam'),
    G(/strike/, 'strike', 0.4),
    G(/projectile|arrows?\b|pierce|chain|fork/, 'projectile'),
    G(/\bspells?\b|cast speed|arcane surge/, 'spell'),
    G(/\battacks?\b|weapon|accuracy/, 'attack'),
    G(/\bmelee\b/, 'melee'),
    G(/bleed/, 'bleed', 0.05),
    G(/poison/, 'poison', 0.05),
    G(/ignite|flammability|burning/, 'ignite', 0.05),
    G(/\bshock(?!wave)/, 'shock', 0.05),
    G(/chill/, 'chill', 0.05),
    G(/freeze|frozen/, 'freeze', 0.05),
    G(/electrocut/, 'electrocute', 0.05),
    G(/\bpin(ned)?\b/, 'pin', 0.05),
    G(/daze/, 'stun', 0.1),
    G(/stun buildup|stunned|heavy stun|crushing/, 'stun', 0.1),
    G(/have an ally|allies (have|deal|gain)/, 'minion'),
    G(/magnitude of (damaging )?ailments/, 'poison', 0.35),
    G(/corpse/, 'corpse', 0.1),
    G(/darkness|stealth/, 'darkness'),
    G(/impale/, 'impale'),
    G(/infusion/, 'infusion', 0.05),
    G(/remnant/, 'remnant', 0.1),
    G(/thorns/, 'none'),
    G(/combo/, 'combo'),
    G(/\brage\b/, 'rage', 0.1),
    G(/break.*armour|armour break|broken armour/, 'abreak', 0.15),
    G(/detonat/, 'detonator', 0.05),
    G(/fragment/, 'fragment'),
    G(/charges?\b(?!.*flask)/, 'charge', 0.3),
    G(/warband|runic ward|jagged|puppet|sand disk|wind blade|undead|demons|constructs|beasts|humanoid|shade/, 'none'),
    G(/low life/, 'lowlife', 0.15),
    G(/damage over time/, 'dot')
  ];
  const PJ = P => P.k.projectile || (!P.k.melee && /Projectile/.test(P.g.g));
  const BOOST = {
    stun: /stun buildup|heavy stun/,
    freeze: /freeze buildup|freeze duration/,
    ignite: /ignite|flammability/,
    shock: /\bshock(?!wave)/,
    bleed: /bleeding|blood loss/,
    poison: /poison/,
    block: /block chance/,
    crit: /critical hit chance/,
    charge: /power charge|frenzy charge|endurance charge/,
    rage: /\brage\b/,
    warcry: /warcr/,
    minion: /minion/
  };
  function lineScore(txt, P) {
    const v = lineScore0(txt, P);
    if (!P.boost || v < 0) return v;
    for (const b of P.boost)
      if (BOOST[b] && BOOST[b].test(txt.toLowerCase())) {
        const n = parseFloat((txt.match(/[\d.]+/) || [0])[0]);
        return Math.max(v * 2, Math.min(26, n * 0.5));
      }
    return v;
  }
  function lineScore0(txt, P) {
    // 그늘진 우물: 해골 소환수가 안 나온다
    if (/^Skeletal Minions you would create instead/.test(txt)) return P.minion && /^Skeletal/.test(P.g.n) ? -200 : 0;
    const ck = txt;
    if (P._c.has(ck)) return P._c.get(ck);
    const t = txt.toLowerCase();
    let v = 0,
      isDef = false;
    const nums = (t.match(/\(?-?[\d.]+(?:-[\d.]+\))?/g) || [])
      .map(x => {
        const m = x.replace(/[()]/g, '').match(/^(-?[\d.]+)-([\d.]+)$/);
        return m ? (+m[1] + +m[2]) / 2 : parseFloat(x.replace(/[()]/g, ''));
      })
      .filter(x => !isNaN(x));
    const n = nums.length ? Math.abs(nums[0]) : 0,
      neg = /\breduced\b|\bless\b|^-|cannot\b/.test(t);
    if (/^allies in your presence/.test(t) && !P.minion) return fin(0);
    if (/aura magnitude/.test(t)) return fin(0);
    // 생명력이 1인 카오스 면역에는 생명력 회복이 쓸모없다
    if (P.ci && /\blife\b/.test(t) && /flask|regenerat|leech|recover|recoup/.test(t) && !/energy shield|mana/.test(t)) return fin(0);
    let g = 1;
    for (const [re, key, off] of GATES)
      if (re.test(t)) {
        const have = key === 'none' ? 0 : P.k[key];
        if (key === 'es' && /armour|evasion/.test(t)) {
          continue;
        }
        if (key === 'charge' && /flask|charm/.test(t)) continue;
        g *= have ? Math.max(have, 0.3) : off;
      }
    const el = () => {
      const f = EL.map(e => e.toLowerCase()).filter(e => t.includes(e));
      if (f.length) return Math.max(...f.map(e => P.el[e] || 0));
      if (/elemental/.test(t)) return P.k.elem ? P.k.elem : 0;
      return 1;
    };
    const cond = /\brecently\b|\bif you|\bwhile\b|\bagainst\b|\bwhen\b|past \d/.test(t) ? 0.6 : 1;
    g *= /opening blow/.test(t)
      ? 0.3
      : /ambush/.test(t)
        ? P.k.darkness
          ? 1
          : 0
        : /surrounded/.test(t)
          ? P.k.melee
            ? 0.55
            : 0.2 // 포위는 가까이 붙어 싸울 때나 걸린다
          : /sprinting/.test(t)
            ? 0.15
            : /on full life/.test(t)
              ? 0.5
              : 1;
    const inc = /increased|reduced/.test(t);
    if (/resistance/.test(t) && !/penetrat|enem|minions|companions|totems/.test(t)) {
      isDef = true;
      v = /maximum/.test(t) ? n * 7 : /all elemental/.test(t) ? n * 1.3 : n * 0.5;
    } else if (/penetrat/.test(t)) v = n * 2 * el();
    else if (/gain.*(extra|as chaos|as physical)/.test(t) && /damage/.test(t)) v = n * 2;
    else if (/additional projectile|additional arrow/.test(t)) {
      // 확률이 붙은 문구는 늘어나는 투사체 수의 기댓값만큼만 (갈라질 때만 늘어나는 것은 갈라지는 일이 드물어 더 낮춘다)
      const ch = t.match(/([\d.]+)% (?:surpassing )?chance/), k = t.match(/fire (\d+|an|two) additional/);
      v = 24 * (ch ? Math.min(100, +ch[1]) / 100 : 1) * (k ? +k[1] || (k[1] === 'two' ? 2 : 1) : 1) * (/when forking/.test(t) ? 0.3 : 1);
    }
    else if (/level of all/.test(t)) v = n * 13 * (/skills?/.test(t) ? el() : 0);
    else if (/critical damage bonus/.test(t) && !/on you|against you/.test(t)) v = P.crit || P.minion ? n * 0.8 : 0;
    else if (/critical hit chance/.test(t) && !/enem.*have|against you/.test(t)) v = P.crit || P.minion ? n * 0.9 : 0;
    else if (/critical/.test(t) && /against you|on you/.test(t)) {
      isDef = true;
      v = n * 0.35;
    } else if (/(attack|cast|skill) speed|attack and cast speed/.test(t))
      v = n * 2.1 * (/with (lightning|cold|fire|chaos|elemental)/.test(t) ? el() : 1);
    else if (/movement speed/.test(t)) {
      v = /penalty/.test(t) ? n * 0.5 : n * 1.6;
      if (/penalty/.test(t)) return fin(v * g * cond);
    } else if (/magnitude/.test(t)) v = n * 0.9;
    else if (/adds .* damage/.test(t)) v = 12 * el();
    else if (/damage/.test(t) && !/taken|against you|prevented|of enemies|recouped/.test(t) && (inc || /more|less/.test(t)))
      v = n * (/more|less/.test(t) ? 2.2 : 1) * el();
    else if (/recouped|taken as|damage taken|taken from/.test(t)) {
      isDef = true;
      v = /increased damage taken/.test(t) ? -n * 2 : n * 0.7;
      if (/reduced|less/.test(t)) return fin(Math.abs(v) * 1.5 * P.defW * cond);
    } else if (/(presence|surrounded) area/.test(t)) v = n * 0.1;
    else if (/area of effect/.test(t)) v = P.k.area ? n * 0.7 : 0;
    else if (/recover|regenerat/.test(t) && /life/.test(t) && !/increased maximum/.test(t)) {
      isDef = true;
      v = Math.min(12, n * 0.4 + 1);
    } else if (/maximum life/.test(t)) {
      isDef = true;
      v = inc ? n * 4 : /^\+?\(?\d/.test(t) ? n * 0.22 : n * 2;
    } else if (/life/.test(t) && /leech/.test(t)) {
      isDef = true;
      v = Math.min(12, n * 0.5);
    } else if (/life/.test(t) && /regen|recover/.test(t)) {
      isDef = true;
      v = Math.min(12, n * 0.4 + 1);
    } else if (/armour|evasion|energy shield/.test(t) && !/enem|break/.test(t)) {
      isDef = true;
      const has = [
        ['armour', 'ar'],
        ['evasion', 'ev'],
        ['energy shield', 'es']
      ].filter(z => t.includes(z[0]));
      const m = Math.max(...has.map(z => (P.k[z[1]] ? 1 : 0)), 0);
      v = (inc ? n * 0.75 : Math.min(14, n * 0.15)) * m;
      if (has.some(z => z[0] !== 'energy shield')) {
        /* gate 이미 처리 */
      }
      if (/equipped/.test(t)) v *= 0.5;
      if (inc) v = Math.min(28, v);
    } else if (/deflect/.test(t)) {
      isDef = true;
      v = P.k.ev ? n * 0.7 : 0;
    } else if (/reservation efficiency/.test(t)) v = n * 1.5;
    else if (/spirit/.test(t)) v = n * 0.5;
    else if (/any attribute/.test(t)) v = 1.2;
    else if (/attributes/.test(t)) v = n * 0.5;
    else if (/strength|dexterity|intelligence/.test(t) && !/per/.test(t)) v = n * 0.15;
    else if (/cost efficiency|mana regen|maximum mana|mana on kill|mana cost/.test(t)) v = Math.min(10, n * 0.35) * (P.k.spell ? 1.4 : 0.8);
    else if (/duration/.test(t)) v = n * 0.15;
    else if (/cooldown/.test(t)) v = P.k.cooldown ? n * 1.2 : n * 0.1;
    else if (/accuracy/.test(t)) v = P.k.attack ? n * 0.35 : 0;
    else if (/buildup|chance to (shock|poison|ignite|inflict)|bleeding on hit|flammability/.test(t)) v = n * 0.35 * el();
    else if (/threshold/.test(t)) {
      isDef = true;
      v = Math.min(9, n * 0.12);
    } else if (/projectile speed/.test(t)) v = n * 0.2;
    else if (/flask|charm/.test(t)) v = Math.min(6, n * 0.15);
    else if (/rarity/.test(t)) v = 1;
    else if (/hits.*(ignore|blind)|culling|onslaught|tailwind/.test(t)) v = 8;
    else if (/^grants skill/.test(t)) v = 0;
    else v = n ? 1.5 : 2.5;
    if (P.minion && !/minion|life|resist|armour|evasion|energy shield|spirit|reservation|attribute|allies|companions/.test(t)) g *= 0.08;
    if (P.minion && /penetrat/.test(t) && !/minion/.test(t)) g *= 0.08; // 플레이어의 관통은 소환수에게 안 붙는다
    if (P.minion && /minion/.test(t)) g *= 1.15;
    if (neg && !/cost|charges used|penalty|slow|detonation|requirement|against you|on you|recharge delay/.test(t)) v = -Math.abs(v);
    return fin(v * g * cond * (isDef ? P.defW : P.offW));
    function fin(x) {
      P._c.set(ck, x);
      return x;
    }
  }
  function itemLine(txt, P) {
    const t = txt.toLowerCase(),
      m = t.match(/\((-?[\d.]+)-([\d.]+)\)|(\d+(?:\.\d+)?)/),
      n = m ? (m[3] ? +m[3] : (+m[1] + +m[2]) / 2) : 0,
      matk = P.k.attack && !P.minion;
    if (/allies in your presence/.test(t) && !/you and/.test(t))
      return P.minion ? Math.min(35, lineScore(txt.replace(/allies in your presence( have| deal| gain)?/i, 'Minions have'), P)) : 0;
    if (
      /^(avatar of fire|blood magic|chaos inoculation|resolute technique|iron reflexes|eldritch battery|pain attunement|ancestral bond|vaal pact|elemental equilibrium|unwavering stance|zealot's oath|mind over matter|eternal youth|giant's blood|glancing blows|scarred faith|necromantic talisman|conduit|bulwark)$/.test(
        t
      )
    )
      return t === 'avatar of fire' ? (P.el.fire === 1 ? 10 : -80) : t === 'resolute technique' ? (P.crit ? -60 : 8) : -12;
    if (/enemies in your presence gain/.test(t)) return -15;
    if (/can't use|cannot (use|recover|regenerate|leech|evade|block)|lose all/.test(t)) return -22;
    if (/^\(?[\d.-]+\)?% increased (armour|evasion|energy shield)/.test(t) && !/while|if|per/.test(t)) {
      const h = [
        ['armour', 'ar'],
        ['evasion', 'ev'],
        ['energy shield', 'es']
      ].filter(z => t.includes(z[0]));
      return h.some(z => P.k[z[1]]) ? Math.min(18, n * 0.07) * P.defW : 0;
    }
    if (/^\+\(?[\d.-]+\)? to accuracy/.test(t)) return matk ? n * 0.04 : 0;
    if (/infinite (fire|cold|lightning) resistance/.test(t)) return P.el[t.match(/infinite (\w+)/)[1]] ? 40 : 0;
    if (/taken as|attribute requirements|maximum quality|charm slot/.test(t)) return 3;
    if (/adds .* damage/.test(t)) {
      const q = (t.match(/[\d.]+/g) || []).map(Number),
        e = ['fire', 'cold', 'lightning', 'chaos', 'physical'].find(z => t.includes(z));
      return P.minion || (P.k.spell && !P.k.attack) ? 0 : Math.min(38, q.reduce((a, b) => a + b, 0) / 8) * (P.el[e] || 0.5);
    }
    if (/^grants skill/.test(t)) return 4;
    return Math.max(-30, Math.min(42, lineScore(txt, P)));
  }
  const stats = (ids, P) => ids.reduce((a, i) => a + lineScore(D.S[i][0], P), 0);
  const KEY = {
    'Chaos Inoculation': [P => P.def.length === 1 && P.k.es && P.k.dummy, 0],
    'Resolute Technique': [P => !P.crit && P.k.attack && !P.minion && P.k.martial && P.k.melee, 26],
    'Iron Reflexes': [() => 0, 0],
    'Hollow Palm Technique': [P => P.weapon === 'unarmed', 90],
    'Avatar of Fire': [() => 0, 0],
    'Arcane Archery': [() => 0, 0]
  };

  // 계산으로 비교해 볼 핵심 노드와 최소 조건. 나머지는 장비나 조작을 통째로 바꿔야 해서 자동으로 넣지 않는다
  const CI = 'Chaos Inoculation',
    KEYT = [
    ['Resolute Technique', P => P.k.attack && !P.minion && P.k.martial],
    ['Avatar of Fire', P => !P.minion && (P.el.fire || 0) > 0],
    ['Wildsurge Incantation', P => P.k.spell && P.g.st.some(z => /^(Storm|Plant)$/i.test(z)) && !P.g.st.includes('Duration')],
    ['Blackflame Covenant', P => P.k.spell && P.g.st.includes('Fire') && !P.dotMain],
    ['Chaos Inoculation', P => P.def.includes('es')],
    ['Mind Over Matter', P => !P.def.includes('es') && P.k.spell],
    ['Hollow Palm Technique', P => P.weapon === 'unarmed']
  ];
  // 직업·전직에 따라 달라지는 노드 문구를 붙인다
  function label(o) {
    const C = D.C[o.cls].n;
    for (const n of N.values()) {
      const w = (n.e.w && (n.e.w[C] || n.e.w[o.asc])) || null;
      n._s = w ? w[1] : n.s;
      n._n = w && w[0] !== n.n ? w[0] : n.n;
      n._k = w ? w[2] || n.k : n.k;
    }
  }
  // 잘라서 돌리는 계산(제너레이터)을 끝까지 한 번에 돌린다
  const drain = g => {
    let z;
    do z = g.next();
    while (!z.done);
    return z.value;
  };
  const tree = (...a) => drain(treeG(...a));
  // 노드 값을 정한 뒤 어느 노드를 찍을지 고르는 계산은 Blood로 쓴 웹어셈블리가 한다 (engine/blood/tree.blood, tools/blood.sh)
  let TW = null,
    WX = null;
  const wasm = () => (WX ||= new WebAssembly.Instance(new WebAssembly.Module(Uint8Array.from(atob(TREE_WASM), c => c.charCodeAt(0)))).exports);
  function treeMem(val, from) {
    if (!TW) {
      const x = wasm(),
        ids = [...N.keys()],
        ix = new Map(ids.map((k, i) => [k, i])),
        A = ids.map(k => N.get(k).a.filter(v => ix.has(v)).map(v => ix.get(v))),
        n = ids.length,
        m = A.reduce((s, a) => s + a.length, 0),
        // 웹어셈블리 메모리에 자리를 잡는다: [종류, 막힘, 시작칸, 이웃, 값, 이미 찍은 것, 결과]
        at = [n, n, 4 * (n + 1), 4 * m, 8 * n, 4 * n, 4 * n].map(b => x.blood_alloc(b, 16) >>> 0),
        u32 = (p, q) => new Uint32Array(x.memory.buffer, p, q);
      new Uint8Array(x.memory.buffer, at[0], n).set(ids.map(k => N.get(k).t));
      new Uint8Array(x.memory.buffer, at[1], n).set(ids.map(k => (N.get(k).e.uc ? 1 : 0)));
      let k = 0;
      u32(at[2], n + 1).set([...A.map(a => (k += a.length) - a.length), m]);
      u32(at[3], m).set(A.flat());
      TW = { x, ids, ix, at, n, m, u32 };
    }
    const { x, ids, ix, at, n, m, u32 } = TW,
      V = new Float64Array(x.memory.buffer, at[4], n),
      F = from ? [...from].map(v => ix.get(v)) : [];
    for (let i = 0; i < n; i++) V[i] = val.get(ids[i]);
    u32(at[5], F.length).set(F);
    return { ...TW, nF: F.length, g: [at[0], n, at[1], n, at[2], n + 1, at[3], m, at[4], n, at[5], F.length] };
  }
  function growTree(val, start, pts, its, from) {
    const { x, ids, ix, at, n, u32, g } = treeMem(val, from),
      c = x.poe_tree(...g, ix.get(start), pts, its, at[6], n);
    return Array.from(u32(at[6], c), i => ids[i]);
  }
  // 지금 나무에서 가지 한 덩어리를 떼어 다른 곳에 붙인 나무 후보들. 값의 합이 큰 것 top개
  function moveTree(val, start, pts, order, top) {
    const { x, ids, ix, at, n, u32, g } = treeMem(val, order),
      c = x.poe_move(...g, ix.get(start), pts, top, at[6], n),
      o = u32(at[6], n),
      L = [];
    for (let i = 0, p = 0; i < c; i++) {
      L.push(Array.from(o.slice(p + 1, p + 1 + o[p]), z => ids[z]));
      p += o[p] + 1;
    }
    return L;
  }
  // 추천 트리. yield마다 멈췄다 이어 갈 수 있다
  const OUT = -1e6;
  // from: 이미 찍은 노드 번호들. 주면 거기서부터 남은 점수만 더 찍는다
  function* treeG(P, o, dv, its = 14, from = null) {
    const C = D.C[o.cls],
      start = C.st,
      val = new Map(),
      info = n => (n.e.w && (n.e.w[C.n] || n.e.w[o.asc])) || null;
    let cn = 0;
    const pts = Math.min(123, o.lv - 1 + Math.round(24 * Math.min(1, o.lv / 65)));
    // 이미 찍은 데서 이어 찍을 때는 남은 점수로 닿는 노드만 값을 잰다 (from.val: 나머지 노드에 그대로 둘 예전 값)
    let near = null;
    if (from && its === 0) {
      near = new Set([start, ...from]);
      let edge = [...near];
      for (let d = pts - (near.size - 1); d > 0 && edge.length; d--) {
        const nx = [];
        for (const u of edge) for (const v of N.get(u).a) if (N.has(v) && !near.has(v)) near.add(v), nx.push(v);
        edge = nx;
      }
    }
    for (const n of N.values()) {
      if (near && !near.has(n.id)) {
        val.set(n.id, from.val?.get(n.id) ?? 0);
        continue;
      }
      if (dv && !(++cn % 8)) yield;
      const w = info(n);
      const st = w ? w[1] : n.s;
      n._s = st;
      n._n = w && w[0] !== n.n ? w[0] : n.n;
      n._k = w ? w[2] || n.k : n.k;
      let v = n.t === 5 ? 0 : n.t === 4 ? 14 : n.t === 3 ? 1.2 : dv ? dv(st) : stats(st, P);
      if (n.t === 2) {
        const k = KEY[n.n],
          u = P.U.s;
        v =
          o.keys && o.keys.includes(n.n)
            ? -60
            : o.fk && o.fk[n.n]
              ? o.fk[n.n]
              : u
                ? pctOf(u.K, n._n) >= 45
                  ? 95
                  : -60
                : k && k[0](P)
                  ? k[1]
                  : -60;
      }
      if (o.within && !o.within.has(n.id)) v = OUT; // 95레벨 나무 밖은 찍지 않는다 (toLevel)
      val.set(n.id, v);
    }
    if (its < 0) return { order: o.imN.filter(i => N.has(i)), val, pts, start };
    const order = growTree(val, start, pts, its, from);
    return { order, val, pts, start };
  }

  // 무기 숙련은 무기 세트마다 1개. [세트 1, 세트 2, 세트 3]에 걸린 노드
  const WMN = 3,
    wmOf = r => {
      const m = AN[r.o.asc],
        o = Array(WMN).fill(null),
        rest = [];
      for (const i of r.A.order.filter(i => m.get(i)?.e.wm)) {
        const k = r.IM ? r.IM.w.findIndex((w, j) => o[j] === null && w.has(i)) : -1;
        if (k >= 0) o[k] = i;
        else rest.push(i);
      }
      for (const i of rest) if (o.includes(null)) o[o.indexOf(null)] = i;
      return o;
    };
  // 그 세트에서 꺼지는 전직 노드. n이 2면 화면에 올라온 세트(2 또는 3)
  function ascHide(r, n) {
    const m = AN[r.o.asc],
      s = n === 1 ? 0 : API.sw3 ? 2 : 1,
      wm = wmOf(r)[s];
    return r.A.order.filter(i => (m.get(i)?.e.wm ? i !== wm : r.IM && !r.IM.w[s].has(i) && r.IM.w.some(w => w.has(i))));
  }

  function ascend(P, o) {
    const m = AN[o.asc],
      st = [...m.values()].find(n => n.t === 5),
      par = new Map([[st.id, 0]]),
      q = [st.id];
    while (q.length) {
      const u = q.shift();
      for (const v of m.get(u).a)
        if (!par.has(v) && m.has(v)) {
          par.set(v, u);
          q.push(v);
        }
    }
    const pt = Math.min(8, o.lv < 24 ? 0 : o.lv < 45 ? 2 : o.lv < 60 ? 4 : o.lv < 75 ? 6 : 8);
    const c = [...m.values()]
      .filter(n => n.t === 1 && par.has(n.id) && n.n !== 'Path Seeker' && !/^Path of the/.test(n.n))
      .map(n => {
        const p = [];
        for (let x = n.id; x && x !== st.id; x = par.get(x)) p.push(x);
        const w = wt[n.id],
          ju = P.U.e || P.U.a;
        let s = ju ? pctOf(ju.A, n.n) * 0.5 : w ? evalW(w.w, P) : stats(n.s, P) * 0.5;
        // 그늘진 우물은 해골 소환수를 없앤다
        if (n.n === 'Umbral Well' && P.minion && /^Skeletal/.test(P.g.n)) s = -1;
        // 시뮬레이션 도구가 꼭 찍을 노드를 정한 경우(o.pin, 노드 영어 이름 목록): 다른 노드보다 먼저 찍는다
        if (o.pin && o.pin.includes(n.n)) return { n, p, s: 1e6 };
        if (ju) return { n, p, s };
        return { n, p, s: s * (/생명력|저항|방어|피해 30% 감폭|회피|흡수|불운/.test(w?.k || '') ? P.defW ** 0.5 : 1) };
      });
    let best = { s: -1, set: [] };
    const cost = S => [...S].filter(i => !m.get(i).e.f).length;
    (function rec(i, S, s) {
      if (s > best.s) best = { s, set: [...S] };
      for (let j = i; j < c.length; j++) {
        if (S.has(c[j].n.id) || (c[j].n.e.q && c.some(z => z.n.e.q && z !== c[j] && S.has(z.n.id)))) continue;
        if (c[j].s <= 0) continue;
        if (c[j].n.e.wm && c.filter(z => z.n.e.wm && S.has(z.n.id)).length >= WMN) continue;
        const T = new Set(S);
        let add = 0;
        for (const x of c[j].p)
          if (!T.has(x)) {
            T.add(x);
            const cc = c.find(z => z.n.id === x);
            add += cc ? cc.s : stats(m.get(x).s, P) * 0.12;
          }
        if (cost(T) <= pt) rec(j + 1, T, s + add);
      }
    })(0, new Set(), 0);
    const ord = [],
      left = new Set(best.set),
      have = new Set([st.id]);
    while (left.size) {
      const cand = c
        .filter(z => left.has(z.n.id))
        .map(z => ({ z, need: z.p.filter(x => !have.has(x)) }))
        .sort((a, b) => b.z.s / Math.max(1, b.need.length) - a.z.s / Math.max(1, a.need.length));
      if (!cand.length) {
        for (const x of left) {
          ord.push(x);
        }
        break;
      }
      for (const x of cand[0].need.reverse()) {
        ord.push(x);
        have.add(x);
        left.delete(x);
      }
    }
    return {
      order: ord,
      pt,
      note: id => wt[id]?.k,
      pick: id => {
        const n = m.get(id);
        if (!n.e.o) return null;
        const ju = P.U.e || P.U.a;
        if (ju) {
          let q = -1,
            qi = 0;
          n.e.o.forEach((z, i) => {
            const v = pctOf(ju.A, z[0]);
            if (v > q) {
              q = v;
              qi = i;
            }
          });
          if (q > 0) return qi;
        }
        const g = P.g;
        let b = 0,
          bv = -1;
        n.e.o.forEach((q, i) => {
          let v = stats(q[1], P);
          const T = (q[0] + ' ' + q[1].map(z => D.S[z][0]).join(' ')).toLowerCase();
          if (/strength/.test(T)) v = g.r[0];
          if (/dexterity/.test(T)) v = g.r[1];
          if (/intelligence/.test(T)) v = g.r[2];
          if (/point blank/.test(T)) v = P.weapon === 'crossbow' ? 9 : 3;
          if (/far shot/.test(T)) v = P.weapon === 'crossbow' ? 3 : 9;
          for (const e of ['fire', 'cold', 'lightning']) if (T.includes(e)) v += 10 * (P.el[e] || 0);
          if (/fulminating/.test(T)) v += 10 * (P.el.lightning || 0);
          if (/explosive/.test(T)) v += 9 * (P.el.fire || 0);
          if (/shattering/.test(T)) v += 9 * (P.el.cold || 0);
          if (/acidic/.test(T)) v += 9 * (P.k.poison || 0);
          if (/bleeding/.test(T)) v += 9 * (P.k.bleed || 0);
          if (v > bv) {
            bv = v;
            b = i;
          }
        });
        return b;
      }
    };
  }

  // 보조젬이 붙는지는 메카닉 자료로 판정한다 (M.canSupport). 같은 짝은 한 번만 계산한다
  const FIT = new WeakMap();
  const fits = (g, s) => {
    let z = FIT.get(g);
    if (!z) FIT.set(g, (z = new Map()));
    let ok = z.get(s);
    if (ok === undefined) z.set(s, (ok = M.canSupport(g.n, s.n, g.st, g.mt).ok));
    return ok;
  };
  // 추천 전용: 꽂을 수는 있지만 필요한 조건을 만들 수 없어 효과가 없는 보조 젬을 뺀다. 판정은 메카닉 자료로만 한다 (M.supportNeed)
  // o: { el, team(teamConds 결과), picked(같이 꽂은 보조젬) }
  const canUse = (g, s, o = {}) => M.supportNeed(g.n, s.n, { types: g.st, sub: g.mt, el: o.el, team: o.team, picked: (o.picked || []).filter(q => q !== s).map(q => q.n) }).ok;
  // 주력 스킬 밖에서 생기는 조건: 다른 스킬, 정신력 스킬, 패시브, 전직 노드, 장비, 주얼
  // me: 보조젬을 고르는 스킬. 그 스킬 자신을 뺀 나머지가 만드는 조건을 모은다 (없으면 주력 스킬)
  // 이 빌드가 만들 수 있는 조건 전부: 주력 스킬(속성·유형 포함)과 보조젬, 나머지 빌드(teamConds), 들고 다니는 스킬의 종류
  const HAS = [['Totem', /^(?:SummonsTotem|TotemsAreBallistae)$/], ['companion', /^(?:CreatesCompanion|Companion)$/], ['minion', /^(?:CreatesMinion|Minion)$/], ['herald', /^Herald$/], ['banner', /^Banner$/], ['offering', /^Offering$/], ['warcry', /^Warcry$/], ['shapeshift', /^Shapeshift$/], ['curse', /^AppliesCurse$/], ['mark', /^Mark$/], ['darkness', /^GrantsStealth$/], ['combo', /^ComboStacking$/], ['glory', /^CanGainGlory$/], ['invocation', /^Invocation$/], ['bolt', /^CrossbowSkill$/]].map(z => [z[0].toLowerCase(), z[1]]);
  const reach = r => {
    const C = teamConds(r, null), P = r.P, L = [P.g, ...(r.F || []).map(z => z.g), ...(r.S?.use || []).filter(z => !z.off).map(z => z.g)];
    for (const k of M.skillConds(P.g.n)) C.add(k);
    for (const g of L) for (const t of g.st || []) for (const [k, re] of HAS) if (re.test(t)) C.add(k);
    for (const k in P.k) if (P.k[k] && HAS.some(z => z[0] === k)) C.add(k);
    // 타격은 그 속성의 상태 이상을 걸 수 있고, 기절도 쌓는다 (보조젬 판단 supportNeed와 같은 규칙)
    if (P.k.hit !== 0 && !(P.g.st || []).includes('DamageOverTime')) { for (const k of M.elemConds(P.el)) C.add(k); C.add('hstun'); }
    return C;
  };
  // 문구가 요구하는 조건을 이 빌드(C)나 같은 노드의 다른 문구(own)가 만들 수 있는지
  const lineMet = (r, txt, C = reach(r), own = []) => {
    const q = M.lineNeeds(txt);
    return !q.length || q.every(g => g.some(k => C.has(k) || own.includes(k))) || !!r.P.boost?.some(b => BOOST[b]?.test(txt.toLowerCase()));
  };
  // 노드 하나(문구 번호 묶음)에서 이 빌드가 쓸 수 있는 문구만 남긴다
  const metLines = r => {
    const C = reach(r), B = new Map();
    return st => {
      const k = st.join();
      let v = B.get(k);
      if (!v) {
        const T = st.map(i => D.S[i][0]), own = T.flatMap(M.lineConds);
        B.set(k, (v = st.filter((i, j) => lineMet(r, T[j], C, own))));
      }
      return v;
    };
  };
  const teamConds = (r, me = r.P?.g) => {
    const C = new Set(), add = L => { for (const k of L) C.add(k); };
    for (const z of [{ g: r.P?.g, sup: r.U?.main }, ...(r.F || []), ...(r.S?.use || [])]) if (z.g && z.g !== me && !z.off && !z.main) {
      add(M.skillConds(z.g.n));
      for (const q of [...(z.sup || []), ...(z.lin || [])]) add(M.find(q.s.n, 'support_gem')?.support_effects?.makes || []);
    }
    for (const i of [...(r.T?.order || []), ...(r.A?.order || [])]) add(M.nodeConds(i));
    for (const e of r.E || []) for (const l of e.im ? e.im.lines || [] : (e.mods || []).map(m => m[0])) add(M.lineConds(l));
    for (const q of r.J || []) for (const l of q.lines || []) add(M.lineConds(l));
    return C;
  };
  function supScore(s, P, g) {
    let r = 0;
    const k = P.k,
      T = new Set(g.st),
      d = s.d.toLowerCase();
    if (s.wt.length) return -99;
    const els = {
      fire: P.el.fire || 0,
      cold: P.el.cold || 0,
      lightning: P.el.lightning || 0,
      chaos: P.el.chaos || 0,
      physical: P.el.physical || 0
    };
    for (const [id, v0] of s.s) {
      let v = v0 || 0;
      const x = id;
      const cond = /_if_|_when_|_vs_|_while_|against|_per_|consume|recent|enraged|perfect|from_distance|matching/.test(x) ? 0.55 : 1;
      if (/_final/.test(x) && /damage/.test(x) && !/pin_|stun|freeze_mult|taken|cost|duration|_life_|totem_life|minion_life/.test(x)) {
        let m = 1;
        if (/cold_and_lightning/.test(x)) m = Math.max(els.cold, els.lightning);
        else if (/fire_and_lightning/.test(x)) m = Math.max(els.fire, els.lightning);
        else if (/cold_and_fire|fire_and_cold/.test(x)) m = Math.max(els.cold, els.fire);
        else if (/elemental/.test(x)) m = v < 0 ? k.elem || 0 : (k.elem || 0) * 0.9;
        else if (/chaos/.test(x)) m = els.chaos;
        else if (/physical/.test(x)) m = els.physical;
        if (/damage_over_time/.test(x)) m = P.dotMain ? 1 : 0;
        if (/minion/.test(x) && !P.minion) m = 0;
        if (/projectile/.test(x) && !k.projectile) m = 0;
        if (/area/.test(x) && !k.area) m = 0;
        if (/low_life/.test(x)) m *= 0.5;
        if (/totem/.test(x) && !k.totem) m = 0;
        if (/rage|enraged/.test(x) && !k.rage) m *= 0.4;
        if (/ignit|burning/.test(x)) m *= k.ignite || 0.2;
        if (/bleed/.test(x)) m *= k.bleed || 0.1;
        if (/poison/.test(x)) m *= k.poison || 0.1;
        if (/broken_armour/.test(x)) m *= 0.7;
        if (/spectral|aftershock|splinter|echo|fissure|seal|repeat|channel|perfect_timing|combo|crossbow/.test(x) && v > 0) m *= 0.5;
        if (/support_(retreating|advancing)/.test(x) && v <= -90) v = 0;
        r += v * m * cond;
      } else if (/effect_\+%_final|magnitude/.test(x) && /poison|bleed|ignite|ailment|shock|chill/.test(x)) {
        const a = /poison/.test(x)
          ? k.poison
          : /bleed/.test(x)
            ? k.bleed
            : /ignite/.test(x)
              ? k.ignite
              : /shock/.test(x)
                ? k.shock
                : /chill/.test(x)
                  ? k.chill
                  : Math.max(k.poison || 0, k.bleed || 0);
        r += v * (a || 0) * (P.ail && /poison|bleed/.test(x) ? 0.8 : 0.25);
      } else if (/(attack|cast|skill)_speed_?\+?%?/.test(x) && !/cooldown|projectile_speed|totem/.test(x)) r += v * 1.1 * cond;
      else if (/damage_%_to_gain_as_(fire|cold|lightning|chaos|physical)/.test(x)) {
        const e = x.match(/gain_as_(\w+?)(_|$)/)[1];
        const base = (x.match(/base_(fire|cold|lightning|physical)_damage/) || [])[1];
        r += v * (base ? els[base] : 1) * (e === P.mainEl ? 1 : 0.8) * cond;
      } else if (/nova_projectiles/.test(x)) r -= 60;
      else if (/in_nova/.test(x)) r += k.spell ? 14 : 0;
      else if (/additional_projectiles/.test(x)) r += Math.min(3, v) * 26 * (/matching/.test(x) ? 0.25 : 1);
      else if (/inevitable_criticals/.test(x)) r += /per_second$/.test(x) && P.crit ? 12 : 0;
      else if (/critical_strike_chance/.test(x)) r += P.crit ? v * 0.3 : 0;
      else if (/critical_strike_multiplier/.test(x)) r += P.crit ? v * 0.35 : 0;
      else if (/cannot_crit/.test(x)) r -= P.crit ? 22 : 0;
      else if (/penetrate/.test(x)) r += v * (k.elem || 0) * 0.8;
      else if (/gem_level/.test(x))
        r +=
          v *
          11 *
          (/(fire|cold|lightning|chaos|physical|minion)/.test(x)
            ? /minion/.test(x)
              ? +P.minion
              : els[x.match(/(fire|cold|lightning|chaos|physical)/)[1]]
            : 1) *
          (/if_no_other|if_one|if_two/.test(x) ? 0.3 : 1);
      else if (/area_of_effect/.test(x)) r += k.area ? v * 0.28 : 0;
      else if (/chance_to_poison/.test(x)) r += v * 0.3 * (P.k.poison === 1 ? 1 : 0.15);
      else if (/chance_to_inflict_bleeding/.test(x)) r += v * 0.3 * (P.k.bleed === 1 ? 1 : 0.15);
      else if (/additional_poison_stacks/.test(x)) r += P.k.poison === 1 ? 24 : 0;
      else if (/cooldown_speed.*final/.test(x)) r += v * 0.3;
      else if (/cooldown_speed|cooldown_recovery/.test(x)) r += k.cooldown ? v * 0.4 : 0;
      else if (/gain_x_rage/.test(x)) r += k.rage ? 14 : 7;
      else if (/chance_to_shock|shock_chance/.test(x)) r += v * 0.12 * els.lightning;
      else if (/freeze_mult/.test(x)) r += v * 0.2 * els.cold;
      else if (/stun_multiplier/.test(x)) r += v * 0.12 * (k.stun || 0);
      else if (/additional_fissures/.test(x)) r += 30;
      else if (/aftershock_chance/.test(x)) r += v * 0.8;
      else if (/chain|fork|pierce/.test(x) && k.projectile) r += Math.min(9, 4 + (v > 50 ? 4 : v));
      else if (/explode_twice/.test(x)) r += 28;
    }
    if (/^(Hourglass|Expanse|Excise|Execrate)$/.test(s.n)) r -= 60;
    if (/^Momentum/.test(s.n)) r *= 0.45;
    if (/^Biting Frost/.test(s.n)) r *= els.cold;
    if (/^Exploit Weakness/.test(s.n)) r *= k.abreak || 0.3;
    if (/^Arakaali's Lust/.test(s.n)) r *= P.k.poison === 1 ? 1 : 0;
    if (/^(Retreat|Pursuit)/.test(s.n)) r *= 0.3;
    if (/^Combo/.test(s.n)) r *= k.combo || 0;
    if (/^Deliberation/.test(s.n)) r -= 6;
    if (/^Extraction/.test(s.n)) r *= k.infusion || 0;
    if (/^Longshot/.test(s.n) && k.melee) return -9;
    if (/^Close Combat/.test(s.n)) r *= k.melee ? 1.5 : 0.3;
    if (/^Burst Nova/.test(s.n)) return -9;
    if (/^Ferocity/.test(s.n)) r *= P.k.charge ? 0.8 : 0.45;
    if (/^Long Fuse/.test(s.n)) r *= k.grenade ? 1 : 0;
    if (/^Hit and Run/.test(s.n)) r *= 0.6;
    if (/^Multishot/.test(s.n)) r += 9;
    if (/^Retaliate/.test(s.n)) r *= 0.5;
    if (/unleash|cascade|echo/i.test(s.n) && k.spell) r += 26;
    if (/exposure/i.test(s.n)) r += /fire|cold|lightning/i.test(s.n) ? 16 * els[s.n.match(/fire|cold|lightning/i)[0].toLowerCase()] : 0;
    if (/lineage/.test('')) r += 0;
    return r + s.T * 0.4;
  }
  function supports(P, g, n = 5) {
    if (supports.dbg)
      return D.P.filter(s => fits(g, s))
        .map(s => ({ s, v: supScore(s, P, g) }))
        .sort((a, b) => b.v - a.v);
    const L = D.P.filter(s => (s.L || s.T > 0) && fits(g, s) && canUse(g, s, { el: P.el }))
        .map(s => ({ s, v: supScore(s, P, g) }))
        .sort((a, b) => b.v - a.v),
      out = [],
      lin = [],
      F = new Set();
    let conv = 0;
    for (const x of L) {
      const f = x.s.f || x.s.n;
      if (F.has(f) || x.v < 3) continue;
      if (/Attunement/.test(x.s.n)) {
        if (conv) continue;
      }
      if (x.s.L) {
        if (lin.length < 3) {
          lin.push(x);
          F.add(f);
        }
        continue;
      }
      if (out.length >= n + 4) continue;
      if (/Attunement/.test(x.s.n)) conv = 1;
      F.add(f);
      out.push(x);
    }
    return { main: out.slice(0, n), alt: out.slice(n, n + 3), lin };
  }

  // 장비 정신력(+정신력 옵션)은 갑옷·목걸이에 하나씩, 아이템 레벨 16부터 붙는다. 그 레벨에 붙을 수 있는 값까지만 가정한다(최대 50)
  // 퀘스트 정신력을 먼저 쓰고, 이득이 클 때만 모자란 만큼 장비로 채운다. 주력 스킬 자체가 정신력을 쓰면(소환수 등) 모자란 만큼 채운다
  const SPT = [[16, 31], [25, 35], [33, 40], [46, 44], [54, 48], [60, 50]],
    spOne = lv => (SPT.filter(t => t[0] <= (lv || 1)).pop() || [0, 0])[1];
  function gearSpirit(P, S, o) {
    const v = spOne(o.lv);
    P.spOne = v;
    if (!v) return 0;
    if (P.minion && P.g.sp > 0) return 2 * v;
    // 장비로 정신력을 더 채우는 기준: 레벨이 낮을수록 구하기 어려우니 이득이 더 커야 한다. 캠페인에서는 한 부위까지만
    const th = o.lv < 33 ? 45 : o.lv < 65 ? 30 : 15,
      cap = o.lv < 65 ? v : 2 * v;
    let extra = 0;
    for (const z of [...S.add].filter(z => !z.main && z.c > 0).sort((a, b) => b.v / b.c - a.v / a.c)) {
      if ((z.v * 30) / z.c < th || extra + z.c > cap + S.left) continue;
      extra += z.c;
    }
    const need = extra - S.left;
    return need <= 0 ? 0 : need <= v ? v : 2 * v;
  }
  function spirit(P, o, extra) {
    const mainSp = P.g.sp || 0,
      camp = o.qp ? (o.lv >= 58 ? 100 : o.lv >= 40 ? 60 : o.lv >= 11 ? 30 : 0) : o.lv >= 65 ? 100 : o.lv >= 45 ? 60 : o.lv >= 12 ? 30 : 0,
      eff = extra.cut || 1,
      budget = camp + (extra.gear || 0);
    const has = r => !r || (P.k[r] && !P.minion);
    const ju = P.U.e,
      jl = ju
        ? ju.p
            .map(([n, p]) => {
              const g = D.G.find(q => q.n === n),
                z = sp.find(q => q.n === n);
              return g && g.sp > 0 && g.n !== P.g.n && p >= 3
                ? { g, v: p, pct: p, k: z ? z.k : '', c: Math.ceil(g.sp * eff), w: z ? z.w : '' }
                : null;
            })
            .filter(Boolean)
        : [];
    const L = sp
      .filter(z => has(z.r) && !jl.some(q => q.g.n === z.n))
      .map(z => {
        const g = D.G.find(q => q.n === z.n);
        return g && g.n !== P.g.n ? { g, v: evalW(z.w, P), k: z.k, c: Math.ceil(g.sp * eff), w: z.w } : null;
      })
      .filter(z => z && z.v >= 5 && (!P.minion || /undead|minion/.test(z.w)));
    let main = null,
      rem = budget;
    if (mainSp) {
      const cnt = Math.max(1, Math.floor(budget / mainSp));
      main = { g: P.g, n: cnt, c: cnt * mainSp };
      rem -= main.c;
    }
    for (const z of L) if (ju) z.v *= 0.12;
    L.push(...jl);
    const wOk = z => {
      if (z.pct) return true;
      const w = z.g.w;
      return (
        !w ||
        /Any Martial/.test(w) ||
        new RegExp(
          { bow: 'Bow', crossbow: 'Crossbow', spear: 'Spear', sword1: 'One Hand Sword', sword2: 'Two Hand Sword', talisman: 'Talisman' }[
            P.weapon
          ] || (/Melee/.test(w) && P.k.melee ? 'Any Melee' : /Shield/.test(w) && P.shield ? 'Shield' : 'zzz')
        ).test(w)
      );
    };
    const C = L.filter(wOk)
      .sort((a, b) => b.v - a.v)
      .slice(0, 14);
    let best = { v: -1, L: [] };
    (function rec(i, r, v, S) {
      if (v > best.v) best = { v, L: S };
      for (let j = i; j < C.length; j++) if (C[j].c <= r) rec(j + 1, r - C[j].c, v + C[j].v, [...S, C[j]]);
    })(0, rem, 0, []);
    const spent = best.L.reduce((a, z) => a + z.c, 0) + (main ? main.c : 0),
      left = Math.max(0, budget - spent);
    let need = -left;
    const add = [];
    if (mainSp)
      for (let i = 1; i <= 2; i++) {
        need += mainSp;
        add.push({ g: P.g, c: mainSp, need, k: `${main.n + i}마리째 소환`, main: 1 });
      }
    for (const z of C.filter(z => !best.L.includes(z)).sort((a, b) => b.v / b.c - a.v / a.c)) {
      if (add.length >= 5) break;
      need += z.c;
      add.push({ ...z, need });
    }
    return { budget, main, use: best.L, add, spent, left };
  }

  const TY = {
    bow: 'Bow|',
    crossbow: 'Crossbow|',
    spear: 'Spear|',
    quarterstaff: 'Staff|Warstaff',
    mace1: 'One Hand Mace|',
    mace2: 'Two Hand Mace|',
    sword1: 'One Hand Sword|',
    sword2: 'Two Hand Sword|',
    dagger: 'Dagger|',
    talisman: 'Talisman|',
    wand: 'Wand|',
    staff: 'Staff|',
    sceptre: 'Sceptre|',
    trap: 'Trap|'
  };
  const subOf = P =>
    ({ ar: 'Armour', ev: 'Evasion', es: 'Energy Shield' })[P.def[0]] +
    (P.def[1] ? '/' + { ar: 'Armour', ev: 'Evasion', es: 'Energy Shield' }[P.def[1]] : '');
  // 추천 옵션 수치: 65레벨 전에는 그 레벨에 붙는 티어까지만, 그 뒤에는 희귀 장비 완성도만큼 낮춘다. 카드, DPS, PoB 코드가 모두 이 수치를 쓴다
  const NQ =
      /Resistance|maximum (?:Life|Energy Shield|Mana)|increased (?:Armour|Evasion|Energy Shield)|Spirit|Movement Speed|Block chance|Flask|^\+\d+ to (?:Strength|Dexterity|Intelligence)$/,
    NRX = /\d+(?:\.\d+)?/g,
    LK = l => l.replace(/[+-]?(?:\(-?[\d.]+-+[\d.]+\)|\d+(?:\.\d+)?)/g, '#').toLowerCase();
  const setN = (m, f) => {
    const n = (m[0].match(NRX) || []).map((v, i) => {
      const x = f(+v, i);
      return /to Level of/.test(m[0])
        ? Math.max(1, Math.round(x))
        : /Critical Hit Chance$/.test(m[0]) && x < 10
          ? +x.toFixed(1)
          : Math.max(1, Math.round(x));
    });
    let a = 0,
      b = 0;
    return [m[0].replace(NRX, () => n[a++]), m[1].replace(NRX, v => n[b++] ?? v)];
  };
  function lvMods(S, o) {
    const lv = o.lv,
      q = Math.max(0.3, Math.min(1, +o.q || 0.75)),
      mx = lv <= 5 ? 1 : lv <= 15 ? 2 : lv <= 32 ? 3 : lv < 65 ? 4 : 9;
    for (const s of S) {
      if (lv < 65)
        s.mods = s.mods
          .map(m => {
            const T = D.LT && D.LT[s.key] && D.LT[s.key][LK(m[0])];
            if (!T) return setN(m, v => (v * lv) / 65);
            const t = T.filter(t => t[0] <= lv).pop();
            return t ? setN(m, (v, i) => Math.min(v, t[1 + i] ?? v)) : null;
          })
          .filter(Boolean)
          .slice(0, mx);
      s.mods = s.mods.map(m => (NQ.test(m[0]) ? m : setN(m, v => v * q)));
    }
  }
  function gear(P, o) {
    const sub = subOf(P),
      E = P.mainEl,
      eK = { fire: '화염', cold: '냉기', lightning: '번개', chaos: '카오스', physical: '물리' }[E],
      cap = E[0].toUpperCase() + E.slice(1);
    // 생존 옵션 한 줄 자리: 생명력이 기본이고, 보호막 방식이면 그 부위에 실제로 붙는 보호막 옵션으로 바꾼다
    // 보호막 값은 affix.json 최고 단계의 가운데 값(LocalEnergyShield, LocalBase…AndEnergyShield, EnergyShield)에 생명력 옵션과 같은 완성도(추천값 ÷ 최고 단계)를 곱한다
    // [생명력 최고, 보호막 단독, 혼합 보호막, 혼합 방어도, 혼합 회피]
    const ESV = {
        'Body Armour': [237.5, 93.5, 45.5, 160, 151.5],
        Helmet: [169.5, 67, 27.5, 94, 86.5],
        Gloves: [149.5, 54, 23.5, 78.5, 71.5],
        Boots: [149.5, 54, 23.5, 78.5, 71.5],
        Amulet: [149.5, 84.5],
        Belt: [169.5, 84.5]
      },
      life = (v, id) => {
        const t = ESV[id],
          ar = !!t && t.length > 2,
          q = t ? v / t[0] : 0,
          esl = x => [`+${Math.round(x * q)} to maximum Energy Shield`, `에너지 보호막 최대치 +${Math.round(x * q)}`];
        if (!(P.ci || (/^(mix|es)$/.test(P.sv) && ar && P.def.includes('es')))) return [[`+${v} to maximum Life`, `생명력 최대치 +${v}`]];
        // 카오스 면역이면 생명력이 쓸모없다. 반지는 보호막이 안 붙으니 마나, 방패는 비운다
        if (!t) return /^Ring/.test(id) ? [['+100 to maximum Mana', '마나 최대치 +100']] : [];
        if (!ar || P.def.length === 1) return [esl(t[1])];
        const a = P.def.includes('ar'),
          n = Math.round(t[a ? 3 : 4] * q);
        return [a ? [`+${n} to Armour`, `방어도 +${n}`] : [`+${n} to Evasion Rating`, `회피 +${n}`], esl(t[2])];
      },
      res = (a, k, v) => [`+${v}% to ${a} Resistance`, `${k} 저항 +${v}%`],
      pick = (key, i = 0) => {
        const L = D.B[key] || [];
        const ok = L.filter(b => b[2] <= Math.max(o.lv, 1));
        return ok[i] || ok[0] || ((D.BL && D.BL[key]) || []).find(b => b[2] <= o.lv) || L[L.length - 1] || null;
      };
    const es = P.k.es,
      aName =
        sub === 'Armour'
          ? ['Armour', '방어도']
          : sub === 'Evasion'
            ? ['Evasion Rating', '회피']
            : sub === 'Energy Shield'
              ? ['Energy Shield', '에너지 보호막']
              : [
                  sub.replace('/', ' and '),
                  {
                    'Armour/Evasion': '방어도 및 회피',
                    'Armour/Energy Shield': '방어도 및 에너지 보호막',
                    'Evasion/Energy Shield': '회피 및 에너지 보호막'
                  }[sub]
                ];
    const dfl = v => [`${v}% increased ${aName[0]}`, `${aName[1]} ${v}% 증가`];
    const at =
      P.g.r[0] >= Math.max(...P.g.r)
        ? ['Strength', '힘']
        : P.g.r[1] >= Math.max(...P.g.r)
          ? ['Dexterity', '민첩']
          : ['Intelligence', '지능'];
    const atk = P.k.attack && !P.minion,
      spl = !atk && !P.minion;
    const phys = E === 'physical' || E === 'chaos';
    const flat = {
      physical: [
        [12, 19],
        [55, 90]
      ],
      fire: [
        [20, 32],
        [95, 150]
      ],
      cold: [
        [17, 27],
        [76, 116]
      ],
      lightning: [
        [2, 48],
        [8, 220]
      ],
      chaos: [
        [12, 19],
        [55, 90]
      ]
    }[E];
    const add = (i, w) => {
      const f = flat[i],
        e = E === 'chaos' ? 'Physical' : cap;
      return w
        ? [`Adds ${f[0]} to ${f[1]} ${e} Damage`, `${E === 'chaos' ? '물리' : eK} 피해 ${f[0]}~${f[1]} 추가`]
        : [`Adds ${f[0]} to ${f[1]} ${e} damage to Attacks`, `공격 시 ${E === 'chaos' ? '물리' : eK} 피해 ${f[0]}~${f[1]} 추가`];
    };
    // 무기 옵션은 그 무기에 실제로 붙는 것과 가장 높은 티어의 수치만 쓴다(tools/build/lvtab.js가 대조한다)
    const sl = P.weapon === 'staff',
      scep = P.weapon === 'sceptre',
      // 스킬 레벨 옵션: 무기마다 붙는 종류가 다르다
      wLv =
        P.weapon === 'trap'
          ? ['+4 to Level of all Trap Skills', '모든 덫 스킬 레벨 +4']
          : PJ(P) && /bow|spear/.test(P.weapon)
            ? ['+4 to Level of all Projectile Skills', '모든 투사체 스킬 레벨 +4']
            : P.k.melee && !/bow/.test(P.weapon)
              ? ['+4 to Level of all Melee Skills', '모든 근접 스킬 레벨 +4']
              : ['60% increased Critical Hit Chance', '치명타 명중 확률 60% 증가'];
    let wm;
    if (atk)
      wm = [
        phys ? ['150% increased Physical Damage', '물리 피해 150% 증가'] : add(1, 1),
        phys ? add(0, 1) : ['110% increased Physical Damage', '물리 피해 110% 증가'],
        ['18% increased Attack Speed', '공격 속도 18% 증가'],
        ...(P.crit
          ? [
              ['60% increased Critical Hit Chance', '치명타 명중 확률 60% 증가'],
              ['+25% to Critical Damage Bonus', '치명타 피해 보너스 +25%']
            ]
          : [wLv])
      ];
    else if (scep)
      wm = [
        ['+4 to Level of all Minion Skills', '모든 소환수 스킬 레벨 +4'],
        ['Allies in your Presence deal 110% increased Damage', '접근해 있는 동료가 주는 피해 110% 증가'],
        ['60% increased Spirit', '정신력 60% 증가'],
        ['Allies in your Presence have 15% increased Attack Speed', '접근해 있는 동료들의 공격 속도 15% 증가'],
        ['Minions have 48% increased maximum Life', '소환수 최대 생명력 48% 증가']
      ];
    else
      wm = [
        ...(P.minion
          ? [[`+${sl ? 4 : 3} to Level of all Spell Skills`, `모든 주문 스킬 레벨 +${sl ? 4 : 3}`]]
          : [
              // 젬에 속성 태그가 없으면 속성 주문 레벨이 안 붙는다
              P.g.g.includes(cap)
                ? [`+${sl ? 5 : 4} to Level of all ${cap} Spell Skills`, `${eK} 주문 스킬 레벨 +${sl ? 5 : 4}`]
                : [`+${sl ? 4 : 3} to Level of all Spell Skills`, `모든 주문 스킬 레벨 +${sl ? 4 : 3}`],
              [`${sl ? 94 : 55}% more Spell Damage`, `주문 피해 ${sl ? 94 : 55}% 증폭`],
              [
                `Gain ${sl ? 57 : 29}% of Damage as Extra ${E === 'cold' ? 'Fire' : 'Cold'} Damage`,
                `피해의 ${sl ? 57 : 29}%를 추가 ${E === 'cold' ? '화염' : '냉기'} 피해로 획득`
              ]
            ]),
        [`${sl ? 45 : 29}% increased Cast Speed`, `시전 속도 ${sl ? 45 : 29}% 증가`],
        ...(P.crit ? [[`${sl ? 100 : 65}% increased Critical Hit Chance for Spells`, `주문 치명타 명중 확률 ${sl ? 100 : 65}% 증가`]] : [])
      ];
    // 방패 옵션은 갑옷이 아니라 방패의 방어 종류를 따른다
    const shT = { Armour: 'Armour', Evasion: 'Evasion', 'Armour/Evasion': 'Armour/Evasion' }[sub] || 'Armour',
      shD = t =>
        ({
          Armour: ['95% increased Armour', '방어도 95% 증가'],
          Evasion: ['95% increased Evasion Rating', '회피 95% 증가'],
          'Armour/Evasion': ['95% increased Armour and Evasion', '방어도 및 회피 95% 증가']
        })[t];
    const S = [];
    const slot = (id, name, sl, key, mods, why, i) => S.push({ id, name, sl, base: key ? pick(key, i) : null, key, mods, why });
    if (P.weapon !== 'unarmed')
      slot(
        'Weapon 1',
        '무기',
        '무기',
        TY[P.weapon],
        wm,
        atk ? '화력의 절반 이상이 무기에서 나와요. 최우선 투자 칸' : '스킬 레벨 옵션이 가장 중요'
      );
    if (P.weapon === 'bow')
      slot(
        'Weapon 2',
        '화살통',
        '보조',
        'Quiver|',
        [
          add(0, 0),
          ['+1 to Level of all Projectile Skills', '모든 투사체 스킬 레벨 +1'],
          ['15% increased Attack Speed', '공격 속도 15% 증가'],
          ['43% increased Damage with Bow Skills', '활 스킬로 주는 피해 43% 증가'],
          ...(P.crit ? [['36% increased Critical Hit Chance for Attacks', '공격 치명타 명중 확률 36% 증가']] : [])
        ],
        '투사체 레벨과 공격 속도'
      );
    else if (['wand', 'sceptre'].includes(P.weapon) && !P.shield)
      slot(
        'Weapon 2',
        '집중구',
        '보조',
        'Focus|',
        P.minion
          ? [
              ['+1 to Level of all Spell Skills', '모든 주문 스킬 레벨 +1'],
              ['95% increased Energy Shield', '에너지 보호막 95% 증가'],
              res('Fire', '화염', 35),
              res('Cold', '냉기', 35)
            ]
          : [
              ['+1 to Level of all Spell Skills', '모든 주문 스킬 레벨 +1'],
              ['20% more Spell Damage', '주문 피해 20% 증폭'],
              ['95% increased Energy Shield', '에너지 보호막 95% 증가'],
              ['26% increased Cast Speed', '시전 속도 26% 증가'],
              ...(P.crit ? [['56% increased Critical Hit Chance for Spells', '주문 치명타 명중 확률 56% 증가']] : [])
            ],
        '스킬 레벨과 보호막'
      );
    else if (P.shield)
      slot(
        'Weapon 2',
        '방패',
        '보조',
        'Shield|' + shT,
        [...life(100, 'Weapon 2'), shD(shT), ['25% increased Block chance', '막기 확률 25% 증가'], res('Lightning', '번개', 38)],
        '막기와 저항 확보'
      );
    else if (P.dual || ['trap', 'spear'].includes(P.weapon)) {
      if (P.weapon === 'trap')
        slot(
          'Weapon 2',
          '집중구',
          '보조',
          'Focus|',
          [['80% increased Energy Shield', '에너지 보호막 80% 증가'], res('Fire', '화염', 38), res('Cold', '냉기', 38)],
          '보호막과 저항'
        );
      else if (P.weapon === 'spear')
        slot('Weapon 2', '버클러', '보조', 'Shield|Evasion', [...life(90, 'Weapon 2'), shD('Evasion'), res('Lightning', '번개', 38)], '흘려보내기와 생존');
      else slot('Weapon 2', '보조 무기', '무기', TY[P.weapon], wm, '쌍수 두 번째 무기');
    }
    slot(
      'Helmet',
      '투구',
      '투구',
      'Helmet|' + sub,
      [
        ...life(110, 'Helmet'),
        dfl(85),
        P.minion
          ? ['+2 to Level of all Minion Skills', '모든 소환수 스킬 레벨 +2']
          : atk
            ? ['+350 to Accuracy Rating', '정확도 +350']
            : ['+120 to maximum Mana', '마나 최대치 +120'],
        res('Fire', '화염', 38),
        res('Cold', '냉기', 38)
      ],
      '생명력·저항'
    );
    slot(
      'Body Armour',
      '갑옷',
      '갑옷',
      'Body Armour|' + sub,
      [...life(150, 'Body Armour'), dfl(100), P.spGear && P.spGear >= 2 * P.spOne ? [`+${P.spOne} to Spirit`, `정신력 +${P.spOne}`] : res('Cold', '냉기', 40), res('Fire', '화염', 40), res('Lightning', '번개', 40)],
      P.spGear && P.spGear >= 2 * P.spOne ? '정신력을 챙겨 지속 스킬을 더 켜요' : '생명력·저항'
    );
    slot(
      'Gloves',
      '장갑',
      '장갑',
      'Gloves|' + sub,
      atk
        ? [
            add(0, 0),
            ...life(100, 'Gloves'),
            P.k.melee
              ? ['+2 to Level of all Melee Skills', '모든 근접 스킬 레벨 +2']
              : ['15% increased Attack Speed', '공격 속도 15% 증가'],
            P.crit ? ['32% increased Critical Hit Chance', '치명타 명중 확률 32% 증가'] : res('Cold', '냉기', 38),
            res('Fire', '화염', 38)
          ]
        : [...life(100, 'Gloves'), dfl(85), res('Fire', '화염', 38), res('Cold', '냉기', 38), res('Lightning', '번개', 38)],
      atk ? '공격 추가 피해와 공격 속도' : '저항 채우는 칸'
    );
    slot(
      'Boots',
      '장화',
      '장화',
      'Boots|' + sub,
      [
        ['35% increased Movement Speed', '이동 속도 35% 증가'],
        ...life(100, 'Boots'),
        res('Cold', '냉기', 38),
        res('Lightning', '번개', 38),
        res('Chaos', '카오스', 20)
      ],
      '이동 속도 30% 이상은 필수'
    );
    slot(
      'Amulet',
      '목걸이',
      '목걸이',
      'Amulet|',
      [
        (([e, k]) => [`+3 to Level of all ${e} Skills`, `모든 ${k} 스킬 레벨 +3`])(
          P.minion
            ? ['Minion', '소환수']
            : !atk
              ? ['Spell', '주문']
              : P.weapon === 'trap'
                ? ['Trap', '덫']
                : PJ(P)
                  ? ['Projectile', '투사체']
                  : ['Melee', '근접']
        ),
        P.spGear > 0 ? [`+${P.spOne} to Spirit`, `정신력 +${P.spOne}`] : res('Chaos', '카오스', 25),
        ...life(80, 'Amulet'),
        P.crit ? ['30% increased Critical Damage Bonus', '치명타 피해 보너스 30% 증가'] : [`+30 to ${at[0]}`, `${at[1]} +30`]
      ],
      P.spGear > 0 ? '스킬 레벨 + 정신력이 핵심' : '스킬 레벨이 핵심'
    );
    slot(
      'Ring 1',
      '반지 1',
      '반지',
      'Ring|',
      [
        atk
          ? add(0, 0)
          : P.minion || E === 'physical'
            ? ['+100 to maximum Mana', '마나 최대치 +100']
            : [`38% increased ${cap} Damage`, `${eK} 피해 38% 증가`],
        ...life(80, 'Ring 1'),
        res('Fire', '화염', 38),
        res('Lightning', '번개', 38),
        [`+30 to ${at[0]}`, `${at[1]} +30`]
      ],
      '모자란 저항·능력치 보충'
    );
    slot(
      'Ring 2',
      '반지 2',
      '반지',
      'Ring|',
      [
        atk ? add(0, 0) : ['+100 to maximum Mana', '마나 최대치 +100'],
        ...life(80, 'Ring 2'),
        res('Cold', '냉기', 38),
        res('Chaos', '카오스', 23),
        [`+30 to ${at[0]}`, `${at[1]} +30`]
      ],
      '카오스 저항 확보'
    );
    slot(
      'Belt',
      '허리띠',
      '허리띠',
      'Belt|',
      [...life(140, 'Belt'), ['+30 to Strength', '힘 +30'], res('Fire', '화염', 38), res('Lightning', '번개', 38)],
      '생명력·저항'
    );
    const over = {
      Amulet: ['Solar Amulet', ['Amber Amulet', 'Jade Amulet', 'Lapis Amulet'][P.g.r.indexOf(Math.max(...P.g.r))]],
      'Ring 1': ['Prismatic Ring', 'Iron Ring'],
      'Ring 2': ['Amethyst Ring', 'Iron Ring']
    };
    if (P.weapon === 'staff')
      over['Weapon 1'] = {
        fire: ['Pyrophyte Staff', 'Ashen Staff'],
        cold: ['Gelid Staff'],
        lightning: ['Chiming Staff', 'Voltaic Staff'],
        chaos: ['Dark Staff', 'Chiming Staff', 'Ashen Staff'],
        physical: ['Chiming Staff', 'Ashen Staff']
      }[E];
    if (P.weapon === 'sceptre') over['Weapon 1'] = ['Hallowed Sceptre', 'Rattling Sceptre'];
    if (P.weapon === 'wand')
      over['Weapon 1'] = {
        fire: ['Searing Wand'],
        cold: ['Frigid Wand'],
        lightning: ['Galvanic Wand'],
        chaos: ['Primordial Wand', 'Withered Wand'],
        physical: ['Bone Wand']
      }[E].concat('Attuned Wand');
    for (const s of S) if (over[s.id]) s.base = over[s.id].map(n => D.X[n]).find(b => b[2] <= o.lv) || s.base;
    lvMods(S, o);
    // 고유 아이템: 현재 빌드 점수로 순위
    const wb = TY[P.weapon];
    for (const s of S) {
      const L = D.U.filter(u => u.sl === s.sl && u.l <= o.lv && !u.alt).filter(u => {
        const key = u.ty + '|' + u.su;
        if (s.id === 'Weapon 1' || s.name === '보조 무기') return key === wb;
        if (s.name === '화살통') return u.ty === 'Quiver';
        if (s.name === '집중구') return u.ty === 'Focus';
        if (s.name === '방패') return u.ty === 'Shield' && u.su !== 'Evasion';
        if (s.name === '버클러') return u.ty === 'Shield' && u.su === 'Evasion';
        return true;
      });
      s.uni = L.map(u => judge(u, s, P, o, sub))
        .filter(z => z.tier)
        .sort((a, b) => a.tier - b.tier || b.pct - a.pct || b.sc - a.sc)
        .slice(0, s.name === '무기' ? 16 : 8);
      s.use = slotUse(P, s);
    }
    // 같은 종류 희귀 무기를 대부분 같이 끼면 그 고유는 무기 세트 2(교체 칸)용이다
    const ue = P.U.e,
      sw = { id: 'Swap', name: '무기 세트 2', mods: [], use: [], uni: [], base: null };
    S.swap = sw;
    if (ue) {
      const RN = {
          bow: 'Bow',
          crossbow: 'Crossbow',
          spear: 'Spear',
          quarterstaff: 'Quarterstaff',
          mace1: 'One Handed Mace',
          mace2: 'Two Handed Mace',
          sword1: 'One Handed Sword',
          sword2: 'Two Handed Sword',
          dagger: 'Dagger',
          talisman: 'Talisman',
          wand: 'Wand',
          staff: 'Staff',
          sceptre: 'Sceptre'
        }[P.weapon],
        rw = pctOf(ue.s.Weapon, 'Rare ' + RN),
        w1 = S.find(s => s.id === 'Weapon 1');
      if (w1 && !P.dual && rw >= 60) {
        sw.uni.push(...w1.uni.filter(z => z.pct + rw > 108));
        w1.uni = w1.uni.filter(z => z.pct + rw <= 108);
      }
      for (const k of ['Weapon', 'Shield', 'Buckler', 'Focus', 'Quiver'])
        for (const [n, p] of ue.s[k] || []) {
          if (p < 25 || S.some(s => s.uni.some(z => z.u.n === n)) || sw.uni.some(z => z.u.n === n)) continue;
          const u = D.U.find(u => u.n === n && !u.alt);
          if (u) {
            const F = effects(u);
            sw.uni.push({ u, tier: 1, pct: p, n: ue.n, sc: 0, F, hit: [], bad: 0 });
          }
        }
      sw.uni.forEach(z => {
        z.swap = 1;
      });
    }
    return S;
  }
  // ---- 고유 고정 효과 판정
  const JS = {
    무기: 'Weapon',
    '보조 무기': 'Weapon',
    화살통: 'Quiver',
    집중구: 'Focus',
    방패: 'Shield',
    버클러: 'Buckler',
    투구: 'Helmet',
    갑옷: 'Body Armour',
    장갑: 'Gloves',
    장화: 'Boots',
    목걸이: 'Amulet',
    '반지 1': 'Ring',
    '반지 2': 'Ring',
    허리띠: 'Belt',
    주얼: 'Jewel',
    호신부: 'Charm'
  };
  const slotUse = (P, s) => {
    const u = P.U.e;
    return (u && u.s[JS[s.name]]) || [];
  };
  const CONDS = [
    ['stun', /\bstun|heavy stun/, '강력 기절'],
    ['freeze', /\bfreez|frozen/, '동결'],
    ['chill', /\bchill/, '냉각'],
    ['shock', /\bshock(?!wave)/, '감전'],
    ['ignite', /\bignit|burning/, '점화'],
    ['bleed', /\bbleed|blood loss/, '출혈'],
    ['poison', /\bpoison/, '중독'],
    ['crit', /critical/, '치명타'],
    ['slam', /\bslam/, '강타'],
    ['strike', /\bstrikes?\b/, '타격'],
    ['projectile', /projectile|\barrows?\b/, '투사체'],
    ['melee', /\bmelee/, '근접'],
    ['spell', /\bspells?\b|\bcast\b/, '주문'],
    ['minion', /\bminions?\b/, '소환수'],
    ['companion', /companion/, '동료'],
    ['totem', /totem/, '토템'],
    ['block', /\bblock/, '막기'],
    ['trap', /\btraps?\b/, '덫'],
    ['grenade', /grenade/, '유탄'],
    ['warcry', /warcr/, '함성'],
    ['shape', /shapeshift/, '형태 변환'],
    ['charge', /(power|frenzy|endurance) charge/, '충전'],
    ['rage', /\brage\b/, '격노'],
    ['herald', /herald/, '전령'],
    ['attack', /\battacks?\b/, '공격'],
    ['es', /energy shield/, '에너지 보호막'],
    ['armour', /\barmour\b/, '방어도'],
    ['evasion', /evasion/, '회피']
  ];
  const hasK = (P, k) =>
    k === 'block'
      ? P.shield
        ? 1
        : 0
      : k === 'freeze' || k === 'chill'
        ? P.el.cold || 0
        : k === 'shock'
          ? P.el.lightning || 0
          : k === 'ignite'
            ? P.el.fire || 0
            : k === 'armour'
              ? P.k.ar || 0
              : k === 'evasion'
                ? P.k.ev || 0
                : k === 'attack'
                  ? P.k.attack || 0
                  : k === 'warcry'
                    ? P.k.melee && P.weapon !== 'dagger'
                      ? 0.5
                      : 0
                    : k === 'stun'
                      ? P.k.slam
                        ? 1
                        : /mace|quarterstaff/.test(P.weapon)
                          ? 0.8
                          : 0
                      : k === 'charge'
                        ? P.k.charge || 0.3
                        : P.k[k] || 0;
  const plain = t =>
    /^(\+|-)?\(?-?[\d.]+(-[\d.]+)?\)?%? (increased|reduced|to|more|less) (?!.*\b(if|when|while|per|for each|against|recently|with|on|instead|from|by)\b)/.test(
      t
    ) ||
    /^adds .* damage( to attacks)?$/.test(t) ||
    /charm slot|^\(?[\d-]+\)? life regeneration|^(leeches?|gain) .* (life|mana) (per|on)|allow duplicate|mirrored|maximum quality|^no physical damage$|^corrupted$|augment sockets/.test(
      t
    );
  const memoU = new Map(),
    KSN = new Map([...N.values()].filter(n => n.t === 2).map(n => [n.n.toLowerCase(), n]));
  function effects(u) {
    // 고유마다 한 번만: 고정 효과 줄과 종류
    let r = memoU.get(u);
    if (r) return r;
    r = [];
    for (const i of u.m) {
      const t = D.S[i][0].toLowerCase();
      if (KSN.has(t)) {
        r.push({ i, t, gs: null, ty: 'key', key: KSN.get(t), k: [] });
        continue;
      }
      if (plain(t) || /^grants skill: (raise shield|parry|spear throw)$/.test(t)) continue;
      const gs = (D.S[i][0].match(/^Grants Skill: (?:Level \(.*?\) )?(.+)$/) || [])[1],
        cv = t.match(/([\d.]+)% of (\w+) damage (?:is )?converted to (\w+)/);
      r.push({
        i,
        t,
        gs: gs && D.GS[gs] ? gs : null,
        ty: gs ? 'grant' : /\btriggers?\b/.test(t) ? 'trig' : cv ? 'conv' : 'rule',
        cv: cv ? [cv[2], cv[3], +cv[1]] : null,
        k: gs ? [] : CONDS.filter(c => c[1].test(t)).map(c => c[0])
      });
    }
    memoU.set(u, r);
    return r;
  }
  function judge(u, s, P, o, sub) {
    const F = effects(u),
      use = slotUse(P, s),
      pct = pctOf(use, u.n),
      n = P.U.e ? P.U.e.n : 0;
    let sc = 0,
      bad = 0;
    const hit = new Set();
    const trig = F.filter(f => f.ty === 'trig');
    for (const f of F) {
      if (f.ty === 'grant') {
        const g = D.GS[f.gs];
        const gp = P.U.e && f.gs ? Math.max(pctOf(P.U.e.m, f.gs), pctOf(P.U.e.p, f.gs)) : 0;
        if (gp >= 5) {
          f.gp = gp;
          sc += Math.min(3, gp / 15);
        }
        if (g) {
          const m = ['Attack', 'Spell', 'Melee', 'Projectile', 'Slam', 'Minion', 'Totem'].filter(t => g.st.includes(t));
          const off = m.filter(t => !P.k[t.toLowerCase()]).length;
          sc += trig.length ? 1 : off && m.length ? 0 : 1.5;
        }
        continue;
      }
      if (f.ty === 'key') {
        const kp = P.U.s ? pctOf(P.U.s.K, f.key.n) : 0;
        f.kp = kp;
        if (kp >= 25) sc += 3;
        else if (/avatar of fire/.test(f.t) && P.mainEl !== 'fire') bad += 1;
        continue;
      }
      if (f.ty === 'conv') {
        const a = f.cv[0];
        if (a === P.mainEl || (P.el[a] || 0) >= 0.45) bad += 0.5;
        continue;
      }
      if (!f.k.length) {
        sc += 0.3;
        continue;
      }
      let w = f.ty === 'trig' ? 3 : 1.4,
        m = 1;
      for (const k of f.k) {
        const h = hasK(P, k);
        if (!h) m = 0;
        else {
          m *= Math.min(1, h + 0.2);
          if (m) hit.add(k);
        }
      }
      if (/cannot|can't|\bless\b|lose /.test(f.t)) w *= 0.3;
      sc += m ? w * m : -1.2;
    }
    // 1 핵심(많이 씀) 2 시너지(효과가 맞물림) 3 선택
    let tier = 0;
    if (n) {
      if (pct >= 25) tier = 1;
      else if (sc >= 2.6 && !bad && pct >= 1.5 && ([...hit].length || F.some(f => f.gp || f.kp >= 25))) tier = 2;
      else if (pct >= 7) tier = 3;
    } else {
      const sL = P.U.s && P.U.s.s[JS[s.name]],
        sp = pctOf(sL, u.n);
      if (sp >= 25) tier = 1;
      else if (sc >= 3 && !bad && [...hit].length && F.some(f => f.ty === 'trig' || f.ty === 'grant')) tier = 2;
      else if ((sc >= 0.9 && bad < 0.5 && hit.size) || (s.name === '무기' && u.l >= o.lv - 40)) tier = 3;
      return { u, tier, pct: sp, n: 0, sn: P.U.s ? P.U.s.n : 0, sc, F, hit: [...hit], bad };
    }
    return { u, tier, pct, n, sc, F, hit: [...hit], bad };
  }
  const COND = Object.fromEntries(CONDS.map(c => [c[0], c[2]]));
  // 주얼·호신부: 사용률 순
  const extra = (P, name) => slotUse(P, { name }).map(([n, p]) => ({ n, pct: p, u: D.U.find(u => u.n === n && !u.alt) || null }));
  const FRIEND = [
    ["Sniper's Mark", P => (P.k.projectile && P.crit && P.k.attack ? 16 : 0), '보스에게 걸어 치명타 피해 증폭'],
    ['Freezing Mark', P => (P.k.attack ? 11 * (P.el.cold || 0) : 0), '동결 소모로 냉기 추가 피해'],
    ['Voltaic Mark', P => (P.k.attack ? 13 * (P.el.lightning || 0) : 0), '감전 강화 표식'],
    ["Bloodhound's Mark", P => 14 * (P.k.bleed || 0), '출혈 대상 강한 기절 유도'],
    ["Assassin's Mark", () => 0, ''],
    ['Elemental Weakness', P => (P.k.spell && !P.minion ? 13 * (P.k.elem || 0) : 0), '적 원소 저항 감소'],
    ['Despair', P => 15 * (P.el.chaos === 1 ? 1 : 0), '적 카오스 저항 감소'],
    ['Vulnerability', P => (P.minion || (P.k.spell && P.el.physical === 1) ? 9 : 0), '적 방어도 무시'],
    ['Contagion', P => (P.dotMain && P.el.chaos ? 16 : 0), '지속 피해 전염'],
    ['Orb of Storms', P => (P.k.spell && P.el.lightning ? 9 : 0), '주입 생성·광역 감전'],
    ['Frost Bomb', P => (P.k.spell && P.k.elem ? 10 : 0), '원소 노출 부여'],
    ['Flame Wall', P => (P.k.spell && P.k.projectile ? 12 : 0), '투사체가 통과하면 화염 추가 피해'],
    ['Seismic Cry', P => (P.k.slam ? 15 : 0), '강타 강화 함성'],
    ['Infernal Cry', P => (P.k.melee && !P.k.shape ? 9 + 6 * (P.el.fire || 0) : 0), '공격에 화염 추가 피해'],
    ['Ancestral Cry', P => (P.k.melee ? 5 : 0), '근접 공격에 선조의 강화를 주고 물리 피해를 화염으로 전환'],
    ['Fortifying Cry', P => (P.shield ? 11 : 0), '방패 강화 함성'],
    ['Lightning Rod', P => (P.weapon === 'bow' && P.el.lightning ? 15 : 0), '보스용 번개 설치 화살'],
    ['Barrage', P => ((P.weapon === 'bow' || P.weapon === 'spear') && P.k.projectile ? 14 : 0), '다음 투사체 공격 반복'],
    ['Tempest Bell', P => (P.weapon === 'quarterstaff' ? 15 : 0), '연계 후 종을 설치해 단일 딜 증폭'],
    ['Flash Grenade', P => (P.weapon === 'crossbow' ? 8 : 0), '기절 축적·실명'],
    ['Emergency Reload', P => (P.weapon === 'crossbow' && !P.k.grenade ? 11 : 0), '즉시 재장전과 강화'],
    ['Ferocious Roar', P => (P.k.shape ? 12 : 0), '변신 상태 강화 함성'],
    ['Pain Offering', P => (P.minion ? 16 : 0), '소환수 피해·속도 증가'],
    ['Bone Offering', P => (P.minion ? 8 : 0), '소환수 방어막'],
    ['Bone Cage', P => 0, ''],
    ['Charged Staff', P => (P.weapon === 'quarterstaff' && P.el.lightning ? 12 : 0), '권능 충전으로 번개 피해 추가'],
    ['Parry', P => 0, ''],
    ['Leap Slam', P => (/mace/.test(P.weapon) ? 8 : 0), '이동기'],
    ['Escape Shot', P => (P.weapon === 'bow' ? 6 : 0), '이동·빙결'],
    ['Disengage', P => (P.weapon === 'spear' ? 8 : 0), '이동·격분 충전'],
    ['Shadowstep', P => (P.weapon === 'dagger' ? 11 : 0), '이동·기습']
  ];
  // 보조 스킬: 고정 목록 대신 역할 칸을 두고, 칸마다 젬 태그로 후보를 정해 주력과 맞는 정도로 점수를 매긴다
  // 칸: 함성, 충전·자원 생성, 표식·저주, 이동기, 버프 주문, 방패·막기. 칸마다 정해진 수까지 넣는다 (함성 2, 버프 2, 나머지 1)
  // FRIEND의 점수는 근거가 있는 경우(계산이 아는 효과 등)에 더하는 가산점으로만 쓴다
  const WNAME = {
    bow: 'Bow', crossbow: 'Crossbow', spear: 'Spear', sword1: 'One Hand Sword', sword2: 'Two Hand Sword', talisman: 'Talisman',
    dagger: 'Dagger', mace1: 'One Hand Mace', mace2: 'Two Hand Mace', quarterstaff: 'Quarterstaff', wand: 'Wand', staff: 'Staff',
    sceptre: 'Sceptre', flail: 'Flail', claw: 'Claw', axe1: 'One Hand Axe', axe2: 'Two Hand Axe'
  };
  const CASTER_W = /wand|staff|sceptre|unarmed/;
  function wFits(g, P) {
    const w = g.w || '';
    if (!w) return true;
    if (/Armoured Shield|Shield/.test(w) && !/Martial|Melee/.test(w)) return !!P.shield;
    if (/Any Martial/.test(w)) return !CASTER_W.test(P.weapon) || P.weapon === 'unarmed' && /Unarmed/.test(w);
    if (/Any Melee/.test(w)) return !!P.k.melee || /Unarmed/.test(w) && P.weapon === 'unarmed';
    const n = WNAME[P.weapon];
    return !!n && w.split(/,\s*|\s+or\s+/).some(x => x.trim() === n);
  }
  const ROLES = [
    ['cry', '함성', 2, g => g.st.includes('Warcry')],
    ['gen', '충전·자원 생성', 1, g => g.st.some(t => /^Generates(Charges|Infusion|Energy)$/.test(t))],
    ['mark', '표식·저주', 1, g => g.st.includes('Mark') || g.st.includes('AppliesCurse')],
    ['move', '이동기', 1, g => g.st.includes('Travel') || g.st.includes('Jumping') || g.st.includes('DodgeReplacement')],
    ['buff', '버프 주문', 2, g => g.st.includes('Buff') && !g.st.includes('Persistent') && !g.st.includes('Warcry') && !g.st.includes('Mark') && !g.st.includes('AppliesCurse') && !(g.sp > 0)],
    ['guard', '방패·막기', 1, g => g.st.includes('ShieldSkill') || g.st.includes('ActiveBlock')]
  ];
  const ELS = ['Fire', 'Cold', 'Lightning', 'Chaos', 'Physical'];
  function friendScore(role, g, P) {
    const st = g.st, M = P.g.st || [];
    if (P.minion && !st.includes('Minion') && role !== 'move' && role !== 'mark') return 0;
    let v = 6;
    const elHit = ELS.find(e => st.includes(e) && (P.el[e.toLowerCase()] || 0) >= 0.3);
    if (elHit) v += 4;
    if (role === 'cry') v += (st.includes('EmpowersOtherSkill') && P.k.attack ? 5 : 0) + (P.k.melee ? 2 : 0) - (P.k.spell && !P.k.attack ? 6 : 0);
    if (role === 'gen') {
      // 주력이 충전·주입을 쓸 때만 넣는다. 표식은 표식 칸에서 고르고, 같은 무기로 쓰는 공격을 먼저
      const need = M.some(t => /RequiresCharges|ConsumesCharges|Consumes(Frenzy|Endurance|Power)Charges|ConsumesInfusion/.test(t));
      if (!need) return 0;
      return 14 + (st.includes('Mark') ? -4 : 0) + (P.k.melee && st.includes('Melee') ? 2 : 0) + (elHit ? 2 : 0);
    }
    if (role === 'mark') v += P.k.attack && st.includes('Mark') ? 3 : P.k.spell && st.includes('AppliesCurse') ? 3 : -3;
    if (role === 'move') v += 2;
    if (role === 'buff') v += st.includes('HasUsageCondition') ? 0 : 1;
    if (role === 'guard') v += P.shield ? 4 : -99;
    if (st.includes('Minion') && !P.minion) v -= 99;
    if (st.includes('SummonsTotem') && !P.k.totem) v -= 99;
    // 예전 규칙이 맞는 조건을 따로 적어 둔 스킬(지진 함성은 강타, 지옥불 함성은 근접 등)은 그 조건이 안 맞으면 뺀다
    const f = FRIEND.find(q => q[0] === g.n);
    if (f) {
      const fv = +f[1](P) || 0;
      v += fv > 0 ? fv * 0.5 : -8;
    }
    return v;
  }
  function friends(P) {
    const u = P.U.e;
    if (u) {
      const L = u.m
        .map(([n, p]) => {
          const g = D.G.find(q => q.n === n),
            f = FRIEND.find(q => q[0] === n);
          return g && !g.sp && g.n !== P.g.n && p >= 15 ? { g, v: p, pct: p, k: f ? f[2] : '' } : null;
        })
        .filter(Boolean)
        .slice(0, 5);
      if (L.length) return L;
    }
    // 예전 규칙에서 점수가 난 스킬(계산이 효과를 아는 것 포함). 빌드 최적화는 이것만 보고 한다
    return FRIEND.map(([n, f, k]) => ({ g: D.G.find(g => g.n === n), v: +f(P) || 0, k, role: 'rule' }))
      .filter(z => z.g && z.v >= 6 && z.g.n !== P.g.n)
      .sort((a, b) => b.v - a.v)
      .slice(0, 4);
  }
  // 역할 칸 보조 스킬: 최적화가 끝난 뒤 덧붙인다 (계산이 효과를 모르는 스킬이 패시브·보조젬 탐색을 흔들지 않게)
  function friendsRole(P, have) {
    const pool = D.G0.filter(g => g.n !== P.g.n && !(g.sp > 0) && g.st && wFits(g, P));
    const out = [], used = new Set(have.map(z => z.g.n));
    for (const [key, label, max, is] of ROLES) {
      const C = pool
        .filter(g => !used.has(g.n) && is(g))
        .map(g => ({ g, v: friendScore(key, g, P) }))
        .filter(z => z.v >= 8)
        .sort((a, b) => b.v - a.v)
        .slice(0, max);
      for (const z of C) {
        used.add(z.g.n);
        const f = FRIEND.find(q => q[0] === z.g.n);
        out.push({ g: z.g, v: Math.round(z.v), k: `${label}${f && f[2] ? ' · ' + f[2] : ''}`, role: key });
      }
    }
    return out;
  }

  const opt = {};
  // 서브·정신력 스킬의 보조 젬: 그 스킬이 하는 일(피해·함성·저주·토템·소환수·유지)에 맞는 효과에 점수를 준다
  const memoS = new Map();
  function subVal(g, s) {
    const t = s.d.toLowerCase(),
      has = k => g.st.some(z => z.includes(k)),
      dmg = isMain(g) && !has('Warcry'),
      pers = has('Persistent') || g.sp > 0;
    let v = s.T * 0.6;
    if (s.wt.length) return -99;
    if (/hit and run|deliberation|retreat|pursuit/i.test(s.n)) return -9;
    const add = (re, k, n) => {
      if (k && re.test(t)) v += n;
    };
    add(/cooldown/, has('Cooldown') && !/cannot support skills which have a cooldown/.test(t), 12);
    add(/warcr|empower/, has('Warcry'), 14);
    add(/curse/, has('Curse'), 14);
    add(/\bmarks?\b|marked/, has('Mark'), 14);
    add(/totem/, has('Totem'), 12);
    add(/minion/, has('Minion'), 10);
    add(/banner|glory/, has('Banner'), 12);
    add(/offering/, has('Offering'), 12);
    add(/herald/, has('Herald'), 12);
    add(/aura|presence/, has('Aura'), 9);
    add(/larger area|area of effect|affect a larger/, has('Area'), dmg ? 5 : 8);
    add(/last(s|ing)? longer|duration/, has('Duration') && !/less duration|shorter duration/.test(t), dmg ? 3 : 8);
    add(/skill speed|attack speed|cast speed|use(d)? (more quickly|faster)|faster/, !pers, 6);
    add(/reservation|spirit/, pers, 9);
    add(/cost/, !pers && /(reduc|less|lower)[^.]*cost|cost[^.]*(reduc|less|lower)/.test(t), 3);
    add(/(grant|gain|generat)[^.]*(rage|charge)/, !pers, 5);
    add(
      /exposure|armour break|break[^.]*armour/,
      dmg && (!/exposure/.test(t) || ['Fire', 'Cold', 'Lightning'].some(e => t.includes(e.toLowerCase()) && has(e))),
      5
    );
    if ((/exposure/.test(t) && !dmg) || /compress|shorter duration|less duration/.test(t)) v -= 8;
    if (/cast(ing)?\b/.test(t) && !has('Spell')) v -= 8;
    if (/skills? used by|armour break/.test(t) && !dmg) v -= 8;
    if (/less damage|cannot|no longer/.test(t) && dmg) v -= 6;
    return v;
  }
  // team: 나머지 빌드가 만드는 조건(teamConds). 없으면 이 스킬과 같이 꽂은 보조젬만 본다
  function subSup(asc, g, mx, cold, team) {
    const k = [g.n, mx || 0, asc, cold ? 1 : 0, team ? [...team].sort() : ''].join('|');
    let q = memoS.get(k);
    if (q) return q;
    const dm = D.G.includes(g) && isMain(g) && !g.st.includes('Warcry') && !(g.sp > 0), // 전직·장비 스킬은 D.G에 없다
      P = dm
        ? profile({ cls: D.C.findIndex(c => c.as_.some(a => a[0] === asc)), asc, main: D.G.indexOf(g), lv: 90, style: 'bal', weapon: '' })
        : null;
    const F = new Set(),
      sup = [],
      C = D.P.filter(s => !s.L && s.T > 0 && fits(g, s))
        .map(s => ({ s, v: subVal(g, s) + (P ? Math.min(40, supScore(s, P, g)) * PRAC(s) * 0.5 : 0) }))
        .sort((a, b) => b.v - a.v || b.s.T - a.s.T);
    // 앞에서 고른 보조젬이 조건을 만들어 주면 뒤의 것이 쓸 수 있으므로, 더 고를 것이 없을 때까지 처음부터 다시 본다
    for (let more = 1; more && sup.length < (mx ? 10 : 5); ) {
      more = 0;
      for (const z of C) {
        const f = /exposure/i.test(z.s.n) ? 'expo' : z.s.f || z.s.n;
        if (F.has(f) || z.v < 5 || !canUse(g, z.s, { el: cold ? { cold: 1 } : null, team, picked: sup.map(q => q.s) })) continue;
        F.add(f);
        sup.push({ s: z.s, v: z.v, pct: 0 });
        more = 1;
        break;
      }
    }
    q = { sup, lin: [], inner: [], sn: sup.length ? 1 : 0, own: 1, sa: '' };
    memoS.set(k, q);
    return q;
  }
  // 계산 DPS는 높지만 쓰는 데 조건이나 대가가 큰 보조 젬은 그만큼 깎아 본다
  const PRAC = s =>
    /^Hit and Run/.test(s.n)
      ? 0.15
      : /^(Retreat|Pursuit|Retaliate|Overextend)/.test(s.n)
        ? 0.35
        : /^Deliberation/.test(s.n)
          ? 0.5
          : /^(Extraction|Momentum)/.test(s.n)
            ? 0.5
            : /^Concentrated Area/.test(s.n)
              ? 0.75
              : /^Elemental Focus/.test(s.n)
                ? 0.8
                : 1;
  // 만들어진 빌드 r에서 스킬 g에 추천하는 보조젬. 빌드를 만들 때와 화면 추천이 모두 이것을 쓴다
  const subSupOf = (r, g, mx, cold) => subSup(r.o.asc, g, mx, cold || r.P.el.cold > 0, teamConds(r, g));
  // 보조 스킬이 서로 만들어 주는 조건까지 보고 보조젬을 다시 고른다. 더 바뀌지 않을 때까지 한다
  function refitSup(R) {
    const key = z => (z.sup || []).map(q => q.s.n).join(), L = [...R.F, ...R.S.use, ...R.S.add].filter(z => !z.main);
    for (let i = 0, ch = 1; ch && i < 6; i++) {
      ch = 0;
      for (const z of L) {
        const k = key(z);
        Object.assign(z, subSupOf(R, z.g));
        if (key(z) !== k) ch = 1;
      }
    }
  }
  function subSup0(asc, g, mx) {
    const A = J.a[asc] && J.a[asc][g.n],
      js = J.s || { a: {}, g: {} },
      B = js.a[asc] && js.a[asc][g.n],
      own = A && A.n >= MINN && A.g.length ? { n: A.n, g: A.g } : B ? { n: B[0], g: B[1] } : null,
      G = js.g[g.n],
      src = own || (G ? { n: G[0], g: G[1], a: G[2] } : null);
    if (!src) return { sup: [], lin: [], sn: 0, own: 0 };
    const F = new Set(),
      sup = [],
      lin = [],
      inner = [];
    for (const [n, p] of src.g) {
      if (p < (mx ? 3 : 10)) continue;
      const s = D.P.find(q => q.n === n);
      if (!s) {
        const ig = n !== g.n && D.G.find(q => q.n === n);
        if (ig && inner.length < 3) inner.push({ g: ig, pct: p });
        continue;
      }
      if (s.L) {
        if (lin.length < (mx ? 4 : 2)) lin.push({ s, pct: p });
        continue;
      }
      const f = s.f || s.n;
      if (F.has(f) || sup.length >= (mx || 5)) continue;
      F.add(f);
      sup.push({ s, v: p, pct: p });
    }
    return { sup, lin, inner, sn: src.n, own: own ? 1 : 0, sa: src.a || '' };
  }
  function supJ(P) {
    const u = P.U.s;
    if (!u || !u.g.length) return null;
    const F = new Set(),
      main = [],
      alt = [],
      lin = [];
    for (const [n, p] of u.g) {
      const s = D.P.find(q => q.n === n);
      if (!s || !fits(P.g, s)) continue;
      const f = s.f || s.n,
        z = { s, v: p, pct: p };
      if (s.L) {
        lin.push(z);
        continue;
      }
      if (F.has(f)) continue;
      F.add(f);
      if (main.length < 5 && p >= 10) main.push(z);
      else if (alt.length < 4 && p >= 5) alt.push(z);
    }
    return main.length >= 3 ? { main, alt, lin: lin.slice(0, 3), F } : null;
  }
  const pick5 = (R, U0) => {
    const j = supJ(R.P),
      c = !j || j.main.length < 5 ? (opt.pickSup && opt.pickSup(R)) || U0 : null;
    if (!j) return c;
    if (c)
      for (const z of [...c.main, ...c.alt])
        if (j.main.length < 5 && !j.F.has(z.s.f || z.s.n)) {
          j.F.add(z.s.f || z.s.n);
          j.main.push(z);
        }
    return j;
  };
  // 착용한 고유가 주는 키스톤은 트리에서 다시 찍지 않는다
  function gkeys(P, o) {
    let L = [];
    if (o.uni === 2) L = Object.values(o.uw || {});
    else if (o.uni === 1 && P.U.e) {
      const wk = new RegExp(
        {
          mace2: 'Two Hand Mace',
          mace1: 'One Hand Mace',
          sword2: 'Two Hand Sword',
          sword1: 'One Hand Sword',
          bow: '^Bow',
          crossbow: 'Crossbow',
          spear: 'Spear',
          quarterstaff: 'Staff',
          dagger: 'Dagger',
          talisman: 'Talisman',
          wand: 'Wand',
          staff: 'Staff',
          sceptre: 'Sceptre'
        }[P.weapon] || 'zz'
      );
      for (const k in P.U.e.s)
        for (const [n, p] of P.U.e.s[k])
          if (p >= 40 && !/Jewel|Charm/.test(k)) {
            const u = D.U.find(q => q.n === n && !q.alt);
            if (
              u &&
              (u.sl !== '무기' ||
                (wk.test(u.ty) && (P.dual || p + Math.max(0, ...P.U.e.s[k].filter(z => /^Rare/.test(z[0])).map(z => z[1])) <= 108)))
            )
              L.push(n);
          }
    }
    return L.flatMap(n => {
      const u = D.U.find(q => q.n === n && !q.alt);
      return u
        ? effects(u)
            .filter(f => f.ty === 'key')
            .map(f => f.key.n)
        : [];
    });
  }
  // 다시 고르기(settle)에 쓸 것: 능력치 배분 함수, 기본 보조젬, 장비 틀, 찍기로 한 핵심 노드. R에 함수를 넣으면 저장할 수 없어 따로 둔다
  const GROW = new WeakMap();
  // 찍은 능력치 노드를 힘·민첩·지능에 비중(aw)대로 나눈다
  function attrsOf(R) {
    R.cnt = [0, 0, 0];
    R.at = {};
    let c = 0;
    for (const id of R.T.order)
      if (N.get(id).t === 3) {
        c++;
        let b = 0,
          bd = -1e9;
        R.aw.forEach((x, i) => {
          const d = x * c - R.cnt[i];
          if (d > bd) {
            bd = d;
            b = i;
          }
        });
        R.cnt[b]++;
        R.at[id] = b;
      }
  }
  function generate(o) {
    if (o.surv === 'ci') o = { ...o, fk: { ...o.fk, [CI]: 260 } };
    const P = profile(o);
    P.svW *= o.tilt || 1; // 출발점을 바꿔 짤 때만 (attempt)
    P.boost = o.boost && o.boost.length ? o.boost : null;
    P._c = new Map();
    o.keys = gkeys(P, o);
    let T = tree(P, o, null, o.imN ? -1 : 5);
    const A = ascend(P, o),
      notable = A.order.map(i => AN[o.asc].get(i).n);
    const ex = { cut: notable.includes('A Solid Plan') ? 0.5 : 1 };
    // 정신력: 액트 보상만으로 먼저 고르고, 더 넣을 만한 정신력 젬(정신력 30당 점수 15 이상)이 있을 때만 장비에서 정신력을 챙긴다
    let S = spirit(P, o, ex);
    P.spGear = gearSpirit(P, S, o);
    if (P.spGear) S = spirit(P, o, { ...ex, gear: P.spGear });
    const U0 = supports(P, P.g),
      E = gear(P, o),
      F = friends(P);
    if (notable.includes('Lead me through Grace...')) for (const s of E) s.mods = s.mods.filter(m => !/Spirit/.test(m[0]));
    const wsub = z => ({ ...z, ...subSup(o.asc, z.g) });
    S.use = S.use.map(wsub);
    S.add = S.add.map(wsub);
    const fr = F.map(wsub);
    const need = [0, 1, 2].map(i => {
      const glv = 20,
        m = Math.max(P.g.r[i], ...S.use.map(z => z.g.r[i]));
      return m ? Math.round((5 + (glv - 3) * 1.7 * 1) * (m / 100) ** 0.9) + 4 : 0;
    });
    // 능력치 노드 배분: 주력 젬·장비 비중대로
    const w = [0, 1, 2].map(i => P.g.r[i] + 0.25 * S.use.reduce((a, z) => a + z.g.r[i], 0) + 0.2 * D.C[o.cls].at[i]);
    const at = {},
      cnt = [0, 0, 0],
      sum = w[0] + w[1] + w[2];
    let c = 0;
    for (const id of T.order)
      if (N.get(id).t === 3) {
        c++;
        let b = 0,
          bd = -1e9;
        w.forEach((x, i) => {
          const d = (x / sum) * c - cnt[i];
          if (d > bd) {
            bd = d;
            b = i;
          }
        });
        cnt[b]++;
        at[id] = b;
      }
    const R = { o, P, T, A, S, U: U0, E, F: fr, at, cnt, aw: w.map(x => x / sum) };
    // 실제 DPS 증가량으로 패시브를 다시 고른다 (관통 과잉·치명 불균형 방지)
    const attrs = () => attrsOf(R);
    const grow = { attrs, U0, E0: E, fk: o.fk };
    GROW.set(R, grow);
    // 불러온 캐릭터는 실제로 찍은 패시브를 쓰므로 추천 경로를 짜지 않는다
    if (o.imN) {
      if (opt.pickSup) R.U = pick5(R, U0);
      return R;
    }
    if (opt.pickSup) {
      R.U = pick5(R, U0);
      const first = { T: R.T, U: R.U, at: R.at, cnt: R.cnt };
      let best = null,
        pv = null;
      const keep = () => {
        const s = opt.objective(R, lineScore);
        if (s === null) return false;
        if (!best || s > best.s) best = { s, T: R.T, U: R.U, at: R.at, cnt: R.cnt };
        return true;
      };
      if (keep())
        for (let i = 0; i < 4; i++) {
          const v = opt.nodeVal(R, lineScore),
            q = pv;
          if (!v) break;
          const m = q && i !== 1 ? st => (v(st) + q(st)) / 2 : v;
          pv = m;
          R.T = tree(P, o, m, i === 3 ? 12 : 4);
          attrs();
          R.U = pick5(R, U0);
          keep();
        }
      if (best) Object.assign(R, { T: best.T, U: best.U, at: best.at, cnt: best.cnt });
      // 핵심 노드: 하나씩 넣어 패시브를 다시 짜 보고, 피해와 생존을 합쳐 실제로 나아질 때만 쓴다
      if (best && pv) {
        const val = () => {
          const s = opt.objective(R, lineScore);
          if (s === null) return -1e9;
          let k = 0;
          for (const i of R.T.order) {
            const n = N.get(i);
            if (n.t === 2) for (const z of n.s) k += lineScore(D.S[z][0], P);
          }
          return s - k;
        };
        const cur = () => ({ T: R.T, at: R.at, cnt: R.cnt, U: R.U }),
          has = new Set(R.T.order.map(i => N.get(i).n));
        let b0 = val(),
          bk = cur(),
          fk = { ...o.fk };
        R.ky = [];
        for (const [name, ok] of KEYT) {
          if (has.has(name) || !ok(P) || (o.surv && name === CI) || (o.keys && o.keys.includes(name))) continue;
          const f2 = { ...fk, [name]: 260 };
          Object.assign(R, bk);
          R.T = tree(P, { ...o, fk: f2 }, pv, 4);
          if (!R.T.order.some(i => N.get(i).n === name)) continue;
          attrs();
          R.U = pick5(R, U0);
          const v = val();
          if (v > b0 + 4) {
            R.ky.push([name, v - b0]);
            b0 = v;
            bk = cur();
            fk = grow.fk = f2;
          }
        }
        Object.assign(R, bk);
      }
    }
    // 역할 칸 보조 스킬을 덧붙인다
    if (!(P.U && P.U.e)) R.F = [...R.F, ...friendsRole(P, R.F).map(wsub)];
    slotCap(R, o);
    refitSup(R);
    return R;
  }
  // 스킬 창(G)의 스킬 칸: 기본 9칸, 전직 노드의 '스킬 슬롯 N개 추가'만큼 늘어난다. 주력 + 보조 스킬 + 정신력 스킬이 넘으면
  // 점수가 낮은 것부터 빼서 R.slotCut에 남긴다(칸을 여는 장비를 낄지는 장비 판단이 비용과 비교해 정한다)
  function slotCap(R, o) {
    const an = AN[o.asc];
    let n = 9;
    for (const i of R.A.order) for (const s of (an && an.get(i)?.s) || []) {
      const m = (D.S[s]?.[0] || '').match(/^Grants (\d+) additional Skill Slots?$/);
      if (m) n += +m[1];
    }
    R.slots = n;
    const L = [...R.F.map(z => ({ z, k: 'F', v: z.v || 0 })), ...R.S.use.filter(z => !z.main).map(z => ({ z, k: 'S', v: z.v || 0 }))];
    const room = n - 1;
    R.slotCut = [];
    if (L.length <= room) return;
    const cut = new Set(L.sort((a, b) => b.v - a.v).slice(room).map(q => q.z));
    for (const q of L) if (cut.has(q.z)) R.slotCut.push({ g: q.z.g, k: q.k, v: q.v, c: q.z.c || 0 });
    R.F = R.F.filter(z => !cut.has(z));
    const sp = R.S.use.filter(z => cut.has(z)).reduce((a, z) => a + (z.c || 0), 0);
    R.S.use = R.S.use.filter(z => !cut.has(z));
    if (sp) { R.S.spent -= sp; R.S.left += sp; }
  }
  const DO = new WeakSet([D.G, D.P, D.U].flat());
  // 만든 결과의 기록. 먼저 캐릭터(직업·전직·주력 스킬)로 묶고, 그 안에 레벨과 나머지 조건(성향, 무기, 생존 방식 등)별로 남긴다
  // 같은 조건으로 다시 부르면 남긴 결과를 복사해 준다. 95레벨 결과(GOAL)는 다른 레벨의 바탕이 되므로 자리가 모자라도 나중에 지운다
  // 칸: { lv, R: 결과, z: 저장된 모양(아직 안 푼 것) }
  const MADE = new Map(),
    FAST = new Map(), // 여러 전직을 훑을 때 쓰는 빠른 빌드. 기록에는 남기지 않는다
    KEEP = { chars: 10, each: 12, fast: 24 };
  const charOf = o => [o.cls, o.asc, o.main].join('|');
  const room = o => (o.fast ? FAST : MADE.get(charOf(o)));
  function put(c, k, v, fast) {
    if (fast) {
      FAST.set(k, v);
      if (FAST.size > KEEP.fast) FAST.delete(FAST.keys().next().value);
      return;
    }
    const M = MADE.get(c) || new Map();
    MADE.delete(c);
    MADE.set(c, M);
    M.delete(k);
    M.set(k, v);
    while (M.size > KEEP.each) M.delete(([...M].find(([q, z]) => z.lv !== GOAL && q !== k) || [...M][0])[0]);
    while (MADE.size > KEEP.chars) {
      const old = MADE.keys().next().value;
      MADE.delete(old);
      API.onDrop?.(old);
    }
  }
  const cp = v => {
    if (!v || typeof v !== 'object' || DO.has(v)) return v;
    if (Array.isArray(v)) {
      const a = v.map(cp);
      if (v.swap) a.swap = cp(v.swap);
      return a;
    }
    const pt = Object.getPrototypeOf(v);
    if (pt !== Object.prototype) return v;
    const o = {};
    for (const k in v) o[k] = cp(v[k]);
    return o;
  };
  const cpR = R => {
    const q = { ...R, P: { ...R.P }, o: { ...R.o } };
    for (const k of ['T', 'A', 'S', 'U', 'E', 'F', 'at', 'cnt']) q[k] = cp(R[k]);
    return q;
  };
  // 화력은 균형보다 DPS가, 생존은 균형보다 버티는 힘이 나아야 한다. 아니면 한쪽에 더 힘을 실어 다시 짠다
  function styled(o) {
    const i = o.style === 'off' ? 0 : 1,
      w = i ? 1.08 : 1.03,
      g = s => {
        const r = generate({ ...o, style: s }),
          v = opt.rate(r);
        return v ? { r, v: v[i] } : null;
      },
      a = g(o.style),
      b = a && g('bal');
    if (!a || !b) return a ? a.r : generate(o);
    let z = a;
    if (a.v < b.v * w) {
      const c = g(o.style + '2');
      if (c && c.v > z.v) z = c;
      if (b.v > z.v) z = b;
    }
    const P = z.r.P;
    if (z !== a) {
      P.offW = a.r.P.offW;
      P.defW = a.r.P.defW;
      P.svW = a.r.P.svW;
      P.wr = a.r.P.wr;
      P.wa = a.r.P.wa;
      P._c.clear();
    }
    z.r.o = { ...z.r.o, style: o.style };
    return z.r;
  }
  // 생존 방식을 정한다: 직업 기본 / 보호막 혼합 / 카오스 면역으로 각각 빌드를 만들어, 화력과 생존력을 같은 비중(offW, svW)으로 재서 가장 나은 것을 쓴다
  // 가정한 방식대로 안 만들어진 후보(레벨이 낮아 핵심 노드를 못 찍는 경우)는 뺀다
  const MODES = ['base', 'mix', 'es', 'ci'];
  // 첫 나무를 짤 때 생존 비중을 바꿔 보는 배율 (1은 원래 비중). 나무는 한 길로만 뻗어 나가고 나중에 다시 짜도 거의 못 이기므로,
  // 출발점 하나로는 더 좋은 빌드를 놓친다. 일곱 개를 재서 가장 이득이 큰 셋을 골랐다 (35개 빌드, 2027-01-02)
  const TILT = [1, 0.8, 1.25];
  // 방식 하나로 만들어 본다. 출발점마다 짜서 점수가 가장 높은 것을 쓴다. 가정한 방식대로 안 만들어지면 null
  function attempt(o, mode, tilts = TILT) {
    o = goal(o);
    const seen = new Set();
    let top = null;
    for (const tilt of tilts) {
      const r = generate({ ...o, style: 'bal', surv: mode, tilt });
      // 나무를 다 짰으니 원래 비중으로 되돌린다. 점수는 모든 출발점을 같은 비중으로 잰다
      r.P.svW = weigh('bal').svW;
      r.P._c.clear();
      delete r.o.tilt;
      if (r.T.order.some(i => N.get(i).n === CI) !== (mode === 'ci')) continue;
      const k = JSON.stringify([r.T.order, r.U.main.map(z => z.s.n), r.F.map(z => z.g.n)]);
      if (seen.has(k)) continue; // 같은 출발점
      seen.add(k);
      settle(dress(r), true);
      const w = worth(r);
      if (w && (!top || w.s > top.w.s)) top = { w, r };
    }
    if (!top) return null;
    const { w, r } = top;
    return { mode, dps: w.v[0], surv: w.v[1], score: w.s, x: [Math.log(w.v[0]), ...w.v[2], w.rs], show: { dps: w.v[3], life: r.at3.life, es: r.at3.es }, r }; // x: 점수표 항목 (points), show: 화면에 보여 줄 값
  }
  const bestOf = L => L.reduce((a, b) => (!a || b.score > a.score ? b : a), null);
  // 쓸 방식: 사용자가 고른 것(o.want), 없거나 이 빌드에서 못 만들면 점수가 가장 높은 것
  const pickOf = (o, tries) => (o.want && tries.find(t => t.mode === o.want)) || bestOf(tries);
  // mode 쓴 방식, best 추천 방식, tries 네 방식의 점수
  const svRow = (o, tries) => ({ mode: pickOf(o, tries).mode, best: bestOf(tries).mode, tries: tries.map(({ r, ...t }) => t) });
  function survive(o) {
    const tries = MODES.map(m => attempt(o, m)).filter(Boolean),
      z = pickOf(o, tries);
    return z && { r: z.r, sv: svRow(o, tries) };
  }
  // 희귀 장비 옵션을 고른다 (gear-fill.js). 기본 틀(gear)은 베이스와 고유 후보를 정하는 데만 쓴다
  const NEAR = new WeakMap();
  function dress(r) {
    if (!opt.fill || r.gl9) return r;
    const fu = r.fu || {}; // 먼저 끼운 고유 (adapt). 나머지 희귀와 고유를 여기에 맞춘다
    const f = opt.fill(r, r.fu ? { uni: fu } : {});
    r.E = f.E;
    r.gl9 = f.log;
    // 고유와 보조 세트 무기도 같은 점수로 정한다. 화면의 고유 목록(s.uni)에 없으면 넣는다
    if (opt.uniques) {
      // 고유 500개를 다 재는 것은 처음 한 번만. 다시 고를 때는 그때 희귀보다 크게 나쁘지 않았던 것만 잰다
      const among = NEAR.get(r),
        q = opt.uniques(r, { ...(among ? { among } : {}), ...(r.fu ? { uni: fu } : {}) }),
        row = (u, x) => ({ u, tier: 1, pct: 0, n: 0, sc: 0, F: effects(u), hit: [], bad: 0, ...x });
      if (!among) NEAR.set(r, new Set(q.rows.filter(z => z.d > -0.05 && !z.risk.length).map(z => z.u)));
      for (const id in q.uni) {
        const s = r.E.find(z => z.id === id);
        if (!s.uni.some(z => z.u === q.uni[id])) s.uni = [row(q.uni[id]), ...s.uni];
      }
      r.uq = { uni: q.uni, swap: q.swap.map(({ u, skill, why }) => ({ u, skill, why })), un: Object.fromEntries(Object.entries(q.uni).map(([id, u]) => [id, q.rows.find(z => z.u === u)?.unread]).filter(z => z[1]?.length)) }; // un: 낀 고유에서 계산이 못 읽은 문구
      r.E.swap = { ...r.E.swap, uni: [...q.swap.map(z => row(z.u, { swap: 1, auto: 1, why: z.why })), ...r.E.swap.uni.filter(z => !q.swap.some(y => y.u === z.u))] };
    }
    // 장비가 만드는 조건이 달라졌으니 보조 스킬의 보조젬을 다시 맞춘다
    refitSup(r);
    return r;
  }
  // 다듬기: 지금 빌드에서 값이 가장 낮은 끝가지 몇 개를 걷어 내고, 걷어 낸 상태에서 값이 큰 쪽에 다시 찍는다. 목적 점수가 오를 때만 받아들인다
  // 나무를 짤 때는 노드 값을 따로따로 더하므로, 관통이 넘치는 것처럼 같이 찍으면 값이 사라지는 조합은 여기서 걸러진다
  const POLISH = 24;
  function polish(r) {
    const G = GROW.get(r);
    if (!G || !opt.nodeVal || r.o.imN) return r;
    const P = r.P, start = r.T.start, o1 = { boss: 1, q: 0.75, uni: r.uq?.uni || false }, ob = () => opt.objective(r, lineScore, o1) ?? -1e9;
    let cur = ob(), k = 4, tabu = new Set();
    for (let i = 0; i < POLISH && k > 0; i++) {
      const v = opt.nodeVal(r, lineScore, o1);
      if (!v) break;
      const T = new Set(r.T.order), deg = x => N.get(x).a.filter(z => T.has(z) || z === start).length;
      const val = x => { const n = N.get(x); return n.t === 2 ? 1e3 : n.t === 4 ? 14 : n.t === 3 ? 1.2 : v(n._s || n.s); };
      const old = { T: r.T, at: r.at, cnt: r.cnt }, gone = [];
      for (let c = 0; c < k; c++) {
        let w = null, wr = 1e9;
        for (const x of T) {
          if (deg(x) > 1 || tabu.has(x)) continue;
          // 값이 낮은 끝에서부터 갈림길까지 가운데 평균이 가장 낮은 만큼만 자른다
          const br = [];
          let sum = 0;
          for (let y = x; y !== undefined && y !== start && N.get(y).a.filter(z => (T.has(z) || z === start) && !br.includes(z)).length <= 1 && br.length < 8; ) {
            br.push(y);
            sum += val(y);
            if (sum / br.length < wr) { wr = sum / br.length; w = br.slice(); }
            y = N.get(y).a.find(z => T.has(z) && !br.includes(z));
          }
        }
        if (!w) break;
        gone.push(w[0]);
        for (const x of w) T.delete(x);
      }
      if (!gone.length) break;
      r.T = { ...old.T, order: old.T.order.filter(x => T.has(x)) };
      G.attrs();
      const v2 = opt.nodeVal(r, lineScore, o1);
      T.val = old.T.val;
      r.T = tree(P, { ...r.o, fk: G.fk }, v2 || v, 0, T);
      G.attrs();
      const s = ob();
      if (s > cur + 0.2) { cur = s; tabu = new Set(); }
      else { Object.assign(r, old); if (k > 1) k >>= 1; else if (tabu.size < 5) tabu.add(gone[0]); else break; }
    }
    return r;
  }
  // 실제 장비를 낀 상태에서 패시브를 다시 고르고, 바뀐 패시브에 맞춰 장비를 다시 맞춘다. 화력·생존 점수가 오를 때만 받아들이고, 더 안 오르면 멈춘다
  // 화력·생존력에 모자란 저항까지 더한 점수. 방식 비교와 다시 고르기가 같이 쓴다
  const worth = r => {
    const P = r.P, v = opt.rate(r, r.uq?.uni);
    if (!v || !(v[0] > 0) || !(v[1] > 0)) return null;
    const rs = opt.resist ? opt.resist(r, r.E, r.uq?.uni).pts : 0;
    return { v, rs, s: P.offW * Math.log(v[0]) + P.svW * Math.log(v[1]) + rs };
  };
  // 내다보기: 가지를 통째로 떼어 멀리 있는 무리로 건너가는 수를 여러 번 이어 둔다. 다듬기(polish)는 끝가지를 조금씩만 바꾸므로 이런 길을 못 찾는다
  // 바둑처럼 좋은 형세를 width개씩 들고 depth수 앞까지 둬 본다. 중간에 손해인 수도 두어 보되, 마지막에 화력·생존 점수(worth)가 실제로 오른 것만 받아들인다
  // 한 수마다 Blood(poe_move)가 값의 합으로 후보 top개를 추리고, 그 나무를 실제 점수로 다시 잰다
  // soft: 계산이 못 읽는 문구에 매긴 어림 점수의 비중. 크게 잡으면 실제 화력·생존을 버리고 어림 점수를 좇는다 (자체 규칙)
  // wait: 이만큼 더 둬도 나아지지 않으면 멈춘다. 빌드 9개에서 1수 앞 +0.020, 6수(폭 4) +0.057, 12수(폭 8) +0.075 (2027-01-02)
  const LOOK = { width: 8, depth: 12, top: 24, soft: 0.3, wait: 6 };
  function lookAhead(r, K9 = LOOK) {
    const G = GROW.get(r);
    if (!G || !opt.nodeVal || r.o.imN) return r;
    const P = r.P, o1 = { boss: 1, q: 0.75, uni: r.uq?.uni || false }, T0 = r.T, soft = opt.softOf(r, lineScore);
    const at = T => { r.T = T; G.attrs(); };
    const rate = () => { const w = worth(r)?.s ?? -1e6; return { w, s: 460 * w + K9.soft * r.T.order.reduce((a, i) => a + soft(i), 0) }; };
    const key = T => T.order.slice().sort((a, b) => a - b).join();
    const first = { T: T0, ...rate() }, seen = new Set([key(T0)]);
    let top = first, now = [first], evals = 0;
    for (let d = 1; d <= K9.depth && now.length && d - (top.d || 0) <= K9.wait; d++) {
      const next = [];
      for (const z of now) {
        at(z.T);
        const v = opt.nodeVal(r, lineScore, o1);
        if (!v) continue;
        const { val } = tree(P, { ...r.o, fk: G.fk }, v, 0);
        for (const order of moveTree(val, T0.start, T0.pts, z.T.order, K9.top)) {
          const T = { ...T0, order, val }, k = key(T);
          if (seen.has(k)) continue;
          seen.add(k);
          at(T);
          evals++;
          next.push({ T, d, ...rate() });
        }
      }
      now = next.sort((a, b) => b.s - a.s).slice(0, K9.width);
      for (const z of now) if (z.w > first.w + 1e-4 && z.s > top.s) top = z;
    }
    at(top.T);
    r.la9 = { gain: +(top.w - first.w).toFixed(3), depth: top.d || 0, evals, moved: top.T.order.filter(x => !T0.order.includes(x)).length };
    return r;
  }
  // 끝가지에 남은 값 없는 노드(1점 미만)만 걷어 내고 그 점수를 값이 있는 쪽에 찍는다. 화력·생존 점수가 낮아지면 되돌린다
  // polish는 통째로 받아들이거나 되돌리므로, 되돌려질 때 값 없는 노드까지 같이 돌아온다
  function trim(r) {
    const G = GROW.get(r);
    if (!G || !opt.nodeVal || r.o.imN) return r;
    const P = r.P, start = r.T.start, v = opt.nodeVal(r, lineScore, { boss: 1, q: 0.75, uni: r.uq?.uni || false });
    if (!v) return r;
    const T = new Set(r.T.order), old = { T: r.T, at: r.at, cnt: r.cnt }, s0 = worth(r)?.s ?? -1e9;
    const dead = () => [...T].find(x => { const n = N.get(x); return n.t < 2 && n.a.filter(z => T.has(z) || z === start).length < 2 && v(n._s || n.s) < 1; });
    for (let x; (x = dead()) !== undefined; ) T.delete(x);
    if (T.size === r.T.order.length) return r;
    T.val = r.T.val;
    r.T = { ...old.T, order: old.T.order.filter(x => T.has(x)) };
    r.T = tree(P, { ...r.o, fk: G.fk }, v, 0, T);
    G.attrs();
    if ((worth(r)?.s ?? -1e9) < s0 - 1e-6) Object.assign(r, old);
    return r;
  }
  const SETTLE = 4;
  // quick: 통째로 다시 짜는 단계 없이 다듬기만 한다 (여러 후보를 비교할 때)
  function settle(r, quick) {
    const G = GROW.get(r);
    if (!G || !r.gl9 || !opt.rate || r.o.imN) return r;
    const P = r.P, KEYS = ['T', 'U', 'at', 'cnt', 'E', 'gl9', 'uq', 'F', 'S'];
    const score = () => worth(r)?.s ?? -1e9;
    const save = () => Object.fromEntries(KEYS.map(k => [k, r[k]])), load = z => { for (const k of KEYS) if (z[k] === undefined) delete r[k]; else r[k] = z[k]; };
    let top = { s: score(), z: save() }, pv = null;
    r.st9 = [+top.s.toFixed(4)];
    for (let i = 0; i < (quick ? 0 : SETTLE); i++) {
      const v = opt.nodeVal(r, lineScore, { boss: 1, q: 0.75, uni: r.uq?.uni || false });
      if (!v) break;
      const q = pv, m = q ? st => (v(st) + q(st)) / 2 : v;
      pv = m;
      r.T = tree(P, { ...r.o, fk: G.fk }, m, 12);
      G.attrs();
      r.U = pick5(r, G.U0);
      r.E = G.E0;
      delete r.gl9;
      delete r.uq;
      dress(r);
      const s = score();
      r.st9.push(+s.toFixed(4));
      if (s > top.s + 1e-4) top = { s, z: save() };
      else if (q) break;
    }
    load(top.z);
    polish(r);
    const keep = { s: score(), z: save() };
    r.E = G.E0;
    delete r.gl9;
    delete r.uq;
    dress(r);
    const s1 = score();
    if (!(s1 > keep.s)) load(keep.z);
    if (Math.max(s1, keep.s) < top.s) load(top.z);
    const z1 = { s: score(), z: save() };
    polish(r); // 장비가 바뀌어 값이 없어진 끝가지를 한 번 더 정리한다
    if (score() < z1.s - 1e-3) load(z1.z);
    trim(r);
    r.st9.push(+score().toFixed(4));
    refitSup(r); // 마지막으로 시험한 장비에 맞춰진 보조젬을 되돌린다
    return r;
  }
  // 고유에 맞춰 다시 짜기: 희귀에 맞춰 완성한 빌드에 끼워만 보면 늘 희귀가 이긴다.
  // 그래서 가능성이 큰 고유를 먼저 끼운 상태에서 나머지 장비, 보조젬, 패시브를 다시 맞춘 뒤 점수를 견준다. 오를 때만 받아들이고, 받아들이면 그 상태에서 이어서 찾는다
  const ADAPT = { tries: [5, 3], near: -0.3, lost: 0.12 }; // tries: 차례마다 시험할 고유 수
  function adapt(r) {
    const G = GROW.get(r);
    if (!G || !r.uq || !opt.uniques || r.o.imN) return r;
    const KEYS = ['T', 'U', 'at', 'cnt', 'E', 'gl9', 'uq', 'F', 'S', 'fu'];
    const score = () => worth(r)?.s ?? -1e9;
    const save = () => Object.fromEntries(KEYS.map(k => [k, r[k]])), load = z => { for (const k of KEYS) if (z[k] === undefined) delete r[k]; else r[k] = z[k]; };
    // 완성된 패시브를 그대로 두고 나머지 장비를 고유에 맞춰 다시 채운 뒤, 패시브를 다듬는다. 처음부터 다시 짜면 여러 번 다듬은 원래 빌드보다 불리해서 비교가 안 된다
    const again = fu => {
      r.fu = fu;
      r.E = G.E0;
      delete r.gl9;
      delete r.uq;
      dress(r);
      const a = { s: score(), z: save() };
      if (a.s < top.s - ADAPT.lost) return a.s; // 패시브를 다듬어 뒤집을 수 없을 만큼 낮으면 여기서 그친다
      polish(r);
      const s = score();
      if (s >= a.s) return s;
      load(a.z);
      return a.s;
    };
    const from = score(), seen = new Set(), log = [];
    let top = { s: from, z: save() };
    const near = () => opt.uniques(r, { max: 0, uni: { ...r.uq.uni } }).rows.filter(z => !z.risk.length && z.d > ADAPT.near && !seen.has(z.u));
    // 지금 낀 고유에 맞춰 나머지를 다시 맞추는 것부터, 그다음 이득이 큰 차례로
    const start = { ...r.uq.uni };
    if (Object.keys(start).length) {
      const s = again(start);
      if (s > top.s + 1e-3) top = { s, z: save() };
      load(top.z);
    }
    // 차례마다 가능성이 큰 고유를 모두 재 본 뒤 가장 좋은 것 하나를 낀다. 좋아지는 대로 끼면 이득이 거의 없는 고유가 부위를 먼저 차지한다
    for (const tries of ADAPT.tries) {
      let best = null;
      for (const z of near().slice(0, tries)) {
        const s = again({ ...r.uq.uni, [z.s.id]: z.u }),
          up = s > top.s + 1e-3;
        log.push([z.u.n, +z.d.toFixed(3), +(s - top.s).toFixed(3)]);
        if (!up) seen.add(z.u);
        else if (!best || s > best.s) best = { s, z: save() };
        load(top.z);
      }
      if (!best) break;
      top = best;
      load(top.z);
    }
    trim(r);
    refitSup(r);
    delete r.fu;
    r.ad9 = { from, to: score(), log };
    return r;
  }
  // 만든 결과를 내보내기 전 정리. 계산 중에 붙인 방어 수치(함수가 들어 있어 저장할 수 없다)는 떼고, 쓰는 쪽이 다시 계산한다
  function done(r, o) {
    r.o = { ...r.o, style: o.style };
    delete r.at3;
    delete r.dex;
    return r;
  }
  // o.fast: 생존 방식을 비교하지 않고 한 번만 만든다. 화면에 먼저 보여 주거나 여러 개를 훑을 때
  function build(o) {
    if (o.imN || !opt.rate) return generate(o);
    if (o.fast) return done(dress(generate(o.want ? { ...o, surv: o.want } : o)), o);
    const g = goal(o);
    if (g !== o) return make(g), done(toLevel(make(g), o), o);
    const z = o.surv ? null : survive(o),
      q = z ? { ...o, surv: z.sv.mode } : o,
      r = /^(off|def)$/.test(o.style) ? styled(q) : z ? z.r : generate(q);
    if (z) r.sv = z.sv;
    return done(refine(dress(r)), o);
  }
  // 나눠서 계산할 때의 마무리: attempt로 만든 것 가운데 뽑힌 r을 다듬어 결과로 남긴다. tries는 네 방식의 점수 (make와 같은 결과)
  function finish(o, r, tries) {
    const g = goal(o),
      top = kept(keyOf(g), g, () => {
        const sv = svRow(g, tries);
        if (/^(off|def)$/.test(g.style)) r = dress(styled({ ...g, surv: sv.mode }));
        r.sv = sv;
        return done(refine(r), g);
      });
    return g === o ? top : make(o);
  }
  // 뽑힌 빌드만 끝까지 다듬는다
  function refine(r) {
    adapt(settle(r));
    refitSup(lookAhead(r));
    return r;
  }
  // 추천 패시브는 늘 95레벨(꾸준히 하는 유저가 보통 닿는 레벨)에서 가장 좋은 나무를 목표로 삼는다. 레벨마다 따로 짜면 90에서 95로 갈 때 평균 32개를 되돌려야 했다
  // 가이드 구간(qp)과 불러온 캐릭터(imN)는 그 레벨 그대로 만든다
  const GOAL = 95;
  const goal = o => (o.qp || o.imN || o.lv === GOAL ? o : { ...o, lv: GOAL });
  // 95레벨 나무 r(기록에서 꺼낸 복사본)을 목표 레벨에 맞춘다. 낮으면 그 나무 안에서만 골라 찍고(장비와 젬은 그 레벨에 맞게 다시), 높으면 남는 점수를 더 찍는다
  function toLevel(r, o) {
    if (r.o.lv === o.lv) return r;
    const sv = r.sv;
    if (o.lv > r.o.lv) {
      // 95레벨에서 기억해 둔 중간 계산값을 비운다
      r.P = { ...r.P, _c: new Map() };
      delete r.P._m;
      delete r.P._sv;
      const v = opt.nodeVal(r, lineScore, { boss: 1, q: 0.75, uni: r.uq?.uni || false });
      r.o = { ...r.o, lv: o.lv };
      if (!v) return r;
      r.T = tree(r.P, r.o, v, 0, Object.assign(new Set(r.T.order), { val: r.T.val }));
      attrsOf(r);
      refitSup(r);
      return r;
    }
    const q = { ...o, surv: sv?.mode ?? o.surv, within: new Set(r.T.order) };
    const mk = q => refine(dress(/^(off|def)$/.test(o.style) ? styled(q) : generate(q)));
    let z = mk(q);
    // 레벨이 낮아 카오스 면역 노드까지 못 가면 보호막형으로 만든다
    if (q.surv === 'ci' && !z.T.order.some(i => N.get(i).n === CI)) z = mk({ ...q, surv: 'es' });
    z.o = { ...z.o };
    delete z.o.within;
    if (sv) z.sv = sv;
    return z;
  }
  const keyOf = o =>
    JSON.stringify([
      o.cls,
      o.asc,
      o.main,
      o.lv,
      o.qp || 0,
      o.style,
      o.weapon,
      o.du,
      o.uni,
      o.uni === 2 ? o.uw : 0,
      o.boost,
      o.im,
      o.imN,
      o.surv,
      o.want || '',
      API.sw3,
      o.fast ? 1 : 0
    ]);
  const make = o => kept(keyOf(o), o, () => build(o));
  const has = o => !!room(o)?.has(keyOf(o));
  const forget = () => (MADE.clear(), FAST.clear());
  // 기록에 있으면 복사해 주고, 없으면 f로 만들어 남긴다
  function kept(k, o, f) {
    const hit = open(room(o)?.get(k));
    if (hit) {
      put(charOf(o), k, hit, o.fast);
      label(o);
      return cpR({ ...hit.R, o: { ...o, keys: hit.R.o.keys, surv: hit.R.o.surv, fk: hit.R.o.fk } });
    }
    const R = f();
    put(charOf(o), k, { lv: o.lv, R: cpR(R) }, o.fast);
    if (!o.fast) API.onMade?.(charOf(o));
    return R;
  }
  // 계산 결과를 저장할 수 있는 모양으로 바꾼다. 자료(D)의 객체는 번호로 적고, 함수가 섞여 있으면 저장하지 않는다. X: 따로 번호를 붙일 객체
  let IDX = null;
  const pack = (v, X) => {
    if (!IDX) {
      IDX = new Map();
      for (const k of ['G', 'P', 'U']) D[k].forEach((x, i) => IDX.set(x, [k, i]));
      for (const [i, n] of N) IDX.set(n, ['N', i]);
    }
    if (v === undefined) return { $: 'u' };
    if (typeof v === 'number' && !Number.isFinite(v)) return { $: 'n', v: String(v) };
    if (typeof v === 'function') throw new Error('pack: function');
    if (!v || typeof v !== 'object') return v;
    const q = X?.get(v) || IDX.get(v);
    if (q) return { $: q[0], v: q[1] };
    const f = z => pack(z, X);
    if (v instanceof Map) return { $: 'M', v: [...v].map(([a, b]) => [f(a), f(b)]) };
    if (v instanceof Set) return { $: 'S', v: [...v].map(f) };
    if (Array.isArray(v)) return v.swap ? { $: 'A', v: v.map(f), w: f(v.swap) } : v.map(f);
    if (Object.getPrototypeOf(v) !== Object.prototype || '$' in v) throw new Error('pack: object');
    return Object.fromEntries(Object.entries(v).map(([k, z]) => [k, f(z)]));
  };
  const unpack = (v, X) => {
    if (!v || typeof v !== 'object') return v;
    const f = z => unpack(z, X);
    if (Array.isArray(v)) return v.map(f);
    if (!v.$) return Object.fromEntries(Object.entries(v).map(([k, z]) => [k, f(z)]));
    if (v.$ === 'u') return undefined;
    if (v.$ === 'n') return Number(v.v);
    if (v.$ === 'N') return N.get(v.v);
    if (v.$ === 'M') return new Map(v.v.map(([a, b]) => [f(a), f(b)]));
    if (v.$ === 'S') return new Set(v.v.map(f));
    if (v.$ === 'A') return Object.assign(v.v.map(f), { swap: f(v.w) });
    const o = D[v.$]?.[v.v] || X?.(v.$, v.v);
    if (!o) throw new Error('unpack: ' + v.$);
    return o;
  };
  // 기록을 저장용 모양으로 꺼내고 넣는다. 전직 선택 함수는 고른 값을 표로 바꿔 적는다
  // which: 조건이면 그 결과와 바탕이 된 95레벨 결과, 글자면 그 캐릭터의 모든 기록, 없으면 전부
  const madeOut = which => {
    const one = which && typeof which === 'object',
      L = one
        ? [...new Set([goal(which), which])].map(o => [charOf(o), keyOf(o), room(o)?.get(keyOf(o))]).filter(x => x[2])
        : [...MADE].filter(([c]) => !which || c === which).flatMap(([c, M]) => [...M].map(([k, v]) => [c, k, v]));
    return L.flatMap(([c, k, v]) => {
      if (v.z) return [[k, v.z]];
      try {
        const R = v.R,
          P = { ...R.P },
          A = { ...R.A },
          ids = [...AN[R.o.asc].keys()],
          val = [...N.keys()].map(i => R.T.val.get(i));
        for (const x of ['_c', '_m', '_sv']) delete P[x];
        delete A.note;
        delete A.pick;
        return [[k, { c, lv: v.lv, fast: R.o.fast ? 1 : 0, R: pack({ ...R, P, A, T: { ...R.T, val } }), ap: pack(ids.map(i => [i, R.A.pick(i), R.A.note(i)])) }]];
      } catch (e) {
        return [];
      }
    });
  };
  const madeIn = L => {
    for (const [k, z] of L) if (!(z.fast ? FAST : MADE.get(z.c))?.has(k)) put(z.c, k, { lv: z.lv, z }, z.fast);
  };
  // 저장된 모양으로 넣어 둔 칸은 처음 쓸 때 푼다
  function open(v) {
    if (!v?.z) return v;
    try {
      const R = unpack(v.z.R),
        ap = new Map(unpack(v.z.ap).map(([i, a, b]) => [i, [a, b]]));
      R.P._c = new Map();
      R.A.pick = i => ap.get(i)[0];
      R.A.note = i => ap.get(i)?.[1];
      R.T.val = new Map([...N.keys()].map((i, j) => [i, R.T.val[j]]));
      return { lv: v.lv, R };
    } catch (e) {
      console.warn(e);
    }
  }
  // 전직·장비가 주는 스킬의 한국어 이름. 모르는 스킬이면 빈 글자
  let GSK = null;
  const gsk = n => {
    if (!GSK) {
      GSK = new Map([['Enduring Legacy', '오래 남는 유산']]);
      for (const [a, b] of D.S) {
        const m = a.match(/^Grants Skill: (?:Level \(?[\d-]+\)? )?(.+)$/);
        if (m && !GSK.has(m[1])) GSK.set(m[1], b.replace(/^스킬 부여: (?:레벨 \(?[\d-]+\)? |\(?[\d-]+\)?레벨 )?/, ''));
      }
      for (const k in D.GS) if (!GSK.has(k)) GSK.set(k, D.GS[k].k || k);
    }
    return GSK.get(n) || '';
  };
  const API = {
    make,
    kept,
    drain,
    treeG,
    pack,
    unpack,
    madeOut,
    has,
    keyOf,
    forget,
    attempt,
    finish,
    bestOf,
    pickOf,
    points,
    SCORE,
    MODES,
    TILT,
    GOAL,
    goal,
    lookAhead,
    LOOK,
    wasm,
    madeIn,
    sw3: false,
    WMN,
    wmOf,
    ascHide,
    granted: (E0, uni, J) => granted(D, E0, uni, J),
    gsk,
    KEYT,
    FRIEND,
    SPI: sp,
    subSup,
    subSupOf,
    canUse,
    teamConds,
    reach,
    lineMet,
    metLines,
    tree,
    usage,
    pctOf,
    extra,
    effects,
    COND,
    BOOST,
    MINN,
    PRAC,
    opt,
    GATES,
    fits,
    supScore,
    N,
    AN,
    HOME,
    isMain,
    label,
    hands,
    weaponsFor,
    needW,
    generate,
    supports,
    profile,
    gear,
    W,
    D,
    lineScore,
    dress,
    settle,
    polish,
    stats,
    M
  };
  return API;
}
if (typeof module !== 'undefined') module.exports = makeEngine;
