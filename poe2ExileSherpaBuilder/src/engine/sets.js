// 무기 세트 1·2: 세트 1은 추천 트리 그대로, 세트 2는 덜 필요한 노드를 최대 24개까지 바꿔 끼운다
function makeSets(D, E, K) {
  const N = E.N,
    cache = new Map(),
    WT = {
      'Bow|': 'bow',
      'Crossbow|': 'crossbow',
      'Spear|': 'spear',
      'Staff|Warstaff': 'quarterstaff',
      'One Hand Mace|': 'mace1',
      'Two Hand Mace|': 'mace2',
      'One Hand Sword|': 'sword1',
      'Two Hand Sword|': 'sword2',
      'Dagger|': 'dagger',
      'Talisman|': 'talisman',
      'Wand|': 'wand',
      'Staff|': 'staff',
      'Sceptre|': 'sceptre',
      'Trap|': 'trap'
    };
  const avail = lv => Math.round(24 * Math.min(1, lv / 65)),
    wkey = u => u.ty + '|' + (u.su || ''),
    wtype = u => WT[wkey(u)] || '';
  const isW = s => /^Weapon /.test(s.id),
    wf = (g, r) => {
      const W = E.weaponsFor(g, D.C[r.o.cls].n, r.o.asc);
      return util(g) && !g.w
        ? [...new Set([r.P.weapon, ...(E.HOME[D.C[r.o.cls].n] || []), ...Object.keys(E.W).filter(w => w !== 'unarmed')])]
        : W;
    };
  const ok = g => g && !g.sp && g.ty !== 'Support',
    util = g => !E.isMain(g) || !K.parts(g).length;
  // 피해가 목적이 아닌 스킬(함성, 저주, 징표 등): 그 스킬에 붙는 옵션만 점수를 준다
  const KW = [
      ['Warcry', /warcr/i],
      ['AppliesCurse', /\bcurses?\b/i],
      ['Mark', /\bmarks?\b|marked/i],
      ['Banner', /banner|glory/i],
      ['Offering', /offering/i],
      ['SummonsTotem', /totem/i],
      ['CreatesMinion', /minion/i]
    ],
    BAN = /on you\b|against you|you take|remove .* on you|enemies? (?:affected|you've)/i;
  function uval(g) {
    const has = t => g.st.includes(t),
      W = KW.filter(k => has(k[0])).map(k => k[1]),
      any = /bows?\b|crossbow|grenade|throwing traps|for attacks|plant|ancestrally|while|\bif\b/i;
    return st =>
      st.reduce((a, i) => {
        const l = D.S[i][0],
          t = l.toLowerCase(),
          m = t.match(/([\d.]+)%/),
          n = m ? +m[1] : 0,
          neg = /reduced|\bless\b/.test(t) && !/cost|delay/.test(t) ? -1 : 1;
        if (BAN.test(l) && !/for each different warcry/.test(t)) return a;
        let v = 0;
        if (W.some(r => r.test(l))) {
          if (/empower an additional|additional curse|additional totem/.test(t)) v = 45;
          else if (/minimum of \d+ power/.test(t)) v = 10;
          else if (/empower \d+ additional/.test(t)) v = 14;
          else if (/cooldown/.test(t)) v = n * 1.6;
          else if (/power counted/.test(t)) v = n * 0.3;
          else if (/magnitude|effect of your|increased effect|buff effect/.test(t)) v = n * 2;
          else if (/speed|activation|generation/.test(t)) v = n * 0.8;
          else if (/duration/.test(t)) v = n * 0.5;
          else if (/area of effect/.test(t)) v = n * 0.45;
          else if (/recover/.test(t)) v = n * 3;
          else if (/damage/.test(t)) v = n * 0.15;
          else v = 4;
        } else if (!any.test(l)) {
          if (/^[\d.]+% (increased|reduced) cooldown recovery rate$/.test(t)) v = has('Cooldown') ? n * 1.5 : 0;
          else if (/^[\d.]+% (increased|reduced) skill effect duration$/.test(t)) v = has('Duration') ? n * 0.5 : 0;
          else if (/^[\d.]+% (increased|reduced) area of effect$/.test(t)) v = has('Area') ? n * 0.4 : 0;
          else if (/maximum life$|maximum energy shield$|^[\d.]+% increased (armour|evasion)/.test(t)) v = n * 0.12;
        }
        return a + v * neg;
      }, 0);
  }
  function options(r) {
    const A = [...new Set([...r.F.filter(z => !z.par).map(z => z.g), r.P.g])].filter(ok),
      J = {},
      all = (D.G0 || D.G).filter(g => ok(g) && !A.includes(g)),
      n = g => (J[g.n] ? J[g.n].n : 0);
    return { A, B: all.filter(g => n(g) >= E.MINN).sort((a, b) => n(b) - n(a)), C: all.filter(g => n(g) < E.MINN) };
  }
  // 세트 2 스킬과 무기를 정한다. 고른 게 없으면 함께 쓰는 스킬, 교체 칸에 많이 끼는 고유 순서로 채운다
  function choose(r, ws) {
    const O = options(r),
      L0 = [...O.A, ...O.B, ...O.C],
      // 빌드에 든 스킬이 먼저다. 공격 스킬이 없으면 함성, 징표, 저주를 세트 2에 둔다
      A2 = O.A.filter(g => g !== r.P.g),
      L = [...new Set([...A2.filter(g => !util(g)), ...A2, ...L0.filter(g => !util(g) && g !== r.P.g), ...L0])],
      sw = r.E.swap.uni.filter(z => wtype(z.u)),
      top = sw[0] && sw[0].pct >= 40 ? wtype(sw[0].u) : '';
    let g = L.find(g => g.n === ws.sk2);
    if (!g) {
      const w = ws.w || '';
      g = (w && L.find(g => wf(g, r).includes(w))) || (top && O.A.find(g => !util(g) && g !== r.P.g && wf(g, r).includes(top))) || L[0];
    }
    if (!g) return null;
    const W = wf(g, r);
    if ((ws.im || !E.needW(g)) && E.W[ws.w] && !W.includes(ws.w)) W.push(ws.w);
    return { g, W, w: W.includes(ws.w) ? ws.w : W.includes(top) ? top : W[0], O };
  }
  const pick2 = ws => !!(ws.two2 && (ws.two2.sh || ws.two2.du));
  function second(r, c, ws) {
    const o = {
        ...r.o,
        main: D.G.indexOf(c.g),
        weapon: c.w,
        uni: 0,
        uw: {},
        boost: [],
        keys: undefined,
        im: r.o.im && (ws.im || pick2(ws)) ? ws.two2 : undefined,
        du: ws.u && ws.u['Weapon 2'] === '=' ? r.P.dual : (ws.du ?? (c.w === r.P.weapon ? r.P.dual : r.o.du))
      },
      k = [JSON.stringify(o.im || 0), +!!o.du, o.cls, o.asc, o.main, o.lv, o.style, o.q, o.weapon, o.surv].join('|');
    let q = cache.get(k);
    if (!q) {
      if (cache.size > 12) cache.clear();
      q = E.kept('2|' + k, o, () => E.dress(E.generate(o)));
      cache.set(k, q);
    }
    return q;
  }
  function items(r, r2, ws) {
    const sw = r.E.swap.uni;
    return r2.E.filter(isW).map(s => {
      const L = [...sw.filter(z => s.id === 'Weapon 1' && wkey(z.u) === s.key).map(z => ({ u: z.u, pct: z.pct, main: 1, auto: z.auto }))];
      for (const z of s.uni) if (!L.some(q => q.u === z.u)) L.push({ u: z.u, pct: z.pct });
      const v = ws.u && ws.u[s.id];
      const u = v === undefined ? (L[0] && L[0].main && (L[0].pct >= 40 || L[0].auto) ? L[0].u : null) : (L.find(z => z.u.n === v) || {}).u || null;
      return { s, L, u };
    });
  }
  const leafs = (T, start) => {
    const o = [];
    for (const v of T) if (v !== start && N.get(v).a.filter(z => T.has(z)).length <= 1) o.push(v);
    return o;
  };
  function prune(T0, start, k, val) {
    const T = new Set(T0),
      out = [],
      lock = n => n.t === 2 || n.t === 4;
    while (out.length < k) {
      let b = null,
        br = 1e9;
      for (const v of leafs(T, start)) {
        const p = [];
        let c = v,
          sum = 0;
        while (
          c !== start &&
          !lock(N.get(c)) &&
          p.length < k - out.length &&
          N.get(c).a.filter(z => T.has(z) && !p.includes(z)).length <= 1
        ) {
          p.push(c);
          sum += val(c);
          const r = sum / p.length - p.length * 0.01;
          if (r < br) {
            br = r;
            b = [...p];
          }
          const nx = N.get(c).a.find(z => T.has(z) && !p.includes(z));
          if (nx === undefined) break;
          c = nx;
        }
      }
      if (!b) break;
      for (const z of b) {
        T.delete(z);
        out.push(z);
      }
    }
    return { T, out };
  }
  function grow(T0, left, ban, val) {
    const S = new Set(T0),
      seq = [];
    while (left > 0) {
      const dist = new Map(),
        gain = new Map(),
        prev = new Map();
      let cur = [...S];
      for (const s of S) {
        dist.set(s, 0);
        gain.set(s, 0);
      }
      for (let d = 1; d <= Math.min(left, 11); d++) {
        const nx = [];
        for (const u of cur)
          for (const v of N.get(u).a) {
            const n = N.get(v);
            if (!n || n.e.uc || n.t === 5 || n.t === 2 || n.t === 4 || S.has(v) || ban.has(v)) continue;
            const g = gain.get(u) + val(v),
              q = dist.get(v);
            if (q === undefined) {
              dist.set(v, d);
              gain.set(v, g);
              prev.set(v, u);
              nx.push(v);
            } else if (q === d && g > gain.get(v)) {
              gain.set(v, g);
              prev.set(v, u);
            }
          }
        cur = nx;
      }
      let b = null,
        br = 0.05;
      for (const [v, d] of dist) {
        if (!d) continue;
        const r = gain.get(v) / (d + 0.6);
        if (r > br) {
          br = r;
          b = v;
        }
      }
      if (b === null) break;
      const p = [];
      for (let v = b; !S.has(v); v = prev.get(v)) p.unshift(v);
      for (const v of p) {
        S.add(v);
        seq.push(v);
      }
      left -= p.length;
    }
    return seq;
  }
  // 불러온 세트 2 전용 패시브를 같은 포인트로 더 좋게 다시 찍어 본다
  function better(r, nodes, Z, o) {
    if (!r.IM || !Z || !Z.max) return null;
    const start = r.T.start,
      A = new Set(Z.A),
      com = nodes.filter(i => !A.has(i)),
      pts = Math.round(r.o.lv - 1 + 24 * Math.min(1, r.o.lv / 65)),
      lim = Math.min(Z.max, Math.max(Z.B.length, Z.A.length) + Math.max(0, pts - nodes.length)),
      C = new Set([start, ...com]),
      sum = (L, f) => L.reduce((a, i) => a + f(i), 0),
      mv = f => {
        const m = new Map();
        return i => {
          let v = m.get(i);
          if (v === undefined) {
            const n = N.get(i);
            v = n.t === 3 ? 0.5 : f(n._s || n.s);
            m.set(i, v);
          }
          return v;
        };
      };
    let val, B, s0, s1;
    if (Z.ut) {
      val = mv(uval(Z.c.g));
      B = grow(C, lim, A, val);
      s0 = sum(Z.B, val);
      s1 = sum(B, val);
    } else {
      const f = K.nodeVal(Z.mk(Z.L), E.lineScore);
      if (!f) return null;
      val = mv(f);
      B = grow(C, lim, A, val);
      s0 = Z.x ? K.mix(Z.x.a.dps, Z.x.b.dps, 0.4) : 0;
      const x = Z.calc([...com, ...B]);
      s1 = x ? K.mix(x.a.dps, x.b.dps, 0.4) : 0;
    }
    const H = new Set(Z.B),
      Q = new Set(B);
    return { B, s0, s1, free: lim - Z.B.length, del: Z.B.filter(i => !Q.has(i)), add: B.filter(i => !H.has(i)), L: [...com, ...B] };
  }
  const FU = n => D.U.find(u => u.n === n && !u.alt) || D.U.find(u => u.n === n) || null;
  function build(r, nodes, ws, WU, o) {
    const c = choose(r, ws);
    if (!c) return null;
    const W0 = r.E.filter(isW),
      emp = !!r.IM && !r.IM.slots['Weapon 1 Swap'] && !r.IM.slots['Weapon 2 Swap'],
      can = c.w === r.P.weapon && wf(c.g, r).includes(c.w);
    // 칸마다: '=' 세트 1과 같음, '-' 비움, '' 추천 희귀, 이름이면 고유, 없으면 불러온 것이나 추천
    const pick = id => {
      const v0 = ws.u && ws.u[id],
        same = v0 && WU[id] && WU[id].n === v0,
        own1 = W0.some(s => s.id === id),
        v = same && own1 && (can || id === 'Weapon 2') ? '=' : v0,
        one = own1 && (can || (id === 'Weapon 2' && v === '='));
      /* 세트 1과 같은 고유를 고르면 같은 아이템으로 본다(룬·수치 유지) */ return v === '='
        ? one
          ? '='
          : undefined
        : v === undefined && emp && can && one
          ? '='
          : v;
    };
    const slot2 = (id, d) => {
        const q = slot3(id, d);
        if (q && !r.hand9 && q.v === '@r') {
          const t = ws.r && ws.r[id] && r.mk2 && r.mk2(id, ws.r[id], q.s, r2.P);
          return t ? { ...q, u: null, s: t } : { ...q, u: null };
        }
        if (!r.hand9 || !q || q.v === '=' || q.v === '-' || (q.v && q.u)) return q;
        if (q.v === '@r' && ws.r && ws.r[id] && r.mk2) {
          const t = r.mk2(id, ws.r[id], q.s, r2.P);
          if (t) return { ...q, u: null, s: t };
        }
        return {
          ...q,
          u: null,
          s: { ...q.s, base: ['', '', 0], mods: [], im: { rar: 'NONE', lines: [], tr: [], u: null, ty: '', qual: 0 } }
        };
      },
      slot3 = (id, d) => {
        const s1 = W0.find(s => s.id === id),
          v = pick(id),
          L = d ? d.L : s1 ? s1.uni.map(z => ({ u: z.u, pct: z.pct })) : [];
        if (v === '=') return { id, s: s1, L, u: WU[id] || null, v, s1 };
        if (!d && !s1) return null;
        const og = s1 && (s1.og || s1),
          rc = d ? d.s.rec : og.rec,
          t = d
            ? v === undefined
              ? d.s
              : { ...d.s, ...(v === '' && d.s.im && rc ? { im: undefined, base: rc.base, mods: rc.mods } : {}) }
            : { ...og, im: undefined, imu: undefined, rn: undefined, rf: undefined, ...(rc ? { base: rc.base, mods: rc.mods } : {}) };
        if (v === '-' || (v === undefined && !d)) return { id, s: t, L, u: null, v: '-', s1 };
        return { id, s: t, L, u: v === undefined ? d.u : v ? FU(v) : null, v, s1, own: !!(d && d.s.im) };
      };
    {
      const v2 = pick('Weapon 2'),
        im = r.o.im;
      if (im && !ws.im && ws.du !== undefined && v2 === undefined) ws = { ...ws, two2: undefined };
      else if (im) ws = { ...ws, two2: v2 === '-' ? { sh: false, du: false } : v2 === undefined ? im.two : { sh: im.sh, du: im.du } };
    }
    const M = ws.im && r.IM,
      r20 = second(r, c, ws),
      r2 = { ...r20 };
    if (M) {
      const me0 = M.act.get(c.g.n),
        mz = r.F.find(z => z.g === c.g && z.man),
        me = me0 && mz ? { ...me0, sup: [...mz.sup, ...mz.lin].map(q => q.s) } : me0;
      if (me) {
        r2.U = { ...r20.U, main: me.sup.map(s => ({ s, v: 0, pct: 0 })) };
        r2.gl = me.lv > 1 ? me.lv : 0;
      }
      const L = ['Weapon 1', 'Weapon 2']
        .filter(id => M.slots[id + ' Swap'])
        .map(id => r.mk(M.slots[id + ' Swap'], id, r20.E.find(s => s.id === id) || null, r20.P));
      if (L.length) r2.E = [...L, ...r20.E.filter(s => !isW(s))];
    }
    if (util(c.g) && !(M && M.act.get(c.g.n))) {
      const z = r.F.find(z => z.g === c.g),
        q = z && z.sup ? z : E.subSupOf(r, c.g);
      r2.U = { ...r2.U, main: [...q.sup, ...(q.lin || [])].slice(0, 5).map(z => ({ s: z.s, v: 0, pct: z.pct })), alt: [], lin: [] };
    } else if (!M) {
      // 화면에 보이는 보조 젬과 세트 2 계산, 내보내기가 같은 젬을 쓴다
      const z = c.g !== r.P.g && r.F.find(z => z.g === c.g);
      if (z && z.sup) r2.U = { ...r2.U, main: [...z.sup, ...(z.lin || [])].slice(0, 5).map(q => ({ s: q.s, v: 0, pct: q.pct })), alt: [], lin: [] };
    }
    const sg = sig(r, ws),
      ut = util(c.g) || !!sg,
      D0 = new Map(
        (M
          ? r2.E.filter(isW).map(s => ({ s, L: s.uni.map(z => ({ u: z.u, pct: z.pct })), u: s.im ? s.im.u : null }))
          : items(r, r2, { ...ws, u: {} })
        ).map(z => [z.s.id, z])
      ),
      SL = ['Weapon 1', 'Weapon 2'].map(id => slot2(id, D0.get(id))).filter(Boolean),
      IT = SL.filter(z => z.s && z.v !== '-'),
      uni = {};
    for (const k in WU) if (!/^Weapon /.test(k)) uni[k] = WU[k];
    for (const z of IT) if (z.u) uni[z.s.id] = z.u;
    r2.E = [...IT.map(z => z.s), ...r2.E.filter(s => !isW(s))];
    const ab = r2.P.g.r.indexOf(Math.max(...r2.P.g.r)),
      at = { ...r.at };
    if (r.IM) r2.P.ci = r.P.ci;
    const mk = L => {
      const f =
        (K.dfn &&
          (q => {
            q.at3 = K.dfn(q, L, uni, null);
            return q;
          })) ||
        (q => q);
      const cnt = [0, 0, 0];
      for (const i of L)
        if (N.get(i).t === 3) {
          if (at[i] === undefined) at[i] = ab;
          cnt[at[i]]++;
        }
      return f({
        ...r2,
        E: [...r2.E.filter(isW), ...r.E.filter(s => !isW(s))],
        A: { ...r.A, ws: 2 },
        F: ws.im ? r.F.map(z => (z.par && !z.px ? { ...z, off: !(split(z.g, r, { c }, ws)[0] & 2) } : z)) : r.F,
        S: {
          ...r.S,
          main: null,
          use: ws.im ? r.S.use.filter(z => split(z.g, r, { c }, ws)[0] & 2).map(z => ({ ...z, off: false })) : r.S.use
        },
        T: { ...r.T, order: L },
        at,
        cnt,
        J: r.J,
        fx: r.fx,
        nch: r.nch,
        fla: r.fla,
        IM: r.IM,
        pk: r.pk,
        s2: 1
      });
    };
    const calc = L => (ut ? null : K.calc(mk(L), { boss: o.boss, q: o.q, uni }, L)),
      sc = x => (x ? K.mix(x.a.dps, x.b.dps, 0.4) : 0),
      x0 = calc(nodes),
      start = r.T.start,
      S0 = new Set([start, ...nodes]),
      max = r.wmax !== undefined ? r.wmax : Math.min(24, avail(r.o.lv)) + (r.A.order.includes(50042) ? 6 : 0);
    let best = { A: [], B: [], L: nodes, x: x0, s: sc(x0) * 1.01 };
    if (ws.gw) {
      const on = new Set(nodes),
        A = ws.gw[0].filter(i => on.has(i)),
        a = new Set(A),
        com = nodes.filter(i => !a.has(i)),
        c0 = new Set(com),
        B = ws.gw[1].filter(i => N.has(i) && !c0.has(i)),
        L = [...com, ...B];
      best = { A, B, L, x: A.length || B.length ? calc(L) : x0 };
    } else if (M && !ws.ns) {
      const A = new Set(M.A),
        B = ws.b2 || M.B,
        L = [...nodes.filter(i => !A.has(i)), ...B];
      best = { A: M.A.filter(i => nodes.includes(i)), B, L, x: B.length ? calc(L) : x0 };
    } else if (ut && max) {
      const m = new Map(),
        f = uval(c.g),
        val = i => {
          let v = m.get(i);
          if (v === undefined) {
            const n = N.get(i);
            v = n.t === 3 ? 0.3 : f(n._s || n.s);
            m.set(i, v);
          }
          return v;
        },
        sum = L => L.reduce((a, i) => a + val(i), 0);
      let bs = 3;
      for (const k of [max, max >> 1, max >> 2]) {
        if (!k) continue;
        const p = prune(S0, start, k, val),
          B = grow(p.T, p.out.length, new Set(p.out), val),
          g = sum(B) - sum(p.out);
        if (B.length && g > bs * 1.05) {
          bs = g;
          best = { A: p.out, B, L: [...nodes.filter(i => p.T.has(i)), ...B], x: null };
        }
      }
    } else if (max && x0) {
      let vf = K.nodeVal(mk(nodes), E.lineScore);
      const memo = f => {
        const m = new Map();
        return i => {
          let v = m.get(i);
          if (v === undefined) {
            const n = N.get(i);
            v = n.t === 3 ? 1.2 : f(n._s || n.s);
            m.set(i, v);
          }
          return v;
        };
      };
      for (let t = 0; vf && t < 3; t++) {
        const val = memo(vf);
        for (const k of t ? [max] : [max, max >> 1, max >> 2]) {
          if (!k) continue;
          const p = prune(S0, start, k, val);
          if (!p.out.length) continue;
          const B = grow(p.T, p.out.length, new Set(p.out), val),
            L = [...nodes.filter(i => p.T.has(i)), ...B],
            x = calc(L),
            s = sc(x);
          if (B.length && s > best.s) best = { A: p.out, B, L, x, s };
        }
        if (!best.B.length) break;
        const a = vf,
          b = K.nodeVal(mk(best.L), E.lineScore);
        if (!b) break;
        vf = st => (a(st) + b(st)) / 2;
      }
    }
    const A = new Set(best.A);
    return {
      SL,
      emp,
      can,
      ut,
      sg,
      mk,
      calc,
      c,
      r2,
      IT,
      uni,
      at,
      max,
      x0,
      x: best.x,
      A: nodes.filter(i => A.has(i)),
      B: best.B,
      L: best.L,
      q: mk(best.L)
    };
  }
  // 무기 요구가 분명한 스킬만 세트를 가린다: 1, 2, 3(둘 다)
  function fit(g, r, w) {
    if (!g.w || /Any|Shield|Unarmed|Melee/.test(g.w)) return true;
    return wf(g, r).includes(w);
  }
  // 세트 나누기: 때리는 주력은 세트 1, 버프·디버프는 세트 2, 늘 켜져 있거나 저절로 나가는 것은 둘 다
  const SUP2 = ['Warcry', 'AppliesCurse', 'Mark', 'Banner', 'Offering', 'Buff'],
    auto = (g, r) => {
      const q = r.IM && r.IM.act.get(g.n),
        G = q && q.G;
      return !!G && (/^Tree:/.test(G.src) || G.act.some(z => z.g !== g && (z.g.sp > 0 || z.g.st.includes('Meta'))));
    };
  function sig(r, ws) {
    const M = ws.im && r.IM;
    if (
      !M ||
      ws.skm ||
      M.pw === 2 ||
      !r.P.k.spell ||
      (ws.u && ws.u['Weapon 1'] !== undefined) ||
      [...M.act.values()].some(a => a.set === 2 && !a.g.sp && E.isMain(a.g))
    )
      return 0;
    const h = k =>
      (k === 'Weapon 1' && M.sgs ? M.sgs[0] : (M.slots[k] || {}).lines || []).some(l => /^Grants Skill: .*Sigil of Power/i.test(l));
    return h('Weapon 1 Swap') && !h('Weapon 1') ? 1 : 0;
  }
  function split(g, r, Z, ws) {
    {
      const f = r.F.find(z => z.g === g && z.par);
      if (f && g !== r.P.g) {
        const p = !f.px && [...r.S.use, ...r.F].find(z => z.g.n === f.par);
        return p ? [split(p.g, r, Z, ws)[0], 'in'] : [3, 'auto'];
      }
    }
    const v = ws.set && ws.set[g.n];
    if (v) return [v, 'set'];
    const a = fit(g, r, r.P.weapon),
      b = fit(g, r, Z.c.w);
    // 직접 만든 세트: 고른 세트 2 스킬만 세트 2, 나머지는 직접 옮기기 전까지 둘 다
    if (ws.my) return g === r.P.g ? [1, 'main'] : g === Z.c.g && ws.sk2 ? [2, 'sub'] : [3, 'my'];
    const sg = sig(r, ws);
    if (g === r.P.g) return g === Z.c.g && !sg ? [3, 'main'] : [1, 'main'];
    if (ws.sp && ws.sp[g.n] && ws.sp[g.n] !== 3) return [ws.sp[g.n], 'spi'];
    if (g.sp > 0 || g.st.includes('Persistent')) return [3, 'on'];
    if (auto(g, r)) return [3, 'auto'];
    if (sg && E.isMain(g) && a && !SUP2.some(t => g.st.includes(t))) return [1, 'sig'];
    const w = !sg && ws.best && ws.best[g.n];
    if (w) return [w, 'wep'];
    if (g === Z.c.g && !sg) return [2, util(g) ? 'buff' : 'sub'];
    if (a !== b) return [a ? 1 : 2, 'fit'];
    if (a && !g.st.includes('Movement') && !g.st.includes('Travel') && SUP2.some(t => g.st.includes(t))) return [2, 'buff'];
    return [3, 'any'];
  }
  function setOf(g, r, Z, ws) {
    return split(g, r, Z, ws)[0];
  }
  return { prune, better, uval, util, grow, build, setOf, split, fit, wtype, avail, isW, options };
}
if (typeof module !== 'undefined') module.exports = makeSets;
