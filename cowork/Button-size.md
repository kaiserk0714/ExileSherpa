# 한국어·영어 버튼 크기 비교 (Agent.BD, 2026-12-27, 1.67.6)

확인만 했고 화면은 고치지 않았습니다. 크기 기준은 Agent.DS가 정합니다.

- 방법: 로컬에 실제 서버 코드와 예시 글을 띄우고, 같은 화면 69개를 한국어와 영어로 열어 버튼·선택 칸·표시·표 머리의 폭과 높이를 비교 (단위 px)
- 결과: PC(1440) 500종 중 180종, 모바일(390) 474종 중 201종의 크기나 줄 수가 달라짐. 골드 디자인도 거의 같음(PC에서 3종만 다름)
- 한계: 로컬에는 공식 이미지 서버와 웹 글꼴 일부가 막혀 있어 실사이트와 몇 px 다를 수 있음. 캡차 칸, 장비 카드 안의 세부 창 일부는 재지 않음

## 먼저 고칠 것 (줄바꿈·잘림·밀림)

| 화면 | 곳 | 한국어 → 영어 | 문제 | 제안 |
|---|---|---|---|---|
| PC 왼쪽 메뉴 | `레벨링 가이드`, `생존 분석`, `가이드 설명`, `필수 퀘스트`, 커뮤니티의 `공지사항` | 높이 38→54.5, 33→52 | 두 줄이 되어 아래 메뉴가 밀림 | 영어 문구 줄이기(예: Guide, Defence, About, Quests, Notices) + 한 줄 고정 |
| PC 설정 메뉴 | `디자인: 기본` | 136x44.8→136x69.6 | 두 줄 | 문구 `Theme: Default` 또는 메뉴 폭 늘리기 |
| PC 상단 | 주력 스킬 고르는 칸 | 높이 44→63.6 | 긴 스킬 이름이 두 줄, 상단 줄이 커짐 | 한 줄 고정 + 넘치면 … |
| PC 장비 | `추천 장비`, `장비 메뉴 ▾` | 폭 79.7→118.1, 90.1→96.6 | 버튼 높이는 38인데 글자가 두 줄로 넘침. 제목도 `[ Main ha…`로 잘림 | 문구 `Suggest`, `Menu ▾` + 한 줄 고정 |
| PC DPS 분석 | 탭 6개 (`.dp-b button`) | 예: 109.9→172.4 | 탭 글자가 서로 겹쳐 잘림 | 영어 문구 줄이기(예: Sources, Cost, Always on, Spirit gems, Add spirit, Excluded) |
| PC DPS 분석 | 위쪽 선택 칸 줄 | - | 영어에서 `고유 아이템` 칸이 둘째 줄로 내려가 아래가 밀림 | 선택 칸 폭 고정 |
| PC 도움말 | `최종 분석 열기`, `생존 분석 열기` | 150x46.9→150x75.8 | 두 줄 | 문구 `Open` 또는 폭 늘리기 |
| PC 게시판 표 | 머리의 `조회`·`추천` | 높이 42→66.1 | `Views`·`Suggested`가 60 폭에서 글자 중간에 꺾여 머리줄 전체가 커짐 | `.bd-t .v` 폭 60→76, `추천`은 `Likes` |
| PC 게시판 표 | `고정` 표시 | 36x16→36.1x40.8 | `Pinned`가 꺾임 | `#bd .bd-badge`에 `white-space: nowrap` + 번호 칸 폭 늘리기 |
| 모바일 내정보 | 탭 3개 | 높이 42.8→67.6 | 두 줄 | 문구 `News`, `Posts`, `Comments` |
| 모바일 가입 고지 | `동의하고 QR 생성` | 높이 45.2→72.4 | 두 줄 | 문구 `Agree & get QR` |
| 모바일 서버 관리 | 탭 6개, 아래 처리 버튼 | 탭 높이 92.4→142, 버튼 폭 30·높이 67.6→216.4 | **한국어에서도** 글자가 세로로 깨지고 창이 옆으로 넘침 | 탭은 옆으로 밀기, 버튼은 줄 바꿔 배치. 배치 시안 필요 |
| 모바일 주얼 | 저항 수치·`활성화 주얼 슬롯` | 가로 500→580 | **한국어에서도** 글자가 겹치고 화면이 옆으로 넘침 | 줄을 나눠 배치 |

## 폭만 달라지는 것 (글자는 안 깨짐)

글자 길이만큼 폭이 정해지는 버튼입니다. 크기를 고정하려면 `min-width`를 긴 쪽에 맞추면 됩니다.

- 차이가 큰 것: 스킬 화면의 끼운 젬 이름, `전직 선택` 98→186, `탈퇴` 62→145, `내 노드만` 94→156, 서버 관리의 `댓글` 62→113
- 한국어가 더 넓은 것: `유저 통계 보기` 114→100, `가이드 리스트` 151→133, `전체를 파일로 내보내기` 199→162
- 닫기 `✕`도 46→43.4로 달라짐: 언어마다 글꼴이 달라서. 폭 고정 권장
- 모바일 위쪽 메뉴는 옆으로 미는 줄이라 폭이 달라도 밀리는 것이 없음

## 같이 찾은 영어 오역

- 게시판 `수정` 버튼과 글 수정 제목이 `Crystal`로 나옴. 룬 재료 '수정'과 같은 사전 칸을 써서 생김. `Edit`가 맞음
- 게시판 `추천`이 `Suggested`로 나옴. 추천 장비·젬과 같은 사전 칸을 씀. `Like`가 맞음

## 전체 목록

`+N`은 같은 버튼이 나오는 다른 화면 수. 게임 자료 이름(젬·장비·노드·패치 버전)이 들어간 줄도 있습니다.

### PC 1440

