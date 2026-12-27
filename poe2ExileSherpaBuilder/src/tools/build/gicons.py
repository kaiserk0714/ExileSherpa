# 젬 목록에 없는 전직·장비 스킬 그림: skills.json의 경로를 icons.json의 x에 넣는다
import json, os, re

I = json.load(open("../../dist/icons.json"))
key = lambda n: re.sub(r"[^a-z0-9]", "", n.lower())
have = {key(n) for n in I["g"]}
u = {v: i for i, v in enumerate(I["u"])}
I["x"] = {}
for n, v in json.load(open("skills.json"))["G"].items():
    if key(n) in have or not v.get("i") or not os.path.exists("../../dist/img/" + v["i"]):
        continue
    p = "https://cdn.poe2db.tw/image/" + v["i"]
    if p not in u:
        u[p] = len(I["u"])
        I["u"].append(p)
    I["x"][key(n)] = u[p]
print("부여 스킬 그림", len(I["x"]))
json.dump(I, open("../../dist/icons.json", "w"), separators=(",", ":"))
