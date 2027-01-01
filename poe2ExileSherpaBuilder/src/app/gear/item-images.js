// ---- 장비 화면: 왼쪽은 게임과 같은 착용 칸, 오른쪽은 누른 칸의 설명창
let ITM = null,
  itT = 0,
  gk = 'Weapon 1',
  gset = 1,
  gsl = null,
  GD = '',
  gmn = 0,
  gJn = 0,
  gTip = -1,
  guQ = '';
// 동시에 여러 곳에서 불러도 한 번만 받는다(받는 중인 요청을 같이 기다림). 실패하면 다음에 다시 받는다
let ITP = null;
const loadIT = () =>
  (ITP ||= (async () => {
    const q = await fetch(AT + 'items.json');
    if (!q.ok) throw 0;
    ITM = await q.json();
  })().catch(e => {
    ITP = null;
    throw e;
  }));
const GIMG = AT + 'img/Art/2DItems/',
  gSrc = (u, b) => {
    const p = ITM && ((u && ITM.I[u.n]) || ITM.I[b]);
    return p ? GIMG + p + '.webp' : '';
  };
// 그림은 주소만 연결한다. 못 불러오면 저장된 '없음' 응답을 건너뛰어 한 번 더 받고, 그래도 없으면 이름을 대신 보여 준다
const gRe = "if(!this.dataset.re){this.dataset.re=1;this.src+='?re=1';return}";
const gPic = (u, b, nm) => {
  const p = gSrc(u, b);
  return p
    ? `<img src="${esc(p)}" alt="" referrerpolicy="no-referrer" draggable="false" onerror="${gRe}this.parentNode.classList.add('nf');this.remove()"><span class="gv-nm">${esc(nm)}</span>`
    : `<span class="gv-nm on">${esc(nm)}</span>`;
};
// 목록에 쓰는 작은 그림. n: 고유나 베이스의 영어 이름
const gTh = (n, c = 'u', b = '') => {
  const p = gSrc({ n }, b || n);
  return `<span class="gv-th g-${c}">${p ? `<img src="${esc(p)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="${gRe}this.remove()">` : ''}</span>`;
};
const gNone = s => !s || !!(s.im && s.im.rar === 'NONE' && !uOf(s) && !s.cu),
  gW = k => /^Weapon/.test(k),
  gKn = k => {
    const m = k.match(/^(\D+) ?(\d*)$/);
    return (
      {
        'Weapon 1': '주 무기',
        'Weapon 2': T('보조 무기', 'Off-hand'),
        Helmet: '투구',
        'Body Armour': '갑옷',
        Gloves: '장갑',
        Boots: '장화',
        Belt: '허리띠',
        Amulet: '목걸이',
        'Ring 1': T('반지 1', 'Ring 1'),
        'Ring 2': T('반지 2', 'Ring 2'),
        'Ring 3': '반지 3',
        'Tat 1': '투구 룬',
        'Tat 2': '갑옷 룬 1',
        'Tat 3': '갑옷 룬 2',
        'Tat 4': '장갑 룬',
        'Tat 5': '장화 룬',
        'Coin 1': T('동전 1', 'Coin 1'),
        'Coin 2': T('동전 2', 'Coin 2'),
        'Flask 1': '생명력 플라스크',
        'Flask 2': '마나 플라스크',
        Phyl: '성구함 주얼'
      }[k] || (m[1].trim() === 'Charm' ? `호신부 ${m[2]}` : k)
    );
  };
// 전직으로 열리는 칸
const gOpen = () => {
    const o = r.A.order,
      L = [];
    if (o.includes(34785)) L.push(['펼쳐진 손가락', '반지 3칸']);
    if (coOn()) L.push(['프로스페로의 칼날', '동전 2칸']);
    if (ttOn()) L.push(['룬 기혈', '몸에 새기는 룬 5칸']);
    if (w3On()) L.push(['다재다능한 대가', '무기 세트 3']);
    if (o.includes(4891)) L.push(['정교한 인장', '호신부 +1칸']);
    if (o.includes(17788)) L.push(['결정화된 성구함', '고유가 아닌 기본 주얼 1개, 효과 2배']);
    return L;
  },
  phOn = () => r.A.order.includes(17788);

