// ---- 무기 세트
const RM = n => (S.lang === 'en' ? 'Set ' + n : '세트 ' + n),
  SETC = ['', '#ff6b6b', '#5fe08a'],
  SETS = () => {
    if (plE()) {
      const g = plNow();
      return g.A.length || g.B.length ? { 1: new Set(g.A), 2: new Set(g.B) } : null;
    }
    return S.ws.on && WS && (WS.B.length || (S.ws.gw && WS.A.length)) ? { 1: new Set(WS.A), 2: new Set(WS.B) } : null;
  };
// 화면에 쓰는 세트 2. 꺼져 있으면 빈 세트 2를 만들어 고를 수 있는 스킬과 무기 종류만 쓴다
let wsE = { r: null, z: null };
function wsZ() {
  if (WS) return WS;
  if (wsE.r !== r) wsE = { r, z: ZZ.build(r, nodes, { ...WS0(), w: r.P.weapon }, WU, { boss: S.boss, q: S.q }) };
  return wsE.z;
}
function wsList() {
  const q = $('wsq').value.trim().toLowerCase().replace(/\s/g, ''),
    Z0 = wsZ(),
    O = Z0.c.O,
    row = g =>
      `<button data-wk="${esc(g.n)}" class="${g === Z0.c.g && !Z0.sg && wsSk() && S.ws.on ? 'on' : ''}"><span class="gr">${esc(gn(g))}</span><small class="el" style="--e:${EC[elOf(g)]}">${ek(elOf(g))}</small><small class="dim wp">${g === r.P.g ? '주력 스킬' : users(g.n) >= E.MINN ? `${users(g.n).toLocaleString()}명 사용` : r.F.find(z => z.g === g)?.pct ? `유저 ${r.F.find(z => z.g === g).pct}%` : ''}</small></button>`,
    f = L =>
      L.filter(g => !q || (g.k.replace(/\s/g, '') + ' ' + g.n.toLowerCase().replace(/\s/g, '') + ' ' + EKK[elOf(g)]).includes(q))
        .map(row)
        .join(''),
    a = f(O.A),
    b = f(O.B),
    c = f(O.C);
  const s0 = sgW()
    ? `<p>무기가 주는 스킬</p><button data-wk="@sig" class="${Z0.sg ? 'on' : ''}"><span class="gr">힘의 부적</span><small class="dim wp">부적만 깔고 세트 1로 공격</small></button>`
    : '';
  $('wsl').innerHTML =
    s0 +
      (a ? `<p>이 빌드에서 쓰는 스킬</p>${a}` : '') +
      (b ? `<p>${esc(cn(S.asc))} 스킬</p>${b}` : '') +
      (c ? `<p>다른 스킬</p>${c}` : '') || '<p>검색 결과가 없어요.</p>';
}
const wsPop = o => {
  const p = $('wsp');
  if (!p) return;
  p.hidden = !o;
  $('ws-sk').setAttribute('aria-expanded', o);
  if (o) {
    $('wsq').value = '';
    wsList();
    $('wsq').focus();
  }
};
const tag2 = n => `<span class="ws${n}">${RM(n)}</span>`;
// 왼손·오른손 칸: 세트마다 따로 고른다
const HN = id => (id === 'Weapon 1' ? '왼쪽 칸 (주 무기)' : '오른쪽 칸 (보조)'),
  wOth = (s, L) => {
    const h = new Set(L.map(z => z.u.n));
    return D.U.filter(u => !u.alt && !h.has(u.n) && canU(u, s) && lvOk(u.l)).sort((a, b) => gn(a).localeCompare(gn(b)));
  };
const wOp = (v, t, on, c) => `<option value="${esc(v)}" class="q-${c || 'em'}"${on ? ' selected' : ''}>${esc(t)}</option>`,
  wUni = (s, L, cur) => {
    const O = wOth(s, L),
      f = (u, p) => wOp('u:' + u.n, fulN(u) + (p ? ` (유저 ${p}%)` : ''), cur === u.n, 'u');
    return (
      (L.length ? `<optgroup label="추천 고유">${L.map(z => f(z.u, z.pct)).join('')}</optgroup>` : '') +
      (O.length ? `<optgroup label="다른 고유">${O.map(u => f(u)).join('')}</optgroup>` : '')
    );
  };
