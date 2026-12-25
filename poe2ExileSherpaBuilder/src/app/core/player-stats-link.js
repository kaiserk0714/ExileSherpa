// ---- 계정 이름으로 캐릭터 찾기 (poe.ninja 화면을 연다)
{
  const f = $('acn'),
    go = $('acg'),
    up = () => {
      const m = f.value
        .trim()
        .replace(/\s*#\s*/, '#')
        .match(/^(.+)[#-](\d{3,6})$/);
      if (m) {
        go.href = `https://poe.ninja/ko/poe2/profile/${encodeURIComponent(m[1])}-${m[2]}`;
        go.classList.add('on');
        go.removeAttribute('aria-disabled');
        $('ace').textContent = '';
      } else {
        go.removeAttribute('href');
        go.classList.remove('on');
        go.setAttribute('aria-disabled', 'true');
      }
      return !!m;
    };
  try {
    f.value = localStorage.getItem('poe2acc') || '';
  } catch (e) {}
  up();
  f.addEventListener('input', up);
  f.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      e.preventDefault();
      go.click();
    }
  });
  go.addEventListener('click', e => {
    if (!up()) {
      e.preventDefault();
      $('ace').textContent = '닉네임 뒤의 #숫자까지 넣으세요. 예: 닉네임#1234';
      f.focus();
      return;
    }
    try {
      localStorage.setItem('poe2acc', f.value.trim());
    } catch (x) {}
  });
}
