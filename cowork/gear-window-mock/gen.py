# 장비 창 통일 시안 2판 생성기 (Agent.DS). 실행: python3 gen.py <출력폴더>  -> w/m/mc-<창>-<ko|en>.html
T={'ko':dict(new='장비 새로만들기',edit='장비 수정하기',amulet='장비 수정하기',rune='룬 넣기',forge='룬벼림',uni='고유 아이템으로 변경',box='추천 장비함',rec='추천 장비',jw='추천 주얼',lib='주얼 보관함',res='저항 상세',
 save='저장',wear='착용',trade='거래소',close='닫기',del_='삭제',worn='착용 중',stat='착용 후 스탯',pre='접두',suf='접미',sock='룬 소켓',must='필수',add='추가',put='넣기',em='액체 감정',
 emn=['분노','죄책감','탐욕'],search='이름·효과 검색',tabs=['접두','접미','에센스','심연'],item='광신도 활',slot='빈 소켓',life='생명력',lvl='착용 레벨',tl='목록',tc='카드',sum='요약',
 hint_must='필수 = 거래소 검색에 꼭 넣을 옵션',sortd='DPS 순',mods='옵션 21개',nodes='노드 38개',runes='룬 18개',unis='고유 119개',sets='무기 세트 2 고르기',typ='종류',total='합계',
 q='퀄리티',il='아이템 레벨',pd='물리 피해',cc='치명타 확률',ml=['물리 피해 (170~179)% 증가','번개 피해 (1~12)~(202~234) 추가','화염 피해 (88~101)~(133~154) 추가','정확도 +(551~650)','공격 스킬의 원소 피해 (87~100)% 증가'],
 nl=[('폭풍의 길','번개 피해 +20%'),('날카로운 시선','치명타 확률 +30%'),('피의 갈증','생명력 흡수 3%')],rl=[('룬 A','화염 피해 +12%'),('룬 B','번개 피해 +10%'),('룬 C','공격 속도 +5%')],
 ul=[('라이온아이의 섬광','무거운 활','DPS −34%'),('과부우박','조잡한 활','DPS −81%'),('가학자의 자비','한손 철퇴','DPS +12%')],
 resn=['화염','냉기','번개','카오스'],rr=['엔드게임 페널티','캠페인 고정 보상','패시브','희귀 장비 옵션'],fg='룬벼림 옵션',forged='벼림 칸',trg='고유 호신부'),
'en':dict(new='New item',edit='Edit item',amulet='Edit item',rune='Add runes',forge='Runeforge',uni='Change to unique',box='Suggested gear box',rec='Suggested gear',jw='Suggested jewels',lib='Jewel stash',res='Resistance details',
 save='Save',wear='Wear',trade='Trade',close='Close',del_='Delete',worn='Worn',stat='Stats when worn',pre='Prefix',suf='Suffix',sock='Rune sockets',must='Must',add='Add',put='Insert',em='Liquid Emotions',
 emn=['Ire','Guilt','Greed'],search='Search name or effect',tabs=['Prefix','Suffix','Essence','Abyss'],item='Fanatic Bow',slot='Empty socket',life='Life',lvl='Level',tl='List',tc='Card',sum='Summary',
 hint_must='Must = always in the trade search',sortd='By DPS',mods='21 mods',nodes='38 nodes',runes='18 runes',unis='119 uniques',sets='Pick weapon set 2',typ='Type',total='Total',
 q='Quality',il='Item level',pd='Physical damage',cc='Crit chance',ml=['Increased physical damage (170~179)%','Adds (1~12) to (202~234) lightning damage','Adds (88~101) to (133~154) fire damage','+(551~650) to accuracy rating','(87~100)% increased elemental damage with attacks'],
 nl=[('Storm Path','+20% lightning damage'),('Keen Eye','+30% crit chance'),('Blood Thirst','3% life leech')],rl=[('Rune A','+12% fire damage'),('Rune B','+10% lightning damage'),('Rune C','+5% attack speed')],
 ul=[('Lioneye’s Glare','Heavy Bow','DPS −34%'),('Widowhail','Crude Bow','DPS −81%'),('Sadist’s Mercy','One Hand Mace','DPS +12%')],
 resn=['Fire','Cold','Lightning','Chaos'],rr=['Endgame penalty','Campaign reward','Passives','Rare gear mods'],fg='Runeforge mods',forged='Forge slot',trg='Unique charm')}
