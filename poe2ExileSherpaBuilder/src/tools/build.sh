#!/bin/bash
# src/ → dist/ (사이트에 올라가는 파일). 저장소 어디에 있든 돌아간다
#   bash poe2ExileSherpaBuilder/src/tools/build.sh
# 게임 자료를 만드는 단계는 PoB 저장소(/home/claude/src/pob)가 있을 때만 다시 하고, 없으면 dist/에 있는 것을 그대로 쓴다
set -e
T=$(cd "$(dirname "$0")" && pwd); SRC=$(dirname "$T"); DIST=$(dirname "$SRC")/dist
cd "$SRC/data"; mkdir -p "$DIST"
for f in ../engine/*.js; do node --check $f; done

# 1) 게임 자료
sed -i 's/Has (1-3) Charm Slot/Has (1-2) Charm Slot/g; s/호신부 칸 (1-3)개/호신부 칸 (1-2)개/g' data.json affix.json rf.json # 1.0부터 허리띠 호신부 칸은 1~2개
if [ -d /home/claude/src/pob ]; then
  cp affix.json ko.json "$DIST/"
  for f in abyss special coin jewel_x mk_rfu mk_ko curse; do python3 ../tools/build/$f.py; done
  node ../tools/build/lvtab.js; python3 ../tools/build/mageb.py; python3 ../tools/build/gskill.py; python3 ../tools/build/gbuff.py; python3 ../tools/build/squire.py
fi
cp sim-ko.json jewel.json rf.json runes.json tips.json nicons.json skills.json skills.en.json "$DIST/"
python3 - "$DIST" <<'P'
import json, sys
D = json.load(open('data.json')); w = lambda o, f: json.dump(o, open(f'{sys.argv[1]}/{f}', 'w'), ensure_ascii=False, separators=(',', ':'))
D[0]['SQ'] = json.load(open('squire.json'))
D[0]['PC'] = json.load(open('pob-mods/conds.json'))  # PoB 기준 노드 조건
W = json.load(open('input/words_ko.json'))['lists']; D[0]['RW'] = {k: W[k] for k in '12'}  # 희귀 이름 앞말·뒷말
w([u.pop('raw') for u in D[0]['U']], 'uraw.json'); w(D, 'data.json')
P
if [ -d /home/claude/src/ee2 ]; then python3 ../tools/build/icons.py; python3 -W ignore ../tools/build/iicons.py > /dev/null; fi
python3 ../tools/build/gicons.py
python3 ../tools/build/treeart.py "$DIST" # GGG 공식 패시브 트리 그림

# 2) 화면 코드: order.txt 순서대로 이어 붙여 블록 하나로 감싼다
{ echo '{'; grep -v '^#' ../app/order.txt | sed 's#^#../app/#' | xargs cat; echo '}'; } > "$DIST/app.js"
[ "$(find ../app -name '*.js' | wc -l)" = "$(($(grep -vc '^#' ../app/order.txt) + 1))" ] || { echo 'order.txt에 없는 파일이 있어요'; exit 1; }
cp ../app/boot.js ../engine/*.js ../engine/files.txt ../assets/* "$DIST/"; rm -f "$DIST/load.js"; for l in ko en; do cp ../notes/$l.txt "$DIST/notes.$l.txt"; done
python3 - "$DIST" <<'P'
import sys
h = open('../index.html').read(); assert h.count('/*CSS*/') == 1
# style.css 뒤에 이 순서로 붙인다. theme-gold*.css는 data-theme="gold"일 때만, button-size-ds.css(버튼 크기)는 두 디자인 모두에 적용
css = ['../styles/style.css', '../styles/theme-gold.css', '../styles/theme-gold-ds.css', '../styles/button-size-ds.css']
open(sys.argv[1] + '/index.html', 'w').write(h.replace('/*CSS*/', '\n'.join(open(f).read().strip() for f in css)))
P
node --check "$DIST/app.js"; python3 ../tools/build/english.py; node --check "$DIST/app.en.js"

# 메카닉 자료를 먼저 만든다: 엔진(made.js 포함)은 메카닉 자료 없이는 돌지 않는다
node ../tools/mechanics/export.js
node ../tools/build/made.js "$DIST" # 기본 빌드 미리 계산
# 엔진 뷰어: 엔진이 메카닉 자료를 어떻게 읽고 판정했는지 보는 화면 (dist/engine-viewer/)
mkdir -p "$DIST/engine-viewer"; sed "s/window.ENGINE_V || Date.now()/\"$(cat ../engine/files.txt ../engine/*.js "$DIST"/mechanics/mechanics-data-*.js | md5sum | cut -c1-8)\"/" ../tools/engine-viewer/viewer.html > "$DIST/engine-viewer/index.html"

# 3) 파일마다 내용 표시(?v=)를 붙이고, 주소(poe2.html)와 첫 화면 버전을 맞춘다
python3 ../tools/build/stamp.py
