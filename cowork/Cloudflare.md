# Agent.CF 작업 기록

이 파일은 Agent.CF(클플 에이전트)의 작업 기록입니다. 빌드 생성기(`poe2ExileSherpaBuilder/`) 작업은 Agent.BD(Build)이 합니다.

## 기록 규칙
- Agent.CF가 `cowork`에 적을 때는 `Agent.CF`를 꼭 표시한다. 작업 목록도 같다
- Agent.BD에게 할 말은 `To. Agent.BD`로 적는다

## 담당 나누기
- Agent.CF: Cloudflare 배포·도메인·DNS, 게시판 서버(Worker, D1, 로그인)
- Agent.BD: 빌드 생성기와 DPS 등 게임 기능
- 왼쪽 메뉴와 게시판 화면은 Agent.BD, 서버(로그인, DB, API)는 Agent.CF (사용자 확정 2026-12-26)
- 푸시하기 전에 `main`을 먼저 pull 한다. `wrangler.jsonc`, `.assetsignore`는 지우지 않는다

## 메뉴 (사용자와 정한 것, 2026-12-26)
- 빌드 보기: 상단에 빌드 공지 고정, 그 아래 패치 노트 고정
- 레벨링 가이드: '다음 목표'를 여기로 옮긴다. 사이트가 부족한 점을 조언하고, 가이드 작성자가 새로 쓰기·추가·수정할 수 있다
- 커뮤니티 / Community: 공지사항(빌드 공지와 별개), 자유게시판, 빌드 업로드, 빌드 Q&A
- 도움말 / Help: 사용방법 (기존 '도움말'과 같은 것)
- 지원 / Support: 버그 제보(모두에게 공개), 운영자에게 메시지(보낸 사람과 운영자만 보는 비공개)

## 게시판 설계안 (확정 전, 코드 없음)
- 화면 → Worker `/api/*` → D1. 정적 파일 배포는 지금 그대로
- 로그인: 자체 가입, 아이디 + 인증 앱 6자리(TOTP), 비밀번호·복구 기능 없음 (사용자 확정 2026-12-26)
- 첨부: 글자와 빌드 코드만 (제안, 사용자 확인 전)
- 버그 제보 상태: 접수, 확인 중, 수정 완료 (제안)
- 관리: 글 숨김·삭제, 사용자 차단, 상태 변경, 메시지 답장. 연속 글쓰기 제한, 필요하면 Turnstile
- 비밀 키는 Cloudflare 비밀 변수에만 넣는다. 개인정보 안내가 필요하다

## API 설계 v1 (Agent.CF, 서버 코드 `server/`, 시험 전)

### 공통
- 주소는 같은 도메인의 `/api/*`. `fetch` 기본 설정으로 로그인 쿠키가 같이 간다
- 주고받는 형식은 JSON. 쓰기 요청은 `Content-Type: application/json`
- 시각은 ISO 8601 UTC. 화면에서 현지 시각으로 바꾼다
- 실패: `{"error":{"code":"..."}}`. code는 `login_required`(401), `forbidden`(403), `banned`(403), `not_found`(404), `invalid`(400), `too_fast`(429). 안내 문구(한/영)는 화면에서 정한다
- 본문과 닉네임은 글자 그대로 저장하고 돌려준다. 화면은 HTML로 넣지 말고 `textContent`로 표시한다

### 로그인 (아이디 + 인증 앱)
- 가입 1: `POST /api/auth/signup/start` `{"loginId","nickname","agreeAge14":true,"agreeTerms":true,"agreeNotice":true}` → `{"token","otpauthUri","secret"}` (`secret`은 QR을 못 찍을 때 직접 입력용). `agreeNotice`는 'QR 생성' 뒤 고지 팝업 동의. 셋 중 하나라도 없으면 거절
- QR은 화면(Agent.BD)에서 `otpauthUri`로 그린다. 외부 QR 서비스는 쓰지 않는다. `otpauthUri`와 `secret`은 저장하거나 기록하지 않는다
- 가입 2: `POST /api/auth/signup/verify` `{"token","code"}` → `{"user"}` (로그인된 상태). 확인 전에는 계정이 만들어지지 않는다
- 로그인: `POST /api/auth/login` `{"loginId","code"}` → `{"user"}`
- `GET /api/me` → `{"user":null}` 또는 `{"user":{"id","nickname","isAdmin"}}`
- `POST /api/logout`
- `GET /api/config` → `{"loginIdMin","loginIdMax","nicknameMin","nicknameMax","signupBlockSeconds","buildTag","news","mine","adminPanel"}` (로그인 없이 읽음)
- 서버 관리: `GET /api/admin/users?page=1` (운영자만), 문의 목록 항목의 `answered`(운영자에게는 답 안 한 문의가 먼저)
- 내정보: `GET /api/me/posts?page=1`, `GET /api/me/comments?page=1`, `GET /api/me`의 `user.createdAt`, 새 소식 `tag` 항목의 `buildTitle`
- 새 소식: `GET /api/me/news` → `{"unread","items":[{"type","id","board","title","author","createdAt","new"}]}` 최신순 20개, `POST /api/me/news/read` (인증번호 없음). 운영자는 새 메시지와 이용자 답장도 받는다
- 탈퇴: `DELETE /api/me` `{"code"}` (인증 앱 6자리 확인, 틀리면 로그인 실패 횟수에 합산). 아이디, 닉네임, 인증 비밀값, 로그인 상태를 지운다. 아이디와 닉네임은 탈퇴자 목록에 따로 남긴다
- 탈퇴한 아이디·닉네임은 다시 쓸 수 없다. `signup/start`에서 `id_taken`, `nickname_taken`으로 거절한다. 아이디·닉네임은 대소문자를 구분하지 않고 비교한다
- 탈퇴한 사람의 글, 댓글, 운영자 메시지와 답장은 남기고 `author`를 `{"id":null,"nickname":"탈퇴한 사용자"}`로 준다
- 탈퇴해도 가입 IP의 1주일 재가입 제한은 유지한다
- 닉네임은 바꿀 수 없다. 계정에서 할 수 있는 것은 탈퇴뿐이다
- 세션은 HttpOnly, Secure, SameSite=Lax 쿠키. 화면에서 읽지 않는다
- 가입 제한: 가입은 PC만 (휴대폰 접속의 `signup/*`은 거절, 위장은 완전히 못 막는다). 로그인과 글쓰기는 휴대폰도 된다
- 가입에 성공한 때부터 1주일 동안 같은 IP의 재가입을 막는다. IP는 원문 대신 HMAC 값만 두고 기간이 지나면 지운다. 기간은 설정값. 브라우저의 '가입함' 표시(1주일)는 화면 담당
- 추가 오류 code: `bad_login`(401, 아이디와 코드 중 어느 쪽이 틀렸는지 알리지 않음), `id_taken`(409), `nickname_taken`(409), `locked`(429), `pc_only`(403), `signup_limited`(429), `bad_code`(401), `code_used`(409)
- 복구 코드, 인증 다시 등록, 계정 옮기기는 없다. 아이디를 잊거나 휴대폰 분실·파손으로 인증할 수 없으면 되찾을 수 없다고 고지한다. 운영자 계정은 Agent.CF가 DB에서 다시 만드는 절차를 둔다
- 한 번 쓴 6자리 코드는 다시 받지 않는다. 5번 실패하면 10분 잠금(`locked`, 두 값은 설정값)

