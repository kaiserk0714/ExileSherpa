// ---- 부위별 추천 장비: 지금 낀 것을 목록에 담아 두고, 눌러서 다시 껴 본다
const AK9 = ['uw', 'xu', 'ri', 'rn', 'iv', 'sn', 'fg'],
  altO = id => {
    const o = {};
    for (const k of AK9) if (k !== 'uw' && S[k]?.[id] !== undefined) o[k] = S[k][id];
    if (WU[id]) o.uw = WU[id].n;
    if (S.ed?.rr?.[id]) o.rr = 1;
    return JSON.parse(JSON.stringify(o));
  },
  altKy = o => {
    const q = { ...o };
    delete q.xu;
    return JSON.stringify(
      Object.keys(q)
        .sort()
        .map(k => [k, q[k]])
    );
  };
const altNw = s => {
  const w = WU[s.id];
  return {
    o: altO(s.id),
    k: w ? [w.k || w.n, w.n] : s.im && s.im.rar !== 'NONE' ? [s.im.bk || s.im.base, s.im.base] : s.base ? [s.base[1], s.base[0]] : ['', ''],
    q: rqS(s, w || null),
    v: Math.round(hX()?.a.dps || 0),
    rs: RSV ? RSV[0].v.map((v, i) => (i === 3 && RSV[0].imm ? 'x' : v)) : null,
    d: ''
  };
};
function altGo(id, o) {
  (o.ri && gW(id) ? f => wpGo(id, o.ri.b, f) : rbGo)(() => {
    const m = {};
    for (const k in WU) if (k !== id) m[k] = WU[k].n;
    if (o.uw) m[id] = o.uw;
    S.uni = 2;
    S.uw = m;
    for (const k of AK9) {
      if (k === 'uw') continue;
      const q = { ...S[k] };
      if (o[k] === undefined) delete q[id];
      else q[id] = o[k];
      S[k] = q;
    }
    if (IM) {
      const q = { ...S.ed?.rr };
      if (o.rr) q[id] = 1;
      else delete q[id];
      ES().rr = q;
    }
  });
}
// 담아 둔 장비를 끼지 않고 카드로 그린다: 그 부위 하나만 잠깐 바꿔 만들고 되돌린다
let gRs = -1,
  gAT = '';
// 장비 보관함 탭: 순서는 고정. 무기는 종류로 주 무기(무기)와 보조 무기(방패·화살통·집중구)로 나누고, 반지는 두 칸을 한 목록으로 본다
const ALT9 = ['Weapon 1', 'Weapon 2', 'Helmet', 'Body Armour', 'Gloves', 'Boots', 'Amulet', 'Ring 1', 'Belt'],
  ALTN = { 'Weapon 1': '주 무기', 'Weapon 2': '보조 무기', 'Ring 1': '반지' },
  altIds = id => (/^Ring/.test(id) ? ['Ring 1', 'Ring 2'] : /^Weapon/.test(id) ? ['Weapon 1', 'Weapon 2'] : [id]),
  altOff = z => /^(Shield|Quiver|Focus|Buckler)/.test(KOI?.B[z.k[1]]?.[1] || ''),
  altTabs = cur =>
    `<div class="seg altt" role="tablist">${[...ALT9, 'Charm', 'Flask', 'Jewel']
      .map(id => {
        const on = id === cur || (id === 'Ring 1' && cur === 'Ring 2');
        return `<button role="tab" data-gat="${esc(id)}" class="${on ? 'on' : ''}" aria-selected="${on}">${ALTN[id] || { Charm: '호신부', Flask: '플라스크', Jewel: '주얼' }[id] || esc(gKn(id))}</button>`;
      })
      .join('')}</div>`;
