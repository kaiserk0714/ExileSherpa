# 지금 코드로 만들고 PoB와 대조한다: bash cyc.sh "A B C" (13분쯤). A 레벨 90, B 레벨 74, C 레벨 96
T=$(cd "$(dirname "$0")/.." && pwd); C=$T/pob-check
bash $T/build.sh 2>&1 | grep "빠\|rror"
for v in $1; do (V=$v timeout 1500 python3 $C/dump.py | tail -1) & done; wait
for v in $1; do (V=$v timeout 1500 python3 $C/ref.py 2>&1 | tail -1) & done; wait
python3 $C/cmp4.py $1; echo CYCDONE
