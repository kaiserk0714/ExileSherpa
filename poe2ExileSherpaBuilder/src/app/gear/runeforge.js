// ---- 룬벼림: 다 만든 장비의 베이스를 마지막에 바꾼다. 희귀는 방어구만, 고유는 무기도 된다
let RFD = null;
const loadRF = async () => {
  if (!RFD) {
    const q = await fetch(AT + 'rf.json');
    if (!q.ok) throw 0;
    RFD = await q.json();
  }
};
const foL = (b, u) => {
  const L = RFD?.[b] || [];
  if (u) return RFD?.['@u']?.[u.n] || [];
  return L.filter(z => /^Runeforged/.test(z[0]) && !z[3] && z[2]).slice(0, 1);
};
const rfMk = (k, b, u, i, own) => {
  const z = foL(b, u)[i];
  return z
    ? {
        k,
        i,
        n: z[0],
        d: z[1].some(Boolean) || z[2] ? z[1] : 0,
        wd: z[2],
        w: z[3],
        x: own ? [] : z[6].map(midl),
        g: own ? [] : z[7],
        lv: z[5],
        rq: z[8] || 0,
        own
      }
    : null;
};
// 룬벼림으로 '홈 3개'가 붙으면 소켓 수가 바뀐다
const foSk = (s, u) => {
  const z = S.fg?.[s.id],
    x = u && z && z.i >= 0 && z.k === itK(s, u) && foL(u.b, u)[z.i];
  return x ? +(x[4].join('|').match(/Has (\d) Sockets/) || [])[1] || 0 : 0;
};
const foB = (s, u = uOf(s)) => (u ? u.b : imOf(s, u)?.base || s.base?.[0] || '');
// 불러온 장비가 이미 룬벼림한 것이면 이름과 기본 옵션이 가장 비슷한 결과를 고른다
function rfOwn(s, u, k) {
  const im = ownW(s, u);
  if (!im || !im.rfn) return null;
  const L = Object.values(RFD?.[im.base] || []).filter(z => z[0] === im.rfn),
    T1 = new Set(im.lines.map(tkey));
  L.sort((a, b) => b[4].filter(l => T1.has(tkey(l))).length - a[4].filter(l => T1.has(tkey(l))).length);
  const z = L[0];
  return z ? { k, i: -2, n: z[0], d: z[1].some(Boolean) || z[2] ? z[1] : 0, wd: z[2], w: z[3], x: [], g: [], lv: z[5], own: 1 } : null;
}
function applyForge() {
  const sw = r.E.swap;
  r.E = r.E.map(s => {
    const u = uOf(s),
      k = itK(s, u),
      b = foB(s, u),
      z = S.fg?.[s.id],
      own = rfOwn(s, u, k),
      f = own || (z && z.k === k && z.b === b && z.i >= 0 ? rfMk(k, b, u, z.i) : null);
    return f || s.rf ? { ...s, rf: f } : s;
  });
  r.E.swap = sw;
}
function forgeBox(s) {
  const u = uOf(s),
    im = imOf(s, u),
    own = ownW(s, u);
  if (!RFD || (im && im.rar === 'NONE')) return '';
  const b = foB(s, u),
    L = foL(b, u),
    f = rfOf(s, u),
    wpn = !!D.WB[b],
    id = esc(s.id),
    H = (h, x = '') => `<section class="gb" id="fgb"><div class="gh"><h3>룬벼림</h3>${x}</div><div class="gi">${h}</div></section>`;
  const q = 1 + (own ? own.qual : s.cu ? im.qual : 20) / 100,
    DN = ['방어도', '회피', '에너지 보호막'],
    d0 = D.DF[b] || [0, 0, 0],
    ln = z => {
      const O = [];
      if (z.wd || z.d) {
        DN.forEach((n, i) => {
          const a = d0[i] || 0,
            c = (z.d || [])[i] || 0;
          if (a || c) O.push(z.own || a === c ? `기본 ${n} ${c}` : `기본 ${n} ${a} → <b class="${c > a ? 'up' : 'dn'}">${c}</b>`);
        });
        if (z.wd) O.push(`<b class="up">룬 수호 +${Math.round(z.wd * q)}</b>`);
      }
      if (z.w && !z.own) {
        const w = D.WB[b],
          R = ['물리', '화염', '냉기', '번개', '카오스'];
        R.forEach((n, i) => {
          const a = w ? w[i] : [0, 0],
            c = z.w[i];
          if (a[0] !== c[0] || a[1] !== c[1])
            O.push(`기본 ${n} 피해 ${a[0]}~${a[1]} → <b class="${c[1] >= a[1] ? 'up' : 'dn'}">${c[0]}~${c[1]}</b>`);
        });
        if (w && w[5] !== z.w[5]) O.push(`기본 공격 속도 ${w[5]} → ${z.w[5]}`);
        if (w && w[6] !== z.w[6]) O.push(`기본 치명타 확률 ${w[6]}% → ${z.w[6]}%`);
      }
      for (const l of z.x) O.push(`<b class="up">새 기본 옵션: ${esc(koL(l))}</b>`);
      for (const l of z.g) O.push(`<span class="dn">${esc(koL(midl(l)))} 사라짐</span>`);
      return O.map(l => `<span>${l}</span>`).join('');
    };
  if (f && f.own)
    return H(`<div class="opt on"><div class="gr"><b>이미 룬벼림한 장비예요</b><small class="ef fgl">${ln(f)}</small></div></div>`);
  if (!L.length)
    return u || wpn
      ? H(
          `<p class="dim">${u ? '이 고유는 룬벼림 결과가 자료에 없어요.' : '희귀 무기는 룬벼림이 안 돼요. 희귀는 방어구만, 고유는 무기도 돼요.'}</p>`
        )
      : '';
  if (own && own.cor) return H('<p class="dim">이 장비는 이미 타락해서 룬벼림을 할 수 없어요. 룬벼림은 타락시키기 전에 해야 해요.</p>');
  const no = { ...s, rf: null },
    base = X ? dTry(s, no, u) : 0,
    R = L.map((z, i) => {
      const m = rfMk(itK(s, u), b, u, i),
        on = f && f.i === i,
        d = X ? dTry(s, { ...s, rf: m }, u) / Math.max(1, base) - 1 : 0;
      return `<div class="opt${on ? ' on' : ''}"><div class="gr"><b>${on ? '룬벼림한 상태' : L.length > 1 ? `룬벼림 결과 ${i + 1}` : '룬벼림하면'}</b> <small>${/^Runem/.test(m.n) ? '룬숙련' : '룬벼림'} ${esc(T(u ? u.bk : KOI?.B[b]?.[0], b))}</small> ${dpT(d)}${m.lv > S.lv ? ` <small class="dn">레벨 ${m.lv} 필요</small>` : ''}<small class="ef fgl">${ln(m)}</small></div><button class="btn${on ? ' on' : ''}" data-fg="${on ? -1 : i}" data-fs="${id}"${on || lvOk(m.lv) ? '' : ' disabled'}>${on ? '룬벼림 취소' : '룬벼림하기'}</button></div>`;
    }).join('');
  return H(
    `${R}${L.length > 1 ? `<p class="dim">이 고유는 룬벼림 결과가 ${L.length}가지예요. 원하는 결과를 고르세요.</p>` : ''}<p class="dim">옵션, 퀄리티, 룬을 다 정한 뒤 마지막에 하세요. 한 번만 할 수 있고, 타락한 뒤에는 못 해요.</p>`
  );
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-fg],[data-rfg]');
  if (!b) return;
  if (b.dataset.rfg) {
    RB.f = !RB.f;
    rbUp('[data-rfg]');
    return;
  }
  const s = r.E.find(s => s.id === b.dataset.fs),
    u = uOf(s),
    z = { k: itK(s, u), b: foB(s, u), i: +b.dataset.fg };
  rbGo(() => {
    S.fg = { ...S.fg, [s.id]: z };
  });
});