CSS='''*{box-sizing:border-box}:root{--bg:#171510;--pan:#25211a;--band:#3b3324;--in:#1b1813;--line:#493f2d;--soft:#383023;--ink:#faf8f5;--dim:#d1c4ad;--txt:#ebe5db;--uq:#f29d5c;--ac:#e6c987;--ac2:#b8944f;--ok:#6fdcab;--bad:#ff7b7b}
body{margin:0;background:#0f0d0b;color:var(--txt);font:14px/1.45 'IBM Plex Sans KR',system-ui,sans-serif;padding:12px}
.win{border:2px solid var(--ac2);border-radius:8px;background:var(--bg);display:grid;grid-template-columns:var(--l,248px) minmax(0,1fr) var(--r,296px);grid-template-rows:auto 1fr;height:var(--h,680px);overflow:hidden}
.bar{grid-column:1/-1;display:flex;align-items:center;gap:10px;padding:9px 14px;background:var(--band);border-bottom:1px solid var(--ac2)}
.chip{font-weight:700;background:var(--ac);color:#14120e;border-radius:5px;padding:3px 10px;white-space:nowrap}.chip.g{background:#5bd37a}
.nm{font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sp{flex:1}
.b{font:inherit;color:var(--txt);background:var(--soft);border:1px solid var(--line);border-radius:5px;padding:5px 12px;white-space:nowrap;min-width:72px;text-align:center}
.b.on{background:linear-gradient(var(--ac),var(--ac2));color:#14120e;border-color:var(--ac2);font-weight:700}.b.s{min-width:64px;padding:3px 8px}
.pl,.pm,.pr{overflow:auto;padding:10px;display:flex;flex-direction:column;gap:8px}.pl{border-right:1px solid var(--line)}.pr{border-left:1px solid var(--line)}
.sec{border:1px solid var(--line);border-radius:6px;background:var(--pan)}.sec>h4{margin:0;padding:5px 10px;font-size:13px;background:var(--band);display:flex;justify-content:space-between;border-radius:5px 5px 0 0}.sec>div{padding:6px 8px}.sec>h4 i{font-style:normal;color:var(--dim);font-weight:400}
.slot{border:1px dashed var(--line);border-radius:4px;padding:5px 8px;color:var(--dim);margin:3px 0;display:flex;justify-content:space-between}.slot.on{border:1px solid var(--ac);color:var(--ink);background:#2f2819}
.st{display:grid;grid-template-columns:repeat(3,1fr);gap:4px}.st small{display:block;color:var(--dim);font-size:12px}.st b{font-size:16px}.bad{color:var(--bad)}.ok{color:var(--ok)}.dim{color:var(--dim)}.bl{color:#9ab0ff}.uq{color:var(--uq)}
.seg{display:flex;gap:0}.seg span{flex:1;text-align:center;padding:5px 0;border:1px solid var(--line);background:var(--pan);color:var(--dim)}.seg span:first-child{border-radius:5px 0 0 5px}.seg span:last-child{border-radius:0 5px 5px 0}.seg span.on{background:var(--band);color:var(--ink);border-color:var(--ac2)}
input.q{font:inherit;color:var(--txt);background:var(--in);border:1px solid var(--line);border-radius:5px;padding:6px 10px;width:100%}
.hd{display:flex;justify-content:space-between;align-items:baseline;padding:2px 2px 4px;color:var(--ink);font-weight:700}.hd span{color:var(--dim);font-weight:400;font-size:13px}
.row{display:grid;grid-template-columns:var(--c);align-items:center;gap:10px;padding:7px 8px;border-bottom:1px solid var(--soft);min-height:50px}.row.on{background:#2f2819;outline:1px solid var(--ac2);border-radius:4px}
.ic{width:36px;height:36px;border:1px solid var(--line);background:var(--in);border-radius:4px}
.cb{width:16px;height:16px;border:1px solid var(--ac2);border-radius:3px;background:var(--in);display:inline-block}.cb.k{background:var(--ac)}
.card{border:1px solid var(--ac2);background:var(--in);border-radius:4px}.card h5{margin:0;padding:8px;text-align:center;background:var(--band);font-size:15px;line-height:1.3}.card .r{padding:3px 12px;display:flex;justify-content:space-between}.card hr{border:0;border-top:1px solid #6a8fd0;margin:6px 12px}
.emo{display:flex;flex-direction:column;font-size:12px;line-height:1.35;color:var(--dim)}
.act{display:flex;gap:8px;margin-top:8px}.act .b{flex:1}
table{width:100%;border-collapse:collapse}td,th{padding:7px 8px;text-align:right;border-bottom:1px solid var(--soft)}td:first-child,th:first-child{text-align:left}
.tabs,.foot{display:none}
.m .win{grid-template-columns:1fr;grid-template-rows:auto auto 1fr auto;height:var(--h,800px)}.m .bar{padding:8px 10px;gap:6px}.m .pl{border:0;border-bottom:1px solid var(--line);flex-direction:row;flex-wrap:nowrap;overflow-x:auto;gap:6px;padding:8px}.m .pl .sec{min-width:150px}.m .pl .sec:first-child{min-width:190px}.m .pr{display:none;flex:1}
.m .tabs{display:flex;gap:6px;padding:6px 10px;background:var(--pan)}.m .tabs .b{flex:1}.m .foot{display:flex;gap:6px;padding:8px 10px;background:var(--band);border-top:1px solid var(--ac2)}.m .foot .b{flex:1;min-width:0;padding:6px 4px}
.m.cv .pm,.m.cv .pl{display:none}.m.cv .pr{display:flex}.m .row{--c:var(--cm)!important}.m .t{display:none}.m .row .b.s{min-width:56px}.m.cv .mw{display:none}.m .mw{display:flex;flex-direction:column;overflow:hidden;min-height:0}
'''
def card(t,uq=False,lines=None):
    L=lines or [(t['q'],'+20%'),(t['il'],'79+'),(t['pd'],'99~165'),(t['cc'],'9.42%')]
    nm=t['item']
    return f'<div class="card"><h5 class="{"uq" if uq else ""}">{nm}</h5>'+''.join(f'<div class="r"><span class="dim">{a}</span><b class="bl">{b}</b></div>' for a,b in L)+f'<hr><div class="r"><span class="bl">{t["ml"][1]}</span></div><div class="r"><span class="bl">{t["ml"][0]}</span></div></div>'
