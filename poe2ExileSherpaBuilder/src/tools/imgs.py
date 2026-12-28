# PoE2DB 그림을 dist/img/ 에 내려받는다 (GitHub Actions에서 실행)
import json, os, time, urllib.parse, urllib.request

os.chdir(os.path.join(os.path.dirname(__file__), '..', '..'))
BASE = 'https://cdn.poe2db.tw/image/'
load = lambda p: json.load(open(p, encoding='utf-8'))

want = set()
for u in load('dist/icons.json')['u'] + list(load('src/data/input/icons_poe2db.json').values()):
    if u.startswith(BASE):
        want.add(u[len(BASE):])
want |= {f'Art/2DArt/SkillIcons/{p}.webp' for p in load('dist/nicons.json')['u']}
want |= {f'Art/2DItems/{p}.webp' for p in load('src/data/input/item_icons.json').values()}
want |= {f'Art/2DItems/{p}.webp' for p in load('dist/items.json')['I'].values()}  # 방패처럼 item_icons에 없는 그림
for group in load('src/data/skills.json').values():
    for o in group.values():
        want |= {o[k] for k in ('i', 'gi') if o.get(k)}

bad, got = [], 0
for n, path in enumerate(sorted(want), 1):
    out = os.path.normpath(os.path.join('dist/img', urllib.parse.unquote(path)))
    if not out.startswith('dist/img/') or os.path.exists(out):
        continue
    try:
        req = urllib.request.Request(BASE + urllib.parse.quote(path, safe='/%'), headers={'User-Agent': 'ExileSherpa (https://exilesherpa.com)'})
        with urllib.request.urlopen(req, timeout=30) as r:
            if not r.headers.get('Content-Type', '').startswith('image/'):
                raise ValueError('not an image')
            data = r.read()
        os.makedirs(os.path.dirname(out), exist_ok=True)
        open(out, 'wb').write(data)
        got += 1
    except Exception as e:
        bad.append(f'{path}\t{e}')
    if n % 200 == 0:
        print(n, len(want), got, len(bad), flush=True)
    time.sleep(0.25)

os.makedirs('dist/img', exist_ok=True)
open('dist/img/_missing.txt', 'w', encoding='utf-8').write('\n'.join(bad))
print('want', len(want), 'new', got, 'failed', len(bad))
