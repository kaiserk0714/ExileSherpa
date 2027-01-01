# 보조젬 659개의 효과 자료 support-fx.json: 끼울 수 있는 스킬(to), 빼는 스킬(not), 만드는 조건(m), 쓰는 조건(u), 막는 조건(n), 게임 문구(parts)
# 보조젬 효과는 끼운 스킬에만 적용된다. 만드는 조건은 그 스킬이 거는 것이라 빌드 전체 조건이 된다: python3 support-fx.py
# 끼울 수 있는 스킬은 data.json의 PoB 후위식(q, x)을 읽기 쉬운 꼴로 바꾼다. +는 모두, |는 하나라도
# 빼는 스킬(not)은 PoB 후위식 그대로 둔다. 순서가 뜻을 정하므로 정렬하거나 중복을 지우면 안 된다
# im: 1이면 스킬이 부르는 것(소환수, 토템, 발동 타격)의 유형은 보지 않는다
import json, re, os
from condtext import scan, cat

H = os.path.dirname(os.path.abspath(__file__))
SRC = H + '/../../'
D = json.load(open(SRC + '../dist/data.json'))[0]
KS = json.load(open(SRC + 'data/skills.json'))['P']
ES = json.load(open(SRC + 'data/skills.en.json'))['P']
nz = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())
EN = {nz(k): k for k in ES}


def rpn(L):
    """PoB 후위식을 '+'(모두)와 '|'(하나라도)로 된 글로 바꾼다. 연산자 없이 남은 것은 하나라도."""
    st = []
    for t in L:
        if t in ('AND', 'OR') and len(st) >= 2:
            b, a = st.pop(), st.pop()
            st.append(('&' if t == 'AND' else '|', a, b))
        elif t == 'NOT' and st:
            st.append(('!', st.pop()))
        else:
            st.append(t)
    def dnf(x):
        if isinstance(x, str): return [[x]]
        if x[0] == '|': return dnf(x[1]) + dnf(x[2])
        if x[0] == '&': return [a + b for a in dnf(x[1]) for b in dnf(x[2])]
        return [['!' + t for t in a] for a in dnf(x[1])]
    out = []
    for x in st:
        for a in dnf(x):
            s = '+'.join(dict.fromkeys(a))
            if s not in out: out.append(s)
    return '|'.join(out) or '*'


# PoB 수치 이름으로 확정하는 것: 만드는 것, 쓰는 것, 막는 것
SM = [(r'inflict_bleeding|bleeding_on_hit', 'bleed'), (r'chance_to_poison|poison_on_hit|number_of_additional_poison', 'poison'), (r'gain_x_rage|grant_x_rage|gain_rage_from', 'rage'),
      (r'can_pin|pin_buildup_\+|pin_instead_of_stun', 'pin'), (r'^(?!.*(?:taken|cannot|consume)).*armour_break|break_armour', 'armbreak'), (r'can_electrocute', 'electrocute'),
      (r'maim_on_hit', 'maim'), (r'blind_on_hit', 'blind'), (r'wither(?:ed)?_on_hit', 'wither'), (r'inflict_exposure|apply_exposure', 'exposure'),
      (r'create_jagged', 'jagged'), (r'chance_to_ignite|minions_ignite', 'ignite'), (r'chance_to_shock(?!_\+%)|shock_nearby_enemy', 'shock'),
      (r'gain_endurance_charge|gain_1_more_charge', 'endurance'), (r'grant_a_powercharge|chance_%_to_gain_a_power_charge', 'power')]
SU = [(r'consume_enemy_freeze|against_frozen|frozen_enemy|freeze_consumption|consume_all_freeze', 'freeze'), (r'consume_enemy_fully_broken_armour|on_fully_armour_breaking|full_armour_break', 'armbreak'),
      (r'consumes?_x_rage|spending_x_rage|rage_attack|rage_skip_consume', 'rage'), (r'combo', 'combo'), (r'consume_x_endurance', 'endurance'), (r'consume_frenzy', 'frenzy'),
      (r'on_power_charge_gain', 'power'), (r'corpse', 'corpse'), (r'requires_x_glory', 'glory'), (r'ignited_enemy|vs_ignited|ignite_freeze_shock_on_hit', 'ignite'),
      (r'killing_shocked|shocked_by_this', 'shock'), (r'killing_pinned|pinned_enemies', 'pin'), (r'on_heavy_stun|heavy_stunned_enemy|heavy_stunning', 'hstun'),
      (r'vs_bleeding|while_bleeding', 'bleed')]
