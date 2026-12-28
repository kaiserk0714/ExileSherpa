# PoB(PoE2) 저장소의 퀘스트 보상 그림(skills·skills-disabled·group-background dds 배열)을 data/pob-quest/quest-art.webp·json으로 만든다. 사용: python3 pobquest.py <PoB 저장소>
import sys, json, struct, zstandard
from PIL import Image
P = sys.argv[1] + '/src/TreeData/1_0/'
T = json.load(open(P + 'tree.json'))
def lay(f):
    d = zstandard.ZstdDecompressor().stream_reader(open(P + f, 'rb')).read()
    H, W, mips = struct.unpack('<31I', d[4:128])[2], struct.unpack('<31I', d[4:128])[3], struct.unpack('<31I', d[4:128])[6]
    msz = lambda w, h: max(1, (w + 3) // 4) * max(1, (h + 3) // 4) * 16
    per = sum(msz(max(1, W >> i), max(1, H >> i)) for i in range(max(1, mips)))
    return lambda l: Image.frombuffer('RGBA', (W, H), d[148 + (l - 1) * per:148 + (l - 1) * per + msz(W, H)], 'bcn', 7)
L = []
for f, p in [('skills_168_168_BC7.dds.zst', 'on:'), ('skills-disabled_168_168_BC7.dds.zst', 'off:'), ('group-background_188_188_BC7.dds.zst', 'bg:')]:
    g = lay(f)
    for k, (x, y, w, h, i) in T['ddsCoords'][f].items():
        if 'bonus' in k: L.append((p + k.split('/')[-1][:-4], g(i).crop((0, 0, w, h))))
C, S = 8, 180
sh = Image.new('RGBA', (C * S, (len(L) + C - 1) // C * S)); F = {}
for j, (k, im) in enumerate(L):
    x, y = j % C * S, j // C * S
    sh.paste(im, (x, y)); F[k] = [x, y, im.size[0], im.size[1]]
sh.save('data/pob-quest/quest-art.webp', lossless=True)
ic = lambda s: s.split('/')[-1][:-4]
Q = {k: [ic(v['icon']), {str(o['effectId']): ic(o['icon']) for o in v.get('options', [])}] for k, v in T['nodes'].items() if v.get('isQuestReward')}
json.dump({'frames': F, 'size': list(sh.size), 'nodes': Q, 'from': 'PathOfBuilding-PoE2 src/TreeData/1_0 skills·group-background dds + tree.json (MIT)'}, open('data/pob-quest/quest-art.json', 'w'), ensure_ascii=False, indent=0)
print(len(F), '그림', len(Q), '퀘스트 보상', sh.size)
