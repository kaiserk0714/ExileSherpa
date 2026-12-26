# 전직·장비가 주는 스킬과 기본 공격 가운데 주력으로 쓸 수 있는 것(직접 써서 때리는 스킬)을 data.json의 GR에 굽는다
import json, re, sys, os

T = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, T + "/../patch")
import luap
from gemdata import gem, lst

P = "/home/claude/src/pob/src/Data/"
sk = {}
for f in ("other", "act_dex", "act_int", "act_str"):
    sk.update(luap.skills(P + f"Skills/{f}.lua"))
gems = luap.ret(P + "Gems.lua")
D0 = json.load(open("data.json"))
D = D0[0]
have = {g["n"] for g in D["G"]}
R = re.compile(r"Grants Skill: (?:Level \(?[\d-]+\)? )?(.+)$")
nko = lambda t: re.sub(r"^스킬 부여: (?:레벨 \(?[\d-]+\)? |\(?[\d-]+\)?레벨 )?", "", t)
src, ko = {}, {}
def add(i, k, v):
    m = R.match(D["S"][i][0])
    if m:
        src.setdefault(m[1], {}).setdefault(k, []).append(v)
        ko.setdefault(m[1], nko(D["S"][i][1] or "") or m[1])
for u in D["U"]:
    for i in u["m"]:
        add(i, "u", u["n"])
for a, L in D["A"].items():
    for n in L:
        for i in n[6]:
            add(i, "a", n[0])
        for o in ((n[9] if len(n) > 9 and isinstance(n[9], dict) else {}).get("o") or []):
            for i in o[1]:
                add(i, "a", n[0])
DEF = {"Quarterstaff Strike": "기본 공격(육척봉)", "Sword Slash": "기본 공격(검)", "Mace Strike": "기본 공격(철퇴)", "Dagger Stab": "기본 공격(단검)",
       "Spear Stab": "기본 공격(창)", "Bow Shot": "기본 공격(활)", "Crossbow Shot": "기본 공격(쇠뇌)"}
by = {}
for g in gems.values():
    if isinstance(g, dict) and g.get("grantedEffectId") in sk:
        by.setdefault(g["name"], []).append(g)
out, no = [], []
for n in [*src, *DEF]:
    if n in have or n not in by or n in ("Raise Shield", "Parry"):
        continue
    g = by[n][0]
    e = sk[g["grantedEffectId"]]
    st = [a.split(".")[1] for a in (e.get("skillTypes") or {})]
    c = gem(e)
    c["p"] = [p for p in c["p"] if p.get("bm") or p["d"] or p["dot"]]
    if not c["p"] or not ("Attack" in st or "Spell" in st) or {"Triggered", "Persistent", "Minion", "Meta", "SummonsTotem"} & set(st) or ("Trigger" in g.get("tagString", "") and n != "Shred"):
        no.append(n)
        continue
    w = set()
    for q in by[n] if n in DEF else [g]:
        w |= set(sk[q["grantedEffectId"]].get("weaponTypes") or {})
    # PoB의 Staff는 육척봉이고 None은 맨손이다
    w = ["Any Martial Weapon"] if len(w) > 6 else sorted({"Staff": "Quarterstaff", "None": "Unarmed"}.get(z, z) for z in w)
    el = [t for t in ("Fire", "Cold", "Lightning", "Chaos") if t in st]
    x = {"n": n, "k": ko.get(n) or DEF[n], "id": g["gameId"], "ty": "Attack" if "Attack" in st else "Spell",
         "g": ", ".join(dict.fromkeys([*[t for t in g.get("tagString", "").split(", ") if t], *(el or [])])) or "Physical",
         "w": ", ".join(w), "r": [0, 0, 0], "T": 1, "st": st, "mt": [], "d": e.get("description", ""), "sp": 0,
         "cs": e.get("castTime", 1), "cc": 0, "v": "", "e": g["grantedEffectId"], "c": c, "gr": src.get(n) or {"d": 1}}
    if n in DEF:
        x["ids"] = [q["gameId"] for q in by[n]]
        x["eid"] = [q["grantedEffectId"] for q in by[n]]
        # 쌍수 기본 공격은 공격 속도가 더 빠르다
        x["das"] = max(gem(sk[i])["as"] for i in x["eid"])
    out.append(x)
# PoB 대조로 붙인 값(pob-check/mkpx.py)은 이어받는다
old = {(g["n"], p["l"]): p for g in D.get("GR", []) for p in g["c"]["p"]}
for x in out:
    for p in x["c"]["p"]:
        o = old.get((x["n"], p["l"]), {})
        p.update({k: o[k] for k in ("fl", "px", "hr", "hf", "hm", "nc", "nh1", "cf") if k in o})
D["GR"] = out
json.dump(D0, open("data.json", "w"), ensure_ascii=False, separators=(",", ":"))
print("전직·장비 스킬", len(out), "뺀 것", len(no), file=sys.stderr)
if len(sys.argv) > 1:
    for x in out: print(x["n"], x["k"], x["w"], x["g"], x["gr"], [p["l"] for p in x["c"]["p"]])
    print(no)
