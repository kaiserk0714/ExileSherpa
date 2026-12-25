// ---- 빌드 구성 화면에 얹기
const gyIns = (el, h, w = 'afterend') => {
    if (el && h) el.insertAdjacentHTML(w, h);
  },
  gyOut = (L, f) => (L.length ? `<p class="gy-out"><b>앞 구간에서 뺀 것</b> ${L.map(f).map(esc).join(', ')}</p>` : '');
const gyDeco = {
  asc() {
    const R = $('t-asc').querySelector('.asl');
    if (!R) return;
    const p = gyPrev(),
      P = new Set(p?.as || []);
    gyIns(R.querySelector('p.dim'), `<div id="asTc">${asBtn()}</div>`);
    for (const li of R.querySelectorAll('.ord>li')) {
      const id = +li.querySelector('[data-a]').dataset.a;
      if (p) gyIns(li.querySelector('.gr>b'), gyTag(P.has(id) ? 'k' : 'a'));
      gyIns(li, asCb(id), 'beforeend');
    }
    const on = new Set(r.A.order);
    gyIns(
      R.querySelector('.ord'),
      gyOut(
        (p?.as || []).filter(i => !on.has(i) && E.AN[S.asc].get(i)?.t === 1),
        i => nm(E.AN[S.asc].get(i))
      )
    );
  },
  tree() {
    gpHead();
  },
  tip(n) {
    if (!n) return;
    const el = $('tip');
    for (const b of el.querySelectorAll('[data-a]')) b.remove();
    const w = gpOf(n.id),
      all = w ? 0 : 1;
    if (n.t === 5) return;
    const cur = n.t === 3 ? ((plE() && w ? plAt1(n.id) : undefined) ?? r.at[n.id] ?? S.gp?.at?.[n.id] ?? gpAb()) : -1,
      ab = [T('힘', 'Str'), T('민첩', 'Dex'), T('지능', 'Int')];
    let h = '';
    if (n.t === 3 && !(plE() && !gyV))
      h += gyV
        ? w
          ? `<p><b>선택: ${ab[cur]} +5</b></p>`
          : ''
        : `<b class="gy-l">능력치</b><div class="gy-sg9">${ab.map((t, i) => `<button data-gat="${i}" class="${w && cur === i ? 'on' : ''}" aria-pressed="${!!w && cur === i}">${t} +5</button>`).join('')}</div>`;
    h += gyV
      ? w && w < 3
        ? `<p>${tag2(w)} 전용으로 찍어요.</p>`
        : ''
      : `<b class="gy-l">${w ? '무기 세트' : '찍기'}</b><div class="gy-sg9">${[
          [3, '기본'],
          [1, RM(1)],
          [2, RM(2)]
        ]
          .map(([v, t]) => `<button data-gps="${v}" class="${w === v ? 'on s' + v : ''}" aria-pressed="${w === v}">${t}</button>`)
          .join('')}${w ? '<button class="gy-del" data-gps="0">이 노드 빼기</button>' : ''}</div>`;
    const row = gpRow(n.id);
    if (!row && (w || cmS('n:').cm?.['n:' + n.id])) h += gyCb(n.id);
    const a = el.querySelector('ul');
    if (n.t === 3) {
      const u = el.querySelector('ul');
      if (u) for (const li of u.querySelectorAll('li')) if (/^(추천|Suggested)/.test(li.textContent)) li.remove();
    }
    if (w && n.t < 3 && a) while (a.nextSibling) a.nextSibling.remove();
    a ? gyIns(a, h) : gyIns(el, h, 'beforeend');
    gpPut(row, a);
  },
  gem() {
    if (S.tab !== 'gem' || !$('gL')) return;
    const p = gyPrev(),
      P = new Map((p?.sk || []).map(z => [z[0], z])),
      c = gCur(),
      k = c.g.n,
      sm = z => JSON.stringify([...z].sort()),
      A = $('gL').querySelector('.gadr') ? null : $('gC').querySelector('.gadr');
    if (A) {
      if (gyV) A.remove();
      else $('gL').prepend(A);
    }
    const st = (n, sup, kid) => {
      const o = P.get(n);
      return !p ? '' : !o ? 'a' : sm(o[1]) === sm(sup) && sm(o[2]) === sm(kid) ? 'k' : 'c';
    };
    for (const b of $('gL').querySelectorAll('.gcd')) {
      if (b.dataset.gs === undefined) continue;
      const n = b.dataset.gs || r.P.g.n,
        z = b.dataset.gs ? [...r.F, ...r.S.use].find(z => z.g.n === n) : null;
      gyIns(
        b.querySelector('.gr>b'),
        gyTag(
          st(
            n,
            z ? [...(z.sup || []), ...(z.lin || [])].map(q => q.s.n) : r.U.main.map(q => q.s.n),
            kidsOf(z).map(g => g.n)
          )
        ),
        'beforeend'
      );
    }
    const have = new Set([S.nm ? '' : r.P.g.n, ...[...r.F, ...r.S.use].map(z => z.g.n)]);
    gyIns(
      $('gL'),
      gyOut(
        (p?.sk || []).filter(z => !have.has(z[0]) && gyGem(z[0])),
        z => gn(gyGem(z[0]))
      ),
      'beforeend'
    );
    {
      const f = gyS1(D.C[S.cls].n);
      if (gySg().f === 1 && !c.z && f)
        gyIns(
          $('gC').querySelector('.ghd'),
          `<section class="gbx gy-1"><b>첫 마을 전에 받는 젬</b><p>${esc(cn(D.C[S.cls].n))}: ${gIc(f)}<b data-gt="${esc(f.n)}">${esc(gn(f))}</b>${r.P.g !== f && !gyV ? `<button class="btn" data-gmn="${esc(f.n)}">주력으로</button>` : ''}</p><p class="dim">첫 마을에서 렌리에게 미가공 스킬 젬(1레벨)을 하나 더 받아요.</p></section>`
        );
    }
    if (gyV && !(S.nm && !c.z)) {
      const w = gyCm('sk:' + k, `[ ${esc(gn(c.g))} ] 코멘트`);
      gyIns($('gC').querySelector('.ghd'), w ? `<section class="gbx">${w}</section>` : '');
    }
    const o = P.get(k);
    for (const li of $('gC').querySelectorAll('.gsl[data-gsl]')) {
      const s = c.L[+li.dataset.gsl]?.s;
      if (!s) continue;
      if (p)
        gyIns(
          [...li.querySelectorAll('b')].find(b => !b.closest('i')),
          gyTag(o && o[1].includes(s.n) ? 'k' : 'a'),
          'beforeend'
        );
    }
    if (o) {
      const on = new Set(c.L.map(q => q.s.n));
      gyIns(
        $('gC').querySelector('.gsls'),
        gyOut(
          o[1].filter(n => !on.has(n) && gySup(n)),
          n => gn(gySup(n))
        )
      );
    }
  },
  gear() {
    gnDeco();
  },
  ws() {
    const R = $('t-ws'),
      g = gpNow();
    if (!S.ws.on && !gyV) {
      const O = ZZ.options(r),
        o = L => L.map(q => `<option value="${esc(q.n)}">${esc(gn(q))}</option>`).join(''),
        w = r.E.find(z => z.id === 'Weapon 1'),
        wn =
          (w &&
            (WU['Weapon 1']
              ? fulN(WU['Weapon 1'])
              : w.im && w.im.rar === 'NONE'
                ? '비어 있음'
                : w.im?.name || (w.base ? bn(w.base) : ''))) ||
          '비어 있음',
        A = O.A.filter(q => q !== r.P.g),
        Z = [...O.B, ...O.C].filter(q => q !== r.P.g).sort((a, b) => gn(a).localeCompare(gn(b), 'ko'));
      R.innerHTML = `<div class="two wst"><section class="wsc s1"><h3>${tag2(1)} ${S.nm ? '주력 스킬 없음' : esc(gn(r.P.g))}</h3><p>주력으로 때리는 세트예요. 주력 스킬은 스킬 탭이나 맨 위에서 바꿔요.</p><p><b>무기</b> ${esc(wn)} <button class="btn" data-gwp="1">장비에서 고르기</button></p>${gyCm('ws1', `${RM(1)} 코멘트`, '세트 1로 무엇을 하는지 쓰세요')}</section><section class="wsc s2"><h3>${tag2(2)} 쓸 스킬 고르기</h3><p>고르면 세트 2 무기와 전용 패시브도 고를 수 있어요.</p>${A.map(q => `<div class="wz">${gIc(q)}<b data-gt="${esc(q.n)}">${esc(gn(q))}</b><div class="seg" role="group" aria-label="${esc(gn(q))} 무기 세트"><button class="s1 on" aria-pressed="true">${RM(1)}</button><button class="s2" data-wz="${esc(q.n)}" aria-pressed="false">${RM(2)}</button></div></div>`).join('')}<select id="gws2" aria-label="세트 2 스킬"><option value="">${A.length ? '다른 스킬에서 고르기' : '세트 2 안 씀'}</option>${o(Z)}</select>${gyCm('ws2', `${RM(2)} 코멘트`, '세트 2로 바꿔서 무엇을 하는지 쓰세요')}</section></div>`;
      return;
    }
    [...R.querySelectorAll('.wst>.wsc')].forEach((q, i) => {
      const n = i + 1,
        L = i ? g.B : g.A;
      gyIns(
        q,
        `<div class="gy-wc"><p><b>${RM(n)} 전용 패시브 ${L.length}점</b> <button class="btn" data-gsee="${n}">패시브에서 보기</button></p>${gyCm('ws' + n, `${RM(n)} 코멘트`, i ? '세트 2로 바꿔서 무엇을 하는지 쓰세요' : '세트 1로 무엇을 하는지 쓰세요')}</div>`,
        'beforeend'
      );
    });
  }
};
{
  const w = (f, k, ok) =>
    function () {
      const v = f.apply(this, arguments);
      if (GM && !gyE && r && !S.nw && (!ok || ok())) {
        try {
          gyDeco[k].apply(null, arguments);
        } catch (e) {
          console.error(k, e);
        }
        gyBack();
      }
      return v;
    };
  asc = w(asc, 'asc');
  info = w(info, 'tree');
  tip = w(tip, 'tip');
  gems = w(gems, 'gem');
  gear = w(gear, 'gear');
  sets = w(sets, 'ws');
  {
    const s0 = sets;
    sets = function () {
      s0();
      $('t-ws').insertAdjacentHTML('afterbegin', wsHd());
    };
  }
  const h0 = head;
  head = function () {
    h0();
    if (GM && S.nm) {
      $('src').innerHTML = '';
      $('big').innerHTML = '';
    }
    if (GM) gySum();
  };
  const g0 = gen;
  gen = function (k) {
    g0(k);
    if (GM && !gyFx) gyFit();
  };
  const p0 = loadPob;
  loadPob = async function (c, b) {
    if (!GM) return p0(c, b);
    const o = gyB,
      t = S.tab;
    gyB = 1;
    try {
      return await p0(c, b);
    } finally {
      gyB = o;
      if (!o) {
        if (!b) {
          S.tab = t;
          gyE = 0;
          S.gy = 0;
        }
        gyFit();
        gyPut();
        gySum();
        tabs();
      }
    }
  };
}
$('tip').addEventListener('click', e => {
  const b = e.target.closest('[data-gps],[data-gat]');
  if (!b || !sel) return;
  if (b.dataset.gps !== undefined) {
    const v = +b.dataset.gps;
    if (v !== gpOf(sel)) gpSet(sel, v);
  } else {
    if (!gpOf(sel)) {
      S.gp = { ...S.gp, at: { ...S.gp?.at, [sel]: +b.dataset.gat } };
      gpSet(sel, tset === 2 && SETS() ? 2 : 3);
    } else gpAt([sel], +b.dataset.gat);
  }
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-gba],[data-gsee],[data-gpm]');
  if (!b || !GM) return;
  if (b.dataset.gpm) {
    gpM = +b.dataset.gpm;
    if ((gpM === 1 || gpM === 2) && SETS()) tset = gpM;
    info();
    paint();
    return;
  }
  if (b.dataset.gba) {
    const g = gpNow();
    gpAt(
      [...g.C, ...g.A, ...g.B].filter(i => E.N.get(i).t === 3),
      +b.dataset.gba
    );
    return;
  }
  tset = +b.dataset.gsee;
  if (!SETS()) tset = 1;
  S.tab = 'tree';
  shown = 1e9;
  gyStore();
  tabs();
  info();
  fit();
});
document.addEventListener('change', e => {
  if (e.target.id === 'gws2' && e.target.value) ws2Pk(e.target.value);
});
const ws2Pk = n => {
  S.ws = { on: 1, sk2: n, gw: [[], []] };
  wsGo('#ws-sk');
};
document.addEventListener('click', e => {
  if (e.target.closest('[data-gwp]')) {
    S.tab = 'gear';
    gtab = 'all';
    gShut();
    gk = 'Weapon 1';
    gset = +e.target.closest('[data-gwp]').dataset.gwp || 1;
    gsel = gsl = null;
    gyStore();
    gear();
    tabs();
    $('pan')?.scrollIntoView({ block: 'start' });
  }
});
// 되돌리기 단추는 가이드에서 구간 기록을 쓴다
document.addEventListener(
  'click',
  e => {
    if (GM && e.target.closest('[data-un]')) {
      e.stopPropagation();
      e.preventDefault();
      gyAct.undo();
    }
  },
  true
);
