# 사용법: python3 flask-charm.py <PoB(PoE2) 저장소 경로>
# PoB의 호신부·플라스크 기본 유형(Data/Bases/flask.lua), 옵션(ModCharm.lua, ModFlask.lua),
# 와일드우드 강화 효과(CharmEmpowerments.lua)를 src/data/pob-mods/flask-charm.json으로 뽑는다.
# Extracts charm/flask bases, mods and charm empowerments from PoB.
import json, os, re, sys
import lupa

pob = sys.argv[1]
data = os.path.join(pob, 'src', 'Data')
L = lupa.LuaRuntime(unpack_returned_tuples=True)
run_fn = L.eval('function(s) local t = {}; local fn = load(s); fn()(t); return t end')
run_ret = L.eval('function(s) local fn = load(s); return fn() end')

def txt(path):
    return open(os.path.join(data, path), encoding='utf-8').read()

def lst(t):
    return [v for _, v in sorted(t.items())] if t else []

def num_table(t):
    return {str(k): (v if isinstance(v, (int, float)) else lst(v) if hasattr(v, 'items') else str(v)) for k, v in t.items()} if t else {}

bases = []
for key, b in run_fn(txt('Bases/flask.lua')).items():
    kind = str(b.type)
    rec = {'id': str(key), 'name': str(b.name), 'type': kind, 'sub_type': str(b.subType) if b.subType else None,
           'level': int(b.req.level) if b.req and b.req.level else 1,
           'tags': sorted(str(k) for k, v in b.tags.items() if v) if b.tags else []}
    if kind == 'Charm':
        c = b.charm
        rec.update({'trigger': str(b.implicit or ''), 'duration': c.duration, 'charges_used': c.chargesUsed,
                    'charges_max': c.chargesMax, 'buff': [str(x) for x in lst(c.buff)]})
    else:
        f = b.flask
        rec.update({k: f[k] for k in ('life', 'mana', 'duration', 'chargesUsed', 'chargesMax') if f[k] is not None})
        rec['charges_used'] = rec.pop('chargesUsed', None)
        rec['charges_max'] = rec.pop('chargesMax', None)
        if b.implicit:
            rec['implicit'] = str(b.implicit)
    bases.append(rec)
bases.sort(key=lambda r: (r['type'], r['level'], r['name']))

def mods(path, pool):
    out = []
    for key, m in run_ret(txt(path)).items():
        lines = [str(m[i]) for i in range(1, 10) if m[i] is not None]
        weights = dict(zip(lst(m.weightKey), lst(m.weightVal))) if m.weightKey else {}
        out.append({'id': str(key), 'pool': pool, 'affix_type': str(m.type).lower(), 'affix': str(m.affix or ''),
                    'text': lines, 'level': int(m.level or 1), 'group': str(m.group or ''),
                    'weights': {str(k): v for k, v in weights.items()}, 'tags': [str(x) for x in lst(m.modTags)]})
    return sorted(out, key=lambda r: (r['group'], r['level'], r['id']))

charm_mods = mods('ModCharm.lua', 'charm')
flask_mods = mods('ModFlask.lua', 'flask')
emp = {str(k): [str(x) for x in lst(v)] for k, v in run_ret(txt('CharmEmpowerments.lua')).items()}

out = os.path.join(os.path.dirname(__file__), '..', '..', 'data', 'pob-mods', 'flask-charm.json')
json.dump({'_source': 'PoB(PoE2) src/Data/Bases/flask.lua, ModCharm.lua, ModFlask.lua, CharmEmpowerments.lua',
           'bases': bases, 'charm_mods': charm_mods, 'flask_mods': flask_mods, 'charm_empowerments': dict(sorted(emp.items()))},
          open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(bases), 'bases', sum(b['type'] == 'Charm' for b in bases), 'charms |', len(charm_mods), 'charm mods |', len(flask_mods), 'flask mods |', len(emp), 'empowerments')
