# poe2db 영문 팝업과 레벨표(poe2db_skills_en_lv.json)로 data/skills.en.json을 만들고 두 언어에 레벨별 수치(lv)를 붙인다
# 실행(src에서): python3 tools/patch/skpop_en.py /tmp/sk/mkcsv.py poe2db_skills_en_lv.json
import collections, json, re, sys
from bs4 import BeautifulSoup as B

src = open(sys.argv[1]).read()
exec(src[src.index('def txt(e):'):src.index('P={k:parse')].replace("'보조' not in", "'Support' not in"))
R = json.load(open(sys.argv[2]))
ko = json.load(open('data/skills.json'))
short = lambda u: u.replace('https://cdn.poe2db.tw/image/', '')
NUM = r'-?\d+(?:\.\d+)?'
RNG = re.compile(rf'\(({NUM})~({NUM})\)')

def texts(o):
    for t in [o] + o.get('tb', []):
        for a in ('d', 'm'):
            yield from t.get(a, [])
        for x in t.get('p', []):
            yield x if isinstance(x, str) else x[1]
    yield from o.get('x', [])

def series(rows):
    out = collections.defaultdict(dict)
    for row in rows[1:]:
        if not row or not row[0].isdigit():
            continue
        for c, cell in enumerate(row):
            for k, v in enumerate(re.findall(NUM, cell)):
                out[c, k][int(row[0])] = float(v)
    return list(out.values())

def levels(o, rows):
    S = series(rows)
    if not S:
        return None
    start = min(S[0])
    found = {}
    for t in texts(o):
        for a, b in RNG.findall(t):
            c = [s for s in S if (s.get(start) == float(a) or (a == '1' and s.get(start) == 0)) and s.get(20) == float(b)]
            v = {tuple(s.get(l, s[max(s)]) for l in range(start, max(S[0]) + 1)) for s in c}
            if len(v) == 1:
                found[f'{a}~{b}'] = [int(x) if x == int(x) else x for x in v.pop()]
    return [start, found] if found else None

en = {'G': {}, 'P': {}}
count = collections.Counter()
for k in ('G', 'P'):
    for name, old in ko[k].items():
        raw = (R.get(f'{k}|{name}') or R.get(f'X|{name}'))['us']
        r = parse(raw, k == 'G')
        o = {'c': old['c'], 'n': r['name'], 'f': r['form'], 't': [t for t in r['tags'].split(', ') if t], 'p': list(r['prop'].items())}
        for a, b in (('d', r['desc']), ('m', r['mods']), ('q', r['qual'])):
            if b:
                o[a] = b
        if r['tabs']:
            o['tb'] = [{a: b for a, b in (('t', t['t']), ('p', t['prop']), ('d', t['desc']), ('m', t['mods']), ('q', t['qual'])) if b} for t in r['tabs']]
        if r['buff']:
            o['x'] = r['buff'].split('\n')
        for a in ('i', 'gi'):
            if old.get(a):
                o[a] = old[a]
        if not o.get('i') and r['icon']:
            o['i'] = short(r['icon'])
        lv = levels(o, raw.get('lv') or [])
        old.pop('lv', None)
        if lv:
            o['lv'] = old['lv'] = lv
            count['lv' + k] += 1
        en[k][name] = o
        count[k] += 1
dump = lambda o, f: open(f, 'w').write(json.dumps(o, ensure_ascii=False, separators=(',', ':')))
dump(en, 'data/skills.en.json')
dump(ko, 'data/skills.json')
print(dict(count), dict(unknown.most_common(5)))
