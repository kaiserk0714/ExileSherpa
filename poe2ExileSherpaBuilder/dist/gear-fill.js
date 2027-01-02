// 희귀 장비 옵션 고르기: 생성 화면·가이드·시뮬레이션이 같이 쓰는 한 곳
// 자료: 메카닉 affixes (G 옵션 단계, W 등장 조건, B 베이스 태그). 여기에 없는 옵션은 고르지 않는다
// 점수: 패시브와 생존 방식을 고를 때와 같다. 화력 offW × log(DPS) + 생존 svW × log(생존력)
// 저항은 resist.js가 남은 접미 자리에 나눠 넣으므로, 저항이 들어갈 자리를 남기고 나머지 접두·접미를 고른다
function makeGearFill(D, E, M, RES, K) {
  const G = [], W = new Map(), B = new Map();
  for (const x of M.raw.affixes) {
    if (x.group === 'G') G.push({ id: x.id, name: x.raw[0], type: x.raw[1], tiers: x.raw[2], off: !!x.raw[4] });
    else if (x.group === 'W') W.set(+x.key, x.raw);
    else if (x.group === 'B') B.set(x.key, x.raw);
  }
  if (!G.length || !W.size || !B.size) throw new Error('메카닉 자료에 장비 옵션(affixes)이 없어 장비를 고를 수 없어요');
  const NUM = /[+-]?(?:\([\d.]+-[\d.]+\)|\d+(?:\.\d+)?)/g,
    tkey = l => l.replace(NUM, '#').toLowerCase();
  // 한글 문구: 게임 자료(D.S)의 같은 문구, 추천 틀 문구
  let KO = null;
  const EL = { Fire: '화염', Cold: '냉기', Lightning: '번개', Chaos: '카오스', Physical: '물리', Elemental: '원소' };
  const PAT = [
    [/^\+(\d+) to maximum (Life|Mana|Energy Shield)$/, m => `${{ Life: '생명력', Mana: '마나', 'Energy Shield': '에너지 보호막' }[m[2]]} 최대치 +${m[1]}`],
    [/^\+(\d+) to (Armour|Evasion Rating|Accuracy Rating|Stun Threshold|Spirit|Strength|Dexterity|Intelligence|all Attributes)$/, m => `${{ Armour: '방어도', 'Evasion Rating': '회피', 'Accuracy Rating': '정확도', 'Stun Threshold': '기절 한계치', Spirit: '정신력', Strength: '힘', Dexterity: '민첩', Intelligence: '지능', 'all Attributes': '모든 능력치' }[m[2]]} +${m[1]}`],
    [/^(\d+)% increased (Armour|Evasion Rating|Energy Shield|Armour and Evasion|Armour and Energy Shield|Evasion and Energy Shield|Armour, Evasion and Energy Shield)$/, m => `${{ Armour: '방어도', 'Evasion Rating': '회피', 'Energy Shield': '에너지 보호막', 'Armour and Evasion': '방어도 및 회피', 'Armour and Energy Shield': '방어도 및 에너지 보호막', 'Evasion and Energy Shield': '회피 및 에너지 보호막', 'Armour, Evasion and Energy Shield': '방어도, 회피 및 에너지 보호막' }[m[2]]} ${m[1]}% 증가`],
    [/^Adds (\d+) to (\d+) (\w+) Damage$/, m => `${EL[m[3]]} 피해 ${m[1]}~${m[2]} 추가`],
    [/^Adds (\d+) to (\d+) (\w+) damage to Attacks$/i, m => `공격 시 ${EL[m[3]]} 피해 ${m[1]}~${m[2]} 추가`],
    [/^Gain (\d+)% of Damage as Extra (\w+) Damage$/, m => `피해의 ${m[1]}%를 추가 ${EL[m[2]]} 피해로 획득`],
    [/^\+(\d+) to Level of all (\w+) Spell Skills$/, m => (EL[m[2]] ? `모든 ${EL[m[2]]} 주문 스킬 레벨 +${m[1]}` : '')]
  ];
  function ko(l) {
    for (const [re, f] of PAT) { const m = l.match(re), t = m && f(m); if (t) return t; }
    if (!KO) { KO = new Map(); for (const s of D.S) if (s[1] && !KO.has(tkey(s[0]))) KO.set(tkey(s[0]), s[1]); }
    const k = KO.get(tkey(l));
    if (!k) return '';
    const n = l.match(/\d+(?:\.\d+)?/g) || [];
    let i = 0;
    return k.replace(/\(-?[\d.]+-[\d.]+\)|\d+(?:\.\d+)?/g, v => n[i++] ?? v);
  }
  // 범위의 가운데 값에 완성도(기본 0.75)를 곱한다. 범위가 없는 옵션(이동 속도, 스킬 레벨)은 그 단계 값 그대로다
  const roll = (l, q) => {
    if (!/\([\d.]+-[\d.]+\)/.test(l)) return l;
    return l.replace(/\(([\d.]+)-([\d.]+)\)|\d+(?:\.\d+)?/g, (t, a, b) => {
      const v = a === undefined ? +t : (+a + +b) / 2;
      return /to Level of/.test(l) ? Math.round(v) : /per Second$/i.test(l) && v < 2 ? +(v * q).toFixed(2) : v < 10 && /Critical Hit Chance$/.test(l) ? +(v * q).toFixed(1) : Math.max(1, Math.round(v * q));
    });
  };
  const memo = new Map();
  // 그 베이스에 붙는 옵션마다 아이템 레벨 안에서 가장 높은 단계
  function affixes(base, lv, q) {
    const k = base + '|' + lv + '|' + q;
    if (memo.has(k)) return memo.get(k);
    const tags = new Set([...(B.get(base) || []), 'default']), out = [];
    if (B.has(base))
      for (const g of G) {
        if (g.off) continue;
        let top = null;
        for (const t of g.tiers) {
          const w = (W.get(t[2]) || []).find(z => tags.has(z[0]));
          if (t[0] <= lv && w && w[1] > 0 && (!top || t[0] >= top[0])) top = t;
        }
        if (!top) continue;
        const mods = top[1].map(l => roll(l, q)).map(l => [l, ko(l)]);
        if (mods.every(m => m[1])) out.push({ group: g.name, type: g.type, lv: top[0], mods, src: g.id });
      }
    memo.set(k, out);
    return out;
  }
  const RESL = /Resistance/, MOVE = /increased Movement Speed$/, SPIRIT = /to Spirit$/;
  const sizes = lv => (lv <= 5 ? [1, 1, 1] : lv <= 15 ? [1, 1, 2] : lv <= 32 ? [2, 2, 3] : lv < 65 ? [2, 2, 4] : [3, 3, 6]); // 접두, 접미, 합계
  const midl = l => l.replace(/\((-?[\d.]+)-(-?[\d.]+)\)/g, (_, a, b) => +((+a + +b) / 2).toFixed(1));
  const copy = (r, L) => Object.assign(L.map(s => ({ ...s, m0: undefined, mods: s.mods.map(m => [...m]) })), { swap: r.E.swap });
  // 화력과 생존 점수. offW를 주면 그 값을 쓴다(주력 스킬이 없는 가이드 구간은 0)
  const score = (r, L, uni, offW) => {
    const P = r.P, w = offW ?? P.offW, v = E.opt.rate({ ...r, E: L }, uni);
    return v && (v[0] > 0 || !w) && v[1] > 0 ? (w ? w * Math.log(v[0]) : 0) + P.svW * Math.log(v[1]) : -1e9;
  };
  // 저항을 나눠 넣은 결과와 모자란 저항의 점수. 생존력(def.js)과 같은 비중: 원소 40%, 카오스 20%. 받는 피해는 (1 - 저항)에 비례한다
  const resist = (r, L, uni) => {
    const z = { ...r, E: copy(r, L) }, t = RES.solve(z, [{ nodes: r.T.order, slots: z.E, uni: uni || {} }])[0];
    let gap = 0, pts = 0;
    t.cap.forEach((c, i) => {
      if (i === 3 && (r.P.ci || t.imm)) return;
      const v = Math.min(c, t.t[i]);
      gap += c - v;
      pts += (i === 3 ? 0.2 : 0.4 / 3) * Math.log(25 / (100 - v)); // 기본 최대치 75%를 기준으로, 최대 저항이 오르면 더 준다
    });
    return { E: z.E, gap, pts: pts * r.P.svW, t };
  };
  const SEEN = new WeakMap(); // 빌드(P)마다 옵션의 첫 이득
  // o: { uni 이미 정한 고유, only 고칠 부위(없으면 전부), offW }
  function fill(r, o = {}) {
    const uni = o.uni || {}, can = s => !uni[s.id] && (!o.only || o.only.has(s.id));
    const lv = r.o.lv, q = Math.max(0.3, Math.min(1, +r.o.q || 0.75)), [mP, mS, mx] = sizes(lv), log = [], P = r.P;
    const wear = L => Object.assign(L, { swap: r.E.swap });
    let cur = wear(r.E.map(s => (can(s) ? { ...s, m0: undefined, mods: [] } : s)));
    const own = r.E.filter(can);
    const cnt = new Map(cur.map(s => [s.id, { P: 0, S: 0, g: new Set() }]));
    const val = L => score(r, L, uni, o.offW);
    // 계산에 안 잡히는 옵션(마나 등)은 패시브와 같은 문구 점수로 본다 (calc.js objective와 같은 460 기준)
    const soft = a => a.mods.reduce((n, m) => n + (/maximum Mana|Mana Regeneration|Movement Speed/.test(m[0]) ? E.lineScore(m[0], P) : 0), 0) / 460;
    const put = (L, id, a) => wear(L.map(s => (s.id === id ? { ...s, mods: [...s.mods, ...a.mods] } : s)));
    const room = (id, t) => { const c = cnt.get(id); return c.P + c.S < mx && c[t] < (t === 'P' ? mP : mS); };
    const add = (s, a, gain, why) => { cur = put(cur, s.id, a); const c = cnt.get(s.id); c[a.type]++; c.g.add(a.group); log.push({ slot: s.id, group: a.group, type: a.type, gain, why, mods: a.mods, src: a.src }); };
    const list = s => affixes((s.base || [])[0], Math.min(82, lv), q).filter(a => !cnt.get(s.id).g.has(a.group));
    const isW = s => s.id === 'Weapon 1' || s.name === '보조 무기';
    // 1. 꼭 있어야 하는 것: 틀이 챙긴 정신력과 장화 이동 속도
    for (const s of own) {
      if (s.mods.some(m => SPIRIT.test(m[0]))) {
        const need = s.mods.find(m => SPIRIT.test(m[0])), a = list(s).find(a => a.mods.some(m => SPIRIT.test(m[0])));
        if (a) add(s, { ...a, mods: [need] }, 0, '정신력 필요');
      }
      if (s.id === 'Boots') { const a = list(s).find(a => a.mods.some(m => MOVE.test(m[0]))); if (a) add(s, a, 0, '이동 속도'); }
    }
    const gap = L => resist(r, L, uni).gap;
    // 2. 무기부터 부위마다 접두를, 3. 그다음 전체에서 이득이 큰 접미를 저항 자리가 남는 만큼 고른다
    // 옵션의 이득은 다른 옵션이 붙을수록 대개 줄어든다. 지난번에 잰 이득이 큰 것부터 다시 재다가, 지금까지의 1등이 남은 것들의 지난 이득(10% 여유)보다 크면 멈춘다
    const past = new Map();
    // 같은 빌드를 다시 채울 때는 지난번에 처음 잰 이득(30% 여유)에서 시작한다. 처음부터 전부 다시 재지 않아도 된다
    const first = new Map();
    const seen = SEEN.get(P) || new Map(), now = new Map();
    SEEN.set(P, now);
    const was = (s, a) => past.get(s.id)?.get(a) ?? (seen.has(s.id) && seen.get(s.id).has(a) ? Math.max(0.01, seen.get(s.id).get(a) * 1.3) : Infinity);
    const best = (S0, types) => {
      const b0 = val(cur); let top = null;
      const C = [];
      for (const s of S0) for (const a of list(s)) C.push([s, a, was(s, a)]);
      C.sort((x, y) => (x[2] === y[2] ? 0 : y[2] - x[2]));
      for (const [s, a, w] of C) {
        if (top && w * 1.1 + 1e-3 < top.g) break;
        if (!types.includes(a.type) || !room(s.id, a.type) || a.mods.some(m => RESL.test(m[0]) || SPIRIT.test(m[0]))) continue;
        if (a.type === 'S' && !isW(s) && !a.mods.every(m => RES.KEEP.test(m[0]))) continue; // 저항 배분이 자리를 세는 접미만
        const g = val(put(cur, s.id, a)) - b0 + soft(a);
        if (!past.has(s.id)) past.set(s.id, new Map());
        past.get(s.id).set(a, g);
        if (!now.has(s.id)) now.set(s.id, new Map(seen.get(s.id))), first.set(s.id, new Set());
        if (!first.get(s.id).has(a)) { first.get(s.id).add(a); now.get(s.id).set(a, g); }
        if (g > 2e-3 && (!top || g > top.g)) top = { s, a, g };
      }
      return top;
    };
    const ord = ['Weapon 1', 'Weapon 2', 'Body Armour', 'Helmet', 'Gloves', 'Boots', 'Amulet', 'Belt', 'Ring 1', 'Ring 2'];
    const S1 = own.sort((a, b) => ord.indexOf(a.id) - ord.indexOf(b.id));
    // 보호막을 먼저 쌓는 방식: 방어구는 보호막이 가장 많이 느는 접두부터 채운다. 보호막은 기본값·증가·패시브가 같이 있어야 값이 커져서,
    // 아래처럼 하나씩 점수를 비교하면 늘 생명력이 먼저 뽑힌다. 이렇게 만든 빌드와 아닌 빌드의 점수는 survive()가 비교한다
    if (P.sv === 'es') {
      const es = L => K.dfn({ ...r, E: L }, r.T.order, uni, null).es;
      for (const s of S1.filter(s => /^(Body Armour|Helmet|Gloves|Boots)$/.test(s.id))) for (;;) {
        const e0 = es(cur);
        let top = null;
        for (const a of list(s)) {
          if (a.type !== 'P' || !room(s.id, 'P') || a.mods.some(m => SPIRIT.test(m[0]))) continue;
          const g = es(put(cur, s.id, a)) - e0;
          if (g > 1 && (!top || g > top.g)) top = { a, g };
        }
        if (!top) break;
        add(s, top.a, top.g, '보호막');
      }
    }
    for (const s of S1) for (let t; (t = best([s], isW(s) ? ['P', 'S'] : ['P'])); ) add(t.s, t.a, t.g, '점수');
    const g0 = Math.min(gap(cur), gap(r.E)), no = new Set();
    for (;;) {
      const t = best(S1.filter(s => !isW(s) && !no.has(s.id)), ['S']);
      if (!t) break;
      if (gap(put(cur, t.s.id, t.a)) > Math.max(g0, gap(cur))) { no.add(t.s.id); continue; }
      add(t.s, t.a, t.g, '점수');
    }
    return { E: cur, log };
  }
  // ── 고유 ──
  // 계산이 못 읽는 문구 가운데 이 빌드에 불리한 것 (자체 규칙: 고유 500개의 문구를 하나씩 보고 정함). 단어만 보고 막으면 "실명되지 않음" 같은 이로운 문구까지 걸린다
  // [문구, 이 빌드가 걸리는 조건]
  const HARM = [
    [/^can't use other rings$|^you are (?:blind|cursed with)|^you have no life regeneration|^cannot use (?:life flasks|warcries)$/i],
    [/^life recovery other than flasks cannot|^mana recovery other than regeneration cannot|^every rage also grants .*damage taken$/i],
    [/^-\d+% to all elemental resistances per|^\d+% of (?:fire|cold|lightning) damage from hits taken as physical|^chaos resistance is zero/i, r => !r.P.ci],
    [/^you have no spirit/i, r => [...(r.S?.use || []), ...(r.F || [])].some(z => !z.off)],
    [/^cannot evade enemy attacks|% reduced evasion/i, (r, d) => d.ev > 2000],
    [/maximum energy shield per second$|damage taken(?: from hits)? bypasses energy shield|^cannot have energy shield|^damage over time bypasses your energy shield/i, (r, d) => d.es > 500],
    [/^cannot inflict elemental ailments/i, r => r.P.el?.fire || r.P.el?.cold || r.P.el?.lightning],
    [/^minions have \d.*reduced maximum life|^minions revive .*slower|damage taken on minion death$/i, r => r.P.minion],
    [/accuracy rating$/i, (r, d, l) => r.P.k.attack && /^-|reduced/.test(l)]
  ];
  const harm = (l, r, d = K.dfn(r, r.T.order, r.uq?.uni || {}, null)) => HARM.some(([re, on]) => re.test(l) && (!on || !!on(r, d, l)));
  const READ = /to Spirit$|Resistances?$|^Has \d|Movement Speed|^Grants Skill|Requirements|Rarity|Light Radius|^Leech.* as Life$|amount of Life Leeched$|^Leech Life \d|Life per Enemy Hit with Attacks$/;
  // 계산이 읽는 문구인지: 피해 계산(P1)이 읽거나, 방어 계산 결과가 달라지면 읽는 것이다
  const sign = d => JSON.stringify(d, (k, v) => (typeof v === 'function' ? undefined : v));
  function reader(r) {
    const seed = K.dfn.base(r, r.T.order, {}), d0 = sign(K.dfn(r, r.T.order, {}, null, undefined, seed)), m = new Map();
    return l => {
      if (READ.test(l)) return true;
      if (!m.has(l)) m.set(l, K.P1(l, r.P).length > 0 || sign(K.dfn({ ...r, xL: [l] }, r.T.order, {}, null, undefined, seed)) !== d0);
      return m.get(l);
    };
  }
  const lines = u => u.m.map(i => midl((D.S[i] || [''])[0]));
  const fits = (u, s) => {
    if (u.alt || u.sl !== s.sl) return false;
    if (s.id === 'Weapon 1' || s.name === '보조 무기') return u.ty + '|' + (u.su || '') === s.key;
    if (s.name === '화살통') return u.ty === 'Quiver';
    if (s.name === '집중구') return u.ty === 'Focus';
    if (s.name === '방패') return u.ty === 'Shield' && u.su !== 'Evasion';
    if (s.name === '버클러') return u.ty === 'Shield' && u.su === 'Evasion';
    return true;
  };
  // 보조 세트에 들 무기: 그 무기가 주는 스킬이 주력과 맞물릴 때. 근거를 같이 남긴다
  // 1) 스킬 설명에 "투사체를 복사"한다고 적혀 있고 주력이 그 무기로 쏘는 투사체 공격 (자체 규칙: 설명 문구로 판단)
  // 2) 주력의 보조젬이 쓰는 조건 가운데 지금 빌드가 못 만드는 것을 만들어 줌 (메카닉 skillConds, supportNeed)
  function swaps(r) {
    const g = r.P.g, T = new Set(g.st || []), w = (r.E.find(s => s.id === 'Weapon 1') || {}).key, out = [];
    if (r.o.lv < 65 || r.P.minion) return out; // 보조 세트를 따로 쓰는 것은 세트 포인트가 모이는 엔드게임부터
    const team = E.teamConds(r), need = new Set((r.U?.main || []).flatMap(z => M.supportNeed(g.n, z.s.n, { el: r.P.el, team, picked: r.U.main.map(q => q.s.n).filter(n => n !== z.s.n) }).miss || []));
    for (const u of D.U) {
      if (u.alt || u.sl !== '무기' || (u.l || 0) > r.o.lv || u.ty + '|' + (u.su || '') !== w) continue;
      for (const l of lines(u)) {
        const n = (l.match(/^Grants Skill: (?:Level .*?\d+\)? )?(.+)$/) || [])[1];
        if (!n || n === g.n) continue;
        const q = D.G.find(z => z.n === n) || D.GS?.[n] || M.find(n), d = (q && (q.d || '')) || '';
        if (T.has('Attack') && r.P.k.projectile && /cop(?:y|ied|ies)[^.]*projectile|projectiles?[^.]*cop(?:y|ied)/i.test(d)) out.push({ u, skill: n, why: '투사체 복사', self: 1 });
        else { const c = M.skillConds(n).filter(k => need.has(k)); if (c.length) out.push({ u, skill: n, why: `필요한 조건 생성: ${c.join(', ')}` }); }
      }
    }
    return out;
  }
  // 고가 고유는 자동으로 끼우지 않는다. 가이드의 90레벨 이상 구간만 후보로 둔다 (o.pricy)
  const PRICY = new Set(['Headhunter', 'Mageblood', "Kalandra's Touch", 'Temporalis', 'Astramentis', 'Morior Invictus', 'Rite of Passage', 'Seven-League Step', 'The Flame of Hope', 'The Hallowed Monarch', 'Benevolence', 'Agnar', "Atziri's Acuity", "Mahuxotl's Machination"]);
  // 희귀와 같은 점수로 고유를 비교한다. 한 번에 하나씩 가장 많이 오르는 것을 끼우고 다시 잰다
  // o: { uni 먼저 정한 고유, only 부위, pricy 고가 허용, max 개수(기본 제한 없음), prefer 공개 빌드에서 많이 쓰는 이름(차이가 작으면 우선), offW, among 이 고유들만 잰다 }
  function uniques(r, o = {}) {
    const d0 = K.dfn(r, r.T.order, {}, null), least = 0.01; // 점수 0.01은 화력이나 생존력 1%쯤
    const uni = { ...o.uni }, swap = swaps(r), sw = new Set(swap.map(z => z.u)), read = reader(r), pre = new Set(o.prefer || []), rows = [];
    const total = U => score(r, r.E, U, o.offW) + resist(r, r.E, U).pts;
    const slots = r.E.filter(s => !uni[s.id] && (!o.only || o.only.has(s.id)));
    const rare = total(uni);
    for (const s of slots) for (const u of D.U) {
      if ((o.among && !o.among.has(u)) || !fits(u, s) || (u.l || 0) > r.o.lv || sw.has(u) || (PRICY.has(u.n) && !(o.pricy && r.o.lv >= 90))) continue;
      const un = lines(u).filter(l => !read(l));
      rows.push({ s, u, unread: un, risk: un.filter(l => harm(l, r, d0)), d: total({ ...uni, [s.id]: u }) - rare });
    }
    // 보호막형은 이름대로 보호막이 생명력 이상이어야 한다. 그걸 깨는 고유는 쓰지 않는다
    if (r.P.sv === 'es') {
      const es = U => { const d = K.dfn(r, r.T.order, U, null); return d.es >= d.life; };
      if (es(uni)) for (const z of rows) if (z.d > -0.35 && !es({ ...uni, [z.s.id]: z.u })) z.risk.push('보호막 < 생명력');
    }
    let cur = rare;
    const ok = rows.filter(z => !z.risk.length && z.d > (pre.has(z.u.n) ? 0 : least)).sort((a, b) => b.d - a.d).slice(0, 24);
    for (let n = 0; n < (o.max ?? 20); n++) {
      let top = null;
      for (const z of ok) {
        if (uni[z.s.id] || Object.values(uni).includes(z.u)) continue;
        const d = total({ ...uni, [z.s.id]: z.u }) - cur;
        if (d > (pre.has(z.u.n) ? 0 : least) && (!top || d > top.d)) top = { z, d };
      }
      if (!top) break;
      uni[top.z.s.id] = top.z.u;
      cur += top.d;
    }
    return { uni, swap, rows: rows.sort((a, b) => b.d - a.d), rare, score: cur };
  }
  return { fill, affixes, uniques, swaps, resist, harm, reads: (l, r) => reader(r)(l) };
}
if (typeof module !== 'undefined') module.exports = makeGearFill;
