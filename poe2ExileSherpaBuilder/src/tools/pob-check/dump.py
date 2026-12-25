import sys,json; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from playwright.sync_api import sync_playwright
import page
J='''(opt)=>window.__g(`(()=>{const out=[],HC={};D.C.forEach((c,i)=>HC[c.n]=i);
const L=D.G.map((g,i)=>[g,i]).filter(z=>E.isMain(z[0]));window.__L=L;return L.map(([g,i])=>[g.n,i])})()`)'''
ONE='''([i])=>window.__g(`(()=>{const VV=window.__V;const g=D.G[${i}];let best=null;for(let c=0;c<D.C.length;c++){const W=E.weaponsFor(g,D.C[c].n,D.C[c].as_[0][0]);const h=E.HOME[D.C[c].n].includes(W[0]);if(h){best=c;break}}if(best===null)best=0;S.cls=best;S.asc=D.C[best].as_[VV.a<0?D.C[best].as_.length-1:VV.a][0];S.main=${i};S.uni=VV.u;S.q=1;S.boss=1;S.lv=VV.lv;S.weapon=E.weaponsFor(g,D.C[best].n,S.asc)[0];gen();if(!X)return null;const w=x=>({dps:x.dps,hit:x.hit,rate:x.rate,cch:x.cch,cb:x.cb,hc:x.hc,by:x.by,x:x.x,glv:x.glv,both:x.both,sl:x.sl,cnt:x.cnt,lim:x.lim,spd:x.spd,sg:x.sg});return {n:g.n,cls:D.C[S.cls].n,asc:S.asc,w:S.weapon,part:X.R[X.m].l,parts:X.R.map(q=>q.l),a:w(X.a),b:w(X.b),min:!!r.P.minion,sup:r.U.main.map(z=>z.s.n),src:X.S.map(q=>[q.n,q.id,q.L.filter(m=>!m.c||m.g==='boss'||m.g==='curse').map(m=>({k:m.k,v:m.v,t:m.t||0,f:m.f||0}))]),srcc:X.S.map(q=>[q.n,q.id,q.L.filter(m=>m.c&&m.g!=='boss'&&m.g!=='curse').map(m=>({k:m.k,v:m.v,t:m.t||0,f:m.f||0}))]),sid:Object.fromEntries(r.U.main.map(z=>[z.s.id||z.s.n,z.s.n])),W:X.W&&{d:X.W.d,r:X.W.r,is:X.W.is,cc:X.W.cc},buf:[...r.S.use,...r.F].map(z=>z.g.n),xml:pobXML(D,r,E,nodes,WU,null)}})()`)'''
with sync_playwright() as p:
    g,e=page.ses(p)
    g.evaluate("()=>window.__g(`dropIM()`)")
    import os; V=os.environ.get("V","A"); g.evaluate("v=>{window.__V=v}",{"A":{"a":0,"lv":90,"u":0},"B":{"a":-1,"lv":74,"u":0},"C":{"a":1,"lv":96,"u":1}}[V]); g.wait_for_timeout(500); L=g.evaluate(J,0); print(len(L)); O=[]
    for n,i in L:
        try: o=g.evaluate(ONE,[i])
        except Exception as x: print(n,str(x)[:200]); continue
        if o: O.append(o)
        else: print('none',n)
    json.dump(O,open('/tmp/poe2patch/our%s.json'%('' if V=='A' else V),'w')); print(len(O),e[:3])
