// 메뉴 이동. 가이드 탭으로 가면 구간 빌드를, 빌드 탭으로 가면 원래 빌드를 올린다
async function tabGo(v) {
  if (gyB) return;
  if (bootLater) {
    if (!GM && scView(v)) return;
    await bootRun();
  }
  scShow = '';
  const g = GTB[v] || (v === 'gin' && v);
  if (GM ? ['gin', 'gq', 'help', 'news'].includes(v) : !g) {
    S.tab = v;
    if (GM) {
      gyStore();
    } else save();
    tabs();
    return;
  }
  if (g) {
    S.tab = g;
    if (GM) {
      gyStore();
      tabs();
      return;
    }
    S.tab = curT();
    {
      const t = S.tab;
      S.tab = 'dps';
      save();
      S.tab = t;
    }
    BVM = [IM, PK, S.pob, S.p0];
    GM = 1;
    gyLoad();
    if (!gyV) {
      mine = false;
      $('mine').classList.remove('on');
      $('mine').setAttribute('aria-pressed', false);
    }
    await gyOpenSeg();
    return;
  }
  gyFlush();
  GM = 0;
  gyE = 0;
  mine = true;
  $('mine').classList.add('on');
  $('mine').setAttribute('aria-pressed', true);
  S.tab = v;
  tabs();
  const b = gyBase();
  try {
    await gyState(b);
  } catch (e) {
    console.error(e);
  }
  S.tab = v;
  save();
  gyFlush();
  tabs();
}
