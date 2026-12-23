// 정신력 점유: (기본 + 보조 젬 추가 점유) × 보조 젬 배율 ÷ 점유 효율
function makeSpirit(D, E) {
  const TY = { herald: g => g.st.includes('Herald'), companion: g => g.st.includes('Companion'), minion: g => g.st.some(t => /Minion/.test(t)), meta: g => g.st.includes('Meta'), remnant: g => g.st.includes('GeneratesRemnants'), totem: g => g.st.includes('SummonsTotem'), buff: g => g.st.includes('Buff') || !g.st.includes('Minion') };
  function lines(r, nodes, slots, uni) {
    const Z = prep(D, E, r, nodes, slots, uni); slots = Z.E; uni = Z.uni; nodes = Z.nodes;
    const L = [], G = []; for (const i of nodes) { const n = E.N.get(i); for (const s of n._s || n.s) L.push(D.S[s][0]); } for (const i of Z.asc) { const n = E.AN[r.o.asc].get(i), p = r.A.pick(i); for (const s of p !== null ? n.e.o[p][1] : n.s) L.push(D.S[s][0]); }
    L.push(...Z.jl); for (const s of slots) { const u = uni[s.id], im = imOf(s, u); const l = im ? im.lines : u ? u.m.map(i => D.S[i][0]) : s.mods.map(m => m[0]); if (im && im.spv) { G.push(im.spv); L.push(...l.filter(z => !/spirit$/i.test(z))); } else L.push(...l); } return { L, G };
  }
  const num = (a, b) => (+a + +(b || a)) / 2;
  function eff(L, g) {
    let inc = 0, more = 1, less = 1; for (const l0 of L) { if (!/reserv/i.test(l0)) continue; const l = l0.toLowerCase(); let m;
      if (/^persistent buffs have 50% less reservation/.test(l)) { less *= .5; continue; } if (m = l.match(/^skills reserve (\d+)% less spirit/)) { less *= 1 - m[1] / 100; continue; } if (/ per |buff skills per/.test(l)) continue;
      m = l.match(/^(?:(non-)?(\w+) skills have )?\(?([\d.]+)(?:-([\d.]+))?\)?% (increased|reduced|more|less) (?:spirit )?reservation efficiency(?: of (non-)?(\w+)?(?: ?skills)?(?: which create (undead) minions)?)?$/); if (!m) continue;
      const t = m[8] ? 'minion' : m[2] || m[7], f = t && t !== 'skills' ? TY[t] : null; if (t && t !== 'skills' && !f) continue; if (f && f(g) === !!(m[1] || m[6])) continue; const v = num(m[3], m[4]); if (m[5] === 'increased') inc += v; else if (m[5] === 'reduced') inc -= v; else more *= 1 + (m[5] === 'more' ? v : -v) / 100; }
    return { inc: Math.max(-99, inc), more, less };
  }
  const cost = (g, sup, L) => { if (sup.some(s => s.n === "Atziri's Communion")) return 0; const e = eff(L, g), add = sup.reduce((a, s) => a + (s.a || 0), 0), mul = sup.reduce((a, s) => a * (1 + (s.rm || 0) / 100), 1); return Math.max(0, Math.round((g.sp + add) * mul * e.less / (1 + e.inc / 100) / e.more)); };
  function apply(r, nodes, uni, half) {
    const S = r.S, { L, G } = lines(r, nodes, r.E, uni), im = !!r.IM, xt = s => s.a > 0 || s.rm > 0; let flat = 0, inc = 0; for (const l of L) { let m; if (m = l.match(/^\+\(?(\d+)(?:-(\d+))?\)? to Spirit$/i)) flat += Math.floor(num(m[1], m[2])); else if (m = l.match(/^\(?(\d+)(?:-(\d+))?\)?% increased Spirit$/i)) inc += num(m[1], m[2]); }
    S.gear = Math.floor((S.budget + flat + G.reduce((a, b) => a + b, 0)) * (1 + inc / 100)) - S.budget;
    // 무기 세트마다 전직 효과가 다르면 적은 쪽에 맞춘다
    if (im && r.IM.h2 && (r.IM.h2.length || r.IM.h1.length) && !half) { const q = { ...r, A: { ...r.A, hide: r.IM.h2 }, S: { ...S, use: [], add: [], main: null } }; apply(q, nodes, uni, 1); S.gear = Math.min(S.gear, q.S.gear); } S.tot = im ? S.budget + S.gear : S.budget; let spent = 0;
    if (S.main) { S.main.c = cost(r.P.g, r.U.main.map(z => z.s), L) * S.main.n; spent += S.main.c; } const all = z => [...(z.sup || []), ...(z.lin || [])].map(q => q.s);
    for (const z of [...S.use, ...S.add]) if (!z.main) { if (!z.s0) { z.s0 = z.sup || []; z.l0 = z.lin || []; } z.sup = (im || z.man) && S.use.includes(z) ? z.s0 : z.s0.filter(q => !xt(q.s)); z.lin = (im || z.man) && S.use.includes(z) ? z.l0 : z.l0.filter(q => !xt(q.s)); z.xs = []; z.b = cost(z.g, [], L); z.c = cost(z.g, all(z), L); }
    for (const z of S.use) spent += z.c;
    // 추천 빌드: 추가 점유가 있는 보조 젬은 정신력이 남을 때만 꽂는다
    if (!im) for (const z of S.use) if (!z.man) for (const k of ['s0', 'l0']) for (const q of z[k]) if (xt(q.s)) { const c = cost(z.g, [...all(z), q.s], L) - z.c; if (spent + c <= S.budget) { z[k === 's0' ? 'sup' : 'lin'].push(q); z.c += c; spent += c; } else z.xs.push({ ...q, c }); }
    for (const z of S.add) if (!z.main) for (const q of [...z.s0, ...z.l0]) if (xt(q.s)) z.xs.push({ ...q, c: cost(z.g, [...all(z), q.s], L) - z.c }); else z.main && 0;
    if (im && r.IM.sa) spent += r.IM.sa; S.spent = spent; S.left = Math.max(0, S.tot - spent); let need = Math.max(0, spent - S.budget); const free = Math.max(0, S.budget - spent); need = need || -free; for (const z of S.add) z.need = Math.max(0, need += z.c);
  }
  return { apply, cost, eff, lines };
}
if (typeof module !== 'undefined') module.exports = makeSpirit;
