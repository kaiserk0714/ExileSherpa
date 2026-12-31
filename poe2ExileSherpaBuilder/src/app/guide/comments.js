// ---- 코멘트
const gyFm = t => {
  if (!t || !t.trim()) return '';
  let u = 0,
    o = '';
  for (const l of t.split('\n')) {
    const m = l.match(/^\s*[-•]\s+(.*)/),
      h4 = l.match(/^\s*▶\s*(.+)/);
    if (h4) {
      if (u) {
        o += '</ul>';
        u = 0;
      }
      o += `<h4>${gyTx(h4[1])}</h4>`;
      continue;
    }
    if (m && !u) {
      o += '<ul>';
      u = 1;
    }
    if (!m && u) {
      o += '</ul>';
      u = 0;
    }
    // 빈 줄은 작성 화면처럼 한 줄 띄움으로 남긴다(맨 앞·연달은 빈 줄은 하나로)
    o += m ? `<li>${gyTx(m[1])}</li>` : l.trim() ? `<p>${gyTx(l)}</p>` : o && !o.endsWith('<i class="gy-bl"></i>') ? '<i class="gy-bl"></i>' : '';
  }
  o = o.replace(/(<i class="gy-bl"><\/i>)+$/, '');
  return `<div class="gy-fm">${o}${u ? '</ul>' : ''}</div>`;
};
const cmS = k => (plE() && (k === 'tree' || k.startsWith('n:')) ? gyG().sg[plK()] : gySg()),
  gyCm = (k, t, ph) => {
    const v = cmS(k).cm?.[k] || '';
    return gyV
      ? v.trim()
        ? `<div class="gy-cm"><b>${t}</b>${gyFm(v)}</div>`
        : ''
      : `<div class="gy-cm"><b>${t}</b>${gyEdH(`data-cm="${esc(k)}" aria-label="${esc(t)}"`, v, `${ph || '여기에 코멘트를 쓰세요'} (@를 치면 스킬 목록)`)}</div>`;
  };
let gyF = null;
const gyMark = e => {
  const t = e.target.closest?.('[data-cm]') || e.target;
  if (t?.dataset?.cm) gyF = { k: t.dataset.cm, a: t.selectionStart, b: t.selectionEnd, t: Date.now() };
  else if (e.type === 'focusin' || e.type === 'pointerdown') gyF = null;
};
for (const t of ['focusin', 'keyup', 'input', 'pointerdown', 'pointerup']) document.addEventListener(t, gyMark);
// 다시 그려도 쓰던 자리를 지킨다
const gyBack = () => {
  if (!gyF || (document.activeElement && document.activeElement !== document.body)) return;
  const t = document.querySelector(`#t-${S.tab} [data-cm="${CSS.escape(gyF.k)}"]`);
  if (t) {
    const { a, b } = gyF;
    t.focus({ preventScroll: true });
    t.setSelectionRange(a, b);
  }
};
document.addEventListener('input', e => {
  const t = e.target,
    d = t.dataset || {};
  if (!GM) return;
  if (d.it) {
    const g = gyG();
    g.it = { ...g.it, [d.it]: t.value };
    gyStore();
  } else if (d.cm) {
    const s = cmS(d.cm);
    s.cm = { ...s.cm, [d.cm]: t.value };
    gyStore();
  } else if (d.ald) {
    const z = (d.g !== undefined && gyG().sg[+d.g] ? gyG().sg[+d.g] : gySg()).alt?.[d.ald]?.[+d.i];
    if (z) {
      z.d = t.value;
      gyStore();
    }
  } else if (d.gf === 'n') {
    gyG().n = t.value;
    gyStore();
  } else if (d.gf === 'sn') {
    gySg().n = t.value;
    const b = document.querySelector(`[data-gd="seg"][data-v="${gyQ}"] small`);
    if (b) b.textContent = (t.value ? `${t.value}, ` : '') + gyNm(gySg());
    gyStore();
  }
});
