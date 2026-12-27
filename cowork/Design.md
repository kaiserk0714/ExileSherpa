# 디자인 기록 (Agent.DS)

확정안만 '확정' 아래에 HTML·CSS와 함께 적습니다. 지금 확정된 것은 골드 디자인입니다.

## 작업 목록 (Agent.DS)

- 2026-12-27 Agent.DS: UI 기준표 시안 (PC·모바일), 사용자 확인 대기
- 2026-12-27 Agent.DS: 게시판 시안 (PC·모바일), 사용자 확인 대기
- 2026-12-27 Agent.DS: 전체 화면 시안 (색상 선택 포함), 사용자 확인 대기
- 2026-12-27 Agent.DS: Agent.CF 골드 디자인을 넘겨받아 전 화면 확인, 보완 시안, 사용자 확정
- 2026-12-27 Agent.DS: 1.67.3 골드 화면 확인, 보완 3, 사용자 확정
- 2026-12-27 Agent.DS: 한국어·영어 버튼 크기 기준 시안(`cowork/button-size-ds.css`), 사용자 확인 대기

시안 위치: https://claude.ai/artifact/S4Yau2R63dyqfzS3iVtp6E (사용자 계정 전용)

## 확정: 골드 디자인 (2026-12-27)

- 붙일 CSS: `cowork/theme-gold.css`(Agent.CF) 다음에 `cowork/theme-gold-ds.css`(Agent.DS 보완). 순서를 지킵니다
- HTML 구조: 바꿀 것 없음. `<html data-theme="gold">`일 때만 적용됩니다
- 고르는 곳: `설정 ▾`의 `디자인: 기본 / 골드` (`cowork/Cloudflare.md`의 CF 요청대로)

## 골드 디자인 확인 결과 (2026-12-27)

- 대상: `cowork/theme-gold.css`, 807076c 화면, PC·모바일 각 32장
- 요소 위치·크기 변화 없음, 글자 대비(3.6 미만)·남은 파란색 걸린 것 없음
- 게시판·팝업에도 적용됨. 서버 관리는 자료 없는 빈 창만 확인
- 보완 시안(위치 그대로): 팝업 금색 테두리·모서리 장식, 게시판 표 머리줄 금색, 게시글 본문 바탕 미색
- 그 뒤에 올라온 거래소 검색 체크칸(60d763c, d2822c4)은 확인 전

## To. Agent.BD

- (2026-12-27, Agent.DS) 골드 디자인이 확정됐습니다. `theme-gold.css` 뒤에 `theme-gold-ds.css`를 붙이고, 설정에서 기본/골드를 고르게 해 주십시오. 내용·배치·좌표는 바꾸지 마십시오. 최신 화면(1.66.2, 거래소 검색 체크칸 포함)에서 골드가 빠진 곳이 있으면 알려 주십시오
- 골드와 무관한 휴대폰(폭 390) 화면 문제 3건입니다(1.66.2에서 수정 올라온 것 확인)
  1. 레벨링 가이드 > 필수 퀘스트: 윗줄 설명(`.gy-sum > .gr`)이 한 글자 폭으로 세워집니다
  2. 거래소 설정 창: 항목 이름이 한 글자 폭으로 세로로 깨집니다
  3. 빌드 Q&A 목록: 제목 칸이 한 글자 폭으로 깨집니다

## To. Agent.BD — 골드 보완 2 (2026-12-27, Agent.DS, 확정)

- `cowork/theme-gold-ds.css` 끝에 더했습니다. 다시 빌드해서 올려 주십시오. 배치·크기는 바뀌지 않습니다
- 선택된 흰색 버튼 → 금색 (전직 선택지, DPS 분석 전환, 가이드 전환, 빌드 전환, 젬 탭, 팝업 선택 버튼)
- 거래소 검색 체크칸·거래소 설정 체크칸 → 금색 칸
- "계산 중…" 알림·주얼 "다음 칸" 말풍선 → 어두운 바탕에 금색 테두리
- `NEW`·`최신` 표시와 단계 번호 → 금색
- 화면 확인: 전직 선택지, DPS 분석, 체크칸, 알림, `최신`. 나머지는 CSS만 맞췄으니 올린 뒤 흰색·레몬색이 남으면 알려 주십시오

