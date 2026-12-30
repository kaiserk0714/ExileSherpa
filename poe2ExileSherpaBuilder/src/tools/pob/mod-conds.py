# 사용법: python3 mod-conds.py <PoB(PoE2) 저장소 경로>   (luajit 필요, PoB의 runtime-win32.zip을 풀어 runtime/에 둘 것)
# 고유 장비, 장비 옵션(명시·기본), 희귀 주얼 옵션, 룬·영혼 핵, 호신부·플라스크, 패시브·전직 노드 문구를 모아
# PoB ModParser로 해석하고, 문구마다 쓰는 조건(PoB 조건 이름)과 만드는 조건을 뽑아 src/data/pob-mods/mod-conds.json에 쓴다.
# 적에게 거는 상태·자원(스킬 자료와 같은 코드)은 condtext.py 규칙으로 함께 붙인다.
# Collects player-side item/jewel/rune/charm/flask lines, parses them with PoB ModParser and records the conditions each line uses or makes.
import json, os, re, shutil, subprocess, sys, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from condtext import scan

POB = sys.argv[1]
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', '..')
D = lambda f: json.load(open(os.path.join(SRC, 'data', f), encoding='utf-8'))

core = D('data.json')[0]
S = core['S']
affix = D('affix.json')
jewel = D('jewel.json')
runes = D('runes.json')
fc = D('pob-mods/flask-charm.json')

sources = {}  # 출처 id → 원문 문장들
def put(sid, lines):
    lines = [l for l in lines if isinstance(l, str) and l.strip()]
    if lines:
        sources[sid] = lines

for u in core['U']:
    put(f"unique:{u['n']}", [S[i][0] for i in u['m'] if 0 <= i < len(S)])
for row in affix['G']:
    name, tiers = row[0], row[2]
    put(f'affix:G:{name}', [l for t in tiers[-1:] for l in t[1]])
for base, lines in affix['I'].items():
    put(f'affix:I:{base}', lines)
for g in ('M', 'H', 'X'):
    for i, row in enumerate(jewel[g]):
        put(f'jewel:{g}:{row[3]}', row[1])
for name, _, slots in runes:
    for slot in slots:
        put(f'rune:{name}:{slot[0]}', slot[1])
for b in fc['bases']:
    put(f"charm:{b['name']}" if b['type'] == 'Charm' else f"flask:{b['name']}", (b.get('buff') or []) + ([b['implicit']] if b.get('implicit') else []))
for m in fc['charm_mods']:
    put(f"charm_mod:{m['id']}", m['text'])
for m in fc['flask_mods']:
    put(f"flask_mod:{m['id']}", m['text'])
for name, lines in fc['charm_empowerments'].items():
    put(f'charm_empowerment:{name}', lines)
for sh in json.load(open(os.path.join(SRC, 'tools', 'mechanics', 'shrines.json'), encoding='utf-8'))['shrines']:
    put(f"shrine:{sh['name']}", sh['text'])
tree = D('pob-mods/tree.json')
for nid, L in tree.items():
    put(f'passive:{nid}', [z['l'] for z in L])

# 범위 수치 "(6-9)"는 큰 값으로 바꿔 PoB가 읽게 한다
norm = lambda l: re.sub(r'\((-?[\d.]+)\s*[-—–]\s*(-?[\d.]+)\)', r'\2', re.sub(r'^(?:\{[^}]*\})+', '', l))
all_lines = sorted({norm(l) for ls in sources.values() for l in ls})

tmp = tempfile.mkdtemp()
try:
    shutil.copytree(os.path.join(POB, 'src'), os.path.join(tmp, 'src'))
    shutil.copytree(os.path.join(POB, 'runtime'), os.path.join(tmp, 'runtime'))
    subprocess.run([sys.executable, os.path.join(HERE, 'fix-syntax.py'), os.path.join(tmp, 'src')], check=True)
    inp, outp = os.path.join(tmp, 'in.json'), os.path.join(tmp, 'out.json')
    json.dump({l: True for l in all_lines}, open(inp, 'w', encoding='utf-8'))
    subprocess.run(['luajit', os.path.join(HERE, 'parse-lines.lua'), inp, outp], cwd=os.path.join(tmp, 'src'), check=True)
    parsed = json.load(open(outp, encoding='utf-8'))
finally:
    shutil.rmtree(tmp, ignore_errors=True)

def tags(m):
    for k, v in m.items():
        if k.isdigit() and isinstance(v, dict):
            yield v
    if isinstance(m.get('value'), dict) and isinstance(m['value'].get('mod'), dict):
        yield from tags(m['value']['mod'])

def mods(m):
    yield m
    if isinstance(m.get('value'), dict) and isinstance(m['value'].get('mod'), dict):
        yield from mods(m['value']['mod'])

