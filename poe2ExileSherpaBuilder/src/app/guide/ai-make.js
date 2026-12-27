// ---- 새 가이드 작성-AI: 직업, 전직을 고르면 프롬프트를 만들어 주고, AI가 쓴 답을 읽어 9구간 가이드를 통째로 만든다
const amD = document.createElement('dialog');
amD.id = 'amd';
amD.className = 'dl';
amD.setAttribute('aria-labelledby', 'amh');
document.body.append(amD);
let amC = 'Witch',
  amA = '',
  amM = '',
  amPw = 0,
  amB = 0;
const amMx = [3, 3, 3, 3, 3, 3, 4, 4, 5],
  amW = g => E.weaponsFor(g, amC, amA),
  amMain = () => D.G0.filter(g => E.isMain(g) && !(g.sp > 0) && K.parts(g).length && amW(g).length),
  amIx = () => D.C.findIndex(c => c.n === amC);
// 전직마다 추천하는 주력 스킬 3가지. 공개된 1.0 빌드 순위에 나오는 것을 먼저 넣고, 모자라면 그 전직의 무기와 속성에 맞는 것으로 채웠다 (2026-12-25)
const AMR = {
  Deadeye: 'Ice Shot|Lightning Arrow|Tornado Shot',
  Pathfinder: 'Gas Arrow|Poisonburst Arrow|Toxic Growth',
  Amazon: 'Lightning Spear|Explosive Spear|Twister',
  'Spirit Walker': 'Lightning Spear|Twister|Primal Strikes',
  Ritualist: 'Lightning Spear|Whirling Slash|Explosive Spear',
  Titan: 'Sunder|Earthshatter|Boneshatter',
  Warbringer: 'Shield Wall|Earthquake|Boneshatter',
  'Smith of Kitava': 'Shield Wall|Molten Blast|Forge Hammer',
  'Master at Arms': 'Cyclone|Eviscerate|Worldcutter',
  Knight: 'Eviscerate|Perforate|Shield Wall',
  Tactician: 'Permafrost Bolts|Fragmentation Rounds|Stormblast Bolts',
  Witchhunter: 'Permafrost Bolts|Explosive Grenade|Gas Grenade',
  'Gemling Legionnaire': 'Oil Grenade|Incendiary Shot|Explosive Grenade',
  Oracle: 'Thrashing Vines|Entangle|Volcano',
  Shaman: 'Volcano|Rampage|Furious Slam',
  Infernalist: 'Essence Drain|Raise Zombie|Fireball',
  'Blood Mage': 'Bonestorm|Essence Drain|Comet',
  Lich: 'Essence Drain|Bonestorm|Hexblast',
  'Abyssal Lich': 'Essence Drain|Thrashing Vines|Bonestorm',
  Stormweaver: 'Spark|Comet|Arc',
  Chronomancer: 'Comet|Snap|Spark',
  'Disciple of Varashta': 'Thrashing Vines|Spark|Comet',
  Assassin: 'Viper Strike|Blade of Night|Ethereal Knives',
  Infiltrator: 'Concussive Trap|Cluster Trap|Poison Trap',
  'Martial Artist': 'Falling Thunder|Storm Wave|Tempest Flurry',
  Invoker: 'Ice Strike|Tempest Flurry|Falling Thunder',
  'Acolyte of Chayula': 'Poisonburst Arrow|Null Trap|Ice Strike'
};
const amRc = () => {
  const M = amMain();
  return (AMR[amA] || '')
    .split('|')
    .map(n => M.find(g => g.n === n))
    .filter(Boolean);
};
// 시작점에서 노드까지의 거리
function amDs(s) {
  const o = new Map([[s, 0]]),
    q = [s];
  while (q.length) {
    const u = q.shift();
    for (const v of E.N.get(u)?.a || []) {
      const n = E.N.get(v);
      if (!n || o.has(v) || n.t === 5 || (n.t === 2 && 0)) continue;
      o.set(v, o.get(u) + 1);
      if (n.t !== 2) q.push(v);
    }
  }
  return o;
}
// 직업마다 이름과 효과가 바뀌는 노드가 있다
const amNd = n => {
    const w = n.e?.w && (n.e.w[amC] || n.e.w[amA]);
    return w ? { n: w[0], k: w[2] || n.k, s: w[1] } : { n: n.n, k: n.k, s: n.s };
  },
  amNm = n => {
    const w = amNd(n);
    return T(w.k, w.n);
  };
