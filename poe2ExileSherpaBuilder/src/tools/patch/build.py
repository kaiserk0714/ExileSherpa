import pickle, json, re, math, collections

g, sk, un, bases = pickle.load(open("/tmp/poe2patch/d.pkl", "rb"))
T = json.load(open("/home/claude/src/pob/src/TreeData/1_0/tree.json"))
t = T["nodes"]
KD = "/home/claude/src/ee2/renderer/public/data/"
rawb = bases
bases = {}
for kk, vv in rawb.items():
    bases.setdefault(vv["name"], vv)
rd = lambda p: [json.loads(l) for l in open(KD + p)]
ko = {"GEM": {}, "UNIQUE": {}, "ITEM": {}}
for i in rd("ko/items.ndjson"):
    if i.get("name") and i["name"] != i["refName"]:
        ko[i["namespace"]].setdefault(i["refName"], i["name"])
# stat translation: english template -> korean template
en = {(s.get("ref"), i): s for i, s in enumerate(rd("en/stats.ndjson")) if "ref" in s}
kos = {}
for s in rd("ko/stats.ndjson"):
    if "ref" in s:
        kos.setdefault(s["ref"], s)
num = re.compile(r"\d+(?:\.\d+)?")
norm = lambda x: num.sub("#", x.replace("+", "").replace("#%", "#%")).lower().strip()
tpl = {}
alloc = {}
for (ref, _), s in en.items():
    k = kos.get(ref)
    if not k:
        continue
    if ref == "Allocates #":
        alloc = {m["value"]: m["string"].replace("할당 ", "").strip() for m in k["matchers"] if "value" in m}
        continue
    em, km = s["matchers"], k["matchers"]
    for a, b in zip(em, km):
        if a.get("negate") == b.get("negate") and not re.search("[A-Za-z]{4}", b["string"]):
            tpl.setdefault(norm(a["string"]), b["string"])
# grammar fallback
NOUN = {}
for l in open("input/nouns.txt"):
    if "=" in l:
        a, b = l.rstrip("\n").split("=", 1)
        NOUN[a.strip().lower()] = b.strip()
CONDS = sorted([(k[1:], v) for k, v in NOUN.items() if k.startswith("~")], key=lambda x: -len(x[0]))
PRE = sorted([(k[1:], v) for k, v in NOUN.items() if k.startswith("^")], key=lambda x: -len(x[0]))


def fill(k, nums):
    it = iter(nums)
    return re.sub("#", lambda m: next(it, "#"), k)


def trans(line, depth=0):
    s = line.replace("\\n", " ").replace("\n", " ").strip()
    key = norm(s)
    nums = re.findall(r"\(?-?\d+(?:\.\d+)?(?:-\d+(?:\.\d+)?\))?", s)
    if "(" in s:
        key = norm(re.sub(r"\(-?[\d.]+--?[\d.]+\)|\(-?[\d.]+-[\d.]+\)", "#", s))
        nums = re.findall(r"\(-?[\d.]+--?[\d.]+\)|-?\d+(?:\.\d+)?", s)
    if key in tpl:
        k = tpl[key]
        if k.count("#") == len(nums) or k.count("#") <= len(nums):
            return fill(k, nums)
    if s.lower() in NOUN:
        return NOUN[s.lower()]
    if depth > 3:
        return None
    low = s.lower()
    for c, v in CONDS:
        if low.endswith(" " + c):
            r = trans(s[: -len(c) - 1], depth + 1)
            if r:
                return v + " " + r
    for c, v in PRE:
        if low.startswith(c + " "):
            r = trans(s[len(c) + 1 :], depth + 1)
            if r:
                return v + " " + r
    N = r"(\+?-?[\d.]+|\+?\(-?[\d.]+-[\d.]+\))"
    for p, f in [
        (rf"{N}% increased (.+)", "{n} {v}% 증가"),
        (rf"{N}% reduced (.+)", "{n} {v}% 감소"),
        (rf"{N}% more (.+)", "{n} {v}% 증폭"),
        (rf"{N}% less (.+)", "{n} {v}% 감폭"),
        (rf"{N}% to (.+)", "{n} {v}%"),
        (rf"{N} to (.+)", "{n} {v}"),
        (rf"{N}% chance to (.+)", "{v}% 확률로 {n}"),
        (rf"{N}% faster (.+)", "{n} {v}% 가속"),
    ]:
        m = re.fullmatch(p, s, re.I)
        if m:
            n = NOUN.get(m.group(2).lower())
            if n:
                return f.format(n=n, v=m.group(1))
    m = re.fullmatch("Grants Skill: (.+)", s)
    if m:
        return "스킬 부여: " + ko["GEM"].get(m.group(1), m.group(1))
    return None


