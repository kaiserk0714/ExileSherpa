// ---- 필수 퀘스트: 캐릭터에 영구로 남는 보상만. [지역, 할 일, 보상, 종류, 지역 레벨, 고를 것]
const GQ = [
  [
    '1장',
    [
      ['클리어펠', '썩은 무리의 베이라 처치', '냉기 저항 +10%', '', 2],
      ['사냥터', '까마귀종 처치', '패시브 +2', 'pt', 10],
      ['프레이쏜', '연무 속의 왕 처치', '정신력 +30', 'sp', 11],
      ['오검 농지', '우나의 류트를 찾아 우나에게 돌려주기', '패시브 +2', 'pt', 12],
      ['오검 저택', '살아있는 의례 양초덩어리 처치', '최대 생명력 +20', '', 15]
    ]
  ],
  [
    '2장',
    [
      ['케스', '위압자 여왕 카발라 처치', '패시브 +2', 'pt', 21],
      ['거신의 계곡', '유물을 제단에 바치기', '호신부 칸 +1', 'ch', 21, '호신부 충전 30% 증가, 지속시간 30% 증가 중 하나도 같이 골라요'],
      ['데샤르', '마지막 편지를 샴브린에게 전달', '패시브 +2', 'pt', 28],
      ['데샤르의 첨탑', '가루칸의 자매들 성소 활성화', '번개 저항 +10%', '', 30]
    ]
  ],
  [
    '3장',
    [
      ['밀림 유적', '강력한 은빛주먹 처치', '패시브 +2', 'pt', 34],
      ['독액 지하실', '독액을 세르비에게 전달', '셋 중 하나', 'ch', 35, '기절 한계치 25%, 원소 상태 이상 한계치 30%, 마나 재생 속도 25%'],
      ['지콰니의 기계실', '잔류하는 검은턱 처치', '화염 저항 +10%', '', 37],
      ['아자크 습지대', '습지대 마녀 이그나두크 처치', '정신력 +30', 'sp', 40],
      ['아고라트', '희생의 심장을 제단에 바치기', '패시브 +2', 'pt', 44]
    ]
  ],
  [
    '4장',
    [
      ['와카파누 섬', '상어 지느러미를 카이마나에게 전달', '선조의 가르침', 'ch', 46, '방어 계열 효과 중 하나'],
      ['버려진 감옥', '예배당의 정의의 여신 활성화', '둘 중 하나', 'ch', 46, '플라스크 생명력 회복 30%, 마나 회복 30%'],
      ['히네코라의 눈', '침묵의 전당에서 참배', '최대 마나 5%', '', 46],
      ['여정의 끝', '두려움의 화신 처치', '패시브 +2', 'pt', 47],
      ['죽음의 전당', '선조들의 심판 통과', '패시브 +2', 'pt', 47],
      ['죽음의 전당', '시험 3개 통과', '문신 3개', 'ch', 47, '힘·민첩·지능 +5나 화염·번개·냉기 저항 +5% 중에서']
    ]
  ],
  [
    '5장',
    [
      ['수로', '바퀴벌레 둥지를 없애고 엘위니언과 대화', '최대 생명력 5%', '', 55],
      ['대 투기장', '보스를 잡고 베로니카를 은신처로 데려오기', '패시브 +2', 'pt', 56],
      ['역병 걸린 지하실', '역병의 심장 파괴', '정신력 +40', 'sp', 58],
      ['쾌락의 굴', '아르만도 처치', '패시브 +2', 'pt', 59]
    ]
  ],
  [
    '6장',
    [
      ['오리아나의 꿈', '분열된 자 오리아나 처치', '패시브 +2', 'pt', 63],
      ['지구라트 야영지', '캠페인을 끝내고 도리아니와 대화', '패시브 +2', 'pt', 65]
    ]
  ]
];
// ---- 퀘스트 보상 확인 창: 이미 받은 것 / 이 구간에서 받는 것 / 앞으로 받을 것을 색과 칸으로 나눠 한눈에 본다
const GQA = () => GQ.flatMap(([t, Q]) => Q.map(q => [t, q])),
  gqCur = s => (s ? GQA().filter(([, q]) => q[4] >= s.f && q[4] <= s.t).length : 0),
  // 보상 글자 색: 패시브 금색, 정신력 보라, 고를 것 점선, 저항은 원소 색, 생명력 초록, 마나 파랑
  gqK = q => (q[3] === 'pt' ? 'p' : q[3] === 'sp' ? 's' : q[3] === 'ch' ? 'k' : /화염/.test(q[2]) ? 'rf' : /냉기/.test(q[2]) ? 'rc' : /번개/.test(q[2]) ? 'rl' : /생명력/.test(q[2]) ? 'o' : /마나/.test(q[2]) ? 'm' : ''),
  gqChip = ([, q]) => `<span class="gq-c ${gqK(q)}">${esc(q[2])}</span>`;
