// ---- 서버 관리 패널 (운영자): 문의 · 신고 · 회원 · 버그 · 삭제 글
const adD = document.createElement('dialog');
adD.className = 'dl ad';
document.body.append(adD);
const AD_TAB = [['msg', '문의'], ['rep', '신고'], ['bug', '버그'], ['user', '회원'], ['del', '삭제 게시글'], ['stat', '통계']],
  AD_BOARD = { notice: '공지사항', build_notice: '빌드 공지', free: '자유게시판', build: '빌드 소개', qna: '빌드 Q&A', bug: '버그 제보' },
  AD_MSG = [['new', '미확인'], ['waiting', '답변 대기'], ['done', '답변 완료']],
  AD_REASON = { abuse: '욕설', ad: '광고', spam: '도배', etc: '기타' },
  AD_BUG = [['received', '접수'], ['checking', '확인 중'], ['working', '작업 중'], ['fixed', '완료']];
let adV = {},
  adList = [],
  adSeq = 0;
const adSum = { msg: 'newMessages', new: 'newMessages', waiting: 'waiting', done: 'done', post: 'reportPosts', comment: 'reportComments', received: 'bugReceived', checking: 'bugChecking', working: 'bugWorking', fixed: 'bugFixed' };
function adOpen() {
  adV = { tab: 'msg', sub: 'new', page: 1 };
  adC.clear();
  adHtml = adD.innerHTML = '';
  adD.showModal();
  adDraw();
}
const adBtn = (on, attr, label, cls = '') => `<button type="button" class="btn${on ? ' on' : ''}${cls}" ${attr}>${label}</button>`;
const adWarns = n => `<em class="ad-w${n ? ' hot' : ''}"><span>경고</span> ${n}</em>`;
const adActs = u => `${adBtn(0, `data-warn="${u.id}"`, '경고 주기')}${u.banned ? adBtn(0, `data-unban="${u.id}"`, '해제') : adBtn(0, `data-ban="${u.id}"`, '정지')}`;
// 이름표 → 내용 → 작성자·날짜 순
const adCm = (label, who, when, body, me) => `<div class="ad-cm${me ? ' me' : ''}"><b>${label}</b><div class="bd-b">${esc(body)}</div><small class="dim">${who} · ${bdDate(when, 1)}</small></div>`;
// 상자 하나: 윗줄 · 가운데(넘치면 스크롤) · 아랫줄
const adBox = (top, mid, foot = '') => `<div class="ad-box">${top ? `<div class="ad-h">${top}</div>` : ''}<div class="ad-m">${mid}</div>${foot ? `<div class="ad-f">${foot}</div>` : ''}</div>`;
// 받아 둔 응답. 같은 분류를 다시 누르면 먼저 보여 주고 새로 받아 바뀐 것만 다시 그린다
const adC = new Map(),
  adGet = u => bdApi(u).then(d => (adC.set(u, d), d));
let adHtml = '',
  adN = {};
