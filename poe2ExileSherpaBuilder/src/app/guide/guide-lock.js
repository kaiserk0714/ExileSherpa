// ---- 가이드 수정 비밀번호: 가이드 코드 안에 소금(ps)과 해시(pw)로 들어간다.
// 비밀번호가 걸린 가이드는 [작성 화면]·[가이드 초기화]를 누르면 비밀번호를 물어보고, 맞아야 들어간다. 안 걸면 누구나 수정할 수 있다
const GYOK = new Set(); // 이번에 비밀번호를 맞힌(또는 건) 해시
const gyLk = g => !!g?.pw && !GYOK.has(g.pw);
const gyPwX = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const gyPwH = async (ps, p) => gyPwX(await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${ps}:${p}`)));
// 비밀번호 창. m: 'ask' 묻기(작성 화면 들어가기), 'out' 코드 내보내기 전에 걸기·바꾸기·풀기. 결과: 'ok' | 'off' | 'keep' | ''
function gyPwDlg(m) {
  let d = $('gypw');
  if (!d) {
    document.body.insertAdjacentHTML('beforeend', '<dialog id="gypw" class="gy-pw" aria-labelledby="gypwh"></dialog>');
    d = $('gypw');
  }
  const g = gyG(),
    has = !!g.pw,
    ask = m === 'ask';
  d.innerHTML = `<form method="dialog"><h2 id="gypwh">${ask ? '수정 비밀번호' : '가이드 코드 내보내기'}</h2><p class="dim">${
    ask
      ? '이 가이드는 작성자가 수정 비밀번호를 걸어 두었어요. 비밀번호를 넣어야 작성 화면에 들어갈 수 있어요.'
      : has
        ? '이 가이드에는 수정 비밀번호가 걸려 있어요. 새 비밀번호를 넣으면 바뀌고, 비워 두면 지금 비밀번호 그대로 내보내요.'
        : '수정 비밀번호를 넣으면 코드를 받은 사람은 비밀번호를 알아야 수정할 수 있어요. 비워 두면 누구나 수정할 수 있어요. 잊은 비밀번호는 되찾을 수 없어요.'
  }</p><label>비밀번호 <input type="password" name="p" maxlength="64" autocomplete="${ask ? 'current-password' : 'new-password'}" placeholder="${ask ? '' : has ? '비우면 지금 비밀번호 그대로' : '비우면 비밀번호 없이'}"${ask ? ' required' : ''}></label><p class="gy-pwe" role="alert"></p><div class="gy-pwb">${!ask && has ? '<button type="button" class="btn rd" value="off">비밀번호 풀고 내보내기</button>' : ''}<span class="gr"></span><button type="button" class="btn" value="">취소</button><button type="submit" class="btn on" value="ok">${ask ? '확인' : '내보내기'}</button></div></form>`;
  const f = d.querySelector('form'),
    er = d.querySelector('.gy-pwe');
  return new Promise(res => {
    const end = v => {
      d.onclose = null;
      d.close();
      res(v);
    };
    d.onclose = () => res('');
    for (const b of d.querySelectorAll('button[type=button]'))
      b.onclick = () => {
        if (b.value !== 'off') return end('');
        delete g.pw;
        delete g.ps;
        gyStore();
        end('off');
      };
    f.onsubmit = async e => {
      e.preventDefault();
      const p = f.p.value;
      if (ask) {
        if (!p) return;
        if ((await gyPwH(g.ps, p)) !== g.pw) {
          er.textContent = '비밀번호가 맞지 않아요.';
          f.p.select();
          return;
        }
        GYOK.add(g.pw);
        return end('ok');
      }
      if (!p) return end('keep');
      g.ps = gyPwX(window.crypto.getRandomValues(new Uint8Array(16)));
      g.pw = await gyPwH(g.ps, p);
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
  // 코드 내보내기: 내보내기 전에 수정 비밀번호를 걸지 묻는다. 잠긴 남의 가이드는 비밀번호 그대로 내보낸다.
  // 비밀번호를 건 채로 내보내면 작성자 쪽 가이드도 수정 잠금(가이드 보기)으로 바뀐다
  const c0 = gyAct.copy;
  gyAct.copy = async (...a) => {
    if (!gyLk(gyG()) && !(await gyPwDlg('out'))) return;
    const r = await c0(...a),
      g = gyG();
    if (g.pw) {
      GYOK.delete(g.pw);
      if (!gyV) await gyAct.view();
    }
    guide();
    return r;
  };
}
