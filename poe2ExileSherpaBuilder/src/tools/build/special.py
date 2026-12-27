# 특수 방법으로만 붙는 옵션을 모아 affix.json에 넣는다. [종류, 조건(가중치 or 장비 이름), P/S/C, [[레벨,[문구]]..], 출처, [속성 태그]]
import re, json, collections

P = "/home/claude/src/pob/src/Data/"


def load(f):
    o = {}
    for l in open(P + f, encoding="utf8"):
        m = re.match(r'\s*\["([^"]+)"\] = \{(.*)', l)
        if m and "statOrder" in m[2]:
            o[m[1]] = m[2]
    return o


def wt(b):
    k = re.search(r"weightKey = \{([^}]*)\}", b)
    v = re.search(r"weightVal = \{([^}]*)\}", b)
    return [[x, int(y)] for x, y in zip(re.findall(r'"([^"]+)"', k[1]), re.findall(r"\d+", v[1]))]


st = lambda b: re.findall(r'"([^"]*)"', b.split("statOrder")[0].split("affix =")[1])[1:]
ty = lambda b: (re.search(r'type = "(\w+)"', b) or "C")[1][0] if re.search(r'type = "(\w+)"', b) else "C"
lv = lambda b: int(re.search(r"level = (\d+)", b)[1])
gr = lambda b: re.search(r'group = "([^"]+)"', b)[1]
tg = lambda b: [t for t in re.findall(r'"([^"]+)"', (re.search(r"modTags = \{([^}]*)\}", b) or ["", ""])[1])]
I = load("ModItem.lua")
X = load("ModItemExclusive.lua")
ALL = {**X, **I}
out = []
TS = open(P + "TradeSiteStats.lua", encoding="utf8").read()
IDS = set(re.findall(r'"((?:explicit|crafted|fractured|desecrated|enchant)\.stat_\d+)"', TS))


def tid(b, code):
    hs = re.findall(r"\[(\d+)\] = \{ (.*?)\}", b.split("tradeHashes")[1]) if "tradeHashes" in b else []
    o = []
    for l in st(b):
        h = next((h for h, x in hs if '"' + l + '"' in x), hs[0][0] if len(hs) == 1 else 0)
        o.append(
            next(
                (
                    f"{p}.stat_{h}"
                    for p in (["enchant"] if code == "C" else ["explicit", "crafted", "fractured", "desecrated"])
                    if f"{p}.stat_{h}" in IDS
                ),
                0,
            )
        )
    return o


def add(code, cond, mods, src="", typ=None):
    b0 = mods[0]
    out.append([code, cond, typ or ty(b0), [[lv(b), st(b)] for b in mods], src, tg(b0), tid(b0, code)])


# 에센스: 다른 방법으로는 안 붙는 것만
ES = re.findall(r'\["[^"]+"\] = \{ name = "([^"]+)", type = "[^"]+", tierLevel = \d+, mods = \{(.*?)\}, \}', open(P + "Essence.lua").read())
by = collections.OrderedDict()
for n, m in ES:
    for t, i in re.findall(r'\["([^"]+)"\] = "([^"]+)"', m):
        b = ALL.get(i)
        if b and st(b) and not any(v for _, v in wt(b)):
            by.setdefault((i, n), []).append(t)
by = {k: v for k, v in by.items() if not k[0].startswith("EssenceDisplay")}
for (i, n), T in by.items():
    add("E", {"t": T}, [ALL[i]], n)
for i in ("EssencePercentStrength1", "EssencePercentDexterity1", "EssencePercentIntelligence1"):
    add("E", {"t": ["Amulet"]}, [I[i]], "Perfect Essence of the Infinite")
# 룬으로 열리는 옵션
RU = {
    "destruction": "Thrud's Might",
    "berserking": "Vorana's Carnage",
    "marksman": "Kolr's Hunt",
    "decay": "Katla's Gloom",
    "soul": "Medved's Tending",
    "chronomancy": "Uhtred's Sidereus",
}
G = collections.OrderedDict()
for i, b in I.items():
    for k, v in wt(b):
        if k in RU and v:
            G.setdefault((k, gr(b), ty(b), json.dumps(wt(b))), []).append(b)
for (k, g, t, w), L in G.items():
    add("R", {"w": json.loads(w), "k": k}, sorted(L, key=lv), RU[k])
# 균열: 반지와 허리띠
G = collections.OrderedDict()
for i, b in I.items():
    w = dict(wt(b))
    T = []
    if ("genesis_tree_minion" in w or "genesis_tree_caster" in w) and not any(v for k, v in w.items() if k in ("ring", "belt")):
        T = [x for x, k in (("Ring", "ring"), ("Belt", "belt")) if w.get(k) != 0]
    if i.startswith("GenesisTreeRing"):
        T = ["Ring"]
    if i.startswith("GenesisTreeBelt"):
        T = ["Belt"]
    if T:
        G.setdefault((gr(b), ty(b), tuple(T), len(st(b))), []).append(b)