function gqDlg() {
  let d = $('gqd');
  if (!d) {
    d = document.createElement('dialog');
    d.id = 'gqd';
    d.className = 'dl gyd gqd';
    d.setAttribute('aria-labelledby', 'gqdh');
    document.body.append(d);
    d.addEventListener('click', e => {
      if (e.target.closest('[data-gqx]') || e.target === d) d.close();
    });
  }
  const s = gySg(),
    L = s.t,
    all = GQA(),
    got = all.filter(([, q]) => q[4] <= L),
    pre = all.filter(([, q]) => q[4] < s.f),
    cur = all.filter(([, q]) => q[4] >= s.f && q[4] <= L),
    nx = all.filter(([, q]) => q[4] > L),
    ns = gyG().sg[gyQ + 1],
    nxs = ns ? nx.filter(([, q]) => q[4] <= ns.t) : nx.slice(0, 3),
    sp = got.filter(([, q]) => q[3] === 'sp').reduce((a, [, q]) => a + parseInt(q[2].replace(/[^\d]/g, '')), 0),
    row = ([t, q]) =>
      `<div class="gq-r"><b class="gq-w ${gqK(q)}">${esc(q[2])}${q[5] ? `<small>고를 것: ${esc(q[5])}</small>` : ''}</b><span class="gq-q">${esc(t)} ${esc(q[0])}<small>${esc(q[1])}</small></span><span class="gq-l">지역 ${q[4]}레벨</span></div>`,
    byAct = L0 =>
      GQ.map(([t]) => [t, L0.filter(z => z[0] === t)])
        .filter(([, Q]) => Q.length)
        .map(([t, Q]) => `<details class="gq-a"><summary><b>${esc(t)}</b><span class="ch">${Q.map(gqChip).join('')}</span><i>${Q.length}개</i></summary>${Q.map(row).join('')}</details>`)
        .join('');
  d.innerHTML = `<div class="gq-hd"><h2 id="gqdh">퀘스트 보상</h2><small>${gyQ + 1}구간 · ${s.f}~${L}레벨 · 구간 끝(${L})까지 필수 퀘스트를 깼다고 보고 계산</small><button class="btn" data-gqx="1">닫기</button></div>
  <div class="gq-cards"><div class="gq-cd a"><h4><i>받음</i>${gyQ ? `${gyQ}구간까지 받은 것` : '이전에 받은 것'}</h4><div class="ch">${pre.map(gqChip).join('') || '<span class="dim">없음</span>'}</div></div><div class="gq-cd b"><h4><i>이번</i>이 구간에서 받는 것 ${cur.length}개</h4><div class="ch">${cur.map(gqChip).join('') || '<span class="dim">없음</span>'}</div></div><div class="gq-cd c"><h4><i>다음</i>${ns ? `${gyQ + 2}구간(${ns.f}~${ns.t})에서 받을 것` : '다음에 받을 것'}</h4><div class="ch">${nxs.map(gqChip).join('') || '<span class="dim">없음</span>'}</div></div></div>
  <div class="gq-tot">이 구간 끝 기준 · 퀘스트 패시브 <b class="pt">+${gqW(L)}</b> · 레벨 패시브 <b>${Math.max(0, L - 1)}</b> · 쓸 수 있는 패시브 <b>${lvP(L)}</b> · 퀘스트 정신력 <b class="sp">+${sp}</b> · 무기 세트 패시브 <b>${gqW(L)} / 24</b></div>
  <section class="gq-s b"><h3>이 구간에서 꼭 깰 퀘스트<small>${s.f}~${L}레벨</small><i>${cur.length}개</i></h3>${cur.map(row).join('') || '<p class="dim gq-e">이 구간에는 필수 퀘스트 보상이 없어요.</p>'}</section>
  ${pre.length ? `<details class="gq-s"><summary><h3>✓ 이미 받은 보상<small>${s.f - 1}레벨까지</small><i>${pre.length}개 ▾</i></h3></summary>${pre.map(row).join('')}</details>` : ''}
  ${nx.length ? `<section class="gq-s"><h3>앞으로 받을 보상<small>${L + 1}레벨부터 · 장을 누르면 펼쳐져요</small><i>${nx.length}개</i></h3>${byAct(nx)}</section>` : ''}`;
  d.showModal();
}
// 가이드는 구간 끝 레벨까지의 필수 퀘스트를 모두 완료한 것으로 계산한다. 따로 체크하지 않는다
const gqI = q =>
  `<div class="gy-q on"><i></i><span class="gr"><b>${q[1]}</b><small>${q[0]} (지역 ${q[4]}레벨)</small>${q[5] ? `<small class="o">${q[5]}</small>` : ''}</span><b class="w ${q[3]}">${q[2]}</b></div>`;
