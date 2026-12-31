// ---- 주력 스킬 바꾸기: 스킬 탭에서 다른 스킬을 주력으로 쓰거나, 지금 주력을 빼고 새 스킬을 고른다. 나머지 빌드는 그대로 둔다
// 전직·장비가 주는 스킬(gr)은 그 노드를 찍거나 그 장비를 꼈을 때만 주력으로 쓴다. 기본 공격은 불러온 캐릭터에서만 쓴다
const grSay = l => (String(l).match(/^Grants Skill: (?:Level \(?[\d-]+\)? )?(.+)$/) || [])[1],
  grOn = g => {
    if (!g.gr) return true;
    if (!r) return false;
    if (IM && IM.act.has(g.n) && g.gr.d) return true;
    const own = r.E.some(s => {
      const u = WU[s.id],
        im = imOf(s, u);
      return (im ? im.lines : u && Object.values(S.uw).includes(u.n) ? u.m.map(i => D.S[i][0]) : []).some(l => grSay(l) === g.n);
    });
    return (
      own ||
      ((IM || S.aa || GM) &&
        r.A.order.some(i => {
          const n = E.AN[r.o.asc].get(i),
            p = r.A.pick(i);
          return n && (p !== null ? n.e.o[p][1] : n.s).some(s => grSay(D.S[s][0]) === g.n);
        }))
    );
  };
const mnOk = g =>
    !!g && (E.isMain(g) || (g.ut && g.c.p.length > 0)) && grOn(g) && !(g.sp > 0) && K.parts(g).length > 0 && E.weaponsFor(g, D.C[S.cls].n, S.asc).length > 0,
  mnW = g => E.weaponsFor(g, D.C[S.cls].n, S.asc).includes(r.P.weapon);
