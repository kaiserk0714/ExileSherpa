// ---- 불러온 빌드 점검
let ADV = null,
  HS = [],
  advT = 0;
const RECK = { chk: '분석' },
  tri = (lv, t) =>
    `<svg class="tri t${lv}" viewBox="0 0 20 18" role="img" aria-label="${t || (lv === 2 ? '고쳐야 해요' : '확인해 보세요')}"><path d="M10 1 19 17H1Z"/><path class="bang" d="M10 6.5v5M10 13.4v1.4"/></svg>`;
const ES = () => S.ed || (S.ed = {}),
  EDC = z => T(z[1], z[0]),
  won = n => (S.lang === 'en' ? n : n),
  eul = w => {
    const j = josa(w);
    return j === '이' ? '을' : j === '가' ? '를' : '을(를)';
  };
const recMods = s =>
  s.rec
    ? s.rec.mods
        .filter(m => !RR0.RL.test(m[0]))
        .slice(0, 3)
        .map(EDC)
        .join(', ')
    : '';
// 경고 한 줄: [문제, 바꿀 방향]
const wa = w => {
    const j = josa(w);
    return j === '이' ? '과' : j === '가' ? '와' : '와(과)';
  },
  YN = { abreak: '방어구 파괴', expo: '저항 노출', channel: '집중 유지' },
  yT = y => (y && y.length ? y.map(k => YN[k] || E.COND[k]).join(', ') : ''),
  yMini = y => (yT(y) ? `<br><span class="ysm">시너지: ${yT(y)}</span>` : ''),
  yTag = y => (yT(y) ? ` <span class="tg t2">시너지: ${yT(y)}</span>` : ''),
  spT = (w, s, p, y) =>
    `${w.g > 0.005 ? `DPS ${spc(w.g)}. ` : ''}${yT(y) ? `${gn(r.P.g)} 시너지: ${yT(y)}. ` : ''}${p ? `유저 ${p}%가 써요. ` : ''}${s.T ? `미가공 보조 젬 ${s.T}레벨로 만들어요.` : ''}`;
