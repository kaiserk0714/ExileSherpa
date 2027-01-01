# rule

## 최우선 규칙 (2027-01-01 결정)
- 메카닉(기제) 자료(`poe2ExileSherpaBuilder/dist/mechanics/`) 참조가 무조건 1순위
- 엔진, 시뮬레이션, 뷰어는 메카닉 자료를 먼저 읽고 그 자료를 기준으로 판단함
- 메카닉 자료가 없거나 안 읽히면 엔진이 멈춤 (자료 없이 돌아가는 길을 두지 않음)
- 판정마다 근거가 된 파일과 항목을 같이 남김
- 자료에 정말 없는 부분만 자체 규칙으로 채우고 "자체 규칙"이라고 표시함
- 지시에 없는 비교, 판단, 외부 사이트 참조를 하지 않음
- 메카닉 자료에 원하는 답이 없으면 외부 답을 베끼지 않고, 메카닉 자료의 태그·유형·설명을 묶어서 직접 만듦

## 메카닉 자료 파일
- 스킬·태그·설명: catalog, tag-links, term-candidates, tooltip-lines, granted-skills
- 패시브·전직 노드: passive-nodes
- 장비·옵션·조건: affix-sources, equipment-sources, gear-effects, condition-usage
- 몬스터: monster-bases, monster-levels, monster-modifiers, monster-details, monster-mod-pool, monster-rules, pob-spectres, pinnacle-bosses
- 맵·환경: world-areas, waystone-mods, atlas-passives, 성소(tools/mechanics/shrines.json)
- 구조: schema.json, manifest.json, mechanics-data-skill.js·-gear.js·-monster.js(묶음 3개)

## 엔진 리팩토링 계획 (2027-01-01)
1. 메카닉 자료 연결 모듈을 엔진 맨 앞에 둠 (engine/mech.js)
   - dist/mechanics 파일 전부를 읽고 공통 키로 서로 양방향 연결
   - 공통 키: catalog id ↔ tag-links from·tooltip-lines entity_id, tag-links to ↔ term-candidates id, catalog ascendancy_sources·source_node_ids ↔ passive-nodes 노드 번호, catalog·granted-skills source_item_ids ↔ equipment-sources id, gear-effects·affix-sources 옵션 ↔ condition-usage 조건
   - 엔진은 시작할 때 이 모듈부터 부름. 자료가 없거나 안 읽히면 멈춤
2. 엔진의 모든 판정을 메카닉 자료 기준으로 바꿈
   - 스킬 분류와 태그, 보조젬 판정(붙는 조건, 제외 조건, 유형, 속성), 메타 젬(종자 소환 칸 수와 규칙), 부여 스킬, 패시브·전직 노드, 장비 옵션과 조건
   - 보조젬은 같은 "유형"끼리 한 스킬에 같이 못 꽂음 (tooltip-lines의 유형 칸)
   - 판정마다 근거 파일과 항목을 남김. 자료에 없는 부분만 자체 규칙, "자체 규칙" 표시
3. 시뮬레이션을 엔진으로 이식함
   - sim-core, gear-plan, 종자 계산, level-run을 엔진 안으로 옮기고 tools/sim의 자체 규칙은 지움
   - 전투 상황(몬스터, 지역, 경로석, 성소, 아틀라스, 피나클)도 메카닉 자료 값으로 계산 (checkRule.md의 시뮬레이션 기준을 따름)
4. 기제 뷰어의 시뮬레이션 버튼을 엔진에 종속시킴
   - 뷰어는 엔진 함수만 부름. 뷰어 안의 따로 있는 계산은 없앰
5. 엔진 뷰어를 만듦
   - 엔진이 메카닉 자료를 어떻게 참조했는지 보여 줌: 연결표, 판정마다 근거 파일과 항목, 시뮬레이션 결과
6. 메카닉 자료의 빈칸 목록을 뽑음
   - 연결이 끊긴 곳을 목록으로 남김 (예: 근접 태그가 빠진 연막·그림자 추출, 태그 없는 보조젬 112개, granted-skills에 빠진 종자 소환)
7. 확인
   - 종자 PoB를 불러와 PoB와 한 칸씩 대조하고 화면을 찍어 보여 줌
   - 기존 점검(build.sh, lint, 데스크 화면, 전체 24개 항목)을 다시 돌림
- 사이트가 무거워지는 문제는 나중에 최적화할 때 다룸
- 배포와 커밋은 다 끝난 뒤 따로 물어봄
