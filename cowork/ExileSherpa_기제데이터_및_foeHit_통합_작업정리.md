# ExileSherpa 기제 데이터 구축 및 foeHit 기능 작업 정리

## 1. 프로젝트 배경 및 PR 목적

빌드 시뮬레이션에서 플레이어가 입히는 DPS는 기존 `src/engine/calc.js`로
계산할 수 있었습니다. 하지만 패시브·장비·몬스터 효과 문구를 계산식에
자동으로 연결할 구조화된 데이터 풀과, 몬스터 및 보스가 플레이어를
공격하는 역방향 전투 데이터는 부족했습니다.

이번 PR은 이 공백을 메우기 위한 데이터 수집·파싱·조회 도구 모음입니다.
효과 문구를 구조화하고, 외부 데이터 소스를 수집하며, 몬스터 전투 공식과
데이터를 조회·검수할 수 있는 기반을 마련합니다.

## 2. 주요 변경 사항

### 2-1. 효과 문구 파싱 파이프라인

관련 파일: - `src/tools/mechanics/effect-parser.js` -
`effect-parser.test.js` - `effect-overrides.js` - `effect-report.js`

주요 내용: - 패시브·장비·스킬의 효과 텍스트를 수치, 조건, 태그 단위로
분리합니다. - 추출한 정보를 이후 계산식에 연결할 수 있도록
구조화합니다. - 능력치 패시브와 전직 패시브 노드를 별도로 분류합니다.

### 2-2. PoE2DB 스크래핑 도구

관련 파일: - `import-poe2db-monsters.js` - `poe2db-monsters.json` -
`poe2db-passives-ko.json` - `fetch-passives-ko.js`

주요 내용: - 몬스터 기초 스탯을 수집합니다. - 한글 패시브 번역 데이터를
수집합니다.

### 2-3. PoB 스펙터 및 몬스터 수정자 데이터

관련 파일: - `import-pob-spectres.js` - `pob-spectres.json` -
`monster-modifiers.json` - `monster-modifier-values.json`

주요 내용: - PoB 호환 소환수(스펙터) 데이터를 정리합니다. - 몬스터
수정자와 수정자별 수치 데이터를 정리합니다.

### 2-4. 핀클 보스 스킬 원문 데이터

관련 파일: - `pinnacle-boss-skills-raw.json`

주요 내용: - `poe2wiki.net`에서 핀클 보스 10종 중 8종의 스킬 텍스트를
수집했습니다. - 수집 완전성은 각 항목의 `_status` 필드에 완전 또는 부분
상태로 표시합니다.

아직 개별 스킬 데이터를 확보하지 못한 보스: - 연무 속의 왕 - 쿨레막의
그릇 - 보닥(위키 stub) - 큰까마귀 협잡꾼(위키 404)

### 2-5. PoB2 범용 몬스터 및 보스 전투 공식

관련 파일: - `monster-combat-formula.json`

주요 내용: - Path of Building Community(PoE2) 로컬 설치본에서 데이터를
추출했습니다. - 레벨 1\~100 몬스터 스탯 테이블을 포함합니다. - 생명력 -
피해량 - 방어력 - 회피력 - 정확도 - 기절 저항 - 포이즈 임계치 - None /
Boss / Pinnacle / Uber 등급별 피해·저항·방어 배율 공식을 포함합니다.

적용 범위 및 한계: - 개별 보스 전용 정밀 데이터가 아닙니다. - PoB2가
실제로 사용하는 레벨과 등급 기반의 범용 근사 공식입니다. - Xesht의
`PoiseThreshold +838%`만 보스별 예외로 포함됩니다.

### 2-6. 기제 데이터 뷰어

관련 파일: - `src/tools/mechanics/viewer.html` - `dist/mechanics/*` -
`src/tools/build.sh`

주요 내용: - 수집한 데이터를 조회하고 검수할 수 있는 정적 뷰어를
추가했습니다. - 빌드 산출물로 JSONL/JSON 카탈로그와 매니페스트 등을
생성합니다. - `src/tools/build.sh`에 뷰어 빌드 단계를 추가했습니다.

## 3. 참고 사항 및 데이터 한계

-   `dist/mechanics/` 하위 파일은 빌드 산출물(generated)입니다.
-   원본 소스는 `src/tools/mechanics/`에 있습니다.
-   핀클 보스 10종 중 8종은 스킬 텍스트가 완전 또는 부분 수집된
    상태이며, 나머지 4종은 개별 스킬 데이터를 확보하지 못했습니다.
-   몬스터 전투 공식은 레벨과 등급 기반 범용 근사치이며, 개별 보스의
    모든 고유 패턴을 정밀 재현하는 데이터는 아닙니다.

## 4. foeHit 기능 및 역방향 전투 계산 작업

### 4-1. 작업 배경

기존 시뮬레이션은 플레이어가 몬스터에게 입히는 DPS 계산을 지원했지만,
몬스터가 플레이어를 공격할 때의 명중 및 피격 계산을 연결할 데이터와
기능이 부족했습니다.

### 4-2. 주요 구현 내용

-   `src/tools/mechanics/monster-combat-formula.json`의 몬스터 전투 공식
    데이터를 확인했습니다.
-   몬스터 피해량 테이블(`MD`)을 추출해 기존 `data.json`에 병합했습니다.
-   기존 몬스터 생명력·방어력·회피 관련 데이터와 비교·확인하는 작업을
    진행했습니다.
-   향후 데이터 파이프라인에도 반영되도록
    `src/tools/patch/calcdata.py`를 수정했습니다.
-   `src/engine/calc.js`의 `makeCalc` 내부에 `foeHit` 기능을
    추가했습니다.
