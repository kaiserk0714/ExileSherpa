# PoB 대조 2단계: export.js가 만든 빌드를 PoB(PoE2)에서 계산해 피해 부분마다 비교한다
# 준비: PathOfBuilding-PoE2 저장소를 따로 받고 pip install lupa. 쓰기: python3 compare.py <PoB 폴더> <export.js 결과 폴더>
# 한 번에 많이 돌리면 메모리를 많이 써서 40개씩 새 프로세스로 나눠 돌린다
import json, os, re, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
pob, out = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2])
ours = {o['f']: o for o in json.load(open(f'{out}/ours.json', encoding='utf8'))}
LUA = '''function(xml)
 local ok,e=pcall(loadBuildFromXML,xml,"t") if not ok then return "ERR "..tostring(e) end
 local o=build.calcsTab.mainOutput local r={} for _,k in ipairs({"TotalDPS","AverageDamage","Speed","CritChance","HitChance"}) do r[#r+1]=k.."="..tostring(o[k]) end
 local e=build.calcsTab.mainEnv.player.mainSkill.activeEffect.grantedEffect r[#r+1]="id="..e.id
 for _,x in ipairs(e.statSets or {}) do r[#r+1]="set="..tostring(x.label) end
 return table.concat(r,"|") end'''
def work(files):
    from lupa import luajit21
    os.chdir(f'{pob}/src')
    lua = luajit21.LuaRuntime(unpack_returned_tuples=True, encoding='latin-1')
    lua.execute(open(f'{HERE}/headless.lua', encoding='latin-1').read())
    lua.execute('dofile("HeadlessWrapper.lua")')
    fn = lua.eval(LUA)
    get = lambda x: [q.split('=', 1) for q in fn(x.encode('utf8').decode('latin-1')).split('|') if '=' in q]
    for f in files:
        x = open(f'{out}/xml/{f}.xml', encoding='utf8').read()
        m = re.search(r'(<SkillSet[^>]*>)(.*?)(</SkillSet>)', x, re.S)
        sk = re.findall(r'<Skill .*?</Skill>', m.group(2), re.S)[0]
        base = get(x[:m.start(2)] + sk + x[m.end(2):])
        gid, sets = dict(base).get('id'), [v for k, v in base if k == 'set']
        for p in ours[f]['parts']:
            if not p['hd']: continue
            if p['l'] not in sets:
                print(json.dumps({'f': f, 'l': p['l'], 'no': '이름이 맞는 부분 없음'}), flush=True); continue
            k = sets.index(p['l']) + 1
            s = re.sub(r'(<Gem [^>]*?)/>', lambda q: f'{q.group(1)}><StatSetIndex grantedEffect="{gid}" index="{k}"/></Gem>', sk, count=1)
            d = dict(get(x[:m.start(2)] + s + x[m.end(2):])); g = lambda n: float(d.get(n) or 0) if d.get(n) != 'nil' else 0.0
            print(json.dumps({'f': f, 'l': p['l'], 'r': p['hd'] / g('TotalDPS') if g('TotalDPS') else None, 'hit': p['hit'] * p['hc'] / g('AverageDamage') if g('AverageDamage') else None, 'rate': p['rate'] / g('Speed') if g('Speed') else None, 'hc': p['hc'] * 100 - g('HitChance')}), flush=True)
if len(sys.argv) > 3: work(sys.argv[3].split(',')); sys.exit()
ids, rows = sorted(ours), []
for i in range(0, len(ids), 40):
    q = subprocess.run([sys.executable, '-I', os.path.abspath(__file__), pob, out, ','.join(ids[i:i + 40])], capture_output=True, text=True)
    rows += [json.loads(l) for l in q.stdout.splitlines() if l.startswith('{"f"')]
ok = [x for x in rows if x.get('r')]
json.dump(rows, open(f'{out}/result.json', 'w'), ensure_ascii=False)
for t in (.02, .05, .1): print(f'{round(t*100)}% 안: {sum(abs(x["r"]-1) < t for x in ok)} / {len(ok)}')
for x in sorted(ok, key=lambda x: -abs(x['r'] - 1)):
    if abs(x['r'] - 1) >= .05: print(f"{ours[x['f']]['ko']} ({ours[x['f']]['skill']}) [{x['l']}] DPS {x['r']:.3f} 한 방 {x['hit']:.3f} 속도 {x['rate']:.3f} 명중 {x['hc']:+.0f}")
print('비교 못 한 부분', len(rows) - len(ok))
