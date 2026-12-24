// ---- PoB에서 가이드로 불러오기: PoB에 들어 있는 트리 단계를 구간마다 골라 넣는다
let gbQ = null; const gbDlg = () => { gbQ = null; $('gbt').value = ''; $('gbp').innerHTML = ''; $('gbo').disabled = true; $('gbd').showModal(); $('gbt').focus(); };
function gbRead(xml) {
  const X = new DOMParser().parseFromString(xml, 'text/xml'), R = X.documentElement; IP.parse(xml); const one = t => [...R.children].find(e => e.tagName === t), A = (e, k) => e?.getAttribute(k) || '', kid = (e, t) => e ? [...e.children].filter(c => c.tagName === t) : [], cl = s => s.replace(/\^x[0-9a-f]{6}|\^\d/gi, '').trim(), T0 = one('Tree'), K0 = one('Skills'), I0 = one('Items'), B = one('Build');
  const tr = kid(T0, 'Spec').map((e, i) => ({ k: String(i + 1), t: cl(A(e, 'title')), n: (A(e, 'nodes').match(/\d+/g) || []).filter(z => E.N.has(+z) && E.N.get(+z).t !== 5).length })), sk = kid(K0, 'SkillSet').map(e => ({ k: A(e, 'id'), t: cl(A(e, 'title')) })), it = kid(I0, 'ItemSet').map(e => ({ k: A(e, 'id'), t: cl(A(e, 'title')) }));
  const act = [String(+A(T0, 'activeSpec') || 1), A(K0, 'activeSkillSet'), A(I0, 'activeItemSet')], key = t => (t.match(/\{([^}]+)\}/)?.[1] || t).toLowerCase().replace(/\s+/g, ''), mt = (z, i, L, a) => { const h = L.find(q => q.t && z.t && key(q.t) === key(z.t)); return h || (L.length === tr.length ? L[i] : L.find(q => q.k === a)) || L[0] || { k: '', t: '' }; };
  return { lv: +A(B, 'level') || 90, tr: tr.map((z, i) => ({ ...z, sk: mt(z, i, sk, act[1]), it: mt(z, i, it, act[2]) })), act };
}
// 구간 레벨에 얻는 포인트에 가장 가까운 단계를 고른다. 단계가 하나뿐이면 그 레벨을 담는 구간부터 넣는다
const gbPick = (q, s) => { if (q.tr.length < 2) return s.t >= q.lv || s === gyG().sg[gyG().sg.length - 1] ? '1' : ''; const m = lvP(s.t), L = q.tr.filter(z => z.n), ok = L.filter(z => z.n <= m + 2).sort((a, b) => b.n - a.n)[0]; return (ok || [...L].sort((a, b) => a.n - b.n)[0] || q.tr[0]).k; };
const gbNm = (z, q) => `${z.t || (q.tr.length > 1 ? `${z.k}번 트리` : 'PoB 빌드')} (패시브 ${z.n}점)`;
$('gbt').oninput = async () => {
  const v = $('gbt').value; gbQ = null; $('gbo').disabled = true; if (!v.trim()) { $('gbp').innerHTML = ''; return; }
  try { await loadKO(); const x = await pobText(v); if ($('gbt').value !== v) return; const q = gbQ = { ...gbRead(x), c: v.trim() }; $('gbo').disabled = false;
    $('gbp').innerHTML = `<p>${q.tr.length > 1 ? `트리 단계 ${q.tr.length}개를 찾았어요. 구간마다 넣을 단계를 확인하세요.` : `${q.lv}레벨 빌드 하나가 들어 있어요. 넣을 구간을 고르세요. 낮은 구간에 넣으면 패시브와 전직을 그 레벨에 맞게 줄여요.`}</p><div class="gb-l">${gyG().sg.map((s, i) => { const p = gbPick(q, s); return `<label><b>${i + 1}구간</b><small>${s.n ? `${esc(s.n)}, ` : ''}${gyNm(s)}</small><select data-gbs="${i}"><option value="">넣지 않음</option>${q.tr.map(z => `<option value="${z.k}"${z.k === p ? ' selected' : ''}>${esc(gbNm(z, q))}</option>`).join('')}</select></label>`; }).join('')}</div><p class="dim">고른 구간에 있던 전직, 패시브, 스킬, 장비, 무기 세트는 PoB 내용으로 바뀌고, 코멘트는 남아요. 장비는 PoB에 있는 그대로 들어가요.</p>`;
  } catch (e) { if ($('gbt').value === v) $('gbp').innerHTML = `<p class="dn" role="alert">${esc(imErr(e, 'PoB 코드를 읽지 못했어요. 처음부터 끝까지 다시 복사해 주세요.'))}</p>`; if (!e.user) console.warn(e); }
};
$('gbx').onclick = () => $('gbd').close(); $('gbd').onclick = e => { if (e.target === $('gbd')) $('gbd').close(); };
$('gbo').onclick = async () => {
  if (!gbQ || gyB) return; const q = gbQ, L = [...$('gbp').querySelectorAll('[data-gbs]')].filter(s => s.value).map(s => [+s.dataset.gbs, q.tr.find(z => z.k === s.value)]); if (!L.length) { say('넣을 구간을 하나 이상 고르세요.'); $('gbd').close(); return; }
  const b = $('gbo'), t0 = b.textContent, keep = JSON.stringify(gyL), i0 = gyQ, tab = S.tab; b.disabled = true; gyFlush(); gyAll(); NB.clear(); let bad = 0;
  try {
    for (const [n, [i, z]] of L.entries()) {
      b.textContent = `넣는 중 ${n + 1}/${L.length}`; await new Promise(f => setTimeout(f, 30)); gyQ = i; const s = gySg(), t = s.t; gyV = 0; gyE = 0; gyP0 = ''; delete s.st; delete s.sm; S.hand = 0; const own = z.k === q.act[0] && (!z.sk.k || z.sk.k === q.act[1]) && (!z.it.k || z.it.k === q.act[2]);
      await loadPob(own ? q.c : `${q.c.replace(/\s+/g, '')}#${z.k}.${z.sk.k}.${z.it.k}`); const far = [...r.F, ...r.S.use].filter(z => !inPar(z) && gemLv(z.g) > t).map(z => z.g.n);
      if (far.length) S.dk = [...new Set([...(S.dk || []), ...far])]; if (aCost(r.A.order) > aMaxL(t)) { let A = aLink([...r.A.order]); while (A.length && aCost(A) > aMaxL(t)) A = aLink(A.slice(0, -1)); S.aa = A; } gen(1); gyUT = Date.now(); gyPut(1); gySum();
    }
  } catch (e) { console.error(e); bad = 1; gyL = JSON.parse(keep); gyU.pop(); }
  gyQ = bad ? i0 : L[0][0]; S.tab = tab; $('gbd').close(); b.textContent = t0; gyUT = 0; await gyOpenSeg(); fit(); form(); say(bad ? 'PoB 내용을 넣지 못해서 가이드를 그대로 뒀어요.' : `${L.map(z => z[0] + 1).join(', ')}구간에 PoB 내용을 넣었어요. 마음에 안 들면 되돌리기를 누르세요.`);
};
{ const f0 = $('imp').onclick; $('imp').onclick = () => GM && !gyV ? gbDlg() : f0(); }
