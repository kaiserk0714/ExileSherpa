// ---- 게시판·문의·내정보. 남이 쓴 글자는 모두 esc로 막고 넣는다
const BD_MENU = [
  ['cm', '커뮤니티', [['notice', '공지사항'], ['free', '자유게시판'], ['quest', '필수 퀘스트'], ['build', '빌드 소개'], ['qna', '빌드 Q&A']]],
  ['sp', '지원', [['bug', '버그 제보'], ['msg', '문의하기']]]
];
// 빌드 공지는 묶음 밖 맨 위의 단독 메뉴다
const BD_NAME = Object.fromEntries([['build_notice', '공지사항'], ...BD_MENU.flatMap(g => g[2])]),
  // 빌드 태그를 쓰는 게시판: 1이면 꼭 골라야 한다. 서버가 /api/config에 buildTag를 줄 때만 켠다
  BD_TAG = { free: 0, qna: 1 },
  BD_ST = { received: '접수', checking: '확인 중', working: '작업 중', fixed: '완료' };
const bdEl = document.createElement('section'),
  bdD = document.createElement('dialog'),
  bdOpen = { cm: 0, sp: 0 };
let bdOn = 0,
  bdV = null,
  bdTyped = 0,
  bdSeq = 0;
const BD_LC = new Map(),
  BD_LK = 'posts?board=build_notice&page=1'; // 첫 화면이라 브라우저에도 남겨 두는 목록
try {
  const q = localStorage.getItem('poe2notice');
  if (q && JSON.parse(q).items) BD_LC.set(BD_LK, q);
} catch (e) {}
bdEl.id = 'bd';
bdEl.hidden = true;
$('main').append(bdEl);
bdD.className = 'dl au';
document.body.append(bdD);

async function bdApi(path, method, body) {
  const res = await (method ? fetch('/api/' + path, { method, headers: { 'content-type': 'application/json' }, body: JSON.stringify(body || {}) }) : apiGet(path));
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.code || 'server_error');
  return data;
}
const bdWhy = e =>
  e.message === 'banned' && auUser?.bannedUntil ? `${bdDate(auUser.bannedUntil, 1)}까지 이용이 제한되었습니다` : auMsg[e.message] || '서버에 연결하지 못했습니다. 잠시 뒤에 다시 시도해 주십시오';