// 고른 스킬과 상관없는 노드는 프롬프트에서 뺀다: 다른 속성, 못 쓰는 무기, 소환수
const AMX = [
    ['Fire', /fire|ignit|burn|flammab/i],
    ['Cold', /\bcold|freez|frozen|chill|\bice\b/i],
    ['Lightning', /lightning|shock|electrocut/i],
    ['Chaos', /chaos|wither|poison|decay/i],
    ['Physical', /physical|bleed|armour break|broken armour|break(s|ing)? .*armour|impal/i]
  ],
  AMW = [
    ['sceptre', /sceptre/i],
    ['staff', /\bsta(ff|ves)/i],
    ['mace', /\bmaces?\b|slam/i],
    ['quarterstaff', /quarterstaff|quarterstaves/i],
    ['bow', /\bbows?\b|quiver/i],
    ['spear', /spear/i],
    ['sword', /sword/i],
    ['dagger', /dagger/i],
    ['talisman', /talisman|shapeshift/i],
    ['crossbow', /crossbow|grenade|\bbolts?\b|reload/i],
    ['trap', /\btraps?\b/i],
    [
      'x',
      /\baxes?\b|\bflails?\b|\bclaws?\b|companion|warcr(y|ies)|\bthorns\b|parr(y|ied)|\bblock|raised|heavy stun|ballista|dodge roll|knock|\bpin/i
    ]
  ];