-   계산 기능을 엔진 API 객체에 포함해 외부에서 사용할 수 있도록
    연결했습니다.
-   `def.js`의 기존 방어 계산 결과(`ph`, `hit`, `ch`)와 비교하는 검증을
    진행하는 방향으로 구성했습니다.

## 5. 방어 화면 UI 변경

관련 파일: - `src/app/stats/defence-screen.js`

주요 내용: - 방어 화면에 적의 명중 관련 정보를 표시하는 신규 UI 블록을
추가했습니다. - 기존 피격 관련 설명 영역에 신규 정보를 연결했습니다. -
수정 파일의 문법 검사를 진행했습니다.

## 6. 빌드 및 테스트 진행 기록

-   기존 빌드 및 실행 구조와 `src/tools/build/made.js`를 확인했습니다.
-   `foeHit`를 몬스터 프리셋과 대조하는 스모크 테스트를 준비하고
    실행했습니다.
-   실제 빌드 스크립트(`src/tools/build.sh`)를 실행해 `dist` 산출물을
    갱신했습니다.
-   작업 로그에는 빌드된 `dist`를 대상으로 동작이 정상적으로
    확인되었다고 기록되어 있습니다.
-   작업 맥락에서 빌드 버전 **1.74.9**가 언급되었습니다.
-   테스트 및 빌드 보조용 임시 파일을 제거했습니다.
-   mechanics 데이터 변경 사항에 의도하지 않은 수정이 없는지
    확인했습니다.
-   전체 변경 요약과 `calcdata.py` 변경 내용을 검토했습니다.
-   최종 diff 검토에서는 버전 스탬프 변경이 확인되었으며, 당시
    로그에서는 예상된 변경으로 판단했습니다.

## 7. Git 처리 현황

-   변경 사항을 스테이징했습니다.
-   커밋 메시지 파일을 만든 뒤 커밋을 성공적으로 완료했습니다.
-   기존 PR #1이 사용하는 브랜치에 푸시를 시도하는 단계까지
    진행했습니다.

**확인 필요:** 제공된 작업 기록은 푸시를 시작하려는 내용에서 끝납니다.
원격 저장소 푸시 성공 여부와 PR 반영 여부는 기록만으로 확인할 수
없습니다.

## 8. 관련 파일 빠른 참조

  파일 또는 경로                                역할
  --------------------------------------------- --------------------------------------
  `src/tools/mechanics/effect-parser.js`        효과 문구 파싱
  `src/tools/mechanics/effect-parser.test.js`   파서 테스트
  `src/tools/mechanics/effect-overrides.js`     파싱 예외 및 보정
  `src/tools/mechanics/effect-report.js`        파싱 결과 리포트
  `import-poe2db-monsters.js`                   PoE2DB 몬스터 수집
  `poe2db-monsters.json`                        몬스터 데이터
  `poe2db-passives-ko.json`                     한글 패시브 데이터
  `fetch-passives-ko.js`                        한글 패시브 수집
  `import-pob-spectres.js`                      PoB 스펙터 수집
  `pob-spectres.json`                           스펙터 데이터
  `monster-modifiers.json`                      몬스터 수정자 데이터
  `monster-modifier-values.json`                몬스터 수정자 수치
  `pinnacle-boss-skills-raw.json`               핀클 보스 스킬 원문
  `monster-combat-formula.json`                 PoB2 몬스터 전투 공식 및 스탯 테이블
  `src/tools/mechanics/viewer.html`             기제 데이터 뷰어
  `dist/mechanics/*`                            생성된 데이터 카탈로그 및 매니페스트
  `src/tools/build.sh`                          빌드 파이프라인
  `src/engine/calc.js`                          `foeHit` 계산 기능
  `src/tools/patch/calcdata.py`                 몬스터 데이터 생성 파이프라인
  `data.json`                                   병합된 몬스터 데이터
  `src/app/stats/defence-screen.js`             방어 화면 신규 UI

## 9. 다음 단계 체크리스트

1.  원격 저장소에서 해당 커밋이 푸시되었는지 확인합니다.
2.  PR #1에 새 커밋이 반영되었는지 확인합니다.
3.  실제 브라우저에서 기제 데이터 뷰어가 정상적으로 열리는지 확인합니다.
4.  방어 화면에서 신규 UI 블록이 정상 표시되는지 확인합니다.
5.  대표 몬스터별로 적 명중 수치와 플레이어 회피·방어 조건을 바꿔 결과가
    갱신되는지 확인합니다.
6.  `def.js`를 포함한 전체 엔진 초기화 경로에서 런타임 오류가 없는지
    확인합니다.
7.  핀클 보스 미수집 데이터 4종의 원문 확보 가능성을 추후 검토합니다.

## 10. 최종 요약

이번 작업은 크게 두 축으로 구성됩니다.

첫째, 패시브·장비·스킬 효과 문구를 구조화하고 PoE2DB·PoB2·poe2wiki.net
등에서 몬스터, 스펙터, 수정자, 보스 스킬 및 전투 공식을 수집하는 데이터
기반을 마련했습니다. 정적 기제 데이터 뷰어와 생성 산출물도 빌드
파이프라인에 연결했습니다.

둘째, 몬스터 피해 데이터와 `foeHit` 계산 기능을 엔진에 연결하고 방어
화면에 관련 UI를 추가했습니다. 작업 로그에는 빌드된 `dist`를 대상으로 한
스모크 테스트와 임시 파일 정리, Git 커밋 완료가 기록되어 있습니다.

원격 푸시 및 PR 반영 여부, 실제 브라우저에서 `def.js`를 포함한 전체 엔진
로딩과 UI 상호작용 검증은 별도로 확인해야 합니다.