// 플라스크: S.fl[1 생명력, 2 마나] = { u 고유 } 또는 { b 베이스, q 퀄리티, m: [[옵션, 티어, 수치]] }, 0이면 비움
const FLK = {
  FlaskIncreasedChargesAdded: '충전량 #% 증가',
  FlaskIncreasedMaxCharges: '충전 최대치 #% 증가',
  FlaskChargesUsed: '사용 1회당 충전 소모량 #% 감소',
  FlaskChanceRechargeOnKill: '적 처치 시 #%의 확률로 충전 획득',
  FlaskGainChargePerMinute: '1초마다 충전 # 획득',
  FlaskIncreasedRecoverySpeed: '회복 속도 #% 증가',
  FlaskIncreasedRecoveryAmount: '회복량 #% 증가',
  FlaskIncreasedRecoveryOnLowLife: '생명력이 낮을 때 쓰면 회복량 #% 증폭',
  FlaskIncreasedRecoveryOnLowMana: '마나가 낮을 때 쓰면 회복량 #% 증폭',
  FlaskExtraLifeCostsMana: '생명력 회복량 #% 증가, 회복량의 15%만큼 마나 감소',
  FlaskExtraManaCostsLife: '마나 회복량 #% 증가, 회복량의 15%만큼 생명력 감소',
  FlaskPartialInstantRecovery: '회복량의 #% 즉시 회복',
  FlaskFullInstantRecovery: '회복량 50% 감소, 전부 즉시 회복',
  FlaskHealsMinions: '생명력 회복량의 #%를 소환수에게 부여'
};
const flT = k => (k === 1 ? 'Life' : 'Mana'),
  flBs = k =>
    Object.keys(ITM.B)
      .filter(b => ITM.B[b].k === flT(k) && KOI?.B[b])
      .sort((a, b) => ITM.B[b].r[0] - ITM.B[a].r[0]),
  flG = k => ITM.F.map((z, i) => [z, i]).filter(([z]) => !z[3] || z[3] === flT(k)[0]),
  flR = (g, t) => {
    const m = ITM.F[g][4][t][1][0].match(/\((\d+)-(\d+)\)/),
      n = ITM.F[g][4][t][1][0].match(/[\d.]+/);
    return m ? [+m[1], +m[2]] : [n ? +n[0] : 0, 0];
  },
  flLn = ([g, t, v]) => ITM.F[g][4][t][1].map((l, i) => (i ? l : l.replace(/\(\d+-\d+\)|[\d.]+/, v))),
  flKo = m => T((FLK[ITM.F[m[0]][2]] || '').replace('#', m[2]), flLn(m).join(', '));
const flU = n => D.U.find(u => u.n === n && !u.alt && /Flask/.test(ITM?.B[u.b]?.k ? 'Flask' : '')),
  flMt = l => {
    const k = tkey(l);
    for (let g = 0; g < ITM.F.length; g++)
      if (tkey(ITM.F[g][4][0][1][0]) === k) {
        const v = Math.abs(numsOf(l)[0] || 0),
          t = ITM.F[g][4].findIndex((z, i) => {
            const [a, b] = flR(g, i);
            return b ? v >= a && v <= b : v === a;
          });
        return [g, Math.max(0, t), v];
      }
    return null;
  };
function flIm(k) {
  const q = IM?.slots?.['Flask ' + k];
  if (!q || !ITM) return null;
  const u = q.u || (q.uq && D.U.find(u => u.n === q.name));
  if (!u && !ITM.B[q.base]) return null;
  return { im: q, ...(u ? { u: u.n } : { b: q.base, q: q.qual || 0, m: q.lines.map(flMt).filter(Boolean), ...(q.cor ? { c: 1 } : {}) }) };
}
const flAt = k => {
    const c = S.fl?.[k];
    if (c === 0) return null;
    if (c) return c;
    const i = flIm(k);
    if (i || GM || !ITM) return i;
    const b = flBs(k).find(b => ITM.B[b].r[0] <= S.lv);
    return b ? { b, q: 0, m: [], rec: 1 } : null;
  },
  flUn = c => (c.u ? D.U.find(u => u.n === c.u && !u.alt) || D.U.find(u => u.n === c.u) : null);
