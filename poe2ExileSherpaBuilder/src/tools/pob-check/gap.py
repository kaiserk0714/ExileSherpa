# PoB와 10% 넘게 다르거나 비교가 안 되는 스킬을 gap.md로 정리한다: python3 gap.py A B C
# 까닭은 gap.json에 {스킬: [갈래, 까닭]}으로 적는다. 까닭이 없는 스킬은 '새로 생김'으로 나온다
import json, os, sys
from cmp4 import load, ratio

H = os.path.dirname(os.path.abspath(__file__))
W = json.load(open(H + "/gap.json", encoding="utf-8"))
D = json.load(open(H + "/../../data/data.json", encoding="utf-8"))[0]
KO = {g["n"]: g.get("k") or g["n"] for g in D["G"] + D["GR"]}
VS = sys.argv[1:] or ["A", "B", "C"]
T, line = {}, []
for v in VS:
    O, R = load(v)
    q = {n: ratio(o, R.get(n)) for n, o in O.items()}
    ok = [x for x in q.values() if x]
    line.append(f"| {v} | {len(ok)} | {sum(.95 <= x <= 1.053 for x in ok)} | {sum(.9 <= x <= 1.11 for x in ok)} | {len(q) - len(ok)} |")
    for n, x in q.items():
        T.setdefault(n, {})[v] = x
bad = {n: q for n, q in T.items() if any(x is None or not .9 <= x <= 1.11 for x in q.values())}
K = ["고칠 것", "새로 생김", "PoB가 안 셈", "기준이 다름", "비교 불가"]
f = lambda x: "비교 불가" if x is None else f"{x:.2f}"
md = ["# PoB와 다른 스킬", "", "추천 빌드를 PoB로도 계산해 비교한 결과. 숫자는 우리 DPS ÷ PoB DPS. `gap.py`가 만든다. 직접 고치지 않는다.", "",
      "| 빌드 묶음 | 비교한 스킬 | 5% 이내 | 10% 이내 | 비교 불가 |", "|---|---|---|---|---|", *line, ""]
for k in K:
    L = [(n, q) for n, q in bad.items() if (W.get(n) or ["새로 생김"])[0] == k]
    if L:
        md += [f"## {k} ({len(L)})", "", "| 스킬 | " + " | ".join(VS) + " | 까닭 |", "|---|" + "---|" * (len(VS) + 1)]
        md += [f"| {KO.get(n, n)} ({n}) | " + " | ".join(f(q[v]) if v in q else "" for v in VS) + f" | {(W.get(n) or ['', ''])[1]} |" for n, q in sorted(L)]
        md.append("")
open(H + "/gap.md", "w", encoding="utf-8").write("\n".join(md))
print("\n".join(line)); print("새로 생김", [(n, {v: x and round(x, 2) for v, x in bad[n].items()}) for n in sorted(bad) if n not in W]); print("이제 맞음", [n for n in W if n not in bad])
