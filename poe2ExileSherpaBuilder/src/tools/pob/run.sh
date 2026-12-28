#!/bin/bash
# PoB 옵션 해석 결과를 자료 파일로 만든다: bash tools/pob/run.sh /PoB/저장소/경로
# PoB(PathOfBuilding-PoE2) 복사본에서 LuaJIT로 ModParser를 그대로 돌린다
set -e
POB=${1:?PoB 저장소 경로}
SRC=$(cd "$(dirname "$0")/../.." && pwd)
T=$(mktemp -d)
cp -r "$POB/src" "$POB/runtime" "$T/"
python3 "$SRC/tools/pob/fix-syntax.py" "$T/src"
(cd "$T/src" && luajit "$SRC/tools/pob/parse-tree.lua" "$SRC/data/pob-mods/tree.json" && luajit "$SRC/tools/pob/parse-config.lua" "$SRC/data/pob-mods/config.json")
rm -rf "$T"
python3 "$SRC/tools/pob/conds.py" "$POB"
