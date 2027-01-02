// 내보내기: PoB 코드(XML→deflate→base64), 게임 빌드 플래너(.build JSON)
const xe = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
if (typeof RIMP === 'undefined') globalThis.RIMP = {};
// ws3: 무기 세트 3, tt: 몸에 새긴 룬 { 칸 이름: 룬 이름 }
function pobXML(D, r, E, nodes, uni, ws, ws3, tt) {
  const B = ws ? ws.B : [],
    C3 = ws3 ? ws3.B : r.IM ? r.IM.C : [],
    at = ws ? ws.at : r.at,
    sets = g => {
      if (!ws && !ws3) return '';
      const v = ws ? ws.set(g) : 3,
        w = ws3 ? ws3.set(g) : 0;
      return ` set1="${!!(v & 1) && w !== 2}" set2="${!!(v & 2) && !(w === 2 && v === 3)}"${ws3 ? ` set3="${!!(w & 2)}"` : ''}`;
    },
    s2 = z => (ws && z.g === ws.c.g ? ws.r2.U.main : ws3 && z.g === ws3.c.g ? ws3.r2.U.main : full(z)),
    iT = (w, n) => (w && !(w.emp && w.IT.every(z => z.v === '=')) ? w.IT.map(z => ({ ...z.s, id: z.s.id + n, u2: z.u })) : []);
  const c = D.C[r.o.cls],
    aName = r.o.asc,
    aId = c.as_.find(a => a[0] === aName)[1],
    lv = r.o.lv,
    ai = c.as_.findIndex(a => a[0] === aName) + 1;
  const glv = Math.min(20, [1, 3, 6, 10, 14, 18, 22, 26, 31, 36, 41, 46, 52, 58, 64, 66, 72, 78, 84, 90].filter(x => x <= lv).length);
  const im = g => r.IM && r.IM.act.get(g.n),
    qv = g => (r.gqb ? r.gqb(g) : im(g)?.q),
    full = z => (z.im ? [...z.sup, ...(z.lin || [])] : z.sup),
    cnt = g => (g === r.P.g && r.S.main ? r.S.main.n : im(g)?.cn || 1),
    // 기본 공격은 든 무기에 따라 PoB의 스킬이 다르다(한손, 양손, 쌍수, 방패)
    da = g => {
      const k = r.P.k.dual ? /(Mace|Sword|Dagger)\1/ : /2$/.test(r.P.weapon) ? /2H/ : r.P.k.shield ? /Shield/ : null,
        i = k && g.eid ? g.eid.findIndex(e => k.test(e)) : -1;
      return i < 0 ? [g.id, g.e] : [g.ids[i], g.eid[i]];
    },
    gem = (g, l, q) =>
      `<Gem nameSpec="${xe(g.n)}" gemId="${xe(da(g)[0])}" variantId="${xe(g.v)}" skillId="${xe(da(g)[1])}" level="${l}" quality="${q !== undefined ? q : l > 1 ? 20 : 0}" enabled="true" enableGlobal1="true" enableGlobal2="true" count="${g.sp > 0 ? cnt(g) : 1}"/>`,
    tbg = z =>
      `<Skill enabled="true"${sets(z.g)} includeInFullDPS="false" groupCount="1" label="" mainActiveSkill="1" mainActiveSkillCalcs="1"><Gem nameSpec="Companion: ${xe(z.tb.n)}" gemId="Metadata/Items/Gems/SkillGemSummonBeast" variantId="SummonBeast" skillId="SummonBeastPlayer" skillMinion="${xe(z.tb.id)}" skillMinionCalcs="${xe(z.tb.id)}" level="${im(z.g)?.lv || glv}" quality="0" enabled="true" enableGlobal1="true" enableGlobal2="true" count="1" beastMods="${xe(z.tb.x.map(m => m[0]).join('|'))}"/>${full(
        z
      )
        .map(s => gem(s.s, 1))
        .join('')}</Skill>`,
    tb = r.S.use.find(z => z.tb);
  const kd = z => (z && z.g.st.includes('Meta') ? z.inner || [] : []).map(q => gem(q.g, im(q.g)?.lv || glv, qv(q.g))).join(''),
    grp = (g, sup, cnt = 1, k = '') =>
      `<Skill enabled="true"${sets(g)} includeInFullDPS="${g === r.P.g}" groupCount="${cnt}" label="" mainActiveSkill="1" mainActiveSkillCalcs="1">${gem(g, im(g)?.lv || glv, qv(g))}${k}${sup.map(s => gem(s.s, 1)).join('')}</Skill>`;
  let id = 0;
  const items = [],
    slots = [],
    nb = !r.IM && noBody(D, r.E, uni || {});
  for (const s of [
    ...r.E,
    ...iT(ws, ' Swap'),
    ...iT(ws3, ' Set 3')
  ]) {
    const b = s.base;
    let raw;
    if ((nb && s.id === 'Body Armour') || s.id === 'Tattoo') continue;
    const u = s.u2 !== undefined ? s.u2 : (uni && uni[s.id]) || null,
      im0 = imOf(s, u),
      im = im0 && im0.raw ? im0 : null;
    if (s.im && !im && !u && !s.im.raw) continue;
    if (im) raw = im.raw.trim();
    else if (u) {
      raw = 'Rarity: UNIQUE\n' + (/^Weapon /.test(s.id) && !/Quiver/.test(u.ty) ? u.raw.replace(/^(.*\n.*\n)/, '$1Quality: 20\n') : u.raw);
      // 마법사의 피: 계산에 쓴 유산을 PoB의 선택 값으로 적는다
      const lg = (u.m || []).map(i => D.S[i][0]).filter(l => /^Legacy of /.test(l)),
        V = [...raw.matchAll(/^Variant: (.+)$/gm)].map(m => m[1]);
      let k = 0;
      if (lg.length) raw = raw.replace(/^(Selected (?:Alt )?Variant[^:]*): \d+$/gm, (m, key) => (V.includes(lg[k]) ? `${key}: ${V.indexOf(lg[k++]) + 1}` : m));
    }
    else if (b)
      raw =
        `Rarity: RARE\n${s.id} Target\n${b[0]}\nItem Level: 82\nQuality: ${/반지|목걸이|허리띠|화살통/.test(s.name) ? 0 : 20}\nImplicits: ${[baseImp(D, b[0]).length, ...baseImp(D, b[0])].join('\n')}\n` +
        s.mods.map(m => m[0]).join('\n');
    else continue;
    {
      const f = rfOf(s, u);
      if (f && !f.own) {
        const b1 = u ? u.b : im ? im.base : b[0],
          bare = l => l.replace(/^(\{[^}]*\})*/, '').trim(),
          key = l => bare(l).replace(/\(?-?[\d.]+(?:-[\d.]+\))?/g, '#'),
          G = f.g.map(key);
        let hit = 0,
          L = raw.split('\n').map(l => (!hit && l.trim() === b1 ? ((hit = 1), f.n) : l)),
          h = L.findIndex(z => /^Implicits:/.test(z)),
          n = h < 0 ? 0 : +L[h].match(/\d+/)[0];
        if (h < 0 && f.x.length) {
          let k = L.indexOf(f.n);
          L.forEach((z, i) => {
            if (/^[A-Z][A-Za-z ]*: /.test(z) && !/^Grants Skill/.test(z)) k = i;
          });
          L.splice(k + 1, 0, 'Implicits: 0');
          h = k + 1;
        }
        if (h >= 0) {
          const I = L.slice(h + 1, h + 1 + n),
            K = I.filter(l => !G.includes(key(l)));
          L.splice(h, n + 1, `Implicits: ${K.length + f.x.length}`, ...K, ...f.x);
        }
        raw = L.join('\n');
      }
    }
    const R0 = rnOf0(s, im0),
      R1 = R0 === s.rn ? s.rnn : s.rnxn;
    if (R0 && R1) {
      let L = raw.split('\n'),
        h = L.findIndex(z => /^Implicits:/.test(z));
      if (h < 0) {
        let k = 2;
        L.forEach((z, i) => {
          if (/^[A-Z][A-Za-z ]*: /.test(z) && !/^Grants Skill/.test(z)) k = i;
        });
        L.splice(k + 1, 0, 'Implicits: 0');
        raw = L.join('\n');
      }
      L = L.filter((z, i) => !/^Rune:/.test(z) && !/^\{[^ ]*\{rune\}/.test(z));
      h = L.findIndex(z => /^Implicits:/.test(z));
      if (h >= 0) {
        const n0 = +(raw.match(/^Implicits: ?(\d+)/m) || [0, 0])[1],
          cut = raw.split('\n').filter(z => /^\{[^ ]*\{rune\}/.test(z)).length;
        L[h] = `Implicits: ${n0 - cut + R0.length}`;
        L.splice(h + 1, 0, ...R0.map(z => '{enchant}{rune}' + z));
        {
          const k = L.findIndex(z => /^Sockets:/.test(z)),
            n = Math.max(R1.length, k >= 0 ? L[k].split(' ').length - 1 : 0);
          if (k >= 0) L[k] = 'Sockets: ' + Array(n).fill('S').join(' ');
          L.splice(h, 0, ...(R1.length && k < 0 ? ['Sockets: ' + Array(n).fill('S').join(' ')] : []), ...R1.map(z => 'Rune: ' + z));
        }
        raw = L.join('\n');
      }
    }
    id++;
    items.push(`<Item id="${id}">\n${xe(raw)}\n</Item>`);
    slots.push(`<Slot name="${xe(s.id.replace(/^Coin/, "Prospero's Coin"))}" itemId="${id}"/>`);
    if (im && im.wj) {
      id++;
      items.push(`<Item id="${id}">\n${xe(im.wj.raw.trim())}\n</Item>`);
      slots.push(`<Slot name="${s.id} Jewel Socket 1" itemId="${id}"/>`);
    }
  }
  const CH = r.ch || {};
  for (const k in CH)
    if (CH[k]) {
      id++;
      items.push(`<Item id="${id}">\n${xe(CH[k])}\n</Item>`);
      slots.push(`<Slot name="${k}" itemId="${id}" active="true"/>`);
    }
  if (r.IM)
    for (const k of Object.keys(r.IM.slots).filter(
      k => (ws3 ? /^(Charm|Flask|Ring 3|Arm|Leg)/ : / Set 3$|^(Charm|Flask|Ring 3|Arm|Leg)/).test(k) && CH[k] === undefined && !r.E.some(s => s.id === k)
    )) {
      const q = r.IM.slots[k];
      if (q && q.raw) {
        id++;
        items.push(`<Item id="${id}">\n${xe(q.raw.trim())}\n</Item>`);
        slots.push(`<Slot name="${k}" itemId="${id}"/>`);
      }
    }
  for (const k in tt || {}) slots.push(`<RuneSlot runeName="${xe(tt[k])}" slotName="${xe(k)}"/>`);
  const soc = (r.J || [])
    .filter(q => q.node !== -9)
    .map(q => {
      id++;
      items.push(`<Item id="${id}">\n${xe(q.raw.trim())}\n</Item>`);
      return `<Socket nodeId="${q.node}" itemId="${id}"/>`;
    })
    .join('');
  const attr = [[], [], []];
  for (const n of [...nodes, ...B, ...C3]) if (at[n] !== undefined) attr[at[n]].push(n);
  const wm = E.wmOf(r);
  const wsN = (n, L) => {
    const Q = [...L, ...wm.slice(n - 1, n).filter(Boolean), ...(r.IM ? r.A.order.filter(i => !wm.includes(i) && r.IM.w[n - 1].has(i)) : [])];
    return Q.length ? `<WeaponSet${n} nodes="${Q.join(',')}"/>` : '';
  };
  const vo = r.A.order
    .map(i => {
      const p = r.A.pick(i);
      return p === null ? '' : `<VariantOverride nodeId="${i}" effectId="${E.AN[aName].get(i).e.o[p][2]}"/>`;
    })
    .join('');
  // 세트 2·3의 대표 스킬을 앞에 둬서 다시 불러와도 같은 스킬로 읽힌다
  const rk = z => (z.g === ws?.c.g ? 2 : z.g === ws3?.c.g ? 1 : 0),
    sF = [...r.F].sort((a, b) => rk(b) - rk(a));
  const pen = !r.IM && lv < 65 ? -10 * [15, 32, 45, 54, 60, 65].filter(v => lv > v).length : null,
    // 전투 대상(r.foe): 안 적으면 PoB는 피나클 보스(저항 50%)로 보아 DPS가 낮게 나온다. 15티어 맵 보스는 PoB의 일반 보스와 저항이 같다(30%)
    foe = r.foe && !r.foe.pob ? { none: 'None', boss: 'Boss', pinnacle: 'Pinnacle' }[r.foe.tier] : '',
    fo = foe
      ? `<Input name="enemyIsBoss" string="${foe}"/>${foe === 'Pinnacle' ? ['Fire', 'Cold', 'Lightning', 'Chaos'].map((n, i) => `<Input name="enemy${n}Resist" number="${r.foe.r[i]}"/>`).join('') : ''}`
      : '',
    cf = `${fo}${pen === null ? '' : `<Input name="resistancePenalty" number="${pen}"/>`}${tb && r.bl ? `<CustomModifierBlock title="Companion: ${xe(tb.tb.n)}" enabled="true">${xe(r.bl.join('\n'))}</CustomModifierBlock>` : ''}`;
  return `<?xml version="1.0" encoding="UTF-8"?>\n<PathOfBuilding2>\n<Build level="${lv}" targetVersion="0_1" className="${c.n}" ascendClassName="${xe(aName)}" mainSocketGroup="1" viewMode="TREE" characterLevelAutoMode="false"${r.pk && r.pk.g === r.P.g.n ? ` esScale="${r.pk.k.toFixed(6)}" esCond="${r.pk.c}" esQ="1"` : ''}${tb ? `><BeastCompanion id="${xe(tb.tb.id)}"/></Build>` : '/>'}\n<Skills activeSkillSet="1" defaultGemQuality="0"><SkillSet id="1" title="Main">${grp(r.P.g, r.U.main)}${r.S.use.map(z => (z.tb ? tbg(z) : grp(z.g, full(z), 1, kd(z)))).join('')}${sF.filter(
    z => !z.par || z.px
  )
    .map(z => grp(z.g, s2(z), 1, kd(z)))
    .join(
      ''
    )}${ws && ws.c.g !== r.P.g && !r.F.some(z => z.g === ws.c.g) ? grp(ws.c.g, ws.r2.U.main) : ''}${ws3 && ws3.c.g !== r.P.g && ws3.c.g !== ws?.c.g && !r.F.some(z => z.g === ws3.c.g) ? grp(ws3.c.g, ws3.r2.U.main) : ''}</SkillSet></Skills>\n<Items activeItemSet="1"${r.IM && r.IM.pw > 1 ? ` weaponSet="${r.IM.pw}"` : ''}>${items.join('\n')}<ItemSet id="1" title="Main">${slots.join('')}</ItemSet></Items>\n<Tree activeSpec="1"><Spec title="${xe(aName)} ${xe(r.P.g.n)}" treeVersion="1_0" classInternalId="${c.iid}" ascendancyInternalId="${aId}" ascendClassId="${ai}" secondaryAscendClassId="0" nodes="${[...new Set([...nodes, ...B, ...C3, ...(r.IM ? r.IM.q : []), ...r.A.order])].join(',')}"><Overrides>${vo}${
    r.IM
      ? r.IM.q
          .filter(i => r.IM.pick[i])
          .map(i => `<VariantOverride nodeId="${i}" effectId="${r.IM.pick[i]}"/>`)
          .join('')
      : ''
  }<AttributeOverride strNodes="${attr[0].join(',')}" dexNodes="${attr[1].join(',')}" intNodes="${attr[2].join(',')}"/></Overrides>${soc ? `<Sockets>${soc}</Sockets>` : ''}${wsN(1, B.length ? ws.A : C3.length && ws3 ? ws3.A : [])}${wsN(2, B)}${wsN(3, C3)}</Spec></Tree>${r.IM && r.IM.cfx ? '\n' + r.IM.cfx : cf ? `\n<Config activeConfigSet="1"><ConfigSet id="1" title="Default">${cf}</ConfigSet></Config>` : ''}\n<Notes>${xe('Generated by POE2 Build Generator')}</Notes>\n</PathOfBuilding2>`;
}
async function pobCode(xml) {
  const buf = new Uint8Array(await new Response(new Blob([xml]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer());
  let s = '';
  for (let i = 0; i < buf.length; i += 8192) s += String.fromCharCode(...buf.subarray(i, i + 8192));
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_');
}
function gameBuild(D, r, E, nodes, title, uni, ws) {
  const B = ws ? ws.B : [],
    wA = new Set(B.length ? ws.A : []),
    wB = new Set(B),
    at = ws ? ws.at : r.at,
    SN = ['', '무기 세트 1', '무기 세트 2', '무기 세트 1, 2'];
  const INV = {
    'Weapon 1': 'Weapon1',
    'Weapon 2': 'Offhand1',
    Helmet: 'Helm1',
    Amulet: 'Amulet1',
    'Ring 1': 'Ring1',
    'Ring 2': 'Ring2',
    Gloves: 'Gloves1',
    Boots: 'Boots1',
    Belt: 'Belt1',
    'Body Armour': 'BodyArmour1'
  };
  const aN = ['Strength', 'Dexterity', 'Intelligence'],
    m = E.AN[r.o.asc],
    sk = (g, sup) => {
      const o = { id: g.id };
      if (ws && !g.sp) o.additional_text = SN[ws.set(g)];
      if (sup.length) o.support_skills = sup.map(s => s.s.id);
      return o;
    },
    nb = s => s.replace(/[{}<>]/g, '');
  return {
    name: title,
    ascendancy: D.C[r.o.cls].as_.find(a => a[0] === r.o.asc)[1],
    description: '점수 기반 자동 생성 빌드',
    passives: [
      ...[...nodes, ...B].map(i => {
        const o = { id: E.N.get(i).i, weapon_set: wA.has(i) ? 1 : wB.has(i) ? 2 : 0 };
        if (at[i] !== undefined) o.additional_text = 'Allocate ' + aN[at[i]];
        return o;
      }),
      ...r.A.order.map(i => {
        const o = { id: m.get(i).i, weapon_set: 0 },
          p = r.A.pick(i);
        if (p !== null) o.additional_text = m.get(i).e.o[p][0];
        return o;
      })
    ],
    skills: [
      sk(r.P.g, r.U.main),
      ...r.S.use.map(z => sk(z.g, z.sup)),
      ...r.F.map(z => sk(z.g, ws && z.g === ws.c.g ? ws.r2.U.main : z.sup)),
      ...(ws && ws.c.g !== r.P.g && !r.F.some(z => z.g === ws.c.g) ? [sk(ws.c.g, ws.r2.U.main)] : [])
    ],
    inventory_slots: [
      ...r.E.map(s => [s, INV[s.id], uni && uni[s.id]]),
      ...(ws ? ws.IT.map(z => [z.s, z.s.id === 'Weapon 1' ? 'Weapon2' : 'Offhand2', z.u]) : [])
    ].map(([s, id, u]) => ({
      inventory_id: id,
      slot_x: 0,
      additional_text: nb([u ? '★ ' + (u.k || u.n) : s.base ? s.base[1] : s.name, ...(u ? [] : s.mods.map(x => x[1]))].join('\n'))
    }))
  };
}
function zipOne(name, text) {
  // 무압축 zip
  const te = new TextEncoder(),
    n = te.encode(name),
    d = te.encode(text);
  let c = ~0;
  for (const b of d) {
    c ^= b;
    for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1;
  }
  c = ~c >>> 0;
  const u = (v, l) => Array.from({ length: l }, (_, i) => (v >>> (8 * i)) & 255),
    h = [
      ...u(20, 2),
      ...u(0x800, 2),
      ...u(0, 2),
      ...u(0, 2),
      ...u(0x21, 2),
      ...u(c, 4),
      ...u(d.length, 4),
      ...u(d.length, 4),
      ...u(n.length, 2),
      ...u(0, 2)
    ];
  const L = [...u(0x04034b50, 4), ...h, ...n],
    C = [...u(0x02014b50, 4), ...u(20, 2), ...h, ...u(0, 2), ...u(0, 2), ...u(0, 2), ...u(0, 4), ...u(0, 4), ...n],
    off = L.length + d.length;
  return new Blob([
    new Uint8Array(L),
    d,
    new Uint8Array(C),
    new Uint8Array([...u(0x06054b50, 4), ...u(0, 4), ...u(1, 2), ...u(1, 2), ...u(C.length, 4), ...u(off, 4), ...u(0, 2)])
  ]);
}
if (typeof module !== 'undefined') module.exports = { pobXML, gameBuild, zipOne, pobCode };
