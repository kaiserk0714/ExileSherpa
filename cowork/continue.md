# 이어서 할 일 (2026-12-30)

## 지금 상태
- 사이트는 1.74.9 (게임 패치 1.0.1 자료). 이번 작업은 자료·도구만 바꿔서 버전을 올리지 않았습니다.
- 빌드 조건 판단은 8단계 순서로 자료를 만들고 있습니다. 순서와 결정 사항은 `cowork/checkRule.md`의 '빌드 조건 판단 순서'에 있습니다.
- 1차(스킬젬·장비 스킬·전직 스킬)가 끝났습니다.
  - `src/data/pob-mods/skill-fx.json`: 스킬 550개의 만드는 조건, 걸 수도 있는 조건, 쓰는 조건, 돕는 역할(버프·강화·추가 발동·적 약화), 게임 문구, 키워드
  - `src/data/pob-mods/keywords.json`: 게임 키워드(밑줄 단어) 197개의 한글 이름과 게임 정의
  - 기제 데이터 `dist/mechanics/catalog.jsonl`의 `skill_effects`, `term-candidates.jsonl`의 `keyword`로도 들어가 있습니다. 앞으로는 catalog의 ID를 기준으로 씁니다.
- 1.74.8에서 계산 엔진에 넣은 셰르파 조건 판단(`advise.js`의 `conds`)은 아직 패시브만 보고, 화면에도 안 나옵니다.

## 다음 할 일 (순서대로)
1. 2차 보조젬: catalog의 support_gem 659개에 1차와 같은 방식으로 만드는·쓰는 조건과 효과를 붙입니다. 보조젬 효과는 끼운 스킬에만 적용되므로 그 구분을 넣습니다.
2. 3~5차: 기제 데이터의 `equipment-sources`, `gear-effects`, `affix-sources`, `granted-skills`를 써서 장비 상태, 옵션, 장비 고유 스킬의 조건을 붙입니다. 새로 모으지 말고 있는 자료를 씁니다.
3. 6~7차: 전직·패시브 노드는 쓰는 조건(`conds.json`)이 있으니 만드는 조건을 더합니다. `passive-nodes.jsonl`의 효과 분류를 함께 봅니다.
4. 8차 몬스터: `monster-bases`, `monster-levels`, 몬스터 수정자로 전투 대상에게 상태 이상·기절 등이 통하는지 거릅니다.
5. `advise.js`의 `conds`를 위 자료 기준으로 바꾸고, 조건을 켜고 끄며 노드 가치를 계산합니다.
6. 화면: 빌드 분석의 기존 '조건부 DPS' 탭에 셰르파 판단을 합치는 안을 먼저 시안으로 보여 주고 정합니다.

## 알아 둘 것
- catalog에 없는 전직 스킬 18개(맹약, 깃발, 마스터 앳 암즈 무기 기술 등)는 `manifest.json`의 `skill_effect_policy.unmatched_skill_names`에 있습니다.
- '걸 수도 있음'(피해 속성으로 걸리는 상태 이상)은 8차 몬스터까지 끝나야 켬/끔을 확정합니다.
- 자료를 다시 만들 때: PoB(PoE2) 저장소를 받고 `pip install lupa` → `python3 src/tools/pob/skill-fx.py <PoB>` → `python3 src/tools/pob/keywords.py <PoB>` → `node src/tools/mechanics/export.js`
