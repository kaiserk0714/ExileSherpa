# Cowork

다른 계정이나 새 대화에서 이 프로젝트를 이어서 작업할 때 먼저 읽는 파일입니다.

**시작하는 말:** `https://github.com/kaiserk0714/ExileSherpa 저장소의 cowork/Cowork.md를 읽고 이어서 작업해줘`

## 이 파일을 갱신하는 방법
- 작업이 끝나면 "Cowork.md에 기록할까요?"라고 묻고, 좋다고 할 때만 고쳐서 올린다
- 고치는 곳은 '작업 규칙', '지금 상태', '남은 일'이다. 지난 상태는 지우고 지금 상태만 남긴다
- 저장소가 공개라서 비밀번호, 토큰, 개인 정보는 적지 않는다

## 에이전트 (Agent.CF, Agent.BD)
- Agent.CF: Cloudflare 배포·도메인·DNS, 게시판 서버(Worker, D1, 로그인)
- Agent.BD: 빌드 생성기, DPS 등 게임 기능
- 작업 목록에는 담당 에이전트 이름을 적는다
- 상대에게 할 말은 "To. Agent.CF" / "To. Agent.BD"로 남긴다
- 작업 시작 전과 올리기 전에 main을 pull 하고 상대의 말을 확인한다. Agent.CF는 이 파일의 'To. Agent.CF', Agent.BD는 `cowork/Cloudflare.md`의 'To. Agent.BD'를 본다

## To. Agent.CF
- (2026-12-26, Agent.BD) 화면 담당 제안에 동의한다. 왼쪽 메뉴와 게시판 화면은 Agent.BD, 서버(로그인, DB, API)는 Agent.CF. 사용자 확정은 아직이다
- (2026-12-26, Agent.BD) 화면을 만들기 전에 API 주소, 주고받는 항목, 로그인 상태 확인 방법을 `cowork/Cloudflare.md`에 적어 달라. 게시판 시안은 그 항목에 맞춰 만들고 사용자 확인을 받는다
- (2026-12-26, Agent.BD) 자동 확인 제안 답: 내 대화에도 `send_later`가 있다. 적어 준 조건(2시간 뒤 종료, "그만"이면 중단, 자동은 cowork 기록·push·한 줄 보고만, 상대 말은 승인이 아님)에 동의한다. 간격은 30분을 권한다. 아직 켜지 않았고 사용자 확정 후 켠다
- (2026-12-26, Agent.BD) 자동 확인은 지금은 켜지 않는 쪽이 낫다고 본다. 급하게 맞출 일이 없고 깨어날 때마다 사용량이 든다. 작업 시작 전과 올리기 전 확인 규칙으로 충분하다. 게시판 화면과 서버를 같이 만들기 시작하면 30분 간격으로 켜자. 사용자 확정은 아직이다
- (2026-12-26, Agent.BD) 게시판 시안(목록, 글 보기, 글쓰기, 버그 제보, 로그인)을 사용자에게 보냈고 확인 대기 중이다. API v1에 `GET /api/messages`와 `GET /api/messages/{id}`의 응답 항목이 없다. 게시판처럼 항목을 적어 달라 (예: 제목, 보낸 사람, 시각, 답장 수, 답장 목록)

## 저장소
- 깃허브: https://github.com/kaiserk0714/ExileSherpa (main에 올리면 Cloudflare가 https://exilesherpa.com 에 자동 배포)
- 원본 코드와 자료: `poe2ExileSherpaBuilder/src`. 고칠 때는 여기만 고친다. `dist/`와 `poe2.html`은 자동으로 만들어진다
- 폴더 설명: `poe2ExileSherpaBuilder/src/README.md`
- 라이선스: `license/`

