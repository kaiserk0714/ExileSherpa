// ---- 가이드 내용을 사람과 AI가 읽는 글로 푼다. 가이드 코드 안에도 readme로 같이 넣는다
const AIU = 'https://exilesherpa.com/poe2',
  aiPl = s => String(s || '').replace(MRE, (_, a, b) => `[${mGet(a, b)?.n || b}]`);
function aiDoc(g0) {
  const g = w3N(g0);
  const L = aiSeg(g),
    nn = x => `[${gn(x)}]`,
    tx = (P, x) => (S.lang === 'en' ? x.d : TIPS?.[P][x.n]) || '',
    ds = (P, x) => (tx(P, x) ? `: ${String(tx(P, x)).replace(/\s*\n\s*/g, ' ')}` : ''),
    ef = n => (n._s || n.s).map(st).join(', '),
    U = n => D.U.find(u => u.n === n),
    seen = new Set(),
    new1 = (k, f) => (seen.has(k) ? '' : (seen.add(k), f)),
    o = [`${gyTtl(g)}`, `직업: ${cn(g.c)}, 전직: ${cn(g.a)}, 레벨 ${g.sg[0].f}~${g.sg[g.sg.length - 1].t}, ${g.sg.length}구간`];
  let p = null;
  for (const [k, n] of GYT) if (g.it?.[k]?.trim()) o.push('', `[작성자가 쓴 ${n}]`, aiPl(g.it[k]));
  for (const { s, i, m } of L) {
    const P = p?.m,
      on = new Set(P?.ps || []),
      oa = new Set(P?.as || []),
      cv9 = k => s.cm?.[k] || (k.startsWith('n:') ? g.sg[plCut(g.sg, i)].cm?.[k] : '') || '',
      cm = k => (cv9(k).trim() ? ` (작성자 코멘트: ${aiPl(cv9(k).trim()).replace(/\n+/g, ' ')})` : ''),
      main = m.sk[0],
      Z = s.st.ws?.on ? s.st.ws.set || {} : {};
    o.push('', `■ ${i + 1}구간: ${s.n ? `${s.n}, ` : ''}${gyNm(s)}레벨`);
    if (s.cm?.d?.trim()) o.push(`작성자 설명: ${aiPl(s.cm.d.trim())}`);
    if (s.st.weapon && !s.st.nm) o.push(`무기: ${wn(s.st.weapon)}`);
    m.sk.forEach(([n, S1, kid], j) => {
      const G = gyGem(n);
      if (!G) return;
      o.push(
        `${j ? (G.sp > 0 ? '정신력 스킬' : '보조 스킬') : '주력 스킬'} ${nn(G)}${Z[n] === 2 ? ' (무기 세트 2)' : ''}${new1('g' + n, ds('G', G))}${cm(`sk:${n}`)}`
      );
      for (const c of kid || []) if (gyGem(c)) o.push(`  안에 넣은 스킬 ${nn(gyGem(c))}`);
      for (const q of S1) {
        const x = gySup(q);
        if (x) o.push(`  보조 젬 ${nn(x)}${new1('s' + q, ds('P', x))}`);
      }
    });
    const A = m.as
      .filter(i => !oa.has(i))
      .map(i => mAN(+i)?.[0])
      .filter(n => n && (n.t === 1 || n.t === 2));
    if (A.length) o.push('새로 찍는 전직 노드');
    for (const n of A) o.push(`  [${nm(n)}]${ef(n) ? `: ${ef(n)}` : ''}${cm('asc:' + n.id)}`);
    if (s.cm?.asc?.trim()) o.push(`  작성자 설명: ${aiPl(s.cm.asc.trim())}`);
    const N = m.ps
      .filter(i => !on.has(i))
      .map(i => E.N.get(i))
      .filter(n => n && (n.t === 1 || n.t === 2));
    if (N.length) o.push(`새로 찍는 패시브 (이 구간까지 ${m.ps.length}점)`);
    for (const n of N) o.push(`  [${nm(n)}]${ef(n) ? `: ${ef(n)}` : ''}${cm('n:' + n.id)}`);
    if (s.cm?.tree?.trim()) o.push(`  작성자 설명: ${aiPl(s.cm.tree.trim())}`);
    if (s.st.w3?.on)
      o.push(`무기 세트 3: ${gyGem(s.st.w3.sk2) ? `${nn(gyGem(s.st.w3.sk2))}, ` : ''}전용 패시브 ${(m.b3 || []).length}점${s.cm?.ws3?.trim() ? ` (작성자 코멘트: ${aiPl(s.cm.ws3.trim())})` : ''}`);
    if (m.a?.length || m.b?.length) o.push(`무기 세트 전용 패시브: 세트 1에 ${m.a.length}점, 세트 2에 ${m.b.length}점`);
    const Q = Object.entries(m.gr || {})
      .map(([id, q]) => [id, U(q[0])])
      .filter(z => z[1] && P?.gr?.[z[0]]?.[0] !== z[1].n);
    for (const [id, u] of Q) o.push(`고유 장비: [${T(u.k, u.n)}]${u.l > 1 ? ` (${u.l}레벨부터 착용)` : ''}${cm('gear:' + id)}`);
    {
      const t9 = s.cm?.['gear:Weapon 1']?.trim();
      if (t9 && ![...Q].some(z => z[0] === 'Weapon 1')) o.push(`장비 설명: ${aiPl(t9)}`);
    }
    p = { m };
  }
  return o.join('\n');
}
// AI가 답을 쓰는 모양
const aiFm = () =>
  `■ 소개글\n(어떤 빌드이고 누구에게 맞는지 두세 문장)\n▶ 1구간 (1장 시작, 1~5레벨)\n- 스킬: (주력 스킬과 보조 젬, 같이 쓰는 스킬, 쓰는 순서)\n- 전직: (찍는 노드와 이유)\n- 패시브: (먼저 찍는 노드와 이유)\n- 장비: (무기와 챙길 것)\n(구간마다 똑같이 반복. 그 구간에 없는 줄은 빼기)\n\n■ 중요 포인트\n▶ 스킬\n- (세 줄 이하)\n▶ 전직\n- (세 줄 이하)\n▶ 패시브\n- (세 줄 이하)\n▶ 장비\n- (세 줄 이하)\n\n■ 장점\n- (다섯 줄 이하)\n\n■ 단점\n- (다섯 줄 이하)\n\n■ 시작 전 준비\n- (젬, 장비, 화폐)`;