function altCard(id, o, c = { noPin: 1 }) {
  const s0 = r.E.find(s => s.id === id),
    k = o.ri && gW(id) ? KOI.B[o.ri.b]?.[1] : '',
    b0 = s0.og || s0,
    b = k && k !== b0.key ? { ...wpFk(id, wpKey(k)), uni: [], use: [] } : b0,
    E0 = r.E,
    W0 = WU,
    S9 = AK9.map(q => [q, S[q]]);
  try {
    for (const q of AK9) {
      S[q] = { ...S[q] };
      if (o[q] === undefined) delete S[q][id];
      else S[q][id] = o[q];
    }
    WU = { ...WU };
    delete WU[id];
    const u = o.uw && D.U.find(q => q.n === o.uw && !q.alt);
    if (u) WU[id] = u;
    r.E = Object.assign([b], { swap: E0.swap });
    applyRare();
    applyVal();
    applyForge();
    applyRune();
    return gCard(id, gIt(id, r.E.find(s => s.id === id)), c);
  } finally {
    for (const [q, v] of S9) S[q] = v;
    r.E = E0;
    WU = W0;
  }
}
const altN = z => T(z.k[0], z.k[1]) || '비어 있음',
  altC = (id, z) => altCard(id, z.o, z.o.uw ? {} : { trx: trxK(id) });