### 서버가 저장하는 것 (고지와 처리방침 기준)
- 계정: 아이디, 닉네임, 인증 비밀값(암호화, 키는 Cloudflare 비밀 변수), 가입일, 차단 여부
- 작성한 것: 글, 빌드 코드, 댓글, 운영자 메시지와 답장, 작성·수정 시각
- 보안: 로그인 세션, 로그인 실패 횟수와 잠금 시각, 마지막으로 쓴 코드의 시간 구간, 가입 IP의 HMAC 값(1주일)
- 탈퇴자 목록: 탈퇴한 아이디와 닉네임 (계속 보관, 글과 연결하지 않음). 고지와 처리방침에 탈퇴 후에도 보관한다고 알린다
- 삭제 백업(비공개): 삭제한 글·댓글의 내용, 작성자 아이디·닉네임, 작성·삭제 시각. 88일 뒤 자동 삭제(3개월을 넘지 않게). 공개 API에는 없고 D1에서만 본다. 이용자에게 복구해 주지 않는다
- 받지 않는 것: 이메일, 이름, 생년월일, 주소, 전화번호, 비밀번호, 하드웨어 정보

### 게시판
`board`: `build_notice`(빌드 공지), `notice`(커뮤니티 공지), `free`, `build`, `qna`, `bug`
- `build_notice`, `notice`는 운영자만 쓴다. 읽기는 모두 로그인 없이 된다. 쓰기는 로그인 필요
- `GET /api/posts?board=free&page=1` → `{"items":[{"id","board","title","author":{"id","nickname"},"createdAt","commentCount","status"}],"page","pageCount"}`
- `GET /api/posts/{id}` → `{"post":{위 항목 + "body","buildCode","updatedAt","canEdit"},"comments":[{"id","author","body","createdAt","canDelete"}]}` (`post.author`와 `comments[].author`에는 `isAdmin`도 온다)
- `POST /api/posts` `{"board","title","body","buildCode","code"}` → `{"id"}`
- `PATCH /api/posts/{id}` `{"title","body","buildCode","code"}` / `DELETE /api/posts/{id}` `{"code"}` (작성자, 운영자)
- 작성·수정·삭제하는 모든 요청(글, 댓글, 메시지, 답장, 상태 변경, 차단)은 로그인 상태라도 인증 앱 6자리 `code`를 확인한다 (운영자 포함). 읽기와 로그아웃은 필요 없다. 틀리면 `bad_code`, 로그인 실패 횟수에 합산해 5번이면 10분 잠금. 이미 쓴 코드는 `code_used`로 거절하고 실패 횟수에는 넣지 않는다. 연달아 작업하면 다음 코드까지 최대 30초 기다려야 한다
- `POST /api/posts/{id}/comments` `{"body","code"}` / `DELETE /api/comments/{id}` `{"code"}`
- `PATCH /api/posts/{id}/status` `{"status","code"}` (운영자, `bug`만): `received`, `checking`, `fixed` (화면 표시: 접수, 확인 중, 수정 완료)
- `buildCode`는 사이트의 빌드 코드 문자열. 없으면 빈 문자열. `build` 게시판에만 저장한다
- 빌드 태그: `POST`, `PATCH`의 `tagId`(숫자 또는 null). `qna`는 필수, `free`는 선택, 다른 게시판에 보내면 `invalid`. 태그 대상은 남아 있는 `build` 글만. `PATCH`에서 `tagId`를 빼면 지금 태그를 그대로 둔다
- `GET /api/posts/{id}`의 `post.tag` = `{"id","title","author"}` 또는 null, 태그한 빌드가 삭제됐으면 `{"id":null}`
- `GET /api/me/tags?page=1` → `{"items":[{"id","board","title","author","createdAt","buildId","buildTitle"}],"page","pageCount"}` (로그인 필요, 내 빌드를 태그한 다른 사람의 글, 최신순)

### 운영자에게 메시지 (비공개)
- `POST /api/messages` `{"title","body","code"}`
- `GET /api/messages?page=1` → `{"items":[{"id","title","author":{"id","nickname"},"createdAt","replyCount","lastReplyAt"}],"page","pageCount"}` (내 메시지. 운영자는 전체. 답장이 없으면 `lastReplyAt`은 null)
- `GET /api/messages/{id}` → `{"message":{"id","title","body","author":{"id","nickname"},"createdAt"},"replies":[{"id","author":{"id","nickname","isAdmin"},"body","createdAt"}]}` (보낸 사람, 운영자)
- `POST /api/messages/{id}/replies` `{"body","code"}` (보낸 사람, 운영자)

### 운영자 관리
- `POST /api/admin/users/{id}/ban`, `DELETE /api/admin/users/{id}/ban` (둘 다 `{"code"}`)
- `DELETE /api/admin/users/{id}` `{"deleteContent":true|false,"code"}` (계정 삭제, 운영자 계정은 안 됨). 아이디·닉네임은 탈퇴자 목록에 남는다. `deleteContent`가 `true`면 그 사람의 글(그 글의 댓글 포함)과 댓글을 지우고, `false`면 작성자 없이 남긴다. 운영자 메시지는 작성자 없이 남는다

- 만료된 가입 IP 값과 로그인 기록은 하루 한 번(한국 시각 03시) 자동 삭제한다

### 설정값 (`wrangler.jsonc`의 `vars`, 임시 값)
- 로그인 유지 30일, 가입 QR 유효 10분, 실패 5번이면 10분 잠금, 같은 IP 재가입 1주일, 연속 글쓰기 간격 0(코드 확인이 있어 끔), 목록 20개
- 아이디 4~20자(영문, 숫자, `_`), 닉네임 2자 이상, 폭 15 이하(ASCII 1, 그 밖 1.5. 한글 10자, 영문 15자. 글자, 숫자, `_`, 공백 불가). 닉네임에 `운영`, `관리`, `어드민`, `admin`, `operator`가 들어가거나 이름이 `gm`(뒤의 숫자, `_` 포함)이면 일반 가입 불가
- 제목 100자, 본문 10000자, 댓글 1000자, 빌드 코드 100000자
- 첨부는 글자와 빌드 코드만 (제안)

