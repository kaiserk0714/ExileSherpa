# 주얼 옵션 가운데 자연 드롭 목록(M) 밖의 것: 심연, 액체 감정, 타락 부여, 오래된 주얼의 반경 옵션. jewel.json의 X에 넣는다
# [P|S|C, [문구], 베이스(1 루비 2 에메랄드 4 사파이어 8 다이아몬드), 묶음, [거래소 번호], 종류(0 일반 1 심연 2 액체 감정 4 타락), 반경(1이면 오래된 주얼), 태그, 역할]
import re, json, io, contextlib

src = open("../tools/build/special.py", encoding="utf8").read()
exec(src[: src.index("def add(")])
J = load("ModJewel.lua")
V = load("ModVeiled.lua")
C = load("ModCorrupted.lua")
em = {}
G = {"Ruby": 1, "Emerald": 2, "Sapphire": 4, "Diamond": 8}
for l in open(P + "LiquidEmotions.lua", encoding="utf8"):
    for gem, body in re.findall(r'\["(Ruby|Sapphire|Emerald|Diamond)"\] = \{(.*?)\}', l):
        for i in re.findall(r'\["\w+"\] = "(\w+)"', body):
            em[i] = em.get(i, 0) | G[gem]
PRE = ["", "Small Passive Skills in Radius also grant ", "Notable Passive Skills in Radius also grant "]
ROLE = {
    "CraftedJewelPrefixEffect": "pe",
    "CraftedJewelSuffixEffect": "se",
    "CraftedJewelAdditionalPrefixAllowed": "pa",
    "CraftedJewelAdditionalSuffixAllowed": "sa",
}
W = {"str_radius_jewel": 1, "dex_radius_jewel": 2, "int_radius_jewel": 4, "radius_jewel": 15}


def ids(b, want):
    hs = re.findall(r'\[(\d+)\] = \{ "[^"]', b.split("tradeHashes")[1]) if "tradeHashes" in b else []
    return [next((f"{p}.stat_{h}" for p in want if f"{p}.stat_{h}" in IDS), 0) for h in hs]


X0 = []


def put(k, b, m, d, rad):
    n = int((re.search(r"nodeType = (\d)", b) or [0, 0])[1])
    L = [PRE[n] + x for x in st(b)]
    want = {0: ["explicit"], 1: ["desecrated", "explicit"], 2: ["crafted", "explicit"], 4: ["enchant"]}[d]
    X0.append(
        ["C" if d == 4 else ty(b), L, m, gr(b), ids(b, want), d, rad, ",".join(t for t in tg(b) if t != "unveiled_mod"), ROLE.get(k, "")]
    )


for k, b in J.items():
    if "Radius" in k and k != "JewelPresenceRadius":
        m = sum(v for n, v in W.items() if dict(wt(b)).get(n))
        m = min(m, 15)
        if m:
            put(k, b, m if m == 15 else m | 8, 0, 1)
        elif em.get(k):
            put(k, b, em[k], 2, 1)
    elif k.startswith("CraftedJewel") and em.get(k):
        put(k, b, em[k], 2, 2 if ROLE.get(k) in ("pa", "sa") else 0)
for k, b in V.items():
    if any(v for _, v in wt(b)) and k.startswith(("AbyssModJewel", "AbyssModRadiusJewel")):
        put(k, b, 15, 1, 1 if "Radius" in k else 0)
for k, b in C.items():
    if "jewel" in dict(wt(b)):
        put(k, b, 15, 4, 2)
Q = json.load(open("jewel.json"))
TJ = {}
for b in J.values():
    TJ.setdefault("/".join(st(b)), ",".join(tg(b)))
Q["X"] = X0
Q["T"] = [TJ.get("/".join(m[1]), "") for m in Q["M"]]
json.dump(Q, open("jewel.json", "w"), separators=(",", ":"))
print("주얼 추가 옵션", len(X0), "거래소 번호 없음", sum(1 for x in X0 if not any(x[4])), "태그 없음", sum(1 for t in Q["T"] if not t))
