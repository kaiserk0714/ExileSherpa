# PoB 자료에서 저주·표식 젬 레벨별 수치·함성 고정 수치(CL), 플라스크 기본 최대 충전(FC), PoB가 읽지 않는 옵션 문구 틀(PX)을 data.json에 굽는다
import json, re, sys
ROOT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/src/pob'
G = [
    ('act_int', 'ElementalWeaknessPlayer', 'Elemental Weakness', 'base_skill_buff_all_elements_resistance_%_to_apply'),
    ('act_int', 'DespairPlayer', 'Despair', 'base_skill_buff_chaos_damage_resistance_%_to_apply'),
    ('act_dex', 'SnipersMarkPlayer', "Sniper's Mark", 'enemy_additional_critical_strike_multiplier_against_self'),
    ('act_int', 'PainOfferingPlayer', 'Pain Offering', 'pain_offering_attack_and_cast_speed_+%'),
    ('act_int', 'PainOfferingPlayer', 'Pain Offering', 'pain_offering_damage_+%'),
    ('other', 'DemonFormPlayer', 'Demon Form', 'demon_form_life_loss_per_minute_per_stack'),
]
D0 = json.load(open('data.json'))
CL = {}
for f, sid, name, stat in G:
    s = open(f'{ROOT}/src/Data/Skills/{f}.lua').read()
    i = s.index(f'skills["{sid}"]')
    j = s.find('skills["', i + 10)
    b = s[i:j if j > 0 else None]
    st = [x.strip().strip('",') for x in re.search(r'stats = \{([^}]*)\}', b).group(1).split() if x.strip()]
    k = st.index(stat)
    L = re.findall(r'\[(\d+)\] = \{ ([^}]*?)statInterpolation', b)
    CL.setdefault(name, {})[stat] = [abs(float(re.findall(r'-?[\d.]+', c)[k])) for _, c in sorted(L, key=lambda z: int(z[0]))]
# 함성: 위력 N당 강화 1회, 위력 최대치 (constantStats)
for f, sid, name in [('act_str', 'InfernalCryPlayer', 'Infernal Cry'), ('act_str', 'SeismicCryPlayer', 'Seismic Cry'), ('act_str', 'AncestralCryPlayer', 'Ancestral Cry')]:
    s = open(f'{ROOT}/src/Data/Skills/{f}.lua').read()
    i = s.index(f'skills["{sid}"]')
    j = s.find('skills["', i + 10)
    b = s[i:j if j > 0 else None]
    for k in ['warcry_empowers_per_X_monster_power', 'warcry_empowers_per_X_monster_power_mp_cap']:
        m = re.search(r'\{ "' + k + r'", (-?[\d.]+) \}', b)
        if m:
            CL.setdefault(name, {})[k] = [float(m.group(1))]
D0[0]['CL'] = CL
# 플라스크 기본 최대 충전 (Data/Bases/flask.lua)
fs = open(f'{ROOT}/src/Data/Bases/flask.lua').read()
FC, FR = {}, {}
for b in fs.split('itemBases[')[1:]:
    n, c = re.search(r'name = "([^"]+)"', b), re.search(r'flask = \{[^}]*chargesMax = (\d+)', b)
    if n and c:
        FC[n.group(1)] = int(c.group(1))
    lf, mn = re.search(r'flask = \{[^}]*\blife = ([\d.]+)', b), re.search(r'flask = \{[^}]*\bmana = ([\d.]+)', b)
    if n and (lf or mn):
        FR[n.group(1)] = [float(lf.group(1)) if lf else 0, float(mn.group(1)) if mn else 0]
