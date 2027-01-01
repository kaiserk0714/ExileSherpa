// PoB 코드 → 빌드. 코드 안의 글자는 모두 자료로만 다루고 실행하지 않는다
const IMPE = m => Object.assign(new Error(m), { user: 1 });
async function pobText(code) {
  let s = code.trim();
  if (s[0] === '<') return s;
  if (/^https?:\/\//i.test(s))
    throw IMPE('링크는 읽을 수 없어요. PoB에서 Import/Export Build → Generate → Copy로 복사한 코드를 붙여 넣으세요.');
  s = s.replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/').replace(/=+$/, '');
  if (s.length < 40 || /[^A-Za-z0-9+/]/.test(s)) throw IMPE('PoB 코드가 아니에요. 코드 전체를 복사했는지 확인하세요.');
  try {
    const b = atob(s + '='.repeat((4 - (s.length % 4)) % 4)),
      u = Uint8Array.from(b, c => c.charCodeAt(0)),
      rd = new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate')).getReader(),
      out = [];
    let n = 0;
    for (;;) {
      const { done, value } = await rd.read();
      if (done) break;
      n += value.length;
      if (n > 2e7) throw 0;
      out.push(value);
    }
    return await new Blob(out).text();
  } catch (e) {
    throw IMPE('코드가 중간에 잘렸거나 손상됐어요. 다시 복사해서 붙여 넣으세요.');
  }
}
const CATT = {
  Flesh: ['life'],
  Neural: ['mana'],
  Carapace: ['defences', 'armour', 'evasion', 'energy_shield'],
  "Uul-Netol's": ['physical'],
  "Xoph's": ['fire'],
  "Tul's": ['cold'],
  "Esh's": ['lightning'],
  "Chayula's": ['chaos'],
  Reaver: ['attack'],
  Sibilant: ['caster'],
  Skittering: ['speed'],
  Adaptive: ['attribute'],
  Necrotic: ['minion']
};
function makeImport(D, E, KO) {
  const N = E.N,
    R2 = /[+-]?(?:\(-?[\d.]+-+[\d.]+\)|\d+(?:\.\d+)?)/g,
    last = s =>
      String(s || '')
        .split('/')
        .pop(),
    GI = new Map(),
    PI = new Map();
  for (const g of D.G) {
    if (g.ut) continue; // 화면에서 직접 넣는 유틸 부여 스킬은 PoB 불러오기에 쓰지 않는다
    GI.set(last(g.id), g);
    for (const i of g.ids || []) GI.set(last(i), g);
    GI.set('n:' + g.n.toLowerCase(), g);
  }
  for (const p of D.P) {
    PI.set(last(p.id), p);
    PI.set('n:' + p.n.toLowerCase(), p);
  }
  const ALN = new Map([...N.values()].filter(n => n.t === 1 || n.t === 2).map(n => [n.n.toLowerCase(), n.k])),
    ko = l => {
      {
        const m = l.match(/^Allocates (.+)$/i);
        if (m)
          return /^zarokh's gift$/i.test(m[1])
            ? "추가 주얼 칸 1개 (Zarokh's Gift)"
            : ALN.has(m[1].toLowerCase())
              ? `${ALN.get(m[1].toLowerCase())} 할당`
              : 0;
      }
      let v = l.match(R2) || [],
        t = KO.T[l.replace(R2, '#').replace(/\s+/g, ' ').trim().toLowerCase()];
      if (!t) return 0;
      if (/\{\d\}/.test(t))
        return t.replace(/(\+?)\{(\d)\}/g, (m, p, d) => {
          const q = (v[d - 1] || '').replace(/^\+/, '');
          return q[0] === '-' ? q : p + q;
        });
      let i = 0;
      if (v.length === 1 && v[0][0] === '+' && /레벨 #$/.test(t)) t = t.replace('#', '+#');
      return t.replace(/\+?#/g, m => {
        const q = v[i++];
        return q === undefined ? m : q[0] === '-' ? q : m[0] === '+' ? '+' + q.replace(/^\+/, '') : q.replace(/^\+/, '');
      });
    };
  const rng = (l, x) =>
    l
      .replace(/\((-?[\d.]+)-(-?[\d.]+)\)/g, (m, a, b) => {
        const d = Math.max((a.split('.')[1] || '').length, (b.split('.')[1] || '').length),
          v = +a + x * (+b - +a);
        return String(+v.toFixed(d));
      })
      .replace(/\+-/g, '-')
      .replace(/--/g, '');
  const bnames = Object.keys(KO.B).sort((a, b) => b.length - a.length);
  function item(raw, at) {
    const L = raw
        .split('\n')
        .map(z => z.trim())
        .filter(Boolean),
      i0 = L.findIndex(z => /^Rarity:/i.test(z));
    if (i0 < 0) return null;
    const rar = L[i0].split(':')[1].trim().toUpperCase();
    let name = L[i0 + 1] || '',
      base = '',
      i = i0 + 2;
    if (/^(RARE|UNIQUE|RELIC)$/.test(rar)) {
      base = L[i0 + 2] || '';
      i++;
    } else {
      base = name;
    }
    const find = b => (KO.B[b] ? b : bnames.find(n => b.includes(n)) || b);
    const rfn =
      /^(Runeforged|Runemastered|Runefather's) /.exec(base) || (/^(Runeforged|Runemastered|Runefather's) /.test(name) && base === name)
        ? base
        : '';
    if (rfn) base = base.replace(/^(Runeforged|Runemastered|Runefather's) /, '');
    base = find(base);
    if (!KO.B[base]) base = find(name);
    const sel = new Set(),
      nums = k => (at(k) ? [String(at(k))] : []);
    let ver = '',
      bv = '',
      qual = 0,
      nv = 0,
      nr = 0,
      nb = 0;
    const body = [],
      rl = [],
      rn = [];
    let imp = -1,
      spv = 0,
      sk = 0,
      b0 = 0,
      ilv = 0,
      cor = 0,
      cat = '',
      cq = 20;
    for (; i < L.length; i++) {
      const z = L[i],
        m = z.match(/^([A-Z][A-Za-z ]*?): ?(.*)$/);
      if (m && imp < 0 && z[0] !== '{') {
        const k = m[1];
        if (k === 'Implicits') {
          imp = +m[2];
          b0 = body.length;
          continue;
        }
        if (k === 'Item Level') ilv = parseInt(m[2]) || 0;
        if (k === 'Variant') nv++;
        else if (k === 'Version') nr++;
        else if (k === 'Base Variant') nb++;
        else if (/^Selected (Alt )?Variant/.test(k)) sel.add(m[2]);
        else if (k === 'Selected Version') ver = m[2];
        else if (k === 'Selected Base Variant') bv = m[2];
        else if (k === 'Rune') {
          if (m[2] && m[2] !== 'None') rn.push(m[2]);
        } else if (k === 'Catalyst') cat = m[2].trim();
        else if (k === 'CatalystQuality') cq = parseInt(m[2]) || 0;
        else if (k === 'Sockets') sk = m[2].split(/\s+/).filter(Boolean).length;
        else if (k === 'Spirit') spv = parseInt(m[2]) || 0;
        else if (k === 'Quality') qual = parseInt(m[2].replace('+', '')) || 0;
        if (!/^Grants Skill/.test(z)) continue;
      }
      body.push(z);
    }
    for (const k of ['variant', 'variantAlt', 'variantAlt2', 'variantAlt3', 'variantAlt4', 'variantAlt5']) nums(k).forEach(v => sel.add(v));
    if (!sel.size && nv) sel.add(String(nv));
    if (!ver && nr) ver = String(nr);
    if (!bv && nb) bv = '1';
    let lines = [],
      inf = [];
    for (let [bi, z] of body.entries()) {
      const z0 = z;
      if (/^Twice Corrupted$/i.test(z)) cor = 2;
      else if (/^Corrupted$/i.test(z)) cor = cor || 1;
      let ok = 1,
        x = 0.5,
        rt = 0,
        g = '',
        f = '',
        tg = '';
      for (;;) {
        const m = z.match(/^\{([a-zA-Z]+)(?::([^}]*))?\}/);
        if (!m) break;
        const ids = (m[2] || '').split(',');
        if (
          (m[1] === 'variant' && sel.size && !ids.some(v => sel.has(v))) ||
          (m[1] === 'version' && ver && !ids.includes(ver)) ||
          (m[1] === 'base' && bv && !ids.includes(bv)) ||
          m[1] === 'disabled'
        )
          ok = 0;
        if (m[1] === 'range') x = +ids[0] || 0;
        if (m[1] === 'rune') rt = 1;
        if (m[1] === 'prefix') g = 'P';
        if (m[1] === 'suffix') g = 'S';
        if (m[1] === 'enchant') f = 'e';
        if (m[1] === 'tags') tg = m[2] || '';
        z = z.slice(m[0].length);
      }
      if (
        !ok ||
        !/[a-z]/i.test(z) ||
        /^(Corrupted|Twice Corrupted|Mirrored|Sanctified|Split|Unidentified|Unique ID.*|Note:.*|Requires Level \d+.*)$/i.test(z)
      )
        continue;
      lines.push(rng(z, x));
      inf.push({
        tg,
        cs: cat && CATT[cat] && tg.split(',').some(q => CATT[cat].includes(q)) ? 1 + cq / 100 : 0,
        raw: [z0],
        src: z,
        g: rt ? 'R' : g || (bi < b0 + imp ? (f ? 'C' : 'I') : '')
      });
      if (rt) rl.push(rng(z, x));
    }
    // 두세 줄로 나뉜 옵션은 하나로 잇는다
    const has = z => KO.T[z.replace(R2, '#').replace(/\s+/g, ' ').trim().toLowerCase()];
    lines = lines.reduce((a, z) => a.concat(z), []);
    for (let i = 0; i < lines.length; i++)
      for (let k = 4; k > 1; k--) {
        if (i + k > lines.length) continue;
        const j = lines.slice(i, i + k).join(' ');
        if (has(j)) {
          lines.splice(i, k, j);
          const q = inf.slice(i, i + k);
          inf.splice(i, k, {
            tg: q
              .map(z => z.tg)
              .filter(Boolean)
              .join(),
            cs: q[0].cs,
            raw: q.flatMap(z => z.raw),
            src: q.map(z => z.src).join(' '),
            g: q[0].g
          });
          break;
        }
      }
    const bond = lines.filter(z => /^Bonded: /i.test(z)).map(z => z.slice(8));
    inf = inf.filter((z, i) => !/^Bonded: /i.test(lines[i]));
    lines = lines.filter(z => !/^Bonded: /i.test(z));
    inf.forEach((z, i) => {
      z.i = i;
    }); // 주얼의 '접두·접미 효과 증가'를 그쪽 옵션 수치에 곱한다
    for (const [w, g] of [
      ['Prefixes', 'P'],
      ['Suffixes', 'S']
    ]) {
      const m = lines.map(l => l.match(new RegExp(`^([\\d.]+)% increased Effect of ${w}$`))).find(Boolean);
      if (m)
        inf.forEach((z, i) => {
          if (z.g === g && !/ Effect of (Prefixes|Suffixes)$|fix Modifier allowed$|^Upgrades Radius/.test(lines[i]))
            z.cs = +((z.cs || 1) + m[1] / 100).toFixed(4);
        });
    }
    const uq = /^(UNIQUE|RELIC)$/.test(rar),
      u = uq ? D.U.find(q => q.n === name && q.b === base) || D.U.find(q => q.n === name) : null,
      B = KO.B[base] || [0, '|', 0];
    return {
      rar,
      name,
      base,
      bk: B[0],
      key: B[1],
      ty: B[1].split('|')[0],
      su: B[1].split('|')[1] || '',
      lv: B[2],
      qual,
      spv: spv || (/^Sceptre/.test(B[1]) ? sceptreSpirit(lines) : 0),
      u,
      uq,
      lines,
      inf,
      bond,
      rl,
      rn,
      sk,
      ilv,
      cor,
      cat: cat && CATT[cat] ? [cat, cq] : null,
      rfn,
      raw
    };
  }
  function parse(text) {
    const X = new DOMParser().parseFromString(text, 'text/xml');
    if (X.querySelector('parsererror')) throw IMPE('코드 내용을 읽지 못했어요. 다시 복사해서 붙여 넣으세요.');
    const root = X.documentElement;
    if (root.tagName === 'PathOfBuilding') throw IMPE('POE1 빌드예요. POE2용 PoB에서 만든 코드만 불러올 수 있어요.');
    if (root.tagName !== 'PathOfBuilding2') throw IMPE('PoB 빌드 코드가 아니에요.');
    const kid = (e, t) => (e ? [...e.children].filter(c => c.tagName === t) : []),
      one = t => kid(root, t)[0],
      A = (e, k) => e?.getAttribute(k) ?? '',
      B = one('Build');
    if (!B) throw IMPE('빌드 정보가 없는 코드예요.');
    const W = { gems: new Set(), nodes: 0, items: new Set() },
      cls = D.C.findIndex(c => c.n === A(B, 'className'));
    if (cls < 0) throw IMPE(`직업(${A(B, 'className') || '없음'})을 알 수 없어요.`);
    const T = one('Tree'),
      specs = kid(T, 'Spec'),
      sp = specs[(+A(T, 'activeSpec') || 1) - 1] || specs[0];
    if (!sp) throw IMPE('패시브 정보가 없는 코드예요.');
    const as_ = D.C[cls].as_,
      an = as_.find(a => a[0] === A(B, 'ascendClassName')) || as_.find(a => a[1] === A(sp, 'ascendancyInternalId')),
      asc = (an || as_[0])[0],
      ids = s => (String(s).match(/\d+/g) || []).map(Number),
      all = ids(A(sp, 'nodes')),
      w2 = new Set(ids(A(kid(sp, 'WeaponSet2')[0], 'nodes'))),
      w1 = new Set(ids(A(kid(sp, 'WeaponSet1')[0], 'nodes'))),
      w3 = new Set(ids(A(kid(sp, 'WeaponSet3')[0], 'nodes')));
    const M = {
        cls,
        asc,
        noAsc: !an,
        lv: Math.max(1, Math.min(100, +A(B, 'level') || 90)),
        nodes: [],
        B: [],
        A: [],
        C: [],
        w: [w1, w2, w3],
        st: {},
        pw: 1,
        an: [],
        at: {},
        pick: {},
        W,
        q: []
      },
      AM = E.AN[asc];
    for (const i of all) {
      const n = N.get(i);
      if (n) {
        if (n.t === 5) continue;
        // 세트 2와 3이 같은 노드를 쓸 수 있다
        const c3 = w3.has(i) && !w1.has(i);
        if (c3) M.C.push(i);
        if (w2.has(i)) M.B.push(i);
        else if (!c3) {
          M.nodes.push(i);
          if (w1.has(i)) M.A.push(i);
        }
      } else if (AM.has(i)) {
        if (an && AM.get(i).t !== 5) M.an.push(i);
        // 마스터 앳 암즈 무기 숙련: 고른 무기 세트(PoB WeaponSet1~3)
        if (AM.get(i).e.wm) (M.wa ||= {})[i] = w1.has(i) ? 1 : w2.has(i) ? 2 : w3.has(i) ? 3 : 0;
      } else if (KO.Q[i]) M.q.push(i);
      else W.nodes++;
    }
    const ov = kid(sp, 'Overrides')[0];
    for (const e of kid(ov, 'AttributeOverride'))
      ['strNodes', 'dexNodes', 'intNodes'].forEach((k, q) => ids(A(e, k)).forEach(i => (M.at[i] = q)));
    for (const e of kid(ov, 'VariantOverride')) M.pick[+A(e, 'nodeId')] = +A(e, 'effectId');
    M.ql = M.q.flatMap(i => [...KO.Q[i][0], ...(KO.Q[i][1][M.pick[i]] || [])]);
    for (const e of kid(B, 'PlayerStat')) M.st[A(e, 'stat')] = +A(e, 'value');
    {
      const C = one('Config'),
        cs = kid(C, 'ConfigSet'),
        c1 = cs.find(e => A(e, 'id') === A(C, 'activeConfigSet')) || cs[0] || C;
      M.cfg = {};
      M.cfx = C ? new XMLSerializer().serializeToString(C) : '';
      for (const e of kid(c1, 'Input'))
        M.cfg[A(e, 'name')] = A(e, 'number') !== '' ? +A(e, 'number') : A(e, 'boolean') ? A(e, 'boolean') === 'true' : A(e, 'string');
    }
    // 저항 페널티는 조건이 아니라 지역 진행도라서 따로 둔다
    if (typeof M.cfg.resistancePenalty === 'number') M.pen = M.cfg.resistancePenalty;
    delete M.cfg.resistancePenalty;
    M.pk = +A(B, 'esScale') > 0 ? { k: +A(B, 'esScale'), c: +A(B, 'esCond') ? 1 : 0, q: +A(B, 'esQ') || 0 } : null;
    // 장비
    const I = one('Items'),
      its = new Map();
    for (const e of kid(I, 'Item')) {
      const q = item(
        [...e.childNodes]
          .filter(c => c.nodeType === 3 || c.nodeType === 4)
          .map(c => c.data)
          .join(''),
        k => e.getAttribute(k)
      );
      if (q) its.set(A(e, 'id'), q);
    }
    const sets = kid(I, 'ItemSet'),
      is = sets.find(e => A(e, 'id') === A(I, 'activeItemSet')) || sets[0] || I;
    M.pw = +A(I, 'weaponSet') || (A(I, 'useSecondWeaponSet') === 'true' ? 2 : 1);
    M.slots = {};
    M.off = [];
    for (const e of kid(is, 'Slot')) {
      const q = its.get(A(e, 'itemId'));
      if (A(e, 'active') === 'false') M.off.push(A(e, 'name'));
      // 어쌔신 동전 칸: Prospero's Coin 1 → Coin 1
      if (q) M.slots[A(e, 'name').replace(/^Prospero's /, '')] = q;
    }
    // 장비에 박은 주얼(보석 박힘): Weapon 1 Jewel Socket 1 → 그 장비에 딸려 간다
    for (const k of Object.keys(M.slots)) {
      const m = k.match(/^(.+) Jewel Socket \d+$/);
      if (!m) continue;
      if (M.slots[m[1]]) {
        const q = M.slots[k];
        M.slots[m[1]] = { ...M.slots[m[1]], wj: { ...q, tr: q.lines.map(l => [l, ko(l) || l]) } };
      }
      delete M.slots[k];
    }
    // 몸에 새긴 룬(마셜 아티스트)
    M.tt = {};
    for (const e of kid(is, 'RuneSlot')) if (A(e, 'runeName') && A(e, 'runeName') !== 'None') M.tt[A(e, 'slotName')] = A(e, 'runeName');
    M.jew = [];
    for (const e of kid(kid(sp, 'Sockets')[0], 'Socket')) {
      const q = its.get(A(e, 'itemId'));
      const nd = +A(e, 'nodeId'),
        sin = !N.has(nd);
      if (q && (sin || all.includes(nd))) M.jew.push({ ...q, node: nd, ...(sin ? { sin: 1 } : {}) });
    } // sin: 트리에 없는 추가 주얼 칸(목걸이 부여, 목소리 주얼)
    // 젬
    const K = one('Skills'),
      ss = kid(K, 'SkillSet'),
      se = ss.find(e => A(e, 'id') === A(K, 'activeSkillSet')) || ss[0] || K,
      gr = kid(se, 'Skill').map((e, i) => {
        const G = {
          i,
          on: A(e, 'enabled') !== 'false',
          src: A(e, 'source'),
          sl: A(e, 'slot') || '',
          full: A(e, 'includeInFullDPS') === 'true',
          main: (+A(e, 'mainActiveSkill') || 1) - 1,
          s1: A(e, 'set1') !== 'false',
          s2: A(e, 'set2') !== 'false',
          s3: A(e, 'set3') !== 'false',
          act: [],
          sup: []
        };
        for (const q of kid(e, 'Gem')) {
          if (A(q, 'enabled') === 'false') continue;
          const n = A(q, 'nameSpec'),
            id = last(A(q, 'gemId')),
            cb = id === 'SkillGemSummonBeast' && D.TB?.B.find(b => 'Metadata/Monsters/' + b[7] === A(q, 'skillMinion')),
            g = cb
              ? ((M.tb = {
                  m: `${cb[0]}|${cb[2]}`,
                  x: A(q, 'beastMods')
                    .split('|')
                    .filter(k => D.TB.M.some(m => m[0] === k))
                    .slice(0, 4)
                }),
                GI.get('n:tame beast'))
              : GI.get(id) || GI.get('n:' + n.toLowerCase()),
            s = !g && (PI.get(id) || PI.get('n:' + n.toLowerCase()));
          // 기본 공격은 PoB에서 주력으로 골랐을 때만 스킬로 본다
          if (g && g.gr && g.gr.d && i !== (+A(B, 'mainSocketGroup') || 1) - 1) continue;
          if (g && g.gr && D.GS[n]) G.gr = { n, lv: +A(q, 'level') || 0 };
          if (g) G.act.push({ g, lv: (+A(q, 'level') || 0) + (+A(q, 'corruptLevel') || 0), q: +A(q, 'quality') || 0, cn: Math.max(1, +A(q, 'count') || 1) });
          else if (s) G.sup.push(s);
          else if (D.GS[n]) G.gr = { n, lv: +A(q, 'level') || 0 };
          else if (n && !G.src && !E.gsk(n)) W.gems.add(n);
          if (!g && !s && !G.nm && !G.act.length) {
            G.nm = n;
            G.lv = +A(q, 'level') || 0;
          }
        }
        return G;
      });
    M.gs = {};
    // 반려수 메타 젬(종자 소환 등) 묶음: 안에 꽂힌 스킬은 캐릭터가 아니라 반려수가 쓴다
    // 메타·반려수 여부는 메카닉 자료 태그로 가린다 (E.M = makeMech, cowork/rule.md)
    M.comp = null;
    for (const G of gr) {
      if (!G.on) continue;
      const meta = [G.nm, ...G.act.map(a => a.g.n)].filter(Boolean).find(n => E.M.isMeta(n) && E.M.isCompanion(n));
      if (!meta) continue;
      G.comp = meta;
      const inner = G.act.filter(a => a.g.n !== meta);
      M.comp = {
        meta,
        skills: inner.map(a => ({ n: a.g.n, lv: a.lv, q: a.q })),
        sups: G.sup.map(s => s.n),
        main: (G.act[G.main] && G.act[G.main].g.n !== meta && G.act[G.main].g.n) || inner[0]?.g.n || '',
        group: G.i,
        rule: E.M.metaRule(meta),
        src: E.M.grantSources(meta)
      };
    }
    // 전직·장비가 주는 스킬. 젬 자료에 없어서 이름과 보조 젬만 보여 준다
    // 같은 스킬 묶음이 여러 개면(예: 방패 들기 20레벨+보조 젬 5개, 1레벨 빈 묶음) 보조 젬이 많고 레벨이 높은 쪽 하나만 남긴다
    const xs0 = gr
      .filter(G => G.on && G.nm && G.src !== 'Default Attack' && !W.gems.has(G.nm))
      .map(G => ({ n: G.nm, sup: G.sup.map(s => s.n), in: G.act.map(a => a.g.n), lv: G.lv, src: /^Item/.test(G.src) ? 'i' : /^Tree/.test(G.src) ? 'a' : '', at: (G.src || '').replace(/^(Item:\d+|Tree):/, ''), sl: G.sl }));
    M.xs = [];
    for (const x of xs0) {
      const o = M.xs.find(z => z.n === x.n);
      if (!o) M.xs.push(x);
      else if (x.sup.length > o.sup.length || (x.sup.length === o.sup.length && (x.lv || 0) > (o.lv || 0))) M.xs[M.xs.indexOf(o)] = x;
    }
    for (const G of gr) if (G.on && G.gr) M.gs[G.gr.n] = { lv: G.gr.lv, sup: G.sup };
    const live = gr.filter(g => g.on && g.act.length);
    M.act = new Map();
    for (const G of live)
      for (const a of G.act) {
        const v = (G.s1 ? 1 : 0) | (G.s2 ? 2 : 0) || 3,
          o = M.act.get(a.g.n);
        if (!o || G.sup.length > o.sup.length) M.act.set(a.g.n, { g: a.g, lv: a.lv, q: a.q, cn: a.cn, sup: G.sup, set: v | (o ? o.set : 0), s3: G.s3 || !!o?.s3, o3: !G.s1 && !G.s2 && G.s3, G });
        else {
          o.set |= v;
          o.s3 ||= G.s3;
        }
      }
    const hurts = g => g.c.m || g.c.p.some(p => p.bm || Object.keys(p.d).some(t => p.d[t][0].length) || Object.keys(p.dot).length),
      // 방패·변신 공격: 추천 주력 목록에는 없지만 피해를 주는 캐릭터 공격
      atk2 = g => g && !(g.sp > 0) && g.st.includes('Attack') && g.st.includes('Hit') && !g.st.some(t => ['Warcry', 'Mark', 'AppliesCurse', 'Banner'].includes(t)) && hurts(g);
    const ok = g =>
        g && E.isMain(g) && hurts(g),
      mg = gr[(+A(B, 'mainSocketGroup') || 1) - 1],
      cand = [
        mg?.act[mg.main]?.g,
        ...(mg?.act || []).map(a => a.g),
        ...live.filter(g => g.full).flatMap(g => g.act.map(a => a.g)),
        ...[...live].sort((a, b) => b.sup.length - a.sup.length).flatMap(g => g.act.map(a => a.g))
      ],
      c0 = cand.filter(ok),
      // 반려수가 쓰는 스킬은 캐릭터 주력으로 쓰지 않는다. 캐릭터에게 보통 주력이 없으면 방패·변신 공격에서 고르고,
      // 그것도 없을 때만 반려수 스킬을 주력으로 둔다(M.mainComp로 표시)
      compSet = new Set(gr.filter(G => G.comp).flatMap(G => G.act.map(a => a.g))),
      own = L => L.filter(g => !compSet.has(g)),
      c = [own(c0), compSet.size ? own(cand.filter(atk2)) : [], c0].find(L => L.length) || [];
    if (!c.length) throw IMPE('피해를 주는 주력 스킬을 찾지 못했어요. PoB에서 주력 스킬을 넣고 다시 복사하세요.');
    M.main = c[0].n;
    M.mainComp = compSet.has(c[0]) ? M.comp?.meta || '' : '';
    if (M.comp) M.comp.main = c0.find(g => compSet.has(g))?.n || M.comp.main;
    M.mains = new Set(c.map(g => g.n));
    M.sure = !!(mg && mg.act.some(a => a.g === c[0] && (a.g.gr || !mg.src)));
    M.pm = mg && mg.nm && !mg.act.length && mg.src !== 'Default Attack' ? mg.nm : ''; // PoB에서 고른 주력이 전직·장비 스킬일 때
    M.g3 = [...M.act.values()].find(a => a.o3 && !a.g.sp)?.g.n || [...M.act.values()].find(a => a.s3 && !(a.set & 1) && !a.g.sp && !a.G.src)?.g.n || '';
    const two = [...M.act.values()].find(a => a.set === 2 && !a.g.sp && a.g !== c[0]);
    M.two = !!(M.B.length || M.slots['Weapon 1 Swap'] || M.slots['Weapon 2 Swap'] || two);
    M.s2 = !!two || M.B.length > 0;
    if (two) M.g2 = two.g.n;
    else {
      const T2 = [...M.act.values()].filter(a => a.set & 2 && !a.g.sp && !a.G.src),
        wc = M.B.filter(i => N.get(i).s.some(z => /warcr/i.test(D.S[z][0]))).length;
      M.g2 =
        (
          (wc >= 2 && T2.find(a => a.g.st.includes('Warcry'))) ||
          T2.find(a => a.g.n === M.main) ||
          T2.find(a => a.g.st.includes('Warcry')) ||
          T2[0]
        )?.g.n || '';
    }
    for (const q of [...Object.values(M.slots)]) if (q.uq && !q.u) W.items.add(q.name);
    return M;
  }
  const ON = { Shield: q => (q.su === 'Evasion' ? '버클러' : '방패'), Focus: () => '집중구', Quiver: () => '화살통' };
  const SLN = {
    'Weapon 1': ['무기', '무기'],
    Helmet: ['투구', '투구'],
    'Body Armour': ['갑옷', '갑옷'],
    Gloves: ['장갑', '장갑'],
    Boots: ['장화', '장화'],
    Amulet: ['목걸이', '목걸이'],
    'Ring 1': ['반지 1', '반지'],
    'Ring 2': ['반지 2', '반지'],
    'Ring 3': ['반지 3', '반지'],
    'Coin 1': ['동전 1', '동전'],
    'Coin 2': ['동전 2', '동전'],
    Belt: ['허리띠', '허리띠']
  };
  const hand = (q, w) => {
    const o = q[w ? 'Weapon 2 Swap' : 'Weapon 2'];
    return { sh: !!o && o.ty === 'Shield', du: !!o && !/Shield|Focus|Quiver/.test(o.ty) };
  };
  function slot(q, id, s0, P) {
    const nm = id === 'Weapon 2' ? (ON[q.ty] ? [ON[q.ty](q), '보조'] : ['보조 무기', '무기']) : SLN[id],
      s = s0 || { id, name: nm[0], sl: nm[1], use: [], uni: [], mods: [], base: null, key: q.key },
      U = [...s.uni];
    if (q.u && !U.some(z => z.u === q.u))
      U.unshift({ u: q.u, tier: 3, pct: E.pctOf(s.use, q.u.n), n: P.U.e ? P.U.e.n : 0, sc: 0, F: E.effects(q.u), hit: [], bad: 0 });
    const tr = q.lines.map(l => [l, ko(l) || l]),
      mine = !q.u;
    return {
      ...s,
      name: nm[0],
      sl: nm[1],
      key: q.key,
      uni: U,
      base: mine || !s.base ? [q.base, q.bk || q.base, q.lv] : s.base,
      mods: mine || !s.mods.length ? tr : s.m0 || s.mods,
      m0: undefined,
      rec: s.base && s.mods.length ? { base: s.base, mods: s.m0 || s.mods } : null,
      im: { ...q, tr }
    };
  }
  const bfs = (L, start, get) => {
    const S = new Set(L),
      o = [],
      seen = new Set([start]),
      q = [start];
    while (q.length)
      for (const v of get(q.shift()).a)
        if (S.has(v) && !seen.has(v)) {
          seen.add(v);
          o.push(v);
          q.push(v);
        }
    return [...o, ...L.filter(i => !seen.has(i))];
  };
  function apply(r, M, ed) {
    const R0 = { F: r.F, U: r.U, S: r.S, A: r.A.order };
    const P = r.P,
      me = M.act.get(P.g.n),
      pc = (o, s) => {
        const z = [...r.U.main, ...r.U.alt, ...r.U.lin].find(z => z.s === s);
        return { s, v: 0, pct: z ? z.pct : 0 };
      };
    r.IM = M;
    P.ci = M.nodes.some(i => N.get(i).n === 'Chaos Inoculation');
    r.gl = me && me.lv > 1 ? me.lv : 0;
    const ab = P.g.r.indexOf(Math.max(...P.g.r)),
      order = bfs(M.nodes, r.T.start, i => N.get(i));
    r.at = { ...M.at };
    r.cnt = [0, 0, 0];
    for (const i of [...order, ...M.B])
      if (N.get(i).t === 3) {
        if (r.at[i] === undefined) r.at[i] = ab;
        if (!M.B.includes(i)) r.cnt[r.at[i]]++;
      }
    r.T = { ...r.T, order, pts: Math.max(order.length, r.T.pts) };
    const AM = E.AN[M.asc],
      st = [...AM.values()].find(n => n.t === 5),
      p0 = r.A.pick;
    r.A = {
      ...r.A,
      order: bfs(M.an, st.id, i => AM.get(i)),
      pt: M.an.filter(i => !AM.get(i).e.f).length,
      pick: id => {
        const n = AM.get(id);
        if (!n || !n.e.o) return null;
        const i = n.e.o.findIndex(o => o[2] === M.pick[id]);
        return i >= 0 ? i : p0(id);
      }
    };
    const sup = a => ({
      sup: a.sup.filter(s => !s.L).map(s => ({ s, pct: 0 })),
      lin: a.sup.filter(s => s.L).map(s => ({ s, pct: 0 })),
      inner: [],
      im: 1,
      sn: 1
    });
    if (me) {
      const all = [...r.U.main, ...r.U.alt],
        F = new Set(me.sup.map(s => s.f || s.n));
      r.U = {
        main: me.sup.map(s => pc(r, s)),
        alt: all.filter(z => !F.has(z.s.f || z.s.n)).slice(0, 4),
        lin: r.U.lin.filter(z => !me.sup.includes(z.s))
      };
    }
    const kF = new Map([...r.F, ...r.S.use, ...r.S.add].map(z => [z.g.n, z])),
      oth = [...M.act.values()].filter(a => a.g !== P.g);
    r.F = oth.filter(a => !(a.g.sp > 0)).map(a => ({ ...(kF.get(a.g.n) || { k: '' }), g: a.g, glv: a.lv > 1 ? a.lv : 0, ...sup(a) }));
    if (r.S.main && me) r.S.main = { g: P.g, n: me.cn, c: P.g.sp * me.cn };
    const use = oth.filter(a => a.g.sp > 0).map(a => ({ ...(kF.get(a.g.n) || { k: '' }), g: a.g, c: a.g.sp, cn: a.cn, ...sup(a) })),
      spent = use.reduce((a, z) => a + z.c, 0) + (r.S.main ? r.S.main.c : 0),
      un = new Set(use.map(z => z.g.n)),
      rest = [...r.S.use, ...r.S.add].filter(z => !un.has(z.g.n) && !z.main);
    let need = Math.max(0, spent - r.S.budget);
    if (M.q.length)
      r.S.budget = M.ql.reduce((a, l) => {
        const m = l.match(/^\+(\d+) to Spirit/);
        return a + (m ? +m[1] : 0);
      }, 0);
    r.S = { ...r.S, use, spent, left: Math.max(0, r.S.budget - spent), add: rest.map(z => ({ ...z, need: (need += z.c) })) };
    // 메타 젬(신성 모독, 치명타 시 시전 등)에 꽂힌 스킬 젬은 그 젬에 딸린 것으로 표시한다. px: 전직이나 장비가 주는 스킬에 꽂힌 것
    for (const z of [...r.F, ...r.S.use]) {
      const G = M.act.get(z.g.n)?.G;
      if (!G) continue;
      const p = G.act.find(a => a.g.st.includes('Meta'));
      if (p && p.g !== z.g) z.par = p.g.n;
      else if (!p && G.src && G.nm) {
        z.par = G.nm;
        z.px = 1;
      }
    }
    {
      const G = me && me.G,
        p = G && G.act.find(a => a.g.st.includes('Meta'));
      r.mpar = p && p.g !== P.g ? p.g.n : '';
    }
    const old = r.E,
      out = [];
    for (const id of ['Weapon 1', 'Weapon 2', 'Helmet', 'Body Armour', 'Gloves', 'Boots', 'Amulet', 'Ring 1', 'Ring 2', 'Belt', 'Ring 3', 'Coin 1', 'Coin 2']) {
      const q = M.slots[id],
        s = old.find(z => z.id === id);
      if (q) out.push(slot(q, id, s && (id !== 'Weapon 2' || !ON[q.ty] || ON[q.ty](q) === s.name) ? s : null, P));
      else if (s && !/^Weapon/.test(id))
        out.push({
          ...s,
          base: ['', '', 0],
          mods: [],
          m0: undefined,
          rec: { base: s.base, mods: s.m0 || s.mods },
          im: { rar: 'NONE', lines: [], tr: [], u: null, ty: '', qual: 0 }
        });
    }
    out.swap = old.swap;
    r.E = out;
    r.J = M.jew.map(q => ({ ...q, tr: q.lines.map(l => [l, ko(l) || l]) }));
    r.R0 = R0;
    // 점검에서 고친 내용
    r.skN = Math.max(ed.sk || r.U.main.length, ed.gx && !ed.sk ? ed.gx.length : 0);
    if (ed.gx) {
      const all = [...R0.U.main, ...R0.U.alt, ...R0.U.lin];
      r.U.main = ed.gx
        .map(n => D.P.find(s => s.n === n))
        .filter(Boolean)
        .map(s => ({ s, v: 0, pct: (all.find(z => z.s === s) || {}).pct || 0 }));
      const F = new Set(r.U.main.map(z => z.s.f || z.s.n));
      r.U.alt = [...R0.U.main, ...R0.U.alt].filter(z => !F.has(z.s.f || z.s.n)).slice(0, 4);
    }
    for (const n of ed.sx || []) {
      const z = r.S.add.find(z => z.g.n === n);
      if (z) {
        r.S.add = r.S.add.filter(q => q !== z);
        r.S.use.push(z);
        r.S.spent += z.c;
      }
    }
    if (ed.sx) {
      r.S.left = Math.max(0, r.S.budget - r.S.spent);
      let nd = Math.max(0, r.S.spent - r.S.budget);
      r.S.add = r.S.add.map(z => ({ ...z, need: (nd += z.c) }));
    }
    if (ed.rr) {
      const sw = r.E.swap;
      r.E = r.E.map(s => (ed.rr[s.id] && s.rec ? { ...s, base: s.rec.base, mods: s.rec.mods, im0: s.im, im: undefined } : s));
      r.E.swap = sw;
    }
    if (ed.nx) {
      const S = new Set(ed.nx);
      r.T.order = ed.nx.filter(i => N.has(i));
      for (const i of r.T.order) if (N.get(i).t === 3 && r.at[i] === undefined) r.at[i] = ab;
      r.cnt = [0, 0, 0];
      for (const i of r.T.order) if (N.get(i).t === 3) r.cnt[r.at[i]]++;
      const free = r.T.order.filter(i => N.get(i).t === 4 && !r.J.some(q => q.node === i));
      r.J = r.J.map(q => (S.has(q.node) ? q : free.length ? { ...q, node: free.shift(), mv: 1 } : null)).filter(Boolean);
    }
    return r;
  }
  return { parse, apply, slot, hand, ko, item };
}
