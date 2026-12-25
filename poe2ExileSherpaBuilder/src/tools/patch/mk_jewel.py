import re, json

P = "/home/claude/src/pob/src/Data/"


def parse(f, pre=""):
    O = []
    for l in open(f):
        m = re.match(r'\t\["(\w+)"\] = \{ (?:type = "(Prefix|Suffix)", )?affix = "[^"]*", (.*?), statOrder', l)
        if not m or not m[1].startswith(pre):
            continue
        t = (m[2] or ("Prefix" if "Prefix" in m[1] else "Suffix"))[0]
        wk = re.findall(r'"([^"]+)"', (re.search(r"weightKey = \{([^}]*)", l) or [0, ""])[1])
        wv = [int(x) for x in re.findall(r"\d+", (re.search(r"weightVal = \{([^}]*)", l) or [0, ""])[1])]
        L = re.findall(r'"([^"]*)"', m[3])
        h = []
        for x in L:
            q = re.search(r'\[(\d+)\] = \{ "' + re.escape(x) + '"', l)
            h.append(int(q[1]) if q else 0)
        O.append((t, L, dict(zip(wk, wv)), re.search(r'group = "(\w+)"', l)[1], h))
    return O


M = []
for t, L, w, g, h in parse(P + "ModJewel.lua"):
    k = sum(b for n, b in (("strjewel", 1), ("dexjewel", 2), ("intjewel", 4)) if w.get(n, 0) > 0)
    if k:
        M.append([t, L, k, g, h])
H = [[t, L, 7, g, h] for t, L, w, g, h in parse(P + "ModVeiled.lua", "UniqueHeart")]
print(len(M), len(H), {t: sum(1 for h in H if h[0] == t) for t in "PS"}, [m[1] for m in M + H if 0 in m[4]][:4])
json.dump({"M": M, "H": H}, open("jewel.json", "w"), separators=(",", ":"))