def stats(t):
    return f'<div class="sec"><h4>{t["stat"]}</h4><div class="st"><span><small>DPS</small><b>2.8만</b> <span class="bad">−58%</span></span><span><small>{t["life"]}</small><b>2,050</b></span><span><small>{t["lvl"]}</small><b>79</b></span></div></div>'
def slots(t,sel=None):
    def sl(n,k):return f'<div class="slot{" on" if sel==k else ""}"><span>+ {t["add"]}</span></div>'
    return f'<div class="sec"><h4>{t["pre"]}<i>0 / 3</i></h4><div>{sl(0,"p")*2}</div></div><div class="sec"><h4>{t["suf"]}<i>0 / 3</i></h4><div>{sl(0,"s")*2}</div></div>'+runesec(t,sel)
def runesec(t,sel=None):
    return f'<div class="sec"><h4>{t["sock"]}<i>0 / 2</i></h4><div><div class="slot{" on" if sel=="r1" else ""}"><span>{t["slot"]} 1</span></div><div class="slot"><span>{t["slot"]} 2</span></div></div></div>'
def lst(t,head,rows,cols,colsm):
    return f'<input class="q" placeholder="{t["search"]}"><div class="hd"><b>{head[0]}</b><span>{head[1]}</span></div>'+''.join(rows)
