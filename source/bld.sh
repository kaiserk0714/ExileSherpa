# src/ → app.js, index.html → 영어판 → pub/
for f in engine calc def spirit resist import export advise sets roles; do node --check $f.js || exit 1; done
set -e; cd /home/claude/w
# 1.0부터 허리띠 호신부 칸은 1~2개 (PoB 자료에 옛 값이 남아 있음)
sed -i 's/Has (1-3) Charm Slot/Has (1-2) Charm Slot/g; s/호신부 칸 (1-3)개/호신부 칸 (1-2)개/g' data.json affix.json rf.json; cp affix.json pub/; python3 abyss.py; python3 special.py; python3 jewel_x.py; python3 mk_rfu.py; python3 mk_ko.py; node lvtab.js; python3 mageb.py
cat src/app/*.js > app.js
python3 - <<'P'
h=open('src/index.html').read(); assert h.count('/*CSS*/')==1
open('index.html','w').write(h.replace('/*CSS*/',open('src/style.css').read().strip()))
P
node --check app.js; python3 i18n/mk.py; node --check app.en.js
python3 - <<'P'
import json
D=json.load(open('data.json')); json.dump([u.pop('raw') for u in D[0]['U']],open('pub/uraw.json','w'),ensure_ascii=False,separators=(',',':')); json.dump(D,open('pub/data.json','w'),ensure_ascii=False,separators=(',',':'))
P
python3 icons.py
python3 -W ignore iicons.py > /tmp/iic.log
cp boot.js app.en.js app.js index.html engine.js calc.js def.js spirit.js resist.js import.js export.js advise.js sets.js roles.js rf.json jewel.json pub/
curl -sI localhost:8123 | head -1 | grep -q 200 || { (cd pub; setsid nohup python3 -m http.server 8123 >/dev/null 2>&1 &); sleep 1; }
