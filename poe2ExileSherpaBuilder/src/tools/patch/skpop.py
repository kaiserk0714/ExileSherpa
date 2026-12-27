# poe2db에서 모은 팝업 원본(poe2_skills_raw.json, _extra.json)을 화면이 읽는 data/skills.json으로 줄인다
# 파싱과 분류는 CSV를 만든 mkcsv.py를 그대로 쓴다: python3 skpop.py /tmp/sk/mkcsv.py
import json, os, sys
from urllib.parse import unquote
here = os.path.dirname(os.path.abspath(__file__))
src = open(sys.argv[1]).read()
cwd = os.getcwd()
exec(src[:src.index("FILES={")])
os.chdir(cwd)
cat.update()
short = lambda u: u.replace('https://cdn.poe2db.tw/image/', '')
C = {'스킬젬': 'g', '고유장비': 'u', '전직패시브': 'a', '기본장비': 'b', '룬수호': 'r', '무기기본': 'w'}
def pack(k, r, c):
    o = {'c': c, 'n': r['name'], 'f': r['form'], 't': [t for t in r['tags'].split(', ') if t], 'p': list(r['prop'].items())}
    for a, b in (('d', r['desc']), ('m', r['mods']), ('q', r['qual'])):
        if b: o[a] = b
    if r['tabs']:
        o['tb'] = [{a: b for a, b in (('t', t['t']), ('p', t['prop']), ('d', t['desc']), ('m', t['mods']), ('q', t['qual'])) if b} for t in r['tabs']]
    if r['buff']: o['x'] = r['buff'].split('\n')
    for a, b in (('i', img(k, r)), ('gi', X.get('gem', {}).get(k, '')), ('fr', X.get('from', {}).get(k, ''))):
        if b: o[a] = short(b)
    return o
out = {'G': {}, 'P': {}}
for c, k in skills:
    if c in C: out['G'][unquote(k).replace('_', ' ')] = pack(k, S[k], C[c])
for k in j['LP']:
    if k in P: out['P'][unquote(k).replace('_', ' ')] = pack(k, P[k], 's')
old = json.load(open(os.path.join(here, '../../data/skills.json')))
for k in out:
    out[k] = {**old[k], **out[k]}
json.dump(out, open(os.path.join(here, '../../data/skills.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print({k: len(v) for k, v in out.items()})
