// ---- 장비 수치 조절: 불러온 내 장비와 수치가 변하는 고유
const NUMR = /-?\d+(?:\.\d+)?/g,
  TOKR = /\((-?[\d.]+)-(-?[\d.]+)\)|\d+(?:\.\d+)?/g,
  IVA = t => String(t).replace(/^(\{[^}]*\})*/, '');
const toks = l => [...l.matchAll(TOKR)].map(m => (m[1] !== undefined ? { lo: +m[1], hi: +m[2], r: 1 } : { lo: +m[0], hi: +m[0], r: 0 })),
  numsOf = l => (l.match(NUMR) || []).map(Number),
  setNum = (l, j, v) => {
    let n = 0;
    return l.replace(NUMR, m => (n++ === j ? String(v) : m));
  };
// 범위가 적힌 원문에 실제 숫자를 채운다. 부호가 앞에 따로 붙은 고정 숫자는 크기만 넣는다
const fillT = (t, v) => {
  let n = 0;
  return t
    .replace(TOKR, (m, a) => {
      const q = v[n++];
      return q === undefined ? m : String(a !== undefined ? q : Math.abs(q));
    })
    .replace(/\+-/g, '-');
};
const ivOf = s => {
  const z = S.iv?.[s.id];
  return z && z.k === itK(s) ? z : null;
};
function applyVal() {
  const sw = r.E.swap;
  r.E = r.E.map(s => {
    const z = S.iv?.[s.id];
    if (!z || (!Object.keys(z.v).length && z.an === undefined)) return s;
    if (z.k.startsWith('u:')) {
      const u = D.U.find(q => 'u:' + q.n === z.k && !q.alt) || D.U.find(q => 'u:' + q.n === z.k);
      if (!u) return s;
      if (s.im && s.im.u === u) return z.an === undefined ? s : { ...s, im: insIm(s.im, z.an) };
      const lines = u.m.map((i, j) => z.v[j] || D.S[i][0]),
        L = u.raw.split('\n');
      for (const j in z.v) {
        const src = D.S[u.m[j]]?.[0];
        let k = -1;
        L.forEach((l, i) => {
          if (IVA(l) === src) k = i;
        });
        if (k >= 0) L[k] = L[k].slice(0, L[k].length - IVA(L[k]).length).replace(/\{range:[^}]*\}/, '') + z.v[j];
      }
      const o = {
        ...s,
        imu: {
          u,
          name: u.n,
          base: u.b,
          lines,
          tr: lines.map((l, j) => {
            const ko = D.S[u.m[j]][1];
            return [l, z.v[j] ? (ko && fillT(ko, numsOf(l))) || l : ko || l];
          }),
          qual: 20,
          rl: [],
          rn: [],
          sk: 0,
          raw:
            'Rarity: UNIQUE\n' +
            (/^Weapon /.test(s.id) && u.ty !== 'Quiver' ? L.join('\n').replace(/^(.*\n.*\n)/, '$1Quality: 20\n') : L.join('\n'))
        }
      };
      if (z.an) o.imu = insIm(o.imu, z.an);
      return o;
    }
    const im = s.im;
    if (!im || s.cu || z.k !== im.name + '|' + im.base) return s;
    let R = im.raw.split('\n');
    const lines = im.lines.map((l, i) => z.v[i] || l),
      tr = lines.map((l, i) => (z.v[i] ? [l, IP.ko(l) || l] : im.tr[i]));
    for (const i in z.v) {
      const v = numsOf(z.v[i]);
      for (const q of im.inf[i]?.raw || []) {
        const k = R.findIndex(l => l.trim() === q);
        if (k < 0) continue;
        const b = IVA(q),
          n = toks(b).length;
        R[k] = q.slice(0, q.length - b.length).replace(/\{range:[^}]*\}/g, '') + fillT(b, v.splice(0, n));
      }
    }
    let m = { ...im, lines, tr, raw: R.join('\n') };
    if (z.an !== undefined) m = insIm(m, z.an);
    return { ...s, im: m, mods: im.u ? s.mods : tr };
  });
  r.E.swap = sw;
}
// 옵션이 어느 접두·접미의 몇 티어인지 찾는다. 원문 범위가 있으면 범위로, 없으면 수치로 맞춘다
function affT(A, L, g) {
  const k = L.map(z => tkey(z.src || z.l)).join('/');
  let best = null;
  for (const a of A) {
    if ((g && a.p !== (g === 'P')) || a.top[1].length !== L.length) continue;
    a.t.forEach((t, i) => {
      if ((t.K ||= t[1].map(tkey).join('/')) !== k) return;
      const same = L.every((z, j) => (z.src || '') === t[1][j]),
        v = L.map((z, j) => {
          const n = numsOf(z.l).map(Math.abs),
            T = toks(t[1][j]);
          return T.every((q, x) => n[x] >= Math.min(Math.abs(q.lo), Math.abs(q.hi)) && n[x] <= Math.max(Math.abs(q.lo), Math.abs(q.hi)));
        }).every(Boolean),
        n0 = numsOf(L[0].l).map(Math.abs)[0] || 0,
        hi = Math.abs((toks(t[1][0])[0] || { hi: 0 }).hi),
        sc = (v ? 4 : 0) + (same ? 2 : 0) - (v ? 0 : Math.min(1, Math.abs(n0 - hi) / Math.max(1, hi)));
      if (!best || sc > best.sc) best = { a, i, n: a.t.length - i, of: a.t.length, t, v, same, sc };
    });
  }
  return best && (L.length === 1 || best.v || best.same) ? best : null;
}
// 옵션 줄들을 접두·접미로 나눈다. 두세 줄짜리 옵션은 줄이 떨어져 있어도 묶고, 접두 3 접미 3을 넘지 않는 쪽을 고른다
// I: { l 줄, src 원문 범위, g 접두 P 접미 S, x 특수 옵션 종류 }. 결과: { ix 줄 번호, hit 티어, sp 합쳐진 옵션이면 나눈 수치 }
const grC = new Map();
function grpL(A, I, id) {
  const key = id + '|' + I.map(z => [z.l, z.src || '', z.g || '', z.x || ''].join('~')).join('|'),
    c0 = grC.get(key);
  if (c0) return c0;
  const K = I.map(z => tkey(z.src || z.l)),
    C = I.map(() => []),
    xOk = (a, ix) => {
      const x = ix.map(i => I[i].x).find(Boolean);
      return !x || XK[a.d] === x ? 0 : 1;
    },
    // 심연, 합금 같은 특수 묶음은 표시가 있거나 따로 나누면 개수가 넘칠 때만 고른다
    spc = (a, ix) => (!a.d ? 0 : ix.some(i => I[i].x === XK[a.d]) ? 0 : ix.length > 1 ? 1.3 : 0.3),
    add = (ix, G, w, sp) => C[Math.min(...ix)].push({ ix, G, w, sp }),
    mk = (h, ix) => ({ ix, hit: h, p: h.a.p });
  // 티어마다 글이 다른 옵션(빨라짐, 느려짐)은 글마다 따로 본다
  const V = A.flatMap(a => [...new Set(a.t.map(t => (t.K ||= t[1].map(tkey).join('/'))))].map(k => [a, k.split('/')]));
  for (const [a, T] of V) {
    const f = ix => {
        if (ix.length < T.length) {
          K.forEach((k, i) => {
            if (k === T[ix.length] && !ix.includes(i)) f([...ix, i]);
          });
          return;
        }
        if (ix.some(i => I[i].g !== I[ix[0]].g)) return;
        const h = affT([a], ix.map(i => I[i]), I[ix[0]].g);
        if (h)
          add(ix, [mk(h, ix)], 1 + (h.v ? 0 : 2) - (h.same ? 0.5 : 0) + spc(a, ix) + xOk(a, ix) + (Math.max(...ix) - Math.min(...ix)) * 0.01);
        // 같은 효과의 한 줄 옵션과 합쳐져 나온 경우: 방어도 58%가 묶음 옵션 32%와 한 줄 옵션 26%의 합
        if (T.length < 2 || h?.v || a.d || ix.some(i => I[i].src || I[i].g || numsOf(I[i].l).length !== 1)) return;
        ix.forEach((i, j) => {
          const v = Math.abs(numsOf(I[i].l)[0]),
            b = A.find(b => b !== a && !b.d && b.p === a.p && b.top[1].length === 1 && tkey(b.top[1][0]) === K[i]);
          if (!b) return;
          a.t.forEach((t, ti) => {
            const R = t[1].map(l => toks(l)[0]);
            if (!R.every((q, x) => x === j || (q && Math.abs(numsOf(I[ix[x]].l)[0]) >= q.lo && Math.abs(numsOf(I[ix[x]].l)[0]) <= q.hi))) return;
            const bi = b.t.findIndex(z => (q => v >= q.lo + R[j].lo && v <= q.hi + R[j].hi)(toks(z[1][0])[0]));
            if (bi < 0) return;
            const q = toks(b.t[bi][1][0])[0],
              v1 = Math.min(R[j].hi, v - q.lo),
              rest = ix.filter(z => z !== i),
              cut = (o, k, L) => ({
                a: { ...o, t: o.t.map(L), top: L(o.top) },
                i: k,
                n: o.t.length - k,
                of: o.t.length,
                t: L(o.t[k]),
                v: true,
                same: false,
                sc: 0
              }),
              both = z => [z[0], [z[1][0].replace(TOKR, () => `(${q.lo + R[j].lo}-${q.hi + R[j].hi})`)], z[2]];
            add(
              ix,
              [mk(cut(b, bi, both), [i]), mk(cut(a, ti, z => [z[0], z[1].filter((_, x) => x !== j), z[2]]), rest)],
              2.6,
              [[setNum(I[i].l, 0, v - v1)], ix.map((z, x) => (x === j ? setNum(I[i].l, 0, v1) : I[z].l))]
            );
          });
        });
      };
    f([]);
  }
  let best = null;
  const go = (i, on, L, w, P, Q) => {
    const w9 = w + Math.max(0, P - 3) * 6 + Math.max(0, Q - 3) * 6;
    if (best && w9 >= best.w) return;
    while (i < I.length && on.has(i)) i++;
    if (i === I.length) {
      best = { w: w9, L };
      return;
    }
    for (const c of C[i]) {
      if (c.ix.some(z => on.has(z))) continue;
      const p = c.G.filter(z => z.p).length,
        dup = c.G.some(z => L.some(y => y.G.some(q => q.hit && q.hit.a.i === z.hit.a.i))) ? 3 : 0;
      go(i + 1, new Set([...on, ...c.ix]), [...L, c], w + c.w + dup, P + p, Q + c.G.length - p);
    }
    go(i + 1, new Set([...on, i]), [...L, { ix: [i], G: [{ ix: [i], hit: null }] }], w + 8, P, Q);
  };
  for (const c of C) c.sort((a, b) => a.w - b.w);
  go(0, new Set(), [], 0, 0, 0);
  const O = best.L;
  if (grC.size > 400) grC.clear();
  grC.set(key, O);
  return O;
}
// 지금 낀 장비의 옵션을 줄 단위로 정리한다
function rowsOf(s) {
  const u = uOf(s),
    im = imOf(s, u),
    O = [];
  if ((u && im !== s.im) || (u && !im)) {
    u.m.forEach((q, i) => {
      const src = D.S[q][0],
        l = im && im.lines[i] !== src ? im.lines[i] : midl(src),
        ko = D.S[q][1];
      O.push({ g: 'U', L: [{ l, src, i, ko: ko ? fillT(ko, numsOf(l)) : l }] });
    });
    const an = im?.lines.find(isAn);
    if (an) O.push({ g: 'C', L: [{ l: an, src: '', i: u.m.length, ko: koL(an) }] });
    return O;
  }
  if (u) {
    for (const f of im.inf) {
      if (f.g === 'R') continue;
      const j = im.inf.indexOf(f),
        l = im.lines[j],
        us = u.m.map(i => D.S[i][0]).find(t => tkey(t) === tkey(l));
      O.push({
        g: f.g === 'C' ? 'C' : 'U',
        L: [{ l, src: us || f.src, i: f.i, ko: ((im.tr[j] || [])[1] !== l && (im.tr[j] || [])[1]) || koL(l) }]
      });
    }
    return O;
  }
  const base = im && im.base ? im.base : s.base?.[0],
    A = AF && AF.B[base] ? affs(base) : [],
    IM0 = AF?.I[base] || [],
    I =
      im && im.rar !== 'NONE'
        ? im.lines.map((l, j) => ({
            l,
            src: im.inf?.[j]?.src === l ? '' : im.inf?.[j]?.src,
            i: im.inf?.[j]?.i ?? j,
            g: im.inf?.[j]?.g || '',
            ko: (im.tr[j] || [])[1] || koL(l)
          }))
        : s.mods.map((m, i) => ({ l: m[0], src: '', i, g: '', ko: m[1] || m[0] }));
  const sI = new Set(),
    X9 = [];
  for (const z of I) {
    if (z.g === 'R') continue;
    if (z.g === 'I' || z.g === 'C' || (!z.g && !sI.has(tkey(z.l)) && IM0.some(l => tkey(l) === tkey(z.l)))) {
      sI.add(tkey(z.l));
      O.push({ g: z.g || 'I', L: [z] });
    } else X9.push(z);
  }
  for (const c of grpL(A, X9, base))
    for (const { ix, hit } of c.G)
      O.push({ g: X9[ix[0]].g || (hit ? (hit.a.p ? 'P' : 'S') : ''), L: ix.map(i => X9[i]), t: hit });
  return O;
}
// 착용 레벨: 베이스 레벨과 가장 높은 옵션 레벨의 80% 중 큰 쪽. 아이템 레벨: 그 옵션들이 붙으려면 필요한 최소
const lvOf = s => {
    const u = uOf(s),
      im = imOf(s, u),
      b = (im && im.base) || s.base?.[0];
    if (im && im.rar === 'NONE' && !u) return null;
    if (u) return { w: Math.max(1, u.l || 1), i: (im && im.ilv) || 0, x: 1 };
    const B = KOI?.B[b];
    if (!B || !AF) return null;
    const m = Math.max(0, ...rowsOf(s).map(o => (o.t ? o.t.t[0] : /^Has 2 Charm Slot/.test(o.L[0].l) ? 30 : 0)));
    return {
      w: Math.max(1, B[2], Math.floor(Math.max(0, ...rowsOf(s).map(o => (o.t ? o.t.t[0] : 0))) * 0.8)),
      i: (im && im.ilv) || Math.max(1, B[2], m),
      x: im && im.ilv ? 1 : 0
    };
  },
  lvIt = z => (z.i ? (z.x ? `${z.i}` : `${z.i} 이상`) : ''),
  lvTx = s => {
    const z = lvOf(s);
    return z ? `<small class="lvl${GM && !lvOk(z.w) ? ' dn' : ''}">착용 레벨 ${z.w}${z.i ? `, 아이템 레벨 ${lvIt(z)}` : ''}</small>` : '';
  };
