# 한국어·영어 버튼 크기 비교 (Agent.BD, 2026-12-27, 1.67.7)

확인만 했고 버튼 크기는 고치지 않았습니다. 크기 기준은 Agent.DS가 정합니다.

- 방법: 로컬에 실제 서버 코드와 예시 글을 띄우고, 같은 화면 69개를 한국어와 영어로 열어 버튼·선택 칸·표시·표 머리의 폭과 높이를 비교 (단위 px)
- 조건: 실제 글꼴(IBM Plex Sans KR)을 받아서 잼. PC는 스크롤바가 자리를 차지하는 상태(16px)
- 결과: PC(1440) 500종 중 177종, 모바일(390) 474종 중 197종의 크기나 줄 수가 달라짐. 골드 디자인도 거의 같음(PC에서 3종만 다름)
- 첫 판(f22a689)은 글꼴을 못 받은 채 대체 글꼴로, 스크롤바 없이 잰 값이라 전부 다시 쟀음
- 한계: `▾`·`✕`처럼 글꼴에 없을 수 있는 기호는 PC마다 다른 글꼴로 나와 몇 px 다를 수 있음. 캡차 칸, 장비 카드 안의 세부 창 일부는 재지 않음

## 먼저 고칠 것 (줄바꿈·잘림·밀림)

| 화면 | 곳 | 한국어 → 영어 | 문제 | 제안 |
|---|---|---|---|---|
| PC 상단 | `불러오기·저장 ▾` | 로컬 150x42.8 그대로, 남는 폭 17→3 | 사용자 PC에서는 `▾`가 둘째 줄로 내려가 `설정 ▾`보다 커짐. 로컬에서는 재현 안 됨 | 한 줄 고정 + 문구 `Import / Save` 등으로 줄이거나 안쪽 여백 줄이기 |
| PC 상단 | 계정 버튼 3개 | 내정보 58→82, 서버 관리 71→56, 로그아웃 69→60 | 서로 폭이 다르고 언어마다 바뀜 | 세 칸 같은 폭 |
| PC 왼쪽 메뉴 | `레벨링 가이드`, `생존 분석`, `가이드 설명`, `필수 퀘스트`, 커뮤니티의 `공지사항`·`빌드 소개` | 높이 38→54.5, 33→52 | 두 줄이 되어 아래 메뉴가 밀림. `Announcemen/ts`는 단어 중간에서 꺾임 | 영어 문구 줄이기(예: Guide, Defence, About, Quests, Notices, Builds) + 한 줄 고정 |
| PC 설정 메뉴 | `디자인: 기본` | 136x44.8→136x69.6 | 두 줄 | 문구 `Theme: Default` 또는 메뉴 폭 늘리기 |
| PC 장비 | `추천 장비`, `장비 메뉴 ▾` | 폭 73.3→115.3, 83.6→97.9 | 버튼 높이는 38인데 글자가 두 줄로 넘침. 제목도 `[ Main han…`으로 잘림 | 문구 `Suggest`, `Menu ▾` + 한 줄 고정 |
| PC DPS 분석 | 탭 (`.dp-b button`) | 예: 99.5→171.7 | 탭 글자가 서로 붙거나 겹침 | 영어 문구 줄이기(예: Sources, Cost, Always on, Spirit gems, Add spirit, Excluded) |
| PC DPS 분석 | 위쪽 선택 칸 줄 | - | 영어에서 `고유 아이템` 칸이 둘째 줄로 내려가 아래가 밀림 | 선택 칸 폭 고정 |
| PC 도움말 | `최종 분석 열기`, `생존 분석 열기` | 150x46.9→150x75.8 | 두 줄 | 문구 `Open` 또는 폭 늘리기 |
| PC 게시판 표 | 머리의 `조회`·`추천` | 높이 42→44.4 | `Vie/ws`, `Like/s`로 단어 중간에서 꺾임. 오역 `Suggested`는 1.67.7에서 `Likes`로 고쳤지만 아직 꺾임 | `.bd-t .v` 폭 60→76 |
| PC 게시판 표 | `고정` 표시 | 33.6x19→35x43.8 | `Pinne/d`로 꺾임 | `#bd .bd-badge`에 `white-space: nowrap` + 번호 칸 폭 늘리기 |
| 모바일 내정보 | 탭 3개 | 높이 42.8→67.6 | 두 줄 | 문구 `News`, `Posts`, `Comments` |
| 모바일 서버 관리 | 탭 6개, 아래 처리 버튼 | 탭 높이 92.4→142, 버튼 폭 30·높이 67.6→216.4 | **한국어에서도** 글자가 세로로 깨지고 창이 옆으로 넘침 | 탭은 옆으로 밀기, 버튼은 줄 바꿔 배치. 배치 시안 필요 |
| 모바일 주얼 | 저항 수치·`활성화 주얼 슬롯` | 화면 가로 465→558 (폭 390) | **한국어에서도** 글자가 겹치고 화면이 옆으로 넘침 | 줄을 나눠 배치 |

## 상단 줄과 왼쪽 메뉴의 남는 폭 (PC, 스크롤바 있음)

남는 폭 = 버튼 폭 - 글자를 한 줄로 둘 때 필요한 폭. **음수면 이미 두 줄**, 10 아래면 PC에 따라 꺾일 수 있습니다. 창 높이 1000과 640의 결과가 같습니다.

스크롤바가 생기면 왼쪽 메뉴 버튼이 약 15 좁아집니다(149→134). `빌드 소개`는 스크롤바가 있을 때만 두 줄이 됩니다.

| 곳 | 한국어 → 영어 | 크기 | 남는 폭 |
|---|---|---|---|
| 상단 | 불러오기·저장 ▾ → Import & save ▾ | 150x42.8 → 150x42.8 | 17 → **3** |
| 상단 | 번개 화살 번개 → Lightning Arrow Lightning | 233.1x44 → 233.1x44 | 99 → **7** |
| 상단 | 서버 관리 → Admin | 71.2x30 → 56.3x30 | 25 → 20 |
| 상단 | 로그아웃 → Log out | 68.6x30 → 60.1x30 | 25 → 20 |
| 상단 | 내정보 ! → My account ! | 58.2x30 → 81.6x30 | 25 → 20 |
| 상단 | 설정 ▾ → Settings ▾ | 150x42.8 → 150x42.8 | 80 → 48 |
| 왼쪽 메뉴 | 생존 분석 → Defence Analysis | 134x33 → 134x52 | 47 → **-13** |
| 왼쪽 메뉴 | 레벨링 가이드 → Leveling Guide | 146x38 → 146x54.5 | 9 → **-11** |
| 왼쪽 메뉴 | 공지사항 → Announcements | 134x33 → 134x52 | 51 → **-8** |
| 왼쪽 메뉴 | 가이드 설명 → About this guide | 134x33 → 134x52 | 33 → **-7** |
| 왼쪽 메뉴 | 필수 퀘스트 → Must-do Quests | 134x33 → 134x52 | 33 → **-4** |
| 왼쪽 메뉴 | 빌드 소개 → Build showcase | 134x33 → 134x52 | 47 → **-3** |
| 왼쪽 메뉴 | 공지사항 → Announcements | 148x40 → 148x40 | 64 → **3** |
| 왼쪽 메뉴 | 최종 분석 → Final Analysis | 134x33 → 134x33 | 47 → 11 |
| 왼쪽 메뉴 | 커뮤니티 → Community | 146x38 → 146x38 | 40 → 12 |
| 왼쪽 메뉴 | DPS 분석 → DPS Analysis | 134x33 → 134x33 | 46 → 16 |
| 왼쪽 메뉴 | 빌드 보기 → Build View | 146x38 → 146x38 | 36 → 18 |
| 왼쪽 메뉴 | 버그 제보 → Bug reports | 134x33 → 134x33 | 47 → 21 |
| 왼쪽 메뉴 | 전직 → Ascendancy | 134x33 → 134x33 | 78 → 22 |
| 왼쪽 메뉴 | 자유게시판 → Free board | 134x33 → 134x33 | 37 → 28 |
| 왼쪽 메뉴 | 다음 목표 → Next Goals | 134x33 → 134x33 | 47 → 30 |
| 왼쪽 메뉴 | 문의하기 → Contact us | 134x33 → 134x33 | 51 → 32 |
| 왼쪽 메뉴 | 패치 노트 → Patch Notes | 148x40 → 148x40 | 61 → 33 |
| 왼쪽 메뉴 | 빌드 Q&A → Build Q&A | 134x33 → 134x33 | 43 → 35 |
| 왼쪽 메뉴 | 지원 → Support | 146x38 → 146x38 | 66 → 36 |
| 왼쪽 메뉴 | 패시브 → Passives | 134x33 → 134x33 | 64 → 46 |
| 왼쪽 메뉴 | 도움말 → Help | 146x38 → 146x38 | 53 → 60 |
| 왼쪽 메뉴 | 스킬 → Skills | 134x33 → 134x33 | 78 → 69 |
| 왼쪽 메뉴 | 장비 → Gear | 134x33 → 134x33 | 78 → 71 |

