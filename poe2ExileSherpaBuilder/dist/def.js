// 생존 수치: 생명력, 마나, 에너지 보호막, 방어도, 회피 (PoB와 같은 순서로 더한다)
function makeDef(D, E) {
  const mid = s => s.replace(/\((-?[\d.]+)-(-?[\d.]+)\)/g, (m, a, b) => String((+a + +b) / 2)),
    PC = { Helmet: 'h', 'Body Armour': 'b', Gloves: 'g', Boots: 't', 'Weapon 2': 's' };
  // 문구 표: 문구를 처음 한 번만 규칙(rule)으로 읽어 "어느 칸에, 더하기·곱하기·정하기, 얼마"로 적어 두고, 다음부터는 그 숫자만 적용한다
  // 규칙은 문구와 아래 SIG에 모은 빌드의 성질만 보고 정해져야 한다. 규칙이 새로운 값을 보게 되면 SIG에도 넣는다
  const TABLE = new Map();
  // 칸이 들어 있는 곳. 0 더하기, 1 곱하기, 2 정하기, 3 큰 값
  const HOW = { M: 1, PX: 2, NI: 2, lcB: 2 },
    HOWK = { 'Y.fkM': 1, 'Y.lcM': 1, 'Y.lrM': 1, 'SL.bm': 2, 'YF.lx': 0, 'YF.dg': 0, 'YF.mrM': 1, 'CO.noes': 2, 'CO.cae': 2, 'CO.stes': 2, 'CO.adef': 3 },
    how = (o, k) => HOWK[o + '.' + k] ?? HOW[o] ?? (o === 'YF' ? 2 : 0);
  const PXS = new Set(D.PX || []);
  // 생명력 예약 비율. 같은 문구는 한 번만 읽는다
  const RSV = new Map(),
    resv = l => {
      let v = RSV.get(l);
      if (v === undefined) RSV.set(l, (v = +(String(l).match(/^Reserves ([\d.]+)% of Life$/i) || [0, 0])[1]));
      return v;
    };
  // seed: 같은 빌드의 문구를 모두 더해 둔 상태(base가 만든다). 있으면 r.xL의 문구만 더해 이어서 계산한다. grab: 그 상태만 돌려준다
  const dfn = function (r, nodes, uni, RS, dn, seed, grab) {
    const Z = seed ? seed.Z : prep(D, E, r, nodes, r.E, uni);
    uni = Z.uni;
    nodes = Z.nodes;
    const P = r.P,
      at = D.C[r.o.cls].at,
      A = { str: at[0] + 5 * r.cnt[0], dex: at[1] + 5 * r.cnt[1], int: at[2] + 5 * r.cnt[2] },
      F = { life: 0, mana: 0, es: 0, ar: 0, ev: 0, wd: 0 },
      I = { wd: 0, life: 0, mana: 0, es: 0, ar: 0, ev: 0 },
      M = { life: 1, mana: 1, es: 1, ar: 1, ev: 1 },
      SL = {},
      K = new Set(),
      cond = [],
      AP = { str: 0, dex: 0, int: 0 },
      whE = [],
      PL = [],
      PB = [],
      PX = { h: 1, b: 1, g: 1, t: 1, s: 1 },
      NI = {};
    const part = { h: [0, 0, 0, 0], b: [0, 0, 0, 0], g: [0, 0, 0, 0], t: [0, 0, 0, 0], s: [0, 0, 0, 0] },
      KN = { life: 'life', mana: 'mana', 'energy shield': 'es', armour: 'ar', evasion: 'ev', 'evasion rating': 'ev', 'runic ward': 'wd' };
    const put = (k, v) => {
      for (const w of k.split(/, | and /)) if (KN[w]) I[KN[w]] += v;
    };
    // 막기, 이동 속도, 재생, 한계치, 소모. 조건 없는 옵션만 더한다
    const Y = {
        bl: 0,
        blI: 0,
        blM: 0,
        ms: 0,
        st: 0,
        stI: 0,
        ai: 0,
        aiI: 0,
        esS: 0,
        esA: 0,
        rg: 0,
        rgP: 0,
        rgI: 0,
        rcI: 0,
        rcF: 0,
        rcD: 0,
        fkL: 0, // 생명력 플라스크 회복량 증가
        fkM: 1, // 회복량 증폭
        fkC: 0, // 충전 획득 증가
        fkU: 0, // 충전 소모 감소
        fkN: 0, // 충전을 안 쓸 확률
        fkG: 0, // 초당 충전
        ci: { mana: 0, life: 0, all: 0 },
        ce: { mana: 0, life: 0, all: 0 },
        cx: 1,
        hy: 0,
        add: 0,
        pm: 0,
        pl: 0,
        mrI: 0,
        mrL: 0,
        mrX: 0,
        rage: 0,
        // 생존력 점수에만 쓰는 것 (ux). 화면의 방어 수치는 그대로다
        dfE: 0, // 회피의 몇 %를 굴절로 (PoB EvasionGainAsDeflection)
        dfA: 0, // 방어도의 몇 %를 굴절로
        dfF: 0, // 굴절 고정 수치
        dfI: 0, // 굴절 증가
        dfP: 0, // 굴절로 막는 피해의 가감
        ls: 0, // 최근 맞지 않았을 때 받는 피해 감폭
        rcp: 0, // 받은 피해를 회복으로 되돌리는 비율
        avo: [0, 0, 0, 0, 0], // 피해 회피 확률: 물리, 화염, 냉기, 번개, 카오스
        lc: { attack: {}, spell: {} }, // 생명력으로 흡수하는 비율: 공격·주문의 유형별 (all은 모든 피해)
        lcB: {}, // 물리 흡수를 같이 적용하는 다른 유형 (PoB LifeLeechBasedOn...Damage)
        lcI: 0, // 흡수량 증가
        lcM: 1, // 흡수량 증폭
        lrI: 0, // 흡수 속도 증가
        lrM: 1, // 흡수 속도 증폭
        loh: 0 // 공격이 적중할 때마다 얻는 생명력
      },
      YF = {},
      k0 = P.k,
      gst = P.g ? P.g.st : [];
    // 전환과 감폭. les 생명력→보호막, mes 마나→보호막, mar 마나→방어도, evar 회피→방어도, lwd 생명력→룬 수호
    const CO = { les: 0, mes: 0, mar: 0, evar: 0, lwd: 0, stes: 0, noes: 0, cae: 0, ae: [0, 0, 0], pdr: 0, adef: 0, gf: [0, 0], lrv: 0, tka: [0, 1, 2, 3, 4].map(() => [0, 0, 0, 0, 0]) };
    let AM = 1,
      IB = 1;
    const tagOk = q =>
      !q
        ? 1
        : {
              attacks: k0.attack,
              spells: k0.spell,
              'channelling skills': gst.includes('Channel'),
              marks: gst.includes('Mark'),
              curses: gst.includes('AppliesCurse'),
              'skills used by totems': k0.totem
            }[q]
          ? 1
          : 0;
    function xl(t, v, sc) {
      let m;
      const sg = w => (w === 'reduced' || w === 'less' ? -1 : 1);
      // 규율 같은 버프: 증가를 받지 않고 최종 에너지 보호막에 더한다 (PoB EnergyShieldTotal)
      if ((m = t.match(/^\+([\d.]+) to total maximum energy shield$/))) {
        Y.esT = (Y.esT || 0) + v(m[1]);
        return 1;
      }
      if ((m = t.match(/^(all|[\d.]+%) (?:of )?damage is taken from mana before life$/))) {
        Y.mom = (Y.mom || 0) + (m[1] === 'all' ? 100 : v(m[1].slice(0, -1)));
        return 1;
      }
      if ((m = t.match(/^\+([\d.]+)% (?:chance )?to block(?: chance)?$/))) {
        Y.bl += v(m[1]);
        return 1;
      }
      if ((m = t.match(/^([\d.]+)% (increased|reduced) (?:block chance|chance to block)$/))) {
        Y.blI += v(m[1]) * sg(m[2]);
        return 1;
      }
      if ((m = t.match(/^\+([\d.]+)% to maximum block chance$/))) {
        Y.blM += v(m[1]);
        return 1;
      }
      if ((m = t.match(/^maximum block chance is (\d+)%$/))) {
        YF.bmax = +m[1];
        return 1;
      }
      if ((m = t.match(/^gain (\d+)% base chance to block from equipped shield instead/))) {
        YF.bbase = +m[1];
        return 1;
      }
      if (/^modifiers to maximum block chance instead apply/.test(t)) {
        YF.bmr = 1;
        return 1;
      }
      if ((m = t.match(/^([\d.]+)% (increased|reduced) movement speed$/))) {
        Y.ms += v(m[1]) * sg(m[2]);
        return 1;
      }
      if (/^ignore all movement penalties from armour/.test(t)) {
        YF.nop = 1;
        return 1;
      }
      if ((m = t.match(/^increases movement speed by (\d+)%, plus 1% per (\d+) evasion rating, up to a maximum of (\d+)%/))) {
        YF.mse = [+m[1], +m[2], +m[3]];
        return 1;
      }
      if ((m = t.match(/^\+([\d.]+) to (stun|ailment|stun and ailment|elemental ailment) threshold$/))) {
        if (/stun/.test(m[2])) Y.st += v(m[1]);
        if (/ailment/.test(m[2])) Y.ai += v(m[1]);
        return 1;
      }
      if ((m = t.match(/^([\d.]+)% (increased|reduced) (stun|ailment|elemental ailment|stun and ailment|ailment and stun) threshold$/))) {
        const q = v(m[1]) * sg(m[2]);
        if (/stun/.test(m[3])) Y.stI += q;
        if (/ailment/.test(m[3])) Y.aiI += q;
        return 1;
      }
      if ((m = t.match(/^add ([\d.]+)% of maximum energy shield to your (stun|ailment) threshold$/))) {
        Y[m[2] === 'stun' ? 'esS' : 'esA'] += v(m[1]);
        return 1;
      }
      if (/^modifiers which add a percentage of maximum energy shield to your stun or ailment/.test(t)) {
        YF.thm = 1;
        return 1;
      }
      if ((m = t.match(/^gain ([\d.]+)% of maximum life as extra maximum energy shield$/))) {
        YF.lx = (YF.lx || 0) + v(m[1]);
        return 1;
      }
      if ((m = t.match(/^stun threshold is based on (\d+)% of your energy shield instead of life$/))) {
        YF.stes = +m[1];
        return 1;
      }
      if ((m = t.match(/^gain additional (stun|ailment) threshold equal to (\d+)% of item armour on equipped armour items$/))) {
        (YF.ta ??= []).push([m[1], +m[2]]);
        return 1;
      }
      if ((m = t.match(/^gain (\d+)% of evasion rating as extra ailment threshold$/))) {
        YF.eva = +m[1];
        return 1;
      }
      if ((m = t.match(/^gain (stun|ailment) threshold equal to the lowest of evasion and armour on your (helmet|boots)$/))) {
        (YF.lo ??= []).push([m[1], m[2] === 'helmet' ? 'h' : 't']);
        return 1;
      }
      if (/^elemental ailment threshold is increased by uncapped chaos resistance$/.test(t)) {
        YF.acr = 1;
        return 1;
      }
      // 보호막 재충전 속도와 시작 (조건 없는 옵션만. 변신 중, 기절했을 때 같은 조건부는 넣지 않는다)
      if ((m = t.match(/^([\d.]+)% (increased|reduced) energy shield recharge rate$/))) {
        Y.rcI += v(m[1]) * sg(m[2]);
        return 1;
      }
      if ((m = t.match(/^([\d.]+)% (faster|slower) start of energy shield recharge$/))) {
        Y.rcF += v(m[1]) * (m[2] === 'faster' ? 1 : -1);
        return 1;
      }
      if ((m = t.match(/^-([\d.]+) seconds? to base energy shield recharge delay$/))) {
        Y.rcD += v(m[1]);
        return 1;
      }
      if ((m = t.match(/^your base energy shield recharge delay is ([\d.]+) seconds$/))) {
        YF.rcB = +m[1];
        return 1;
      }
      if (/^energy shield does not recharge$|^life recharges instead of energy shield$/.test(t)) {
        YF.norc = 1;
        return 1;
      }
      // 생명력 플라스크 (조건 없는 옵션만)
      if ((m = t.match(/^([\d.]+)% (increased|reduced) life (?:and mana )?recovery from flasks$/))) {
        Y.fkL += v(m[1]) * sg(m[2]);
        return 1;
      }
      if ((m = t.match(/^([\d.]+)% (more|less) (?:life )?recovery from flasks$|^([\d.]+)% less life flask recovery$/))) {
        Y.fkM *= 1 + ((m[2] === 'more' ? 1 : -1) * (m[1] || m[3])) / 100;
        return 1;
      }
      if ((m = t.match(/^([\d.]+)% (increased|reduced) (?:life flask|flask|flask and charm) charges gained$/))) {
        Y.fkC += v(m[1]) * sg(m[2]);
        return 1;
      }
      if ((m = t.match(/^([\d.]+)% reduced flask charges used$/))) {
        Y.fkU += v(m[1]);
        return 1;
      }
      if ((m = t.match(/^([\d.]+)% chance for flasks you use to not consume charges$/))) {
        Y.fkN += v(m[1]);
        return 1;
      }
      if ((m = t.match(/^(?:life )?flasks gain ([\d.]+) charges per second$/))) {
        Y.fkG += v(m[1]);
        return 1;
      }
      if (/^cannot use life flasks$/.test(t)) {
        YF.nofk = 1;
        return 1;
      }
      if (/^life recovery from flasks also applies to energy shield$/.test(t)) {
        YF.fkE = 1;
        return 1;
      }
      if ((m = t.match(/^\+?([\d.]+) life regeneration per second$/))) {
        Y.rg += v(m[1]);
        return 1;
      }
      if ((m = t.match(/^regenerate ([\d.]+)% of maximum life per second$/))) {
        Y.rgP += +m[1] * sc;
        return 1;
      }
      if ((m = t.match(/^lose ([\d.]+)% of maximum life per second$/))) {
        YF.dg = (YF.dg || 0) + +m[1];
        return 1;
      }
      if ((m = t.match(/^regenerate ([\d.]+) life per second per maximum energy shield$/))) {
        YF.rgE = +m[1];
        return 1;
      }
      if ((m = t.match(/^regenerate ([\d.]+) life per second for every (\d+) intelligence$/))) {
        YF.rgN = [+m[1], +m[2]];
        return 1;
      }
      if ((m = t.match(/^([\d.]+)% (increased|reduced) (?:life regeneration|life recovery) rate$/))) {
        Y.rgI += v(m[1]) * sg(m[2]);
        return 1;
      }
      if ((m = t.match(/^([\d.]+)% (increased|reduced) (life and )?mana regeneration rate$/))) {
        const q = v(m[1]) * sg(m[2]);
        Y.mrI += q;
        if (m[3]) Y.rgI += q;
        return 1;
      }
      // 고유에 많은 생존 문구. 점수(makeSurv)에만 쓴다
      if ((m = t.match(/^gain deflection rating equal to ([\d.]+)% of (evasion rating|armour)$/))) {
        Y[m[2] === 'armour' ? 'dfA' : 'dfE'] += v(m[1]);
        return 1;
      }
      if ((m = t.match(/^\+([\d.]+) to deflection rating$/))) {
        Y.dfF += v(m[1]);
        return 1;
      }
      if ((m = t.match(/^([\d.]+)% (increased|reduced) deflection rating$/))) {
        Y.dfI += v(m[1]) * sg(m[2]);
        return 1;
      }
      if ((m = t.match(/^(?:([+-][\d.]+)% to amount of damage prevented by deflection|prevent \+?([\d.]+)% of damage from deflected hits)$/))) {
        Y.dfP += +(m[1] || m[2]);
        return 1;
      }
      if ((m = t.match(/^([\d.]+)% less damage taken if you have not been hit recently$/))) {
        Y.ls += +m[1];
        return 1;
      }
      if ((m = t.match(/^([\d.]+)% of damage taken recouped as life$/))) {
        Y.rcp += v(m[1]);
        return 1;
      }
      if ((m = t.match(/^([\d.]+)% chance to avoid (physical|fire|cold|lightning|chaos|all) damage from hits$/))) {
        const i = ['physical', 'fire', 'cold', 'lightning', 'chaos'].indexOf(m[2]);
        for (let j = 0; j < 5; j++) if (i < 0 || i === j) Y.avo[j] += v(m[1]);
        return 1;
      }
      if (/^evasion rating is doubled if you have not been hit recently$/.test(t)) {
        YF.ev2 = 1;
        return 1;
      }
      // 생명력 흡수 (PoB ModParser 610~619, 2533~2537, 2861~2933)
      if ((m = t.match(/^leech(?:es)? ([\d.]+)% of (physical|fire|cold|lightning|chaos|elemental) (?:attack )?damage as life$/))) {
        Y.lc.attack[m[2]] = (Y.lc.attack[m[2]] || 0) + v(m[1]);
        return 1;
      }
      if ((m = t.match(/^([\d.]+)% of spell damage leeched as life$/))) {
        Y.lc.spell.all = (Y.lc.spell.all || 0) + v(m[1]);
        return 1;
      }
      if ((m = t.match(/^([\d.]+)% (increased|reduced|more|less) amount of life leeched$/))) {
        if (/more|less/.test(m[2])) Y.lcM *= 1 + (m[1] * sg(m[2])) / 100;
        else Y.lcI += v(m[1]) * sg(m[2]);
        return 1;
      }
      if ((m = t.match(/^leech life ([\d.]+)% (faster|slower|more quickly|less quickly)$/))) {
        const q = /slower|less/.test(m[2]) ? -1 : 1;
        if (/quickly/.test(m[2])) Y.lrM *= 1 + (m[1] * q) / 100;
        else Y.lrI += v(m[1]) * q;
        return 1;
      }
      if ((m = t.match(/^(?:life )?leech recovers based on (?:your )?(fire|cold|lightning|chaos|elemental) damage (as well as|instead of) physical damage$/))) {
        for (const z of m[1] === 'elemental' ? ['fire', 'cold', 'lightning'] : [m[1]]) Y.lcB[z] = 1;
        if (m[2] === 'instead of') YF.lcP = 1;
        return 1;
      }
      if (/^life leech is converted to energy shield leech$/.test(t)) {
        YF.lcE = 1;
        return 1;
      }
      if ((m = t.match(/^gain ([\d.]+) life per enemy hit with attacks$/))) {
        Y.loh += v(m[1]);
        return 1;
      }
      if (/^cannot recover life other than from leech$/.test(t)) {
        YF.olk = 1;
        return 1;
      }
      if (/^no inherent mana regeneration$/.test(t)) {
        YF.nmr = 1;
        return 1;
      }
      if ((m = t.match(/^regenerate mana equal to ([\d.]+)% of maximum life per second$/))) {
        Y.mrL += +m[1];
        return 1;
      }
      if ((m = t.match(/^lose ([\d.]+)% of maximum mana per second$/))) {
        Y.mrX += +m[1];
        return 1;
      }
      if ((m = t.match(/^skills have \+(\d+) to rage cost$/))) {
        Y.rage += +m[1];
        return 1;
      }
      if (/^skills cost divinity instead of mana or life$/.test(t)) {
        YF.dv = 1;
        return 1;
      }
      if (/^you have no life regeneration$/.test(t)) {
        YF.nor = 1;
        return 1;
      }
      if (/^life regeneration is applied to energy shield instead$/.test(t)) {
        YF.zo = 1;
        return 1;
      }
      if (
        (m = t.match(
          /^([\d.]+)% (increased|reduced) (mana |life )?cost efficiency(?: of (attacks|spells|channelling skills|marks|curses|skills used by totems))?$/
        ))
      ) {
        if (tagOk(m[4])) Y.ce[(m[3] || 'all').trim()] += v(m[1]) * sg(m[2]);
        return 1;
      }
      if ((m = t.match(/^([\d.]+)% (increased|reduced) (mana |life )?cost of (skills|attacks|spells)$/))) {
        if (m[4] === 'skills' || tagOk(m[4])) Y.ci[(m[3] || 'all').trim()] += v(m[1]) * sg(m[2]);
        return 1;
      }
      if ((m = t.match(/^([\d.]+)% of (skill|spell) mana costs? converted to life costs?$/))) {
        if (m[2] === 'skill' || k0.spell) Y.hy += v(m[1]);
        return 1;
      }
      if (/^skill mana costs converted to life costs$/.test(t)) {
        YF.bm = 1;
        return 1;
      }
      if (/^skills gain a base life cost equal to base mana cost$/.test(t)) {
        Y.add += 100;
        return 1;
      }
      if ((m = t.match(/^skills gain ([\d.]+)% of mana cost as extra life cost$/))) {
        Y.add += +m[1];
        return 1;
      }
      if (/^mana costs are doubled$/.test(t)) {
        YF.md = 1;
        return 1;
      }
      if ((m = t.match(/^(attacks|non-channelling spells) cost an additional ([\d.]+)% of your maximum (mana|life)$/))) {
        if (m[1] === 'attacks' ? k0.attack : k0.spell && !gst.includes('Channel')) Y[m[3] === 'mana' ? 'pm' : 'pl'] += +m[2];
        return 1;
      }
      return 0;
    }
    // 비교하기 좋게 다듬은 문구. PoB가 읽지 않는 문구는 null
    const text = raw =>
      PXS.has(raw.toLowerCase().replace(/[+-]?\d+(?:\.\d+)?/g, '#'))
        ? null
        : mid(raw)
            .toLowerCase()
            .replace(P.ci ? / (when|while) on full life$/ : /$^/, '')
            .replace(P.lowL ? / (when|while) on low life$/ : /$^/, '');
    // 규칙이 값을 적는 곳 전부
    const BOX = { F, I, M, A, AP, SL, PX, NI, Y, YF, CO, ci: Y.ci, ce: Y.ce, avo: Y.avo, lcA: Y.lc.attack, lcS: Y.lc.spell, lcB: Y.lcB, ae: CO.ae, gf: CO.gf, tk0: CO.tka[0], tk1: CO.tka[1], tk2: CO.tka[2], tk3: CO.tka[3], tk4: CO.tka[4] },
      LIST = { whE, PL, PB, cond };
    let tab = null;
    // 문구 하나를 읽어 적용할 일로 바꾼다. 모든 칸을 비우고 규칙을 돌려 무엇이 달라졌는지 본 뒤 되돌린다
    function learn(raw0, sc) {
      const t0 = String(raw0),
        raw = P.sur ? t0.replace(/ while surrounded$/i, '') : t0, // 포위 판정은 DPS 계산(PoB SurroundedMinimum)과 같다
        t = text(raw),
        ops = [];
      if (/^Grants Skill: Demon Form$/i.test(t0)) ops.push(['YF', 'dfm', 2, 1]);
      if (t === null) return ops.length ? { ops } : null;
      // 마석 애호가: 끼운 보조 젬의 색깔 수로 켜진다
      const g = t.match(/^(.*) if you have at least (\d+) (red|green|blue) support gems socketed$/);
      if (g) return { ops, gem: [{ red: 1, green: 2, blue: 3 }[g[3]], +g[2], g[1]] };
      const old = {},
        oldL = {},
        k9 = [...K],
        am = AM,
        ib = IB;
      for (const o in BOX) {
        old[o] = { ...BOX[o] };
        for (const k in BOX[o]) {
          if (typeof BOX[o][k] === 'object') continue;
          if (/^(SL|NI|YF|lcA|lcS|lcB)$/.test(o) || (o === 'Y' && (k === 'esT' || k === 'mom'))) delete BOX[o][k];
          else BOX[o][k] = [0, 1, NaN, 0][how(o, k)];
        }
        if (o === 'YF') for (const k in YF) delete YF[k];
      }
      for (const o in LIST) oldL[o] = LIST[o].splice(0);
      K.clear();
      AM = 1;
      IB = 0;
      rule(t, raw, sc);
      for (const o in BOX)
        for (const k in BOX[o]) {
          const v = BOX[o][k],
            h = how(o, k);
          if (o === 'YF' && (k === 'ta' || k === 'lo')) ops.push([o, k, 4, v]);
          else if (o !== 'YF' && typeof v === 'object') continue;
          else if (h === 2 ? v === v : v !== (h === 1 ? 1 : 0)) ops.push([o, k, h, v]);
        }
      for (const o in LIST) for (const v of LIST[o]) ops.push([o, 0, 5, v]);
      for (const v of K) ops.push(['K', 0, 6, v]);
      if (AM !== 1) ops.push(['', 0, 7, AM]);
      if (IB) ops.push(['', 0, 8, IB]);
      for (const o in BOX) {
        for (const k in BOX[o]) if (!(k in old[o])) delete BOX[o][k];
        Object.assign(BOX[o], old[o]);
      }
      for (const o in LIST) LIST[o].splice(0, 1e9, ...oldL[o]);
      K.clear();
      for (const v of k9) K.add(v);
      AM = am;
      IB = ib;
      return ops.length ? { ops } : null;
    }
    function line(raw, sc) {
      const T = tab[sc === 1 ? 0 : 1];
      let e = T.get(raw);
      if (e === undefined) T.set(raw, (e = learn(raw, sc)));
      if (e) apply(e, sc);
    }
    function apply(e, sc) {
      for (const [o, k, h, v] of e.ops) {
        const b = BOX[o];
        if (h === 0) b[k] = (b[k] || 0) + v;
        else if (h === 1) b[k] = (b[k] ?? 1) * v;
        else if (h === 2) b[k] = v;
        else if (h === 3) b[k] = Math.max(b[k], v);
        else if (h === 4) (b[k] ??= []).push(...v);
        else if (h === 5) LIST[o].push(v);
        else if (h === 6) K.add(v);
        else if (h === 7) AM *= v;
        else IB = v;
      }
      if (e.gem) {
        const [c, n, l] = e.gem,
          G = [r.U ? [...r.U.main, ...(r.U.lin || [])] : [], ...[...(r.F || []), ...((r.S && r.S.use) || [])].map(z => [...(z.sup || []), ...(z.lin || [])])];
        if (G.flat().filter(z => z.s && z.s.c === c).length >= n) line(l, sc);
      }
    }
    function rule(t, raw, sc) {
      let m;
      const v = x => (sc === 1 ? +x : Math.trunc(+x * sc));
      if ((m = t.match(/^(.*?) per (?:(\d+) )?(strength|dexterity|intelligence|maximum life)$/))) {
        PL.push([m[1], +m[2] || 1, m[3]]);
        return;
      }
      // 부위 방어력에 비례하는 옵션: 투구 방어도 8당 보호막 +1 등
      if (
        (m = t.match(
          /^\+(\d+) to (maximum energy shield|armour|evasion rating|maximum life|maximum mana) per (\d+) (?:item )?(armour|energy shield|evasion|evasion rating) on equipped (helmet|body armour|gloves|boots)$/
        ))
      ) {
        PB.push([
          +m[1],
          +m[3],
          KN[m[2].replace('maximum ', '')],
          { armour: 0, 'energy shield': 2 }[m[4]] ?? 1,
          { helmet: 'h', 'body armour': 'b', gloves: 'g', boots: 't' }[m[5]]
        ]);
        return;
      }
      if (/^evasion rating from equipped helmet, gloves and boots is doubled$/.test(t)) {
        PX.h = PX.g = PX.t = 2;
        return;
      }
      if (/^evasion rating from equipped body armour is halved$/.test(t)) {
        PX.b = 0.5;
        return;
      }
      if ((m = t.match(/^([\d.]+)% less (armour and evasion rating|armour|evasion rating|attributes)$/))) {
        const k = 1 - m[1] / 100;
        if (m[2] === 'attributes') AM *= k;
        else for (const z of m[2].split(' and ')) M[KN[z]] *= k;
        return;
      }
      if (/^inherent bonuses gained from attributes are doubled$/.test(t)) {
        IB = 2;
        return;
      }
      if ((m = t.match(/^-(\d+) to all attributes per level$/))) {
        for (const z in A) A[z] -= m[1] * r.o.lv;
        return;
      }
      if ((m = t.match(/^\+([\d.]+) to armour and evasion rating$/))) {
        F.ar += v(m[1]);
        F.ev += v(m[1]);
        return;
      }
      if ((m = t.match(/^([\d.]+)% increased maximum life, mana and energy shield$/))) {
        for (const z of ['life', 'mana', 'es']) I[z] += v(m[1]);
        return;
      }
      if ((m = t.match(/^([\d.]+)% of maximum life converted to energy shield$/))) {
        CO.les += +m[1];
        return;
      }
      if ((m = t.match(/^gain ([\d.]+)% of (evasion rating as extra armour|maximum mana as armour|maximum mana as extra maximum energy shield|maximum life as extra maximum runic ward)$/))) {
        CO[/^ev/.test(m[2]) ? 'evar' : /life/.test(m[2]) ? 'lwd' : /shield/.test(m[2]) ? 'mes' : 'mar'] += +m[1];
        return;
      }
      if ((m = t.match(/^your maximum energy shield is equal to ([\d.]+)% of your strength$/))) {
        CO.stes = +m[1];
        return;
      }
      if (/^cannot have energy shield$/.test(t)) {
        CO.noes = 1;
        return;
      }
      if (/^cannot block$/.test(t)) {
        YF.nob = 1;
        return;
      }
      if (/^physical damage reduction from armour is based on your combined armour and evasion rating$/.test(t)) {
        CO.cae = 1;
        return;
      }
      // 방어도가 원소 피해에도 적용 (PoB ModParser 2690~2715, ArmourAppliesTo...DamageTaken)
      if ((m = t.match(/^\+?([\d.]+)% of armour (?:also )?applies to (elemental|fire|cold|lightning) damage(?: taken from hits)?$/))) {
        for (const i of m[2] === 'elemental' ? [0, 1, 2] : [['fire', 'cold', 'lightning'].indexOf(m[2])]) CO.ae[i] += v(m[1]);
        return;
      }
      if ((m = t.match(/^armour (?:also )?applies to (elemental|fire|cold|lightning) damage(?: taken from hits)?$/))) {
        for (const i of m[1] === 'elemental' ? [0, 1, 2] : [['fire', 'cold', 'lightning'].indexOf(m[1])]) CO.ae[i] += 100 * sc;
        return;
      }
      // 받는 피해 전환 (PoB ModParser 'x% of y damage taken as z damage')
      if ((m = t.match(/^([\d.]+)% of (physical|fire|cold|lightning|chaos|elemental) damage (?:from hits )?(?:is )?taken as (physical|fire|cold|lightning|chaos) damage$/))) {
        const TI = ['physical', 'fire', 'cold', 'lightning', 'chaos'],
          S = m[2] === 'elemental' ? [1, 2, 3] : [TI.indexOf(m[2])];
        for (const i of S) CO.tka[i][TI.indexOf(m[3])] += v(m[1]);
        return;
      }
      // 생명력 예약 (PoB ModParser 'reserves N% of life' → ExtraLifeReserved)
      if ((m = t.match(/^reserves ([\d.]+)% of life$/))) {
        CO.lrv += v(m[1]);
        return;
      }
      // 플라스크 회복량만큼 수호 (PoB CalcPerform 1870 addFlaskGuard, GuardFrom...FlaskRecovery)
      if ((m = t.match(/^using a (life|mana) flask grants guard equal to ([\d.]+)% of (?:the )?flask's recovery amount/))) {
        CO.gf[m[1] === 'life' ? 0 : 1] += v(m[2]);
        return;
      }
      // 방어도의 N%로 방어 (PoB ModParser 2802~2816, ArmourDefense MAX). 확률형은 PoB 기본(최소) 계산처럼 100% 이상일 때만
      if ((m = t.match(/^defend with ([\d.]+)% of armour(?: during effect)?$/))) {
        CO.adef = Math.max(CO.adef, +m[1] - 100);
        return;
      }
      if ((m = t.match(/^([\d.]+)% chance to defend with (?:([\d.]+)% of|double) armour$/))) {
        if (+m[1] * sc >= 100) CO.adef = Math.max(CO.adef, m[2] ? +m[2] - 100 : 100);
        return;
      }
      if ((m = t.match(/^([\d.]+)% additional physical damage reduction$/))) {
        CO.pdr += v(m[1]);
        return;
      }
      if ((m = t.match(/^([\d.]+)% increased runic ward$/))) {
        I.wd += v(m[1]);
        return;
      }
      if ((m = t.match(/^([\d.]+)% less mana (?:regeneration|recovery) rate$/))) {
        YF.mrM = (YF.mrM ?? 1) * (1 - m[1] / 100);
        return;
      }
      if ((m = t.match(/^gain no inherent bonus from (strength|dexterity|intelligence)$/))) {
        NI[m[1].slice(0, 3)] = 1;
        return;
      }
      if (xl(t, v, sc)) return;
      if (/^(minions|allies|totems|companions|enemies|bonded|overgrown|regenerate|recover|leech)/.test(t)) {
        return;
      }
      if ((m = t.match(/^([+-][\d.]+) to (strength|dexterity|intelligence)(?: and (strength|dexterity|intelligence))?$/))) {
        for (const z of [m[2], m[3]]) if (z) A[z.slice(0, 3)] += v(m[1]);
        return;
      }
      if ((m = t.match(/^([\d.]+)% (increased|reduced) (strength|dexterity|intelligence|attributes)$/))) {
        for (const z of m[3] === 'attributes' ? ['str', 'dex', 'int'] : [m[3].slice(0, 3)]) AP[z] += v(m[1]) * (m[2] === 'reduced' ? -1 : 1);
        return;
      }
      if ((m = t.match(/^\+([\d.]+) to all attributes$/))) {
        A.str += v(m[1]);
        A.dex += v(m[1]);
        A.int += v(m[1]);
        return;
      }
      if ((m = t.match(/^([+-])([\d.]+) to maximum (life|mana|energy shield|runic ward)$/))) {
        F[KN[m[3]]] += v(m[2]) * (m[1] === '-' ? -1 : 1);
        return;
      }
      if ((m = t.match(/^\+([\d.]+) to (armour|evasion rating)$/))) {
        F[KN[m[2]]] += v(m[1]);
        return;
      }
      if (
        (m = t.match(/^([\d.]+)% (increased|reduced) maximum (life|mana|energy shield|runic ward)(?: and (life|mana|energy shield))?$/))
      ) {
        const q = v(m[1]) * (m[2] === 'reduced' ? -1 : 1);
        for (const z of [m[3], m[4]]) if (z) I[KN[z]] += q;
        return;
      }
      if ((m = t.match(/^([\d.]+)% (more|less) maximum (life|mana|energy shield)$/))) {
        M[KN[m[3]]] *= 1 + ((m[2] === 'less' ? -1 : 1) * m[1]) / 100;
        return;
      }
      if (
        (m = t.match(
          /^([\d.]+)% (increased|reduced) (?:global )?((?:armour|evasion rating|evasion|energy shield)(?:, (?:armour|evasion rating|evasion|energy shield))*(?: and (?:evasion rating|evasion|energy shield|armour))?)(.*)$/
        ))
      ) {
        const q = v(m[1]) * (m[2] === 'reduced' ? -1 : 1),
          tail = m[4].trim();
        if (!tail) return put(m[3], q);
        const w = tail.match(/^from equipped (body armour|shield|helmet|gloves|boots)$/);
        if (w) {
          const k = { 'body armour': 'b', shield: 's', helmet: 'h', gloves: 'g', boots: 't' }[w[1]];
          for (const z of m[3].split(/, | and /)) SL[k + KN[z]] = (SL[k + KN[z]] || 0) + q;
          return;
        }
        if (/^while you have energy shield$/.test(tail)) {
          whE.push([m[3], q]);
          return;
        }
        cond.push(raw);
        return;
      }
      if ((m = t.match(/^([\d.]+)% more armour from equipped body armour$/))) {
        SL.bm = m[1] / 100;
        return;
      }
      if (/converts? all evasion rating to armour/.test(t)) K.add('e2a');
      if (/convert all armour to evasion rating/.test(t)) K.add('a2e');
    }
    const kn = n => {
      K.add(n.n);
    };
    let bes = 0,
      ward = 0,
      pen = 0;
    if (seed) {
      for (const o in BOX) for (const k in seed.box[o]) BOX[o][k] = Array.isArray(seed.box[o][k]) ? seed.box[o][k].slice() : seed.box[o][k];
      for (const o in LIST) LIST[o].push(...seed.list[o]);
      for (const v of seed.K) K.add(v);
      for (const k in seed.part) part[k] = k === 'bl' ? seed.part.bl : seed.part[k].slice();
      ({ AM, IB, bes, ward, pen, tab } = seed);
      P.lowL = seed.lowL;
    } else {
      // 낮은 생명력: PoB CalcDefence 381처럼 예약되지 않은 생명력이 35% 이하면 켜진다 (예약 비율만으로 정해짐)
      {
        let q = 0;
        for (const i of nodes) for (const s of E.N.get(i)._s || E.N.get(i).s) q += resv(D.S[s][0]);
        for (const i of Z.asc) {
          const n = E.AN[r.o.asc].get(i),
            p = r.A.pick(i);
          for (const s of p !== null ? n.e.o[p][1] : n.s) q += resv(D.S[s][0]);
        }
        for (const L of [r.IM ? r.IM.ql : [], Z.jl, Z.xl]) for (const l of L) q += resv(l);
        P.lowL = !P.ci && q > 0 && (100 - Math.min(100, q)) / 100 <= 0.35;
      }
      {
        const SIG = [P.ci, P.lowL, P.sur, k0.attack, k0.spell, k0.totem, gst.includes('Channel'), gst.includes('Mark'), gst.includes('AppliesCurse')].map(z => (z ? 1 : 0)).join('') + r.o.lv;
        tab = TABLE.get(SIG);
        if (!tab) TABLE.set(SIG, (tab = [new Map(), new Map()]));
      }
      const small = r.A.order.includes(30115);
      for (const i of nodes) {
        const n = E.N.get(i);
        if (n.t === 2) kn(n);
        for (const s of n._s || n.s) line(D.S[s][0], small && n.t === 0 ? 1.5 : 1);
      }
      for (const i of Z.asc) {
        const n = E.AN[r.o.asc].get(i),
          p = r.A.pick(i);
        for (const s of p !== null ? n.e.o[p][1] : n.s) line(D.S[s][0], 1);
      }
      if (r.IM) for (const l of r.IM.ql) line(l, 1);
      else if (r.gy)
        for (const [q, l] of [
          [15, '+20 to maximum Life'],
          [46, '5% increased maximum Mana'],
          [55, '5% increased maximum Life']
        ])
          if (r.o.lv >= q) line(l, 1);
      for (const l of [...Z.jl, ...Z.xl]) line(l, 1);
      for (const z of r.fx || []) for (const l of [...(z.ef || []), ...z.L]) line(l, 1);
      // 켜 둔 부여 스킬의 버프(순수함, 규율, 온기 등)
      for (const l of r.gbl || []) line(l, 1);
      for (const i of Z.asc) {
        const n = E.AN[r.o.asc].get(i),
          p = r.A.pick(i);
        for (const s of p !== null ? n.e.o[p][1] : n.s) {
          const t = D.S[s][0];
          let m;
          if ((m = t.match(/^Gain additional maximum Life equal to (\d+)% of the Item Energy Shield on Equipped Body Armour/))) bes = +m[1];
        }
      }
      for (const s of Z.E) {
        const u = uni[s.id],
          im = imOf(s, u);
        let L = im ? im.lines : u ? u.m.map(i => D.S[i][0]) : s.mods.map(m => m[0]);
        const R0 = rnOf(s, im, u);
        if (R0) L = [...L, ...R0];
        const pc = PC[s.id],
          rb =
            im &&
            im.raw &&
            im.raw
              .split('\n')
              .slice(1, 6)
              .map(z => z.trim())
              .find(z => D.DF[z]),
          bn = rb ? rb : u ? u.b : s.base && s.base[0],
          RF = rfOf(s, u),
          df = pc && (im && im.base === 'Fists of Stone' ? [0, 0, 0, 0, 0] : (RF && RF.d) || D.DF[bn]);
        if (RF && RF.wd) {
          const w = Math.round(RF.wd * (1 + (im ? im.qual : 20) / 100));
          ward += w;
          if (pc) part[pc][3] += w;
        }
        if (df) {
          const f = [0, 0, 0];
          let inc = [0, 0, 0];
          L = L.filter(x => {
            const t = mid(x).toLowerCase();
            let m;
            if ((m = t.match(/^\+([\d.]+) to (armour|evasion rating|maximum energy shield)$/))) {
              f[{ armour: 0, 'evasion rating': 1, 'maximum energy shield': 2 }[m[2]]] += +m[1];
              return false;
            }
            // 레벨에 따라 커지는 방어구(돌 주먹): 플레이어 레벨 2당 +1
            if ((m = t.match(/^has \+([\d.]+) to (armour|evasion rating|maximum energy shield) per (\d+ )?player levels?$/))) {
              f[{ armour: 0, 'evasion rating': 1, 'maximum energy shield': 2 }[m[2]]] += (+m[1] * r.o.lv) / (parseInt(m[3]) || 1);
              return false;
            }
            if (
              (m = t.match(
                /^([\d.]+)% increased (armour|evasion rating|energy shield|evasion|armour and evasion|armour and energy shield|evasion and energy shield|armour, evasion and energy shield|armour and evasion rating)$/
              ))
            ) {
              m[2].split(/, | and /).forEach(z => {
                const k = { armour: 0, evasion: 1, 'evasion rating': 1, 'energy shield': 2 }[z];
                if (k !== undefined) inc[k] += +m[1];
              });
              return false;
            }
            return true;
          });
          const q = 1 + (im ? im.qual : 20) / 100;
          for (let k = 0; k < 3; k++) part[pc][k] = Math.round((df[k] + f[k]) * (1 + inc[k] / 100) * q);
          if (!RF || !RF.d) pen += df[4] || 0;
          else pen += (D.DF[bn] && D.DF[bn][4]) || 0;
          if (pc === 's') {
            let b0 = 0,
              b1 = 0;
            L = L.filter(x => {
              const t = mid(x).toLowerCase();
              let m;
              if ((m = t.match(/^\+([\d.]+)% to block chance$/))) {
                b0 += +m[1];
                return false;
              }
              if ((m = t.match(/^([\d.]+)% (increased|reduced) block chance$/))) {
                b1 += m[2] === 'reduced' ? -m[1] : +m[1];
                return false;
              }
              return true;
            });
            part.bl = Math.floor((df[3] + b0) * (1 + b1 / 100));
          }
        }
        // 장비에 붙은 룬 수호 증가는 그 장비의 룬 수호에만 붙는다
        if (df)
          L = L.filter(x => {
            const m = mid(x).match(/^([\d.]+)% increased Runic Ward$/i);
            if (!m) return true;
            const w = L.reduce((a, l) => a + +(mid(l).match(/^\+([\d.]+) to maximum Runic Ward$/i) || [0, 0])[1], part[pc][3]);
            ward += (w * m[1]) / 100;
            return false;
          });
        for (const l of L) line(l, 1);
      }
    }
    if (grab) {
      const box = {};
      for (const o in BOX) box[o] = Object.fromEntries(Object.entries(BOX[o]).filter(([, v]) => o === 'YF' || typeof v !== 'object'));
      return { Z, box, list: LIST, K, part, AM, IB, bes, ward, pen, tab, lowL: P.lowL };
    }
    if (r.xL) for (const l of r.xL) line(l, 1);
    if (bes) F.life += Math.round((part.b[2] * bes) / 100);
    for (const [a, n, k, j, p] of PB) F[k] += Math.floor(part[p][j] / n) * a;
    for (const z in AP) A[z] = Math.max(0, Math.round(A[z] * (1 + AP[z] / 100) * AM));
    if (F.es > 0 || ['h', 'b', 'g', 't', 's'].some(p => part[p][2])) for (const [k, q] of whE) put(k, q);
    for (const [q, n, w] of PL)
      if (w !== 'maximum life') {
        const c = Math.floor(A[w.slice(0, 3)] / n);
        if (c > 0)
          line(
            q.replace(/^\+(\d+) life$/, '+$1 to maximum life').replace(/\d+(?:\.\d+)?/g, z => String(z * c)),
            1
          );
      }
    const GB = K.has("Giant's Blood"),
      lv = r.o.lv,
      S0 = k =>
        ['h', 'b', 'g', 't', 's'].reduce(
          (a, p) =>
            a +
            part[p][k] *
              (k === 1 ? PX[p] : 1) *
              (1 + (I[['ar', 'ev', 'es'][k]] + (SL[p + ['ar', 'ev', 'es'][k]] || 0)) / 100) *
              (p === 'b' && k === 0 && SL.bm ? 1 + SL.bm : 1),
          0
        );
    let ar = (S0(0) + (F.ar + (SL.str ? A.str : 0)) * (1 + I.ar / 100)) * M.ar,
      ev = (S0(1) + (7 + F.ev) * (1 + I.ev / 100)) * M.ev,
      es = (S0(2) + F.es * (1 + I.es / 100)) * M.es;
    // PoB EvasionConvertToArmour: 회피 기본값을 방어도로 옮기고 방어도 증가를 붙인다
    if (K.has('e2a')) {
      ar += (['h', 'b', 'g', 't', 's'].reduce((a, p) => a + part[p][1] * PX[p], 0) + 7 + F.ev) * (1 + I.ar / 100) * M.ar;
      ev = 0;
    }
    if (K.has('a2e')) {
      ev += ar;
      ar = 0;
    }
    // 전환과 추가 획득은 증가가 붙기 전의 기본값에 비율을 곱하고, 받는 쪽의 증가만 붙는다(PoB와 같음)
    const bL = 16 + 12 * lv + A.str * IB * (NI.str ? 0 : GB ? 1 : 2) + F.life,
      bM = 30 + 4 * lv + A.int * IB * (NI.int ? 0 : 2) + F.mana,
      lk = 1 - Math.min(100, CO.les) / 100;
    // PoB CalcDefence: 생명력·마나는 반올림
    let life = Math.max(1, Math.floor(bL * lk * (1 + I.life / 100) * M.life + 0.5)),
      mana = Math.floor(bM * (1 + I.mana / 100) * M.mana + 0.5);
    const lifeBC = life; // PoB LifeBeforeChaosInoculation: 기절·상태 이상 한계치 기준
    if (P.ci || K.has('Chaos Inoculation')) life = 1;
    if (K.has('Blood Magic')) mana = 0;
    if (CO.evar) ar += ((['h', 'b', 'g', 't', 's'].reduce((a, p) => a + part[p][1] * PX[p], 0) + 7 + F.ev) * CO.evar * (1 + I.ar / 100) * M.ar) / 100;
    // PoB CalcDefence 1456: 생명력·마나 기본값에서 옮기는 양은 반올림
    if (CO.mar) ar += Math.floor((bM * CO.mar) / 100 + 0.5) * (1 + I.ar / 100) * M.ar;
    if (CO.mes) es += Math.floor((bM * CO.mes) / 100 + 0.5) * (1 + I.es / 100) * M.es;
    if (CO.lwd) ward += Math.floor((bL * CO.lwd) / 100 + 0.5);
    // 카오스 면역이면 최대 생명력이 먼저 1이 되어 옮길 생명력이 없다 (PoB CalcDefence: Life Override)
    if (CO.les || YF.lx) es += Math.floor((P.ci || K.has('Chaos Inoculation') ? 1 : bL) * (1 - lk + (YF.lx || 0) / 100) + 0.5) * (1 + I.es / 100) * M.es;
    for (const [q, n, w] of PL)
      if (w === 'maximum life') {
        const m = q.match(/^\+(\d+) to maximum (energy shield|mana)$/);
        if (m) {
          const v = Math.floor(life / n) * m[1];
          if (m[2] === 'mana') {
            if (!K.has('Blood Magic')) mana += Math.floor(v * (1 + I.mana / 100));
          } else es += v * (1 + I.es / 100) * M.es;
        }
      }
    if (r.IM && r.IM.cfg) {
      const C = r.IM.cfg,
        on = n => r.F.concat(r.S.use.filter(z => !z.off)).find(z => z.g.n === n);
      let z;
      if (C.useEnduranceCharges && (z = on('Charge Regulation') && r.IM.act.get('Charge Regulation'))) {
        const k =
          1 +
          [15, 15, 16, 16, 16, 16, 17, 17, 17, 17, 18, 18, 18, 18, 19, 19, 19, 19, 20, 20, 20, 20, 21, 21][
            Math.min(24, Math.max(1, z.lv || 1)) - 1
          ] /
            100;
        ar *= k;
        ev *= k;
        es *= k;
      }
      if (C.windDancerStacks && on('Wind Dancer')) ev *= 1 + Math.min(3, C.windDancerStacks) * 0.1;
    }
    if (Y.esT) es += Y.esT;
    // PoB CalcDefence 1489~1498: 에너지 보호막·방어도·회피는 반올림
    ar = Math.max(0, Math.floor(ar + 0.5));
    ev = Math.max(0, Math.floor(ev + 0.5));
    es = Math.max(0, Math.floor(es + 0.5));
    if (CO.stes) es = Math.floor((A.str * CO.stes) / 100);
    const esR = es;
    if (CO.noes) es = 0;
    // 전환된 보호막은 보호막 증가가 아니라 마나 증가를 받는다
    let ebm = 0;
    if (K.has('Eldritch Battery')) {
      ebm = (part.h[2] + part.b[2] + part.g[2] + part.t[2] + part.s[2] + F.es) * M.es;
      if (!K.has('Blood Magic')) mana += Math.round(ebm * (1 + I.mana / 100) * M.mana);
      es = 0;
    }
    // PoB CalcDefence: 맞는 피해 풀에 룬 와드 포함, 저항은 적의 관통만큼 깎임(0 아래로는 안 깎음)
    const wdV = Math.round((ward + F.wd) * (1 + I.wd / 100)),
      res = RS ? RS.v : [0, 0, 0, 0],
      fPen = r.fpen || [0, 0, 0, 0],
      rp = i => (res[i] > 0 ? Math.max(Math.min(90, res[i]) - fPen[i], 0) : res[i]),
      // 수호: 플라스크 총 회복량(기본 × 퀄리티 × 회복량 증가) × %, 최대 생명력의 2배 (PoB CalcDefence 3100~3112)
      guard = Math.min(
        2 * life,
        (r.fx || [])
          .filter(z => z.n === 'Flask' && D.FR?.[z.b])
          .reduce((g, z) => {
            const inc = z.L.reduce((a, x) => {
              const q = x.match(/^(\d+)% (increased|reduced) amount recovered$/i);
              return a + (q ? (q[2].toLowerCase() === 'reduced' ? -q[1] : +q[1]) : 0);
            }, 0);
            return [0, 1].reduce((h, i) => Math.max(h, (D.FR[z.b][i] * (1 + (z.q || 0) / 100) * (1 + inc / 100) * CO.gf[i]) / 100), g);
          }, 0)
      ),
      // PoB CalcDefence 368~373, 2923: 맞는 피해 풀은 예약되지 않은 생명력 (예약 = 생명력 × % 올림)
      lifeRc = Math.max(1, life - Math.min(life, Math.ceil((life * CO.lrv) / 100 - 1e-9))),
      pool = lifeRc + es + wdV + guard,
      a = (CO.cae ? ar + ev : ar) * (1 + CO.adef / 100),
      // 최대 피해: PoB CalcDefence 3780~3880. 방어도 감소 = 방어도 / (방어도 + 10 × 피해), 고정 감소를 더하고 최대 90%
      mxh = (P0, R, A, f) => {
        if (!(P0 > 0)) return 0;
        if (!A) return Math.floor(P0 / (R * (1 - f)) + 0.5);
        const H = P0 / R,
          qa = 10 * (1 - f),
          qb = A * (1 - f) - A - H * 10,
          qc = -H * A,
          raw = (Math.sqrt(Math.max(qb * qb - 4 * qa * qc, 0)) - qb) / (2 * qa),
          no = P0 / R;
        return Math.floor(Math.max(Math.min(raw, no / (1 - 0.9)), no));
      },
      // 받는 피해 전환표 (PoB damageShiftTable): 순서 물리·화염·냉기·번개·카오스
      SH = [0, 1, 2, 3, 4].map(i => {
        const o = [0, 1, 2, 3, 4].map(j => (j === i ? 0 : CO.tka[i][j]));
        const t = o.reduce((x, y) => x + y, 0),
          f = t > 100 ? 100 / t : 1;
        o.forEach((v, j) => (o[j] = v * f));
        o[i] = 100 - Math.min(100, t);
        return o;
      }),
      chP = lifeRc + es / 2 + wdV + guard,
      HP = [pool, pool, pool, pool, chP],
      RM = [1, 1 - rp(0) / 100, 1 - rp(1) / 100, 1 - rp(2) / 100, 1 - rp(3) / 100],
      AA = [a, (a * CO.ae[0]) / 100, (a * CO.ae[1]) / 100, (a * CO.ae[2]) / 100, 0],
      FD = [Math.min(90, CO.pdr), 0, 0, 0, 0],
      // PoB CalcDefence 472 takenHitFromDamage, 502 reducePoolsByDamage (수호 → 에너지 보호막(카오스 2배) → 생명력 → 와드)
      taken = (raw, i) =>
        SH[i].map((c, j) => {
          if (!(c > 0)) return null;
          const cv = (raw * c) / 100,
            dr = AA[j] === 0 && cv === 0 ? 0 : (AA[j] / (AA[j] + cv * 10)) * 100;
          return Math.floor(Math.max(cv * RM[j] * (1 - Math.max(Math.min(90, Math.min(90, dr + FD[j])), 0) / 100), 0) + 0.5);
        }),
      reduce = D => {
        let gd = guard,
          e = es,
          lf = lifeRc,
          wd = wdV,
          ok = 0,
          eR = Infinity;
        const R = [0, 3, 2, 1, 4].map(j => {
          let d = D[j];
          if (d == null) return null;
          if (gd > 0) {
            const q = Math.min(d, gd);
            gd -= q;
            d -= q;
          }
          return d;
        });
        const ORD = [0, 3, 2, 1, 4];
        for (let k = 4; k >= 0; k--) {
          let d = R[k];
          if (d == null) continue;
          const m = ORD[k] === 4 ? 2 : 1;
          if (e > 0) {
            const q = Math.min(d, e / m);
            eR = Math.min(eR, e - q * m);
            e -= q * m;
            d -= q;
          }
          if (lf > 0) {
            let q = Math.min(d, lf - 1);
            lf -= q;
            d -= q;
            if (wd > 0) {
              q = Math.min(d, wd);
              wd -= q;
              d -= q;
            }
            if (d > 0) {
              q = Math.min(d, lf);
              lf -= q;
              d -= q;
            }
          }
          ok += d;
        }
        return { ok, rem: Math.floor(lf + (eR !== Infinity ? eR : 0) + wd) };
      },
      // PoB CalcDefence 3780~3880: 최대 피해 (전환이 있으면 8회 보정)
      mxT = i => {
        let pm = Infinity,
          sm = false;
        SH[i].forEach((c, j) => {
          if (!(c > 0)) return;
          const cm = c / 100;
          let h;
          if (AA[j] === 0 && c === 100) h = Math.max(HP[j] / cm / (RM[j] * (1 - FD[j] / 100)), 0);
          else {
            const o1 = 1 - FD[j] / 100,
              H = HP[j] / (cm * RM[j]),
              qa = 10 * cm * o1,
              qb = AA[j] * o1 - AA[j] - H * 10 * cm,
              qc = -H * AA[j],
              raw = qa !== 0 ? (Math.sqrt(Math.max(qb * qb - 4 * qa * qc, 0)) - qb) / (2 * qa) : Infinity,
              no = HP[j] / cm / RM[j];
            h = Math.floor(Math.max(Math.min(raw, no / (1 - 0.9)), no));
            sm = sm || c !== 100;
          }
          pm = Math.min(pm, h);
        });
        if (pm === Infinity) return Infinity;
        if (!sm) return Math.floor(pm + 0.5);
        let x = pm,
          pv;
        for (let n = 1; n <= 8; n++) {
          const D = taken(x, i),
            P2 = reduce(D),
            ov = P2.ok - P2.rem;
          let rt = 0;
          D.forEach((d, j) => {
            if (d != null && HP[j] > 0) rt = Math.max(rt, (ov + HP[j]) / HP[j]);
          });
          if (rt <= 0) rt = 1;
          let st = 1;
          if (n > 1 && pv && pv !== 0 && pv === pv) st = Math.min(Math.abs((ov - pv) / pv), 2);
          const adj = st > 1 ? -ov / st : n > 1 ? -ov * st : 0;
          pv = ov;
          x = (x + adj) / Math.sqrt(rt);
          if (ov < 1 && ov > -1) break;
        }
        return Math.floor(x + 0.5);
      },
      hit = [1, 2, 3].map(mxT);
    const ch = life === 1 ? Infinity : mxT(4),
      ph = mxT(0);
    // 초당 흡수와 적중 시 생명력: 방금 잰 DPS(r.hitS)에 따라 달라진다
    const leech = () => ({
      lk: P.ci && !YF.lcE ? 0 : leechPs(r.hitS, P, Y, YF),
      loh: P.ci || YF.olk || P.minion || k0.totem || !k0.attack || !r.hitS ? 0 : Y.loh * r.hitS.n
    });
    function more() {
      const rd = (v, n = 0) => Math.round(v * 10 ** n + 1e-9) / 10 ** n,
        ls = lifeBC,
        // PoB ModStore PercentStat: '장착한 방어구 아이템 방어도의 N%'는 투구·갑옷·장갑·장화만, 아이템마다 올림
        ia = q => ['h', 'b', 'g', 't'].reduce((a, p) => a + Math.ceil((part[p][0] * q) / 100 - 1e-9), 0);
      // PoB CalcSetup 70: 상태 이상 한계치 기본값은 생명력의 50% 올림, 에너지 보호막 비례분은 내림 (CalcDefence 2027, 2822)
      let st = (YF.stes ? (es * YF.stes) / 100 : ls) + Y.st,
        ai = Math.ceil(lifeBC * 0.5 - 1e-9) + Y.ai;
      const th = YF.thm ? mana : es;
      st += Math.floor((th * Y.esS) / 100 + 1e-9);
      ai += Math.floor((th * Y.esA) / 100 + 1e-9);
      for (const [k, q] of YF.ta || [])
        if (k === 'stun') st += ia(q);
        else ai += ia(q);
      for (const [k, p] of YF.lo || []) {
        const q = Math.min(part[p][0], part[p][1]);
        if (k === 'stun') st += q;
        else ai += q;
      }
      if (YF.eva) ai += (ev * YF.eva) / 100;
      if (YF.acr) Y.aiI += RS ? RS.t[3] : 0;
      const bmx = YF.bmax || Math.min(90, 50 + (YF.bmr ? 0 : Y.blM)),
        b0 = YF.bbase && part.bl ? YF.bbase : part.bl || 0,
        bt = rd((b0 + Y.bl) * (1 + Y.blI / 100)),
        ms = YF.mse
          ? 1 + Math.min(YF.mse[2], YF.mse[0] + Math.floor(ev / YF.mse[1])) / 100
          : rd((1 - (YF.nop ? 0 : pen) / 100) * (1 + Y.ms / 100), 3);
      // 활력 보조 젬: 분당 생명력 재생 % / 60 (PoB SkillStatMap support_vitality_life_regeneration_rate_per_minute_%)
      // 보조 젬 버프는 같은 젬이 여러 스킬에 있어도 한 번만 (PoB 같은 이름 버프)
      const bufS = (k, X = [...r.F, ...r.S.use]) => {
          const B = new Map();
          for (const z of X.filter(z => !z.off).flatMap(z => [...(z.sup || []), ...(z.lin || [])]))
            if (z.s) for (const w of z.s.s) if (w[0] === k) B.set(z.s.n, Math.max(B.get(z.s.n) || 0, w[1]));
          return [...B.values()].reduce((a, b) => a + b, 0);
        },
        vit = bufS('support_vitality_life_regeneration_rate_per_minute_%') / 60;
      const rb = Y.rg + (life * (Y.rgP + vit)) / 100 + (YF.rgE ? esR * YF.rgE : 0) + (YF.rgN ? Math.floor(A.int / YF.rgN[1]) * YF.rgN[0] : 0),
        // 악마 형상: 악마 불꽃 중첩마다 분당 생명력 손실 (PoB DemonFormPlayer demon_form_life_loss_per_minute_per_stack, 패시브가 주는 레벨 20)
        cfD = r.IM?.cfg,
        dfL =
          YF.dfm && !(cfD && cfD.inDemonForm === false)
            ? ((D.CL?.['Demon Form']?.demon_form_life_loss_per_minute_per_stack?.[19] || 0) / 60) * (cfD && cfD.demonFormStacks > 0 ? Math.min(10, cfD.demonFormStacks) : 10)
            : 0,
        // 광폭화: 분노당 분당 최대 생명력 6% 손실 (PoB BerserkPlayer constantStats, 분노 = PoB 설정 분노 수)
        bzL = [...r.F, ...r.S.use].some(z => !z.off && z.g.n === 'Berserk') && cfD && cfD.multiplierRage > 0 ? (6 / 60) * cfD.multiplierRage : 0,
        rg = YF.nor ? 0 : rd(rb * (1 + Y.rgI / 100), 1) - (life * ((YF.dg || 0) + bzL)) / 100 - dfL;
      return {
        stn: st * (1 + Y.stI / 100),
        ail: ai * (1 + Y.aiI / 100),
        blk: YF.nob ? 0 : Math.min(bt, bmx),
        blx: bmx,
        blo: Math.max(0, bt - bmx),
        ms,
        pen: YF.nop ? 0 : pen,
        msi: Y.ms,
        rg,
        // 보호막 재충전: 잃은 뒤 4초부터 초당 12.5% (메카닉 자료 키워드 ESRecharge)
        rc: {
          ps: YF.norc ? 0 : es * 0.125 * Math.max(0, 1 + Y.rcI / 100),
          delay: Math.max(0, (YF.rcB ?? 4) - Y.rcD) / Math.max(0.1, 1 + Y.rcF / 100)
        },
        fk: flaskPs(Y, YF, lv, life, es),
        // 굴절 수치(rt)와 막는 비율(ef): PoB CalcDefence 1616~1622, 기본 40%
        ux: {
          rt: ((ev * Y.dfE + ar * Y.dfA) / 100) * Math.max(0, 1 + Y.dfI / 100) + Y.dfF,
          ef: Math.max(0, Math.min(100, 40 + Y.dfP)) / 100,
          ls: Math.min(75, Y.ls) / 100,
          rcp: Math.min(60, Y.rcp) / 100,
          // 피해 비중은 생존력과 같다: 물리 40%, 원소 40%, 카오스 20%
          avo: (Y.avo[0] * 0.4 + ((Y.avo[1] + Y.avo[2] + Y.avo[3]) * 0.4) / 3 + Y.avo[4] * 0.2) / 100,
          ev2: !!YF.ev2,
          // 초당 생명력 흡수(lk)와 적중 시 생명력(loh). 카오스 면역은 생명력이 1이라 보호막 흡수로 바뀔 때만 쓸모가 있다
          ...leech(),
          // 흡수 말고는 생명력을 회복할 수 없음
          olk: YF.olk ? Math.max(rg, 1e-9) : 0
        },
        zo: !!YF.zo,
        mom: Y.mom || 0,
        mrg:
          ((YF.nmr ? 0 : mana * 0.04) + (life * Y.mrL) / 100) *
            Math.max(
              0,
              1 +
                (Y.mrI + bufS('support_clarity_mana_regeneration_rate_+%', [{ sup: r.U.main || [] }, ...r.F, ...r.S.use])) /
                  100
            ) *
            (YF.mrM ?? 1) *
            (r.IM?.cfg?.buffArcaneSurge ? 1.2 : 1) - // PoB CalcDefence 1718: 비전 쇄도 마나 재생 20% 증폭
          (mana * Y.mrX) / 100,
        cost
      };
    }
    // 주력 스킬 한 번 쓰는 값 (PoB 순서: 보조 젬 배율 → 전환 → 증가 → 증폭 → 효율)
    function cost(lvl) {
      const g = P.g;
      if (!g || (!g.mc && !g.oc)) return null;
      const sp = (r.U.main || []).map(z => z.s),
        ks = new Map(sp.flatMap(s => s.s)),
        bm = K.has('Blood Magic') || YF.bm || ks.has('base_skill_cost_life_instead_of_mana_%'),
        mult = Math.floor(sp.reduce((a, s) => a * (1 + (s.m || 0) / 100), 1) * 1e4 + 1e-6) / 1e4,
        aL = a => (Array.isArray(a) ? a[Math.min(a.length, Math.max(1, lvl)) - 1] : a || 0),
        oc = g.oc || {},
        c0 = g.mc ? aL(g.mc) / (g.mpm ? 60 : 1) : 0;
      const xm =
        k0.spell && !gst.includes('Channel')
          ? (r.S.use.filter(z => !z.off).some(z => z.g.n === 'Archmage') ? 6.1 : 0) +
            (Z.asc.includes(34419) && r.o.asc === 'Infernalist' ? 6.1 : 0)
          : 0;
      let mb = Math.round(c0 * 100) / 100 + (g.mpm ? 0 : (mana * (Y.pm + xm)) / 100),
        lb = g.mpm ? 0 : (life * Y.pl) / 100,
        cm = 1;
      for (const s of sp)
        for (const [k, q] of s.s) {
          if (k === 'support_inspiration_cost_+%_final') cm *= 1 + q / 100;
          if (k === 'base_mana_cost_efficiency_+%') Y.ce.mana += 0;
        }
      const zm = sp.reduce((a, s) => a + s.s.reduce((b, [k, q]) => b + (k === 'base_mana_cost_efficiency_+%' ? q : 0), 0), 0);
      let mf = Math.floor(mb * mult + 1e-6),
        lf;
      const h = Math.min(100, Y.hy) / 100;
      if (bm) {
        lf = Math.floor((lb + mb) * mult + 1e-6);
        mf = 0;
      } else lf = Math.round(lb * mult + Math.round(mf * h) + (Math.floor(mb * mult + 1e-6) * Y.add) / 100);
      const fin = (v, k) => {
        const i = Y.ci[k] + Y.ci.all;
        v *= 1 + i / 100;
        v = i < 0 ? Math.ceil(v - 1e-6) : Math.floor(v + 1e-6);
        if (k === 'mana' && YF.md) v *= 2;
        v = cm < 1 ? Math.ceil(cm * v - 1e-6) : Math.floor(cm * v + 1e-6);
        v /= 1 + (Y.ce[k] + Y.ce.all + (k === 'mana' ? zm : 0)) / 100;
        return g.mpm ? v : Math.round(v);
      };
      let M_ = fin(mf, 'mana');
      if (h && !bm) M_ = Math.floor((1 - h) * M_ + 1e-6);
      const lo = oc.Life ? fin(Math.floor(aL(oc.Life) * mult + 1e-6), 'life') : 0,
        me = 1 / (1 + (Y.ce.mana + Y.ce.all + zm) / 100),
        xs =
          (aL(oc.ManaPerMinute) / 60) * mult * cm * (1 + (Y.ci.mana + Y.ci.all) / 100) * me * (YF.md ? 2 : 1) +
          (mana * aL(oc.ManaPercentPerMinute)) / 6000;
      const R9 = {
        mana: g.mc ? Math.max(0, M_) : 0,
        life: (g.mc ? Math.max(0, lf > 0 ? fin(lf, 'life') : 0) : 0) + lo,
        ps: !!g.mpm,
        manaS: bm ? 0 : xs,
        lifeS: bm ? xs : 0,
        ward: Math.floor(aL(oc.Ward) * mult + 1e-6),
        rage: k0.attack || k0.spell ? Y.rage : 0,
        rageS: (aL(oc.RagePerMinute) / 60) * mult,
        div: 0
      };
      if (YF.dv) {
        R9.div = R9.mana + R9.life;
        R9.mana = R9.life = 0;
      }
      return R9;
    }
    ward = wdV;
    return {
      ...A,
      hx: { pool, chP, ar: a, ae: CO.ae, pdr: Math.min(90, CO.pdr), rp: [0, 1, 2, 3].map(rp) }, // 최대 피격 한계 계산 근거
      ward,
      life,
      mana,
      mc: {
        f: 30 + 4 * lv + A.int * IB * (NI.int ? 0 : 2) + F.mana,
        i: I.mana,
        m: M.mana,
        t: mana,
        eb: K.has('Eldritch Battery') ? ebm : 0,
        no: K.has('Blood Magic')
      },
      es: Math.round(es),
      ar: Math.round(ar),
      ev: Math.round(ev),
      res,
      hit,
      ch,
      ph,
      dr: ph ? a / (a + 10 * ph) : 0,
      part,
      cond,
      incL: I.life,
      leech,
      ...more()
    };
  };
  dfn.base = (r, nodes, uni) => dfn(r, nodes, uni, null, undefined, null, true);
  return dfn;
}
// 생명력 플라스크가 초당 채우는 양. 플라스크 수치는 PoB Data/Bases/flask.lua: [요구 레벨, 회복량, 지속시간, 최대 충전], 한 번에 충전 10
// 자체 규칙: 60초 싸움에서 가득 찬 플라스크로 시작한다고 본다(자료에 전투 길이가 없음). 한 번에 채우는 양은 최대 생명력을 넘지 못한다
const FLASK = [[1, 50, 3, 60], [10, 150, 4, 70], [16, 260, 5, 75], [23, 340, 4, 75], [30, 450, 4, 75], [40, 710, 5, 75], [50, 840, 4, 75], [60, 920, 3, 75]], FIGHT = 60;
function flaskPs(Y, YF, lv, life, es) {
  if (YF.nofk) return 0;
  const [, heal, dur, max] = FLASK.filter(z => z[0] <= Math.max(1, lv)).pop();
  const charges = max + Y.fkG * FIGHT * Math.max(0, 1 + Y.fkC / 100), use = 10 * Math.max(0.1, 1 - Y.fkU / 100) * Math.max(0.1, 1 - Y.fkN / 100);
  return (Math.min(charges / use, FIGHT / dur) * Math.min(heal * Math.max(0, 1 + Y.fkL / 100) * Y.fkM, life + (YF.fkE ? es : 0))) / FIGHT;
}
// 적의 흡수 저항 (PoB Data/Misc.lua monsterLeechResistanceTable, 만분율). 31레벨부터, 그 아래는 0
const LEECHR = [
  248, 638, 987, 1416, 1835, 2246, 2634, 3013, 3384, 3742, 4077, 4405, 4717, 5022, 5307, 5453, 5601, 5749, 5892, 6038, 6178, 6314, 6453, 6586, 6718,
  6848, 6973, 7097, 7218, 7336, 7453, 7565, 7674, 7781, 7884, 8003, 8119, 8227, 8332, 8432, 8528, 8619, 8706, 8789, 8867, 8942, 9013, 9080, 9144,
  9204, 9262, 9316, 9367, 9415, 9460, 9502, 9542, 9579, 9613, 9645, 9675, 9703, 9729, 9752, 9775, 9795, 9814, 9831, 9847, 9861
];
// 초당 생명력 흡수 (PoB CalcOffence 4750~4875, 5271~5400): 한 방에서 흡수한 양을 1초에 걸쳐 회복하고, 여러 건 가운데 가장 큰 것만 적용된다
// 한 방은 4만까지만 친다. 피해 폭은 평균으로 본다 (자체 규칙). 토템과 소환수의 피해는 플레이어가 흡수하지 못한다
function leechPs(h, P, Y, YF) {
  const k = P.k.attack ? Y.lc.attack : P.k.spell ? Y.lc.spell : null;
  if (!h || !k || !(h.hit > 0) || !(h.n > 0) || P.minion || P.k.totem) return 0;
  let w = 0;
  for (const t in h.by) {
    const el = t === 'fire' || t === 'cold' || t === 'lightning';
    w += h.by[t] * ((k.all || 0) + (el ? k.elemental || 0 : 0) + (t === 'physical' && YF.lcP ? 0 : k[t] || 0) + (Y.lcB[t] ? k.physical || 0 : 0));
  }
  if (!(w > 0)) return 0;
  const sum = Object.values(h.by).reduce((a, b) => a + b, 0),
    speed = Math.max(0.01, Math.max(0, 1 + Y.lrI / 100) * Y.lrM),
    n = h.n / speed,
    base = h.hit / (1 + h.cc * h.cb),
    crit = 1 - Math.pow(1 - h.cc, Math.max(1, n)),
    one = crit * Math.min(40000, base * (1 + h.cb)) + (1 - crit) * Math.min(40000, base);
  return (w / sum / 100) * one * Math.max(0, 1 + Y.lcI / 100) * Y.lcM * (1 - (LEECHR[Math.round(h.lv) - 31] || 0) / 1e4) * speed * Math.min(1, n);
}
// 생존력 한 숫자: 한 방에 버티는 피해(물리 40%, 원소 40%, 카오스 20%)에 회피, 막기, 재생, 한계치를 곱한 값
const MACC = [
  32, 35, 39, 43, 48, 52, 57, 62, 67, 72, 78, 84, 90, 96, 103, 110, 117, 124, 132, 140, 149, 158, 167, 176, 186, 196, 207, 218, 230, 242,
  254, 267, 281, 295, 309, 325, 340, 356, 373, 391, 409, 428, 447, 468, 489, 511, 533, 557, 581, 606, 632, 659, 688, 717, 747, 778, 810,
  844, 878, 914, 951, 990, 1030, 1071, 1114, 1158, 1204, 1251, 1300, 1351, 1403, 1457, 1514, 1572, 1632, 1694, 1758, 1824, 1893, 1964, 2038,
  2114, 2192, 2273, 2357, 2444, 2534, 2626, 2722, 2821, 2923, 3029, 3138, 3251, 3368, 3488, 3613, 3741, 3874, 4011
];
// 생존력의 비중. 자료에 근거가 없어 정한 값들이라 한곳에 모았다 (자체 규칙). 유저가 많이 쓰는 방어 방식과 맞춰 고친다
//   hit 초당 맞는 횟수, ev 회피 비중, blk 막기 비중, es 보호막 1의 값(생명력 1 기준), fk 플라스크 회복의 비중
//   rec 회복을 몇 초치로 볼지, cap 회복으로 오르는 최대 비율, ph·pool·ch 한 방 물리·전체 양·카오스의 비중, lim 기절·상태 이상 한계치
// 값은 진화 방식으로 학습했다 (2027-01-01, 직업·스킬 35개, 두 번째 학습. 학습에 안 쓴 전직에서 19개 → 21개 일치).
// 화력과 생존에 몇 점씩 줄지는 engine.js SCORE(10만점 표)에서 정한다
const SURV_W = { hit: 0.74, ev: 0.78, blk: 0.5, es: 1.2, fk: 1.45, rec: 15, cap: 1.6, ph: 0.16, pool: 0.14, ch: 0.44, lim: 0.02 };
function makeSurv(DFN, W = { ...SURV_W }) {
  // [기본 생존, 회복 배율]
  const two = (d, lv, ci) => {
    const p0 = Math.max(1, d.life + d.es),
      fm = Math.min(100, d.mom || 0) / 100,
      le = fm ? Math.min(d.life + d.mana, fm < 1 ? d.life / (1 - fm) : 1e9) : d.life,
      p = Math.max(1, le + d.es * W.es),
      ch = d.ch === Infinity || ci ? p : Math.max(1, le + (d.es * W.es) / 2),
      a = MACC[Math.max(0, Math.min(82, lv) - 1)],
      u = d.ux || {},
      ch5 = e => 1 - Math.max(0.05, Math.min(1, (a * 1.25) / (a + e * 0.3))),
      // 최근 4초 동안 맞지 않았을 확률
      calm = Math.exp(-4 * W.hit * (1 - ch5(d.ev)) * (1 - (d.blk || 0) / 100)),
      ev = u.ev2 ? ch5(d.ev) * (1 - calm) + ch5(2 * d.ev) * calm : ch5(d.ev),
      // 굴절 확률 (PoB calcs.deflectChance)
      df = u.rt >= 1 ? Math.max(0, Math.min(0.95, 1 - Math.round((a / (a + u.rt * 0.12)) * 150 - 50) / 100)) * u.ef : 0,
      // 굴절·회피 확률 계열은 회피와 같은 비중(W.ev)으로 본다. 되돌려 받는 회복은 8초에 걸쳐 오므로 절반만 친다 (자체 규칙)
      ux = 1 / ((1 - W.ev * df) * (1 - (u.ls || 0) * calm) * (1 - W.ev * Math.min(0.9, u.avo || 0)) * (1 - 0.5 * (u.rcp || 0))),
      // 재충전은 맞지 않고 delay초를 버텨야 시작된다. 맞는 간격이 무작위라고 보면 재충전 중인 시간 비율은 exp(-초당 맞는 횟수 × delay). 회피와 막기가 맞는 횟수를 줄인다
      rc = d.rc && d.rc.ps > 0 ? d.rc.ps * Math.exp(-W.hit * (1 - ev) * (1 - (d.blk || 0) / 100) * d.rc.delay) : 0;
    return [
      ((Math.pow(Math.max(1, (d.ph * p) / p0), W.ph) * Math.pow(p, W.pool) * Math.pow(ch, W.ch)) /
        ((1 - W.ev * ev) * (1 - (W.blk * d.blk) / 100))) *
        Math.pow(Math.max(0.2, d.stn / p0), W.lim) *
        Math.pow(Math.max(0.2, d.ail / p0), W.lim) *
        ux,
      // 회복은 많아질수록 덜 보탬이 된다
      1 + W.cap * (1 - Math.exp((-(Math.max(0, d.rg - (u.olk || 0)) + rc + (u.olk ? 0 : (d.fk || 0) * W.fk) + (u.lk || 0) + (u.loh || 0)) * W.rec) / p / W.cap))
    ];
  };
  const of = (d, lv, ci) => two(d, lv, ci).reduce((a, b) => a * b);
  // 켜 둔 방어용 정신력 스킬. 수치는 PoB Data/Skills(20레벨)와 스킬 설명. 늘 켜져 있지 않은 것은 맞는 빈도로 평균을 낸다
  // 화면의 방어 수치(DFN)에는 넣지 않는다 (PoB도 설정을 켜야 넣는다)
  const guard = (r, d, lv = r.o.lv) => {
    const on = new Set([...(r.S?.use || []), ...(r.F || [])].filter(z => !z.off).map(z => z.g.n));
    if (!on.has('Ghost Dance') && !on.has('Wind Dancer') && !on.has('Magma Barrier')) return d;
    const q = { ...d },
      a = MACC[Math.max(0, Math.min(82, lv) - 1)],
      // 초당 실제로 맞는 횟수
      hits = () => W.hit * Math.max(0.05, Math.min(1, (a * 1.25) / (a + q.ev * 0.3))) * (1 - (q.blk || 0) / 100);
    // 마그마 장벽: 막기 확률 25% 증가
    if (on.has('Magma Barrier') && q.blk > 0) q.blk = Math.max(q.blk, Math.min(75, q.blk * 1.25));
    // 바람의 무희: 1.12초마다 한 단계, 단계당 회피 10% 증폭, 최대 3단계, 맞으면 모두 사라진다. 마지막으로 맞은 뒤 k단계가 차 있을 확률의 합
    if (on.has('Wind Dancer')) {
      const h = hits();
      q.ev *= 1 + 0.1 * [1, 2, 3].reduce((n, k) => n + Math.exp(-h * 1.12 * k), 0);
    }
    // 혼의 춤: 맞으면 장막 하나를 잃고, 4초 동안 초당 회피의 2%만큼 보호막 재생. 장막은 최대 3개에서 시작해 10.1초마다 하나씩 찬다
    if (on.has('Ghost Dance') && q.es > 0) q.rg = Math.max(0, q.rg) + 0.02 * q.ev * (1 - Math.exp(-4 * Math.min(hits(), 3 / FIGHT + 1 / 10.1)));
    return q;
  };
  // 로그로 나눈 [기본 생존, 회복, 생존 추가 기제]. 추가 기제는 정신력 스킬을 켰을 때와 껐을 때의 차이다
  const split = (r, L, uni, d = DFN(r, L, uni || {}, null)) => {
    const a = two(d, r.o.lv, r.P.ci),
      g = guard(r, d),
      // 보호막형은 이름대로 보호막이 생명력 이상이어야 한다. 모자란 만큼 깎아 패시브·장비·고유가 모두 그쪽으로 고르게 한다 (자체 규칙)
      es = r.P.sv === 'es' && d.es < d.life ? Math.log(Math.max(1, d.es) / d.life) : 0;
    return [Math.log(a[0]) + es, Math.log(a[1]), g === d ? 0 : Math.log(of(g, r.o.lv, r.P.ci)) - Math.log(a[0]) - Math.log(a[1])];
  };
  // 한 숫자로 합친 생존력. 회복과 추가 기제의 비중(P.wr, P.wa)은 10만점 표에서 온다 (기본 생존 = 1)
  const join = (x, P) => Math.exp(x[0] + (P.wr ?? 1) * x[1] + (P.wa ?? 1) * x[2]);
  return { of, W, guard, split, join, run: (r, L, uni, d) => join(split(r, L, uni, d), r.P) };
}
if (typeof module !== 'undefined') module.exports = { makeDef, makeSurv };
