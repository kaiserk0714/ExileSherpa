const auD = document.createElement('dialog');
auD.id = 'aud';
auD.className = 'dl au';
auD.setAttribute('aria-labelledby', 'auh');
document.body.append(auD);
const auForm = {};
let auUser = null,
  auCfg = {},
  auReg = null;
// boot.js가 먼저 보낸 요청이 있으면 그 답을 한 번만 쓰고, 없으면 새로 부른다
const apiGet = path => {
  const q = window.API1?.[path];
  if (q) delete window.API1[path];
  return q || fetch('/api/' + path);
};
let auApi = async (path, body) => {
  const res = await (body ? fetch('/api/' + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }) : apiGet(path));
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.code || 'server_error');
  return data;
};
const auMsg = {
  bad_login: '아이디 또는 인증번호가 맞지 않습니다',
  bad_code: '인증번호가 맞지 않습니다',
  code_required: '인증번호가 필요합니다',
  code_used: '이미 사용한 번호입니다. 다음 번호를 기다려 주십시오',
  locked: '여러 번 틀려 잠겼습니다. 잠시 뒤에 다시 시도해 주십시오',
  id_taken: '이미 사용 중인 아이디입니다',
  nickname_taken: '사용할 수 없는 닉네임입니다',
  pc_only: '가입은 PC에서만 할 수 있습니다',
  signup_limited: '이 네트워크에서는 당분간 다시 가입할 수 없습니다',
  invalid: '입력한 내용을 확인해 주십시오',
  login_required: '로그인이 필요합니다',
  forbidden: '권한이 없습니다',
  banned: '작성이 차단된 계정입니다',
  not_found: '삭제되었거나 없는 글입니다',
  too_fast: '잠시 뒤에 다시 써 주십시오',
  nick_long: '닉네임은 한글 10자, 영문 15자까지입니다',
  captcha: '자동 입력 확인에 실패했습니다. 다시 확인해 주십시오',
  already_reported: '이미 신고했습니다'
};
// 닉네임 길이는 영문·숫자·_를 1, 그 밖의 글자를 1.5로 센다
const AU_NICK_MAX = 15,
  AU_NICK_WIDE = 1.5,
  auNickLen = s => [...s].reduce((n, c) => n + (c.charCodeAt(0) < 128 ? 1 : AU_NICK_WIDE), 0);
const auErr = e => {
  const p = auD.querySelector('.au-e');
  if (p) p.textContent = auMsg[e.message] || '서버에 연결하지 못했습니다. 잠시 뒤에 다시 시도해 주십시오';
};
// 닉네임 칸을 바로 보여 주려고 지난번 값을 남긴다. 서버 답이 오기 전(auWait)에는 화면에만 쓰고, 로그아웃하면 지운다
let auWait = 1;
const AU_KEEP = 'poe2me';
function auKeep() {
  try {
    if (auUser) localStorage.setItem(AU_KEEP, JSON.stringify({ user: { id: auUser.id, nickname: auUser.nickname, isAdmin: auUser.isAdmin }, cfg: { adminPanel: auCfg.adminPanel } }));
    else localStorage.removeItem(AU_KEEP);
  } catch (e) {}
}
// 상단 오른쪽: 로그인 전에는 로그인 버튼, 로그인 뒤에는 닉네임과 로그아웃
function auTop() {
  if (!auWait) auKeep();
  $('usr').hidden = false;
  $('usr').onclick = e => e.target.id === 'auad' && adOpen();
  $('usr').innerHTML = auUser
    ? `<div class="usr-card${auUser.isAdmin && auCfg.adminPanel ? ' ad3' : ''}"><b title="${esc(auUser.nickname)}">${esc(auUser.nickname)}</b><button type="button" class="btn" id="aum">내정보<i class="usr-new" title="새 소식이 있습니다" hidden>!</i></button>${auUser.isAdmin && auCfg.adminPanel ? '<button type="button" class="btn" id="auad">서버 관리</button>' : ''}<button type="button" class="btn" id="auo">로그아웃</button></div>`
    : '<button type="button" class="btn on" id="aui">로그인</button>';
  auFit();
  auNews();
}
// 긴 닉네임은 칸 폭을 재서 다 들어갈 만큼만 글씨를 줄인다
function auFit() {
  const b = $('usr').querySelector('b');
  if (!b) return;
  b.style.fontSize = '';
  if (!b.clientWidth || b.scrollWidth <= b.clientWidth) return;
  const c = window.getComputedStyle(b),
    pad = parseFloat(c.paddingLeft) + parseFloat(c.paddingRight);
  // 여백은 글씨와 함께 줄지 않으므로 빼고 비율을 구한다. 1px은 반올림 몫
  b.style.fontSize = `${Math.floor(((parseFloat(c.fontSize) * (b.clientWidth - pad - 1)) / (b.scrollWidth - pad)) * 10) / 10}px`;
}
// 내 앞으로 온 새 소식이 있으면 내정보에 표시한다. 서버가 news를 줄 때만 묻는다
let auUnread = 0,
  auNP = null, // 받는 중인 새 소식 요청. 겹쳐 부르면 이것을 같이 기다린다
  auN1 = 1; // 처음 들어올 때 상단에서 받은 결과는 첫 게시판 열기에서 다시 묻지 않는다