function advTx(w) {
  const m = w.m,
    k = m[0],
    s = w.t === 'gear' && r.E.find(z => z.id === w.key),
    g = w.g > 0.005 ? ` (DPS ${spc(w.g)})` : '';
  if (k === 'free')
    return [
      `안 찍은 패시브 포인트가 ${m[1]}점 있어요`,
      `레벨 ${S.lv}과 캠페인 보상 기준이에요. 아래 교체 버튼을 누르면 좋은 노드부터 채워요.`
    ];
  if (k === 'sock') return [`비어 있는 주얼 슬롯이 ${m[1]}개 있어요`, '주얼을 끼우세요. 추천 주얼은 장비 탭의 주얼에 있어요.'];
  if (k === 'node') {
    const n = E.N.get(m[1]),
      e = nEff([m[1]], []);
    return [`${nm(n)}: 재배치 추천`, `현재 효과: DPS ${rPc(1 / (1 + e.d) - 1)}, 생존 ${rPc(1 / (1 + e.s) - 1)}`];
  }
  if (k === 'key')
    return [
      `키스톤 ${nm(E.N.get(m[1]))}${eul(nm(E.N.get(m[1])))} 쓰는 유저가 거의 없어요`,
      '노린 조합이 있는 게 아니라면 다시 확인하세요.'
    ];
  if (k === 'empty') return [`${sn(s)} 칸이 비어 있어요`, recMods(s) ? `${recMods(s)}, 저항을 노리세요.` : '장비를 끼우세요.'];
  if (k === 'weak')
    return [
      `${sn(s)}: ${m[1] && WU[s.id] ? gn(WU[s.id]) : '지금 희귀'} 빼고 추천 희귀 끼우기${g}`,
      `노릴 옵션: ${recMods(s)}${m[1] ? '. 고유의 특수 효과 때문에 끼는 거라면 그대로 두세요.' : ''}`
    ];
  if (k === 'gb')
    return [
      '양손 무기와 보조 장비를 같이 들 수 없어요',
      '키스톤 거인의 피가 필요해요. 장갑 나무손가락을 끼거나 패시브에서 거인의 피를 찍으세요.'
    ];
  if (k === 'pool')
    return [`${sn(s)}: ${PLN[m[1]][2]} +${m[2]} 추가 시 생존 ${rPc(m[3])}`, `현재 이 부위의 생존 기여: ${rPc(m[4])}. ${plWhy()}`];
  if (k === 'move') return ['장화에 이동 속도가 없어요', '이동 속도 30% 이상이 붙은 장화로 바꾸세요.'];
  if (k === 'uniq') return [`${sn(s)}: 지금 희귀 빼고 ${gn(m[1])} 끼우기`, `유저 ${m[2]}%가 써요. 장비 탭에서 쓰는 이유를 먼저 보세요.`];
  if (k === 'res')
    return [
      `저항이 모자라요: ${m[1].map(([i, d]) => `${ek(RKEY[i])} ${d}%`).join(', ')}`,
      w.f.length ? `저항 옵션이 적은 ${w.f.map(sn).join(', ')}부터 바꾸거나 룬으로 채우세요.` : '룬과 주얼로 채우세요.'
    ];
  if (k === 'lv') return [`${gn(r.P.g)} 젬이 ${m[1]}레벨이에요`, `지금 캐릭터 레벨이면 ${m[2]}레벨까지 쓸 수 있어요.`];
  if (k === 'few') return [`${gn(r.P.g)} 보조 젬: 빈 소켓에 ${gn(m[2])} 꽂기`, `빈 소켓이 ${m[1]}개 있어요. ${spT(w, m[2], m[3], m[4])}`];
  if (k === 'swap') return [`${gn(r.P.g)} 보조 젬: ${gn(m[1])} 빼고 ${gn(m[2])} 꽂기`, spT(w, m[2], m[4], m[5])];
  if (k === 'miss') return [`유저 ${m[2]}%가 쓰는 ${gn(m[1])}${josa(gn(m[1]))} 없어요`, '스킬 칸이 남으면 넣어 보세요.'];
  if (k === 'left') return [`남은 정신력 ${m[1]}: ${gn(m[3].g)} 켜기`, `정신력 ${m[3].c}을 써요. 이 빌드와 잘 맞아요.`];
  if (k === 'free2')
    return [`세트 2 전용 포인트가 ${m[1]}점 남아요`, '세트 1에만 찍고 세트 2에는 안 찍은 포인트예요. 아래 교체 버튼을 누르면 채워요.'];
  if (k === 'b2') {
    const b = m[1],
      nb = L =>
        L.map(i => E.N.get(i))
          .filter(n => n.t === 1)
          .map(nm)
          .slice(0, 4)
          .join(', '),
      d = nb(b.del),
      a = nb(b.add);
    return [
      WS.ut
        ? `세트 2 패시브를 바꾸면 ${gn(WS.c.g)}에 더 잘 맞아요${b.m1 && b.m1 / b.m0 - 1 > 0.005 ? ` (세트 1 ${gn(r.P.g)} DPS ${spc(b.m1 / b.m0 - 1)})` : ''}`
        : `세트 2 패시브를 바꾸면 ${gn(WS.c.g)} DPS ${spc(b.s1 / Math.max(1, b.s0) - 1)}`,
      `${d ? `제거: ${d}. ` : ''}${a ? `추가: ${a}.` : `작은 노드 ${b.add.length}개를 옮겨요.`}`
    ];
  }
  if (k === 'over') {
    const s0 = r.S,
      q = s0.sets && s0.sets[s0.at - 1];
    return [
      `${s0.sets?.length > 1 ? `${RM(s0.at)} ` : ''}정신력이 ${m[1]} 모자라요 (${m[3]}/${m[2]})`,
      `${q ? `${q.l.map(z => `${gn(z.g)} ${z.c}`).join(' + ')}. ` : ''}게임에서 다 켜진다면 코드에 안 적힌 정신력이 있거나, 세트를 다르게 나눠 켠 거예요.`
    ];
  }
  if (k === 'pop')
    return [
      `유저 ${m[1].pct}%가 쓰는 ${gn(m[1].g)}${josa(gn(m[1].g))} 없어요`,
      m[2] > 0 ? `켜려면 정신력이 ${m[2]} 더 필요해요.` : '지금 정신력으로 켤 수 있어요.'
    ];
  if (k === 'apt') return [`전직 포인트를 ${m[1]}점 덜 썼어요`, '전직 시련을 깨고 남은 포인트를 찍으세요. 순서는 전직 탭에 있어요.'];
  if (k === 'anode') {
    const A = E.AN[S.asc];
    return [
      `${nm(A.get(m[1]))}: 유저 ${m[2]}%만 찍어요`,
      `유저가 많이 찍는 ${nm(A.get(m[3]))}${josa(nm(A.get(m[3]))) === '이' ? '과' : '와'} 비교해 보세요.`
    ];
  }
  return ['', ''];
}
const advOf = t => (ADV ? ADV.W.filter(w => w.t === t || (t === 'gem' && w.t === 'spi')) : []) /* 정신력 경고는 스킬 탭에서 보여 준다 */,
  advKey = (t, k) =>
    advOf(t)
      .filter(w => String(w.key) === String(k))
      .sort((a, b) => b.lv - a.lv)[0],
  ABT = { rr: '추천 장비 적용', gx: '바꾸기', sx: '켜기', b2: '세트 2 패시브 교체', u: '장착해 보기' };
