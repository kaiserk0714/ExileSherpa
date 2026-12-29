import pickle, json, re, luap
from gemdata import gem, lst, part

g, sk, un, b = pickle.load(open("/tmp/poe2patch/d.pkl", "rb"))
P = "/home/claude/src/pob/src/Data/"
msk = luap.skills(P + "Skills/minion.lua")
mt = open(P + "Minions.lua").read()
M = {}
for k, x in (lambda p: zip(p[1::2], p[2::2]))(re.split(r'(?m)^minions\["([^"]+)"\] = ', mt)):
    try:
        M[k] = luap.P(luap.toks(x)).val()
    except Exception as e:
        print("M", k, e)
misc = open(P + "Misc.lua").read()
tab = lambda n: [float(z) for z in re.search(r"data\." + n + r" = \{([^}]*)\}", misc).group(1).split(",") if z.strip()]
D = json.load(open("data.json"))[0]
C = {}
for x in D["G"]:
    e = sk[x["e"]]
    c = gem(e)
    has = lambda c: any(p.get("bm") or p["d"] or p["dot"] for p in c["p"])
    if not has(c):
        gv = next(v for v in g.values() if v["gameId"] == x["id"])
        for i in range(1, 5):
            z = sk.get(gv.get(f"additionalGrantedEffectId{i}", ""))
            if z and not z.get("support"):
                q = gem(z)
                if has(q):
                    q["p"] = [p for p in q["p"] if p.get("bm") or p["d"] or p["dot"]]
                    q["cd"] = q["cd"] or c["cd"]
                    c = q
                    x["mt"] = sorted(set(x["mt"]) | {a.split(".")[1] for a in z["skillTypes"]})
                    break
    ml = e.get("minionList")
    if ml:
        for mn in lst(ml):
            m = M.get(mn)
            if not m:
                continue
            for s in lst(m["skillList"]):
                z = msk.get(s) or sk.get(s)
                if not z:
                    continue
                q = gem(z)
                q["p"] = [
                    p
                    for p in q["p"]
                    if p["l"] != "Hidden" and not any(k[0] in ("base_deal_no_damage", "display_statset_no_hit_damage") for k in p["k"])
                ]
                if q["p"] and (q["p"][0]["at"] or q["p"][0]["d"]):
                    c["m"] = {
                        "dm": m["damage"],
                        "at": m["attackTime"],
                        "ig": 1 if m.get("baseDamageIgnoresAttackSpeed") else 0,
                        "cc": m.get("critChance", 5),
                        "n": z["name"],
                        "g": q,
                    }
                    break
            if "m" in c:
                break
    x["c"] = c
wb = {}
for v in b.values():
    w = v.get("weapon")
    if w:
        wb.setdefault(
            v["name"],
            [[w.get(t + "Min", 0), w.get(t + "Max", 0)] for t in ("Physical", "Fire", "Cold", "Lightning", "Chaos")]
            + [w.get("AttackRateBase", 1), w.get("CritChanceBase", 5), w.get("ReloadTimeBase", 0)],
        )
D["WB"] = wb
D["PD"] = [v.get(1, v.get("1", 0)) if isinstance(v, dict) else v[0] for v in lst(lst(sk["TriggeredDecayingHexPlayer"]["statSets"])[0]["levels"])]
D["ML"] = [round(x) for x in tab("monsterLifeTable")]
D["MA"] = [round(x) for x in tab("monsterArmourTable")]
D["ME"] = [round(x) for x in tab("monsterEvasionTable")]
D["AD"] = [round(x, 1) for x in tab("monsterAllyDamageTable")]
# 적(몬스터)이 플레이어를 때리는 피해 추정(역방향)에 사용. engine/calc.js FOE/foeHit 참고
D["MD"] = [round(x, 1) for x in tab("monsterDamageTable")]
# 고유 아이템 raw 외 데이터 저장
by = {}
for k, v in sk.items():
    by.setdefault(v.get("name"), []).append((0 if v.get("fromItem") else 1, k))
D["GS"] = {}
for u in D["U"]:
    for i in u["m"]:
        m = re.match(r"Grants Skill: (?:Level \(.*?\) )?(.+)$", D["S"][i][0])
        if not m or m[1] in D["GS"] or m[1] in ("Raise Shield", "Parry", "Spear Throw") or m[1] not in by:
            continue
        e = sk[min(by[m[1]])[1]]
        q = gem(e)
        st = [a.split(".")[1] for a in (e.get("skillTypes") or {})]
        q["p"] = [p for p in q["p"] if p.get("bm") or p["d"] or p["dot"]]
        el = [t for t in ("Fire", "Cold", "Lightning", "Chaos") if t in st]
        ko_ = D["S"][i][1] or ""
        D["GS"][m[1]] = {
            "c": q,
            "st": st,
            "g": ", ".join(el or ["Physical"]),
            "d": e.get("description", ""),
            "k": re.sub(r"^.*?: (레벨 \(.*?\) |\(.*?\)레벨 )?", "", ko_) or m[1],
        }
import os
import glob as _g

for f in _g.glob("/home/claude/src/pob/src/Data/Skills/sup_*.lua"):
    for b in re.split(r'\nskills\["', open(f).read())[1:]:
        n = re.search(r'name = "([^"]+)"', b)
        m = re.search(r"spiritReservationFlat = (\d+)", b)
        r = re.search(r"reservationMultiplier = (-?\d+)", b)
        if n and (m or r):
            for p in D["P"]:
                if p["n"] == n[1]:
                    if m:
                        p["a"] = int(m[1])
                    if r:
                        p["rm"] = int(r[1])
json.dump([D], open("data.json", "w"), ensure_ascii=False, separators=(",", ":"))
import os

print(os.path.getsize("data.json"))
for n in [
    "Lightning Arrow",
    "Spark",
    "Essence Drain",
    "Skeletal Arsonist",
    "Raise Zombie",
    "Viper Strike",
    "Explosive Grenade",
    "Earthquake",
]:
    x = next(x for x in D["G"] if x["n"] == n)
    print(
        n,
        json.dumps(
            {
                k: (
                    v
                    if k != "p"
                    else [
                        {
                            kk: (
                                vv
                                if kk not in ("bm", "d", "dot")
                                else (
                                    {
                                        a: [z[19] if len(z) > 19 else z for z in w] if isinstance(w[0], list) else w[19]
                                        for a, w in vv.items()
                                    }
                                    if isinstance(vv, dict)
                                    else vv[19:22]
                                )
                            )
                            for kk, vv in p.items()
                        }
                        for p in v
                    ]
                )
                for k, v in x["c"].items()
            }
        )[:900],
    )
print(
    "no dmg:",
    [x["n"] for x in D["G"] if not any(p.get("bm") or p["d"] or p["dot"] for p in x["c"]["p"]) and "m" not in x["c"] and not x["sp"]],
)