def mods(t):
    seg=f'<div class="seg">'+''.join(f'<span class="{"on" if i==0 else ""}">{x}</span>' for i,x in enumerate(t['tabs']))+'</div>'
    rows=[f'<div class="row{" on" if i==0 else ""}" style="--c:20px 1fr 40px 54px 72px;--cm:20px 1fr 64px 64px"><i class="cb{" k" if i==0 else ""}"></i><span>{x}</span><span class="dim t">T1</span><span class="ok">+{70-9*i}%</span><button class="b s">{t["add"]}</button></div>' for i,x in enumerate(t['ml'])]
    return seg+lst(t,(t['mods'],t['sortd']),rows,0,0)+f'<div class="dim" style="font-size:12px"><i class="cb k"></i> {t["hint_must"]}</div>'
def nodes(t):
    rows=[]
    for i,(a,b) in enumerate(t['nl']):
        e=''.join(f'<span>◆ {x}</span>' for x in t['emn'])
        rows.append(f'<div class="row{" on" if i==0 else ""}" style="--c:1fr 84px 54px 72px;--cm:1fr 64px 48px 64px"><span><b>{a}</b><br><span class="dim">{b}</span></span><span class="emo">{e}</span><span class="ok">+{8-2*i}.{i}%</span><button class="b s">{t["add"]}</button></div>')
    return lst(t,(t['nodes'],t['sortd']),rows,0,0)
def runes(t,forge=False):
    rows=[f'<div class="row{" on" if i==0 else ""}" style="--c:36px 1fr 54px 72px;--cm:36px 1fr 48px 64px"><div class="ic"></div><span><b>{a}</b><br><span class="dim">{b}</span></span><span class="ok">+{2+i}.{i}%</span><button class="b s">{t["put"] if not forge else t["add"]}</button></div>' for i,(a,b) in enumerate(t['rl'])]
    return lst(t,(t['fg'] if forge else t['runes'],t['sortd']),rows,0,0)
def unis(t):
    rows=[f'<div class="row{" on" if i==0 else ""}" style="--c:36px 1fr 72px;--cm:36px 1fr 64px"><div class="ic"></div><span><b class="uq">{a}</b> <span class="dim">{b}</span><br><span class="{"bad" if "−" in c else "ok"}">{c}</span></span><button class="b s">{t["wear"]}</button></div>' for i,(a,b,c) in enumerate(t['ul'])]
    return lst(t,(t['unis'],t['sortd']),rows,0,0)
def boxl(t):
    rows=[f'<div class="row{" on" if i==0 else ""}" style="--c:36px 1fr auto;--cm:36px 1fr auto"><div class="ic"></div><span><b>{t["item"]}</b><br><span class="ok">DPS +{12-4*i}%</span></span><span class="dim">{t["worn"] if i==0 else ""}</span></div>' for i in range(4)]
    return f'<div class="hd"><b>{t["box"]}</b><span>4</span></div>'+''.join(rows)
def resb(t):
    h=''.join(f'<th class="{c}">{n}</th>' for n,c in zip(t['resn'],('bad','bl','ok','uq')))
    r=''.join(f'<tr><td>{n}</td>'+''.join(f'<td>{v}</td>' for v in(('−60','−60','−60','0'),('+10','+10','+10','0'),('+16','+16','+16','+8'),('+117','+117','+101','+65'))[i])+'</tr>' for i,n in enumerate(t['rr']))
    return f'<table><tr><th></th>{h}</tr>{r}<tr><td><b>{t["total"]}</b></td>'+'<td><b>75%</b></td>'*4+'</table>'
