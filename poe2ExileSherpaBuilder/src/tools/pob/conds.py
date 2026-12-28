# tree.json에서 노드가 쓰는 조건을 모으고, 조건이 어디서 정해지는지(PoB 기준) 나눠 conds.json으로 저장한다
import json, re, sys, os
POB = sys.argv[1]
SRC = os.path.dirname(os.path.abspath(__file__)) + '/../../'
d = json.load(open(SRC + 'data/pob-mods/tree.json'))
rd = lambda f: open(f'{POB}/src/Modules/{f}', encoding='utf-8', errors='ignore').read()
cfg = rd('ConfigOptions.lua')
calc = ''.join(rd(f) for f in ['CalcPerform.lua', 'CalcSetup.lua', 'CalcOffence.lua', 'CalcDefence.lua', 'CalcActiveSkill.lua', 'CalcTriggers.lua'])
CF = set(re.findall(r'(?:ifCond|ifEnemyCond|ifMult|ifEnemyMult|ifFlag)\s*=\s*"(\w+)"', cfg)) | set(re.findall(r'(?:Condition|Multiplier):(\w+)', cfg))
CA = set(re.findall(r'(?:Condition|Multiplier):(\w+)', calc))
def kind(v):
    if re.match(r'(Using|DualWielding)', v): return 'gear'
    if re.search(r'Skill$|SkillTypes?$|SupportGems$', v): return 'skill'
    if re.search(r'Charge$', v): return 'charge'
    if v in CA: return 'calc'
    if v in CF: return 'config'
    return 'other'
def tags(m):
    for k, v in m.items():
        if k.isdigit() and isinstance(v, dict): yield v
    if isinstance(m.get('value'), dict) and isinstance(m['value'].get('mod'), dict): yield from tags(m['value']['mod'])
K, N = {}, {}
for nid, L in d.items():
    use = set()
    for z in L:
        for m in z['m']:
            for t in tags(m):
                if t.get('type') not in ('Condition', 'ActorCondition', 'Multiplier', 'MultiplierThreshold'): continue
                vs = [t['var']] if t.get('var') else (list(t['varList'].values()) if isinstance(t.get('varList'), dict) else t.get('varList') or [])
                for v in vs:
                    key = ('enemy:' if t.get('actor') == 'enemy' else '') + v
                    K[key] = kind(v)
                    use.add(key)
    if use: N[nid] = sorted(use)
json.dump({'kind': K, 'node': N}, open(SRC + 'data/pob-mods/conds.json', 'w'), ensure_ascii=False, separators=(',', ':'))
from collections import Counter
print('조건', len(K), Counter(K.values()), '조건 쓰는 노드', len(N))
