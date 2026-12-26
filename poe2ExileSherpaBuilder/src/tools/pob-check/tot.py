# 스킬 하나의 옵션을 PoB와 하나씩 맞춰 본다: python3 tot.py "Shred|Devour"
import json,sys,re
O={o['n']:o for o in json.load(open('/tmp/poe2patch/our.json'))}; R=json.load(open('/tmp/poe2patch/ref.json'))
D=json.load(open(''+__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/../../data/data.json'))[0]
for n in sys.argv[1].split('|'):
    o=O[n]; p=next((q for q in R[n] if q['set']==o['part']),R[n][0]); a=o['a']
    P={};Q={}
    for m in p['mods']:
        k,nm,v,s=m.split('|',3); P.setdefault(k,[]).append((round(float(v),1),nm,s))
    for sn,i,L in o['src']:
        for m in L:
            if m['v'] is None: print('NONE',sn,i,m); continue
            Q.setdefault(m['k'],[]).append((m['v'],m['t'] or '',i))
    px=[z for g in D['G']+D['GR'] if g['n']==n for q in g['c']['p'] if q['l']==o['part'] for z in q.get('px',[])]
    print('##',n,o['part'],'우리',round(a['hit']),round(a['rate'],2),a['cch'],a['cb'],a['sl'],a['lim'],'PoB',round(p.get('AverageDamage') or 0),p.get('Speed'),p.get('CritChance'),p.get('CritMultiplier'),'px',px,'glv',a['glv'])
    for k in('inc','more','gain','cd','cdm','spd','spdm','cc'):
        x=sorted(v[0] for v in P.get(k,[])); y=sorted(v[0] for v in Q.get(k,[]))
        xx=x[:]; yy=y[:]
        for v in x:
            if v in yy: xx.remove(v); yy.remove(v)
        print('  ',k,'PoB만',[z for z in P.get(k,[]) if z[0] in xx][:12],'우리만',[z for z in Q.get(k,[]) if z[0] in yy][:12])
