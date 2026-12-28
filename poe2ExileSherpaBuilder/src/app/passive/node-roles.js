// ---- 노드가 하는 일: DPS, 생존, 유틸과 찍는 이유
const RAX = { d: ['DPS', '공격'], s: ['생존', '방어'], u: ['유틸', '유틸'] },
  RCO = { s: '#6fdcab', u: '#b9a2ff' };
const THN = {
  mom: ['마나 피해 흡수', '받는 피해 일부를 마나가 먼저 받아 줘요. 마나가 많을수록 오래 버텨요.'],
  less: ['피해·디버프 감소', '맞았을 때 덜 아프거나 걸린 효과가 빨리 풀려요.'],
  life: ['생명력', '생명력 최대치나 회복을 늘려요.'],
  block: ['막기', '공격을 막을 확률이나 막기 관련 효과를 늘려요.'],
  es: ['에너지 보호막', '생명력 앞에서 피해를 받아 주는 보호막을 늘려요.'],
  ward: ['룬 수호', '피해를 받아 주는 룬 수호를 늘려요.'],
  ev: ['회피', '공격을 피하거나 비껴 맞을 확률을 늘려요.'],
  ar: ['방어도', '물리 피해를 줄여 줘요.'],
  res: ['저항', '원소나 카오스 피해를 줄여 줘요.'],
  thr: ['기절·상태 이상 저항', '맞아도 끊기거나 얼지 않게 해요.'],
  mana: ['마나 유지', '스킬을 끊기지 않고 계속 쓰게 해요.'],
  minion: ['소환수 유틸', '소환수가 더 오래 살거나 빨리 움직여요.'],
  totem: ['토템 유틸', '토템을 더 빨리, 더 오래 세워요.'],
  curse: ['저주·징표', '저주를 더 걸거나 더 세게, 더 오래 걸어요.'],
  spirit: ['정신력', '오라나 전령을 더 켤 수 있게 해요.'],
  infus: ['원소 주입', '원소 주입을 더 자주, 더 오래 써요.'],
  archon: ['집정관', '집정관 강화 효과를 더 오래, 더 자주 켜요.'],
  surge: ['비전 쇄도', '시전 속도와 마나 재생을 올려 주는 비전 쇄도를 유지해요.'],
  remnant: ['잔류물', '잔류물을 더 많이 만들거나 쉽게 주워요.'],
  charge: ['충전', '충전을 더 많이, 더 오래 유지해요.'],
  warcry: ['함성·깃발', '함성이나 깃발을 더 자주 써요.'],
  trig: ['에너지·발동', '발동 스킬에 쓰는 에너지를 더 빨리 모아요.'],
  aura: ['오라·주변', '오라나 주변 효과의 범위와 세기를 늘려요.'],
  cdr: ['재사용 대기시간', '재사용 대기시간이 있는 스킬을 더 자주 써요.'],
  swap: ['무기 교체', '무기 세트를 더 빨리 바꿔요.'],
  cc: ['적 제어', '적을 얼리거나 기절시키거나 느리게 해서 안전하게 싸워요.'],
  flask: ['플라스크·호신부', '플라스크와 호신부를 더 자주, 더 오래 써요.'],
  proj: ['투사체 유틸', '투사체가 더 빨리, 더 많은 적에게 닿아요.'],
  area: ['범위', '한 번에 더 넓게 맞혀요.'],
  dur: ['지속시간', '스킬 효과가 더 오래가요.'],
  move: ['이동', '더 빨리 움직이거나 스킬을 쓰면서 덜 느려져요.'],
  attr: ['능력치', '장비와 젬을 쓰는 데 필요한 힘, 민첩, 지능을 채워요.'],
  light: ['시야', '밝은 범위가 넓어져요.'],
  loot: ['아이템 획득', '더 좋은 아이템이 나와요.'],
  dmg: ['피해', '스킬 피해를 올려요.'],
  etc: ['특수 효과', '이 노드만의 효과예요.']
};
const thn = t => THN[t][0],
  rcol = ax => (ax === 'd' ? EC[r.P.mainEl] : RCO[ax]),
  rolOf = n => RO_.role(n);
