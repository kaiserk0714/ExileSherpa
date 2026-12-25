# 새로 만든 자료(data.new.json)에서 패시브 트리, 전직, 새 무기 베이스만 옮긴다. 젬과 고유는 손질한 값이 많아 이전 자료(data.prev.json)를 지킨다
import json, re

PA = json.load(open("/tmp/poe2patch/data.prev.json"))
a = PA[0]
b = json.load(open("/tmp/poe2patch/data.new.json"))[0]
SI = {s[0]: i for i, s in enumerate(a["S"])}
SB = b["S"]
KO = json.load(open("input/patch_ko.json"))
NK = KO["names"]
LK = KO["lines"]
miss = []


def sid(i):
    e, k = SB[i][:2]
    if e.replace("Cooldown use", "Cooldown Use") in SI:
        e = e.replace("Cooldown use", "Cooldown Use")
    if e in LK:
        k = LK[e]
    if e not in SI:
        if not k:
            miss.append(e)
        SI[e] = len(a["S"])
        a["S"].append([e, k] + list(SB[i][2:]))
    return SI[e]


def node(n):
    n = list(n)
    n[6] = [sid(i) for i in n[6]] if len(n) > 6 and isinstance(n[6], list) else n[6]
    if n[4] in NK:
        n[5] = NK[n[4]]
    if len(n) > 9:
        x = json.loads(json.dumps(n[9]))
        for c in x.get("w", {}).values():
            c[1] = [sid(i) for i in c[1]]
        for o in x.get("o", []):
            o[1] = [sid(i) for i in o[1]]
        n[9] = x
    if n[3] != 5 and n[4] and not n[5]:
        miss.append("이름 " + n[4])
    return n


on = {n[0]: n for n in a["N"]}


def keep(n):
    n = node(n)
    o = on.get(n[0])
    if o and o[4] == n[4] and o[5] and n[4] not in NK:
        n[5] = o[5]
    return n


a["N"] = [keep(n) for n in b["N"]]
for c in b["A"]:
    o = {n[0]: n for n in a["A"][c]}
    L = []
    for n in b["A"][c]:
        n = node(n)
        if n[0] in o and o[n[0]][4] == n[4]:
            n[5] = o[n[0]][5]
        L.append(n)
    a["A"][c] = L
a["GC"] = b["GC"]
a["OR"] = b["OR"]
for k in ("K", "WB"):
    for q in b[k]:
        a[k].setdefault(q, b[k][q])
for q in b["DF"]:
    a["DF"].setdefault(q, b["DF"][q])
a["V"] = {**a["V"], **b["V"]}  # p(게임 패치 번호)는 이 파일에 없으므로 이어받는다. 새 패치면 data.json에서 직접 고친다
json.dump(PA, open("data.json", "w"), ensure_ascii=False, separators=(",", ":"))
print("한글 필요", sorted(set(miss)))
