# 장비·전직이 주는 버프 스킬의 레벨별 수치를 data.json의 GB에 굽는다 (PoB Skills/*.lua)
# 쓰는 법: python3 tools/build/gbuff.py [PoB src 경로]   (data 폴더에서 실행)
import json, sys, os
T = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, T + "/../patch")
import luap

P = (sys.argv[1] if len(sys.argv) > 1 else "/home/claude/src/pob/src") + "/Data/"
sk = {}
for f in ("other", "act_dex", "act_int", "act_str"):
    sk.update({k: v for k, v in luap.skills(P + f"Skills/{f}.lua").items() if v})
lst = lambda x: x if isinstance(x, list) else [x[k] for k in sorted(x)] if isinstance(x, dict) else []
# 화면 이름 → PoB 스킬, 쓰는 스탯
W = {
    "Purity of Fire": ("PurityOfFirePlayer", ["base_skill_buff_fire_damage_resistance_%_to_apply"]),
    "Purity of Ice": ("PurityOfIcePlayer", ["base_skill_buff_cold_damage_resistance_%_to_apply"]),
    "Purity of Lightning": ("PurityOfLightningPlayer", ["base_skill_buff_lightning_damage_resistance_%_to_apply"]),
    "Impurity": ("ImpurityPlayer", ["base_skill_buff_chaos_damage_resistance_%_to_apply"]),
    "Discipline": ("DisciplinePlayer", ["base_skill_buff_total_maximum_energy_shield_+_to_apply"]),
    "Transience": ("TransiencePlayer", ["base_skill_aura_buff_cooldown_recovery_speed_+%_to_apply", "base_skill_aura_buff_skill_speed_+%_to_apply"]),
    "Warmth": ("WarmthPlayer", ["base_skill_buff_life_regeneration_rate_per_minute_to_apply", "base_skill_buff_damage_taken_goes_to_life_%_to_apply", "base_skill_buff_damage_taken_goes_to_mana_%_to_apply"]),
    "Unbound Avatar": ("UnboundAvatarPlayer", ["ailment_bearer_elemental_damage_+%_final"]),
    "Pinnacle of Power": ("PinnacleOfPowerPlayer", ["elemental_power_elemental_damage_+%_final_per_power_charge"]),
    "Oaksworn Flame": ("OakswornFlamePlayer", ["skill_leylines_all_damage_%_to_gain_as_fire"]),
    "Blessing of Lunaris": ("BlessingOfLunarisPlayer", ["blessing_of_lunaris_spell_damage_%_to_gain_as_cold_damage"]),
    "Archon of Chayula": ("ArchonOfChayulaPlayer", ["archon_of_chayula_physical_and_chaos_damage_+%_final"]),
    "Align Fate": ("AlignFatePlayer", ["spellflux_spell_damage_+%_final_if_matching_flux_cast"]),
}
out = {}
for n, (k, want) in W.items():
    o = {}
    for s in lst(sk[k].get("statSets")):
        st = [x for x in lst(s.get("stats")) if isinstance(x, str)]
        for c in lst(s.get("constantStats")):
            if isinstance(c, list) and len(c) > 1 and c[0] in want:
                o.setdefault(c[0], [c[1]] * 40)
        for j, x in enumerate(st):
            if x not in want or x in o:
                continue
            v = []
            for q in lst(s.get("levels"))[:40]:
                a = [q[i] for i in sorted(i for i in q if isinstance(i, int))] if isinstance(q, dict) else []
                v.append(a[j] if j < len(a) else 0)
            o[x] = v
    miss = [x for x in want if x not in o]
    if miss:
        print("빠짐", n, miss, file=sys.stderr)
    out[n] = o
D0 = json.load(open("data.json"))
D0[0]["GB"] = out
# 보조 피해만 있는 장비 스킬(광휘처럼 '준 것처럼 점화'): 피해 부분이 비어 있으면 secondary 피해를 주문 피해로 읽어 채운다
from gemdata import part
SEC = {"Radiance": "RadiancePlayer", "Flamewalker": "FlamewalkerPlayer", "Harbinger of Madness": "HarbingerOfMadnessPlayer", "Black Powder Blitz": "BlackPowderBlitzPlayer"}
for n, k in SEC.items():
    G = D0[0].get("GS", {}).get(n)
    if not G or any(p.get("d") or p.get("dot") or p.get("bm") for p in G["c"]["p"]):
        continue
    e = sk[k]
    L = lst(e["levels"])
    P2 = []
    for s in lst(e.get("statSets")):
        st = lst(s.get("stats"))
        if not any(isinstance(x, str) and x.startswith("secondary_") and x.endswith("_damage") for x in st):
            continue
        s2 = dict(s, stats=[(x.replace("secondary_", "spell_", 1) if isinstance(x, str) and x.startswith("secondary_") and x.endswith("_damage") else x) for x in st])
        p = part(e, s2, L)
        if p["d"]:
            P2.append(p)
    if P2:
        G["c"]["p"] = P2
        print("보조 피해", n, [list(p["d"]) for p in P2], file=sys.stderr)
json.dump(D0, open("data.json", "w"), ensure_ascii=False, separators=(",", ":"))
print("버프 스킬", len(out), file=sys.stderr)