function ws2Sel(Z, id) {
  const z = Z.SL.find(z => z.id === id);
  if (!z) return id === 'Weapon 1' ? '' : `<label>${HN(id)}<select disabled><option>비어 있음</option></select></label>`;
  const s1 = z.s1,
    v = z.v,
    nm1 = s1 ? (WU[id] ? gn(WU[id]) : s1.base ? bn(s1.base) : '') : '',
    eq = s1 && (id === 'Weapon 2' || Z.can),
    own = z.own || (IM && IM.slots[id + ' Swap']),
    im = own && IM?.slots[id + ' Swap'],
    cur = v === '=' || v === '-' ? '' : z.u ? z.u.n : '',
    def = v === undefined;
  return `<label>${HN(id)}<select data-w2="${esc(id)}" aria-label="${RM(2)} ${HN(id)}">${v === '-' ? wOp('-', '비어 있음', true) : ''}${eq ? wOp('=', `세트 1과 같음: ${nm1}`, v === '=', rqS(s1, WU[id])) : ''}${im && !im.u ? wOp('@', `${T(im.bk, im.base)} (불러온 내 장비)`, def, rqI(im)) : ''}${S.ws.r?.[id] ? wOp('@r', `${T(KOI?.B[S.ws.r[id].b]?.[0], S.ws.r[id].b)} (${magZ(S.ws.r[id]) ? '마법' : '희귀'})`, v === '@r', magZ(S.ws.r[id]) ? 'mg' : 'ra') : ''}${GM && S.hand ? wOp('', '비어 있음', v !== '=' && v !== '-' && v !== '@r' && !z.u) : wOp('', `${z.s.rec && z.s.im ? bn(z.s.rec.base) : z.s.base ? bn(z.s.base) : ''} (추천 희귀)`, v !== '=' && v !== '-' && !z.u && !(def && im), 'ra')}${wUni(z.s, GM && S.hand ? [] : z.L, cur)}${id === 'Weapon 2' && !(GM && S.hand) ? wOp('-', '비워 두기', v === '-') : ''}</select></label>`;
}
const ws2Gap = Z => {
  const s = r.E.find(s => s.id === 'Weapon 2'),
    z = Z.SL.find(z => z.id === 'Weapon 2');
  return s && (!z || z.v === '-')
    ? `<p class="dn">세트 2 오른쪽 칸이 비어 있어요. 세트 1 ${esc(sn(s))}의 저항과 방어가 세트 2에서는 빠져요.</p>`
    : '';
};
// PoB 코드에서 읽은 것과 사이트가 고른 것을 나눠 적는다
const wsSrc = () => {
  const sp = [...IM.act.values()].some(a => a.set !== 3 && !a.G.src && !a.g.sp),
    t = (h, v, c = '') => `<span>${h} <b class="${c}">${v}</b></span>`;
  return `<p class="wsrc"><span class="dim">PoB 원본 정보</span>${t('세트별 무기', IM.slots['Weapon 1 Swap'] || IM.slots['Weapon 2 Swap'] ? '있음' : '없음')}${t('세트별 패시브', IM.B.length ? `${IM.A.length}점 / ${IM.B.length}점` : '없음')}${t('스킬별 세트', sp ? '있음' : '없음')}</p>`;
};
// 세트 2 무기가 세트 2 스킬에 주는 이득: 세트 1 무기를 그대로 들었을 때와 비교
const ws2Up = Z => {
  if (!Z.x || Z.SL.every(z => z.v === '=')) return '';
  let q = null;
  try {
    q = ZZ.build(r, nodes, { ...S.ws, sk2: Z.c.g.n, u: { 'Weapon 1': '=', 'Weapon 2': '=' } }, WU, { boss: S.boss, q: S.q });
  } catch (e) {
    return '';
  }
  const d0 = q && q.x && q.SL.every(z => z.v === '=') ? q.x.a.dps : 0,
    d = d0 ? Z.x.a.dps / d0 - 1 : 0;
  return `<div class="cry"><b>${esc(foeN(S.boss))} 상대 DPS <span class="up">${fm(Z.x.a.dps)}</span></b><span>조건을 다 채우면 ${fm(Z.x.b.dps)}이에요.</span>${d0 ? `<span>${esc(gn(Z.c.g))}에 세트 1 무기를 쓰면 ${fm(d0)}, 세트 2 무기를 쓰면 ${fm(Z.x.a.dps)}이에요 (${spc(d)}).</span>` : ''}</div>`;
};
// 세트 1 스킬 고르기는 맨 위 메뉴의 목록 창을 이 자리로 옮겨 쓴다
const ws1Back = () => {
  const p = $('skp');
  if (p && p.parentNode.id !== 'skw') {
    p.hidden = true;
    $('skw').append(p);
  }
};
$('t-ws').addEventListener('click', e => {
  if (!e.target.closest('#ws1-sk')) return;
  const p = $('skp'),
    o = p.parentNode.id !== 'ws1p' || p.hidden;
  ws1Back();
  if (o) {
    $('ws1p').append(p);
    p.hidden = false;
    $('ws1-sk').setAttribute('aria-expanded', true);
    $('skq').value = '';
    list();
    $('skq').focus({ preventScroll: true });
  } else $('ws1-sk').setAttribute('aria-expanded', false);
});
document.addEventListener('pointerdown', e => {
  if (!e.target.closest('#ws1p')) ws1Back();
});
$('t-ws').addEventListener('keydown', e => {
  if (e.key === 'Escape' && e.target.closest('#ws1p')) {
    ws1Back();
    $('ws1-sk').focus();
  }
});
$('t-ws').addEventListener('change', e => {
  if (e.target.id !== 'ws1-w') return;
  $('wep').value = e.target.value;
  $('wep').dispatchEvent(new Event('change', { bubbles: true }));
  $('ws1-w')?.focus({ preventScroll: true });
});
const wsKeep = f => {
  const y = $('t-ws').scrollTop,
    w = scrollY;
  f();
  $('t-ws').scrollTop = y;
  scrollTo(0, w);
};
// 세트별로 묶은 스킬 목록
const WSY = {
  main: '주력으로 때리는 스킬',
  wep: '이 세트 무기로 써야 DPS가 더 높아요',
  sub: '세트 2 공격 스킬',
  buff: '버프나 디버프를 걸고 세트 1로 돌아와 때려요',
  fit: '이 세트 무기로만 쓸 수 있어요',
  on: '한번 켜 두면 계속 유지돼요',
  auto: '직접 쓰지 않아도 저절로 나가요',
  any: '어느 무기로 써도 비슷해요',
  my: '아직 세트를 고르지 않았어요',
  spi: '정신력이 한 세트에 다 안 들어가서 나눴어요',
  sig: '힘의 부적 위에서 세트 1 무기로 써요',
  in: '다른 스킬에 장착된 젬이라 같이 움직여요'
};
function wsCols(rows, sw) {
  const Z = WS,
    kid = new Set(r.F.filter(inPar).map(z => z.g)),
    own = g => kidsOf([...r.S.use, ...r.F].find(z => z.g === g)),
    all = [...new Set([...rows, ...r.S.use.map(z => z.g)])]
      .filter(g => !kid.has(g) || g === r.P.g || g === Z.c.g)
      .map(g => {
        const [v, y] = ZZ.split(g, r, Z, S.ws),
          no = [1, 2].filter(n => v & n && !ZZ.fit(g, r, sw[n - 1]));
        return { g, v, y, no };
      }),
    gs = n => {
      const E0 = n === 1 ? r.E : Z.q.E,
        U = n === 1 ? WU : Z.uni,
        O = [];
      for (const s of E0)
        if (/^Weapon/.test(s.id))
          for (const l of U[s.id] ? E.effects(U[s.id]).map(f => f.t || '') : s.im ? s.im.lines : s.mods.map(m => m[0])) {
            const m = l.match(/^Grants Skill: (?:Level \(?[\d-]+\)? )?(.+)$/i);
            if (m) {
              const lo = m[1].toLowerCase(),
                e = Object.keys(D.GS).find(k => k.toLowerCase() === lo),
                g = e ? D.GS[e] : D.G.find(q => q.n.toLowerCase() === lo);
              O.push([e || (g ? g.n : m[1]), g ? T(g.k, e || g.n) : m[1]]);
            }
          }
      return O;
    };
  const seg = z =>
      z.y === 'auto' || z.y === 'in'
        ? ''
        : `<div class="seg" role="group" aria-label="${esc(gn(z.g))} 무기 세트">${[
            [1, RM(1)],
            [2, RM(2)],
            [3, '공용']
          ]
            .map(
              ([n, t]) =>
                `<button data-ss="${n}" data-sg="${esc(z.g.n)}" class="s${n}${z.v === n ? ' on' : ''}" aria-pressed="${z.v === n}">${t}</button>`
            )
            .join('')}</div>`,
    why = z =>
      z.no.length
        ? `<small class="dn">${z.no.map(RM).join(', ')} 무기로는 못 써요</small>`
        : `<small>${z.y === 'set' ? (IM && IM.act.get(z.g.n)?.set === z.v ? 'PoB 코드에 적힌 대로예요' : '직접 골랐어요') : WSY[z.y]}</small>`;
  const col = (n, h, s) => {
    const L = all.filter(z => z.v === n),
      g1 = gs(1),
      g2 = gs(2),
      W =
        n === 3
          ? g1.filter(z => g2.some(q => q[0] === z[0]))
          : (n === 1 ? g1 : g2).filter(z => !(n === 1 ? g2 : g1).some(q => q[0] === z[0]));
    return `<div class="wcol c${n}"><h4>${h} <span class="dim">${s}</span></h4>${W.map(([e, k]) => {
      const g = D.GS[e],
        s0 = X && X.S.find(q => q.id === e),
        v = s0 ? X.gain(q => q === s0)[0] : 0;
      return `<div class="opt"><div class="gr"><b>${esc(k)}</b><small>${g && /\bbuff|\bcurse|\baura/i.test(g.d) ? (n < 3 ? `${RM(n)} 무기가 주는 버프 스킬` : '무기가 주는 버프 스킬') : n < 3 ? `${RM(n)} 무기가 주는 스킬` : '무기가 주는 스킬'}</small>${v > 0.005 ? `<small class="up">${esc(gn(r.P.g))} DPS ${spc(v)} (위 DPS에 들어 있어요)</small>` : ''}</div></div>`;
    }).join('')}${L.map(
      z =>
        `<div class="opt"><div class="gr"><b>${gl(z.g)}</b>${
          own(z.g).length
            ? `<span class="kchs">${own(z.g)
                .map(k => `<i class="kch">${esc(gn(k))}</i>`)
                .join('')}</span>`
            : ''
        }${why(z)}</div>${seg(z)}</div>`
    ).join('')}${L.length || W.length ? '' : '<p class="dim">없어요.</p>'}</div>`;
  };
  return `<section class="wsb"><h3>스킬별 무기 세트</h3><p class="dim">${S.ws.my ? '세트를 고르지 않은 스킬은 공용이에요. 버튼으로 옮기세요.' : '주력은 세트 1, 버프·디버프는 세트 2로 나눴어요. 게임과 다르면 버튼으로 옮기세요.'}</p>${IM && S.ws.im ? wsSrc() : ''}<div class="wcols">${col(1, tag2(1), '주력 공격')}${col(2, tag2(2), '버프·보조')}${col(3, '공용', '상시 유지·자동 발동')}</div></section>`;
}
// 무기는 장비 화면에서 고른다
const wsGl = n =>
    `<div class="wsgl"><span class="lab">낀 무기</span><p>${
      ['Weapon 1', 'Weapon 2']
        .map(id => {
          const f = () => {
            const s = r.E.find(s => s.id === id);
            if (gNone(s)) return '';
            const u = uOf(s);
            return `<b class="q-${rqS(s, u)}">${esc(u ? fulN(u) : s.base ? bn(s.base) : '')}</b>`;
          };
          return n === 2 ? (!WS || gS2e(gS2(id)) ? '' : on2(f)) : f();
        })
        .filter(Boolean)
        .join('<br>') || '<span class="dim">비어 있음</span>'
    }</p>${gyV ? '' : `<button class="btn" data-gwp="${n}">무기 바꾸기</button>`}</div>`,
  gStr = t =>
    `<div class="itab gv-str" role="tablist"><button role="tab" data-gst="gem" aria-selected="${t === 'gem'}">스킬</button><button role="tab" data-gst="ws" aria-selected="${t === 'ws'}">무기 세트</button></div>`;
