# 사용법: python3 world-areas.py <PoB(PoE2) 저장소 경로>
# PoB의 지역 자료(Data/WorldAreas.lua)에서 장·지역·레벨·출현 몬스터·보스를 뽑아 src/data/pob-mods/world-areas.json에 쓴다.
# Extracts acts, areas, levels, monster and boss lists from PoB Data/WorldAreas.lua.
import json, os, sys
import lupa

pob = sys.argv[1]
src = os.path.join(pob, 'src', 'Data', 'WorldAreas.lua')
L = lupa.LuaRuntime(unpack_returned_tuples=True)
load = L.eval('function(s) local t = {}; local fn = load(s); fn()(t); return t end')
W = load(open(src, encoding='utf-8').read())

def lst(t):
    return [str(v).strip() for _, v in sorted(t.items())] if t else []

areas = []
for key, a in W.items():
    if a.isHideout:
        continue
    mons, bosses = lst(a.monsterVarieties), lst(a.bossVarieties)
    if not mons and not bosses:
        continue
    areas.append({
        'id': str(key),
        'name': str(a.name),
        'base_name': str(a.baseName),
        'act': int(a.act),
        'level': int(a.level),
        'is_map': bool(a.isMap),
        'tags': lst(a.tags),
        'monsters': sorted(set(mons)),
        'bosses': sorted(set(bosses)),
    })
areas.sort(key=lambda x: (x['is_map'], x['act'], x['level'], x['id']))
out = os.path.join(os.path.dirname(__file__), '..', '..', 'data', 'pob-mods', 'world-areas.json')
json.dump({'_source': 'PoB(PoE2) src/Data/WorldAreas.lua', 'areas': areas}, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(areas), 'areas')
