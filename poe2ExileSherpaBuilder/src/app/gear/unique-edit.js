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
const wnN = n => `핵심 노드 ${n}개`;
const ueMid = s => {
  const c = anCur(s),
    lk = corOf(s),
    q = nzt(insQ),
    A = anList(s),
    L = A.filter(z => anHit(z.n, q));
  return `<div class="mh"><b class="nnx">${SMN[4]}</b><b>${wnN(L.length)}</b><i>${lk ? '타락한 목걸이에는 주입할 수 없어요.' : `<input id="uaq" value="${esc(insQ)}" placeholder="노드, 액체 감정 검색" aria-label="핵심 노드 검색" autocomplete="off">`}</i></div><div class="th"><span>이름</span><span></span><span class="r">DPS</span><span></span></div><div class="ls" data-rbl="m4" tabindex="0" aria-label="목록">${
    L.slice(0, 80)
      .map(({ n, d }) =>
        smRow(
          `<div>${esc(nm(n))}</div>${(n._s || n.s).map(i => `<small>${line(i)}</small>`).join('')}${emH(n)}`,
          '',
          d,
          `<button class="btn${n.n === c ? ' rmv' : ''}" data-ua="${n.n === c ? '' : n.id}"${lk ? ' disabled' : ''}>${n.n === c ? '빼기' : c ? '바꾸기' : '주입'}</button>`,
          n.n === c
        )
      )
      .join('') || '<p class="dim">고를 것이 없어요.</p>'
  }</div>`;
};
function ueBox(s) {
  const u = uOf(s),
    R = rowsOf(s).filter(o => o.g === 'U'),
    mv = R.filter(o => !/^Grants Skill/i.test(o.L[0].l) && toks(o.L[0].src || '').some(q => q.r)),
    am = anCan(s),
    c = am ? anCur(s) : '',
    n = c && anNd(c),
    q = skInfo(s),
    k = corOf(s),
    iv = ivOf(s) && Object.keys(ivOf(s).v).length,
    z = gIt(s.id, s),
    h = trOk(s) ? trBtn(s, 'h') : '';
  return wnF(smTk(), esc(fulN(u)), {
    b: h,
    l:
      wnQ(s) +
      wnS(
        '수치가 변하는 옵션',
        mv.map(ueVal).join('') || '<p class="dim ue-n">없음</p>',
        iv ? `<button class="lk" data-ivr="${esc(s.id)}">처음 수치로</button>` : ''
      ) +
      (am
        ? wnS(
            SMN[4],
            n
              ? `<div class="rn an"><span>${esc(nm(n))}${emH(n)}</span><button class="x" data-ua=""${k ? ' disabled' : ''} aria-label="핵심 노드 빼기">✕</button></div>`
              : '<p class="dim ue-n">가운데 목록에서 고르세요.</p>',
            `<span>${n ? 1 : 0} / 1</span>`
          )
        : '') +
      (q
        ? wnS('룬 소켓', `<div class="ue-n">${skBar(s.id, q)}</div>`)
        : ownW(s)
          ? ''
          : wnS(
              '타락',
              `<div class="ue-n"><button class="btn" data-cor="${esc(s.id)}" aria-pressed="${!!k}">${k ? '타락 해제' : '타락시키기'}</button></div>`
            )) +
      mirBox(s, u),
    m: am ? `<section class="p M">${ueMid(s)}</section>` : '',
    r: gCard(s.id, z, { trx: h ? trxK(s.id) : '' })
  });
}
