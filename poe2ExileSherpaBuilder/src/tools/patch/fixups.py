# build.py, calcdata.py 다음에 돌린다. 원본에서 바로 안 나오는 값은 이전 자료(data.prev.json)에서 이어받고, 이어받을 것이 없는 새 항목은 알려 준다
import json, re, pickle

g, sk, un, bases = pickle.load(open("/tmp/poe2patch/d.pkl", "rb"))
D = json.load(open("data.json"))[0]
O = json.load(open("/tmp/poe2patch/data.prev.json"))[0]
misc = open("/home/claude/src/pob/src/Data/Misc.lua").read()


def tab(n):
    return [round(float(z)) for z in re.search(r"data\." + n + r" = \{([^}]*)\}", misc)[1].split(",") if z.strip()]


D["AT"] = tab("monsterAilmentThresholdTable") if "monsterAilmentThresholdTable" in misc else O["AT"]
D["DF"] = {}
for k, v in bases.items():
    a = v.get("armour")
    if a:
        D["DF"][v.get("name") or k] = [
            a.get("Armour", a.get("ArmourBaseMin", 0)) or 0,
            a.get("Evasion", a.get("EvasionBaseMin", 0)) or 0,
            a.get("EnergyShield", a.get("EnergyShieldBaseMin", 0)) or 0,
        ] + [a.get("BlockChance") or 0]
if json.dumps(D["DF"], sort_keys=True) != json.dumps(O["DF"], sort_keys=True):
    df = [k for k in set(D["DF"]) | set(O["DF"]) if D["DF"].get(k) != O["DF"].get(k)]
    print("방어구 베이스가 달라짐", len(df), [(k, O["DF"].get(k), D["DF"].get(k)) for k in df[:5]])
D["BC"] = O["BC"]
D["BT"] = O["BT"]
S = {s[0]: i for i, s in enumerate(D["S"])}


def sid(l, k):
    if l not in S:
        S[l] = len(D["S"])
        D["S"].append([l, k])
    return S[l]


for s in D["S"]:
    if s[0].startswith("nSkills used"):
        s[0] = s[0][1:]
S = {s[0]: i for i, s in enumerate(D["S"])}
OS = O["S"]
on = {n[0]: n for n in O["N"]}
# 머리말이 딸린 묶음 옵션은 이전에 펼쳐 둔 문구를 쓴다
for n in D["N"]:
    q = on.get(n[0])
    if q and any(re.match(r"(Overgrown Totems|Storm and Plant Spells): ", OS[i][0]) for i in q[6]):
        n[6] = [sid(*OS[i]) for i in q[6]]
og = {x["n"]: x for x in O["G"]}
# 레벨 보너스는 젬 태그(lt)로 맞춘다
GL = open("/home/claude/src/pob/src/Data/Gems.lua").read()
for x in D["G"]:
    m = re.search(r'name = "' + re.escape(x["n"]) + r'",.*?tags = \{(.*?)\}', GL, re.S)
    if m:
        x["lt"] = sorted(set(re.findall(r"(\w+) = true", m[1])) - {"strength", "dexterity", "intelligence", "grants_active_skill"})
new = []
for x in D["G"]:
    y = og.get(x["n"])
    if not y:
        new.append(x["n"])
        continue
    if "CrossbowAmmoSkill" in x["st"]:
        x["st"] = x["st"] + [z for z in y["st"] if z not in x["st"]]
    for p in x["c"]["p"]:
        q = next((z for z in y["c"]["p"] if z["l"] == p["l"]), None)
        if q:
            for f in ("sg", "sgd"):
                if f in q:
                    p[f] = q[f]
op = {x["n"]: x for x in O["P"]}
for x in D["P"]:
    y = op.get(x["n"])
    if y:
        for f in ("a", "rm"):
            if f in y and f not in x:
                x[f] = y[f]
    else:
        new.append(x["n"])
print("새 젬(투사체 수, 볼트 수를 손으로 확인)", new)
print("없어진 젬", [n for n in list(og) + list(op) if n not in {x["n"] for x in D["G"] + D["P"]}])
import subprocess

D["V"] = {
    "d": subprocess.run(["git", "-C", "/home/claude/src/pob", "log", "-1", "--format=%cs"], capture_output=True, text=True).stdout.strip()
}
json.dump([D], open("data.json", "w"), ensure_ascii=False, separators=(",", ":"))