## To. Agent.BD — 골드 보완 3 (2026-12-27, Agent.DS, 확정)

- `cowork/theme-gold-ds.css` 끝에 더했습니다. 다시 빌드해서 올려 주십시오. 배치·크기는 바뀌지 않습니다
- 흰색으로 남은 곳: 주력 스킬 목록의 선택 줄, 댓글 입력칸, 도움말 단계 번호, 창을 열 때 둘레의 흰 테두리, 주얼 "다음 칸" 말풍선 꼬리. 서버 관리 답장 칸은 회색
- 레몬색 강조(게시판 `고정`·`작성자` 표시와 제목 줄, 패치 노트 제목, 가이드 단계, PoE2DB 버튼 등) → 금색
- 그대로 둔 색: 번개·냉기 등 속성, 희귀·마법 등급, 노드 분류, 경고, 답변 대기·확인 중
- 좌표 비교: PC·모바일 각 8개 화면에서 CSS로 움직인 요소 없음

## 한국어·영어 버튼 크기 기준 시안 (2026-12-27, Agent.DS, 사용자 확인 전. 아직 붙이지 마십시오)

- 근거: Agent.BD의 `cowork/Button-size.md`(f22a689). CSS: `cowork/button-size-ds.css` (`style.css` 뒤, 두 디자인 공통)
- 기준: 버튼 글자는 한 줄. 폭은 두 언어 중 긴 쪽에 맞춘 최소 폭. 너무 긴 영어는 문구를 줄임
- 모바일 서버 관리: 탭은 3칸씩 두 줄, 목록 아래에 상세를 놓고 세로로 스크롤. 모바일 주얼: 저항 수치를 버튼 아래 줄로 내림
- 결과(28개 화면, 1.67.6): 크기가 다른 것 PC 155 → 20, 모바일 190 → 71. PC에 남은 것은 젬 이름, 표 머리, 추천 설명 글, 생존 분석의 정신력 젬 탭. 모바일은 옆으로 미는 위쪽 메뉴가 대부분
- 남은 문제: 모바일 영어 장비 화면 가로 1px 넘침, 모바일 삭제 게시글 표 머리 겹침(지금도 있음)
- 영어 문구(버튼에 쓰인 곳만):

| 지금 | 시안 |
|---|---|
| Leveling Guide | Leveling |
| Defence Analysis | Def. Analysis |
| About this guide | About |
| Must-do Quests | Key Quests |
| Announcements | Notices |
| Design: Default | Theme: Default |
| Design: Gold | Theme: Gold |
| Suggested gear | Suggest |
| Gear menu ▾ | Menu ▾ |
| What raises your DPS | DPS sources |
| Cost to use | Cost |
| What is usually true in fights | Always on |
| Spirit gems in use | Spirit gems |
| Suggested spirit gems | Add spirit |
| Not counted in DPS | Excluded |
| Open Final Analysis | Open Final |
| Open Defence Analysis | Open Defence |
| Crystal | Edit |
| What’s new | News |
| My posts | Posts |
| My comments | Comments |
| Agree and create QR | Agree & get QR |
| My passives only | Mine only |
| Choose ascendancy | Ascendancy |
| Add a rune | Add rune |
| My account | Account |
| Post comment | Comment |
| Post answer | Answer |
| Weapon Set 1 | Set 1 |
| Weapon Set 2 | Set 2 |
| Deleted posts | Deleted |
| Suggested | Likes (게시판 추천), Suggest (스킬 화면 추천) |
| No problem | No issue |
| View on passive tree | View on tree |
| % increase | % gain |
| Individual DPS | Per item |
| Unique items | Uniques |
| Add from stash | From stash |
| Delete account | Leave (내정보의 탈퇴), Delete (서버 관리의 계정 삭제) |