function amOk(n, wp, mg) {
  const t = amNd(n)
    .s.map(i => D.S[i]?.[0] || '')
    .join(' ; ');
  if (n.t === 2) return 1;
  if (
    AMW.some(
      ([w, x]) =>
        x.test(t.replace(/quarterstaff|crossbow/gi, m => (wp.some(q => m.toLowerCase() === q) ? '' : m))) && !wp.some(q => q.startsWith(w))
    )
  )
    return 0;
  if (!mg) return 1;
  const el = AMX.filter(z => z[1].test(t.replace(/(fire|cold|lightning|chaos) resistance/gi, ''))),
    h = k => mg.st.includes(k) || new RegExp(k).test(mg.g);
  if (el.length && !el.some(z => h(z[0]))) return 0;
  if (/minion/i.test(t) && !/spell|chaos|^[^;]*damage/i.test(t.replace(/[^;]*minion[^;]*/gi, '')) && !mg.st.some(k => /Minion/.test(k)))
    return 0;
  const at = mg.st.includes('Attack');
  if (
    at
      ? /spell|cast speed/i.test(t) && !/attack|skill speed/i.test(t)
      : /attack|accuracy|melee|weapon/i.test(t) && !/spell|cast|skill speed/i.test(t)
  )
    return 0;
  return 1;
}
const amSc = (n, mg) => {
  const t = amNd(n)
    .s.map(i => D.S[i]?.[0] || '')
    .join(' ; ');
  return (
    (mg && AMX.some(z => z[1].test(t) && mg.st.includes(z[0])) ? 3 : 0) +
    (/damage|skill speed|cast speed|attack speed|level of/i.test(t) ? 1.6 : 0) +
    (/level of all/i.test(t) ? 2 : 0) +
    (/maximum (life|energy shield)|energy shield|life regen|regenerate|evasion|\barmour\b/i.test(t) ? 1 : 0) +
    (/mana (regen|cost)/i.test(t) ? 0.5 : 0) -
    (/recently|if you|while |when |invocation|meta skill|trigger|remnant|sealed|archon|infusion|puppet|command/i.test(t) ? 1.6 : 0) +
    (n.t === 2 ? 0.4 : 0)
  );
};
function amPr() {
  const by = (L, lv, f) => {
    const m = new Map();
    for (const x of L) {
      const l = lv(x);
      if (!m.has(l)) m.set(l, []);
      m.get(l).push(f(x));
    }
    return [...m]
      .sort((a, b) => a[0] - b[0])
      .map(([l, z]) => `${l}레벨부터: ${z.join(', ')}`)
      .join('\n');
  };
  const ef = n => {
      const z = amNd(n).s.map(st).join(' / ');
      return z.length > 62 ? z.slice(0, 60) + '…' : z;
    },
    M = new Set(amMain()),
    A = D.G0.filter(g => !(g.sp > 0)),
    P = D.G0.filter(g => g.sp > 0),
    Z = D.P.filter(s => !s.L && !s.u),
    mg = gyGem(amM),
    an = E.AN[amA],
    s0 = [...an.values()].find(n => n.t === 5).id;
  const dA = new Map([[s0, []]]);
  {
    const q = [s0];
    while (q.length) {
      const u = q.shift();
      for (const v of an.get(u).a)
        if (an.has(v) && !dA.has(v)) {
          dA.set(v, [...dA.get(u), v]);
          q.push(v);
        }
    }
  }
  const asc = [...an.values()]
    .filter(n => (n.t === 1 || n.t === 2) && dA.has(n.id))
    .map(n => {
      const w = dA.get(n.id),
        pre = w
          .slice(0, -1)
          .map(i => an.get(i))
          .filter(q => q.t === 1 || q.t === 2);
      return `${nm(n)}: ${w.filter(i => !an.get(i).e?.f).length}점${pre.length ? `, 먼저 ${pre.map(nm).join(', ')}` : ''}. ${ef(n)}`;
    })
    .join('\n');
  const wp = mg ? amW(mg) : [...new Set(amMain().flatMap(amW))],
    ds = amDs(plStart(amIx())),
    pas = [...E.N.values()]
      .filter(n => (n.t === 1 || n.t === 2) && ds.get(n.id) <= 26 && amOk(n, wp, mg))
      .map(n => [n, amSc(n, mg) - ds.get(n.id) * 0.12])
      .sort((a, b) => b[1] - a[1])
      .slice(0, 100)
      .map(z => z[0])
      .sort((a, b) => ds.get(a.id) - ds.get(b.id))
      .map(n => `${amNm(n)}${n.t === 2 ? '(핵심)' : ''} ${ds.get(n.id)}: ${ef(n)}`)
      .join('\n');
  const S1 = gyS1(amC);
  return `너는 패스 오브 엑자일 2 레벨링 가이드 작가야. 아래 빌드의 1~100레벨 가이드를 Exile Sherpa 사이트가 읽을 수 있는 모양 그대로 써 줘.

직업: ${cn(amC)}
전직: ${cn(amA)}
주력 스킬: ${mg ? gn(mg) : ''}
방향: 처음 하는 사람도 따라 할 수 있게, 비싼 고유 없이

[먼저 할 일]
- 웹 검색을 할 수 있으면 최신 패치의 이 빌드 자료를 찾아 읽고 시작해. 지난 패치 자료는 쓰지 말고, 글은 베끼지 말고 네 말로 써.
- 확실하지 않은 수치나 효과는 지어내지 말고 빼.

[지킬 것]
- 구간은 9개로 고정: 1구간 1~5, 2구간 6~13, 3구간 14~21, 4구간 22~30, 5구간 31~40, 6구간 41~51, 7구간 52~64, 8구간 65~89, 9구간 90~100레벨. 각 구간의 끝 레벨까지 열리는 것만 써.
- 주력 스킬은 ${mg ? gn(mg) : ''}. 1구간 말고는 다른 스킬로 바꾸지 마.
- 스킬, 보조 젬, 전직, 패시브 이름은 맨 아래 목록에 있는 것만 글자 그대로 써. 목록에 없는 이름은 쓰지 마.
- 보조 젬은 그 스킬에 실제로 끼울 수 있는 것만. 스킬 하나에 1~6구간은 3개까지, 7~8구간은 4개까지, 9구간은 5개까지.
- 1구간 주력은 시작할 때 받는 ${S1 ? gn(S1) : '스킬'}. ${mg ? gn(mg) : ''} 스킬은 열리는 구간부터 주력으로 써.
- 정신력 스킬은 점유 정신력의 합이 2~3구간 30, 4~6구간 60, 7구간부터 100을 넘지 않게.
- 전직 점수는 누적으로 4~5구간 2점, 6구간 4점, 7구간 6점, 8구간부터 8점. 노드는 새로 찍는 구간에만 적어.
- 패시브 점수는 누적으로 구간 순서대로 4, 16, 26, 37, 49, 66, 85, 112, 123점. 목록의 숫자는 시작점에서 그 노드까지 드는 점수야. 가까운 노드끼리 이어서 찍고, 새로 찍는 주요 노드만 순서대로 적어. 사이의 작은 노드는 사이트가 자동으로 이어 줘.
- 장비는 옵션 수치를 쓰지 말고, 무엇을 먼저 챙기는지만 글로 써.
- 글은 짧고 쉬운 존댓말로. 글 안에 나오는 스킬, 노드 이름은 [ ] 안에 써.
- 아래 모양을 정확히 지켜. 한 항목은 한 줄에 쓰고, 칸은 | 로 나눠. 표, 굵은 글씨, 링크, 앞뒤 인사말은 쓰지 마.

[답 모양]
제목: (가이드 제목)
무기: (${wp.map(wn).join(', ')} 중 하나)
패시브 전체: (어느 방향으로 왜 찍는지 두 문장)

■ 1구간
설명: (이 구간의 목표와 주의할 점, 한두 문장)
주력: 스킬 이름 | 보조 젬, 보조 젬 | 채용 이유 | 운용 방법
스킬: 스킬 이름 | 보조 젬, 보조 젬 | 채용 이유 | 운용 방법
정신력: 스킬 이름 | 보조 젬 | 채용 이유 | 운용 방법
전직: 노드 이름 | 찍는 이유
패시브: 노드 이름, 노드 이름, 노드 이름
노드: 노드 이름 | 찍는 이유
장비: (이 구간에서 무엇부터 바꾸고 무엇을 챙길지)
부위: 무기 | (챙길 옵션과 이유)

(9구간까지 똑같이 반복. 스킬, 정신력, 전직, 노드, 부위 줄은 필요한 만큼 여러 줄 쓰고, 없으면 빼. 주력과 스킬, 정신력은 앞 구간과 같아도 매 구간 다시 적어. 다른 스킬을 안에 넣는 정신력 스킬은 "신성 모독(절망)"처럼 괄호에 적어. 노드 코멘트는 중요한 노드만. 부위는 무기, 보조 무기, 투구, 갑옷, 장갑, 장화, 목걸이, 반지, 허리띠 중에서)

■ 소개글
(어떤 빌드이고 누구에게 맞는지 두세 문장)
▶ 1~30레벨
(할 일 한두 문장)
▶ 31~64레벨
(할 일 한두 문장)
▶ 65레벨부터
(할 일 한두 문장)
■ 중요 포인트
▶ 스킬
- (세 줄 이하)
▶ 전직
- (세 줄 이하)
▶ 패시브
- (세 줄 이하)
▶ 장비
- (세 줄 이하)
■ 장점
- (다섯 줄 이하)
■ 단점
- (다섯 줄 이하)
■ 시작 전 준비
- (다섯 줄 이하)

[목록: 스킬. * 표시가 있는 것만 주력으로 쓸 수 있어. 이름에 *는 붙이지 마]
${by(A, gemLv, g => (M.has(g) ? '*' : '') + gn(g))}

[목록: 정신력 스킬(점유 정신력)]
${by(P, gemLv, g => `${gn(g)}(${g.sp})`)}

[목록: 보조 젬${mg ? `. + 표시는 ${gn(mg)}에 끼울 수 있는 것. 이름에 +는 붙이지 마` : ''}]
${by(Z, gsLv, s => (mg && E.fits(mg, s) ? '+' : '') + gn(s))}

[목록: ${cn(amA)} 전직 노드와 드는 점수]
${asc}

[목록: 패시브 주요 노드와 시작점에서 드는 점수]
${pas}
`;
}

