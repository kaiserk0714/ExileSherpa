// ---- 다른 종류의 무기를 끼기: 무기 종류를 바꾸고, 그 무기로 못 쓰는 스킬 젬은 뺀다
const wCan = (g, w) =>
  !E.needW(g) || (/Shield/.test(g.w || '') && !/Dagger/.test(g.w) ? W1H.test(w) : E.weaponsFor(g, D.C[S.cls].n, S.asc).includes(w));
// 불러온 캐릭터의 칸은 원래 무기에 맞춰져 있어서, 종류가 바뀐 장비인지 따로 본다
const wpOv = (id, b) => {
  const k = wpKey(KOI.B[b][1]);
  return id === 'Weapon 1' ? !!WKC[k] && WKC[k] === r.P.weapon : id === 'Weapon 2' && wpFit(k, r.P.weapon);
};
// 불러온 캐릭터의 쌍수, 방패 여부를 바꾼 장비로 다시 정한다
const wpHnd = () => {
  const a = S.ri?.['Weapon 1'],
    b = S.ri?.['Weapon 2'],
    uk = i => {
      const u = S.uni === 2 && S.uw?.[i] && S.uw[i] !== IM?.slots[i]?.u?.n && D.U.find(q => q.n === S.uw[i] && !q.alt);
      return u ? uWk(u) : '';
    },
    ka = a?.on && KOI?.B[a.b] ? wpKey(KOI.B[a.b][1]) : uk('Weapon 1'),
    kb = b?.on && KOI?.B[b.b] ? wpKey(KOI.B[b.b][1]) : uk('Weapon 2');
  if (ka && WKC[ka] && !W1H.test(WKC[ka])) return { sh: false, du: false };
  return kb ? { sh: /^(Shield|Buckler)$/.test(kb), du: !WOF.test(kb) } : {};
};
const wpNo = (id, k) => {
  if (id === 'Weapon 1') return WKC[k] ? '' : `${wpNm(k)}: 이 무기를 쓰는 스킬이 아직 없어서 낄 수 없어요. 저장은 돼요.`;
  const w = (SW2 || gset === 2) && WS ? WS.c.w : r.P.weapon;
  return wpFit(k, w) ? '' : `${wn(w)} 옆에는 ${wpNm(k)}${eul(wpNm(k))} 낄 수 없어요. 저장은 돼요.`;
};
const wpWhy = (id, k) =>
  wpNo(id, k) ||
  (SW2
    ? `지금 ${RM(2)} 무기와 종류가 달라요. 착용하면 세트 2 무기가 ${wpNm(k)}${roj(wpNm(k))} 바뀌어요.`
    : wpLose(WKC[k]).length
      ? `착용하면 못 쓰는 스킬 젬을 빼요: ${wpLose(WKC[k]).map(gn).join(', ')}`
      : '착용하면 무기 종류가 바뀌어요. 빼야 하는 스킬 젬은 없어요.');
