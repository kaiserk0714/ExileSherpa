// 메뉴 이동. 가이드 탭으로 가면 구간 빌드를, 빌드 탭으로 가면 원래 빌드를 올린다
async function tabGo(v) {
  if (gyB) return;
  if (bootLater) {
    if (!GM && scView(v)) return;
    await bootRun();
  }
  scShow = '';
  // 다음 목표도 가이드 제작 메뉴라서, 빌드 보기에서 눌러도 가이드 구간 빌드로 연다
  const g = GTB[v] || ((v === 'gin' || v === 'lvl') && v);
  // 다음 목표(lvl)는 가이드 제작 메뉴 안에 있어서, 가이드 중이면 가이드 구간 빌드 그대로 연다
  if (GM ? ['gin', 'gq', 'help', 'news', 'lvl', 'sim', 'lab'].includes(v) : !g) {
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
    // 빌드 보기 장비 자료는 빌드 보기 전용 칸에 따로 보관한다
    BVM = { s: JSON.stringify(S), im: IM, pk: PK };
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
  // 가이드 장비가 빌드 보기 저장 칸에 덮이지 않게, 빌드 보기 장비를 다 불러올 때까지 저장을 막는다
  const b = BVM ? { ...JSON.parse(BVM.s), tab: v } : gyBase();
  BVX = 1;
  GM = 0;
  gyE = 0;
  mine = true;
  $('mine').classList.add('on');
  $('mine').setAttribute('aria-pressed', true);
  try {
    await gyState(b);
  } catch (e) {
    console.error(e);
  } finally {
    BVX = 0;
  }
  S.tab = v;
  save();
  gyFlush();
  tabs();
}
