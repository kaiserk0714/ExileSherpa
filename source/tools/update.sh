#!/bin/bash
# 패치 때 자료 갱신: bash update.sh        (다시 만들고 PoB와 대조까지. 배포는 결과를 보고 ship.sh로 따로)
set -e; cd /home/claude/w; cp data.json data.prev.json
echo "1) PoB 자료 받기"; git -C /home/claude/src/pob pull -q --ff-only || echo '  받기 실패: 있는 자료로 계속'; git -C /home/claude/src/pob log -1 --format='  %cs %s'
ls /home/claude/src/pob/src/TreeData | tr '\n' ' ' | sed 's/^/  트리 버전: /'; echo
echo "2) 자료 다시 만들기"; python3 ex.py | tail -1; python3 build.py >/tmp/b1.txt; python3 calcdata.py >/tmp/b2.txt; python3 fixups.py; python3 uc.py | sed -n 1p; python3 uqfl.py | tail -1
cp data.json data.new.json; cp data.prev.json data.json; python3 merge.py  # 손질한 젬·고유 값은 지키고 트리만 옮긴다
cd /home/claude/pobrun; python3 mkpx.py >/dev/null
echo "3) 달라진 것"; python3 - <<'P'
import json
a=json.load(open('/home/claude/w/data.prev.json'))[0]; b=json.load(open('/home/claude/w/data.json'))[0]
for k,nm in (('G','스킬 젬'),('P','보조 젬'),('U','고유'),('N','패시브')):
    f=(lambda x:x[0]) if k=='N' else (lambda x:x['n']); A={f(x) for x in a[k]}; B={f(x) for x in b[k]}
    print(f'  {nm}: {len(A)} → {len(B)}  추가 {sorted(B-A,key=str)[:12]}  삭제 {sorted(A-B,key=str)[:12]}')
print('  한글 없는 옵션', sum(1 for s in b['S'] if not s[1]))
P
cp /home/claude/w/data.json /home/claude/w/pub/data.json; (cd /home/claude/w; bash bld.sh; python3 mkpic.py)
echo "4) PoB와 DPS 대조"; for v in A B; do V=$v python3 dump.py | tail -1; V=$v python3 ref.py 2>&1 | tail -1; done; python3 mkpx.py >/dev/null; cp /home/claude/w/data.json /home/claude/w/pub/data.json; V=A python3 dump.py | tail -1; python3 cmp4.py A B
