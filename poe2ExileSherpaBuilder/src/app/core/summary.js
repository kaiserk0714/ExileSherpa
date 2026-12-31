// poe.ninja 통계는 받아 오지 않고 그쪽 페이지를 새 창으로 연다
const njU = () => {
    const l = trS().l,
      hc = /^HC /.test(l);
    return `https://poe.ninja/poe2/builds/${l
      .replace(/^HC /, '')
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '')}${hc ? 'hc' : ''}?class=${encodeURIComponent(S.asc)}&skills=${encodeURIComponent(r.P.g.n)}`;
  },
  njA = () => `<a class="lk" id="njb" href="${esc(njU())}" target="_blank" rel="noopener noreferrer" title="poe.ninja">유저 통계</a>`;
function head() {
  $('src').innerHTML = njA();
  // 새로 만든 빌드는 어디서 볼 수 있는지 알림 칸에 알려 준다
  if (!S.nw) {
    const hl = !IM && NWD && !GM;
    $('hdn').innerHTML = IM && !GM ? imNote() : hl ? esc('빌드 보기에서 전직, 패시브, 스킬, 장비, 빌드 분석을 보실 수 있어요.') : '';
    $('hdn').classList.toggle('hl', hl);
  }
  // 직업, 전직, 레벨을 세 줄로 쌓는다
  // 새로 만들기 단계에서는 빈칸으로 둔다
  $('ttl').innerHTML = S.nw ? '' : `<span>${esc(cn(D.C[S.cls].n))}</span><br><span>${esc(cn(S.asc))}</span><br><span>LEVEL-${S.lv}</span>`;
  $('sum').textContent = '';
  hdDps();
}
// 위쪽 DPS: 마지막에 고른 무기 세트(0이면 저장된 DPS가 있는 세트)의 값, 세트 번호, 그 세트의 무기 이름
let hSet = 0,
  hKey = '',
  hPic = 0;
function hdDps() {
  const key = [S.cls, S.asc, S.main].join();
  if (key !== hKey) [hKey, hSet] = [key, 0];
  const x = hX(),
    el = $('big');
  el.classList.toggle('hds', !!x);
  if (!x) return (el.innerHTML = '');
  if (!hPic) hPic = setTimeout(() => Promise.allSettled([loadIT(), loadKO()]).then(() => hdDps())); // 무기 그림과 종류 목록을 받은 뒤 다시 그린다
  const k = r.pk && r.pk.g === r.P.g.n ? r.pk : null,
    same = k && Math.abs(x.a.dps / k.v - 1) < 5e-4,
    cur = hSet && (hSet < 3 || w3On()) ? hSet : pk2() ? 2 : 1,
    set = n => (n === 1 ? null : (n === 3) === !!S.v3 ? WS : w3Ot()),
    wp = n => {
      const z = n > 1 ? set(n) : null,
        E0 = n === 1 ? r.E : z?.q.E,
        uni = n === 1 ? WU : z?.uni;
      return ['Weapon 1', 'Weapon 2']
        .map(id => {
          const s = E0?.find(s => s.id === id),
            u = s && uni[id];
          const nm = u ? gn(u) : s?.im && s.im.rar !== 'NONE' && !s.im.u && s.im.name && s.im.name !== 'Custom' ? rnm(s.im.name) : '',
            base = u ? T(u.bk, u.b) : s?.base?.[0] ? bn(s.base) : '';
          const t = nm.includes(base) ? nm : `${nm} ${base}`.trim(),
            rar = u || s?.im?.u ? 'u' : { MAGIC: 'mg', NORMAL: 'no' }[s?.im?.rar] || 'ra';
          const kind = !u && !nm && s?.base?.[0] ? gKT(s.base[0]) : '',
            tail = kind && !base.endsWith(kind) ? kind : ''; // 가져온 이름이 없으면 종류를 붙인다
          return t && `<span class="g-${rar}" title="${esc(`${t} ${tail}`.trim())}"><i>${gPic(u, u ? u.b : s.base?.[0], '')}</i>${esc(t)}${tail ? `<small>${esc(tail)}</small>` : ''}</span>`;
        })
        .filter(Boolean);
    },
    z = set(cur),
    sg = cur > 1 && z?.sg,
    v = cur === 1 ? X?.a.dps : z?.x ? z.x.a.dps : sg ? sgX(sgN() < 4 ? 4 : sgN()) : 0,
    tip = cur !== (pk2() ? 2 : 1)
      ? ''
      : k
        ? `${k.own || !same ? 'PoB 기준 DPS' : 'PoB에 저장된 DPS'}${same ? '' : `, 처음 ${fm(k.v)}`}`
        : `예상 DPS, ${foeN(S.boss)} 상대, 조건 충족 시 ${fm(x.b.dps)}`;
  el.innerHTML = `<div class="hdl"><b class="hdv" title="${esc(tip)}">${v ? fm(v) : '-'}</b><small>${RM(cur)}</small></div><div class="hdw">${(cur < 3 || w3On() ? wp(cur) : []).join('')}</div>`;
}
// 어느 화면에서든 세트를 고르면 위쪽 DPS도 따라간다
window.addEventListener(
  'click',
  e => {
    const b = e.target.closest('button[data-gs2],button[data-rv],button[data-ts],button[data-p9],button[data-v3],button[data-gsee],button[data-gwp]');
    if (!b) return;
    const k = ['gs2', 'rv', 'ts', 'p9', 'v3', 'gsee', 'gwp'].find(k => b.dataset[k] !== undefined),
      v = +b.dataset[k],
      n = k === 'p9' ? { 1: 1, 2: 2, 3: 1, 4: 3 }[v] : v;
    if (!(n >= 1 && n <= 3)) return;
    hSet = n;
    setTimeout(() => !document.querySelector('.gye') && hdDps());
  },
  true
);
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
{
  const h0 = head,
    d0 = hdDps;
  head = function () {
    h0();
    hdSave();
  };
  hdDps = function () {
    d0();
    if (!bootLater) hdSave();
  };
}