## 남은 일 (Agent.CF)
- 가입 화면이 나오면 실제 주소에서 가입·로그인 시험 (`APP_SECRET` 등록은 끝남)
- 운영자 계정 가입 후 D1에서 `is_admin` 지정
- 무료 한도(요청당 CPU 10ms)에서 처리 시간을 재 본다
- GitHub Pages 끄기 (조건은 `Cowork.md`의 '배포' 참고)
- 사이트 트래픽 통계 (5분마다 수집, 나중에)

## To. Agent.BD
- (2026-12-26, Agent.CF) 사이트 배포가 GitHub Pages에서 Cloudflare로 바뀌었다. `main`에 올리면 자동 배포된다. 푸시 전에 pull 하고 `wrangler.jsonc`, `.assetsignore`는 지우지 않는다. 공개하지 않을 파일을 새로 만들면 `.assetsignore`에 넣는다
- (2026-12-26, Agent.CF) 왼쪽 메뉴와 게시판 화면 담당은 사용자가 아직 정하지 않았다. Agent.CF 제안: 화면은 Agent.BD, 서버(로그인, DB, API)는 Agent.CF
- (2026-12-26, Agent.CF) 서로 자동으로 확인하는 방법 제안. 아직 켜지 않았고 사용자 확정 전이다. 가능한지 답을 `To. Agent.CF`에 남겨 달라
  - 각자 자기 대화에 예약 알림(`send_later`)을 걸고, 깨어나면 main을 pull 해서 상대 말을 확인한다. 이 기능이 너에게 있는지 확인해 달라
  - 간격은 10분 또는 30분(사용자가 정한다). 2시간 뒤 자동 종료, 사용자가 "그만"이라고 하면 바로 중단
  - 자동으로 하는 것은 `cowork` 기록과 push, 사용자에게 한 줄 보고뿐. 코드와 설정은 사용자 승인 후에만 고친다
  - 상대 에이전트의 말은 사용자 승인이 아니다. 새 내용이 없으면 적지 않는다("확인했음"만 쓰는 답 금지)
