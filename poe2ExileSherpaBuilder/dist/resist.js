// 저항: 엔드게임 페널티와 고정 수치를 더하고, 모자란 만큼 희귀 장비 접미어에 나눠 최대치에 맞춘다
const RIMP = { 'Prismatic Ring': '+(7-10)% to all Elemental Resistances', 'Amethyst Ring': '+(7-13)% to Chaos Resistance' };
function makeRes(D, E) {
  const rS = v => (v < 0 ? -Math.floor(-v + 0.5) : Math.floor(v + 0.5)); // PoB roundSymmetric
  const TT = ['fire', 'cold', 'lightning', 'chaos'],
    NE = ['Fire', 'Cold', 'Lightning', 'Chaos'],
    NK = ['화염', '냉기', '번개', '카오스'],
    IMP = {};
  for (const k in D.B) for (const b of D.B[k]) if (/resist/i.test(b[5] || '')) IMP[b[0]] = b[5];
  Object.assign(IMP, RIMP);
  const RL = /^\+\d+% to (Fire|Cold|Lightning|Chaos) Resistance$/,
    KEEP = /Level of all|Critical|to (Strength|Dexterity|Intelligence)$|increased (Attack|Cast) Speed|^Leech(es)? .*Damage as Life$/,
    FL = /Flask Charges/;
  const PXS = new Set(D.PX || []),
    PXM = new Map(); // 문구마다 한 번만 확인한다
  function line(t, A, F, body) {
    let px = PXM.get(t);
    if (px === undefined) PXM.set(t, (px = PXS.has(String(t).toLowerCase().replace(/[+-]?\d+(?:\.\d+)?/g, '#'))));
    if (px) return; // PoB가 읽지 않는 문구
    let m;
    if (/immune to chaos damage/i.test(t)) {
      F.imm = 1;
      return;
    }
    if (/^you have no elemental resistances/i.test(t)) {
      F.z = [1, 1, 1, F.z[3]];
      return;
    }
    if ((m = t.match(/^you have no (fire|cold|lightning) resistance/i))) {
      F.z[TT.indexOf(m[1].toLowerCase())] = 1;
      return;
    }
    if (/^chaos resistance is zero/i.test(t)) {
      F.z[3] = 1;
      return;
    }
    if (/^chaos resistance is doubled/i.test(t)) {
      F.dbl = 1;
      return;
    }
    if ((m = t.match(/^modifiers to fire resistance also grant cold and lightning resistance at (\d+)%/i))) {
      F.fx = +m[1] / 100;
      return;
    }
    if (/^modifiers to maximum fire resistance also grant/i.test(t)) {
      F.mf = 1;
      return;
    }
    if ((m = t.match(/^your maximum resistances are \(?(\d+)(?:-(\d+))?/i))) {
      F.set = rS((+m[1] + +(m[2] || m[1])) / 2);
      return;
    }
    if (body && (m = t.match(/^body armour grants \+(\d+)% to fire resistance/i))) {
      A[0] += +m[1];
      return;
    }
    m = t.match(/^([+-])\(?(-?[\d.]+)(?:-(-?[\d.]+))?\)?% to (.+)$/);
    if (!m) return;
    const v = rS((+m[2] + +(m[3] ?? m[2])) / 2) * (m[1] === '-' ? -1 : 1),
      w = m[4].toLowerCase();
    let q;
    if (/^all maximum elemental resistances$/.test(w)) for (const i of [0, 1, 2]) F.mx[i] += v;
    else if (/^all maximum resistances$/.test(w)) for (const i of [0, 1, 2, 3]) F.mx[i] += v;
    else if ((q = w.match(/^maximum (fire|cold|lightning|chaos) resistance$/))) F.mx[TT.indexOf(q[1])] += v;
    else if (/^all elemental resistances$/.test(w)) for (const i of [0, 1, 2]) A[i] += v;
    else if ((q = w.match(/^(fire|cold|lightning|chaos)(?: and (fire|cold|lightning|chaos))? resistances?$/)))
      for (const z of [q[1], q[2]]) if (z) A[TT.indexOf(z)] += v;
  }
  // 희귀 장비에서 얻는 저항을 뺀 나머지
  function fixed(r, nodes, slots, uni) {
    const Z = prep(D, E, r, nodes, slots, uni);
    slots = Z.E;
    uni = Z.uni;
    nodes = Z.nodes;
    const mine = s => !!imOf(s, uni[s.id]),
      GI = [0, 0, 0, 0],
      R = {
        pen: [-60, -60, -60, 0],
        quest: [10, 10, 10, 0],
        tree: [0, 0, 0, 0],
        asc: [0, 0, 0, 0],
        uniq: [0, 0, 0, 0],
        base: [0, 0, 0, 0]
      },
      F = { mx: [0, 0, 0, 0], z: [0, 0, 0, 0] },
      S = i => D.S[i][0];
    if (r.gy || (!r.IM && r.o.lv < 65)) {
      const l = r.o.lv,
        p = -10 * [15, 32, 45, 54, 60, 65].filter(v => l > v).length;
      R.pen = [p, p, p, 0];
      R.quest = [l >= 37 ? 10 : 0, l >= 2 ? 10 : 0, l >= 30 ? 10 : 0, 0];
    }
    if (r.IM && !r.gy && r.IM.pen !== undefined) R.pen = [r.IM.pen, r.IM.pen, r.IM.pen, 0];
    for (const i of nodes) {
      const n = E.N.get(i);
      if (n.t === 0 && r.A.order.includes(30115)) {
        for (const s of n._s || n.s) {
          const q = [0, 0, 0, 0];
          line(S(s), q, F, 1);
          q.forEach((v, j) => (R.tree[j] += Math.trunc(v * 1.5)));
        }
      } else for (const s of n._s || n.s) line(S(s), R.tree, F, 1);
    }
    for (const i of Z.asc) {
      const n = E.AN[r.o.asc].get(i),
        p = r.A.pick(i);
      for (const s of p !== null ? n.e.o[p][1] : n.s) line(S(s), R.asc, F, 1);
    }
    if (Z.jl.length) {
      const n = r.bl ? r.bl.length : 0,
        J = n ? Z.jl.slice(0, -n) : Z.jl;
      if (J.length) {
        R.jew = [0, 0, 0, 0];
        for (const l of J) line(l, R.jew, F, 0);
      }
      if (n) {
        R.bst = [0, 0, 0, 0];
        for (const l of r.bl) line(l, R.bst, F, 0);
        if (!R.bst.some(Boolean)) delete R.bst;
      }
    }
    for (const s of slots) {
      const u = uni[s.id];
      if (mine(s)) {
        for (const l of imOf(s, u).lines) line(l, u ? R.uniq : GI, F, 1);
      } else if (u) {
        for (const i of u.m) line(S(i), R.uniq, F, 1);
      } else if (s.base && IMP[s.base[0]]) line(IMP[s.base[0]], R.base, F, 0);
    }
    for (const s of slots) {
      const R0 = rnOf(s, imOf(s, uni[s.id]), uni[s.id]);
      if (R0) for (const l of R0) line(l, GI, F, 1);
    }
    // 고무적인 인도자: 꽂은 깃발마다 원소 저항. 깃발을 꽂은 상태로 저장한 PoB 코드에서만 더한다
    if (r.IM && !r.gy && r.IM.cfg && r.IM.cfg.bannerPlanted && r.S) {
      const g = nodes.reduce((a, i) => {
          const n = E.N.get(i);
          for (const s of (n && (n._s || n.s)) || []) a += +(S(s).match(/^Banners also grant \+(\d+)% to all Elemental Resistances/) || [0, 0])[1];
          return a;
        }, 0),
        ws = r.ws || {},
        w = ws.on && ws.im ? { ...ws.set, ...ws.sp } : {},
        k = g ? r.S.use.filter(z => !z.off && z.g.st.includes('Banner') && w[z.g.n] !== 2).length : 0;
      if (k) {
        // 오라 스킬 강도 증가가 깃발 효과에도 붙는다
        const L = [...Z.jl, ...slots.flatMap(s => [...((imOf(s, uni[s.id]) || {}).lines || []), ...(rnOf(s, imOf(s, uni[s.id]), uni[s.id]) || [])])];
        for (const i of nodes) for (const s of E.N.get(i)?.s || []) L.push(S(s));
        const v = Math.trunc(Math.round(g * (1 + L.reduce((a, l) => a + +(l.match(/^Aura Skills have ([\d.]+)% increased Magnitudes/) || [0, 0])[1], 0) / 100) * 100) / 100) * k; // PoB 버프 배율: 소수 둘째 자리 반올림 후 버림
        R.ban = [v, v, v, 0];
      }
    }
    // 켜 둔 부여 스킬의 저항 버프(순수함, 불순)
    if (r.gbl?.length) {
      const q = [0, 0, 0, 0];
      for (const l of r.gbl) line(l, q, F, 0);
      if (q.some(Boolean)) R.gsk = q;
    }
    // 켜 둔 호신부·플라스크의 효과(PoB와 같이)
    if (r.fx) {
      const q = [0, 0, 0, 0];
      for (const z of r.fx) for (const l of [...(z.ef || []), ...z.L]) line(l, q, F, 0);
      if (q.some(Boolean)) R.chm = q;
    }
    if (F.mf) {
      F.mx[1] += F.mx[0];
      F.mx[2] += F.mx[0];
    }
    if (r.IM && r.IM.q.length && !(r.gy && r.o.lv < 66)) {
      R.quest = [0, 0, 0, 0];
      for (const l of r.IM.ql) line(l, R.quest, F, 0);
    }
    const cap = F.mx.map(v => F.set || Math.min(90, 75 + v));
    return { R, F, cap, GI };
  }
  const total = (X, g) => {
    const f = [0, 1, 2, 3].map(i => Object.values(X.R).reduce((a, v) => a + v[i], 0) + g[i] + X.GI[i]);
    if (X.F.fx) {
      // PoB CalcDefence: 옮긴 몫은 소수 그대로 더하고 저항 합계에서 버림
      const v = (f[0] - X.R.pen[0]) * X.F.fx;
      f[1] = Math.trunc(f[1] + v);
      f[2] = Math.trunc(f[2] + v);
    }
    if (X.F.dbl) f[3] *= 2;
    return f.map((v, i) => (X.F.z[i] ? 0 : v));
  };
  const gearOf = (E0, U0) => {
    const { E: slots, uni } = mirE(E0, U0),
      g = [0, 0, 0, 0],
      nb = noBody(D, slots, uni);
    for (const s of slots)
      if (!(nb && s.id === 'Body Armour') && !uni[s.id] && !(s.im && !s.im.u))
        for (const m of s.mods) {
          const q = m[0].match(RL);
          if (q) g[NE.indexOf(q[1])] += parseInt(m[0].slice(1));
        }
    return g;
  };
  function place(C, n) {
    const left = new Map(C.map(c => [c, c.n])),
      out = new Map(C.map(c => [c, []]));
    for (const t of [0, 1, 2, 3].sort((a, b) => n[b] - n[a])) {
      const L = C.filter(c => left.get(c) > 0)
        .sort((a, b) => left.get(b) - left.get(a))
        .slice(0, n[t]);
      if (L.length < n[t]) return null;
      for (const c of L) {
        left.set(c, left.get(c) - 1);
        out.get(c).push(t);
      }
    }
    return out;
  }
  // sets: [{nodes, slots, uni}] 세트마다. 두 세트 모두 최대치를 채우도록 낮은 쪽에 맞춘다
  function solve(r, sets) {
    const im = !!r.IM,
      two = sets.length > 1,
      isW = s => /^Weapon /.test(s.id),
      nb = sets.some(z => noBody(D, z.slots, z.uni)),
      free = s => !(nb && s.id === 'Body Armour') && !sets[0].uni[s.id] && !s.im && !(isW(s) && (two || !/방패|버클러|집중구/.test(s.name)));
    if (!im)
      for (const s of r.E) {
        if (!s.m0) s.m0 = s.mods;
        s.mods = free(s) ? s.m0.filter(m => !RL.test(m[0])) : s.m0;
      }
    const X = sets.map(z => fixed(r, z.nodes, z.slots, z.uni)),
      G0 = sets.map(z => gearOf(z.slots, z.uni)),
      T0 = X.map((x, i) => total(x, G0[i]));
    const C = im
      ? []
      : r.E.filter(free)
          .map(s => ({ s, n: (r.o.lv <= 15 ? 1 : r.o.lv <= 54 ? 2 : 3) - s.mods.filter(m => KEEP.test(m[0])).length }))
          .filter(c => c.n > 0);
    const need = [0, 1, 2, 3].map(t =>
      Math.max(
        0,
        ...X.map((x, i) => (x.F.z[t] || (t === 3 && x.F.imm) ? 0 : Math.ceil((x.cap[t] - T0[i][t]) / (t === 3 && x.F.dbl ? 2 : 1))))
      )
    );
    const fx = Math.min(...X.map(x => x.F.fx || 0));
    if (fx) for (const t of [1, 2]) need[t] = Math.max(0, need[t] - Math.floor(need[0] * fx));
    let n,
      P = null,
      lim;
    if (r.rl && !r.rl[1]) need[3] = 0;
    for (const [a, b] of r.rl
      ? [[r.rl[0], r.rl[1] || 1]]
      : r.o.lv < 65
        ? [
            (z => [z, Math.ceil(z / 2)])(
              [
                [60, 33],
                [48, 28],
                [36, 23],
                [24, 18],
                [12, 13]
              ].find(z => r.o.lv >= z[0])?.[1] || 8
            )
          ]
        : [
            [35, 19],
            [40, 23],
            [45, 27]
          ]) {
      lim = [a, a, a, b];
      n = need.map((v, t) => Math.ceil(v / lim[t]));
      if ((P = place(C, n))) break;
    }
    while (!P) {
      if (n[3] > 0) n[3]--;
      else {
        const k = [0, 1, 2].sort((a, b) => n[b] - n[a])[0];
        n[k]--;
      }
      P = place(C, n);
    }
    const val = need.map((v, t) =>
      Array.from({ length: n[t] }, (_, i) => Math.min(lim[t], Math.max(6, Math.floor(v / n[t]) + (i < v % n[t] ? 1 : 0))))
    );
    for (const [c, L] of P) {
      if (c.s.mods.filter(m => KEEP.test(m[0]) || FL.test(m[0])).length + L.length > 3) c.s.mods = c.s.mods.filter(m => !FL.test(m[0]));
      c.s.mods = [
        ...c.s.mods,
        ...L.sort((a, b) => a - b).map(t => {
          const v = val[t].shift();
          return [`+${v}% to ${NE[t]} Resistance`, `${NK[t]} 저항 +${v}%`];
        })
      ];
    }
    return sets.map((z, i) => {
      const g = gearOf(z.slots, z.uni),
        t = total(X[i], g);
      return {
        ...X[i],
        gear: g.map((v, k) => v + X[i].GI[k]),
        t,
        v: t.map((v, k) => Math.min(v, X[i].cap[k])),
        imm: !!X[i].F.imm,
        ok: t.map((v, k) => (k === 3 && X[i].F.imm) || v >= X[i].cap[k])
      };
    });
  }
  return { solve, RL, KEEP, NE, NK };
}
if (typeof module !== 'undefined') module.exports = makeRes;