function flCal(c) {
  const B = ITM.B[c.u ? flUn(c)?.b : c.b];
  if (!B) return null;
  const g = n => {
      const m = (c.m || []).find(z => ITM.F[z[0]][2] === n);
      return m ? m[2] : 0;
    },
    L = c.u ? (c.im ? c.im.lines : flUn(c).m.map(i => midl(D.S[i][0]))) : [],
    lu = re =>
      L.reduce((a, l) => {
        const m = l.match(re);
        return m ? a + (/reduced|less/.test(l) ? -1 : 1) * +m[1] : a;
      }, 0),
    f = B.f,
    am = Math.round(
      (f[0] || f[1]) *
        (1 + (c.q || c.im?.qual || 0) / 100) *
        (1 +
          ((g('FlaskFullInstantRecovery') || (c.m || []).some(z => ITM.F[z[0]][2] === 'FlaskFullInstantRecovery') ? -50 : 0) +
            g('FlaskIncreasedRecoveryAmount') +
            g('FlaskExtraLifeCostsMana') +
            g('FlaskExtraManaCostsLife') +
            lu(/^([\d.]+)% (?:increased|reduced) Amount Recovered$/)) /
            100)
    ),
    inst = (c.m || []).some(z => ITM.F[z[0]][2] === 'FlaskFullInstantRecovery');
  return {
    am,
    d: inst
      ? 0
      : Math.round((f[2] / (1 + (g('FlaskIncreasedRecoverySpeed') + lu(/^([\d.]+)% (?:increased|reduced) Recovery rate$/)) / 100)) * 10) /
        10,
    us: Math.floor(f[3] * (1 - (g('FlaskChargesUsed') - lu(/^([\d.]+)% increased Charges per use$/)) / 100)),
    mx: Math.floor(f[4] * (1 + g('FlaskIncreasedMaxCharges') / 100)),
    b: f
  };
}
const flRq = c => (c.u ? flUn(c)?.l || 1 : Math.max(ITM.B[c.b]?.r[0] || 1, ...(c.m || []).map(([g, t]) => chRq(ITM.F[g][4][t][0])))),
  flNm = c => (c.u ? (flUn(c) ? fulN(flUn(c)) : c.u) : T(KOI?.B[c.b]?.[0], c.b));
const flRaw = c =>
  c.im
    ? c.im.raw.trim()
    : c.u
      ? 'Rarity: UNIQUE\n' + flUn(c).raw
      : (() => {
          const P = c.m.find(z => ITM.F[z[0]][0] === 'P'),
            Q = c.m.find(z => ITM.F[z[0]][0] === 'S'),
            af = z => ITM.F[z[0]][4][z[1]][2];
          return `Rarity: ${c.m.length ? 'MAGIC' : 'NORMAL'}\n${P ? af(P) + ' ' : ''}${c.b}${Q ? ' ' + af(Q) : ''}\nQuality: ${c.q || 0}\nLevelReq: ${flRq(c)}\nImplicits: 0${c.m.map(m => '\n' + flLn(m).join('\n')).join('')}${c.c ? '\nCorrupted' : ''}`;
        })();
const flPob = () => {
    const o = {};
    if (ITM)
      for (const k of [1, 2])
        if (S.fl?.[k] !== undefined) {
          const c = flAt(k);
          o['Flask ' + k] = c ? flRaw(c) : '';
        }
    return o;
  },
  flPut = (k, c) => {
    GD = '';
    chGo(() => {
      S.fl = { ...S.fl, [k]: c };
    });
  },
  flTop = (g, lv) => {
    let t = 0;
    ITM.F[g][4].forEach((z, i) => {
      if (chRq(z[0]) <= lv) t = i;
    });
    return t;
  };