// 장비 보관함 창: 담은 순서대로 번호를 붙이고, 줄을 누르면 오른쪽에 그 아이템이 나온다. 반지는 두 칸을 한 목록으로 본다
// 호신부·플라스크 탭: 만들어 둔 것을 보여 주고, 지금 칸(아니면 첫 칸)에 낀다. 플라스크는 생명력·마나 두 칸을 한 목록으로 본다
function altCh(t) {
  const f = t === 'Flask',
    K = f ? ['Flask 1', 'Flask 2'] : ['Charm 1'],
    L = K.flatMap(q => fcL(q).map(([c, i]) => ({ c, i, k: f ? q : gk.startsWith('Charm') ? gk : 'Charm 1' })));
  return wnF('장비 보관함', f ? '플라스크' : '호신부', {
    m:
      altTabs(t) +
      wnHd('', L.length ? `저장한 순서 ${L.length}개` : '', L.length ? '번호순' : '') +
      wnL(
        L.map((x, n) =>
          wnR({
            t: `<span class="gr-n">${n + 1}&nbsp; ${esc(f ? flNm(x.c) : chBn(x.c.b))}</span>`,
            s: [...(f ? [] : (x.c.fx || []).map(l => esc(koL(l) || l))), ...x.c.m.map(m => esc(f ? flKo(m) : chKo(m)))].join('<br>'),
            b: `${JSON.stringify(f ? flAt(+x.k.slice(-1)) : S.ch?.[+x.k.slice(-1)]) === JSON.stringify(x.c) ? '<button class="btn wear-on" disabled>착용 중</button>' : `<button class="btn on" data-fcw="${x.i}" data-fck="${x.k}">착용</button>`}${gyV ? '' : `<button class="btn" data-fce="${x.i}" data-fck="${x.k}">수정</button><button class="btn" data-fcx="${x.i}" data-fck="${x.k}">삭제</button>`}`
          })
        ).join('') || `<p class="dim">아직 담은 ${f ? '플라스크' : '호신부'}가 없어요. 그 칸에서 새로만들기로 만들면 여기에 담겨요.</p>`
      ),
    r: ''
  });
}
// 주얼 탭: 주얼 보관함을 그대로 보여 준다. 넣기는 지금 고른 주얼 칸에 들어간다
function altJw() {
  const n = jwG().length;
  return wnF('장비 보관함', '주얼', {
    m: altTabs('Jewel') + wnHd('', n ? `저장한 순서 ${n}개` : '', '') + wnL(gLib()),
    r: GP && jwG().some(z => z.id === GP) ? gLbC(GP) : ''
  });
}
function altBox(s) {
  if (gAT === 'Charm' || gAT === 'Flask') return altCh(gAT);
  if (gAT === 'Jewel') return altJw();
  const t = gAT || s.id,
    // 가이드의 모든 구간에 담은 장비를 한 목록으로 본다. 앞에 담은 구간 표시
    L = gyG()
      .sg.flatMap((sg, si) => altIds(t).flatMap(q => (sg.alt?.[q] || []).map((z, j) => ({ z, q, j, si, w: altKy(z.o) === altKy(altO(q)) }))))
      .filter(x => !/^Weapon/.test(t) || altOff(x.z) === (t === 'Weapon 2'));
  if (!L[gRs]) gRs = Math.max(0, L.findIndex(x => x.w));
  const c = L[gRs];
  return wnF('장비 보관함', c ? altN(c.z) : gKn(gk), {
    b: gyV ? '' : `<button class="btn" id="grx" data-gal="rm" data-s="${esc(c?.q || s.id)}" data-i="${c ? c.j : 0}" data-g="${c ? c.si : gyQ}"${c ? '' : ' disabled'}>삭제</button>`,
    m:
      altTabs(t) +
      wnHd('', L.length ? `저장한 순서 ${L.length}개` : '', L.length ? '번호순' : '') +
      wnL(
        L.map((x, k) =>
          wnR({
            im: gTh(x.z.k[1], x.z.q),
            t: `<span class="gr-n">${k + 1}&nbsp; <i class="gtg al-sg${x.si === gyQ ? ' on' : ''}">[${x.si + 1}구간]</i> ${esc(altN(x.z))}</span>`,
            s: gyV
              ? x.z.d
                ? gyTx(x.z.d)
                : ''
              : gyEdH(`data-one="1" data-ald="${esc(x.q)}" data-i="${x.j}" data-g="${x.si}" aria-label="추천 장비 설명"`, x.z.d, '언제 쓰는지, 무엇을 챙길지 쓰세요 (@를 치면 스킬 목록)'),
            b: `${x.w ? '<button class="btn wear-on" disabled>착용 중</button>' : `<button class="btn on" data-gal="on" data-s="${esc(x.q)}" data-i="${x.j}" data-g="${x.si}">착용</button>`}${gyV ? '' : `<button class="btn" data-gal="ed" data-s="${esc(x.q)}" data-i="${x.j}" data-g="${x.si}">수정</button><button class="btn" data-gal="rm" data-s="${esc(x.q)}" data-i="${x.j}" data-g="${x.si}">삭제</button>`}`,
            at: ` data-gal="see" data-s="${esc(x.q)}" data-i="${x.j}" data-g="${x.si}" data-k="${k}"`,
            c: k === gRs ? 'on' : ''
          })
        ).join('') || '<p class="dim">아직 담은 장비가 없어요.</p>'
      ),
    r: c && r.E.some(z => z.id === c.q) ? altC(c.q, c.z) : ''
  });
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-gal]');
  if (!b || !GM || gyE) return;
  const d = b.dataset,
    s = d.g !== undefined && d.gal !== 'add' && gyG().sg[+d.g] ? gyG().sg[+d.g] : gySg(),
    L = [...(s.alt?.[d.s] || [])],
    i = +d.i,
    sv = () => {
      gyAll();
      s.alt = { ...s.alt, [d.s]: L };
      gyStore();
      const y = $('t-gear').scrollTop;
      gear();
      $('t-gear').scrollTop = y;
    };
  if (d.gal === 'see') {
    gRs = +d.k;
    for (const e of b.parentNode.children) e.classList.toggle('on', e === b);
    $('gvpv').innerHTML = altC(d.s, L[i]);
    if ($('grx')) Object.assign($('grx').dataset, { s: d.s, i, g: d.g ?? gyQ });
    b.closest('.M').querySelector('.sm-n').textContent = altN(L[i]);
    return;
  }
  if (d.gal === 'on') {
    altGo(d.s, L[i].o);
    return;
  }
  // 수정: 그 장비를 낀 뒤 장비 수정하기 창을 연다
  if (d.gal === 'ed') {
    altGo(d.s, L[i].o);
    gk = d.s;
    gtab = 'all';
    gShut();
    gAct('edit');
    return;
  }
  if (d.gal === 'add') {
    gmn = 0;
    const e0 = r.E.find(z => z.id === d.s);
    if (!e0 || L.length >= 8) {
      say('장비 보관함에는 부위마다 8개까지 넣을 수 있어요.');
      return;
    }
    gyAll();
    if (L.some(z => altKy(z.o) === altKy(altO(d.s)))) {
      say('이미 장비 보관함에 있어요.');
      gear();
      return;
    }
    L.push(altNw(e0));
    s.alt = { ...s.alt, [d.s]: L };
    gyStore();
    const y = $('t-gear').scrollTop;
    gear();
    $('t-gear').scrollTop = y;
    say(`[${gKn(d.s)}] 장비 보관함에 담았어요.`);
    return;
  }
  const N = [...L];
  if (d.gal === 'rm') {
    N.splice(i, 1);
    gRs = -1;
  }
  L.splice(0, 99, ...N);
  sv();
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-gat]');
  if (!b || !GM) return;
  gAT = b.dataset.gat;
  gRs = -1;
  gUp();
});
