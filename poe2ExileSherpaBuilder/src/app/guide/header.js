// ---- 위쪽 구간 줄
// 휴대폰에서는 가이드를 보기만 한다(작성 화면은 PC에서만)
// 수정 비밀번호가 걸린 가이드도 비밀번호를 넣기 전까지는 보기만 한다(guide-lock.js)
const gyMobV = () => {
  if (gyL && !gyG().nw && !gyV && (MOB() || gyLk(gyG()))) {
    gyV = 1;
    mine = true;
    $('mine')?.classList.add('on');
  }
};
function guide() {
  if (!D || !E) return;
  const ing = !!(GM && S.tab === 'gin'),
    on = !!(GM && GTI[S.tab]) || ing;
  if (GM || S.tab === 'gq') gyLoad();
  gyMobV();
  const B = document.body.classList;
  B.toggle('gy9', on);
  const nw = on && !!gyG().nw,
    nq = !!(GM && gyL && gyG().nw);
  B.toggle('gynw', nq);
  B.toggle('gye', nw || (on && !ing && !!gyE));
  B.toggle('gyv', on && !!gyV);
  B.toggle('gym', !!GM);
  B.toggle('gyh', !!(GM && S.hand));
  $('gyb').hidden = !on;
  $('gyx').hidden = !(nw || (on && !ing && gyE));
  for (const i of ['lv', 'cls', 'asc', 'skb', 'wep', 'sty']) if (!S.nw) $(i).disabled = i === 'lv' ? !!GM : !!(GM && gyV);
  $('lv').parentNode.title = GM ? '구간의 끝 레벨로 계산해요' : '';
  if ($('gyTc') && !on) (($('gyTc').innerHTML = ''), ($('gyTc').dataset.k = ''));
  if (S.tab === 'gq') $('t-gq').innerHTML = gyQuest();
  if (nq && !on) for (const i of ['cls', 'asc', 'skb', 'wep', 'sty']) $(i).disabled = true;
  if (!on) return;
  gyDraw();
  if (nw) {
    if (MOB()) $('gyx').innerHTML = '<div class="gy-em"><h2>가이드 작성은 PC에서만 할 수 있어요</h2><p>휴대폰에서는 가이드 리스트나 가이드 코드 불러오기로 가이드를 열어 볼 수 있어요.</p></div>';
    else gyStart();
    return;
  }
  if (ing) gyIntro();
}
// 새 가이드: 직업, 전직만 고르고 시작한다. 주력 스킬은 쓸 수 있는 레벨의 구간에서 고른다
let gyC9 = '',
  gyA9 = '',
  gyT9 = '';