function gyQuest() {
  return `<div class="gy"><section class="gy-bar gy-sum"><span class="gr">캐릭터에 영구로 남는 보상만 모았어요. 가이드는 구간 끝 레벨까지 나오는 필수 퀘스트를 모두 완료한 것으로 계산해요.</span><span>무기 세트 패시브 전체 <b class="pt">24</b></span>${gyL && !gyG().nw ? `<span>${gySg().t}레벨까지 <b class="pt">${gqW(gySg().t)}</b></span>` : ''}<span>정신력 <b class="sp">100</b></span></section><div class="gy-qg">${GQ.map(([t, Q]) => `<section class="gy-bx"><div class="gy-hh"><h3 class="gr">${t}</h3><span class="dim">${Q.length}개</span></div><div class="gy-qs">${Q.map(gqI).join('')}</div></section>`).join('')}</div></div>`;
}
// ---- 도움말 목차
$('t-help').addEventListener('click', e => {
  const b = e.target.closest('[data-hp]'),
    g = e.target.closest('[data-hg]');
  if (b) {
    // 휴대폰: 목차를 누르면 바로 아래에서 열고, 열린 목차를 다시 누르면 닫는다
    if (MOB() && b.getAttribute('aria-selected') === 'true' && !$('hp-' + b.dataset.hp).hidden) {
      b.setAttribute('aria-selected', 'false');
      $('hp-' + b.dataset.hp).hidden = true;
      return;
    }
    for (const z of $('t-help').querySelectorAll('[data-hp]')) z.setAttribute('aria-selected', z === b);
    for (const z of $('t-help').querySelectorAll('.hp-a')) z.hidden = z.id !== 'hp-' + b.dataset.hp;
    $('t-help').querySelector('.hp-b').scrollTop = 0;
    if (MOB()) b.scrollIntoView({ block: 'nearest' });
  }
  if (g) {
    const v = g.dataset.hg;
    if ($(v)) {
      $(v).click();
      return;
    }
    tabGo(v).then(() => $('b-' + curT())?.focus());
  }
});

// 휴대폰에서 처음 열면 목차만 보이게 모두 닫아 둔다
if (MOB()) {
  for (const z of $('t-help').querySelectorAll('[data-hp]')) z.setAttribute('aria-selected', 'false');
  for (const z of $('t-help').querySelectorAll('.hp-a')) z.hidden = true;
}
