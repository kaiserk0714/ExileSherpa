# 장비 그림 주소(item_icons.json: poe2db 주소만)와 PoB 베이스 정보로 pub/items.json을 만든다
import json, glob, re, collections

ic = json.load(open("input/item_icons.json"))
D = json.load(open("../../dist/data.json"))
D = D[0] if isinstance(D, list) else D
K = json.load(open("../../dist/ko.json"))["B"]
for n, p in {
    "Emerald": "Jewels/EmeraldJewel",
    "Ruby": "Jewels/RubyJewel",
    "Sapphire": "Jewels/SapphireJewel",
    "Diamond": "Jewels/DiamondJewel",
    "Prospero's Coin": "Jewels/ShadowProsperosCoin1",
}.items():
    ic[n] = p
for l, suf in zip(open("input/shic.txt").read().strip().split("\n"), (" Tower Shield", " Targe", " Crest Shield")):
    for f in l.split(";"):
        a, _, ns = f.partition("=")
        for n in ns.split(","):
            ic[n if n in K else n + suf] = "Offhand/Shields/" + a
ic.update(
    {
        "The Wailing Wall": "Offhand/Shields/Uniques/TheWailingWall",
        "Merit of Service": "Offhand/Shields/Uniques/MeritOfService",
        "The Road Warrior": "Armours/BodyArmours/Uniques/TheRoadWarrior",
        "Forbidden Gaze": "Armours/Helmets/Uniques/ForbiddenGaze",
        "The Deepest Tower": "Armours/Helmets/Uniques/TheDeepestTower",
        "Wylund's Stake": "Weapons/OneHandWeapons/OneHandMaces/Uniques/TheStake",
        "Blessed Bonds": "Armours/Gloves/Uniques/BlessedBonds",
    }
)
for b in K:
    q = re.sub("^Rune(forged|mastered) ", "", b)
    if b not in ic and q in ic:
        ic[b] = ic[q]
U = [u["n"] for u in D["U"]]
mu = [u["n"] for u in D["U"] if u["n"] not in ic]
mb = [b for b in K if b not in ic]
print(len(ic), "고유 빠짐", len(mu), mu)
c = collections.Counter(K[b][1] for b in mb)
print("베이스 빠짐", len(mb), c)
print([b for b in mb][:60])

# 베이스 기본 정보: PoB 자료에서 요구 사항, 범위, 플라스크, 호신부
B = {}
ex = {}
for f in glob.glob("/home/claude/src/pob/src/Data/Bases/*.lua"):
    for m in re.finditer(r'itemBases\["[^"]*"\] = \{\n(.*?)\n\}', open(f).read(), re.S):
        b = m[1]
        n = re.search(r'\tname = "(.*?)",', b)[1]
        if n not in K and "|" not in n and not re.search('type = "(Flask|Charm)"', b):
            continue
        g = lambda k, z=b: float(x[1]) if (x := re.search(r"\b" + k + r" = (-?[\d.]+)", z)) else 0
        rq = (re.search(r"\treq = \{(.*?)\}", b) or [0, ""])[1]
        r = [g(k, rq) for k in ("level", "str", "dex", "int")]
        o = {"r": [int(v) for v in r]}
        w = re.search(r"\tweapon = \{(.*?)\}", b)
        if w and g("Range", w[1]):
            o["g"] = g("Range", w[1])
        fl = re.search(r"\t(flask|charm) = \{(.*)\}", b)
        if fl:
            z = fl[2]
            o["f"] = [int(g("life", z)), int(g("mana", z)), g("duration", z), int(g("chargesUsed", z)), int(g("chargesMax", z))]
            if bf := re.search(r'buff = \{ "(.*?)"', z):
                o["e"] = bf[1]
            if fl[1] == "flask":
                o["k"] = re.search(r'subType = "(.*?)"', b)[1]
        im = re.search(r'\timplicit = "(.*?)",', b)
        if im and fl:
            o["i"] = im[1]
        if n in B:
            continue
        B[n] = o
print("베이스 정보", len(B), "없음", len([b for b in K if b not in B]), [b for b in K if b not in B][:10])
FM = {}
for l in open("/home/claude/src/pob/src/Data/ModFlask.lua"):
    m = re.match(
        r'\s*\["(.*?)"\] = \{ type = "(\w+)", affix = "(.*?)", (.*?), statOrder.*?level = (\d+), group = "(.*?)", weightKey = \{(.*?)\}, weightVal = \{(.*?)\}.*?tradeHashes = \{ \[(\d+)\]',
        l,
    )
    if not m or "1" not in m[8] or "InstantRecovery" in m[6] and "Full" not in m[6] and "Partial" not in m[6]:
        continue
    FM.setdefault(
        (
            m[2][0],
            m[6],
            (
                ""
                if "default" in m[7] and "_flask" not in m[7] or "life_flask" in m[7] and "mana_flask" in m[7]
                else "L" if "life" in m[7] else "M"
            ),
        ),
        [m[2][0], int(m[9]), m[6], "", []],
    )[4].append([int(m[5]), re.findall(r'"(.*?)"', m[4]), m[3]])
F = []
for (t, g, k), z in FM.items():
    z[3] = k
    z[4].sort(key=lambda q: q[0])
    F.append(z)
F.sort(key=lambda z: z[0])
print("플라스크 옵션", len(F), [(z[2], z[3]) for z in F])
json.dump(
    {"F": F, "I": {n: p for n, p in ic.items() if n in K or n in U or n in B}, "B": B},
    open("../../dist/items.json", "w"),
    ensure_ascii=False,
    separators=(",", ":"),
)
print({n: o for n, o in B.items() if "k" in o and n.startswith(("Ulti", "Trans"))})
print(B["Omen Crest Shield"], B["Ruby Charm"], "Ultimate Life Flask" in ic)
