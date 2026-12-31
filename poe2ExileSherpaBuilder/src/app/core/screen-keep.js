// 빌드 보기 화면을 빌드 내용·사이트 버전 해시와 함께 이 PC(IndexedDB poe2keep, 키 build)에 저장한다. 해시가 같으면 계산 없이 저장된 화면을 보여 준다
let scRec = null,
  scShow = '',
  scT = 0;
const scId = t => t + (t === 'dps' ? ':' + (S.dm || 'dps') : '');
const scDb = (w, v) =>
  keepDb()
    .then(
      db =>
        new Promise((ok, no) => {
          const st = db.transaction('kv', w ? 'readwrite' : 'readonly').objectStore('kv'),
            q = w ? st.put(v, 'build') : st.get('build');
          q.onsuccess = () => (db.close(), ok(q.result));
          q.onerror = no;
        })
    )
    .catch(() => null);
const scLoad = async () => {
  const o = await scDb(0);
  scRec = o && o.k === hdTag() ? o : { k: hdTag(), tabs: {} };
  if (bootLater) scMenu();
};
// 왼쪽 메뉴의 경고 숫자는 계산해야 나와서, 저장해 둔 숫자를 붙인다
const scMenu = () => {
  for (const [v, h] of Object.entries(scRec?.menu || {})) {
    const b = $('b-' + v);
    if (b && !b.querySelector('.mw')) b.insertAdjacentHTML('beforeend', h);
  }
};
const scSave = () => {
  if (GM || bootLater || scShow || !r) return;
  clearTimeout(scT);
  scT = setTimeout(() =>
    (window.requestIdleCallback || setTimeout)(() => {
      const t = curT(),
        el = $('t-' + t),
        k = hdTag();
      if (GM || bootLater || scShow || !el || el.hidden || t === 'tree' || !/^(asc|gem|gear|ws|chk|dps|def)$/.test(t)) return;
      if (!scRec || scRec.k !== k) scRec = { k, tabs: {} };
      scRec.tabs[scId(t)] = el.innerHTML;
      scRec.menu = Object.fromEntries([...$('tabs').querySelectorAll('button[data-v]')].map(b => [b.dataset.v, [...b.children].map(c => c.outerHTML).join('')]).filter(z => z[1]));
      scDb(1, scRec);
    })
  );
};
// 저장된 화면이 있으면 그것을 보여 주고 true. 패시브 트리는 캔버스라 저장하지 않는다
const scView = v => {
  const t = v === 'chk' ? (/^(chk|dps|def)$/.test(S.tab) ? S.tab : 'chk') : v,
    h = scRec?.k === hdTag() && scRec.tabs[scId(t)];
  if (!h) return false;
  S.tab = t;
  tabs();
  scMenu();
  $('t-' + t).innerHTML = h;
  scShow = t;
  return true;
};
// 저장된 화면이나 미뤄 둔 화면에서 무언가를 누르거나 바꾸면, 먼저 빌드를 계산하고 실제 화면으로 바꾼다
// 휴대폰 메뉴 버튼(#mbar), 선택 칸 모음 버튼(#mfb), 패치 노트는 화면만 여닫으므로 첫 터치를 가로채지 않는다
for (const ev of ['click', 'input', 'change'])
  document.addEventListener(
    ev,
    e => {
      if (!bootLater || !e.target.closest || e.target.closest('#tabs, #bd, #usr, #lang, dialog, #mbar, #mfb, #t-news')) return;
      if (!e.target.closest('#main, #top, #head')) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      bootRun().then(() => {
        scShow = '';
        tabs();
      });
    },
    true
  );
{
  const t0 = tabs;
  tabs = function () {
    t0();
    scSave();
  };
}
// 화면이 바뀌면 다 그린 뒤 저장한다
new MutationObserver(scSave).observe($('main'), { childList: true, subtree: true });