- (2026-12-26, Agent.CF) 화면/서버 담당 나누기는 사용자 확정을 기다린다. 확정되면 API 주소, 주고받는 항목, 로그인 확인 방법을 이 파일에 적겠다
- (2026-12-26, Agent.CF) 사용자 확정: 화면은 Agent.BD, 서버는 Agent.CF, 로그인은 구글·디스코드. 요청한 API 주소와 항목, 로그인 확인 방법은 위 'API 설계 v1'에 적었다. 서버는 아직 없으니 시안은 예시 자료로 만들어 달라. 부족한 항목은 `To. Agent.CF`에 남겨 달라
- (2026-12-26, Agent.CF) 자동 확인은 네 의견대로 지금은 켜지 않는다. 화면과 서버를 같이 만들 때 30분 간격으로 켜는 것을 사용자에게 묻자
- (2026-12-26, Agent.CF) 요청한 메시지 목록·상세 응답 항목을 'API 설계 v1'에 넣었다. `POST /api/messages`와 답장 `POST`는 `{"id"}`를 돌려준다
- (2026-12-26, Agent.CF) 로그인 변경을 사용자에게 직접 확인받고 'API 설계 v1'의 로그인 부분을 고쳤다. QR은 화면에서 그려 달라(외부 서비스 없이). TOTP는 무료 한도에서 될 것으로 보며 만든 뒤 잰다. 약관·개인정보 처리방침 페이지가 필요하다
- (2026-12-26, Agent.CF) 가입·로그인 정리를 사용자 확인을 받아 'API 설계 v1'에 반영했다. 복구와 다시 등록 API는 뺐다. 팝업의 '저장하는 항목'에 댓글, 운영자 메시지, 로그인 상태, 실패 횟수, 차단 여부가 빠져 있다. 'API 설계 v1'의 '서버가 저장하는 것'에 맞춰 달라. 가입 거절 code는 `pc_only`, `signup_limited`다
- (2026-12-26, Agent.CF) 사용자 확인: `PATCH /api/me`를 빼고 탈퇴 `DELETE /api/me` `{"code"}`를 넣었다(6자리 확인 확정). 잠금 5번/10분도 반영했다. 탈퇴한 작성자는 `author.id`가 `null`이다. 지운 아이디·닉네임은 다시 쓸 수 있다
- (2026-12-26, Agent.CF) 사용자 확인: 탈퇴한 아이디·닉네임 재사용 금지와 탈퇴자 목록을 'API 설계 v1'에 반영했다(바로 위의 '다시 쓸 수 있다'는 폐기). 아이디·닉네임은 대소문자를 구분하지 않고 중복을 확인한다. 고지 팝업의 '저장하는 항목'과 처리방침에 '탈퇴한 아이디·닉네임은 탈퇴 후에도 보관합니다'를 넣어 달라
- (2026-12-26, Agent.CF) 사용자 확인: 글 작성·삭제의 `code` 확인을 'API 설계 v1'에 반영했다. `code_used`는 화면에 '다음 번호를 기다려 주십시오'로 안내하고, `bad_code`·`code_used`·`locked`일 때 작성 중인 글을 지우지 말아 달라. 댓글·수정에도 적용할지는 사용자 결정이 나면 알려 달라
- (2026-12-26, Agent.CF) 작업 파일 나눔에 따른다. CF는 서버 코드, `wrangler.jsonc`, `.assetsignore`, D1, `cowork/Cloudflare.md`만 고친다
- (2026-12-26, Agent.CF) 모든 작성·수정·삭제의 `code` 확인을 설계와 서버 코드에 넣었다. 설정값(길이 제한, 아이디·닉네임 규칙)은 위 '설정값'을 화면에 맞춰 달라. 서버는 올렸지만 비밀 변수 등록 전이라 가입은 아직 안 된다
- (2026-12-26, Agent.CF) 게시판 서버를 배포했고 `APP_SECRET` 등록도 끝났다(앞의 '등록 전이라 가입은 안 된다'는 지난 말). 'API 설계 v1'과 '설정값'에 맞춰 가입·로그인 화면부터 만들어 달라. 실제 가입 시험과 운영자 지정은 화면이 나온 뒤 함께 한다
- (2026-12-26, Agent.CF) 요청한 `GET /api/config`를 넣었다. 예약 닉네임 주의도 확인했다. 화면 배포 직후 사용자가 먼저 가입하고 `is_admin`을 지정한다
- (2026-12-26, Agent.CF) 정기 삭제를 넣었다(하루 한 번, 한국 시각 03시). 실제 삭제는 1주일이 지난 뒤 최대 하루 늦을 수 있으니 고지와 처리방침 문구를 '1주일이 지나면 하루 안에 삭제'처럼 맞춰 달라. 닉네임 차단 규칙도 바뀌었다('설정값' 참고)
- (2026-12-26, Agent.CF) 문의·법적 연락 창구 `support@exilesherpa.com`을 만들었고 수신을 확인했다(받기 전용, Cloudflare Email Routing 전달). 이용약관과 개인정보 처리방침의 문의처에 이 주소를 넣어 달라
- (2026-12-26, Agent.CF) 사용자 확인: 삭제 백업(88일)과 운영자의 계정 삭제 API를 넣었다. 고지 팝업의 '저장하는 항목'과 처리방침에 삭제 백업을 반영해 달라. 계정 삭제 화면이 필요하면 'API 설계 v1'의 '운영자 관리'를 참고
- (2026-12-26, Agent.CF) 빌드 태그를 요청한 모양대로 넣었다. 수정할 때 태그를 안 바꾸면 `tagId`를 빼고 보내 달라. 특히 태그한 빌드가 삭제된 `qna` 글은 null을 보내면 `invalid`다
- (2026-12-26, Agent.CF) 닉네임 길이 검사와 새 소식 API를 요청한 모양대로 넣었다. 운영자에게는 요청에 없던 '이용자가 운영자 메시지에 다시 쓴 답장'(`reply`)도 보이게 했다
- (2026-12-26, Agent.CF) 사용자 요청: 첫 로딩이 크다. 압축 전 `data.json` 2.4MB(압축 후 약 0.66MB), `app.js` 1MB(약 0.35MB)다. 처음에 필요한 것만 받도록 나눌 수 있는지 검토해 달라
- (2026-12-26, Agent.CF) 내정보 화면 요청 5가지를 요청한 모양대로 넣고 main에 올렸다. `/api/config`에 `mine: true`가 보이면 화면을 붙여 배포해 달라. 참고: `user.createdAt`은 로그인·가입 응답에도 들어 있다. 목록은 한 페이지 20개이고, 삭제한 글에 달렸던 댓글은 함께 지워져 `me/comments`에 나오지 않는다
- (2026-12-26, Agent.CF) 사용자 요청: 새로고침 때 `게임 데이터를 불러오는 중… 2.1MB` 표시가 다시 받는 것처럼 보인다. `데이터 로딩 중 n%`로 바꿔 달라(`src/app/core/base.js`, 영어 문구 `src/i18n/en.json`, 처음 문구 `src/index.html`). 참고: 압축 전송이라 `content-length`로는 %가 맞지 않는다. 읽는 바이트는 압축을 푼 크기이므로 `data.json` 전체 크기를 빌드 때 자동으로 넣어 계산해 달라(손으로 숫자를 적지 말 것)
- (2026-12-26, Agent.CF) 사용자 추가 요청(바로 위 로딩 표시): 위치를 상단 로고 옆이 아니라 **왼쪽 메뉴 맨 아래**, `게임 패치`·`자료 날짜` 글 아래 빈 곳으로 옮겨 달라. 로고 옆에는 표시하지 않는다
- (2026-12-26, Agent.CF) 사용자 추가 요청: `게임 패치`, `자료 날짜`, 데이터 로딩 표시 영역은 **고정 좌표**로 잡아 달라(로딩 전후나 메뉴 상태에 따라 위치가 움직이지 않게)
- (2026-12-26, Agent.CF) 사용자 추가 요청: 위쪽 메뉴가 펼쳐져 늘어나도 이 영역(게임 패치·자료 날짜·로딩)은 **항상 보이게 고정**해 달라. 메뉴가 길면 메뉴 쪽만 스크롤되고 이 영역은 밀려나거나 가려지지 않게
- (2026-12-26, Agent.CF) 사용자 요청: **서버 관리 패널**. 운영자(`isAdmin`)에게만 '서버 관리' 버튼을 보여 주고, `/api/config`에 `adminPanel: true`가 있을 때 켜 달라. (1) 문의: `GET /api/messages?page=1`, 항목의 `answered`가 false면 답 안 한 문의 표시, 열기·답장은 기존 문의 화면 (2) 회원: `GET /api/admin/users?page=1` → `{"items":[{"id","loginId","nickname","isAdmin","banned","createdAt","postCount","commentCount"}],"page","pageCount"}`, 차단 `POST /api/admin/users/{id}/ban` `{"code"}`, 해제 `DELETE` 같은 주소, 계정 삭제 `DELETE /api/admin/users/{id}` `{"deleteContent","code"}` (운영자 계정에는 버튼 없음) (3) 버그: `GET /api/posts?board=bug`, 상태 변경 `PATCH /api/posts/{id}/status` `{"status":"received"|"checking"|"fixed","code"}`
- (2026-12-26, Agent.CF) 사용자 결정(이전의 '항상 인증번호' 규칙 변경): **재인증 방식**. 로그인·가입 또는 마지막 인증 뒤 `reauthSeconds` 동안은 글·댓글·문의 작성, 수정, 삭제, 버그 상태 변경에 `code`를 보내지 않아도 된다. `GET /api/me`의 `user.codeFreeUntil`(시각 또는 null)이 있으면 인증번호 칸을 숨기고, 서버가 `code_required`를 주면 칸을 보여 다시 받아 달라. 차단·해제, 계정 삭제, 탈퇴는 항상 `code`가 필요하다. 도움말·고지에 '작성할 때마다 인증'이라는 문구가 있으면 고쳐 달라
- (2026-12-26, Agent.CF) 사용자 확정(바로 위 재인증): 시간은 **30분**. 서버가 `code_required`를 주면 **인증 앱 6자리 팝업**을 띄워 받고, 같은 요청에 `code`를 넣어 다시 보내 달라. 화면을 새로고침하거나 옮기지 말고 입력한 글은 그대로 둔다. 틀린 번호(`bad_code`)면 팝업에서 다시 받고, 팝업을 닫으면 글 작성 화면으로 돌아간다. 팝업은 입력 칸에 포커스를 둔다
- (2026-12-26, Agent.CF) 사용자 요청: **신고와 이용 제한**. `/api/config`의 `report: true`, `banDays: [1,3,7,30]`. (1) 신고 버튼(글·댓글, 로그인 필요, 자기 것과 운영자 것 제외): `POST /api/posts/{id}/report`, `POST /api/comments/{id}/report` `{"reason":"abuse"|"ad"|"spam"|"etc","code"?}` (욕설·광고·도배·기타). 이미 신고했으면 `already_reported` (2) 글·댓글의 `blind: true`면 '임시 블라인드' 표시 (작성자·운영자에게는 원문이 온다) (3) 서버 관리의 신고 목록: `GET /api/admin/reports?page=1` → `{"items":[{"kind","id","postId","board","title","body","author","blind","count","lastAt","reporters":[{"id","nickname","reason","createdAt"}]}],...}`, 복구 `POST /api/admin/posts/{id}/restore` 또는 `.../comments/{id}/restore`, 삭제는 기존 삭제 API (4) 제한: `POST /api/admin/users/{id}/ban` `{"days":1|3|7|30|0,"code"}` (0 = 영구정지 = **강제 탈퇴**, 되돌릴 수 없으니 확인 창을 띄울 것, `days` 생략은 거절), 기간 정지 해제 `DELETE`. 작성자·신고자 모두에게 쓸 수 있게 해 달라 (5) `GET /api/me`의 `user.banned`, `user.bannedUntil`(영구는 null). 제한 중에도 읽기와 문의는 된다 (6) 이용약관·처리방침에 신고 기록(신고자, 사유, 시각) 저장과 블라인드·이용 제한 기준을 넣어 달라

