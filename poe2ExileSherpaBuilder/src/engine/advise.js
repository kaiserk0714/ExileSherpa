// 불러온 빌드 점검: 계산으로 확인되는 문제는 2(빨강), 취향일 수 있는 것은 1(노랑)
function makeAdvise(D, E, K, Z, RO) {
  // 빌드가 맞물리는 축: 고유 발동, 스킬, 보조 젬, 찍어 둔 노드에서 찾는다
  const SK = {
    stun: /heavy stun|stun buildup|heavily stun/,
    freeze: /\bfreez|frozen/,
    ignite: /\bignit|flammab/,
    shock: /\bshock(?!wave)/,
    bleed: /bleed|blood loss/,
    poison: /poison/,
    block: /\bblock/,
    crit: /critical/,
    charge: /(power|frenzy|endurance) charge/,
    rage: /\brage\b/,
    warcry: /warcr/,
    minion: /\bminion/
  };
  function themes(r, nodes, WU, syn) {
    const P = r.P,
      T = {},
      add = (k, v, w) => {
        if ((k === 'crit' && !P.crit) || (k === 'minion' && !P.minion) || (k === 'block' && !P.shield)) return;
        const z = T[k] || (T[k] = { k, s: 0, why: [] });
        z.s += v;
        if (w && !z.why.some(q => q[1] === w[1])) z.why.push([...w, v]);
      },
      bad = /on you\b|against you|threshold|cannot be|immune/;
    for (const id in WU)
      for (const f of E.effects(WU[id]))
        for (const k of f.k) if (SK[k] && !bad.test(f.t)) add(k, f.ty === 'trig' ? 3 : 1.5, ['u', WU[id].n, WU[id]]);
    const G = [[r.P.g, 2], ...r.F.map(z => [z.g, 1.2]), ...r.S.use.map(z => [z.g, 1.5])];
    for (const [g, v] of G) {
      const d = g.d.toLowerCase();
      if (g.st.includes('Warcry')) add('warcry', 3, ['g', g.n, g]);
      for (const k in SK) if (k !== 'warcry' && SK[k].test(d)) add(k, v, ['g', g.n, g]);
    }
    const sp0 = new Set();
    for (const [L, v] of [[r.U.main, 1.5], ...[...r.F, ...r.S.use].map(z => [[...(z.sup || []), ...(z.lin || [])], 1])])
      for (const z of L)
        if (!sp0.has(z.s)) {
          sp0.add(z.s);
          for (const k in SK) if (SK[k].test(z.s.d.toLowerCase())) add(k, v, ['g', z.s.n, z.s]);
        }
    const nl = (n, v) => {
      const t = (n._s || n.s)
        .map(i => D.S[i][0].toLowerCase())
        .filter(l => !bad.test(l))
        .join(' ; ');
      for (const k in E.BOOST) if (E.BOOST[k].test(t)) add(k, v, ['n', n.id, n]);
    };
    for (const i of nodes) {
      const n = N.get(i);
      if (n.t === 1) nl(n, 0.7);
    }
    for (const i of r.A.order) {
      const n = E.AN[r.o.asc].get(i);
      if (n.t === 1) nl(n, 1.5);
    }
    const L = Object.values(T).sort((a, b) => b.s - a.s),
      on = new Set(
        L.filter(z => z.s >= 2.4)
          .slice(0, 5)
          .map(z => z.k)
      );
    for (const k in syn || {}) syn[k] ? on.add(k) : on.delete(k);
    for (const k of on) if (!T[k]) L.push({ k, s: 0, why: [] });
    L.forEach(z => {
      z.on = on.has(z.k);
      z.why.sort((a, b) => b[3] - a[3]);
    });
    const near = new Set([...on, ...L.filter(z => z.s >= 1.5 && !(syn && syn[z.k] === 0)).map(z => z.k)]);
    return { L, on, near };
  }
  const nMatch = (n, on) => {
      const t = (n._s || n.s)
        .map(i => D.S[i][0].toLowerCase())
        .filter(l => !/on you\b|against you|reduced/.test(l))
        .join(' ; ');
      return [...on].find(k => E.BOOST[k] && E.BOOST[k].test(t));
    },
    sMatch = (s, on) => [...on].find(k => SK[k].test(s.d.toLowerCase()));
  // 주 스킬과의 시너지: 켜 둔 시너지, 주 스킬의 종류(강타·투사체 등), 주 스킬 피해를 키우는 약화
  const MK = {
    slam: ['Slam', /\bslams?\b|aftershock/],
    strike: ['Strike', /\bstrikes?\b/],
    projectile: ['Projectile', /projectile|\barrows?\b/],
    totem: ['Totem', /totem/],
    channel: ['Channel', /channel/],
    grenade: ['Grenade', /grenade/],
    minion: ['Minion', /\bminions?\b/]
  };
  // 'Totemable'(토템에 넣을 수 있음)은 토템 스킬이 아니다
  const isMK = (g, k) => g.st.some(w => (k === 'totem' ? w === 'SummonsTotem' : w.includes(MK[k][0])));
  const synOf = (s, r, on, sub) => {
    const t = s.d.toLowerCase(),
      t1 = t.replace(/^supports? [^,.]*(, |\. )/, ''),
      P = r.P,
      o = [...on].filter(k => SK[k].test(t1));
    const G0 = sub && sub.st ? sub : P.g;
    for (const k in MK) if (!o.includes(k) && isMK(G0, k) && MK[k][1].test(t)) o.push(k);
    if (sub && sub.st && sub.st.includes('Warcry') && !o.includes('warcry') && /warcr|empower/.test(t)) o.unshift('warcry');
    if (P.el.physical && /causing [^.]*to (also )?break (target )?armour|armour broken when hit/.test(t)) o.push('abreak');
    if (/exposure/.test(t) && /(inflict|apply) exposure/.test(t) && ['fire', 'cold', 'lightning'].some(e => P.el[e] > 0.2)) o.push('expo');
    return o.slice(0, 3);
  };
  // 보조 스킬 자체가 주 스킬 빌드와 맞물리는 점
  const synSk = (g, r, on) => {
    const t = g.d.toLowerCase(),
      o = [...on].filter(k => SK[k].test(t) || (k === 'warcry' && g.st.includes('Warcry')) || (k === 'stun' && /easier to stun/.test(t)));
    for (const k in MK) if (!o.includes(k) && isMK(g, k) && isMK(r.P.g, k)) o.push(k);
    return o.slice(0, 2);
  };
  const recSc = (g, pct, y) => g + Math.min(2, y.length) * 0.08 + (pct || 0) / 400;
  // 주 스킬 보조 젬 후보: 이 스킬에 맞는 것 가운데 DPS와 시너지를 합친 점수순
  function supPool(r, on) {
    const fam = s => s.f || s.n,
      F = new Set(r.U.main.map(z => fam(z.s))),
      M = new Map(),
      u = r.P.U && r.P.U.s;
    for (const z of [...(r.R0 || r).U.main, ...(r.R0 || r).U.alt, ...r.U.lin]) M.set(z.s, z.pct || 0);
    const team = E.teamConds(r),
      ok = s => E.fits(r.P.g, s) && E.canUse(r.P.g, s, { el: r.P.el, team, picked: r.U.main.map(z => z.s) });
    if (u)
      for (const [n, p] of u.g) {
        const s = D.P.find(q => q.n === n);
        if (s && p >= (s.L ? 10 : 3) && ok(s)) M.set(s, p);
      }
    {
      const C = D.P.filter(s => s.T > 0 && !s.L && !M.has(s) && ok(s))
        .map(s => [s, E.supScore(s, r.P, r.P.g) * E.PRAC(s) + synOf(s, r, on).length * 8])
        .filter(z => z[1] > 3)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 14);
      for (const [s] of C) M.set(s, 0);
    }
    const L = [...M].filter(([s]) => !F.has(fam(s)) && (s.T > 0 || s.L)).sort((a, b) => b[1] - a[1]),
      G = new Set();
    return L.filter(([s]) => !G.has(fam(s)) && G.add(fam(s)))
      .slice(0, 24)
      .map(([s, pct]) => ({ s, pct, v: 0, y: synOf(s, r, on) }));
  }
  const supRank = (...a) => E.drain(supRankG(...a));
  function* supRankG(r, on, gain) {
    const L = [];
    for (const z of supPool(r, on)) {
      yield;
      const g = gain(z);
      L.push({ ...z, g, sc: recSc(g * E.PRAC(z.s), z.pct, z.y) });
    }
    return L.filter(z => z.g > 0.005 || z.y.length || z.s.L)
      .sort((a, b) => b.sc - a.sc)
      .slice(0, 6);
  }
  const N = E.N,
    sc = x => (x ? K.mix(x.a.dps, x.b.dps, 0.4) : 0);
  const reach = (S, start, cut) => {
    const k = new Set([start]),
      q = [start];
    while (q.length)
      for (const v of N.get(q.pop()).a)
        if (S.has(v) && v !== cut && !k.has(v)) {
          k.add(v);
          q.push(v);
        }
    return k;
  };
  // 별로인 가지만 떼어 더 좋은 곳에 다시 찍는다
  function* partial(nodes, start, val, lock, off, free) {
    let S = new Set([start, ...nodes]),
      spent = 0;
    const base = T => {
        const s = new Set(T);
        for (const i of off) s.delete(i);
        return s;
      },
      reg = (T, n, extra) => Z.grow(base(T), n, new Set([...off, ...extra]), val),
      sum = L => L.reduce((a, i) => a + val(i), 0);
    if (free > 0) for (const i of reg(S, free, [])) S.add(i);
    for (let t = 0; t < 40 && spent < 45; t++) {
      yield;
      const full = reach(S, start),
        C = [];
      for (const v of full) {
        if (v === start || lock.has(v)) continue;
        const r = reach(S, start, v),
          p = [...full].filter(i => !r.has(i));
        if (p.length > 12 || p.some(i => lock.has(i))) continue;
        const s = sum(p);
        C.push({ p, s, r: s / p.length });
      }
      C.sort((a, b) => a.r - b.r);
      let b = null;
      for (const c of C.slice(0, 10)) {
        yield;
        const T = new Set(S);
        c.p.forEach(i => T.delete(i));
        const g = reg(T, c.p.length, []),
          d = sum(g) - c.s;
        if (d > c.p.length * 1.2 + 1 && (!b || d / c.p.length > b.d / b.p.length)) b = { ...c, g, d };
      }
      if (!b) break;
      b.p.forEach(i => S.delete(i));
      b.g.forEach(i => S.add(i));
      spent += b.p.length;
    }
    S.delete(start);
    return [...nodes.filter(i => S.has(i)), ...[...S].filter(i => !nodes.includes(i))];
  }
  const memo = f => {
    const m = new Map();
    const g = i => {
      let v = m.get(i);
      if (v === undefined) {
        const n = N.get(i);
        v = n.t === 3 ? 1.2 : n.t === 4 || n.t === 5 ? 0 : f(n._s || n.s);
        m.set(i, v);
      }
      return v;
    };
    g.m = m;
    return g;
  };
  // 노드 값을 몇 개씩 미리 매겨 둔다
  function* warm(f, L) {
    let c = 0;
    for (const i of L) {
      f(i);
      if (!(++c % 8)) yield;
    }
  }
  // 한 번 쓸 때 마나의 10% 넘게 드는 빌드는 마나 유지용 노드와 효율 보조 젬을 빼라고 하지 않는다
  const thirsty = r => {
    const a = r.at3,
      c = a && a.cost && a.mana > 0 ? a.cost(Math.min(40, Math.max(1, r.gl || 20))) : null;
    return !!c && !c.ps && c.mana / a.mana > 0.1;
  };
  const plan = (...a) => E.drain(planG(...a));
  function* planG(r, nodes, o, M, ns, on = new Set()) {
    const thirst = thirsty(r),
      cu2 = r.F.concat(r.S.use).filter(z => z.g.st.includes('AppliesCurse') && !z.g.st.includes('Mark')).length > 1;
    const start = r.T.start,
      GR = RO.groups(nodes),
      why = {},
      keepS = !/^off/.test(r.o.style),
      off = ns ? [] : [...M.A, ...M.B],
      lock = new Set(off),
      jn = r.J.filter(q => /radius/i.test(q.raw))
        .map(q => N.get(q.node))
        .filter(Boolean);
    r.J.forEach(q => lock.add(q.node));
    let rad = 0,
      kept = 0;
    for (const i of nodes) {
      const n = N.get(i);
      if (n.t === 2 || (cu2 && (n._s || n.s).some(z => /^You can apply an additional Curse$/.test(D.S[z][0])))) lock.add(i);
      else if (
        n.t < 2 &&
        RO.role(n).ax !== 'd' &&
        (keepS || RO.role(n).ax === 'u') &&
        RO.role(n).th.some(t => RO.meant(GR[t]) && (keepS || GR[t].ax === 'u'))
      ) {
        lock.add(i);
        if (n.t === 1) {
          kept++;
          const t = RO.role(n).th.find(t => RO.meant(GR[t]));
          (why[t] ||= []).push(i);
        }
      } else if (
        thirst &&
        n.t < 2 &&
        (n._s || n.s).some(
          z =>
            /Mana Regeneration|Mana Recover|taken from Mana before Life|Mana Flask|Recouped as Mana|Mana Cost Efficiency/i.test(
              D.S[z][0]
            ) && !/^\d+% reduced/.test(D.S[z][0])
        )
      ) {
        lock.add(i);
        if (n.t === 1) kept++;
      } else if (n.t === 1 && nMatch(n, on)) {
        lock.add(i);
        kept++;
      } else if (jn.some(j => Math.hypot(j.x - n.x, j.y - n.y) <= 1500)) {
        lock.add(i);
        rad++;
      }
    }
    const ok = reach(new Set([start, ...nodes, ...M.B]), start);
    for (const i of nodes) if (!ok.has(i)) lock.add(i);
    const cnt = L => {
        const c = [0, 0, 0];
        for (const i of L) if (N.get(i).t === 3) c[r.at[i] ?? r.P.g.r.indexOf(Math.max(...r.P.g.r))]++;
        return c;
      },
      at = L => ({ ...r, T: { ...r.T, order: L }, cnt: cnt(L) }),
      ob = L => K.objective(at(L), E.lineScore, o),
      dps = L => K.calc(at(L), o, L);
    const max = o.pts,
      free = Math.max(0, max - nodes.length),
      v0 = K.nodeVal(at(nodes), E.lineScore, o);
    if (!v0) return null;
    const o0 = ob(nodes),
      x0 = dps(nodes),
      pt = nodes.length + free;
    let best = null,
      seen = null, // 첫 바퀴는 어차피 모든 노드 값을 쓴다. 다음부터는 찍은 노드와 그 옆만 미리 매긴다
      vf = v0;
    yield;
    for (let t = 0; t < 3; t++) {
      const mv = memo(vf);
      yield* warm(mv, seen || N.keys());
      const L = yield* partial(nodes, start, mv, lock, off, free);
      seen ||= new Set([...nodes, ...L].flatMap(i => [i, ...N.get(i).a]));
      yield;
      const s = ob(L);
      if (s !== null && s > o0 + 3 && (!best || s > best.s)) best = { L, s };
      const v = K.nodeVal(at(L), E.lineScore, o);
      if (!v) break;
      const a = vf;
      vf = st => (a(st) + v(st)) / 2;
    }
    // 처음부터 다시 짠 트리. 주얼은 새 주얼 칸으로 옮겨 센다
    let full = null;
    vf = v0;
    for (let t = 0; t < 3; t++) {
      const T = yield* E.treeG(r.P, { ...r.o, lv: r.o.lv }, vf, t === 2 ? 10 : 4);
      yield;
      const L = T.order.slice(0, pt),
        s = ob(L);
      if (s !== null && (!full || s > full.s)) full = { L, s };
      const v = K.nodeVal(at(L), E.lineScore, o);
      if (!v) break;
      const a = vf;
      vf = st => (a(st) + v(st)) / 2;
    }
    const sv = L => (K.surv ? K.surv.run(at(L), L, o.uni) : 1),
      sv0 = sv(nodes),
      good = z => {
        if (free > 0 && !z.del.length) return true;
        if (!z.x || !x0) return false;
        const d = K.mix(z.x.a.dps, z.x.b.dps, 0.4) / K.mix(x0.a.dps, x0.b.dps, 0.4) - 1;
        return /^def/.test(r.o.style)
          ? z.sv >= 0.03 && d > -0.15
          : !/^off/.test(r.o.style)
            ? (d >= 0.02 && z.sv >= -0.03) || (z.sv >= 0.03 && d >= -0.01)
            : d >= 0.02 && z.sv >= -0.25;
      };
    const pack = z => {
      if (!z) return null;
      const S = new Set(z.L),
        B = new Set(nodes);
      const del = nodes.filter(i => !S.has(i)),
        add = z.L.filter(i => !B.has(i));
      const x = dps(z.L);
      return {
        L: z.L,
        del,
        add,
        x,
        d: x && x0 ? x.a.dps / Math.max(1, x0.a.dps) - 1 : 0,
        s: z.s,
        sv: sv0 > 0 ? sv(z.L) / sv0 - 1 : 0,
        df: RO.diff(del, add)
      };
    };
    yield;
    const q = pack(best);
    yield;
    const f = pack(full);
    yield;
    const up = (z, k) =>
      z.x && x0 && ((free > 0 && !z.del.length) || K.mix(z.x.a.dps, z.x.b.dps, 0.4) > K.mix(x0.a.dps, x0.b.dps, 0.4) * k);
    return {
      rec: f && f.x ? f : null,
      x0,
      o0,
      free,
      rad,
      kept,
      why,
      GR,
      val: memo(v0),
      part: q && (q.del.length || q.add.length) && good(q) ? q : null,
      full: f && up(f, 1.05) && f.s > (best ? best.s : o0) + 12 && f.del.length ? f : null
    };
  }
  const check = (...a) => E.drain(checkG(...a));
  // 빌드 점검. 화면이 멈추지 않게 yield마다 잘라서 돌릴 수 있다
  function* checkG(r, nodes, WU, S, RSV, X, isD, Z2, SY) {
    const on = SY ? SY.on : new Set();
    r.P.boost = on.size ? [...new Set([...(S.boost || []), ...on])] : r.P.boost;
    const M = r.IM,
      o = { boss: S.boss || 1, q: 0.75, uni: WU, part: X ? X.m : null, pts: Math.round(r.o.lv - 1 + 24 * Math.min(1, r.o.lv / 65)) },
      W = [],
      put = (t, lv, key, m, f, g = 0, act = null) => W.push({ t, lv, key, m, f, g, act }),
      P = r.P,
      U = P.U.e,
      u = P.U.s,
      endg = r.o.lv >= 65;
    const run = q => sc(K.calc({ ...r, ...q }, o, nodes)),
      now = S.boss || !X ? sc(X) : run({});
    // 패시브
    const gw = S.ws.gw,
      tr = yield* planG(r, nodes, o, gw ? { ...M, A: gw[0], B: gw[1] } : M, gw ? 0 : S.ws.ns, on);
    if (tr) {
      if (tr.free > 0) put('tree', endg ? 2 : 1, 'free', ['free', tr.free], null);
      const es = nodes.filter(i => N.get(i).t === 4 && !r.J.some(q => q.node === i));
      if (es.length) put('tree', 1, 'sock', ['sock', es.length], null);
      if (tr.part)
        for (const i of tr.part.del) {
          const n = N.get(i);
          if (n.t === 1 && !(D.PC?.node?.[i] || []).length && RO.role(n).ax !== 'u') put('tree', 1, i, ['node', i], null);
        }
      for (const i of nodes) {
        const n = N.get(i);
        if (n.t === 2 && u && E.pctOf(u.K, n._n || n.n) < 3 && u.n >= 100) put('tree', 1, i, ['key', i], null);
      }
    }
    // 장비
    for (const s of r.E) {
      yield;
      const w = WU[s.id],
        mine = s.im && (w ? s.im.u === w : !s.im.u);
      if (s.im && s.im.rar === 'NONE' && !w) {
        put('gear', 2, s.id, ['empty'], s.rec, 0, { rr: s.id });
        continue;
      }
      if (!mine) continue;
      let g = 0;
      if (now > 0 && s.rec && s.name !== '보조 무기')
        g = run({ E: r.E.map(z => (z === s ? { ...s, im: undefined, base: s.rec.base, mods: s.rec.mods } : z)) }) / now - 1;
      if (w && now > 0 && s.rec) {
        const uq = { ...WU };
        delete uq[s.id];
        g =
          sc(
            K.calc(
              { ...r, E: r.E.map(z => (z === s ? { ...s, im: undefined, base: s.rec.base, mods: s.rec.mods } : z)) },
              { ...o, uni: uq },
              nodes
            )
          ) /
            now -
          1;
      }
      const pop = w ? E.pctOf(s.use, w.n) : 0,
        sy = w
          ? E.effects(w).some(f => f.k.some(k => on.has(k)))
          : s.im.lines.some(l => [...on].some(k => E.BOOST[k] && E.BOOST[k].test(l.toLowerCase())));
      if (sy && (w || g < 0.25)) g = 0;
      const kg = w && E.effects(w).some(f => f.ty === 'key' && !nodes.includes(f.key.id));
      if (kg) g = 0;
      if (g >= 0.1 && pop < 7) put('gear', w ? 1 : 2, s.id, ['weak', w ? 1 : 0], s.rec, g, { rr: s.id });
      else if (g >= 0.04 && !w) put('gear', 1, s.id, ['weak', 0], s.rec, g, { rr: s.id });
      if (!w && endg && !/^Weapon/.test(s.id)) {
        const T = s.im.lines.join('\n');
        if (s.id === 'Boots' && !/increased movement speed/i.test(T)) put('gear', 2, s.id, ['move'], null);
      }
      const c = s.uni.find(z => z.tier === 1 && z.pct >= 40 && z.u !== w);
      if (c && !w) put('gear', 1, s.id, ['uniq', c.u, c.pct], null, 0, { u: [s.id, c.u.n] });
    }
    {
      const has =
          nodes.some(i => N.get(i).n === "Giant's Blood") || [...E.granted(r.E, WU, r.J).keys()].some(i => N.get(i).n === "Giant's Blood"),
        w1 = r.E.find(s => s.id === 'Weapon 1'),
        w2 = r.E.find(s => s.id === 'Weapon 2');
      if (
        !has &&
        w1 &&
        w2 &&
        /^Two Hand (Mace|Axe|Sword)/.test(WU['Weapon 1'] ? WU['Weapon 1'].ty : w1.key || '') &&
        !(w2.im && w2.im.rar === 'NONE') &&
        w2.name !== '보조 무기'
      )
        put('gear', 2, 'gb', ['gb'], null);
    }
    if (endg && RSV) {
      const a = RSV[0],
        low = r.E.filter(s => !/^Weapon/.test(s.id) && !WU[s.id])
          .map(s => ({ s, n: (s.im ? s.im.lines : s.mods.map(m => m[0])).filter(l => /Resistance/.test(l)).length }))
          .sort((x, y) => x.n - y.n)
          .slice(0, 3)
          .map(z => z.s);
      const ms = [0, 1, 2, 3].filter(i => !((i === 3 && a.imm) || a.ok[i])).map(i => [i, a.cap[i] - a.t[i]]);
      if (ms.length) put('gear', ms[0][0] < 3 ? 2 : 1, 'res', ['res', ms], low);
    }
    yield;
    // 스킬
    let more = [];
    const me = M.act.get(P.g.n),
      exp = Math.max(1, K.GL.filter(x => x <= r.o.lv).length),
      main = r.U.main,
      fam = z => z.s.f || z.s.n;
    if (me && !me.g?.gr && me.lv > 1 && exp - me.lv >= 1) put('gem', exp - me.lv >= 2 ? 2 : 1, 'lv', ['lv', me.lv, exp], null);
    if (now > 0) {
      const names = main.map(z => z.s.n),
        nk = Math.min(5, r.skN || main.length),
        all = yield* supRankG(r, SY.near || on, z => run({ U: { ...r.U, main: [...main, z] } }) / now - 1),
        cand = all.filter(z => !z.s.L);
      more = main.length < 5 ? all : [];
      if (main.length < nk) {
        const b = cand[0];
        if (b) put('gem', 1, 'few', ['few', nk - main.length, b.s, b.pct, b.y], null, b.g, { gx: [...names, b.s.n] });
      } else {
        let top = null;
        for (const w of main) {
          if (
            w.s.L ||
            sMatch(w.s, on) ||
            (thirsty(r) && w.s.s.some(q => /cost_\+%_final|cost_efficiency/.test(q[0]) && (q[1] < 0 || /efficiency/.test(q[0]))))
          )
            continue;
          const wy = synOf(w.s, r, SY.near || on);
          for (const c of cand) {
            yield;
            const g = run({ U: { ...r.U, main: main.map(q => (q === w ? c : q)) } }) / now - 1,
              v = recSc(g * E.PRAC(c.s), c.pct, c.y) - recSc(0, w.pct, wy);
            if (g * E.PRAC(c.s) >= 0.04 && v >= 0.03 && (!top || v > top.v)) top = { w, c, g, v };
          }
        }
        if (top)
          put('gem', top.g >= 0.08 ? 2 : 1, top.w.s.n, ['swap', top.w.s, top.c.s, 0, top.c.pct, top.c.y], null, top.g, {
            gx: names.map(n => (n === top.w.s.n ? top.c.s.n : n))
          });
      }
    }
    for (const z of r.R0.F)
      if (z.pct >= 50 && !M.act.has(z.g.n) && !r.F.some(q => q.g === z.g)) put('gem', 1, 'F' + z.g.n, ['miss', z.g, z.pct], null);
    // 정신력: 캠페인 100 + 장비
    const sp = r.S.tot,
      left = sp - r.S.spent,
      can = r.S.add.filter(z => z.c <= left).sort((a, b) => (b.v || 0) - (a.v || 0));
    if (left < 0) put('spi', 1, 'over', ['over', -left, sp, r.S.spent], null);
    if (can.length && (can[0].v || 0) >= 8) put('spi', 2, 'left', ['left', left, sp, can[0]], null, 0, { sx: can[0].g.n });
    for (const z of r.S.add) if ((z.pct || 0) >= 50 && z !== can[0]) put('spi', 1, 'S' + z.g.n, ['pop', z, z.c - left], null);
    // 전직
    if (!M.noAsc || endg) {
      const AM = E.AN[r.o.asc],
        lv = r.o.lv,
        ep = lv < 24 ? 0 : lv < 45 ? 2 : lv < 60 ? 4 : lv < 75 ? 6 : 8,
        us = r.A.order.filter(i => !AM.get(i).e.f).length;
      if (us < ep) put('asc', lv >= 75 ? 2 : 1, 'pt', ['apt', ep - us], null);
      const ju = P.U.e || P.U.a;
      if (ju && ju.n >= 100) {
        const have = new Set(r.A.order),
          pc = i => E.pctOf(ju.A, AM.get(i).n),
          best = r.R0.A.filter(i => AM.get(i).t === 1 && !have.has(i) && pc(i) >= 40).sort((a, b) => pc(b) - pc(a));
        for (const i of r.A.order) {
          const n = AM.get(i);
          if (n.t === 1 && !n.e.q && !n.e.wm && pc(i) < 10 && best.length) put('asc', 1, i, ['anode', i, pc(i), best.shift()], null);
        }
      }
    }
    yield;
    // 무기 세트 2
    let b2 = null;
    if (S.ws.on && S.ws.im && !S.ws.ns && Z2 && !Z2.sg) {
      b2 = Z.better(r, nodes, Z2, o);
      if (b2) {
        b2.m0 = now;
        if (b2.free > 0 && endg) put('ws', 2, 'free2', ['free2', b2.free], null);
        if (b2.add.length && b2.s1 > b2.s0 * 1.08 + 1) {
          if (Z2.ut && r.cry) {
            const c0 = r.cry,
              x = ((r.cry = { ...c0, nodes: b2.L }), run({}));
            r.cry = c0;
            b2.m1 = x;
          }
          put('ws', b2.s1 > b2.s0 * 1.2 ? 2 : 1, 'b2', ['b2', b2], null, 0, { b2: b2.B });
        }
      }
    }
    return { W, tr, now, b2, more };
  }
  // 셰르파 조건 판단: 빌드가 만드는 조건은 켜고(A), 전투 대상으로 정하고(B), 알 수 없는 것은 끈다(C). PoB가 계산에서 정하는 것은 D
  const CK = { 'enemy:Bleeding': 'bleed', 'enemy:Poisoned': 'poison', 'enemy:Ignited': 'ignite', 'enemy:Burning': 'ignite', 'enemy:Shocked': 'shock', 'enemy:Frozen': 'freeze', 'enemy:Chilled': 'freeze', 'enemy:HeavyStunned': 'stun', 'enemy:Immobilised': 'stun', Empowered: 'warcry', WarcryUsedRecently: 'warcry', RageEffect: 'rage', Rage: 'rage', RemovableFrenzyCharge: 'charge', RemovableEnduranceCharge: 'charge', RemovablePowerCharge: 'charge', CritRecently: 'crit', CritInPast8Sec: 'crit' },
    CS = { Shapeshifted: ['Shapeshift'], ShapeshiftToAnimal: ['Shapeshift'], CompanionInPresence: ['Companion', 'CreatesCompanion', 'CreatesPackCompanion'], HaveTotem: ['SummonsTotem'], SummonedTotemRecently: ['SummonsTotem'], Channelling: ['Channel'], BannerPlanted: ['Banner'] },
    CB = {
      KilledRecently: (S, g) => (!S.boss ? '일반 몬스터 상대' : ''),
      EnemyKilledRecently: (S, g) => (!S.boss ? '일반 몬스터 상대' : ''),
      'enemy:RareOrUnique': (S, g) => (S.boss ? '보스 상대' : ''),
      HitRecently: (S, g) => '주력 스킬로 계속 맞힘',
      AttackedRecently: (S, g) => (g.st.includes('Attack') ? '주력 스킬이 공격' : ''),
      CastSpellRecently: (S, g) => (g.st.includes('Spell') ? '주력 스킬이 주문' : ''),
      HitMeleeRecently: (S, g) => (g.st.includes('Melee') ? '주력 스킬이 근접' : ''),
      HitProjectileRecently: (S, g) => (g.st.includes('Projectile') && g.st.includes('Attack') ? '주력 스킬이 투사체 공격' : ''),
      BeenHitRecently: (S, g) => (g.st.includes('Melee') ? '근접 빌드는 늘 맞음' : '')
    };
  function conds(r, nodes, WU, S) {
    const PC = D.PC || { kind: {}, node: {} },
      th = themes(r, nodes, WU),
      ax = new Set([...th.near]),
      G = [r.P.g, ...r.F.map(z => z.g), ...r.S.use.map(z => z.g)],
      used = new Map();
    for (const i of nodes) for (const v of PC.node[i] || []) used.set(v, (used.get(v) || 0) + 1);
    return [...used].map(([v, n]) => {
      const k = PC.kind[v],
        z = { v, n, k };
      if (CS[v]) {
        const g = G.find(g => CS[v].some(t => g.st.includes(t)));
        return g ? { ...z, on: 1, c: 'A', why: `${g.k || g.n} 스킬` } : { ...z, on: 0, c: 'C', why: '' };
      }
      if (CK[v] && ax.has(CK[v])) return { ...z, on: 1, c: 'A', why: th.L.find(q => q.k === CK[v])?.why?.[0]?.[1] || '' };
      if (CB[v]) {
        const w = CB[v](S, r.P.g);
        return { ...z, on: w ? 1 : 0, c: 'B', why: w };
      }
      if (k === 'config' || CK[v]) return { ...z, on: 0, c: 'C', why: '' };
      return { ...z, on: null, c: 'D', why: 'PoB가 계산에서 정함' };
    });
  }
  return { synOf, synSk, recSc, supRank, themes, nMatch, sMatch, check, checkG, plan, thirsty, conds };
}
if (typeof module !== 'undefined') module.exports = makeAdvise;
