// 숫자를 고치고 바로 단추를 누르면 화면을 다시 그리느라 누른 것이 사라진다. 누르는 중이면 손을 뗀 다음에 그린다
let smPd = 0,
  smPq = null;
const smLate = f => {
  if (smPd) smPq = f;
  else f();
};
document.addEventListener(
  'pointerdown',
  () => {
    smPd = 1;
  },
  true
);
for (const t of ['pointerup', 'pointercancel'])
  document.addEventListener(
    t,
    () =>
      setTimeout(() => {
        smPd = 0;
        const f = smPq;
        smPq = null;
        if (f) f();
      }),
    true
  );
// 세트 2 편집 창 안에서 일어난 일은 세트 2 빌드로 처리하고, 끝나면 되돌린다
for (const t of ['input', 'change', 'click']) {
  document.addEventListener(
    t,
    e => {
      if (RB?.set !== 2 || !e.target.closest?.('#rbk')) return;
      const b = e.target.closest('[data-rs]');
      if (t === 'click' && b) {
        e.stopPropagation();
        rb2Put();
        return;
      }
      sw2On();
    },
    true
  );
  addEventListener(t, sw2Off);
}
// 저장하거나 낄 때 쓰는 모양
const rbSave = on => {
  const z = rbZ();
  return { ...z, on: on ? 1 : 0, m: magZ(z) ? 1 : 0 };
};
function rb2Put() {
  let c = 0;
  on2(() => {
    c = rbCap(rbS());
  });
  if (c) {
    rbUp();
    say(`${S.lv}레벨에 쓸 수 있는 베이스와 티어로 낮췄어요. 확인하고 착용을 다시 누르세요.`);
    return;
  }
  const id = RB.slot,
    z = on2(() => rbSave(1));
  RB = null;
  if (wp2Go(id, z)) say(`${RM(2)} 무기를 바꿨어요.`);
}
// 만들어 둔 장비를 낀다. n: 룬 소켓 수, rn: 넣은 룬
const rbPut = (id, z, rn, n) => {
  rbWear(id);
  S.sn = { ...S.sn, [id]: { k: 'ri', n, c: z.c ? 1 : 0 } };
  if (n) S.rn = { ...S.rn, [id]: rn };
  S.ri = { ...S.ri, [id]: { ...z, on: 1 } };
};
const smUp = f => rbUp(f),
  smJump = t => {
    const l = t.closest('.ls'),
      n = t.nextElementSibling;
    if (!n?.classList.contains('tr')) return 0;
    const H = [...l.querySelectorAll('.gh')],
      x = H.indexOf(t),
      b = l.getBoundingClientRect(),
      q = n.getBoundingClientRect(),
      y0 = b.top + (x + 1) * 36,
      y1 = b.bottom - (H.length - 1 - x) * 36;
    if (q.top > y1 - 20 || q.top < y0 - 20) {
      l.scrollTop += q.top - y0;
      return 1;
    }
    return 0;
  };
// 룬으로 열리는 옵션이 남아 있으면 그 룬은 못 뺀다
const smNeed = n =>
    RB.L.find(z => {
      const a = rbA().find(a => a.i === z.g);
      return a?.d === 5 && XRN[a.src][0] === n;
    }),
  smBlk = n => {
    if (RB.rn.filter(q => q === n).length < 2 && smNeed(n)) {
      say(`${smKo(n)}: 이 룬으로 붙인 옵션을 먼저 빼세요.`);
      return 1;
    }
    return 0;
  };
