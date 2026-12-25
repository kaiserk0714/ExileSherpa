# pub/ → 저장소 폴더. 파일마다 내용 해시를 붙여 업데이트가 바로 보이게 한다
import re,shutil,hashlib,os,sys
P='pub/';O='/home/claude/exilesherpa/poe2ExileSherpaBuilder/'
os.makedirs(O,exist_ok=True); h={f:hashlib.md5(open(P+f,'rb').read()).hexdigest()[:8] for f in os.listdir(P)}
BIN=[f for f in h if f.endswith(('.webp','.png','.jpg'))]
for f in BIN: shutil.copy(P+f,O+f)
T={f:open(P+f,encoding='utf-8').read() for f in h if f not in BIN}
for f in ['app.js','app.en.js']+[x for x in T if x.endswith('.js') and x not in('app.js','app.en.js','boot.js')]:
    T[f]=re.sub(r"fetch\('([\w.]+\.json)'\)",lambda m:f"fetch('{m[1]}?v={h[m[1]]}')",T[f]); h[f]=hashlib.md5(T[f].encode()).hexdigest()[:8]
T['boot.js']=T['boot.js'].replace("'app.en.js' : 'app.js'",f"'app.en.js?v={h['app.en.js']}' : 'app.js?v={h['app.js']}'"); assert '?v=' in T['boot.js']; h['boot.js']=hashlib.md5(T['boot.js'].encode()).hexdigest()[:8]
T['index.html'],n=re.subn(r'src="([\w.]+\.js)"',lambda m:f'src="{m[1]}?v={h[m[1]]}"',T['index.html']); assert n>=10,n
T['index.html']=re.sub(r'href="([\w.]+\.json)"',lambda m:f'href="{m[1]}?v={h[m[1]]}"',T['index.html'])
for f in BIN: T['index.html']=T['index.html'].replace('"'+f+'"',f'"{f}?v={h[f]}"')
for f in os.listdir('landing'): shutil.copy('landing/'+f,O+'../'+f)
# 첫 화면 버전: ver.txt의 번호, 올린 시각(한국), 게임 자료 날짜
import datetime,json; VR=open('ver.txt').read().strip(); KT=(datetime.datetime.now(datetime.timezone.utc)+datetime.timedelta(hours=9)).strftime('%Y-%m-%d %H:%M'); L=open('landing/index.html',encoding='utf-8').read(); L=L.replace('{{VER}}',VR).replace('{{TIME}}',KT).replace('{{PATCH}}',json.load(open('data.json'))[0]['V']['p']); assert '{{' not in L; open(O+'../index.html','w',encoding='utf-8').write(L)
for f in T: open(O+f,'w',encoding='utf-8').write(T[f])
for f in ['LICENSE-ExiledExchange2.txt','LICENSE-PathOfBuilding.md']: shutil.copy('repo/'+f,O+f)
open(O+'../.nojekyll','w').close(); print(len(T),n)

# 원본도 저장소에 같이 둔다
S=O+'../source/'; shutil.rmtree(S,ignore_errors=True); os.makedirs(S)
shutil.copytree('src',S+'src'); shutil.copytree('i18n',S+'i18n',ignore=shutil.ignore_patterns('__pycache__')); [shutil.copy(f,S+f) for f in ['bld.sh','deploy.py']]
open(S+'README.md','w').write('# 원본\n\n화면 코드는 `src/app/*.js`(순서대로 이어 붙임), 모양은 `src/style.css`, 틀은 `src/index.html`이에요. 계산 코드(engine.js, calc.js 등)와 자료는 `poe2ExileSherpaBuilder/`에 있는 것이 원본이에요.\n')

shutil.copytree('tools',S+'tools',ignore=shutil.ignore_patterns('__pycache__')); [shutil.copy(f,S+'tools/'+f) for f in ['update.sh','ex.py','luap.py','build.py','calcdata.py','fixups.py','uc.py','uqfl.py','icons.py','icons_extra.json','icons_poe2db.json','iicons.py','abyss.py','special.py','jewel_x.py','mk_jewel.py','abyss_ko.json','item_icons.json','shic.txt']]
open(S+'README.md','a').write('\n패치 때 자료 갱신은 `tools/update.sh`: PoB 자료를 받아 다시 만들고, 달라진 항목과 PoB 대조 결과를 보여 줘요.\n')
