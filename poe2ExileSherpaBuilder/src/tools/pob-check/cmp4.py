import json,sys,math
def load(V):
    v=V.replace('A',''); return {o['n']:o for o in json.load(open('/tmp/poe2patch/our%s.json'%v))},json.load(open('/tmp/poe2patch/ref%s.json'%v))
def ratio(o,P):
    if not P: return None
    m=[p for p in P if p['set']==o['part']]; p=(m or P)[0]; a=o['a']
    miss=(1.4 if 'Planned Fuse' in o['sup'] else 1)
    br=next((1+float(x.split('|')[2])/100 for x in p.get('mods',[]) if 'Barrage Repeats' in x),1)
    if br>1: a={**a}; f=a['sl']; a['dps']=a['dps']-a['cnt']*(1-1/f)*(a['dps']/a['cnt']-sum(a['x'].values())) if f else a['dps']; p={**p,'TotalDPS':(p.get('TotalDPS') or 0)/br}
    # 소환수: PoB는 마릿수를 설정에서 따로 넣으므로 한 마리끼리 비교한다
    if o['min']: return a['dps']/a['cnt']/((p.get('TotalDPS') or 0)+(p.get('IgniteDPS') or 0)) if p.get('TotalDPS') else None
    if not m: return None
    ign=p.get('IgniteDPS') or 0; T=(p.get('TotalDPS') or 0)+(p.get('PoisonDPS') or 0)+(p.get('BleedDPS') or 0)+ign+(p.get('TotalDot') or 0)
    x=sum(v for k,v in a['x'].items() if k!='ignite' or ign); hd=a['dps']/a['cnt']-sum(a['x'].values())
    if a['lim']=='재사용 대기시간' and p.get('AverageDamage'): return a['hit']*a['hc']/miss/p['AverageDamage']
    if T<=0: return 1 if not hd+x else None
    return (hd+x)/miss/T
if __name__=='__main__':
    for V in sys.argv[1:]:
        O,R=load(V); L=sorted((ratio(o,R.get(n)) or -1,n,o['part'],o['w']) for n,o in O.items()); ok=[l for l in L if l[0]>0]
        print(V,'비교',len(ok),'±5%',sum(.95<=l[0]<=1.053 for l in ok),'±10%',sum(.9<=l[0]<=1.11 for l in ok),'±25%',sum(.8<=l[0]<=1.25 for l in ok),'| 비교 불가',[l[1] for l in L if l[0]<=0])
        print('  ',[(round(l[0],2),l[1]) for l in ok if not .9<=l[0]<=1.11])
