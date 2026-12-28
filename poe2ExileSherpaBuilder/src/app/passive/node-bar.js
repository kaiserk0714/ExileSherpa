// 패시브 화면 오른쪽 위: 추천 패시브 채우기, 뒤로가기
{
  const i0 = info;
  info = function () {
    i0.apply(this, arguments);
    if (!r || S.nw) return;
    if (GM && (gyV || gyE)) {
      $('gpH').innerHTML = '';
      return;
    }
    if (plE()) {
      $('gpH').innerHTML = `<div class="nbar"><button class="btn go" data-nf="all">추천 패시브 채우기</button></div>`;
      return;
    }
    const g = GM ? gpNow() : null,
      full = (g ? g.C.length + Math.max(g.A.length, g.B.length) : nodes.length) >= lvP(S.lv);
    const nb = `<div class="nbar"><button class="btn" data-nf="p"${full || (GM && S.nm) ? ' disabled' : ''}>추천 패시브 채우기</button>${g && !IM && !S.nm && S.lv >= SPL9 ? (g.A.length || g.B.length ? '<button class="btn" data-nf="j">세트 합치기</button>' : '<button class="btn" data-nf="s">세트 1·2로 나누기</button>') : ''}${GM && gyG().op && !IM ? '<button class="btn" data-nf="m">단계로 합치기</button>' : ''}<button class="btn" data-nb="p"${nbHas('p') ? '' : ' disabled'}>뒤로가기</button></div>`;
    if (GM) $('gpH').innerHTML = nb;
    else if (!$('tfx').querySelector('.rpv')) $('tfx').querySelector('.pb')?.insertAdjacentHTML('afterbegin', nb);
  };
  const t0 = $('tip').onclick;
  $('tip').onclick = e => {
    const a = e.target.dataset.a,
      b = [...nodes];
    if (!a) return;
    t0(e);
    nbPut('p', { C: b }, { C: nodes });
    if (!IM) {
      S.gp = { at: {}, ...S.gp, n: [...nodes] };
      save();
    }
    info();
  };
}