SN = {'never_freeze': ['freeze'], 'never_ignite': ['ignite'], 'never_shock': ['shock'], 'cannot_cause_bleeding': ['bleed'], 'cannot_pin': ['pin'], 'cannot_inflict_blind': ['blind'],
      'cannot_break_armour': ['armbreak'], 'skill_cannot_generate_frenzy_charges': ['frenzy'], 'active_skill_never_freeze_shock_ignite': ['freeze', 'shock', 'ignite'],
      'cannot_inflict_elemental_ailments': ['ignite', 'chill', 'freeze', 'shock', 'electrocute'], 'cannot_cause_stun_but_allow_stun_buildup': ['hstun']}


def parts(n):
    t = EN[nz(n)]
    a, b = KS.get(t, ES[t]), ES[t]
    r = []
    for x, y in [(a, b)] + list(zip(a.get('tb') or [], b.get('tb') or [])):
        km, em = x.get('m') or [], y.get('m') or []
        L = [[cat(e), km[i] if len(km) == len(em) else '', e] for i, e in enumerate(em)]
        if L: r.append({'t': x.get('t') if isinstance(x.get('t'), str) else '', 'fx': L})
    return r, ' '.join(a.get('d') or [])


REV = json.load(open(H + '/support-fx-review.json')); REV.pop('_')
base = lambda n: re.sub(r' (?:I|II|III|IV|V)$', '', n)
used = set()
OUT = {}
for p in D['P']:
    pr, dk = parts(p['n'])
    z = {'m': {}, 'u': {}, 'n': {}}
    add = lambda side, k, src: z[side].setdefault(k, []).append(src) if src not in z[side].get(k, []) else None
    # 설명 첫 구절 'Supports ○○ Skills'는 끼울 대상이라 조건으로 읽지 않는다
    text = ' '.join([re.sub(r'^Supports [^.,]*', 'Supports', p['d'])] + [l[2] for q in pr for l in q['fx']])
    scan(text, add, extra=True)
    for m in re.finditer(r'cannot (?:inflict |cause |apply |build up )?([a-z ]+?)(?:[,.]|$| or | and )', text.lower()):
        from condtext import O
        for k, pat in O.items():
            if re.fullmatch(r'(?:' + pat + r')', m[1].strip()): add('n', k, 'PoB 문구 ' + m[0])
    for st, _ in p['s']:
        for pat, k in SM:
            if re.search(pat, st): add('m', k, 'PoB ' + st)
        for pat, k in SU:
            if re.search(pat, st): add('u', k, 'PoB ' + st)
        for k in SN.get(st, []): add('n', k, 'PoB ' + st)
    for k in z['n']:  # 막는 조건은 만드는 쪽에서 뺀다
        z['m'].pop(k, None)
    for k in set(z['m']) & set(z['u']):  # 같은 조건을 키우기만 하는 보조젬이 대부분이라, PoB 수치로 확인되지 않은 '만듦'은 뺀다
        if not any(x.startswith('PoB ') for x in z['m'][k]): z['m'].pop(k)
    rv = REV.get(p['n']) or REV.get(base(p['n']))  # 검수표가 문구 규칙보다 먼저다
    if rv:
        used.add(p['n'] if p['n'] in REV else base(p['n']))
        z['m'], z['u'] = {k: ['검수'] for k in rv['m']}, {k: ['검수'] for k in rv['u']}
    OUT[p['n']] = {'id': p['id'], 'ko': p['k'], 'e': p['e'], 'family': p['f'], 'to': rpn(p['q']), 'not': p['x'], **({'im': 1} if p.get('im') else {}), **({'all': 1} if rv and rv.get('all') else {}),
                   **{k: sorted(v) for k, v in z.items() if v}, 'd': p['d'], 'dk': dk, 'parts': pr}

assert used == set(REV), ('검수표에만 있는 이름', set(REV) - used)
json.dump(OUT, open(SRC + 'data/pob-mods/support-fx.json', 'w'), ensure_ascii=False, separators=(',', ':'))
if __name__ == '__main__':
    from collections import Counter
    print('보조젬', len(OUT), {k: sum(k in z for z in OUT.values()) for k in 'mun'}, '문구 없음', [n for n, z in OUT.items() if not z['parts']])
    print('만듦', Counter(k for z in OUT.values() for k in z.get('m', [])).most_common())
    print('씀', Counter(k for z in OUT.values() for k in z.get('u', [])).most_common())
    print('막음', Counter(k for z in OUT.values() for k in z.get('n', [])).most_common())
    print('끼울 수 있는 스킬', Counter(z['to'] for z in OUT.values()).most_common(12))
