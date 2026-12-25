# 조건부로 열리는 패시브(오라클 숨은 노드, 다른 노드를 찍으면 열리는 노드)를 data.json에 더한다
import json, re

src = open("../tools/patch/build.py").read()
src = src[: src.index("CLS = [c for c in T")]
exec(src, globals())
D = json.load(open("data.json"))[0]
have = {s[0]: i for i, s in enumerate(D["S"])}
N = {n[0]: n for n in D["N"]}
base = {k for k in N if not (len(N[k]) > 9 and N[k][9].get("uc"))}
D["N"] = [n for n in D["N"] if n[0] in base]
N = {n[0]: n for n in D["N"]}
for n in D["N"]:
    n[7] = [a for a in n[7] if a in base]
KO4 = {
    "-20% increased Spirit Reservation Efficiency": "정신력 점유 효율 20% 감소",
    "10% chance that if you would gain Power Charges, you instead gain up to": "권능 충전 획득 시 10%의 확률로",
    "2% chance that if you would gain Power Charges, you instead gain up to": "권능 충전 획득 시 2%의 확률로",
    "your maximum number of Power Charges": "권능 충전 최대치 획득",
}


def sid(l):
    l = l.replace("\\n", " ").replace("\n", " ").strip()
    if l not in have:
        have[l] = len(D["S"])
        D["S"].append([l, KO4.get(l) or official(l) or trans(l) or 0])
    elif not D["S"][have[l]][1]:
        D["S"][have[l]][1] = KO4.get(l) or official(l) or trans(l) or 0
    return have[l]


fx = lambda x: x if isinstance(x, list) else [x[k] for k in sorted(x)] if isinstance(x, dict) else []
new = {}
no = set()
for k, v in t.items():
    k = int(k)
    if "unlockConstraint" not in v or v.get("ascendancyName") or v.get("isOnlyImage") or "group" not in v:
        continue
    st = fx(v.get("stats", []))
    if not st:
        continue
    x, y = pos(v)
    ty = 2 if v.get("isKeystone") else 1 if v.get("isNotable") else 3 if v.get("isAttribute") else 4 if v.get("isJewelSocket") else 0
    uc = v["unlockConstraint"]
    e = {"uc": [uc.get("ascendancy") or 0, fx(uc.get("nodes", []))], "c": [v["group"], v["orbit"]]}
    s = [sid(z) for z in st]
    [no.add(D["S"][i][0]) for i in s if not D["S"][i][1]]
    new[k] = [k, x, y, ty, v["name"], NM.get(v["name"]) or 0, s, set(), v.get("stringId"), e]
for k, v in t.items():
    k = int(k)
    for c in v.get("connections") or []:
        j = c["id"]
        if k in new or j in new:
            a = new.get(k) or N.get(k)
            b = new.get(j) or N.get(j)
            if a and b:
                (a[7].add(j) if isinstance(a[7], set) else a[7].append(j) if j not in a[7] else 0)
                (b[7].add(k) if isinstance(b[7], set) else b[7].append(k) if k not in b[7] else 0)
for n in new.values():
    n[7] = sorted(n[7])
    D["N"].append(n)
json.dump([D], open("data.json", "w"), ensure_ascii=False, separators=(",", ":"))
print(len(new), "한글 없음", len(no))
print("\n".join(sorted(no)))
print("이름 없음", sorted({n[4] for n in new.values() if not n[5]}))
import collections

print(collections.Counter(str(n[9]["uc"][0]) for n in new.values()))