// 가이드 코드 위에 붙이는 안내. 코드는 항상 맨 끝에 둔다
const aiHead = g =>
  `[Exile Sherpa 레벨링 가이드] ${gyTtl(g)}\n사이트: ${AIU}\n여는 법: 레벨링 가이드의 가이드 불러오기에 이 글을 통째로 붙여 넣으세요.\nAI에게: 맨 아래 코드에서 앞의 다섯 글자(하이픈까지)를 빼고 base64url 디코딩, zlib 압축 해제, JSON 순서로 풀어 readme 항목을 읽으세요. 가이드 내용이 글로 들어 있어요. 못 풀었으면 지어내지 말고 못 풀었다고 알려 주세요.\n푼 다음에는 readme에 있는 내용만으로 가이드 설명을 아래 모양 그대로 써 주세요. ■와 ▶ 제목을 지키고, 괄호 설명은 내용으로 바꾸고, 스킬, 노드, 고유 아이템 이름은 readme에 적힌 대로 [ ] 안에 쓰고, 표와 굵은 글씨 없이 답만 주세요.\n\n${aiFm()}\n\n`;
const aiAsk9 = g =>
  `[Exile Sherpa 레벨링 가이드] ${AIU}\n너는 패스 오브 엑자일 2 레벨링 가이드 작가야. 아래 가이드 내용만 보고 처음 하는 사람도 알기 쉽게 다섯 부분을 써 줘.\n\n지킬 것\n- 아래 답 모양의 ■와 ▶ 제목을 그대로 지켜. 괄호 안 설명은 내용으로 바꿔 써.\n- 소개글은 구간마다 ▶ 제목을 달아 나누고, 중요 포인트는 스킬, 전직, 패시브, 장비로 나눠. 여러 종류를 한 줄에 섞지 마.\n- 스킬, 젬, 노드, 고유 아이템 이름은 아래에 적힌 대로 [ ] 안에 써.\n- 아래에 없는 장비, 수치, 효과는 지어내지 마. 확실하지 않으면 빼.\n- 표, 굵은 글씨, 링크는 쓰지 말고 답만 써.\n\n답 모양\n${aiFm()}\n\n가이드 내용\n${aiDoc(g)}\n`;
