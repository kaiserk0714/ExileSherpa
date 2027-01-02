// 메카닉(기제) 자료 연결: 엔진이 가장 먼저 읽는 자료 (cowork/rule.md 최우선 규칙)
// 원본: dist/mechanics/mechanics-data-<묶음>.js (window.MECHANICS_DATA에 차례로 합쳐진다). tools/mechanics/export.js가 만든다
// 파일끼리 공통 키로 양방향 연결하고, 판정 결과에는 근거(파일·id·칸)를 붙여 돌려준다
// 자료가 없거나 비어 있으면 엔진을 시작하지 않는다
// 묶음 나누기: 한 파일이 Cloudflare 한도(25MiB)를 넘지 않게 나눈다. 어느 자료가 어느 묶음에 드는지는 여기서만 정한다
const MECH_PARTS = {
  skill: ['manifest', 'catalog', 'tooltipLines', 'terms', 'tagLinks', 'grantedSkills'],
  gear: ['passiveNodes', 'equipmentSources', 'gearEffects', 'affixes', 'conditions', 'issues'],
  monster: ['monsterBases', 'monsterLevels', 'monsterModifiers', 'monsterDetails', 'monsterModPool', 'monsterRules', 'worldAreas', 'waystoneMods', 'atlasPassives', 'pinnacleBosses', 'playerSources', 'spectreRecords']
};
// use: 'sim'(기본)은 전부 필요, 'build'(빌드 화면)는 monster 묶음 없이 시작한다
function makeMech(raw, use = 'sim') {
  const NEED = Object.keys(MECH_PARTS).filter(p => use !== 'build' || p !== 'monster').flatMap(p => MECH_PARTS[p]).filter(k => k !== 'issues');
  if (!raw || typeof raw !== 'object') throw new Error('메카닉 자료(MECHANICS_DATA)가 없어 엔진을 시작할 수 없어요');
  const miss = NEED.filter(k => !raw[k] || (Array.isArray(raw[k]) && !raw[k].length));
  if (miss.length) throw new Error(`메카닉 자료에 없는 항목이 있어 엔진을 시작할 수 없어요: ${miss.join(', ')}`);

  // 파일 이름: 근거 표시용 (dist/mechanics/*.jsonl과 같은 이름)
  const FILE = {
    catalog: 'catalog.jsonl', tooltipLines: 'tooltip-lines.jsonl', terms: 'term-candidates.jsonl', tagLinks: 'tag-links.jsonl', passiveNodes: 'passive-nodes.jsonl',
    grantedSkills: 'granted-skills.jsonl', equipmentSources: 'equipment-sources.jsonl', gearEffects: 'gear-effects.jsonl', affixes: 'affix-sources.jsonl',
    conditions: 'condition-usage.jsonl', monsterBases: 'monster-bases.jsonl', monsterLevels: 'monster-levels.jsonl', monsterModifiers: 'monster-modifiers.jsonl',
    monsterDetails: 'monster-details.jsonl', monsterModPool: 'monster-mod-pool.jsonl', monsterRules: 'monster-rules.jsonl', worldAreas: 'world-areas.jsonl',
    waystoneMods: 'waystone-mods.jsonl', atlasPassives: 'atlas-passives.jsonl', pinnacleBosses: 'pinnacle-bosses.jsonl', playerSources: 'player-sources.jsonl',
    spectreRecords: 'pob-spectres.jsonl'
  };
  const src = (set, id, field) => ({ file: FILE[set] || set, id, ...(field ? { field } : {}) });
  const low = t => String(t || '').toLowerCase();

  // ── 1. 기본 색인 ──
  const byId = new Map(raw.catalog.map(x => [x.id, x]));
  const byName = new Map();
  const nameKey = (n, x) => { const k = low(n); if (!k) return; const L = byName.get(k) || []; L.push(x); byName.set(k, L); };
  for (const x of raw.catalog) { nameKey(x.name?.en, x); nameKey(x.name?.ko, x); }
  // 같은 이름이 여러 종류로 있을 때 고르는 순서: 스킬젬 → 보조젬 → 정신력 젬 → 전직 부여 스킬 → 장비 부여 스킬
  const KIND_ORDER = ['active_skill_gem', 'support_gem', 'spirit_gem', 'ascendancy_or_passive_skill', 'unique_item_granted_skill', 'base_equipment_skill', 'weapon_base_skill', 'rune_ward_skill'];
  const find = (name, kind) => {
    const L = byName.get(low(name)) || [];
    if (kind) return L.find(x => x.kind === kind) || null;
    return [...L].sort((a, b) => KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind))[0] || null;
  };

  // 용어 태그: tag-links(from → to) + term-candidates(id → 이름)
  const termById = new Map(raw.terms.map(t => [t.id, t]));
  const tagsById = new Map();
  for (const l of raw.tagLinks) {
    const t = termById.get(l.to);
    if (!t) continue;
    const L = tagsById.get(l.from) || [];
    L.push({ en: t.canonical_name?.en, ko: t.canonical_name?.ko, src: [src('tagLinks', l.id), src('terms', t.id)] });
    tagsById.set(l.from, L);
  }

  // 툴팁 줄: entity_id → 칸 이름(영어 라벨)별 값, 설명(d), 옵션 줄(m·q·x)
  const tipById = new Map();
  for (const t of raw.tooltipLines) {
    const z = tipById.get(t.entity_id) || { props: {}, d: [], m: [], q: [], x: [], lines: [] };
    const row = { en: t.text?.en || '', ko: t.text?.ko || '', src: src('tooltipLines', t.id, t.field) };
    if (t.field === 'property') z.props[t.label?.en || t.label?.ko || '?'] = { ...row, label: t.label };
    else if (z[t.field]) z[t.field].push(row);
    z.lines.push(row);
    tipById.set(t.entity_id, z);
  }

  // 패시브·전직 노드: 노드 번호 → 노드, 이름 → 노드
  const nodeByNum = new Map(), nodeByName = new Map();
  for (const n of raw.passiveNodes) {
    const num = n.raw?.skill ?? Number(n.source_key);
    for (const i of [num, ...(n.node_ids || [])]) if (i != null && !nodeByNum.has(Number(i))) nodeByNum.set(Number(i), n);
    const k = low(n.name);
    const L = nodeByName.get(k) || []; L.push(n); nodeByName.set(k, L);
  }
  const equipById = new Map(raw.equipmentSources.map(e => [e.id, e]));

  // ── 2. 부여 관계: 스킬 이름 → 부여하는 노드·장비 (양방향) ──
  const GRANT = /^Grants Skill:\s*(?:Level\s*\(?[\d~-]+\)?\s*)?(.+)$/i;
  const clean = t => String(t).replace(/<[^>]*>/g, '').replace(/[{}]/g, '').trim();
  const grantedBy = new Map(), grantsOf = new Map();
  const addGrant = (skill, from) => {
    const k = low(skill);
    const L = grantedBy.get(k) || [];
    if (!L.some(z => z.type === from.type && z.id === from.id)) L.push(from);
    grantedBy.set(k, L);
    const G = grantsOf.get(from.id) || [];
    if (!G.includes(skill)) G.push(skill);
    grantsOf.set(from.id, G);
  };
  for (const n of raw.passiveNodes) {
    const from = f => ({ type: n.raw?.ascendancyId ? 'ascendancy_node' : 'passive_node', id: n.id, name: n.name, name_ko: n.name_ko, asc: n.raw?.ascendancyId || '', src: src('passiveNodes', n.id, f) });
    for (const s of n.stats || []) {
      const m = GRANT.exec(clean(s));
      if (m) addGrant(m[1].trim(), from('stats'));
    }
    // 여러 갈래 중 고르는 노드의 "Grants Skill"
    for (const e of n.effects || []) for (const r of e.rules || []) if (r.type === 'grant_skill' && r.name) addGrant(r.name, { ...from('effects'), option: e.option });
  }
  for (const x of raw.catalog) {
    for (const a of x.ascendancy_sources || []) addGrant(x.name.en, { type: 'ascendancy_node', id: `passive-node:${a.node_id}`, name: a.node_name, asc: a.ascendancy_id, cls: a.class_name, ascName: a.ascendancy_name, src: src('catalog', x.id, 'ascendancy_sources') });
    for (const i of x.source_item_ids || []) { const e = equipById.get(i); addGrant(x.name.en, { type: 'item', id: i, name: e?.name?.en || i, name_ko: e?.name?.ko, src: src('catalog', x.id, 'source_item_ids') }); }
  }
  for (const g of raw.grantedSkills) {
    for (const i of g.source_item_ids || []) { const e = equipById.get(i); addGrant(g.skill_name.en, { type: 'item', id: i, name: e?.name?.en || i, name_ko: e?.name?.ko, src: src('grantedSkills', g.id, 'source_item_ids') }); }
    for (const n of g.source_node_ids || []) addGrant(g.skill_name.en, { type: 'ascendancy_node', id: `passive-node:${n}`, name: nodeByNum.get(Number(n))?.name || String(n), src: src('grantedSkills', g.id, 'source_node_ids') });
  }

  // ── 3. 항목 조회 ──
  const entry = name => find(name);
  // 태그: 메카닉 용어 태그(영어 이름). 없으면 빈 목록
  // 태그: 게임 툴팁 태그(tag-links) + PoB 젬 tagString(catalog.pob_gem). 둘 다 원본 자료이고 근거를 같이 남긴다
  const tagsFullOf = x => {
    if (!x) return [];
    const L = [...(tagsById.get(x.id) || [])];
    const have = new Set(L.map(t => t.en));
    for (const w of String(x.pob_gem?.tag_string || '').split(',').map(t => t.trim()).filter(Boolean))
      if (!have.has(w)) { have.add(w); L.push({ en: w, ko: null, src: [src('catalog', x.id, 'pob_gem.tag_string'), ...(x.pob_gem.source_refs || [])] }); }
    return L;
  };
  const tags = name => tagsFullOf(find(name)).map(t => t.en);
  const tagsFull = name => tagsFullOf(find(name));
  const tip = name => { const x = find(name); return x ? tipById.get(x.id) || null : null; };
  const keywords = name => { const x = find(name); return x ? [...((x.skill_effects || x.support_effects || {}).keyword_ids || [])] : []; };
  const isMeta = name => tags(name).includes('Meta');
  const isCompanion = name => tags(name).includes('Companion');
  // 보조젬 유형: 같은 유형끼리는 한 스킬에 같이 못 꽂는다 (툴팁 'Category' 칸)
  // 보조젬 유형: 툴팁 'Category' → PoB 젬 계열(gemFamily) 순. 둘 다 없으면 젬 이름 자체를 유형으로 봄(자체 규칙, 표시)
  const supportType = name => {
    const x = find(name, 'support_gem');
    if (!x) return null;
    const p = tipById.get(x.id)?.props?.Category;
    if (p) return { en: p.en, ko: p.ko, src: p.src };
    if (x.pob_gem?.gem_family) return { en: x.pob_gem.gem_family, ko: null, src: [src('catalog', x.id, 'pob_gem.gem_family'), ...(x.pob_gem.source_refs || [])] };
    return { en: x.name.en, ko: x.name.ko, src: [src('catalog', x.id, 'name')], selfRule: '유형 칸이 없어 젬 이름을 유형으로 봄' };
  };
  const supportAttr = name => { const x = find(name, 'support_gem'); const p = x && tipById.get(x.id)?.props?.['Support Requirements']; return p ? { en: p.en, ko: p.ko, src: p.src } : null; };
  const isLineage = name => tags(name).includes('Lineage');

  // ── 4. 보조젬 판정: 붙는 조건(supports, '+'는 모두, '|'는 하나라도, '!'는 아님, '*'는 전부)과 제외 조건(PoB 후위식) ──
  const exprOk = (expr, T) => !expr || expr === '*' || expr.split('|').some(alt => alt.split('+').every(t => (t[0] === '!' ? !T.has(t.slice(1)) : T.has(t))));
  const rpnOk = (L, T) => {
    const s = [];
    for (const x of L || []) {
      if (x === 'OR') { const b = s.pop(), a = s.pop(); s.push(!!(a || b)); }
      else if (x === 'AND') { const b = s.pop(), a = s.pop(); s.push(!!(a && b)); }
      else if (x === 'NOT') s.push(!s.pop());
      else s.push(T.has(x));
    }
    return s.some(Boolean);
  };
  // types: 스킬 유형 목록(게임 자료 G.st) + 메카닉 태그·키워드. 메카닉 자료에 스킬 유형 칸이 없어 게임 자료 유형을 같이 씀 (근거에 표시)
  // 스킬 자신의 유형: PoB 스킬 유형 + 태그 (키워드는 '쓸 수 있는 스킬' 같은 설명일 수 있어 뺌)
  const ownTypes = name => { const x = find(name); return [...new Set([...(x?.pob_gem?.skill_types || []), ...tags(name)])]; };
  const skillTypes = (name, gameTypes) => { const x = find(name); return new Set([...(gameTypes || []), ...(x?.pob_gem?.skill_types || []), ...tags(name), ...keywords(name)]); };
  // 제외 조건은 스킬 자신의 유형만, 붙는 조건은 스킬이 부르는 것(소환수, 토템, 발동 타격)의 유형까지 본다 (PoB와 같음)
  // 부여 스킬처럼 catalog에 유형 칸이 없으면 게임 자료 유형(gameTypes, subTypes)을 쓴다
  const canSupport = (skillName, supName, gameTypes, subTypes) => {
    const s = find(supName, 'support_gem');
    if (!s) return { ok: false, why: '메카닉 자료에 없는 보조젬', src: [] };
    const e = s.support_effects || {}, x = find(skillName), ty = x?.skill_types;
    const own = new Set(ty ? ty.own : gameTypes || ownTypes(skillName));
    const T = e.ignore_sub_types ? own : new Set([...own, ...((ty ? ty.sub : subTypes) || [])]);
    const at = ty ? [src('catalog', x.id, 'skill_types')] : [];
    if ((e.excludes || []).length && rpnOk(e.excludes, own)) return { ok: false, why: `제외 조건: ${e.excludes.join(' ')}`, src: [src('catalog', s.id, 'support_effects.excludes'), ...at] };
    const ok = exprOk(e.supports, T);
    return { ok, why: `붙는 조건 ${ok ? '맞음' : '안 맞음'}: ${e.supports}`, type: supportType(supName), src: [src('catalog', s.id, 'support_effects.supports'), ...at] };
  };
  // ── 4-1. 보조젬 조건 판정: 꽂을 수 있어도 필요한 조건(support_effects.uses)이 안 생기면 효과가 없다 ──
  // 조건을 만드는 쪽 (cowork/checkRule.md 빌드 조건 판단 순서): 스킬 → 같이 꽂은 보조젬 → 나머지 빌드(team: 다른 스킬·장비·전직·패시브)
  // 보조젬이 스스로 막는 조건(blocks)은 이 스킬이 만들지 못하므로 team에 있을 때만 된다
  const ELEM = { fire: ['ignite'], cold: ['chill', 'freeze'], lightning: ['shock'] }; // skill_effects.may_make와 같은 규칙: 그 속성으로 타격하면 걸 수 있음
  // 자체 규칙: 자료에 만드는 쪽이 따로 없는 조건. 모든 타격은 기절을 쌓고, 시체는 처치로 생기고, 연계·영광은 그 보조젬이 스스로 쌓는 법을 준다
  const SELF_COND = { hstun: T => T.has('Hit'), corpse: () => true, combo: () => true, glory: () => true, curse: T => T.has('AppliesCurse'), mark: T => T.has('Mark'),
    darkness: T => T.has('GrantsStealth') }; // 어둠은 모두가 쓰는 자원이고 은신·매복으로 얻고 쓴다 (용어 Darkness)
  // 설명(skill_effects)과 툴팁 옵션 줄("100% chance to Poison on Hit")을 함께 본다
  const skillConds = name => { const x = find(name), f = x?.skill_effects; return [...(f?.makes || []), ...(f?.may_make || []), ...(tipById.get(x?.id)?.m || []).flatMap(l => lineConds(l.en)), ...(SELF_COND.darkness(new Set(x?.skill_types?.own || [])) ? ['darkness'] : [])]; };
  // 그 속성으로 타격할 때 걸 수 있는 상태 이상
  const elemConds = el => Object.keys(ELEM).flatMap(k => (el?.[k] || 0) > 0 ? ELEM[k] : []);
  const typesOf = (name, gameTypes, subTypes) => { const ty = find(name)?.skill_types; return new Set(ty ? [...ty.own, ...ty.sub] : [...(gameTypes || ownTypes(name)), ...(subTypes || [])]); };
  // o: { el 속성별 피해 비율, team 나머지 빌드가 만드는 조건, picked 같이 꽂은 보조젬 이름, types·sub 게임 자료 유형 }
  const supportNeed = (skillName, supName, o = {}) => {
    const s = find(supName, 'support_gem');
    if (!s) return { ok: false, why: '메카닉 자료에 없는 보조젬', miss: [], src: [] };
    const e = s.support_effects || {}, T = typesOf(skillName, o.types, o.sub), at = [src('catalog', s.id, 'support_effects.uses')];
    if ((T.has('Triggered') || T.has('InbuiltTrigger')) && !typesOf(skillName, o.types).has('Hit') && /(Attack|cast) faster/i.test((tipById.get(s.id)?.d || []).map(x => x.en).join(' ')))
      return { ok: false, why: '발동 스킬은 사용 속도가 없음', miss: [], src: at, selfRule: 1 };
    const self = new Set(e.makes || []), need = (e.uses || []).filter(k => !self.has(k));
    if (!need.length) return { ok: true, why: '필요한 조건 없음', miss: [], src: at };
    const fx = (o.picked || []).map(n => find(n, 'support_gem')?.support_effects || {});
    const no = new Set([...(e.blocks || []), ...fx.flatMap(f => f.blocks || [])]);
    const own = new Set([...skillConds(skillName), ...fx.flatMap(f => f.makes || [])]);
    if (T.has('Hit')) for (const k in ELEM) if ((o.el?.[k] || 0) > 0 || T.has(k[0].toUpperCase() + k.slice(1))) for (const c of ELEM[k]) own.add(c);
    const has = k => (own.has(k) && !no.has(k)) || !!o.team?.has(k) || !!SELF_COND[k]?.(T);
    const miss = need.filter(k => !has(k));
    const ok = e.uses_all ? !miss.length : miss.length < need.length;
    return { ok, why: ok ? `필요한 조건 있음: ${need.filter(has).join(', ')}` : `필요한 조건 없음: ${miss.join(', ')}`, miss, src: at };
  };
  // 패시브·전직 노드와 장비 문구가 만드는 조건: 문구가 그 상태를 실제로 걸거나 얻게 해 주는지 본다
  // (condition_effects.enemy_states_made는 "중독 면역", "지속시간 증가", "최대 분노"처럼 이름만 나오는 문구까지 들어 있어 쓰지 않는다)
  const N = '\\(?[\\d.]+(?:[-–][\\d.]+\\))?', rx = t => new RegExp(t, 'i');
  const gets = w => rx(`\\b(?:gain|grants?|generate|recover)s? (?:(?:${N}|an?|up to ${N}|maximum|that many|additional|random) )+${w}|\\bregenerate ${N} ${w}`);
  const inflicts = w => rx(`(?<!increased |reduced |more |less )chance to (?:(?:also )?inflict |cause |apply |gain )?${w}|\\b(?:inflicts?|causes?|applies|apply) (?:an? |additional )?${w}(?! with| you| equal to .* on you)|\\b(?:always|can|to) ${w} |${w} (?:enemies |targets |them )?on hit|hits? (?:also )?${w}\\b`);
  const element = (el, st) => rx(`as extra (?:\\w+ or )?${el} damage|(?:converted|conversion) to ${el}|\\badds? \\S+ to \\S+ ${el} damage|contributes? to [^.]*${st}|(?<!increased |reduced |more |less )chance to ${st}|${st} (?:enemies )?on hit|always ${st}`);
  const SOURCE = {
    ignite: element('fire', '(?:flammability|ignite)'), freeze: element('cold', 'freeze'), chill: element('cold', 'chill'), shock: element('lightning', 'shock'),
    poison: inflicts('poison'), bleed: inflicts('bleed(?:ing)?'), blind: inflicts('blind'), maim: inflicts('maim'), pin: inflicts('pin'), daze: inflicts('daze'), hinder: inflicts('hinder'), electrocute: inflicts('electrocute'),
    wither: inflicts('wither(?:ed)?'), exposure: inflicts('(?:fire |cold |lightning |elemental )?exposure'), armbreak: rx(`\\bbreaks? (?:${N}%? |increased |armour equal|enemy |target )*armour|chance to [^.]*break armour`),
    rage: gets('rage'), endurance: gets('(?:endurance charges?|random charges?)'), frenzy: gets('(?:frenzy charges?|random charges?)'), power: gets('(?:power charges?|random charges?)'), darkness: gets('darkness'),
    leech: /\bleech(?:es)? \(?[\d.]+\S* of [^.]*damage as|damage leeched as|leeched as (?:life|mana)/i,
    archon: /\bgain (?:\w+ )?archon|grants skill: archon/i, echo: /chance to (?:be )?echo/i,
    jagged: /(?:create|creates) [^.]*jagged ground/i, parried: /\bparry\b.*(?:grants|allows)/i,
    inf_fire: gets('fire infusions?'), inf_cold: gets('cold infusions?'), inf_light: gets('lightning infusions?')
  };
  const AGAINST = { ignite: /against ignited/i, freeze: /against frozen/i, chill: /against chilled/i, shock: /against shocked/i };
  const LC = new Map();
  const lineConds = text => {
    let L = LC.get(text);
    if (L) return L;
    L = [];
    // 대괄호 용어([Freeze|Frozen])는 보이는 글자로 바꾼다. 소환수·아군이 하는 것과 내가 당하는 것은 뺀다
    for (const t of String(text || '').replace(/\[(?:[^\]|]*\|)?([^\]]*)\]/g, '$1').replace(/ instead of [^.\n]*/gi, '').split('\n')) {
      if (!t || /^(?:your )?(?:minions|companions|allies|totems?|enemies (?:have|deal|take)|skills (?:that have consumed|consuming))\b|\b(?:immune|cannot|can't|threshold|on you\b|to you\b|lose|taken as|while (?:poisoned|bleeding|ignited|shocked|frozen))|\bimmunity|hits against you|by minions|enemies in your presence gain|aggravate|if you would|when you gain|does not|consumes? (?:freeze|ignite|shock|chill|poison|bleeding)|increased armour|to below|when [^.]*breaks armour/i.test(t)) continue;
      // "동결된 적에게 추가 냉기 피해"처럼 그 상태가 이미 있어야 하는 문구는 만드는 것이 아니다
      for (const k in SOURCE) if (SOURCE[k].test(t) && !(AGAINST[k] && AGAINST[k].test(t))) L.push(k);
    }
    L = [...new Set(L)];
    LC.set(text, L);
    return L;
  };
  // 패시브·장비 문구가 요구하는 조건 묶음. 묶음은 모두 있어야 하고, 묶음 안은 하나만 있으면 된다 (기제 데이터 condition_effects.uses를 문구 단위로 읽는 쪽, 검사: passive-cond.test.js)
  const AIL = ['ignite', 'chill', 'freeze', 'shock', 'electrocute'], IMMO = ['freeze', 'pin', 'electrocute', 'hstun'], INF = ['inf_fire', 'inf_cold', 'inf_light'];
  const hurt = (adj, verb, noun) => new RegExp(`\\b(?:against|per|killing|kill|killed|to|of|hitting|enemies|targets?|knock back) (?:an? |each |other )?(?:enemies )?${adj}\\b|${adj} (?:enem|target)|enem(?:y|ies) (?:are |you(?:'ve)? |recently )?(?:${adj}|${verb})\\b|you(?:'ve| have) (?:recently )?${adj}\\b|(?:${noun})s? (?:magnitude|duration|effect|chance|debuff)|(?:magnitude|duration|effect) of (?:\\w+, )?(?:${noun})s?\\b|(?:${noun})s? you (?:inflict|cause)|chance to (?:${verb})\\b(?=$)|(?:${noun}) buildup`, 'i');
  const NEEDS = [ // 적에게 걸린 상태
    [hurt('blinded', 'blind', 'blind'), ['blind']], [hurt('maimed', 'maim', 'maim'), ['maim']], [hurt('hindered', 'hinder', 'hinder'), ['hinder']],
    [hurt('pinned', 'pin', 'pin'), ['pin']], [hurt('dazed', 'daze', 'daze'), ['daze']], [hurt('electrocuted', 'electrocute', 'electrocut(?:e|ion)'), ['electrocute']],
    [hurt('poisoned', 'poison', 'poison'), ['poison']], [hurt('bleeding', 'bleed', 'bleeding'), ['bleed']],
    [hurt('ignited', 'ignite', 'ignite|flammability'), ['ignite']], [hurt('burning', 'burn', 'burning'), ['ignite']], [hurt('frozen', 'freeze', 'freeze'), ['freeze']], [hurt('chilled', 'chill', 'chill'), ['chill']], [hurt('shocked', 'shock', 'shock'), ['shock']],
    [hurt('withered', 'wither', 'withered'), ['wither']], [/exposure (?:effect|you inflict)|(?:with|by) exposure/i, ['exposure']], [/fully broken armour|fully armour break|armour break (?:duration|effect)/i, ['armbreak']],
    [/impales? (?:magnitude|you have|on (?:them|target)|inflicted)|per impale/i, ['impale']],
    [/\bcursed\b|you curse|\bcurses?\b/i, ['curse']], [/\bmark(?:ed|s)?\b(?! of)/i, ['mark']],
    [/heavy stunned (?:enem|target)|against (?:heavy )?stunned/i, ['hstun']],
    [/immobilised|immobilisation buildup/i, IMMO], [/(?:affected by|with|each type of|by an?) (?:an? )?elemental ailments?\b/i, AIL], [/(?:affected by|with) (?:an? )?ailments?\b/i, [...AIL, 'poison', 'bleed']],
  ], OWN = [ // 내가 가지거나 쓰는 것
    [/\b(?:maximum|every|per|each|all|inherent|spent|no) (?:\d+ |five )?rage\b|\brage (?:effect|spent|loss)|while you have [^.]*rage/i, ['rage']],
    [/endurance, frenzy and power charge/i, ['endurance', 'frenzy', 'power']],
    [/maximum (?:number of )?(?:endurance)|(?:consumed?|when you gain|would gain|for each|per) (?:an? )?endurance charge|endurance charges? duration/i, ['endurance']],
    [/maximum (?:number of )?(?:frenzy)|(?:consumed?|spent|when you gain|would gain|for each|per) (?:an? )?frenzy charge|frenzy charges? duration/i, ['frenzy']],
    [/maximum (?:number of )?(?:power)|(?:consumed?|gained|when you gain|would gain|for each|per) (?:an? )?power charge|(?<!frenzy and )power charges? duration/i, ['power']],
    [/(?:consumed?|collecting) an elemental infusion|elemental infusions? duration|number of elemental infusions|not remove elemental infusions/i, INF],
    [/maximum fire infusion/i, ['inf_fire']], [/maximum cold infusion/i, ['inf_cold']], [/maximum lightning infusion/i, ['inf_light']],
    [/shapeshift/i, ['shapeshift']], [/while you have a(?:n active)? totem|nearest totem|(?:summon(?:ed)?|place[sd]?) a totem|\btotems? (?:placement|limit|duration)|^totems? |totem (?:damage|life|stun)/i, ['totem']],
    [/^companions? |companion (?:is )?in your presence|your companion/i, ['companion']], [/^minions? |minions? (?:in your presence|damage|life|attack)/i, ['minion']],
    [/affected by (?:a )?herald|^herald|heralds? (?:skills?|damage)/i, ['herald']], [/^banner|banners? (?:also|have|you)|\bbanner (?:aura|duration|skills)/i, ['banner']], [/^offering|offerings? (?:have|life|duration)/i, ['offering']],
    [/warcr(?:y|ies|ied)|\bempowered\b/i, ['warcry']], [/parried/i, ['parried']], [/stealth|ambush|darkness/i, ['darkness']], [/jagged ground/i, ['jagged']],
    [/(?:life|mana|amount) leeched(?! as)|while leeching|^leech (?:life|mana) |^leech recovers|^(?:life|mana) leech |leeching life from/i, ['leech']],
    [/^archon|archon (?:buffs?|recovery)/i, ['archon']], [/invocat(?:ed|ion) (?:skills|spells)/i, ['invocation']], [/^echoed|spell echoed/i, ['echo']], [/consuming heat/i, ['heat']],
    // 강력 기절을 당하거나 플라스크를 다 쓴 상태는 일부러 만들지 않으므로, 그때만 붙는 피해는 아무 빌드도 못 채우는 조건으로 둔다 (자체 규칙)
    [/(?:damage|attack speed|cast speed|critical \w+(?: \w+)?) if you(?:'ve| have) been (?:heavy )?stunned recently/i, ['self_stun']], [/while you have no life flask uses left/i, ['no_flask']],
    // 볼트와 재장전: 석궁 탄약 스킬만 쓴다 (유탄은 볼트를 쓰지 않는다)
    [/\bbolts?\b|expend ammunition|\breload/i, ['bolt']],
    [/\bcombo\b/i, ['combo']], [/requires? glory|glory (?:generation|gain)/i, ['glory']]
  ];
  const ONME = /\b(?:on you|you take|taken|to you|you are|immune|immunity|(?<!culling strike )threshold|against you|unaffected)\b|^(?:you )?cannot be |^remove |reflected back/i;
  const SELFA = /\bwhile (?:you are )?(?:ignited|chilled|shocked|frozen|bleeding|poisoned|blinded|maimed)\b|while on (?:chilled|ignited|shocked) ground/i;
  const LN = new Map();
  const lineNeeds = text => {
    let L = LN.get(text);
    if (L) return L;
    L = [];
    const plain = String(text || '').replace(/\[(?:[^\]|]*\|)?([^\]]*)\]/g, '$1');
    for (let t of plain.split('\n')) {
      // "중독되지 않은 적"처럼 아니어야 하는 조건은 요구가 아니다
      t = t.replace(/(?:enemies|targets) that are not \w+/gi, 'enemies').replace(/\bunwithered enemies are withered\b.*/i, '');
      if (!t) continue;
      if (SELFA.test(t)) { if (/damage|speed|critical/i.test(t)) L.push(['self_ailment']); continue; }
      const made = lineConds(t), use = ONME.test(t) ? OWN : [...NEEDS, ...OWN];
      // 여러 상태를 나열한 문구(점화, 감전, 냉각 지속시간)는 하나만 있어도 쓸모가 있다
      const q = use.filter(z => z[0].test(t)).map(z => z[1]), st = q.filter(z => z.length === 1 && AIL.includes(z[0]));
      if (st.length > 1 && /\b(?:and|or)\b/i.test(t)) L.push(st.flat(), ...q.filter(z => !st.includes(z)));
      else L.push(...q.filter(z => !(made.length && z.every(k => made.includes(k)))));
    }
    LN.set(text, L);
    return L;
  };
  const nodeConds = id => [...new Set((nodeByNum.get(Number(id))?.stats || []).flatMap(lineConds))];

  // 같은 유형 중복 막기: 이미 고른 보조젬 유형과 겹치면 false
  const typeClash = (picked, supName) => {
    const t = supportType(supName)?.en;
    return !!t && picked.some(p => supportType(p)?.en === t);
  };

  // ── 5. 메타 젬 규칙: 툴팁 옵션 줄에서 읽는다 (예: 종자 소환 "Can only use Melee Attacks, Warcries and Marks") ──
  const TERM_EN = new Map(raw.terms.map(t => [low(t.canonical_name?.en), t.canonical_name?.en]));
  const sing = w => { const l = low(w); return TERM_EN.get(l) || TERM_EN.get(l.replace(/ies$/, 'y')) || TERM_EN.get(l.replace(/es$/, '')) || TERM_EN.get(l.replace(/s$/, '')) || null; };
  const metaRule = name => {
    const x = find(name);
    if (!x || !isMeta(name)) return null;
    const t = tipById.get(x.id) || { m: [], d: [] };
    const out = { name: x.name, only: [], weapon: null, noGearSkills: false, morePerSkill: null, levelOffset: null, lines: [], src: [] };
    for (const row of t.m) {
      const parts = row.en.split(/(?=Can only use|Cannot use)/);
      for (const p of parts) {
        const a = /^Can only use (.+?) Martial Weapons?$/i.exec(p.trim());
        const b = /^Can only use (.+)$/i.exec(p.trim());
        if (a) { out.weapon = { text: p.trim(), nonTalisman: /Non-Talisman/i.test(a[1]), melee: /Melee/i.test(a[1]) }; out.src.push(row.src); }
        else if (b) {
          for (const ph of b[1].split(/,\s*|\s+and\s+/)) { const need = ph.split(/\s+/).map(sing).filter(Boolean); if (need.length) out.only.push({ text: ph, need }); }
          out.src.push(row.src);
        } else if (/^Cannot use Skills granted by Equipment/i.test(p.trim())) { out.noGearSkills = true; out.src.push(row.src); }
      }
      const m = /deals (\d+)% more Damage for each different Skill .* past (\d+) seconds/i.exec(row.en);
      if (m) { out.morePerSkill = { pct: +m[1], sec: +m[2] }; out.src.push(row.src); }
      const lv = /is one level lower than you/i.test(row.en);
      if (lv) { out.levelOffset = -1; out.src.push(row.src); }
      out.lines.push(row.en);
    }
    return out;
  };
  // 메타 젬에 꽂을 수 있는 스킬인지
  const canSocketMeta = (metaName, skillName, gameTypes) => {
    const r = metaRule(metaName);
    if (!r) return { ok: false, why: '메타 젬이 아님', src: [] };
    if (r.noGearSkills && (grantedBy.get(low(skillName)) || []).some(z => z.type === 'item')) return { ok: false, why: '장비가 부여하는 스킬은 못 씀', src: r.src };
    if (!r.only.length) return { ok: true, why: '제한 없음', src: r.src };
    const T = skillTypes(skillName, gameTypes);
    const hit = r.only.find(o => o.need.every(n => T.has(n)));
    return { ok: !!hit, why: hit ? `허용: ${hit.text}` : `허용 종류(${r.only.map(o => o.text).join(', ')})에 없음`, src: r.src };
  };

  // ── 6. 부여 스킬 목록: 노드·장비가 주는 스킬, 태그와 근거 포함 ──
  const granted = () => [...grantedBy.entries()].map(([k, from]) => {
    const x = find(k);
    return { name: x?.name?.en || from[0]?.skill || k, name_ko: x?.name?.ko || '', id: x?.id || null, kind: x?.kind || null, tags: x ? (tagsById.get(x.id) || []).map(t => t.en) : [], from };
  });
  const grantSources = name => grantedBy.get(low(name)) || [];
  const nodeGrants = nodeId => grantsOf.get(nodeId) || [];

  // ── 7. 패시브·장비·조건 ──
  const node = key => (typeof key === 'number' || /^\d+$/.test(key) ? nodeByNum.get(Number(key)) : (nodeByName.get(low(key)) || [])[0]) || null;
  const item = key => equipById.get(key) || raw.equipmentSources.find(e => low(e.name?.en) === low(key) || low(e.name?.ko) === low(key)) || null;
  const itemEffects = id => raw.gearEffects.filter(g => g.source_item_id === id);
  const condition = key => raw.conditions.find(c => c.id === key || c.condition === key || low(c.name) === low(key)) || null;

  // ── 8. 맵·몬스터·환경 (시뮬레이션 기준: cowork/checkRule.md) ──
  // 빌드 화면처럼 monster 묶음 없이 시작했으면 빈 값을 주지 않고 멈춘다
  const envOf = () => {
    const no = MECH_PARTS.monster.filter(k => !raw[k]);
    if (no.length) throw new Error(`몬스터·맵 자료(mechanics-data-monster.js)를 읽지 않았어요: ${no.join(', ')}`);
    return {
      worldAreas: raw.worldAreas, waystoneMods: raw.waystoneMods, atlasPassives: raw.atlasPassives, monsterRules: raw.monsterRules,
      monsterDetails: raw.monsterDetails, monsterModPool: raw.monsterModPool, monsterBases: raw.monsterBases, monsterLevels: raw.monsterLevels,
      pinnacleBosses: raw.pinnacleBosses, shrines: raw.playerSources.filter(p => /shrine/i.test(p.kind || p.source_kind || p.group || p.id || ''))
    };
  };

  // ── 9. 빈칸 목록: 연결이 끊긴 곳 (채워야 할 자료) ──
  const gaps = () => {
    const out = [];
    for (const x of raw.catalog) {
      const pg = x.pob_gem;
      const noTag = !tagsFullOf(x).length;
      if (x.kind === 'support_gem' && noTag) out.push(pg?.game_has_no_tags ? { type: '게임에 태그가 없는 보조젬(원본 그대로)', level: 'info', id: x.id, name: x.name, src: pg.source_refs } : { type: '태그 없는 보조젬', id: x.id, name: x.name });
      if (x.kind === 'active_skill_gem' && noTag) out.push(pg?.game_has_no_tags ? { type: '게임에 태그가 없는 스킬젬(원본 그대로)', level: 'info', id: x.id, name: x.name, src: pg.source_refs } : { type: '태그 없는 스킬젬', id: x.id, name: x.name });
      if (x.kind === 'support_gem' && supportType(x.name.en)?.selfRule) out.push({ type: '유형 칸이 없는 보조젬(젬 이름을 유형으로 봄, 자체 규칙)', level: 'self_rule', id: x.id, name: x.name });
      if (pg?.kind === 'not_in_pob_source') out.push({ type: 'PoB 원본에 없는 항목(게임 자료에만 있음)', id: x.id, name: x.name, note: pg.note });
      if (x.kind === 'ascendancy_or_passive_skill' && !(grantedBy.get(low(x.name?.en)) || []).length && !raw.grantedSkills.some(g => low(g.skill_name?.en) === low(x.name?.en) && (g.source_node_ids || []).length)) out.push({ type: '부여 출처를 찾지 못한 전직 부여 스킬', id: x.id, name: x.name });
    }
    for (const x of raw.catalog.filter(x => tagsFullOf(x).some(t => t.en === 'Meta')))
      out.push({ type: '메타 젬 칸 수는 고정 자료가 없음(젬마다 다름)', level: 'info', id: x.id, name: x.name });
    return out;
  };

  const stats = () => Object.fromEntries(Object.keys(FILE).map(k => [k, Array.isArray(raw[k]) ? raw[k].length : 0]));
  return {
    raw, FILE, src, find, entry, tags, tagsFull, tip, keywords, isMeta, isCompanion, isLineage, supportType, supportAttr,
    exprOk, rpnOk, skillTypes, ownTypes, canSupport, supportNeed, skillConds, nodeConds, lineConds, lineNeeds, elemConds, typeClash, metaRule, canSocketMeta, granted, grantSources, nodeGrants,
    node, item, itemEffects, condition, gaps, stats, byId, tipById, tagsById, nodeByNum,
    get env() { return envOf(); }
  };
}
makeMech.PARTS = MECH_PARTS;
if (typeof module !== 'undefined') module.exports = makeMech;
