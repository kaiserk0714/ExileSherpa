# engine rebuild (2027-01-01)

## 원칙
- 메카닉(기제) 자료(`dist/mechanics/mechanics-data.js`)가 1순위. 없으면 엔진이 시작하지 않음
- 판정마다 근거(파일·id·칸)를 남김. 자료에 없는 부분만 "자체 규칙"으로 표시
- 자세한 규칙: `cowork/rule.md`

## 엔진 파일 (`src/engine/`, 불러오는 순서는 `files.txt` 하나로 정함)
- `weapons.js`: 무기 규칙 (엔진에서 떼어 냄. 메카닉 내보내기도 같이 씀)
- `mech.js`: 메카닉 자료 연결. 파일 23종을 공통 키로 양방향 연결
  - 태그, 툴팁(유형·설명·옵션 줄), 보조젬 판정(붙는 조건·제외 조건·같은 유형 중복), 메타 젬 규칙, 부여 관계(노드·장비 → 스킬), 빈칸 목록
- `engine.js`: `makeEngine(D, ASC, SPI, M)`. M(메카닉) 필수. `addGranted(D, M)`도 메카닉 자료로 부여 스킬을 만듦
- `import.js`: PoB 불러오기. 반려수 메타 묶음(종자 소환)을 한 묶음으로 읽음(M.comp), 같은 스킬 묶음 중복 정리
- `companion.js`: 반려수(종자) 계산. 규칙은 메카닉 툴팁에서 읽음
- `sim-core.js`, `gear-plan.js`: 시뮬레이션 계산 (tools/sim에서 옮김)
- `load.js`: node 도구용 엔진·메카닉 자료 불러오기
- 나머지(calc, sets, resist, roles, advise, spirit, export, def)는 그대로

## 연결 바꾼 곳
- 사이트: `index.html`이 메카닉 묶음 → weapons → mech → 엔진 순서로 읽음. `app/core/base.js`에서 `MECH = makeMech(...)`
- 빌드: `build.sh`가 메카닉 내보내기를 made.js보다 먼저 실행. 엔진 뷰어도 만듦
- 기제 뷰어 시뮬레이션 버튼: 엔진 파일만 부름 (뷰어 옆 계산 사본 삭제)
- 시뮬레이션 도구(level-run, batch-check, map-sim): `engine/load.js`로 엔진을 부름. `tools/sim/squire.js` 삭제

## 메카닉 자료 빈칸 채우기
- `tools/pob/gem-tags.py` → `src/data/pob-mods/gem-tags.json` (PoB(PoE2) Gems.lua·Skills/*.lua, 커밋 고정 링크)
- catalog에 `pob_gem`(태그·젬 계열·스킬 유형·근거 링크) 1,181개 항목 추가
- granted-skills에 빠진 전직 부여 스킬 63개 연결 (갈래 노드·아이템 경유 포함)
- 남은 빈칸: PoB에도 없는 항목 10개, 유형 칸 없는 보조젬 3개(자체 규칙), 메타 젬 칸 수(고정 자료 없음)

## 엔진 뷰어 (`dist/engine-viewer/`, 원본 `src/tools/engine-viewer/viewer.html`)
- 탭: 메카닉 자료, 항목 판정(근거 포함), 빌드 생성, 빈칸 목록

## 엔진테스트
- 도구: `src/tools/engine-test/run.js` (사이트를 브라우저로 열어 같은 엔진으로 생성, 가이드 코드 포함)
- 결과: `src/data/engine-test/results.jsonl`, `src/data/engine-test/엔진테스트.xlsx`
- 1,026회(전직 27개 × 38회), 실패 0, 가이드 코드 전부 있음

## 남은 일
- 종자 PoB 불러오기: 캐릭터 주력이 아직 밤의 칼날. 사이트 종자 DPS·화면(app/skill/squire.js)을 엔진 companion 계산과 합치기
- 엔진 빌드 생성이 종자(부여 스킬)를 스킬 목록에 자동으로 넣지 않음 (나이트 38회 중 종자 계산 20회)
- 희귀 장비 옵션 한글 칸 비어 있음 (엔진테스트 기록)
- 아직 커밋·배포 안 함
