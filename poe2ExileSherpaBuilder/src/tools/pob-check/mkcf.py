# 두 조건(A, B)에서 같은 비율로 어긋나는 부분만 보정값으로 저장
import json,math
from cmp4 import load,ratio
OA,RA=load('A'); OB,RB=load('B'); cf={}; mg=json.load(open('/tmp/poe2patch/mg.json'))
for n,o in OA.items():
    a=ratio(o,RA.get(n)); ob=OB.get(n); b=ratio(ob,RB.get(n)) if ob else None
    if not a or not b or o['part']!=ob['part'] or n in('Wolf Pack','Blade Plunge'): continue
    if n in('Skeletal Frost Mage','Skeletal Storm Mage'): mg[0 if 'Frost' in n else 1]/=math.sqrt(a*b); continue
    if abs(math.log(a/b))<.12 and min(abs(math.log(a)),abs(math.log(b)))>.07 and math.log(a)*math.log(b)>0: cf[n]=(o['part'],round(1/math.sqrt(a*b),3),bool(o['min']))
json.dump(cf,open('/tmp/poe2patch/cf.json','w')); json.dump(mg,open('/tmp/poe2patch/mg.json','w')); print(cf,mg)