for (g, t, T, _), L in G.items():
    add("G", {"t": list(T)}, sorted(L, key=lv))
# 피의 제련
for i, b in load("ModBloodmarked.lua").items():
    if "Legacy of (" in b:
        continue  # 고를 값이 여러 개라 뺐다
    add("B", {"w": wt(b)}, [b])
# 타락 부여: 기본과 강화
up = {}
for i, b in X.items():
    if i.startswith("CorruptionUpgrade"):
        up.setdefault(gr(b), []).append(b)
n = 0
for i, b in load("ModCorrupted.lua").items():
    if not wt(b):
        continue
    u = [x for x in up.get(gr(b), []) if wt(x) == wt(b)] or up.get(gr(b), [])
    n += bool(u)
    add("C", {"w": wt(b)}, [b] + u[:1], "", "C")
print("타락 중 강화 있음", n)
# 합금 (poe2db 장비별 표)
W = [
    "One Hand Sword",
    "One Hand Axe",
    "One Hand Mace",
    "Two Hand Sword",
    "Two Hand Axe",
    "Two Hand Mace",
    "Spear",
    "Bow",
    "Warstaff",
    "Dagger",
    "Crossbow",
    "Flail",
    "Talisman",
]
SH = ["TowerShield", "Buckler", "Targe", "CrestShield"]
Y = {
    "Runic Alloy|룬 합금": {
        "AlloyMaximumRunicWard1": ["Ring"],
        "AlloyMaximumRunicWardPercent1": ["Amulet"],
        "AlloyRunicWardRechargeRate1": ["Belt"],
    },
    "Adaptive Alloy|적응형 합금": {
        "AlloyDamageAsExtraFireTwoHandWhileMissingRunicWard1": ["Staff"],
        "AlloyDamageAsExtraFireWhileMissingRunicWard1": ["Wand"],
        "AlloyAttackSpeedIfMissingWardRecently1": ["Gloves"],
    },
    "Protective Alloy|보호의 합금": {
        "AlloyRecoverRunicWardOnCharmUse1": ["Belt"],
        "AlloyMaximumRunicWardWeapon1": W + ["Sceptre", "Staff", "Wand", "TrapTool"],
        "AlloyRunicWardOnBlock1": SH,
    },
    "Expansive Alloy|팽창하는 합금": {
        "AlloyRemnantPickupRange1": ["Gloves"],
        "AlloyPresenceAreaOfEffect1": ["Body Armour"],
        "AlloyManaCostEfficiency1": ["Helmet"],
        "AlloyTemporaryMinionSkillLimit1": ["Boots"],
    },
    "Swift Alloy|재빠른 합금": {
        "AlloyCastSpeedGloves1": ["Gloves"],
        "AlloyAttackSpeedRing1": ["Ring"],
        "AlloyTotemPlacementSpeed1": SH + ["Focus"],
    },
    "Cyclonic Alloy|회오리바람 합금": {
        "AlloyReducedSlowPotency1": ["Body Armour"],
        "AlloySkillEffectDuration1": ["Boots"],
        "AlloyDamagingAilmentDuration1": ["Gloves"],
        "AlloyArchonDuration1": ["Helmet"],
    },
    "Prismatic Alloy|분광 합금": {
        "AlloyElementalPenetration1": ["Gloves"],
        "AlloyAilmentMagnitude1": W + ["TrapTool"],
        "AlloyExposureEffect1": ["Staff", "Wand", "Focus"],
        "AlloyMinionDamagingAilmentMagnitude1": ["Sceptre"],
    },
    "Mystic Alloy|신비한 합금": {
        "AlloySpellAreaOfEffect1": ["Helmet"],
        "AlloyAttackAreaOfEffect1": ["Gloves"],
        "AlloySpiritOnBoots1": ["Boots"],
        "AlloyChanceToChain1": ["Quiver"],
        "AlloyMaximumElementalInfusions1": ["Staff", "Wand", "Sceptre"],
    },
    "Celestial Alloy|천공의 합금": {"AlloySpellLevelManaHybrid1": ["Staff", "Wand"], "AlloyAccuracyCritChanceHybrid1": W + ["TrapTool"]},
    "Transcendent Alloy|초월의 합금": {
        "AlloyCastSpeedDamageAsExtraColdHybrid1": ["Staff"],
        "AlloyCastSpeedDamageAsExtraColdHybridOneHand1": ["Focus", "Wand"],
        "AlloyAttributeIncreasedLocalPhysicalDamageHybrid1": W,
    },
    "Sovereign Alloy|군왕의 합금": {
        "AlloyEffectOfSocketedAugments1": W + ["Sceptre", "Staff", "Wand"],
        "AlloyLocalWardIncreasePercent1": ["Helmet", "Body Armour", "Gloves", "Boots"],
        "AlloyEffectOfResistanceMods1": ["Ring", "Amulet", "Belt"],
    },
    "The Runebinder's Alloy|룬 결속사의 합금": {
        "AlloyNaturesArchon1": ["Staff"],
        "AlloyElementalSkillLimit1": ["Wand"],
        "AlloyPuppeteerStacks1": ["Sceptre"],
        "AlloyBallistaLimit1": ["Crossbow"],
        "AlloyMarkEffect": ["Bow"],
    },
    "The Runefather's Alloy|룬 아버지의 합금": {
        "AlloyRetainGlory1": ["One Hand Mace", "Two Hand Mace"],
        "AlloyBellLimit1": ["Warstaff"],
        "AlloyMeleeStrikeRange1": ["Spear"],
        "AlloyLightningDamageIgnites1": ["Talisman"],
    },
}
used = set()
for s, M in Y.items():
    for i, T in M.items():
        add("Y", {"t": T}, [I[i]], s)
        used.add(i)
