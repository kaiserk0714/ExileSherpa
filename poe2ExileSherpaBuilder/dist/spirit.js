// 정신력 점유: (기본 + 보조 젬 추가 점유) × 보조 젬 배율 ÷ 점유 효율
// 셉터는 기본 정신력 100이 있고, 붙은 정신력 옵션은 그 무기에만 곱해진다
function sceptreSpirit(L) {
  const mid = (a, b) => (+a + +(b || a)) / 2;
  let f = 100,
    i = 0;
  for (const l of L) {
    const m = l.match(/^\+?\(?(\d+)(?:-(\d+))?\)?(% increased| to) Spirit$/i);
    if (m) m[3] === ' to' ? (f += mid(m[1], m[2])) : (i += mid(m[1], m[2]));
  }
  return Math.round(f * (1 + i / 100));
}
function makeSpirit(D, E) {
  const TY = {
    herald: g => g.st.includes('Herald'),
    companion: g => g.st.includes('Companion'),
    minion: g => g.st.some(t => /Minion/.test(t)),
    meta: g => g.st.includes('Meta'),
    remnant: g => g.st.includes('GeneratesRemnants'),
    totem: g => g.st.includes('SummonsTotem'),
    buff: g => g.st.includes('Buff') || !g.st.includes('Minion')
  };
  function lines(r, nodes, slots, uni) {
    const Z = prep(D, E, r, nodes, slots, uni);
    slots = Z.E;
    uni = Z.uni;
    nodes = Z.nodes;
    const L = [],
      G = [];
    for (const i of nodes) {
      const n = E.N.get(i);
      for (const s of n._s || n.s) L.push(D.S[s][0]);
    }
    for (const i of Z.asc) {
      const n = E.AN[r.o.asc].get(i),
        p = r.A.pick(i);
      for (const s of p !== null ? n.e.o[p][1] : n.s) L.push(D.S[s][0]);
    }
    L.push(...Z.jl, ...Z.xl);
    for (const s of slots) {
      const u = uni[s.id],
        im = imOf(s, u);
      const l = im ? im.lines : u ? u.m.map(i => D.S[i][0]) : s.mods.map(m => m[0]);
      const v = im ? im.spv : /^Sceptre/.test(s.key || '') && !r.gy ? sceptreSpirit(l) : 0;
      if (v) {
        G.push(v);
        L.push(...l.filter(z => !/spirit$/i.test(z)));
      } else L.push(...l);
    }
    return { L, G };
  }
  const num = (a, b) => (+a + +(b || a)) / 2;
  function eff(L, g) {
    let inc = 0,
      more = 1,
      less = 1;
    for (const l0 of L) {
      if (!/reserv/i.test(l0)) continue;
      const l = l0.toLowerCase();
      let m;
      if (/^persistent buffs have 50% less reservation/.test(l)) {
        less *= 0.5;
        continue;
      }
      if ((m = l.match(/^skills reserve (\d+)% less spirit/))) {
        less *= 1 - m[1] / 100;
        continue;
      }
      if (/ per |buff skills per/.test(l)) continue;
      m = l.match(
        /^(?:(non-)?(\w+) skills have )?\(?([\d.]+)(?:-([\d.]+))?\)?% (increased|reduced|more|less) (?:spirit )?reservation efficiency(?: of (non-)?(\w+)?(?: ?skills)?(?: which create (undead) minions)?)?$/
      );
      if (!m) continue;
      const t = m[8] ? 'minion' : m[2] || m[7],
        f = t && t !== 'skills' ? TY[t] : null;
      if (t && t !== 'skills' && !f) continue;
      if (f && f(g) === !!(m[1] || m[6])) continue;
      const v = num(m[3], m[4]);
      if (m[5] === 'increased') inc += v;
      else if (m[5] === 'reduced') inc -= v;
      else more *= 1 + (m[5] === 'more' ? v : -v) / 100;
    }
    return { inc: Math.max(-99, inc), more, less };
  }
  const cost = (g, sup, L, rq = 0) => {
    if (sup.some(s => s.n === "Atziri's Communion")) return 0;
    const e = eff(L, g),
      add = sup.reduce((a, s) => a + (s.a || 0), 0),
      mul = sup.reduce((a, s) => a * (1 + (s.rm || 0) / 100), 1);
    return Math.max(0, Math.round(((g.sp + add) * mul * e.less) / (1 + (e.inc + rq) / 100) / e.more));
  };
  // 무기 세트마다 켜진 스킬만 더한다. 게임에서도 정신력은 세트마다 따로 점유한다
  function bySet(r, S, L, cost, rq) {
    const M = r.IM,
      ws = r.ws || {},
      on = !!(ws.on && ws.im),
      mask = n => (on ? (ws.set && ws.set[n]) || (ws.sp && ws.sp[n]) || 3 : 3),
      sp = q =>
        !q
          ? 0
          : (q.spv || 0) +
            q.lines.reduce((a, l) => {
              const m = l.match(/^\+(\d+) to Spirit$/i);
              return a + (m && !q.spv ? +m[1] : 0);
            }, 0);
    S.ls = S.use.map(z => ({ g: z.g, c: z.c, v: mask(z.g.n) }));
    if (S.main) S.ls.push({ g: r.P.g, c: S.main.c, v: 3 });
    const sa = Math.abs(M.sa || 0) > 1 ? M.sa : 0,
      W = k => ['Weapon 1', 'Weapon 2'].reduce((a, i) => a + sp(M.slots[i + k]), 0),
      sw = M.slots['Weapon 1 Swap'] || M.slots['Weapon 2 Swap'],
      t1 = S.tot,
      t2 = on && sw ? t1 - W('') + W(' Swap') : t1;
    S.sa = sa;
    S.all = S.ls.reduce((a, z) => a + z.c, 0) + sa;
    S.sets = [t1, t2].map((t, i) => {
      const l = S.ls.filter(z => z.v & (i + 1));
      return { t, l, s: l.reduce((a, z) => a + z.c, 0) + sa };
    });
    if (!on) S.sets.pop();
    const w = S.sets.reduce((a, b) => (b.s - b.t > a.s - a.t ? b : a));
    S.at = S.sets.indexOf(w) + 1;
    S.tot = w.t;
    S.gear = w.t - S.budget;
    return w.s;
  }
  function apply(r, nodes, uni, half) {
    const S = r.S,
      gz = z => (z.tb ? { ...z.g, sp: (z.tb.r / 100) * S.tot } : z.g.per ? { ...z.g, sp: z.g.sp * (z.inner || []).length } : z.g),
      { L, G } = lines(r, nodes, r.E, uni),
      im = !!r.IM,
      xt = s => s.a > 0 || s.rm > 0,
      rq = g => (r.gq ? Math.trunc(((g.ql || []).find(z => z[0] === 'base_reservation_efficiency_+%') || [0, 0])[1] * r.gq(g) + 1e-9) : 0);
    let flat = 0,
      inc = 0,
      less = 1;
    for (const l of L) {
      let m;
      if (/^You have no Spirit$/i.test(l)) less = 0;
      else if ((m = l.match(/^(\d+)% less Spirit$/i))) less *= 1 - m[1] / 100;
      else if ((m = l.match(/^\(?(\d+)(?:-(\d+))?\)?% reduced Spirit$/i))) inc -= num(m[1], m[2]);
      else if ((m = l.match(/^-(\d+) to Spirit per (\d+) Levels$/i))) flat -= m[1] * Math.floor(r.o.lv / m[2]);
      // PoB PerStat Life: 최대 생명력 N당 정신력
      else if ((m = l.match(/^\+(\d+) to Maximum Spirit per (\d+) Maximum Life$/i))) flat += m[1] * Math.floor(((r.at3 && r.at3.life) || 0) / m[2] + 1e-4);
      else if ((m = l.match(/^\+\(?(\d+)(?:-(\d+))?\)? to Spirit$/i))) flat += Math.floor(num(m[1], m[2]));
      else if ((m = l.match(/^\(?(\d+)(?:-(\d+))?\)?% increased Spirit$/i))) inc += num(m[1], m[2]);
    }
    S.gear = Math.floor((S.budget + flat + G.reduce((a, b) => a + b, 0)) * Math.max(0, 1 + inc / 100) * less + 0.5) - S.budget; // PoB: 반올림
    // 무기 세트마다 전직 효과가 다르면 적은 쪽에 맞춘다
    if (im && !half && (E.ascHide(r, 1).length || E.ascHide(r, 2).length)) {
      const q = { ...r, A: { ...r.A, ws: 2 }, S: { ...S, use: [], add: [], main: null } };
      apply(q, nodes, uni, 1);
      S.gear = Math.min(S.gear, q.S.gear);
    }
    S.tot = S.budget + S.gear;
    let spent = 0;
    if (S.main) {
      S.main.c =
        cost(
          r.P.g,
          r.U.main.map(z => z.s),
          L
        ) * S.main.n;
      spent += S.main.c;
    }
    const all = z => [...(z.sup || []), ...(z.lin || [])].map(q => q.s),
      unit = S.main ? S.main.c / S.main.n : 0;
    for (const z of [...S.use, ...S.add])
      if (!z.main) {
        if (!z.s0) {
          z.s0 = z.sup || [];
          z.l0 = z.lin || [];
        }
        // 불러온 빌드라도 직접 추가한 젬(ak)은 정신력을 더 먹는 보조 젬을 빼고 넣는다
        const kp = ((im && !z.ak) || z.man) && S.use.includes(z);
        z.sup = kp ? z.s0 : z.s0.filter(q => !xt(q.s));
        z.lin = kp ? z.l0 : z.l0.filter(q => !xt(q.s));
        z.xs = [];
        z.b = cost(gz(z), [], L, rq(z.g));
        z.c = cost(gz(z), all(z), L, rq(z.g)) * (im && z.cn > 1 ? z.cn : 1);
      }
    for (const z of S.use) spent += z.c;
    // 주력이 정신력을 쓰는 소환수면 남는 정신력만큼 더 부른다
    if (!im && unit > 0) {
      const n = Math.max(1, S.main.n + Math.floor((S.tot - spent) / unit));
      spent += (n - S.main.n) * unit;
      S.main.n = n;
      S.main.c = n * unit;
      S.add
        .filter(z => z.main)
        .forEach((z, i) => {
          z.c = unit;
          z.k = `${n + i + 1}마리째 소환`;
        });
    }
    // 추천 빌드: 추가 점유가 있는 보조 젬은 정신력이 남을 때만 꽂는다
    if (!im)
      for (const z of S.use)
        if (!z.man)
          for (const k of ['s0', 'l0'])
            for (const q of z[k])
              if (xt(q.s)) {
                const c = cost(gz(z), [...all(z), q.s], L, rq(z.g)) - z.c;
                if (spent + c <= S.tot) {
                  z[k === 's0' ? 'sup' : 'lin'].push(q);
                  z.c += c;
                  spent += c;
                } else z.xs.push({ ...q, c });
              }
    for (const z of S.add)
      if (!z.main)
        for (const q of [...z.s0, ...z.l0])
          if (xt(q.s)) z.xs.push({ ...q, c: cost(gz(z), [...all(z), q.s], L, rq(z.g)) - z.c });
          else z.main && 0;
    if (im && !half) spent = bySet(r, S, L, cost, rq);
    S.spent = spent;
    S.left = Math.max(0, S.tot - spent);
    let need = Math.max(0, spent - S.tot);
    const free = Math.max(0, S.tot - spent);
    need = need || -free;
    for (const z of S.add) z.need = Math.max(0, (need += z.c));
  }
  // 추천 빌드: 장비로 정신력이 남으면 다음 추천 스킬을 순서대로 켠다. 직접 뺀 스킬(dk)은 자리만 비워 둔다
  function fill(r, dk) {
    const S = r.S,
      L = [];
    let left = S.tot - S.spent;
    for (const z of S.add.filter(z => !z.main && z.c > 0)) {
      if (z.c > left) continue;
      left -= z.c;
      if (!dk.includes(z.g.n)) L.push(z);
    }
    S.use.push(...L);
    S.add = S.add.filter(z => !L.includes(z));
    return L.length;
  }
  return { apply, fill, cost, eff, lines };
}
if (typeof module !== 'undefined') module.exports = makeSpirit;
