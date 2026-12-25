// poe.ninja 통계는 받아 오지 않고 그쪽 페이지를 새 창으로 연다
const njU = () => {
    const l = trS().l,
      hc = /^HC /.test(l);
    return `https://poe.ninja/poe2/builds/${l
      .replace(/^HC /, '')
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '')}${hc ? 'hc' : ''}?class=${encodeURIComponent(S.asc)}&skills=${encodeURIComponent(r.P.g.n)}`;
  },
  njA = () => `<a class="lk" id="njb" href="${esc(njU())}" target="_blank" rel="noopener noreferrer" title="poe.ninja">유저 통계 보기</a>`;
function head() {
  $('src').innerHTML = `${GM ? '' : vSw()}${njA()}`;
  $('hdn').innerHTML = IM && !GM ? imNote() : '';
  $('ttl').textContent = `${cn(D.C[S.cls].n)} - ${cn(S.asc)} : LEVEL-${S.lv}`;
  $('sum').textContent = '';
  {
    const x = hX(),
      k = x && r.pk && r.pk.g === r.P.g.n ? r.pk : null,
      same = k && Math.abs(x.a.dps / k.v - 1) < 5e-4;
    $('big').innerHTML = !x
      ? ''
      : k
        ? `<small class="dim">${same ? (k.own ? 'PoB 기준 DPS' : 'PoB에 저장된 DPS') : 'PoB 기준 DPS, 바꾼 내용 반영'}${WS ? `, ${RM(pk2() ? 2 : 1)}` : ''}</small><br><b>${fm(x.a.dps)}</b>${same ? '' : ` <span class="dim">처음 ${fm(k.v)}</span>`}`
        : `<small class="dim">예상 DPS, ${esc(foeN(S.boss))} 상대${pk2() ? `, ${RM(2)}` : ''}</small><br><b>${fm(x.a.dps)}</b> <span class="dim">조건 충족 시 ${fm(x.b.dps)}</span>`;
    const o2 = x && WS && WS.x && (pk2() ? [1, r.P.g, X] : [2, WS.c.g, WS.x]);
    if (WS && WS.sg && x && sgN() < 4)
      $('big').insertAdjacentHTML(
        'beforeend',
        `<small class="big2"><span class="ws2">${RM(2)}</span> 힘의 부적 4단계면 <b>${fm(sgX(4))}</b></small>`
      );
    if (o2 && o2[2])
      $('big').insertAdjacentHTML(
        'beforeend',
        `<small class="big2"><span class="ws${o2[0]}">${RM(o2[0])}</span> ${esc(gn(o2[1]))} <b>${fm(o2[2].a.dps)}</b></small>`
      );
  }
}
// 한 스킬이 따로 맞는 공격들
const PL = {
  Aftershock: '여진',
  Ambushing: '기습',
  'Arcane Wave': '비전 파동',
  'Area of Effect': '범위 피해',
  Arrow: '화살 직격',
  Artillery: '포격',
  Attack: '공격',
  Base: '기본',
  'Basic Attack': '기본 공격',
  Beam: '광선',
  Blades: '칼날',
  'Blood Explosion': '피 폭발',
  'Blood Ground': '피 웅덩이',
  'Blood Waves': '피 파도',
  'Blood-Enhanced': '피로 강화된 공격',
  Bolt: '볼트',
  Bolts: '볼트',
  Buff: '강화 효과',
  Caltrops: '마름쇠',
  'Charged Bolts': '충전된 볼트',
  Cold: '냉기',
  'Cold-Infused': '냉기 주입 상태',
  Collision: '충돌',
  Combust: '연소',
  Crystal: '수정',
  'Cull the Weak': '약자 처단',
  'Damage over Time': '지속 피해',
  Dash: '돌진',
  Detonate: '기폭',
  Detonation: '기폭',
  Drill: '관통 회전',
  Embers: '불씨',
  Empowered: '강화 상태',
  'Enhanced Blades': '강화된 칼날',
  Enraged: '격노 상태',
  Eruption: '분출',
  Explosion: '폭발',
  Extraction: '추출',
  'Final Burst': '마지막 폭발',
  'Final Strike': '마지막 타격',
  Fire: '화염',
  'Fire Bomb': '화염 폭탄',
  'Fire-Infused': '화염 주입 상태',
  Firebolts: '화염 화살',
  'First Slam': '첫 번째 강타',
  Fissures: '균열',
  Footsteps: '발걸음',
  'Forge Slam': '용광로 강타',
  'Fourth Strike': '네 번째 타격',
  'Frenzy-Charged': '격분 충전 소모',
  'Gale Force': '강풍',
  'Gas Cloud': '가스 구름',
  'Gas Explosion': '가스 폭발',
  'Ice Bolts': '얼음 볼트',
  'Ice Chunk': '얼음 덩어리',
  'Ice Fragments': '얼음 파편',
  'Ice Shard': '얼음 조각',
  'Icy Blast': '얼음 폭발',
  'Ignited Ground': '점화된 지면',
  Impact: '착탄 충격',
  'Initial Strike': '첫 타격',
  'Jagged Ground Eruption': '뾰족한 지면 분출',
  'Large Meteor': '큰 운석',
  Lightning: '번개',
  'Lightning Bolts': '번개 줄기',
  'Lightning-Infused': '번개 주입 상태',
  'Lodged Spear': '박힌 창',
  'Magma Spray': '용암 분사',
  Melee: '근접 타격',
  'Mini Grenades': '소형 유탄',
  Moonbeam: '달빛 광선',
  'Normal Dash': '일반 돌진',
  'Normal Strikes': '일반 타격',
  'Oil Ground': '기름 지면',
  'Perfect Dash': '완벽한 돌진',
  'Poison Burst': '독 폭발',
  'Primary Explosion': '첫 폭발',
  'Primary Grenade': '본체 유탄',
  Projectile: '투사체',
  'Projectile Damage': '투사체 피해',
  Projectiles: '투사체',
  Pulse: '파동',
  Pustules: '농포',
  'Readied Spin': '준비된 회전',
  'Sand Disk': '모래 원반',
  'Sand Disks': '모래 원반',
  'Sand-Enhanced': '모래로 강화된 공격',
  'Second Slam': '두 번째 강타',
  Serpent: '뱀',
  Shard: '파편',
  Shards: '파편',
  'Shield Wave': '방패 파동',
  Shockwave: '충격파',
  Shrapnel: '산탄',
  Slam: '강타',
  'Small Explosions': '작은 폭발',
  'Small Meteor': '작은 운석',
  Spear: '창 직격',
  Spiritfire: '영혼불',
  Spirits: '영혼',
  Stab: '찌르기',
  Standard: '기본 공격',
  Stealth: '은신',
  Strike: '타격',
  Strikes: '타격',
  'Tempest Shockwave': '폭풍 충격파',
  'Third Strike': '세 번째 타격',
  Throw: '투척',
  Thrust: '찌르기',
  Trap: '덫',
  'Vile Effusion': '역겨운 분출',
  Vines: '덩굴',
  'Volcanic Steps': '화산 발걸음',
  'Vs Armour Broken': '방어도 파괴된 적 상대',
  'Vs Dazed': '멍해진 적 상대',
  'Vs Frozen': '동결된 적 상대',
  Wall: '벽',
  Wave: '파동',
  Whirlwind: '회오리바람'
};
const pn = l => {
  if (S.lang === 'en') return l;
  const g = D.G.find(g => g.n === l);
  return PL[l] || (g ? g.k : EKK[l.toLowerCase()] || l);
};
