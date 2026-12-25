# 마법사의 피: PoB 자료는 유산이 하나만 남고 필요 없는 줄이 섞여 있어서 실제 모양(유산 4개)으로 고친다
import json

KO = {
    "Silver": "은의 유산: 스킬 속도 30% 증가",
    "Bismuth": "비스무트의 유산: 모든 원소 저항 +45%",
    "Quicksilver": "수은의 유산: 이동 속도 30% 증가",
    "Sulphur": "유황의 유산: 피해 60% 증가",
}
D = json.load(open("data.json"))
d = D[0]
S = d["S"]
h = {}
for i, s in enumerate(S):
    h.setdefault(s[0], i)


def g(t, k):
    if t not in h:
        h[t] = len(S)
        S.append([t, k])
    S[h[t]][1] = k
    return h[t]


u = [u for u in d["U"] if u["n"] == "Mageblood"][0]
if "Legacy of Topaz" in h:
    S[h["Legacy of Topaz"]][1] = "토파즈의 유산"
u["m"] = (
    [h["Has (1-2) Charm Slot"], h["20% of Flask Recovery applied Instantly"]]
    + [g("Legacy of " + k, v) for k, v in KO.items()]
    + [h["All Mage's Legacies have (25-50)% increased effect per duplicate Mage's Legacy you have"]]
)
u["alt"] = 0
p = [u for u in d["U"] if u["n"] == "Pale Sovereign's Demand"][0]
p["m"] = [
    g("Grants a random Lesser Affinity", "무작위 하위 친화력 1개 부여"),
    g("Grants a random Moderate Affinity", "무작위 중위 친화력 1개 부여"),
    g("Grants (0-1) random Greater Affinity", "무작위 상위 친화력 (0-1)개 부여"),
]
json.dump(D, open("data.json", "w"), ensure_ascii=False, separators=(",", ":"))
