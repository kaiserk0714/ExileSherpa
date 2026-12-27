// ---- 고유 아이템의 장비 수정하기 창. 희귀 장비 창과 같은 배치: 왼쪽 수치, 가운데 액체 감정 주입(목걸이만), 오른쪽 아이템. 고치면 바로 반영된다
const ueVal = o =>
  o.L.map(z => {
    const V = numsOf(z.l),
      R = toks(z.src || ''),
      t = T(z.ko, z.l),
      n = lbl(t, V.length);
    return `<div class="ue-r"><span>${esc(n)}</span>${V.map((v, j) => {
      const q = R[j];
      if (!q?.r) return '';
      const a = Math.min(q.lo, q.hi),
        b = Math.max(q.lo, q.hi);
      return `<span class="ue-v"><input type="number" step="any" value="${v}" data-iv="${z.i}-${j}" aria-label="${esc(n)} 수치"><small${v < a || v > b ? ' class="dn"' : ''}>${rgT(a, b)}</small></span>`;
    }).join('')}</div>`;
  }).join('');
const ueMid = s => {
  const c = anCur(s),
    lk = corOf(s);
  return anMid(anList(s), 'uaq', insQ, lk ? '타락한 목걸이에는 주입할 수 없어요.' : '', n => [
    n.n === c,
    `<button class="btn${n.n === c ? ' rmv' : ''}" data-ua="${n.n === c ? '' : n.id}"${lk ? ' disabled' : ''}>${n.n === c ? '빼기' : c ? '바꾸기' : '추가'}</button>`
  ]);
};
// 목걸이는 가운데가 노드 목록이라 수치를 왼쪽에, 나머지는 수치를 가운데에 둔다
function ueBox(s) {
  const u = uOf(s),
    mv = rowsOf(s).filter(o => o.g === 'U' && !/^Grants Skill/i.test(o.L[0].l) && toks(o.L[0].src || '').some(q => q.r)),
    am = anCan(s),
    n = am && anCur(s) && anNd(anCur(s)),
    q = skInfo(s),
    k = corOf(s),
    iv = ivOf(s) && Object.keys(ivOf(s).v).length ? `<button class="lk" data-ivr="${esc(s.id)}">처음 수치로</button>` : '',
    h = trOk(s) ? trBtn(s, 'h') : '',
    V = mv.map(ueVal).join('');
  return wnF(smTk(), gn(u), {
    c: '',
    b: h,
    l:
      wnQ(s) +
      (am
        ? (V ? wnS('수치가 변하는 옵션', V, iv) : '') +
          wnS(
            SMN[4],
            n
              ? `<div class="rn an"><span>${esc(nm(n))}${emH(n)}</span><button class="x" data-ua=""${k ? ' disabled' : ''} aria-label="핵심 노드 빼기">✕</button></div>`
              : `<div class="sl em0"><button class="em" data-uaf="1"${k ? ' disabled' : ''}>+ 노드 고르기</button></div>`,
            '<span>노드 1개</span>'
          )
        : '') +
      (q
        ? wnS('룬 소켓', `<div class="ue-n">${skBar(s.id, q)}</div>`)
        : ownW(s)
          ? ''
          : `<section class="p cc"><div class="hd"><div class="h"><b class="ccx">타락</b>${k ? COR : ''}</div><button class="btn sw" data-cor="${esc(s.id)}" aria-pressed="${!!k}">${k ? '타락 해제' : '타락시키기'}</button></div></section>`),
    m: am
      ? ueMid(s)
      : wnHd('수치', V ? `수치가 변하는 옵션 ${mv.length}개` : '', iv) + wnL((V || '<p class="dim">수치가 변하는 옵션이 없어요.</p>') + (x => (x ? `<div class="ue-n">${x}</div>` : ''))(mirBox(s, u))),
    r: gCard(s.id, gIt(s.id, s), { trx: h ? trxK(s.id) : '' })
  });
}
document.addEventListener('click', e => {
  if (e.target.closest('[data-uaf]')) $('uaq')?.focus();
});