function adShow(html) {
  const m = adD.querySelector('.ad-main');
  if (m) m.style.opacity = '';
  if (html === adHtml && m) return;
  // 쓰던 답장은 같은 항목이면 남긴다
  const old = adD.querySelector('textarea'),
    text = old?.value,
    at = old?.form.dataset.at;
  adD.innerHTML = adHtml = html;
  const t = adD.querySelector('textarea');
  if (t && text && t.form.dataset.at === at) t.value = text;
}
async function adDraw() {
  const seq = ++adSeq,
    { tab, sub, page } = adV;
  const url = { msg: `messages?state=${sub}&page=${page}`, rep: `admin/reports?kind=${sub}&page=${page}`, user: `admin/users?page=${page}`, bug: `posts?board=bug&status=${sub}&page=${page}`, del: `admin/deleted?${sub ? `kind=${sub}&` : ''}page=${page}`, stat: `admin/stats?${String(sub)[0] === 'm' ? `minutes=${String(sub).slice(1)}` : `days=${sub}`}` }[tab],
    detail = id => ({ msg: 'messages/', bug: 'posts/' })[tab] + id;
  const paint = (r, n) => {
    adList = r.items;
    const key = i => (tab === 'rep' ? i.kind + i.id : i.id),
      cur = adList.find(i => key(i) === adV.id) || adList[0];
    adV.id = cur && key(cur);
    const head = `<div class="au-h"><h2>서버 관리</h2><button type="button" class="btn" data-x="1" aria-label="닫기">✕</button></div><div class="bd-tabs" role="tablist">${AD_TAB.map(([k, t]) => {
      const c = k === 'msg' ? n.newMessages : k === 'rep' ? n.reportPosts + n.reportComments : 0;
      return `<button type="button" role="tab" data-t="${k}" aria-selected="${k === tab}"><span>${t}</span>${c ? `<em>${c}</em>` : ''}</button>`;
    }).join('')}</div>`;
    const pager = `<div class="ad-pg">${adBtn(0, `data-pg="${page - 1}"${page > 1 ? '' : ' disabled'}`, '‹')}<span>${page} / ${Math.max(1, r.pageCount)}</span>${adBtn(0, `data-pg="${page + 1}"${page < r.pageCount ? '' : ' disabled'}`, '›')}</div>`;
    if (tab === 'stat') return head + stView(adList, sub);
    if (tab === 'user') {
      return `${head}<div class="ad-main">${adBox('', `<table class="bd-t ad-u"><tr><th>닉네임</th><th>아이디</th><th>가입일</th><th>게시글</th><th>댓글</th><th>경고</th><th>상태</th><th class="a"></th></tr>${adList
        .map(u => `<tr><td>${esc(u.nickname)}</td><td>${esc(u.loginId)}</td><td>${bdDate(u.createdAt, 1).slice(0, 10)}</td><td>${u.postCount}</td><td>${u.commentCount}</td><td>${adWarns(u.warnings || 0)}</td><td>${u.isAdmin ? '운영자' : u.banned ? '정지' : '회원'}</td><td class="a">${u.isAdmin ? '' : adActs(u) + adBtn(0, `data-del="${u.id}"`, '계정 삭제', ' bad')}</td></tr>`)
        .join('')}</table>`, pager)}</div>`;
    }
    if (tab === 'del') {
      // 보기만 한다. 줄을 누르면 내용이 펼쳐진다
      const day = t => (t ? bdDate(t, 1).slice(0, 10) : '');
      return `${head}<div class="ad-main">${adBox(`<div class="ad-sub">${[['', '전체'], ['post', '게시글'], ['comment', '댓글']].map(([k, t]) => adBtn(k === sub, `data-sub="${k}"`, t)).join('')}</div>`, `<table class="bd-t ad-u ad-del"><tr><th>구분</th><th>게시판</th><th>제목</th><th>작성자</th><th>삭제 날짜</th><th>보관 만료</th></tr>${
        adList
          .map(i => {
            const k = i.kind + i.id,
              on = adV.open === k;
            return `<tr data-del-row="${k}"${on ? ' class="on"' : ''}><td>${i.kind === 'post' ? '게시글' : '댓글'}</td><td>${AD_BOARD[i.board] || esc(i.board || '–')}</td><td><button type="button" class="lk" title="${esc(i.title ?? i.body)}" aria-expanded="${on}">${on ? '▾' : '▸'} ${esc(i.title ?? i.body)}</button></td><td title="${esc(i.author?.nickname ?? '')}">${bdWho(i.author)}</td><td>${day(i.deletedAt)}</td><td>${day(i.expiresAt)}</td></tr>${on ? `<tr><td colspan="6"><div class="bd-b">${esc(i.body)}</div><small class="dim"><span>작성</span> ${day(i.createdAt)}${i.author?.loginId ? ` · <span>아이디</span> ${esc(i.author.loginId)}` : ''}</small></td></tr>` : ''}`;
          })
          .join('') || '<tr><td colspan="6" class="e dim">아직 없습니다</td></tr>'
      }</table>`, pager)}</div>`;
    }
    const subs = tab === 'msg' ? AD_MSG : tab === 'bug' ? AD_BUG : [['post', '게시글'], ['comment', '댓글']];
    const side = adBox(
      `<div class="ad-sub">${subs.map(([k, t]) => adBtn(k === sub, `data-sub="${k}"`, `<span>${t}</span> ${n[adSum[k]] ?? ''}`)).join('')}</div>`,
      adList
        .map(i => `<button type="button" class="ad-it${key(i) === adV.id ? ' on' : ''}" data-it="${key(i)}"><b>${esc(tab === 'rep' && i.kind === 'comment' ? i.body : i.title)}</b><small class="dim">${bdWho(i.author)} · ${tab === 'rep' ? `<span>신고</span> ${i.count} · ${bdDate(i.lastAt)}` : bdDate(i.createdAt)}</small></button>`)
        .join('') || '<p class="dim">아직 없습니다</p>',
      pager
    );
    let top = '<span class="dim">선택한 항목이 없습니다</span>',
      body = '',
      foot = '';
    const det = cur && tab !== 'rep' && adC.get(detail(cur.id));
    if (cur && tab !== 'rep' && !det) top = `<h3>${esc(cur.title)}</h3>`;
    else if (cur && tab === 'msg') {
      const { message: m, replies } = det;
      top = `<h3>${esc(m.title)}</h3>`;
      body = `${adCm('문의 내용', bdWho(m.author), m.createdAt, m.body)}${replies.map(c => adCm(c.author.isAdmin ? '운영자 답장' : '추가 문의', bdWho(c.author), c.createdAt, c.body, c.author.isAdmin)).join('')}`;
      foot = `<form data-f="reply" data-at="m${m.id}"><textarea name="body" rows="3" maxlength="10000" placeholder="답장 입력" required></textarea><button class="btn on">답장 보내기</button></form>`;
    } else if (cur && tab === 'bug') {
      const { post: p, comments } = det;
      top = `<h3>${esc(p.title)}</h3><div class="ad-foot">${AD_BUG.map(([k, t]) => adBtn(p.status === k, `data-st="${k}"`, t)).join('')}${adBtn(0, 'data-rm="1"', '게시글 삭제', ' bad')}</div>`;
      body = `${adCm('제보 내용', bdWho(p.author), p.createdAt, p.body)}${comments.map(c => adCm('댓글', bdWho(c.author), c.createdAt, c.body)).join('')}`;
      foot = `<form data-f="comment" data-at="b${p.id}"><textarea name="body" rows="3" maxlength="1000" placeholder="댓글 입력" required></textarea><button class="btn on">댓글 등록</button></form>`;
    } else if (cur) {
      const a = cur.author || {},
        row = (u, mid) => `<div class="ad-row"><span>${esc(u.nickname || '탈퇴한 사용자')} ${adWarns(u.warnings || 0)}</span>${mid}${u.id ? `<span>${adActs(u)}</span>` : ''}</div>`;
      top = `<h3>${cur.kind === 'post' ? '신고된 게시글' : '신고된 댓글'}</h3><div class="ad-foot">${adBtn(0, 'data-ok="1"', '문제 없음')}${adBtn(1, 'data-blind="1"', '블라인드')}${adBtn(0, 'data-rm="1"', '삭제', ' bad')}</div>`;
      body = `<div class="ad-cm"><button type="button" class="lk" data-go="${cur.postId}" data-board="${cur.board}">${esc(cur.title)}</button><div class="bd-b">${esc(cur.body)}</div></div><small class="dim">${cur.kind === 'post' ? '게시글 쓴 사람' : '댓글 쓴 사람'}</small>${row(a, '')}<small class="dim">신고한 사람</small>${cur.reporters.map(u => row(u, `<span>${AD_REASON[u.reason] || u.reason}</span><span class="dim">${bdDate(u.createdAt)}</span>`)).join('')}`;
    }
    return `${head}<div class="ad-main two">${side}${adBox(top, body, foot)}</div>`;
  };
  try {
    const got = adC.get(url),
      sum = adC.get('admin/summary') || adN;
    if (got) adShow(paint(got, sum));
    else {
      const m = adD.querySelector('.ad-main');
      if (m) m.style.opacity = '.45';
    }
    const det = tab === 'msg' || tab === 'bug',
      first = det && adV.id,
      // 고른 항목을 알면 내용도 목록과 같이 요청한다
      early = first ? adGet(detail(first)).catch(() => 0) : 0,
      count = adGet('admin/summary').then(n => (adN = n));
    count.catch(() => {});
    const r = await adGet(url);
    if (seq !== adSeq) return;
    // 목록을 먼저 띄우고 숫자와 내용을 이어서 채운다
    adShow(paint(r, adC.get('admin/summary') || adN));
    const body = async () => {
      if (!det || !adList.length) return;
      if (adV.id !== first || !(await early)) await adGet(detail(adV.id));
      if (seq === adSeq) adShow(paint(r, adC.get('admin/summary') || adN));
    };
    await Promise.all([
      body(),
      count.then(n => {
        if (seq === adSeq) adShow(paint(r, n));
      })
    ]);
  } catch (err) {
    if (seq !== adSeq) return;
    adShow(`<div class="au-h"><h2>서버 관리</h2><button type="button" class="btn" data-x="1" aria-label="닫기">✕</button></div><p class="au-e">${bdWhy(err)}</p>`);
  }
}
// 경고·정지·삭제를 확인받는 창
function adAsk(title, html, label, run) {
  bdAsk(title, '', label, async () => {
    await run(bdD.querySelector('form'));
    adC.clear();
    adDraw();
  });
  bdD.querySelector('form').insertAdjacentHTML('afterbegin', html);
}
const adNote = '<label>보낼 쪽지</label><textarea name="note" rows="3" maxlength="1000"></textarea>';
adD.addEventListener('click', async e => {
  const row = e.target.closest('[data-del-row]');
  if (row) return ((adV.open = adV.open === row.dataset.delRow ? '' : row.dataset.delRow), adDraw());
  const b = e.target.closest('button');
  if (!b || (b.form && b.type === 'submit')) return;
  const d = b.dataset;
  if (d.x) return adD.close();
  if (d.t) adD.querySelectorAll('[data-t]').forEach(x => x.setAttribute('aria-selected', x === b));
  if (d.sub !== undefined) adD.querySelectorAll('[data-sub]').forEach(x => x.classList.toggle('on', x === b));
  if (d.it) adD.querySelectorAll('[data-it]').forEach(x => x.classList.toggle('on', x === b));
  if (d.t || d.sub !== undefined || d.it) adHtml = '';
  if (d.t) {
    adV = { tab: d.t, sub: { msg: 'new', rep: 'post', bug: 'received', del: '', stat: '7' }[d.t], page: 1 };
    return adDraw();
  }
  if (d.sub !== undefined) return (Object.assign(adV, { sub: d.sub, page: 1, id: 0 }), adDraw());
  if (d.pg) return (Object.assign(adV, { page: +d.pg, id: 0 }), adDraw());
  if (d.it) return ((adV.id = adV.tab === 'rep' ? d.it : +d.it), adDraw());
  if (d.go) {
    adD.close();
    return bdGo({ board: d.board, id: +d.go });
  }
  const cur = adList.find(i => (adV.tab === 'rep' ? i.kind + i.id : i.id) === adV.id),
    kind = cur && (cur.kind === 'comment' ? 'comments' : 'posts'),
    name = id => [...adList.flatMap(i => [i, i.author, ...(i.reporters || [])])].find(u => u?.id === +id && u.nickname)?.nickname || '';
  if (d.warn)
    return adAsk(`${esc(name(d.warn))} <span>경고</span>`, adNote.replace('name="note"', 'name="note" required'), '경고하고 쪽지 보내기', f => bdSend(`admin/users/${d.warn}/warn`, 'POST', { note: f.note.value }));
  if (d.ban) {
    const days = [...(auCfg.banDays || []), 0];
    return adAsk(
      `${esc(name(d.ban))} <span>정지</span>`,
      `<div class="ad-days">${days.map((n, i) => `<label><input type="radio" name="days" value="${n}"${i ? '' : ' checked'}> <span>${n ? `${n}일` : '영구'}</span></label>`).join('')}</div>${adNote}<p class="au-warn">영구를 고르면 강제 탈퇴되며 되돌릴 수 없습니다.</p>`,
      '정지하기',
      f => bdSend(`admin/users/${d.ban}/ban`, 'POST', { days: +f.days.value, note: f.note.value })
    );
  }
  if (d.unban) return adAsk('정지 해제', '', '해제', () => bdSend(`admin/users/${d.unban}/ban`, 'DELETE'));
  if (d.del)
    return adAsk('계정 삭제', '<label><input type="checkbox" name="all"> <span>게시글·댓글도 지웁니다</span></label>', '삭제', f => bdSend('admin/users/' + d.del, 'DELETE', { deleteContent: f.all.checked }));
  if (d.ok) return adAsk('문제 없음', '', '확인', () => bdSend(`admin/${kind}/${cur.id}/restore`, 'POST'));
  if (d.blind) return adAsk('블라인드', '', '블라인드', () => bdSend(`admin/${kind}/${cur.id}/blind`, 'POST'));
  if (d.rm) return adAsk('삭제', '<p>삭제하면 되돌릴 수 없습니다.</p>', '삭제', () => bdSend(`${kind || 'posts'}/${cur.id}`, 'DELETE'));
  if (d.st) {
    const free = bdBusy(b);
    try {
      await bdSend(`posts/${cur.id}/status`, 'PATCH', { status: d.st });
      adC.clear();
      adDraw();
    } catch (err) {
      free();
      console.warn(err);
    }
  }
});
adD.addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target,
    b = f.querySelector('button'),
    text = f.body.value,
    free = bdBusy(b);
  try {
    await bdSend(f.dataset.f === 'reply' ? `messages/${adV.id}/replies` : `posts/${adV.id}/comments`, 'POST', { body: text });
    f.reset();
    free();
    adC.clear();
    adDraw();
  } catch (err) {
    free();
    if (err.message !== 'cancel') f.insertAdjacentHTML('beforeend', `<p class="au-e">${bdWhy(err)}</p>`);
  }
});
