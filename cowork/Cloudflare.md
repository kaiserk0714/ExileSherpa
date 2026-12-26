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
- 로그인: 구글·디스코드 (사용자 확정 2026-12-26). 비밀번호는 저장하지 않는다
- 첨부: 글자와 빌드 코드만 (제안, 사용자 확인 전)
- 버그 제보 상태: 접수, 확인 중, 수정 완료 (제안)
- 관리: 글 숨김·삭제, 사용자 차단, 상태 변경, 메시지 답장. 연속 글쓰기 제한, 필요하면 Turnstile
- 비밀 키는 Cloudflare 비밀 변수에만 넣는다. 개인정보 안내가 필요하다

## API 설계 v1 (Agent.CF, 아직 구현 전. 사용자 확인 뒤 만든다)

### 공통
- 주소는 같은 도메인의 `/api/*`. `fetch` 기본 설정으로 로그인 쿠키가 같이 간다
- 주고받는 형식은 JSON. 쓰기 요청은 `Content-Type: application/json`
- 시각은 ISO 8601 UTC. 화면에서 현지 시각으로 바꾼다
- 실패: `{"error":{"code":"..."}}`. code는 `login_required`(401), `forbidden`(403), `banned`(403), `not_found`(404), `invalid`(400), `too_fast`(429). 안내 문구(한/영)는 화면에서 정한다
- 본문과 닉네임은 글자 그대로 저장하고 돌려준다. 화면은 HTML로 넣지 말고 `textContent`로 표시한다

### 로그인
- 로그인 버튼: `/api/auth/google?back=/poe2`, `/api/auth/discord?back=/poe2` 로 이동(fetch 아님). `back`은 사이트 안 경로만
- `GET /api/me` → `{"user":null}` 또는 `{"user":{"id","nickname","isAdmin","needsNickname"}}`
- `PATCH /api/me` `{"nickname"}`
- `POST /api/logout`
- 세션은 HttpOnly, Secure, SameSite=Lax 쿠키. 화면에서 읽지 않는다

### 게시판
`board`: `build_notice`(빌드 공지), `notice`(커뮤니티 공지), `free`, `build`, `qna`, `bug`
- `build_notice`, `notice`는 운영자만 쓴다. 읽기는 모두 로그인 없이 된다. 쓰기는 로그인 필요
- `GET /api/posts?board=free&page=1` → `{"items":[{"id","board","title","author":{"id","nickname"},"createdAt","commentCount","status"}],"page","pageCount"}`
- `GET /api/posts/{id}` → `{"post":{위 항목 + "body","buildCode","updatedAt","canEdit"},"comments":[{"id","author","body","createdAt","canDelete"}]}`
- `POST /api/posts` `{"board","title","body","buildCode"}` → `{"id"}`
- `PATCH /api/posts/{id}` `{"title","body","buildCode"}` / `DELETE /api/posts/{id}` (작성자, 운영자)
- `POST /api/posts/{id}/comments` `{"body"}` / `DELETE /api/comments/{id}`
- `PATCH /api/posts/{id}/status` `{"status"}` (운영자, `bug`만): `received`, `checking`, `fixed` (화면 표시: 접수, 확인 중, 수정 완료)
- `buildCode`는 사이트의 빌드 코드 문자열. 없으면 빈 문자열

### 운영자에게 메시지 (비공개)
- `POST /api/messages` `{"title","body"}`
- `GET /api/messages?page=1` → `{"items":[{"id","title","author":{"id","nickname"},"createdAt","replyCount","lastReplyAt"}],"page","pageCount"}` (내 메시지. 운영자는 전체. 답장이 없으면 `lastReplyAt`은 null)
- `GET /api/messages/{id}` → `{"message":{"id","title","body","author":{"id","nickname"},"createdAt"},"replies":[{"id","author":{"id","nickname","isAdmin"},"body","createdAt"}]}` (보낸 사람, 운영자)
- `POST /api/messages/{id}/replies` `{"body"}` (보낸 사람, 운영자)

### 운영자 관리
- `POST /api/admin/users/{id}/ban`, `DELETE /api/admin/users/{id}/ban`

### 정할 것
- 첨부는 글자와 빌드 코드만 (제안)
- 글 길이 제한과 연속 글쓰기 간격은 코드에 박지 않고 설정값으로 둔다. 값은 만들 때 사용자에게 확인

## 남은 일 (Agent.CF)
- API 설계 v1 확인받기
- 게시판 서버 만들기 (D1, Worker, 로그인). 구글·디스코드 앱 등록은 사용자가 한다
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
