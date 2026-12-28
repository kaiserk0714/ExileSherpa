# PoB(PoE2) 저장소의 주얼 슬롯 그림(jewel-sockets dds 배열)과 tree.lua의 이름표를 data/pob-jewel/jewel-art.webp·json으로 만든다. 사용: python3 pobjewel.py <PoB 저장소>
import sys, re, json, struct, zstandard
from PIL import Image
P = sys.argv[1] + '/src/TreeData/1_0/'
d = zstandard.ZstdDecompressor().stream_reader(open(P + 'jewel-sockets_160_164_BC7.dds.zst', 'rb')).read()
h = struct.unpack('<31I', d[4:128]); H, W, mips = h[2], h[3], h[6]; arr = struct.unpack('<5I', d[128:148])[3]
msz = lambda w, h: max(1, (w + 3) // 4) * max(1, (h + 3) // 4) * 16
per = sum(msz(max(1, W >> i), max(1, H >> i)) for i in range(max(1, mips)))
s = open(P + 'tree.lua').read(); i = s.find('["jewel-sockets_160_164_BC7.dds.zst"]={'); blk = s[i:s.find('\n\t\t},', i)]
M = {(a or b): [int(x) for x in q] for a, b, *q in re.findall(r'(?:\["([^"]+)"\]|(\w[\w\-]*))=\{\s*\[1\]=(\d+),\s*\[2\]=(\d+),\s*\[3\]=(\d+),\s*\[4\]=(\d+),\s*\[5\]=(\d+)', blk)}
L = sorted({v[4] for v in M.values()}); C = 5; w, hh = max(v[2] for v in M.values()), max(v[3] for v in M.values())
sh = Image.new('RGBA', (C * w, (len(L) + C - 1) // C * hh)); pos = {}
for k, l in enumerate(L):
    im = Image.frombuffer('RGBA', (W, H), d[148 + (l - 1) * per:148 + (l - 1) * per + msz(W, H)], 'bcn', 7)
    sh.paste(im.crop((0, 0, w, hh)), ((k % C) * w, (k // C) * hh)); pos[l] = [(k % C) * w, (k // C) * hh]
O = 'data/pob-jewel/'
sh.save(O + 'jewel-art.webp', lossless=True)
json.dump({'frames': {n: pos[v[4]] + [v[2], v[3]] for n, v in M.items()}, 'size': list(sh.size), 'from': 'PathOfBuilding-PoE2 src/TreeData/1_0/jewel-sockets_160_164_BC7.dds.zst + tree.lua (MIT)'}, open(O + 'jewel-art.json', 'w'), ensure_ascii=False, indent=0)
print(len(M), '주얼 그림', sh.size)