const isD = n => rolOf(n).ax === 's';
// 목록·번호표 색: 주얼 슬롯은 범례의 주얼 색
const pCol = n => (n.t === 4 ? '#ff9ac2' : rcol(rolOf(n).ax));
const rCtx = () => (tset === 2 && WS && WS.x ? { q: WS.q, L: WS.L, u: WS.uni, x: WS.x } : { q: r, L: nodes, u: WU, x: X });
// 노드를 빼거나 찍었을 때 DPS와 생존력이 얼마나 바뀌는지
function nEff(del, add) {
  return memo(`ne${tset}|${del.join()}|${add.join()}`, () => {
    const c = rCtx(),
      D0 = new Set(del),
      L = [...c.L.filter(i => !D0.has(i)), ...add],
      cnt = [...c.q.cnt];
    for (const [Q, k] of [
      [del, -1],
      [add, 1]
    ])
      for (const i of Q) if (E.N.get(i).t === 3) cnt[c.q.at[i] ?? r.P.g.r.indexOf(Math.max(...r.P.g.r))] += k;
    const q = { ...c.q, cnt, T: { ...c.q.T, order: L } };
    const ci = L0 => L0.some(i => E.N.get(i).n === 'Chaos Inoculation');
    if (ci(del) || ci(add)) q.P = { ...c.q.P, ci: ci(add), _c: undefined, _m: undefined };
    // 주얼 슬롯이 빠지면 그 주얼은 빈 슬롯으로 옮기고, 자리가 없으면 뺀다(실제로 바꿀 때와 같게)
    if (c.q.J && del.some(i => E.N.get(i).t === 4)) {
      const has = new Set(L),
        fr = L.filter(i => E.N.get(i).t === 4 && !c.q.J.some(j => j.node === i));
      q.J = c.q.J.map(j => (!D0.has(j.node) || has.has(j.node) ? j : fr.length ? { ...j, node: fr.shift(), mv: 1 } : null)).filter(Boolean);
    }
    q.at3 = DFN(q, L, c.u, null);
    if (tset !== 2) q.dex = K.dfn ? K.dfn(q, L, c.u, null).dex : undefined;
    const x = c.x && K.calc(q, { boss: S.boss, q: S.q, uni: c.u, part: tset === 2 ? null : part }, L),
      d = x ? [x.a.dps / Math.max(1, c.x.a.dps) - 1, x.b.dps / Math.max(1, c.x.b.dps) - 1] : [0, 0];
    return { d: d[0], c: d[1], s: K.surv.run(q, L, c.u) / K.surv.run(c.q, c.L, c.u) - 1, df: RO_.diff(del, add) };
  });
}
const dfT = z => {
  const t = st(z.s);
  if (!z.num) return t;
  // 값은 영어 문구의 첫 숫자다. 한글은 숫자 순서가 다를 수 있어 같은 숫자 자리를 찾아 바꾼다
  const m = D.S[z.s][0].match(/\d+(?:\.\d+)?/)[0],
    v = String(Math.abs(z.v));
  let hit = 0;
  const o = t.replace(/\d+(?:\.\d+)?/g, x => (!hit && x === m ? ((hit = 1), v) : x));
  return hit ? o : t.replace(/\d+(?:\.\d+)?/, v);
};
const rPc = v =>
    Math.abs(v) < 0.0005 ? '변화 없음' : (v > 0 ? '+' : '−') + (Math.abs(v) * 100).toFixed(Math.abs(v) < 0.0995 ? 1 : 0) + '%',
  rCl = v => (v > 0.0005 ? 'up' : v < -0.0005 ? 'dn' : 'dim');
