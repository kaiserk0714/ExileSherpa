// ---- 입력
// 오래 걸리는 계산은 '계산 중'을 먼저 그린 뒤에 한다
// pre: 먼저 기다릴 계산 (가이드)
const later = (f, pre) => {
  busy(1);
  requestAnimationFrame(() =>
    setTimeout(async () => {
      try {
        if (pre) await pre();
        f();
      } finally {
        busy(-1);
      }
    }, 0)
  );
};
const pickEl = (id, f) =>
  $(id).addEventListener('click', e => {
    const b = e.target.closest('button[data-v]');
    if (b && !b.disabled) f(b.dataset.v);
  });
pickEl('tabs', v => tabGo(v));
$('tabs').onkeydown = e => {
  const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 1, ArrowUp: -1 }[e.key];
  if (!d) return;
  e.preventDefault();
  const i = TABS.findIndex(t => t[0] === curT());
  let j = i;
  do j = (j + d + TABS.length) % TABS.length;
  while ($('b-' + TABS[j][0]).hidden);
  tabGo(TABS[j][0]).then(() => $('b-' + curT())?.focus());
};

const pop = o => {
  $('skp').hidden = !o;
  $('skb').setAttribute('aria-expanded', o);
  if (o) {
    $('skq').value = '';
    list();
    $('skq').focus();
  }
};
$('skb').onclick = () => pop($('skp').hidden);
document.addEventListener('pointerdown', e => {
  if (!e.target.closest('#skw,#ws1p')) pop(false);
});
$('skw').addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    pop(false);
    $('skb').focus();
  }
});
$('more').onclick = () => {
  const o = $('form').classList.toggle('open');
  $('more').setAttribute('aria-expanded', o);
};
// 창 뒤를 눌러도 포커스는 열린 창에 남긴다
document.addEventListener('mousedown', e => {
  const t = e.target;
  if (t.id === 'wsB' || t.id === 'gW' || t.classList?.contains('gv-ov') || (t.matches?.('dialog[open]') && t === document.activeElement?.closest('dialog'))) e.preventDefault();
});
// 창에 넣은 내용이 있으면 닫기 전에 묻는다
const lvDirty = new Set(),
  lvText = { dlg: 'dlgt', gyd: 'gyt', svd: 'svn' },
  lvOpen = () => [...document.querySelectorAll('dialog[open]')].pop(),
  lvHas = d => !!d && (lvText[d.id] ? !!$(lvText[d.id]).value.trim() : lvDirty.has(d) && (d.id !== 'amd' || !!d.querySelector('#am-t'))),
  lvStay = e => {
    if (!lvHas(lvOpen()) || window.confirm('창을 닫으면 입력한 내용이 사라집니다. 닫을까요?')) return;
    e.preventDefault();
    e.stopImmediatePropagation();
  };
for (const t of ['input', 'change', 'click'])
  document.addEventListener(
    t,
    e => {
      const d = e.target.closest?.('dialog');
      if (!d) return;
      if (d.id === 'aud' ? t !== 'click' && e.target.matches('input')
          : d.id === 'tbd' ? e.target.closest('#tbb,#tbi,#tbm,#tbr') : d.querySelector('[data-am]') && e.target.closest(t === 'click' ? '[data-am]:not([data-am="x"],[data-am="pw"])' : 'select,input,textarea'))
        lvDirty.add(d);
    },
    true
  );
