#!/bin/bash
# 사이트에 올리기: bash ship.sh "한글 설명" "English message" [patch|minor|major|keep]
# 버전 1.2.3 = 크게 바뀜.기능 추가.수정이나 자료 갱신. keep이면 번호를 그대로 둔다
set -e
[ -n "$2" ] || { echo '커밋 설명은 한글과 영문 둘 다 필요해요'; exit 1; }
T=$(cd "$(dirname "$0")" && pwd); ROOT=$(cd "$T/../../.." && pwd); V="$T/../version.txt"
python3 - "$V" "${3:-patch}" <<'P'
import sys
f, m = sys.argv[1:]; a, b, c = map(int, open(f).read().split('.'))
if m != 'keep': a, b, c = (a + 1, 0, 0) if m == 'major' else (a, b + 1, 0) if m == 'minor' else (a, b, c + 1)
open(f, 'w').write(f'{a}.{b}.{c}\n')
P
bash "$T/build.sh" > /tmp/poe2build.log 2>&1 || { tail -20 /tmp/poe2build.log; exit 1; }
grep "빠" /tmp/poe2build.log; bash "$T/lint/lint.sh" || { echo '올리기 중단'; exit 1; }
cd "$ROOT"; N=$(cat "$V"); git add -A; git commit -qm "$1 ($N)" -m "$2 ($N)"; git pull -q --rebase; git push -q origin HEAD:main; git log -1 --format='%h %s'
