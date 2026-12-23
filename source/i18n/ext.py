import sys,re,collections; sys.path.insert(0,'/home/claude/w/i18n'); from tok import *
from tok import kept
C=collections.OrderedDict()
def f(kind,k,ctx):
    a=ctx[0]; b=ctx[1]; key=k.strip()
    fl='=' if kept(k,a,b) else ''
    C.setdefault(key,[set(),0]); C[key][0].add(fl); C[key][1]+=1; return None
for fn in sys.argv[1:]:
    s=open(fn).read(); n=parse(s); r=walk(n,f); assert r==s,(fn,'다시 합친 글이 다름')
if __name__=='__main__':
    print(len(C),sum(len(k) for k in C)); open('/home/claude/w/i18n/keys.txt','w').write('\n'.join(('='if '=' in v[0] and len(v[0])==1 else '~' if '=' in v[0] else '')+k for k,v in C.items()))