const advBtn = (w, i) =>
  w.key === 'res' && w.m[1].some(z => z[0] < 3)
    ? '<button class="btn" data-rf="1">룬으로 맞추기</button>'
    : w.act
      ? `<button class="btn" data-ax="${i}">${ABT[Object.keys(w.act)[0]]}</button>`
      : '';
const advLi = (w, go) => {
  const [a, b] = advTx(w),
    i = ADV.W.indexOf(w);
  return `<li class="av a${w.lv}">${tri(w.lv)}<div class="gr"><b>${esc(a)}</b><span>${esc(b)}</span></div>${go ? `<button class="lk" data-ag="${i}">보기</button>` : ''}${advBtn(w, i)}</li>`;
};
const advBox = (t, f) => {
  const L = advOf(t)
    .filter(f || (() => 1))
    .sort((a, b) => b.lv - a.lv || b.g - a.g);
  return L.length ? `<ul class="avl">${L.map(w => advLi(w)).join('')}</ul>` : '';
};
const TN2 = { tree: '패시브', gear: '장비', gem: '스킬', spi: '정신력', asc: '전직', ws: '무기 세트' };
const ckK = w => `${w.t}|${Array.isArray(w.key) ? w.key.join() : w.key}|${w.m[0]}`;
function marks() {
  for (const [i, t] of TABS) {
    const b = $('b-' + i);
    if (!b) continue;
    const L = i === 'chk' || GM || gyOn(i) ? [] : advOf(i),
      red = L.filter(w => w.lv === 2).length;
    b.innerHTML =
      t +
      (L.length ? ` ${tri(red ? 2 : 1, `경고 ${red || L.length}개`)}<small class="tc${red ? '' : ' y'}">${red || L.length}</small>` : '');
  }
  $('org').hidden = !IM || GM;
  mgUp();
}
let SYN = { L: [], on: new Set(), near: new Set() };
const SYK = ['stun', 'warcry', 'rage', 'ignite', 'freeze', 'shock', 'bleed', 'poison', 'crit', 'block', 'charge', 'minion'];
// 점검 결과를 빌드 내용별로 남겨 두고, 내용이 하나라도 다르면 새로 계산한다
// ADK: 지난번 방문 때 저장한 결과(아직 풀지 않은 것)
let ADK = new Map();
const ADC = new Map(),
  ADC_MAX = 6,
  adKey = () => {
    const { tab, lang, p0, im0, trx, ...q } = S,
      it = s => [s.id, s.name, s.key, s.base?.[0], s.mods, s.im && [s.im.name, s.im.base, s.im.rar, s.im.lines]];
    return JSON.stringify([
      q,
      nodes,
      r.J,
      r.E.map(it),
      Object.keys(WU).map(i => [i, WU[i]?.n]),
      X && [X.a.dps, X.b.dps],
      WS?.x && [WS.x.a.dps, WS.x.b.dps],
      RSV && RSV[0],
      [...SYN.on],
      [...SYN.near]
    ]);
  };