def build(w,lang,mobile=False,view='list'):
    t=T[lang];ch='g' if w=='new' else ''
    # 창별 구성: left 칸, 가운데, 오른쪽, 아래 버튼
    cfg={'new':(stats(t)+slots(t,'p'),mods(t),card(t),('save','wear','trade')),
         'edit':(stats(t)+slots(t,'p'),mods(t),card(t),('save','wear','trade')),
         'amulet':(stats(t)+f'<div class="sec"><h4>{t["em"]}<i>3</i></h4><div>'+''.join(f'<div class="slot on"><span>◆ {x}</span></div>' for x in t['emn'])+'</div></div>'+slots(t),nodes(t),card(t),('save','wear','trade')),
         'rune':(stats(t)+runesec(t,'r1'),runes(t),card(t),('wear',)),
         'forge':(stats(t)+f'<div class="sec"><h4>{t["forged"]}<i>1</i></h4><div><div class="slot on"><span>+ {t["add"]}</span></div></div></div>',runes(t,True),card(t),('wear',)),
         'uni':(stats(t)+f'<div class="sec"><h4>{t["typ"]}</h4><div>{t["item"]}</div></div>',unis(t),card(t,True),('wear','trade')),
         'box':('',boxl(t),card(t),('wear','del_')),
         'res':('',resb(t),'',())}[w]
    left,mid,right,btn=cfg
    title=t[w]
    # 제목줄: 오른쪽에 같은 순서 [저장][착용][거래소][닫기]
    bt=''.join(f'<button class="b{" on" if k=="wear" else ""}">{t[k]}</button>' for k in btn)+f'<button class="b">{t["close"]}</button>'
    if w=='box':
        # 목록 왼쪽 · 카드 오른쪽, 아래 착용/삭제만
        left_html=f'<div class="pm" style="grid-column:1/3;grid-row:2;">{mid}</div>' ;
    cols={'box':'--l:0px;--r:360px;','res':'--l:0px;--r:0px;','forge':'','rune':''}.get(w,'')
    if mobile:
        bar=f'<div class="bar"><span class="chip {ch}">{title}</span><span class="nm">{t["item"]}</span><span class="sp"></span><button class="b s" style="min-width:36px">✕</button></div>'
        tabs=f'<div class="tabs"><button class="b{" on" if view=="list" else ""}">{t["tl"]}</button><button class="b{" on" if view=="card" else ""}">{t["tc"]}</button></div>' if right else '<div></div>'
        foot=f'<div class="foot">{"".join(f"<button class=\"b{" on" if k=="wear" else ""}\">{t[k]}</button>" for k in btn)}<button class="b">{t["close"]}</button></div>'
        pl=f'<div class="pl">{left}</div>' if left else '<div></div>'
        return f'<!doctype html><meta charset=utf-8><style>{CSS}</style><body class="m{" cv" if view=="card" else ""}"><div class="win">{bar}{tabs}{pl.replace("<div class=\"pl\">","<div class=\"pl\">") if False else ""}<div class="pm">{mid}</div><div class="pr">{right}</div>{foot}</div>'.replace(f'<div class="pm">{mid}</div>',f'<div class="mw">{pl}<div class="pm" style="flex:1">{mid}</div></div>')
    bar=f'<div class="bar"><span class="chip {ch}">{title}</span><span class="nm">{t["item"]}</span><span class="sp"></span>{bt}</div>'
    return f'<!doctype html><meta charset=utf-8><style>{CSS}</style><body><div class="win" style="{cols}">{bar}<div class="pl"{" style=\"padding:0;border:0\"" if not left else ""}>{left}</div><div class="pm">{mid}</div><div class="pr"{" style=\"padding:0;border:0\"" if not right else ""}>{right}</div></div>'
if __name__=='__main__':
    import sys;out=sys.argv[1] if len(sys.argv)>1 else '.'
    for w in ['new','edit','amulet','rune','forge','uni','box','res']:
        for l in('ko','en'):
            open(f'{out}/w-{w}-{l}.html','w').write(build(w,l));open(f'{out}/m-{w}-{l}.html','w').write(build(w,l,True));open(f'{out}/mc-{w}-{l}.html','w').write(build(w,l,True,'card'))
