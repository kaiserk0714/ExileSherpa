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
      $('gpH').innerHTML = `<div class="nbar"><button class="btn go" data-nf="all">추천 패시브 채우기</button><button class="btn" data-nf="prv"${plK() > 0 ? '' : ' disabled'} title="바로 앞 구간의 패시브를 이 구간에 그대로 덮어써요">이전 구간 패시브 가져오기</button><button class="btn" data-nb="p"${plUok() ? '' : ' disabled'} title="패시브를 바꾸기 전으로 한 단계 되돌려요">되돌리기</button></div>`;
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
  // 노드를 뺄 때 뒤에 이어진 세트 전용 노드가 같이 빠지면 먼저 묻는다
  const t1 = $('tip').onclick;
  $('tip').onclick = e => {
    if (e.target.dataset.a !== 'del' || GM || !SETS() || !nodes.includes(sel)) return t1(e);
    const id = sel,
      s = new Set(nodes);
    s.delete(id);
    const k = pReach(s),
      c = setCut(nodes.filter(i => k.has(i)));
    setAsk(c, new Set([id]), () => {
      sel = id;
      t1({ target: { dataset: { a: 'del' } } });
      const w = S.ws;
      setKeep(c);
      if (S.ws !== w) {
        save();
        draw1();
        info();
        paint();
      }
    }, nodes.filter(i => !k.has(i)).length);
  };
}
