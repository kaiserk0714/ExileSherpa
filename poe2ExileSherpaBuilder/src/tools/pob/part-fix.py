# 스킬 부분별로 빠져 있던 수치를 PoB(PoE2) 스킬 자료에서 읽어 data.json에 넣는다
# 쓰기: python3 tools/pob/part-fix.py <PathOfBuilding-PoE2 폴더>   (pip install lupa 필요, 여러 번 돌려도 결과가 같다)
#   pt  그 부분만의 사용 시간(초). 무기 속도 대신 쓴다: castTimeOverride(회오리바람 피 강화), attackTime(방패의 벽)
#   ct  그 부분만의 시전 시간(초): base_spell_cast_time_ms가 더해지는 부분(냉기 주입 전기불꽃)
#   hf  초당 타격 수: 모래 원반 sand_disk_hit_frequency_ms
#   bm  무기 피해 배율: 부분에 배율이 없으면 스킬의 배율을 쓴다
#   k   쇠뇌 탄약 스킬(…AmmoPlayer)에만 적힌 재장전 속도
#   px  스킬이 거는 원소 노출(고유 적에게는 절반), 부분의 공격 속도 증폭
#   wd·wt·sha  방패 공격: 무기 대신 쓰는 물리 피해와 방패 방어도 15당 더해지는 물리 피해
import glob, json, os, sys
from lupa import luajit21
HERE = os.path.dirname(os.path.abspath(__file__)); FILE = os.path.join(HERE, '../../data/data.json')
lua = luajit21.LuaRuntime(encoding='latin-1')
lua.execute('''S={} local function mk(n) return function(...) return {n,...} end end
function load_sk(t) local f=assert(loadstring(t)) local any=setmetatable({},{__index=function(_,k) return k end})
 local env=setmetatable({},{__index=function(_,k) if _G[k]~=nil then return _G[k] end return mk(k) end}) local z=setmetatable({},{__index=function() return 0 end})
 env.SkillType=any env.ModFlag=z env.KeywordFlag=z env.bit=bit setfenv(f,env) f()(S,mk("mod"),mk("flag"),mk("skill")) end''')
for f in glob.glob(os.path.join(sys.argv[1], 'src/Data/Skills/act_*.lua')):
    lua.globals().load_sk(open(f, encoding='utf8', errors='replace').read().replace('\ufeff', '').encode('utf8').decode('latin-1'))
S, raw = lua.globals().S, json.load(open(FILE, encoding='utf8')); D = raw[0]; log = []
rows = lambda t: [(c[1], c[2]) for c in t.values()] if t else []
for g in D['G']:
    e = g.get('e') or ''; ammo = S[e] if 'Ammo' in e else None
    s = S[e.replace('Ammo', '')]
    if s is None or not s['statSets']: continue
    LV = s['levels']; sets = {st['label']: st for st in s['statSets'].values()}
    rel = sum(v for st in (ammo['statSets'].values() if ammo else []) for k, v in rows(st['constantStats']) if k == 'active_skill_reload_speed_+%_final')
    expo = max([v for st in sets.values() for k, v in rows(st['constantStats']) if k == 'all_exposure_on_hit_magnitude'] or [0])
    for p in g['c'].get('p', []):
        st = sets.get(p['l'])
        if not st: continue
        c = dict(rows(st['constantStats'])); stats = list(st['stats'].values()) if st['stats'] else []; old = json.dumps(p)
        if 'cyclone_blood_coating_wave_frequency_ms' in c and st['label'] == 'Blood-Enhanced': p['pt'] = c['cyclone_blood_coating_wave_frequency_ms'] / 1000
        if 'base_spell_cast_time_ms' in c: p['ct'] = round(s['castTime'] + c['base_spell_cast_time_ms'] / 1000, 3)
        if 'sand_disk_hit_frequency_ms' in c and 'cyclone_sand_coating_disk_frequency_ms' not in c: p['hf'] = round(1000 / c['sand_disk_hit_frequency_ms'], 4); p.pop('hr', None)
        if 'world_cutter_sand_hit_frequency_ms' in c: p['hf'] = round(1000 / c['world_cutter_sand_hit_frequency_ms'], 4); p.pop('hr', None)
        if p.get('bm') and LV[20] and LV[20]['baseMultiplier'] and len(set(p['bm'])) == 1: p['bm'] = [(st['levels'][i] and st['levels'][i]['baseMultiplier']) or LV[i]['baseMultiplier'] for i in range(1, 41)]
        if rel: p['k'] = [k for k in p['k'] if not (k[0] == 'active_skill_reload_speed_+%_final' and len(k) == 2)] + [['active_skill_reload_speed_+%_final', rel]]
        px = p.get('px') or []
        if expo and not any(z[0] == 'crs' for z in px): px = px + [['crs', expo / 2, ['fire', 'cold', 'lightning']]]
        if 'active_skill_attack_speed_+%_final' in c and p.get('px') is not None and not any(z[0] == 'spdm' for z in px): px = px + [['spdm', c['active_skill_attack_speed_+%_final']]]
        if px: p['px'] = px
        if 'off_hand_weapon_minimum_physical_damage' in stats and LV[20]['attackTime']:
            i = [stats.index(x) for x in ('off_hand_weapon_minimum_physical_damage', 'off_hand_weapon_maximum_physical_damage')]
            p['wd'] = {'physical': [[st['levels'][l][j + 1] for l in range(1, 41)] for j in i]}; p['wt'] = LV[20]['attackTime'] / 1000
            a = [n for n, x in enumerate(stats) if x.startswith('off_hand_m') and x.endswith('added_physical_damage_per_15_shield_armour')]
            if a: p['sha'] = [[st['levels'][l][j + 1] for l in range(1, 41)] for j in a]
        if json.dumps(p) != old: log.append(f"{g['k']} [{p['l']}]")
json.dump(raw, open(FILE, 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
print(len(log), '곳 고침:', ', '.join(log))
