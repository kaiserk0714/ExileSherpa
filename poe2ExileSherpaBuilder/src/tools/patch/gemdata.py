# PoB 스킬 하나를 계산용 자료(c)로 바꾼다. 스킬 젬(calcdata.py)과 전직·장비 스킬(build/gskill.py)이 같이 쓴다
import re

lst = lambda x: x if isinstance(x, list) else [x[k] for k in sorted(x)] if isinstance(x, dict) else []
KEEP = re.compile(
    r"convert_to|gain_as|_damage_\+%_final$|_damage_\+%_final_while_dual|poison_effect|bleeding_effect|ignite_effect|on_hit$|chance_to_poison|inflict_bleeding|show_average|both_weapons|no_hit_damage|deal_no_damage|number_of_projectiles$|detonation_time|earthquakes_allowed|cooldown|aggravate|crossbow_bolts|damage_%_as_|global_always_hit|critical_strike|attack_speed_\+%|cast_speed_\+%|treat_enemy|stack_infintely|poison_stacks|never_ignite|reload_speed_\+%_final"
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
    # 명중 피해 없이 '이만큼 준 것처럼' 점화나 중독만 거는 부분
    if bf.get("fakeHit") or "display_fake_attack_hit_ignite" in lst(s.get("stats")):
        o["fk"] = 1
    o["at"] = 1 if bf.get("attack") else 0
    bm = []
    cc = []
    for i in range(n):
        gl = L[min(i, len(L) - 1)]
        q = ls[min(i, len(ls) - 1)] if ls else {}
        bm.append(q.get("baseMultiplier", gl.get("baseMultiplier", 0)) if isinstance(q, dict) else gl.get("baseMultiplier", 0))
        cc.append((q.get("critChance") if isinstance(q, dict) else 0) or gl.get("critChance", 0))
    if any(bm):
        # PoB는 배율이 1이면 안 적는다. 빈 값이나 앞보다 작아진 값은 1로 채운다
        for i in range(1, len(bm)):
            lo, hi = max(bm[:i]), next((x for x in bm[i + 1:] if x), 9e9)
            if lo <= 1 <= hi and bm[i] < bm[i - 1]:
                bm[i] = 1
        o["bm"] = bm
    if any(cc):
        o["cc"] = cc[min(19, n - 1)]
    seen = set()
    wt = dict((a, v) for a, v in (s.get("constantStats") or [])).get("main_hand_base_weapon_attack_duration_ms")
    if "replace_main_hand_unarmed_attack_stats_with_nothing_type" in st and (wt or "cast_time_overrides_attack_duration" in st):
        o["wt"] = wt / 1000 if wt else e.get("castTime", 1)
    for idx, x in enumerate(st):
        w = re.fullmatch(r"main_hand_weapon_(minimum|maximum)_(\w+)_damage", x)
        if w and "wt" in o:
            a = o.setdefault("wd", {}).setdefault(w.group(2), [[], []])
            if not a[w.group(1) == "maximum"]:
                a[w.group(1) == "maximum"] = [q.get(idx + 1, 0) if isinstance(q, dict) else q[idx] for q in ls[:40]]
            continue
        if x == "corpse_explosion_monster_life_permillage_physical":
            o["cl"] = [q.get(idx + 1, 0) if isinstance(q, dict) else q[idx] for q in ls[:40]]
            continue
        # 부패: 거는 양(yi), 먹는 양(yc), 부패한 적에게 더 주는 지속 피해(yd). 모두 분당
        dk = {"base_decay_to_inflict_per_minute": "yi", "base_decay_to_consume_per_minute": "yc", "base_chaos_damage_to_deal_per_minute_if_target_has_decay": "yd"}.get(x)
        if dk:
            o[dk] = [q.get(idx + 1, 0) if isinstance(q, dict) else q[idx] for q in ls[:40]]
            continue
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