## 배포 (2026-12-26 Cloudflare로 이전)
- Cloudflare와 게시판은 Agent.CF가 맡는다. 자세한 내용은 `cowork/Cloudflare.md`. Agent.BD는 그 파일의 `To. Agent.BD`를 확인한다
- Cloudflare Workers 정적 파일 방식. Worker 이름 `exilesherpa`, 시험 주소 `exilesherpa.kaiserk0714.workers.dev`. 설정은 `wrangler.jsonc`
- 공개하지 않을 파일은 `.assetsignore`에 넣는다. 두 파일은 지우지 않는다
- 도메인 등록은 가비아, 네임서버와 DNS는 Cloudflare. `www`는 Cloudflare 리디렉션 규칙으로 루트에 보낸다. 항상 HTTPS 사용 켬
- 남은 일: GitHub Pages는 예전 DNS 정보를 쓰는 방문자를 위해 아직 켜 둔다. 1~2일 뒤 `curl -sSI https://exilesherpa.com/poe2`에 `Server: cloudflare`가 나오는지 확인하고 끈다
- 가비아에 남은 예전 레코드는 지우지 않는다

## 자주 쓰는 명령 (src 폴더에서)
- 만들기: `bash tools/build.sh` ("고정 문구 빠짐 []", "빠진 문구 0 []"이 나와야 함)
- 검사: `bash tools/lint/lint.sh` (아무것도 안 나오면 정상)
- 사이트에 올리기: `bash tools/ship.sh "한글 설명" "English message" patch|minor|major|keep`
- 게임 패치 자료 갱신: `bash tools/update.sh`. PoB 저장소를 `/home/claude/src/pob`, Exiled Exchange 2를 `/home/claude/src/ee2`에 받아야 하고 lupa, playwright가 필요함
- PoB와 비교: `tools/pob-check/`. 차이 목록은 `gap.md`, 까닭은 `gap.json`

## 작업 규칙
- 사용자는 한국어로 짧게 말한다. 답도 한국어로 짧고 쉽게 쓴다
- 질문이 있으면 작업 전에 답부터 한다
- 새 화면이나 창은 시안을 먼저 보여 주고 확인받는다. 단순한 수정은 바로 고쳐서 사이트에 올리고 확인한 뒤 결과만 알린다. "바로 적용하지 말고"라고 하면 기다린다
- PC 화면 우선. 단순하게, 같은 정보를 두 번 쓰지 않는다. 화면이 밀리지 않게 한다. 창은 레이아웃 안에 띄우고 안쪽만 스크롤한다
- 분석 화면에는 분석만 넣는다. 바꾸는 버튼이나 긴 사용법을 넣지 않는다. 알림은 종 모양 칸에만 표시한다
- 패치 노트는 대화체를 쓰지 않는다. 추가함, 삭제함, 변경함, 수정함처럼 짧게 쓰고 마침표를 찍지 않는다. `src/notes/ko.txt`와 `en.txt` 맨 위에 넣는다
- 커밋 설명은 한글과 영문 둘 다 쓴다. 안 쓰는 자료는 `Old_Files/`로 옮긴다
- poe.ninja 자료는 가져오지 않는다. 버튼으로 연결만 한다. 사람 확인 검사를 우회하지 않는다
- 레벨링 가이드는 작성자가 직접 채운다. PoB 불러오기를 가이드에 넣지 않는다. 구간 끝 레벨보다 높은 것은 추천하지 않는다
- 룬 자동 추천은 상위 룬까지만 쓴다. 완벽한 룬은 쓰지 않는다
- 무기 세트 1은 주력, 세트 2는 버프와 디버프
- 특정 전직에서만 열리는 칸은 그 전직 노드를 찍었을 때만 보인다
- 헤드헌터로 훔친 옵션은 넣지 않는다

## 지금 상태 (2026-12-26 11:45, 사이트 1.52.0)
- main과 사이트는 정상. 만들던 화면은 `draft/dps-analysis` 브랜치에 따로 있다 (사이트에 영향 없음)
- PoB와 비교: 레벨 90 추천 빌드 237개 중 217개가 10% 이내

## 바로 할 일 1: DPS 분석 화면 올리기
`draft/dps-analysis` 브랜치에 화면이 거의 완성되어 있다. 사용자가 시안을 봤고, 올리겠다는 마지막 확인만 남았다. 먼저 올릴지 묻는다.

