// 레벨링 가이드에서는 구간 끝 레벨보다 높은 것을 못 넣는다
const lvOk = n => !GM || (n || 1) <= S.lv,
  lvSay = (t, n) => say(`${t}: ${n}레벨부터 쓸 수 있어요. 이 구간은 ${S.lv}레벨까지예요.`);
function form() {
  form0();
  nwUp();
  nmUp();
}
// 가이드에서 주력 스킬을 아직 안 고른 구간(S.nm). 계산용 스킬은 숨어 있고 화면에는 안 보인다
function nmUp() {
  const n = !!(GM && S.nm);
  document.body.classList.toggle('gynm', n);
  if (!n || S.nw) return;
  $('skb').innerHTML = '<span class="gr">주력 스킬 고르기</span>';
  $('wep').innerHTML = '<option>주력 스킬에 따라 정해져요</option>';
  $('wep').disabled = true;
}
function form0() {
  const ord = ['Warrior', 'Duelist', 'Mercenary', 'Ranger', 'Huntress', 'Shadow', 'Monk', 'Witch', 'Sorceress', 'Druid'],
    g = D.G[S.main];
  $('cls').innerHTML = opts(
    ord.map(n => [D.C.findIndex(c => c.n === n), cn(n)]),
    S.cls
  );
  $('asc').innerHTML = opts(
    D.C[S.cls].as_.map(a => [a[0], cn(a[0])]),
    S.asc
  );
  $('sty').value = S.style;
  $('lang').value = S.lang;
  lgDraw();
  const W = [...E.weaponsFor(g, D.C[S.cls].n, S.asc)];
  if ((IM || (S.weapon && !E.needW(g))) && S.weapon && !W.includes(S.weapon)) W.push(S.weapon);
  if (!W.includes(S.weapon)) S.weapon = W[0];
  {
    const h = IM ? { ...IP.hand(IM.slots), ...wpHnd() } : null,
      H = E.hands(g, S.weapon),
      d = h ? h.du : H.length > 1 ? !!S.du : H[0] === 'd';
    $('wep').innerHTML = wOpts(g, W, S.weapon, { dual: d, shield: h ? h.sh : !d }, !!IM);
  }
  $('skb').innerHTML = `<span class="gr">${esc(gn(g))}</span><small style="color:${EC[elOf(g)]}">${ek(elOf(g))}</small>`;
  lvSet();
  }
