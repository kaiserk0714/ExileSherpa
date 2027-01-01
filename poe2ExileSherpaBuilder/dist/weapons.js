// 무기 규칙: 무기 이름, 직업 주 무기, 무기를 가리는 스킬, 스킬별 쓸 수 있는 무기
// 엔진(makeEngine)과 메카닉 자료 내보내기(tools/mechanics/export.js)가 같이 쓴다. 게임 자료(D)나 메카닉 자료 없이 도는 순수 규칙
function makeWeapons() {
  const W = {
    bow: '활',
    crossbow: '석궁',
    spear: '창',
    quarterstaff: '육척봉',
    mace1: '한손 철퇴',
    mace2: '양손 철퇴',
    sword1: '한손 검',
    sword2: '양손 검',
    dagger: '단검',
    talisman: '부적',
    unarmed: '맨손',
    wand: '마법봉',
    staff: '지팡이',
    sceptre: '셉터',
    trap: '덫'
  };
  const HOME = {
    Warrior: ['mace2', 'mace1'],
    Ranger: ['bow', 'spear'],
    Huntress: ['spear'],
    Witch: ['wand', 'sceptre'],
    Sorceress: ['staff', 'wand'],
    Mercenary: ['crossbow', 'mace2'],
    Duelist: ['sword2', 'sword1'],
    Druid: ['talisman', 'staff'],
    Monk: ['quarterstaff'],
    Shadow: ['dagger', 'trap']
  };
  // 무기를 가리는 스킬인지. 주문과 소환수는 어떤 무기를 들어도 쓸 수 있다
  const needW = g =>
    !!g.w ||
    g.ty === 'Trap' ||
    g.st.some(t => /ThrowsTrap|Shapeshift/.test(t)) ||
    /Shapeshift/.test(g.g) ||
    (g.st.includes('Attack') && !g.st.includes('Spell'));
  const weapons0 = (g, cls) => {
    const s = new Set(g.st),
      r = g.w,
      home = HOME[cls];
    const mart = ['bow', 'crossbow', 'spear', 'quarterstaff', 'mace2', 'mace1', 'sword2', 'sword1', 'dagger', 'talisman'];
    let o = [];
    if (/ThrowsTrap/.test(g.st.join()) || g.ty === 'Trap') o = ['trap'];
    else if (/Unarmed/.test(r) && !/Any/.test(r)) o = ['unarmed'];
    else if (/Any/.test(r))
      o =
        s.has('Melee') || /Melee/.test(r)
          ? mart.filter(w => w !== 'bow' && w !== 'crossbow' && !(w === 'talisman' && /non-Tal/.test(r)))
          : mart;
    else if (/Shield/.test(r) && !/Dagger/.test(r)) o = ['mace1', 'sword1'];
    else if (r) {
      if (/Crossbow/.test(r)) o.push('crossbow');
      if (/(^|, )Bow/.test(r)) o.push('bow');
      if (/Spear/.test(r)) o.push('spear');
      if (/Quarter/.test(r)) o.push('quarterstaff');
      if (/Two Hand Mace/.test(r)) o.push('mace2');
      if (/One Hand Mace/.test(r)) o.push('mace1');
      if (/Two Hand Sword/.test(r)) o.push('sword2');
      if (/One Hand Sword|Dual Swords/.test(r)) o.push('sword1');
      if (/Dagger/.test(r)) o.push('dagger');
      if (/Talisman/.test(r)) o.push('talisman');
    } else if (s.has('SummonsTotem') && !s.has('Spell') && g.mt.includes('Attack')) o = mart;
    else if ((s.has('Minion') || s.has('CreatesMinion')) && !s.has('Companion')) return ['sceptre', 'wand', 'staff'];
    else if (s.has('Minion') || s.has('CreatesMinion')) o = ['sceptre', 'wand', 'staff'];
    else if (s.has('Shapeshift') || /Shapeshift/.test(g.g)) o = ['talisman'];
    else if (s.has('Attack') && !s.has('Spell')) o = s.has('Grenade') ? ['crossbow'] : mart;
    else o = ['staff', 'wand', 'sceptre'];
    if (s.has('Grenade') && !o.includes('crossbow')) o = ['crossbow'];
    return [...o].sort((a, b) => (home.includes(b) ? 9 - home.indexOf(b) : 0) - (home.includes(a) ? 9 - home.indexOf(a) : 0));
  };

  return { W, HOME, needW, weapons0 };
}
if (typeof module !== 'undefined') module.exports = makeWeapons;
