# 스킬·보조젬 문구에서 게임 키워드(밑줄 단어)를 찾아 keywords.json(뜻, 서로의 연결)을 만들고 skill-fx.json·support-fx.json에 kw를 붙인다 (support-fx.py를 먼저 돌린다): python3 keywords.py <PoB 저장소>
import json,re,sys,os
from collections import Counter,defaultdict
try: from lupa.luajit21 import LuaRuntime
except ImportError: from lupa.luajit20 import LuaRuntime
H=os.path.dirname(os.path.abspath(__file__));O=H+'/../../data/pob-mods/'
L=LuaRuntime(encoding='latin-1')
t=L.eval('function(s) return loadstring(s)() end')(open(sys.argv[1]+'/src/Data/KeywordPopups.lua',encoding='latin-1').read())
u=lambda s:(s or '').encode('latin-1').decode('utf-8','replace').replace('\r','')
K={k:(u(v.name),u(v.description)) for k,v in t.items()}
W={};SF={}
for l in open(H+'/keywords.txt',encoding='utf-8'):
    if l.startswith('#') or not l.strip(): continue
    k,ko,gr,ex=l.rstrip('\n').split('|'); assert k in K and K[k][1],k
    W[k]={'ko':ko.split('/'),'g':gr}
    for f in ex.split(','): f and SF.__setitem__(f,k)
n2=lambda s:len(s)>2 and s[0].isupper()
cnt=defaultdict(Counter)
for k,(n,d) in K.items():
    if n and k in W: cnt[n][k]+=50
    for m in re.finditer(r'\[([A-Za-z0-9_-]+)(?:\|([^\]]+))?\]',d):
        if m[1] in W: cnt[m[2] or m[1]][m[1]]+=1
DENY={'Skills','Skill','Damage','Life','Mana','Effect','Unique Enemies','Additional'}
for a,c in cnt.items():
    if n2(a) and a not in SF and a not in DENY: SF[a]=c.most_common(1)[0][0]
rx=re.compile(r"(?<![A-Za-z])("+'|'.join(sorted(map(re.escape,SF),key=len,reverse=True))+r")(?:s|es)?(?![A-Za-z])")
F=json.load(open(O+'skill-fx.json'));use=Counter();hit=Counter();tot=Counter()
for n,z in F.items():
    ks=[]
    for x,y in [(z['d'],z.get('dk',''))]+[(l[2],l[1]) for p in z.get('parts',[]) for l in p['fx']]:
        for m in rx.finditer(x):
            k=SF[m[1]]
            if m[1]=='Fire' and re.match(r'(?!s? (?:damage|resist|penetr|spell|infus|hits?\b|exposure|and|or|skills?)|[-,.])',x[m.start()+4:],re.I): continue
            k in ks or ks.append(k)
            if y: tot[k]+=1; hit[k]+=any(w in y for w in W[k]['ko'])
    z['kw']=ks; use.update(ks)
SP=json.load(open(O+'support-fx.json'))
for n,z in SP.items():
    ks=[]
    for x in [z['d']]+[l[2] for p in z.get('parts',[]) for l in p['fx']]:
        for m in rx.finditer(x):
            k=SF[m[1]]
            if m[1]=='Fire' and re.match(r'(?!s? (?:damage|resist|penetr|spell|infus|hits?\b|exposure|and|or|skills?)|[-,.])',x[m.start()+4:],re.I): continue
            k in ks or ks.append(k)
    z['kw']=ks; use.update(ks)
out={}
for k,w in W.items():
    d=K[k][1];lk=list(dict.fromkeys(m[1] for m in re.finditer(r'\[([A-Za-z0-9_-]+)',d) if m[1] in W and m[1]!=k))
    out[k]={'en':K[k][0],'ko':w['ko'][0],'g':w['g'],'def':re.sub(r'\[(?:[^\]|]+\|)?([^\]]+)\]',r'\1',d).strip(),'link':lk,'n':use[k]}
json.dump(out,open(O+'keywords.json','w'),ensure_ascii=False,separators=(',',':'))
json.dump(F,open(O+'skill-fx.json','w'),ensure_ascii=False,separators=(',',':'))
json.dump(SP,open(O+'support-fx.json','w'),ensure_ascii=False,separators=(',',':'))
print('키워드',len(out),'스킬에 나온 것',sum(v>0 for v in use.values()),'키워드 있는 스킬',sum(bool(z['kw']) for z in F.values()),'/',len(F),'보조젬',sum(bool(z['kw']) for z in SP.values()),'/',len(SP))
print('한글이 잘 안 맞는 것',[(k,W[k]['ko'],f'{hit[k]}/{tot[k]}') for k in W if tot[k] and hit[k]/tot[k]<.8])
print('안 나온 것',[k for k in W if not use[k]])