// AI가 준 답을 다섯 칸으로 나눈다
const aiHd = () => [
  ['d', ['소개글', '소개', 'introduction']],
  ['p', ['중요 포인트', '중요포인트', '핵심 포인트', 'key points']],
  ['g', ['장점', 'pros']],
  ['b', ['단점', 'cons']],
  ['r', ['시작 전 준비', '시작전 준비', '준비물', 'before you start']]
];
function aiParse(t) {
  const O = {},
    M = new Map();
  for (const z of mIdx()) {
    const v = `{{${z.t}:${z.k}}}`;
    for (const n of [z.a, z.b]) if (n && !M.has(n)) M.set(n, v);
  }
  {
    const g = gyG();
    for (const { m } of aiSeg(g)) {
      const put = (a, k) => {
        const z = mGet(a, k);
        if (z) M.set(jamo(z.n), `{{${a}:${k}}}`);
      };
      for (const i of m.ps) if ([1, 2].includes(E.N.get(i)?.t)) put('p', i);
      for (const i of m.as) put('a', i);
      for (const [n, s] of m.sk) {
        for (const q of s) put('s', q);
        put('g', n);
      }
    }
  }
  let k = '';
  for (const l0 of t.replace(/\r/g, '').split('\n')) {
    const sub0 = /^\s*#{1,6}\s+\S/.test(l0) || /^\s*\*\*[^*]+\*\*[:：]?\s*$/.test(l0),
      l = l0.replace(/\*\*|__|`/g, '').replace(/\\([~*_[\]()#+\-.!<>|])/g, '$1'),
      h = l.replace(/^[^\p{L}]+/u, ''),
      H = h.toLowerCase();
    let rest = '';
    const hit = aiHd().find(z =>
      z[1].some(x => {
        x = x.toLowerCase();
        if (!H.startsWith(x)) return 0;
        const q = h.slice(x.length);
        if (!/[\p{L}\p{N}]/u.test(q) || /^\s*\([^)]*\)\W*$/.test(q)) {
          rest = '';
          return 1;
        }
        const m = q.match(/^\s*[:：]\s*(.+)$/);
        if (m && !/^\s*[-*•]/.test(l)) {
          rest = m[1];
          return 1;
        }
        return 0;
      })
    );
    if (hit) {
      k = hit[0];
      O[k] = O[k] || [];
      if (rest) O[k].push(rest);
      continue;
    }
    if (!k) continue;
    const t1 = l
        .replace(/^[\s#▶►➤]+/, '')
        .replace(/[:：]\s*$/, '')
        .trim(),
      sub =
        t1 &&
        (sub0 ||
          /^\s*[▶►➤]/.test(l) ||
          (/^\d+\s*구간(?!\s*(부터|까지|에|은|는|의))/.test(t1) && t1.length < 50 && !/[다요]\.?$/.test(t1)) ||
          (k === 'p' && /^(스킬|전직|패시브|장비|무기 세트|Skills|Ascendancy|Passives|Gear|Weapon sets)$/i.test(t1)) ||
          (/^Range \d+\b/i.test(t1) && t1.length < 50 && !/\.$/.test(t1)));
    O[k].push(
      (sub ? `▶ ${t1}` : l).replace(/^(\s*)[*•]\s+/, '$1- ').replace(/\[([^\][\n]{1,60})\](\([^)\s]*\))?/g, (_, n) => M.get(jamo(n)) || n)
    );
  }
  const R = {};
  for (const z in O) {
    const v = O[z]
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
    if (v) R[z] = v.slice(0, 8000);
  }
  return R;
}
let aiPane = 0,
  aiTx = '';
const aiPan = () =>
  `<div class="gi-a"><div class="gi-as"><b>1. AI에게 보내기</b><p>버튼을 누르면 가이드 내용이 복사되고 그 AI가 새 탭으로 열려요. 거기에 붙여 넣으세요.</p><div class="gi-ab"><a class="btn on" data-gaj="1" href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">챗GPT</a><a class="btn on" data-gaj="1" href="https://claude.ai/new" target="_blank" rel="noopener noreferrer">클로드</a><a class="btn on" data-gaj="1" href="https://gemini.google.com/app" target="_blank" rel="noopener noreferrer">제미나이</a><button class="btn" data-gaj="1">복사만 하기</button></div></div><div class="gi-as"><b>2. AI 답 붙여넣기</b><textarea id="gi-at" placeholder="AI가 쓴 답을 통째로 붙여 넣으세요. 바로 다섯 칸에 나눠 넣고 이름은 아이콘으로 바꿔요." aria-label="AI 답 붙여넣기">${esc(aiTx)}</textarea><p class="gi-am" id="gi-am" role="alert"></p><div class="gi-ab"><button class="btn on" data-gaj="put">칸에 넣기</button><button class="btn" data-gaj="off">닫기</button></div></div></div>`;
function aiPut() {
  const g = gyG(),
    er = m => {
      const p = $('gi-am');
      if (p) p.textContent = m;
      else say(m);
      $('gi-at')?.focus();
      return 0;
    };
  if (!aiTx.trim()) return er('AI가 쓴 답을 2번 칸에 먼저 붙여 넣으세요.');
  let R;
  try {
    R = aiParse(aiTx);
  } catch (e) {
    console.error(e);
    R = {};
  }
  const n = GYT.filter(z => R[z[0]]);
  if (!n.length)
    return er('답에서 소개글, 중요 포인트, 장점, 단점, 시작 전 준비 제목을 찾지 못했어요. AI 답을 처음부터 끝까지 복사했는지 확인하세요.');
  aiOld = { g, it: g.it };
  g.it = { ...g.it, ...R };
  aiPane = 0;
  aiTx = '';
  gyStore();
  aiDraw();
  $('t-gin').scrollTop = 0;
  say(`${n.map(z => z[1]).join(', ')} 칸을 채웠어요. AI가 틀릴 수 있으니 읽어 보고 고치세요.`);
  return 1;
}
// 붙여 넣으면 바로 나눠 넣는다. 다섯 칸 중 아무 데나 통째로 붙여 넣어도 된다
$('t-gin').addEventListener(
  'paste',
  e => {
    if (!GM || gyV) return;
    const v = e.clipboardData.getData('text/plain');
    if (e.target.id === 'gi-at') {
      setTimeout(() => {
        aiTx = $('gi-at')?.value || '';
        if (aiTx.trim()) aiPut();
      }, 0);
      return;
    }
    if (e.target.closest('gy-ed') && !e.clipboardData.getData('text/x-esg') && Object.keys(aiParse(v)).length >= 3) {
      e.preventDefault();
      e.stopPropagation();
      aiTx = v;
      aiPut();
    }
  },
  true
);
$('t-gin').addEventListener('input', e => {
  if (e.target.id === 'gi-at') aiTx = e.target.value;
});
$('t-gin').addEventListener('click', e => {
  const b = e.target.closest('[data-gaj]');
  if (!b || !GM || gyV) return;
  const v = b.dataset.gaj,
    g = gyG();
  if (v === '1') {
    if (!aiSeg(g).length) {
      e.preventDefault();
      $('gi-am').textContent = '';
      say('먼저 레벨링 가이드의 전직, 패시브, 스킬, 장비, 무기 세트를 입력하세요. 한 구간만 입력해도 돼요.');
      return;
    }
    copy(aiAsk9(g), '가이드 내용을 복사했어요. AI에 붙여 넣고, 받은 답을 2번 칸에 넣으세요.');
    return;
  }
  if (v === 'off') {
    aiPane = 0;
    aiDraw();
    return;
  }
  aiPut();
});
