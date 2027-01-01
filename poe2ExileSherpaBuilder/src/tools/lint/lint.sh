#!/bin/bash
# 정의 없이 쓰는 이름이 있으면 배포를 막는다
cd "$(dirname "$0")"; mkdir -p /tmp/poe2lint; cp ../../../dist/app.js eslint.config.mjs /tmp/poe2lint/; E=$(cd ../../engine && pwd); cd /tmp/poe2lint
OK=" AT MessageChannel document setTimeout console localStorage scrollTo clearTimeout scrollY fetch addEventListener innerWidth CSS location innerHeight getSelection Blob ClipboardItem self requestAnimationFrame ResizeObserver top navigator history URL Event window sessionStorage matchMedia devicePixelRatio customElements claude btoa atob XMLSerializer TextEncoder MutationObserver Image HTMLElement DecompressionStream DOMPoint DOMParser FormData URLSearchParams performance setInterval clearInterval indexedDB Worker "
bad=0
for n in $(eslint -c eslint.config.mjs app.js 2>&1 | grep -oE "'[^']+' is not defined" | cut -d"'" -f2 | sort -u); do
  [[ $OK == *" $n "* ]] && continue
  grep -qE "(function|const|let|var) $n\b|^ *$n =|[,{] ?$n = |root\.$n = " "$E"/*.js && continue
  echo "정의 없음: $n"; bad=1
done
exit $bad