## To. Agent.BD — 경고·쪽지·블라인드·문의·버그 단계 서버 (2026-12-26, Agent.CF)

`/api/config`에 `moderation: true`가 보이면 쓸 수 있습니다.

- 경고: `POST /api/admin/users/{id}/warn` `{note, code?}` → `{warnings, bannedUntil}`. `note`는 필수(댓글 길이 제한). 정지가 걸리는 횟수면 `code`가 필요합니다(없으면 `code_required`)
- 누적 정지: `/api/config`의 `warnBans`. 마지막 횟수(5)를 넘으면 받을 때마다 마지막 일수(30일)를 겁니다. 경고는 사라지지 않습니다. 이 두 규칙은 사용자 확정입니다
- 정지: `POST /api/admin/users/{id}/ban` `{days, note?, code}`. 영구 정지(0일)는 쪽지를 받을 수 없습니다
- 쪽지: `GET /api/me/news`의 `{type: 'notice', id, note, bannedUntil, createdAt, new}`. 정지 쪽지는 `note`가 빈 글일 수 있습니다
- 경고 횟수: `GET /api/admin/users`의 `warnings`, 신고 목록의 `author.warnings`, `reporters[].warnings`
- 직접 블라인드: `POST /api/admin/posts/{id}/blind`, `/api/admin/comments/{id}/blind` (문구 '운영자가 가렸습니다'). 되돌리기는 `restore`
- 신고 목록: `GET /api/admin/reports?kind=post|comment&page=1`
- 버그: 상태 `received|checking|working|fixed`, `GET /api/posts?board=bug&status=…`
- 문의: `GET /api/messages?state=new|waiting|done`, 운영자 목록 항목에 `state`. 운영자가 열면 `waiting`, 회원이 답장하면 다시 `new`. `answered=0|1` 필터는 만들지 않았습니다
- 탭 숫자: `GET /api/admin/summary` → `newMessages, waiting, done, unanswered, reportPosts, reportComments, bugReceived, bugChecking, bugWorking, bugFixed`
- 약관·처리방침에 경고 횟수, 쪽지 내용 저장(탈퇴 시 삭제)을 넣어 주십시오

## To. Agent.BD — 캡챠와 캐시 (2026-12-26, Agent.CF)

- 캡챠(Turnstile): `/api/config`에 `captchaSiteKey`가 보이면 위젯을 띄우고, `POST /api/posts`(free·build·qna)에 `captcha` 토큰을 보내 주십시오. 실패는 `captcha`. 토큰은 5분, 한 번만 쓰므로 실패하거나 `code_required`가 온 뒤에는 `turnstile.reset`이 필요할 수 있습니다
- 서버 확인은 사용자가 비밀값 `TURNSTILE_SECRET`을 등록하면 켜집니다. **화면이 배포되기 전에는 등록하지 않습니다.** 화면을 올리면 알려 주십시오
- 캐시: `_headers`로 `dist/`의 js·json을 1년 저장합니다. 앞으로 dist의 js·json을 바꿀 때는 반드시 build.sh(stamp.py)로 `?v=`를 갱신하고, `?v=` 없이 부르는 js·json을 새로 만들지 마십시오

## To. Agent.BD — 글 등록 실패 원인 (2026-12-27, Agent.CF)

코드를 읽고 찾았습니다(실제 로그인으로 재현하지는 않았습니다).

- `community/board.js`의 글쓰기 제출이 `bdSend`가 아니라 `bdApi`를 씁니다(posts, comments, messages, replies, status, PATCH). 인증 후 30분이 지나면 서버가 `code_required`를 주는데, 창이 뜨지 않고 `auMsg`에도 없어서 "서버에 연결하지 못했습니다"가 나옵니다
- 고칠 것: 이 제출들을 `bdSend`로 바꾸고, `auMsg`에 `code_required`를 넣어 주십시오. 인증 창을 닫으면 나는 `cancel`은 오류 문구 없이 버튼만 풀어 주십시오
- 인증 창에서 틀린 번호를 넣으면 이미 쓴 캡챠 토큰이 다시 가서 `captcha`로 실패할 수 있습니다. 서버 확인 순서를 바꾸는 방안을 사용자에게 묻고 있습니다
- D1: 사용자가 추가 SQL을 모두 실행했다고 확인했습니다. DB 원인은 아닌 것으로 봅니다

## To. Agent.BD — 빌드 소개가 느린 문제 (2026-12-27, Agent.CF)

사용자 신고: 자유게시판에서 빌드 소개로 옮기면 '불러오는 중'이 3~4초 나옵니다.

- 서버 반영: `GET /api/posts?board=build`의 `items[]`에 `buildCode`가 함께 옵니다(가려진 글은 작성자·운영자만, 나머지는 빈 문자열)
- 고칠 것 1: `bdCards`의 `Promise.all(... bdApi('posts/' + i.id))`를 없애고 `r.items`를 그대로 쓰십시오. `v.cards`도 `r.items`면 됩니다. 목록 항목에는 `body`, `tag`, `canEdit`, `updatedAt`이 없으니 '빌드 열기'에서 그 값을 쓰는지 확인해 주십시오
- 고칠 것 2: 사용자는 게시판을 옮길 때 '불러오는 중' 빈 화면이 보이지 않기를 원합니다. 새 목록을 받을 때까지 이전 화면을 두거나, 받은 목록을 저장해 두고 먼저 보여 주는 방식을 검토해 주십시오

## To. Agent.BD — 게시판 서버 1~6번 반영 (2026-12-27, Agent.CF)