let gyTy9 = 'fresh';
function gyStart() {
  const c = D.C.find(c => c.n === gyC9),
    ord = ['Warrior', 'Duelist', 'Mercenary', 'Ranger', 'Huntress', 'Shadow', 'Monk', 'Witch', 'Sorceress', 'Druid'];
  for (const [i, t] of [
    ['cls', '아래에서 고르세요'],
    ['asc', '아래에서 고르세요']
  ]) {
    $(i).innerHTML = `<option>${t}</option>`;
    $(i).disabled = true;
  }
  for (const i of ['skb', 'wep', 'sty']) $(i).disabled = true;
  $('skb').innerHTML = '<span class="gr">직업에 따라 들어가요</span>';
  $('wep').innerHTML = '<option></option>';
  const bt = (k, v, t) => `<button type="button" data-g9="${k}" data-v="${esc(v)}">${esc(t)}</button>`;
  if (c && gyA9) {
    const t = [cn(gyA9), gyS1(c.n) ? gn(gyS1(c.n)) : '', '레벨링'].filter(Boolean).join(' ');
    $('gyx').innerHTML =
      `<div class="gy-9"><ol><li class="ok">1. 직업 <b>${esc(cn(c.n))}</b></li><li class="ok">2. 전직 <b>${esc(cn(gyA9))}</b></li><li class="on">3. 제목</li></ol><h2><label for="gyt9">가이드 제목을 적으세요</label></h2><input id="gyt9" maxlength="80" autocomplete="off" value="${esc(gyT9)}" placeholder="${esc(t)}"><h2>육성 분류</h2><div class="gy-9b gy-ty">${Object.entries(GYTY).map(([k, n]) => `<button type="button" data-g9="ty" data-v="${k}" aria-pressed="${gyTy9 === k}" class="${gyTy9 === k ? 'on' : ''}">${n}</button>`).join('')}</div><div class="row"><button type="button" class="btn on" data-g9="go">가이드 시작</button><button type="button" class="btn" data-g9="b2">전직 다시 고르기</button></div><p class="dim">비워 두면 흐린 글씨로 보이는 제목이 들어가요. 제목은 나중에 왼쪽 위에서 바꿀 수 있어요.</p></div>`;
    return;
  }
  $('gyx').innerHTML =
    `<div class="gy-9"><ol><li class="${c ? 'ok' : 'on'}">1. 직업${c ? ` <b>${esc(cn(c.n))}</b>` : ''}</li><li class="${c ? 'on' : ''}">2. 전직</li><li>3. 제목</li></ol><h2>${c ? '전직을 고르세요' : '직업을 고르세요'}</h2><div class="gy-9b">${
      c
        ? c.as_.map(a => bt('a', a[0], cn(a[0]))).join('')
        : ord
            .filter(n => D.C.some(c => c.n === n))
            .map(n => bt('c', n, cn(n)).replace('</button>', gyS1(n) ? `<small>${esc(gn(gyS1(n)))}</small></button>` : '</button>'))
            .join('')
    }</div>${c ? '<button type="button" class="btn" data-g9="b">직업 다시 고르기</button>' : ''}<p class="dim">직업 아래에 적힌 것은 첫 마을에 가기 전에 받는 스킬 젬이에요. 1구간은 이 젬으로 시작하고, 원하는 주력 스킬은 쓸 수 있는 레벨의 구간에서 바꾸면 돼요.</p></div>`;
}
$('gyx').addEventListener('click', async e => {
  const b = e.target.closest('[data-g9]');
  if (!b || gyB || !gyG().nw) return;
  const k = b.dataset.g9,
    g = gyG();
  if (k === 'c') {
    gyC9 = b.dataset.v;
    gyStart();
    $('gyx').querySelector('[data-g9=a]')?.focus();
    return;
  }
  if (k === 'b') {
    gyC9 = '';
    gyStart();
    return;
  }
  if (k === 'a' || k === 'b2') {
    gyA9 = k === 'a' ? b.dataset.v : '';
    gyStart();
    ($('gyt9') || $('gyx').querySelector('[data-g9=a]'))?.focus();
    return;
  }
  if (k === 'ty') {
    gyTy9 = b.dataset.v;
    gyStart();
    return;
  }
  if (k !== 'go') return;
  g.n = gyT9.trim();
  g.ty = gyTy9;
  gyTy9 = 'fresh';
  g.c = gyC9;
  g.a = gyA9;
  gyA9 = gyT9 = '';
  g.m = '';
  g.nw = 0;
  gyC9 = '';
  gyQ = 0;
  gyE = 0;
  gyV = 0;
  await gyOpenSeg();
  gyP0 = '';
  gyUT = Date.now();
  gyPut(1);
  gyU = [];
  g.tm = D.G[S.main].n;
  gySum();
  gyFlush();
  tabs();
});
$('gyx').addEventListener('input', e => {
  if (e.target.id === 'gyt9') gyT9 = e.target.value;
});
$('gyx').addEventListener('keydown', e => {
  if (e.target.id === 'gyt9' && e.key === 'Enter' && !e.isComposing) {
    e.preventDefault();
    $('gyx').querySelector('[data-g9=go]').click();
  }
});
function gyDraw() {
  const g = gyG(),
    s = gySg(),
    a = document.activeElement,
    fk = $('gyb').contains(a) ? a.dataset.gf || a.dataset.gl || a.dataset.cm : '',
    fs = fk && a.dataset.cm ? [a.selectionStart, a.selectionEnd] : 0,
    q = GQ.flatMap(([, Q], x) => Q.map((z, i) => [z[4], `${x}-${i}`])).filter(z => z[0] >= s.f && z[0] <= s.t);
  if (g.nw) {
    $('gyb').innerHTML =
      (MOB() ? `<div class="gy-h gy-hm"><button class="btn" data-gd="list">리스트 [${glCt()}]</button><button class="btn" data-gd="imp">코드 불러오기</button></div>` : `<div class="gy-h"><h2>새 가이드</h2><span class="gr"></span><button class="btn" data-gd="aimk">새 가이드 작성-AI</button><button class="btn" data-gd="list">가이드 리스트 - [${glCt()}]</button><button class="btn" data-gd="imp">가이드 코드 불러오기</button></div>`);
    gyH();
    return;
  }
  // 휴대폰: 메뉴 → 제목 → 가이드 구간 드롭박스(레벨·구간 이름을 함께 고름) + 퀘스트 보상
  if (MOB()) {
    $('gyb').innerHTML = `<div class="gy-mh"><div class="hmw gy-mm"><button class="btn on" aria-haspopup="menu" aria-expanded="false">메뉴 ▾</button><div class="hmu" role="menu" hidden>${[
      ['list', `가이드 리스트 - [${glCt()}]`],
      ['imp', '가이드 코드 불러오기']
    ]
      .map(([k, t]) => `<button role="menuitem" class="btn" data-gd="${k}">${t}</button>`)
      .join('')}</div></div><div class="gy-mt"><h2>${esc(gyTtl(g))}</h2><span class="gtg gy-tyv">${gyTy(g)}</span>${g.pw ? '<span class="gtg gy-lkt">🔒 수정 잠금</span>' : ''}</div>${
      S.tab === 'gin'
        ? ''
        : `<div class="gy-ms"><label class="gy-msl"><span>가이드 구간</span><select class="gy-msel" aria-label="가이드 구간">${g.sg
            .map((z, i) => `<option value="${i}"${i === gyQ ? ' selected' : ''}>${i + 1}구간 · 레벨 ${gyNm(z)}${z.n ? ` · ${esc(z.n)}` : ''}${gyHas(z) ? ' ✓' : ''}</option>`)
            .join('')}</select></label><button class="btn gy-qb" data-gd="qrw">퀘스트 보상</button></div>`
    }</div>`;
    if (gyE && S.tab !== 'gin') $('gyx').innerHTML = '<div class="gy-em"><h2>이 구간에는 아직 적은 내용이 없어요</h2></div>';
    gyH();
    return;
  }
  // PC: 왼쪽 3줄(가이드 / 구간 / 레벨, 줄마다 라벨) + 오른쪽 2단 버튼(가이드 보기·작성 화면 / 가이드 메뉴)
  const qn = gqCur(s),
    menu = `<div class="hmw"><button class="btn on" aria-haspopup="menu" aria-expanded="false">가이드 메뉴 ▾</button><div class="hmu" role="menu" hidden>${[
      ['new', '새 가이드 작성'],
      ['aimk', '새 가이드 작성-AI'],
      ['reset', '가이드 초기화'],
      ['list', `가이드 리스트 - [${glCt()}]`],
      ['imp', '가이드 코드 불러오기'],
      ['copy', '가이드 코드 내보내기'],
      ['gc2pob', 'GC TO POB']
    ]
      .map(([k, t]) => `<button role="menuitem" class="btn" data-gd="${k}">${t}</button>`)
      .join('')}</div></div>`;
  $('gyb').innerHTML = `<div class="gy-h gy-pd"><div class="gy-pl"><div class="gy-pr1"><span class="gy-lb">가이드</span>${
    gyV ? `<h2>${esc(gyTtl(g))}</h2>` : `<input class="gy-nm" data-gf="n" value="${esc(g.n)}" maxlength="80" placeholder="${esc(gyTtl(g))}" aria-label="가이드 이름">`
  }${
    gyV
      ? `<span class="gtg gy-tyv">${gyTy(g)}</span>`
      : `<span class="gy-ty" role="group" aria-label="육성 분류">${Object.entries(GYTY).map(([k, n]) => `<button class="btn${(g.ty || 'fresh') === k ? ' on' : ''}" data-gd="ty" data-v="${k}" aria-pressed="${(g.ty || 'fresh') === k}">${n}</button>`).join('')}</span>`
  }<button class="btn gy-qb" data-gd="qrw" title="이 구간까지 필수 퀘스트로 받은 효과와 패시브 포인트">퀘스트 보상${qn ? `<em>${esc(`이 구간 +${qn}`)}</em>` : ''}</button>${
    g.pw ? `<button class="btn gy-lkt" data-gd="edit" title="작성 화면에 들어가려면 수정 비밀번호가 필요해요">${gyLk(g) ? '🔒 수정 잠금' : '🔓 잠금 풀림'}</button>` : ''
  }</div>${
    S.tab === 'gin'
      ? ''
      : `<div class="gy-pr2"><span class="gy-lb">구간</span><div class="gy-sg" role="group" aria-label="레벨 구간">${g.sg
          .map(
            (z, i) =>
              `<button data-gd="seg" data-v="${i}" class="${i === gyQ ? 'on' : ''}" aria-pressed="${i === gyQ}" title="${gyNm(z)}레벨${z.n ? `, ${esc(z.n)}` : ''}"><b>${i + 1}구간</b>${gyHas(z) ? '<i class="gy-dot" title="작성함"></i>' : ''}${S.tab === 'chk' && z.st && z.sm?.pb ? `<i class="an-n r" title="꼭 고칠 부위 ${z.sm.pb}개">${z.sm.pb}</i>` : ''}</button>`
          )
          .join('')}</div>${
          gyV ? '' : `<button class="gy-pm" data-gd="split" aria-label="구간 추가" title="구간 추가">+</button><button class="gy-pm" data-gd="join" aria-label="구간 빼기" title="구간 빼기"${g.sg.length > 1 ? '' : ' disabled'}>−</button>`
        }</div><div class="gy-pr3"><span class="gy-lb">레벨</span>${
          gyV
            ? `<b class="gy-lv">${gyNm(s)}${s.n ? ` :: ${esc(s.n)}` : ''}</b>`
            : `<input type="number" class="gy-n" data-gl="f" min="1" max="100" value="${s.f}" aria-label="시작 레벨"><span class="gy-tl">~</span><input type="number" class="gy-n" data-gl="t" min="1" max="100" value="${s.t}" aria-label="끝 레벨"><b class="gy-cc" aria-hidden="true">::</b><input class="gy-sn" aria-label="구간 이름" data-gf="sn" value="${esc(s.n)}" maxlength="40">`
        }</div>`
  }</div><div class="gy-pb">${gyV ? '<button class="btn" data-gd="edit">작성 화면</button>' : `<button class="btn" data-gd="view">가이드 보기</button>`}${menu}${!gyV && gyU.length ? '<button class="btn gy-ud" data-gd="undo">되돌리기</button>' : ''}</div></div>`;
  if (fk) {
    const f = $('gyb').querySelector(`[data-gf="${fk}"],[data-gl="${fk}"],[data-cm="${fk}"]`);
    f?.focus();
    if (fs && f) f.setSelectionRange(...fs);
  }
  if (gyE && S.tab !== 'gin') $('gyx').innerHTML = '<div class="gy-em"><h2>이 구간에는 아직 적은 내용이 없어요</h2></div>';
  {
    const b = $('gyb').querySelector('.gy-sg'),
      o = b?.querySelector('.on');
    if (o && b.scrollWidth > b.clientWidth) b.scrollLeft = o.offsetLeft - b.offsetLeft - (b.clientWidth - o.offsetWidth) / 2;
  }
  gyH();
}
document.addEventListener('change', e => {
  if (e.target.classList?.contains('gy-msel')) gyAct.seg({ v: e.target.value });
});
const gyH = () => document.documentElement.style.setProperty('--gyh', $('gyb').offsetHeight + 'px');
new ResizeObserver(gyH).observe($('gyb'));
document.addEventListener('change', async e => {
  const t = e.target;
  const k = t.dataset?.gl;
  if (!k) return;
  const L = gyG().sg,
    s = gySg(),
    a = L[gyQ - 1],
    b = L[gyQ + 1],
    v = Math.round(+t.value);
  if (!(v >= 1 && v <= 100)) {
    guide();
    return;
  }
  gyAll();
  if (k === 'f') {
    s.f = Math.min(Math.max(v, a ? a.f + 1 : 1), s.t);
    if (a) a.t = s.f - 1;
  } else {
    s.t = Math.max(Math.min(v, b ? b.t - 1 : 100), s.f);
    if (b) b.f = s.t + 1;
  }
  gyStore();
  if (!gyE) gyFit();
  guide();
});
const gyClone = z => JSON.parse(JSON.stringify(z)),
  gyFill = async q => {
    const s = gySg();
    gyE = 0;
    gyV = 0;
    delete s.sm;
    try {
      await gyState({ ...q, lv: q.lv });
    } catch (e) {
      console.error(e);
      gyE = s.st ? 0 : 1;
      say('빌드를 가져오지 못했어요.');
      return 0;
    }
    return 1;
  };