# poe2db 공식 한글 (1.0)
OFF = {}
OFX = {}
REST = json.load(open("input/rest.json"))
P1 = json.load(open("input/p2db.json"))
P2 = json.load(open("input/p2db2.json"))
RN = r"\(-?[\d.]+[-—–]-?[\d.]+\)|[+-]?\d+(?:\.\d+)?"


def tk(s):
    return re.sub(r"\s+", " ", re.sub(RN, "#", s.replace("—", "-").replace("–", "-"))).strip().lower()


def nums_(s):
    return [x.replace("+", "") for x in re.findall(RN, s.replace("—", "-").replace("–", "-"))]


CJ = lambda s: re.search("[가-힣]", s)
for e, k in P1[1].items():
    if not CJ(k):
        continue
    if e.startswith("="):
        OFX[e[1:].lower()] = k
    else:
        OFF[re.sub(r"[+-]?#", "#", e).lower()] = re.sub(r"[+-]?#", "#", k)
for src in (P2["s"], P2["IT"]):
    for e, k in src.items():
        if e == "__" or not isinstance(k, str) or not CJ(k):
            continue
        a, c = nums_(e), nums_(k)
        OFX[e.replace("—", "-").lower()] = k.replace("—", "-")
        if a == c:
            OFF.setdefault(tk(e), re.sub(RN, "#", k.replace("—", "-").replace("–", "-")))
P1[0]["Jewel Socket"] = "주얼 홈"
NM = {k: v for k, v in {**P1[0], **P2["n"], **P2["PG"]}.items() if v and CJ(v)}


def official(l):
    if l in REST:
        return REST[l]
    if l.lower() in OFX:
        return OFX[l.lower()]
    t = tk(l)
    if t in OFF:
        v = [x for x in re.findall(RN, l)]
        k = OFF[t]
        if k.count("#") == len(v):
            return fill(k, v)
    return None