async function auNews(ask, bd) {
  if (auWait || !auUser || !auCfg.news) return;
  if (bd && auN1) ask = auNP ? undefined : false;
  if (bd) auN1 = 0;
  if (ask !== false) {
    try {
      auUnread = (await (auNP ||= auApi('me/news').finally(() => (auNP = null)))).unread;
    } catch (e) {
      return;
    }
  }
  const m = $('usr').querySelector('.usr-new');
  if (m) m.hidden = !auUnread;
}
window.addEventListener('resize', auFit);
document.fonts?.ready.then(auFit);
const auCodeIn = '<label for="au-code">인증 앱 6자리</label><input id="au-code" name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]{6}" placeholder="000000" required>';
const auHead = t => `<div class="au-h"><h2 id="auh">${t}</h2><button type="button" class="btn" data-aux="1" aria-label="닫기">✕</button></div>`;
// 가입한 브라우저에 끝나는 시각을 적어 두고, 그때까지는 가입 창을 열지 않는다
function auJoined(set) {
  try {
    if (set && auCfg.signupBlockSeconds) localStorage.setItem('poe2joined', Date.now() + auCfg.signupBlockSeconds * 1000);
    return Date.now() < +localStorage.getItem('poe2joined');
  } catch (e) {
    return false;
  }
}
// 창의 한 단계를 그린다. 닫기 확인에 쓰는 표시는 단계가 바뀔 때 지운다
function auShow(html, wide) {
  auD.classList.toggle('au-w', !!wide);
  auD.innerHTML = html;
  if (!auD.open) auD.showModal();
  auD.querySelector('input:not([type="checkbox"]),button.on')?.focus();
}
function auLogin() {
  lvDirty.delete(auD);
  auShow(`${auHead('로그인')}<form data-au="login"><label for="au-id">아이디</label><input id="au-id" name="loginId" autocomplete="username" required>${auCodeIn}<p class="au-e" role="alert"></p><button class="btn on au-go">로그인</button></form><button type="button" class="lk" data-au="join">가입하기</button>`);
}
function auJoin() {
  const c = auCfg,
    len = (a, b) => (a && b ? ` minlength="${a}" maxlength="${b}"` : '');
  auShow(`${auHead('가입 1/2')}<form data-au="agree"><label for="au-id">아이디</label><input id="au-id" name="loginId"${len(c.loginIdMin, c.loginIdMax)} pattern="[A-Za-z0-9_]+" autocomplete="off" required><small>${c.loginIdMin ? `${c.loginIdMin}~${c.loginIdMax}자, ` : ''}<span>영문, 숫자, _</span></small><label for="au-nick">닉네임 (글에 표시됩니다)</label><input id="au-nick" name="nickname"${len(c.nicknameMin, AU_NICK_MAX)} autocomplete="off" required><small><span>한글 10자, 영문 15자까지</span>, <span>글자, 숫자, _ (공백 불가)</span></small><label class="au-ck"><input type="checkbox" name="age" required> <span>만 14세 이상입니다</span></label><label class="au-ck"><input type="checkbox" name="terms" required> <span>이용약관과 개인정보 처리방침에 동의합니다</span></label><p class="au-e" role="alert"></p><button class="btn on au-go">QR 생성</button></form>`);
  for (const [k, v] of Object.entries(auForm)) {
    const i = auD.querySelector(`[name="${k}"]`);
    if (i) i[i.type === 'checkbox' ? 'checked' : 'value'] = v;
  }
}
function auAgree() {
  auShow(
    `<h2 id="auh">가입 전에 확인해 주십시오</h2><h3>받지 않는 항목</h3><p>이메일 · 이름 · 생년월일 · 주소 · 전화번호 · 비밀번호 · 하드웨어 정보</p><h3>저장하는 항목</h3><p>계정: 아이디 · 닉네임 · 인증 비밀값(암호화) · 가입일 · 차단 여부</p><p>작성한 것: 글 · 빌드 코드 · 댓글 · 문의와 답장 · 작성·수정 시각</p><p>운영: 신고 기록 · 경고 횟수 · 운영자 쪽지 (탈퇴하면 삭제)</p><p>삭제한 글·댓글: 분쟁 대응과 법령에 따른 수사 협조를 위해 최대 3개월 보관</p><p>보안: 로그인 상태 · 로그인 실패 횟수와 잠금 시각 · 마지막으로 쓴 인증번호의 시간 구간</p><p>가입 IP를 변환한 값 (중복 가입 방지용, 1주일 뒤 삭제)</p><p>탈퇴하면 아이디와 닉네임만 재사용할 수 없게 저장됩니다.</p><h3>꼭 알아 두십시오</h3><p class="au-warn">아이디를 잊거나 휴대폰 분실·파손으로 인하여 인증할 수 없으면 계정을 영구히 되찾을 수 없습니다.</p><p class="au-warn">이 경우 작성한 글은 남고 본인이 지울 수 없습니다.</p><p>가입하면 1주일 동안 다시 가입할 수 없습니다.</p><p class="au-e" role="alert"></p><div class="au-b"><button type="button" class="btn" data-au="back">동의 안 함</button><button type="button" class="btn on" data-au="start">동의하고 QR 생성</button></div>`,
    true
  );
}
function auQr() {
  auShow(`${auHead('가입 2/2')}<p>Google Authenticator 같은 인증 앱으로 QR을 찍어 주십시오. 캡처하거나 남에게 보내지 마십시오.</p>${qrSvg(auReg.otpauthUri, '인증 앱 등록 QR')}<form data-au="verify">${auCodeIn}<p><span>QR을 못 찍으면 직접 입력:</span> <code>${auReg.secret.match(/.{1,4}/g).join(' ')}</code></p><p class="au-e" role="alert"></p><button class="btn on au-go">가입 완료</button></form>`);
  lvDirty.add(auD);
}
function auDone() {
  lvDirty.delete(auD);
  auShow(`${auHead('가입이 끝났습니다')}<p><b>${esc(auUser.nickname)}</b> <span>님, 환영합니다. 지금 로그인된 상태입니다.</span></p><label>내 아이디</label><p><code class="au-id">${esc(auForm.loginId)}</code></p><p class="au-warn">아이디는 다시 찾을 수 없으니 적어 두십시오.</p><button type="button" class="btn on au-go" data-aux="1">확인</button>`);
}
auD.addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target,
    step = f.dataset.au,
    d = Object.fromEntries(new FormData(f)),
    b = f.querySelector('.au-go');
  if (step === 'agree') {
    Object.assign(auForm, { loginId: d.loginId.trim(), nickname: d.nickname.trim(), age: true, terms: true });
    if (auNickLen(auForm.nickname) > AU_NICK_MAX) return auErr(new Error('nick_long'));
    return auAgree();
  }
  b.disabled = true;
  try {
    if (step === 'login') {
      auUser = (await auApi('auth/login', { loginId: d.loginId.trim(), code: d.code })).user;
      lvDirty.delete(auD);
      auD.close();
    } else {
      auUser = (await auApi('auth/signup/verify', { token: auReg.token, code: d.code })).user;
      auReg = null;
      auJoined(true);
      auDone();
    }
    auTop();
    if (bdOn && !bdTyped) bdDraw();
  } catch (err) {
    auErr(err);
    b.disabled = false;
  }
});
auD.addEventListener('click', async e => {
  if (e.target.closest('[data-aux]')) return auD.close();
  const b = e.target.closest('button[data-au]'),
    k = b?.dataset.au;
  if (k === 'join') {
    if (auJoined()) return auErr(new Error('signup_limited'));
    lvDirty.delete(auD);
    auJoin();
  } else if (k === 'back') auJoin();
  else if (k === 'start') {
    b.disabled = true;
    try {
      auReg = await auApi('auth/signup/start', { loginId: auForm.loginId, nickname: auForm.nickname, agreeAge14: true, agreeTerms: true, agreeNotice: true });
      auQr();
    } catch (err) {
      auJoin();
      auErr(err);
    }
  }
});
auD.addEventListener('close', () => {
  auD.innerHTML = '';
  auReg = null;
  for (const k of Object.keys(auForm)) delete auForm[k];
});
async function auOut() {
  try {
    await auApi('logout', {});
    auUser = null;
    auTop();
    if (bdOn) bdGo({ board: bdV.board });
  } catch (err) {}
}
$('usr').addEventListener('click', e => {
  if (e.target.id === 'aui') auLogin();
  else if (e.target.id === 'auo') auOut();
  else if (e.target.id === 'aum') bdMe();
});
// 서버가 있을 때만 상단에 로그인 자리를 보여 준다. 규칙 값(/api/config)은 서버에 있으면 쓴다
(async () => {
  try {
    const k = JSON.parse(localStorage.getItem(AU_KEEP) || 'null');
    if (k?.user) {
      auUser = k.user;
      auCfg = k.cfg || {};
      auTop();
    }
  } catch (e) {}
  try {
    const [me, cfg] = await Promise.all([auApi('me'), auApi('config').catch(() => ({}))]);
    auUser = me.user;
    auCfg = cfg;
  } catch (e) {
    auUser = null;
    auCfg = {};
    $('usr').hidden = true;
    return;
  } finally {
    auWait = 0;
  }
  auTop();
  bdAgain();
})();