const TBT = '티어',
  rgT = (a, b) => (a === b ? fmN(a) : `${fmN(a)}~${fmN(b)}`),
  fmN = v => String(+(+v).toFixed(2)),
  lbl = (ko, k) => {
    const n = (ko.match(NUMR) || []).length;
    if (n !== 1 || k !== 1 || !/[가-힣]/.test(ko) || /\d%?[가-힣]/.test(ko)) return ko;
    return (
      ko
        .replace(/\s*[+-]?\d+(?:\.\d+)?%?\s*/, ' ')
        .replace(/\s+/g, ' ')
        .trim() || ko
    );
  };
// 분열·심연 옵션인지: 불러온 장비는 원문 표시, 만든 장비는 고른 값
const xTg = (o, im) => {
    const i = o.L[0].i;
    if (im?.xt?.[i]) return im.xt[i];
    const w = (im?.inf?.find(q => q.i === i)?.raw || []).join();
    return /\{fractured\}/.test(w) ? 'f' : /\{desecrated\}/.test(w) ? 'd' : o.t?.a.d ? XK[o.t.a.d] : '';
  },
  xBd = v =>
    v
      ? `<em class="gv-tg ${v}">${{ f: '분열', d: '심연', e: '에센스', b: '피의 제련', r: '룬', y: '합금', m: '액체 감정', g: T('균열', 'Breach') }[v] || ''}</em> `
      : '';
