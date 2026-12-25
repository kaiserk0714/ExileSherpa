import pickle, json, re, luap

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
lst = lambda x: x if isinstance(x, list) else [x[k] for k in sorted(x)] if isinstance(x, dict) else []
KEEP = re.compile(
    r"convert_to|gain_as|_damage_\+%_final$|_damage_\+%_final_while_dual|poison_effect|bleeding_effect|ignite_effect|on_hit$|chance_to_poison|inflict_bleeding|show_average|both_weapons|no_hit_damage|deal_no_damage|number_of_projectiles$|detonation_time|earthquakes_allowed|cooldown|damage_%_as_|global_always_hit|critical_strike|attack_speed_\+%|cast_speed_\+%|treat_enemy"
)


def part(e, s, L):
    ls = lst(s.get("levels"))
    st = s.get("stats") or []
    st = st if isinstance(st, list) else []
    o = {"l": s["label"], "k": [[a, v] for a, v in (s.get("constantStats") or []) if KEEP.search(a)], "d": {}, "dot": {}}
    n = max(len(L), len(ls))
    n = min(n, 40)
    bf = s.get("baseFlags") or {}
    if bf.get("hit") is False:
        o["nh"] = 1
    o["at"] = 1 if bf.get("attack") else 0
    bm = []
    cc = []
    for i in range(n):
        gl = L[min(i, len(L) - 1)]
        q = ls[min(i, len(ls) - 1)] if ls else {}
        bm.append(q.get("baseMultiplier", gl.get("baseMultiplier", 0)) if isinstance(q, dict) else gl.get("baseMultiplier", 0))
        cc.append((q.get("critChance") if isinstance(q, dict) else 0) or gl.get("critChance", 0))
    if any(bm):
        o["bm"] = bm
    if any(cc):
        o["cc"] = cc[min(19, n - 1)]
    seen = set()
    for idx, x in enumerate(st):
        m = re.fullmatch(r"spell_(minimum|maximum)_base_(\w+)_damage", x)
        m2 = re.fullmatch(r"base_(\w+)_damage_to_deal_per_minute", x)
        if not (m or m2 or KEEP.search(x)):
            continue
        vals = []
        for q in ls[:40]:
            v = q.get(idx + 1, 0) if isinstance(q, dict) else (q[idx] if idx < len(q) else 0)
            it = q.get("statInterpolation") if isinstance(q, dict) else None
            if it and idx < len(it) and it[idx] == 3:
                al = q["actorLevel"]
                v = round(
                    v
                    * 3.885209
                    * (s.get("baseEffectiveness") or 1)
                    * (1 + (s.get("incrementalEffectiveness") or 0) * (al - 1))
                    * (1 + (s.get("damageIncrementalEffectiveness") or 0)) ** (al - 1)
                )
            vals.append(v)
        if m:
            a = o["d"].setdefault(m.group(2), [[], []])
            j = 0 if m.group(1) == "minimum" else 1
            a[j] = [p + q for p, q in zip(a[j], vals)] if a[j] else vals
        elif m2:
            o["dot"][m2.group(1)] = vals
        else:
            o["k"].append([x, (vals[min(19, len(vals) - 1)] if vals else 1) or 1])
    return o


def gem(e, minion=False):
    L = lst(e["levels"])
    l = L[min(19, len(L) - 1)]
    r = {
        "ct": e.get("castTime", 1),
        "as": l.get("attackSpeedMultiplier", 0),
        "aa": l.get("additionalAttackTime", 0),
        "cd": l.get("cooldown", 0),
        "us": l.get("storedUses", 1),
        "p": [part(e, s, L) for s in lst(e["statSets"])],
    }
    return r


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
D["MA"] = [round(x) for x in tab("monsterArmourTable")]
D["ME"] = [round(x) for x in tab("monsterEvasionTable")]
D["AD"] = [round(x, 1) for x in tab("monsterAllyDamageTable")]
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