D0[0]['FC'] = FC
D0[0]['FR'] = FR  # 플라스크 기본 회복량 [생명력, 마나]
# PoB ModCache: 결과가 nil이거나 빈 목록인 문구 틀(숫자는 #). 같은 틀이 하나라도 읽히면 넣지 않는다. PoB가 따로 처리하는 문구는 뺀다
mc = open(f'{ROOT}/src/Data/ModCache.lua').read()
SKIP = re.compile(r'^(grants |trigger |used when|socketed |allocates )', re.I)
nt = lambda t: re.sub(r'[+-]?\d+(?:\.\d+)?', '#', t.lower())
bad, ok = set(), set()
for m in re.finditer(r'^c\["((?:[^"\\]|\\.)*)"\]=\{(nil|\{\}|\{\[)', mc, re.M):
    k = m.group(1).replace('\\"', '"')
    if '\n' in k or re.search(r'\(\d', k) or SKIP.match(k):
        continue
    (bad if m.group(2) in ('nil', '{}') else ok).add(nt(k))
D0[0]['PX'] = sorted(bad - ok)
print('PoB가 읽지 않는 문구 틀', len(D0[0]['PX']))
# PoB Data/ModScalability.lua: 촉매·효과 배율을 줄 때 값마다 [배율 적용 여부, 정밀도, 표시 자릿수(없으면 -1), 필요할 때만] (ItemTools formatValue)
PRC = {'divide_by_two_0dp': (2, 0, 1), 'divide_by_three': (3, -1, 0), 'divide_by_four': (4, -1, 0), 'divide_by_five': (5, -1, 0), 'divide_by_six': (6, -1, 0),
       'divide_by_ten_0dp': (10, 0, 0), 'divide_by_ten_1dp': (10, 1, 0), 'divide_by_ten_1dp_if_required': (10, 1, 1), 'divide_by_twelve': (12, -1, 0),
       'divide_by_fifteen_0dp': (15, 0, 0), 'divide_by_twenty': (20, -1, 0), 'divide_by_twenty_then_double_0dp': (10, 0, 0), 'divide_by_one_hundred': (100, -1, 0),
       'divide_by_one_hundred_and_negate': (100, -1, 0), 'divide_by_one_hundred_0dp': (100, 0, 0), 'divide_by_one_hundred_1dp': (100, 1, 0),
       'divide_by_one_hundred_2dp': (100, 2, 0), 'divide_by_one_hundred_2dp_if_required': (100, 2, 1), 'divide_by_one_thousand': (1000, -1, 0),
       'divide_by_ten_thousand_1dp': (10000, 1, 0), 'per_minute_to_per_second': (60, -1, 0), 'per_minute_to_per_second_0dp': (60, 0, 0),
       'per_minute_to_per_second_1dp': (60, 1, 0), 'per_minute_to_per_second_2dp': (60, 2, 0), 'per_minute_to_per_second_2dp_if_required': (60, 2, 1),
       'milliseconds_to_seconds': (1000, -1, 0), 'milliseconds_to_seconds_halved': (1000, -1, 0), 'milliseconds_to_seconds_0dp': (1000, 0, 0),
       'milliseconds_to_seconds_1dp': (1000, 1, 0), 'milliseconds_to_seconds_2dp': (1000, 2, 0), 'locations_to_metres': (10, 1, 0),
       'milliseconds_to_seconds_2dp_if_required': (1000, 2, 1), 'deciseconds_to_seconds': (10, -1, 0)}
MS = {}
for m in re.finditer(r'^\t\["((?:[^"\\]|\\.)*)"\] = \{(.*)\},?$', open(f'{ROOT}/src/Data/ModScalability.lua').read(), re.M):
    E = []
    for e in re.finditer(r'\{ isScalable = (true|false)(?:, formats = \{ ([^}]*) \})? \}', m.group(2)):
        p, dp, ir = 1, -1, 0
        for f in re.findall(r'"([^"]+)"', e.group(2) or ''):
            if f in PRC:
                p, dp, ir = PRC[f]
        E.append([1 if e.group(1) == 'true' else 0, p, dp, ir])
    if any(x != [1, 1, -1, 0] for x in E):
        MS[m.group(1).replace('\\"', '"').lower()] = E
D0[0]['MSC'] = MS
print('배율 정밀도 틀', len(MS))
print('플라스크 최대 충전', len(D0[0]['FC']))
json.dump(D0, open('data.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print('저주 레벨 표', {n: {k: len(v) for k, v in s.items()} for n, s in CL.items()})
