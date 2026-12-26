// ---- 룬 바꾸기
let RNS = null,
  RO = null,
  RI = -1,
  roQ = '';
let RNP = null;
const loadRN = () =>
  (RNP ||= (async () => {
    await loadKO();
    const q = await fetch(AT + 'runes.json');
    if (!q.ok) throw 0;
    RNS = new Map((await q.json()).map(z => [z[0], z]));
  })().catch(e => {
    RNP = null;
    throw e;
  }));
const rkOf = s => {
  const u = WU[s.id] || (S.uw?.[s.id] && D.U.find(u => u.n === S.uw[s.id])),
    [t, su] = (u ? `${u.ty}|${u.su || ''}` : s.key || '').split('|');
  if (/^(Helmet|Body Armour|Gloves|Boots)$/.test(t)) return [t.toLowerCase(), 'armour'];
  if (t === 'Focus') return ['focus', 'armour'];
  if (t === 'Shield')
    return [
      { Armour: 'tower shield', Evasion: 'buckler', 'Armour/Evasion': 'targe', 'Armour/Energy Shield': 'crest shield' }[su] || '',
      'armour'
    ];
  if (t === 'Staff' && su !== 'Warstaff') return ['staff', 'caster'];
  if (t === 'Wand') return ['wand', 'caster'];
  if (t === 'Sceptre') return ['sceptre'];
  if (t === 'Staff') return ['quarterstaff', 'weapon'];
  if (/^(Bow|Crossbow|Spear|Talisman|Dagger|Flail|Claw|Trap|(One|Two) Hand (Mace|Sword|Axe))$/.test(t))
    return [t.toLowerCase(), ...(/Sword/.test(t) ? ['sword'] : []), 'weapon'];
  return [];
};
const rnL = (n, ks) => {
  const z = RNS.get(n);
  return z ? z[2].filter(e => ks.includes(e[0])).flatMap(e => e[1]) : [];
};
const RAR = n => /^Legacy|Rune of |'s Rune/.test(n);
const rnSum = L => {
  const M = new Map(),
    R = /\d+(?:\.\d+)?/g;
  for (const l of L) {
    const k = l.replace(R, '#'),
      v = (l.match(R) || []).map(Number),
      o = M.get(k);
    if (o) v.forEach((x, i) => (o[i] += x));
    else M.set(k, v);
  }
  return [...M].map(([k, v]) => {
    let i = 0;
    return k.replace(/#/g, () => String(+v[i++].toFixed(2)));
  });
};
// 소켓 수: 갑옷과 양손 무기는 기본 2칸, 나머지는 1칸. 타락 +1, 처음부터 한 칸 더 달려 떨어진 장비면 또 +1. 소켓이 정해진 고유는 따로
const SKU = { 'Morior Invictus': [4, 1], "Atziri's Splendour": [6, 0], 'The Bringer of Rain': [4, 1], Greymake: [4, 1] },
  SK2 = /^(Body Armour|Bow|Crossbow|Staff|Talisman|Fishing Rod|Two Hand .*)$/;
const uOf = s => {
    if (S.uni !== 2) return WU[s.id] || null;
    const n = S.uw?.[s.id];
    return n ? (WU[s.id]?.n === n ? WU[s.id] : D.U.find(u => u.n === n && !u.alt) || D.U.find(u => u.n === n) || null) : null;
  },
  ownW = (s, u = uOf(s)) => {
    const im = imOf(s, u);
    return im && im === s.im && !s.cu && im.rar !== 'NONE' ? im : null;
  };
const itK = (s, u = uOf(s)) => {
    const im = ownW(s, u);
    return im ? im.name + '|' + im.base : u ? 'u:' + u.n : s.cu ? 'ri' : 'rec';
  },
  snOf = s => {
    const z = S.sn?.[s.id];
    return z && z.k === itK(s) ? z : null;
  };
function skInfo(s) {
  // n: 지금 칸 수, b: 타락 없이 되는 최대, mx: 타락까지 해서 되는 최대, c: 타락 여부
  if (!rkOf(s).length) return null;
  const u = uOf(s),
    im = ownW(s, u),
    t = u ? u.ty : (s.key || '').split('|')[0],
    sp = u && SKU[u.n],
    f3 = foSk(s, u),
    b0 = f3 || (sp ? sp[0] : SK2.test(t) ? 2 : 1),
    z = snOf(s),
    own = im ? im.sk : 0,
    c0 = (im && im.cor) || 0,
    b = c0 ? own : Math.max(b0, own),
    mx = c0 || !b || (sp && !sp[1]) ? b : b + 1,
    n = Math.min(mx, z && z.n !== undefined ? z.n : im && !f3 ? own : b0);
  return { n, b, b0, mx, c: c0 || ((z && z.c) || n > b ? 1 : 0), lk: c0 ? 1 : 0, im, own };
}
// 룬 소켓 추가·빼기: 타락하지 않으면 기본 소켓까지만 늘린다. 만든 장비는 장비 시뮬레이션에서 바꾼다
const skBar = (id, q) =>
    S.ri?.[id]?.on && r.E.find(s => s.id === id)?.cu
      ? `<p class="dim">룬 소켓 ${q.n}개. 소켓과 타락은 장비 메뉴의 장비 수정하기에서 바꿔요.</p>`
      : q.mx || q.n
        ? `<div class="gv-sk" role="group" aria-label="룬 소켓"><b>룬 소켓 ${q.n}개</b><button class="btn" data-sk="${esc(id)}" data-sd="1"${q.n < (q.c ? q.mx : q.b) ? '' : ' disabled'}>룬 소켓 추가</button><button class="btn" data-sk="${esc(id)}" data-sd="-1"${q.n > 0 && !(q.lk && q.n <= (q.own || 0)) ? '' : ' disabled'}>룬 소켓 빼기</button><button class="btn skc${q.c ? ' on' : ''}" data-sk="${esc(id)}" data-sd="0" aria-pressed="${!!q.c}"${q.lk ? ' disabled' : ''}>${q.c ? '타락함' : '타락시키기'}</button><small class="dim">${q.lk ? '이미 타락한 장비라 소켓을 더 못 늘려요.' : q.mx > q.b ? `${q.b > q.b0 ? '이 장비는' : '기본'} ${q.b}개까지예요. 타락하면 1개 더 추가할 수 있어요.` : `이 장비는 ${q.b}개까지예요.`}</small></div>`
        : '',
  skTo = (q, d) => (d ? { n: q.n + d, c: q.c } : { n: q.c ? Math.min(q.n, q.b) : q.n, c: q.c ? 0 : 1 });
document.addEventListener('click', e => {
  const b = e.target.closest('[data-sk]');
  if (!b || b.disabled) return;
  const { sk: id, sd } = b.dataset;
  const s = r.E.find(s => s.id === id),
    z = skTo(skInfo(s), +sd),
    k = itK(s);
  RO = null;
  rbGo(() => {
    S.sn = { ...S.sn, [id]: { k, ...z } };
    const L = rnCur(s);
    if (L.length > z.n) S.rn = { ...S.rn, [id]: L.slice(0, z.n) };
  });
  $('t-gear')
    .querySelector(`[data-sk="${CSS.escape(id)}"][data-sd="${sd}"]`)
    ?.focus({ preventScroll: true });
});
const ogIm = s => (s.og || s).im || (s.og || s).im0;
const rnMax = s => {
    const q = skInfo(s);
    return q ? q.n : 0;
  },
  rnCur = s => S.rn?.[s.id] || (ownW(s) ? s.im.rn : ogIm(s)?.rn || []).slice(0, rnMax(s) || 0);
const rnEf = s =>
  1 +
  (s.cu
    ? (s.im?.lines || []).reduce((a, l) => {
        const m = l.match(/^\(?([\d.]+)(?:-[\d.]+\))?% increased effect of Socketed Augment Items$/i);
        return a + (m ? +m[1] : 0);
      }, 0)
    : 0) /
    100;
function rnPut(s, L, key) {
  const ks = key ? rkOf({ id: '', key }) : rkOf(s),
    ef = rnEf(s);
  const im = s.im,
    o = { ...s };
  if (im) {
    const rl = [...(im.rl || [])],
      keep = im.lines.map(l => {
        const i = rl.indexOf(l);
        if (i < 0) return true;
        rl.splice(i, 1);
        return false;
      }),
      f = (l, i) => keep[i];
    o.im = { ...im, lines: im.lines.filter(f), tr: im.tr.filter(f), inf: im.inf && im.inf.filter(f), rl: [] };
    if (!im.u) o.mods = o.im.tr;
  }
  o.rn = rnSum(L.flatMap(n => rnL(n, ks)));
  if (ef > 1) o.rn = o.rn.map(l => mulL(l, ef));
  o.rnn = L;
  if (im && !im.u) o.mods = [...o.rn.map(l => [l, IP.ko(l) || l]), ...o.mods];
  return o;
}
// 내 장비가 아닌 것으로 바꾸면 쓰던 룬을 그 장비의 소켓 수만큼 옮긴다
function rnCarry(s) {
  const L = ogIm(s)?.rn;
  if (!L || !L.length || S.rn?.[s.id] || !RNS) return s;
  const u = uOf(s),
    k = ownW(s, u) ? 0 : rnMax(s),
    t = (s.key || '').split('|')[0],
    q = L.slice(0, k || (SK2.test(t) ? 2 : 1));
  return { ...s, rnx: rnSum(q.flatMap(n => rnL(n, rkOf(s)))), rnxn: q };
}
function applyRune() {
  if (!RNS) return;
  const sw = r.E.swap;
  r.E = r.E.map(s => (S.rn?.[s.id] ? rnPut(s, S.rn[s.id].slice(0, Math.max(rnMax(s), ownW(s) ? s.im.rn.length : 0))) : rnCarry(s)));
  r.E.swap = sw;
}
const rnTry = (s, L) => {
  const E2 = r.E.map(z => (z === s ? rnPut({ ...s, rn: undefined }, L) : z)),
    x = X && K.calc({ ...r, E: E2 }, { boss: S.boss, q: S.q, uni: WU, part }, nodes),
    a = RR0.solve({ ...r, E: E2 }, [{ nodes, slots: E2, uni: WU }])[0];
  return { d: x ? x.a.dps / Math.max(1, X.a.dps) - 1 : 0, t: a.t };
};
function rnList(s) {
  const ks = rkOf(s),
    q = nzt(roQ),
    cur = rnCur(s),
    full = cur.length >= rnMax(s),
    im = !!s.im,
    u = WU[s.id],
    a = RSV[0],
    mis = [0, 1, 2, 3].map(i => (i === 3 && a.imm ? 0 : Math.max(0, a.cap[i] - a.t[i]))),
    RE = ['화염', '냉기', '번개', '카오스'];
  const pin = RI >= 0 && RI < cur.length;
  const L = [...RNS.values()].filter(z => {
    const e = z[2].filter(e => ks.includes(e[0]));
    return (
      e.length &&
      lvOk(Math.max(...e.map(e => e[2]))) &&
      !(pin ? cur[RI] === z[0] : full && cur.every(n => n === z[0])) &&
      e.some(e => !u || e[5]) &&
      (!q ||
        nzt(
          `${z[1] || ''}${z[0]}${e
            .flatMap(e => e[1])
            .map(l => l + koL(l))
            .join(' ')}`
        ).includes(q))
    );
  });
  const m0 = mis.reduce((p, q) => p + q, 0),
    pos = pin ? [RI] : full ? cur.map((n, i) => i).filter(i => cur.indexOf(cur[i]) === i) : [-1];
  const M = L.map(z => {
    const e = z[2].filter(e => ks.includes(e[0])),
      ls = e.flatMap(e => e[1]),
      lv = Math.max(...e.map(e => e[2]));
    let best = null;
    for (const i of pos) {
      const t = rnTry(s, i < 0 ? [...cur, z[0]] : cur.map((n, j) => (j === i ? z[0] : n))),
        nm2 = [0, 1, 2, 3].map(k => (k === 3 && a.imm ? 0 : Math.max(0, a.cap[k] - t.t[k]))),
        v = t.d * 100 + (m0 - nm2.reduce((p, q) => p + q, 0)) * 0.8;
      if (!best || v > best.v) best = { v, d: t.d, i, g: nm2.map((q, k) => mis[k] - q) };
    }
    return { z, ls, lv, ...best, v: best.v - (lv > S.lv ? 100 : 0) - (RAR(z[0]) ? 12 : 0) };
  }).sort((x, y) => y.v - x.v);
  return `<p class="dim">${M.length ? `이 부위에 들어가는 룬 ${M.length}개${M.length > 20 ? ', DPS와 모자란 저항에 좋은 20개부터 보여요' : ''}${!pin && full ? '. 소켓이 다 차서 지금 룬 하나와 바꿔요' : ''}` : '검색 결과가 없어요'}</p>${M.slice(
    0,
    20
  )
    .map(
      ({ z, ls, lv, d, g, i: at }) =>
        `<div class="opt"><div class="gr"><b>${esc(T(z[1], z[0]))}</b>${RAR(z[0]) ? ' <span class="tg">구하기 어려움</span>' : ''}${lv > S.lv ? ` <small class="dn">레벨 ${lv} 필요</small>` : ''}${addD(d)}${g.map((v, i) => (v > 0 ? ` <small class="up">모자란 ${RE[i]} 저항 ${v}% 채움</small>` : v < 0 ? ` <small class="dn">${RE[i]} 저항 ${-v}% 더 모자라요</small>` : '')).join('')}<small class="ef">${ls.map(l => esc(koL(l))).join('<br>')}${at >= 0 && cur.length > 1 ? `<br>${esc(T(KOI.R?.[cur[at]], cur[at]))} 자리` : ''}</small></div><button class="btn" data-nn="${esc(z[0])}" data-ni="${at}" data-ns="${esc(s.id)}">${at < 0 ? '넣기' : '바꾸기'}</button></div>`
    )
    .join('')}`;
}
document.addEventListener('input', e => {
  if (e.target.id !== 'roq') return;
  roQ = e.target.value.trim();
  $('rol').innerHTML = rnList(r.E.find(s => s.id === RO));
});
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-nb],[data-nc],[data-nr],[data-nd],[data-nn]');
  if (!b) return;
  const d = b.dataset;
  if (d.nc) {
    RO = null;
    RI = -1;
    rbUp();
    return;
  }
  if (d.nb) {
    b.disabled = true;
    try {
      await loadRN();
    } catch (x) {
      b.disabled = false;
      say('룬 자료를 받지 못했어요. 다시 눌러 주세요.');
      return;
    }
    RO = d.nb;
    RI = d.ni !== undefined ? +d.ni : -1;
    roQ = '';
    rbUp();
    $('roq')?.focus({ preventScroll: true });
    $('roq')?.scrollIntoView({ block: 'nearest' });
    return;
  }
  if (d.nr) {
    rbGo(() => {
      S.rn = { ...S.rn };
      delete S.rn[d.nr];
    });
    return;
  }
  const s = r.E.find(s => s.id === d.ns),
    cur = rnCur(s);
  if (d.nn) {
    RO = null;
    RI = -1;
  }
  rbGo(() => {
    S.rn = {
      ...S.rn,
      [d.ns]:
        d.nd !== undefined ? cur.filter((n, i) => i !== +d.nd) : +d.ni >= 0 ? cur.map((n, i) => (i === +d.ni ? d.nn : n)) : [...cur, d.nn]
    };
  });
});
// 모자란 저항을 룬만 바꿔서 채운다. 무기는 건드리지 않고, 저항이 아닌 룬도 저항 룬으로 바꿀 수 있다
const RSR = [
  ['Desert Rune', 0],
  ['Glacial Rune', 1],
  ['Storm Rune', 2]
];
// 완벽한 룬(22%)은 구하기 어려워 자동으로 끼우지 않는다. 직접 고를 때만 쓴다
function rnFix() {
  const lv = n => {
      const z = RNS.get(n);
      return z ? Math.max(...z[2].map(e => e[2])) : 999;
    },
    tier = b => ['Greater ', '', 'Lesser '].map(p => p + b).find(n => RNS.has(n) && lv(n) <= S.lv),
    C = RSR.map(([b, i]) => ({ n: tier(b), i })).filter(z => z.n),
    T0 = r.E.filter(
      s =>
        !/^(Weapon 1|Ring|Amulet|Belt)/.test(s.id) && rkOf(s).includes('armour') && !(s.im && s.im.rar === 'NONE') && s.name !== '보조 무기'
    );
  let R = {};
  const E1 = () => {
      const q = r.E.map(s => (R[s.id] ? rnPut({ ...s, rn: undefined }, R[s.id]) : s));
      q.swap = r.E.swap;
      return q;
    },
    miss = E2 => {
      const a = RR0.solve({ ...r, E: E2 }, [{ nodes, slots: E2, uni: WU }])[0];
      return [0, 1, 2].reduce((p, i) => p + Math.max(0, a.cap[i] - a.t[i]), 0);
    },
    d0 = X ? X.a.dps : 0;
  let cur = miss(r.E),
    n = 0;
  const m0 = cur;
  while (cur > 0 && n++ < 12) {
    let b = null;
    for (const s of T0) {
      const L = R[s.id] || rnCur(s),
        mx = rnMax(s);
      for (const c of C)
        for (let k = 0; k < Math.max(L.length + (L.length < mx ? 1 : 0), 1); k++) {
          if (k >= mx) continue;
          const q = [...L];
          q[k] = c.n;
          const sv = R;
          R = { ...R, [s.id]: q };
          const m = miss(E1());
          if (m < cur && (!b || m < b.m || (m === b.m && k >= L.length))) b = { m, R };
          R = sv;
        }
    }
    if (!b) break;
    R = b.R;
    cur = b.m;
  }
  return { R, m0, m1: cur, d: d0 };
}
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-rf]');
  if (!b) return;
  b.disabled = true;
  try {
    await loadRN();
  } catch (x) {
    b.disabled = false;
    say('룬 자료를 받지 못했어요. 다시 눌러 주세요.');
    return;
  }
  const q = rnFix(),
    k = Object.keys(q.R);
  if (!k.length) {
    b.disabled = false;
    say('룬만으로는 더 채울 수 없어요. 저항이 붙은 장비로 바꾸세요.');
    return;
  }
  rbGo(() => {
    S.rn = { ...S.rn, ...q.R };
  });
  say(
    `${k.map(i => `${sn(r.E.find(s => s.id === i))}: ${q.R[i].map(n => T(KOI.R?.[n], n)).join(', ')}`).join(' / ')}. ${q.m1 ? `원소 저항이 아직 모두 합쳐 ${q.m1}% 모자라요.` : '원소 저항을 모두 채웠어요.'}`
  );
});
