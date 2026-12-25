# 고유 플라스크를 data.json의 고유 목록에 더한다
import json, re

src = open("../tools/patch/build.py").read()
src = src[: src.index("CLS = [c for c in T")]
exec(src, globals())
D = json.load(open("data.json"))[0]
have = {s[0]: i for i, s in enumerate(D["S"])}
D["U"] = [u for u in D["U"] if u["sl"] != "플라스크"]


def sid(l):
    if l not in have:
        have[l] = len(D["S"])
        D["S"].append([l, official(l) or trans(l) or 0])
    return have[l]


raw = open("/home/claude/src/pob/src/Data/Uniques/flask.lua").read()
n = 0
no = []
for b in re.findall(r"\[\[\n(.*?)\n\]\]", raw, re.S):
    L = b.split("\n")
    nm, base = L[0], L[1]
    if not base.endswith("Flask"):
        continue
    vs = [l.split(": ", 1)[1] for l in L if re.match(r"(Version|Variant): ", l)]
    cur = len(vs)
    m = []
    for l in L[2:]:
        if re.match(r"(League|Source|Version|Variant|Requires|Implicits|Quality|Has Alt|Selected|Limited)", l):
            continue
        v = re.search(r"\{(?:version|variant):([\d,]+)\}", l)
        if v and str(cur) not in v[1].split(","):
            continue
        t = re.sub(r"\{[^}]*\}", "", l).strip()
        if t:
            m.append(sid(t))
    no += [D["S"][i][0] for i in m if not D["S"][i][1]]
    k = ko["UNIQUE"].get(nm) or NM.get(nm) or 0
    bk = ko["ITEM"].get(base) or NM.get(base) or 0
    lv = re.search(r"Requires Level (\d+)", b)
    D["U"].append(
        {
            "n": nm,
            "k": k,
            "b": base,
            "bk": bk,
            "sl": "플라스크",
            "ty": "Flask",
            "su": "",
            "l": int(lv[1]) if lv else 0,
            "m": m,
            "raw": b,
            "src": 0,
            "lg": 0,
            "alt": 0,
        }
    )
    n += 1
    print(nm, k, base, bk)
json.dump([D], open("data.json", "w"), ensure_ascii=False, separators=(",", ":"))
print(n, "한글 없음", no)
