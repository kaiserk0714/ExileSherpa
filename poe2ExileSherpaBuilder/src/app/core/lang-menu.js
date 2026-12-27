// ---- 언어 메뉴: PC에서는 국기만 나오는 목록을 쓴다. 실제 값은 숨긴 select#lang이 갖는다. 이름은 화면 읽기용 alt
const LGF = { ko: 'kr', en: 'gb' },
  lgImg = o => `<img src="${AT}flag-${LGF[o.value]}.svg" width="24" height="16" alt="${esc(o.text)}">`,
  lgOpen = (on, back) => {
    $('lgl').hidden = !on;
    $('lgb').setAttribute('aria-expanded', !!on);
    if (on) $('lgl').querySelector('[aria-selected=true]').focus();
    else if (back) $('lgb').focus();
  },
  lgDraw = () => {
    const s = $('lang'),
      now = s.selectedOptions[0];
    $('lgb').innerHTML = lgImg(now) + '<span aria-hidden="true">▾</span>';
    $('lgb').setAttribute('aria-label', `${$('lgn').textContent}: ${now.text}`);
    $('lgl').innerHTML = [...s.options].map(o => `<button role="option" tabindex="-1" data-lg="${o.value}" aria-selected="${o === now}">${lgImg(o)}</button>`).join('');
  };
$('lgb').onclick = () => lgOpen($('lgl').hidden);
$('lgn').onclick = () => $('lgb').focus();
$('lgl').onclick = e => {
  const b = e.target.closest('[data-lg]');
  if (!b) return;
  lgOpen(false, true);
  if (b.dataset.lg === $('lang').value) return;
  $('lang').value = b.dataset.lg;
  $('lang').dispatchEvent(new Event('change'));
};
$('lgw').addEventListener('keydown', e => {
  const L = [...$('lgl').children],
    open = !$('lgl').hidden,
    step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
  if (e.target === $('lang')) return;
  if (!open) {
    if (!step) return;
    lgOpen(true);
  } else if (e.key === 'Escape') {
    e.stopPropagation();
    lgOpen(false, true);
  } else if (e.key === 'Tab') {
    lgOpen(false, true);
    return;
  } else if (step) L[(L.indexOf(document.activeElement) + step + L.length) % L.length].focus();
  else if (e.key === 'Home') L[0].focus();
  else if (e.key === 'End') L[L.length - 1].focus();
  else return;
  e.preventDefault();
});
document.addEventListener('click', e => {
  if (!$('lgl').hidden && !e.target.closest('#lgw')) lgOpen(false);
});