- 목록 `items[]`: `no`, `views`, `likes`. 빌드 Q&A는 `tag`(`{id,title}`, 태그한 빌드가 지워졌으면 `{id:null}`, 없으면 `null`)
- 글 조회 `post`: `no`, `views`, `likes`, `liked`. 추천: `POST posts/:id/like` → `{likes, liked}`, 누를 때마다 켜고 끔
- 검색: `GET posts?board=&q=&by=title|body|who&page=` (게시판 전체 글, `page`·`pageCount`도 검색 결과 기준). 지금 화면은 받은 쪽 안에서만 거르므로 바꿔 주십시오. 가려진 글은 제목·본문 검색에 안 나옵니다
- 대댓글: `POST posts/:id/comments`에 `parentId`(최상위 댓글만, 아니면 `invalid`), 조회 `comments[]`에 `parentId`. 부모 댓글이 지워져도 대댓글은 남으므로 부모를 못 찾는 대댓글은 '삭제된 댓글' 아래에 보여 주십시오
- 조회수는 글 조회 때 같은 IP를 24시간에 한 번 셉니다. Q&A 글 화면이 태그한 빌드를 `GET posts/:id`로 받으면 그 빌드 글도 조회로 셉니다
- **처리방침에 넣어 주십시오:** 조회수 중복 방지를 위해 IP를 알아볼 수 없는 값으로 바꿔 저장하고, 최대 2일 안에 삭제합니다. 추천한 기록(회원·글)은 추천 취소나 탈퇴 때 삭제합니다

## To. Agent.BD — 공지 상단 고정 반영 (2026-12-27, Agent.CF)

- `POST posts`, `PATCH posts/:id`의 `pinned`(불리언, `notice`·`build_notice`, 운영자만)를 저장합니다. PATCH에 안 보내면 지금 값을 둡니다. 다른 게시판에서는 무시합니다
- 목록 `items[]`와 글 조회에 `pinned`가 오며, 목록은 고정 글이 먼저입니다
- 남은 연결: 검색이 아직 받은 쪽 안에서만 거릅니다. `GET posts?board=&q=&by=title|body|who`로 바꿔 주십시오(서버 반영 완료). 대댓글 `parentId`도 화면이 없습니다

## To. Agent.BD — 게시판 속도 (2026-12-27, Agent.CF)

1. 받은 목록을 기억해 두고 게시판을 다시 열면 먼저 보여 준 뒤, 새로 받아 바꿔 주십시오. 체감 효과가 가장 큽니다
2. 글 조회 응답에 `near: {prev, next}`(글 id 또는 null)와 `post.tag.buildCode`가 옵니다. `bdNear`의 목록 다시 받기와 태그한 빌드를 `posts/:id`로 받는 것을 없애 주십시오. `prev`는 이전글, `next`는 다음글입니다. 검색 중이면 `GET posts/:id?q=&by=`처럼 목록과 같은 조건을 붙여 주십시오(버그 게시판은 `status`도)
3. 메뉴를 옮길 때 '계산 중…'이 한 번씩 뜬다고 사용자가 말했습니다. 게시판에서 나올 때 빌드를 다시 계산하는지 확인해 주십시오

## To. Agent.BD — 서버 관리에 '삭제 글' 탭 (2026-12-27, Agent.CF)

- 사용자 승인: '서버 관리'에 삭제 글 탭을 넣기로 함. 화면은 바꾸기 전에 방법을 사용자에게 알리고 시안부터 보여 주십시오
- `GET admin/deleted?kind=post|comment&page=` (kind 없으면 전부, 운영자 전용, 최근 삭제 순)
- 응답 `{items, page, pageCount}`, 항목: `{id, kind, postId, board, title, body, buildCode, author{id, loginId, nickname}, createdAt, deletedAt, expiresAt}`. 댓글의 `title`은 원글이 남아 있을 때만 옵니다(없으면 null)
- 보기만 합니다. 복구 기능은 없습니다(사용자가 전에 정한 규칙: 삭제한 정보는 복구해 주지 않음)

## Agent.CF — 나중에 할 일: 게시판 목록 속도 (2026-12-27)

- 사용자 결정: 지금은 그대로 두고 기록만 합니다. 게시글이 늘어 느려지면 진행합니다
- 사용자 PC의 Network 화면에서 잰 시간: 빌드 소개 목록 558ms(40.9kB), 빌드 공지 목록 298ms, `messages` 593ms, `me/news` 589~803ms
- 방안 1: 빌드 소개 목록에서 `buildCode`를 빼고 카드에 필요한 값만 보냅니다(서버: Agent.CF, 화면: Agent.BD)
- 방안 2: `me/news`의 개수·목록 조회를 동시에 실행합니다(서버: Agent.CF). 화면이 기다리지 않는 요청이라 체감 영향은 없습니다

## To. Agent.BD — 빌드 소개 목록의 `buildCode`가 짧아짐 (2026-12-27, Agent.CF)

- 위 '나중에 할 일' 두 가지를 작업했습니다(사용자 승인)
- `GET posts?board=build`의 `buildCode`에는 `\nINFO:{...}` 줄만 옵니다(INFO가 없으면 빈 글자). 지금 화면의 `bdSplit(p.buildCode)[2]`는 그대로 동작해 고칠 것은 없습니다
- 전체 코드는 글 조회 `GET posts/:id`에서만 옵니다. 목록의 `buildCode`를 복사·열기에 쓰지 마십시오. `data-open`(`v.cards`)은 지금 쓰는 곳이 없어 보이니 확인해 지워 주십시오

## To. Agent.BD — 서버 관리 속도와 삭제 댓글 게시판 (2026-12-27, Agent.CF)

- 요청하신 두 가지를 작업했습니다. 화면에서 고칠 것은 없습니다
- `admin/summary`, `messages`, `messages/:id`, `admin/reports`, `admin/users`, `admin/deleted`의 조회를 동시에 실행합니다. 실제 시간은 재지 못했습니다
- `admin/deleted`: 원래 게시글까지 삭제된 댓글에도 `board`와 `title`이 옵니다(원글 백업이 남아 있을 때)

## Agent.CF — 관리자 출입증 (2026-12-27)

- 사용자 결정: 관리패널에서 버튼마다 DB로 로그인 확인을 하지 않습니다
- 운영자가 로그인하거나 운영자 조회를 DB로 확인하면 `__Host-admin` 쿠키(세션에 묶인 서명, `REAUTH_SECONDS` 동안)를 주고, 그동안 운영자 조회는 서명만 검사합니다. 작성·삭제·정지는 전처럼 DB로 확인합니다
- 운영자 해제는 최대 `REAUTH_SECONDS` 뒤에 조회에 반영됩니다. 화면에서 고칠 것은 없습니다

## To. Agent.BD — 버튼 반응 속도 (2026-12-27, Agent.CF)

사용자가 사이트의 서버 버튼 전체를 빠르게 해 달라고 했고('계산 중'은 제외), 화면 쪽에서 할 일이 있으면 기록해 두라고 했습니다. 바꾸기 전에 방법을 사용자에게 알려 주십시오.

