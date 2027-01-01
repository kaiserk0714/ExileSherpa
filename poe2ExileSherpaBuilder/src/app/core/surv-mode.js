// ---- 생존 방식 고르기 (성향 옆 버튼). 엔진이 만든 네 방식의 DPS, 생명력, 보호막, 점수를 견줘 보고 고른다
// S.sv: 직접 고른 방식. 빈 글자면 점수가 가장 높은 추천 방식을 쓴다
const svmName = m => ({ base: T('기본형', 'Standard'), mix: T('혼합형', 'Hybrid'), es: T('보호막형', 'Energy Shield'), ci: T('카오스 면역', 'Chaos Immune') })[m];
const svmOpen = on => {
  $('smp').hidden = !on;
  $('smb').setAttribute('aria-expanded', !!on);
  if (on) svmDraw();
};
// 방식마다 화면에 적을 값. 끝까지 다듬어 둔 빌드가 있으면 그 값, 없으면 견줄 때 잰 값
const svmKept = new Map();
function svmShow(t, best) {
  const o = { ...genO(), want: t.mode === best ? '' : t.mode };
  if (!E.has(o)) return t.show;
  const k = E.keyOf(o) + S.boss + S.q;
  if (!svmKept.has(k)) {
    const q = E.make(o),
      L = q.T.order,
      u = q.uq?.uni || {},
      d = (q.at3 = DFN(q, L, u, null)),
      x = ((q.dex = d.dex), K.calc(q, { boss: S.boss, q: S.q, uni: u }, L));
    if (svmKept.size > 40) svmKept.clear();
    svmKept.set(k, { dps: x ? x.a.dps : 0, life: d.life, es: d.es });
  }
  return svmKept.get(k);
}
function svmDraw() {
  const v = r?.sv;
  if (!v) {
    $('smp').innerHTML = `<p>${'네 방식을 견주는 중이에요.'}</p>`;
    return;
  }
  const P = new Map(E.points(v.tries).map(p => [p.mode, p.total])),
    row = m => {
      const t = v.tries.find(t => t.mode === m);
      if (!t) return `<tr class="no"><th scope="row">${svmName(m)}</th><td colspan="4">${'못 만듦'}</td></tr>`;
      const q = svmShow(t, v.best);
      return `<tr data-sm9="${m}"${m === v.mode ? ' class="on"' : ''}><th scope="row"><button type="button" aria-pressed="${m === v.mode}">${svmName(m)}</button>${m === v.best ? `<em>${'추천'}</em>` : ''}</th><td>${fm(q.dps)}</td><td>${Math.round(q.life).toLocaleString()}</td><td>${Math.round(q.es).toLocaleString()}</td><td>${Math.round(P.get(m)).toLocaleString()}</td></tr>`;
    };
  $('smp').innerHTML = `<table><thead><tr><th>${'생존 방식'}</th><th>DPS</th><th>${'생명력'}</th><th>${'보호막'}</th><th>${'점수'}</th></tr></thead><tbody>${E.MODES.map(row).join('')}</tbody></table><p>${'점수는 100,000점 만점이에요. 화력, 생존, 회복, 정신력 젬을 더한 값이에요.'}<br>${'추천이 아닌 방식을 고르면 직업이나 스킬을 바꿔도 그대로 써요.'}</p>`;
}
function svmUp() {
  const b = $('smb'),
    v = r?.sv,
    off = !!S.nw || !!IM || !!(GM && (S.nm || gyV || (gyL && gyG()?.nw))) || !r,
    m = v ? v.mode : S.sv;
  b.disabled = off;
  b.title = IM ? '불러온 캐릭터는 생존 방식을 바꿀 수 없어요' : '';
  b.innerHTML = `<span>${IM ? '불러온 캐릭터' : S.nw || !r ? '' : `${m ? svmName(m) : ''}${!m ? '추천' : v && m === v.best ? ` (${T('추천', 'Best')})` : ''}`}</span>`;
  if (off) svmOpen(0);
  else if (!$('smp').hidden) svmDraw();
}
$('smb').onclick = () => svmOpen($('smp').hidden);
$('smp').addEventListener('click', e => {
  const t = e.target.closest('[data-sm9]');
  if (!t || !r?.sv) return;
  const m = t.dataset.sm9;
  svmOpen(0);
  $('smb').focus();
  if (m === r.sv.mode) return;
  S.sv = m === r.sv.best ? '' : m;
  later(
    () => gyGen('sty'),
    () => bgGuide(1)
  );
});
document.addEventListener('pointerdown', e => {
  if (!$('smp').hidden && !e.target.closest('#smw')) svmOpen(0);
});
$('smw').addEventListener('keydown', e => {
  if (e.key !== 'Escape' || $('smp').hidden) return;
  svmOpen(0);
  $('smb').focus();
});