X2 = {
    "Acidic Concoction": "산성 혼합물",
    "Align Fate": "운명 정렬",
    "Ancestral Spirits": "선대의 혼백",
    "Apocalypse": "종말",
    "Archon of Chayula": "아콘 오브 차율라",
    "Assassin's Mark": "암살자의 징표",
    "Bleeding Concoction": "출혈의 혼합물",
    "Blood Boil": "피 종기",
    "Blood Reservoir": "피 저장고",
    "Bloodstalker": "피추적자",
    "Byrnabas": "뷔르나바스",
    "Cadigan's Masterwork": "캐디건의 걸작",
    "Called Shots": "지정 사격",
    "Covenant of Beidat": "베이다트의 계약",
    "Covenant of Ghorr": "고르의 계약",
    "Covenant of K'Tash": "크타쉬의 계약",
    "Dart Traps": "화살침 덫",
    "Demon Form": "악마 형상",
    "Demon Magus": "악마 신관",
    "Dominate": "지배",
    "Dreamer's Path": "몽상가의 길",
    "Elemental Expression": "원소 표현",
    "Elemental Storm": "원소 폭풍",
    "Elemental Surge": "원소 쇄도",
    "Encase in Jade": "비취에 갇힘",
    "Eshtera's Path": "에슈테라의 길",
    "Explosive Concoction": "폭발성 혼합물",
    "Exsanguinate": "방혈",
    "Ezomyte Standard": "에조미어 전기",
    "Fire Spell on Hit": "명중 시 화염 주문",
    "Fulminating Concoction": "전격의 혼합물",
    "Herald of Chayula": "차율라의 전령",
    "Hollow Focus": "공허의 집중",
    "Hollow Form": "공허의 형상",
    "Hollow Resonance": "공허의 공명",
    "Honourbound Blade": "명예결속 칼날",
    "Horns of Brynden": "브린덴의 뿔",
    "Inevitable Agony": "피할 수 없는 고뇌",
    "Into The Shadows": "그림자 속으로",
    "Into the Breach": "균열 속으로",
    "Izaro's Prototype": "이자로의 프로토타입",
    "Kalguuran Standard": "칼구르 전기",
    "Karui Standard": "카루이 전기",
    "Keeper of the Flame": "불길의 수호자",
    "Kelari's Deception": "켈라리의 기만",
    "Kelari's Judgement": "켈라리의 심판",
    "Kelari's Malediction": "켈라리의 악담",
    "Kelari, the Tainted Sands": "더럽혀진 사막 켈라리",
    "Liberator's Chariot": "해방자의 전차",
    "Life Remnants": "생명 잔류물",
    "Manifest Weapon": "무기 현현",
    "Maraketh Standard": "마라케스 전기",
    "Meditate": "명상",
    "Mirage Deadeye": "신기루 명사수",
    "Molten Tenet": "녹아내린 신조",
    "Moment of Vulnerability": "취약성의 순간",
    "Navira's Fracturing": "나비라의 파열",
    "Navira's Oasis": "나비라의 오아시스",
    "Navira's Well": "나비라의 우물",
    "Navira, the Last Mirage": "최후의 신기루 나비라",
    "Pinnacle of Power": "힘의 정점",
    "Pledge of Absolution": "사면의 서약",
    "Primal Bounty": "원시 하사품",
    "Pyromantic Pact": "화염술의 맹약",
    "Queen's Procession": "여왕의 행진",
    "Reverie": "몽상",
    "Ritual Sacrifice": "의식 희생",
    "Ruzhan's Fury": "루잔의 광분",
    "Ruzhan's Gambit": "루잔의 책략",
    "Ruzhan's Reckoning": "루잔의 선고",
    "Ruzhan, the Blazing Sword": "불타는 검 루잔",
    "Safrin's Resolve": "사프린의 결의",
    "Scapegoat": "희생양",
    "Shattering Concoction": "산산조각의 혼합물",
    "Sorcery Ward": "마술의 수호",
    "Splinter of Lorrata": "로라타의 파편",
    "Summon Infernal Hound": "지옥불 사냥개 소환",
    "Summon Squire": "종자 소환",
    "Supporting Fire": "지원 사격",
    "Temper Weapon": "무기 담금질",
    "Temporal Rift": "시간의 균열",
    "The Biting Gale": "살을 에는 강풍",
    "The Road Warrior": "도로의 전사",
    "Time Freeze": "시간 동결",
    "Time Snap": "시간 단절",
    "Unbound Avatar": "족쇄 풀린 화신",
    "Vaal Standard": "바알 전기",
    "Virtuous Barrier": "고결한 방어막",
    "Vivid Stampede": "혈기 쇄도",
    "Void Illusion": "공허 환상",
    "Vow of Naoma": "나오마의 맹세",
    "Wild Protector": "야생 보호자",
    "Zaida's Longevity": "자이다의 장수",
}
miss = collections.Counter()
tot = [0, 0]
S = []
SI = {}


def stat(l, w=1):
    l = l.replace("\\n", " ").replace("\n", " ").strip()
    if l not in SI:
        k = official(l) or trans(l)
        SI[l] = len(S)
        S.append([l, k or 0])
    tot[0] += 1
    if S[SI[l]][1]:
        tot[1] += 1
    else:
        miss[re.sub(r"[\d.]+", "#", l)] += 1
    return SI[l]


# ---- tree
G = T["groups"]
C = T["constants"]


def pos(v):
    gr = G[v["group"] - 1] if isinstance(G, list) else G[str(v["group"])]
    a = C["orbitAnglesByOrbit"][v["orbit"]][v["orbitIndex"]]
    r = C["orbitRadii"][v["orbit"]]
    return round(gr["x"] + r * math.sin(a)), round(gr["y"] - r * math.cos(a))