// 한 줄: 티어, 이름, 범위, 숫자 칸
function rowH(o, ed, s) {
  return o.L.map((z, x) => {
    const V = numsOf(z.l),
      T0 = z.src ? toks(z.src) : [],
      T1 = o.t ? toks(o.t.t[1][x]) : [],
      A1 = o.t ? o.t.a.t.map(t => toks(t[1][x])) : [];
    const F = V.map((v, j) => {
      const a = T1[j],
        b = T0[j],
        q = a || b,
        mv = o.g === 'U' ? b && b.r : (a && (a.r || A1.some(t => t[j] && t[j].lo !== a.lo))) || (b && b.r);
      return mv && (ed || o.g !== 'U') ? { j, v, lo: Math.min(q.lo, q.hi), hi: Math.max(q.lo, q.hi) } : null;
    }).filter(Boolean);
    const tx = T(z.ko, z.l),
      nm = F.length && ed ? lbl(tx, V.length) : tx,
      pc = nm !== tx && /\d%/.test(z.ko),
      tg =
        o.t && !x
          ? `<b class="tr0" title="T1이 가장 높은 ${TBT}">T${o.t.n} <small>[T1~T${o.t.of}]</small></b>`
          : o.g === 'P' || o.g === 'S'
            ? `<b class="tr0 no">${x ? '' : '특수'}</b>`
            : '';
    return `<div class="vr${GM && s && S.os?.[s.id]?.includes(osK(o)) ? ' vrm' : ''}${x ? ' vr2' : ''}${x < o.L.length - 1 ? ' vr1' : ''}">${GM ? (s && !x && osB(s, osK(o))) || '<span class="stb"></span>' : ''}${tg}<span class="gr">${x || !s ? '' : xBd(xTg(o, imOf(s, uOf(s))))}${esc(nm)}</span>${
      F.length
        ? F.map(f => {
            const bad = f.v < f.lo || f.v > f.hi;
            return `<span class="vi"><small class="${bad && o.g === 'U' ? 'dn' : 'dim'}">${rgT(f.lo, f.hi)}</small>${ed ? `<input type="number" step="any" value="${f.v}" data-iv="${z.i}-${f.j}" aria-label="${esc(nm)} 수치">` : ''}${ed ? `<span class="vp">${pc ? '%' : ''}</span>` : ''}</span>`;
          }).join('')
        : ''
    }</div>`;
  }).join('');
}
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset?.iv === undefined) return;
  const [i, j] = t.dataset.iv.split('-').map(Number),
    s = r.E[gsel],
    v = +t.value;
  if (!s) return;
  const o1 = rowsOf(s).find(o => o.L.some(z => z.i === i)),
    row = o1?.L.find(z => z.i === i);
  if (!row) return;
  if (t.value.trim() === '' || !Number.isFinite(v)) {
    t.value = numsOf(row.l)[j];
    return;
  }
  if (v === numsOf(row.l)[j]) return;
  {
    const b0 = imOf(s, uOf(s))?.base || s.base?.[0];
    if (GM && !uOf(s) && AF?.B[b0]) {
      const h = affT(o1.t ? [o1.t.a] : affs(b0), o1.L.map(z => ({ l: z === row ? setNum(z.l, j, v) : z.l, src: '' })), '');
      if (h && h.v && !lvOk(h.t[0])) {
        t.value = numsOf(row.l)[j];
        lvSay(`T${h.n}`, h.t[0]);
        return;
      }
    }
  }
  const l = setNum(row.l, j, v),
    k = itK(s),
    old = X ? X.a.dps : 0;
  rbGo(() => {
    if (s.cu) {
      S.ri = { ...S.ri, [s.id]: { ...S.ri[s.id], l: S.ri[s.id].l.map((q, x) => (x === i ? l : q)) } };
      return;
    }
    if (S.uni !== 2) {
      const m = {};
      for (const q in WU) m[q] = WU[q].n;
      S.uni = 2;
      S.uw = m;
    }
    const z = S.iv?.[s.id],
      w = z && z.k === k ? { ...z.v } : {};
    const o0 = k.startsWith('u:') ? midl(D.S[uOf(s).m[i]][0]) : IM?.slots[s.id]?.lines[i];
    if (l === o0) delete w[i];
    else w[i] = l;
    S.iv = { ...S.iv, [s.id]: { k, v: w, ...(z && z.k === k && z.an !== undefined ? { an: z.an } : {}) } };
  });
  const d = X && old ? X.a.dps / old - 1 : 0;
  if (Math.abs(d) >= 0.0005) say(`DPS ${fm(old)} → ${fm(X.a.dps)} (${d > 0 ? '+' : '−'}${(Math.abs(d) * 100).toFixed(1)}%)`);
  document.querySelector(`[data-iv="${i}-${j}"]`)?.focus({ preventScroll: true });
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-ivr],[data-cor]');
  if (!b) return;
  const d = b.dataset,
    id = d.ivr || d.cor,
    s = r.E.find(s => s.id === id);
  if (d.ivr)
    rbGo(() => {
      const z = S.iv?.[id];
      S.iv = { ...S.iv };
      if (z?.an !== undefined) S.iv[id] = { k: z.k, v: {}, an: z.an };
      else delete S.iv[id];
    });
  else {
    const q = skInfo(s),
      k = itK(s),
      on = !q.c;
    rbGo(() => {
      S.sn = { ...S.sn, [id]: { k, n: on ? q.n : Math.min(q.n, q.b), c: on ? 1 : 0 } };
    });
    document.querySelector('[data-cor]')?.focus({ preventScroll: true });
  }
});
