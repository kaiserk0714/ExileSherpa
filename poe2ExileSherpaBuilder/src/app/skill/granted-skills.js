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
    `${L.map(z => (z.no ? rR(esc(z.n), '계산 안 함', `${esc(gn(z.u))}. 직접 때리는 피해가 없거나 상황에 따라 달라요`) : `<div class="zrr"><span class="gr">${esc(z.n)}<small>${esc(gn(z.u))}, 젬 ${z.h.glv}레벨${z.h.cd ? `, 재사용 대기시간 ${z.h.cd}초` : ''}</small>${z.t ? `<small>${esc(z.t)}</small>` : ''}${z.me && z.me.sup.length ? `<small>보조 젬: ${z.me.sup.map(s => esc(gn(s))).join(', ')}</small>` : ''}</span><span class="zrsv"><b>1회 ${fm(z.h.hit * z.h.sl)}</b><small>조건 충족 시 ${fm(z.h.b * z.h.sl)}</small></span></div>`)).join('')}${L.length ? '<p class="dim">장비가 주는 스킬은 몇 번 나가는지가 전투마다 달라서 더하지 않았어요.</p>' : ''}${dead.map(z => rR(esc(gn(z.s)), 'DPS 변화 없음', '보조 젬. 피해 말고 다른 효과이거나 아직 계산하지 못하는 효과예요')).join('')}`
  );
}