계정 버튼 3개의 남는 폭은 양옆 여백을 나눠 가진 값이라 꺾일 걱정은 없습니다.

## 영어가 한 줄로 들어가는 데 필요한 폭 (PC)

기준(사용자 결정, CF가 전함): 영어 글자가 한 줄로 들어가는 칸에 맞추고 한국어도 같은 칸을 씀. 한국어가 더 길면 한국어 기준.

아래 폭은 여유 없는 최솟값입니다(테두리·안쪽 여백 포함, 올림). PC마다 `▾` 글꼴이 다를 수 있어 6~10 정도 더하는 것을 권합니다.

- **왼쪽 메뉴:** 스크롤바가 있을 때 하위 버튼 134, 묶음 버튼 146인데 필요한 폭은 각각 147과 157. 메뉴 전체를 **13 넓히면** 모두 들어감(여유 10을 더하면 23). 또는 스크롤바가 자리를 차지하지 않게 하면 약 15가 생겨 겨우 들어감
- **DPS 분석 탭:** 영어 6개에 필요한 폭의 합이 약 970인데 창 폭 1440에서 줄 폭은 864. **칸을 넓혀도 안 들어가므로** 문구를 줄이거나 두 줄 배치가 필요
- **주력 스킬 칸:** 지금 233. 가장 긴 스킬 이름 `Armour Piercing Rounds`는 약 289 필요

| 곳 | 버튼 (한국어 / 영어) | 지금 폭 | 한국어 필요 | 영어 필요 | 맞출 폭 |
|---|---|---|---|---|---|
| 상단 | 주력 스킬 (가장 긴 이름) / Armour Piercing Rounds | 233.1 | 191 | 289 | **289** |
| 상단 | 내정보 ! / My account ! | 58.2 | 34 | 62 | **62** |
| 상단 | 불러오기·저장 ▾ / Import & save ▾ | 150 | 133 | 147 | 147 |
| 상단 | 서버 관리 / Admin | 71.2 | 47 | 37 | 47 |
| 상단 | 로그아웃 / Log out | 68.6 | 44 | 41 | 44 |
| 상단 | 설정 ▾ / Settings ▾ | 150 | 71 | 102 | 102 |
| 왼쪽 단독 | 공지사항 / Announcements | 148 | 84 | 145 | 145 |
| 왼쪽 단독 | 패치 노트 / Patch Notes | 148 | 88 | 115 | 115 |
| 왼쪽 묶음 | 레벨링 가이드 / Leveling Guide | 146 | 137 | 157 | **157** |
| 왼쪽 묶음 | 커뮤니티 / Community | 146 | 107 | 134 | 134 |
| 왼쪽 묶음 | 빌드 보기 / Build View | 146 | 111 | 129 | 129 |
| 왼쪽 묶음 | 지원 / Support | 146 | 80 | 110 | 110 |
| 왼쪽 묶음 | 도움말 / Help | 146 | 94 | 86 | 94 |
| 왼쪽 하위 | 생존 분석 / Defence Analysis | 134 | 87 | 147 | **147** |
| 왼쪽 하위 | 가이드 설명 / About this guide | 134 | 101 | 142 | **142** |
| 왼쪽 하위 | 공지사항 / Announcements | 134 | 84 | 142 | **142** |
| 왼쪽 하위 | 필수 퀘스트 / Must-do Quests | 134 | 101 | 139 | **139** |
| 왼쪽 하위 | 빌드 소개 / Build showcase | 134 | 87 | 137 | **137** |
| 왼쪽 하위 | 최종 분석 / Final Analysis | 134 | 87 | 124 | 124 |
| 왼쪽 하위 | DPS 분석 / DPS Analysis | 134 | 89 | 119 | 119 |
| 왼쪽 하위 | 전직 / Ascendancy | 134 | 56 | 113 | 113 |
| 왼쪽 하위 | 버그 제보 / Bug reports | 134 | 87 | 113 | 113 |
| 왼쪽 하위 | 자유게시판 / Free board | 134 | 98 | 107 | 107 |
| 왼쪽 하위 | 다음 목표 / Next Goals | 134 | 87 | 104 | 104 |
| 왼쪽 하위 | 문의하기 / Contact us | 134 | 84 | 103 | 103 |
| 왼쪽 하위 | 빌드 Q&A / Build Q&A | 134 | 91 | 100 | 100 |
| 왼쪽 하위 | 패시브 / Passives | 134 | 70 | 88 | 88 |
| 왼쪽 하위 | 스킬 / Skills | 134 | 56 | 65 | 65 |
| 왼쪽 하위 | 장비 / Gear | 134 | 56 | 63 | 63 |
| 설정 메뉴 | 디자인: 기본 / Design: Default | 136 | 105 | 137 | **137** |
| 장비 머리 | 추천 장비 / Suggested gear | 73.3 | 74 | 119 | **119** |
| 장비 머리 | 장비 메뉴 ▾ / Gear menu ▾ | 83.6 | 84 | 102 | **102** |
| DPS 탭 | 상시 적용 조건 / What is usually true in fights | 99.5 | 100 | 195 | **195** |
| DPS 탭 | DPS 기여도 / What raises your DPS | 86.3 | 87 | 160 | **160** |
| DPS 탭 | DPS 제외 항목 / Not counted in DPS | 100.6 | 101 | 140 | **140** |
| DPS 탭 | 추가 추천 정신력 젬 / Suggested spirit gems | 127.8 | 128 | 157 | **157** |
| DPS 탭 | 사용 비용 / Cost to use | 71.3 | 72 | 88 | **88** |
| DPS 탭 | 사용 중인 정신력 젬204/212 / Spirit gems in use204/212 | 190.6 | 191 | 192 | **192** |
| 도움말 | 생존 분석 열기 / Open Defence Analysis | 150 | 129 | 209 | **209** |
| 도움말 | 최종 분석 열기 / Open Final Analysis | 150 | 129 | 183 | **183** |
| 도움말 | 저장함 열기 / Open Saves | 150 | 110 | 122 | 122 |
| 도움말 | 장비 탭 열기 / Open Gear | 150 | 114 | 113 | 114 |
| 표 머리 | 조회 / Views | 60 | 54 | 69 | **69** |
| 표 머리 | 추천 / Likes | 60 | 54 | 64 | **64** |

굵은 숫자는 지금 폭(한국어 화면)보다 넓어야 하는 곳입니다. 계정 버튼 3개를 같은 폭으로 하려면 가장 긴 `My account !`에 맞춥니다. 게시판의 `전직 선택`은 영어에 175가 필요합니다.

## 폭만 달라지는 것 (글자는 안 깨짐)

글자 길이만큼 폭이 정해지는 버튼입니다. 크기를 고정하려면 `min-width`를 긴 쪽에 맞추면 됩니다.

- 차이가 큰 것: 스킬 화면의 끼운 젬 이름, `전직 선택` 91→175, `탈퇴` 59→140, `내 노드만` 87→147
- 한국어가 더 넓은 것: `유저 통계 보기` 104→98, `가이드 리스트` 138→123, `글쓰기`도 `Write`보다 넓음
- 닫기 `✕`도 46→43.4로 달라짐. 폭 고정 권장
- 모바일 위쪽 메뉴는 옆으로 미는 줄이라 폭이 달라도 밀리는 것이 없음

## 같이 찾은 영어 오역 (1.67.7에서 고침)

- 게시판·주얼의 `수정` 버튼: `Crystal` → `Edit`
- 게시판 `추천`: `Suggested` → `Like`·`Likes`

## 전체 목록

`+N`은 같은 버튼이 나오는 다른 화면 수. 게임 자료 이름(젬·장비·노드·패치 버전)이 들어간 줄도 있습니다.

### PC 1440