// 무기를 바꾸면 못 쓰게 되는 스킬. 세트 2 무기로 쓸 수 있으면 남긴다
const wpLose = w => {
  const s2 = g => WS && !WS.ut && wCan(g, WS.c.w);
  return [
    ...((GM && S.nm) || wCan(r.P.g, w) ? [] : [r.P.g]),
    ...[...r.F, ...r.S.use].filter(z => !inPar(z) && z.g !== r.P.g && !wCan(z.g, w) && !s2(z.g)).map(z => z.g)
  ];
};
// 새 주력 스킬: 같이 쓰던 스킬 가운데 이 무기로 쓰는 것이 먼저다
function wpMain(w) {
  const ok = g => mnOk(g) && wCan(g, w) && (GM || gemLv(g) <= S.lv) && g !== r.P.g,
    a = r.F.filter(z => !inPar(z))
      .map(z => z.g)
      .find(ok),
    c = D.C[S.cls].n,
    d = D.G.find(g => g.n === DEF[c]);
  return (
    a ||
    (d && ok(d) && E.weaponsFor(d, c, S.asc).includes(w)
      ? d
      : D.G.filter(g => ok(g) && E.weaponsFor(g, c, S.asc).includes(w)).sort(
          (x, y) =>
            (E.weaponsFor(y, c, S.asc)[0] === w) - (E.weaponsFor(x, c, S.asc)[0] === w) || users(y.n) - users(x.n) || gemLv(y) - gemLv(x)
        )[0])
  );
}
function wpGo(id, b, put, k0) {
  if (!gW(id)) {
    rbGo(put);
    return 1;
  }
  const k = k0 || wpKey(KOI.B[b][1]),
    no = wpNo(id, k);
  if (no) {
    gUp();
    say(no);
    return 0;
  }
  const w = WKC[k];
  if (id !== 'Weapon 1' || w === r.P.weapon) {
    rbGo(put);
    return 1;
  }
  const L = wpLose(w),
    o = r.P.g,
    nm = GM && S.nm,
    lost = nm || L.includes(o),
    g = lost ? wpMain(w) : o;
  if (!g) {
    gUp();
    say(`${wpNm(k)}${roj(wpNm(k))} 쓸 수 있는 주력 스킬이 이 레벨에 없어서 낄 수 없어요.`);
    return 0;
  }
  const N = new Set(L.map(g => g.n)),
    keep2 = r.E.some(s => s.id === 'Weapon 2' && !gNone(s) && wpFit(wpKey(s.key || s.og?.key || ''), w)),
    oL = r.U.main.map(q => q.s.n),
    z = r.F.find(q => q.g === g),
    nL = z ? [...(z.sup || []), ...(z.lin || [])].map(q => q.s.n) : null;
  rbGo(() => {
    for (const f of ['uw', 'ri', 'rn', 'iv', 'sn', 'fg'])
      if (S[f]) {
        S[f] = { ...S[f] };
        delete S[f]['Weapon 1'];
        if (!keep2) delete S[f]['Weapon 2'];
      }
    if (!keep2) {
      const m = { ...WU };
      delete m['Weapon 2'];
      WU = m;
    }
    S.weapon = w;
    S.du = false;
    S.dk = [...(S.dk || []).filter(n => !N.has(n) && n !== g.n), ...N];
    S.ak = (S.ak || []).filter(n => !N.has(n) && n !== g.n);
    if (S.only) S.only = S.only.filter(n => !N.has(n) && n !== g.n);
    S.gs = { ...S.gs };
    for (const n of N) delete S.gs[n];
    if (lost) {
      S.main = D.G.indexOf(g);
      part = null;
      delete S.gs[g.n];
      if (GM && !IM) {
        S.nm = 1;
        S.gm = [];
      } else if (IM)
        ES().gx =
          nL ||
          oL.filter(x =>
            E.fits(
              g,
              D.P.find(s => s.n === x)
            )
          );
      else S.gm = nL;
    }
    put();
  });
  form();
  if (GM) gyFlush?.();
  const t = [...N].map(n => gn(D.G.find(g => g.n === n))).join(', ');
  say(
    `무기를 ${wpNm(k)}${roj(wpNm(k))} 바꿨어요.${t ? ` 못 쓰는 스킬 젬을 뺐어요: ${t}.` : ''}${lost && !nm ? (GM && !IM ? ' 스킬 화면에서 주력 스킬을 고르세요.' : ` 주력 스킬은 ${gn(g)}${roj(gn(g))} 바꿨어요. 스킬 화면에서 바꿀 수 있어요.`) : ''}`
  );
  return 1;
}
// 세트 2 무기
function wp2Go(id, z) {
  const k = wpKey(KOI.B[z.b][1]),
    no = wpNo(id, k);
  if (no) {
    gUp();
    say(no);
    return 0;
  }
  const w = WKC[k],
    put = x =>
      rbGo(() => {
        S.ws = { ...S.ws, ...x, r: { ...(x ? {} : S.ws.r), [id]: z }, u: { ...(x ? (GM ? {} : WS0().u) : S.ws.u), [id]: '@r' } };
      });
  if (id !== 'Weapon 1' || !WS || w === WS.c.w) {
    put();
    return 1;
  }
  const ok = g => mnOk(g) && wCan(g, w),
    g = ok(WS.c.g) ? WS.c.g : [...r.F.map(q => q.g), r.P.g].find(ok);
  if (!g) {
    gUp();
    say(`${wpNm(k)}${roj(wpNm(k))} 쓰는 스킬이 빌드에 없어서 세트 2에는 못 껴요. 스킬 화면에서 스킬을 먼저 넣으세요.`);
    return 0;
  }
  if (GM) put({ w, du: false, sk2: g.n, im: 0 });
  else put({ ...wsMy(), w, du: false, sk2: wsSk() ? g.n : undefined });
  return 1;
}
// 불러온 캐릭터가 다른 종류의 고유 무기를 꼈을 때 그 칸을 새 무기에 맞춘다
function applyWpU() {
  if (!IM || S.uni !== 2) return;
  const sw = r.E.swap,
    set = (id, u) => {
      const k = uWk(u),
        f = wpFk(id, k),
        q = { ...f, name: f.name, sl: u.sl, uni: [], use: [], base: [u.b, u.bk || u.b, u.l], im: undefined, og: f, wx: 1 };
      r.E = r.E.some(s => s.id === id) ? r.E.map(s => (s.id === id ? q : s)) : [...r.E.slice(0, 1), q, ...r.E.slice(1)];
      r.E.swap = sw;
    };
  for (const id of ['Weapon 1', 'Weapon 2']) {
    const u = S.uw?.[id] && !S.ri?.[id]?.on && D.U.find(q => q.n === S.uw[id] && !q.alt),
      s = r.E.find(z => z.id === id);
    if (!u || (s && canU(u, s))) continue;
    const k = uWk(u);
    if (id === 'Weapon 1' ? WKC[k] === r.P.weapon : wpFit(k, r.P.weapon)) set(id, u);
  }
  const a = r.E.find(s => s.id === 'Weapon 1'),
    b = r.E.find(s => s.id === 'Weapon 2');
  if (a?.wx && b && !b.wx && !wpFit(wpKey(b.key || ''), r.P.weapon))
    r.E = Object.assign(
      r.E.filter(s => s !== b),
      { swap: sw }
    );
}
