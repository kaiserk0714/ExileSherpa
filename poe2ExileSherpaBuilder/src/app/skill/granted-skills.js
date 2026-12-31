// ---- 장비가 주는 스킬의 1회 피해 (DPS 탭)
function noBox(dead) {
  const L = r.E.flatMap(s => {
    const u = WU[s.id];
    if (!u) return [];
    const F = E.effects(u);
    return F.filter(f => f.gs).map(g => {
      const me = IM?.gs?.[g.gs],
        h = K.granted(r, g.gs, { boss: S.boss, q: S.q, uni: WU }, nodes, me);
      if (!h) return { u, n: T(D.GS[g.gs].k, g.gs), no: 1 };
      const tr = F.find(f => f.ty === 'trig');
      return { u, g: g.gs, n: T(D.GS[g.gs].k, g.gs), h, me, t: tr ? uv(s, u, tr.i) : '' };
    });
  }).filter(Boolean);
  if (!L.length && !dead.length) return '';
  return rP(
    'DPS 제외 항목',
    '제외 사유',
    `${L.map(z => (z.no ? rR(esc(z.n), '계산 안 함', `${esc(gn(z.u))}. 직접 때리는 피해가 없거나 상황에 따라 달라요`) : `<div class="zrr"><span class="gr">${esc(z.n)}<small>${esc(gn(z.u))}, 젬 ${z.h.glv}레벨${z.h.cd ? `, 재사용 대기시간 ${z.h.cd}초` : ''}</small>${z.t ? `<small>${esc(z.t)}</small>` : ''}${z.me && z.me.sup.length ? `<small>보조 젬: ${z.me.sup.map(s => esc(gn(s))).join(', ')}</small>` : ''}</span><span class="zrsv">${z.h.fk ? `<b>점화 초당 ${fm(z.h.ig)}</b><small>조건 충족 시 ${fm(z.h.igb)}</small>` : `<b>1회 ${fm(z.h.hit * z.h.sl)}</b><small>조건 충족 시 ${fm(z.h.b * z.h.sl)}</small>`}</span></div>`)).join('')}${L.length ? '<p class="dim">장비가 주는 스킬은 몇 번 나가는지가 전투마다 달라서 더하지 않았어요.</p>' : ''}${dead.map(noRow).join('')}`
  );
}

// DPS 계산 제외 보조 젬 한 줄: 효과 설명(PoE2DB), 조건부 효과는 적용/미적용 스위치와 DPS 변화
let noWait = 0;
const noRow = z => {
  const o = skOk() && skOf(z.s.n),
    K9 = supK(z.s.n);
  if (!skOk() && !noWait) noWait = skLoad().then(ok => ok && draw1());
  const R = K9.map(k => {
    const on = cnOn(k),
      d = cnGain(k, on);
    return `<div class="noxs"><button class="btn zrsw${on ? ' on' : ''}" data-cn="${esc(k)}" aria-pressed="${on}">${on ? '적용' : '미적용'}</button><small>${esc(CNL[k]?.[0] || '조건부 효과')}</small><b class="${d >= 0.0005 ? 'up' : 'dim'}">${d >= 0.0005 ? `DPS ${spc(d)}` : 'DPS 변화 없음'}</b></div>`;
  }).join('');
  return `<div class="zrr nox"><span class="gr"><b>${esc(gn(z.s))}</b><small>${esc(gn(r.P.g))}에 장착</small>${o?.t?.length ? `<span class="noxt">${o.t.map(esc).join(' · ')}</span>` : ''}${o ? `${o.d.map(t => `<p>${esc(t)}</p>`).join('')}${(o.m || []).map(t => `<small>· ${esc(t)}</small>`).join('')}` : `<small>${esc(z.s.d || '')}</small>`}</span><span class="noxv" data-n="${esc(gn(z.s))}">${R || '<b class="sg u">DPS 미반영</b><small>DPS 계산에 넣지 않는 효과예요</small>'}</span></div>`;
};