| 처음 나오는 화면 | 위치 | 한국어 → 영어 | 크기 | 표시 |
|---|---|---|---|---|
| 첫 화면 +39 | `#src > #njb` | 유저 통계 보기 → Player stats | 103.5x28 → 97.5x28 |  |
| 첫 화면 +12 | `.ng > #b-def` | 생존 분석 → Defence Analysis | 134x33 → 134x52 | 줄바꿈  |
| 첫 화면 +48 | `.ng > #m-gin` | 레벨링 가이드 → Leveling Guide | 146x38 → 146x54.5 | 줄바꿈  |
| 첫 화면 +3 | `.row > button.btn` | 추천 전직 채우기 → Fill recommended | 130.8x38 → 154.2x38 |  |
| 첫 화면 +3 | `.row > button.btn` | 뒤로가기 → Step back | 83.5x38 → 98.1x38 |  |
| 첫 화면 +3 | `.aop > button.on` | 장거리 사격 → Far Shot | 96.5x34 → 84.7x34 |  |
| 첫 화면 +3 | `.aop > button` | 근접 사격 → Point Blank | 83.1x34 → 102.6x34 |  |
| 설정 메뉴 +9 | `.hmu > #thm` | 디자인: 기본 → Design: Default | 136x44.8 → 136x69.6 | 줄바꿈  |
| 빌드 tree  | `#nf > button.on` | 전체 24 → All 24 | 69.1x32 → 61.7x32 |  |
| 빌드 tree  | `#nf > button` | 생존 3 → Defence 3 | 60.7x32 → 87.5x32 |  |
| 빌드 tree  | `#nf > button` | 유틸 7 → Utility 7 | 60.7x32 → 72.8x32 |  |
| 빌드 tree  | `#tsw > button.s1.on` | 무기 세트 1 → Weapon Set 1 | 100.3x40 → 128.6x40 |  |
| 빌드 tree  | `#tsw > button.s2` | 무기 세트 2 → Weapon Set 2 | 99.3x40 → 124.5x40 |  |
| 빌드 tree  | `.tbar > #mine` | 내 노드만 → My passives only | 87.1x38 → 146.6x38 |  |
| 빌드 gem  | `.glt > button.btn` | 무기 세트 → Weapon sets | 87.1x38 → 118.4x38 |  |
| 빌드 gem  | `.gqr > button.btn` | 주력 스킬 바꾸기 → Change main skill | 130.8x38 → 150.7x38 |  |
| 빌드 gem  | `#gsub > button` | 추천 → Suggested | 49.2x28.1 → 90.1x28.1 |  |
| 빌드 gem  | `#gsub > button` | 전체 → All | 49.2x28.1 → 41.3x28.1 |  |
| 빌드 gem  | `#gsub > button` | 혈통 → Lineage | 49.2x28.1 → 71.2x28.1 |  |
| 빌드 gem  | `#gws > button` | 원소 관통 → Elemental Penetration | 106.2x34 → 196.2x34 |  |
| 빌드 gem  | `#gws > button` | 원소 병기 II → Elemental Armament II | 121.2x34 → 204.4x34 |  |
| 빌드 gem  | `#gws > button` | 번개 조율 → Lightning Attunement | 106.2x34 → 191.7x34 |  |
| 빌드 gem  | `#gws > button` | 원소 집중 → Elemental Focus | 106.2x34 → 158.9x34 |  |
| 빌드 gem  | `#gws > button` | 무거운 투사체 II → Heavy Projectiles II | 147.1x34 → 178.2x34 |  |
| 빌드 gem +2 | `.grb > button.btn` | 바꾸기 → Swap | 76.7x38 → 62x38 |  |
| 빌드 gear +3 | `.itab > button` | 장비 → Gear | 62.5x38 → 69.6x38 |  |
| 빌드 gear +3 | `.itab > button` | 주얼 → Jewels | 61.5x38 → 83x38 |  |
| 빌드 gear +3 | `.gn-r > button.lk` | 계산 내역 → Breakdown | 77.2x32 → 97.4x32 |  |
| 빌드 gear +3 | `. > button.btn` | 종자 장비 → Squire gear | 85.2x38 → 105.8x38 |  |
| 빌드 gear +3 | `.gv-dh > button.btn` | 추천 장비 → Suggested gear | 73.3x38 → 115.3x38 | 줄바꿈  |
| 빌드 gear +2 | `.trs > a.btn` | 거래소 → Trade | 58x38 → 56x38 |  |
| 빌드 gear +3 | `.gv-mw > button.btn.on` | 장비 메뉴 ▾ → Gear menu ▾ | 83.6x38 → 97.9x38 | 줄바꿈  |
| 빌드 gear +5 | `.gv-ln > button.stb` | 룬 넣기 → Add a rune | 50x28 → 88x28 |  |
| 빌드 dps  | `. > #d-boss` | 15티어 맵 보스 → Tier 15 map boss | 198x38 → 223x38 |  |
| 빌드 dps  | `. > #d-part` | 광선 (6.6만) → Beam (66.4K) | 134x38 → 164x38 |  |
| 빌드 dps  | `. > #d-uni` | 핵심 고유만 → Key uniques only | 146x38 → 222x38 |  |
| 빌드 dps +1 | `.dp-b > button` | DPS 기여도 → What raises your DPS | 86.3x38.7 → 141.2x38.7 | 잘림 |
| 빌드 dps +1 | `.dp-b > button` | 사용 비용 → Cost to use | 71.3x38.7 → 79x38.7 |  |
| 빌드 dps +1 | `.dp-b > button` | 상시 적용 조건 → What is usually true in fights | 99.5x38.7 → 171.7x38.7 | 잘림 |
| 빌드 dps  | `.dp-b > button` | 사용 중인 정신력 젬204/212 → Spirit gems in use204/212 | 190.6x38.7 → 169.6x38.7 | 잘림 |
| 빌드 dps +3 | `.dp-b > button` | 추가 추천 정신력 젬 → Suggested spirit gems | 127.8x38.7 → 138.7x38.7 | 잘림 |
| 빌드 dps +1 | `.dp-b > button` | DPS 제외 항목 → Not counted in DPS | 100.6x38.7 → 123.8x38.7 | 잘림 |
| 빌드 dps +1 | `.seg > button.on` | % 증가 → % increase | 72.2x32 → 105.6x32 |  |
| 빌드 dps +1 | `.seg > button` | 개별 DPS → Individual DPS | 85.1x32 → 127.1x32 |  |
| 빌드 def +1 | `.dp-b > button` | 저항 → Resistances | 51.7x41 → 111.3x41 |  |
| 빌드 def +1 | `.dp-b > button` | 방어 → Defence | 51.7x41 → 81.4x41 |  |
| 빌드 chk  | `.an-w > button.an-r.f` | 추천 에메랄드 끼우기 (옵션 4개) 희귀 및 고유 적  → Suggested Emerald (4 mods) 18% incre | 397.4x76.1 → 397.4x96.4 | 줄바꿈  |
| 빌드 chk  | `.an-w > button.an-r.f` | 추천 에메랄드 끼우기 (옵션 3개) 희귀 및 고유 적  → Suggested Emerald (3 mods) 18% incre | 397.4x76.1 → 397.4x96.4 | 줄바꿈  |
| 빌드 chk  | `.an-w > button.an-r.f` | 추천 에메랄드 끼우기 (옵션 2개) 희귀 및 고유 적  → Suggested Emerald (2 mods) 18% incre | 397.4x76.1 → 397.4x96.4 | 줄바꿈  |
| 장비 메뉴 +1 | `.gv-menu > button` | 장비 수정하기 추천 장비는 새로 만들기로 바꿔요 → Edit item Suggested gear: use Craft  | 236x67.3 → 236x67.3 | 잘림 |
| 주얼  | `.gn-j > button.btn` | 패시브 노드 확인 → View on passive tree | 134.1x38 → 175.7x38 |  |
| 주얼  | `. > button.btn.on` | 새로 만들기 → Craft new | 105.1x44 → 102.1x44 |  |
| 주얼  | `. > button.btn` | 고유 아이템 → Unique items | 105.1x44 → 126.9x44 |  |
| 주얼  | `. > button.btn` | 보관함에서 넣기 → Add from stash | 133.7x44 → 141.3x44 |  |
| 메뉴 b-gin +10 | `.ng > #b-gin` | 가이드 설명 → About this guide | 134x33 → 134x52 | 줄바꿈  |
| 메뉴 b-gin +10 | `.ng > #b-gq` | 필수 퀘스트 → Must-do Quests | 134x33 → 134x52 | 줄바꿈  |
| 메뉴 b-gin +10 | `.ng > #b-gdef` | 생존 분석 → Defence Analysis | 134x33 → 134x52 | 줄바꿈  |
| 메뉴 b-gin +7 | `.gy-h > button.btn` | 새 가이드 작성-AI → New guide with AI | 131.9x32 → 147.6x32 |  |
| 메뉴 b-gin +7 | `.gy-h > button.btn` | 가이드 리스트 - [0] → My guides - [0] | 137.8x32 → 123.3x32 |  |
| 메뉴 b-gin +7 | `.gy-h > button.btn` | 가이드 불러오기 → Import guide | 120x32 → 112.5x32 |  |
| 메뉴 b-gdps  | `. > #d-boss` | 레벨 5 지역 보스 → a level 5 area (character level a bo | 207x38 → 270x38 |  |
| 메뉴 b-gdps  | `. > #d-part` | 광선 (10) → Beam (10) | 105x38 → 130x38 |  |
| 메뉴 b-gdps  | `.dp-b > button` | 사용 중인 정신력 젬0/0 → Spirit gems in use0/0 | 157x38.7 → 145.5x38.7 | 잘림 |
| 메뉴 b-gchk  | `.an-w > button.an-r.f` | 빈 소켓에 원소 관통 꽂기 DPS +43% → Socket Elemental Penetration in the  | 397.4x58 → 397.4x58 | 줄바꿈  |
| 메뉴 b-gchk  | `.an-w > button.an-r.f` | 빈 소켓에 카오스 조율 꽂기 DPS +29% → Socket Chaos Attunement in the empty | 397.4x58 → 397.4x58 | 줄바꿈  |
| 메뉴 b-gchk  | `.an-w > button.an-r.f` | 빈 소켓에 원소 병기 II 꽂기 DPS +25% → Socket Elemental Armament II in the  | 397.4x58 → 397.4x58 | 줄바꿈  |
| 메뉴 b-help +2 | `. > button.btn` | 최종 분석 열기 → Open Final Analysis | 150x46.9 → 150x75.8 | 줄바꿈  |
| 메뉴 b-help +2 | `. > button.btn` | 생존 분석 열기 → Open Defence Analysis | 150x46.9 → 150x75.8 | 줄바꿈  |
| 거래소 설정  | `.row > #tsx` | 완료 → Done | 58.5x44 → 68.4x44 |  |
| 거래소 설정  | `.row > #tsr` | 처음 설정으로 → Reset to defaults | 119.4x44 → 154.2x44 |  |
| 초기화 창  | `.row > #rzs` | 저장함에 넣고 초기화 → Save it, then reset | 166x44 → 162.1x44 |  |
| 초기화 창  | `.row > #rzx` | 취소 → Cancel | 58.5x44 → 79.7x44 |  |
| PoB 불러오기 창  | `.row > #dlgo` | 불러오기 → Import | 87.1x44 → 81.9x44 |  |
| PoB 불러오기 창  | `.row > #dlgx` | 취소 → Cancel | 58.5x44 → 79.7x44 |  |
| PoB 불러오기 창  | `.row > #acg` | 캐릭터 보기 → View characters | 105.1x44 → 147.5x44 |  |
| PoB 저장 창  | `.row > #svs` | 지금 빌드 저장 → Save this build | 123.2x44 → 138.8x44 |  |
| PoB 저장 창  | `.row > #svo` | 전체를 파일로 내보내기 → Export all to a file | 180.3x44 → 158.1x44 |  |
| PoB 저장 창  | `.row > #svi` | 파일에서 불러오기 → Import from a file | 148x44 → 159.1x44 |  |
| PoB 저장 창  | `.row > #svx` | 닫기 → Close | 58.5x44 → 70.5x44 |  |
| 빌드 파일 창  | `.row > #gmgo` | 파일 받기 → Download file | 90.9x44 → 132.1x44 |  |
| 빌드 파일 창  | `.row > #gmx` | 닫기 → Close | 58.5x44 → 70.5x44 |  |
| 창 jcd  | `.row > #jcx` | 취소 → Cancel | 58.5x44 → 79.7x44 |  |
| 창 gld  | `.row > #glx` | 닫기 → Close | 58.5x44 → 70.5x44 |  |
| 창 gyd  | `.row > #gyo` | 가이드 불러오기 → Import guide | 133.7x44 → 126.7x44 |  |
| 창 gyd  | `.row > #gydx` | 취소 → Cancel | 58.5x44 → 79.7x44 |  |
| 로그인 창 +10 | `.au-h > button.btn` | ✕ → ✕ | 46x44 → 43.4x44 |  |
| 로그인 창  | `#aud > button.lk` | 가입하기 → Sign up | 72x32 → 69.4x32 |  |
| 비로그인 free +13 | `.ng > button` | 공지사항 → Announcements | 134x33 → 134x52 | 줄바꿈  |
| 비로그인 free +13 | `.ng > button` | 빌드 소개 → Build showcase | 134x33 → 134x52 | 줄바꿈  |
| 비로그인 free +9 | `.r > button.btn.on` | 글쓰기 → Write | 72.8x44 → 70.6x44 |  |
| 비로그인 free +9 | `.bd-sr > select` | 제목 → Title | 85x36 → 100x36 |  |
| 비로그인 free +7 | `. > th.n` | 번호 → No. | 70x42 → 70x44.4 |  |
| 비로그인 free +7 | `. > th` | 제목 → Title | 695x42 → 695x44.4 |  |
| 비로그인 free +7 | `. > th.s` | 글쓴이 → Author | 190x42 → 190x44.4 |  |
| 비로그인 free +7 | `. > th.d` | 날짜 → Date | 100x42 → 100x44.4 |  |
| 비로그인 free +7 | `. > th.v` | 조회 → Views | 60x42 → 60x44.4 | 줄바꿈  |
| 비로그인 free +7 | `. > th.v` | 추천 → Likes | 60x42 → 60x44.4 | 줄바꿈  |
| 비로그인 build +1 | `.bd-flt > button.btn` | 전직 선택 → Choose ascendancy | 90.9x36 → 174.9x36 |  |
| 비로그인 qna +1 | `.bd-flt > button.btn.on` | 전체 → All | 58.5x36 → 50.1x36 |  |
| 비로그인 qna +1 | `.bd-flt > button.btn` | 답변 대기 → Waiting | 90.9x36 → 85.5x36 |  |
| 비로그인 qna +1 | `.bd-flt > button.btn` | 답변 완료 → Answered | 90.9x36 → 103.6x36 |  |
| 비로그인 qna +1 | `. > th.c-st` | 상태 → Status | 120x42 → 120x44.4 |  |
| 비로그인 qna +1 | `. > th.c-tg` | 태그한 빌드 → Tagged build | 230x42 → 230x44.4 |  |
| 비로그인 qna +1 | `.c-st > i.bd-st.checking` | 답변 대기 → Waiting | 67.5x22.1 → 61.7x22.1 |  |
| 비로그인 bug +2 | `.r > button.btn.on` | 제보하기 → Report | 87.1x44 → 80.3x44 |  |
| 비로그인 bug +1 | `. > i.bd-st.received` | 접수 → Received | 41.2x22.1 → 71.1x22.1 |  |
| 목록 build_notice +1 | `.n > i.bd-badge` | 고정 → Pinned | 33.6x19 → 35x43.8 | 줄바꿈  |
| 목록 msg  | `.r > button.btn.on` | 문의 쓰기 → New inquiry | 90.9x44 → 119.3x44 |  |
| 글쓰기 free +4 | `.bd-row > button.btn` | 취소 → Cancel | 58.5x44 → 79.7x44 |  |
| 글쓰기 free +4 | `.bd-row > button.btn.on` | 등록 → Post | 58.5x44 → 62.8x44 |  |
| 글 보기 free +4 | `.bd-nav > button.btn` | ‹ 이전글 → ‹ Older | 83x44 → 80.6x44 |  |
| 글 보기 free +5 | `.bd-nav > button.btn` | 목록 → List | 58.5x44 → 56.1x44 |  |
| 글 보기 free +4 | `.bd-nav > button.btn` | 다음글 › → Newer › | 83x44 → 88.1x44 |  |
| 글 보기 free +3 | `.r > button.btn` | 삭제 → Delete | 58.5x44 → 78x44 |  |
| 글 보기 free +3 | `.r > button` | 답글 → Reply | 23.2x23.4 → 32.7x23.4 |  |
| 글 보기 free +2 | `.r > button` | 신고 → Report | 23.2x23.4 → 39.5x23.4 |  |
| 글 보기 free +1 | `. > i.bd-badge` | 작성자 → Author | 43.4x18 → 47.6x18 |  |
| 글 보기 free +2 | `.r > button` | 삭제 → Delete | 23.2x23.4 → 38.2x23.4 |  |
| 글 보기 free +3 | `.bd-cf > button.btn.on` | 댓글 등록 → Post comment | 110x67.6 → 136.4x67.6 |  |
| 글 보기 build +1 | `.bt > button.btn.on` | 이 빌드 열기 → Open this build | 110x44 → 142.4x44 |  |
| 글 보기 qna  | `.tt > i.bd-st.checking` | 답변 대기 → Waiting | 67.5x22.1 → 61.7x22.1 |  |
| 글 보기 qna +1 | `.r > button.btn` | 신고 → Report | 58.5x44 → 79.7x44 |  |
| 글 보기 qna  | `.bd-cf > button.btn.on` | 답변 등록 → Post answer | 110x67.6 → 120.9x67.6 |  |
| 글 보기 bug  | `.tt > i.bd-st.received` | 접수 → Received | 41.2x22.1 → 71.1x22.1 |  |
| 내정보 +2 | `.bd-tabs > button` | 새 소식 → What’s new2 | 74.6x42.8 → 137.8x42.8 |  |
| 내정보 +2 | `.bd-tabs > button` | 내 글 → My posts | 60.3x42.8 → 92.1x42.8 |  |
| 내정보 +2 | `.bd-tabs > button` | 내 댓글 → My comments | 74.6x42.8 → 128.9x42.8 |  |
| 내정보 +2 | `.bd-foot > button.btn` | 문의하기 → Contact us | 87.1x44 → 108x44 |  |
| 내정보 +2 | `.bd-foot > button.btn.q` | 탈퇴 → Delete account | 58.5x44 → 140.1x44 |  |
| 내정보 posts  | `.bd-list > button.btn` | 더 보기 → Show more | 76.6x44 → 112.4x44 |  |
| 운영자 상단 +1 | `.usr-card > #aum` | 내정보 ! → My account ! | 58.2x30 → 81.6x30 |  |
| 운영자 상단 +1 | `.usr-card > #auad` | 서버 관리 → Admin | 71.2x30 → 56.3x30 |  |
| 운영자 상단 +1 | `.usr-card > #auo` | 로그아웃 → Log out | 68.6x30 → 60.1x30 |  |
| 관리 msg +5 | `.bd-tabs > button` | 문의 → Inquiries | 56.5x42.8 → 96.4x42.8 |  |
| 관리 msg +5 | `.bd-tabs > button` | 신고2 → Report2 | 78.5x42.8 → 98.6x42.8 |  |
| 관리 msg +5 | `.bd-tabs > button` | 버그 → Bugs | 56.5x42.8 → 63.8x42.8 |  |
| 관리 msg +5 | `.bd-tabs > button` | 회원 → Member | 56.5x42.8 → 87.7x42.8 |  |
| 관리 msg +5 | `.bd-tabs > button` | 삭제 게시글 → Deleted posts | 103.1x42.8 → 127.4x42.8 |  |
| 관리 msg +5 | `.bd-tabs > button` | 통계 → Statistics | 56.5x42.8 → 94.2x42.8 |  |
| 관리 msg  | `.ad-sub > button.btn.on` | 미확인 0 → New 0 | 86.2x44 → 76.9x44 |  |
| 관리 msg  | `.ad-sub > button.btn` | 답변 대기 1 → Waiting 1 | 104.3x44 → 98.9x44 |  |
| 관리 msg  | `.ad-sub > button.btn` | 답변 완료 0 → Answered 0 | 104.3x44 → 117x44 |  |
| 관리 rep  | `.ad-sub > button.btn.on` | 게시글 2 → Posts 2 | 86.2x44 → 84.2x44 |  |
| 관리 rep  | `.ad-sub > button.btn` | 댓글 0 → Comments 0 | 71.9x44 → 122.7x44 |  |
| 관리 rep  | `.ad-foot > button.btn` | 문제 없음 → No problem | 90.9x44 → 115.8x44 |  |
| 관리 rep  | `.ad-foot > button.btn.on` | 블라인드 → Hide | 87.1x44 → 64.5x44 |  |
| 관리 rep  | `.ad-foot > button.btn.bad` | 삭제 → Delete | 58.5x44 → 78x44 |  |
| 관리 rep +1 | `. > button.btn` | 경고 주기 → Warn | 90.9x44 → 68.7x44 |  |
| 관리 rep +1 | `. > button.btn` | 정지 → Suspend | 58.5x44 → 93.9x44 |  |
| 관리 bug  | `.ad-sub > button.btn.on` | 접수 1 → Received 1 | 71.9x44 → 111x44 |  |
| 관리 bug  | `.ad-sub > button.btn` | 확인 중 0 → Checking 0 | 90x44 → 110.8x44 |  |
| 관리 bug  | `.ad-sub > button.btn` | 작업 중 0 → Working 0 | 90x44 → 103.9x44 |  |
| 관리 bug  | `.ad-sub > button.btn` | 완료 0 → Done 0 | 71.9x44 → 81.5x44 |  |
| 관리 bug  | `.ad-foot > button.btn.on` | 접수 → Received | 58.5x44 → 97.6x44 |  |
| 관리 bug  | `.ad-foot > button.btn` | 확인 중 → Checking | 76.6x44 → 97.4x44 |  |
| 관리 bug  | `.ad-foot > button.btn` | 작업 중 → Working | 76.6x44 → 90.5x44 |  |
| 관리 bug  | `.ad-foot > button.btn` | 완료 → Done | 58.5x44 → 68.1x44 |  |
| 관리 bug  | `.ad-foot > button.btn.bad` | 게시글 삭제 → Delete post | 105.1x44 → 113.9x44 |  |
| 관리 bug  | `. > button.btn.on` | 댓글 등록 → Post comment | 90.9x44 → 136.4x44 |  |
| 관리 user +1 | `.a > button.btn` | 경고 주기 → Warn | 60.9x44 → 37.6x44 |  |
| 관리 user +1 | `.a > button.btn` | 정지 → Suspend | 28.5x44 → 62.6x44 |  |
| 관리 user +1 | `.a > button.btn.bad` | 계정 삭제 → Delete account | 60.9x44 → 108x44 |  |
| 관리 del  | `.ad-sub > button.btn.on` | 전체 → All | 58.5x44 → 50.1x44 |  |
| 관리 del  | `.ad-sub > button.btn` | 게시글 → Posts | 72.8x44 → 70.3x44 |  |
| 관리 del  | `.ad-sub > button.btn` | 댓글 → Comments | 58.5x44 → 109.3x44 |  |
| 관리 stat  | `.ad-sub > button.btn` | 1분 → 1 min | 37.3x44 → 42.7x44 |  |
| 관리 stat  | `.ad-sub > button.btn` | 10분 → 10 min | 45.1x44 → 50.5x44 |  |
| 관리 stat  | `.ad-sub > button.btn` | 30분 → 30 min | 45.1x44 → 50.5x44 |  |
| 관리 stat  | `.ad-sub > button.btn` | 1시간 → 1 h | 48.9x44 → 27.8x44 |  |
| 관리 stat  | `.ad-sub > button.btn` | 12시간 → 12 h | 56.7x44 → 35.6x44 |  |
| 관리 stat  | `.ad-sub > button.btn` | 1일 → 1 day | 37.3x44 → 41.7x44 |  |
| 관리 stat  | `.ad-sub > button.btn.on` | 7일 → 7 days | 37.3x44 → 48.4x44 |  |
| 관리 stat  | `.ad-sub > button.btn` | 30일 → 30 days | 45.1x44 → 55.8x44 |  |
| 관리 stat  | `. > th` | 버튼 → Button | 193.3x43.2 → 130.1x43.2 |  |
| 관리 stat  | `. > th` | 횟수 → Count | 53x43.2 → 65.4x43.2 |  |
| 관리 stat  | `. > th` | 평균 시간 → Average time | 81.3x43.2 → 110.3x43.2 |  |
| 관리 stat  | `. > th` | 실패 → Failures | 53.5x43.2 → 78.1x43.2 |  |

### 모바일 390

| 처음 나오는 화면 | 위치 | 한국어 → 영어 | 크기 | 표시 |
|---|---|---|---|---|
| 첫 화면 +39 | `#src > #njb` | 유저 통계 보기 → Player stats | 103.5x28 → 97.5x28 |  |
| 첫 화면 +48 | `#tabs > button.solo.bd-ng` | 공지사항 → Announcements | 85.1x44 → 145.6x44 |  |
| 첫 화면 +48 | `#tabs > #b-news` | 패치 노트 → Patch Notes | 88.9x44 → 115x44 |  |
| 첫 화면 +48 | `.ng > #m-asc` | 빌드 보기 → Build View | 93.3x44 → 106.2x44 |  |
| 첫 화면 +48 | `.ng > #b-asc` | 전직 → Ascendancy | 55.7x44 → 116.1x44 |  |
| 첫 화면 +48 | `.ng > #b-tree` | 패시브 → Passives | 69.5x44 → 88x44 |  |
| 첫 화면 +48 | `.ng > #b-gem` | 스킬 → Skills | 55.7x44 → 65x44 |  |
| 첫 화면 +48 | `.ng > #b-gear` | 장비 → Gear | 55.7x44 → 61.3x44 |  |
| 첫 화면 +48 | `.ng > #b-dps` | DPS 분석 → DPS Analysis | 88.1x44 → 118.2x44 |  |
| 첫 화면 +48 | `.ng > #b-def` | 생존 분석 → Defence Analysis | 87x44 → 146.8x44 |  |
| 첫 화면 +48 | `.ng > #b-chk` | 최종 분석 → Final Analysis | 87x44 → 123.2x44 |  |
| 첫 화면 +48 | `.ng > #m-gin` | 레벨링 가이드 → Leveling Guide | 118.2x44 → 131.9x44 |  |
| 첫 화면 +48 | `.ng > #b-gin` | 가이드 설명 → About this guide | 100.8x44 → 141.1x44 |  |
| 첫 화면 +48 | `.ng > #b-gasc` | 전직 → Ascendancy | 55.7x44 → 112.1x44 |  |
| 첫 화면 +48 | `.ng > #b-gtree` | 패시브 → Passives | 69.5x44 → 88x44 |  |
| 첫 화면 +48 | `.ng > #b-ggem` | 스킬 → Skills | 55.7x44 → 65x44 |  |
| 첫 화면 +48 | `.ng > #b-ggear` | 장비 → Gear | 55.7x44 → 61.3x44 |  |
| 첫 화면 +48 | `.ng > #b-gq` | 필수 퀘스트 → Must-do Quests | 100.8x44 → 138.4x44 |  |
| 첫 화면 +48 | `.ng > #b-gdps` | DPS 분석 → DPS Analysis | 88.1x44 → 118.2x44 |  |
| 첫 화면 +48 | `.ng > #b-gdef` | 생존 분석 → Defence Analysis | 87x44 → 146.8x44 |  |
| 첫 화면 +48 | `.ng > #b-gchk` | 최종 분석 → Final Analysis | 87x44 → 123.2x44 |  |
| 첫 화면 +48 | `.ng > #b-lvl` | 다음 목표 → Next Goals | 87x44 → 103.7x44 |  |
| 첫 화면 +34 | `.ng > button.tgp` | 커뮤니티 → Community | 90x44 → 112.3x44 |  |
| 첫 화면 +48 | `.ng > button` | 공지사항 → Announcements | 83.3x44 → 141.9x44 |  |
| 첫 화면 +48 | `.ng > button` | 자유게시판 → Free board | 97.1x44 → 103.2x44 |  |
| 첫 화면 +48 | `.ng > button` | 빌드 소개 → Build showcase | 87x44 → 136.6x44 |  |
| 첫 화면 +48 | `.ng > button` | 빌드 Q&A → Build Q&A | 91x44 → 99.3x44 |  |
| 첫 화면 +48 | `.ng > #m-help` | 도움말 → Help | 77.5x44 → 69.5x44 |  |
| 첫 화면 +48 | `.ng > #b-help` | 사용방법 → How to use | 83.3x44 → 105.7x44 |  |
| 첫 화면 +41 | `.ng > button.tgp` | 지원 → Support | 65x44 → 90.3x44 |  |
| 첫 화면 +48 | `.ng > button` | 버그 제보 → Bug reports | 87x44 → 109.3x44 |  |
| 첫 화면 +48 | `.ng > button` | 문의하기 → Contact us | 83.3x44 → 102.1x44 |  |
| 첫 화면 +3 | `.row > button.btn` | 추천 전직 채우기 → Fill recommended | 130.8x38 → 154.2x38 |  |
| 첫 화면 +3 | `.row > button.btn` | 뒤로가기 → Step back | 83.5x38 → 98.1x38 |  |
| 첫 화면 +3 | `. > button` | 1 투사체 근접성 전문화 → 장거리 사격 누적 2점 투 → 1 Projectile Proximity Specialisatio | 354x144 → 354x168.8 | 줄바꿈  |
| 첫 화면 +3 | `.aop > button.on` | 장거리 사격 → Far Shot | 96.5x34 → 84.7x34 |  |
| 첫 화면 +3 | `.aop > button` | 근접 사격 → Point Blank | 83.1x34 → 102.6x34 |  |
| 빌드 tree  | `#nf > button.on` | 전체 24 → All 24 | 69.1x32 → 61.7x32 |  |
| 빌드 tree  | `#nf > button` | 생존 3 → Defence 3 | 60.7x32 → 87.5x32 |  |
| 빌드 tree  | `#nf > button` | 유틸 7 → Utility 7 | 60.7x32 → 72.8x32 |  |
| 빌드 tree  | `.tbar > #mine` | 내 노드만 → My passives only | 87.1x38 → 146.6x38 |  |
| 빌드 tree  | `.thb > button.btn` | 적 제어 13 → Crowd control 13 | 82.9x34 → 132.1x34 |  |
| 빌드 tree  | `.thb > button.btn` | 마나 유지 8 → Mana upkeep 8 | 87x34 → 119.5x34 |  |
| 빌드 tree  | `.thb > button.btn` | 생명력 7 → Life 7 | 71.2x34 → 57.1x34 |  |
| 빌드 tree  | `.thb > button.btn` | 이동 4 → Travel 4 | 58.7x34 → 72.8x34 |  |
| 빌드 tree  | `.thb > button.btn` | 회피 4 → Evasion 4 | 58.7x34 → 83.4x34 |  |
| 빌드 tree  | `.thb > button.btn` | 투사체 유틸 3 → Projectile quality of life 3 | 99.5x34 → 181.5x34 |  |
| 빌드 tree  | `.thb > button.btn` | 플라스크·호신부 3 → Flasks and charms 3 | 126.1x34 → 153x34 |  |
| 빌드 gem  | `.glt > button.btn` | 무기 세트 → Weapon sets | 87.1x38 → 118.4x38 |  |
| 빌드 gem  | `.gqr > button.btn` | 주력 스킬 바꾸기 → Change main skill | 130.8x38 → 150.7x38 |  |
| 빌드 gem  | `#gsub > button` | 추천 → Suggested | 49.2x28.1 → 90.1x28.1 |  |
| 빌드 gem  | `#gsub > button` | 전체 → All | 49.2x28.1 → 41.3x28.1 |  |
| 빌드 gem  | `#gsub > button` | 혈통 → Lineage | 49.2x28.1 → 71.2x28.1 |  |
| 빌드 gem  | `#gws > button` | 원소 관통 → Elemental Penetration | 106.2x34 → 196.2x34 |  |
| 빌드 gem  | `#gws > button` | 원소 병기 II → Elemental Armament II | 121.2x34 → 204.4x34 |  |
| 빌드 gem  | `#gws > button` | 번개 조율 → Lightning Attunement | 106.2x34 → 191.7x34 |  |
| 빌드 gem  | `#gws > button` | 원소 집중 → Elemental Focus | 106.2x34 → 158.9x34 |  |
| 빌드 gem  | `#gws > button` | 무거운 투사체 II → Heavy Projectiles II | 147.1x34 → 178.2x34 |  |
| 빌드 gem +2 | `.grb > button.btn` | 바꾸기 → Swap | 76.7x38 → 62x38 |  |
| 빌드 gear +3 | `.itab > button` | 장비 → Gear | 62.5x38 → 69.6x38 |  |
| 빌드 gear +3 | `.itab > button` | 주얼 → Jewels | 61.5x38 → 83x38 |  |
| 빌드 gear +2 | `.gn-r > button.lk` | 계산 내역 → Breakdown | 77.2x32 → 97.4x32 |  |
| 빌드 gear +3 | `. > button.btn` | 종자 장비 → Squire gear | 89x38 → 111x38 |  |
| 빌드 gear +3 | `.gv-dh > button.btn` | 추천 장비 → Suggested gear | 83.1x38 → 103.1x38 |  |
| 빌드 gear +2 | `.trs > a.btn` | 거래소 → Trade | 64.8x38 → 48.6x38 |  |
| 빌드 gear +3 | `.gv-mw > button.btn.on` | 장비 메뉴 ▾ → Gear menu ▾ | 89.6x38 → 79.7x38 | 줄바꿈  |
| 빌드 gear +5 | `.gv-ln > button.stb` | 룬 넣기 → Add a rune | 50x28 → 88x28 |  |
| 빌드 dps  | `. > #d-boss` | 15티어 맵 보스 → Tier 15 map boss | 198x38 → 223x38 |  |
| 빌드 dps  | `. > #d-part` | 광선 (6.6만) → Beam (66.4K) | 134x38 → 164x38 |  |
| 빌드 dps  | `. > #d-uni` | 핵심 고유만 → Key uniques only | 146x38 → 222x38 |  |
| 빌드 dps +1 | `.dp-b > button` | DPS 기여도 → What raises your DPS | 43.5x38.7 → 54.5x38.7 |  |
| 빌드 dps +1 | `.dp-b > button` | 사용 비용 → Cost to use | 37.9x38.7 → 36x38.7 |  |
| 빌드 dps +1 | `.dp-b > button` | 상시 적용 조건 → What is usually true in fights | 48.4x38.7 → 63.5x38.7 |  |
| 빌드 dps +1 | `.dp-b > button` | 사용 중인 정신력 젬204/212 → Spirit gems in use204/212 | 82.4x38.7 → 62.9x38.7 |  |
| 빌드 dps +3 | `.dp-b > button` | 추가 추천 정신력 젬 → Suggested spirit gems | 59x38.7 → 53.8x38.7 |  |
| 빌드 def +1 | `.dp-b > button` | 저항 → Resistances | 41.5x41 → 65.3x41 | 잘림 |
| 빌드 def +1 | `.dp-b > button` | 방어 → Defence | 41.5x41 → 51.2x41 | 잘림 |
| 빌드 chk  | `.an-w > button.an-r.f` | 추천 에메랄드 끼우기 (옵션 4개) 희귀 및 고유 적  → Suggested Emerald (4 mods) 18% incre | 360x76.1 → 360x96.4 | 줄바꿈  |
| 빌드 chk  | `.an-w > button.an-r.f` | 추천 에메랄드 끼우기 (옵션 3개) 희귀 및 고유 적  → Suggested Emerald (3 mods) 18% incre | 360x76.1 → 360x96.4 | 줄바꿈  |
| 빌드 chk  | `.an-w > button.an-r.f` | 추천 에메랄드 끼우기 (옵션 2개) 희귀 및 고유 적  → Suggested Emerald (2 mods) 18% incre | 360x76.1 → 360x96.4 | 줄바꿈  |
| 장비 메뉴 +1 | `.gv-menu > button` | 장비 수정하기 추천 장비는 새로 만들기로 바꿔요 → Edit item Suggested gear: use Craft  | 236x67.3 → 236x67.3 | 잘림 |
| 주얼  | `.gn-j > button.btn` | 패시브 노드 확인 → View on passive tree | 134.1x38 → 175.7x38 |  |
| 주얼  | `.gv-dh > button.btn.gn-x` | 거래소 → Trade | 69.2x38 → 51.9x38 |  |
| 주얼  | `. > button.btn.on` | 새로 만들기 → Craft new | 105.1x44 → 102.1x44 |  |
| 주얼  | `. > button.btn` | 고유 아이템 → Unique items | 105.1x44 → 126.9x44 |  |
| 주얼  | `. > button.btn` | 보관함에서 넣기 → Add from stash | 133.7x44 → 141.3x44 |  |
| 메뉴 b-gin +7 | `.gy-h > button.btn` | 새 가이드 작성-AI → New guide with AI | 131.9x32 → 147.6x32 |  |
| 메뉴 b-gin +7 | `.gy-h > button.btn` | 가이드 리스트 - [0] → My guides - [0] | 137.8x32 → 123.3x32 |  |
| 메뉴 b-gin +7 | `.gy-h > button.btn` | 가이드 불러오기 → Import guide | 120x32 → 112.5x32 |  |
| 메뉴 b-gdps  | `. > #d-boss` | 레벨 5 지역 보스 → a level 5 area (character level a bo | 207x38 → 270x38 |  |
| 메뉴 b-gdps  | `. > #d-part` | 광선 (10) → Beam (10) | 105x38 → 130x38 |  |
| 메뉴 b-gdps +1 | `.dp-b > button` | 사용 중인 정신력 젬0/0 → Spirit gems in use0/0 | 73.1x38.7 → 55.8x38.7 |  |
| 메뉴 b-gchk  | `.an-w > button.an-r.f` | 빈 소켓에 원소 관통 꽂기 DPS +43% → Socket Elemental Penetration in the  | 360x58 → 360x58 | 줄바꿈  |
| 메뉴 b-gchk  | `.an-w > button.an-r.f` | 빈 소켓에 카오스 조율 꽂기 DPS +29% → Socket Chaos Attunement in the empty | 360x58 → 360x58 | 줄바꿈  |
| 메뉴 b-gchk  | `.an-w > button.an-r.f` | 빈 소켓에 원소 병기 II 꽂기 DPS +25% → Socket Elemental Armament II in the  | 360x58 → 360x58 | 줄바꿈  |
| 거래소 설정  | `.row > #tsx` | 완료 → Done | 58.5x44 → 68.4x44 |  |
| 거래소 설정  | `.row > #tsr` | 처음 설정으로 → Reset to defaults | 119.4x44 → 154.2x44 |  |
| 초기화 창  | `.row > #rzs` | 저장함에 넣고 초기화 → Save it, then reset | 166x44 → 162.1x44 |  |
| 초기화 창  | `.row > #rzx` | 취소 → Cancel | 58.5x44 → 79.7x44 |  |
| PoB 불러오기 창  | `.row > #dlgo` | 불러오기 → Import | 87.1x44 → 81.9x44 |  |
| PoB 불러오기 창  | `.row > #dlgx` | 취소 → Cancel | 58.5x44 → 79.7x44 |  |
| PoB 불러오기 창  | `.row > #acg` | 캐릭터 보기 → View characters | 105.1x44 → 147.5x44 |  |
| PoB 저장 창  | `.row > #svs` | 지금 빌드 저장 → Save this build | 123.2x44 → 138.8x44 |  |
| PoB 저장 창  | `.row > #svo` | 전체를 파일로 내보내기 → Export all to a file | 180.3x44 → 158.1x44 |  |
| PoB 저장 창  | `.row > #svi` | 파일에서 불러오기 → Import from a file | 148x44 → 159.1x44 |  |
| PoB 저장 창  | `.row > #svx` | 닫기 → Close | 58.5x44 → 70.5x44 |  |
| 빌드 파일 창  | `.row > #gmgo` | 파일 받기 → Download file | 90.9x44 → 132.1x44 |  |
| 빌드 파일 창  | `.row > #gmx` | 닫기 → Close | 58.5x44 → 70.5x44 |  |
| 창 jcd  | `.row > #jcx` | 취소 → Cancel | 58.5x44 → 79.7x44 |  |
| 창 gld  | `.row > #glx` | 닫기 → Close | 58.5x44 → 70.5x44 |  |
| 창 gyd  | `.row > #gyo` | 가이드 불러오기 → Import guide | 133.7x44 → 126.7x44 |  |
| 창 gyd  | `.row > #gydx` | 취소 → Cancel | 58.5x44 → 79.7x44 |  |
| 로그인 창 +10 | `.au-h > button.btn` | ✕ → ✕ | 46x44 → 43.4x44 |  |
| 로그인 창  | `#aud > button.lk` | 가입하기 → Sign up | 72x32 → 69.4x32 |  |
| 비로그인 free +13 | `.ng > button.tgp.cur` | 커뮤니티 → Community | 90x44 → 112.3x44 |  |
| 비로그인 free +9 | `.r > button.btn.on` | 글쓰기 → Write | 72.8x44 → 70.6x44 |  |
| 비로그인 free +9 | `.bd-sr > select` | 제목 → Title | 85x36 → 100x36 |  |
| 비로그인 build +1 | `.bd-flt > button.btn` | 전직 선택 → Choose ascendancy | 90.9x36 → 174.9x36 |  |
| 비로그인 qna +1 | `.bd-flt > button.btn.on` | 전체 → All | 58.5x36 → 50.1x36 |  |
| 비로그인 qna +1 | `.bd-flt > button.btn` | 답변 대기 → Waiting | 90.9x36 → 85.5x36 |  |
| 비로그인 qna +1 | `.bd-flt > button.btn` | 답변 완료 → Answered | 90.9x36 → 103.6x36 |  |
| 비로그인 qna +1 | `.c-st > i.bd-st.checking` | 답변 대기 → Waiting | 55.7x20.6 → 50.4x20.6 |  |
| 비로그인 bug +6 | `.ng > button.tgp.cur` | 지원 → Support | 65x44 → 90.3x44 |  |
| 비로그인 bug +2 | `.r > button.btn.on` | 제보하기 → Report | 87.1x44 → 80.3x44 |  |
| 비로그인 bug +1 | `. > i.bd-st.received` | 접수 → Received | 41.2x22.1 → 71.1x22.1 |  |
| 목록 build_notice +13 | `.usr-card > #aum` | 내정보! → My account! | 80x30 → 97.7x30 |  |
| 목록 build_notice +18 | `.usr-card > #auo` | 로그아웃 → Log out | 80x30 → 97.7x30 |  |
| 목록 build_notice +1 | `.n > i.bd-badge` | 고정 → Pinned | 16.8x39.1 → 25.7x39.1 |  |
| 목록 msg  | `.r > button.btn.on` | 문의 쓰기 → New inquiry | 90.9x44 → 119.3x44 |  |
| 글쓰기 free +4 | `.bd-row > button.btn` | 취소 → Cancel | 58.5x44 → 79.7x44 |  |
| 글쓰기 free +4 | `.bd-row > button.btn.on` | 등록 → Post | 58.5x44 → 62.8x44 |  |
| 글 보기 free +4 | `.bd-nav > button.btn` | ‹ 이전글 → ‹ Older | 83x44 → 80.6x44 |  |
| 글 보기 free +5 | `.bd-nav > button.btn` | 목록 → List | 58.5x44 → 56.1x44 |  |
| 글 보기 free +4 | `.bd-nav > button.btn` | 다음글 › → Newer › | 83x44 → 88.1x44 |  |
| 글 보기 free +3 | `.r > button.btn` | 삭제 → Delete | 58.5x44 → 78x44 |  |
| 글 보기 free +3 | `.r > button` | 답글 → Reply | 23.2x23.4 → 32.7x23.4 |  |
| 글 보기 free +2 | `.r > button` | 신고 → Report | 23.2x23.4 → 39.5x23.4 |  |
| 글 보기 free +1 | `. > i.bd-badge` | 작성자 → Author | 43.4x18 → 47.6x18 |  |
| 글 보기 free +2 | `.r > button` | 삭제 → Delete | 23.2x23.4 → 38.2x23.4 |  |
| 글 보기 free +3 | `.bd-cf > button.btn.on` | 댓글 등록 → Post comment | 110x44 → 136.4x44 |  |
| 글 보기 build +1 | `.bt > button.btn.on` | 이 빌드 열기 → Open this build | 110x44 → 142.4x44 |  |
| 글 보기 qna +2 | `.usr-card > #aum` | 내정보 → My account! | 80x30 → 97.7x30 |  |
| 글 보기 qna  | `.tt > i.bd-st.checking` | 답변 대기 → Waiting | 67.5x22.1 → 61.7x22.1 |  |
| 글 보기 qna +1 | `.r > button.btn` | 신고 → Report | 58.5x44 → 79.7x44 |  |
| 글 보기 qna  | `.bd-cf > button.btn.on` | 답변 등록 → Post answer | 110x44 → 120.9x44 |  |
| 글 보기 bug  | `.tt > i.bd-st.received` | 접수 → Received | 41.2x22.1 → 71.1x22.1 |  |
| 내정보 +2 | `.bd-tabs > button` | 새 소식 → What’s new2 | 74.6x42.8 → 113.5x67.6 | 줄바꿈  |
| 내정보 +2 | `.bd-tabs > button` | 내 글 → My posts | 60.3x42.8 → 77.9x67.6 | 줄바꿈  |
| 내정보 +2 | `.bd-tabs > button` | 내 댓글 → My comments | 74.6x42.8 → 106.6x67.6 | 줄바꿈  |
| 내정보 +2 | `.bd-foot > button.btn` | 문의하기 → Contact us | 87.1x44 → 108x44 |  |
| 내정보 +2 | `.bd-foot > button.btn.q` | 탈퇴 → Delete account | 58.5x44 → 140.1x44 |  |
| 내정보 posts  | `.bd-list > button.btn` | 더 보기 → Show more | 76.6x44 → 112.4x44 |  |
| 운영자 상단 +1 | `.usr-card > #aum` | 내정보 ! → My account ! | 44.9x30 → 68.2x30 |  |
| 운영자 상단 +1 | `.usr-card > #auad` | 서버 관리 → Admin | 57.8x30 → 43x30 |  |
| 관리 msg +5 | `.bd-tabs > button` | 문의 → Inquiries | 42x92.4 → 48.2x142 | 줄바꿈  |
| 관리 msg +5 | `.bd-tabs > button` | 신고2 → Report2 | 52.9x92.4 → 48.8x142 | 줄바꿈  |
| 관리 msg +5 | `.bd-tabs > button` | 버그 → Bugs | 42x92.4 → 38.5x142 | 줄바꿈  |
| 관리 msg +5 | `.bd-tabs > button` | 회원 → Member | 42x92.4 → 45.6x142 | 줄바꿈  |
| 관리 msg +5 | `.bd-tabs > button` | 삭제 게시글 → Deleted posts | 65x92.4 → 57.3x142 | 줄바꿈  |
| 관리 msg +5 | `.bd-tabs > button` | 통계 → Statistics | 42x92.4 → 47.5x142 | 줄바꿈  |
| 관리 msg  | `.ad-sub > button.btn.on` | 미확인 0 → New 0 | 86.2x44 → 76.9x44 |  |
| 관리 msg  | `.ad-sub > button.btn` | 답변 대기 1 → Waiting 1 | 104.3x44 → 98.9x44 |  |
| 관리 msg  | `.ad-sub > button.btn` | 답변 완료 0 → Answered 0 | 104.3x44 → 117x44 |  |
| 관리 rep  | `.ad-sub > button.btn.on` | 게시글 2 → Posts 2 | 86.2x44 → 84.2x44 |  |
| 관리 rep  | `.ad-sub > button.btn` | 댓글 0 → Comments 0 | 71.9x44 → 122.7x44 |  |
| 관리 rep  | `.ad-foot > button.btn` | 문제 없음 → No problem | 30x117.2 → 30x241.2 | 줄바꿈  |
| 관리 rep  | `.ad-foot > button.btn.bad` | 삭제 → Delete | 30x67.6 → 30x166.8 | 줄바꿈  |
| 관리 rep +1 | `. > button.btn` | 정지 → Suspend | 44.3x67.6 → 39.6x191.6 | 줄바꿈  |
| 관리 bug  | `.ad-sub > button.btn.on` | 접수 1 → Received 1 | 71.9x44 → 111x44 |  |
| 관리 bug  | `.ad-sub > button.btn` | 확인 중 0 → Checking 0 | 90x44 → 110.8x44 |  |
| 관리 bug  | `.ad-sub > button.btn` | 작업 중 0 → Working 0 | 90x44 → 103.9x44 |  |
| 관리 bug  | `.ad-sub > button.btn` | 완료 0 → Done 0 | 71.9x44 → 81.5x44 |  |
| 관리 bug  | `.ad-foot > button.btn.on` | 접수 → Received | 30x67.6 → 30x216.4 | 줄바꿈  |
| 관리 bug  | `.ad-foot > button.btn` | 확인 중 → Checking | 30x92.4 → 30x216.4 | 줄바꿈  |
| 관리 bug  | `.ad-foot > button.btn` | 작업 중 → Working | 30x92.4 → 30x191.6 | 줄바꿈  |
| 관리 bug  | `.ad-foot > button.btn` | 완료 → Done | 30x67.6 → 30x117.2 | 줄바꿈  |
| 관리 bug  | `.ad-foot > button.btn.bad` | 게시글 삭제 → Delete post | 30x142 → 30x266 | 줄바꿈  |
| 관리 bug  | `. > button.btn.on` | 댓글 등록 → Post comment | 44.3x117.2 → 44.2x266 | 줄바꿈  |
| 관리 user +1 | `.a > button.btn` | 경고 주기 → Warn | 60.9x44 → 37.6x44 |  |
| 관리 user +1 | `.a > button.btn` | 정지 → Suspend | 28.5x44 → 62.6x44 |  |
| 관리 user +1 | `.a > button.btn.bad` | 계정 삭제 → Delete account | 60.9x44 → 108x44 |  |
| 관리 del  | `.ad-sub > button.btn.on` | 전체 → All | 58.5x44 → 50.1x44 |  |
| 관리 del  | `.ad-sub > button.btn` | 게시글 → Posts | 72.8x44 → 70.3x44 |  |
| 관리 del  | `.ad-sub > button.btn` | 댓글 → Comments | 58.5x44 → 109.3x44 |  |
| 관리 stat  | `.ad-sub > button.btn` | 1분 → 1 min | 37.3x44 → 42.7x44 |  |
| 관리 stat  | `.ad-sub > button.btn` | 10분 → 10 min | 45.1x44 → 50.5x44 |  |
| 관리 stat  | `.ad-sub > button.btn` | 30분 → 30 min | 45.1x44 → 50.5x44 |  |
| 관리 stat  | `.ad-sub > button.btn` | 1시간 → 1 h | 48.9x44 → 27.8x44 |  |
| 관리 stat  | `.ad-sub > button.btn` | 12시간 → 12 h | 56.7x44 → 35.6x44 |  |
| 관리 stat  | `.ad-sub > button.btn` | 1일 → 1 day | 37.3x44 → 41.7x44 |  |
| 관리 stat  | `.ad-sub > button.btn.on` | 7일 → 7 days | 37.3x44 → 48.4x44 |  |
| 관리 stat  | `.ad-sub > button.btn` | 30일 → 30 days | 45.1x44 → 55.8x44 |  |
| 관리 stat  | `. > th` | 버튼 → Button | 198.1x39.2 → 175.2x39.2 |  |
| 관리 stat  | `. > th` | 평균 시간 → Average time | 85.4x39.2 → 94.3x39.2 |  |
| 관리 stat  | `. > th` | 실패 → Failures | 49.1x39.2 → 62.1x39.2 |  |
| 관리 stat  | `. > th` | 어디서 → 어디로 → From → to | 170.4x39.2 → 254.1x39.2 |  |
| 관리 stat  | `. > th` | 횟수 → Count | 37.5x39.2 → 49.9x39.2 |  |