// 세 방향으로 나눠 보여 주는 표
function axRows(e) {
  const U = e.df.filter(z => z.ax === 'u' || (z.ax === 's' && Math.abs(e.s) < 0.0005)),
    l = (h, L) =>
      L.length
        ? `<small>${h}: ${L.slice(0, 5)
            .map(z => esc(dfT(z)))
            .join(', ')}${L.length > 5 ? ` 외 ${L.length - 5}개` : ''}</small>`
        : '',
    up = U.filter(z => z.v > 0),
    dn = U.filter(z => z.v < 0);
  return `<div class="axr"><div><i style="background:${rcol('d')}"></i><span>DPS</span><b class="${rCl(e.d)}">${rPc(e.d)}${e.c !== undefined && Math.abs(e.c - e.d) > 0.005 ? `<small>조건 충족 시 ${rPc(e.c)}</small>` : ''}</b></div><div><i style="background:${RCO.s}"></i><span>생존</span><b class="${rCl(e.s)}">${rPc(e.s)}</b></div><div class="axu"><i style="background:${RCO.u}"></i><span>유틸</span><b class="dim">${U.length ? '' : '변화 없음'}</b>${l('잃는 옵션', dn)}${l('얻는 옵션', up)}</div></div>`;
}
// 노드 하나는 한 줄로: 유틸은 위에 적힌 효과 그대로라 다시 적지 않는다
const axMini = (e, on) => {
  const U = e.df.some(z => z.ax === 'u' || (z.ax === 's' && Math.abs(e.s) < 0.0005)),
    c = (ax, v, k, s = '') => `<div><small><i style="background:${rcol(ax)}"></i>${RAX[ax][0]}</small><b class="${k}">${v}</b>${s}</div>`;
  return `<div class="axm">${c('d', rPc(e.d), rCl(e.d), Math.abs(e.c - e.d) > 0.005 ? `<small>조건 충족 시 ${rPc(e.c)}</small>` : '')}${c('s', rPc(e.s), rCl(e.s))}${c('u', U ? (on ? '효과 상실' : '효과 획득') : '변화 없음', U ? (on ? 'dn' : 'up') : 'dim')}</div>`;
};
// 왜 찍었는지
function whyN(n, on) {
  const R = rolOf(n),
    G = RO_.groups(rCtx().L),
    T0 = R.th.filter(t => t !== 'dmg' && t !== 'etc' && t !== 'attr'),
    O = [];
  const e = on ? nEff([n.id], []) : null,
    inv = q => 1 / (1 + q) - 1,
    v = e ? inv(e.d) : 0,
    v2 = e ? inv(e.c) : 0,
    pc = q => (q * 100).toFixed(q < 0.0995 ? 1 : 0) + '%';
  if (R.c.d)
    O.push(
      on
        ? Math.max(v, v2) > 0.0005
          ? v > 0.0005
            ? `${esc(gn(rCtx().q.P.g))} DPS를 ${pc(v)} 올려요${v2 - v > 0.005 ? ` (조건을 채우면 ${pc(v2)})` : ''}.`
            : `조건을 채우면 ${esc(gn(rCtx().q.P.g))} DPS를 ${pc(v2)} 올려요.`
          : `피해 옵션이 있지만 ${esc(gn(rCtx().q.P.g))}에는 적용되지 않아요.`
        : '스킬 피해를 올리는 노드예요.'
    );
  for (const t of T0) {
    let s = THN[t][1];
    if (t === 'mana') {
      const a = r.at3,
        x = rCtx().x,
        c = a && a.cost && x ? a.cost(x.a.glv) : null;
      if (c && c.mana > 0 && a.mana > 0 && !c.ps)
        s += ` ${esc(gn(rCtx().q.P.g))} 한 번에 마나 ${fm(c.mana)}, 최대 마나의 ${Math.round((c.mana / a.mana) * 100)}%가 들어요.`;
    }
    O.push(`<b>${thn(t)}</b> ${s}`);
    const g = G[t];
    if (on && RO_.meant(g)) {
      const B = g.L.filter(i => i !== n.id && E.N.get(i).t).map(i => nm(E.N.get(i)));
      O.push(
        `같은 테마 노드를 ${g.L.length}개 할당했어요${B.length ? ` (${B.slice(0, 4).map(esc).join(', ')}${B.length > 4 ? ` 외 ${B.length - 4}개` : ''})` : ''}. 의도한 선택으로 보고 제거를 추천하지 않아요.`
      );
    }
  }
  return O.length ? O : [esc(THN.etc[1])];
}
const axTag = n => {
  const a = rolOf(n).ax;
  return `<span class="axt" style="--c:${rcol(a)}">${RAX[a][0]}</span>`;
};
// 트리가 노리는 것
let thOn = '';
function leanBox() {
  const L = rCtx().L,
    z = RO_.lean(L),
    G = Object.values(RO_.groups(L))
      .filter(g => RO_.meant(g))
      .sort((a, b) => b.L.length - a.L.length),
    pc = k => Math.round((z.c[k] / z.a) * 100),
    nmL = { off: '화력형', bal: '균형', def: '생존형' }[z.st];
  return `<div class="ln"><div class="pt"><b>트리 성향</b><span>${nmL}</span></div><i class="zrmix">${['d', 's', 'u'].map(k => `<i style="width:${pc(k)}%;background:${rcol(k)}"></i>`).join('')}</i><p class="lnk">${['d', 's', 'u'].map(k => `<span><i style="background:${rcol(k)}"></i>${RAX[k][0]} ${pc(k)}%</span>`).join('')}</p>${
    G.length
      ? `<p class="dim">핵심 테마. 누르면 트리에 표시돼요.</p><div class="thb">${G.slice(0, 8)
          .map(
            g =>
              `<button class="btn${thOn === g.t ? ' on' : ''}" data-th="${g.t}" aria-pressed="${thOn === g.t}" style="--c:${rcol(g.ax)}">${thn(g.t)} ${g.L.length}</button>`
          )
          .join('')}</div>`
      : ''
  }</div>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-th]');
  if (!b) return;
  const t = b.dataset.th;
  thOn = thOn === t ? '' : t;
  const g = RO_.groups(rCtx().L)[thOn];
  FQ = '';
  $('tfq').value = '';
  info();
  FS = g ? new Set(g.L) : null;
  paint();
  $('tfx').querySelector(`[data-th="${t}"]`)?.focus();
});
