// 생존 수치: 생명력, 마나, 에너지 보호막, 방어도, 회피 (PoB와 같은 순서로 더한다)
function makeDef(D, E) {
  const mid = s => s.replace(/\((-?[\d.]+)-(-?[\d.]+)\)/g, (m, a, b) => String((+a + +b) / 2)), PC = { Helmet: 'h', 'Body Armour': 'b', Gloves: 'g', Boots: 't', 'Weapon 2': 's' };
  return function (r, nodes, uni, RS, dn) {
    const Z = prep(D, E, r, nodes, r.E, uni); uni = Z.uni; nodes = Z.nodes;
    const P = r.P, at = D.C[r.o.cls].at, A = { str: at[0] + 5 * r.cnt[0], dex: at[1] + 5 * r.cnt[1], int: at[2] + 5 * r.cnt[2] }, F = { life: 0, mana: 0, es: 0, ar: 0, ev: 0, wd: 0 }, I = { wd: 0, life: 0, mana: 0, es: 0, ar: 0, ev: 0 }, M = { life: 1, mana: 1, es: 1, ar: 1, ev: 1 }, SL = {}, K = new Set(), cond = [], AP = { str: 0, dex: 0, int: 0 }, whE = [], PL = [], PB = [], NI = {};
    const part = { h: [0, 0, 0], b: [0, 0, 0], g: [0, 0, 0], t: [0, 0, 0], s: [0, 0, 0] }, KN = { life: 'life', mana: 'mana', 'energy shield': 'es', armour: 'ar', evasion: 'ev', 'evasion rating': 'ev', 'runic ward': 'wd' };
    const put = (k, v) => { for (const w of k.split(/, | and /)) if (KN[w]) I[KN[w]] += v; };
    function line(raw, sc) {
      const t = mid(raw).toLowerCase().replace(P.ci ? / (when|while) on full life$/ : /$^/, ''); let m; const v = x => sc === 1 ? +x : Math.trunc(+x * sc);
      if (m = t.match(/^(.*?) per (?:(\d+) )?(strength|dexterity|intelligence|maximum life)$/)) { PL.push([m[1], +m[2] || 1, m[3]]); return; }
      if (m = t.match(/^\+(\d+) to maximum energy shield per (\d+) item evasion on equipped body armour$/)) { PB.push([+m[1], +m[2]]); return; } if (m = t.match(/^gain no inherent bonus from (strength|dexterity|intelligence)$/)) { NI[m[1].slice(0, 3)] = 1; return; }
      if (/^(minions|allies|totems|companions|enemies|bonded|overgrown|regenerate|recover|leech)/.test(t)) return;
      if (m = t.match(/^\+([\d.]+) to (strength|dexterity|intelligence)(?: and (strength|dexterity|intelligence))?$/)) { for (const z of [m[2], m[3]]) if (z) A[z.slice(0, 3)] += v(m[1]); return; }
      if (m = t.match(/^([\d.]+)% increased (strength|dexterity|intelligence|attributes)$/)) { for (const z of m[2] === 'attributes' ? ['str', 'dex', 'int'] : [m[2].slice(0, 3)]) AP[z] += v(m[1]); return; }
      if (m = t.match(/^\+([\d.]+) to all attributes$/)) { A.str += v(m[1]); A.dex += v(m[1]); A.int += v(m[1]); return; }
      if (m = t.match(/^([+-])([\d.]+) to maximum (life|mana|energy shield|runic ward)$/)) { F[KN[m[3]]] += v(m[2]) * (m[1] === '-' ? -1 : 1); return; }
      if (m = t.match(/^\+([\d.]+) to (armour|evasion rating)$/)) { F[KN[m[2]]] += v(m[1]); return; }
      if (m = t.match(/^([\d.]+)% (increased|reduced) maximum (life|mana|energy shield|runic ward)(?: and (life|mana|energy shield))?$/)) { const q = v(m[1]) * (m[2] === 'reduced' ? -1 : 1); for (const z of [m[3], m[4]]) if (z) I[KN[z]] += q; return; }
      if (m = t.match(/^([\d.]+)% (more|less) maximum (life|mana|energy shield)$/)) { M[KN[m[3]]] *= 1 + (m[2] === 'less' ? -1 : 1) * m[1] / 100; return; }
      if (m = t.match(/^([\d.]+)% (increased|reduced) (?:global )?((?:armour|evasion rating|evasion|energy shield)(?:, (?:armour|evasion rating|evasion|energy shield))*(?: and (?:evasion rating|evasion|energy shield|armour))?)(.*)$/)) {
        const q = v(m[1]) * (m[2] === 'reduced' ? -1 : 1), tail = m[4].trim(); if (!tail) return put(m[3], q); const w = tail.match(/^from equipped (body armour|shield|helmet|gloves|boots)$/); if (w) { const k = { 'body armour': 'b', shield: 's', helmet: 'h', gloves: 'g', boots: 't' }[w[1]]; for (const z of m[3].split(/, | and /)) SL[k + KN[z]] = (SL[k + KN[z]] || 0) + q; return; } if (/^while you have energy shield$/.test(tail)) { whE.push([m[3], q]); return; } cond.push(raw); return;
      }
      if (m = t.match(/^([\d.]+)% more armour from equipped body armour$/)) { SL.bm = m[1] / 100; return; }
      if (/converts? all evasion rating to armour/.test(t)) K.add('e2a'); if (/convert all armour to evasion rating/.test(t)) K.add('a2e');
    }
    const kn = n => { K.add(n.n); };
    const small = r.A.order.includes(30115); for (const i of nodes) { const n = E.N.get(i); if (n.t === 2) kn(n); for (const s of n._s || n.s) line(D.S[s][0], small && n.t === 0 ? 1.5 : 1); }
    for (const i of Z.asc) { const n = E.AN[r.o.asc].get(i), p = r.A.pick(i); for (const s of p !== null ? n.e.o[p][1] : n.s) line(D.S[s][0], 1); }
    if (r.IM) for (const l of r.IM.ql) line(l, 1); for (const l of Z.jl) line(l, 1);
    let ward = 0; for (const s of Z.E) {
      const u = uni[s.id], im = imOf(s, u); let L = im ? im.lines : u ? u.m.map(i => D.S[i][0]) : s.mods.map(m => m[0]); const R0 = rnOf(s, im, u); if (R0) L = [...L, ...R0]; if (u) for (const f of E.effects(u)) if (f.ty === 'key') { kn(f.key); for (const i of f.key.s) line(D.S[i][0], 1); }
      const pc = PC[s.id], rb = im && im.raw && im.raw.split('\n').slice(1, 6).map(z => z.trim()).find(z => D.DF[z]), bn = rb ? rb : u ? u.b : s.base && s.base[0], RF = rfOf(s, u), df = pc && (RF && RF.d || D.DF[bn]); if (RF && RF.wd) ward += Math.round(RF.wd * (1 + (im ? im.qual : 20) / 100)); if (df) {
        const f = [0, 0, 0]; let inc = [0, 0, 0]; L = L.filter(x => { const t = mid(x).toLowerCase(); let m; if (m = t.match(/^\+([\d.]+) to (armour|evasion rating|maximum energy shield)$/)) { f[{ armour: 0, 'evasion rating': 1, 'maximum energy shield': 2 }[m[2]]] += +m[1]; return false; } if (m = t.match(/^([\d.]+)% increased (armour|evasion rating|energy shield|evasion|armour and evasion|armour and energy shield|evasion and energy shield|armour, evasion and energy shield|armour and evasion rating)$/)) { m[2].split(/, | and /).forEach(z => { const k = { armour: 0, evasion: 1, 'evasion rating': 1, 'energy shield': 2 }[z]; if (k !== undefined) inc[k] += +m[1]; }); return false; } return true; });
        const q = 1 + (im ? im.qual : 20) / 100; for (let k = 0; k < 3; k++) part[pc][k] = Math.round((df[k] + f[k]) * (1 + inc[k] / 100) * q); if (pc === 's') part.bl = df[3];
      }
      for (const l of L) line(l, 1);
    }
    for (const [a, n] of PB) F.es += Math.floor(part.b[1] / n) * a;
    for (const z in AP) A[z] = Math.round(A[z] * (1 + AP[z] / 100)); if (F.es > 0 || ['h', 'b', 'g', 't', 's'].some(p => part[p][2])) for (const [k, q] of whE) put(k, q);
    for (const [q, n, w] of PL) if (w !== 'maximum life') { const c = Math.floor(A[w.slice(0, 3)] / n); if (c > 0) line(q.replace(/^\+(\d+) life$/, '+$1 to maximum life').replace(/\d+(?:\.\d+)?/g, z => String(z * c)), 1); }
    const GB = K.has("Giant's Blood"), lv = r.o.lv, S0 = k => ['h', 'b', 'g', 't', 's'].reduce((a, p) => a + part[p][k] * (1 + (I[['ar', 'ev', 'es'][k]] + (SL[p + ['ar', 'ev', 'es'][k]] || 0)) / 100) * (p === 'b' && k === 0 && SL.bm ? 1 + SL.bm : 1), 0);
    let ar = (S0(0) + (F.ar + (SL.str ? A.str : 0)) * (1 + I.ar / 100)) * M.ar, ev = (S0(1) + (7 + F.ev) * (1 + I.ev / 100)) * M.ev, es = (S0(2) + F.es * (1 + I.es / 100)) * M.es; if (K.has('e2a')) { ar += ev; ev = 0; } if (K.has('a2e')) { ev += ar; ar = 0; }
    let life = Math.floor((16 + 12 * lv + A.str * (NI.str ? 0 : GB ? 1 : 2) + F.life) * (1 + I.life / 100) * M.life), mana = Math.floor((30 + 4 * lv + A.int * (NI.int ? 0 : 2) + F.mana) * (1 + I.mana / 100) * M.mana); if (P.ci || K.has('Chaos Inoculation')) life = 1; if (K.has('Blood Magic')) mana = 0;
    for (const [q, n, w] of PL) if (w === 'maximum life') { const m = q.match(/^\+(\d+) to maximum (energy shield|mana)$/); if (m) { const v = Math.floor(life / n) * m[1]; if (m[2] === 'mana') { if (!K.has('Blood Magic')) mana += Math.floor(v * (1 + I.mana / 100)); } else es += v * (1 + I.es / 100) * M.es; } }
    if (r.IM && r.IM.cfg) { const C = r.IM.cfg, on = n => r.F.concat(r.S.use).find(z => z.g.n === n); let z; if (C.useEnduranceCharges && (z = on('Charge Regulation') && r.IM.act.get('Charge Regulation'))) { const k = 1 + [15, 15, 16, 16, 16, 16, 17, 17, 17, 17, 18, 18, 18, 18, 19, 19, 19, 19, 20, 20, 20, 20, 21, 21][Math.min(24, Math.max(1, z.lv || 1)) - 1] / 100; ar *= k; ev *= k; es *= k; } if (C.windDancerStacks && on('Wind Dancer')) ev *= 1 + Math.min(3, C.windDancerStacks) * .1; }
    if (K.has('Eldritch Battery')) { mana += Math.round(es); es = 0; }
    const res = RS ? RS.v : [0, 0, 0, 0], pool = life + es, hit = [0, 1, 2].map(i => pool / (1 - Math.min(90, res[i]) / 100)); const ch = life === 1 ? Infinity : (life + es / 2) / (1 - Math.min(90, res[3]) / 100), a = ar, ph = pool > 0 ? (10 * pool + Math.sqrt(100 * pool * pool + 40 * pool * a)) / 20 : 0;
    ward = Math.round((ward + F.wd) * (1 + I.wd / 100)); return { ...A, ward, life, mana, es: Math.round(es), ar: Math.round(ar), ev: Math.round(ev), res, hit, ch, ph, dr: ph ? a / (a + 10 * ph) : 0, part, cond, incL: I.life };
  };
}
if (typeof module !== 'undefined') module.exports = { makeDef };