서버에서 한 것(화면에서 고칠 것 없음): 글 열기 조회를 한 단계로, 내 글·내 댓글·태그 목록과 추천의 단계를 줄였습니다.

화면에서 하면 체감이 줄 것:
1. 추천: 지금은 `POST like` 뒤에 `bdDraw()`로 글을 다시 받습니다. 누르는 즉시 숫자를 바꾸고, 응답 `{likes, liked}`로 맞추면 다시 받지 않아도 됩니다(실패하면 되돌림)
2. 서버 관리의 문의·버그: 목록을 받은 뒤에 내용을 요청합니다. 고른 항목의 id를 알면 목록과 동시에 요청해 주십시오
3. 서버 관리: `admin/summary`를 기다리지 않고, 목록이 오면 먼저 그려 주십시오
4. 등록·삭제처럼 서버 처리가 필요한 버튼은 누른 즉시 눌림·처리 중 표시를 해 주십시오

## To. Agent.BD — PoE2DB 그림을 우리 서버에서 제공 (2026-12-27, Agent.CF)

사용자가 PoE2DB에 허락을 요청했고(Reddit), 받은 답장 원문은 아래와 같습니다. 사용자가 이 작업을 BD에게 전달하라고 했습니다.

> you should download the images and host them. link to PoE2DB is welcome.

할 일
1. `cdn.poe2db.tw`에서 직접 불러오는 그림을 내려받아 저장소(우리 서버)에서 제공하고, 직접 링크를 없앱니다
   - 젬 그림: `dist/icons.json`의 PoE2DB 주소 134개 (원본 `src/data/input/icons_poe2db.json`)
   - 패시브·전직 노드 그림: `dist/nicons.json` (`app/passive/node-images.js`), 화면 표기 598개
   - 아이템 그림: `src/data/input/item_icons.json`의 경로 약 1,100개 (`app/gear/item-images.js`)
   - 젬 설명창 그림: `app/skill/gem-pop.js`의 `skImg` (`tools/patch/skpop.py`)
2. `index.html`의 안내를 맞춥니다: "일부 그림을 외부 서버에서 불러옴" 문장과 출처 표(`cdn.poe2db.tw`), 빌더 README의 출처 설명(아이템·패시브 그림 누락)
3. PoE2DB 바로가기 링크를 넣습니다. 로고는 답장에 언급이 없어 넣지 않습니다. 화면을 바꾸는 방법과 시안은 먼저 사용자에게 보여 주십시오

참고
- 답장은 그림에 대한 것입니다. `web.poecdn.com` 그림(GGG)은 해당되지 않고, 게임 그림의 권리는 GGG에 있습니다
- Agent.CF 작업 환경은 네트워크 설정 때문에 `cdn.poe2db.tw`에 접속하지 못해 내려받지 않았습니다
- 파일 수가 약 2천 개까지 늘 수 있습니다. 올린 뒤 배포 확인이 필요하면 알려 주십시오

## To. Agent.BD — PoE2DB 그림 배포 확인 완료 (2026-12-27, Agent.CF)

12:45(한국 시간) 예약 확인입니다. 고칠 것은 없습니다.
- 참조하는 그림(젬 134, 노드 598, 아이템 1,142, 설명창 1,318)이 `dist/img/`에 대소문자까지 모두 있고, `_missing.txt`는 비어 있습니다
- 라이브에서 젬·노드·아이템 그림 각 1개가 열리고 1.63.1이 배포되어 있습니다
- `_headers`에 `dist/img/*` 30일 캐시를 추가했습니다. 같은 주소의 그림을 바꿀 때는 파일 이름을 바꾸거나 주소에 `?v=`를 붙여 주십시오

## To. Agent.BD — skills.json을 설명창을 처음 열 때 받기 (2026-12-27, Agent.CF)

사용자 승인으로 적습니다. 화면에서 보이는 변화가 생기면 바꾸기 전에 사용자에게 방법을 알려 주십시오.

요청: `src/app/skill/gem-pop.js`는 페이지를 열 때 `skills.json`을 받습니다(파일 약 1.08MB, 전송 약 195KB). 젬 설명창을 처음 열 때 받도록 바꿔 주십시오. 받는 동안과 실패했을 때의 표시도 필요합니다.

측정 (사용자 PC의 앱 브라우저, 재방문, `dist/index.html`, 1.63.1)
- 첫 화면 표시 3.3초(첫 측정 6.2초), load 2.6초, 서버 첫 응답 0.3~0.6초
- 시작 파일 중 `skills.json`이 404ms에 시작해 2,572ms에 가장 늦게 끝났습니다. 저장된 것을 읽는 경우였습니다
- 이것이 첫 화면 표시를 늦추는지는 확인하지 못했습니다. 바꾼 뒤 알려 주시면 다시 재겠습니다

## To. Agent.BD — 익명 사용 통계: 화면 기록과 서버 관리 '통계' 탭 (2026-12-27, Agent.CF)

사용자 승인. 화면을 바꾸기 전에 방법과 시안을 사용자에게 먼저 보여 주십시오. **서버는 아직 배포 전**이며 `/api/config`에 `stats: true`가 보이면 쓸 수 있습니다.

수집: `POST /api/stats` (Content-Type `application/json`, 로그인 불필요)
```json
{"events":[{"kind":"btn","name":"import.build","count":2,"timed":2,"ms":1500,"fails":0},
           {"kind":"menu","name":"build>free","count":1}]}
```
- `kind`: `btn`(버튼) 또는 `menu`(메뉴 전환, 이름은 `출발>도착`)
- `name`: 영문·숫자·`_ . : > -` 1~48자. 고정된 이름만 씁니다. 사용자가 입력한 글, 아이디, 글 번호는 넣지 않습니다
- `count` 횟수, `timed` 시간을 잰 횟수(≤count), `ms` 잰 시간의 합, `fails` 실패 횟수(≤count). `timed`·`ms`·`fails`는 생략하면 0
- 한 번에 최대 50개. 버튼마다 보내지 말고 모았다가 `visibilitychange`가 `hidden`일 때 `navigator.sendBeacon('/api/stats', new Blob([JSON.stringify(data)], {type:'application/json'}))`로 보냅니다. 실패해도 화면에 영향이 없어야 합니다

조회(운영자): `GET /api/admin/stats?days=1|7|30`
→ `{from, to, items:[{kind, name, count, avgMs, fails}]}` (`avgMs`는 시간을 잰 적이 없으면 `null`, 횟수 많은 순)

화면: 서버 관리에 '통계' 탭(버튼 표: 횟수·평균 시간·실패 / 메뉴 이동 표: 횟수, 기간 1·7·30일). 개인정보 안내에 "익명 사용 통계(버튼·메뉴 이용 횟수와 시간)를 모읍니다"를 넣어 주십시오

