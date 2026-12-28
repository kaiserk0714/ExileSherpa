// ---- 퀘스트 보상: 불러온 PoB 빌드가 받은 퀘스트 보상을 지도 가운데 원(공식 좌표)과 빌드 보기 오른쪽 '퀘스트 보상' 탭에 보여 준다
// 노드 번호 → [장(6은 탐험 일지), 이름, 할 일, 지역, {고른 효과 번호: 이름}]
const QRW = {
  34570: [1, '겨울 늑대의 머리', '썩은 무리의 베이라 처치', '클리어펠'],
  46213: [1, '젬꽃 해골', '연무 속의 왕 처치', '프레이쏜'],
  17386: [1, '양초덩어리의 정수', '살아있는 의례 양초덩어리 처치', '오검 저택'],
  22820: [2, '혈족 유물', '유물을 제단에 바치기', '거신의 계곡', { 59392: '카발라 혈족 유물', 53229: '태양 혈족 유물' }],
  49308: [2, '가루칸의 자매들', '가루칸의 자매들 성소 활성화', '데샤르의 첨탑'],
  52660: [3, '독액 영약', '독액을 세르비에게 전달', '독액 지하실', { 51539: '돌의 독액 영약', 1322: '장막의 독액 영약', 23584: '명상의 독액 영약' }],
  49123: [3, '화염 핵', '잔류하는 검은턱 처치', '지콰니의 기계실'],
  14354: [3, '마석부패 두개골', '습지대 마녀 이그나두크 처치', '아자크 습지대'],
  61963: [4, '선조의 가르침', '상어 지느러미를 카이마나에게 전달', '와카파누 섬'],
  64768: [4, '정의의 여신', '예배당의 정의의 여신 활성화', '버려진 감옥'],
  9654: [4, '히네코라의 눈', '침묵의 전당에서 참배', '히네코라의 눈'],
  30762: [4, '타호아의 문신', '시험 3개 통과', '죽음의 전당', { 27836: '타호아의 민첩 문신', 24890: '타호아의 번개 문신' }],
  61559: [4, '타살리오의 문신', '시험 3개 통과', '죽음의 전당', { 29191: '타살리오의 지능 문신', 37405: '타살리오의 냉기 문신' }],
  7855: [4, '나마후의 문신', '시험 3개 통과', '죽음의 전당', { 28411: '나마후의 힘 문신', 47471: '나마후의 화염 문신' }],
  48343: [5, '수수께끼의 시약', '바퀴벌레 둥지를 없애고 엘위니언과 대화', '수로'],
  55625: [5, '젬껍질 해골', '역병의 심장 파괴', '역병 걸린 지하실'],
  57906: [6, '메드베드의 은혜', '탐험 일지', ''],
  44745: [6, '보라나의 은혜', '탐험 일지', ''],
  7753: [6, '우트레드의 은혜', '탐험 일지', '']
};
// 레벨링 가이드: 구간 끝 레벨까지의 필수 퀘스트를 다 깬 것으로 본다(필수 퀘스트 화면과 같은 지역 레벨)
const QLV = { 34570: 2, 46213: 11, 17386: 15, 22820: 21, 49308: 30, 52660: 35, 49123: 37, 14354: 40, 61963: 46, 64768: 46, 9654: 46, 30762: 47, 61559: 47, 7855: 47, 48343: 55, 55625: 58 };
let qSel = null,
  qHov = null;
const qOn = () => !!((IM || GM) && KOI?.Q && taOK() && TA.d.qn),
  qPk = i => (IM ? IM.pick[i] : undefined),
  qHas = i => (IM ? IM.q.includes(i) : QLV[i] !== undefined && QLV[i] <= S.lv),
  qKo = l => (/^\+\d+ to Spirit$/.test(l) ? T(`정신력 +${parseInt(l.slice(1))}`, l) : koL(l)).replace(/^(.*?) (\d+)%$/, (m, a, b) => (/저항$/.test(a) ? `${a} +${b}%` : m)),
  // 받은 보상은 고른 효과까지, 안 받았으면 고정 효과만(고르는 보상은 null)
  qEf = i => (qHas(i) && (qPk(i) !== undefined || !Object.keys(KOI.Q[i][1]).length) ? [...KOI.Q[i][0], ...(KOI.Q[i][1][qPk(i)] || [])] : KOI.Q[i][0].length ? KOI.Q[i][0] : null),
  qOpt = i => Object.values(KOI.Q[i][1]).map(L => L.map(qKo).join(', ')),
  qPic = i => {
    const z = TA.d.qn[i],
      p = qHas(i) && z[3][qPk(i)];
    return p || z[2];
  },
  qNm = i => (qHas(i) && QRW[i][4]?.[qPk(i)]) || QRW[i][1],
  qN = () => Object.keys(QRW).filter(i => QRW[i][0] < 6 && qHas(+i)).length,
  qIcH = (i, w) => {
    const f = TA.d.f['quest-art'][(qHas(i) ? 'on:' : 'off:') + qPic(i)],
      s = w / f[2],
      z = TA.d.sz['quest-art'];
    return `<span class="qic" style="width:${w}px;height:${w}px;background:url('${AT}tree/quest-art.webp?v=${TA.d.v['quest-art']}') ${-f[0] * s}px ${-f[1] * s}px / ${z[0] * s}px ${z[1] * s}px no-repeat"></span>`;
  };
