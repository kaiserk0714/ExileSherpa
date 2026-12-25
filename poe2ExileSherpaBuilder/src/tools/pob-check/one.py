import os; VS=os.environ.get('V','A').replace('A','')
import json,sys,re
sys.argv=[sys.argv[0]]+sys.argv[1:]
O={o['n']:o for o in json.load(open('/tmp/poe2patch/our%s.json'%VS))}; R=json.load(open('/tmp/poe2patch/ref%s.json'%VS))
TY=['Physical','Fire','Cold','Lightning','Chaos']
for n in sys.argv[1:]:
    o=O[n]; P=R[n]; p=next((q for q in P if q['set']==o['part']),P[0]); mh=p.get('mh') or p
    print('==',n,o['w'],o['part'],[q['set'] for q in P],'glv',o['a']['glv'],o['sup'],o['buf'])
    g=lambda t:(mh.get(t+'HitAverage') or 0)
    cc=(p.get('CritChance') or 0)/100; cm=p.get('CritMultiplier') or 1
    print('pob nocrit',{t:round(g(t)) for t in TY},'x crit',round(1+cc*(cm-1),3),'| our/crit',{k:round(v/(1+o['a']['cch']*o['a']['cb'])) for k,v in o['a']['by'].items()},'crit',round(1+o['a']['cch']*o['a']['cb'],3), 'W',o['W'])
    inc={}
    for m in p['mods']:
        k,nm,v,s=m.split('|',3)
        if k in('inc','more','gain','flat','conv','spdm','spd'):
            kk=k+' '+nm
            if k in('more','spdm'): inc[kk]=round(inc.get(kk,1)*(1+float(v)/100),3)
            else: inc[kk]=round(inc.get(kk,0)+float(v),1)
    print('  POB',inc)
    our={}
    for sn,sid,L in o['src']:
        for m in L:
            kk=m['k']+' '+('/'.join(m['t']) if m['t'] else '*')+(' f:'+str(m['f']) if m['f'] else '')
            if m['k'] in('inc','more','gain','flat','conv','spdm','spd','mx','zero'):
                if m['k'] in('more','spdm'): our[kk]=round(our.get(kk,1)*(1+m['v']/100),3)
                else: our[kk]=round(our.get(kk,0)+m['v'],1)
    print('  OUR',our)
