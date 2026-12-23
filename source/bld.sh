# src/ → app.js, index.html → 영어판 → pub/
set -e; cd /home/claude/w
cat src/app/*.js > app.js
python3 - <<'P'
h=open('src/index.html').read(); assert h.count('/*CSS*/')==1
open('index.html','w').write(h.replace('/*CSS*/',open('src/style.css').read().strip()))
P
node --check app.js; python3 i18n/mk.py; node --check app.en.js
cp boot.js app.en.js app.js index.html engine.js calc.js def.js spirit.js resist.js import.js export.js advise.js sets.js rf.json jewel.json pub/
curl -sI localhost:8123 | head -1 | grep -q 200 || { (cd pub; setsid nohup python3 -m http.server 8123 >/dev/null 2>&1 &); sleep 1; }
