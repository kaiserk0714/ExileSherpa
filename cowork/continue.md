# 이어서 할 일 (2026-12-30)

## 지금 상태
- 사이트는 1.74.9 (게임 패치 1.0.1 자료). 자료·도구만 바꿔서 버전은 그대로입니다.
- 빌드 조건 판단은 8단계 순서로 자료를 만들고 있습니다. 순서와 결정 사항은 `cowork/checkRule.md`의 '빌드 조건 판단 순서'에 있습니다.
- 1차(스킬젬·장비 스킬·전직 스킬)와 2차(보조젬)가 끝났습니다.
  - `src/data/pob-mods/skill-fx.json`: 스킬 550개의 만드는·걸 수도 있는·쓰는 조건, 돕는 역할, 게임 문구, 키워드
  - `src/data/pob-mods/support-fx.json`: 보조젬 659개의 끼울 수 있는 스킬, 만드는·쓰는·막는 조건, 게임 문구, 키워드
  - `src/data/pob-mods/keywords.json`: 게임 키워드(밑줄 단어) 197개의 한글 이름과 게임 정의
- 기제 데이터(`dist/mechanics/`)에 모두 연결되어 있습니다.
  - `catalog.jsonl`: 스킬 532개에 `skill_effects`, 보조젬 659개에 `support_effects`
  - `condition-usage.jsonl`: 조건 174개 중 48개에 그 조건을 만드는 스킬·보조젬(`provider_ids`)
  - `term-candidates.jsonl`: 용어 55개에 게임 정의
- 1.74.8에서 계산 엔진에 넣은 셰르파 조건 판단(`advise.js`의 `conds`)은 아직 패시브만 보고, 화면에도 안 나옵니다.
- 기제 데이터 보기 화면(`dist/mechanics/index.html`)은 새로 붙인 항목을 아직 표시하지 않습니다. 화면 변경이라 시안부터 보여 줘야 합니다.

## 다음 할 일 (순서대로)
1. 3~5차 장비: 기제 데이터의 `equipment-sources`, `gear-effects`, `affix-sources`, `granted-skills`에 같은 방식으로 만드는·쓰는 조건을 붙이고, 장비 착용 조건(방패, 쌍수, 양손 무기 등)도 `condition-usage`에 연결합니다. 새로 모으지 말고 있는 자료를 씁니다. 판별 규칙은 `src/tools/pob/condtext.py`를 같이 씁니다.
2. 6~7차 전직·패시브: 쓰는 조건(`conds.json`)은 있으니 만드는 조건을 더합니다. `passive-nodes.jsonl`의 효과 분류를 함께 봅니다.
3. 8차 몬스터: `monster-bases`, `monster-levels`, 몬스터 수정자로 전투 대상에게 상태 이상·기절 등이 통하는지 거릅니다.
4. `advise.js`의 `conds`를 위 자료 기준으로 바꾸고, 조건을 켜고 끄며 노드 가치를 계산합니다. 보조젬 추천에도 같은 자료를 씁니다(끼울 수 있는 스킬, 막는 조건).
5. 화면: 빌드 분석의 기존 '조건부 DPS' 탭에 셰르파 판단을 합치는 안, 기제 데이터 보기 화면에 새 항목을 보이는 안을 시안으로 먼저 보여 주고 정합니다.

## 알아 둘 것
- catalog에 없는 전직 스킬 18개(맹약, 깃발, 마스터 앳 암즈 무기 기술 등)는 `manifest.json`의 `skill_effect_policy.unmatched_skill_names`에 있습니다.
- '걸 수도 있음'(피해 속성으로 걸리는 상태 이상)은 8차 몬스터까지 끝나야 켬/끔을 확정합니다.
- Copilot 작업 폴더(`D:\GitRepo\copilot-worktrees\ExileSherpa\`)의 세 폴더에는 GitHub에 안 올린 작업이 없습니다.
- 자료를 다시 만들 때: PoB(PoE2) 저장소를 받고 `pip install lupa` → `python3 src/tools/pob/skill-fx.py <PoB>` → `python3 src/tools/pob/support-fx.py` → `python3 src/tools/pob/keywords.py <PoB>` → `node src/tools/mechanics/export.js`