document.addEventListener('click', e => {
  const b = e.target.closest('[data-gst]');
  if (!b) return;
  S.tab = b.dataset.gst;
  save();
  tabs();
  if (S.tab === 'ws') sets();
  $('t-' + S.tab)
    .querySelector(`[data-gst="${S.tab}"]`)
    ?.focus({ preventScroll: true });
});
function sets() {
  ws1Back();
  const el = $('t-ws'),
    ws = S.ws,
    off = !ws.on && !GM,
    shut = off && !GU.ws && S.tab !== 'ws', // 창이 닫혀 있으면 세트 2 추천을 만들지 않는다
    Z = shut ? null : off ? wsZ() : WS,
    hol = `<ol class="mods"><li>인벤토리 무기 칸의 I, II를 눌러 세트마다 무기를 껴요.</li><li>스킬 창에서 스킬을 고르고 무기 세트 I, II를 위 표대로 체크해요. 하나만 체크하면 스킬을 쓸 때 그 세트로 알아서 바뀌어요.</li><li>공용 패시브를 먼저 찍고, 패시브 창 오른쪽 위에서 세트를 고른 뒤 그 세트 노드를 찍어요.</li><li>세트 포인트는 전문화의 서로 얻고 일반 포인트에서 함께 빠져요.</li></ol>`,
    how = `<details class="how"><summary>게임 적용 방법</summary>${hol}</details>`;
  if (shut) {
    el.innerHTML = '';
    return;
  }
  if (!ws.on && GM) {
    el.innerHTML = `${w3Bar()}<div class="wsoff"><h2>무기 세트 1·2 나누기</h2><p>주력 스킬은 세트 1, 보조 공격은 세트 2로 나눠요. 세트마다 무기와 패시브 최대 24점을 따로 써요. 세트 1은 지금 빌드 그대로라 주력 DPS는 줄지 않아요.</p><button class="btn on" data-wo="1">무기 세트 2 켜기</button></div>${how}`;
    return;
  }
  if (!Z) {
    el.innerHTML = `${w3Bar()}<p>이 빌드에는 세트 2로 쓸 공격 스킬이 없어요.</p><p style="margin-top:12px"><button class="btn" data-wo="0">무기 세트 2 끄기</button></p>`;
    return;
  }
  const O = Z.c.O,
    emw = off || (!GM && !!ws.my && !wsArm(ws)), // 세트 2 무기가 비었는지
    nsk = off || !wsSk(),
    nw = emw && (off || !ws.w),
    d = Z.x && Z.x0 ? Z.x.a.dps / Math.max(1, Z.x0.a.dps) - 1 : 0;
  const rows = [...new Map([r.P.g, Z.c.g, ...r.F.map(z => z.g)].map(g => [g.n, g])).values()],
    sw = [r.P.weapon, Z.c.w];
  const nl = (L, n) => {
    const big = L.map(i => E.N.get(i)).filter(x => x.t === 1);
    return `<div><h4>${tag2(n)} 전용 패시브 <span class="dim">${L.length}점</span></h4>${big.length ? `<ul>${big.map(x => `<li><b>${esc(nm(x))}</b><span>${(x._s || x.s).map(line).join(', ')}</span></li>`).join('')}</ul>` : '<p class="dim">주요 노드 없이 작은 노드만 있어요.</p>'}</div>`;
  };
  el.innerHTML = `${w3Bar()}${IM && !off ? advBox('ws') : ''}<div class="two wst"><div class="wsc s1"><div class="row"><h2 class="gr">${tag2(1)} ${esc(gn(r.P.g))}</h2><b class="wsd">${X ? fm(X.a.dps) : '-'}</b></div><div class="wsf"><div class="wsp" id="ws1p"><span class="lab" id="ws1n">스킬</span><button id="ws1-sk" class="skb" aria-labelledby="ws1n ws1-sk" aria-expanded="false" aria-controls="skp"><span class="gr">${esc(gn(r.P.g))}</span><small style="color:${EC[elOf(r.P.g)]}">${ek(elOf(r.P.g))}</small></button></div><label>무기 종류<select id="ws1-w">${$('wep').innerHTML}</select></label>${wsGl(1)}</div>
  ${X ? `<div class="cry c1"><b>${esc(foeN(S.boss))} 상대 DPS <span class="up">${fm(X.a.dps)}</span></b><span>조건을 다 채우면 ${fm(X.b.dps)}이에요.</span></div>` : ''}</div>
  <div class="wsc s2"><div class="row"><h2 class="gr">${tag2(2)} ${nsk ? '<span class="dim">비어 있음</span>' : Z.sg ? '힘의 부적' : esc(gn(Z.c.g))}</h2><b class="wsd">${off ? '-' : Z.x ? fm(Z.x.a.dps) : Z.ut && !nsk ? '보조' : '-'}</b></div><div class="wsf"><div class="wsp"><span class="lab" id="wsn">스킬</span><button id="ws-sk" class="skb" aria-labelledby="wsn ws-sk" aria-expanded="false" aria-controls="wsp"><span class="gr">${nsk ? '비어 있음' : Z.sg ? '힘의 부적' : esc(gn(Z.c.g))}</span>${nsk ? '' : Z.sg ? '<small class="dim">무기 스킬</small>' : `<small style="color:${EC[elOf(Z.c.g)]}">${ek(elOf(Z.c.g))}</small>`}</button><div id="wsp" hidden><input id="wsq" aria-label="세트 2 스킬 검색" placeholder="스킬·속성 검색" autocomplete="off"><div id="wsl"></div></div></div><label>무기 종류<select id="ws-w">${nw ? '<option value="" selected>비어 있음</option>' : ''}${nw ? wsWs(Z, nsk) : wOpts(Z.c.g, Z.c.W, Z.c.w, Z.r2.P, S.ws.im)}</select></label>${wsGl(2)}</div>${Z.emp && Z.SL.some(z => z.v === '=') ? '<p class="dim">불러온 정보에 세트 2 무기가 비어 있어서 세트 1과 같은 걸로 넣었어요. 게임과 다르면 바꾸세요.</p>' : ''}${emw ? '' : ws2Gap(Z) + ws2Up(Z)}
  ${emw ? `<p class="dim">${off && (ws.im || ws.im0) ? '세트 2를 껐어요. PoB에서 불러온 세트 2를 다시 쓸 수 있어요.' : '세트 2에 낀 무기가 없어요. 스킬과 무기를 고르면 저장돼요.'}</p>${off && (ws.im || ws.im0) ? '<button class="btn" data-wo="1">PoB 세트 2 다시 쓰기</button>' : ''}` : Z.sg ? sgTx() : Z.ut ? cryTx() || `<p class="dim">직접 피해가 목적이 아니라서 DPS 대신 재사용 대기시간, 지속시간, 효과를 봐요.</p>` : Z.B.length && Z.x && Z.x0 ? `<div class="cry"><b>패시브를 나눠서 DPS <span class="up">${spc(d)}</span></b><span>${fm(Z.x0.a.dps)}에서 ${fm(Z.x.a.dps)}이 돼요.</span></div>` : `<p class="dim">${S.ws.my ? '두 세트가 같은 패시브를 써요.' : Z.max ? (IM && S.ws.im ? '세트마다 따로 찍은 패시브가 없어요. 두 세트가 같은 패시브를 써요.' : '두 스킬이 거의 같은 패시브를 써서 나눠도 이득이 없어요. 전부 공용으로 두세요.') : '무기 세트 포인트를 아직 얻지 못한 레벨이에요.'}</p>`}</div></div>
  ${off ? '' : wsCols(rows, sw)}
  ${!off && Z.B.length ? `<section class="wsb"><div class="row"><h3 class="gr">패시브 나누기 <span class="dim">공용 ${nodes.length - Z.A.length}점 + 세트마다 최대 ${Z.max}점</span></h3><button class="btn" data-wt="1">트리에서 보기</button></div><div class="wsq">${nl(Z.A, 1)}${nl(Z.B, 2)}</div></section>` : ''}
  <div class="row">${off ? '' : `<button class="btn" data-wo="0">${GM ? '무기 세트 2 끄기' : '세트 2 비우기'}</button>`}<button class="btn" data-wh="1" aria-expanded="false" aria-controls="wsh">게임 적용 방법</button></div><div id="wsh" class="wsb" hidden>${hol}</div>`;
}
// 함성이 세트 1 주력 스킬에 주는 효과
function cryTx() {
  const C = X && X.S.find(s => s.n === '버프' && s.id === WS.c.g.n && s.L[0]?.k === 'cry');
  if (!C) return '';
  const m = C.L[0],
    g = X.gain(s => s === C),
    f = K.calc({ ...r, cry: { ...r.cry, nodes } }, { boss: S.boss, q: S.q, uni: WU, part }, nodes),
    d = f ? X.a.dps / Math.max(1, f.a.dps) - 1 : 0;
  return `<div class="cry"><b>${esc(gn(WS.c.g))} 덕분에 세트 1 ${esc(gn(r.P.g))} DPS <span class="up">${spc(g[0])}</span></b><span>한 번에 ${m.cnt.toFixed(1).replace('.0', '')}회 강화, 재사용 ${m.cd.toFixed(1)}초, 시전 ${m.cast.toFixed(1)}초. 공격의 ${Math.round(m.up1 * 100)}%가 강화돼요.</span><span>${Math.abs(d) > 0.002 ? `그중 세트 2 전용 패시브가 올려 주는 몫은 ${spc(d)}예요.` : '세트 2 전용 패시브는 이 수치를 거의 바꾸지 않아요.'}</span>${m.by ? '<span>격노로 재사용 대기시간을 건너뛰면 "조건 충족 시" 값에 가까워져요.</span>' : ''}</div>`;
}
// 무기가 빈 세트 2의 무기 종류. 스킬을 안 골랐으면 쓸 수 있는 종류를 모두 보여 준다
const wsWs = (Z, all) => {
  const L = all ? [...Z.c.O.A, ...Z.c.O.B, ...Z.c.O.C] : [Z.c.g],
    W = all ? Object.keys(E.W).filter(w => w !== 'unarmed').map(w => [w, L.find(g => wCan(g, w))]).filter(q => q[1]) : Z.c.W.map(w => [w, Z.c.g]);
  return opts(
    W.flatMap(([w, g]) => {
      const H = E.hands(g, w);
      return H.length ? H.map(h => [`${w}:${h}`, wnH(w, h)]) : [[w, wn(w)]];
    }),
    ''
  );
};
// 직접 고친 세트 2. PoB에서 불러온 세트였으면 스킬과 패시브를 그대로 옮겨 온다
const wsMy = () => {
  const w = S.ws;
  if (!w.on) return { ...WS0(), im0: w.im ? w : w.im0 };
  if (w.my) return { ...w };
  return { ...w, im0: w.im ? w : w.im0, im: 0, my: 1, sk2: w.sk2 || WS?.c.g.n, gw: w.gw || [[...(WS?.A || [])], [...(WS?.B || [])]] };
};
const wsGo = q => {
  const y = $('t-ws').scrollTop,
    w = scrollY;
  save();
  draw1();
  paint();
  $('t-ws').scrollTop = y;
  scrollTo(0, w);
  if (q) $('t-ws').querySelector(q)?.focus({ preventScroll: true });
};
$('t-ws').addEventListener('change', e => {
  const t = e.target,
    ws = S.ws;
  if (t.id === 'ws-w') {
    if (!GM) {
      // 종류를 바꾸면 전에 낀 무기는 못 끼므로 비운다. 패시브는 그대로 둔다
      const [w, du] = wVal(t.value);
      if (!w) return;
      S.ws = { ...wsMy(), w, du, u: WS0().u, r: undefined };
      wsGo('#ws-w');
      return;
    }
    ws.sk2 = WS.c.g.n;
    [ws.w, ws.du] = wVal(t.value);
    ws.u = {};
    ws.im = 0;
    wsGo('#ws-w');
  }
});
$('t-ws').addEventListener('input', e => {
  if (e.target.id === 'wsq') wsList();
});
$('t-ws').addEventListener('keydown', e => {
  if (!e.target.closest('.wsp')) return;
  if (e.key === 'Escape') {
    wsPop(false);
    $('ws-sk').focus();
  }
  if (e.key === 'Enter' && e.target.id === 'wsq') {
    e.preventDefault();
    $('wsl').querySelector('button')?.click();
  }
});
document.addEventListener('pointerdown', e => {
  if ($('wsp') && !$('wsp').hidden && !e.target.closest('.wsp')) wsPop(false);
});
$('t-ws').addEventListener('click', e => {
  const bt = e.target.closest('button'),
    d = bt?.dataset;
  if (!d) return;
  if (bt.id === 'ws-sk') return wsPop($('wsp').hidden);
  if (d.wk) {
    if (!GM && !S.ws.im) {
      const w0 = S.ws.on ? WS.c.w : '',
        em = !S.ws.on || !wsArm(S.ws);
      S.ws = { ...wsMy(), sk2: d.wk };
      wsGo('#ws-sk');
      if (em && S.ws.w && WS && WS.c.w !== S.ws.w) {
        S.ws = { ...S.ws, w: '', du: undefined };
        wsGo('#ws-sk');
      }
      if (!em && WS && WS.c.w !== w0) {
        S.ws = { ...S.ws, w: '', u: WS0().u, r: undefined };
        wsGo('#ws-sk');
        say('이 스킬은 세트 2 무기로 쓸 수 없어서 무기를 비웠어요.');
      }
      return;
    }
    const w = S.ws;
    if (d.wk === '@sig') {
      delete w.skm;
    } else if (d.wk !== WS.c.g.n || WS.sg) {
      if (sgW()) w.skm = 1;
      w.sk2 = d.wk;
      if (!w.im) {
        w.w = '';
        w.u = {};
      }
    }
    wsGo('#ws-sk');
    return;
  }
  if (d.wh) {
    const h = $('wsh');
    h.hidden = !h.hidden;
    bt.setAttribute('aria-expanded', !h.hidden);
    if (!h.hidden) h.scrollIntoView({ block: 'nearest' });
    return;
  }
  if (d.wo) {
    if (!GM && !+d.wo && !S.ws.im) S.ws = { on: 0, im0: S.ws.im0 };
    else if (!GM && +d.wo && S.ws.im0) S.ws = { ...S.ws.im0, on: 1 };
    else S.ws.on = +d.wo;
    wsGo(+d.wo ? '#ws-sk' : '[data-wo]');
  } else if (d.ss) {
    S.ws.set = { ...S.ws.set, [d.sg]: +d.ss };
    wsGo(`[data-sg="${CSS.escape(d.sg)}"][data-ss="${d.ss}"]`);
  } else if (d.wt) {
    S.tab = 'tree';
    tset = 2;
    shown = VN().length;
    save();
    info();
    tabs();
    fit();
  }
});

