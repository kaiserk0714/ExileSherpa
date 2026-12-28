// ---- 거래소 검색 (주소만 만들어 새 탭으로 연다)
const TSV = { kr: 'https://poe.kakaogames.com', gl: 'https://www.pathofexile.com' },
  TLG = [
    ['Conquerors of Wraeclast', '정복자들 (현재 리그)'],
    ['HC Conquerors of Wraeclast', '정복자들 하드코어'],
    ['Standard', '스탠다드']
  ];
const TCT = {
  Helmet: 'armour.helmet',
  'Body Armour': 'armour.chest',
  Gloves: 'armour.gloves',
  Boots: 'armour.boots',
  Amulet: 'accessory.amulet',
  Ring: 'accessory.ring',
  Belt: 'accessory.belt',
  Focus: 'armour.focus',
  Quiver: 'armour.quiver',
  Bow: 'weapon.bow',
  Crossbow: 'weapon.crossbow',
  Talisman: 'weapon.talisman',
  Staff: 'weapon.staff',
  'Two Hand Sword': 'weapon.twosword',
  'Two Hand Axe': 'weapon.twoaxe',
  'Two Hand Mace': 'weapon.twomace',
  'One Hand Sword': 'weapon.onesword',
  Spear: 'weapon.spear',
  Flail: 'weapon.flail',
  'One Hand Axe': 'weapon.oneaxe',
  'One Hand Mace': 'weapon.onemace',
  Sceptre: 'weapon.sceptre',
  Wand: 'weapon.wand',
  Dagger: 'weapon.dagger',
  Claw: 'weapon.claw',
  Trap: 'weapon.trap'
};
const tcat = key => {
  const [t, u] = String(key).split('|');
  return t === 'Shield'
    ? u === 'Evasion'
      ? 'armour.buckler'
      : 'armour.shield'
    : t === 'Staff' && u === 'Warstaff'
      ? 'weapon.warstaff'
      : TCT[t];
};
// 거래소 주소는 gzip+base64url 형식(PoB와 같다). 무압축 블록이라 바로 만들 수 있다
function gz64(o) {
  const d = new TextEncoder().encode(JSON.stringify(o));
  let c = -1;
  for (const b of d) {
    c ^= b;
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
  }
  c = ~c >>> 0;
  const n = d.length,
    w = v => [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255],
    u = [31, 139, 8, 0, 0, 0, 0, 0, 0, 255, 1, n & 255, n >> 8, ~n & 255, (~n >> 8) & 255, ...d, ...w(c), ...w(n)];
  let s = '';
  for (const b of u) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_');
}
// 예전에 저장한 '자동'은 '전부'로 본다
const trS = () => {
    const z = { ...trD, ...(S.tr || {}) };
    return z.n === 'auto' ? { ...z, n: 'all' } : z;
  },
  turl = q => `${TSV[trS().s]}/trade2/search/poe2/${encodeURIComponent(trS().l)}/${gz64(q)}`;
const trPr = () => {
  const z = trS();
  return +z.mx > 0 ? { trade_filters: { filters: { price: { max: +z.mx, option: z.cu } } } } : {};
};
// 등급: 고유는 고유, 마법은 마법, 희귀는 희귀로만 찾는다
const TRQ = { u: 'unique', ra: 'rare', mg: 'magic', no: 'normal' },
  trRty = (q, c) => ({
    type_filters: { filters: { ...(c ? { category: { option: c } } : {}), rarity: { option: TRQ[q] || 'nonunique' } } }
  });
