# 주력 스킬별: PoB가 그 스킬 자체에서 더하는 값(px)과 부분별 종류(fl)를 data.json에 넣는다
import json,re,glob
W=__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/../../data/data.json'; D=json.load(open(W))[0]; R=json.load(open('/tmp/poe2patch/ref.json')); OT=[json.load(open(f)) for f in glob.glob('/tmp/poe2patch/ref[BC].json')]
TY=['physical','fire','cold','lightning','chaos']; FL={}
for f in glob.glob('/home/claude/src/pob/src/Data/Skills/*.lua'):
    t=open(f).read()
    for b in re.split(r'\n(?=skills\[")',t)[1:]:
        k=re.match(r'skills\["(\w+)"\]',b).group(1); L=[]
        for q in re.split(r'\n\t\t\[\d+\] = \{\n\t\t\tlabel',b)[1:]:
            l=re.match(r' = "([^"]*)"',q); m=re.search(r'baseFlags = \{(.*?)\n\t\t\t\}',q,re.S); L.append((l.group(1) if l else '',''.join(c for w,c in (('area','a'),('projectile','p'),('melee','m')) if m and re.search(r'\b%s = true'%w,m.group(1)))+('d' if 'spell_damage_modifiers_apply_to_skill_dot' in q else '')))
        FL[k]=L
MG=json.load(open('/tmp/poe2patch/mg.json')); n=0
SK=json.load(open('/tmp/poe2patch/sk.json')); OUR={o['n']:o for o in json.load(open('/tmp/poe2patch/our.json'))}
def fixbm(p):
    b=p.get('bm')
    if not b: return
    for i in range(len(b)):
        lo=max(b[:i] or [0]); hi=next((x for x in b[i+1:] if x),9e9)
        if lo<=1<=hi and i and (b[i]==0 or b[i]<b[i-1]): b[i]=1
QS={}
for f in glob.glob('/home/claude/src/pob/src/Data/Skills/act_*.lua'):
    for b in re.split(r'\n(?=skills\[")',open(f).read())[1:]:
        k=re.match(r'skills\["(\w+)"\]',b).group(1); m=re.search(r'\n\tqualityStats = \{(.*?)\n\t\}',b,re.S)
        if m: QS[k]=[(a,float(v)) for a,v in re.findall(r'\{ "([^"]+)", (-?[\d.]+)',m.group(1))]
def types(nm):
    if nm.startswith('Elemental'): return ['fire','cold','lightning']
    for t in TY:
        if nm.lower().startswith(t): return [t]
    return None
def setfl(c,eid,nm=''):
    L=[z for k in [eid]+[k for k,v in SK.items() if v==nm or k.startswith(eid.replace('Player','').replace('Ammo',''))] for z in FL.get(k,[])]
    for p in c['p']:
        fixbm(p); p.pop('fl',None)
        for l,f in L:
            if l==p['l']: p['fl']=f; break
for g in D['G']+D.get('GR',[]):
    setfl(g['c'],g['e'],g['n'])
    for p in ((g['c'].get('m') or {}).get('g',{}).get('p',[])): fixbm(p)
    for a,v in QS.get(g['e'],[]):
        if re.search(r'poison_effect|ignite_effect|chance_to_poison|inflict_bleeding',a):
            for p in g['c']['p']:
                q=[z for z in p['k'] if z[0]==a and len(z)==2]
                p['k']=[z for z in p['k'] if len(z)==2]
                if q: p['k'].append([a,v*20,'q'])
    for p in g['c']['p']:
        p.pop('px',None)
        q=next((z for z in R.get(g['n'],[]) if z['set']==p['l']),None)
        if not q: continue
        old=p.get('hf')
        for k in('hr','hf','nc','nh1'): p.pop(k,None)
        if q.get('hs') and q.get('Speed'):
            h=q['hs']/q['Speed']; V=[z for X in OT for z in X.get(g['n'],[]) if z['set']==p['l'] and z.get('hs') and z.get('Speed')]
            if abs(h-1)>.03 and q.get('TotalDPS'):
                # 속도가 달라도 초당 명중 횟수가 같으면 정해진 간격으로 때리는 스킬이다
                if any(abs(z['Speed']/q['Speed']-1)>.03 and abs(z['hs']/q['hs']-1)<.005 for z in V) or (old and abs(old/q['hs']-1)<.005): p['hf']=round(q['hs'],4)
                else: p['hr']=round(h,4)
        if not q.get('AverageDamage') and q.get('TotalDot') and not p['k'].count(['display_statset_no_hit_damage',1]): p['nh1']=1
        o=OUR.get(g['n'])
        if o and g['c'].get('cd') and q.get('Speed') and 'Trap' not in g['n'] and 'Channel' in g['st'] and q['Speed']>1.5/g['c']['cd'] : p['nc']=1
        px=[]
        for m in q['mods']:
            k,nm,v,s=m.split('|',3)
            if not s.startswith('Skill:'+g['e']) or k in('conv','flat'): continue
            if s!='Skill:'+g['e'] and not re.fullmatch(r'Skill:'+g['e'],s): continue
            t=types(re.sub(r'.*GainAs','',nm)) if k=='gain' else types(nm) if k in('inc','more','pen') else None
            if k=='gain' and re.match(r'(Physical|Fire|Cold|Lightning|Chaos)',nm): continue
            px.append([k,round(float(v),3)]+([t] if t else []))
        p['px']=px; n+=len(px)
# 소환수 주문: 레벨별 값이 없어 PoB의 소환수 피해표를 따라가게 한다
AD=D['AD']
for n,t,h in(('Skeletal Frost Mage','cold',MG[0]),('Skeletal Storm Mage','lightning',MG[1])):
    for p in next(g for g in D['G'] if g['n']==n)['c']['m']['g']['p']:
        p['d']={t:[[round(h*AD[min(99,2*i+1)]*z,1) for i in range(40)] for z in(.7,1.3)]}
CF=json.load(open('/tmp/poe2patch/cf.json'))
for g in D['G']:
    P=g['c']['p']+((g['c'].get('m') or {}).get('g',{}).get('p',[]))
    for p in P: p.pop('cf',None)
    if g['n'] in CF:
        l,f,mn=CF[g['n']]
        for p in ((g['c'].get('m') or {}).get('g',{}).get('p',[]) if mn else g['c']['p']):
            if p['l']==l: p['cf']=f
json.dump([D],open(W,'w'),ensure_ascii=False,separators=(',',':')); print('px',n)