// 화면에서 쓰지 않는 계산 중간값(x, x0, val)은 빼고 저장한다
const adOut = () =>
  [...ADC].map(([k, v]) => {
    const X = new Map(v.E.flatMap(s => [[s, ['E', s.id]], ...(s.rec ? [[s.rec, ['R', s.id]]] : [])])),
      cut = z => z && Object.fromEntries(Object.entries(z).filter(q => !['x', 'x0', 'val'].includes(q[0]))),
      tr = cut(v.A.tr);
    if (tr) for (const q of ['part', 'rec', 'full']) tr[q] = cut(tr[q]);
    return [k, E.pack({ ...v.A, tr }, X)];
  });
const adIn = z => {
  const s9 = i => r.E.find(s => s.id === i);
  return E.unpack(z, (t, i) => (t === 'E' ? s9(i) : s9(i)?.rec));
};
// 점검을 한 화면(16ms)보다 짧게 잘라 돌려서 그동안에도 버튼이 눌리게 한다. 새 점검이 시작되면 그만둔다
let adRun = 0;
// setTimeout은 되풀이하면 브라우저가 한 번에 4ms씩 더 기다리게 해서 메시지로 쉰다
const adCh = new MessageChannel(),
  adQ = [];
adCh.port1.onmessage = () => adQ.shift()?.();
const adGap = () =>
  new Promise(ok => {
    adQ.push(ok);
    adCh.port2.postMessage(0);
  });
async function adSlice(g, id) {
  for (;;) {
    const t = performance.now();
    do {
      const z = g.next();
      if (z.done) return z.value;
    } while (performance.now() - t < 12);
    await adGap();
    if (id !== adRun) return null;
  }
}
function advise() {
  SYN = AV.themes(r, nodes, WU, S.syn);
  ADV = null;
  adRun++;
  clearTimeout(advT);
  if (!IM) {
    marks();
    chk();
    gems();
    return;
  }
  marks();
  chk();
  const r0 = r,
    id = ++adRun;
  advT = setTimeout(async () => {
    try {
      const k = adKey(),
        old = ADK.get(k),
        hit = ADC.get(k)?.A || (old && adIn(old));
      if (hit) {
        if (SYN.on.size) r.P.boost = [...new Set([...(S.boost || []), ...SYN.on])];
        ADV = hit;
        if (!ADC.has(k)) ADC.set(k, { A: ADV, E: r.E });
      } else {
        const A = await adSlice(AV.checkG(r, nodes, WU, S, RSV, X, isD, WS, SYN), id);
        if (!A) return;
        // 도는 동안 빌드가 바뀌었으면 버리고 새로 점검한다
        if (r !== r0 || adKey() !== k) return advise();
        A.W.push(...plWarn());
        // 바꿔도 나아지지 않는 부위는 문제로 세지 않는다
        A.W = A.W.filter(w => w.m[0] !== 'weak' || anRr(r.E.find(s => s.id === w.key)).length);
        ADV = A;
        ADC.set(k, { A: ADV, E: r.E });
        if (ADC.size > ADC_MAX) ADC.delete(ADC.keys().next().value);
        keepPut('adv', 1, adOut);
      }
    } catch (e) {
      if (id !== adRun) return;
      console.error(e);
      ADV = { W: [], tr: null };
    }
    marks();
    rDraw();
    asc();
    gems();
    gear();
    sets();
    info();
    paint();
  }, 30);
}
const snap = () =>
  JSON.stringify({
    main: S.main,
    weapon: S.weapon,
    ed: S.ed || {},
    uw: S.uw,
    ws: S.ws,
    xu: S.xu || {},
    ak: S.ak || [],
    dk: S.dk || [],
    gs: S.gs || {},
    mg: S.mg || {},
    tb: S.tb || null,
    gq: S.gq || {},
    sg: S.sg ?? null,
    ri: S.ri || {},
    aa: S.aa || null,
    ap: S.ap || {},
    rn: S.rn || {},
    iv: S.iv || {},
    sn: S.sn || {},
    fg: S.fg || {},
    jw: S.jw || {},
    ch: S.ch || {},
    fl: S.fl || null,
    jx: S.jx || [],
    sj: S.sj || null,
    mt: S.mt || {},
    tt: S.tt || {},
    w3: S.w3,
    v3: S.v3,
    so: S.so || null
  });
