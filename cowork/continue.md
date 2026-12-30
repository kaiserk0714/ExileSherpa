# 이어서 할 일 (2026-12-31)

## 목표
1.74.8의 '재배치 추천'이 유틸·조건부 노드를 빼던 임시 처리를 고친다. 스킬젬, 보조젬, 정신력 젬, 전직 스킬, 패시브, 장비, 주얼, 룬·영혼 핵, 호신부, 장비 부여 스킬을 모두 보고 조건을 판단하고, 장비 자동 세팅도 DPS만이 아니라 기제 발동까지 보게 한다. 이를 위해 맵 한 판·액트·피나클 시뮬레이션을 만든다. 정한 기준은 `cowork/checkRule.md`의 '시뮬레이션 기준'.

## 끝난 것 (사이트 1.74.9, 자료·도구만 바꿔서 버전은 그대로)
- 1차 스킬 550개 `pob-mods/skill-fx.json`, 2차 보조젬 659개 `pob-mods/support-fx.json`, 키워드 197개 `pob-mods/keywords.json`
- 몬스터 자료(poe2db 수집, 원본 `src/data/input/poe2db/`): 몬스터 781, 보스 203, 피나클 8, 스킬 18,863개(피해 속성·수치·쿨타임·상태 이상), 등급 배수, 수정자 615 + 희귀 수정자 186, 경로석 옵션 125, 레벨별 플레이어 저항 감소
- PoB 지역 315곳(1~6장, 맵 177) `pob-mods/world-areas.json`, 지역마다 출현 몬스터 연결
- 피나클 8종 `tools/mechanics/pinnacle-bosses.json`: 생명력(측정 3종, 나머지는 보정 추정 ±20%), 페이즈와 스킬
- 기제 데이터 새 파일: monster-details, monster-mod-pool, waystone-mods, world-areas, monster-rules, pinnacle-bosses
- 3~7차 조건 연결: PoB ModParser로 장비·주얼·룬·호신부·패시브 문구 5,909줄 해석(`tools/pob/mod-conds.py`) → 고유 장비·옵션·패시브에 `condition_effects`, 새 파일 `player-sources.jsonl`(희귀 주얼, 룬·영혼 핵·우상, 호신부 발동 사건, 플라스크). 조건 251개 중 만드는 쪽 연결 108개

## 다음 할 일 (순서대로)
1. 남은 연결: 열린 약점(아마존), 냉각·감전 지대 위의 적은 만드는 쪽 없음. 취약·감전 약화·그을림은 PoE1 이름이라 '상태 이상 중 하나'로 충족(자료 빠진 것 아님). 이동·정지·피격·생명력 상태는 장비가 아니라 시뮬레이터가 유지 비율로 정함
2. 스킬 성질 표(채널링, 토템, 이동형 등)로 상태 조건 추정
3. 시뮬레이터 1차 판(맵·액트·피나클) → 표본 빌드로 확인
4. 확인 후 엔진 연결(재배치 추천, 장비 자동 세팅 점수, 셰르파 판단). 화면은 시안 먼저

## 알아 둘 것
- 기제 데이터 다시 만들기: `node src/tools/mechanics/export.js` (poe2db 원본을 바로 읽음). PoB 자료는 `src/tools/pob/` 스크립트에 PoB 경로를 넘김. `mod-conds.py`는 luajit이 필요하고 PoB의 `runtime-win32.zip`을 `runtime/`에 풀어 둬야 함. 순서: flask-charm.py → mod-conds.py → export.js
- poe2db는 작업 환경에서 직접 접속이 막혀 있어 PC 내장 브라우저로 수집함
- 아직 없는 자료: 아틀라스 패시브(몬스터 수 '+α'), 몬스터 스킬 사용 순서(공개 자료 없음)
