# GGG 공식 패시브 트리 export(data/ggg-tree, github.com/grindinggear/poe2-skilltree-export)에서 지도 그림에 쓰는 것만 뽑아 dist/treeart.json과 dist/tree/*.webp로 만든다. src/data에서 돌린다
import json, sys, shutil, hashlib, os
DIST = sys.argv[1]
G = 'ggg-tree'
T = json.load(open(f'{G}/data.json'))
A = lambda n: json.load(open(f'{G}/assets/{n}.json'))
os.makedirs(f'{DIST}/tree', exist_ok=True)
SHEETS = ['frame', 'line', 'skills', 'skills-disabled', 'jewel', 'group-background', 'mastery-effect-active', 'background']
CLS = sorted(f[11:-5] for f in os.listdir(f'{G}/assets') if f.startswith('background-') and f.endswith('.json'))
ver = {}
for n in SHEETS + [f'background-{c}' for c in CLS]:
    src = f'{G}/assets/{n}.webp'
    shutil.copyfile(src, f'{DIST}/tree/{n}.webp')
    ver[n] = hashlib.md5(open(src, 'rb').read()).hexdigest()[:10]
# 그림 조각: [x, y, w, h] (그림 파일은 절반 크기라 지도에서는 두 배로 그린다)
F = {}
for n in SHEETS:
    F[n] = {k: [v['frame'][q] for q in 'xywh'] for k, v in A(n)['frames'].items()}
BGF = {c: {k: [v['frame'][q] for q in 'xywh'] for k, v in A(f'background-{c}')['frames'].items()} for c in CLS}
# 노드: 아이콘 이름 (노드 번호 → 아이콘 번호), 주얼 슬롯, 마스터리(그룹 안의 노드가 찍히면 무늬)
IC, ICI = [], {}
def ic(p):
    if p not in ICI:
        ICI[p] = len(IC)
        IC.append(p)
    return ICI[p]
N, M = {}, []
for k, v in T['nodes'].items():
    if k == 'root' or v.get('ascendancyId') or 'x' not in v:
        continue
    if v.get('isMastery'):
        if v.get('activeEffectImage'):
            g = T['groups'][str(v['group'])]
            M.append([v['x'], v['y'], ic(v['activeEffectImage']), [int(i) for i in g['nodes'] if i != k]])
        continue
    if v.get('icon'):
        N[k] = ic(v['icon'])
# 직업별로 바뀌는 노드(overridePairs → skillOverrides)와 능력치 노드에서 고른 능력치 그림
OV = {k: ic(v['icon']) for k, v in T['skillOverrides'].items() if v.get('icon')}
CO = {c['name']: {a: b for a, b in (c.get('overridePairs') or {}).items()} for c in T['classes']}
ATT = {'str': ic(T['skillOverrides']['26297']['icon']), 'dex': ic(T['skillOverrides']['14927']['icon']), 'int': ic(T['skillOverrides']['57022']['icon'])}
CI = {c['name']: [c.get('image_offset_x', 0), c.get('image_offset_y', 0)] for c in T['classes']}
out = {'v': ver, 'f': F, 'bg': BGF, 'ic': IC, 'n': N, 'm': M, 'ov': OV, 'co': CO, 'at': ATT, 'ci': CI}
json.dump(out, open(f'{DIST}/treeart.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print('공식 트리 그림', len(N), '노드', len(M), '마스터리', len(IC), '아이콘', os.path.getsize(f'{DIST}/treeart.json') // 1024, 'KB')
# 사이트 자료의 노드·그룹 중심 좌표를 공식 좌표(소수점 그대로)로 바꾼다. 지도와 계산(주얼 반경 등)이 같은 위치를 쓴다
D = json.load(open(f'{DIST}/data.json'))
P = {int(k): (v['x'], v['y']) for k, v in T['nodes'].items() if k != 'root' and 'x' in v and not v.get('ascendancyId')}
c = 0
for n in D[0]['N']:
    if n[0] in P:
        n[1], n[2] = P[n[0]]
        c += 1
for k, v in T['groups'].items():
    if k in D[0]['GC']:
        D[0]['GC'][k] = [v['x'], v['y']]
json.dump(D, open(f'{DIST}/data.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print('공식 좌표로 바꾼 노드', c, '/', len(D[0]['N']))
