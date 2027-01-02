#!/bin/bash
# Blood로 쓴 계산(engine/blood/*.blood)을 웹어셈블리로 만들어 engine/tree-wasm.js에 담는다. .blood를 고쳤을 때만 돌린다
# 준비: Blood 0.0.30 (https://github.com/anomalyco/blood/releases), clang 18, wasm-ld. blood가 PATH에 있어야 한다
set -e
cd "$(dirname "$0")/../engine/blood"
O=$(mktemp -d); trap 'rm -rf "$O"' EXIT
blood build poetree.root -o "$O/t.wasm" --target wasm32-unknown-unknown --emit cdylib
{ echo "// tools/blood.sh가 만든다. 직접 고치지 않는다. 원본: engine/blood/tree.blood"; echo "const TREE_WASM = '$(base64 -w0 "$O/t.wasm")';"; } > ../tree-wasm.js
ls -la ../tree-wasm.js