# PoB가 못 읽은 줄에서 상태 조건을 문구로 보완한다 (쓰는 쪽만, PoB 조건 이름으로)
STATE_RULES = [
    (r'\bwhile (?:you are )?moving\b', 'Moving'), (r'\bwhile (?:you are )?stationary\b|\bif you have(?:n\'t| not) moved', 'Stationary'),
    (r'\bsprint', 'Sprinting'), (r'\b(?:on|at|count as on) low life\b', 'LowLife'), (r'\b(?:on|at) full life\b', 'FullLife'),
    (r'\b(?:on|at|while on) low mana\b', 'LowMana'), (r'\b(?:if you\'ve|if you have) been hit recently|\bbeen hit recently', 'BeenHitRecently'),
    (r'\bdodge roll(?:ed)? recently|\bafter dodge rolling', 'DodgeRolledRecently'), (r'\bkilled (?:an enemy )?recently|\bif you\'ve killed', 'KilledRecently'),
    (r'\bcritical(?:ly)? hit (?:an enemy )?recently|\bcrit recently', 'CritRecently'), (r'\bsurrounded\b', 'Surrounded'),
    (r'\bblocked recently\b', 'BlockedRecently'), (r'\brare or unique enem', 'enemy:RareOrUnique'), (r'\bwhile shapeshifted|\bin animal form', 'Shapeshifted'),
    (r'\bwhile using a (?:life )?flask|\bduring (?:any )?flask effect', 'UsingFlask'), (r'\bwhile (?:you have )?(?:a )?charm', 'UsingCharm')
]

def line_conds(line):
    p = parsed.get(norm(line)) or {}
    use, make = set(), set()
    for top in p.get('m') or []:
        enemy = top.get('name') == 'EnemyModifier'
        for t in tags(top):
            if t.get('type') not in ('Condition', 'ActorCondition', 'Multiplier', 'MultiplierThreshold'):
                continue
            vs = [t['var']] if t.get('var') else (list(t['varList'].values()) if isinstance(t.get('varList'), dict) else t.get('varList') or [])
            for v in vs:
                if '{' in v:
                    continue
                use.add(('enemy:' if t.get('actor') == 'enemy' else '') + v)
        for i, m in enumerate(mods(top)):
            mm = re.match(r'(Condition|Multiplier):(\w+)$', str(m.get('name') or ''))
            if mm:
                make.add(('enemy:' if enemy and i > 0 else '') + mm[2])
    unparsed = not p.get('m') or p.get('x')
    if unparsed:
        low = line.lower()
        use.update(k for r, k in STATE_RULES if re.search(r, low))
    st = {'m': set(), 'u': set()}
    scan(line, lambda side, k, s: st[side].add(k))
    out = {}
    if use: out['pu'] = sorted(use)
    if make: out['pm'] = sorted(make)
    if st['m']: out['m'] = sorted(st['m'])
    if st['u']: out['u'] = sorted(st['u'])
    if unparsed: out['unparsed'] = True
    return out

result, lines_out = {}, {}
for sid, ls in sorted(sources.items()):
    rec = {}
    for l in ls:
        c = line_conds(l)
        if c:
            lines_out[l] = c
        for k in ('pu', 'pm', 'm', 'u'):
            if c.get(k):
                rec.setdefault(k, set()).update(c[k])
    rec = {k: sorted(v) for k, v in rec.items()}
    rec['n_lines'] = len(ls)
    rec['n_unparsed'] = sum(1 for l in ls if line_conds(l).get('unparsed'))
    result[sid] = rec

out = os.path.join(SRC, 'data', 'pob-mods', 'mod-conds.json')
json.dump({'_note': 'pu: PoB 조건(쓰는 쪽), pm: PoB 조건(만드는 쪽), m/u: condtext 코드(적 상태·자원 만듦/씀). enemy: 접두어는 적의 상태',
           'sources': result, 'lines': dict(sorted(lines_out.items())),
           'unparsed': {sid: [l for l in ls if line_conds(l).get('unparsed')] for sid, ls in sorted(sources.items()) if any(line_conds(l).get('unparsed') for l in ls)}}, open(out, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
from collections import Counter
kinds = Counter(s.split(':')[0] for s in result)
withc = Counter(s.split(':')[0] for s, r in result.items() if any(r.get(k) for k in ('pu', 'pm', 'm', 'u')))
print('lines', len(all_lines), 'unparsed', sum(1 for l in all_lines if not (parsed.get(l) or {}).get('m') or (parsed.get(l) or {}).get('x')))
for k in kinds:
    print(f'{k}: {kinds[k]} sources, {withc[k]} with conditions')