// ---- 읽기
const amNz = s =>
  jamo(
    String(s || '')
      .replace(/[[\]"“”‘’*_`+]/g, '')
      .replace(/Ⅰ/g, 'I')
      .replace(/Ⅱ/g, 'II')
      .replace(/Ⅲ/g, 'III')
      .replace(/\s1$/, ' I')
      .replace(/\s2$/, ' II')
      .replace(/\s3$/, ' III')
      .trim()
  );
const amEd = (a, b) => {
  if (Math.abs(a.length - b.length) > 2) return 9;
  let p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const q = [i];
    for (let j = 1; j <= b.length; j++) q[j] = Math.min(q[j - 1] + 1, p[j] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    p = q;
  }
  return p[b.length];
};
function amFd(L, s) {
  const k = amNz(s);
  if (!k) return null;
  const h = L.find(z => z[1] === k || z[2] === k);
  if (h) return h[0];
  if (k.length < 9) return null;
  const mx = k.length > 15 ? 2 : 1;
  const C = L.map(z => [z[0], Math.min(amEd(z[1], k), amEd(z[2], k))])
    .filter(z => z[1] <= mx)
    .sort((a, b) => a[1] - b[1]);
  return C.length && (C.length < 2 || C[0][1] < C[1][1]) ? C[0][0] : null;
}
const amKw = [
  ['title', '제목|title'],
  ['wp', '무기|weapon'],
  ['tree', '패시브 전체|passive overview'],
  ['d', '설명|구간 설명|summary'],
  ['m', '주력|주력 스킬|main'],
  ['k', '스킬|보조 스킬|skill'],
  ['p', '정신력|정신력 스킬|spirit'],
  ['a', '전직|ascendancy'],
  ['t', '패시브|passives?'],
  ['n', '노드|node'],
  ['g', '장비|gear'],
  ['s', '부위|slot']
].map(([k, v]) => [k, new RegExp(`^(?:${v})\\s*[:：]\\s*(.*)$`, 'i')]);
function amRead(t) {
  const o = { sg: Array.from({ length: 9 }, () => ({ k: [], p: [], a: [], t: [], n: [], s: [] })), tail: '' };
  let c = -1,
    last = null;
  const L = t.replace(/\r/g, '').split('\n'),
    it = L.findIndex(l => /^[^\p{L}\d]*(소개글|introduction)\W*$/iu.test(l));
  if (it >= 0) o.tail = L.slice(it).join('\n');
  for (const l0 of it >= 0 ? L.slice(0, it) : L) {
    const l = l0
      .replace(/\*\*|__|`/g, '')
      .replace(/^[\s#■▶►➤•*·-]+/, '')
      .trim();
    if (!l) {
      last = null;
      continue;
    }
    const h = l.match(/^(\d)\s*구간(?!\s*(?:부터|까지|에|은|는|의))/) || l.match(/^range\s*(\d)/i);
    if (h && l.length < 40) {
      c = +h[1] - 1;
      last = null;
      continue;
    }
    const q = amKw.map(([k, x]) => [k, l.match(x)]).find(z => z[1]);
    if (!q) {
      if (last) last(l);
      continue;
    }
    const [k, m] = q,
      v = m[1].trim(),
      F = v.split(/\s*[|｜]\s*/);
    last = null;
    if (k === 'title' || k === 'tree' || (k === 'wp' && c < 0)) {
      o[k] = v;
      if (k === 'tree') last = x => (o.tree += '\n' + x);
      continue;
    }
    const s = o.sg[c];
    if (!s) continue;
    const no = /^(없음|없어요|none|-)?$/i.test(v);
    if (no) continue;
    if (k === 'd' || k === 'g') {
      s[k] = v;
      last = x => (s[k] += '\n' + x);
    } else if (k === 't') s.t.push(...v.split(/\s*(?:,|→|->|、)\s*/));
    else if (k === 'm') {
      s.m = F;
      last = x => (F[F.length - 1] += '\n' + x);
    } else if (s[k]) {
      s[k].push(F);
      if (F.length > 1) last = x => (F[F.length - 1] += '\n' + x);
    }
  }
  return o;
}
// 글 속의 [이름]을 아이콘으로 바꾼다
function amTx(t, M) {
  return String(t || '')
    .replace(/\[([^\][\n]{1,60})\]/g, (_, n) => M.get(amNz(n)) || n)
    .replace(/^\(|\)$/g, '')
    .trim()
    .slice(0, 2000);
}
const amSl = [
  ['Weapon 1', /^(주\s*)?무기|^weapon/i],
  ['Weapon 2', /보조|방패|집중구|화살통|off|shield|focus|quiver/i],
  ['Helmet', /투구|helm/i],
  ['Body Armour', /갑옷|body/i],
  ['Gloves', /장갑|glove/i],
  ['Boots', /장화|신발|boot/i],
  ['Amulet', /목걸이|amulet/i],
  ['Ring 1', /반지|ring/i],
  ['Belt', /허리띠|벨트|belt/i]
];

// ---- 만들기
async function amMake(o, say9) {
  const bad = [],
    miss = (i, s) => {
      const k = `${i + 1}구간: ${s}`;
      if (!bad.includes(k)) bad.push(k);
    },
    ci = amIx(),
    an = E.AN[amA],
    as0 = [...an.values()].find(n => n.t === 5).id,
    start = plStart(ci),
    ds = amDs(start),
    NX = (L, f = x => x) => L.map(x => [f(x), amNz(x.t !== undefined && x.a ? nm(x) : gn(x)), amNz(x._n || x.n)]);
  const G = NX(D.G0),
    P = NX(D.P.filter(s => !s.L && !s.u)),
    N = [...E.N.values()]
      .filter(n => (n.t === 1 || n.t === 2) && ds.has(n.id))
      .sort((a, b) => ds.get(a.id) - ds.get(b.id))
      .map(n => [n, amNz(amNm(n)), amNz(amNd(n).n)]),
    A = NX([...an.values()].filter(n => n.t === 1 || n.t === 2)),
    M = new Map();
  for (const [L, k, f] of [
    [NX(D.U.filter(u => !u.alt)), 'u', x => x.n],
    [N, 'p', x => x.id],
    [A, 'a', x => x.id],
    [P, 's', x => x.n],
    [G, 'g', x => x.n]
  ])
    for (const [x, a, b] of [...L].reverse()) {
      const v = `{{${k}:${f(x)}}}`;
      if (b) M.set(b, v);
      if (a) M.set(a, v);
    }
  const W = Object.keys(E.W).find(w => o.wp && amNz(o.wp).startsWith(amNz(wn(w)))),
    tx = t => amTx(t, M),
    nms = s =>
      String(s || '')
        .replace(/\([^)]*\)/g, '')
        .split(/\s*[,、]\s*/)
        .map(x => x.trim())
        .filter(x => x && !/^(없음|none|-)$/i.test(x));
  await gyAct.new();
  const g = gyG();
  if (!g.nw) throw new Error('full');
  g.n = String(o.title || '')
    .replace(/[[\]*]/g, '')
    .trim()
    .slice(0, 80);
  g.c = amC;
  g.a = amA;
  g.m = '';
  g.nw = 0;
  gyE = gyV = gyQ = 0;
  for (const s of g.sg.slice(1)) s.np = 1;
  S.tab = 'gem';
  let pv = null;
  const aP = [];
  const Ns = [],
    nC = {};
  const spl = (i, q, T9) => {
    // [스킬, 보조 젬...]
    const inn = String(q[0]).match(/\(([^)]*)\)/),
      x = amFd(G, String(q[0]).replace(/\([^)]*\)/g, ''));
    if (!x) {
      miss(i, `${q[0]} (없는 스킬 이름)`);
      return null;
    }
    if (gemLv(x) > T9) {
      miss(i, `${gn(x)} (${gemLv(x)}레벨부터)`);
      return null;
    }
    if (x.w && !amW(x).length) {
      miss(i, `${gn(x)} (무기가 안 맞음)`);
      return null;
    }
    const F = new Set(),
      U = [];
    for (const n of nms(q[1])) {
      const s = amFd(P, n);
      if (!s) {
        miss(i, `${n} (없는 보조 젬 이름)`);
        continue;
      }
      if (gsLv(s) > T9) {
        miss(i, `${gn(s)} (${gsLv(s)}레벨부터)`);
        continue;
      }
      if (!E.fits(x, s)) {
        miss(i, `${gn(x)}에 ${gn(s)} (끼울 수 없음)`);
        continue;
      }
      const f = s.f || s.n;
      if (F.has(f) || U.length >= amMx[i]) continue;
      F.add(f);
      U.push(s.n);
    }
    const K9 =
      inn && isMeta(x)
        ? nms(inn[1])
            .map(n => amFd(G, n))
            .filter(y => y && mtOk(x, y) && gemLv(y) <= T9)
            .map(y => y.n)
        : [];
    return { x, U, K9, why: tx(q[2]), how: tx(q[3]) };
  };
  for (let i = 0; i < 9; i++) {
    say9(`${i + 1}구간 스킬과 전직 넣는 중`);
    gyQ = i;
    const s = g.sg[i],
      q = o.sg[i],
      T9 = s.t,
      cm = {};
    await gyOpenSeg();
    gyE = 0;
    let m = q.m ? spl(i, q.m, T9) : null;
    if (m && !(E.isMain(m.x) && !(m.x.sp > 0) && amW(m.x).length)) {
      miss(i, `${gn(m.x)} (주력으로 못 씀)`);
      m = null;
    }
    if (!m) m = pv?.m || { x: gyS1(amC) || amMain().find(x => gemLv(x) <= T9), U: [], K9: [] };
    let R = [...q.k, ...q.p].map(z => spl(i, z, T9)).filter(z => z && z.x !== m.x);
    R = R.filter((z, j) => R.findIndex(y => y.x === z.x) === j);
    if (!q.k.length && !q.p.length && !q.m && pv) R = pv.R;
    pv = { m, R };
    const wl = amW(m.x);
    S.main = D.G.indexOf(m.x);
    S.weapon = wl.includes(W) ? W : wl.includes(S.weapon) ? S.weapon : wl[0];
    delete S.nm;
    S.gm = [...m.U];
    S.only = R.map(z => z.x.n);
    S.tb = null;
    S.ak = [];
    S.dk = [];
    S.gs = Object.fromEntries(R.map(z => [z.x.n, [...z.U]]));
    {
      const K0 = R.filter(z => z.K9.length).map(z => [z.x.n, z.K9]);
      if (K0.length) S.mg = Object.fromEntries(K0);
      else delete S.mg;
    }
    for (const [n, w] of q.a)
      for (const n1 of nms(n)) {
        const x = amFd(A, n1);
        if (!x) {
          miss(i, `${n1} (없는 전직 노드)`);
          continue;
        }
        const F = new Set([as0, ...aP]),
          pr = new Map([...F].map(v => [v, 0])),
          Q = [...F];
        while (Q.length && !pr.has(x.id)) {
          const u = Q.shift();
          for (const v of an.get(u)?.a || [])
            if (an.has(v) && !pr.has(v)) {
              pr.set(v, u);
              Q.push(v);
            }
        }
        const way = [];
        for (let v = x.id; v && !F.has(v); v = pr.get(v)) way.unshift(v);
        if (!pr.has(x.id)) continue;
        if (aP.filter(v => !an.get(v).e?.f).length + way.filter(v => !an.get(v).e?.f).length > 8) {
          miss(i, `${nm(x)} (전직 점수 초과)`);
          continue;
        }
        aP.push(...way);
        if (w) cm['asc:' + x.id] = tx(w);
      }
    {
      const L = [];
      for (const v of aP) {
        if (L.filter(z => !an.get(z).e?.f).length + (an.get(v).e?.f ? 0 : 1) > aMaxL(T9)) break;
        L.push(v);
      }
      S.aa = L;
    }
    S.hand = 1;
    gyP0 = '';
    gen(1);
    gyPut(1);
    gySum();
    for (const z of [m, ...R]) {
      const c9 = [z.why, z.how].filter(Boolean).join('\n');
      if (c9) cm['sk:' + z.x.n] = c9;
    }
    if (q.d) cm['sk:' + m.x.n] = [tx(q.d), cm['sk:' + m.x.n]].filter(Boolean).join('\n');
    if (q.g) cm.gear = tx(q.g);
    for (const [n, w] of q.s) {
      const b = String(n).trim(),
        id = /보조/.test(b) ? 'Weapon 2' : amSl.find(z => z[1].test(b))?.[0];
      if (id && w) cm['gear:' + id] = tx(w);
    }
    for (const n of q.t.flatMap(nms)) {
      const x = amFd(N, n);
      if (!x) miss(i, `${n} (없는 패시브 이름)`);
      else if (!Ns.includes(x)) Ns.push(x);
    }
    for (const [n, w] of q.n) {
      const x = amFd(N, n);
      if (x && w) nC['n:' + x.id] = tx(w);
    }
    s.cm = cm;
  }
  // 패시브: 적힌 순서대로 가장 가까운 길을 잇고, 남는 점수는 추천 노드로 채운다
  say9('패시브 잇는 중');
  {
    const on = new Set([start]),
      O = [],
      hand = new Set();
    for (const x of Ns) {
      if (on.has(x.id)) {
        hand.add(x.id);
        continue;
      }
      const pr = new Map([...on].map(v => [v, 0])),
        Q = [...on];
      while (Q.length && !pr.has(x.id)) {
        const u = Q.shift();
        for (const v of E.N.get(u).a) {
          const n = E.N.get(v);
          if (!n || pr.has(v) || n.t === 5 || ((n.t === 2 || n.t === 4) && v !== x.id)) continue;
          pr.set(v, u);
          Q.push(v);
        }
      }
      if (!pr.has(x.id)) continue;
      const way = [];
      for (let v = x.id; v && !on.has(v); v = pr.get(v)) way.unshift(v);
      if (O.length + way.length > 123) {
        miss(8, `${nm(x)} (패시브 점수 초과)`);
        continue;
      }
      for (const v of way) {
        on.add(v);
        O.push(v);
      }
      hand.add(x.id);
    }
    const z = plGen({ C: O, A: [], B: [] }),
      ex = new Set([start, ...O]),
      X9 = [...z.C, ...z.A].filter(v => !ex.has(v)).slice(0, 123 - O.length),
      at = {};
    for (const v of [...O, ...X9]) if (E.N.get(v).t === 3) at[v] = z.at[v] ?? gpAb();
    for (const s of g.sg.slice(1)) delete s.pl;
    g.sg[0].pl = { n: [...O.map(v => [v, 3, 2]), ...X9.map(v => [v, 3, 0])], at, c: ci, e: 1 };
    Object.assign(g.sg[0].cm, nC);
    if (o.tree) g.sg[0].cm.tree = tx(o.tree);
    plPut9(1);
    plLive(1);
    gyPut(1);
    gySum();
  }
  for (let i = 0; i < 9; i++) {
    say9(`${i + 1}구간 장비 고르는 중`);
    gyQ = i;
    await gyOpenSeg();
    await grGo();
  }
  if (o.tail) {
    const T8 = aiParse(o.tail);
    if (Object.keys(T8).length) g.it = T8;
  }
  g.tm = g.m;
  gyU = [];
  plU = [];
  gyQ = 0;
  S.tab = 'gin';
  await gyOpenSeg();
  gyFlush();
  return bad;
}

// ---- 창
function amOpen() {
  if (S.cls >= 0 && D.C[S.cls] && !gyG()?.nw) {
    amC = D.C[S.cls].n;
    amA = S.asc;
  }
  amPw = 0;
  amDraw();
  amD.showModal();
}
function amDraw(t = '') {
  const c = D.C.find(c => c.n === amC) || D.C[0];
  amC = c.n;
  if (!c.as_.some(a => a[0] === amA)) amA = c.as_[0][0];
  const L = amMain().sort((a, b) => gn(a).localeCompare(gn(b), 'ko'));
  if (!L.some(g => g.n === amM)) amM = '';
  const op = (v, n, on) => `<option value="${esc(v)}"${on ? ' selected' : ''}>${esc(n)}</option>`,
    ab = (h, n) => `<a class="btn on" data-am="cp" href="${h}" target="_blank" rel="noopener noreferrer">${n}</a>`;
  amD.innerHTML = `<div class="amt"><h2 id="amh">새 가이드 작성-AI</h2><button type="button" class="btn" data-am="x" aria-label="닫기">✕</button></div>
  <div class="ams"><b>1. 빌드 고르기</b><div class="amg"><label>직업<select id="am-c">${D.C.map(z => op(z.n, cn(z.n), z.n === amC)).join('')}</select></label><label>전직<select id="am-a">${c.as_.map(a => op(a[0], cn(a[0]), a[0] === amA)).join('')}</select></label><label>주력 스킬<select id="am-m">${op('', '아래 추천에서 고르기', !amM)}${L.map(g => op(g.n, gn(g), g.n === amM)).join('')}</select></label></div><p>${amM ? '추천 스킬이에요. 다른 것을 누르면 바뀌어요.' : `${esc(cn(amA))}에 추천하는 주력 스킬이에요. 하나를 고르세요.`}</p><div class="amr" role="group" aria-label="추천 주력 스킬">${amRc()
    .map(
      g =>
        `<button type="button" data-am="rc" data-v="${esc(g.n)}" class="${amM === g.n ? 'on' : ''}" aria-pressed="${amM === g.n}"><span class="amri">${gIc(g)}<b>${esc(gn(g))}</b></span><small>${gemLv(g)}레벨부터, ${esc(wn(amW(g)[0]))}</small><span>${esc((S.lang === 'en' ? g.d : TIPS?.G?.[g.n]) || g.d)}</span></button>`
    )
    .join('')}</div><p class="dn" id="am-n" role="alert"></p></div>
  <div class="ams"><b>2. AI에게 보내기</b><div class="gi-ab">${ab('https://chatgpt.com/', '챗GPT')}${ab('https://claude.ai/new', '클로드')}${ab('https://gemini.google.com/app', '제미나이')}<button type="button" class="btn" data-am="cp">복사만 하기</button><button type="button" class="btn" data-am="pw" aria-expanded="${!!amPw}">${amPw ? '프롬프트 접기' : '프롬프트 보기'}</button></div><p id="am-s" role="status">누르면 프롬프트가 복사되고 그 AI가 새 탭으로 열려요. 거기에 붙여 넣으세요.</p>${amPw && amM ? `<textarea id="am-p" spellcheck="false" aria-label="프롬프트">${esc(amPr())}</textarea>` : ''}</div>
  <div class="ams"><b>3. AI 답 붙여넣기</b><textarea id="am-t" spellcheck="false" placeholder="AI가 쓴 답을 통째로 붙여 넣으세요" aria-label="AI 답 붙여넣기">${esc(t)}</textarea><p class="dn" id="am-e" role="alert"></p><div class="gi-ab"><button type="button" class="btn on" data-am="go">가이드 만들기</button><button type="button" class="btn" data-am="x">닫기</button></div></div>`;
}
amD.addEventListener('change', e => {
  const v = e.target.value,
    i = e.target.id;
  if (!/^am-[cam]$/.test(i)) return;
  if (i === 'am-c') {
    amC = v;
    amA = amM = '';
  } else if (i === 'am-a') amA = v;
  else amM = v;
  amDraw($('am-t').value);
  $(i).focus();
});
amD.addEventListener('cancel', e => {
  if (amB) e.preventDefault();
});
amD.addEventListener('click', async e => {
  const b = e.target.closest('[data-am]'),
    k = b?.dataset.am;
  if (!b || amB) return;
  if (k === 'x') {
    amD.close();
    return;
  }
  if (k === 'pw' && amM) {
    amPw = !amPw;
    amDraw($('am-t').value);
    amD.querySelector('[data-am=pw]').focus();
    return;
  }
  if (k === 'rc') {
    amM = b.dataset.v;
    amDraw($('am-t').value);
    amD.querySelector(`[data-v="${amM}"]`)?.focus();
    return;
  }
  if (!amM && (k === 'cp' || k === 'pw')) {
    e.preventDefault();
    $('am-n').textContent = '주력 스킬을 먼저 고르세요. 고른 스킬에 맞춰 프롬프트를 만들어요.';
    $('am-n').scrollIntoView({ block: 'nearest' });
    amD.querySelector('[data-am=rc]')?.focus();
    return;
  }
  if (k === 'cp') {
    const t = $('am-p')?.value || amPr(),
      ok = () => {
        $('am-s').textContent = `프롬프트를 복사했어요 (${t.length.toLocaleString()}자). AI에 붙여 넣고, 받은 답을 3번 칸에 넣으세요.`;
      };
    try {
      await navigator.clipboard.writeText(t);
      ok();
    } catch (x) {
      amPw = 1;
      amDraw($('am-t').value);
      $('am-p').value = t;
      $('am-p').select();
      if (document.execCommand('copy')) ok();
      else $('am-s').textContent = '자동 복사가 안 돼요. 아래 프롬프트를 직접 복사하세요.';
    }
    return;
  }
  if (k !== 'go') return;
  const t = $('am-t').value,
    o = amRead(t),
    n = o.sg.filter(s => s.m || s.k.length || s.t.length).length;
  if (!t.trim()) {
    $('am-e').textContent = 'AI가 쓴 답을 먼저 붙여 넣으세요.';
    $('am-t').focus();
    return;
  }
  if (!n) {
    $('am-e').textContent =
      '답에서 구간을 찾지 못했어요. AI 답을 처음부터 끝까지 복사했는지, 위에서 복사한 프롬프트로 받은 답인지 확인하세요.';
    return;
  }
  if (gyL.length >= GYM && !gyL.some(gyMt)) {
    $('am-e').textContent = `가이드는 ${GYM}개까지 둘 수 있어요. 가이드 리스트에서 안 쓰는 것을 지우세요.`;
    return;
  }
  amB = 1;
  gyFlush();
  const old = [JSON.stringify(gyL), gyI, gyQ, S.tab, gyV];
  amD.innerHTML = '<div class="amt"><h2 id="amh">가이드 만드는 중</h2></div><p id="am-w" role="status" class="amw">준비하는 중</p>';
  let bad = null;
  try {
    bad = await amMake(o, x => {
      $('am-w').textContent = x;
    });
  } catch (x) {
    console.error('am', x);
    try {
      gyL = JSON.parse(old[0]);
      [, gyI, gyQ, S.tab, gyV] = old;
      await gyOpenSeg();
      gyFlush();
    } catch (y) {
      console.error(y);
    }
  }
  amB = 0;
  if (!bad) {
    amDraw(t);
    $('am-e').textContent = '가이드를 만들다가 멈췄어요. 쓰던 가이드는 그대로예요. AI 답을 다시 확인하고 한 번 더 눌러 주세요.';
    return;
  }
  say('AI 답으로 새 가이드를 만들었어요. 틀린 내용이 있을 수 있으니 읽어 보고 고치세요.');
  const mt = o.sg.map((s, i) => (s.m || s.k.length ? 0 : i + 1)).filter(Boolean);
  amD.innerHTML = `<div class="amt"><h2 id="amh">가이드를 만들었어요</h2></div><p class="amw">${esc(gyTtl(gyG()))}</p><div class="ams"><p>장비는 사이트의 추천 장비로 채웠어요. AI가 틀릴 수 있으니 스킬과 코멘트를 읽어 보고 고치세요.</p>${mt.length ? `<p class="dn">답에 스킬이 없던 구간은 앞 구간과 같게 넣었어요: ${mt.join(', ')}구간</p>` : ''}${bad.length ? `<b>답에 있었지만 못 넣은 것 ${bad.length}개</b><ul class="aml">${bad.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '<p>답에 있던 내용은 모두 넣었어요.</p>'}</div><div class="gi-ab"><button type="button" class="btn on" data-am="x">가이드 열기</button></div>`;
  amD.querySelector('.btn').focus();
});
gyAct.aimk = () => amOpen();