// 지도: PoB처럼 바탕 원 위에 그림. 안 받은 1~5장 보상은 노란 느낌표
function qDraw() {
  if (!qOn()) return;
  const z = vw.z;
  for (const k in QRW) {
    const i = +k,
      [x0, y0] = TA.d.qn[i],
      x = sx({ x: x0 }),
      y = sy({ y: y0 }),
      o = qHas(i),
      w = 228 * z;
    taSpr('quest-art', o ? 'bg:bonusbgbuttonhover' : 'bg:bonusbg', x, y, w);
    taSpr('quest-art', (o ? 'on:' : 'off:') + qPic(i), x, y, 202 * z);
    if (!o && QRW[i][0] < 6) {
      const s = Math.max(7, 36 * z),
        X = x + w * 0.33,
        Y = y - w * 0.33;
      cx.fillStyle = '#ffd36a';
      cx.strokeStyle = '#111';
      cx.lineWidth = 1.5;
      cx.beginPath();
      cx.moveTo(X, Y - s);
      cx.lineTo(X + s, Y + s * 0.8);
      cx.lineTo(X - s, Y + s * 0.8);
      cx.closePath();
      cx.fill();
      cx.stroke();
      cx.fillStyle = '#111';
      cx.font = `700 ${Math.round(s * 1.3)}px sans-serif`;
      cx.textAlign = 'center';
      cx.textBaseline = 'middle';
      cx.fillText('!', X, Y + s * 0.15);
    }
    if (qSel === i) {
      cx.strokeStyle = '#fff';
      cx.lineWidth = 3;
      cx.beginPath();
      cx.arc(x, y, w / 2 + 3, 0, 7);
      cx.stroke();
    }
  }
}
const qHit = (x, y) => {
  if (!qOn()) return null;
  for (const k in QRW) {
    const [x0, y0] = TA.d.qn[k];
    if (Math.hypot(sx({ x: x0 }) - x, sy({ y: y0 }) - y) < Math.max(10, 114 * vw.z)) return +k;
  }
  return null;
};
// 지도 위 설명창
function qPop() {
  $('qpop')?.remove();
  const i = qSel ?? qHov;
  if (i == null || !qOn() || S.tab !== 'tree') return;
  const a = QRW[i],
    o = qHas(i),
    e = qEf(i),
    t = document.createElement('div'),
    [x0, y0] = TA.d.qn[i],
    nk = Object.keys(KOI.Q[i][1]).length;
  t.id = 'qpop';
  t.className = 'qpop';
  t.innerHTML = `<div class="qph">${qIcH(i, 52)}<b>${esc(qNm(i))}</b> <span class="tg${o ? ' t2' : ''}">${o ? '받음' : '안 받음'}</span></div><ul>${(e ? e.map(qKo) : qOpt(i)).map(l => `<li>${esc(l)}</li>`).join('')}</ul>${e ? '' : `<p class="qw">${nk}개 중 하나를 고르는 보상이에요.</p>`}${GM ? `<p class="dim">${o ? `${S.lv}레벨 구간까지 받는 보상이에요.` : `지역 ${QLV[i] ?? '-'}레벨 퀘스트라 이 구간에서는 아직 못 받아요.`}</p>` : ''}<h4>얻는 곳</h4><p>${a[0] < 6 ? `${a[0]}장 ${esc(a[3])}<br>` : ''}${esc(a[2])}</p>${o && nk > 1 && qPk(i) !== undefined ? `<h4>고르지 않은 보상</h4><p class="dim">${Object.entries(KOI.Q[i][1])
    .filter(q => +q[0] !== qPk(i))
    .map(q => esc(q[1].map(qKo).join(', ')))
    .join('<br>')}</p>` : ''}`;
  $('t-tree').querySelector('.cvb').append(t);
  const X = sx({ x: x0 }),
    Y = sy({ y: y0 }),
    w = 130 * vw.z;
  t.style.left = (X < cv.clientWidth / 2 ? Math.max(12, X - w - t.offsetWidth - 4) : Math.min(cv.clientWidth - t.offsetWidth - 12, X + w + 16)) + 'px';
  t.style.top = Math.max(60, Math.min(cv.clientHeight - t.offsetHeight - 12, Y - 60)) + 'px';
}
// 오른쪽 목록
function qList() {
  const P = $('nl').parentNode;
  P.classList.add('qpar');
  let d = $('qlst');
  if (!d) {
    d = document.createElement('div');
    d.id = 'qlst';
    P.append(d);
  }
  const n = qN();
  let h = `<div class="qh"><b class="gr">받은 보상 ${n}개</b>${n < 16 ? `<span class="qw">안 받은 보상 ${16 - n}개</span>` : '<span class="up">모두 받음</span>'}</div>`;
  for (let k = 1; k <= 6; k++) {
    const R = Object.keys(QRW)
      .map(Number)
      .filter(i => QRW[i][0] === k);
    h += `<div class="qa"><span>${k < 6 ? `${k}장` : '탐험 일지'}</span><small>${R.filter(qHas).length}/${R.length}</small></div>`;
    for (const i of R) {
      const o = qHas(i),
        e = qEf(i),
        t = e ? e.map(qKo).join(', ') : `${qOpt(i).length}개 중 하나 고르기`;
      h += `<button class="qr${o ? '' : ' no'}" data-qr="${i}" aria-pressed="${qSel === i}" title="${esc(t)}">${qIcH(i, 29)}<b>${esc(t)}</b><small class="${o || k > 5 ? '' : 'qw'}">${o ? (k < 6 ? esc(QRW[i][3]) : esc(QRW[i][1])) : k < 6 ? '안 받음' : esc(QRW[i][1])}</small></button>`;
    }
  }
  d.innerHTML = h;
}
function qGo(i) {
  qSel = qSel === i ? null : i;
  if (qSel != null) {
    sel = null;
    tip(null);
  }
  if (bvK === 2) qList();
  qPop();
  paint();
}
// 탭을 누르면 지도 가운데 원으로 옮긴다
function qFit() {
  vw = { x: 0, y: 0, z: Math.min(W, H) / 4200, ok: 1 };
  paint();
}
{
  const r0 = render;
  render = function () {
    const v = r0.apply(this, arguments);
    qDraw();
    return v;
  };
  const u0 = bvUp;
  bvUp = function () {
    const v = u0.apply(this, arguments);
    const q = bvOn() && qOn();
    if (!q && bvK === 2) bvK = 0;
    document.body.classList.toggle('bvq', q && bvK === 2);
    if (q) {
      $('bvT').classList.add('q3');
      $('bvT').querySelectorAll('[data-bv]').forEach(b => {
        b.classList.toggle('on', +b.dataset.bv === bvK);
        b.setAttribute('aria-selected', +b.dataset.bv === bvK);
      });
      $('bvT').insertAdjacentHTML('beforeend', `<button role="tab" data-bv="2" class="${bvK === 2 ? 'on' : ''}" aria-selected="${bvK === 2}">퀘스트 보상 <small>${qN()}/16</small></button>`);
      if (bvK === 2) qList();
    } else $('bvT').classList.remove('q3');
    return v;
  };
  const g0 = bvGo;
  bvGo = function (k) {
    const w = bvK;
    const v = g0.apply(this, arguments);
    if (k === 2 && w !== 2) qFit();
    if (k !== 2) {
      qSel = null;
      qPop();
    }
    return v;
  };
  const t0 = tip;
  tip = function (n) {
    const v = t0.apply(this, arguments);
    if (n) {
      qSel = qHov = null;
      $('qpop')?.remove();
    }
    return v;
  };
}
$('t-tree').addEventListener('click', e => {
  const b = e.target.closest('[data-qr]');
  if (b) qGo(+b.dataset.qr);
});
cv.addEventListener('pointermove', e => {
  if (pts.size || qSel != null) return;
  const h = qHit(...at(e));
  if (h !== qHov) {
    qHov = h;
    if (h != null) cv.style.cursor = 'pointer';
    qPop();
  }
});
cv.addEventListener('pointerup', e => {
  if (mv >= 6) return;
  const h = qHit(...at(e));
  if (h != null) qGo(h);
  else if (qSel != null) {
    qSel = null;
    qPop();
    if (bvK === 2) qList();
    paint();
  }
});
cv.addEventListener('pointerleave', () => {
  qHov = null;
  if (qSel == null) qPop();
});
