# 젬 아이콘 주소: GGG 이미지 서버(web.poecdn.com) 주소만 모아 icons.json으로 만든다. 그림 파일은 저장하지 않는다
import json,collections
B='https://web.poecdn.com/gen/image/'
D=json.load(open('/home/claude/w/pub/data.json'))[0]; M={}
for l in open('/home/claude/src/ee2/renderer/public/data/en/items.ndjson'):
    if l.strip():
        i=json.loads(l)
        if i.get('namespace')=='GEM' and (i.get('icon') or '').startswith(B): M[i['refName']]=i['icon'][len(B):]
for n,u in json.load(open('/home/claude/w/icons_extra.json')).items(): M.setdefault(n,u) # 다른 공개 도구 자료에서 채운 주소
F=collections.defaultdict(set)
for s in D['P']:
    if s['n'] in M and not s['L']: F[s['f'] or s['n']].add(M[s['n']])
print('계열 아이콘 종류 수',collections.Counter(len(v) for v in F.values()))
o={}; fam=0
for k in 'GP':
    for x in D[k]:
        n=x['n']
        if n in M: o[n]=M[n]
        elif k=='P' and len(F[x['f'] or n])==1 and not x['L']: o[n]=next(iter(F[x['f'] or n])); fam+=1
print({k:(sum(x['n'] in o for x in D[k]),len(D[k])) for k in 'GP'},'같은 계열로 채움',fam)
u=sorted(set(o.values())); ix={v:i for i,v in enumerate(u)}
json.dump({'u':u,'g':{n:ix[v] for n,v in o.items()}},open('/home/claude/w/pub/icons.json','w'),separators=(',',':'))
