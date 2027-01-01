// 장비 세팅 판단 (엔진 일부. 기제 뷰어 시뮬레이션 탭과 시뮬레이션 도구가 같이 쓴다)
// Gear planning: defence-aware rare gear plus unique judgement by skill synergy and simulated results.
//
// 1. 방어 방식 판단: 직업 방어 성향, 찍은 패시브의 보호막·생명력 문구, 장비 베이스로 에너지 보호막/생명력/혼합을 정한다
// 2. 희귀 장비 고치기: 보호막 빌드면 생명력 옵션을 보호막(방어구·목걸이)이나 마나(반지·허리띠)로 바꾼다 (affix.json 단계값)
// 3. 고유 판단: 칸별 고유 후보마다 시너지(조건 주고받기, 스킬 이름, 스킬 태그, 방어 방식)를 보고,
//    같은 맵·같은 무작위 값으로 시뮬레이션해서 클리어 시간과 받은 피해가 실제로 나아질 때만 착용한다
(function (root) {
  // 아이템 레벨: 엔드게임은 82, 레벨업 구간은 그 레벨(지역 레벨)까지만 옵션 단계를 쓴다
  let ILVL = 82;
  const setIlvl = lv => (ILVL = Math.max(1, Math.min(82, lv || 82)));

  // 조건 이름을 한 가지 표기로 맞춘다: enemy:Shocked, ShockedRecently, shock → shock
  const CANON = { shocked: 'shock', ignited: 'ignite', chilled: 'chill', frozen: 'freeze', poisoned: 'poison', bleeding: 'bleed', electrocuted: 'electrocute', cursed: 'curse', critrecently: 'crit', crit: 'crit', killedrecently: 'kill', killed: 'kill', stunned: 'stun', dazed: 'daze', blinded: 'blind', intimidated: 'intimidate', hindered: 'hinder', maimed: 'maim', exposed: 'exposure' };
  function canon(t) {
    let s = String(t).toLowerCase().replace(/^enemy:/, '').replace(/^x:/, '');
    s = s.replace(/(applied|inflicted)?recently$/, '').replace(/^inf_/, 'infusion_');
    return CANON[s] || s;
  }
  const KO = { shock: '감전', ignite: '점화', chill: '냉각', freeze: '동결', poison: '중독', bleed: '출혈', electrocute: '감전사', curse: '저주', crit: '치명타', kill: '처치', stun: '기절', daze: '혼미', blind: '실명', exposure: '노출', ail: '상태 이상', rage: '격노', boss: '보스', infusion_cold: '냉기 주입', infusion_fire: '화염 주입', infusion_lightning: '번개 주입' };
  const koCond = c => KO[c] || c;

  // affix.json에서 칸 태그로 나올 수 있는 가장 높은 단계를 찾는다
  function tierOf(A, group, tags) {
    const g = A.G.find(z => z[0] === group);
    if (!g) return null;
    let best = null;
    for (const [lv, lines, wi] of g[2]) {
      if (lv > ILVL) continue;
      const W = A.W[wi] || [];
      let w = 0;
      for (const [t, v] of W) if (tags.includes(t) || t === 'default') { w = v; break; }
      if (w > 0 && (!best || lv >= best.lv)) best = { lv, lines };
    }
    if (!best) return null;
    // 범위의 가운데 값으로 쓴다: +(91-96) → +94
    return best.lines.map(l => l.replace(/\((\d+)-(\d+)\)/g, (_, a, b) => String(Math.round((+a + +b) / 2))));
  }

  function defenseType(D, E, r) {
    const def = (r.P && r.P.def) || [];
    let es = def.includes('es') ? 3 : 0, life = def.length && !def.includes('es') ? 2 : 0;
    const why = [`직업 방어 성향: ${def.join('+') || '없음'}`];
    let nEs = 0, nLife = 0;
    for (const id of r.T.order) {
      const n = E.N.get(id);
      for (const si of (n && n.s) || []) {
        const t = (D.S[si] || [''])[0];
        if (/Energy Shield/.test(t)) nEs++;
        if (/maximum Life|Life Regeneration|Life Recovery/.test(t)) nLife++;
      }
    }
    es += nEs * 0.5;
    life += nLife * 0.5;
    why.push(`찍은 패시브: 보호막 문구 ${nEs}개, 생명력 문구 ${nLife}개`);
    const esBases = (r.E || []).filter(e => /Energy Shield/.test(e.key || '')).length;
    es += esBases * 0.5;
    why.push(`보호막 베이스 장비 ${esBases}칸`);
    // 직업 방어 성향에 보호막이 있으면 찍은 패시브와 상관없이 보호막을 먼저 챙긴다 (마법사 계열은 생명력보다 보호막)
    // 방어 방식은 직업 방어 성향으로 정한다. 보호막 성향 직업만 보호막 빌드, 나머지는 생명력 빌드
    // (찍힌 패시브와 장비 베이스는 참고 정보로만 보여 준다. 엔진이 경로상 혼합 노드를 찍었다고 보호막 빌드가 되지는 않는다)
    const type = def.includes('es') ? 'es' : 'life';
    why.push(def.includes('es') ? '보호막 성향 직업이라 보호막 우선' : '보호막 성향이 없는 직업이라 생명력 우선');
    return { type, es, life, why, label: { es: '에너지 보호막', life: '생명력', hybrid: '생명력+보호막 혼합' }[type] };
  }

  // 방어 방식에 맞춰 희귀 장비 옵션을 고친다. 바꾼 내역을 같이 돌려준다
  function fitGear(A, r, dt, tags) {
    const changes = [];
    const E2 = (r.E || []).map(e => ({ ...e, mods: (e.mods || []).map(m => [...m]) }));
    const done = () => { fillSix(A, E2, dt, tags || new Set(r.P.g.st || []), changes); return { E: E2, changes }; };
    if (dt.type !== 'es') return done();
    for (const e of E2) {
      const baseEn = Array.isArray(e.base) ? e.base[0] : e.base;
      const tags = [...(A.B[baseEn] || []), 'default'];
      const armour = /Energy Shield/.test(e.key || '');
      for (let i = 0; i < e.mods.length; i++) {
        if (!/to maximum Life$/.test(e.mods[i][0])) continue;
        const order = armour ? ['LocalEnergyShield', 'LocalIncreasedEnergyShieldAndBase'] : e.sl === '목걸이' ? ['EnergyShield', 'GlobalEnergyShieldPercent'] : ['IncreasedMana', 'EnergyShieldRegeneration'];
        let lines = null, grp = null;
        for (const g of order) if ((lines = tierOf(A, g, tags))) { grp = g; break; }
        if (!lines) continue;
        const from = e.mods[i][1] || e.mods[i][0];
        e.mods[i] = [lines[0], koLine(lines[0])];
        changes.push({ sl: e.sl, from, to: e.mods[i][1], group: grp });
      }
    }
    return done();
  }

  // 희귀 장비는 접두 3개, 접미 3개를 채운다. 지금 옵션이 어느 쪽인지 affix.json 문구로 가려내고 빈 자리를 우선순위대로 넣는다
  const NUM = /\(\d+(?:\.\d+)?-\d+(?:\.\d+)?\)|\d+(?:\.\d+)?/g;
  let AFX = null;
  function affixIndex(A) {
    if (AFX && AFX.A === A) return AFX;
    const map = new Map();
    for (const g of A.G) {
      if (g[0].includes(':')) continue;
      for (const t of g[2]) for (const l of t[1]) { const k = l.replace(NUM, '#'); if (!map.has(k)) map.set(k, { group: g[0], type: g[1] }); }
    }
    AFX = { A, map };
    return AFX;
  }
  const RES_G = ['FireResistance', 'ColdResistance', 'LightningResistance', 'ChaosResistance'];
  const ELEM = { Lightning: 'Lightning', Cold: 'Cold', Fire: 'Fire', Chaos: 'Chaos' };
  function fillSix(A, E2, dt, tags, changes) {
    const ix = affixIndex(A);
    const resCount = [0, 0, 0, 0];
    const info = E2.map(e => {
      const have = { P: [], S: [] }, groups = new Set();
      for (const m of e.mods || []) {
        const f = ix.map.get(m[0].replace(NUM, '#'));
        if (f) { have[f.type].push(f.group); groups.add(f.group); const ri = RES_G.indexOf(f.group); if (ri >= 0) resCount[ri]++; if (f.group === 'AllResistances') [0, 1, 2].forEach(i => resCount[i]++); }
      }
      return { e, have, groups };
    });
    const el = Object.keys(ELEM).find(k => tags.has(k)) || 'Lightning';
    const spell = tags.has('Spell'), attack = tags.has('Attack');
    // 정신력 옵션은 빈 칸 채우기에 넣지 않는다. 장비 정신력이 필요하면 엔진이 이미 그만큼 장비에 넣어 둔다
    const pre = dt.type === 'es'
      ? ['MovementVelocity', 'LocalEnergyShieldPercent', 'LocalEnergyShield', 'LocalIncreasedEnergyShieldAndBase', 'LocalIncreasedEnergyShieldAndMana', 'EnergyShield', 'GlobalEnergyShieldPercent', `${el}DamagePercentage`, spell ? 'SpellDamage' : null, 'IncreasedMana']
      : ['MovementVelocity', 'IncreasedLife', 'LocalIncreasedArmourAndLife', 'LocalIncreasedEvasionAndLife', 'LocalIncreasedEnergyShieldAndLife', 'LocalPhysicalDamageReductionRatingPercent', 'LocalEvasionRatingIncreasePercent', `${el}DamagePercentage`, spell ? 'SpellDamage' : null, attack ? `${el}Damage` : null, 'IncreasedMana'];
    const suf = [spell ? 'IncreasedCastSpeed' : 'IncreasedAttackSpeed', spell ? 'SpellCriticalStrikeChance' : 'CriticalStrikeChance', spell ? 'SpellCriticalStrikeMultiplier' : 'CriticalStrikeMultiplier', dt.type === 'es' ? 'Intelligence' : 'Strength', dt.type === 'es' ? 'EnergyShieldRegeneration' : 'LifeRegeneration', 'ManaRegeneration'];
    for (const { e, have, groups } of info) {
      if (e.sl === '무기' || e.sl === '보조') continue;
      const baseEn = Array.isArray(e.base) ? e.base[0] : e.base;
      const btags = [...(A.B[baseEn] || []), 'default'];
      const add = (type, g) => {
        if (groups.has(g)) return false;
        const lines = tierOf(A, g, btags);
        if (!lines) return false;
        // 이름이 다르지만 같은 문구인 옵션이 이미 있으면 넣지 않는다
        if (lines.some(l => (e.mods || []).some(m => m[0].replace(NUM, '#') === l.replace(NUM, '#')))) return false;
        for (const l of lines) e.mods.push([l, koAffix(A, l)]);
        have[type].push(g);
        groups.add(g);
        changes.push({ sl: e.sl, from: `(${type === 'P' ? '접두' : '접미'} 빈 자리)`, to: lines.map(l => koAffix(A, l)).join(', '), group: g });
        return true;
      };
      for (const g of pre) { if (have.P.length >= 3) break; if (g) add('P', g); }
      // 접미는 저항이 가장 부족한 것부터 채운다
      while (have.S.length < 3) {
        const order = [0, 1, 2, 3].sort((a, b) => resCount[a] - resCount[b]);
        let done = false;
        for (const i of order) if (add('S', RES_G[i])) { resCount[i]++; done = true; break; }
        if (done) continue;
        for (const g of suf) if (add('S', g)) { done = true; break; }
        if (!done) break;
      }
    }
  }
  function koAffix(A, l) {
    const k0 = koLine(l);
    if (k0 !== l) return k0;
    for (const [re, ko] of A.K || []) {
      try { const m = l.match(new RegExp(re)); if (m) return ko.replace(/\$(\d)/g, (_, k) => m[+k]); } catch (e) { /* 잘못된 식은 넘긴다 */ }
    }
    return koLine(l);
  }
  function koLine(l) {
    let m;
    if ((m = l.match(/^\+(\d+) to maximum Energy Shield$/))) return `에너지 보호막 최대치 +${m[1]}`;
    if ((m = l.match(/^(\d+)% increased maximum Energy Shield$/))) return `에너지 보호막 최대치 ${m[1]}% 증가`;
    if ((m = l.match(/^\+(\d+) to maximum Mana$/))) return `마나 최대치 +${m[1]}`;
    if ((m = l.match(/^(\d+)% increased Energy Shield Recharge Rate$/))) return `에너지 보호막 재충전 속도 ${m[1]}% 증가`;
    if ((m = l.match(/^(\d+)% increased Energy Shield$/))) return `에너지 보호막 ${m[1]}% 증가`;
    const EL = { Fire: '화염', Cold: '냉기', Lightning: '번개', Chaos: '카오스' };
    if ((m = l.match(/^\+(\d+)% to (Fire|Cold|Lightning|Chaos) Resistance$/))) return `${EL[m[2]]} 저항 +${m[1]}%`;
    if ((m = l.match(/^\+(\d+)% to all Elemental Resistances$/))) return `모든 원소 저항 +${m[1]}%`;
    if ((m = l.match(/^(\d+)% increased (Fire|Cold|Lightning|Chaos) Damage$/))) return `${EL[m[2]]} 피해 ${m[1]}% 증가`;
    if ((m = l.match(/^(\d+)% increased Spell Damage$/))) return `주문 피해 ${m[1]}% 증가`;
    if ((m = l.match(/^(\d+)% increased Cast Speed$/))) return `시전 속도 ${m[1]}% 증가`;
    if ((m = l.match(/^\+(\d+) to Intelligence$/))) return `지능 +${m[1]}`;
    if ((m = l.match(/^(\d+)% increased Movement Speed$/))) return `이동 속도 ${m[1]}% 증가`;
    if ((m = l.match(/^(\d+)% increased Critical Hit Chance for Spells$/))) return `주문 치명타 명중 확률 ${m[1]}% 증가`;
    return l;
  }

  // 빌드가 만드는 조건과 쓰는 조건
  function buildConds(ctx, r, gains) {
    const makes = new Set(), uses = new Set(), skills = [r.P.g, ...(r.F || []).map(z => z.g), ...((r.S && r.S.use) || []).map(z => z.g)].filter(Boolean);
    for (const g of skills) {
      const fx = ctx.skillFx.get(g.n);
      if (!fx) continue;
      [...(fx.makes || []), ...(fx.may_make || [])].forEach(c => makes.add(canon(c)));
      if (g === r.P.g) (fx.uses || []).forEach(c => uses.add(canon(c)));
    }
    for (const e of gains || []) uses.add(canon(e.k));
    const tags = new Set([...(ctx.skillFx.get(r.P.g.n) || {}).keyword_ids || [], ...(r.P.g.st || [])]);
    return { makes, uses, tags };
  }

  const TAG_RE = { Lightning: /Lightning/, Cold: /Cold|Freeze|Chill/, Fire: /Fire|Ignite/, Chaos: /Chaos/, Physical: /Physical/, Spell: /Spell|Cast Speed/, Attack: /Attack/, Projectile: /Projectile/, Area: /Area of Effect/, Minion: /Minion/, Melee: /Melee/, Totem: /Totem/, Trap: /Trap/, Duration: /Duration/, Critical: /Critical/ };
  const OFFENSE = /increased|more|Gain|Adds|Penetrat|Level of|additional|fire an additional|Chain|Pierce/i;
  function synergy(ctx, u, B, dt, mainName) {
    const lines = u.m.map(i => (ctx.D.S[i] || [''])[0]);
    const text = lines.join('\n');
    const ce = (ctx.uniqFx.get(u.n) || {}).condition_effects || {};
    const reasons = [], minus = [];
    let s = 0;
    for (const c of new Set((ce.makes || []).map(canon))) if (B.uses.has(c)) { s += 2; reasons.push(`빌드가 쓰는 ${koCond(c)} 조건을 만듦`); }
    for (const c of new Set((ce.uses || []).map(canon))) if (B.makes.has(c)) { s += 2; reasons.push(`빌드가 만드는 ${koCond(c)}을(를) 활용`); }
    if (new RegExp(`\\b${mainName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).test(text)) { s += 3; reasons.push(`주력 스킬(${mainName})을 직접 다룸`); }
    const hit = [];
    for (const t of B.tags) if (TAG_RE[t] && lines.some(l => TAG_RE[t].test(l) && OFFENSE.test(l))) hit.push(t);
    if (hit.length) { s += Math.min(2.5, hit.length * 0.75); reasons.push(`스킬 태그와 맞는 옵션: ${hit.join(', ')}`); }
    if (B.tags.has('Projectile') && lines.some(l => /Projectiles?.*(Chain|Fork|Pierce|additional)/i.test(l) && !/cannot/i.test(l))) { s += 1; reasons.push('투사체 연쇄·분기·관통·추가를 줌'); }
    if (dt.type === 'es' && /Energy Shield/.test(text) && !/Energy Shield.*(?:cannot|reduced|less)/i.test(text)) { s += 0.5; reasons.push('보호막 방어와 맞음'); }
    if (dt.type === 'es' && /to maximum Life|increased maximum Life/.test(text)) { s -= 0.5; minus.push('생명력 옵션 (보호막 빌드와 안 맞음)'); }
    if (dt.type === 'es' && /Energy Shield.*(?:cannot|reduced|less)|Removes all Energy Shield|no Energy Shield/i.test(text)) { s -= 3; minus.push('보호막을 줄이거나 없앰'); }
    if (dt.type === 'life' && /Removes all Life|Life cannot/i.test(text)) { s -= 3; minus.push('생명력을 막음'); }
    return { score: s, reasons, minus };
  }

  // 한 장비 구성의 값: 시트 DPS, 방어, 저항, 그리고 같은 씨앗 값으로 돌린 맵 결과
  function measure(ctx, r, E2, uni, P, SimCore, seeds, tier) {
    const { K, RES } = ctx, nodes = r.T.order, z = { ...r, E: E2 };
    z.at3 = K.dfn(z, nodes, uni, null);
    const rs = RES.solve(z, [{ nodes, slots: E2, uni }])[0];
    const o = { boss: 0, q: 0, uni, part: null };
    let x = K.calc(z, o, nodes);
    if (!x) return null;
    const d = K.dfn(z, nodes, uni, rs);
    const gains = SimCore.conditionGains(K, z, o, nodes, x);
    // 종자: 따로 계산해 피해에 더한다
    // 반려수(종자 등) 피해: 엔진 반려수 계산(engine/companion.js, 메카닉 자료 규칙)
    const sq = root.Companion ? root.Companion.companionDps(ctx, z, E2) : null;
    if (sq) x = root.Companion.merge(x, sq);
    const B = { x, d, gains, tags: r.P.g.st || [], rate: x.a.rate || 1, charms: ctx.charms || [] };
    let t = 0, dmg = 0, big = 0;
    for (const seed of seeds) {
      const R = SimCore.run(B, P, { tier, mode: 'avg', seed, mapId: ctx.mapId || null, ...(ctx.runOpt || {}) });
      t += R.total;
      dmg += Object.values(R.stats).reduce((a, s) => a + s.dmg, 0);
      big = Math.max(big, R.biggest.v / R.pool);
    }
    const gap = rs.cap.reduce((a, c, i) => a + Math.max(0, c - rs.t[i]) * (i === 3 ? 0.5 : 1), 0);
    return { dps: x.a.dps, life: d.life, es: d.es, ehp: d.life + d.es, res: rs.v, gap, clear: t / seeds.length, taken: dmg / seeds.length, big, x, d, gains, squire: sq };
  }

  function candidates(ctx, r, E2) {
    const lv = (r.o && r.o.lv) || 90;
    const wTy = ((E2.find(e => e.sl === '무기') || {}).key || '').split('|')[0];
    const out = [];
    for (const e of E2) {
      const list = ctx.D.U.filter(u => u.sl === e.sl && !u.alt && (u.l || 0) <= lv && (e.sl !== '무기' || u.ty === wTy) && (e.sl !== '보조' || /Focus|Shield|Quiver/.test(u.ty || '')));
      for (const u of list) out.push({ slotId: e.id, sl: e.sl, u });
    }
    return out;
  }

  // 전체 판단
  function plan(ctx, r, P, SimCore, opt = {}) {
    const seeds = opt.seeds || [11, 22, 33];
    const tier = opt.tier || 15;
    setIlvl((r.o && r.o.lv) || 90);
    const dt = defenseType(ctx.D, ctx.E, r);
    const fit = fitGear(ctx.A, r, dt);
    const before = measure(ctx, r, r.E, {}, P, SimCore, seeds, tier);
    const base = measure(ctx, r, fit.E, {}, P, SimCore, seeds, tier);
    const B = buildConds(ctx, r, base.gains);
    const mainName = r.P.g.n;
    const rows = [];
    for (const c of candidates(ctx, r, fit.E)) {
      const syn = synergy(ctx, c.u, B, dt, mainName);
      const uni = { [c.slotId]: c.u };
      const quick = (() => {
        const z = { ...r, E: fit.E }, nodes = r.T.order;
        z.at3 = ctx.K.dfn(z, nodes, uni, null);
        const x = ctx.K.calc(z, { boss: 0, q: 0, uni, part: null }, nodes);
        return x ? x.a.dps : 0;
      })();
      const dpsGain = base.dps ? quick / base.dps - 1 : 0;
      rows.push({ ...c, syn, dpsGain, m: null, verdict: '제외', why: '' });
    }
    // 시너지가 있거나 시트 DPS가 크게 오르는 후보만 시뮬레이션한다
    const short = rows.filter(z => z.syn.score >= 1.5 || z.dpsGain >= 0.15).sort((a, b) => b.syn.score - a.syn.score || b.dpsGain - a.dpsGain).slice(0, opt.maxSim || 40);
    for (const z of short) z.m = measure(ctx, r, fit.E, { [z.slotId]: z.u }, P, SimCore, seeds, tier);
    for (const z of rows) {
      if (!z.m) { z.why = z.syn.score < 1.5 ? '주력 스킬과 이어지는 시너지 없음' : '시뮬레이션 대상 아님'; continue; }
      const dc = z.m.clear / base.clear - 1, de = z.m.ehp / base.ehp - 1, dg = z.m.gap - base.gap;
      z.dClear = dc; z.dEhp = de; z.dGap = dg; z.dTaken = base.taken ? z.m.taken / base.taken - 1 : 0;
      // 근거는 세 가지 중 하나여야 한다: 시너지, 실제 딜 특화, 생존 특화
      const syn = z.syn.score >= 1.5 && dc <= -0.03;
      const dmg = dc <= -0.15 && z.syn.score >= 0;
      const surv = de >= 0.2 && dc <= 0.03;
      if (dg > 25) z.why = '저항 부족이 커짐';
      else if (de < -0.15 && !(dc <= -0.25)) z.why = '생존 손해가 이득보다 큼';
      else if (syn || dmg || surv) { z.verdict = '후보'; z.basis = syn ? '시너지' : dmg ? '실제 딜' : '생존'; z.why = { 시너지: '주력 스킬과 시너지, 맵 결과도 좋아짐', '실제 딜': '시너지는 약하지만 맵 클리어가 크게 빨라짐', 생존: '받는 피해를 크게 줄임' }[z.basis]; }
      else if (z.syn.score < 1.5) z.why = dc <= -0.03 ? '조금 나아지지만 시너지가 없고 차이가 작음' : '주력 스킬과 이어지는 시너지 없음';
      else z.why = '시너지는 있지만 희귀 장비보다 맵 결과가 낫지 않음';
    }
    // 칸마다 가장 좋은 후보 하나만, 반지는 같은 고유 두 번 금지
    const chosen = {}, usedNames = new Set();
    for (const z of rows.filter(q => q.verdict === '후보').sort((a, b) => a.dClear - b.dClear)) {
      if (chosen[z.slotId] || usedNames.has(z.u.n)) continue;
      chosen[z.slotId] = z;
      usedNames.add(z.u.n);
    }
    // 고른 고유를 한꺼번에 넣어 다시 확인하고, 함께 넣어 나빠지면 효과가 작은 것부터 뺀다
    let uni = Object.fromEntries(Object.entries(chosen).map(([k, z]) => [k, z.u]));
    let after = Object.keys(uni).length ? measure(ctx, r, fit.E, uni, P, SimCore, seeds, tier) : base;
    while (Object.keys(uni).length && after.clear > base.clear * 0.99) {
      const weakest = Object.entries(chosen).filter(([k]) => uni[k]).sort((a, b) => b[1].dClear - a[1].dClear)[0];
      delete uni[weakest[0]];
      weakest[1].verdict = '제외';
      weakest[1].why = '다른 고유와 함께 넣으면 맵 결과가 나빠짐';
      after = Object.keys(uni).length ? measure(ctx, r, fit.E, uni, P, SimCore, seeds, tier) : base;
    }
    for (const [k, z] of Object.entries(chosen)) if (uni[k]) { z.verdict = '착용'; }
    for (const z of rows) if (z.verdict === '후보') { z.verdict = '제외'; z.why = '같은 칸에 더 나은 고유가 있음'; }
    return { dt, changes: fit.changes, gear: fit.E, uni, before, base, after, rows, B, seeds, tier };
  }

  // 패시브: 보호막 옵션 판정, 보호막 노드에 가중치를 더해 다시 찍기, 찍은 노드 묶어 보기
  const compLine = t => /^(Companions|Minions|Allies in your Presence) /.test(t) || /Companion/.test(t);
  const esLine = t => /Energy Shield/.test(t) && !/Threshold|bypass|reduced|less|lose|cannot|Recharge|Delay|faster start|Recoup|Leech/i.test(t);
  function genTree(ctx, genOpt, w, lineFn = esLine) {
    const { E, D } = ctx, nv = E.opt.nodeVal, ob = E.opt.objective;
    const esN = order => { let n = 0; for (const id of order) for (const i of (E.N.get(id) || {}).s || []) if (lineFn(D.S[i][0])) n++; return n; };
    if (w) {
      E.opt.nodeVal = (R, ls) => { const v = nv(R, ls); return v && (st => v(st) + st.reduce((a, i) => a + (lineFn(D.S[i][0]) ? w : 0), 0)); };
      E.opt.objective = (R, ls) => { const s0 = ob(R, ls); return s0 === null ? s0 : s0 + esN(R.T.order) * w * 0.2; };
    }
    try { return E.generate(genOpt); } finally { E.opt.nodeVal = nv; E.opt.objective = ob; }
  }
  function sheet(ctx, r, E2, uni = {}) {
    const { K, RES } = ctx, nodes = r.T.order, z = { ...r, E: E2 };
    z.at3 = K.dfn(z, nodes, uni, null);
    const rs = RES.solve(z, [{ nodes, slots: E2, uni }])[0];
    let x = K.calc(z, { boss: 0, q: 0, uni, part: null }, nodes);
    const sq = x && root.Companion ? root.Companion.companionDps(ctx, z, E2) : null;
    if (sq) x = root.Companion.merge(x, sq);
    const d = K.dfn(z, nodes, uni, rs);
    return { dps: x ? x.a.dps : 0, life: d.life, es: d.es, ehp: d.life + d.es };
  }
  // 엔진 기본 패시브와 보호막 반영 패시브를 만들어, 방어 방식에 맞춘 장비로 시트 DPS × 생명력+보호막이 큰 쪽을 고른다
  function chooseTree(ctx, genOpt, weights = [50, 80, 120]) {
    setIlvl(genOpt.lv || 90);
    const r0 = genTree(ctx, genOpt, 0);
    const dt = defenseType(ctx.D, ctx.E, r0);
    const tries = [{ w: 0, r: r0, label: '엔진 기본 패시브' }];
    if (dt.type === 'es') for (const w of weights) tries.push({ w, r: genTree(ctx, genOpt, w), label: '보호막 반영 패시브' });
    // 종자 빌드: 동료·소환수·아군 줄에 가중치를 준 패시브도 후보로 만들어 시트 결과로 비교한다
    if (root.Companion && root.Companion.companionOf(ctx, r0)) for (const w of weights) tries.push({ w, r: genTree(ctx, genOpt, w, compLine), label: '동료 반영 패시브' });
    for (const t of tries) {
      t.m = sheet(ctx, t.r, fitGear(ctx.A, t.r, dt).E);
      t.esLines = 0;
      for (const id of t.r.T.order) for (const i of (ctx.E.N.get(id) || {}).s || []) if (esLine(ctx.D.S[i][0])) t.esLines++;
      t.score = t.m.dps * t.m.ehp;
    }
    // 보호막 빌드는 보호막 목표치(레벨 × 50)를 넘는 패시브 중 DPS가 가장 높은 것을 고른다. 넘는 게 없으면 생명력+보호막이 가장 큰 것
    let best;
    if (dt.type === 'es') {
      const target = (genOpt.lv || 90) * 50, ok = tries.filter(t => t.m.es >= target);
      best = ok.length ? ok.reduce((a, b) => (b.m.dps > a.m.dps ? b : a)) : tries.reduce((a, b) => (b.m.ehp > a.m.ehp ? b : a));
      dt.why.push(`보호막 목표 ${target.toLocaleString()} (레벨 × 50)`);
    } else best = tries.reduce((a, b) => (b.score > a.score ? b : a));
    return { r: best.r, dt, tries: tries.map(t => ({ w: t.w, label: t.label, m: t.m, esLines: t.esLines, score: t.score, chosen: t === best })) };
  }
  const CATS = [
    ['minion', '소환수', t => /Minion/.test(t)],
    ['mix', '방어 혼합 (보호막+방어도·회피)', () => false],
    ['es', '에너지 보호막', t => esLine(t)], ['life', '생명력', t => /Life/.test(t)], ['mana', '마나', t => /Mana/.test(t)],
    ['res', '저항', t => /Resistance/.test(t)], ['def', '방어도·회피·막기', t => /Armour|Evasion|Block|Deflect/.test(t)],
    ['crit', '치명타', t => /Critical/.test(t)], ['speed', '시전·공격 속도', t => /Cast Speed|Attack Speed|Skill Speed/.test(t)],
    ['ail', '상태 이상', t => /Shock|Ignite|Chill|Freez|Poison|Bleed|Ailment|Electrocut|Stun|Daze/.test(t)],
    ['spell', '주문 피해', t => /Spell/.test(t)], ['elem', '원소·속성 피해', t => /(Lightning|Cold|Fire|Chaos|Physical|Elemental) Damage|Penetrat/.test(t)],
    ['area', '투사체·범위', t => /Projectile|Area/.test(t)],
    ['attr', '능력치', t => /Strength|Dexterity|Intelligence|Attribute/.test(t)], ['move', '이동', t => /Movement Speed/.test(t)], ['etc', '기타', () => true]
  ];
  const catOf = t => CATS.find(c => c[2](t))[0];
  function treeSummary(ctx, order, dtype) {
    const { E, D } = ctx, nodes = [], cats = new Map(CATS.map(c => [c[0], { key: c[0], label: c[1], nodes: new Set(), lines: new Map() }]));
    const TYPE = { 0: '일반', 1: '특화', 2: '핵심', 3: '능력치', 4: '주얼 칸', 5: '시작' };
    const count = {};
    for (const id of order) {
      const n = E.N.get(id);
      if (!n) continue;
      const lines = (n.s || []).map(i => D.S[i] || ['', '']);
      const ty = TYPE[n.t] || '기타';
      count[ty] = (count[ty] || 0) + 1;
      const nc = new Set();
      // 보호막 문구와 방어도·회피 문구가 한 노드에 같이 있으면 혼합 노드로 따로 센다
      const mixNode = lines.some(l => esLine(l[0])) && lines.some(l => /Armour|Evasion/.test(l[0]) && !esLine(l[0]));
      for (const [en, ko] of lines) {
        let k = catOf(en);
        if (mixNode && (k === 'es' || k === 'def')) k = 'mix';
        nc.add(k);
        const c = cats.get(k);
        c.nodes.add(id);
        const norm = en.replace(/[+-]?\d+(\.\d+)?/g, '#');
        const v = (en.match(/[+-]?\d+(\.\d+)?/) || [0])[0];
        const koNorm = (ko || en).replace(/[+-]?\d+(\.\d+)?/g, '#');
        const e = c.lines.get(norm) || { en: norm, ko: koNorm, n: 0, sum: 0 };
        e.n++;
        e.sum += +v;
        c.lines.set(norm, e);
      }
      // 빌드 방어 방식과 안 맞는 효과: 생명력 빌드의 보호막 문구, 보호막 빌드의 생명력 문구
      const unused = lines.filter(l => (dtype === 'life' && esLine(l[0])) || (dtype === 'es' && /maximum Life/.test(l[0]) && !/Minion/.test(l[0]))).map(l => l[1] || l[0]);
      nodes.push({ id, name: n.k || n.n, en: n.n, t: n.t, type: ty, lines, cats: [...nc], unused });
    }
    return { count, nodes, cats: [...cats.values()].filter(c => c.nodes.size).map(c => ({ ...c, nodes: [...c.nodes], lines: [...c.lines.values()].sort((a, b) => b.n - a.n) })), CATS: CATS.map(c => [c[0], c[1]]) };
  }

  const api = { chooseTree, genTree, treeSummary, esLine, plan, defenseType, fitGear, synergy, canon, koCond };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.GearPlan = api;
})(typeof window !== 'undefined' ? window : globalThis);
