// ---- 가이드 수정 비밀번호: 가이드 코드 안에 소금(ps)과 해시(pw)로 들어간다.
// 비밀번호가 걸린 가이드는 [작성 화면]·[가이드 초기화]를 누르면 비밀번호를 물어보고, 맞아야 들어간다. 안 걸면 누구나 수정할 수 있다
const GYOK = new Set(); // 이번에 비밀번호를 맞힌(또는 건) 해시
const gyLk = g => !!g?.pw && !GYOK.has(g.pw);
const gyPwX = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const gyPwH = async (ps, p) => gyPwX(await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${ps}:${p}`)));
// 비밀번호 창. m: 'ask' 묻기, 'set' 걸기·바꾸기·풀기. 결과: 'ok' | 'off' | ''
function gyPwDlg(m) {
  let d = $('gypw');
  if (!d) {
    document.body.insertAdjacentHTML('beforeend', '<dialog id="gypw" class="gy-pw" aria-labelledby="gypwh"></dialog>');
    d = $('gypw');
  }
  const g = gyG(),
    has = !!g.pw;
  d.innerHTML = `<form method="dialog"><h2 id="gypwh">${m === 'ask' ? '수정 비밀번호' : has ? '수정 비밀번호 바꾸기' : '수정 비밀번호 걸기'}</h2><p class="dim">${
    m === 'ask' ? '이 가이드는 작성자가 수정 비밀번호를 걸어 두었어요. 비밀번호를 넣어야 작성 화면에 들어갈 수 있어요.' : '비밀번호는 가이드 코드 안에 함께 들어가요. 코드를 받은 사람은 비밀번호를 알아야 수정할 수 있어요. 잊으면 되찾을 수 없어요.'
  }</p><label>비밀번호 <input type="password" name="p" maxlength="64" autocomplete="${m === 'ask' ? 'current-password' : 'new-password'}" required></label>${
    m === 'ask' ? '' : '<label>한 번 더 <input type="password" name="q" maxlength="64" autocomplete="new-password" required></label>'
  }<p class="gy-pwe" role="alert"></p><div class="gy-pwb">${m !== 'ask' && has ? '<button type="button" class="btn rd" value="off">비밀번호 풀기</button>' : ''}<span class="gr"></span><button type="button" class="btn" value="">취소</button><button type="submit" class="btn on" value="ok">${m === 'ask' ? '확인' : '저장'}</button></div></form>`;
  const f = d.querySelector('form'),
    er = d.querySelector('.gy-pwe');
  return new Promise(res => {
    const end = v => {
      d.close();
      res(v);
    };
    d.onclose = () => res('');
    for (const b of d.querySelectorAll('button[type=button]'))
      b.onclick = async () => {
        if (b.value !== 'off') return end('');
        if (gyLk(g)) return (er.textContent = '먼저 작성 화면에 들어간 뒤 풀 수 있어요.');
        delete g.pw;
        delete g.ps;
        gyStore();
        end('off');
      };
    f.onsubmit = async e => {
      e.preventDefault();
      const p = f.p.value;
      if (!p) return;
      if (m === 'ask') {
        if ((await gyPwH(g.ps, p)) !== g.pw) {
          er.textContent = '비밀번호가 맞지 않아요.';
          f.p.select();
          return;
        }
        GYOK.add(g.pw);
        return end('ok');
      }
      if (p !== f.q.value) {
        er.textContent = '두 비밀번호가 달라요.';
        f.q.select();
        return;
      }
      g.ps = gyPwX(window.crypto.getRandomValues(new Uint8Array(16)));
      g.pw = await gyPwH(g.ps, p);
      GYOK.add(g.pw);
      gyStore();
      end('ok');
    };
    d.showModal();
    f.p.focus();
  });
}
{
  // [작성 화면]·[가이드 초기화]는 잠긴 가이드면 비밀번호부터
  for (const k of ['edit', 'reset']) {
    const f0 = gyAct[k];
    gyAct[k] = async (...a) => {
      if (gyLk(gyG()) && (await gyPwDlg('ask')) !== 'ok') return;
      return f0(...a);
    };
  }
  gyAct.pw = async () => {
    if (gyLk(gyG()) && (await gyPwDlg('ask')) !== 'ok') return;
    const r = await gyPwDlg('set');
    if (r === 'ok') say('수정 비밀번호를 걸었어요. 가이드 코드를 다시 내보내야 코드에도 들어가요.');
    else if (r === 'off') say('수정 비밀번호를 풀었어요. 이제 누구나 수정할 수 있어요.');
    guide();
  };
}
