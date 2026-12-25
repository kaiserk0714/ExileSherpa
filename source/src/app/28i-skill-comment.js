// ---- 스킬 코멘트: 스킬마다 단추 하나. 누르면 스킬 젬과 꽂은 보조 젬을 한 창에서 적는다
const skKs = c => [`sk:${c.g.n}:why`, `sk:${c.g.n}:how`, ...c.L.map(q => `sup:${c.g.n}:${q.s.n}`)];
const skBtn = c => `<button type="button" class="btn cbk" data-cq="sk" aria-haspopup="dialog">스킬 코멘트 <b>${skKs(c).filter(k => gySg().cm?.[k]?.trim()).length}</b></button>`;
function skAll() {
  cbShut(); cbN = 'sk'; cbV = cbSnap(); const c = gCur(), k = c.g.n, tx = z => esc((S.lang === 'en' ? z.d : TIPS && (z.st ? TIPS.G : TIPS.P)[z.n]) || ''), row = (i, z, h) => `<div class="skr"><div class="skn">${i}<div><b>${esc(gn(z))}</b><small>${tx(z)}</small></div></div><div>${h}</div></div>`;
  CB.innerHTML = `<div class="cbh"><h3 id="cbh">스킬 코멘트</h3><button type="button" class="btn" data-cx="1" aria-label="닫기">✕</button></div><div class="cba"><h4 class="cbs">스킬 젬</h4>${row(gIc(c.g), c.g, gyCm(`sk:${k}:why`, '채용 이유', '이 스킬을 왜 쓰는지 쓰세요') + gyCm(`sk:${k}:how`, '운용 방법', '언제, 어떤 순서로 쓰는지 쓰세요'))}<h4 class="cbs">보조 젬 ${c.L.length}개</h4>${c.L.map(q => row(sIc(q.s), q.s, gyCm(`sup:${k}:${q.s.n}`, '코멘트', '쓰는 이유, 없을 때 대신 쓸 젬'))).join('') || '<p class="dim">아직 꽂은 보조 젬이 없어요.</p>'}</div>${cbFoot()}`;
  CB.className = 'al sk'; CB.hidden = false; CB.style.left = Math.max(8, (innerWidth - CB.offsetWidth) / 2) + 'px'; CB.style.top = Math.max(8, (innerHeight - CB.offsetHeight) / 2) + 'px'; cbFoc();
}