CLS = [c for c in T["classes"]]
nodes = {}
asc = collections.defaultdict(dict)
starts = {}


def fix(x):
    return x if isinstance(x, list) else [x[k] for k in sorted(x)] if isinstance(x, dict) else []


for k, v in t.items():
    if v.get("isOnlyImage") and not v.get("classesStart"):
        continue
    if "unlockConstraint" in v and "ascendancyName" not in v:
        continue
    if v.get("isQuestReward"):
        continue
    if v.get("classesStart"):
        for c in v["classesStart"]:
            starts[c] = int(k)
    x, y = pos(v)
    ty = (
        5
        if v.get("classesStart")
        else (
            2
            if v.get("isKeystone")
            else (
                1
                if v.get("isNotable")
                else 3 if v.get("isAttribute") else 4 if (v.get("isJewelSocket") or v.get("containJewelSocket")) else 0
            )
        )
    )
    o = {
        "x": x,
        "y": y,
        "t": ty,
        "n": v["name"],
        "k": NM.get(v["name"]) or alloc.get(int(k), 0),
        "s": [stat(z) for z in fix(v.get("stats", []))],
        "i": v.get("stringId"),
        "a": set(),
        "c": [v["group"], v["orbit"]],
    }
    if v.get("ascendancyName"):
        A = v["ascendancyName"]
        if v.get("isFreeAllocate") or v.get("isMultipleChoiceOption"):
            o["f"] = 1
        if v.get("isMultipleChoiceOption"):
            o["q"] = 1
            o["t"] = 1
        if v.get("variantRequirement"):
            o["v"] = 1
        if v.get("isOnlyWeaponSet"):
            o["m"] = 1
        if v.get("isAscendancyStart"):
            o["t"] = 5
        if isinstance(v.get("options"), list):
            o["o"] = [[z["name"], [stat(q) for q in fix(z["stats"])], z.get("effectId", 0), NM.get(z["name"], 0)] for z in v["options"]]
        asc[A][int(k)] = o
    else:
        if v.get("sinister") or v.get("isFreeAllocate"):
            continue
        if v.get("isSwitchable") and isinstance(v.get("options"), dict):
            o["w"] = {
                c: [z["name"], [stat(q) for q in fix(z.get("stats", []))], NM.get(z["name"], 0)]
                for c, z in v["options"].items()
                if "stats" in z
            }
        nodes[int(k)] = o
allA = {kk: (A, o) for A, d in asc.items() for kk, o in d.items()}
for k, v in t.items():
    k = int(k)
    for c in v["connections"]:
        j = c["id"]
        if k in nodes and j in nodes:
            nodes[k]["a"].add(j)
            nodes[j]["a"].add(k)
        elif k in allA and j in allA and allA[k][0] == allA[j][0]:
            allA[k][1]["a"].add(j)
            allA[j][1]["a"].add(k)
asc["Abyssal Lich"] = {}
for kk, o in asc["Lich"].items():
    o = dict(o, a=set(o["a"]))
    z = ((t[str(kk)].get("options") or {}) if isinstance(t[str(kk)].get("options"), dict) else {}).get("Abyssal Lich", {})
    if "name" in z:
        o["n"] = z["name"]
        o["k"] = NM.get(z["name"], 0)
        o["s"] = [stat(q) for q in fix(z.get("stats", []))]
    if o["t"] == 5:
        o["n"] = "Abyssal Lich"
        o["k"] = 0
    asc["Abyssal Lich"][kk] = o
# reachable only
seen = set(starts.values())
q = list(seen)
while q:
    for j in nodes[q.pop()]["a"]:
        if j not in seen:
            seen.add(j)
            q.append(j)
nodes = {k: v for k, v in nodes.items() if k in seen}


