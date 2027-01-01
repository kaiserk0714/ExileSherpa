// ---- 희귀 장비 시뮬레이션
let AF = null,
  RB = null;
const riOff = () => {
    const q = {};
    for (const k in S.ri || {}) q[k] = { ...S.ri[k], on: 0 };
    S.ri = q;
  },
  tkey = l => l.replace(/[+-]?(?:\(-?[\d.]+-+[\d.]+\)|\d+(?:\.\d+)?)/g, '#').toLowerCase(),
  midl = l =>
    l.replace(/\((-?[\d.]+)-(-?[\d.]+)\)/g, (m, a, b) => {
      const v = (+a + +b) / 2,
        dp = (a.split('.')[1] || '').length;
      return String(+(dp ? v : /to Spirit$/i.test(l) ? Math.floor(v) : Math.round(v)).toFixed(dp)); // 정신력은 계산(spirit.js)과 같이 내림
    });
async function loadAF() {
  await loadKO();
  loadRN().catch(() => {});
  if (!AF) {
    const q = await fetch(AT + 'affix.json');
    if (!q.ok) throw 0;
    AF = await q.json();
  }
}
const bfit = (n, s) => {
  const k = (KOI.B[n] || [0, ''])[1],
    [ty, su] = k.split('|'),
    [t0] = s.key.split('|');
  if (s.id === 'Weapon 1' || s.name === '보조 무기') return k === s.key;
  if (s.name === '방패') return ty === 'Shield' && su !== 'Evasion';
  if (s.name === '버클러') return ty === 'Shield' && su === 'Evasion';
  return ty === t0;
};
// 무기 종류: 자료의 이름표(key) → 계산에 쓰는 이름. 여기 없는 무기는 쓰는 스킬이 없다
const WKC = {
    'Bow|': 'bow',
    'Crossbow|': 'crossbow',
    'Spear|': 'spear',
    'Staff|Warstaff': 'quarterstaff',
    'Staff|': 'staff',
    'Wand|': 'wand',
    'Sceptre|': 'sceptre',
    'Talisman|': 'talisman',
    'Two Hand Mace|': 'mace2',
    'One Hand Mace|': 'mace1',
    'Two Hand Sword|': 'sword2',
    'One Hand Sword|': 'sword1',
    'Dagger|': 'dagger',
    'Trap|': 'trap'
  },
  WOF = /^(Shield|Buckler|Focus|Quiver)/,
  W1H = /^(wand|sceptre|mace1|sword1|dagger|spear|trap)$/;
const wpKey = k =>
    /^Shield\|/.test(k)
      ? k === 'Shield|Evasion'
        ? 'Buckler'
        : 'Shield'
      : /^(Focus|Quiver)/.test(k)
        ? k.split('|')[0]
        : /\|/.test(k)
          ? k
          : '',
  wpNm = k => (k === 'Staff|Warstaff' ? UN.Quarterstaff : UN[k.split('|')[0].replace(' Hand ', ' Handed ')] || k.split('|')[0]);
const wpFit = (k, w) =>
  k === 'Quiver'
    ? w === 'bow'
    : (W1H.test(w) && (/^(Shield|Buckler|Focus)$/.test(k) || W1H.test(WKC[k] || ''))) ||
      (!!r?.gb && GB2.test(w) && (/^(Shield|Buckler|Focus)$/.test(k) || W1H.test(WKC[k] || '') || GB2.test(WKC[k] || '')));
// 도끼, 도리깨, 클로는 자료에만 있고 게임에 아직 안 나와서 뺀다
const wpKinds = () => {
  const S9 = new Set();
  for (const n in KOI.B) {
    const k = KOI.B[n][1];
    if (
      AF?.B[n] &&
      !RFX.test(n) &&
      /[가-힣]/.test(KOI.B[n][0]) &&
      (WKC[k] || WOF.test(k))
    )
      S9.add(wpKey(k));
  }
  const o = [...Object.keys(WKC), 'Shield', 'Buckler', 'Focus', 'Quiver'];
  return [...S9].sort((a, b) => ((o.indexOf(a) + 99) % 99) - ((o.indexOf(b) + 99) % 99));
};
// 지금 빌드에 없는 종류를 만들 때 쓰는 임시 칸
const wpFk = (id, k) => ({
    id,
    fk: 1,
    key: k === 'Buckler' ? 'Shield|Evasion' : /\|/.test(k) ? k : k + '|',
    name:
      k === 'Shield'
        ? '\ubc29\ud328'
        : k === 'Buckler'
          ? '\ubc84\ud074\ub7ec'
          : k === 'Focus'
            ? '\uc9d1\uc911\uad6c'
            : k === 'Quiver'
              ? '\ud654\uc0b4\ud1b5'
              : id === 'Weapon 2'
                ? '\ubcf4\uc870 \ubb34\uae30'
                : '\ubb34\uae30' /* 계산에서 쓰는 부위 이름이라 번역하면 안 된다 */,
    base: null,
    mods: [],
    uni: [],
    use: []
  }),
  rbS = () => {
    const s = r.E.find(s => s.id === RB.slot);
    return RB.kt && !(s && wpKey(s.key || s.og?.key || '') === RB.kt) ? RB.fs || (RB.fs = wpFk(RB.slot, RB.kt)) : s;
  };
const rkey = s => ({ ...s, key: s.key || (s.og || s).key });