// ---- 힘의 부적: 세트 2 지팡이로 깔고, 그 위에서 세트 1로 공격한다. 최대 마나의 50%를 쓸 때마다 1단계, 최대 4단계
// 지금 낀 세트 1, 세트 2 주 무기의 옵션. 무기를 바꾸면 무기가 주던 스킬도 같이 바뀐다
const sgLn = () => {
  const s = r.E.find(z => z.id === 'Weapon 1'),
    u = s && uOf(s),
    im = s && imOf(s, u),
    a = im ? im.lines : u ? u.m.map(i => D.S[i][0]) : s ? s.mods.map(m => m[0]) : [],
    v = S.ws.u?.['Weapon 1'],
    x = v && D.U.find(q => q.n === v);
  return [
    a,
    !S.ws.on
      ? []
      : v === undefined
        ? IM.slots['Weapon 1 Swap']?.lines || []
        : v === '='
          ? a
          : v === '@r'
            ? S.ws.r?.['Weapon 1']?.l || []
            : x
              ? x.m.map(i => D.S[i][0])
              : []
  ];
};
const sgW = () => !!(IM && X && r.P.k.spell && sgLn().some(L => L.some(l => /^Grants Skill: .*Sigil of Power/i.test(l)))),
  sgN = () => S.sg ?? IM?.cfg?.sigilOfPowerStages ?? 1,
  sgC = (q, n, L) => K.calc({ ...q, sg: n }, { boss: S.boss, q: S.q, uni: WU, part }, L),
  sgX = n => sgC(r, n, nodes)?.a.dps || 0;
