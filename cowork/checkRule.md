# checkRule

## 패치 번호
- 패치 노트는 `bash tools/ship.sh --next`로 나온 번호로 쓰고, `bash tools/ship.sh "한글" "English"`로 올림
- 버전 번호와 LastPatchNumber 파일 이름은 ship.sh가 바꿈. 직접 바꾸지 않아도 됨

## 해상도
- FHD(1920x1080) 베이스로 개발함
- FHD 이하 해상도와 모바일은 아직 신경 쓰지 않음

## 거래소 검색
- 아이템 검색과 거래소 연결 코드(app/gear/trade-link.js 등)는 아무도 건드리지 않음 (사용자 허락 없이 수정 금지)

## PoB 옵션 해석 자료 (진행 중, 2026-12-29)
- 목적: 패시브 추천이 단순 수치 비교라 유틸·기제 노드를 딜 노드로 바꾸라고 하는 문제를 고치기 위함. 노드 옵션을 '수치 + 조건'으로 정확히 읽어야 함
- 방법 A로 결정: PoB의 옵션 해석기(Modules/ModParser.lua, 약 7,700줄)를 JS로 옮기지 않고, 작업 환경에서 PoB Lua를 그대로 돌려 해석 결과만 JSON 자료로 만들어 사이트에 넣음
- 순서: 1) 패시브 노드 문장 → 2) 장비 옵션 → 3) 고유 아이템
- 실행 방법: PoB 원본은 건드리지 않고 복사본에서 LuaJIT로 실행. PoB 전용 문법(+= 등)만 복사본에서 일반 문법으로 바꿔 돌림
- PoB가 업데이트되면 다시 돌려서 자료 파일만 새로 만듦
- 1단계 완료(2026-12-29): 패시브 노드 → data/pob-mods/tree.json (6,623줄 중 PoB가 해석한 5,750줄. 나머지 873줄은 PoB 해석기도 지원하지 않는 문장). 다시 만들기: bash poe2ExileSherpaBuilder/src/tools/pob/run.sh <PoB 저장소 경로>
- 2단계 일부(2026-12-29): 노드가 쓰는 조건 목록 → data/pob-mods/conds.json (조건 174개, 조건을 쓰는 노드 739개). 조건 종류: config(PoB 설정 탭에서 켜는 전투 상황) 99, calc(PoB 계산이 정함) 23, gear(장비 상태) 13, skill(스킬 종류) 6, charge(충전) 3, other(아직 분류 못 함) 30
- 2단계 일부(2026-12-29): PoB 설정 탭 항목 546개와 각 항목이 켜는 조건·기본값 → data/pob-mods/config.json. 노드가 쓰는 설정 조건 99개 중 95개가 설정 항목과 연결됨. PoB 기본값은 대부분 꺼짐이라 PoB도 이 노드들을 켜기 전에는 효과 0으로 계산함
- 다음 단계(아직 안 함): 조건을 주는 노드와 조건을 쓰는 노드 연결 → 조건 켜고 끄며 계산 → 자원 조건(마나·정신력·능력치·저항) 확인

## 빌드 조건 판단 순서 (2026-12-29 결정)
- 패시브만 보지 않고 1차 스킬젬 → 2차 보조젬 → 3차 착용 장비 → 4차 장비 옵션 → 5차 장비 고유 스킬 → 6차 전직 노드 → 7차 패시브 노드 → 8차 몬스터 순서로 자료를 만들고 판단함
- 1~7차로 빌드가 만드는·쓰는 조건을 정하고, 8차에서 고른 몬스터에게 실제로 통하는지 거름
- 스킬젬 중에는 주력 스킬을 돕는 것(버프, 강화, 추가 발동, 적 약화)이 있으므로 돕는 스킬이 쓰는 조건까지 판단에 넣음
- 1차 완료(2026-12-30): 스킬젬·장비 스킬·전직 스킬 550개 → data/pob-mods/skill-fx.json. 스킬마다 만드는 조건(m), 피해 속성으로 걸 수도 있는 조건(p), 쓰는 조건(u), 돕는 역할(h), 게임 문구, 키워드(kw). 다시 만들기: python3 src/tools/pob/skill-fx.py <PoB 저장소> 후 keywords.py
- 게임 키워드(밑줄 단어) 197개 → data/pob-mods/keywords.json. PoB KeywordPopups의 게임 정의와 한글 이름. 목록은 src/tools/pob/keywords.txt에서 고침
- 2차 완료(2026-12-30): 보조젬 659개 → data/pob-mods/support-fx.json. 끼울 수 있는 스킬(to, PoB 후위식을 +·|로 바꾼 것), 빼는 스킬(not), 만드는 조건(m), 쓰는 조건(u), 막는 조건(n), 게임 문구, 키워드. 보조젬 효과는 끼운 스킬에만 적용됨. 이미 건 상태를 키우는 문구(강도·지속시간)와 '~할 때' 발동은 '씀'으로 봄. 다시 만들기: python3 src/tools/pob/support-fx.py (skill-fx.py 다음, keywords.py 전)
- 조건 판별 규칙은 src/tools/pob/condtext.py 하나를 스킬·보조젬이 같이 씀. PoB Lua 표 순서가 매번 달라서 결과가 흔들리던 것을 고정함(같은 이름 PoB 스킬은 숨김이 아닌 본체를 먼저)
- 조건 연결(2026-12-30): dist/mechanics/condition-usage.jsonl의 조건 174개 중 48개에 provider_ids(만듦·걸 수도 있음·소모로 생김)를 붙임. 대응표는 export.js의 COND_KEYS. 남은 126개는 이동·포위·생명력 상태·장비 착용처럼 스킬이 아니라 장비·패시브·전투 상황이 정하는 조건
- 기제 데이터와 합침(2026-12-30): export.js가 위 파일들을 읽어 dist/mechanics/catalog.jsonl에 skill_effects(532개)를, term-candidates.jsonl에 keyword 정의(55/59개)를 붙임. catalog에 없는 전직 스킬 18개는 manifest.json의 skill_effect_policy.unmatched_skill_names에 있음