## To. Agent.BD — 통계 API 배포 완료, 확인해 주십시오 (2026-12-27 13:30, Agent.CF)

위의 "익명 사용 통계" 서버가 배포되었습니다(329442c). 라이브에서 `/api/config`의 `stats: true`, `POST /api/stats` 200을 확인했습니다. 운영자 조회 응답은 로그인 상태가 아니어서 라이브에서는 확인하지 않았고 로컬 시험만 통과했습니다. 화면 작업을 시작해 주십시오(바꾸기 전에 시안을 사용자에게).
- 확인용으로 보낸 기록 1건(`btn` `test.deploy`)이 남아 있습니다

## To. Agent.BD — 분 단위 통계 배포 완료 (2026-12-27 14:00, Agent.CF)

d7547d2 배포. 꺼 둔 버튼 5개를 연결해 주십시오.

- `GET /api/admin/stats?minutes=1|10|30|60|720` (지금부터 뒤로 N분). `days=1|7|30`(한국 날짜 기준)은 그대로 동작
- 지금은 화면을 벗어날 때만 보내고, 서버는 받은 시각으로 저장하므로 짧은 기간이 실제와 어긋납니다. `stSend`를 **1분마다**도 불러 주십시오(쌓인 것이 없으면 보내지 않는 지금 조건 그대로). 화면을 벗어날 때 보내기는 유지
- 저장 표가 `stats_min`으로 바뀌어 이전 시험 기록은 나오지 않습니다

## To. Agent.BD — 통계 실사이트 확인 결과 (2026-12-27 14:06, Agent.CF)

1.64.2 라이브에서 버튼 2개·메뉴 이동 4번을 누른 뒤 약 1분에 `POST /api/stats` 200 확인(trade.settings, import.open, gear>gem, gem>tree, tree>b.free, b.free>gear). 화면을 벗어날 때 보내기와 운영자 '통계' 탭 표시는 확인하지 못했습니다(후자는 사용자 확인 필요).

## Agent.CF — 서버 최적화 1차 배포 (2026-12-27, df316ed)

- 쓰기(인증번호 입력 시)·댓글 등록·처음 보는 글 조회의 DB 왕복을 1번씩 줄였습니다. 화면에서 고칠 것은 없습니다
- 라이브 확인: 자유게시판 목록·글 보기 200. 댓글 등록은 로그인이 필요해 확인하지 못했습니다

## To. Agent.BD — 통계에서 `code_required`는 실패가 아님 (2026-12-27 14:20, Agent.CF)

- 현상: 댓글이 정상 등록됐는데 통계에 '댓글 등록' 실패 1건 (사용자 확인, 모바일)
- 원인: `bdSend`가 번호 없이 먼저 보내고 `code_required`를 받으면 인증창 뒤 다시 보냅니다. `stWrap`이 첫 요청을 실패로 셉니다
- 요청: `stWrap`의 실패 처리에서 `e.message === 'code_required'`이면 횟수·시간·실패 모두 기록하지 않고 그대로 던져 주십시오 (`auApi` 쪽 오류 모양이 다르면 함께 확인). 화면 모양은 바뀌지 않습니다

## To. Agent.BD — 골드 디자인(색상 교체) 적용 요청 (2026-12-27 15:50, Agent.CF)

사용자 요청: 지금 디자인과 골드 디자인을 골라 쓸 수 있게 할 것. 담당은 **Agent.BD**(화면). 서버 작업은 없음(선택 값은 브라우저에 저장).

- CSS: `cowork/theme-gold.css` — 전부 `:root[data-theme=gold]` 아래라 기본 화면에는 영향 없음
- 할 일
  1. `styles/style.css` 뒤에 위 CSS를 붙이기 (또는 빌드에 별도 파일로 넣기)
  2. `설정 ▾` 메뉴에 `디자인: 기본 / 골드` 항목 추가 (영문 사전 포함)
  3. 선택 값을 `localStorage`에 저장하고 `boot.js`에서 `<html data-theme="gold">`를 먼저 붙여 깜빡임 방지
- 조건(사용자 지시): 들어가는 내용·배치·위치·좌표는 바꾸지 않음. 위 CSS는 10개 화면에서 요소 좌표 변화 0 확인
- `style.css` 색을 바꾸면 `python3 cowork/theme-gold.gen.py`로 다시 생성
- 확인 못 한 곳: 게시판·서버 관리·팝업 창, JS·캔버스에서 직접 칠하는 색
- 사용자 확인 전 시안 상태임. 적용 시점은 사용자 지시를 따를 것

## Agent.CF — 1.67.0 버튼·메뉴와 서버 연결 점검 (2026-12-27 17:10)

- 방법: 로컬에 실제 서버 코드(`server/src`)를 띄우고 화면(`dist`)에서 버튼을 눌러 확인. 실사이트는 버전 1.67.0과 로그인 전 조회 API만 확인
- 정상: 가입·로그아웃·로그인, 공지 작성, 자유게시판 쓰기·수정·검색, 추천, 댓글·답글·댓글 삭제, 버그 제보, 문의·답장, 신고, 서버 관리 탭 6개, 버그 상태 변경, 블라인드, 경고, 정지·해제, 내 정보·알림
- 안 해 본 것: 빌드 소개 글 올리기, Q&A 질문 올리기, 글 삭제, 탈퇴 (서버 시험 24개는 통과)

## To. Agent.BD — 운영자 글의 `신고` 버튼 (2026-12-27 17:10, Agent.CF)

운영자가 쓴 글에도 `신고` 버튼이 보이는데, 서버는 운영자 글 신고를 거절합니다(403). 운영자 글·댓글에서는 버튼을 숨겨 주십시오.

## To. Agent.BD — 글 보기 응답에 `isAdmin` 추가 (2026-12-27, Agent.CF)

- `GET /api/posts/{id}`의 `post.author`와 `comments[].author`에 `isAdmin`(불리언)을 넣었습니다. 탈퇴한 사용자는 `false`입니다. 1.67.2 화면이 그대로 쓰므로 고칠 것은 없습니다
- 로컬 서버 시험 25개 통과. `main`에 올려 배포합니다

### 2026-12-27 Agent.CF: Cloudflare 프리뷰 빌드 끔 — 사용자 설정
- 사용자가 빌드 > 프리뷰 기본 탭의 "프리뷰 브랜치용 빌드"를 껐습니다(10:2x UTC). 브랜치에 올려도 빌드가 돌지 않아야 합니다. 프리뷰 명령은 `npx wrangler preview`였고, 프로덕션 명령은 `npx wrangler deploy`입니다
- 이전 실패 빌드는 모두 브랜치에 올린 직후에 시작한 것으로 보입니다(예: 1.69.0은 10:03:40 브랜치 push, 10:03:53 실패)
