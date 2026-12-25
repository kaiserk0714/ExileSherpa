# 프로스페로의 동전(어쌔신 전직 노드로 여는 2칸) 옵션을 affix.json에 더한다. 접두 1 + 접미 1, 접미는 전직 주요 노드 이름을 쓴다
import json, re

A = json.load(open("../../dist/affix.json"))
D = json.load(open("data.json"))[0]
tk = lambda l: re.sub(r"[+-]?(?:\(-?[\d.]+-+[\d.]+\)|\d+(?:\.\d+)?)", "#", l).lower()
nk = lambda n: re.sub(r"[^a-z]", "", n.lower())
KO = {}
for L in D["A"].values() if isinstance(D["A"], dict) else [x[1] for x in D["A"]]:
    for n in L:
        KO.setdefault(nk(n[4]), n[5])
KO.update({nk(n): k for n, k in json.load(open("input/coin_ko.json")).items()})
A["W"].append([["prospero_coin", 1], ["default", 0]])
w, G, no = len(A["W"]) - 1, {}, set()
for l in open("/home/claude/src/pob/src/Data/ModAssassinCoin.lua"):
    m = re.match(
        r"""\s*\["(\w+)"\] = \{ type = "(\w+)", affix = "(?:- )?(.*?)", (.*?), statOrder.*?level = (\d+), .*?weightVal = \{(.*?)\}.*?tradeHashes = \{(.*)\}""", l
    )
    if not m or not re.search("[1-9]", m[6]):
        continue
    t = re.findall(r'"(.*?)"', m[4])
    if m[3] and nk(m[3]) not in KO:
        no.add(m[3])
    g = G.setdefault((m[2][0], m[3], tuple(map(tk, t))), ["N:" + m[1], m[2][0], [], ["explicit.stat_" + h for h in re.findall(r"\[(\d+)\]", m[7])], 0, 0, m[3]])
    g[2].append([int(m[5]), t, w])
A["B"]["Prospero's Coin"] = ["prospero_coin"]
A["G"] += G.values()
A["T"] += [""] * len(G)
A["CN"] = {g[6]: KO.get(nk(g[6]), g[6]) for g in G.values() if g[6]}
json.dump(A, open("../../dist/affix.json", "w"), ensure_ascii=False, separators=(",", ":"))
print("동전 옵션", len(G), "한글 이름 없음", sorted(no))