def pack(d):
    return [
        [
            k,
            o["x"],
            o["y"],
            o["t"],
            o["n"],
            o["k"],
            o["s"],
            sorted(o["a"]),
            o["i"],
            {z: o[z] for z in ("w", "f", "o", "c", "q", "v", "m") if z in o} or 0,
        ]
        for k, o in d.items()
    ]


# ---- gems
LV = lambda e: (lambda L: L if isinstance(L, list) else [L[k] for k in sorted(L)])(e["levels"])
ST = lambda L: [x.split(".")[1] for x in (L if isinstance(L, list) else [])]
act = []
sup = []
for v in g.values():
    e = sk.get(v["grantedEffectId"])
    if not e:
        continue
    if v["gemType"] != "Support":
        if v["name"] in ko["GEM"] and v["Tier"] > 0 and v["reqStr"] + v["reqDex"] + v["reqInt"] > 0:
            L = LV(e)
            l = L[min(19, len(L) - 1)]
            types = [x.split(".")[1] for x in e["skillTypes"]]
            mt = [x.split(".")[1] for x in (e.get("minionSkillTypes") or {})] if isinstance(e.get("minionSkillTypes"), dict) else []
            act.append(
                dict(
                    n=v["name"],
                    k=ko["GEM"][v["name"]],
                    id=v["gameId"],
                    ty=v["gemType"],
                    g=v["tagString"],
                    w=v.get("weaponRequirements", ""),
                    r=[v["reqStr"], v["reqDex"], v["reqInt"]],
                    T=v["Tier"],
                    st=types,
                    mt=mt,
                    d=e["description"],
                    sp=l.get("spiritReservationFlat", 0),
                    cs=e.get("castTime", 1),
                    cc=l.get("critChance", 0),
                )
            )
    else:
        if v["name"] not in ko["GEM"] or e.get("legacy"):
            continue
        sts = []
        ss = e["statSets"]
        ss = list(ss.values()) if isinstance(ss, dict) else ss
        for z in ss:
            for a in z.get("constantStats") or []:
                sts.append([a[0], a[1]])
            Lz = z.get("levels") or {}
            Lz = (Lz.get(1) if isinstance(Lz, dict) else Lz[0]) or {}
            for i, x in enumerate(z.get("stats") or []):
                val = Lz.get(i + 1) if isinstance(Lz, dict) else Lz[i] if i < len(Lz) else None
                sts.append([x, val if isinstance(val, (int, float)) else 0])
        l = LV(e)[0]
        sup.append(
            dict(
                n=v["name"],
                k=ko["GEM"][v["name"]],
                id=v["gameId"],
                f=v.get("gemFamily", v["name"]),
                q=ST(e["requireSkillTypes"]),
                x=ST(e["excludeSkillTypes"]),
                im=1 if e.get("ignoreMinionTypes") else 0,
                s=sts,
                T=v["Tier"],
                L=1 if e.get("isLineage") else 0,
                c=e.get("color"),
                d=e["description"],
                wt=list((e.get("weaponTypes") or {}).keys()),
                m=l.get("manaMultiplier", 0),
            )
        )
