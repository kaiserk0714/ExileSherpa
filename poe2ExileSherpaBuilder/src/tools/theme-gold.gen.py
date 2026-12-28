import re, colorsys
import os
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'../../..'))
src=re.sub(r'/\*.*?\*/','',open(ROOT+'/poe2ExileSherpaBuilder/src/styles/style.css').read(),flags=re.S)
T=':root[data-theme=gold]'
def warm(r,g,b,prop):
    h,l,s=colorsys.rgb_to_hls(r/255,g/255,b/255)
    if not (175<=h*360<=265 and (s<=0.5 or l>0.85)): return None
    if l<0.45: nl,ns=l*0.82,0.17 if l<0.2 else 0.24
    elif l<0.65: nl,ns=l,0.22
    else: nl,ns=l,0.28
    return [round(x*255) for x in colorsys.hls_to_rgb(38/360,nl,ns)]
def mapc(v,prop):
    def hx(m):
        s=m.group(1)
        if len(s) in (3,4): s=''.join(c*2 for c in s)
        if len(s) not in (6,8): return m.group(0)
        w=warm(*(int(s[i:i+2],16) for i in (0,2,4)),prop)
        return m.group(0) if w is None else '#%02x%02x%02x'%tuple(w)+s[6:]
    def rg(m):
        w=warm(int(m[2]),int(m[3]),int(m[4]),prop)
        return m.group(0) if w is None else f'{m[1]}({w[0]},{w[1]},{w[2]}{m[5]})'
    v=re.sub(r'#([0-9a-fA-F]{3,8})\b',hx,v)
    return re.sub(r'(rgba?)\(\s*(\d+)[ ,]+(\d+)[ ,]+(\d+)([^)]*)\)',rg,v)
def split(s,ch):
    out,d,cur=[],0,''
    for c in s:
        d+=c in '([';d-=c in ')]'
        if c==ch and d==0: out.append(cur);cur=''
        else: cur+=c
    return out+[cur]
COL=re.compile(r'^(--|color$|background|border|outline|box-shadow|text-shadow|fill$|stroke|caret|accent|scrollbar-color)')
def scope(sel):
    res=[]
    for s in split(sel,','):
        s=s.strip()
        m=re.match(r'^(:root|html)(?![\w-])',s)
        res.append(T+s[m.end():] if m else T+' '+s)
    return ',\n'.join(res)
def walk(css):
    i,out=0,[]
    while True:
        j=css.find('{',i)
        if j<0: break
        head=css[i:j].strip(); d=1;k=j+1
        while d:
            d+={'{':1,'}':-1}.get(css[k],0);k+=1
        body=css[j+1:k-1]; i=k
        head=head.split(';')[-1].strip()
        if head.startswith('@'):
            if head.startswith(('@media','@supports','@container')):
                inner=walk(body)
                if inner: out.append(head+'{\n'+inner+'\n}')
            continue
        assert '{' not in body, head
        ds=[]
        for dec in split(body,';'):
            if ':' not in dec: continue
            p,v=dec.split(':',1);p=p.strip()
            if COL.match(p): ds.append(f'{p}:{mapc(v.strip(),p)}')
        if ds: out.append(scope(head)+'{'+';'.join(ds)+'}')
    return '\n'.join(out)
def svg(s): return 'url("data:image/svg+xml,'+s.replace('#','%23').replace('<','%3C').replace('>','%3E')+'")'
frame=svg("<svg xmlns='http://www.w3.org/2000/svg' width='72' height='72'><path fill='none' stroke='#6b5a37' d='M.5 .5H71.5V71.5H.5Z'/><path fill='none' stroke='#e3c48a' stroke-width='3' d='M1.5 22V1.5H22M50 1.5H70.5V22M70.5 50V70.5H50M22 70.5H1.5V50'/><path fill='#e3c48a' d='M5 1l4 4-4 4-4-4ZM67 1l4 4-4 4-4-4ZM5 63l4 4-4 4-4-4ZM67 63l4 4-4 4-4-4Z'/></svg>")
P=lambda *a:',\n'.join(T+' '+x for x in a)
DECO=f'''
/* ---- 장식: 색·배경·테두리 그림만 사용해 배치가 움직이지 않음 ---- */
{T} body{{background-image:radial-gradient(ellipse at 50% 0%,rgba(227,196,138,.10),transparent 60%),repeating-linear-gradient(45deg,rgba(255,255,255,.012) 0 2px,transparent 2px 6px);background-attachment:fixed}}
{P('.btn:not(.on)','select','#skb','.tgp','#tabs button.solo')}{{background-image:linear-gradient(rgba(255,226,160,.07),rgba(0,0,0,.18));border-color:#6b5a37;border-radius:2px}}
{P('.btn.on','[role=tablist] [aria-selected=true]','.itab [aria-selected=true]')}{{background:linear-gradient(#e6c987,#b8944f)!important;border-color:#f0d79c!important;color:#17120a!important}}
{P('.btn.on *','[role=tablist] [aria-selected=true] *','.itab [aria-selected=true] *')}{{color:#17120a!important}}
{P('#tabs [role=tab][aria-selected=true]')}{{background:{svg("<svg xmlns='http://www.w3.org/2000/svg' width='10' height='10'><path fill='#fff2c8' d='M5 0l5 5-5 5-5-5Z'/></svg>")} left -1px center/10px no-repeat,{svg("<svg xmlns='http://www.w3.org/2000/svg' width='10' height='10'><path fill='#fff2c8' d='M5 0l5 5-5 5-5-5Z'/></svg>")} right -1px center/10px no-repeat,linear-gradient(#e6c987,#b8944f)}}
{P('.gv-dh','.ph')}{{background-image:linear-gradient(90deg,transparent,#d8b877 20%,#d8b877 80%,transparent),linear-gradient(rgba(255,226,160,.07),transparent);background-size:100% 1px,100% 100%;background-position:bottom,0 0;background-repeat:no-repeat}}
{P('h2','h3')}{{color:#e3c48a}}
{P('.gv-c')}{{outline:1px solid rgba(216,184,119,.55);outline-offset:-4px}}
/*PANELS*/{{border-image:{frame} 24 / 24px / 0 stretch}}
'''
PANELS=['.gv-inv','.gv-det','.pn','#gL','#gP','.gbx','.zrp','.an-p','.nw-b','.hp-b','.lvb','#t-tree .cv']
open(ROOT+'/poe2ExileSherpaBuilder/src/styles/theme-gold.css','w').write('/* ExileSherpa 골드 디자인 (Agent.CF 시안). html[data-theme=gold] 일 때만 적용 */\n'+walk(src)+DECO.replace('/*PANELS*/',P(*PANELS)))
