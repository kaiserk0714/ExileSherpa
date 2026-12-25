# 심연(훼손) 전용 옵션을 affix.json에 더한다. G의 다섯째 값 1 = 심연 전용
import json, re

A = json.load(open("../../dist/affix.json"))
W = A["W"]
ix = {json.dumps(w): i for i, w in enumerate(W)}
G = {}
for l in open("/home/claude/src/pob/src/Data/ModVeiled.lua"):
    m = re.match(
        r"""\s*\["(AbyssMod(?!Jewel|Radius).*?)"\] = \{ type = "(\w+)", affix = "(.*?)", (.*?), statOrder.*?level = (\d+), group = "(.*?)", weightKey = \{(.*?)\}, weightVal = \{(.*?)\}.*?tradeHashes = \{(.*)\}""",
        l,
    )
    if not m:
        continue
    w = [[k, int(v)] for k, v in zip(re.findall('"(.*?)"', m[7]), re.findall(r"\d+", m[8]))]
    j = json.dumps(w)
    if j not in ix:
        ix[j] = len(W)
        W.append(w)
    G["A:" + m[1]] = [
        "A:" + m[1],
        m[2][0],
        [[int(m[5]), [t.replace("{0:+%}", "+(8-15)") for t in re.findall(r'"(.*?)"', m[4])], ix[j]]],
        ["desecrated.stat_" + h for h in re.findall(r"\[(\d+)\]", m[9])],
        1,
    ]
A["G"] = [g for g in A["G"] if len(g) < 5] + list(G.values())
A["K"] = json.load(open("input/abyss_ko.json"))  # 한글 자료에 없는 심연 옵션 문구
json.dump(A, open("../../dist/affix.json", "w"), ensure_ascii=False, separators=(",", ":"))
print("심연 옵션", len(G))