# ---- uniques
SLOT = dict(
    amulet="목걸이",
    belt="허리띠",
    body="갑옷",
    boots="장화",
    bow="무기",
    crossbow="무기",
    dagger="무기",
    focus="보조",
    gloves="장갑",
    helmet="투구",
    mace="무기",
    quiver="보조",
    ring="반지",
    sceptre="무기",
    shield="보조",
    spear="무기",
    staff="무기",
    sword="무기",
    talisman="무기",
    wand="무기",
    jewel="주얼",
    flask="호신부",
)
U = []
for f, L in un.items():
    if f not in SLOT:
        continue
    for r in L:
        ls = [x for x in r.split("\n") if x.strip()]
        name, base = ls[0], ls[1]
        if base not in bases:
            continue
        vs = [x[9:] for x in ls if x.startswith("Variant: ")]
        vs = vs or [x[9:] for x in ls if x.startswith("Version: ")]
        cur = next((i + 1 for i, x in enumerate(vs) if x.lower().startswith("current")), len(vs))
        src = next((x[8:] for x in ls if x.startswith("Source: ")), "")
        lvl = next(
            (int(m.group(1)) for x in ls for m in [re.match(r"Requires Level (\d+)", x)] if m),
            bases[base].get("req", {}).get("level", 0) if isinstance(bases[base].get("req"), dict) else 0,
        )
        mods = []
        raw = r
        for x in ls[2:]:
            if (
                re.match(
                    r"(Variant|Version|Source|League|Implicits|Requires|Sockets|Has Alt|Selected|LevelReq|Item Level|Quality|Unreleased|Corrupted|Limited|Radius|Crafted|Prefix|Suffix|Upgrade)",
                    x,
                )
                and ":" in x
                or x.startswith("Requires Level")
            ):
                continue
            m = re.search(r"\{(?:variant|version):([\d,]+)\}", x)
            if m and str(cur) not in m.group(1).split(","):
                continue
            x = re.sub(r"\{[^}]*\}", "", x)
            if x.strip():
                mods.append(stat(x))
        b = bases[base]
        if f == "flask" and "Charm" not in b["type"] + base:
            continue
        U.append(
            dict(
                n=name,
                k=ko["UNIQUE"].get(name, 0),
                b=base,
                bk=ko["ITEM"].get(base, 0),
                sl=SLOT[f],
                ty=b["type"],
                su=b.get("subType") or "",
                l=lvl,
                m=mods,
                raw=raw,
                src=re.sub(r"\w+\{([^}]*)\}", r"\1", src),
                lg=next((x[8:] for x in ls if x.startswith("League: ")), ""),
                alt=1 if any(x.startswith("Has Alt") for x in ls) else 0,
            )
        )
RK = {v: k for k, v in ko["ITEM"].items()}
for n, (kn, bk, sl, L) in json.load(open("input/xu.json")).items():
    U = [u for u in U if u["n"] != n]
    be = RK.get(bk, bk)
    bb = bases.get(be, {})
    for e_, k_ in L:
        REST[e_] = k_
    U.append(
        dict(
            n=n,
            k=kn,
            b=be,
            bk=bk,
            sl=sl,
            ty=bb.get("type", ""),
            su=bb.get("subType") or "",
            l=(bb.get("req") or {}).get("level", 0) if isinstance(bb.get("req"), dict) else 0,
            m=[stat(e_) for e_, _ in L],
            raw="\n".join([n, be] + [e_ for e_, _ in L]),
            src="",
            lg="",
            alt=0,
        )
    )
# ---- bases (best normal base per type)
B = collections.defaultdict(list)
for n, b in bases.items():
    if n not in ko["ITEM"] or b.get("hidden") or n.startswith("Runemastered") or "Runeforged" in n:
        continue
    lv = (b.get("req") or {}).get("level", 0) if isinstance(b.get("req"), dict) else 0
    w = b.get("weapon") or {}
    a = b.get("armour") or {}
    dps = 0
    if w:
        tot_ = sum((w.get(z + "Min", 0) + w.get(z + "Max", 0)) / 2 for z in ("Physical", "Fire", "Cold", "Lightning", "Chaos"))
        dps = tot_ * w.get("AttackRateBase", 1)
    df = (
        a.get("Armour", a.get("ArmourBaseMax", 0))
        + a.get("Evasion", a.get("EvasionBaseMax", 0))
        + 3 * a.get("EnergyShield", a.get("EnergyShieldBaseMax", 0))
        if a
        else 0
    )
    B[b["type"] + "|" + (b.get("subType") or "")].append(
        [
            n,
            ko["ITEM"][n],
            lv,
            round(dps, 1),
            round(df),
            b.get("implicit", "") if isinstance(b.get("implicit"), str) else "",
            w.get("CritChanceBase", 0),
        ]
    )
BB = {}
for k, L in B.items():
    BB[k] = sorted([z for z in L if "Cannot load" not in z[5] and not (z[3] and not z[6])], key=lambda z: (-z[3], -z[2], -z[4]))[:4]