function redo(f) {
  HS.push(snap());
  if (HS.length > 30) HS.shift();
  f();
  const y = scrollY;
  gen(1);
  scrollTo(0, y);
}
const actRun = a =>
  redo(() => {
    if (a.rr) {
      ES().rr = { ...S.ed.rr, [a.rr]: 1 };
      delete S.uw[a.rr];
    }
    if (a.gx) ES().gx = a.gx;
    if (a.b2) S.ws = { ...S.ws, b2: a.b2, ...(S.ws.gw ? { gw: [S.ws.gw[0], a.b2] } : {}) };
    if (a.sx) {
      S.dk = (S.dk || []).filter(n => n !== a.sx);
      S.ak = [...(S.ak || []).filter(n => n !== a.sx), a.sx];
    }
    if (a.u) {
      S.uw = { ...S.uw, [a.u[0]]: a.u[1] };
    }
  });
function advAct(d) {
  if (d.sy) {
    S.syn = { ...S.syn, [d.sy]: SYN.on.has(d.sy) ? 0 : 1 };
    save();
    advise();
    return;
  }
  if (d.fx) {
    const z = ADV.tr[d.fx];
    redo(() => {
      ES().nx = z.L;
      if (d.fx === 'full') {
        S.ed.rp = 1;
        S.ws = { ...S.ws, ns: 1 };
      }
    });
    say(`패시브를 바꿨어요. 환불 ${z.del.length}점, 새로 ${z.add.length}점.`);
    return;
  }
  if (d.prc !== undefined) {
    if (+d.prc) {
      const z = ADV.tr.rec;
      redo(() => {
        ES().nx = z.L;
        S.ed.rp = 1;
        S.ws = { ...S.ws, ns: 1 };
      });
      say(`패시브만 추천으로 바꿨어요. 환불 ${z.del.length}점, 새로 ${z.add.length}점.`);
    } else {
      redo(() => {
        S.ed = { ...S.ed };
        delete S.ed.nx;
        delete S.ed.rp;
        S.ws = { ...S.ws };
        delete S.ws.ns;
      });
      say('패시브만 내 것으로 돌렸어요.');
    }
    return;
  }
  if (d.un !== undefined) {
    if (+d.un) {
      const q = JSON.parse(HS.pop());
      if (q.main !== S.main || q.weapon !== S.weapon) {
        S.main = q.main;
        S.weapon = q.weapon;
        form();
      }
      S.ed = q.ed;
      S.uw = q.uw;
      S.ws = q.ws;
      S.xu = q.xu;
      S.ak = q.ak;
      S.dk = q.dk;
      S.gs = q.gs;
      S.mg = q.mg || {};
      S.tb = q.tb || null;
      S.gq = q.gq || {};
      S.sg = q.sg;
      S.ri = q.ri;
      S.aa = q.aa;
      S.ap = q.ap;
      S.rn = q.rn;
      S.iv = q.iv;
      S.sn = q.sn;
      S.fg = q.fg;
      S.jw = q.jw;
      S.ch = q.ch;
      S.fl = q.fl;
      S.jx = q.jx;
      S.sj = q.sj;
      S.mt = q.mt;
      S.tt = q.tt;
      S.w3 = q.w3;
      S.v3 = q.v3;
      S.so = q.so;
    } else {
      HS.push(snap());
      {
        const q = S.p0 ? JSON.parse(S.p0) : null;
        if (q?.weapon && (q.weapon !== S.weapon || q.main !== S.main)) {
          S.main = q.main;
          S.weapon = q.weapon;
          form();
        }
      }
      S.ch = {};
      S.ed = {};
      S.ak = [];
      S.dk = [];
      S.gs = {};
      S.mg = {};
      S.tb = S.p0 ? JSON.parse(S.p0).tb || null : null;
      S.gq = {};
      S.sg = null;
      S.aa = null;
      S.ap = {};
      S.rn = {};
      S.iv = {};
      S.sn = {};
      S.fg = {};
      S.jw = {};
      riOff();
      S.uw = {};
      for (const k in IM.slots) if (IM.slots[k].u && !/Swap/.test(k)) S.uw[k] = IM.slots[k].u.n;
      S.ws = { ...S.ws };
      delete S.ws.ns;
      delete S.ws.b2;
    }
    gen(1);
    say(+d.un ? '한 단계 되돌렸어요.' : '처음 불러온 빌드로 돌아왔어요.');
    return;
  }
  if (d.ag !== undefined) {
    const w = ADV.W[+d.ag];
    const tb = w.t === 'spi' ? 'gem' : w.t;
    S.tab = tb;
    if (tb === 'gem') GU.sel = w.t === 'spi' && r.S.use[0] ? r.S.use[0].g.n : '';
    if (w.t === 'gear') {
      gtab = 'all';
      gShut();
      gset = 1;
      gsl = -1;
      const i = r.E.findIndex(s => s.id === w.key);
      gsel = i >= 0 ? i : null;
      gear();
    }
    if (w.t === 'tree') {
      tset = 1;
      shown = nodes.length;
      nf = advOf('tree').some(q => typeof q.key === 'number') ? 4 : 0;
      sel = typeof w.key === 'number' ? w.key : null;
      tip(sel ? E.N.get(sel) : null);
      info();
    }
    if (w.t === 'asc' && typeof w.key === 'number') {
      asel = w.key;
      asc();
    }
    save();
    tabs();
    marks();
    $('b-' + tb).focus();
    if (tb === 'tree' && sel) {
      size();
      pGo(sel, 1);
    }
    if (w.t === 'gear') $('pan')?.scrollIntoView({ block: 'nearest' });
    return;
  }
  if (d.ax !== undefined) {
    actRun(ADV.W[+d.ax].act);
    say('바꿔서 다시 계산했어요. 되돌리기는 최종 분석에 있어요.');
  }
}
document.addEventListener(
  'click',
  e => {
    const b = e.target.closest('[data-prc],[data-fx],[data-un],[data-ag],[data-ax],[data-sy]');
    if (b && !b.disabled) {
      e.stopPropagation();
      const d = b.dataset;
      if (!ADV && (d.fx || d.ag !== undefined || d.ax !== undefined || +d.prc)) return say('빌드를 점검하고 있습니다. 잠시 뒤에 눌러 주세요.');
      if (d.fx === 'part' && ADV?.tr?.part) {
        const c = setCut(ADV.tr.part.L);
        setAsk(c, new Set(), () => {
          advAct(d);
          const w = S.ws;
          setKeep(c);
          if (S.ws !== w) {
            save();
            gen(1);
          }
        });
        return;
      }
      advAct(d);
    }
  },
  true
);
