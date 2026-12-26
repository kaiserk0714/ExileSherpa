#!/bin/bash
# 게임 패치 때 자료 갱신: bash poe2ExileSherpaBuilder/src/tools/update.sh. 다시 만들고 PoB와 대조까지 한다. 올리기는 결과를 보고 ship.sh로 따로 한다
# 필요한 것: PoB 저장소(/home/claude/src/pob), Exiled Exchange 2 저장소(/home/claude/src/ee2), 대조용 lupa(luajit21)와 playwright
set -e
T=$(cd "$(dirname "$0")" && pwd); P=$T/patch; C=$T/pob-check; W=/tmp/poe2patch; POB=/home/claude/src/pob
cd "$T/../data"; mkdir -p $W; cp data.json $W/data.prev.json; cp "$C/sk.json" $W/; echo '{}' > $W/cf.json; echo '[1,1]' > $W/mg.json
echo "1) PoB 자료 받기"; git -C $POB pull -q --ff-only || echo '  받기 실패: 있는 자료로 계속'; git -C $POB log -1 --format='  %cs %s'
ls $POB/src/TreeData | tr '\n' ' ' | sed 's/^/  트리 버전: /'; echo
echo "2) 자료 다시 만들기"
python3 "$P/ex.py" | tail -1; for f in build calcdata; do python3 "$P/$f.py" > $W/$f.log; done; python3 "$P/fixups.py"; python3 "$P/uc.py" | sed -n 1p; python3 "$P/uqfl.py" | tail -1
cp data.json $W/data.new.json; cp $W/data.prev.json data.json; python3 "$P/merge.py" # 손질한 젬과 고유 값은 지키고 트리만 옮긴다
echo "3) 달라진 것"; python3 - <<'PY'
import json
a = json.load(open('/tmp/poe2patch/data.prev.json'))[0]; b = json.load(open('data.json'))[0]
for k, nm in (('G', '스킬 젬'), ('P', '보조 젬'), ('U', '고유'), ('N', '패시브')):
    f = (lambda x: x[0]) if k == 'N' else (lambda x: x['n']); A = {f(x) for x in a[k]}; B = {f(x) for x in b[k]}
    print(f'  {nm}: {len(A)} → {len(B)}  추가 {sorted(B - A, key=str)[:12]}  삭제 {sorted(A - B, key=str)[:12]}')
print('  한글 없는 옵션', sum(1 for s in b['S'] if not s[1]))
PY
bash "$T/build.sh"; python3 "$P/mkpic.py"
echo "4) PoB와 DPS 대조"; for v in A B; do V=$v python3 "$C/dump.py" | tail -1; V=$v python3 "$C/ref.py" 2>&1 | tail -1; done
python3 "$C/mkpx.py" > /dev/null; bash "$T/build.sh" > /dev/null; V=A python3 "$C/dump.py" | tail -1; python3 "$C/cmp4.py" A B; (cd "$C"; python3 gap.py A B) # 차이 목록 gap.md. 새로 생긴 차이는 까닭을 찾아 gap.json에 적는다