// 룬숙련·룬벼림으로 베이스가 바뀐 아이템은 바뀐 베이스 이름을 쓴다
const trBk = (b, k) => {
  const m = b.match(/^(Runemastered|Runeforged) (.+)$/);
  if (!k) return b;
  if (KOI?.B[b]?.[0]) return KOI.B[b][0];
  return m ? `${m[1] === 'Runemastered' ? '룬숙련' : '룬벼림'} ${KOI?.B[m[2]]?.[0] || m[2]}` : b;
};
const tuq = (u, b) => {
    const k = trS().s === 'kr',
      P = trPr();
    return turl({
      status: { option: trS().st },
      filters: { ...trRty('u'), ...P },
      // 고유는 이름 칸에 고유 이름, 베이스 칸에 실제 베이스(룬숙련 포함)를 넣어 전체 이름으로 찾는다
      name: (k && u.k) || u.n,
      type: b && b !== u.b ? trBk(b, k) : (k && u.bk) || u.b,
      stats: [{ type: 'and', filters: [] }]
    });
  },
  tuA = u =>
    `<a class="lk" target="_blank" rel="noopener noreferrer" href="${esc(tuq(u))}" aria-label="${esc(gn(u))} 거래소에서 찾기">거래소</a>`;
// 희귀와 마법: 베이스와 옵션을 넣은 검색 주소. 시뮬레이션이면 지금 넣은 옵션, 추천 장비 카드(sim 없음)면 추천 옵션
// 위쪽 버튼(h)은 지금 카드에 보이는 아이템을 그대로 찾는다: 고유는 이름, 나머지는 붙어 있는 옵션(고정 옵션과 룬은 뺀다)
function trL(s, sim) {
  const z = S.ri?.[s.id];
  if (GM && sim === 'h' && !(RB && RB.slot === s.id) && s.cu && z?.on && !WU[s.id]) {
    const I = new Set((AF.I[z.b] || []).map(tkey));
    return { base: z.b, L: z.l.filter(l => !I.delete(tkey(l))), C: z.cl, q: magZ(z) ? 'mg' : 'ra' };
  }
  if (sim && RB && RB.slot === s.id)
    return { base: RB.b, L: RB.L.filter(q => q.ty !== 'I').flatMap(q => q.l), C: RB.c === 'o' && RB.cl ? RB.cl.l : [], q: RB.L.every(q => q.ty === 'I') ? 'no' : magZ(rbZ()) ? 'mg' : 'ra' };
  if (sim === 'h') {
    const u = uOf(s),
      im = u ? null : imOf(s, u);
    if (u) return { u, b: rfOf(s, u)?.n || imOf(s, u)?.base };
    // 사이트 고유 목록에 없는 고유(새로 나온 고유 등)도 불러온 이름과 베이스로 고유 검색을 한다
    if (im && im.rar === 'UNIQUE' && im.name) return { u: D.U.find(q => q.n === im.name && !q.alt) || D.U.find(q => q.n === im.name) || { n: im.name, b: im.base, bk: KOI?.B[im.base]?.[0] }, b: im.base };
    if (im && im.rar !== 'NONE')
      return { base: im.base, L: im.lines.filter((l, i) => !/^[IRC]$/.test(im.inf?.[i]?.g || '')), q: rqS(s, u) };
  }
  const o = s.og || s,
    c = o.im && !o.im0 ? o.rec : { base: o.base, mods: o.mods };
  return { base: c.base?.[0], L: (o.im && !o.im0 ? c.mods : o.mods).map(m => m[0]), q: 'ra' };
}
function trRare(s, sim, s2) {
  const { base, L, C, u, q, b } = trL(s, sim);
  if (u) return tuq(u, b);
  const H = new Map(),
    put = gs => {
      for (const g of gs)
        g[2][g[2].length - 1][1].forEach((l, i) => {
          const k = tkey(l);
          if (g[3][i] && (!H.has(k) || (g[2][0][1].length === 1 && !H.get(k)[1]))) H.set(k, [g[3][i], g[2][0][1].length === 1]);
        });
    };
  put(affs(base).map(a => AF.G[a.i]));
  for (const g of AF.G)
    if (g[4] !== 4)
      g[2][0][1].forEach((l, i) => {
        const k = tkey(l);
        if (g[3][i] && !H.has(k)) H.set(k, [g[3][i], 1]);
      });
  // 같은 옵션이 두 줄이면 합쳐서 찾고, 수치 기준과 개수는 거래소 설정을 따른다
  const R = new Map(),
    off = new Set(sim ? S.trx?.[trxK(s.id, s2 || (RB && RB.slot === s.id && RB.set === 2))] : []);
  for (const l of L.filter(l => !off.has(tkey(l)))) {
    const h = H.get(tkey(l))?.[0];
    if (!h) continue;
    const ns = (l.replace(/\((-?[\d.]+)-(-?[\d.]+)\)/g, (m, a, b) => (+a + +b) / 2).match(/\d+(?:\.\d+)?/g) || []).map(Number),
      v = /reduced|less/.test(l) || !ns.length ? 0 : /^adds/i.test(l) && ns.length > 1 ? (ns[0] + ns[1]) / 2 : ns[0];
    R.set(h, (R.get(h) || 0) + v);
  }
  const Z = trS(),
    pc = Z.p / 100,
    F = [...R]
      .map(([h, v]) => ({
        id: /\D/.test(h) ? h : `explicit.stat_${h}`,
        ...(v ? { value: { min: v < 10 ? Math.max(1, Math.floor(v * pc)) : Math.round(v * pc) } } : {})
      }))
      .concat(
        (C || [])
          .map(l => AF.G[affs(base, 1).find(a => tkey(a.top[1][0]) === tkey(l))?.i]?.[3]?.[0])
          .filter(Boolean)
          .map(id => ({ id }))
      ),
    m = F.length,
    n = Math.max(1, Math.min(m, Z.n === 'all' ? m : /^m/.test(Z.n) ? m - +Z.n[1] : +Z.n)),
    K = KOI.B[base],
    key = K ? K[1] : rkey(s.og || s).key;
  const su = key.split('|')[1] || '',
    D3 = { Armour: 'ar', Evasion: 'ev', 'Energy Shield': 'es' },
    df =
      !Z.base && /^(Helmet|Body|Gloves|Boots|Shield)/.test(key)
        ? su
            .split('/')
            .map(k => D3[k])
            .filter(Boolean)
        : [];
  return turl({
    status: { option: Z.st },
    ...(K && Z.base ? { type: trS().s === 'kr' && /[가-힣]/.test(K[0]) ? K[0] : base } : {}),
    stats: [n < F.length ? { type: 'count', value: { min: n }, filters: F } : { type: 'and', filters: F }],
    filters: {
      ...trRty(q, tcat(key)),
      ...(df.length ? { equipment_filters: { filters: Object.fromEntries(df.map(k => [k, { min: 1 }])) } } : {}),
      ...(Z.lv ? { req_filters: { filters: { lvl: { max: S.lv } } } } : {}),
      ...trPr()
    }
  });
}
// 체크를 저장하는 이름: 세트 2 무기는 세트 1과 따로 기억한다
const trxK = (id, s2) => (s2 ? `${id}#2` : id);
// s2: 세트 2 무기는 누를 때 다시 만들지 않고 그릴 때의 주소를 쓴다
const trBtn = (s, sim, s2) =>
  `<a class="btn" target="_blank" rel="noopener noreferrer"${s2 ? '' : ` data-tg="${esc(s.id)}" data-tm="${GM ? 'g' : 'b'}"`}${sim ? ` data-ts="${sim}"` : ''} href="${esc(trRare(s, sim, s2))}">거래소</a>`;
