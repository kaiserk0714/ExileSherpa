// 노드가 하는 일: d 피해, s 생존, u 유틸. 줄마다 주제를 하나씩 붙인다
function makeRoles(D, E) {
  const N = E.N,
    LT = new Map(),
    RL = new Map(),
    R = [
      ['minion', 'u', /^(minion|companion|shade|offering|totem)s?.*(life|resist|movement|duration|area|cooldown|cannot|effect|revive)/],
      ['surge', 'u', /arcane surge/],
      ['light', 'u', /light radius/],
      ['flask', 'u', /(flask|charm).*charge|charm slot|cannot use charms/],
      ['mom', 's', /taken from mana before life|from your .* before your|taken from .* before you/],
      [
        'dmg',
        'd',
        /^(?!.*(damage taken|taken as|damage from hits is|recouped)).*\bdamage\b(?!.* (recouped|leeched))|critical (hit chance|damage bonus)(?!.*(against|on) you)|penetrat|(attack|cast|skill) speed|speed (with|if|while)|level of all|as extra|accuracy|magnitude of (ignite|bleeding|poison|damaging)|(ignite|bleeding|poison).*(magnitude|faster|effect)|additional (projectile|arrow)|exposure|break .*armour|armour break|culling|chance to (ignite|poison)|bleeding on hit|flammability|resistance.*(enem|cursed)|enem.*resistance|empower|sealed skill|\brage\b|impale|fissure|decay|combo|fully broken|enem.*damage taken|poisons at the same|aggravate|strike range/
      ],
      [
        'less',
        's',
        /damage taken|taken as|less damage|hits against you|against you|reduced (effect|duration).*on you|on you\b|recouped as life|damage from hits is|thorns/
      ],
      ['mana', 'u', /\bmana\b|cost efficiency|skill cost|costs? of skills/],
      [
        'life',
        's',
        /maximum life|life (regen|leech|flask|recover|per|on kill|gained)|(regenerate|recover|gain|leech).* life|life as|recouped|\blife\b/
      ],
      ['block', 's', /\bblock|parr(y|ied)|shield charge/],
      ['es', 's', /energy shield/],
      ['ward', 's', /ward/],
      ['ev', 's', /evasion|evade|deflect|dodge/],
      ['ar', 's', /armour(?!.*break)/],
      ['res', 's', /resist/],
      ['thr', 's', /threshold|immune|cannot be|stun recovery|avoid|slow(ing)? .*(on|potency.*you)|endurance charge/],
      ['minion', 'u', /minion|companion|offering/],
      ['totem', 'u', /totem|ballista/],
      ['curse', 'u', /curse|\bmarks?\b|hex/],
      ['spirit', 'u', /spirit\b|reservation/],
      ['infus', 'u', /infusion/],
      ['archon', 'u', /archon/],
      ['surge', 'u', /arcane surge/],
      ['remnant', 'u', /remnant/],
      ['charge', 'u', /charges?\b(?!.*flask)/],
      ['warcry', 'u', /warcr|glory|banner/],
      ['trig', 'u', /energy (gain|generat)|meta skill|trigger|invocat|\bgain .*energy\b|energy\b/],
      ['aura', 'u', /presence|allies|aura|herald/],
      ['cdr', 'u', /cooldown/],
      ['swap', 'u', /weapon swap/],
      [
        'cc',
        'u',
        /freez|frozen|chill|shock|electrocut|immobilis|\bpin|stun|daze|\bslow|hinder|maim|blind|knockback|taunt|debilitat|intimidat|wither|ailment/
      ],
      ['flask', 'u', /flask|charm/],
      ['proj', 'u', /projectile|pierce|chain|fork|arrow|bolt|grenade|reload/],
      ['area', 'u', /area of effect|radius|aftershock|ground/],
      ['dur', 'u', /duration/],
      ['move', 'u', /movement|sprint|tailwind|onslaught/],
      ['attr', 'u', /attribute|strength|dexterity|intelligence|requirement/],
      ['loot', 'u', /rarity|gold|experience/]
    ];
  const AX = Object.fromEntries(R.map(z => [z[0], z[1]]));
  const lineTh = i => {
    let v = LT.get(i);
    if (v === undefined) {
      const t = D.S[i][0].toLowerCase();
      v = (R.find(z => z[2].test(t)) || ['etc'])[0];
      LT.set(i, v);
    }
    return v;
  };
  // 주된 역할: 줄 수가 많은 쪽. 같으면 피해, 유틸, 생존 순서
  const role = n => {
    const S = n._s || n.s,
      k = n.id + '|' + S.join();
    let v = RL.get(k);
    if (v) return v;
    const c = { d: 0, u: 0, s: 0 },
      th = new Set();
    for (const i of S) {
      const t = lineTh(i);
      if (t === 'etc') continue;
      th.add(t);
      c[AX[t]] += t === 'attr' ? 0.5 : 1;
    }
    const ax = c.d || c.u || c.s ? ['d', 'u', 's'].reduce((a, b) => (c[b] > c[a] ? b : a)) : 'u';
    v = { ax, th: [...th], c };
    RL.set(k, v);
    return v;
  };
  // 찍은 노드를 주제별로 모은다(작은 노드 포함)
  function groups(nodes) {
    const G = {};
    for (const i of nodes) {
      const n = N.get(i);
      if (n.t > 2) continue;
      for (const t of role(n).th) ((G[t] ||= { t, ax: AX[t], L: [], big: 0 }).L.push(i), n.t && G[t].big++);
    }
    return G;
  }
  // 일부러 모은 것으로 보는 주제: 유틸은 3개, 생존은 주요 노드 2개를 낀 4개부터
  const meant = g => g && g.t !== 'attr' && (g.ax === 'u' ? g.L.length >= 3 : g.ax === 's' && g.L.length >= 4 && g.big >= 2);
  // 트리가 기운 쪽
  function lean(nodes) {
    const c = { d: 0, u: 0, s: 0 };
    for (const i of nodes) {
      const n = N.get(i);
      if (n.t < 3) c[role(n).ax] += n.t ? 2 : 1;
    }
    const a = c.d + c.u + c.s || 1;
    return { c, a, st: c.s / a >= 0.42 ? 'def' : c.s / a <= 0.2 ? 'off' : 'bal' };
  }
  // 뺀 노드와 넣은 노드의 옵션을 같은 문장끼리 더해서 차이만 남긴다
  function diff(del, add) {
    const M = new Map(),
      put = (L, k) => {
        for (const i of L) {
          const n = N.get(i);
          if (n.t > 2) continue;
          for (const s of n._s || n.s) {
            const e = D.S[s][0],
              m = e.match(/\d+(?:\.\d+)?/),
              key = e.replace(/\d+(?:\.\d+)?/, '#'),
              z = M.get(key) || { s, t: lineTh(s), v: 0, num: !!m };
            z.v += k * (m ? +m[0] : 1);
            M.set(key, z);
          }
        }
      };
    put(del, -1);
    put(add, 1);
    return [...M.values()].filter(z => Math.abs(z.v) > 0.01).map(z => ({ ...z, ax: AX[z.t] || 'u', v: Math.round(z.v * 10) / 10 }));
  }
  return { AX, lineTh, role, groups, meant, lean, diff };
}
if (typeof module !== 'undefined') module.exports = makeRoles;
