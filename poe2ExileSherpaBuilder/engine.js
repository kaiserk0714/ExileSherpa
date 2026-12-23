// 부위에 실제로 낀 아이템: 수치를 고친 고유, 불러온 내 장비 순. 없으면 null
function imOf(s, u) { return u && s.imu && s.imu.u === u ? s.imu : s.im && (u ? s.im.u === u : !s.im.u) ? s.im : null; }
// 칼란드라의 손길: 반대쪽 반지를 그대로 한 번 더 낀 것으로 본다. 둘 다 칼란드라면 투영할 게 없다
const MIRN = "Kalandra's Touch";
function mirE(E, uni) {
  uni = uni || {}; const s = E.find(s => /^Ring [12]$/.test(s.id) && uni[s.id] && uni[s.id].n === MIRN), o = s && E.find(z => z !== s && /^Ring [12]$/.test(z.id)); if (!s || !o || uni[o.id] && uni[o.id].n === MIRN) return { E, uni };
  const u = { ...uni }; if (uni[o.id]) u[s.id] = uni[o.id]; else delete u[s.id]; const E2 = E.map(z => z === s ? { ...o, id: s.id, name: s.name, mir: o.id } : z); E2.swap = E.swap; return { E: E2, uni: u };
}
// 룬벼림: 베이스가 바뀐 장비. 지금 낀 것과 이름이 같을 때만 쓴다
function rfKey(s, u) { const im = imOf(s, u); return im && im === s.im && !s.cu && im.rar !== 'NONE' ? im.name + '|' + im.base : u ? 'u:' + u.n : s.cu ? 'ri' : 'rec'; }
function rfOf(s, u) { return s.rf && s.rf.k === rfKey(s, u) ? s.rf : null; }
// 내 장비의 옵션 줄에는 룬이 이미 들어 있다. 다른 장비로 바꿔 끼면 쓰던 룬을 옮겨 끼운 것으로 본다
function rnOf0(s, im) { return s.rn || (im && im === s.im && !s.cu ? null : s.rnx) || null; }
function rnOf(s, im, u) { const a = rnOf0(s, im), f = rfOf(s, u); return f && f.x.length ? [...(a || []), ...f.x] : a; }
// 빌드 추천 엔진: D(게임 데이터) → generate({cls,asc,main,lv,style,weapon})
function makeEngine(D, ASC, SPI) {
  const N = new Map(D.N.map(n => [n[0], { id: n[0], x: n[1], y: n[2], t: n[3], n: n[4], k: n[5], s: n[6], a: n[7], i: n[8], e: n[9] || {} }]));
  const AN = {}; for (const a in D.A) AN[a] = new Map(D.A[a].map(n => [n[0], { id: n[0], x: n[1], y: n[2], t: n[3], n: n[4], k: n[5], s: n[6], a: n[7], i: n[8], e: n[9] || {} }]));
  const wt = {}; for (const l of ASC.trim().split('\n')) { const [i, w, k] = l.split('|'); wt[i] = { w, k }; }
  const sp = SPI.trim().split('\n').map(l => { const [n, w, k, r] = l.split('|'); return { n, w, k, r }; });
  const EL = ['Physical', 'Fire', 'Cold', 'Lightning', 'Chaos'];
  const W = { bow: '활', crossbow: '석궁', spear: '창', quarterstaff: '육척봉', mace1: '한손 철퇴', mace2: '양손 철퇴', sword1: '한손 검', sword2: '양손 검', dagger: '단검', talisman: '부적', unarmed: '맨손', wand: '마법봉', staff: '지팡이', sceptre: '셉터', trap: '덫' };
  const DEFENCE = { Warrior: ['ar'], Ranger: ['ev'], Huntress: ['ev'], Witch: ['es'], Sorceress: ['es'], Mercenary: ['ar', 'ev'], Duelist: ['ar', 'ev'], Druid: ['ar', 'es'], Monk: ['ev', 'es'], Shadow: ['ev', 'es'] };
  const HOME = { Warrior: ['mace2', 'mace1'], Ranger: ['bow', 'spear'], Huntress: ['spear'], Witch: ['wand', 'sceptre'], Sorceress: ['staff', 'wand'], Mercenary: ['crossbow', 'mace2'], Duelist: ['sword2', 'sword1'], Druid: ['talisman', 'staff'], Monk: ['quarterstaff'], Shadow: ['dagger', 'trap'] };

  const isMain = g => {
    const s = new Set(g.st);
    if (/^(Skeletal|Raise Zombie|Wolf Pack)/.test(g.n) && g.n !== 'Skeletal Cleric') return true;
    if (g.sp || s.has('Meta') || s.has('Mark') || s.has('AppliesCurse') || s.has('Warcry') || s.has('Banner') || s.has('Offering')) return false;
    if (['Buff', 'Blocking', 'Mark', 'Warcry', 'Link', 'Banner', 'Command', 'Trigger', 'Meta', 'Shapeshift'].includes(g.ty)) return false;
    if (g.ty === 'Totem') return !/Warrior Totem|Spell Totem|Mortar/.test(g.n);
    if (s.has('SummonsTotem') && !/Warrior Totem|Spell Totem|Mortar/.test(g.n)) return true;
    return s.has('Attack') || (s.has('Spell') && (s.has('Hit') || s.has('DamageOverTime')));
  };
  // 유저 사용률은 쓰지 않는다(poe.ninja 빌드 자료는 외부 사용 금지). 추천은 계산과 시너지로만 한다
  const J = { a: {} }, MINN = 30;
  function usage(asc, name) { const A = J.a[asc] || {}, ok = z => z && z.n >= MINN ? z : null; let s = null, sa = null; for (const k in J.a) { const z = ok(J.a[k][name]); if (z && (!s || z.n > s.n)) { s = z; sa = k; } } const e = ok(A[name]); return { e, s: e || s, sa: e ? asc : sa, a: ok(A['']) }; }
  const CF = { 'Two Handed Sword': 'sword2', Sword: 'sword1', 'Two Handed Mace': 'mace2', Mace: 'mace1', Dagger: 'dagger', Bow: 'bow', Crossbow: 'crossbow', Spear: 'spear', Quarterstaff: 'quarterstaff', Staff: 'staff', Wand: 'wand', Sceptre: 'sceptre', Talisman: 'talisman', Unarmed: 'unarmed', Trap: 'trap', 'Trap Tool': 'trap' };
  const cfg = n => { const p = n.split(' / '), d = /^Dual /.test(p[0]); return { w: CF[p[0].replace(/^Dual /, '')], dual: d, shield: /Shield|Buckler/.test(p[1] || '') }; };
  const pctOf = (L, n) => { const z = (L || []).find(z => z[0] === n); return z ? z[1] : 0; };
  // 한 손 무기의 반대 손: s 방패, d 쌍수
  const hands = (g, w) => !/^(sword1|mace1)$/.test(w) ? [] : /Shield/.test(g.w || '') ? ['s'] : /Dual/.test(g.w || '') ? ['d'] : ['s', 'd'];
  const weaponsFor = (g, cls, asc) => { const L = weapons0(g, cls), u = asc && usage(asc, g.n).s; if (!u) return L; const s = {}; for (const [n, p] of u.w) { const c = cfg(n); if (c.w) s[c.w] = (s[c.w] || 0) + p; } return [...L].sort((a, b) => (s[b] || 0) - (s[a] || 0)); };
  const weapons0 = (g, cls) => {
    const s = new Set(g.st), r = g.w, home = HOME[cls];
    const mart = ['bow', 'crossbow', 'spear', 'quarterstaff', 'mace2', 'mace1', 'sword2', 'sword1', 'dagger', 'talisman'];
    let o = [];
    if (/ThrowsTrap/.test(g.st.join()) || g.ty === 'Trap') o = ['trap'];
    else if (/Unarmed/.test(r) && !/Any/.test(r)) o = ['unarmed'];
    else if (/Any/.test(r)) o = s.has('Melee') || /Melee/.test(r) ? mart.filter(w => w !== 'bow' && w !== 'crossbow' && !(w === 'talisman' && /non-Tal/.test(r))) : mart;
    else if (/Shield/.test(r) && !/Dagger/.test(r)) o = ['mace1', 'sword1'];
    else if (r) { if (/Crossbow/.test(r)) o.push('crossbow'); if (/(^|, )Bow/.test(r)) o.push('bow'); if (/Spear/.test(r)) o.push('spear'); if (/Quarter/.test(r)) o.push('quarterstaff'); if (/Two Hand Mace/.test(r)) o.push('mace2'); if (/One Hand Mace/.test(r)) o.push('mace1'); if (/Two Hand Sword/.test(r)) o.push('sword2'); if (/One Hand Sword|Dual Swords/.test(r)) o.push('sword1'); if (/Dagger/.test(r)) o.push('dagger'); if (/Talisman/.test(r)) o.push('talisman'); }
    else if (s.has('SummonsTotem') && !s.has('Spell') && g.mt.includes('Attack')) o = mart;
    else if (s.has('Minion') || s.has('CreatesMinion')) o = ['sceptre', 'wand', 'staff'];
    else if (s.has('Shapeshift') || /Shapeshift/.test(g.g)) o = ['talisman'];
    else if (s.has('Attack') && !s.has('Spell')) o = s.has('Grenade') ? ['crossbow'] : mart;
    else o = ['staff', 'wand', 'sceptre'];
    if (s.has('Grenade') && !o.includes('crossbow')) o = ['crossbow'];
    return [...o].sort((a, b) => (home.includes(b) ? 9 - home.indexOf(b) : 0) - (home.includes(a) ? 9 - home.indexOf(a) : 0));
  };

  function profile(o, g0) {
    const g = g0 || D.G[o.main], U = usage(o.asc, g0 ? D.G[o.main].n : g.n), cls = D.C[o.cls].n, s = new Set(g.st), k = {}, tags = g.g.split(', ');
    const on = (t, v = 1) => { k[t] = Math.max(k[t] || 0, v); };
    const map = { Attack: 'attack', Spell: 'spell', Melee: 'melee', Projectile: 'projectile', Area: 'area', SummonsTotem: 'totem', Slam: 'slam', Strike: 'strike', Grenade: 'grenade', Channel: 'channel', ThrowsTrap: 'trap', Hazard: 'hazard', Minion: 'minion', CreatesMinion: 'minion', Companion: 'companion', Cooldown: 'cooldown', GeneratesRemnants: 'remnant', GeneratesInfusion: 'infusion', ConsumesInstillment: 'infusion', Limit: 'limit', CreatesFissure: 'fissure', Shapeshift: 'shape', UsableWhileShapeshifted: 'shape', Wolf: 'shape', Bear: 'shape', Wyvern: 'shape', Plant: 'plant', DamageOverTime: 'dot', ConsumesCharges: 'charge', GeneratesCharges: 'charge', SkillConsumesPowerChargesOnUse: 'charge', SkillConsumesFrenzyChargesOnUse: 'charge', Detonator: 'detonator', Triggers: 'trigger' };
    for (const t in map) if (s.has(t)) on(map[t]);
    if (s.has('UsableWhileShapeshifted') && !['Wolf', 'Bear', 'Wyvern', 'Shapeshift'].some(z => s.has(z))) delete k.shape;
    const minion = !!k.minion && (g.ty === 'Minion'); if (!minion) delete k.minion; else { for (const z of ['attack', 'spell', 'melee', 'projectile', 'area']) delete k[z]; }
    if (g.ty === 'Totem') on('totem'); if (k.totem && g.mt.includes('Attack')) { on('attack'); if (g.mt.includes('Projectile')) on('projectile'); if (g.mt.includes('Melee')) on('melee'); if (g.mt.includes('Slam')) on('slam'); }
    const el = {}; const te = tags.filter(t => EL.includes(t)).concat(EL.filter(e => s.has(e) && !tags.includes(e)));
    te.forEach((e, i) => el[e.toLowerCase()] = i ? 0.45 : 1); if (!te.length) el.physical = 1;
    const mainEl = (te[0] || 'Physical').toLowerCase();
    if (k.attack && !el.physical) el.physical = 0.3;
    for (const e in el) if (el[e] >= .45) on(e, el[e]);
    const elem = ['fire', 'cold', 'lightning'].some(e => el[e] >= .45); if (elem) on('elem', el.fire === 1 || el.cold === 1 || el.lightning === 1 ? 1 : .5);
    if (['fire', 'cold', 'lightning'].filter(e => el[e] >= .4).length > 1) on('multi');
    const d = g.d.toLowerCase() + ' ' + g.g.toLowerCase();
    if (/poison/.test(d)) on('poison'); if (/bleed|blood loss|haemorrhage/.test(d)) on('bleed'); if (/ignit/.test(d) || (mainEl === 'fire')) on('ignite', /ignit/.test(d) ? 1 : .5);
    if (mainEl === 'lightning') on('shock', .8); if (mainEl === 'cold') { on('chill', .7); on('freeze', .8); } if (/electrocut/.test(d)) on('electrocute'); if (/pin/.test(d) && /\bpin(s|ned|ning)?\b/.test(d)) on('pin');
    if (/ rage/.test(d) || k.shape) on('rage'); if (/combo/.test(d)) on('combo'); if (/stun/.test(d) || k.slam) on('stun', .8); if (/infusion/.test(d)) on('infusion'); if (/ charge/.test(d)) on('charge', .6);
    if (/trap/.test(d)) on('trap'); if (/corpse/.test(d)) on('corpse'); if (/impale/.test(d)) on('impale'); if (/darkness/.test(d)) on('darkness'); if (/armour/.test(d) && k.attack) on('abreak', .8);
    const opts = weaponsFor(g0 ? D.G[o.main] : g, cls, o.asc), weapon = o.im && o.weapon || (opts.includes(o.weapon) ? o.weapon : opts[0]); const cf = U.s && U.s.w.map(z => ({ ...cfg(z[0]), n: z[0], p: z[1] })).find(z => z.w === weapon && z.p >= 3);
    on(weapon.replace(/[12]$/, '')); if (/mace2|sword2|staff|quarterstaff|bow|crossbow|talisman/.test(weapon)) on('twohand'); else if (weapon !== 'unarmed') on('onehand');
    const du = !o.im && o.du && hands(g, weapon).includes('d'), shield = o.im ? o.im.sh : du ? false : /Shield/.test(g.w) || (cf ? cf.shield && weapon !== 'spear' : (weapon === 'mace1') || (weapon === 'sword1' && !/Dual/.test(g.w))), dual = o.im ? o.im.du : du || !shield && (cf ? cf.dual : /dagger|sword1/.test(weapon)); if (shield) on('shield'); else if (dual) on('dual');
    if (!['wand', 'staff', 'sceptre'].includes(weapon)) on('martial');
    const def = DEFENCE[cls]; def.forEach(z => on(z)); if (def.includes('ev') && def.includes('es')) on('evES'); if (def.includes('ar') && def.includes('es')) on('arES');
    const dotMain = k.dot && !s.has('Hit') && !k.attack; const ail = k.poison === 1 || k.bleed === 1;
    const crit = !minion && !dotMain && (U.s && U.s.c !== null ? U.s.c >= 50 : !ail && !k.slam && !['Warrior'].includes(cls) && !/mace/.test(weapon) && !k.totem && !k.shape); const ci = pctOf(U.s && U.s.K, 'Chaos Inoculation') >= 50; if (crit) on('crit');
    if (crit && elem) on('critelem'); if (k.spell && elem) on('spellelem'); if (k.spell && el.fire >= .45) on('firespell'); if (crit && k.spell) on('critspell'); if (k.melee && el.physical === 1) on('physicalmelee');
    if (minion && /Undead/.test(g.g)) on('undead'); if (k.spell && !minion) on('mana', .5); if (dotMain) on('dot'); else if (!ail) delete k.dot;
    const st = o.style || 'bal'; const offW = st === 'off' ? 1.15 : st === 'def' ? .75 : 1, defW = st === 'off' ? .6 : st === 'def' ? 1.7 : 1;
    if (ci) on('es'); return { U, cf, dual, ci, g, cls, k, el, mainEl, minion, crit, weapon, opts, shield, def, offW, defW, dotMain, ail };
  }
  const evalW = (w, P) => { let r = 0; for (const p of w.split(' ')) { const [t, v] = p.split('*'); r += v === undefined ? +t : (P.k[t] || 0) * +v; } return r; };

  // 옵션 한 줄 점수. gate: 조건 단어가 현재 빌드에 없으면 배율로 깎는다
  const G = (re, key, off = 0) => [re, key, off];
  const GATES = [G(/\bbows?\b/, 'bow'), G(/crossbow|\bbolts?\b|reload|ammunition/, 'crossbow'), G(/\bspears?\b/, 'spear'), G(/quarterstaff|quarterstaves/, 'quarterstaff'), G(/\bmaces?\b/, 'mace'), G(/\bswords?\b|buried blade|readied|\bstances?\b/, 'sword'), G(/\bdaggers?\b/, 'dagger'), G(/\baxes?\b|\bflails?\b|\bclaws?\b/, 'none'), G(/talisman|shapeshift|animal form/, 'shape'), G(/unarmed/, 'unarmed'), G(/two.handed/, 'twohand'), G(/one.handed/, 'onehand'), G(/dual wield/, 'dual'), G(/\bshields?\b|\bblock/, 'shield'), G(/energy shield/, 'es', .12), G(/buckler|parr(y|ied)/, 'parry'), G(/\bfocus\b/, 'focus'), G(/\bminions?\b/, 'minion'), G(/companions?/, 'companion'), G(/\btotems?\b|ballista/, 'totem'), G(/warcr(y|ies)|empowered/, 'warcry', .1), G(/offering/, 'none'), G(/curse/, 'curse', .1), G(/\bmarks?\b|marked/, 'mark', .15), G(/herald/, 'herald', .25), G(/banner|glory/, 'banner', .1), G(/\btraps?\b/, 'trap'), G(/hazard/, 'hazard'), G(/grenade/, 'grenade'), G(/\bplants?\b|thorny|overgrow/, 'plant'), G(/channell/, 'channel'), G(/trigger|meta skill|invocation|energy gain|gain.* energy$/, 'meta'), G(/parry/, 'parry'), G(/fissure/, 'fissure'), G(/\bslams?\b|aftershock|ancestrally/, 'slam'), G(/strike/, 'strike', .4), G(/projectile|arrows?\b|pierce|chain|fork/, 'projectile'), G(/\bspells?\b|cast speed|arcane surge/, 'spell'), G(/\battacks?\b|weapon|accuracy/, 'attack'), G(/\bmelee\b/, 'melee'), G(/bleed/, 'bleed', .05), G(/poison/, 'poison', .05), G(/ignite|flammability|burning/, 'ignite', .05), G(/\bshock(?!wave)/, 'shock', .05), G(/chill/, 'chill', .05), G(/freeze|frozen/, 'freeze', .05), G(/electrocut/, 'electrocute', .05), G(/\bpin(ned)?\b/, 'pin', .05), G(/daze/, 'stun', .1), G(/stun buildup|stunned|heavy stun|crushing/, 'stun', .1), G(/have an ally|allies (have|deal|gain)/, 'minion'), G(/magnitude of (damaging )?ailments/, 'poison', .35), G(/corpse/, 'corpse', .1), G(/darkness|stealth/, 'darkness'), G(/impale/, 'impale'), G(/infusion/, 'infusion', .05), G(/remnant/, 'remnant', .1), G(/thorns/, 'none'), G(/combo/, 'combo'), G(/\brage\b/, 'rage', .1), G(/break.*armour|armour break|broken armour/, 'abreak', .15), G(/detonat|fragment/, 'detonator', .05), G(/charges?\b(?!.*flask)/, 'charge', .3), G(/warband|runic ward|jagged|puppet|sand disk|wind blade|undead|demons|constructs|beasts|humanoid|shade/, 'none'), G(/low life/, 'lowlife', .15), G(/damage over time/, 'dot')];
  const PJ = P => P.k.projectile || !P.k.melee && /Projectile/.test(P.g.g);
  const BOOST = { stun: /stun buildup|heavy stun/, freeze: /freeze buildup|freeze duration/, ignite: /ignite|flammability/, shock: /\bshock(?!wave)/, bleed: /bleeding|blood loss/, poison: /poison/, block: /block chance/, crit: /critical hit chance/, charge: /power charge|frenzy charge|endurance charge/, rage: /\brage\b/, warcry: /warcr/, minion: /minion/ };
  function lineScore(txt, P) { const v = lineScore0(txt, P); if (!P.boost || v < 0) return v; for (const b of P.boost) if (BOOST[b] && BOOST[b].test(txt.toLowerCase())) { const n = parseFloat((txt.match(/[\d.]+/) || [0])[0]); return Math.max(v * 2, Math.min(26, n * .5)); } return v; }
  function lineScore0(txt, P) {
    const ck = txt; if (P._c.has(ck)) return P._c.get(ck);
    const t = txt.toLowerCase(); let v = 0, isDef = false;
    const nums = (t.match(/\(?-?[\d.]+(?:-[\d.]+\))?/g) || []).map(x => { const m = x.replace(/[()]/g, '').match(/^(-?[\d.]+)-([\d.]+)$/); return m ? (+m[1] + +m[2]) / 2 : parseFloat(x.replace(/[()]/g, '')); }).filter(x => !isNaN(x));
    const n = nums.length ? Math.abs(nums[0]) : 0, neg = /\breduced\b|\bless\b|^-|cannot\b/.test(t);
    if (/^allies in your presence/.test(t) && !P.minion) return fin(0); if (/aura magnitude/.test(t)) return fin(0);
    let g = 1; for (const [re, key, off] of GATES) if (re.test(t)) { const have = key === 'none' ? 0 : P.k[key]; if (key === 'es' && /armour|evasion/.test(t)) { continue; } if (key === 'charge' && /flask|charm/.test(t)) continue; g *= have ? Math.max(have, .3) : off; }
    const el = () => { const f = EL.map(e => e.toLowerCase()).filter(e => t.includes(e)); if (f.length) return Math.max(...f.map(e => P.el[e] || 0)); if (/elemental/.test(t)) return P.k.elem ? P.k.elem : 0; return 1; };
    const cond = /\brecently\b|\bif you|\bwhile\b|\bagainst\b|\bwhen\b|past \d/.test(t) ? .6 : 1; g *= /opening blow/.test(t) ? .3 : /ambush/.test(t) ? (P.k.darkness ? 1 : 0) : /surrounded/.test(t) ? .55 : /sprinting/.test(t) ? .15 : /on full life/.test(t) ? .5 : 1;
    const inc = /increased|reduced/.test(t);
    if (/resistance/.test(t) && !/penetrat|enem|minions|companions|totems/.test(t)) { isDef = true; v = /maximum/.test(t) ? n * 7 : /all elemental/.test(t) ? n * 1.3 : n * .5; }
    else if (/penetrat/.test(t)) v = n * 2 * el();
    else if (/gain.*(extra|as chaos|as physical)/.test(t) && /damage/.test(t)) v = n * 2;
    else if (/additional projectile|additional arrow/.test(t)) v = 24;
    else if (/level of all/.test(t)) v = n * 13 * (/skills?/.test(t) ? el() : 0);
    else if (/critical damage bonus/.test(t) && !/on you|against you/.test(t)) v = (P.crit || P.minion) ? n * .8 : 0;
    else if (/critical hit chance/.test(t) && !/enem.*have|against you/.test(t)) v = (P.crit || P.minion) ? n * .9 : 0;
    else if (/critical/.test(t) && /against you|on you/.test(t)) { isDef = true; v = n * .35; }
    else if (/(attack|cast|skill) speed|attack and cast speed/.test(t)) v = n * 2.1 * (/with (lightning|cold|fire|chaos|elemental)/.test(t) ? el() : 1);
    else if (/movement speed/.test(t)) { v = /penalty/.test(t) ? n * .5 : n * 1.6; if (/penalty/.test(t)) return fin(v * g * cond); }
    else if (/magnitude/.test(t)) v = n * .9;
    else if (/adds .* damage/.test(t)) v = 12 * el();
    else if (/damage/.test(t) && !/taken|against you|prevented|of enemies|recouped/.test(t) && (inc || /more|less/.test(t))) v = n * (/more|less/.test(t) ? 2.2 : 1) * el();
    else if (/recouped|taken as|damage taken|taken from/.test(t)) { isDef = true; v = /increased damage taken/.test(t) ? -n * 2 : n * .7; if (/reduced|less/.test(t)) return fin(Math.abs(v) * 1.5 * P.defW * cond); }
    else if (/(presence|surrounded) area/.test(t)) v = n * .1;
    else if (/area of effect/.test(t)) v = P.k.area ? n * .7 : 0;
    else if (/recover|regenerat/.test(t) && /life/.test(t) && !/increased maximum/.test(t)) { isDef = true; v = Math.min(12, n * .4 + 1); }
    else if (/maximum life/.test(t)) { isDef = true; v = inc ? n * 4 : /^\+?\(?\d/.test(t) ? n * .22 : n * 2; }
    else if (/life/.test(t) && /leech/.test(t)) { isDef = true; v = Math.min(12, n * .5); }
    else if (/life/.test(t) && /regen|recover/.test(t)) { isDef = true; v = Math.min(12, n * .4 + 1); }
    else if (/armour|evasion|energy shield/.test(t) && !/enem|break/.test(t)) {
      isDef = true; const has = [['armour', 'ar'], ['evasion', 'ev'], ['energy shield', 'es']].filter(z => t.includes(z[0])); const m = Math.max(...has.map(z => P.k[z[1]] ? 1 : 0), 0); v = (inc ? n * .75 : Math.min(14, n * .15)) * m; if (has.some(z => z[0] !== 'energy shield')) { /* gate 이미 처리 */ } if (/equipped/.test(t)) v *= .5; if (inc) v = Math.min(28, v);
    }
    else if (/deflect/.test(t)) { isDef = true; v = P.k.ev ? n * .7 : 0; }
    else if (/reservation efficiency/.test(t)) v = n * 1.5;
    else if (/spirit/.test(t)) v = n * .5;
    else if (/any attribute/.test(t)) v = 1.2;
    else if (/attributes/.test(t)) v = n * .5;
    else if (/strength|dexterity|intelligence/.test(t) && !/per/.test(t)) v = n * .15;
    else if (/cost efficiency|mana regen|maximum mana|mana on kill|mana cost/.test(t)) v = Math.min(10, n * .35) * (P.k.spell ? 1.4 : .8);
    else if (/duration/.test(t)) v = n * .15;
    else if (/cooldown/.test(t)) v = P.k.cooldown ? n * 1.2 : n * .1;
    else if (/accuracy/.test(t)) v = P.k.attack ? n * .35 : 0;
    else if (/buildup|chance to (shock|poison|ignite|inflict)|bleeding on hit|flammability/.test(t)) v = n * .35 * el();
    else if (/threshold/.test(t)) { isDef = true; v = Math.min(9, n * .12); }
    else if (/projectile speed/.test(t)) v = n * .2;
    else if (/flask|charm/.test(t)) v = Math.min(6, n * .15);
    else if (/rarity/.test(t)) v = 1;
    else if (/hits.*(ignore|blind)|culling|onslaught|tailwind/.test(t)) v = 8;
    else if (/^grants skill/.test(t)) v = 0;
    else v = n ? 1.5 : 2.5;
    if (P.minion && !/minion|life|resist|armour|evasion|energy shield|spirit|reservation|attribute|allies|companions/.test(t)) g *= .08;
    if (P.minion && /minion/.test(t)) g *= 1.15;
    if (neg && !/cost|charges used|penalty|slow|detonation|requirement|against you|on you|recharge delay/.test(t)) v = -Math.abs(v);
    return fin(v * g * cond * (isDef ? P.defW : P.offW));
    function fin(x) { P._c.set(ck, x); return x; }
  }
  function itemLine(txt, P) {
    const t = txt.toLowerCase(), m = t.match(/\((-?[\d.]+)-([\d.]+)\)|(\d+(?:\.\d+)?)/), n = m ? (m[3] ? +m[3] : (+m[1] + +m[2]) / 2) : 0, matk = P.k.attack && !P.minion;
    if (/allies in your presence/.test(t) && !/you and/.test(t)) return P.minion ? Math.min(35, lineScore(txt.replace(/allies in your presence( have| deal| gain)?/i, 'Minions have'), P)) : 0;
    if (/^(avatar of fire|blood magic|chaos inoculation|resolute technique|iron reflexes|eldritch battery|pain attunement|ancestral bond|vaal pact|elemental equilibrium|unwavering stance|zealot's oath|mind over matter|eternal youth|giant's blood|glancing blows|scarred faith|necromantic talisman|conduit|bulwark)$/.test(t)) return t === 'avatar of fire' ? (P.el.fire === 1 ? 10 : -80) : t === 'resolute technique' ? (P.crit ? -60 : 8) : -12;
    if (/enemies in your presence gain/.test(t)) return -15; if (/can't use|cannot (use|recover|regenerate|leech|evade|block)|lose all/.test(t)) return -22;
    if (/^\(?[\d.-]+\)?% increased (armour|evasion|energy shield)/.test(t) && !/while|if|per/.test(t)) { const h = [['armour', 'ar'], ['evasion', 'ev'], ['energy shield', 'es']].filter(z => t.includes(z[0])); return h.some(z => P.k[z[1]]) ? Math.min(18, n * .07) * P.defW : 0; }
    if (/^\+\(?[\d.-]+\)? to accuracy/.test(t)) return matk ? n * .04 : 0; if (/infinite (fire|cold|lightning) resistance/.test(t)) return P.el[t.match(/infinite (\w+)/)[1]] ? 40 : 0;
    if (/taken as|attribute requirements|maximum quality|charm slot/.test(t)) return 3;
    if (/adds .* damage/.test(t)) { const q = (t.match(/[\d.]+/g) || []).map(Number), e = ['fire', 'cold', 'lightning', 'chaos', 'physical'].find(z => t.includes(z)); return P.minion || P.k.spell && !P.k.attack ? 0 : Math.min(38, q.reduce((a, b) => a + b, 0) / 8) * (P.el[e] || .5); }
    if (/^grants skill/.test(t)) return 4;
    return Math.max(-30, Math.min(42, lineScore(txt, P)));
  }
  const stats = (ids, P) => ids.reduce((a, i) => a + lineScore(D.S[i][0], P), 0);
  const KEY = { "Chaos Inoculation": [P => P.def.length === 1 && P.k.es && P.k.dummy, 0], "Resolute Technique": [P => !P.crit && P.k.attack && !P.minion && P.k.martial && P.k.melee, 26], "Iron Reflexes": [() => 0, 0], "Hollow Palm Technique": [P => P.weapon === 'unarmed', 90], "Avatar of Fire": [() => 0, 0], "Arcane Archery": [() => 0, 0] };

  function tree(P, o, dv, its = 14) {
    const C = D.C[o.cls], start = C.st, val = new Map(), info = n => (n.e.w && (n.e.w[C.n] || n.e.w[o.asc])) || null;
    for (const n of N.values()) { const w = info(n); const st = w ? w[1] : n.s; n._s = st; n._n = w && w[0] !== n.n ? w[0] : n.n; n._k = w ? w[2] || n.k : n.k; let v = n.t === 5 ? 0 : n.t === 4 ? 14 : n.t === 3 ? 1.2 : dv ? dv(st) : stats(st, P); if (n.t === 2) { const k = KEY[n.n], u = P.U.s; v = o.keys && o.keys.includes(n.n) ? -60 : u ? (pctOf(u.K, n._n) >= 45 ? 95 : -60) : k && k[0](P) ? k[1] : -60; } val.set(n.id, v); }
    const pts = Math.min(123, (o.lv - 1) + Math.round(24 * Math.min(1, o.lv / 65)));
    const S = new Set([start]); let left = pts;
    const small = n => Math.max(0, val.get(n));
    const grow = (S, left, allow) => {
      const seq = [];
      while (left > 0) {
        const dist = new Map(), gain = new Map(), prev = new Map(), buckets = [[]];
        for (const s of S) { dist.set(s, 0); gain.set(s, 0); buckets[0].push(s); }
        const lim = Math.min(left, 11);
        for (let d = 0; d <= lim; d++) {
          const nx = []; for (const u of buckets[d] || []) for (const v of N.get(u).a) {
            const nv = N.get(v); if (!nv || nv.t === 5 || nv.t === 2 && val.get(v) < 0 || S.has(v) || allow && !allow.has(v)) continue;
            const ng = gain.get(u) + val.get(v); const dv = dist.get(v);
            if (dv === undefined) { dist.set(v, d + 1); gain.set(v, ng); prev.set(v, u); nx.push(v); } else if (dv === d + 1 && ng > gain.get(v)) { gain.set(v, ng); prev.set(v, u); }
          } buckets[d + 1] = nx;
        }
        let best = null, br = -1; for (const [v, d] of dist) { if (!d || d > left) continue; const t = N.get(v).t; if (!allow && t !== 1 && t !== 2 && t !== 4 && left > 3) continue; const r = gain.get(v) / (d + .6); if (r > br) { br = r; best = v; } }
        if (best === null || (!allow && br <= .05)) break;
        const path = []; for (let v = best; !S.has(v); v = prev.get(v)) path.unshift(v); for (const v of path) { S.add(v); seq.push(v); } left -= path.length;
      } return seq;
    };
    const connectedWithout = (S, x) => { const q = [start], seen = new Set(q); while (q.length) for (const v of N.get(q.pop()).a) if (S.has(v) && v !== x && !seen.has(v)) { seen.add(v); q.push(v); } return seen.size === S.size - 1; };
    let seq = grow(S, left);
    // 가치가 낮은 잎 가지를 잘라내고 더 좋은 곳에 재투자
    const total = S => [...S].reduce((a, v) => a + val.get(v), 0); let best = new Set(S), bs = total(S);
    for (let it = 0; it < its; it++) {
      const T = new Set(best); let cut = 0;
      for (let r = 0; r < 6 + it % 3 * 5; r++) { let w = null, wr = 1e9; for (const v of T) { if (v === start) continue; if (N.get(v).a.filter(z => T.has(z)).length > 1) continue; const br = []; let c = v, sum = 0; while (c !== start && N.get(c).a.filter(z => T.has(z) && !br.includes(z)).length <= 1) { br.push(c); sum += val.get(c); const nx = N.get(c).a.find(z => T.has(z) && !br.includes(z)); if (nx === undefined) break; c = nx; if (br.length > 12) break; } const rate = sum / br.length; if (rate < wr) { wr = rate; w = br; } } if (!w) break; w.forEach(z => T.delete(z)); cut += w.length; }
      grow(T, pts - (T.size - 1)); const s = total(T); if (s > bs + .01) { bs = s; best = T; }
    }
    const order = grow(new Set([start]), pts, best); for (const v of best) if (v !== start && !order.includes(v)) order.push(v);
    return { order, val, pts, start };
  }

  function ascend(P, o) {
    const m = AN[o.asc], st = [...m.values()].find(n => n.t === 5), par = new Map([[st.id, 0]]), q = [st.id];
    while (q.length) { const u = q.shift(); for (const v of m.get(u).a) if (!par.has(v) && m.has(v)) { par.set(v, u); q.push(v); } }
    const pt = Math.min(8, o.lv < 24 ? 0 : o.lv < 45 ? 2 : o.lv < 60 ? 4 : o.lv < 75 ? 6 : 8);
    const c = [...m.values()].filter(n => (n.t === 1) && par.has(n.id) && n.n !== 'Path Seeker' && !/^Path of the/.test(n.n)).map(n => { const p = []; for (let x = n.id; x && x !== st.id; x = par.get(x)) p.push(x); const w = wt[n.id], ju = P.U.e || P.U.a; let s = ju ? pctOf(ju.A, n.n) * .5 : w ? evalW(w.w, P) : stats(n.s, P) * .5; if (ju) return { n, p, s }; return { n, p, s: s * (/생명력|저항|방어|피해 30% 감폭|회피|흡수|불운/.test(w?.k || '') ? P.defW ** .5 : 1) }; });
    let best = { s: -1, set: [] }; const cost = S => [...S].filter(i => !m.get(i).e.f).length;
    (function rec(i, S, s) { if (s > best.s) best = { s, set: [...S] }; for (let j = i; j < c.length; j++) { if (S.has(c[j].n.id) || c[j].n.e.q && c.some(z => z.n.e.q && z !== c[j] && S.has(z.n.id))) continue; if (c[j].s <= 0) continue; const T = new Set(S); let add = 0; for (const x of c[j].p) if (!T.has(x)) { T.add(x); const cc = c.find(z => z.n.id === x); add += cc ? cc.s : stats(m.get(x).s, P) * .12; } if (cost(T) <= pt) rec(j + 1, T, s + add); } })(0, new Set(), 0);
    const ord = [], left = new Set(best.set), have = new Set([st.id]);
    while (left.size) { const cand = c.filter(z => left.has(z.n.id)).map(z => ({ z, need: z.p.filter(x => !have.has(x)) })).sort((a, b) => b.z.s / Math.max(1, b.need.length) - a.z.s / Math.max(1, a.need.length)); if (!cand.length) { for (const x of left) { ord.push(x); } break; } for (const x of cand[0].need.reverse()) { ord.push(x); have.add(x); left.delete(x); } }
    return { order: ord, pt, note: id => wt[id]?.k, pick: id => { const n = m.get(id); if (!n.e.o) return null; const ju = P.U.e || P.U.a; if (ju) { let q = -1, qi = 0; n.e.o.forEach((z, i) => { const v = pctOf(ju.A, z[0]); if (v > q) { q = v; qi = i; } }); if (q > 0) return qi; } const g = P.g; let b = 0, bv = -1; n.e.o.forEach((q, i) => { let v = stats(q[1], P); const T = (q[0] + ' ' + q[1].map(z => D.S[z][0]).join(' ')).toLowerCase(); if (/strength/.test(T)) v = g.r[0]; if (/dexterity/.test(T)) v = g.r[1]; if (/intelligence/.test(T)) v = g.r[2]; if (/point blank/.test(T)) v = P.weapon === 'crossbow' ? 9 : 3; if (/far shot/.test(T)) v = P.weapon === 'crossbow' ? 3 : 9; for (const e of ['fire', 'cold', 'lightning']) if (T.includes(e)) v += 10 * (P.el[e] || 0); if (/fulminating/.test(T)) v += 10 * (P.el.lightning || 0); if (/explosive/.test(T)) v += 9 * (P.el.fire || 0); if (/shattering/.test(T)) v += 9 * (P.el.cold || 0); if (/acidic/.test(T)) v += 9 * (P.k.poison || 0); if (/bleeding/.test(T)) v += 9 * (P.k.bleed || 0); if (v > bv) { bv = v; b = i; } }); return b; } };
  }

  const rpn = (L, T) => { const s = []; for (const x of L) { if (x === 'OR') { const b = s.pop(); s.push(s.pop() || b); } else if (x === 'AND') { const b = s.pop(); s.push(s.pop() && b); } else if (x === 'NOT') s.push(!s.pop()); else s.push(T.has(x)); } return s.some(Boolean); };
  const fits = (g, s) => { const T = new Set(g.st), M = s.im ? T : new Set([...g.st, ...g.mt]); return !(s.x.length && rpn(s.x, T)) && (!s.q.length || rpn(s.q, M)); };
  function supScore(s, P, g) {
    let r = 0; const k = P.k, T = new Set(g.st), d = s.d.toLowerCase();
    if (s.wt.length) return -99;
    const els = { fire: P.el.fire || 0, cold: P.el.cold || 0, lightning: P.el.lightning || 0, chaos: P.el.chaos || 0, physical: P.el.physical || 0 };
    for (const [id, v0] of s.s) {
      let v = v0 || 0; const x = id;
      const cond = /_if_|_when_|_vs_|_while_|against|_per_|consume|recent|enraged|perfect|from_distance|matching/.test(x) ? .55 : 1;
      if (/_final/.test(x) && /damage/.test(x) && !/pin_|stun|freeze_mult|taken|cost|duration|_life_|totem_life|minion_life/.test(x)) {
        let m = 1; if (/cold_and_lightning/.test(x)) m = Math.max(els.cold, els.lightning); else if (/fire_and_lightning/.test(x)) m = Math.max(els.fire, els.lightning); else if (/cold_and_fire|fire_and_cold/.test(x)) m = Math.max(els.cold, els.fire); else if (/elemental/.test(x)) m = v < 0 ? (k.elem || 0) : (k.elem || 0) * .9; else if (/chaos/.test(x)) m = els.chaos; else if (/physical/.test(x)) m = els.physical;
        if (/damage_over_time/.test(x)) m = P.dotMain ? 1 : 0; if (/minion/.test(x) && !P.minion) m = 0; if (/projectile/.test(x) && !k.projectile) m = 0; if (/area/.test(x) && !k.area) m = 0; if (/low_life/.test(x)) m *= .5; if (/totem/.test(x) && !k.totem) m = 0; if (/rage|enraged/.test(x) && !k.rage) m *= .4; if (/ignit|burning/.test(x)) m *= k.ignite || .2; if (/bleed/.test(x)) m *= k.bleed || .1; if (/poison/.test(x)) m *= k.poison || .1; if (/broken_armour/.test(x)) m *= .7; if (/spectral|aftershock|splinter|echo|fissure|seal|repeat|channel|perfect_timing|combo|crossbow/.test(x) && v > 0) m *= .5;
        if (/support_(retreating|advancing)/.test(x) && v <= -90) v = 0; r += v * m * cond;
      } else if (/effect_\+%_final|magnitude/.test(x) && /poison|bleed|ignite|ailment|shock|chill/.test(x)) { const a = /poison/.test(x) ? k.poison : /bleed/.test(x) ? k.bleed : /ignite/.test(x) ? k.ignite : /shock/.test(x) ? k.shock : /chill/.test(x) ? k.chill : Math.max(k.poison || 0, k.bleed || 0); r += v * (a || 0) * ((P.ail && /poison|bleed/.test(x)) ? .8 : .25); }
      else if (/(attack|cast|skill)_speed_?\+?%?/.test(x) && !/cooldown|projectile_speed|totem/.test(x)) r += v * 1.1 * cond;
      else if (/damage_%_to_gain_as_(fire|cold|lightning|chaos|physical)/.test(x)) { const e = x.match(/gain_as_(\w+?)(_|$)/)[1]; const base = (x.match(/base_(fire|cold|lightning|physical)_damage/) || [])[1]; r += v * (base ? els[base] : 1) * (e === P.mainEl ? 1 : .8) * cond; }
      else if (/nova_projectiles/.test(x)) r -= 60; else if (/in_nova/.test(x)) r += k.spell ? 14 : 0; else if (/additional_projectiles/.test(x)) r += Math.min(3, v) * 26 * (/matching/.test(x) ? .25 : 1);
      else if (/inevitable_criticals/.test(x)) r += /per_second$/.test(x) && P.crit ? 12 : 0; else if (/critical_strike_chance/.test(x)) r += P.crit ? v * .3 : 0; else if (/critical_strike_multiplier/.test(x)) r += P.crit ? v * .35 : 0; else if (/cannot_crit/.test(x)) r -= P.crit ? 22 : 0;
      else if (/penetrate/.test(x)) r += v * (k.elem || 0) * .8; else if (/gem_level/.test(x)) r += v * 11 * (/(fire|cold|lightning|chaos|physical|minion)/.test(x) ? (/minion/.test(x) ? +P.minion : els[x.match(/(fire|cold|lightning|chaos|physical)/)[1]]) : 1) * (/if_no_other|if_one|if_two/.test(x) ? .3 : 1);
      else if (/area_of_effect/.test(x)) r += k.area ? v * .28 : 0; else if (/chance_to_poison/.test(x)) r += v * .3 * (P.k.poison === 1 ? 1 : .15); else if (/chance_to_inflict_bleeding/.test(x)) r += v * .3 * (P.k.bleed === 1 ? 1 : .15);
      else if (/additional_poison_stacks/.test(x)) r += P.k.poison === 1 ? 24 : 0; else if (/cooldown_speed.*final/.test(x)) r += v * .3; else if (/cooldown_speed|cooldown_recovery/.test(x)) r += k.cooldown ? v * .4 : 0; else if (/gain_x_rage/.test(x)) r += k.rage ? 14 : 7; else if (/chance_to_shock|shock_chance/.test(x)) r += v * .12 * els.lightning; else if (/freeze_mult/.test(x)) r += v * .2 * els.cold;
      else if (/stun_multiplier/.test(x)) r += v * .12 * (k.stun || 0); else if (/additional_fissures/.test(x)) r += 30; else if (/aftershock_chance/.test(x)) r += v * .8; else if (/chain|fork|pierce/.test(x) && k.projectile) r += Math.min(9, 4 + (v > 50 ? 4 : v));
      else if (/explode_twice/.test(x)) r += 28;
    }
    if (/^(Hourglass|Expanse|Excise|Execrate)$/.test(s.n)) r -= 60; if (/^Momentum/.test(s.n)) r *= .45; if (/^Biting Frost/.test(s.n)) r *= els.cold; if (/^Exploit Weakness/.test(s.n)) r *= (k.abreak || .3); if (/^Arakaali's Lust/.test(s.n)) r *= P.k.poison === 1 ? 1 : 0; if (/^(Retreat|Pursuit)/.test(s.n)) r *= .3; if (/^Combo/.test(s.n)) r *= (k.combo || 0); if (/^Deliberation/.test(s.n)) r -= 6; if (/^Extraction/.test(s.n)) r *= (k.infusion || 0); if (/^Longshot/.test(s.n) && k.melee) return -9; if (/^Close Combat/.test(s.n)) r *= k.melee ? 1.5 : .3; if (/^Burst Nova/.test(s.n)) return -9; if (/^Ferocity/.test(s.n)) r *= P.k.charge ? .8 : .45; if (/^Long Fuse/.test(s.n)) r *= k.grenade ? 1 : 0; if (/^Hit and Run/.test(s.n)) r *= .6; if (/^Multishot/.test(s.n)) r += 9; if (/^Retaliate/.test(s.n)) r *= .5;
    if (/unleash|cascade|echo/i.test(s.n) && k.spell) r += 26; if (/exposure/i.test(s.n)) r += /fire|cold|lightning/i.test(s.n) ? 16 * els[s.n.match(/fire|cold|lightning/i)[0].toLowerCase()] : 0;
    if (/lineage/.test('')) r += 0; return r + s.T * .4;
  }
  function supports(P, g, n = 5) {
    if (supports.dbg) return D.P.filter(s => fits(g, s)).map(s => ({ s, v: supScore(s, P, g) })).sort((a, b) => b.v - a.v);
    const L = D.P.filter(s => (s.L || s.T > 0) && fits(g, s)).map(s => ({ s, v: supScore(s, P, g) })).sort((a, b) => b.v - a.v), out = [], lin = [], F = new Set(); let conv = 0;
    for (const x of L) { const f = x.s.f || x.s.n; if (F.has(f) || x.v < 3) continue; if (/Attunement/.test(x.s.n)) { if (conv) continue; } if (x.s.L) { if (lin.length < 3) { lin.push(x); F.add(f); } continue; } if (out.length >= n + 4) continue; if (/Attunement/.test(x.s.n)) conv = 1; F.add(f); out.push(x); }
    return { main: out.slice(0, n), alt: out.slice(n, n + 3), lin };
  }

  function spirit(P, o, extra) {
    const mainSp = P.g.sp || 0, camp = o.lv >= 65 ? 100 : o.lv >= 45 ? 60 : o.lv >= 12 ? 30 : 0, eff = extra.cut || 1, budget = camp;
    const has = r => !r || P.k[r] && !P.minion;
    const ju = P.U.e, jl = ju ? ju.p.map(([n, p]) => { const g = D.G.find(q => q.n === n), z = sp.find(q => q.n === n); return g && g.sp > 0 && g.n !== P.g.n && p >= 3 ? { g, v: p, pct: p, k: z ? z.k : '', c: Math.ceil(g.sp * eff), w: z ? z.w : '' } : null; }).filter(Boolean) : [];
    const L = sp.filter(z => has(z.r) && !jl.some(q => q.g.n === z.n)).map(z => { const g = D.G.find(q => q.n === z.n); return g && g.n !== P.g.n ? { g, v: evalW(z.w, P), k: z.k, c: Math.ceil(g.sp * eff), w: z.w } : null; }).filter(z => z && z.v >= 5 && (!P.minion || /undead|minion/.test(z.w)));
    let main = null, rem = budget;
    if (mainSp) { const cnt = Math.max(1, Math.floor(budget / mainSp)); main = { g: P.g, n: cnt, c: cnt * mainSp }; rem -= main.c; }
    for (const z of L) if (ju) z.v *= .12; L.push(...jl); const wOk = z => { if (z.pct) return true; const w = z.g.w; return !w || /Any Martial/.test(w) || new RegExp({ bow: 'Bow', crossbow: 'Crossbow', spear: 'Spear', sword1: 'One Hand Sword', sword2: 'Two Hand Sword', talisman: 'Talisman' }[P.weapon] || (/Melee/.test(w) && P.k.melee ? 'Any Melee' : /Shield/.test(w) && P.shield ? 'Shield' : 'zzz')).test(w); };
    const C = L.filter(wOk).sort((a, b) => b.v - a.v).slice(0, 14);
    let best = { v: -1, L: [] }; (function rec(i, r, v, S) { if (v > best.v) best = { v, L: S }; for (let j = i; j < C.length; j++) if (C[j].c <= r) rec(j + 1, r - C[j].c, v + C[j].v, [...S, C[j]]); })(0, rem, 0, []);
    const spent = best.L.reduce((a, z) => a + z.c, 0) + (main ? main.c : 0), left = Math.max(0, budget - spent); let need = -left; const add = [];
    if (mainSp) for (let i = 1; i <= 2; i++) { need += mainSp; add.push({ g: P.g, c: mainSp, need, k: `${main.n + i}마리째 소환`, main: 1 }); }
    for (const z of C.filter(z => !best.L.includes(z)).sort((a, b) => b.v / b.c - a.v / a.c)) { if (add.length >= 5) break; need += z.c; add.push({ ...z, need }); }
    return { budget, main, use: best.L, add, spent, left };
  }

  const TY = { bow: 'Bow|', crossbow: 'Crossbow|', spear: 'Spear|', quarterstaff: 'Staff|Warstaff', mace1: 'One Hand Mace|', mace2: 'Two Hand Mace|', sword1: 'One Hand Sword|', sword2: 'Two Hand Sword|', dagger: 'Dagger|', talisman: 'Talisman|', wand: 'Wand|', staff: 'Staff|', sceptre: 'Sceptre|', trap: 'Trap|' };
  const subOf = P => ({ ar: 'Armour', ev: 'Evasion', es: 'Energy Shield' }[P.def[0]] + (P.def[1] ? '/' + { ar: 'Armour', ev: 'Evasion', es: 'Energy Shield' }[P.def[1]] : ''));
  function gear(P, o) {
    const sub = subOf(P), E = P.mainEl, eK = { fire: '화염', cold: '냉기', lightning: '번개', chaos: '카오스', physical: '물리' }[E], cap = E[0].toUpperCase() + E.slice(1);
    const life = v => P.ci ? [`+${v} to maximum Energy Shield`, `에너지 보호막 최대치 +${v}`] : [`+${v} to maximum Life`, `최대 생명력 +${v}`], res = (a, k, v) => [`+${v}% to ${a} Resistance`, `${k} 저항 +${v}%`], pick = (key, i = 0) => { const L = (D.B[key] || []); const ok = L.filter(b => b[2] <= Math.max(o.lv, 1)); return (ok[i] || ok[0] || L[L.length - 1] || null); };
    const es = P.k.es, aName = sub === 'Armour' ? ['Armour', '방어도'] : sub === 'Evasion' ? ['Evasion Rating', '회피'] : sub === 'Energy Shield' ? ['Energy Shield', '에너지 보호막'] : [sub.replace('/', ' and '), { 'Armour/Evasion': '방어도 및 회피', 'Armour/Energy Shield': '방어도 및 에너지 보호막', 'Evasion/Energy Shield': '회피 및 에너지 보호막' }[sub]];
    const dfl = v => [`${v}% increased ${aName[0]}`, `${aName[1]} ${v}% 증가`]; const at = P.g.r[0] >= Math.max(...P.g.r) ? ['Strength', '힘'] : P.g.r[1] >= Math.max(...P.g.r) ? ['Dexterity', '민첩'] : ['Intelligence', '지능'];
    const atk = P.k.attack && !P.minion, spl = !atk && !P.minion; const phys = E === 'physical' || E === 'chaos';
    const flat = { physical: [[12, 19], [55, 90]], fire: [[20, 32], [95, 150]], cold: [[17, 27], [80, 125]], lightning: [[2, 48], [8, 220]], chaos: [[12, 19], [55, 90]] }[E];
    const add = (i, w) => { const f = flat[i], e = E === 'chaos' ? 'Physical' : cap; return w ? [`Adds ${f[0]} to ${f[1]} ${e} Damage`, `${E === 'chaos' ? '물리' : eK} 피해 ${f[0]}~${f[1]} 추가`] : [`Adds ${f[0]} to ${f[1]} ${e} damage to Attacks`, `공격 시 ${E === 'chaos' ? '물리' : eK} 피해 ${f[0]}~${f[1]} 추가`]; };
    let wm; if (atk) wm = [phys ? ['150% increased Physical Damage', '물리 피해 150% 증가'] : add(1, 1), phys ? add(0, 1) : ['110% increased Physical Damage', '물리 피해 110% 증가 (여유 시)'], ['20% increased Attack Speed', '공격 속도 20% 증가'], ...(P.crit ? [['+3.5% to Critical Hit Chance', '치명타 확률 +3.5%'], ['+30% to Critical Damage Bonus', '치명타 피해 보너스 +30%']] : [[`+${PJ(P) ? '4 to Level of all Projectile' : '4 to Level of all Melee'} Skills`, `${PJ(P) ? '투사체' : '근접'} 스킬 레벨 +4`]])];
    else if (P.minion) wm = [['+4 to Level of all Minion Skills', '소환수 스킬 레벨 +4'], ['Minions deal 60% increased Damage', '소환수 피해 60% 증가'], ['55% increased Spirit', '정신력 55% 증가'], ['Allies in your Presence have 15% increased Attack Speed', '존재감 내 아군 공격 속도 15% 증가']];
    else wm = [[`+${P.weapon === 'staff' ? 5 : 4} to Level of all ${cap} Spell Skills`, `${eK} 주문 스킬 레벨 +${P.weapon === 'staff' ? 5 : 4}`], [P.weapon === 'staff' ? '140% increased Spell Damage' : '80% increased Spell Damage', `주문 피해 ${P.weapon === 'staff' ? 140 : 80}% 증가`], [`Gain ${P.weapon === 'staff' ? 40 : 22}% of Damage as Extra ${E === 'cold' ? 'Fire' : 'Cold'} Damage`, `피해의 ${P.weapon === 'staff' ? 40 : 22}%를 추가 ${E === 'cold' ? '화염' : '냉기'} 피해로 획득`], ['25% increased Cast Speed', '시전 속도 25% 증가'], ...(P.crit ? [['60% increased Critical Hit Chance for Spells', '주문 치명타 확률 60% 증가']] : [])];
    const S = []; const slot = (id, name, sl, key, mods, why, i) => S.push({ id, name, sl, base: key ? pick(key, i) : null, key, mods, why });
    if (P.weapon !== 'unarmed') slot('Weapon 1', '무기', '무기', TY[P.weapon], wm, atk ? '화력의 절반 이상이 무기에서 나와요. 최우선 투자 칸' : '스킬 레벨 옵션이 가장 중요');
    if (P.weapon === 'bow') slot('Weapon 2', '화살통', '보조', 'Quiver|', [add(0, 0), ['+2 to Level of all Projectile Skills', '투사체 스킬 레벨 +2'], ['12% increased Attack Speed', '공격 속도 12% 증가'], P.crit ? ['30% increased Critical Hit Chance for Attacks', '공격 치명타 확률 30% 증가'] : life(80)], '투사체 레벨과 공격 속도');
    else if (['wand', 'sceptre'].includes(P.weapon) && !P.shield) slot('Weapon 2', '집중구', '보조', 'Focus|', P.minion ? [['+2 to Level of all Minion Skills', '소환수 스킬 레벨 +2'], ['80% increased Energy Shield', '에너지 보호막 80% 증가'], res('Fire', '화염', 35), res('Cold', '냉기', 35)] : [[`+2 to Level of all ${cap} Spell Skills`, `${eK} 주문 스킬 레벨 +2`], ['60% increased Spell Damage', '주문 피해 60% 증가'], ['80% increased Energy Shield', '에너지 보호막 80% 증가'], ['18% increased Cast Speed', '시전 속도 18% 증가']], '스킬 레벨과 보호막');
    else if (P.shield) slot('Weapon 2', '방패', '보조', 'Shield|' + ({ 'Armour': 'Armour', 'Evasion': 'Evasion', 'Armour/Evasion': 'Armour/Evasion' }[sub] || 'Armour'), [life(100), dfl(90), ['25% increased Block chance', '막기 확률 25% 증가'], res('Lightning', '번개', 38)], '막기와 저항 확보');
    else if (P.dual || ['trap', 'spear'].includes(P.weapon)) { if (P.weapon === 'trap') slot('Weapon 2', '집중구', '보조', 'Focus|', [['80% increased Energy Shield', '에너지 보호막 80% 증가'], res('Fire', '화염', 38), res('Cold', '냉기', 38)], '보호막과 저항'); else if (P.weapon === 'spear') slot('Weapon 2', '버클러', '보조', 'Shield|Evasion', [life(90), dfl(90), res('Lightning', '번개', 38)], '흘려보내기와 생존'); else slot('Weapon 2', '보조 무기', '무기', TY[P.weapon], wm, '쌍수 두 번째 무기'); }
    slot('Helmet', '투구', '투구', 'Helmet|' + sub, [life(110), dfl(85), P.minion ? ['+2 to Level of all Minion Skills', '소환수 스킬 레벨 +2'] : atk ? ['+350 to Accuracy Rating', '정확도 +350'] : ['+120 to maximum Mana', '최대 마나 +120'], res('Fire', '화염', 38), res('Cold', '냉기', 38)], '생명력·저항');
    slot('Body Armour', '갑옷', '갑옷', 'Body Armour|' + sub, [life(150), dfl(100), ['+50 to Spirit', '정신력 +50'], res('Fire', '화염', 40), res('Lightning', '번개', 40)], '정신력 옵션이 있으면 지속 스킬을 하나 더 켤 수 있어요');
    slot('Gloves', '장갑', '장갑', 'Gloves|' + sub, atk ? [add(0, 0), life(100), ['+2 to Level of all ' + (PJ(P) ? 'Projectile' : 'Melee') + ' Skills', `${PJ(P) ? '투사체' : '근접'} 스킬 레벨 +2`], P.crit ? ['+25% to Critical Damage Bonus', '치명타 피해 보너스 +25%'] : res('Cold', '냉기', 38), res('Fire', '화염', 38)] : [life(100), dfl(85), res('Fire', '화염', 38), res('Cold', '냉기', 38), res('Lightning', '번개', 38)], atk ? '공격 추가 피해와 스킬 레벨' : '저항 채우는 칸');
    slot('Boots', '장화', '장화', 'Boots|' + sub, [['35% increased Movement Speed', '이동 속도 35% 증가'], life(100), res('Cold', '냉기', 38), res('Lightning', '번개', 38), res('Chaos', '카오스', 20)], '이동 속도 30% 이상은 필수');
    slot('Amulet', '목걸이', '목걸이', 'Amulet|', [[`+3 to Level of all ${P.minion ? 'Minion' : atk ? (PJ(P) ? 'Projectile' : 'Melee') : cap + ' Spell'} Skills`, `${P.minion ? '소환수' : atk ? (PJ(P) ? '투사체' : '근접') : eK + ' 주문'} 스킬 레벨 +3`], ['+50 to Spirit', '정신력 +50'], life(80), P.crit ? ['30% increased Critical Damage Bonus', '치명타 피해 보너스 30% 증가'] : [`+30 to ${at[0]}`, `${at[1]} +30`]], '스킬 레벨 + 정신력이 핵심');
    slot('Ring 1', '반지 1', '반지', 'Ring|', [atk ? add(0, 0) : P.minion ? ['+100 to maximum Mana', '최대 마나 +100'] : [`25% increased ${cap} Damage`, `${eK} 피해 25% 증가`], life(80), res('Fire', '화염', 38), res('Lightning', '번개', 38), [`+30 to ${at[0]}`, `${at[1]} +30`]], '모자란 저항·능력치 보충'); slot('Ring 2', '반지 2', '반지', 'Ring|', [atk ? add(0, 0) : ['+100 to maximum Mana', '최대 마나 +100'], life(80), res('Cold', '냉기', 38), res('Chaos', '카오스', 23), [`+30 to ${at[0]}`, `${at[1]} +30`]], '카오스 저항 확보');
    slot('Belt', '허리띠', '허리띠', 'Belt|', [life(140), ['+30 to Strength', '힘 +30'], res('Fire', '화염', 38), res('Lightning', '번개', 38), ['25% increased Flask Charges gained', '플라스크 충전 획득 25% 증가']], '생명력·저항');
    const over = { 'Amulet': ['Solar Amulet', ['Amber Amulet', 'Jade Amulet', 'Lapis Amulet'][P.g.r.indexOf(Math.max(...P.g.r))]], 'Ring 1': ['Prismatic Ring', 'Iron Ring'], 'Ring 2': ['Amethyst Ring', 'Iron Ring'] };
    if (P.weapon === 'staff') over['Weapon 1'] = { fire: ['Pyrophyte Staff', 'Ashen Staff'], cold: ['Gelid Staff'], lightning: ['Chiming Staff', 'Voltaic Staff'], chaos: ['Dark Staff', 'Chiming Staff', 'Ashen Staff'], physical: ['Chiming Staff', 'Ashen Staff'] }[E];
    if (P.weapon === 'sceptre') over['Weapon 1'] = ['Hallowed Sceptre', 'Rattling Sceptre'];
    if (P.weapon === 'wand') over['Weapon 1'] = { fire: ['Searing Wand'], cold: ['Frigid Wand'], lightning: ['Galvanic Wand'], chaos: ['Primordial Wand', 'Withered Wand'], physical: ['Bone Wand'] }[E].concat('Attuned Wand');
    for (const s of S) if (over[s.id]) s.base = over[s.id].map(n => D.X[n]).find(b => b[2] <= o.lv) || s.base;
    // 고유 아이템: 현재 빌드 점수로 순위
    const wb = TY[P.weapon]; for (const s of S) {
      const L = D.U.filter(u => u.sl === s.sl && u.l <= o.lv && !u.alt).filter(u => { const key = u.ty + '|' + u.su; if (s.id === 'Weapon 1' || s.name === '보조 무기') return key === wb; if (s.name === '화살통') return u.ty === 'Quiver'; if (s.name === '집중구') return u.ty === 'Focus'; if (s.name === '방패') return u.ty === 'Shield' && u.su !== 'Evasion'; if (s.name === '버클러') return u.ty === 'Shield' && u.su === 'Evasion'; return true; });
      s.uni = L.map(u => judge(u, s, P, o, sub)).filter(z => z.tier).sort((a, b) => a.tier - b.tier || b.pct - a.pct || b.sc - a.sc).slice(0, s.name === '무기' ? 16 : 8); s.use = slotUse(P, s);
    }
    // 같은 종류 희귀 무기를 대부분 같이 끼면 그 고유는 무기 세트 2(교체 칸)용이다
    const ue = P.U.e, sw = { id: 'Swap', name: '무기 세트 2', mods: [], use: [], uni: [], base: null }; S.swap = sw;
    if (ue) { const RN = { bow: 'Bow', crossbow: 'Crossbow', spear: 'Spear', quarterstaff: 'Quarterstaff', mace1: 'One Handed Mace', mace2: 'Two Handed Mace', sword1: 'One Handed Sword', sword2: 'Two Handed Sword', dagger: 'Dagger', talisman: 'Talisman', wand: 'Wand', staff: 'Staff', sceptre: 'Sceptre' }[P.weapon], rw = pctOf(ue.s.Weapon, 'Rare ' + RN), w1 = S.find(s => s.id === 'Weapon 1');
      if (w1 && !P.dual && rw >= 60) { sw.uni.push(...w1.uni.filter(z => z.pct + rw > 108)); w1.uni = w1.uni.filter(z => z.pct + rw <= 108); }
      for (const k of ['Weapon', 'Shield', 'Buckler', 'Focus', 'Quiver']) for (const [n, p] of ue.s[k] || []) { if (p < 25 || S.some(s => s.uni.some(z => z.u.n === n)) || sw.uni.some(z => z.u.n === n)) continue; const u = D.U.find(u => u.n === n && !u.alt); if (u) { const F = effects(u); sw.uni.push({ u, tier: 1, pct: p, n: ue.n, sc: 0, F, hit: [], bad: 0 }); } }
      sw.uni.forEach(z => { z.swap = 1; }); }
    return S;
  }
  // ---- 고유 고정 효과 판정
  const JS = { 무기: 'Weapon', '보조 무기': 'Weapon', 화살통: 'Quiver', 집중구: 'Focus', 방패: 'Shield', 버클러: 'Buckler', 투구: 'Helmet', 갑옷: 'Body Armour', 장갑: 'Gloves', 장화: 'Boots', 목걸이: 'Amulet', '반지 1': 'Ring', '반지 2': 'Ring', 허리띠: 'Belt', 주얼: 'Jewel', 호신부: 'Charm' };
  const slotUse = (P, s) => { const u = P.U.e; return u && u.s[JS[s.name]] || []; };
  const CONDS = [['stun', /\bstun|heavy stun/, '강력 기절'], ['freeze', /\bfreez|frozen/, '동결'], ['chill', /\bchill/, '냉각'], ['shock', /\bshock(?!wave)/, '감전'], ['ignite', /\bignit|burning/, '점화'], ['bleed', /\bbleed|blood loss/, '출혈'], ['poison', /\bpoison/, '중독'], ['crit', /critical/, '치명타'], ['slam', /\bslam/, '강타'], ['strike', /\bstrikes?\b/, '타격'], ['projectile', /projectile|\barrows?\b/, '투사체'], ['melee', /\bmelee/, '근접'], ['spell', /\bspells?\b|\bcast\b/, '주문'], ['minion', /\bminions?\b/, '소환수'], ['companion', /companion/, '동료'], ['totem', /totem/, '토템'], ['block', /\bblock/, '막기'], ['trap', /\btraps?\b/, '덫'], ['grenade', /grenade/, '유탄'], ['warcry', /warcr/, '함성'], ['shape', /shapeshift/, '형태 변환'], ['charge', /(power|frenzy|endurance) charge/, '충전'], ['rage', /\brage\b/, '격노'], ['herald', /herald/, '전령'], ['attack', /\battacks?\b/, '공격'], ['es', /energy shield/, '에너지 보호막'], ['armour', /\barmour\b/, '방어도'], ['evasion', /evasion/, '회피']];
  const hasK = (P, k) => k === 'block' ? P.shield ? 1 : 0 : k === 'freeze' || k === 'chill' ? P.el.cold || 0 : k === 'shock' ? P.el.lightning || 0 : k === 'ignite' ? P.el.fire || 0 : k === 'armour' ? P.k.ar || 0 : k === 'evasion' ? P.k.ev || 0 : k === 'attack' ? P.k.attack || 0 : k === 'warcry' ? (P.k.melee && P.weapon !== 'dagger' ? .5 : 0) : k === 'stun' ? P.k.slam ? 1 : /mace|quarterstaff/.test(P.weapon) ? .8 : 0 : k === 'charge' ? P.k.charge || .3 : P.k[k] || 0;
  const plain = t => /^(\+|-)?\(?-?[\d.]+(-[\d.]+)?\)?%? (increased|reduced|to|more|less) (?!.*\b(if|when|while|per|for each|against|recently|with|on|instead|from|by)\b)/.test(t) || /^adds .* damage( to attacks)?$/.test(t) || /charm slot|^\(?[\d-]+\)? life regeneration|^(leeches?|gain) .* (life|mana) (per|on)|allow duplicate|mirrored|maximum quality|^no physical damage$|^corrupted$|augment sockets/.test(t);
  const memoU = new Map(), KSN = new Map([...N.values()].filter(n => n.t === 2).map(n => [n.n.toLowerCase(), n]));
  function effects(u) { // 고유마다 한 번만: 고정 효과 줄과 종류
    let r = memoU.get(u); if (r) return r; r = []; for (const i of u.m) { const t = D.S[i][0].toLowerCase(); if (KSN.has(t)) { r.push({ i, t, gs: null, ty: 'key', key: KSN.get(t), k: [] }); continue; } if (plain(t) || /^grants skill: (raise shield|parry|spear throw)$/.test(t)) continue; const gs = (D.S[i][0].match(/^Grants Skill: (?:Level \(.*?\) )?(.+)$/) || [])[1], cv = t.match(/([\d.]+)% of (\w+) damage (?:is )?converted to (\w+)/);
      r.push({ i, t, gs: gs && D.GS[gs] ? gs : null, ty: gs ? 'grant' : /\btriggers?\b/.test(t) ? 'trig' : cv ? 'conv' : 'rule', cv: cv ? [cv[2], cv[3], +cv[1]] : null, k: gs ? [] : CONDS.filter(c => c[1].test(t)).map(c => c[0]) }); } memoU.set(u, r); return r; }
  function judge(u, s, P, o, sub) {
    const F = effects(u), use = slotUse(P, s), pct = pctOf(use, u.n), n = P.U.e ? P.U.e.n : 0; let sc = 0, bad = 0; const hit = new Set();
    const trig = F.filter(f => f.ty === 'trig');
    for (const f of F) {
      if (f.ty === 'grant') { const g = D.GS[f.gs]; const gp = P.U.e && f.gs ? Math.max(pctOf(P.U.e.m, f.gs), pctOf(P.U.e.p, f.gs)) : 0; if (gp >= 5) { f.gp = gp; sc += Math.min(3, gp / 15); } if (g) { const m = ['Attack', 'Spell', 'Melee', 'Projectile', 'Slam', 'Minion', 'Totem'].filter(t => g.st.includes(t)); const off = m.filter(t => !P.k[t.toLowerCase()]).length; sc += trig.length ? 1 : off && m.length ? 0 : 1.5; } continue; }
      if (f.ty === 'key') { const kp = P.U.s ? pctOf(P.U.s.K, f.key.n) : 0; f.kp = kp; if (kp >= 25) sc += 3; else if (/avatar of fire/.test(f.t) && P.mainEl !== 'fire') bad += 1; continue; }
      if (f.ty === 'conv') { const a = f.cv[0]; if (a === P.mainEl || (P.el[a] || 0) >= .45) bad += .5; continue; }
      if (!f.k.length) { sc += .3; continue; }
      let w = f.ty === 'trig' ? 3 : 1.4, m = 1; for (const k of f.k) { const h = hasK(P, k); if (!h) m = 0; else { m *= Math.min(1, h + .2); if (m) hit.add(k); } } if (/cannot|can't|\bless\b|lose /.test(f.t)) w *= .3; sc += m ? w * m : -1.2; }
    // 1 핵심(많이 씀) 2 시너지(효과가 맞물림) 3 선택
    let tier = 0; if (n) { if (pct >= 25) tier = 1; else if (sc >= 2.6 && !bad && pct >= 1.5 && ([...hit].length || F.some(f => f.gp || f.kp >= 25))) tier = 2; else if (pct >= 7) tier = 3; }
    else { const sL = P.U.s && P.U.s.s[JS[s.name]], sp = pctOf(sL, u.n); if (sp >= 25) tier = 1; else if (sc >= 3 && !bad && [...hit].length && F.some(f => f.ty === 'trig' || f.ty === 'grant')) tier = 2; else if (sc >= .9 && bad < .5 && hit.size || s.name === '무기' && u.l >= o.lv - 40) tier = 3; return { u, tier, pct: sp, n: 0, sn: P.U.s ? P.U.s.n : 0, sc, F, hit: [...hit], bad }; }
    return { u, tier, pct, n, sc, F, hit: [...hit], bad };
  }
  const COND = Object.fromEntries(CONDS.map(c => [c[0], c[2]]));
  // 주얼·호신부: 사용률 순
  const extra = (P, name) => slotUse(P, { name }).map(([n, p]) => ({ n, pct: p, u: D.U.find(u => u.n === n && !u.alt) || null }));
  const FRIEND = [["Sniper's Mark", P => P.k.projectile && P.crit && P.k.attack ? 16 : 0, '보스에게 걸어 치명타 피해 증폭'], ['Freezing Mark', P => P.k.attack ? 11 * (P.el.cold || 0) : 0, '동결 소모로 냉기 추가 피해'], ['Voltaic Mark', P => P.k.attack ? 13 * (P.el.lightning || 0) : 0, '감전 강화 표식'], ["Bloodhound's Mark", P => 14 * (P.k.bleed || 0), '출혈 대상 강한 기절 유도'], ["Assassin's Mark", () => 0, ''], ['Elemental Weakness', P => P.k.spell && !P.minion ? 13 * (P.k.elem || 0) : 0, '적 원소 저항 감소'], ['Despair', P => 15 * (P.el.chaos === 1 ? 1 : 0), '적 카오스 저항 감소'], ['Vulnerability', P => P.minion || (P.k.spell && P.el.physical === 1) ? 9 : 0, '적 방어도 무시'], ['Contagion', P => P.dotMain && P.el.chaos ? 16 : 0, '지속 피해 전염'], ['Orb of Storms', P => P.k.spell && P.el.lightning ? 9 : 0, '주입 생성·광역 감전'], ['Frost Bomb', P => P.k.spell && P.k.elem ? 10 : 0, '원소 노출 부여'], ['Flame Wall', P => P.k.spell && P.k.projectile ? 12 : 0, '투사체가 통과하면 화염 추가 피해'], ['Seismic Cry', P => P.k.slam ? 15 : 0, '강타 강화 함성'], ['Infernal Cry', P => P.k.melee && !P.k.shape ? 9 + 6 * (P.el.fire || 0) : 0, '공격에 화염 추가 피해'], ['Ancestral Cry', P => P.k.melee ? 5 : 0, '근접 공격에 선조의 강화를 주고 물리 피해를 화염으로 전환'], ['Fortifying Cry', P => P.shield ? 11 : 0, '방패 강화 함성'], ['Lightning Rod', P => P.weapon === 'bow' && P.el.lightning ? 15 : 0, '보스용 번개 설치 화살'], ['Barrage', P => (P.weapon === 'bow' || P.weapon === 'spear') && P.k.projectile ? 14 : 0, '다음 투사체 공격 반복'], ['Tempest Bell', P => P.weapon === 'quarterstaff' ? 15 : 0, '연계 후 종을 설치해 단일 딜 증폭'], ['Flash Grenade', P => P.weapon === 'crossbow' ? 8 : 0, '기절 축적·실명'], ['Emergency Reload', P => P.weapon === 'crossbow' && !P.k.grenade ? 11 : 0, '즉시 재장전과 강화'], ['Ferocious Roar', P => P.k.shape ? 12 : 0, '변신 상태 강화 함성'], ['Pain Offering', P => P.minion ? 16 : 0, '소환수 피해·속도 증가'], ['Bone Offering', P => P.minion ? 8 : 0, '소환수 방어막'], ['Bone Cage', P => 0, ''], ['Charged Staff', P => P.weapon === 'quarterstaff' && P.el.lightning ? 12 : 0, '권능 충전으로 번개 피해 추가'], ['Parry', P => 0, ''], ['Leap Slam', P => /mace/.test(P.weapon) ? 8 : 0, '이동기'], ['Escape Shot', P => P.weapon === 'bow' ? 6 : 0, '이동·빙결'], ['Disengage', P => P.weapon === 'spear' ? 8 : 0, '이동·격분 충전'], ['Shadowstep', P => P.weapon === 'dagger' ? 11 : 0, '이동·기습']];
  function friends(P) { const u = P.U.e; if (u) { const L = u.m.map(([n, p]) => { const g = D.G.find(q => q.n === n), f = FRIEND.find(q => q[0] === n); return g && !g.sp && g.n !== P.g.n && p >= 15 ? { g, v: p, pct: p, k: f ? f[2] : '' } : null; }).filter(Boolean).slice(0, 5); if (L.length) return L; } return FRIEND.map(([n, f, k]) => ({ g: D.G.find(g => g.n === n), v: +f(P) || 0, k })).filter(z => z.g && z.v >= 6 && z.g.n !== P.g.n).sort((a, b) => b.v - a.v).slice(0, 4); }

  const opt = {};
  // 서브·정신력 스킬의 보조 젬: 그 스킬이 하는 일(피해·함성·저주·토템·소환수·유지)에 맞는 효과에 점수를 준다
  const memoS = new Map();
  function subVal(g, s) {
    const t = s.d.toLowerCase(), has = k => g.st.some(z => z.includes(k)), dmg = isMain(g) && !has('Warcry'), pers = has('Persistent') || g.sp > 0; let v = s.T * .6;
    if (s.wt.length) return -99; if (/hit and run|deliberation|retreat|pursuit/i.test(s.n)) return -9;
    const add = (re, k, n) => { if (k && re.test(t)) v += n; };
    add(/cooldown/, has('Cooldown') && !/cannot support skills which have a cooldown/.test(t), 12); add(/warcr|empower/, has('Warcry'), 14); add(/curse/, has('Curse'), 14); add(/\bmarks?\b|marked/, has('Mark'), 14); add(/totem/, has('Totem'), 12); add(/minion/, has('Minion'), 10); add(/banner|glory/, has('Banner'), 12); add(/offering/, has('Offering'), 12); add(/herald/, has('Herald'), 12); add(/aura|presence/, has('Aura'), 9);
    add(/larger area|area of effect|affect a larger/, has('Area'), dmg ? 5 : 8); add(/last(s|ing)? longer|duration/, has('Duration') && !/less duration|shorter duration/.test(t), dmg ? 3 : 8); add(/skill speed|attack speed|cast speed|use(d)? (more quickly|faster)|faster/, !pers, 6); add(/reservation|spirit/, pers, 9); add(/cost/, !pers && /(reduc|less|lower)[^.]*cost|cost[^.]*(reduc|less|lower)/.test(t), 3); add(/(grant|gain|generat)[^.]*(rage|charge)/, !pers, 5); add(/exposure|armour break|break[^.]*armour/, dmg && (!/exposure/.test(t) || ['Fire', 'Cold', 'Lightning'].some(e => t.includes(e.toLowerCase()) && has(e))), 5); if (/exposure/.test(t) && !dmg || /compress|shorter duration|less duration/.test(t)) v -= 8; if (/cast(ing)?\b/.test(t) && !has('Spell')) v -= 8; if (/skills? used by|armour break/.test(t) && !dmg) v -= 8;
    if (/less damage|cannot|no longer/.test(t) && dmg) v -= 6; return v;
  }
  function subSup(asc, g, mx) {
    const k = g.n + '|' + (mx || 0); let q = memoS.get(k); if (q) return q; const dm = isMain(g) && !g.st.includes('Warcry') && !(g.sp > 0), P = dm ? profile({ cls: D.C.findIndex(c => c.as_.some(a => a[0] === asc)), asc, main: D.G.indexOf(g), lv: 90, style: 'bal', weapon: '' }) : null;
    const F = new Set(), sup = [], C = D.P.filter(s => !s.L && s.T > 0 && fits(g, s)).map(s => ({ s, v: subVal(g, s) + (P ? Math.min(40, supScore(s, P, g)) * PRAC(s) * .5 : 0) })).sort((a, b) => b.v - a.v || b.s.T - a.s.T);
    for (const z of C) { const f = /exposure/i.test(z.s.n) ? 'expo' : z.s.f || z.s.n; if (F.has(f) || z.v < 5 || sup.length >= (mx ? 10 : 5)) continue; F.add(f); sup.push({ s: z.s, v: z.v, pct: 0 }); } q = { sup, lin: [], inner: [], sn: sup.length ? 1 : 0, own: 1, sa: '' }; memoS.set(k, q); return q;
  }
  // 계산 DPS는 높지만 쓰는 데 조건이나 대가가 큰 보조 젬은 그만큼 깎아 본다
  const PRAC = s => /^Hit and Run/.test(s.n) ? .15 : /^(Retreat|Pursuit|Retaliate|Overextend)/.test(s.n) ? .35 : /^Deliberation/.test(s.n) ? .5 : /^(Extraction|Momentum)/.test(s.n) ? .5 : /^Concentrated Area/.test(s.n) ? .75 : /^Elemental Focus/.test(s.n) ? .8 : 1;
  function subSup0(asc, g, mx) {
    const A = J.a[asc] && J.a[asc][g.n], js = J.s || { a: {}, g: {} }, B = js.a[asc] && js.a[asc][g.n], own = A && A.n >= MINN && A.g.length ? { n: A.n, g: A.g } : B ? { n: B[0], g: B[1] } : null, G = js.g[g.n], src = own || (G ? { n: G[0], g: G[1], a: G[2] } : null); if (!src) return { sup: [], lin: [], sn: 0, own: 0 };
    const F = new Set(), sup = [], lin = [], inner = []; for (const [n, p] of src.g) { if (p < (mx ? 3 : 10)) continue; const s = D.P.find(q => q.n === n); if (!s) { const ig = n !== g.n && D.G.find(q => q.n === n); if (ig && inner.length < 3) inner.push({ g: ig, pct: p }); continue; } if (s.L) { if (lin.length < (mx ? 4 : 2)) lin.push({ s, pct: p }); continue; } const f = s.f || s.n; if (F.has(f) || sup.length >= (mx || 5)) continue; F.add(f); sup.push({ s, v: p, pct: p }); }
    return { sup, lin, inner, sn: src.n, own: own ? 1 : 0, sa: src.a || '' };
  }
  function supJ(P) { const u = P.U.s; if (!u || !u.g.length) return null; const F = new Set(), main = [], alt = [], lin = []; for (const [n, p] of u.g) { const s = D.P.find(q => q.n === n); if (!s || !fits(P.g, s)) continue; const f = s.f || s.n, z = { s, v: p, pct: p }; if (s.L) { lin.push(z); continue; } if (F.has(f)) continue; F.add(f); if (main.length < 5 && p >= 10) main.push(z); else if (alt.length < 4 && p >= 5) alt.push(z); } return main.length >= 3 ? { main, alt, lin: lin.slice(0, 3), F } : null; }
  const pick5 = (R, U0) => { const j = supJ(R.P), c = !j || j.main.length < 5 ? opt.pickSup && opt.pickSup(R) || U0 : null; if (!j) return c; if (c) for (const z of [...c.main, ...c.alt]) if (j.main.length < 5 && !j.F.has(z.s.f || z.s.n)) { j.F.add(z.s.f || z.s.n); j.main.push(z); } return j; };
  // 착용한 고유가 주는 키스톤은 트리에서 다시 찍지 않는다
  function gkeys(P, o) {
    let L = []; if (o.uni === 2) L = Object.values(o.uw || {}); else if (o.uni === 1 && P.U.e) { const wk = new RegExp(({ mace2: 'Two Hand Mace', mace1: 'One Hand Mace', sword2: 'Two Hand Sword', sword1: 'One Hand Sword', bow: '^Bow', crossbow: 'Crossbow', spear: 'Spear', quarterstaff: 'Staff', dagger: 'Dagger', talisman: 'Talisman', wand: 'Wand', staff: 'Staff', sceptre: 'Sceptre' })[P.weapon] || 'zz'); for (const k in P.U.e.s) for (const [n, p] of P.U.e.s[k]) if (p >= 40 && !/Jewel|Charm/.test(k)) { const u = D.U.find(q => q.n === n && !q.alt); if (u && (u.sl !== '무기' || wk.test(u.ty) && (P.dual || p + Math.max(0, ...P.U.e.s[k].filter(z => /^Rare/.test(z[0])).map(z => z[1])) <= 108))) L.push(n); } }
    return L.flatMap(n => { const u = D.U.find(q => q.n === n && !q.alt); return u ? effects(u).filter(f => f.ty === 'key').map(f => f.key.n) : []; });
  }
  function generate(o) {
    const P = profile(o); P.boost = o.boost && o.boost.length ? o.boost : null; P._c = new Map(); o.keys = gkeys(P, o); let T = tree(P, o, null, 5); const A = ascend(P, o), notable = A.order.map(i => AN[o.asc].get(i).n);
    const ex = { cut: notable.includes('A Solid Plan') ? .5 : 1 };
    const S = spirit(P, o, ex), U0 = supports(P, P.g), E = gear(P, o), F = friends(P); if (notable.includes('Lead me through Grace...')) for (const s of E) s.mods = s.mods.filter(m => !/Spirit/.test(m[0]));
    const wsub = z => ({ ...z, ...subSup(o.asc, z.g) }); S.use = S.use.map(wsub); S.add = S.add.map(wsub); const fr = F.map(wsub);
    const need = [0, 1, 2].map(i => { const glv = 20, m = Math.max(P.g.r[i], ...S.use.map(z => z.g.r[i])); return m ? Math.round((5 + (glv - 3) * 1.7 * 1) * (m / 100) ** .9) + 4 : 0; });
    // 능력치 노드 배분: 주력 젬·장비 비중대로
    const w = [0, 1, 2].map(i => P.g.r[i] + .25 * S.use.reduce((a, z) => a + z.g.r[i], 0) + .2 * D.C[o.cls].at[i]); const at = {}, cnt = [0, 0, 0], sum = w[0] + w[1] + w[2]; let c = 0; for (const id of T.order) if (N.get(id).t === 3) { c++; let b = 0, bd = -1e9; w.forEach((x, i) => { const d = x / sum * c - cnt[i]; if (d > bd) { bd = d; b = i; } }); cnt[b]++; at[id] = b; }
    const R = { o, P, T, A, S, U: U0, E, F: fr, at, cnt };
    // 실제 DPS 증가량으로 패시브를 다시 고른다 (관통 과잉·치명 불균형 방지)
    const attrs = () => { R.cnt = [0, 0, 0]; R.at = {}; let c = 0; for (const id of R.T.order) if (N.get(id).t === 3) { c++; let b = 0, bd = -1e9; w.forEach((x, i) => { const d = x / sum * c - R.cnt[i]; if (d > bd) { bd = d; b = i; } }); R.cnt[b]++; R.at[id] = b; } };
    if (opt.pickSup) {
      R.U = pick5(R, U0); let best = null, pv = null;
      const keep = () => { const s = opt.objective(R, lineScore); if (s === null) return false; if (!best || s > best.s) best = { s, T: R.T, U: R.U, at: R.at, cnt: R.cnt }; return true; };
      if (keep()) for (let i = 0; i < 4; i++) { const v = opt.nodeVal(R, lineScore), q = pv; if (!v) break; const m = q && i !== 1 ? st => (v(st) + q(st)) / 2 : v; pv = m; R.T = tree(P, o, m, i === 3 ? 12 : 4); attrs(); R.U = pick5(R, U0); keep(); }
      if (best) Object.assign(R, { T: best.T, U: best.U, at: best.at, cnt: best.cnt });
    }
    return R;
  }
  return { FRIEND, SPI: sp, subSup, tree, usage, pctOf, extra, effects, COND, BOOST, MINN, PRAC, opt, GATES, fits, supScore, N, AN, HOME, isMain, hands, weaponsFor, generate, supports, profile, W, D, lineScore, stats };
}
if (typeof module !== 'undefined') module.exports = makeEngine;