classes = [
    dict(
        n=c["name"],
        iid=c["integerId"],
        at=[c["base_str"], c["base_dex"], c["base_int"]],
        st=starts[c["name"]],
        as_=[[a["name"], a["internalId"]] for a in c["ascendancies"]],
    )
    for c in CLS
]
used = collections.Counter()
VA = {v["gameId"]: [v["variantId"], v["grantedEffectId"]] for v in g.values()}
for z in act + sup:
    z["v"], z["e"] = VA[z["id"]]
XN = [
    "Prismatic Ring",
    "Amethyst Ring",
    "Iron Ring",
    "Solar Amulet",
    "Amber Amulet",
    "Jade Amulet",
    "Lapis Amulet",
    "Hallowed Sceptre",
    "Rattling Sceptre",
    "Pyrophyte Staff",
    "Gelid Staff",
    "Chiming Staff",
    "Ashen Staff",
    "Voltaic Staff",
    "Dark Staff",
    "Withered Wand",
    "Primordial Wand",
    "Galvanic Wand",
    "Frigid Wand",
    "Searing Wand",
    "Bone Wand",
    "Attuned Wand",
    "Rawhide Belt",
]
X = {n: [n, ko["ITEM"].get(n, n), (bases[n].get("req") or {}).get("level", 0) if isinstance(bases[n].get("req"), dict) else 0] for n in XN}
GC = {}
for o in list(nodes.values()):
    gr = G[o["c"][0] - 1] if isinstance(G, list) else G[str(o["c"][0])]
    GC[o["c"][0]] = [round(gr["x"]), round(gr["y"])]
D = dict(
    GC=GC,
    OR=C["orbitRadii"],
    X=X,
    ASC=open("input/asc.txt").read(),
    SPI=open("input/spirit.txt").read(),
    S=S,
    N=pack(nodes),
    A={k: pack(v) for k, v in asc.items()},
    G=act,
    P=sup,
    U=U,
    B=BB,
    C=classes,
)
# POST
D["K"] = {}
for k, v in t.items():
    for c in v["connections"]:
        o_ = c.get("orbit", 0)
        if o_ and abs(o_) < len(C["orbitRadii"]):
            D["K"][f"{k}_{c['id']}"] = o_
D["BG"] = {
    a["name"]: [round(a["background"]["x"]), round(a["background"]["y"])] for c in CLS for a in c["ascendancies"] if a.get("background")
}
NM.update(X2)
for s in S:
    if s[1]:
        s[1] = re.sub(r"\[[^\]|]*\|([^\]]*)\]", r"\1", s[1])
        m = re.match(r"(.*: )([A-Z][A-Za-z', ]+)$", s[1])
        if m and m[2] in NM:
            s[1] = m[1] + NM[m[2]]
for u in D["U"]:
    u["k"] = u["k"] or NM.get(u["n"], 0)
for n in D["N"]:
    n[5] = n[5] or NM.get(n[4], 0)
for a, v in D["A"].items():
    for n in v:
        n[5] = n[5] or NM.get(n[4]) or P1[0].get("A:" + n[4], 0)
BB = {"Dark Staff": "어둠의 지팡이", "Hallowed Sceptre": "거룩한 셉터", "Primordial Wand": "태고의 마법봉"}
for L in list(D["B"].values()) + [list(D["X"].values())]:
    for z in L:
        if z[0] in BB:
            z[1] = BB[z[0]]
D["CN"] = {k[2:]: v for k, v in P1[0].items() if k[:2] in ("C:", "A:")}
json.dump([D], open("data.json", "w"), ensure_ascii=False, separators=(",", ":"))
print(
    len(nodes),
    {k: len(v) for k, v in asc.items()},
    len(act),
    len(sup),
    len(U),
    len(S),
    "tr",
    sum(1 for x in S if x[1]),
    tot,
    len(json.dumps(D, ensure_ascii=False).encode()),
)
print("nokoU", [u["n"] for u in U if not u["k"]][:30])
print({k: v[:2] for k, v in BB.items()})
notk = [o for o in nodes.values() if o["t"] == 1]
print("notables ko", sum(1 for o in notk if o["k"]), len(notk))
json.dump(miss.most_common(), open("/tmp/poe2patch/miss.json", "w"))
