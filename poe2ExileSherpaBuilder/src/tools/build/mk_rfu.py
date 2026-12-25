# 고유마다 나오는 룬벼림 결과를 rf.json의 "@u"에 넣는다 (rf_uniq.json: 결과, 고유, 재료 베이스)
import json

RF = json.load(open("rf.json"))
RF.pop("@u", None)
D = json.load(open("../../dist/data.json"))[0]
UB = {}
for u in D["U"]:
    UB.setdefault(u["n"], u["b"])
Q = {}
miss = []
no = []
for res, u, b in json.load(open("input/rf_uniq.json")):
    if u not in UB:
        no.append(u)
        continue
    Q.setdefault(u, {}).setdefault((res, b), 0)
    Q[u][(res, b)] += 1
O = {}
E = json.load(open("input/rf_extra.json"))
XT = {z[0]: z[1:] for z in E["x"]}
for u, q in Q.items():
    L = []
    b0 = UB[u]
    B0 = E["b"].get(b0, [])
    for (res, b), n in q.items():
        H = [z for z in RF.get(b, RF.get(b0, [])) if z[0] == res] or [z for z in RF.get(b0, []) if z[0] == res]
        if u == "Geofri's Sanctuary":
            H = [z for z in H if z[1][2] == 88] or H
        if u == "Olrovasara":
            H = H[:3]
        if u == "Mjölner":
            H = H[3:]
        if u in XT:
            H = [XT[u]]
        if not H:
            miss.append((u, res, b))
        for z in H:
            y = z[:6] + [[t for t in z[4] if t not in B0], [t for t in B0 if t not in z[4]]]
            if y not in L:
                L.append(y)
    if u == "Quill Rain" and len(L) < 2:
        t = "Projectiles have 50% chance for an additional Projectile when Forking"
        z = json.loads(json.dumps(L[0]))
        z[3][0] = [44, 81]
        z[3][5] = 1.4
        z[4] = [t]
        z[5] = 55
        z[6] = [t]
        L.append(z)
    L.sort(key=lambda z: not z[0].startswith("Runem"))
    for y in L:
        y.append(E["rq"].get(u) or E["q"].get(f"{y[0]}|{y[5]}|{y[1][0]}") or 0)
    if L:
        O[u] = L
RF["@u"] = O
json.dump(RF, open("rf.json", "w"), separators=(",", ":"), ensure_ascii=False)
print("고유 룬벼림", len(O), "결과 없음", miss, "이름 없음", sorted(set(no)), "결과 여럿", sum(len(v) > 1 for v in O.values()))
