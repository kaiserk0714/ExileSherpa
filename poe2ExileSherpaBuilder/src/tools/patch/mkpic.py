# 패시브·전직 노드 번호 → 그림 이름 (PoB 트리 자료). 그림 파일은 저장하지 않고 이름만 적는다
import json, glob, re

f = sorted(
    glob.glob("/home/claude/src/pob/src/TreeData/*_*/tree.json"), key=lambda p: [int(x) for x in re.findall(r"(\d+)_(\d+)/tree", p)[0]]
)[-1]
T = json.load(open(f))["nodes"]
d = json.load(open("../../dist/data.json"))
d = d if isinstance(d, dict) else d[0]
I = [n[0] for n in d["N"]] + [n[0] for a in d["A"].values() for n in a]
P = "Art/2DArt/SkillIcons/"
U = []
N = {}
miss = []
for i in I:
    n = T.get(str(i))
    p = (n or {}).get("icon", "")
    if not p.startswith(P):
        miss.append((i, p))
        continue
    p = p[len(P) :].rsplit(".", 1)[0]
    if p not in U:
        U.append(p)
    N[i] = U.index(p)
json.dump({"u": U, "n": N}, open("nicons.json", "w"), separators=(",", ":"))
print(f, len(I), len(N), len(U), "없음", len(miss), miss[:8])