// 내 가이드 리스트: 열기, 삭제, 방금 지운 것 되살리기
// 아무것도 안 적은 빈 작성지는 목록에 넣지 않는다
const gyMt = g => !!g.nw || (!g.n && !gyIt(g) && !g.sg.some(z => gyHas(z) || z.st || Object.values(z.cm || {}).some(Boolean))),
  glCt = () => gyL.filter(g => !gyMt(g)).length;
// 최근에 저장한 가이드가 맨 위. 한 페이지에 5개
let glD = -1,
  glU = 0,
  glP = 0;
function glDraw() {
  const O = gyL
      .map((g, i) => i)
      .filter(i => !gyMt(gyL[i]))
      .sort((a, b) => (gyL[b].ts || 0) - (gyL[a].ts || 0) || b - a),
    pn = Math.max(1, Math.ceil(O.length / 5));
  glP = Math.min(Math.max(0, glP), pn - 1);
  $('glq').innerHTML =
    pn > 1
      ? Array.from(
          { length: pn },
          (_, k) =>
            `<button data-gd="lpage" data-v="${k}"${k === glP ? ' class="on" aria-current="page"' : ''} aria-label="${k + 1}페이지">[${k + 1}]</button>`
        ).join('')
      : '';
  $('gll').classList.toggle('pg', pn > 1);
  $('gll').innerHTML =
    O.slice(glP * 5, glP * 5 + 5)
      .map(i => {
        const g = gyL[i],
          w = g.sg.map((z, k) => (gyHas(z) ? k + 1 : 0)).filter(Boolean),
          b =
            [w.length ? `작성한 구간 ${w.join(', ')}` : '', gyIt(g) ? '가이드 설명 있음' : ''].filter(Boolean).join(' / ') ||
            '아직 적은 내용이 없어요';
        const B = (a, t, c = '') => `<button class="btn${c}" data-gd="${a}" data-v="${i}">${t}</button>`;
        return `<div class="gl-r${i === gyI ? ' on' : ''}"><span class="gl-b">${glD === i ? B('ldel', '삭제', ' rd') + B('lno', '취소') : B('lopen', '열기') + B('lask', '삭제')}</span><div><b>${esc(gyTtl(g))}</b>${glD === i ? '<i class="q">지울까요?</i>' : i === gyI ? '<i>지금 보는 가이드</i>' : ''}<small>${esc(gyWho(g))} / ${b}</small><small class="gl-t">${g.ts ? `저장 ${gyTsf(g.ts)}` : '저장 시간 기록 없음'}</small></div></div>`;
      })
      .join('') || '<p class="gl-0">작성한 가이드가 없어요. 내용을 적으면 여기에 나와요.</p>';
  $('glm').innerHTML = glU ? '가이드를 지웠어요. <button class="btn" data-gd="lundo">되살리기</button>' : '';
}
$('glx').onclick = () => $('gld').close();
// 빌드 분석·DPS·생존 화면이 이전 가이드의 결과를 들고 있지 않게 비운다
const gyClr = () => {
  anMm = anB0 = null;
  CK = '';
  for (const i of ['chk', 'dps', 'def']) {
    const el = $('t-' + i);
    if (el) el.innerHTML = '';
  }
};
async function gyUndoAll() {
  const z = gyU.pop();
  if (!z) return;
  NB.clear();
  gyI = z.i;
  gyQ = z.q;
  if (z.k === 'a') {
    const L0 = gyL;
    gyL = JSON.parse(z.L);
    if (L0.length === gyL.length)
      L0.forEach((g, i) => {
        if (g.it) gyL[i].it = g.it;
      });
  } else if (z.st) gyL[z.i].sg[z.q].st = z.st;
  else delete gyL[z.i].sg[z.q].st;
  gyUT = Date.now();
  await gyOpenSeg();
  gyUT = 0;
}
const gyAct = {
  seg: async d => {
    if (gyB || +d.v === gyQ) return;
    gyFlush();
    gyQ = +d.v;
    await gyOpenSeg();
  },
  view: () => {
    gyV = 1;
    gyFlush();
    mine = true;
    $('mine').classList.add('on');
    draw9();
  },
  edit: async () => {
    gyV = 0;
    mine = false;
    $('mine').classList.remove('on');
    await gyOpenSeg();
  },
  // 되돌리기는 지금 보는 가이드의 지금 구간만 되돌린다. 다른 구간에서 한 일은 건드리지 않는다
  // 구간 수나 레벨이 바뀐 기록(구간 추가·빼기, 초기화)은 그 가이드의 가장 마지막 기록일 때만 통째로 되돌린다
  undo: async d => {
    // 가이드 리스트에서 지운 것을 되살릴 때(lundo)는 예전처럼 마지막 기록을 통째로 되돌린다
    if (d?.all) return gyUndoAll();
    const g = gyL[gyI],
      q = gyQ,
      J = s => JSON.stringify(s ?? null),
      same = (a, b) => a.length === b.length && a.every((s, i) => s.f === b[i].f && s.t === b[i].t);
    let j = -1,
      whole = 0,
      part = null;
    for (let k = gyU.length - 1; k >= 0 && j < 0; k--) {
      const z = gyU[k];
      if (z.i !== gyI) continue;
      if (z.k === 's') {
        if (z.q === q) j = k;
        continue;
      }
      const o = JSON.parse(z.L)[gyI];
      if (!o || !g || o.nw !== g.nw || !same(o.sg, g.sg)) {
        if (gyU.slice(k + 1).some(y => y.i === gyI)) break;
        j = k;
        whole = 1;
        continue;
      }
      const top = {};
      for (const f in o) if (f !== 'sg' && J(o[f]) !== J(g[f])) top[f] = o[f];
      if (J(o.sg[q]) !== J(g.sg[q]) || (z.q === q && Object.keys(top).length)) {
        j = k;
        part = { s: o.sg[q], top: z.q === q ? top : {} };
      }
    }
    if (j < 0) {
      say('이 구간에서 되돌릴 것이 없어요.');
      guide();
      return;
    }
    const z = gyU.splice(j, 1)[0];
    NB.clear();
    if (part) {
      g.sg[q] = part.s;
      for (const f in part.top) {
        if (f === 'it') continue;
        if (part.top[f] === undefined) delete g[f];
        else g[f] = part.top[f];
      }
    } else if (whole) {
      const L0 = gyL;
      gyL = JSON.parse(z.L);
      gyQ = Math.min(z.q, gyL[z.i].sg.length - 1);
      if (L0.length === gyL.length)
        L0.forEach((g, i) => {
          if (g.it) gyL[i].it = g.it;
        });
    } else if (z.st) {
      const v = gyL[z.i].v3;
      if (!!z.v3 !== !!v) {
        z.st = gyClone(z.st);
        w3St(z.st);
        z.st.v3 = v || 0;
      }
      gyL[z.i].sg[z.q].st = z.st;
    }
    else delete gyL[z.i].sg[z.q].st;
    gyUT = Date.now();
    await gyOpenSeg();
    gyUT = 0;
  },
  new: async () => {
    $('gld').close();
    gyC9 = gyA9 = gyT9 = '';
    if (gyL.length >= GYM && !gyL.some(gyMt)) {
      say(`가이드는 ${GYM}개까지 둘 수 있어요. 가이드 리스트에서 안 쓰는 것을 지우세요.`);
      return;
    }
    gyAll();
    {
      const e = gyL.findIndex(gyMt);
      if (e < 0) {
        gyL.push(gyNew());
        gyI = gyL.length - 1;
      } else {
        gyL[e] = gyNew();
        gyI = e;
      }
    }
    gyQ = 0;
    gyV = 0;
    gyC9 = '';
    gyClr();
    await gyOpenSeg();
    S.tab = 'gin';
    tabs();
    say('');
  },
  ty: d => {
    const g = gyG();
    if ((g.ty || 'fresh') === d.v) return;
    gyAll();
    g.ty = d.v;
    gyFlush();
    guide();
  },
  // 지금 가이드를 지우고 처음(직업 고르기)부터 다시 쓴다. 되돌리기로 되살릴 수 있다
  reset: async () => {
    if (!window.confirm('지금 가이드의 모든 구간과 내용을 지우고 처음부터 다시 작성할까요?\n위의 되돌리기로 되살릴 수 있어요.')) return;
    gyFlush();
    gyAll();
    gyL[gyI] = gyNew();
    gyQ = 0;
    gyV = 0;
    gyC9 = gyA9 = gyT9 = '';
    gyClr();
    await gyOpenSeg();
    S.tab = 'gin';
    tabs();
    say('가이드를 초기화했어요. 직업부터 다시 고르세요.');
  },
  lpage: d => {
    glP = +d.v;
    glD = -1;
    glU = 0;
    glDraw();
    $('glq').querySelector('.on')?.focus();
  },
  list: () => {
    gyFlush();
    glP = 0;
    glD = -1;
    glU = 0;
    glDraw();
    $('gld').showModal();
  },
  lopen: async d => {
    const i = +d.v;
    $('gld').close();
    if (i === gyI) return;
    gyFlush();
    gyI = i;
    gyQ = Math.max(
      0,
      gyL[i].sg.findIndex(s => s.st)
    );
    // 불러온 가이드는 가이드 보기로 연다(작성 화면은 [작성 화면]을 눌러서)
    if (!gyL[i].nw) {
      gyV = 1;
      mine = true;
      $('mine').classList.add('on');
    }
    await gyOpenSeg();
  },
  lask: d => {
    glD = +d.v;
    glDraw();
    $('gll').querySelector('[data-gd=ldel]')?.focus();
  },
  lno: () => {
    glD = -1;
    glDraw();
  },
  ldel: async d => {
    const i = +d.v,
      cur = i === gyI;
    if (!gyL[i]) return;
    gyFlush();
    gyRm.add(gySig(gyPack(gyL[i])));
    gyAll();
    gyL.splice(i, 1);
    if (!gyL.length) gyL = [gyNew()];
    if (i < gyI) gyI--;
    gyI = Math.min(gyI, gyL.length - 1);
    glD = -1;
    glU = 1;
    if (cur) {
      gyQ = 0;
      gyClr();
      await gyOpenSeg();
      if (gyG().nw) {
        S.tab = 'gin';
        tabs();
      }
    }
    gyFlush();
    guide();
    glDraw();
    $('glx').focus();
  },
  // GC TO POB: 지금 구간의 빌드를 PoB 코드로 복사한다
  gc2pob: async () => copy(await pobNow(), `${gyQ + 1}구간 빌드를 PoB 코드로 복사했어요. PoB의 Import/Export Build 칸에 붙여 넣으세요.`),
  lundo: async () => {
    glU = 0;
    await gyAct.undo({ all: 1 });
    gyFlush();
    guide();
    glDraw();
  },
  // 뒤에 빈 레벨이 있으면 거기에, 없으면 지금 구간을 반으로 나눈다
  split: async () => {
    const L = gyG().sg,
      z = L[L.length - 1],
      s = gySg();
    if (L.length >= 40) return;
    if (z.t >= 100 && s.t === s.f) {
      say('1레벨짜리 구간은 더 나눌 수 없어요.');
      return;
    }
    gyAll();
    if (z.t < 100) {
      L.push({ f: z.t + 1, t: 100, n: '', cm: {}, alt: {} });
      gyQ = L.length - 1;
    } else {
      const m = Math.floor((s.f + s.t) / 2);
      L.splice(gyQ + 1, 0, { f: m + 1, t: s.t, n: '', cm: {}, alt: {} });
      s.t = m;
      if (s.st) {
        gyFit();
        gyPut(1);
      }
      gyQ++;
    }
    gyFlush();
    await gyOpenSeg();
  },
  join: async () => {
    gyAll();
    const L = gyG().sg,
      s = gySg();
    if (gyQ) {
      L[gyQ - 1].t = s.t;
      L.splice(gyQ, 1);
      gyQ--;
    } else {
      L[1].f = s.f;
      L.splice(0, 1);
    }
    await gyOpenSeg();
    say('구간을 지웠어요. 레벨은 옆 구간에 합쳤고, 되돌리기로 살릴 수 있어요.');
  },
  // 추천 스킬 채우기: 이미 넣은 스킬과 보조 젬은 두고, 빈 곳에 이 구간 레벨까지 나오는 추천 젬만 채운다. 전직, 패시브, 장비는 건드리지 않는다
  rec: async () => {
    if (IM) {
      say('PoB로 불러온 구간에는 추천 스킬을 채울 수 없어요.');
      return;
    }
    NB.clear();
    gyAll();
    const lv = gySg().t,
      g = gyG(),
      nm0 = S.nm && topSkill() | 1,
      had = [...r.F, ...r.S.use].filter(z => !inPar(z) && !z.px),
      sp = z => [...(z.sup || []), ...(z.lin || [])].map(q => q.s),
      my = new Map(had.map(z => [z.g.n, sp(z)])),
      m0 = nm0 ? [] : r.U.main.map(q => q.s),
      K9 = gyClone(S),
      n0 = my.size + m0.length + [...my.values()].flat().length;
    delete K9.nm;
    if (!(await gyFill({ ...JSON.parse(S0), cls: S.cls, asc: S.asc, main: S.main, weapon: S.weapon, style: S.style, lv }))) return;
    gyFx = 1;
    let n1 = 0;
    try {
      const st = K.stages(r).rows,
        row = st.find(z => lv >= z.lv && lv <= z.to) || st[st.length - 1],
        fill = (A, B, x, n) => {
          const O = [...A],
            F = new Set(A.map(s => s.f || s.n));
          for (const s of gsFit(B, x)) {
            if (O.length >= n) break;
            const f = s.f || s.n;
            if (!F.has(f)) {
              F.add(f);
              O.push(s);
            }
          }
          return O.map(s => s.n);
        },
        so = { ...K9.so };
      const cap = x => (so[x.n] ??= gsD(lv)),
        gm = fill(m0, lv > 65 ? r.U.main.map(q => q.s) : row.g.map(q => q.s), r.P.g, cap(r.P.g)),
        F = [...r.F, ...r.S.use].filter(z => !inPar(z) && !z.px && gemLv(z.g) <= lv),
        gs = { ...K9.gs };
      for (const [n, L] of my) if (!F.some(z => z.g.n === n)) gs[n] = L.map(s => s.n);
      for (const z of F) gs[z.g.n] = fill(my.get(z.g.n) || [], sp(z), z.g, Math.max(0, cap(z.g) - kidsOf(z).length));
      const main = S.main,
        weapon = S.weapon;
      for (const k in S) delete S[k];
      Object.assign(S, K9, {
        main,
        weapon,
        hand: 1,
        gy: 1,
        lv,
        gm,
        gs,
        so,
        only: [...new Set([...(K9.only || []), ...F.map(z => z.g.n)])],
        dk: []
      });
      gen(1);
      n1 = r.U.main.length + [...r.F, ...r.S.use].filter(z => !inPar(z) && !z.px).reduce((a, z) => a + 1 + sp(z).length, 0);
    } finally {
      gyFx = 0;
    }
    g.tm = D.G[S.main].n;
    gyUT = Date.now();
    gyPut(1);
    gySum();
    if (nm0) gyNmOut();
    form();
    tabs();
    fit();
    say(
      n1 > n0 ? `${lv}레벨까지 나오는 추천 스킬과 보조 젬을 채웠어요. 마음에 안 들면 되돌리기를 누르세요.` : '더 채울 추천 스킬이 없어요.'
    );
  },
  recgear: () => grGo(document.querySelector('[data-gd=recgear]')),
  // 앞 구간(빌드가 있는 가장 가까운 구간)의 장비를 이 구간으로 그대로 가져온다
  prevgear: () => {
    const p = gyG()
      .sg.slice(0, gyQ)
      .reverse()
      .find(z => z.st);
    if (!p) return say('앞 구간에 장비가 없어요.');
    const t = gyRaw(gyG(), p.st);
    gyAll();
    gyUT = Date.now();
    for (const k of ['uw', 'ri', 'rn', 'iv', 'sn', 'fg', 'xu', 'jw', 'os', 'mt', 'tt']) S[k] = gyClone(t[k] || {});
    S.ch = t.ch ? gyClone(t.ch) : null;
    S.fl = t.fl ? gyClone(t.fl) : null;
    S.jx = gyClone(t.jx || []);
    S.sj = t.sj ? gyClone(t.sj) : null;
    S.ws = { ...S.ws, r: t.ws?.r ? gyClone(t.ws.r) : undefined, u: t.ws?.u ? gyClone(t.ws.u) : undefined };
    S.ed = { ...S.ed };
    if (t.ed?.rr) S.ed.rr = gyClone(t.ed.rr);
    else delete S.ed.rr;
    S.uni = 2;
    gShut();
    gsel = null;
    gen(1);
    gyPut(1);
    gySum();
    gear();
    guide();
    say(`${gyG().sg.indexOf(p) + 1}구간 장비를 가져왔어요. 되돌리기로 되돌릴 수 있어요.`);
  },
  nogear: () => {
    gyAll();
    gyUT = Date.now();
    for (const k of ['uw', 'ri', 'rn', 'iv', 'sn', 'fg', 'xu', 'jw', 'os']) S[k] = {};
    S.ch = null;
    S.fl = null;
    S.jx = [];
    S.sj = null;
    S.mt = {};
    S.tt = {};
    S.ws = { ...S.ws, r: undefined, u: undefined };
    S.ed = { ...S.ed };
    delete S.ed.rr;
    S.uni = 2;
    gShut();
    gsel = null;
    gen(1);
    gyPut(1);
    gySum();
    gear();
    guide();
    say('이 구간 장비를 모두 비웠어요. 되돌리기로 살릴 수 있어요.');
  },
  quest: () => tabGo('gq'),
  qrw: () => gqDlg(),
  lkadd: () => {
    const g = gyG();
    g.lk = [...(g.lk || []), { t: '', u: '' }].slice(0, 20);
    gyStore();
    $('t-gin').dataset.k = '';
    gyIntro();
    $('t-gin').querySelector('.gi-lkr:last-of-type input')?.focus();
  },
  lkdel: d => {
    const g = gyG();
    g.lk = (g.lk || []).filter((_, i) => i !== +d.v);
    gyStore();
    $('t-gin').dataset.k = '';
    gyIntro();
  },
  copy: async () => {
    gyFlush();
    const c = await gyEnc(gyG());
    copy(c, `가이드 코드가 복사되었습니다 (${c.length.toLocaleString()}자). 받은 사람은 가이드 코드 불러오기에 붙여 넣으면 됩니다.`);
  },
  imp: () => gyDlg()
};
const draw9 = () => {
  tabs();
  asc();
  info();
  if (sel) tip(E.N.get(sel));
  gems();
  gear();
  sets();
  paint();
};
document.addEventListener('click', e => {
  const b = e.target.closest('button[data-gd]');
  if (!b || b.disabled || !gyL || gyB) return;
  if (b.dataset.gd !== 'copy') say('');
  gyAct[b.dataset.gd]?.(b.dataset);
});