function sgTx() {
  const n = sgN(),
    v = [0, 1, 2, 3, 4].map(sgX),
    o = { boss: S.boss, q: S.q },
    L = [];
  // 다른 공격 주문: 부적 위에서 세트 1로 쓸 때와, 세트 2에서 바로 쓸 때
  for (const z of r.F) {
    const g = z.g;
    if (!E.isMain(g) || inPar(z) || z.px || !K.parts(g).length || !IM.act.get(g.n) || ZZ.split(g, r, WS, S.ws)[1] !== 'sig') continue;
    try {
      const w = { ...S.ws, skm: 1, sk2: g.n, set: {}, best: {} },
        a = ZZ.build(
          { ...r, sg: n },
          nodes,
          {
            ...w,
            sp: Object.fromEntries(Object.entries(S.ws.sp || {}).map(([k, x]) => [k, x === 3 ? 3 : 3 - x])),
            u: { 'Weapon 1': '=', 'Weapon 2': '=' }
          },
          WU,
          o
        ),
        b = ZZ.build({ ...r, sg: n }, nodes, w, WU, o);
      if (a?.x && b?.x) {
        const d = b.x.a.dps / Math.max(1, a.x.a.dps) - 1;
        L.push(
          `<li><b>${esc(gn(g))}</b> ${Math.abs(d) < 0.03 ? '어느 세트 무기로 써도 비슷해요' : d > 0 ? `세트 2 무기로 쓰는 쪽이 DPS ${spc(d)}` : `세트 1 무기로 쓰는 쪽이 DPS ${spc(1 / (1 + d) - 1)}`}</li>`
        );
      }
    } catch (e) {
      console.warn(g.n, e);
    }
  }
  return `<div class="cry"><b>힘의 부적 단계별 ${esc(gn(r.P.g))} DPS</b><div class="seg sgs" role="group" aria-label="힘의 부적 단계">${v.map((x, i) => `<button data-sgs="${i}" class="s2${i === n ? ' on' : ''}" aria-pressed="${i === n}">${i ? `${i}단계` : '안 깖'}<small>${fm(x)}</small></button>`).join('')}</div><span>세트 2로 부적을 깔고 그 위에서 세트 1로 공격해요. 부적 위에서 최대 마나의 50%${r.at3?.mana ? ` (${fm(r.at3.mana / 2)})` : ''}를 쓸 때마다 1단계 올라요.</span>${L.length ? `<ul class="sgl">${L.join('')}</ul><span class="dim">세트마다 켜 둔 정신력 스킬까지 넣은 값이에요.</span>` : ''}</div>`;
}
const sgSet = n => {
  if (IM) HS.push(snap());
  S.sg = n;
  wsGo(`[data-sgs="${n}"]`);
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-sgs]');
  if (b) sgSet(+b.dataset.sgs);
});
document.addEventListener('change', e => {
  if (e.target.id === 'd-sg') sgSet(+e.target.value);
});
