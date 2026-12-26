# 종자 수치를 PoB에서 뽑아 data/squire.json에 적는다. PoB에 없는 값(젬 칸 수, 자연 최대 레벨)은 input/squire_ext.json
import json, re

src = open('/home/claude/src/pob/src/Data/Skills/other.lua').read()
b = src[src.index('skills["SquireCompanionPlayer"]'):src.index('skills["SquireCompanionSupport"]')]
num = lambda k: int(re.search(r'\{ "%s", (-?\d+) \}' % re.escape(k), b).group(1))
req = [int(x) for x in re.findall(r'levelRequirement = (\d+)', b)]
val = [int(x) for x in re.findall(r'\[\d+\] = \{ (\d+), statInterpolation', b)]
tree = json.load(open('data.json'))[0]
out = {
    'dm': num('dynamic_minion_skills_used_in_8_seconds_damage_+%_final'),
    'taken': -num('active_skill_minion_damage_taken_+%_final'),
    'per': num('mercenary_companion_attributes_per_socketed_gem_of_attribute'),
    'res': int(re.search(r'"minion_elemental_resistance_(\d+)%"', b).group(1)),
    'lvOff': 1 if 'mercenary_companion_level_equals_player_level_minus_1' in b else 0,
    'lv': [[r, v] for r, v in zip(req, val)],
    'node': next(n[0] for n in tree['A']['Knight'] if n[4] == 'Esteemed Mentor'),
    **json.load(open('input/squire_ext.json')),
}
json.dump(out, open('squire.json', 'w'), separators=(',', ':'))
