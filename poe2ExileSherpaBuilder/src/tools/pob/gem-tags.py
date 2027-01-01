# PoB(PoE2) 원본의 젬 정의(태그, 젬 계열, 스킬 유형)를 자료 파일로 만든다
#   python3 src/tools/pob/gem-tags.py <PoB(PoE2) 저장소 경로>
# 결과: src/data/pob-mods/gem-tags.json
#  - gems: Data/Gems.lua 젬마다 이름, gameId, 태그, tagString, 젬 종류, 젬 계열(gemFamily, 보조젬 '유형'), 등급, 요구 능력치, 무기 요구, 원본 줄 번호
#  - skillTypes: Data/Skills/*.lua 스킬마다 skillTypes 목록과 원본 파일·줄 번호
#  - 근거 링크는 PoB 저장소 커밋 기준 GitHub 주소로 남긴다
import json, os, re, subprocess, sys

POB = sys.argv[1]
OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'data', 'pob-mods', 'gem-tags.json')
REPO = 'https://github.com/PathOfBuildingCommunity/PathOfBuilding-PoE2'
commit = subprocess.run(['git', '-C', POB, 'rev-parse', 'HEAD'], capture_output=True, text=True).stdout.strip()
when = subprocess.run(['git', '-C', POB, 'log', '-1', '--format=%cI'], capture_output=True, text=True).stdout.strip()
link = lambda f, n: f'{REPO}/blob/{commit}/src/{f}#L{n}'

def gems():
    f = 'Data/Gems.lua'
    L = open(os.path.join(POB, 'src', f), encoding='utf-8').read().split('\n')
    out, cur, intags = [], None, False
    for i, l in enumerate(L, 1):
        m = re.match(r'^\t\["([^"]+)"\] = \{$', l)
        if m:
            cur = {'key': m.group(1), 'tags': [], 'line': i, 'link': link(f, i)}
            continue
        if cur is None:
            continue
        if re.match(r'^\t\},?$', l):
            out.append(cur); cur = None; intags = False
            continue
        if re.match(r'^\t\ttags = \{$', l):
            intags = True; continue
        if intags:
            if re.match(r'^\t\t\},?$', l):
                intags = False; continue
            t = re.match(r'^\t\t\t(\w+) = true,$', l)
            if t: cur['tags'].append(t.group(1))
            continue
        kv = re.match(r'^\t\t(\w+) = (.+?),$', l)
        if kv:
            k, v = kv.group(1), kv.group(2)
            if v.startswith('"'):
                v = json.loads(v)
            elif re.match(r'^-?\d+(\.\d+)?$', v):
                v = float(v) if '.' in v else int(v)
            cur[k] = v
    return out

def skill_types():
    out = {}
    d = os.path.join(POB, 'src', 'Data', 'Skills')
    for fn in sorted(os.listdir(d)):
        if not fn.endswith('.lua'):
            continue
        f = f'Data/Skills/{fn}'
        L = open(os.path.join(d, fn), encoding='utf-8').read().split('\n')
        cur, nm = None, None
        for i, l in enumerate(L, 1):
            m = re.match(r'^skills\["([^"]+)"\] = \{$', l)
            if m:
                cur, nm = m.group(1), None; continue
            if cur:
                n = re.match(r'^\tname = "(.*)",$', l)
                if n: nm = n.group(1)
                s = re.match(r'^\tskillTypes = \{(.*)\},$', l)
                if s:
                    out[cur] = {'name': nm, 'types': re.findall(r'SkillType\.(\w+)', s.group(1)), 'file': f, 'line': i, 'link': link(f, i)}
                    cur = None
    return out

G = gems()
res = {'source': {'repo': REPO, 'commit': commit, 'commit_date': when, 'files': ['src/Data/Gems.lua', 'src/Data/Skills/*.lua']}, 'gems': G, 'skillTypes': skill_types()}
json.dump(res, open(OUT, 'w'), ensure_ascii=False, separators=(',', ':'))
print(f'gem-tags.json: 젬 {len(G)}개, 스킬 유형 {len(res["skillTypes"])}개, PoB {commit[:8]}')