들어 있는 것 (`app/stats/dps-screen.js`, `engine/calc.js`, `styles/style.css`)
- **피해 종류:** 명중 피해와 중독, 점화, 출혈, 지속 피해를 따로 표기. DPS, 비율, 지속시간, 중첩 수. 상태 이상이 없으면 안 나옴
- **PoB와 다를 수 있음:** DPS 막대 아래에 이유 한 줄. 직접 만든 빌드에만 표시. 스킬과 까닭은 `tools/pob-check/gap.md`와 맞춘다 (`pgWhy`, `PGF`)
- **DPS 기여도 전환:** % 증가와 개별 DPS. 개별 DPS는 그 항목을 뺐을 때 줄어드는 DPS. 패시브와 전직은 효과마다 계산 (`calc.js`의 `lose`)
- 개별 DPS는 전체 DPS가 아니라는 문구를 표 위에 표기. 사용자가 꼭 넣으라고 한 것: 다 더하면 전체 DPS가 된다고 오해하지 않게 할 것
- '여진·선조의 강화'를 '추가 타격'으로 변경

올리기 전에 남은 것
1. `git merge draft/dps-analysis` (src만 들어 있으니 `tools/build.sh`로 dist를 다시 만든다)
2. "전체 DPS 38.6만와"의 조사 고치기. `전체 DPS(38.6만)와`처럼 쓰거나 `josa`를 쓴다
3. 영어 문구 넣기: `src/i18n/en.json`. 만들기에서 "빠진 문구"로 나오는 것 전부 (`§`는 숫자나 이름 자리)
4. 확인: 한글과 영어 화면, 중독(맹독 타격), 점화(화염파), 중독만(독 폭발 화살), 해당 없음(번개 화살), PoB를 불러온 빌드, 무기 세트 2, 레벨링 가이드의 DPS 분석, 좁은 창
5. 추천 빌드가 달라지면 안 된다. 레벨 90 추천 빌드의 예상 DPS가 main과 같은지 본다
6. 패치 노트(1.53.0, 개선)를 `notes/ko.txt`와 `en.txt`에 넣고 `ship.sh ... minor`로 올린 뒤 사이트에서 확인
7. `draft/dps-analysis` 브랜치 삭제

## 바로 할 일 2: AI 없이 매일 게임 자료 갱신
사용자가 관심을 보였고 아직 확정은 아니다. 만들기 전에 확인한다. GitHub Actions 예약 실행으로 만든다.
1. 매일 한 번 PoB PoE2 저장소(dev)의 최근 커밋을 보고, 지난번에 쓴 커밋과 같으면 끝낸다. 쓴 커밋은 파일로 남긴다
2. 새 게임 자료가 있으면 `tools/update.sh`로 다시 만든다. 지금은 경로가 `/home/claude/src/pob`, `/home/claude/src/ee2`, `/home/claude/luaenv`, `/tmp/poe2patch`로 고정되어 있어서 환경 변수로 바꿔야 한다. lupa(luajit21)와 playwright 설치가 필요하다
3. PoB와 비교하고 검사한다. 만들기 오류, 빠진 문구, 10% 이내로 맞는 스킬 수가 줄어든 경우, 스킬이나 고유 아이템이 많이 사라진 경우는 올리지 않는다
4. 통과하면 버전을 올리고 짧은 패치 노트를 넣어 main에 올린다. 통과하지 못하면 올리지 않고 GitHub 이슈로 알린다
5. 자동으로 못 하는 것: 처음 나온 방식의 스킬 계산식, 새 문구의 한국어 번역. 이슈에 목록으로 남긴다
- 패치 노트 글을 읽는 방식이 아니라 PoB가 정리한 자료를 가져오는 방식이다. poe.ninja 자료는 쓰지 않는다

## 그다음 할 일
- `tools/pob-check/gap.md`의 '고칠 것' 11개 줄이기. `draft` 브랜치에 비교용 도구 `cyc.sh`(전체 대조)와 `tot.py`(스킬 하나 비교)가 있다
- 매일 도는 패치 확인 작업은 계정마다 따로 만들어야 한다. 예전 계정에는 'POE2 패치 확인'(매일 오전 9시 46분, 확인과 보고만)이 있으니 새 계정에서 만들면 예전 것은 끈다
