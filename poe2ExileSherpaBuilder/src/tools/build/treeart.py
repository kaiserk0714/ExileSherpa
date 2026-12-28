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
# 그림 파일 크기 [w, h] (SVG로 그림 조각을 자를 때 씀)
SZ = {n: [A(n)['meta']['size'][q] for q in 'wh'] for n in SHEETS + [f'background-{c}' for c in CLS]}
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
# 전직: 노드 아이콘·테두리 종류(1 = 여러 개 중 고르는 노드, 2 = 오라클 테두리, 4 = 고르는 노드의 선택지), 전직 이름별 배경 그림과 그 가운데(시작 노드 + 공식 offset)
AN, AB = {}, {}
AC = {a['id']: (c['name'], i + 1, a) for c in T['classes'] for i, a in enumerate(c['ascendancies'])}
for k, v in T['nodes'].items():
    a = v.get('ascendancyId')
    if not a or 'x' not in v:
        continue
    if v.get('icon'):
        AN[k] = [ic(v['icon']), (1 if v.get('isMultipleChoice') else 0) | (2 if a == 'Druid1' else 0) | (4 if v.get('isMultipleChoiceOption') else 0)]
ST = {v['ascendancyId']: v for v in T['nodes'].values() if v.get('isAscendancyStart')}
# 전직 이름별 배경. 시작 노드가 없는 전직(Witch3b)은 같은 번호 전직(Witch3)의 시작 노드를 쓴다
for a, (c, i, q) in AC.items():
    v = ST.get(a) or ST.get(a.rstrip('b'))
    if v and q.get('name'):
        AB[q['name']] = [c.lower(), f'class{c}:Class{i}', v['x'] + (q.get('offsetX') or 0), v['y'] + (q.get('offsetY') or 0)]
# 직업별로 바뀌는 노드(overridePairs → skillOverrides)와 능력치 노드에서 고른 능력치 그림
OV = {k: ic(v['icon']) for k, v in T['skillOverrides'].items() if v.get('icon')}
CO = {c['name']: {a: b for a, b in (c.get('overridePairs') or {}).items()} for c in T['classes']}
ATT = {'str': ic(T['skillOverrides']['26297']['icon']), 'dex': ic(T['skillOverrides']['14927']['icon']), 'int': ic(T['skillOverrides']['57022']['icon'])}
CI = {c['name']: [c.get('image_offset_x', 0), c.get('image_offset_y', 0)] for c in T['classes']}
# 주얼 슬롯에 끼운 주얼 그림: PoB(MIT)가 쓰는 그림과 이름표(data/pob-jewel, tools/patch/pobjewel.py로 만듦). 고유는 이름, 그 밖은 베이스 이름으로 찾는다
JA = json.load(open('pob-jewel/jewel-art.json'))
shutil.copyfile('pob-jewel/jewel-art.webp', f'{DIST}/tree/jewel-art.webp')
ver['jewel-art'] = hashlib.md5(open('pob-jewel/jewel-art.webp', 'rb').read()).hexdigest()[:10]
F['jewel-art'] = JA['frames']
SZ['jewel-art'] = JA['size']
# 퀘스트 보상: PoB(MIT) 그림(data/pob-quest, tools/patch/pobquest.py로 만듦)과 공식 좌표. 노드 번호 → [x, y, 그림, {고른 효과 번호: 그림}]
QA = json.load(open('pob-quest/quest-art.json'))
shutil.copyfile('pob-quest/quest-art.webp', f'{DIST}/tree/quest-art.webp')
ver['quest-art'] = hashlib.md5(open('pob-quest/quest-art.webp', 'rb').read()).hexdigest()[:10]
F['quest-art'] = QA['frames']
SZ['quest-art'] = QA['size']
QN = {k: [T['nodes'][k]['x'], T['nodes'][k]['y'], *v] for k, v in QA['nodes'].items() if k in T['nodes']}
out = {'v': ver, 'f': F, 'bg': BGF, 'ic': IC, 'n': N, 'm': M, 'ov': OV, 'co': CO, 'at': ATT, 'ci': CI, 'sz': SZ, 'an': AN, 'ab': AB, 'qn': QN}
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
# 전직 노드도 공식 좌표로 바꾼다. 공식 자료에 없는 노드는 같은 전직 시작 노드가 옮겨 간 만큼 옮긴다. 전직 그룹 중심과 전직 배경 가운데도 넣는다
PA = {int(k): (v['x'], v['y']) for k, v in T['nodes'].items() if v.get('ascendancyId') and 'x' in v}
ca = 0
for nm, L in D[0]['A'].items():
    st = next((n for n in L if n[3] == 5 and n[0] in PA), None)
    dx, dy = (PA[st[0]][0] - st[1], PA[st[0]][1] - st[2]) if st else (0, 0)
    for n in L:
        if n[0] in PA:
            n[1], n[2] = PA[n[0]]
            ca += 1
        else:
            n[1], n[2] = n[1] + dx, n[2] + dy
    if nm in AB:
        D[0]['BG'][nm] = AB[nm][2:]
for k, v in T['groups'].items():
    if k not in D[0]['GC'] and any(T['nodes'].get(i, {}).get('ascendancyId') for i in v.get('nodes', [])):
        D[0]['GC'][k] = [v['x'], v['y']]
print('공식 좌표로 바꾼 전직 노드', ca, '/', sum(len(L) for L in D[0]['A'].values()))
json.dump(D, open(f'{DIST}/data.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print('공식 좌표로 바꾼 노드', c, '/', len(D[0]['N']))
