// ---- 내보내기
const copy = async (t, m) => {
  try {
    await navigator.clipboard.writeText(t);
    say(m);
  } catch (e) {
    const a = document.createElement('textarea');
    a.value = t;
    a.style.cssText = 'width:100%;height:120px';
    a.readOnly = true;
    $('msg').textContent = '자동 복사가 막혀 있어요. 아래 내용을 직접 복사하세요.';
    $('msg').append(a);
    a.select();
  }
};
const xws = () => (S.ws.on && WS ? { ...WS, set: g => ZZ.setOf(g, r, WS, S.ws) } : null);
let code = '';
async function pobNow() {
  await loadUR();
  await loadKO().catch(() => {});
  r.ch = chPob();
  const x = same0() && S.pob[0] !== '<' && !pbSp(S.pob)[1] ? S.pob : await pobCode(w3Nat((a, b) => pobXML(D, r, E, nodes, WU, a, b, ttPob())));
  return x;
}
$('pob').onclick = async () => copy(await pobNow(), 'PoB 코드가 복사되었습니다. PoB의 Import/Export Build 칸에 붙여 넣으십시오.');
// 디자인(색) 고르기: 기본 ↔ 골드
const thmName = () => {
  $('thm').textContent = document.documentElement.dataset.theme === 'gold' ? '디자인: 골드' : '디자인: 기본';
};
$('thm').onclick = () => {
  const d = document.documentElement.dataset,
    g = d.theme !== 'gold';
  if (g) d.theme = 'gold';
  else delete d.theme;
  try {
    localStorage.setItem('poe2theme', g ? 'gold' : '');
  } catch (e) {}
  thmName();
};
thmName();
// 빌드 보기에 저장된 장비 기록만 지운다
$('cch').onclick = () => $('ccd').showModal();
$('ccx').onclick = () => $('ccd').close();
$('ccg').onclick = () => {
  $('ccd').close();
  try {
    const q = JSON.parse(localStorage.getItem('poe2gen') || '{}');
    q.ri = {};
    if (q.ws?.r) q.ws = { ...q.ws, r: {}, u: Object.fromEntries(Object.entries(q.ws.u || {}).filter(([, v]) => v !== '@r')) };
    localStorage.setItem('poe2gen', JSON.stringify(q));
  } catch (e) {}
  if (!GM) {
    S.ri = {};
    if (S.ws?.r) S.ws = { ...S.ws, r: {}, u: Object.fromEntries(Object.entries(S.ws.u || {}).filter(([, v]) => v !== '@r')) };
    gen(1);
  }
  say('장비 캐시를 지웠어요.');
};
$('rst').onclick = () => {
  $('rze').textContent = '';
  $('rzd').showModal();
};
$('rzx').onclick = () => $('rzd').close();
$('rzg').onclick = () => {
  $('rzd').close();
  nwGo();
};
$('rzs').onclick = () => {
  const n = svG().length;
  $('svn').value = '';
  $('svs').click();
  if (svG().length === n) {
    $('rze').textContent = $('sve').textContent || '저장하지 못했어요.';
    return;
  }
  $('rzd').close();
  nwGo();
  say('지금 빌드를 저장함에 넣었어요. 직업부터 고르세요.');
};
$('game').onclick = () => $('gmd').showModal();
$('gmx').onclick = () => $('gmd').close();
$('gmgo').onclick = async () => {
  const t = title().replace(/[^\p{L}\d ]/gu, ''),
    j = ($('gmd').close(), JSON.stringify)(gameBuild(D, r, E, nodes, t, WU, xws()), null, 1);
  if (!dl) return copy(j, '여기서는 파일 저장이 안 돼서 내용을 복사했어요. 메모장에 붙여 넣고 확장자를 .build로 저장하세요.');
  try {
    await dl.save({ filename: `${t}.zip`, data: zipOne(`${t}.build`, j) });
    say('압축을 풀어 BuildPlanner 폴더에 넣으면 게임 안 빌드 플래너에 떠요.');
  } catch (e) {
    say(e.code === 'declined' ? '저장을 취소했어요.' : '저장하지 못했어요. 잠시 뒤 다시 눌러 주세요.');
  }
};
$('txt').onclick = () =>
  copy(
    [
      `[${title()}] 레벨 ${S.lv}${X ? `, 예상 DPS ${fm(X.a.dps)} (조건 충족 시 ${fm(X.b.dps)}), ${foeN(S.boss)} 상대` : ''}`,
      `보조 젬: ${r.U.main.map(z => gn(z.s)).join(', ')}`,
      `전직: ${r.A.order
        .map(i => E.AN[S.asc].get(i))
        .filter(n => n.t === 1)
        .map(nm)
        .join(' → ')}`,
      `정신력(기본 ${r.S.budget} 중 ${r.S.spent}): ${r.S.use.map(z => gn(z.g)).join(', ')}`,
      `장비 정신력 추가 시: ${r.S.add.map(z => `+${z.need} ${gn(z.g)}`).join(', ')}`,
      ...(RSV
        ? [`저항(엔드게임): ${RKEY.map((k, i) => `${ek(k)} ${i === 3 && RSV[0].imm ? '면역' : RSV[0].v[i] + '%'}`).join(', ')}`]
        : []),
      `장비: ${r.E.map(z => `${sn(z)} ${WU[z.id] ? gn(WU[z.id]) : '희귀'}`).join(', ')}`,
      ...(xws()
        ? [
            `무기 세트 2: ${gn(WS.c.g)}, ${WS.IT.map(z => (z.u ? gn(z.u) : '희귀 ' + (z.s.base ? bn(z.s.base) : ''))).join(' + ')}${WS.x ? `, 예상 DPS ${fm(WS.x.a.dps)}` : ''}`,
            ...(WS.B.length
              ? [
                  `세트 1 전용 패시브: ${WS.A.map(i => E.N.get(i))
                    .filter(n => n.t === 1)
                    .map(nm)
                    .join(', ')}`,
                  `세트 2 전용 패시브: ${WS.B.map(i => E.N.get(i))
                    .filter(n => n.t === 1)
                    .map(nm)
                    .join(', ')}`
                ]
              : [])
          ]
        : []),
      `주요 패시브: ${nodes
        .map(i => E.N.get(i))
        .filter(n => n.t === 1 || n.t === 2)
        .map(nm)
        .join(', ')}`
    ].join('\n'),
    '빌드 요약을 복사했어요.'
  );
boot();