print("짝 못 찾은 합금 옵션", [i for i in I if i.startswith("Alloy") and i not in used])
# affix.json에 더한다. G: [이름, P/S/C, 티어, 거래소, 종류, 장비 이름 목록 또는 0, 출처 또는 룬으로 열리는 이름], T: G와 같은 순서의 속성 태그
A = json.load(open("../../dist/affix.json"))
W = A["W"]
ix = {json.dumps(w): i for i, w in enumerate(W)}
tags = {}
for i, b in I.items():
    tags.setdefault(gr(b), tg(b))
AV = load("ModVeiled.lua")
T = [",".join(tags.get(g[0]) or (tg(AV[g[0][2:]]) if g[0][:2] == "A:" else [])) for g in A["G"]]


def wi(w):
    j = json.dumps(w)
    if j not in ix:
        ix[j] = len(W)
        W.append(w)
    return ix[j]


ANY = wi([["default", 1]])
K = {"E": 2, "B": 3, "C": 4, "R": 5, "Y": 6, "G": 7}
for n, (c, cd, p, ts, src, tt, ids) in enumerate(out):
    w = wi(cd["w"]) if "w" in cd else ANY
    A["G"].append([f"{c}:{n}", p, [[l, x, w] for l, x in ts], ids, K[c], cd.get("t") or 0, cd.get("k") or src])
    T.append(",".join(tt))
A["T"] = T
TR = json.load(open("/home/claude/src/pob/src/TreeData/1_0/tree.json"))["nodes"]
TR = TR.items() if isinstance(TR, dict) else enumerate(TR)
A["AN"] = sorted(int(v.get("skill", k)) for k, v in TR if v and v.get("recipe") and v.get("isNotable"))
# 액체 감정: [영어, 한국어, 그림]. AE는 AN과 같은 순서로, 노드마다 필요한 셋을 EM 순번(16진수) 세 글자로 적는다. 넣는 순서도 이 순서다
EM = {
    "Ire": ["Diluted Liquid Ire", "희석된 액체 진노", "DilutedDistilledIre"],
    "Guilt": ["Diluted Liquid Guilt", "희석된 액체 죄책감", "DilutedDistilledGuilt"],
    "Greed": ["Diluted Liquid Greed", "희석된 액체 탐욕", "DilutedDistilledGreed"],
    "Paranoia": ["Liquid Paranoia", "액체 집착", "DistilledParanoia"],
    "Envy": ["Liquid Envy", "액체 선망", "DistilledEnvy"],
    "Disgust": ["Liquid Disgust", "액체 혐오", "DistilledDisgust"],
    "Despair": ["Liquid Despair", "액체 절망", "DistilledDespair"],
    "Fear": ["Concentrated Liquid Fear", "농축된 액체 두려움", "ConcentratedDistilledFear"],
    "Suffering": ["Concentrated Liquid Suffering", "농축된 액체 고통", "ConcentratedDistilledSuffering"],
    "Isolation": ["Concentrated Liquid Isolation", "농축된 액체 고립", "ConcentratedDistilledIsolation"],
    "Melancholy": ["Potent Liquid Melancholy", "위력적인 액체 우울", "UniqueHumansEmotion"],
    "Ferocity": ["Potent Liquid Ferocity", "위력적인 액체 흉포함", "UniqueConstructsEmotion"],
    "Contempt": ["Potent Liquid Contempt", "위력적인 액체 경멸", "UniqueBeastEmotion"],
}
A["EM"] = list(EM.values())
RC = {int(v.get("skill", k)): v["recipe"] for k, v in TR if v and v.get("recipe")}
A["AE"] = ["".join("%x" % list(EM).index(e) for e in RC[i]) for i in A["AN"]]
json.dump(A, open("../../dist/affix.json", "w"), ensure_ascii=False, separators=(",", ":"))
import os

print("부여 노드", len(A["AN"]))
print(
    "특수 옵션",
    len(out),
    collections.Counter(x[0] for x in out),
    "거래소 없음",
    sum(1 for x in out if not all(x[6])),
    os.path.getsize("../../dist/affix.json"),
)