function smAct(v) {
  const i = v.indexOf(':'),
    c = i < 0 ? v : v.slice(0, i),
    a = i < 0 ? '' : v.slice(i + 1),
    f = `[data-sm="${CSS.escape(v)}"]`;
  if (c === 'cat') {
    RB.cat = +a;
    smUp(f);
    return;
  }
  if (c === 'g') {
    if (smJump(document.querySelector(f))) return;
    smShut.has(a) ? smShut.delete(a) : smShut.add(a);
    smUp(f);
    return;
  }
  if (c === 'ga') {
    const op = smL.G.some(k => !smShut.has(k));
    smL.G.forEach(k => (op ? smShut.add(k) : smShut.delete(k)));
    smUp(f);
    return;
  }
  if (c === 'ad') {
    const o = [...rbA(), ...rbC()].find(q => q.i === +a),
      z = rbSt(o);
    if (!o) return;
    if (o.d === 4) {
      RB.cl = { l: z.l, g: o.i, k: z.k };
      RB.c = 'o';
      RB.rn = RB.rn.slice(0, rbSk().n);
      delete RB.v[o.i];
      smUp('[data-sm="rm:c"]');
      return;
    }
    if (RB.c) return;
    if (o.d === 1 || o.d === 3) RB.L = RB.L.filter(q => rbA().find(y => y.i === q.g)?.d !== o.d);
    if (RB.L.filter(q => q.ty === (o.p ? 'P' : 'S')).length >= afMx(RB.b)) return;
    if (o.d === 5) {
      const n = XRN[o.src][0];
      if (!RB.rn.includes(n)) {
        if (RB.rn.length >= rbSk().n) {
          if (RB.rn.length > 1 ? smBlk(RB.rn[RB.rn.length - 1]) : smBlk(RB.rn[0])) return;
          RB.rn = RB.rn.slice(0, -1);
        }
        RB.rn = [...RB.rn, n];
      }
    }
    if (o.d === 1)
      RB.L.forEach(q => {
        if (q.tg === 'd') q.tg = '';
      });
    if (o.d === 3)
      RB.L.forEach(q => {
        if (q.tg === 'f') q.tg = '';
      });
    RB.L.push({ l: z.l, ty: o.p ? 'P' : 'S', g: o.i, top: o.top[1], k: z.k, ...(o.d ? { tg: XK[o.d] } : {}) });
    delete RB.v[o.i];
    smUp();
    return;
  }
  if (c === 'rm') {
    if (a === 'c') RB.cl = null;
    else if (!RB.c) RB.L.splice(+a, 1);
    smUp();
    return;
  }
  if (c === 'ar') {
    const n = rbSk().n;
    if (RB.rn.length >= n) {
      if (smBlk(RB.rn[RB.rn.length - 1])) return;
      RB.rn = [...RB.rn.slice(0, n - 1), a];
    } else RB.rn = [...RB.rn, a];
    smUp();
    return;
  }
  if (c === 'rr') {
    if (smBlk(RB.rn[+a])) return;
    RB.rn = RB.rn.filter((_, j) => j !== +a);
    RB.cat = 3;
    smUp();
    return;
  }
  if (c === 'an') {
    RB.an = E.N.get(+a).n;
    smUp();
    return;
  }
  if (c === 'ra') {
    RB.an = '';
    RB.cat = 4;
    smUp();
    return;
  }
  if (c === 'cor') {
    const up = !SW2 && skUp(RB.b),
      ex = RB.rn[rbSk().b];
    if (RB.c && ex && smBlk(ex)) return;
    RB.c = RB.c ? 0 : up ? 'n' : 'o';
    RB.cl = null;
    RB.rn = RB.rn.slice(0, rbSk().n);
    RB.cat = RB.c ? 2 : RB.cat === 2 ? 1 : RB.cat;
    smUp('[data-sm="cor"]');
    return;
  }
  if (c === 'cm') {
    const ex = RB.rn[rbSk().b];
    if (a === 'o' && ex && smBlk(ex)) return;
    RB.c = a;
    if (a === 's') RB.cl = null;
    RB.rn = RB.rn.slice(0, rbSk().n);
    RB.cat = a === 's' ? 3 : 2;
    smUp(f);
    return;
  }
  if (c === 'sv') {
    const id = RB.slot,
      z = rbSave(1),
      n = rbSk().n,
      rn = [...RB.rn];
    if (GM && !SW2) {
      const s = gySg(),
        L = [...(s.alt?.[id] || [])];
      if (L.length >= 8) {
        say('장비 보관함에는 부위마다 8개까지 넣을 수 있어요.');
        return;
      }
      const o = {
        ri: z,
        ...(n ? { rn } : {}),
        sn: { k: 'ri', n, c: z.c ? 1 : 0 },
        fg: { k: 'ri', b: z.b, i: RB.f && foL(z.b, null).length ? 0 : -1 }
      };
      if (L.some(q => altKy(q.o) === altKy(o))) {
        say('이미 장비 보관함에 있어요.');
        return;
      }
      const e0 = r.E.find(s => s.id === id),
        a = RR0.solve({ ...r, E: slotE(e0, rbSlot()) }, [{ nodes, slots: slotE(e0, rbSlot()), uni: cUni(e0) }])[0];
      gyAll();
      L.push({
        o: JSON.parse(JSON.stringify(o)),
        k: [KOI.B[z.b][0], z.b],
        q: z.m ? 'mg' : 'ra',
        v: X ? Math.round(rbWith(rbZ())) : 0,
        rs: [0, 1, 2, 3].map(i => (i === 3 && a.imm ? 'x' : Math.min(a.t[i], a.cap[i]))),
        d: ''
      });
      s.alt = { ...s.alt, [id]: L };
      gyStore();
      smUp(f);
      say(`[${gKn(id)}] 장비 보관함에 담았어요.`);
      return;
    }
    const L = S.sv?.[id] || [],
      q = { ...z, rn, n };
    if (L.some(y => JSON.stringify(y) === JSON.stringify(q))) {
      say('이미 만들어 둔 장비에 있어요.');
      return;
    }
    if (L.length >= 8) {
      say('만들어 둔 장비는 부위마다 8개까지 넣을 수 있어요.');
      return;
    }
    S.sv = { ...S.sv, [id]: [...L, q] };
    save();
    smUp(f);
    say('만들어 둔 장비에 넣었어요. 장비 화면 오른쪽에서 낄 수 있어요.');
  }
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-sm]');
  if (!b || b.disabled || !RB) return;
  smAct(b.dataset.sm);
});
// 만들어 둔 장비 목록 (빌드 구성)
const svH = id => {
  const L = (S.sv?.[id] || [])
    .map((z, i) => [z, i])
    .filter(
      ([z]) => KOI?.B[z.b] && (gW(id) || bfit(z.b, rkey(r.E.find(s => s.id === id)?.og || r.E.find(s => s.id === id) || { key: '', id })))
    );
  return L.length
    ? `<div class="gv-rc sv"><small class="dim">만들어 둔 장비 ${L.length}개</small>${L.map(([z, i]) => `<div><b class="${z.m ? 'mg' : 'ra'}">${esc(T(KOI.B[z.b][0], z.b))}</b>${gW(id) ? `<small class="dim">${wpNm(wpKey(KOI.B[z.b][1]))}</small>` : ''}<small>${[...z.l, ...(z.cl || [])].map(l => esc(koL(l))).join('<br>')}</small><span><button class="btn" data-svw="${i}">착용</button> <button class="btn" data-svx="${i}">삭제</button></span></div>`).join('')}</div>`
    : '';
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-svw],[data-svx]');
  if (!b) return;
  const id = gk,
    L = S.sv?.[id] || [],
    i = +(b.dataset.svw ?? b.dataset.svx),
    q = L[i];
  if (!q) return;
  if (b.dataset.svx !== undefined) {
    S.sv = { ...S.sv, [id]: L.filter((_, j) => j !== i) };
    save();
    gUp();
    return;
  }
  const { rn, n, ...z } = q;
  if (gset === 2 && gW(id)) {
    wp2Go(id, { ...z, on: 1 });
    return;
  }
  wpGo(id, z.b, () => rbPut(id, z, rn || [], n || 0));
});
document.addEventListener('input', e => {
  const t = e.target;
  if (!RB) return;
  if (t.id === 'smq') {
    anQ = t.value.trim();
    const p = t.selectionStart;
    document.querySelector('.sm .M').innerHTML = smMid();
    const q = $('smq');
    q.focus();
    q.setSelectionRange(p, p);
    return;
  }
  const lz = () => {
    clearTimeout(rbT);
    rbT = setTimeout(
      () =>
        (RB?.set === 2 ? on2 : f => f())(() => {
          if (!RB || !$('rbh')) return;
          $('rbh').innerHTML = rbHead();
          gPvUp();
        }),
      120
    );
  };
  if (t.id === 'rb-q') {
    RB.q = Math.max(0, Math.min(qMax(), +t.value || 0));
    lz();
    return;
  }
  const key = t.dataset?.smv;
  if (key === undefined || t.value.trim() === '') return;
  const c = key === 'c',
    z = c ? RB.cl : RB.L[+key],
    a = (c ? rbC() : rbA()).find(a => a.i === z.g),
    j = +t.dataset.rj,
    x = +t.dataset.rx2,
    v = Math.abs(+t.value || 0),
    old = numsOf(z.l[j])[x];
  z.l = z.l.map((l, i) => (i === j ? setNum(l, x, old < 0 ? -v : v) : l));
  const row = t.closest('.sl');
  if (a && row) {
    const k = tierAt(a, z.l, z.k ?? -1),
      sl = row.querySelector('[data-smt]');
    z.k = k;
    if (k < 0 && !sl.querySelector('[value="-1"]')) sl.insertAdjacentHTML('afterbegin', '<option value="-1">범위 밖</option>');
    if (k >= 0) sl.querySelector('[value="-1"]')?.remove();
    sl.value = k;
    if (k >= 0)
      for (const f of rbFld(a, k, z.l)) {
        const g = row.querySelector(`[data-rg="${f.j}-${f.x}"]`);
        if (g) g.textContent = f.rg;
      }
    row.classList.toggle('bad', k < 0);
  }
  lz();
});
document.addEventListener('change', e => {
  const t = e.target;
  if (!RB) return;
  const d = t.dataset || {};
  if (d.smt !== undefined && +t.value >= 0) {
    const c = d.smt === 'c',
      z = c ? RB.cl : RB.L[+d.smt],
      a = (c ? rbC() : rbA()).find(a => a.i === z.g);
    z.k = +t.value;
    z.l = a.t[z.k][1].map(midl);
    smUp(`[data-smt="${d.smt}"]`);
    return;
  }
  if (d.smp !== undefined) {
    const a = [...rbA(), ...rbC()].find(a => a.i === +d.smp),
      z = rbSt(a);
    z.k = +t.value;
    z.l = a.t[z.k][1].map(midl);
    smUp(`[data-smp="${d.smp}"]`);
    return;
  }
  if (d.tgs !== undefined) {
    const i = +d.tgs,
      v = t.value,
      sp = k => RB.L.find((q, j) => j !== i && rbA().find(y => y.i === q.g)?.d === k);
    if (v === 'd' && sp(1)) {
      say('심연 옵션은 아이템마다 1개만 붙어요. 지금 있는 심연 옵션을 먼저 빼세요.');
      t.value = RB.L[i].tg || '';
      return;
    }
    if (v === 'f' && sp(3)) {
      say('피의 제련 옵션이 이미 분열된 상태예요. 분열은 아이템마다 1개만 돼요.');
      t.value = RB.L[i].tg || '';
      return;
    }
    if (v)
      RB.L.forEach(q => {
        if (q.tg === v) q.tg = '';
      });
    RB.L[i].tg = v;
    smUp(`[data-tgs="${i}"]`);
    return;
  }
  if (t.id === 'rb-ct') {
    if (t.value && !RB.ct && !RB.q) RB.q = 20;
    RB.ct = t.value;
    smUp('#rb-ct');
    return;
  }
  if (t.id === 'rb-q') {
    smLate(() => {
      if (RB) (RB.set === 2 && !SW2 ? on2 : f => f())(() => smUp('#rb-q'));
    });
    return;
  }
  if (d.smv !== undefined) {
    smLate(() => {
      if (RB) (RB.set === 2 && !SW2 ? on2 : f => f())(() => smUp(`[data-smv="${d.smv}"][data-rj="${d.rj}"][data-rx2="${d.rx2}"]`));
    });
    return;
  }
  if (t.id !== 'rb-b') return;
  let n9 = 0;
  RB.b = t.value;
  RB.v = {};
  const A = affs(RB.b),
    keep = z => {
      const a = A.find(a => a.i === z.g);
      return a ? { ...z, ty: a.p ? 'P' : 'S', top: a.top[1] } : { ...rbRow(z.l, A, RB.b, 1), tg: z.tg };
    };
  RB.L = [
    ...(AF.I[RB.b] || []).map(l => rbRow([midl(l)], A, RB.b)),
    ...RB.L.filter(z => z.ty !== 'I' && (z.g < 0 || A.some(a => a.i === z.g) || (n9++, 0))).map(keep)
  ];
  if (n9) say(`이 베이스에 못 붙는 옵션 ${n9}개를 뺐어요.`);
  RB.rn = RB.rn.filter(n => rnL(n, rkOf({ id: '', key: KOI.B[RB.b][1] })).length).slice(0, rbSk().n);
  if (RB.cl && !rbC().some(a => a.i === RB.cl.g)) RB.cl = null;
  smUp('#rb-b');
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-rs],[data-rc],[data-rw],[data-rx]');
  if (!b) return;
  const d = b.dataset;
  if (d.rc) {
    RB = null;
    rbUp();
    return;
  }
  if (d.rs) {
    if (!RB) return;
    if (rbCap(rbS())) {
      rbUp();
      say(`${S.lv}레벨에 쓸 수 있는 베이스와 티어로 낮췄어요. 확인하고 착용을 다시 누르세요.`);
      return;
    }
    const id = RB.slot,
      z = rbSave(1),
      n = rbSk().n,
      rn = [...RB.rn],
      f = RB.f;
    RB = null;
    wpGo(id, z.b, () => {
      rbPut(id, z, rn, n);
      S.fg = { ...S.fg, [id]: { k: 'ri', b: z.b, i: f && foL(z.b, null).length ? 0 : -1 } };
    });
    return;
  }
  if (d.rw) {
    rbGo(() => {
      rbWear(d.rw);
      S.ri = { ...S.ri, [d.rw]: { ...S.ri[d.rw], on: 1 } };
    });
    return;
  }
  if (d.rx)
    rbGo(() => {
      S.ri = { ...S.ri };
      delete S.ri[d.rx];
    });
});