| 처음 나오는 화면 | 위치 | 한국어 → 영어 | 크기 | 표시 |
|---|---|---|---|---|
| 첫 화면 +39 | `#skw > #skb` | 번개 화살 번개 → Lightning Arrow Lightning | 233.1x44 → 233.1x63.6 | 줄바꿈  |
| 첫 화면 +39 | `#src > #njb` | 유저 통계 보기 → Player stats | 113.5x28 → 99.9x28 |  |
| 첫 화면 +12 | `.ng > #b-def` | 생존 분석 → Defence Analysis | 149x33 → 149x52 | 줄바꿈  |
| 첫 화면 +48 | `.ng > #m-gin` | 레벨링 가이드 → Leveling Guide | 161x38 → 161x54.5 | 줄바꿈  |
| 첫 화면 +3 | `.row > button.btn` | 추천 전직 채우기 → Fill recommended | 143x38 → 158.1x38 |  |
| 첫 화면 +3 | `.row > button.btn` | 뒤로가기 → Step back | 90x38 → 101.7x38 |  |
| 첫 화면 +3 | `. > button` | 1 투사체 근접성 전문화 → 장거리 사격 누적 2점 투 → 1 Projectile Proximity Specialisatio | 591x94.4 → 591x119.2 | 줄바꿈  |
| 첫 화면 +3 | `.aop > button.on` | 장거리 사격 → Far Shot | 104.6x34 → 86.8x34 |  |
| 첫 화면 +3 | `.aop > button` | 근접 사격 → Point Blank | 90.2x34 → 105.1x34 |  |
| 설정 메뉴 +9 | `.hmu > #thm` | 디자인: 기본 → Design: Default | 136x44.8 → 136x69.6 | 줄바꿈  |
| 빌드 tree  | `#nf > button.on` | 전체 24 → All 24 | 73.4x32 → 62.9x32 |  |
| 빌드 tree  | `#nf > button` | 생존 3 → Defence 3 | 64.6x32 → 92.2x32 |  |
| 빌드 tree  | `#nf > button` | 유틸 7 → Utility 7 | 63.9x32 → 73.8x32 |  |
| 빌드 tree  | `#tsw > button.s1.on` | 무기 세트 1 → Weapon Set 1 | 104.8x40 → 130.2x40 |  |
| 빌드 tree  | `#tsw > button.s2` | 무기 세트 2 → Weapon Set 2 | 107.8x40 → 130.9x40 |  |
| 빌드 tree  | `.tbar > #mine` | 내 노드만 → My passives only | 93.8x38 → 155.7x38 |  |
| 빌드 gem  | `.glt > button.btn` | 무기 세트 → Weapon sets | 94x38 → 123.1x38 |  |
| 빌드 gem  | `.gqr > button.btn` | 주력 스킬 바꾸기 → Change main skill | 143x38 → 156.1x38 |  |
| 빌드 gem  | `#gsub > button` | 추천 → Suggested | 52x28.1 → 94.6x28.1 |  |
| 빌드 gem  | `#gsub > button` | 전체 → All | 52x28.1 → 41.3x28.1 |  |
| 빌드 gem  | `#gsub > button` | 혈통 → Lineage | 52x28.1 → 74.8x28.1 |  |
| 빌드 gem  | `#gws > button` | 원소 관통 → Elemental Penetration | 113.1x34 → 200.5x34 |  |
| 빌드 gem  | `#gws > button` | 원소 병기 II → Elemental Armament II | 125x34 → 204.8x34 |  |
| 빌드 gem  | `#gws > button` | 번개 조율 → Lightning Attunement | 113.1x34 → 197.5x34 |  |
| 빌드 gem  | `#gws > button` | 원소 집중 → Elemental Focus | 113.1x34 → 163.2x34 |  |
| 빌드 gem  | `#gws > button` | 무거운 투사체 II → Heavy Projectiles II | 154x34 → 181.8x34 |  |
| 빌드 gem +2 | `.grb > button.btn` | 바꾸기 → Swap | 85.3x38 → 66x38 |  |
| 빌드 gear +3 | `.itab > button` | 장비 → Gear | 66x38 → 71.1x38 |  |
| 빌드 gear +3 | `.itab > button` | 주얼 → Jewels | 65x38 → 85.6x38 |  |
| 빌드 gear +3 | `.gn-r > button.lk` | 계산 내역 → Breakdown | 83.9x32 → 99.8x32 |  |
| 빌드 gear +3 | `. > button.btn` | 종자 장비 → Squire gear | 91.9x38 → 109.9x38 |  |
| 빌드 gear +3 | `.gv-dh > button.btn` | 추천 장비 → Suggested gear | 79.7x38 → 118.1x38 | 줄바꿈  |
| 빌드 gear +2 | `.trs > a.btn` | 거래소 → Trade | 58x38 → 53.7x38 |  |
| 빌드 gear +3 | `.gv-mw > button.btn.on` | 장비 메뉴 ▾ → Gear menu ▾ | 90.1x38 → 96.6x38 | 줄바꿈  |
| 빌드 gear +5 | `.gv-ln > button.stb` | 룬 넣기 → Add a rune | 50x28 → 88x28 |  |
| 빌드 dps  | `. > #d-boss` | 15티어 맵 보스 → Tier 15 map boss | 214x38 → 237x38 |  |
| 빌드 dps  | `. > #d-part` | 광선 (6.6만) → Beam (66.4K) | 143x38 → 170x38 |  |
| 빌드 dps  | `. > #d-uni` | 핵심 고유만 → Key uniques only | 159x38 → 234x38 |  |
| 빌드 dps +1 | `.dp-b > button` | DPS 기여도 → What raises your DPS | 91.7x38.7 → 139.9x38.7 | 잘림 |
| 빌드 dps +1 | `.dp-b > button` | 사용 비용 → Cost to use | 77.9x38.7 → 80.1x38.7 | 잘림 |
| 빌드 dps +1 | `.dp-b > button` | 상시 적용 조건 → What is usually true in fights | 109.9x38.7 → 172.4x38.7 | 잘림 |
| 빌드 dps +1 | `.dp-b > button` | 사용 중인 정신력 젬204/212 → Spirit gems in use204/212 | 203x38.7 → 166.3x38.7 | 잘림 |
| 빌드 dps +3 | `.dp-b > button` | 추가 추천 정신력 젬 → Suggested spirit gems | 141.8x38.7 → 140.6x38.7 | 잘림 |
| 빌드 dps +1 | `.dp-b > button` | DPS 제외 항목 → Not counted in DPS | 109.9x38.7 → 124.8x38.7 | 잘림 |
| 빌드 dps +1 | `.seg > button.on` | % 증가 → % increase | 76.5x32 → 109.8x32 |  |
| 빌드 dps +1 | `.seg > button` | 개별 DPS → Individual DPS | 91.4x32 → 130.5x32 |  |
| 빌드 def +1 | `.dp-b > button` | 저항 → Resistances | 55x41 → 116.2x41 |  |
| 빌드 def +1 | `.dp-b > button` | 방어 → Defence | 55x41 → 85.6x41 |  |
| 빌드 chk  | `.an-w > button.an-r.f` | 추천 에메랄드 끼우기 (옵션 4개) 희귀 및 고유 적  → Suggested Emerald (4 mods) 18% incre | 407.4x76.1 → 407.4x96.4 | 줄바꿈  |
| 빌드 chk  | `.an-w > button.an-r.f` | 추천 에메랄드 끼우기 (옵션 3개) 희귀 및 고유 적  → Suggested Emerald (3 mods) 18% incre | 407.4x76.1 → 407.4x96.4 | 줄바꿈  |
| 빌드 chk  | `.an-w > button.an-r.f` | 추천 에메랄드 끼우기 (옵션 2개) 희귀 및 고유 적  → Suggested Emerald (2 mods) 18% incre | 407.4x76.1 → 407.4x96.4 | 줄바꿈  |
| 주얼  | `.gn-j > button.btn` | 패시브 노드 확인 → View on passive tree | 146.8x38 → 183.7x38 |  |
| 주얼  | `. > button.btn.on` | 새로 만들기 → Craft new | 114x44 → 104.9x44 |  |
| 주얼  | `. > button.btn` | 고유 아이템 → Unique items | 114.3x44 → 130.2x44 |  |
| 메뉴 b-gin  | `.ng > #b-gin` | 가이드 설명 → About this guide | 149x33 → 149x52 | 줄바꿈  |
| 메뉴 b-gin +10 | `.ng > #b-gdef` | 생존 분석 → Defence Analysis | 149x33 → 149x52 | 줄바꿈  |
| 메뉴 b-gin +7 | `.gy-h > button.btn` | 새 가이드 작성-AI → New guide with AI | 141.7x32 → 151.3x32 |  |
| 메뉴 b-gin +7 | `.gy-h > button.btn` | 가이드 리스트 - [0] → My guides - [0] | 151.4x32 → 132.7x32 |  |
| 메뉴 b-gin +7 | `.gy-h > button.btn` | 가이드 불러오기 → Import guide | 131.4x32 → 114.1x32 |  |
| 메뉴 b-gq  | `.ng > #b-gq` | 필수 퀘스트 → Must-do Quests | 149x33 → 149x52 | 줄바꿈  |
| 메뉴 b-gdps  | `. > #d-boss` | 레벨 5 지역 보스 → a level 5 area (character level a bo | 228x38 → 270x38 |  |
| 메뉴 b-gdps  | `. > #d-part` | 광선 (10) → Beam (10) | 113x38 → 135x38 |  |
| 메뉴 b-gdps +1 | `.dp-b > button` | 사용 중인 정신력 젬0/0 → Spirit gems in use0/0 | 171.5x38.7 → 144.8x38.7 | 잘림 |
| 메뉴 b-gchk  | `.an-w > button.an-r.f` | 빈 소켓에 원소 관통 꽂기 DPS +43% → Socket Elemental Penetration in the  | 407.4x58 → 407.4x58 | 줄바꿈  |
| 메뉴 b-gchk  | `.an-w > button.an-r.f` | 빈 소켓에 카오스 조율 꽂기 DPS +29% → Socket Chaos Attunement in the empty | 407.4x58 → 407.4x58 | 줄바꿈  |
| 메뉴 b-gchk  | `.an-w > button.an-r.f` | 빈 소켓에 원소 병기 II 꽂기 DPS +25% → Socket Elemental Armament II in the  | 407.4x58 → 407.4x58 | 줄바꿈  |
| 메뉴 b-help +2 | `. > button.btn` | 최종 분석 열기 → Open Final Analysis | 150x46.9 → 150x75.8 | 줄바꿈  |
| 메뉴 b-help +2 | `. > button.btn` | 생존 분석 열기 → Open Defence Analysis | 150x46.9 → 150x75.8 | 줄바꿈  |
| 거래소 설정  | `.row > #tsx` | 완료 → Done | 62x44 → 70.5x44 |  |
| 거래소 설정  | `.row > #tsr` | 처음 설정으로 → Reset to defaults | 130.3x44 → 158.5x44 |  |
| 초기화 창  | `.row > #rzg` | 초기화 → Reset | 78x44 → 73.6x44 |  |
| 초기화 창  | `.row > #rzs` | 저장함에 넣고 초기화 → Save it, then reset | 182.5x44 → 167.3x44 |  |
| 초기화 창  | `.row > #rzx` | 취소 → Cancel | 62x44 → 83.1x44 |  |
| PoB 불러오기 창  | `.row > #dlgo` | 불러오기 → Import | 94x44 → 80.9x44 |  |
| PoB 불러오기 창  | `.row > #dlgx` | 취소 → Cancel | 62x44 → 83.1x44 |  |
| PoB 불러오기 창  | `. > a.btn` | 계정 연결하러 가기 → Connect account | 166.5x44 → 160.9x44 |  |
| PoB 불러오기 창  | `.row > #acg` | 캐릭터 보기 → View characters | 114.3x44 → 153.9x44 |  |
| PoB 저장 창  | `.row > #svs` | 지금 빌드 저장 → Save this build | 134.1x44 → 142.5x44 |  |
| PoB 저장 창  | `.row > #svo` | 전체를 파일로 내보내기 → Export all to a file | 198.5x44 → 161.9x44 |  |
| PoB 저장 창  | `.row > #svx` | 닫기 → Close | 62x44 → 73.5x44 |  |
| 빌드 파일 창  | `.row > #gmgo` | 파일 받기 → Download file | 98x44 → 135.7x44 |  |
| 빌드 파일 창  | `.row > #gmx` | 닫기 → Close | 62x44 → 73.5x44 |  |
| 창 jcd  | `.row > #jcx` | 취소 → Cancel | 62x44 → 83.1x44 |  |
| 창 gld  | `.row > #glx` | 닫기 → Close | 62x44 → 73.5x44 |  |
| 창 gyd  | `.row > #gyo` | 가이드 불러오기 → Import guide | 146x44 → 128.3x44 |  |
| 창 gyd  | `.row > #gydx` | 취소 → Cancel | 62x44 → 83.1x44 |  |
| 로그인 창 +10 | `.au-h > button.btn` | ✕ → ✕ | 46x44 → 43.4x44 |  |
| 로그인 창  | `#aud > button.lk` | 가입하기 → Sign up | 78x32 → 72.5x32 |  |
| 비로그인 free +9 | `.r > button.btn.on` | 글쓰기 → Write | 78x44 → 71.4x44 |  |
| 비로그인 free +9 | `.bd-sr > select` | 제목 → Title | 90x36 → 102x36 |  |
| 비로그인 free +7 | `. > th.n` | 번호 → No. | 70x42 → 70x66.1 |  |
| 비로그인 free +7 | `. > th` | 제목 → Title | 710x42 → 710x66.1 |  |
| 비로그인 free +7 | `. > th.s` | 글쓴이 → Author | 190x42 → 190x66.1 |  |
| 비로그인 free +7 | `. > th.d` | 날짜 → Date | 100x42 → 100x66.1 |  |
| 비로그인 free +7 | `. > th.v` | 조회 → Views | 60x42 → 60x66.1 | 줄바꿈  |
| 비로그인 free +7 | `. > th.v` | 추천 → Suggested | 60x42 → 60x66.1 | 줄바꿈  |
| 비로그인 build +1 | `.bd-flt > button.btn` | 전직 선택 → Choose ascendancy | 98.3x36 → 185.7x36 |  |
| 비로그인 qna +1 | `.bd-flt > button.btn.on` | 전체 → All | 62x36 → 50x36 |  |
| 비로그인 qna +1 | `.bd-flt > button.btn` | 답변 대기 → Waiting | 98.3x36 → 87.3x36 |  |
| 비로그인 qna +1 | `.bd-flt > button.btn` | 답변 완료 → Answered | 98.3x36 → 107.2x36 |  |
| 비로그인 qna +1 | `. > th.c-st` | 상태 → Status | 120x42 → 120x66.1 |  |
| 비로그인 qna +1 | `. > th.c-tg` | 태그한 빌드 → Tagged build | 230x42 → 230x66.1 |  |
| 비로그인 qna +1 | `.c-st > i.bd-st.checking` | 답변 대기 → Waiting | 73.5x22.1 → 63.7x22.1 |  |
| 비로그인 bug +2 | `.r > button.btn.on` | 제보하기 → Report | 94x44 → 81.7x44 |  |
| 비로그인 bug +1 | `. > i.bd-st.received` | 접수 → Received | 44x22.1 → 74.5x22.1 |  |
| 목록 build_notice +1 | `.n > i.bd-badge` | 고정 → Pinned | 36x16 → 36.1x40.8 | 줄바꿈  |
| 목록 notice  | `.ng > button` | 공지사항 → Announcements | 149x33 → 149x52 | 줄바꿈  |
| 목록 msg  | `.r > button.btn.on` | 문의 쓰기 → New inquiry | 98x44 → 122.8x44 |  |
| 글쓰기 free +4 | `.bd-row > button.btn` | 취소 → Cancel | 62x44 → 83.1x44 |  |
| 글쓰기 free +4 | `.bd-row > button.btn.on` | 등록 → Post | 62x44 → 64.4x44 |  |
| 글 보기 free +4 | `.bd-nav > button.btn` | ‹ 이전글 → ‹ Older | 88.7x44 → 82.5x44 |  |
| 글 보기 free +5 | `.bd-nav > button.btn` | 목록 → List | 62x44 → 57.1x44 |  |
| 글 보기 free +4 | `.bd-nav > button.btn` | 다음글 › → Newer › | 88.7x44 → 90.5x44 |  |
| 글 보기 free +4 | `.bd-act > button.btn.bd-like` | ▲ 추천 0 → ▲ Suggested 0 | 130x45.3 → 152.3x45.3 |  |
| 글 보기 free +3 | `.r > button.btn` | 수정 → Crystal | 62x44 → 84.6x44 |  |
| 글 보기 free +3 | `.r > button.btn` | 삭제 → Delete | 62x44 → 79.1x44 |  |
| 글 보기 free +3 | `.r > button` | 답글 → Reply | 26x23.4 → 34.2x23.4 |  |
| 글 보기 free +2 | `.r > button` | 신고 → Report | 26x23.4 → 40.9x23.4 |  |
| 글 보기 free +1 | `. > i.bd-badge` | 작성자 → Author | 47x18 → 48.9x18 |  |
| 글 보기 free +2 | `.r > button` | 삭제 → Delete | 26x23.4 → 39.4x23.4 |  |
| 글 보기 free +3 | `.bd-cf > button.btn.on` | 댓글 등록 → Post comment | 110x67.6 → 141.2x67.6 |  |
| 글 보기 build +1 | `.bt > button.btn` | 코드 복사 → Copy code | 110x44 → 112.6x44 |  |
| 글 보기 build +1 | `.bt > button.btn.on` | 이 빌드 열기 → Open this build | 118.1x44 → 146.2x44 |  |
| 글 보기 qna  | `.tt > i.bd-st.checking` | 답변 대기 → Waiting | 73.7x22.1 → 63.7x22.1 |  |
| 글 보기 qna +1 | `.r > button.btn` | 신고 → Report | 62x44 → 81x44 |  |
| 글 보기 qna  | `.bd-cf > button.btn.on` | 답변 등록 → Post answer | 110x67.6 → 125.2x67.6 |  |
| 글 보기 bug  | `.tt > i.bd-st.received` | 접수 → Received | 44x22.1 → 74.5x22.1 |  |
| 내정보 +2 | `.bd-tabs > button` | 새 소식 → What’s new2 | 79.8x42.8 → 141.4x42.8 |  |
| 내정보 +2 | `.bd-tabs > button` | 내 글 → My posts | 64.5x42.8 → 97.4x42.8 |  |
| 내정보 +2 | `.bd-tabs > button` | 내 댓글 → My comments | 80.5x42.8 → 135.1x42.8 |  |
| 내정보 +2 | `.bd-foot > button.btn` | 문의하기 → Contact us | 94x44 → 112.8x44 |  |
| 내정보 +2 | `.bd-foot > button.btn.q` | 탈퇴 → Delete account | 62x44 → 145.3x44 |  |
| 내정보 posts  | `.bd-list > button.btn` | 더 보기 → Show more | 82.3x44 → 116x44 |  |
| 운영자 상단 +1 | `.usr-card > #aum` | 내정보 ! → My account ! | 57.2x30 → 83.6x30 |  |
| 운영자 상단 +1 | `.usr-card > #auad` | 서버 관리 → Admin | 71.8x30 → 54.3x30 |  |
| 운영자 상단 +1 | `.usr-card > #auo` | 로그아웃 → Log out | 68.9x30 → 60.2x30 |  |
| 관리 msg +5 | `.bd-tabs > button` | 문의 → Inquiries | 60x42.8 → 96.3x42.8 |  |
| 관리 msg +5 | `.bd-tabs > button` | 신고2 → Report2 | 82x42.8 → 100.3x42.8 |  |
| 관리 msg +5 | `.bd-tabs > button` | 버그 → Bugs | 60x42.8 → 66.2x42.8 |  |
| 관리 msg +5 | `.bd-tabs > button` | 회원 → Member | 60x42.8 → 91x42.8 |  |
| 관리 msg +5 | `.bd-tabs > button` | 삭제 게시글 → Deleted posts | 112.5x42.8 → 132.1x42.8 |  |
| 관리 msg +5 | `.bd-tabs > button` | 통계 → Statistics | 60x42.8 → 96.8x42.8 |  |
| 관리 msg  | `.ad-sub > button.btn.on` | 미확인 0 → New 0 | 92.6x44 → 79.4x44 |  |
| 관리 msg  | `.ad-sub > button.btn` | 답변 대기 1 → Waiting 1 | 109.2x44 → 98.2x44 |  |
| 관리 msg  | `.ad-sub > button.btn` | 답변 완료 0 → Answered 0 | 112.9x44 → 121.8x44 |  |
| 관리 rep  | `.ad-sub > button.btn.on` | 게시글 2 → Posts 2 | 92x44 → 87x44 |  |
| 관리 rep  | `.ad-sub > button.btn` | 댓글 0 → Comments 0 | 76.6x44 → 127.4x44 |  |
| 관리 rep  | `.ad-foot > button.btn` | 문제 없음 → No problem | 98.3x44 → 119x44 |  |
| 관리 rep  | `.ad-foot > button.btn.on` | 블라인드 → Hide | 94x44 → 65.6x44 |  |
| 관리 rep  | `.ad-foot > button.btn.bad` | 삭제 → Delete | 62x44 → 79.1x44 |  |
| 관리 rep +1 | `. > button.btn` | 경고 주기 → Warn | 98.3x44 → 70.3x44 |  |
| 관리 rep +1 | `. > button.btn` | 정지 → Suspend | 62x44 → 97.4x44 |  |
| 관리 bug  | `.ad-sub > button.btn.on` | 접수 1 → Received 1 | 72.8x44 → 112x44 |  |
| 관리 bug  | `.ad-sub > button.btn` | 확인 중 0 → Checking 0 | 96.9x44 → 117.1x44 |  |
| 관리 bug  | `.ad-sub > button.btn` | 작업 중 0 → Working 0 | 96.9x44 → 108.5x44 |  |
| 관리 bug  | `.ad-sub > button.btn` | 완료 0 → Done 0 | 76.6x44 → 84.8x44 |  |
| 관리 bug  | `.ad-foot > button.btn.on` | 접수 → Received | 62x44 → 101.2x44 |  |
| 관리 bug  | `.ad-foot > button.btn` | 확인 중 → Checking | 82.3x44 → 102.5x44 |  |
| 관리 bug  | `.ad-foot > button.btn` | 작업 중 → Working | 82.3x44 → 93.9x44 |  |
| 관리 bug  | `.ad-foot > button.btn` | 완료 → Done | 62x44 → 70.2x44 |  |
| 관리 bug  | `.ad-foot > button.btn.bad` | 게시글 삭제 → Delete post | 114.3x44 → 117x44 |  |
| 관리 bug  | `. > button.btn.on` | 댓글 등록 → Post comment | 98x44 → 141.2x44 |  |
| 관리 user +1 | `.a > button.btn` | 경고 주기 → Warn | 68.5x44 → 39.7x44 |  |
| 관리 user +1 | `.a > button.btn` | 정지 → Suspend | 32x44 → 66.5x44 |  |
| 관리 user +1 | `.a > button.btn.bad` | 계정 삭제 → Delete account | 68.5x44 → 114x44 |  |
| 관리 del  | `.ad-sub > button.btn.on` | 전체 → All | 62x44 → 50x44 |  |
| 관리 del  | `.ad-sub > button.btn` | 게시글 → Posts | 78x44 → 72.4x44 |  |
| 관리 del  | `.ad-sub > button.btn` | 댓글 → Comments | 62x44 → 112.8x44 |  |
| 관리 stat  | `.ad-sub > button.btn` | 1분 → 1 min | 35.8x44 → 40.9x44 |  |
| 관리 stat  | `.ad-sub > button.btn` | 10분 → 10 min | 44.2x44 → 49.3x44 |  |
| 관리 stat  | `.ad-sub > button.btn` | 30분 → 30 min | 46.9x44 → 52.1x44 |  |
| 관리 stat  | `.ad-sub > button.btn` | 1시간 → 1 h | 48.8x44 → 26.1x44 |  |
| 관리 stat  | `.ad-sub > button.btn` | 12시간 → 12 h | 56.8x44 → 34.1x44 |  |
| 관리 stat  | `.ad-sub > button.btn` | 1일 → 1 day | 35.8x44 → 41x44 |  |
| 관리 stat  | `.ad-sub > button.btn.on` | 7일 → 7 days | 37.9x44 → 50.3x44 |  |
| 관리 stat  | `.ad-sub > button.btn` | 30일 → 30 days | 46.9x44 → 59.1x44 |  |
| 관리 stat  | `. > th` | 버튼 → Button | 180.6x43.2 → 136x43.2 |  |
| 관리 stat  | `. > th` | 횟수 → Count | 56x43.2 → 67.8x43.2 |  |
| 관리 stat  | `. > th` | 평균 시간 → Average time | 87.9x43.2 → 114.7x43.2 |  |
| 관리 stat  | `. > th` | 실패 → Failures | 56.5x43.2 → 79.9x43.2 |  |

### 모바일 390

| 처음 나오는 화면 | 위치 | 한국어 → 영어 | 크기 | 표시 |
|---|---|---|---|---|
| 첫 화면 +39 | `#src > #njb` | 유저 통계 보기 → Player stats | 113.5x28 → 99.9x28 |  |
| 첫 화면 +48 | `#tabs > button.solo.bd-ng` | 공지사항 → Announcements | 92x44 → 151.3x44 |  |
| 첫 화면 +48 | `#tabs > #b-news` | 패치 노트 → Patch Notes | 96.5x44 → 119.9x44 |  |
| 첫 화면 +48 | `.ng > #m-asc` | 빌드 보기 → Build View | 99.9x44 → 109.2x44 |  |
| 첫 화면 +48 | `.ng > #b-asc` | 전직 → Ascendancy | 59x44 → 122.7x44 |  |
| 첫 화면 +48 | `.ng > #b-tree` | 패시브 → Passives | 74.5x44 → 92.4x44 |  |
| 첫 화면 +48 | `.ng > #b-gem` | 스킬 → Skills | 59x44 → 65.9x44 |  |
| 첫 화면 +48 | `.ng > #b-gear` | 장비 → Gear | 59x44 → 63.3x44 |  |
| 첫 화면 +48 | `.ng > #b-dps` | DPS 분석 → DPS Analysis | 94.4x44 → 124.6x44 |  |
| 첫 화면 +48 | `.ng > #b-def` | 생존 분석 → Defence Analysis | 94.4x44 → 155.2x44 |  |
| 첫 화면 +48 | `.ng > #b-chk` | 최종 분석 → Final Analysis | 94.4x44 → 128.1x44 |  |
| 첫 화면 +48 | `.ng > #m-gin` | 레벨링 가이드 → Leveling Guide | 127.9x44 → 138x44 |  |
| 첫 화면 +48 | `.ng > #b-gin` | 가이드 설명 → About this guide | 109.9x44 → 147.6x44 |  |
| 첫 화면 +48 | `.ng > #b-gasc` | 전직 → Ascendancy | 59x44 → 118.5x44 |  |
| 첫 화면 +48 | `.ng > #b-gtree` | 패시브 → Passives | 74.5x44 → 92.4x44 |  |
| 첫 화면 +48 | `.ng > #b-ggem` | 스킬 → Skills | 59x44 → 65.9x44 |  |
| 첫 화면 +48 | `.ng > #b-ggear` | 장비 → Gear | 59x44 → 63.3x44 |  |
| 첫 화면 +48 | `.ng > #b-gq` | 필수 퀘스트 → Must-do Quests | 109.9x44 → 145.7x44 |  |
| 첫 화면 +48 | `.ng > #b-gdps` | DPS 분석 → DPS Analysis | 94.4x44 → 124.6x44 |  |
| 첫 화면 +48 | `.ng > #b-gdef` | 생존 분석 → Defence Analysis | 94.4x44 → 155.2x44 |  |
| 첫 화면 +48 | `.ng > #b-gchk` | 최종 분석 → Final Analysis | 94.4x44 → 128.1x44 |  |
| 첫 화면 +48 | `.ng > #b-lvl` | 다음 목표 → Next Goals | 94.4x44 → 108.2x44 |  |
| 첫 화면 +34 | `.ng > button.tgp` | 커뮤니티 → Community | 96x44 → 115.8x44 |  |
| 첫 화면 +48 | `.ng > button` | 공지사항 → Announcements | 90x44 → 147.4x44 |  |
| 첫 화면 +48 | `.ng > button` | 자유게시판 → Free board | 105.5x44 → 107.4x44 |  |
| 첫 화면 +48 | `.ng > button` | 빌드 소개 → Build showcase | 94.4x44 → 142.4x44 |  |
| 첫 화면 +48 | `.ng > button` | 빌드 Q&A → Build Q&A | 95.9x44 → 101.2x44 |  |
| 첫 화면 +48 | `.ng > #m-help` | 도움말 → Help | 82x44 → 70.5x44 |  |
| 첫 화면 +48 | `.ng > #b-help` | 사용방법 → How to use | 90x44 → 110.5x44 |  |
| 첫 화면 +41 | `.ng > button.tgp` | 지원 → Support | 68x44 → 92.9x44 |  |
| 첫 화면 +48 | `.ng > button` | 버그 제보 → Bug reports | 94.4x44 → 113.8x44 |  |
| 첫 화면 +48 | `.ng > button` | 문의하기 → Contact us | 90x44 → 107.3x44 |  |
| 첫 화면 +3 | `.row > button.btn` | 추천 전직 채우기 → Fill recommended | 143x38 → 158.1x38 |  |
| 첫 화면 +3 | `.row > button.btn` | 뒤로가기 → Step back | 90x38 → 101.7x38 |  |
| 첫 화면 +3 | `. > button` | 1 투사체 근접성 전문화 → 장거리 사격 누적 2점 투 → 1 Projectile Proximity Specialisatio | 354x144 → 354x168.8 | 줄바꿈  |
| 첫 화면 +3 | `.aop > button.on` | 장거리 사격 → Far Shot | 104.6x34 → 86.8x34 |  |
| 첫 화면 +3 | `.aop > button` | 근접 사격 → Point Blank | 90.2x34 → 105.1x34 |  |
| 빌드 tree  | `#nf > button.on` | 전체 24 → All 24 | 73.4x32 → 62.9x32 |  |
| 빌드 tree  | `#nf > button` | 생존 3 → Defence 3 | 64.6x32 → 92.2x32 |  |
| 빌드 tree  | `#nf > button` | 유틸 7 → Utility 7 | 63.9x32 → 73.8x32 |  |
| 빌드 tree  | `.tbar > #mine` | 내 노드만 → My passives only | 93.8x38 → 155.7x38 |  |
| 빌드 tree  | `.thb > button.btn` | 적 제어 13 → Crowd control 13 | 86.1x34 → 134.6x34 |  |
| 빌드 tree  | `.thb > button.btn` | 마나 유지 8 → Mana upkeep 8 | 94.3x34 → 125.1x34 |  |
| 빌드 tree  | `.thb > button.btn` | 생명력 7 → Life 7 | 75.7x34 → 58.3x34 |  |
| 빌드 tree  | `.thb > button.btn` | 이동 4 → Travel 4 | 62.9x34 → 75.9x34 |  |
| 빌드 tree  | `.thb > button.btn` | 회피 4 → Evasion 4 | 62.9x34 → 87.2x34 |  |
| 빌드 tree  | `.thb > button.btn` | 투사체 유틸 3 → Projectile quality of life 3 | 108.3x34 → 187.3x34 |  |
| 빌드 tree  | `.thb > button.btn` | 플라스크·호신부 3 → Flasks and charms 3 | 136.8x34 → 159.7x34 |  |
| 빌드 gem  | `.glt > button.btn` | 무기 세트 → Weapon sets | 94x38 → 123.1x38 |  |
| 빌드 gem  | `.gqr > button.btn` | 주력 스킬 바꾸기 → Change main skill | 143x38 → 156.1x38 |  |
| 빌드 gem  | `#gsub > button` | 추천 → Suggested | 52x28.1 → 94.6x28.1 |  |
| 빌드 gem  | `#gsub > button` | 전체 → All | 52x28.1 → 41.3x28.1 |  |
| 빌드 gem  | `#gsub > button` | 혈통 → Lineage | 52x28.1 → 74.8x28.1 |  |
| 빌드 gem  | `#gws > button` | 원소 관통 → Elemental Penetration | 113.1x34 → 200.5x34 |  |
| 빌드 gem  | `#gws > button` | 원소 병기 II → Elemental Armament II | 125x34 → 204.8x34 |  |
| 빌드 gem  | `#gws > button` | 번개 조율 → Lightning Attunement | 113.1x34 → 197.5x34 |  |
| 빌드 gem  | `#gws > button` | 원소 집중 → Elemental Focus | 113.1x34 → 163.2x34 |  |
| 빌드 gem  | `#gws > button` | 무거운 투사체 II → Heavy Projectiles II | 154x34 → 181.8x34 |  |
| 빌드 gem +2 | `.grb > button.btn` | 바꾸기 → Swap | 85.3x38 → 66x38 |  |
| 빌드 gear +3 | `.itab > button` | 장비 → Gear | 66x38 → 71.1x38 |  |
| 빌드 gear +3 | `.itab > button` | 주얼 → Jewels | 65x38 → 85.6x38 |  |
| 빌드 gear +2 | `.gn-r > button.lk` | 계산 내역 → Breakdown | 83.9x32 → 99.8x32 |  |
| 빌드 gear +3 | `. > button.btn` | 종자 장비 → Squire gear | 96.1x38 → 115.4x38 |  |
| 빌드 gear +3 | `.gv-dh > button.btn` | 추천 장비 → Suggested gear | 85.6x38 → 105.4x38 |  |
| 빌드 gear +2 | `.trs > a.btn` | 거래소 → Trade | 60.6x38 → 46.7x38 |  |
| 빌드 gear +3 | `.gv-mw > button.btn.on` | 장비 메뉴 ▾ → Gear menu ▾ | 89.6x38 → 78.7x38 | 줄바꿈  |
| 빌드 gear +5 | `.gv-ln > button.stb` | 룬 넣기 → Add a rune | 50x28 → 88x28 |  |
| 빌드 dps  | `. > #d-boss` | 15티어 맵 보스 → Tier 15 map boss | 214x38 → 237x38 |  |
| 빌드 dps  | `. > #d-part` | 광선 (6.6만) → Beam (66.4K) | 143x38 → 170x38 |  |
| 빌드 dps  | `. > #d-uni` | 핵심 고유만 → Key uniques only | 159x38 → 234x38 |  |
| 빌드 dps +1 | `.dp-b > button` | DPS 기여도 → What raises your DPS | 42.9x38.7 → 54.1x38.7 |  |
| 빌드 dps +1 | `.dp-b > button` | 사용 비용 → Cost to use | 38.3x38.7 → 36.4x38.7 |  |
| 빌드 dps +1 | `.dp-b > button` | 상시 적용 조건 → What is usually true in fights | 49.1x38.7 → 63.7x38.7 |  |
| 빌드 dps +1 | `.dp-b > button` | 사용 중인 정신력 젬204/212 → Spirit gems in use204/212 | 80.6x38.7 → 61.9x38.7 |  |
| 빌드 dps +3 | `.dp-b > button` | 추가 추천 정신력 젬 → Suggested spirit gems | 59.9x38.7 → 54.3x38.7 |  |
| 빌드 def +1 | `.dp-b > button` | 저항 → Resistances | 41.8x41 → 65.5x41 | 잘림 |
| 빌드 def +1 | `.dp-b > button` | 방어 → Defence | 41.8x41 → 51.7x41 | 잘림 |
| 빌드 chk  | `.an-w > button.an-r.f` | 추천 에메랄드 끼우기 (옵션 4개) 희귀 및 고유 적  → Suggested Emerald (4 mods) 18% incre | 360x76.1 → 360x96.4 | 줄바꿈  |
| 빌드 chk  | `.an-w > button.an-r.f` | 추천 에메랄드 끼우기 (옵션 3개) 희귀 및 고유 적  → Suggested Emerald (3 mods) 18% incre | 360x76.1 → 360x96.4 | 줄바꿈  |
| 빌드 chk  | `.an-w > button.an-r.f` | 추천 에메랄드 끼우기 (옵션 2개) 희귀 및 고유 적  → Suggested Emerald (2 mods) 18% incre | 360x76.1 → 360x96.4 | 줄바꿈  |
| 주얼  | `.gn-j > button.btn` | 패시브 노드 확인 → View on passive tree | 146.8x38 → 183.7x38 |  |
| 주얼  | `.gv-dh > button.btn.gn-x` | 거래소 → Trade | 64.8x38 → 50x38 |  |
| 주얼  | `. > button.btn.on` | 새로 만들기 → Craft new | 114x44 → 104.9x44 |  |
| 주얼  | `. > button.btn` | 고유 아이템 → Unique items | 114.3x44 → 130.2x44 |  |
| 메뉴 b-gin +7 | `.gy-h > button.btn` | 새 가이드 작성-AI → New guide with AI | 141.7x32 → 151.3x32 |  |
| 메뉴 b-gin +7 | `.gy-h > button.btn` | 가이드 리스트 - [0] → My guides - [0] | 151.4x32 → 132.7x32 |  |
| 메뉴 b-gin +7 | `.gy-h > button.btn` | 가이드 불러오기 → Import guide | 131.4x32 → 114.1x32 |  |
| 메뉴 b-gdps  | `. > #d-boss` | 레벨 5 지역 보스 → a level 5 area (character level a bo | 228x38 → 270x38 |  |
| 메뉴 b-gdps  | `. > #d-part` | 광선 (10) → Beam (10) | 113x38 → 135x38 |  |
| 메뉴 b-gdps +1 | `.dp-b > button` | 사용 중인 정신력 젬0/0 → Spirit gems in use0/0 | 72.7x38.7 → 55.6x38.7 |  |
| 메뉴 b-gchk  | `.an-w > button.an-r.f` | 빈 소켓에 원소 관통 꽂기 DPS +43% → Socket Elemental Penetration in the  | 360x58 → 360x58 | 줄바꿈  |
| 메뉴 b-gchk  | `.an-w > button.an-r.f` | 빈 소켓에 카오스 조율 꽂기 DPS +29% → Socket Chaos Attunement in the empty | 360x58 → 360x58 | 줄바꿈  |
| 메뉴 b-gchk  | `.an-w > button.an-r.f` | 빈 소켓에 원소 병기 II 꽂기 DPS +25% → Socket Elemental Armament II in the  | 360x58 → 360x58 | 줄바꿈  |
| 거래소 설정  | `.row > #tsx` | 완료 → Done | 62x44 → 70.5x44 |  |
| 거래소 설정  | `.row > #tsr` | 처음 설정으로 → Reset to defaults | 130.3x44 → 158.5x44 |  |
| 초기화 창  | `.row > #rzg` | 초기화 → Reset | 78x44 → 73.6x44 |  |
| 초기화 창  | `.row > #rzs` | 저장함에 넣고 초기화 → Save it, then reset | 182.5x44 → 167.3x44 |  |
| 초기화 창  | `.row > #rzx` | 취소 → Cancel | 62x44 → 83.1x44 |  |
| PoB 불러오기 창  | `.row > #dlgo` | 불러오기 → Import | 94x44 → 80.9x44 |  |
| PoB 불러오기 창  | `.row > #dlgx` | 취소 → Cancel | 62x44 → 83.1x44 |  |
| PoB 불러오기 창  | `. > a.btn` | 계정 연결하러 가기 → Connect account | 166.5x44 → 160.9x44 |  |
| PoB 불러오기 창  | `.row > #acg` | 캐릭터 보기 → View characters | 114.3x44 → 153.9x44 |  |
| PoB 저장 창  | `.row > #svs` | 지금 빌드 저장 → Save this build | 134.1x44 → 142.5x44 |  |
| PoB 저장 창  | `.row > #svo` | 전체를 파일로 내보내기 → Export all to a file | 198.5x44 → 161.9x44 |  |
| PoB 저장 창  | `.row > #svx` | 닫기 → Close | 62x44 → 73.5x44 |  |
| 빌드 파일 창  | `.row > #gmgo` | 파일 받기 → Download file | 98x44 → 135.7x44 |  |
| 빌드 파일 창  | `.row > #gmx` | 닫기 → Close | 62x44 → 73.5x44 |  |
| 창 jcd  | `.row > #jcx` | 취소 → Cancel | 62x44 → 83.1x44 |  |
| 창 gld  | `.row > #glx` | 닫기 → Close | 62x44 → 73.5x44 |  |
| 창 gyd  | `.row > #gyo` | 가이드 불러오기 → Import guide | 146x44 → 128.3x44 |  |
| 창 gyd  | `.row > #gydx` | 취소 → Cancel | 62x44 → 83.1x44 |  |
| 로그인 창 +10 | `.au-h > button.btn` | ✕ → ✕ | 46x44 → 43.4x44 |  |
| 로그인 창  | `#aud > button.lk` | 가입하기 → Sign up | 78x32 → 72.5x32 |  |
| 가입 고지  | `.au-b > button.btn` | 동의 안 함 → Decline | 109.3x45.2 → 109.3x72.4 |  |
| 가입 고지  | `.au-b > button.btn.on` | 동의하고 QR 생성 → Agree and create QR | 188.7x45.2 → 188.7x72.4 | 줄바꿈  |
| 비로그인 free +13 | `.ng > button.tgp.cur` | 커뮤니티 → Community | 96x44 → 115.8x44 |  |
| 비로그인 free +9 | `.r > button.btn.on` | 글쓰기 → Write | 78x44 → 71.4x44 |  |
| 비로그인 free +9 | `.bd-sr > select` | 제목 → Title | 90x36 → 102x36 |  |
| 비로그인 build +1 | `.bd-flt > button.btn` | 전직 선택 → Choose ascendancy | 98.3x36 → 185.7x36 |  |
| 비로그인 qna +1 | `.bd-flt > button.btn.on` | 전체 → All | 62x36 → 50x36 |  |
| 비로그인 qna +1 | `.bd-flt > button.btn` | 답변 대기 → Waiting | 98.3x36 → 87.3x36 |  |
| 비로그인 qna +1 | `.bd-flt > button.btn` | 답변 완료 → Answered | 98.3x36 → 107.2x36 |  |
| 비로그인 qna +1 | `.c-st > i.bd-st.checking` | 답변 대기 → Waiting | 61.2x20.6 → 52.1x20.6 |  |
| 비로그인 bug +6 | `.ng > button.tgp.cur` | 지원 → Support | 68x44 → 92.9x44 |  |
| 비로그인 bug +2 | `.r > button.btn.on` | 제보하기 → Report | 94x44 → 81.7x44 |  |
| 비로그인 bug +1 | `. > i.bd-st.received` | 접수 → Received | 44x22.1 → 74.5x22.1 |  |
| 목록 build_notice +15 | `.usr-card > #aum` | 내정보! → My account! | 80x30 → 103.2x30 |  |
| 목록 build_notice +18 | `.usr-card > #auo` | 로그아웃 → Log out | 80x30 → 103.2x30 |  |
| 목록 build_notice +1 | `.n > i.bd-badge` | 고정 → Pinned | 18x36.1 → 26.7x36.1 |  |
| 목록 msg  | `.r > button.btn.on` | 문의 쓰기 → New inquiry | 98x44 → 122.8x44 |  |
| 글쓰기 free +4 | `.bd-row > button.btn` | 취소 → Cancel | 62x44 → 83.1x44 |  |
| 글쓰기 free +4 | `.bd-row > button.btn.on` | 등록 → Post | 62x44 → 64.4x44 |  |
| 글 보기 free +4 | `.bd-nav > button.btn` | ‹ 이전글 → ‹ Older | 88.7x44 → 82.5x44 |  |
| 글 보기 free +5 | `.bd-nav > button.btn` | 목록 → List | 62x44 → 57.1x44 |  |
| 글 보기 free +4 | `.bd-nav > button.btn` | 다음글 › → Newer › | 88.7x44 → 90.5x44 |  |
| 글 보기 free +4 | `.bd-act > button.btn.bd-like` | ▲ 추천 0 → ▲ Suggested 0 | 130x45.3 → 152.3x45.3 |  |
| 글 보기 free +3 | `.r > button.btn` | 수정 → Crystal | 62x44 → 84.6x44 |  |
| 글 보기 free +3 | `.r > button.btn` | 삭제 → Delete | 62x44 → 79.1x44 |  |
| 글 보기 free +3 | `.r > button` | 답글 → Reply | 26x23.4 → 34.2x23.4 |  |
| 글 보기 free +2 | `.r > button` | 신고 → Report | 26x23.4 → 40.9x23.4 |  |
| 글 보기 free +1 | `. > i.bd-badge` | 작성자 → Author | 47x18 → 48.9x18 |  |
| 글 보기 free +2 | `.r > button` | 삭제 → Delete | 26x23.4 → 39.4x23.4 |  |
| 글 보기 free +3 | `.bd-cf > button.btn.on` | 댓글 등록 → Post comment | 110x44 → 141.2x44 |  |
| 글 보기 build +1 | `.bt > button.btn` | 코드 복사 → Copy code | 110x44 → 112.6x44 |  |
| 글 보기 build +1 | `.bt > button.btn.on` | 이 빌드 열기 → Open this build | 118.1x44 → 146.2x44 |  |
| 글 보기 qna  | `.tt > i.bd-st.checking` | 답변 대기 → Waiting | 73.7x22.1 → 63.7x22.1 |  |
| 글 보기 qna +1 | `.r > button.btn` | 신고 → Report | 62x44 → 81x44 |  |
| 글 보기 qna  | `.bd-cf > button.btn.on` | 답변 등록 → Post answer | 110x44 → 125.2x44 |  |
| 글 보기 bug  | `.tt > i.bd-st.received` | 접수 → Received | 44x22.1 → 74.5x22.1 |  |
| 글 보기 msg  | `.usr-card > #aum` | 내정보 → My account! | 80x30 → 103.2x30 |  |
| 내정보 +2 | `.bd-tabs > button` | 새 소식 → What’s new2 | 79.8x42.8 → 111.7x67.6 | 줄바꿈  |
| 내정보 +2 | `.bd-tabs > button` | 내 글 → My posts | 64.5x42.8 → 79.2x67.6 | 줄바꿈  |
| 내정보 +2 | `.bd-tabs > button` | 내 댓글 → My comments | 80.5x42.8 → 107.1x67.6 | 줄바꿈  |
| 내정보 +2 | `.bd-foot > button.btn` | 문의하기 → Contact us | 94x44 → 112.8x44 |  |
| 내정보 +2 | `.bd-foot > button.btn.q` | 탈퇴 → Delete account | 62x44 → 145.3x44 |  |
| 내정보 posts  | `.bd-list > button.btn` | 더 보기 → Show more | 82.3x44 → 116x44 |  |
| 운영자 상단 +1 | `.usr-card > #aum` | 내정보 ! → My account ! | 43.9x30 → 70.3x30 |  |
| 운영자 상단 +1 | `.usr-card > #auad` | 서버 관리 → Admin | 58.5x30 → 40.9x30 |  |
| 관리 msg +5 | `.bd-tabs > button` | 문의 → Inquiries | 42.2x92.4 → 47.4x142 | 줄바꿈  |
| 관리 msg +5 | `.bd-tabs > button` | 신고2 → Report2 | 51.9x92.4 → 48.6x142 | 줄바꿈  |
| 관리 msg +5 | `.bd-tabs > button` | 버그 → Bugs | 42.2x92.4 → 38.9x142 | 줄바꿈  |
| 관리 msg +5 | `.bd-tabs > button` | 회원 → Member | 42.2x92.4 → 45.9x142 | 줄바꿈  |
| 관리 msg +5 | `.bd-tabs > button` | 삭제 게시글 → Deleted posts | 65.4x92.4 → 57.6x142 | 줄바꿈  |
| 관리 msg +5 | `.bd-tabs > button` | 통계 → Statistics | 42.2x92.4 → 47.6x142 | 줄바꿈  |
| 관리 msg  | `.ad-sub > button.btn.on` | 미확인 0 → New 0 | 92.6x44 → 79.4x44 |  |
| 관리 msg  | `.ad-sub > button.btn` | 답변 대기 1 → Waiting 1 | 109.2x44 → 98.2x44 |  |
| 관리 msg  | `.ad-sub > button.btn` | 답변 완료 0 → Answered 0 | 112.9x44 → 121.8x44 |  |
| 관리 rep  | `.ad-sub > button.btn.on` | 게시글 2 → Posts 2 | 92x44 → 87x44 |  |
| 관리 rep  | `.ad-sub > button.btn` | 댓글 0 → Comments 0 | 76.6x44 → 127.4x44 |  |
| 관리 rep  | `.ad-foot > button.btn` | 문제 없음 → No problem | 30x117.2 → 30x241.2 | 줄바꿈  |
| 관리 rep  | `.ad-foot > button.btn.bad` | 삭제 → Delete | 30x67.6 → 30x166.8 | 줄바꿈  |
| 관리 rep +1 | `. > button.btn` | 정지 → Suspend | 46x67.6 → 40.3x191.6 | 줄바꿈  |
| 관리 bug  | `.ad-sub > button.btn.on` | 접수 1 → Received 1 | 72.8x44 → 112x44 |  |
| 관리 bug  | `.ad-sub > button.btn` | 확인 중 0 → Checking 0 | 96.9x44 → 117.1x44 |  |
| 관리 bug  | `.ad-sub > button.btn` | 작업 중 0 → Working 0 | 96.9x44 → 108.5x44 |  |
| 관리 bug  | `.ad-sub > button.btn` | 완료 0 → Done 0 | 76.6x44 → 84.8x44 |  |
| 관리 bug  | `.ad-foot > button.btn.on` | 접수 → Received | 30x67.6 → 30x216.4 | 줄바꿈  |
| 관리 bug  | `.ad-foot > button.btn` | 확인 중 → Checking | 30x92.4 → 30x216.4 | 줄바꿈  |
| 관리 bug  | `.ad-foot > button.btn` | 작업 중 → Working | 30x92.4 → 30x191.6 | 줄바꿈 잘림 |
| 관리 bug  | `.ad-foot > button.btn` | 완료 → Done | 30x67.6 → 30x117.2 | 줄바꿈  |
| 관리 bug  | `.ad-foot > button.btn.bad` | 게시글 삭제 → Delete post | 30x142 → 30x266 | 줄바꿈  |
| 관리 bug  | `. > button.btn.on` | 댓글 등록 → Post comment | 46x117.2 → 44.4x290.8 | 줄바꿈  |
| 관리 user +1 | `.a > button.btn` | 경고 주기 → Warn | 68.5x44 → 39.7x44 |  |
| 관리 user +1 | `.a > button.btn` | 정지 → Suspend | 32x44 → 66.5x44 |  |
| 관리 user +1 | `.a > button.btn.bad` | 계정 삭제 → Delete account | 68.5x44 → 114x44 |  |
| 관리 del  | `.ad-sub > button.btn.on` | 전체 → All | 62x44 → 50x44 |  |
| 관리 del  | `.ad-sub > button.btn` | 게시글 → Posts | 78x44 → 72.4x44 |  |
| 관리 del  | `.ad-sub > button.btn` | 댓글 → Comments | 62x44 → 112.8x44 |  |
| 관리 stat  | `.ad-sub > button.btn` | 1분 → 1 min | 35.8x44 → 40.9x44 |  |
| 관리 stat  | `.ad-sub > button.btn` | 10분 → 10 min | 44.2x44 → 49.3x44 |  |
| 관리 stat  | `.ad-sub > button.btn` | 30분 → 30 min | 46.9x44 → 52.1x44 |  |
| 관리 stat  | `.ad-sub > button.btn` | 1시간 → 1 h | 48.8x44 → 26.1x44 |  |
| 관리 stat  | `.ad-sub > button.btn` | 12시간 → 12 h | 56.8x44 → 34.1x44 |  |
| 관리 stat  | `.ad-sub > button.btn` | 1일 → 1 day | 35.8x44 → 41x44 |  |
| 관리 stat  | `.ad-sub > button.btn.on` | 7일 → 7 days | 37.9x44 → 50.3x44 |  |
| 관리 stat  | `.ad-sub > button.btn` | 30일 → 30 days | 46.9x44 → 59.1x44 |  |
| 관리 stat  | `. > th` | 버튼 → Button | 198.1x39.2 → 166.6x39.2 |  |
| 관리 stat +1 | `. > th` | 횟수 → Count | 48x39.2 → 51.8x39.2 |  |
| 관리 stat  | `. > th` | 평균 시간 → Average time | 86.3x39.2 → 98.7x39.2 |  |
| 관리 stat  | `. > th` | 실패 → Failures | 48.6x39.2 → 63.9x39.2 |  |
| 관리 stat  | `. > th` | 어디서 → 어디로 → From → to | 189.8x39.2 → 271.4x39.2 |  |
