# ExileSherpa

Path of Exile 도구 모음 저장소. 사이트는 exilesherpa.com, 지금 주력은 POE2 빌드 도구(`poe2ExileSherpaBuilder/`, exilesherpa.com/poe2).

## 시작할 때 먼저 읽기
1. `cowork/2027-01-02_인계.md`: 지금 하던 일과 다음 할 일
2. `cowork/checkRule.md`: 작업 규칙과 진행 기록
3. `cowork/ExileSherpa_기제데이터_및_foeHit_통합_작업정리.md`: 기제 데이터(`dist/mechanics/`)와 foeHit
4. `poe2ExileSherpaBuilder/src/README.md`: 소스 구조

## 작업 방식
- 질문에는 먼저 답하고, 사용자가 확인하지 않은 변경은 하지 않는다
- 화면(UI)을 바꿀 때는 바로 고치지 말고 시안이나 의견부터 보여 준다
- 브랜치를 쓰지 않는다. main에 바로 커밋하고 push한다
- 커밋 메시지는 한글/영문 두 가지로 쓴다
- 거래소 검색 코드(`app/gear/trade-link.js` 등)는 허락 없이 고치지 않는다
- 화면은 FHD(1920x1080) 기준. 모바일은 아직 신경 쓰지 않는다
- 언어를 바꾸면 게임 용어만이 아니라 화면 전체가 한글/영어로 바뀌어야 한다
- `cowork/` 인계 문서는 작업이 끝나면 갱신할지 먼저 묻는다
- 인계 파일은 `cowork/날짜_인계.md`로 만든다(예: `2027-01-02_인계.md`). 새로 만들면 같은 커밋에서 위 "시작할 때 먼저 읽기" 1번도 그 파일로 바꾼다

## 사이트에 올리기 (`poe2ExileSherpaBuilder/src`에서)
- 만들기: `bash tools/build.sh`. `dist/`와 `poe2.html`은 이것이 만든다. 직접 고치지 않는다
- 번호 확인: `bash tools/ship.sh --next`
- 올리기: `bash tools/ship.sh "한글 제목" "English title"`. 버전 번호와 `LastPatchNumber` 파일은 ship.sh가 바꾼다
- 자료·도구만 바꾼 커밋은 버전을 올리지 않는다
- 패치 노트(`notes/ko.txt`)는 대화체 없이 "추가함, 변경함, 삭제함, 수정함" 같은 명사형, 줄 끝 마침표 없음

## 큰 자료 다루기
- `dist/`, `src/data/input/`, `src/tools/mechanics/*.json`은 `.claude/settings.json`에서 읽기를 막아 두었다
- `data.json`, `skills*.json`, `src/data/pob-mods/*.json`처럼 큰 JSON은 통째로 읽지 말고 python이나 jq로 필요한 부분만 뽑아 본다
- PoB 자료 다시 만들기: PoB(PoE2) 저장소를 따로 받고 `pip install lupa` 후 `src/tools/pob/`의 스크립트에 PoB 경로를 넘긴다 (각 파일 첫 줄에 사용법)