document.addEventListener('close', e => lvDirty.delete(e.target), true);
window.addEventListener('click', e => e.target.closest?.('#dlgx,#gydx,#svx,[data-am="x"],[data-tbx],[data-aux]') && lvStay(e), true);
window.addEventListener('keydown', e => e.key === 'Escape' && lvStay(e), true);
window.addEventListener('beforeunload', e => lvHas(lvOpen()) && e.preventDefault());
const chg = (id, f) => {
  $(id).onchange = e => f(e.target.value);
};
const DEF = {
  Warrior: 'Earthquake',
  Duelist: 'Cyclone',
  Mercenary: 'Explosive Grenade',
  Ranger: 'Lightning Arrow',
  Huntress: 'Lightning Spear',
  Shadow: 'Viper Strike',
  Monk: 'Tempest Flurry',
  Witch: 'Essence Drain',
  Sorceress: 'Spark',
  Druid: 'Furious Slam'
};
// 고른 전직이 지금 스킬을 안 쓰면 그 전직이 가장 많이 쓰는 스킬로 바꾼다
function topSkill() {
  const c = D.C[S.cls].n,
    H = (E.HOME[c] || []).slice(0, 3),
    g = D.G[S.main];
  if (g && E.isMain(g) && E.weaponsFor(g, c, S.asc).some(w => H.includes(w))) return false;
  const i = D.G.findIndex(g => g.n === DEF[c]);
  if (i < 0 || i === S.main) return false;
  S.main = i;
  return true;
}
const swap = k => {
  S.weapon = '';
  if (GM && S.nm) {
    S.main = D.G.findIndex(g => g.n === DEF[D.C[S.cls].n]);
    form();
    later(() => gyGen(k), () => bgGuide(k !== 'cls'));
    return;
  }
  const t = topSkill();
  form();
  later(
    () => {
      gyGen(k + (t ? ' skl' : ''));
      if (t) say(`${gn(r.P.g)} 스킬로 맞췄어요. 주력 스킬에서 바꿀 수 있어요.`);
    },
    () => bgGuide(k !== 'cls')
  );
};
chg('cls', v => {
  if (S.nw) {
    if (v === '') return;
    S.nw = 2;
    S.cls = +v;
    S.asc = D.C[S.cls].as_[0][0];
    save();
    form();
    $('asc').focus();
    return;
  }
  S.cls = +v;
  S.asc = D.C[S.cls].as_[0][0];
  swap('cls');
});
chg('asc', v => {
  if (S.nw) {
    if (v === '') return;
    S.nw = 3;
    S.asc = v;
    const c = D.C[S.cls].n;
    S.main = Math.max(
      0,
      D.G.findIndex(g => g.n === DEF[c])
    );
    S.weapon = '';
    save();
    form();
    pop(true);
    return;
  }
  S.asc = v;
  swap('asc');
});
chg('sty', v => {
  S.style = v;
  if (S.nw) return save();
  later(
    () => (IM ? gen(1) : gyGen('sty')),
    () => bgGuide(1)
  );
});
chg('lang', v => {
  S.lang = v;
  if (GM) {
    gyStore();
    try {
      localStorage.setItem('poe2gen', JSON.stringify({ ...JSON.parse(localStorage.getItem('poe2gen') || '{}'), lang: v }));
    } catch (e) {}
  } else save();
  try {
    sessionStorage.setItem('lgv', v);
  } catch (e) {}
  location.reload();
});
pickEl('skl', v => {
  if (!lvG(gemLv(D.G[+v]))) {
    lvSay(gn(D.G[+v]), gemLv(D.G[+v]));
    return;
  }
  if (IM && !IM.mains.has(D.G[+v].n) && mnOk(D.G[+v]) && mnW(D.G[+v])) {
    ws1Back();
    pop(false);
    later(() => mainSet(D.G[+v].n));
    return;
  }
  const w1 = $('skp').parentNode.id === 'ws1p';
  ws1Back();
  pop(false);
  jcAsk(D.G[+v], () => {
    const k = IM && IM.mains.has(D.G[+v].n);
    S.main = +v;
    if (!k) S.weapon = GM && S.nm && S.ri?.['Weapon 1']?.on && wCan(D.G[+v], r.P.weapon) ? r.P.weapon : '';
    form();
    if (!w1) $('skb').focus();
    later(
      () => (k ? gen(1) : gyGen('skl')),
      () => bgGuide(!IM || k)
    );
  });
});
$('skq').oninput = list;
$('wep').onchange = e => {
  const [w, d] = wVal(e.target.value);
  S.weapon = w;
  if (d !== undefined) S.du = d;
  later(
    () => {
      gyGen('wep');
      form();
    },
    () => bgGuide(!IM)
  );
};
// 목표 레벨 목록: 20~100, 가이드 구간이 더 낮으면 그 레벨부터
function lvSet() {
  const e = $('lv'),
    a = Math.min(20, S.lv);
  if (+e.options[0]?.value !== a) e.innerHTML = Array.from({ length: 101 - a }, (_, i) => `<option>${a + i}</option>`).join('');
  e.value = S.lv;
}
$('lv').onchange = e => {
  S.lv = +e.target.value;
  if (S.nw) return save();
  later(
    () => gen(IM ? 1 : 0),
    () => bgGuide(IM ? 1 : 0)
  );
};
