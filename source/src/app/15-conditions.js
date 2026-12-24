// ---- 켜 둘 조건
const CNL = { rage: ['격노 최대', '격노를 최대로 유지'], hs: ['적 강력 기절', '강력 기절 상태의 적'], ail: ['적 상태 이상', '점화, 냉각, 감전, 출혈 등에 걸린 적'], crit: ['최근 치명타', '최근 치명타나 치명타 관련 조건'], cry: ['함성·강화 공격', '함성을 쓴 뒤, 강화된 공격'], ban: ['깃발 설치', '전쟁 깃발을 꽂아 둔 상태'], curse: ['저주·징표·고사', '적에게 저주, 징표, 고사가 걸린 상태'], etc: ['그 밖의 조건', '최근 처치, 근접한 적, 버프 등'] };
// 조건마다 켰을 때 오르는 DPS
function cnBox() {
  if (!X) return ''; const h = {}; for (const s of X.S) for (const m of s.L) if (m.c) h[m.g || 'etc'] = 1; const L = Object.keys(CNL).filter(k => k !== 'curse' && (h[k] || S.cn?.[k])); if (!L.length) return '';
  const c = rCx(), run = (k, v) => { const o = K.ON[k]; if (v) K.ON[k] = 1; else delete K.ON[k]; const x = K.calc(c.q, { boss: S.boss, q: S.q, uni: c.u, part }, c.L); if (o) K.ON[k] = o; else delete K.ON[k]; return x ? x.a.dps : 0; };
  return rP('상시 적용 조건', '적용 시 DPS', L.map(k => { const on = !!S.cn?.[k], d = run(k, 1) / Math.max(1, run(k, 0)) - 1, inc = !on && Math.abs(d) < .0005; return `<div class="zrr"><span class="gr">${CNL[k][0]}<small>${inc && IM?.cfg ? 'PoB 설정에 켜져 있어요' : CNL[k][1]}</small></span>${inc ? `<b class="dim">${IM?.cfg ? '이미 포함' : '변화 없음'}</b>` : `<b class="up">${spc(d)}</b><button class="btn zrsw${on ? ' on' : ''}" data-cn="${k}" aria-pressed="${on}">${on ? '켜짐' : '켜기'}</button>`}</div>`; }).join('') + '<p class="dim">켜면 예상 DPS와 추천에 바로 들어가요.</p>');
}
const phBox = () => { const n = X && X.a.sg; if (!(n > 1)) return ''; const O = [...new Set([1, Math.ceil(n / 4), Math.ceil(n / 2), Math.ceil(n * .75), n])], v = Math.min(S.ph || 1, n); return `<label>동시 적중 수<select id="d-ph">${opts(O.map(k => [k, k === n ? `${n}발 전부 (붙어서 쏠 때)` : k === 1 ? '1발 (기본, PoB와 같음)' : k === Math.ceil(n / 2) ? `${k}발 (절반)` : `${k}발`]), O.includes(v) ? v : O[0])}</select></label>`; };
document.addEventListener('change', e => { if (e.target.id !== 'd-ph') return; S.ph = +e.target.value; save(); draw1(); $('d-ph')?.focus(); });
const cnSync = () => { if (S.cn && typeof S.cn !== 'object') delete S.cn; for (const k in K.ON) delete K.ON[k]; for (const k in S.cn || {}) if (S.cn[k]) K.ON[k] = 1; K.ON.ph = S.ph || 0; K.ON.cf = IM && IM.cfg && Object.keys(IM.cfg).length ? IM.cfg : null; };
