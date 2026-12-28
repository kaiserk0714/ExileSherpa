#!/bin/bash
# 사이트에 올리기: bash ship.sh "한글 설명" "English message" [major|keep]
# 버전은 날짜(한국 시간)로 올린다: 같은 날이면 끝 숫자 +1, 날이 바뀐 뒤 첫 배포면 가운데 +1·끝 0. 다음 번호 보기: bash ship.sh --next
set -e
T=$(cd "$(dirname "$0")" && pwd); ROOT=$(cd "$T/../../.." && pwd); V="$T/../version.txt"
git -C "$ROOT" fetch -q origin main || true
D=$(TZ=Asia/Seoul git -C "$ROOT" log -1 --format=%cd --date=format-local:%Y-%m-%d origin/main -- poe2ExileSherpaBuilder/src/version.txt); TD=$(TZ=Asia/Seoul date +%F)
nx() { python3 -c '
import sys
f, m, d, td = sys.argv[1:]; a, b, c = map(int, open(f).read().split("."))
if m == "major": a, b, c = a + 1, 0, 0
elif m != "keep": a, b, c = (a, b, c + 1) if d == td else (a, b + 1, 0)
print(f"{a}.{b}.{c}")' "$V" "$1" "$D" "$TD"; }
[ "$1" = "--next" ] && { nx auto; exit 0; }
[ -n "$2" ] || { echo '커밋 설명은 한글과 영문 둘 다 필요해요'; exit 1; }
N=$(nx "${3:-auto}"); echo "$N" > "$V"
# 마지막 패치 번호 파일(cowork/LastPatchNumber_N.N.N) 이름도 같은 번호로 바꾼다
LP=$(ls "$ROOT"/cowork/LastPatchNumber_* 2>/dev/null | head -1)
if [ -n "$LP" ] && [ "$LP" != "$ROOT/cowork/LastPatchNumber_$N" ]; then git -C "$ROOT" mv "$LP" "$ROOT/cowork/LastPatchNumber_$N"; fi
bash "$T/build.sh" > /tmp/poe2build.log 2>&1 || { tail -20 /tmp/poe2build.log; exit 1; }
grep "빠" /tmp/poe2build.log; bash "$T/lint/lint.sh" || { echo '올리기 중단'; exit 1; }
cd "$ROOT"; N=$(cat "$V"); git add -A; git commit -qm "$1 ($N)" -m "$2 ($N)"; git pull -q --rebase origin main; git push -q origin HEAD:main; git log -1 --format='%h %s'