// 오늘 글은 시각, 올해 글은 월-일, 그 전은 연-월-일
function bdDate(iso, full) {
  const d = new Date(iso),
    p = n => String(n).padStart(2, '0'),
    day = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`,
    hm = `${p(d.getHours())}:${p(d.getMinutes())}`,
    now = new Date();
  if (full) return `${day} ${hm}`;
  if (d.toDateString() === now.toDateString()) return hm;
  return d.getFullYear() === now.getFullYear() ? day.slice(5) : day;
}
const bdWho = a => (a?.id ? esc(a.nickname) : '<span>탈퇴한 사용자</span>');
// 목록 칸의 날짜: 날짜와 시각을 두 줄로 나눠 보여 준다
function bdDateCell(iso) {
  const d = new Date(iso),
    p = n => String(n).padStart(2, '0');
  return `<span class="dt">${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}</span><span class="tm">${p(d.getHours())}:${p(d.getMinutes())}</span>`;
}

function bdMenu() {
  const box = $('tabs');
  box.querySelectorAll('.bd-ng').forEach(n => n.remove());
  for (const [k, name, items] of BD_MENU) {
    const cur = bdOn && items.some(i => i[0] === bdV.board),
      open = bdOpen[k],
      n = document.createElement('div');
    n.className = 'ng bd-ng' + (open ? '' : ' cl');
    n.setAttribute('role', 'presentation');
    n.innerHTML =
      `<button type="button" class="tgp${cur ? ' cur' : ''}" data-bdg="${k}" aria-expanded="${!!open}"><span>${name}</span><i class="mw"></i><i class="ch" aria-hidden="true"></i></button>` +
      items.map(([i, t]) => `<button type="button" role="tab" data-bd="${i}" aria-selected="${!!bdOn && bdV.board === i}">${t}</button>`).join('');
    // 커뮤니티는 도움말 위, 지원은 맨 아래
    box.insertBefore(n, (k === 'cm' && $('m-help')?.parentNode) || null);
  }
  box.insertAdjacentHTML('afterbegin', `<button type="button" role="tab" class="solo bd-ng" data-bd="build_notice" aria-selected="${!!bdOn && bdV.board === 'build_notice'}">${BD_NAME.build_notice}</button>`);
  if (bdOn) box.querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-selected', 'false'));
  if (bdOn) box.querySelectorAll('.tgp[data-mg]').forEach(h => h.classList.remove('cur')); // 게시판을 볼 때는 탭 묶음에 현재 표시를 두지 않는다
  mnCur(); // 휴대폰 메뉴 옆 지금 위치
}
// 쓰던 내용이 있으면 화면을 옮기기 전에 묻는다
function bdLeave() {
  if (bdTyped && !window.confirm('화면을 옮기면 입력한 내용이 사라집니다. 옮길까요?')) return false;
  bdTyped = 0;
  return true;
}
function bdClose() {
  bdOn = 0;
  bdSeq++;
  mgL = '';
  bdEl.hidden = true;
  bdEl.innerHTML = '';
  bdEl.inert = false;
  $('main').classList.remove('bdm');
  bdMenu();
  if (history.state?.bd || /^#b=/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search);
}
// 새로고침하면 보던 게시판으로 돌아온다. 예전의 #b= 주소도 받는다
function bdBoot() {
  const h = new URLSearchParams(location.hash.slice(1)),
    s = h.has('b') ? { board: h.get('b'), id: h.get('id'), page: h.get('p') } : history.state?.bd || {},
    board = s.board;
  if (BD_NAME[board]) return bdGo({ board, id: +s.id || undefined, page: +s.page || undefined });
  // 첫 페이지에서 들어오면 맨 위 공지사항을 연다. 패치 노트로 온 때는 그대로 둔다
  else if (fromHome && S.tab !== 'news') return bdGo({ board: 'build_notice' });
}
function bdGo(v) {
  // 게시판을 새로 열 때만 그 묶음을 펼친다. 그 뒤에는 누르는 대로 접고 편다
  if (!bdOn || v.board !== bdV.board) for (const [k, , items] of BD_MENU) bdOpen[k] = items.some(i => i[0] === v.board) ? 1 : 0;
  // 게시판을 열면 빌드 쪽 묶음은 접는다
  if (!bdOn || v.board !== bdV.board) {
    MG = {};
    mgL = mgOf(curT());
    mgS();
    mgUp();
  }
  bdOn = 1;
  bdV = v;
  bdTyped = 0;
  bdEl.hidden = false;
  history.replaceState({ bd: { board: v.board, id: v.form ? 0 : v.id, page: v.page } }, '', location.pathname + location.search);
  $('main').classList.add('bdm');
  bdMenu();
  auNews(undefined, 1);
  return bdDraw();
}
const bdCode = '<label class="bd-cd"><span>인증 앱 6자리</span><input name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]{6}" placeholder="000000" required></label>';
const bdLoginBox = () => '<div class="bd-card bd-need"><b>로그인이 필요합니다</b><p class="dim">읽기는 로그인 없이, 쓰기는 로그인 후에 할 수 있습니다</p><button type="button" class="btn on" data-act="login">로그인</button></div>';
const bdPager = (page, count) =>
  count > 1
    ? `<div class="bd-pg">${Array.from({ length: count }, (_, i) => i + 1)
        .filter(n => n === 1 || n === count || Math.abs(n - page) < 5)
        .map(n => `<button type="button" class="btn${n === page ? ' on' : ''}" data-page="${n}">${n}</button>`)
        .join('')}</div>`
    : '';
const bdStatus = s => (BD_ST[s] ? `<i class="bd-st ${s}">${BD_ST[s]}</i>` : '');

async function bdDraw() {
  const seq = ++bdSeq,
    v = bdV,
    put = html => {
      if (seq !== bdSeq) return;
      bdEl.inert = false;
      bdEl.innerHTML = `<div class="bd-w">${html}</div>`;
    };
  // 새 화면을 받을 때까지 이전 화면을 두되 누를 수는 없게 한다
  bdEl.inert = true;
  try {
    if (v.board === 'quest') put(bdQuest(v));
    else if (v.board === 'msg') await bdMsg(v, put);
    else if (v.form) await bdForm(v, put);
    else if (v.id) await bdPost(v, put);
    else await bdList(v, put);
  } catch (e) {
    put(e.message === 'login_required' ? bdLoginBox() : `<p class="au-e">${bdWhy(e)}</p><button type="button" class="btn" data-act="list">목록</button>`);
  }
}
const bdBand = (name, extra, write) => `<div class="bd-h bd-bar"><h2>${name}</h2>${extra || ''}<span class="r">${write}</span></div>`,
  bdWrite = board =>
    (board === 'notice' || board === 'build_notice') && !auUser?.isAdmin ? '' : `<button type="button" class="btn on" data-act="new">${board === 'bug' ? '제보하기' : '글쓰기'}</button>`,
  bdNotice = board => board === 'notice' || board === 'build_notice',
  bdPublic = board => (board === 'bug' ? '<span class="dim">모두에게 공개됩니다</span>' : ''),
  bdQuery = v => (v.q ? `&q=${encodeURIComponent(v.q)}&by=${v.by}` : ''),
  bdSearch = v =>
    `<span class="bd-sr"><select data-find data-by aria-label="검색 대상">${[['title', '제목'], ['body', '내용'], ['who', '작성자']].map(([k, t]) => `<option value="${k}"${v.by === k ? ' selected' : ''}>${t}</option>`).join('')}</select><input type="search" data-find data-q maxlength="15" placeholder="검색어" aria-label="검색어" value="${esc(v.q || '')}"></span>`,
  bdChip = (key, text, on) => `<button type="button" class="btn${on ? ' on' : ''}" data-cls="${key}">${text}</button>`,
  // 댓글이 하나라도 있으면 답변이 달린 질문으로 본다
  bdAnswer = n => `<i class="bd-st${n ? ' fixed' : ' checking'}">${n ? '답변 완료' : '답변 대기'}</i>`,
  bdSkill = n => {
    const g = D.G.find(x => x.n === n);
    return g ? gn(g) : n;
  },
  bdKind = x => (x ? `${esc(cn(x.c))} · ${esc(cn(x.a))} · ${esc(bdSkill(x.k))}` : '직업 · 전직 · 스킬');
const bdPath = v => `posts?board=${v.board}&page=${v.page || 1}${bdQuery(v)}`;
// 로그인 여부를 알게 된 뒤 글쓰기 버튼을 맞춘다. 목록은 이미 받은 것으로 다시 그린다
function bdAgain() {
  if (!bdOn || bdTyped) return;
  const v = bdV,
    old = BD_LC.get(bdPath(v));
  if (v.board === 'msg' || v.form || v.id) bdDraw();
  else if (old) bdRows(v, JSON.parse(old), html => (bdEl.innerHTML = `<div class="bd-w">${html}</div>`));
}
// 받은 목록은 기억해 두고 먼저 보여 준 뒤, 새로 받은 것이 다르면 바꾼다
async function bdList(v, put) {
  const path = bdPath(v),
    old = BD_LC.get(path);
  if (old) bdRows(v, JSON.parse(old), put);
  const r = await bdApi(path),
    now = JSON.stringify(r);
  if (now === old) return;
  BD_LC.set(path, now);
  try {
    if (path === BD_LK) localStorage.setItem('poe2notice', now);
  } catch (e) {}
  bdRows(v, r, put);
}
function bdRows(v, r, put) {
  const write = bdWrite(v.board),
    qna = v.board === 'qna';
  if (v.board === 'build') return bdCards(v, r, write, put);
  const row = p =>
    `<tr${p.pinned ? ' class="pin"' : ''} data-row data-who="${esc(p.author?.nickname || '')}" data-cls="${qna ? (p.commentCount ? 'done' : 'wait') : ''}"><td class="n">${p.pinned ? '<i class="bd-badge">고정</i>' : (p.no ?? p.id)}</td>${qna ? `<td class="c-st">${bdAnswer(p.commentCount)}</td>` : ''}<td>${bdStatus(p.status)}<button type="button" class="t" data-post="${p.id}">${esc(p.title)}</button>${p.commentCount ? `<b>[${p.commentCount}]</b>` : ''}</td>${qna ? `<td class="c-tg">${p.tag?.id ? `<button type="button" data-tag="${p.tag.id}">${esc(p.tag.title)}</button>` : '-'}</td>` : ''}<td class="s">${bdWho(p.author)}</td><td class="d">${bdDateCell(p.createdAt)}</td><td class="v">${p.views ?? 0}<td class="v">${p.likes ?? 0}</td></tr>`;
  put(
    bdBand(BD_NAME[v.board], bdPublic(v.board), write) +
      `<div class="bd-flt">${qna ? bdChip('', '전체', 1) + bdChip('wait', '답변 대기') + bdChip('done', '답변 완료') : ''}${bdSearch(v)}</div>` +
      `<table class="bd-t"><tr><th class="n">번호</th>${qna ? '<th class="c-st">상태</th>' : ''}<th>제목</th>${qna ? '<th class="c-tg">태그한 빌드</th>' : ''}<th class="s">글쓴이</th><th class="d">날짜</th><th class="v">조회</th><th class="v">추천</th></tr>${
        [...r.items].sort((a, b) => !!b.pinned - !!a.pinned).map(row).join('') || `<tr><td colspan="${qna ? 8 : 6}" class="e dim">${v.q ? '검색 결과가 없습니다' : '아직 글이 없습니다'}</td></tr>`
      }</table>` +
      (bdPager(r.page, r.pageCount) || '<div class="bd-pg"><button type="button" class="btn on" data-page="1">1</button></div>')
  );
}
// 가이드 코드가 있는 글의 빌드 카드
function bdBuild(b, ask) {
  if (!b?.buildCode) return '';
  const x = bdSplit(b.buildCode)[2],
    buttons = bdGuide(b.buildCode)
      ? `<button type="button" class="btn on" data-act="gopen">빌드 열기</button><button type="button" class="btn" data-act="gpob">PoB 코드</button>${ask ? '<button type="button" class="btn" data-act="ask">질문하기</button>' : ''}`
      : '<button type="button" class="btn" data-act="copy">코드 복사</button><button type="button" class="btn on" data-act="open">이 빌드 열기</button>';
  return `<div class="bd-bld"><div class="i"><small class="dim">${bdKind(x)}</small><b>${esc(b.title)}</b></div><div class="d"><b>${x?.d ? fm(x.d) : '-'}</b> <small class="dim">예상 DPS</small></div><div class="bt">${buttons}</div></div>`;
}
async function bdPost(v, put) {
  const { post: p, comments, near } = await bdApi(`posts/${v.id}${bdQuery(v).replace('&', '?')}`),
    qna = v.board === 'qna';
  v.post = p;
  // 질문 글은 태그한 빌드를 카드로 보인다
  v.build = v.board === 'build' ? p : p.tag?.id ? p.tag : null;
  const nav = k => (near?.[k] ? `data-post="${near[k]}"` : 'disabled');
  const info = bdSplit(v.build?.buildCode)[2],
    chip = v.board === 'build' && info ? `<i class="bd-st">${esc(cn(info.c))}</i>` : qna ? bdAnswer(comments.length) : p.pinned ? '<i class="bd-badge">고정</i>' : bdStatus(p.status),
    badge = c =>
      qna && c.author?.id && c.author.id === p.tag?.author?.id ? '<i class="bd-badge">빌드 작성자</i>' : c.author?.id && c.author.id === p.author?.id ? '<i class="bd-badge">작성자</i>' : '',
    count = qna ? '답변' : '댓글',
    other = auUser && p.author?.id !== auUser.id && !p.author?.isAdmin && !bdNotice(v.board); // 운영자 글은 서버가 신고를 거절한다
  put(
    bdBand(BD_NAME[v.board], bdPublic(v.board), bdWrite(v.board)) +
      `<article class="bd-box"><header class="bd-ph"><div class="h"><div class="tt">${chip}<h3>${esc(p.title)}</h3></div><p class="dim">${bdWho(p.author)} · ${bdDate(p.createdAt, 1)} · <span>조회</span> ${p.views ?? 0} · <span>추천</span> <span data-lk>${p.likes ?? 0}</span> · <span>${count}</span> ${comments.length}</p></div>
<div class="bd-nav"><button type="button" class="btn" ${nav('prev')}>‹ <span>이전글</span></button><button type="button" class="btn" data-act="list">목록</button><button type="button" class="btn" ${nav('next')}><span>다음글</span> ›</button></div></header><div class="bd-pb">` +
      (p.tag ? `<p class="bd-tag"><span>${p.tag.id ? '질문 대상' : '태그한 빌드'}</span>: ${p.tag.id ? `<b>@${bdWho(p.tag.author)}</b> · <button type="button" data-tag="${p.tag.id}">${esc(p.tag.title)}</button>` : '<span>삭제된 빌드</span>'}</p>` : '') +
      bdBuild(v.build, v.board === 'build') +
      (p.blind ? '<p class="au-warn">임시 블라인드된 글입니다.</p>' : '') +
      `<div class="bd-body">${esc(p.body)}</div>` +
      `<div class="bd-act"><button type="button" class="btn bd-like${p.liked ? ' on' : ''}" data-act="like">▲ <span>추천</span> <span data-lk>${p.likes ?? 0}</span></button><span class="r">${p.pinned && auUser?.isAdmin ? '<button type="button" class="btn" data-act="unpin">고정 해제</button>' : ''}${p.canEdit ? '<button type="button" class="btn" data-act="edit">수정</button><button type="button" class="btn" data-act="del">삭제</button>' : ''}${other ? `<button type="button" class="btn" data-report="posts/${p.id}">신고</button>` : ''}</span></div>` +
      (v.board === 'bug' && auUser?.isAdmin
        ? `<form data-bdf="status" class="bd-row"><select name="status">${Object.entries(BD_ST).map(([k, t]) => `<option value="${k}"${p.status === k ? ' selected' : ''}>${t}</option>`).join('')}</select><button class="btn">상태 바꾸기</button><p class="au-e" role="alert"></p></form>`
        : '') +
      `</div></article><section class="bd-box"><header class="bd-ph"><b><span>${count}</span> ${comments.length}</b></header><div class="bd-pb">${bdThread(
          comments,
          (c, sub) =>
            `<div class="bd-cm${sub ? ' re' : ''}"><p><b>${bdWho(c.author)}</b>${badge(c)}<small class="dim">${bdDate(c.createdAt, 1)}</small>${c.blind ? '<small class="dim">임시 블라인드</small>' : ''}<span class="r">${auUser && !sub ? `<button type="button" data-re="${c.id}">답글</button>` : ''}${c.canDelete ? `<button type="button" data-delc="${c.id}">삭제</button>` : ''}${auUser && c.author?.id !== auUser.id && !c.author?.isAdmin ? `<button type="button" data-report="comments/${c.id}">신고</button>` : ''}</span></p><div class="bd-b">${esc(c.body)}</div></div>`
        )}` +
      (auUser
        ? `<form data-bdf="comment" class="bd-cf"><textarea name="body" rows="2" maxlength="1000" placeholder="${qna ? '답변 입력' : '댓글 입력'}" required></textarea><button class="btn on">${qna ? '답변 등록' : '댓글 등록'}</button><p class="au-e" role="alert"></p></form>`
        : '<p class="dim">댓글은 로그인 후에 쓸 수 있습니다</p>') +
      '</div></section>'
  );
}
// 댓글 아래에 대댓글을 붙인다. 부모가 지워진 대댓글은 '삭제된 댓글' 아래에 모은다
function bdThread(list, draw) {
  const top = list.filter(c => !c.parentId),
    ids = new Set(top.map(c => c.id)),
    under = id => list.filter(c => c.parentId === id).map(c => draw(c, 1)).join(''),
    gone = [...new Set(list.filter(c => c.parentId && !ids.has(c.parentId)).map(c => c.parentId))];
  return [...top.map(c => [c.id, draw(c)]), ...gone.map(id => [id, '<div class="bd-cm"><p class="dim">삭제된 댓글</p></div>'])]
    .sort((a, b) => a[0] - b[0])
    .map(([id, html]) => html + under(id))
    .join('');
}
// 답글 입력칸은 한 번에 하나만 연다. 다시 누르면 닫는다
function bdReply(b) {
  const box = b.closest('.bd-cm'),
    open = bdEl.querySelector('.bd-rf'),
    same = open?.dataset.of === b.dataset.re;
  open?.remove();
  if (same) return;
  box.insertAdjacentHTML(
    'afterend',
    `<form data-bdf="comment" class="bd-cf bd-rf" data-of="${b.dataset.re}"><input type="hidden" name="parentId" value="${b.dataset.re}"><textarea name="body" rows="2" maxlength="1000" placeholder="답글 입력" required></textarea><button class="btn on">답글 등록</button><p class="au-e" role="alert"></p></form>`
  );
  box.nextElementSibling.querySelector('textarea').focus();
}
// 신고 사유를 고르는 창
function bdReport(path) {
  bdAsk('신고', '', '신고', () => bdSend(path + '/report', 'POST', { reason: bdD.querySelector('[name=reason]:checked').value }));
  bdD.querySelector('form').insertAdjacentHTML(
    'afterbegin',
    Object.entries(AD_REASON)
      .map(([k, t], i) => `<label><input type="radio" name="reason" value="${k}"${i ? '' : ' checked'}> <span>${t}</span></label>`)
      .join('') + '<p class="dim">이유 없이 반복 신고하면 이용이 제한될 수 있습니다.</p>'
  );
}
// 글쓰기 자동 입력 확인 (Turnstile)
let bdTs = null;
function bdCaptcha() {
  const box = bdEl.querySelector('#bd-cap');
  if (!box) return;
  bdTs ||= new Promise((ok, no) => {
    const s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    s.onload = ok;
    s.onerror = () => {
      bdTs = null;
      s.remove();
      no(new Error('captcha'));
    };
    document.head.append(s);
  });
  bdTs.then(() => box.isConnected && (box.dataset.w = window.turnstile.render(box, { sitekey: auCfg.captchaSiteKey, theme: 'dark' }))).catch(e => console.warn(e));
}
const bdGuide = c => /^\s*ESG\d+-/.test(c),
  // 저장 모양: 가이드 코드, INFO(카드 정보), POB(PoB 코드)
  bdSplit = c => {
    const [head, pob] = (c || '').split('\nPOB:'),
      [code, info] = head.split('\nINFO:');
    let i = null;
    try {
      i = JSON.parse(info || 'null');
    } catch (e) {}
    return [code, pob, i];
  };
// 빌드 소개 목록: 직업 단추, 제목 검색, 카드. 글이 없으면 빈 카드 한 칸
function bdCards(v, r, write, put) {
  const posts = r.items,
    info = posts.map(p => bdSplit(p.buildCode)[2]),
    card = (p, x) =>
      `<div class="bd-bcard" data-row data-who="${esc(p.author?.nickname || '')}" data-cls="${x ? esc(x.c) : ''}" data-asc="${x ? esc(x.a) : ''}"><small class="dim">${bdKind(x)}</small><button type="button" class="t" data-post="${p.id}">${esc(p.title)}</button><div class="m"><span><b>${x?.d ? fm(x.d) : '-'}</b> <small class="dim">예상 DPS</small></span><small class="dim">${bdWho(p.author)} · <span>조회</span> ${p.views ?? 0} · <span>추천</span> ${p.likes ?? 0} · <span>댓글</span> ${p.commentCount}</small></div></div>`,
    empty =
      `<div class="bd-bcard none"><small class="dim">직업 · 전직 · 스킬</small><span class="t dim">${v.q ? '검색 결과가 없습니다' : '아직 글이 없습니다'}</span><div class="m"><span><b>-</b> <small class="dim">예상 DPS</small></span></div></div>`;
  v.cards = posts;
  put(
    bdBand(BD_NAME[v.board], '', write) +
      `<div class="bd-flt"><button type="button" class="btn" data-ascbtn>전직 선택</button>${bdSearch(v)}</div>${bdAscPop()}` +
      `<div class="bd-grid">${posts.map((p, i) => card(p, info[i])).join('')}${empty}</div>${bdPager(r.page, r.pageCount)}`
  );
  bdFind();
}
// 직업마다 한 줄씩 전직을 늘어놓은 표
const bdAscPop = () =>
  `<div class="bd-popw"><div class="bd-pop" hidden><div><b></b><button type="button" data-pick="">전체</button></div>${D.C.map(c => `<div><b>${esc(cn(c.n))}</b>${c.as_.map(([a]) => `<button type="button" data-pick="${esc(a)}">${esc(cn(a))}</button>`).join('')}</div>`).join('')}</div></div>`;
// 고른 직업에 맞는 카드만 보이고, 하나도 없으면 빈 카드를 보인다
function bdFind() {
  const c = bdEl.querySelector('.bd-flt [data-cls].on')?.dataset.cls || '',
    a = bdEl.querySelector('[data-ascbtn]')?.dataset.v || '';
  let n = 0;
  bdEl.querySelectorAll('[data-row]').forEach(e => {
    e.hidden = (c && e.dataset.cls !== c) || (a && e.dataset.asc !== a);
    n += !e.hidden;
  });
  const none = bdEl.querySelector('.bd-bcard.none');
  if (none) none.hidden = n > 0;
}
const bdOpts = (list, cur) => list.map(i => `<option value="${i.id}"${i.id === cur ? ' selected' : ''}>${esc(i.title)} · ${esc(i.author?.nickname || '')}</option>`).join('');
async function bdForm(v, put) {
  if (!auUser) return put(bdLoginBox());
  const p = v.id ? v.post : null,
    msg = v.board === 'msg',
    tagged = auCfg.buildTag && v.board in BD_TAG;
  let tag = '';
  if (tagged) {
    const r = await bdApi('posts?board=build&page=1'),
      cur = p?.tag?.id || v.tag,
      list = cur && !r.items.some(i => i.id === cur) ? [p ? p.tag : v.tagPost, ...r.items] : r.items;
    v.tagPage = 1;
    tag = `<label for="bd-tg">빌드 태그</label><div class="bd-row top"><select id="bd-tg" name="tagId"${BD_TAG[v.board] ? ' required' : ''}><option value="">${BD_TAG[v.board] ? '태그할 빌드를 골라 주십시오' : '선택 안 함'}</option>${bdOpts(list, cur)}</select>${r.pageCount > 1 ? '<button type="button" class="btn" data-act="more">더 보기</button>' : ''}</div>`;
  }
  put(
    `<div class="bd-h"><h2><span>${BD_NAME[v.board]}</span> · <span>${p ? '수정' : '글쓰기'}</span></h2>${msg ? '<span class="dim">보낸 사람과 운영자만 볼 수 있습니다</span>' : ''}</div>
<form data-bdf="write" class="bd-card"><label for="bd-ti">제목</label><input id="bd-ti" name="title" maxlength="49" required value="${p ? esc(p.title) : ''}">${tag}<label for="bd-bo">내용</label><textarea id="bd-bo" name="body" rows="12" maxlength="10000" required>${p ? esc(p.body) : ''}</textarea>` +
      (v.board !== 'build' ? '' : `<label for="bd-bc">가이드 코드</label><div class="bd-row top"><textarea id="bd-bc" name="buildCode" rows="3" maxlength="100000" placeholder="ESG2-로 시작하는 가이드 코드 붙여넣기">${p ? esc(bdSplit(p.buildCode)[0]) : ''}</textarea></div>`) +
      (bdNotice(v.board) && auUser.isAdmin ? `<label class="bd-pin"><input type="checkbox" name="pinned"${p?.pinned ? ' checked' : ''}> <span>상단 고정</span></label>` : '') +
      (!p && auCfg.captchaSiteKey && ['free', 'build', 'qna'].includes(v.board) ? '<div id="bd-cap"></div>' : '') +
      `<div class="bd-row"><button type="button" class="btn" data-act="cancel">취소</button><button class="btn on">${p ? '저장' : '등록'}</button></div><p class="au-e" role="alert"></p></form>`
  );
  bdCaptcha();
}
async function bdMsg(v, put) {
  if (!auUser) return put(`<div class="bd-h"><h2>문의하기</h2></div>${bdLoginBox()}`);
  if (v.form) return bdForm(v, put);
  if (!v.id) {
    const r = await bdApi('messages?page=' + (v.page || 1));
    return put(
      bdBand('문의하기', '<span class="dim">보낸 사람과 운영자만 볼 수 있습니다</span>', '<button type="button" class="btn on" data-act="new">문의 쓰기</button>') +
        (r.items.length
          ? `<table class="bd-t"><tr><th class="mt">제목</th><th class="s">보낸 사람</th><th class="d">날짜</th></tr>${r.items
              .map(m => `<tr><td><button type="button" data-post="${m.id}">${esc(m.title)}</button>${m.replyCount ? `<b>[${m.replyCount}]</b>` : ''}</td><td class="s">${bdWho(m.author)}</td><td class="d">${bdDate(m.createdAt)}</td></tr>`)
              .join('')}</table>${bdPager(r.page, r.pageCount)}`
          : '<p class="bd-card dim">보낸 문의가 없습니다</p>')
    );
  }
  const { message: m, replies } = await bdApi('messages/' + v.id);
  put(
    bdBand('문의하기', '', '') +
      `<article class="bd-box"><header class="bd-ph"><div class="h"><div class="tt"><h3>${esc(m.title)}</h3></div><p class="dim">${bdWho(m.author)} · ${bdDate(m.createdAt, 1)}</p></div><div class="bd-nav"><button type="button" class="btn" data-act="list">목록</button></div></header><div class="bd-pb"><div class="bd-body">${esc(m.body)}</div></div></article>` +
      `<section class="bd-box"><header class="bd-ph"><b><span>답장</span> ${replies.length}</b></header><div class="bd-pb">${replies
        .map(c => `<div class="bd-cm"><p><b>${bdWho(c.author)}</b>${c.author.isAdmin ? '<i class="bd-badge">운영자</i>' : ''}<small class="dim">${bdDate(c.createdAt, 1)}</small></p><div class="bd-b">${esc(c.body)}</div></div>`)
        .join('')}<form data-bdf="reply" class="bd-cf"><textarea name="body" rows="3" maxlength="10000" placeholder="답장 입력" required></textarea><button class="btn on">답장 보내기</button><p class="au-e" role="alert"></p></form></div></section>`
  );
}
// 인증한 지 30분이 지나 서버가 번호를 달라고 할 때만 창을 띄워 받고 같은 요청을 다시 보낸다
async function bdSend(path, method, body) {
  BD_LC.clear();
  try {
    return await bdApi(path, method, body);
  } catch (err) {
    if (err.message !== 'code_required') throw err;
  }
  return new Promise((ok, no) => {
    const d = document.createElement('dialog');
    d.className = 'dl au';
    d.innerHTML = `<div class="au-h"><h2>인증</h2><button type="button" class="btn" data-x="1" aria-label="닫기">✕</button></div><form>${bdCode}<p class="au-e" role="alert"></p><button class="btn on au-go">확인</button></form>`;
    d.onclick = e => e.target.closest('[data-x]') && d.close();
    d.onclose = () => {
      d.remove();
      no(new Error('cancel'));
    };
    d.onsubmit = async e => {
      e.preventDefault();
      const b = d.querySelector('.au-go');
      b.disabled = true;
      try {
        ok(await bdApi(path, method, { ...body, code: e.target.code.value }));
        d.close();
      } catch (err) {
        d.querySelector('.au-e').textContent = bdWhy(err);
        b.disabled = false;
      }
    };
    document.body.append(d);
    d.showModal();
    d.querySelector('input').focus();
  });
}
// 확인하고 실행하는 창 (삭제, 탈퇴). 탈퇴는 항상 번호를 받는다
// 누른 버튼에 '처리 중' 표시. 돌려주는 함수로 되돌린다
function bdBusy(b) {
  const t = b.textContent;
  b.disabled = true;
  b.textContent = '처리 중…';
  return () => ((b.disabled = false), (b.textContent = t));
}
// 누르는 즉시 숫자를 바꾸고 서버 답에 맞춘다. 실패하면 되돌린다
function bdLike(v) {
  const p = v.post;
  if (p.liking) return;
  const was = [p.likes ?? 0, !!p.liked],
    show = (n, on) => {
      p.likes = n;
      p.liked = on;
      if (bdV !== v || v.post !== p) return;
      bdEl.querySelectorAll('[data-lk]').forEach(x => (x.textContent = n));
      bdEl.querySelector('.bd-like')?.classList.toggle('on', on);
    };
  p.liking = 1;
  show(was[0] + (was[1] ? -1 : 1), !was[1]);
  BD_LC.clear();
  bdSend(`posts/${v.id}/like`, 'POST')
    .then(
      r => show(r.likes, r.liked),
      err => (show(...was), say(bdWhy(err)))
    )
    .finally(() => (p.liking = 0));
}
function bdAsk(title, text, label, run, code) {
  bdD.className = 'dl au';
  bdD.innerHTML = `<div class="au-h"><h2>${title}</h2><button type="button" class="btn" data-x="1" aria-label="닫기">✕</button></div>${text}<form>${code ? bdCode : ''}<p class="au-e" role="alert"></p><button class="btn on au-go">${label}</button></form>`;
  bdD.onsubmit = async e => {
    e.preventDefault();
    const b = e.target.querySelector('.au-go'),
      free = bdBusy(b);
    try {
      await run(e.target.code?.value);
      bdD.close();
    } catch (err) {
      bdD.querySelector('.au-e').textContent = err.message === 'cancel' ? '' : bdWhy(err);
      free();
    }
  };
  bdD.showModal();
  bdD.querySelector('input')?.focus();
}
const BD_NEWS = { tag: '빌드 태그', comment: '댓글', reply: '답장', message: '새 문의', notice: '쪽지' };
function bdMe() {
  bdD.onsubmit = null;
  bdD.className = 'dl au au-me';
  const tabs = [['news', '새 소식'], ...(auCfg.mine ? [['posts', '내 글'], ['comments', '내 댓글']] : [])];
  bdD.innerHTML = `<div class="au-h"><h2>${esc(auUser.nickname)}</h2>${auUser.createdAt ? `<small class="dim"><span>가입</span> ${bdDate(auUser.createdAt, 1).slice(0, 10)}</small>` : ''}<button type="button" class="btn" data-x="1" aria-label="닫기">✕</button></div><div class="bd-tabs" role="tablist">${tabs.map(([k, t]) => `<button type="button" role="tab" data-tab="${k}"><span>${t}</span></button>`).join('')}</div><div class="bd-list"></div><div class="bd-foot"><button type="button" class="btn" data-me="msg">문의하기</button><button type="button" class="btn q" data-me="quit">탈퇴</button></div>`;
  bdD.showModal();
  bdTab('news');
}
const bdItem = (i, kind, sub, on) =>
  `<div class="bd-it${on ? ' new' : ''}">${kind ? `<span class="k">${kind}</span>` : ''}<div><button type="button" data-go="${i.id}" data-board="${i.board}">${esc(i.title)}</button><small class="dim">${sub}</small></div>${on ? '<i></i>' : ''}</div>`;
// 새 소식은 목록을 보여 준 뒤 읽음으로 바꾸고, 내 글·내 댓글은 쪽을 이어 붙인다
async function bdTab(tab, page = 1) {
  const box = bdD.querySelector('.bd-list');
  bdD.querySelectorAll('[data-tab]').forEach(n => n.setAttribute('aria-selected', n.dataset.tab === tab));
  box.dataset.on = tab;
  if (page === 1) box.innerHTML = '';
  const none = '<p class="dim">아직 없습니다</p>';
  try {
    if (tab === 'news') {
      if (!auCfg.news) return void (box.innerHTML = none);
      const r = await auApi('me/news');
      if (box.dataset.on !== tab) return;
      box.innerHTML = r.items.map(i => (i.type === 'notice' ? `<div class="bd-it${i.new ? ' new' : ''}"><span class="k">쪽지</span><div><b>${esc(i.note || '이용이 제한되었습니다')}</b><small class="dim"><span>운영자</span> · ${bdDate(i.createdAt)}${i.bannedUntil ? ` · <span>정지 끝</span> ${bdDate(i.bannedUntil, 1)}` : ''}</small></div></div>` : bdItem(i, BD_NEWS[i.type], `${bdWho(i.author)} · ${bdDate(i.createdAt)}${i.buildTitle ? ` · <span>태그한 빌드</span>: ${esc(i.buildTitle)}` : ''}`, i.new))).join('') || none;
      const n = bdD.querySelector('[data-tab="news"]');
      n.querySelector('em')?.remove();
      if (r.unread) n.insertAdjacentHTML('beforeend', `<em>${r.unread}</em>`);
      if (r.unread) await bdApi('me/news/read', 'POST');
      auUnread = 0;
      return auNews(false);
    }
    const r = await bdApi(`me/${tab}?page=${page}`);
    if (box.dataset.on !== tab) return;
    box.querySelector('[data-more]')?.remove();
    box.insertAdjacentHTML(
      'beforeend',
      r.items.map(i => bdItem(i, '', `${BD_NAME[i.board]} · ${bdDate(i.createdAt)}${i.body ? ` · ${esc(i.body.slice(0, 60))}` : ''}`)).join('') +
        (r.page < r.pageCount ? `<button type="button" class="btn" data-more="${r.page + 1}">더 보기</button>` : page === 1 && !r.items.length ? none : '')
    );
  } catch (e) {
    box.textContent = bdWhy(e);
  }
}
bdD.addEventListener('click', async e => {
  if (e.target.closest('[data-x]')) return bdD.close();
  const go = e.target.closest('[data-go]'),
    more = e.target.closest('[data-more]'),
    tab = e.target.closest('[data-tab]');
  if (tab) return bdTab(tab.dataset.tab);
  if (more) return bdTab(bdD.querySelector('.bd-list').dataset.on, +more.dataset.more);
  if (go) {
    bdD.close();
    if (bdLeave()) bdGo({ board: go.dataset.board, id: +go.dataset.go });
    return;
  }
  const k = e.target.closest('[data-me]')?.dataset.me;
  if (!k) return;
  bdD.close();
  if (k === 'msg') {
    if (bdLeave()) bdGo({ board: 'msg' });
  } else
    bdAsk(
      '탈퇴',
      '<p class="au-warn">탈퇴하면 되돌릴 수 없습니다.</p><p>글, 댓글, 문의는 남고 "탈퇴한 사용자"로 표시됩니다. 지우려는 글은 먼저 삭제해 주십시오.</p><p>아이디와 닉네임은 다시 사용할 수 없습니다.</p>',
      '탈퇴하기',
      async code => {
        await bdApi('me', 'DELETE', { code });
        auUser = null;
        auTop();
        if (bdOn) bdGo({ board: bdV.board });
      },
      true
    );
});

bdEl.addEventListener('click', e => {
  // 빌드 카드와 목록 줄은 빈 곳을 눌러도 글이 열린다
  const b = e.target.closest('button') || e.target.closest('.bd-bcard, .bd-t tr')?.querySelector('[data-post]');
  if (!b || b.form?.dataset.bdf && b.type === 'submit') return;
  const v = bdV,
    board = v.board;
  if (b.dataset.post) return bdGo({ board, id: +b.dataset.post, page: v.page, q: v.q, by: v.by });
  if (b.dataset.tag) return bdGo({ board: 'build', id: +b.dataset.tag });
  if (b.dataset.page) return bdGo({ board, page: +b.dataset.page, q: v.q, by: v.by });
  if (b.dataset.report) return bdReport(b.dataset.report);
  if (b.dataset.delc)
    return bdAsk('댓글 삭제', '<p>삭제하면 되돌릴 수 없습니다.</p>', '삭제', async () => {
      await bdSend('comments/' + b.dataset.delc, 'DELETE');
      bdDraw();
    });
  if (b.dataset.re) return bdReply(b);
  if (b.dataset.ascbtn !== undefined) {
    const pop = bdEl.querySelector('.bd-pop');
    pop.hidden = !pop.hidden;
    return;
  }
  if (b.dataset.pick !== undefined) {
    const top = bdEl.querySelector('[data-ascbtn]');
    top.dataset.v = b.dataset.pick;
    top.textContent = b.dataset.pick ? cn(b.dataset.pick) : '전직 선택';
    top.classList.toggle('on', !!b.dataset.pick);
    bdEl.querySelectorAll('[data-pick]').forEach(n => n.classList.toggle('on', n === b));
    bdEl.querySelector('.bd-pop').hidden = true;
    return bdFind();
  }
  if (b.dataset.cls !== undefined) {
    bdEl.querySelectorAll('.bd-flt .btn').forEach(n => n.classList.toggle('on', n === b));
    return bdFind();
  }
  if (b.dataset.open) v.build = v.cards.find(p => p.id === +b.dataset.open);
  const act = b.dataset.open ? 'gopen' : b.dataset.act;
  if (act === 'login') auLogin();
  else if (act === 'list') bdGo({ board, page: v.page, q: v.q, by: v.by });
  else if (act === 'new') (auUser ? bdGo({ board, form: 1 }) : auLogin());
  else if (act === 'cancel') {
    if (bdLeave()) bdGo(v.id ? { board, id: v.id } : { board });
  } else if (act === 'edit') bdGo({ board, id: v.id, post: v.post, form: 1 });
  else if (act === 'del')
    bdAsk('글 삭제', '<p>삭제하면 되돌릴 수 없습니다. 댓글도 함께 삭제됩니다.</p>', '삭제', async () => {
      await bdSend('posts/' + v.id, 'DELETE');
      bdGo({ board });
    });
  else if (act === 'unpin') {
    const free = bdBusy(b);
    bdSend('posts/' + v.id, 'PATCH', { title: v.post.title, body: v.post.body, buildCode: '', pinned: false }).then(
      () => bdDraw(),
      err => (free(), say(bdWhy(err)))
    );
  }
  else if (act === 'more') {
    bdApi('posts?board=build&page=' + ++v.tagPage)
      .then(r => {
        bdEl.querySelector('#bd-tg').insertAdjacentHTML('beforeend', bdOpts(r.items.filter(i => !bdEl.querySelector(`#bd-tg option[value="${i.id}"]`))));
        if (r.page >= r.pageCount) b.remove();
      })
      .catch(e => (bdEl.querySelector('.au-e').textContent = bdWhy(e)));
  } else if (act === 'copy') copy(v.build.buildCode, '빌드 코드를 복사했습니다.');
  else if (act === 'open') {
    bdClose();
    tabGo('asc').then(() => {
      $('imp').click();
      $('dlgt').value = v.build.buildCode;
      $('dlgo').click();
    });
  } else if (act === 'gopen') {
    const code = bdSplit(v.build.buildCode)[0];
    bdClose();
    tabGo('gin').then(async () => {
      gyDlg();
      $('gyt').value = code;
      await $('gyt').oninput();
      $('gyo').click();
    });
  } else if (act === 'gpob') {
    const [code, pob] = bdSplit(v.build.buildCode),
      done = 'PoB 코드가 복사되었습니다. PoB의 Import/Export Build 칸에 붙여 넣으십시오.';
    if (pob) copy(pob, done);
    else
      gyCopyPob(code, () => say(done)).catch(e => {
        console.warn(e);
        say('PoB 코드로 바꾸지 못했습니다');
      });
  } else if (act === 'ask') {
    if (!auUser) return auLogin();
    bdGo({ board: 'qna', form: 1, tag: v.build.id, tagPost: { id: v.build.id, title: v.build.title, author: v.build.author } });
  } else if (act === 'like') {
    if (!auUser) return auLogin();
    bdLike(v);
  }
});
bdEl.addEventListener('input', e => {
  if (e.target.dataset.find !== undefined) {
    return;
  }
  if (e.target.name !== 'code' && e.target.name !== 'status') bdTyped = 1;
});
// 검색어를 넣고 Enter를 누르거나 검색 대상을 바꾸면 게시판 전체에서 찾는다
bdEl.addEventListener('change', e => {
  if (e.target.dataset.find === undefined) return;
  const q = bdEl.querySelector('[data-q]').value.trim(),
    by = bdEl.querySelector('[data-by]').value;
  if (q || bdV.q) bdGo({ board: bdV.board, q, by });
});
// 실패하면 쓴 내용을 그대로 두고 이유만 보여 준다
bdEl.addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target,
    v = bdV,
    board = v.board,
    d = Object.fromEntries(new FormData(f)),
    b = f.querySelector('button.on') || f.querySelector('button:not([type])'),
    free = bdBusy(b);
  if (board === 'build' && d.buildCode !== undefined && d.buildCode.trim() && !bdGuide(d.buildCode) && !(v.id && d.buildCode === bdSplit(v.post.buildCode)[0])) {
    f.querySelector('.au-e').textContent = '가이드 코드를 넣어 주십시오. ESG2-로 시작합니다';
    free();
    return;
  }
  // 가이드 코드는 올릴 때 PoB 코드로 바꿔 같이 저장한다. 바꾸지 못하면 가이드 코드만 저장하고 누를 때 다시 바꾼다
  if (board === 'build' && bdGuide(d.buildCode || '')) {
    const code = d.buildCode.replace(/\s+/g, ''),
      note = f.querySelector('.au-e');
    const bar = document.createElement('dialog');
    bar.className = 'dl bd-prog';
    bar.innerHTML = '<span>PoB 코드로 변환 중…</span><b></b><progress></progress>';
    bar.oncancel = x => x.preventDefault();
    document.body.append(bar);
    bar.showModal();
    const
      step = (i, n) => {
        const p = bar.querySelector('progress');
        p.max = n;
        p.value = i;
        bar.querySelector('b').textContent = `${i}/${n}`;
      };
    note.textContent = '';
    try {
      const pob = await gyToPob(code, step),
        both = `${code}\nINFO:${JSON.stringify(gyInfo)}\nPOB:${pob}`;
      d.buildCode = both.length <= +bdEl.querySelector('#bd-bc').maxLength ? both : code;
    } catch (err) {
      console.warn(err);
      bar.remove();
      note.textContent = '가이드 코드를 읽지 못했습니다. 다시 복사해 주십시오';
      b.disabled = false;
      return;
    }
    bar.remove();
  }
  if (f.elements.pinned) d.pinned = f.elements.pinned.checked;
  if (d.parentId) d.parentId = +d.parentId;
  if ('tagId' in d) d.tagId = d.tagId ? +d.tagId : null;
  const cap = f.querySelector('#bd-cap');
  delete d['cf-turnstile-response'];
  if (cap) d.captcha = window.turnstile?.getResponse(cap.dataset.w) || '';
  try {
    let next = v;
    if (f.dataset.bdf === 'comment') await bdSend(`posts/${v.id}/comments`, 'POST', d);
    else if (f.dataset.bdf === 'reply') await bdSend(`messages/${v.id}/replies`, 'POST', d);
    else if (f.dataset.bdf === 'status') await bdSend(`posts/${v.id}/status`, 'PATCH', d);
    else if (board === 'msg') next = { board, id: (await bdSend('messages', 'POST', d)).id };
    else if (v.id) {
      await bdSend('posts/' + v.id, 'PATCH', { buildCode: '', ...d });
      next = { board, id: v.id };
    } else next = { board, id: (await bdSend('posts', 'POST', { board, buildCode: '', ...d })).id };
    if (bdV === v) bdGo(next);
  } catch (err) {
    f.querySelector('.au-e').textContent = err.message === 'cancel' ? '' : bdWhy(err);
    if (cap && window.turnstile) window.turnstile.reset(cap.dataset.w);
    free();
  }
});
$('tabs').addEventListener('click', e => {
  const g = e.target.closest('[data-bdg]'),
    b = e.target.closest('[data-bd]');
  if (g) {
    const open = g.getAttribute('aria-expanded') === 'true' ? 0 : 1;
    bdOpen.cm = bdOpen.sp = 0;
    bdOpen[g.dataset.bdg] = open;
    MG = {};
    mgS();
    mgUp();
    bdMenu();
  } else if (b) {
    if (bdLeave()) bdGo({ board: b.dataset.bd });
  }
});
// 다른 메뉴를 누르면 게시판을 닫는다. 메뉴가 바뀌기 전에 먼저 묻는다
$('tabs').addEventListener(
  'click',
  e => {
    if (!bdOn || !e.target.closest('[data-v]')) return;
    if (bdLeave()) bdClose();
    else e.stopImmediatePropagation();
  },
  true
);
window.addEventListener('beforeunload', e => bdTyped && e.preventDefault());
// 필수 퀘스트: 보기만 하는 페이지. 장 버튼을 누르면 그 장만 보인다
const bdQuest = v => {
  const n = Math.min(GQ.length - 1, Math.max(0, +v.ch || 0)),
    [t, Q] = GQ[n],
    pt = Q.filter(q => q[3] === 'pt').length * 2,
    etc = Q.filter(q => q[3] !== 'pt').map(q => q[2]);
  return `${bdBand('필수 퀘스트', '<span class="dim bd-qn">캐릭터에 영구로 남는 보상만 모음. 레벨링 가이드는 구간 끝 레벨까지 받은 것으로 계산함</span>', '')}<div class="ba-t bd-qt" role="tablist" aria-label="장">${GQ.map(([c], i) => `<button type="button" role="tab" data-qc="${i}" aria-selected="${i === n}">${c}</button>`).join('')}</div><section class="bd-card bd-qd"><h3>${t} 진행</h3><p>${Q.map(q => q[0]).filter((z, i, A) => A.indexOf(z) === i).join(' → ')} 순서로 진행함.</p><p>${[pt ? `패시브 +${pt}` : '', ...etc].filter(Boolean).join(', ')} 획득.${Q.filter(q => q[5]).map(q => ` ${q[0]}: ${q[5]}.`).join('')}</p></section><section class="bd-card bd-ql"><table class="spu"><tr><th>지역</th><th>할 일</th><th>보상</th><th>지역 레벨</th><th>고를 것</th></tr>${Q.map(q => `<tr><td><b>${q[0]}</b></td><td>${q[1]}</td><td><b class="w ${q[3]}">${q[2]}</b></td><td>${q[4]}</td><td class="dim${q[5] ? '' : ' no'}">${q[5] || '-'}</td></tr>`).join('')}</table></section>`;
};
bdEl.addEventListener('click', e => {
  const b = e.target.closest('[data-qc]');
  if (!b || bdV?.board !== 'quest') return;
  bdV.ch = +b.dataset.qc;
  bdDraw();
});
