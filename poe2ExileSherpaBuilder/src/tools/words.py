# 게임 파일의 Words 표에서 영어→한글 낱말을 뽑는다 (GitHub Actions 전용)
import json, os, re, socket, subprocess, tempfile

s = socket.create_connection(('patch.pathofexile2.com', 13060), timeout=30)
s.sendall(bytes([1, 7]))
got = s.recv(1024)
s.close()
# 앞머리 길이에 따라 UTF-16 자리가 어긋나므로 0 바이트를 빼고 읽는다
raw = got.replace(b'\0', b'').decode('latin-1')
print(repr(raw))
ver = re.search(r'patch-poe2\.poecdn\.com/([\d.]+)/', raw).group(1)
print('patch', ver)

d = tempfile.mkdtemp()
cfg = {'patch': ver, 'translations': ['English', 'Korean'],
       'tables': [{'name': 'Words', 'columns': ['Wordlist', 'Text', 'Text2']}]}
json.dump(cfg, open(os.path.join(d, 'config.json'), 'w'))
subprocess.run(['npx', '-y', 'pathofexile-dat@16.1.1'], cwd=d, check=True)


def rows(lang):
    return json.load(open(os.path.join(d, 'tables', lang, 'Words.json'), encoding='utf-8'))


en, ko = rows('English'), rows('Korean')
assert len(en) == len(ko)
out = {}
for a, b in zip(en, ko):
    if a['Text2'] and b['Text2'] and a['Text2'] != b['Text2']:
        out.setdefault(str(a['Wordlist']), {})[a['Text2']] = b['Text2']
assert out, '한글 낱말 없음'
for k, v in out.items():
    print('list', k, len(v), list(v.items())[:3])
p = os.path.join(os.path.dirname(__file__), '..', 'data', 'input', 'words_ko.json')
json.dump({'patch': ver, 'lists': out}, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=0, sort_keys=True)