// 가이드: 주력 스킬 없이 쓰는 구간 (S.nm). 주력 스킬 고르기로 다시 정할 수 있다
document.addEventListener('click', e => {
  if (!e.target.closest('[data-gmx]') || !GM || IM || !r || S.nm) return;
  const o = r.P.g;
  addGo(() => {
    S.nm = 1;
    S.gm = [];
    S.gs = { ...S.gs };
    delete S.gs[o.n];
  });
  say(`${gn(o)}${wa(gn(o))} 주력 스킬에서 뺐어요. 이 구간은 주력 스킬 없이 계산해요. 되돌리기로 되돌릴 수 있어요.`);
});
function mainSet(n, drop) {
  const g = D.G.find(q => q.n === n),
    o = r.P.g;
  if (g && !lvG(gemLv(g))) {
    lvSay(gn(g), gemLv(g));
    return 0;
  }
  if (GM && S.nm) {
    if (!mnOk(g)) return 0;
    S.main = D.G.indexOf(g);
    S.weapon = wCan(g, r.P.weapon) && S.ri?.['Weapon 1']?.on ? r.P.weapon : '';
    GU.sel = '';
    GU.slot = -1;
    GU.mp = 0;
    GU.tab = 'rec';
    gyGen('skl');
    form();
    say(`주력 스킬을 ${gn(g)}${roj(gn(g))} 정했어요. 뒤 구간에도 같이 들어가요.`);
    return 1;
  }
  if (!mnOk(g) || g === o) return 0;
  if (IM && !mnW(g)) {
    say(
      `${gn(g)}: 지금 낀 무기(${wn(r.P.weapon)})로는 못 써요. ${E.weaponsFor(g, D.C[S.cls].n, S.asc).slice(0, 4).map(wn).join(', ')} 무기를 써야 해요.`
    );
    return 0;
  }
  const z = [...r.F, ...r.S.use].find(q => q.g === g && !inPar(q)),
    nL = z ? [...(z.sup || []), ...(z.lin || [])].map(q => q.s.n) : null,
    oL = r.U.main.map(q => q.s.n),
    sw = !mnW(g),
    wo = L => (L || []).filter(x => x !== n && x !== o.n);
  addGo(() => {
    S.main = D.G.indexOf(g);
    if (sw) {
      S.weapon = E.weaponsFor(g, D.C[S.cls].n, S.asc)[0];
      for (const f of ['uw', 'ri', 'rn', 'iv', 'sn', 'fg'])
        if (S[f]) {
          S[f] = { ...S[f] };
          delete S[f]['Weapon 1'];
          delete S[f]['Weapon 2'];
        }
    }
    S.gs = { ...S.gs };
    delete S.gs[n];
    if (drop) delete S.gs[o.n];
    else S.gs[o.n] = oL;
    S.ak = [...wo(S.ak), ...(drop ? [] : [o.n])];
    S.dk = [...wo(S.dk), ...(drop ? [o.n] : [])];
    if (S.only) S.only = [...wo(S.only), ...(drop ? [] : [o.n])];
    if (IM) {
      ES().gx =
        nL ||
        oL.filter(x =>
          E.fits(
            g,
            D.P.find(s => s.n === x)
          )
        );
    } else S.gm = nL || (S.hand ? [] : null);
    S.ws = { ...S.ws, set: { ...S.ws.set } };
    delete S.ws.set[n];
    if (S.ws.sk2 === n) S.ws.sk2 = drop ? '' : o.n;
    GU.sel = '';
    GU.slot = -1;
    GU.pend = '';
    GU.mp = 0;
    GU.tab = 'rec';
    part = null;
  });
  if (GM) gyG().tm = n;
  if (GM && !IM && !S.hand && !S.gm) {
    S.gm = r.U.main.map(q => q.s.n);
    save();
  }
  form();
  say(
    drop
      ? `주력 스킬을 ${gn(o)}에서 ${gn(g)}${roj(gn(g))} 바꿨어요. ${gn(o)}${eul(gn(o))} 뺐어요.`
      : `주력 스킬을 ${gn(g)}${roj(gn(g))} 바꿨어요. ${gn(o)}${eul(gn(o))} 보조 스킬로 옮겼어요.`
  );
  return 1;
}
const roj = w => {
  const c = w.charCodeAt(w.length - 1) - 0xac00;
  if (S.lang === 'en') return '';
  if (c < 0 || c > 11171) return '(으)로';
  const j = c % 28;
  return j && j !== 8 ? '으로' : '로';
};
// 오른쪽 칸을 주력 스킬 고르기로 바꾼다
{
  const g0 = gRight;
  gRight = function (c) {
    const nm = !!(GM && S.nm);
    if (nm && !gyV && !GU.sel && GU.tab !== 'skill') {
      GU.mp = 1;
      GU.tab = 'skill';
    }
    if (nm) GU.nm = 1;
    else if (GU.nm) {
      GU.nm = 0;
      if (GU.mp) {
        GU.mp = 0;
        GU.tab = 'rec';
      }
    }
    if (GU.mp && GU.tab !== 'skill') GU.mp = 0;
    g0(c);
    if (!GU.mp) return;
    const q = nzt(GU.q),
      have = new Set([...r.F, ...r.S.use].filter(z => !inPar(z)).map(z => z.g)),
      hit = g =>
        !q ||
        nzt(
          `${g.k || ''} ${g.n} ${tagL(g).join(' ')} ${gTags(g)
            .map(k => (FLT().find(f => f[0] === k) || [])[1])
            .join(' ')}`
        ).includes(q),
      A = D.G.filter(g => (nm || g !== r.P.g) && mnOk(g) && hit(g) && (!GU.f || gTags(g).includes(GU.f))).sort((a, b) =>
        gn(a).localeCompare(gn(b), 'ko')
      ),
      H = A.filter(g => have.has(g)),
      W = A.filter(g => !have.has(g) && mnW(g)),
      O = A.filter(g => !have.has(g) && !mnW(g)),
      up = L => L,
      X9 = [];
    const li = g =>
        `<li class="grc">${gIc(g)}<div class="gr"><b>${gl(g)}</b><p>${esc((S.lang === 'en' ? g.d : TIPS && TIPS.G[g.n]) || roleOf(g))}</p><div class="gts">${tagH(g)}${GM && gemLv(g) > S.lv ? `<span class="gtg">${gemLv(g)}레벨 젬</span>` : ''}<span class="gtg">${E.weaponsFor(g, D.C[S.cls].n, S.asc).slice(0, 3).map(wn).join(', ')}</span></div></div><div class="grb"><button class="btn" data-gmn="${esc(g.n)}">주력으로</button></div></li>`,
      sec = (t, L) =>
        L.length
          ? `<h4>${t} <small class="dim">${L.length}개</small></h4><ul>${L.slice(0, GU.n).map(li).join('')}</ul>${L.length > GU.n ? `<button class="btn gmr" data-gmr="1">${L.length - GU.n}개 더 보기</button>` : ''}`
          : '';
    $('gtg').innerHTML =
      `<span><b>${esc(gn(r.P.g))}</b> 대신 쓸 주력 스킬을 고르세요. 고르면 ${esc(gn(r.P.g))}${eul(gn(r.P.g))} 빼요.</span><button class="lk" data-gmp="0">취소</button>`;
    $('gls').innerHTML =
      sec('이 빌드에 있는 스킬', H) +
        sec(`지금 무기(${wn(r.P.weapon)})로 쓰는 스킬`, up(W)) +
        sec('다른 무기로 쓰는 스킬', up(O)) +
        sec('아직 못 쓰는 스킬', X9) || '<p class="dim gno0">맞는 스킬이 없어요. 검색어나 필터를 바꿔 보세요.</p>';
    $('gfl').querySelector('[data-gf="spi"]')?.remove();
    if (nm) {
      const hm = E.HOME[D.C[S.cls].n] || [],
        hw = g => (hm.includes(E.weaponsFor(g, D.C[S.cls].n, S.asc)[0]) ? 0 : 1),
        lv = (a, b) => hw(a) - hw(b) || gemLv(b) - gemLv(a) || gn(a).localeCompare(gn(b), 'ko');
      $('gtg').innerHTML = `<span>주력 스킬을 고르세요. 가이드에서는 젬 레벨과 상관없이 고를 수 있어요. 아직 정하지 않아도 돼요.</span>`;
      const w9 = S.ri?.['Weapon 1']?.on ? r.P.weapon : '',
        U9 = A.slice().sort(lv);
      $('gls').innerHTML =
        (w9
          ? sec(
              `지금 무기(${wn(w9)})로 쓰는 스킬`,
              U9.filter(g => wCan(g, w9)).sort(
                (a, b) => E.weaponsFor(b, D.C[S.cls].n, S.asc).includes(w9) - E.weaponsFor(a, D.C[S.cls].n, S.asc).includes(w9)
              )
            ) +
            sec(
              '다른 무기로 쓰는 스킬',
              U9.filter(g => !wCan(g, w9))
            )
          : sec('이 구간에서 쓸 수 있는 스킬', U9)) +
          '' || '<p class="dim gno0">맞는 스킬이 없어요. 검색어나 필터를 바꿔 보세요.</p>';
    }
  };
}
$('t-gem').addEventListener(
  'click',
  e => {
    const b = e.target.closest('[data-gmp],[data-gmn],[data-gms]');
    if (!b) return;
    e.stopPropagation();
    const d = b.dataset;
    if (d.gmp !== undefined) {
      GU.mp = +d.gmp;
      GU.tab = GU.mp ? 'skill' : 'rec';
      GU.slot = -1;
      GU.pend = '';
      GU.f = '';
      GU.q = $('gq').value = '';
      GU.n = 30;
      $('gls').scrollTop = 0;
      gWin(GU.mp);
      return;
    }
    GU.win = 0;
    const g9 = D.G.find(q => q.n === (d.gmn || d.gms)),
      go9 = () => later(() => mainSet(d.gmn || d.gms, !!d.gmn));
    g9 && lvG(gemLv(g9)) ? jcAsk(g9, go9) : go9();
  },
  true
);