const users = n => {
  const z = D.J?.a[S.asc]?.[n];
  return z && n ? z.n : 0;
};
function list() {
  const q = $('skq').value.trim().toLowerCase().replace(/\s/g, ''),
    cls = D.C[S.cls].n,
    home = E.HOME[cls],
    A = [],
    B = [],
    C = [],
    R = [],
    Z = [];
  D.G.forEach((g, i) => {
    if (!E.isMain(g) || (g.gr && g !== r?.P.g && !grOn(g)) || (q && !(g.k.replace(/\s/g, '') + ' ' + g.n.toLowerCase().replace(/\s/g, '') + ' ' + EKK[elOf(g)]).includes(q)))
      return;
    const w = E.weaponsFor(g, cls, S.asc),
      u = users(g.n);
    (g.gr ? R : GM && gemLv(g) > S.lv ? Z : u >= E.MINN ? C : home.includes(w[0]) ? A : B).push([g, i, w, u]);
  });
  const f = L =>
    L.sort((a, b) => b[3] - a[3] || gn(a[0]).localeCompare(gn(b[0]), 'ko'))
      .map(
        ([g, i, w, u]) =>
          `<button data-v="${i}"${lvOk(gemLv(g)) ? '' : ' disabled'} class="${i === S.main && !S.nw && !S.nm ? 'on' : ''}"><span class="gr">${esc(gn(g))}</span><small class="el" style="--e:${EC[elOf(g)]}">${ek(elOf(g))}</small><small class="dim wp">${GM && gemLv(g) > S.lv ? `${gemLv(g)}레벨부터` : u >= E.MINN ? `${u.toLocaleString()}명 사용` : w.length > 3 ? '무기 자유' : w.map(wn).join(', ')}</small></button>`
      )
      .join('');
  $('skl').innerHTML =
    (R.length ? '<p>전직·장비 스킬</p>' + f(R) : '') +
      (C.length ? `<p>${cn(S.asc)} 추천 스킬</p>` + f(C) : '') +
      (A.length ? `<p>${cn(cls)} 무기에 맞는 스킬</p>` + f(A) : '') +
      (B.length ? '<p>다른 스킬</p>' + f(B) : '') +
      (Z.length ? '<p>이 구간 레벨에는 아직 못 쓰는 스킬</p>' + f(Z.sort((a, b) => gemLv(a[0]) - gemLv(b[0]))) : '') ||
    '<p>검색 결과가 없어요.</p>';
  const on = $('skl').querySelector('.on');
  $('skl').scrollTop = on && !q ? on.offsetTop - 90 : 0;
}
const title = () => (GM && S.nm ? cn(S.asc) : `${cn(S.asc)} ${gn(r.P.g)}`);
// 초기화: 저장함, 주얼 보관함, 거래소 설정, 언어만 남기고 직업부터 다시 고른다. S.nw = 지금 고를 단계(1 직업, 2 전직, 3 주력 스킬)
function nwUp() {
  const n = S.nw || 0;
  document.body.classList.toggle('nw', !!n);
  $('nwb').hidden = !n;
  $('wep').disabled = !!n;
  $('asc').disabled = n === 1;
  $('skb').disabled = n === 1 || n === 2;
  const d = $('nwd');
  if (!n) {
    if (d.open) d.close();
    return;
  }
  const ph = (id, t) => {
    $(id).querySelector('option[value=""]')?.remove();
    $(id).insertAdjacentHTML('afterbegin', `<option value="" selected disabled>${t}</option>`);
    $(id).value = '';
  };
  if (n === 1) ph('cls', '직업 고르기');
  if (n < 3) ph('asc', n === 1 ? '직업부터 고르세요' : '전직 고르기');
  $('skb').innerHTML = `<span class="gr">${n === 3 ? '주력 스킬 고르기' : '전직부터 고르세요'}</span>`;
  const P = [
    ['직업', cn(D.C[S.cls].n)],
    ['전직', cn(S.asc)],
    ['주력 스킬', '']
  ];
  $('nwl').innerHTML = P.map(
    ([t, v], i) =>
      `<li class="${i + 1 < n ? 'dn1' : i + 1 === n ? 'now' : ''}"${i + 1 === n ? ' aria-current="step"' : ''}><b>${t}</b><span>${i + 1 < n ? esc(v) : i + 1 === n ? '위에서 고르세요' : ''}</span></li>`
  ).join('');
  // 새 빌드 만들기 창: 직업·전직·주력 스킬·성향·목표 레벨을 이 창에서 고른다. 무기는 기본값이 들어간다
  const sel = (k, t, off) => `<label>${t}<select data-nw="${k}"${off ? ' disabled' : ''}>${$(k).innerHTML}</select></label>`;
  $('nwf').innerHTML =
    sel('cls', '직업') +
    sel('asc', '전직', n === 1) +
    `<label>주력 스킬<button type="button" class="btn${n === 3 ? ' on' : ''}" data-nw="skb"${n < 3 ? ' disabled' : ''}>${n === 3 ? '주력 스킬 고르기' : '전직부터 고르세요'}</button></label>` +
    sel('sty', '성향') +
    sel('lv', '목표 레벨');
  for (const k of ['cls', 'asc', 'sty', 'lv']) $('nwf').querySelector(`[data-nw="${k}"]`).value = $(k).value;
  if (!d.open) d.show();
}
function nwGo() {
  GM = gyE = 0;
  const keep = { lang: S.lang, tr: S.tr };
  dropIM();
  for (const k in S) delete S[k];
  Object.assign(S, JSON.parse(S0), keep, { cls: D.C.findIndex(c => c.n === 'Warrior'), nw: 1 });
  S.asc = D.C[S.cls].as_[0][0];
  S.main = D.G.findIndex(g => g.n === 'Lightning Arrow');
  RI = -1;
  riOff();
  RB = null;
  SZ = null;
  uq = '';
  FQ = '';
  FS = null;
  $('tfq').value = '';
  stg = -1;
  gsel = asel = uop = null;
  gtab = 'all';
  gset = 1;
  gk = 'Weapon 1';
  gShut();
  part = null;
  pop(false);
  save();
  tabs();
  form();
  say('');
  scrollTo(0, 0);
  $('cls').focus();
}

document.addEventListener('change', e => {
  const k = e.target.dataset?.nw;
  if (!k || !S.nw) return;
  const v = e.target.value;
  $(k).value = v;
  if (k === 'cls' || k === 'asc') $(k).dispatchEvent(new Event('change'));
  else {
    if (k === 'sty') S.style = v;
    else S.lv = +v;
    save();
  }
});
document.addEventListener('click', e => {
  if (e.target.closest?.('[data-nw="skb"]') && S.nw) $('skb').click();
});