const trOpt = (L, v) =>
  L.map(([a, b]) => `<option value="${esc(a)}"${String(a) === String(v) ? ' selected' : ''}>${esc(b)}</option>`).join('');
// 거래소 설정 창
const trD = { s: 'kr', l: TLG[0][0], n: 'all', p: 80, base: 1, lv: 0, st: 'securable', mx: '', cu: 'exalted' };
const trN = () => [
    ['all', '전부'],
    ['m1', '1개까지 빠져도 됨'],
    ['m2', '2개까지 빠져도 됨'],
    ...[1, 2, 3, 4, 5].map(n => [n, `${n}개 이상`])
  ],
  trSV = [
    ['kr', '카카오'],
    ['gl', '글로벌']
  ];
const trOk = s => {
  if (uOf(s) || (s.im && s.im.rar !== 'NONE')) return true;
  const o = s.og || s,
    c = o.im && !o.im0 ? o.rec : o;
  return !!(c && c.base && c.base[0]) || !!(RB && RB.slot === s.id);
};
const trSet = (s, s2) => {
  const z = trS(),
    q = (f, n, L) => `<label>${n}<select data-tf="${f}">${trOpt(L, z[f])}</select></label>`;
  return `<span class="trs">${trOk(s) ? trBtn(s, 'h', s2) : ''}${q('s', '서버', trSV)}${q('l', '리그', TLG)}${q('n', '옵션 개수', trN())}</span>`;
};
function trDlg() {
  const z = trS(),
    sel = (f, n, L, sub) =>
      `<label class="tsf"><span><b>${n}</b>${sub ? `<small>${sub}</small>` : ''}</span><select data-tf="${f}">${trOpt(L, z[f])}</select></label>`,
    chk = (f, n, sub) =>
      `<label class="tsf"><span><b>${n}</b><small>${sub}</small></span><input type="checkbox" data-tf="${f}"${z[f] ? ' checked' : ''}></label>`;
  $('tsb').innerHTML = `<h3>어디서 찾을까요</h3>${sel('s', '서버', trSV)}${sel('l', '리그', TLG)}${sel('st', '구매 방식', [
    ['securable', '즉시 구매만'],
    ['available', '즉시 구매 + 직접 거래'],
    ['online', '직접 거래 (접속 중)'],
    ['any', '전부']
  ])}<div class="tsf"><span><b>최대 가격</b><small>비워 두면 제한이 없어요</small></span><span class="tsp"><input type="number" min="0" step="any" data-tf="mx" value="${esc(z.mx)}" placeholder="제한 없음" aria-label="최대 가격"><select data-tf="cu" aria-label="화폐">${trOpt(
    [
      ['exalted', '엑잘티드 오브'],
      ['divine', '디바인 오브'],
      ['chaos', '카오스 오브']
    ],
    z.cu
  )}</select></span></div>
  <h3>희귀 장비 조건</h3>${sel('n', '최소 일치 옵션', trN(), '넣은 옵션보다 많으면 전부로 찾아요')}${sel(
    'p',
    '옵션 수치',
    [100, 90, 80, 70, 60, 50].map(p => [p, `넣은 값의 ${p}% 이상`])
  )}${chk('base', '같은 베이스만', '끄면 방어 종류가 같은 다른 베이스도 찾아요')}${chk('lv', '내가 낄 수 있는 레벨만', `목표 레벨 ${S.lv} 이하만 찾아요`)}`;
}
$('trb').onclick = () => {
  trDlg();
  $('tsd').showModal();
};
$('tsx').onclick = () => $('tsd').close();
$('tsr').onclick = () => {
  S.tr = {};
  save();
  trDlg();
  if (r) rbUp();
};
// 누르는 순간의 수치로 주소를 새로 만든다
for (const t of ['pointerdown', 'focusin', 'click'])
  document.addEventListener(
    t,
    e => {
      const a = e.target.closest?.('[data-tg]');
      // 빌드 보기 버튼은 빌드 보기 장비만, 레벨링 가이드 버튼은 가이드 장비만 찾는다
      if (a && AF && a.dataset.tm === (GM ? 'g' : 'b'))
        a.href = trRare(
          r.E.find(s => s.id === a.dataset.tg),
          a.dataset.ts
        );
    },
    true
  );
document.addEventListener('change', e => {
  const t = e.target,
    f = t.dataset?.tf;
  if (!f) return;
  S.tr = { ...trS(), [f]: t.type === 'checkbox' ? +t.checked : t.value };
  save();
  if (r) rbUp(t.closest('.trs') ? `.trs [data-tf="${f}"]` : '');
});
// 카드의 접두·접미 체크: 끈 옵션은 위쪽 거래소 버튼의 검색에서 뺀다
document.addEventListener('change', e => {
  const t = e.target,
    k = t.dataset?.trx;
  if (k === undefined) return;
  const id = t.dataset.s,
    L = (S.trx?.[id] || []).filter(x => x !== k);
  S.trx = { ...S.trx, [id]: t.checked ? L : [...L, k] };
  save();
  if (r) rbUp(`[data-trx="${CSS.escape(k)}"]`);
});
